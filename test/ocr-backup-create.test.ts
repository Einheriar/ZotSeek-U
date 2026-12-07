import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  normalizeOcrBackupCreateRequest,
  OCR_BACKUP_MAX_REQUEST_BYTES,
  OcrBackupCreateError,
  runOcrBackupCreate,
  type OcrBackupCreateDependencies,
} from '../src/core/ocr-backup-create';
import { parseAndVerifyOcrBackupHtml } from '../src/utils/ocr-backup-html';
import type { ZoteroAttachment } from '../src/utils/zotero-api';

const base = { libraryKey: 'user', itemKey: 'PARENT01', pdfAttachmentKey: 'PDFKEY01',
  pages: ['第一行\r\n<!-- <script> 字面文本 </script> 🐋', '', 'Third page  '] };
const pdfHash = 'a'.repeat(64);
const request = (overrides: Record<string, unknown> = {}) => normalizeOcrBackupCreateRequest({ ...base, ...overrides }, undefined);
const errorCode = (code: string) => (error: unknown) => error instanceof OcrBackupCreateError && error.code === code;

function fixture() {
  let sequence = 1;
  const active = new Map<string, { attachment: ZoteroAttachment; html: string }>();
  const state = { lock: null as symbol | null, failSave: false, failReadBack: false, failTrash: false, pdfHash, pageCount: 3 };
  const deps: OcrBackupCreateDependencies = {
    tryAcquireLock: () => state.lock ? null : (state.lock = Symbol('test operation')),
    releaseLock: token => { assert.equal(state.lock, token); state.lock = null; },
    resolveTarget: () => ({ parentId: 1, pdf: { id: 2, key: base.pdfAttachmentKey } as ZoteroAttachment }),
    getPdfPhysicalPageCount: async () => state.pageCount,
    readPdfSha256: async () => state.pdfHash,
    getCandidates: async () => Promise.all([...active.values()].map(async ({ attachment, html }) => ({
      htmlAttachmentId: attachment.id, htmlAttachmentKey: attachment.key, title: 'Backup', parse: await parseAndVerifyOcrBackupHtml(html),
    }))),
    saveHtml: async (_parent, _pdf, html) => {
      if (state.failSave) throw new Error('Simulated save failure');
      const attachment = { key: `BACK000${sequence}`, id: 10 + sequence++ } as ZoteroAttachment;
      active.set(attachment.key, { attachment, html });
      return attachment;
    },
    readHtml: async attachment => state.failReadBack ? null : active.get(attachment.key)?.html ?? null,
    trashHtml: async (_parent, id, key) => {
      assert.equal(active.get(key)?.attachment.id, id);
      if (state.failTrash) throw new Error('Simulated trash failure');
      active.delete(key);
    },
  };
  return { active, deps, state };
}

test('OCR creation validates JSON size, page slots, UTF-8 and types before using Zotero', () => {
  assert.equal(request().dryRun, true);
  assert.deepEqual(request().pages, [base.pages[0].replace('\r\n', '\n'), '', 'Third page  ']);
  assert.throws(() => request({ dryRun: 'false' }), errorCode('invalid_arguments'));
  for (const pages of [[' ', ''], [1], ['one\ftwo'], ['\ud800']]) {
    assert.throws(() => request({ pages }), errorCode('invalid_pages'));
  }
  assert.throws(() => request({ pages: Array(2001).fill('') }), errorCode('payload_too_large'));
  assert.throws(() => normalizeOcrBackupCreateRequest(null, String(OCR_BACKUP_MAX_REQUEST_BYTES + 1)), errorCode('payload_too_large'));
  assert.throws(() => request({ pages: ['中'.repeat(3 * 1024 * 1024)] }), errorCode('payload_too_large'));
});

test('OCR creation previews, preserves page spacing, and idempotently checks the old PDF hash', async () => {
  const { active, deps, state } = fixture();
  assert.equal((await runOcrBackupCreate(request(), deps)).outcome, 'would_create');
  assert.equal(active.size, 0);
  const created = await runOcrBackupCreate(request({ dryRun: false, sourcePdfSha256: pdfHash }), deps);
  assert.equal(created.outcome, 'created');
  const html = active.get(created.backupItemKey!)!.html;
  assert.equal(html.includes('<!-- <script>'), false);
  const parsed = await parseAndVerifyOcrBackupHtml(html);
  assert.ok(parsed.ok);
  assert.deepEqual(parsed.pages, request().pages);
  const unchanged = await runOcrBackupCreate(request({ dryRun: false }), deps);
  assert.equal(unchanged.outcome, 'unchanged');
  assert.equal(unchanged.backupItemKey, created.backupItemKey);
  assert.equal(unchanged.sourcePdfIntegrity, 'pdf_sha256_verified');
  state.pdfHash = 'b'.repeat(64);
  await assert.rejects(runOcrBackupCreate(request({ dryRun: false }), deps), errorCode('source_pdf_sha256_mismatch'));
  assert.equal(active.size, 1);
  assert.equal(state.lock, null);
});

test('OCR replacements preserve the prior backup on failure and resume an interrupted guarded replacement', async () => {
  const { active, deps, state } = fixture();
  const old = await runOcrBackupCreate(request({ dryRun: false }), deps);
  const revision = { pages: ['New first page', '', 'New third page'], dryRun: false };
  await assert.rejects(runOcrBackupCreate(request(revision), deps), errorCode('backup_exists'));
  await assert.rejects(runOcrBackupCreate(request({ ...revision,
    replaceBackup: { itemKey: old.backupItemKey, ftSha256: pdfHash } }), deps), errorCode('replace_conflict'));
  const replace = request({ ...revision, replaceBackup: { itemKey: old.backupItemKey, ftSha256: old.ftSha256 } });
  assert.equal((await runOcrBackupCreate({ ...replace, dryRun: true }, deps)).outcome, 'would_replace');
  state.failSave = true;
  await assert.rejects(runOcrBackupCreate(replace, deps), errorCode('backup_save_failed'));
  state.failSave = false;
  state.failReadBack = true;
  await assert.rejects(runOcrBackupCreate(replace, deps), errorCode('backup_verification_failed'));
  assert.deepEqual([...active.keys()], [old.backupItemKey]);
  state.failReadBack = false;
  state.failTrash = true;
  await assert.rejects(runOcrBackupCreate(replace, deps), errorCode('backup_cleanup_failed'));
  assert.equal(active.size, 2);
  state.failTrash = false;
  await assert.rejects(runOcrBackupCreate(request(revision), deps), errorCode('duplicate_backups'));
  const completed = await runOcrBackupCreate(replace, deps);
  assert.equal(completed.outcome, 'replaced');
  assert.equal(completed.previousBackupItemKey, old.backupItemKey);
  assert.deepEqual([...active.keys()], [completed.backupItemKey]);
});

test('OCR writes return busy while preview still runs and page mismatch releases the lock', async () => {
  const { deps, state, active } = fixture();
  state.lock = Symbol('restore already running');
  assert.equal((await runOcrBackupCreate(request(), deps)).outcome, 'would_create');
  await assert.rejects(runOcrBackupCreate(request({ dryRun: false }), deps), errorCode('busy'));
  state.lock = null;
  state.pageCount = 2;
  await assert.rejects(runOcrBackupCreate(request({ dryRun: false }), deps), errorCode('page_count_mismatch'));
  assert.equal(state.lock, null);
  assert.equal(active.size, 0);
});
