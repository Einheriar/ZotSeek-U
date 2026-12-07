import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  isModelOperationalForRestore,
  normalizeOcrBackupRestoreRequest,
  OcrBackupRestoreDeps,
  runOcrBackupRestore,
} from '../src/core/ocr-backup-restore';
import { buildOcrBackupHtml, parseAndVerifyOcrBackupHtml, sha256Hex } from '../src/utils/ocr-backup-html';
import { ZoteroAPI } from '../src/utils/zotero-api';
import { CLOUD_SLOT_SELECTION_ID } from '../src/core/model-registry';
import { VectorStoreSQLite } from '../src/core/vector-store-sqlite';
import { installZoteroStub } from './helpers/zotero-stub';
import { handleMcpRequest } from '../src/server/mcp-endpoint';
import {
  handleRestoreOcrBackupRequest,
  REST_PATHS,
} from '../src/server/rest-endpoints';
import { registerEndpoints, unregisterEndpoints } from '../src/server/server-manager';

async function createDeps(overrides: Partial<OcrBackupRestoreDeps> = {}) {
  const built = await buildOcrBackupHtml({
    sourcePdfKey: 'PDFKEY01',
    sourceParentKey: 'PARENT01',
    pages: ['Cover page text', 'Page two OCR text', 'Page three OCR text'],
    ocrModel: 'mineru-2.5',
  });
  const parsed = await parseAndVerifyOcrBackupHtml(built.html);
  const events: string[] = [];
  const lockToken = Symbol('test-lock');
  let lockReleased = false;
  let cacheState = {
    exists: false,
    indexedPages: 0,
    totalPages: 0,
    content: null as string | null,
    sha256: null as string | null,
  };
  let indexState = {
    indexed: false,
    sources: [] as string[],
    pdfAttachmentKey: undefined as string | undefined,
    lastPdfAttempt: null as any,
  };

  const deps: OcrBackupRestoreDeps = {
    getModelId: () => 'multilingual-e5-base',
    getIndexingMode: () => 'full',
    isModelOperational: () => true,
    tryAcquireLock: () => { events.push('lock'); return lockToken; },
    releaseLock: (token) => { assert.equal(token, lockToken); events.push('unlock'); lockReleased = true; },
    resolveScopeItems: async () => [{
      id: 101,
      libraryKey: 'user',
      itemKey: 'PARENT01',
      title: 'Test Scanned Paper',
      excluded: false,
    }],
    getOcrBackupCandidates: async () => [{
      htmlAttachmentId: 202,
      htmlAttachmentKey: 'HTMLBK01',
      title: 'OCR Backup [PDFKEY01]',
      parse: parsed,
    }],
    getChildPdfAttachment: async () => ({
      id: 201,
      key: 'PDFKEY01',
      attachmentContentType: 'application/pdf',
    } as any),
    getPdfPhysicalPageCount: async () => 3,
    readAttachmentFileSha256: async () => null,
    readFulltextCacheState: async () => cacheState,
    writeFulltextCache: async (_att, rawContent, totalPages, sha) => {
      events.push(`write-cache:${totalPages}`);
      cacheState = { exists: true, indexedPages: totalPages, totalPages, content: rawContent, sha256: sha };
      return { ok: true };
    },
    getCurrentIndexState: async () => indexState,
    indexItemFromCache: async (req, token) => {
      assert.equal(token, lockToken);
      events.push(`index:${req.itemKey}:${req.pdfAttachmentKey}:${req.pdfTextSource}`);
      indexState = {
        indexed: true,
        sources: ['summary', 'fulltext'],
        pdfAttachmentKey: req.pdfAttachmentKey,
        lastPdfAttempt: {
          libraryKey: req.libraryKey,
          itemKey: req.itemKey,
          modelId: 'multilingual-e5-base',
          indexingMode: 'full',
          attemptedAt: new Date().toISOString(),
          pdfAttachmentKey: req.pdfAttachmentKey,
          pdfTextSource: 'zotero-fulltext-cache',
          outcome: 'indexed',
          pdfDiagnostic: {
            status: 'selected',
            attachmentKey: req.pdfAttachmentKey,
            textSource: 'zotero-fulltext-cache',
            ...(cacheState.sha256 ? { textSha256: cacheState.sha256 } : {}),
            reason: null,
            pagesIndexed: 3,
            pagesTotal: 3,
          },
        },
      };
      return {
        ...req,
        modelId: 'multilingual-e5-base',
        indexingMode: 'full',
        outcome: 'indexed',
        attemptedAt: new Date().toISOString(),
        checked: 1,
        indexedNew: 1,
        rebuilt: 0,
        notesUpdated: 0,
        unchangedCount: 0,
        failedCount: 0,
        removed: 0,
      };
    },
    ...overrides,
  };

  return {
    built,
    deps,
    events,
    get lockReleased() { return lockReleased; },
    setCacheState(next: typeof cacheState) { cacheState = next; },
    setIndexState(next: typeof indexState) { indexState = next; },
  };
}

test('normalizeOcrBackupRestoreRequest defaults dryRun=true and enforces scope boundaries', () => {
  assert.deepEqual(normalizeOcrBackupRestoreRequest({}), {
    scope: { type: 'library', libraryKey: 'user' },
    dryRun: true,
    force: false,
  });
  assert.deepEqual(
    normalizeOcrBackupRestoreRequest({
      libraryKey: 'group:12',
      collectionKey: 'coll0001',
      includeSubcollections: false,
      dryRun: false,
      force: true,
    }),
    {
      scope: {
        type: 'collection',
        libraryKey: 'group:12',
        collectionKey: 'COLL0001',
        includeSubcollections: false,
      },
      dryRun: false,
      force: true,
    },
  );
  for (const bad of [
    { itemKey: 'PARENT01', collectionKey: 'COLL0001' },
    { pdfAttachmentKey: 'PDFKEY01' },
    { includeSubcollections: true },
    { libraryKey: 'bad' },
    { itemKey: 'bad' },
    { dryRun: 'false' as any },
  ]) {
    assert.throws(() => normalizeOcrBackupRestoreRequest(bad));
  }
});

test('dry_run=true previews restore plan with zero locks or writes, then dry_run=false restores and skips on repeat', async () => {
  const ctx = await createDeps();

  const preview = await runOcrBackupRestore({ itemKey: 'PARENT01' }, ctx.deps);
  assert.equal(preview.dryRun, true);
  assert.equal(preview.outcome, 'preview');
  assert.equal(preview.counts.restoredAndIndexed, 1);
  assert.equal(preview.items[0].status, 'would_restore_and_index');
  assert.deepEqual(ctx.events, []);

  const applied = await runOcrBackupRestore({ itemKey: 'PARENT01', dryRun: false }, ctx.deps);
  assert.equal(applied.outcome, 'completed');
  assert.equal(applied.counts.restoredAndIndexed, 1);
  assert.equal(applied.items[0].status, 'restored_and_indexed');
  assert.equal(ctx.lockReleased, true);
  assert.deepEqual(ctx.events, [
    'lock',
    'write-cache:3',
    'index:PARENT01:PDFKEY01:zotero-fulltext-cache',
    'unlock',
  ]);

  // Repeat call sees both cache and index already matching -> already_current with zero writes
  ctx.events.length = 0;
  const repeat = await runOcrBackupRestore({ itemKey: 'PARENT01', dryRun: false }, ctx.deps);
  assert.equal(repeat.outcome, 'completed');
  assert.equal(repeat.counts.alreadyCurrent, 1);
  assert.equal(repeat.items[0].status, 'already_current');
  assert.deepEqual(ctx.events, ['lock', 'unlock']);

  // Force re-indexes without rewriting the already matching cache
  ctx.events.length = 0;
  const forced = await runOcrBackupRestore({ itemKey: 'PARENT01', dryRun: false, force: true }, ctx.deps);
  assert.equal(forced.outcome, 'completed');
  assert.equal(forced.counts.indexOnly, 1);
  assert.equal(forced.items[0].status, 'indexed_only');
  assert.deepEqual(ctx.events, [
    'lock',
    'index:PARENT01:PDFKEY01:zotero-fulltext-cache',
    'unlock',
  ]);
});

test('tampered HTML, page-count mismatch, PDF byte hash mismatch, and duplicate backups fail without writing cache', async () => {
  const tamperedBuilt = await buildOcrBackupHtml({
    sourcePdfKey: 'PDFKEY01',
    sourceParentKey: 'PARENT01',
    pages: ['One', 'Two'],
  });
  const tamperedParse = await parseAndVerifyOcrBackupHtml(tamperedBuilt.html.replace('Two', 'Tampered'));
  const ctxTampered = await createDeps({
    getOcrBackupCandidates: async () => [{
      htmlAttachmentId: 202,
      htmlAttachmentKey: 'HTMLBK01',
      title: 'OCR Backup [PDFKEY01]',
      parse: tamperedParse,
    }],
  });
  const resTampered = await runOcrBackupRestore({ itemKey: 'PARENT01', dryRun: false }, ctxTampered.deps);
  assert.equal(resTampered.outcome, 'failed');
  assert.equal(resTampered.items[0].reason?.code, 'backup_sha256_mismatch');
  assert.equal(ctxTampered.events.some(e => e.startsWith('write-cache')), false);

  const ctxPages = await createDeps({ getPdfPhysicalPageCount: async () => 5 });
  const resPages = await runOcrBackupRestore({ itemKey: 'PARENT01', dryRun: false }, ctxPages.deps);
  assert.equal(resPages.outcome, 'failed');
  assert.equal(resPages.items[0].reason?.code, 'page_count_mismatch');
  assert.equal(ctxPages.events.some(e => e.startsWith('write-cache')), false);

  const pdfSha = await sha256Hex(new Uint8Array([1, 2, 3]));
  const otherPdfSha = await sha256Hex(new Uint8Array([9, 9, 9]));
  const shaBuilt = await buildOcrBackupHtml({
    sourcePdfKey: 'PDFKEY01',
    sourceParentKey: 'PARENT01',
    pages: ['A', 'B', 'C'],
    sourcePdfSha256: pdfSha,
  });
  const shaParsed = await parseAndVerifyOcrBackupHtml(shaBuilt.html);
  const ctxPdfHash = await createDeps({
    getOcrBackupCandidates: async () => [{
      htmlAttachmentId: 202,
      htmlAttachmentKey: 'HTMLBK01',
      title: 'OCR Backup [PDFKEY01]',
      parse: shaParsed,
    }],
    readAttachmentFileSha256: async () => otherPdfSha,
  });
  const resPdfHash = await runOcrBackupRestore({ itemKey: 'PARENT01', dryRun: false }, ctxPdfHash.deps);
  assert.equal(resPdfHash.outcome, 'failed');
  assert.equal(resPdfHash.items[0].reason?.code, 'source_pdf_sha256_mismatch');
  assert.equal(ctxPdfHash.events.some(e => e.startsWith('write-cache')), false);

  const ctxDup = await createDeps({
    getOcrBackupCandidates: async () => [
      { htmlAttachmentId: 202, htmlAttachmentKey: 'HTMLBK01', title: 'OCR Backup [PDFKEY01]', parse: shaParsed },
      { htmlAttachmentId: 203, htmlAttachmentKey: 'HTMLBK02', title: 'OCR Backup [PDFKEY01]', parse: shaParsed },
    ],
  });
  const resDup = await runOcrBackupRestore({ itemKey: 'PARENT01', dryRun: false }, ctxDup.deps);
  assert.equal(resDup.outcome, 'failed');
  assert.equal(resDup.counts.failed, 2);
  assert.equal(resDup.items[0].reason?.code, 'duplicate_backup_html');
  assert.equal(ctxDup.events.some(e => e.startsWith('write-cache')), false);
});

test('non-full mode, unready Cloud model, and busy lock fail safely without mutations', async () => {
  const ctxMode = await createDeps({ getIndexingMode: () => 'notes' });
  const resMode = await runOcrBackupRestore({ itemKey: 'PARENT01', dryRun: false }, ctxMode.deps);
  assert.equal(resMode.outcome, 'failed');
  assert.equal(resMode.reason?.code, 'pdf_mode_required');
  assert.deepEqual(ctxMode.events, []);

  const ctxModel = await createDeps({ isModelOperational: () => false });
  const resModel = await runOcrBackupRestore({ itemKey: 'PARENT01', dryRun: false }, ctxModel.deps);
  assert.equal(resModel.outcome, 'failed');
  assert.equal(resModel.reason?.code, 'model_unavailable');
  assert.deepEqual(ctxModel.events, []);

  const ctxBusy = await createDeps({ tryAcquireLock: () => null });
  const resBusy = await runOcrBackupRestore({ itemKey: 'PARENT01', dryRun: false }, ctxBusy.deps);
  assert.equal(resBusy.outcome, 'busy');
  assert.equal(resBusy.reason?.code, 'index_busy');
});

test('MCP and REST restore_ocr_backup enforce defaults, validation, status codes, notifications, and endpoint registration', async () => {
  const z = installZoteroStub({ 'zotseek.embeddingModel': 'multilingual-e5-base' });
  z.Libraries.userLibraryID = 1;
  z.Groups = { getLibraryIDFromGroupID: () => 2 };
  const calls: any[] = [];
  let nextOutcome = 'preview';
  z.ZotSeek = {
    api: {
      restoreOcrBackup: async (req: any) => {
        calls.push(req);
        return {
          outcome: nextOutcome,
          dryRun: req.dryRun,
          counts: { scannedItems: 1, backupsFound: 1, alreadyCurrent: 0, indexOnly: 0, restoredAndIndexed: 1, skipped: 0, failed: 0 },
          items: [],
        };
      },
    },
  };

  // Tool schema check
  const [listStatus, , listBody] = await handleMcpRequest({
    headers: {},
    data: { jsonrpc: '2.0', id: 1, method: 'tools/list' },
  });
  assert.equal(listStatus, 200);
  const tools = JSON.parse(listBody).result.tools;
  const restoreTool = tools.find((tool: any) => tool.name === 'restore_ocr_backup');
  assert.ok(restoreTool, 'restore_ocr_backup should be listed in MCP tools/list');
  assert.equal(restoreTool.inputSchema.properties.dry_run.default, true);
  assert.equal(restoreTool.inputSchema.additionalProperties, false);

  // Equivalent MCP and REST calls
  const [mcpStatus, , mcpBody] = await handleMcpRequest({
    headers: {},
    data: {
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/call',
      params: { name: 'restore_ocr_backup', arguments: { item_key: 'parent01', pdf_attachment_key: 'pdfkey01' } },
    },
  });
  assert.equal(mcpStatus, 200);
  const mcpResult = JSON.parse(mcpBody).result;
  assert.notEqual(mcpResult.isError, true);

  const [restStatus, , restBody] = await handleRestoreOcrBackupRequest({
    method: 'POST',
    headers: {},
    data: { itemKey: 'PARENT01', pdfAttachmentKey: 'PDFKEY01' },
  });
  assert.equal(restStatus, 200);
  assert.equal(JSON.parse(restBody).outcome, 'preview');
  assert.deepEqual(calls[0], calls[1]);
  assert.deepEqual(calls[0], {
    libraryKey: 'user',
    itemKey: 'PARENT01',
    pdfAttachmentKey: 'PDFKEY01',
    dryRun: true,
    force: false,
  });

  // Busy (409) & failed (500)
  for (const [outcome, code] of [['busy', 409], ['failed', 500]] as const) {
    nextOutcome = outcome;
    const [, , body] = await handleMcpRequest({
      headers: {},
      data: { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'restore_ocr_backup', arguments: { dry_run: false } } },
    });
    assert.equal(JSON.parse(body).result.isError, true);
    const [rStatus] = await handleRestoreOcrBackupRequest({
      method: 'POST',
      headers: {},
      data: { dryRun: false },
    });
    assert.equal(rStatus, code);
  }

  // Notification without request id rejected
  const [notifStatus] = await handleMcpRequest({
    headers: {},
    data: { jsonrpc: '2.0', method: 'tools/call', params: { name: 'restore_ocr_backup', arguments: { dry_run: false } } },
  });
  assert.equal(notifStatus, 400);

  // Validation & HTTP guards
  assert.equal((await handleRestoreOcrBackupRequest({ method: 'GET', headers: {}, data: {} }))[0], 405);
  assert.equal((await handleRestoreOcrBackupRequest({ method: 'POST', headers: { origin: 'https://evil.example' }, data: {} }))[0], 403);
  assert.equal((await handleRestoreOcrBackupRequest({ method: 'POST', headers: {}, data: { itemKey: 'PARENT01', collectionKey: 'COLL0001' } }))[0], 400);
  assert.equal((await handleRestoreOcrBackupRequest({ method: 'POST', headers: {}, data: { unknown: 1 } }))[0], 400);

  // Server manager registration
  z.Server = { Endpoints: {}, port: 23119 };
  registerEndpoints();
  assert.ok(z.Server.Endpoints[REST_PATHS.restoreOcrBackup]);
  unregisterEndpoints();
  assert.equal(z.Server.Endpoints[REST_PATHS.restoreOcrBackup], undefined);
});

test('P1-01: writeFulltextCacheFromOcrBackup calls installed Zotero Fulltext signatures and verifies result', async () => {
  const z = installZoteroStub();
  const calls: Array<{ fn: string; args: any[] }> = [];
  let storedContent: string | null = null;
  let storedPages = { indexedPages: 0, total: 0 };
  let storedVersion: number | false = false;
  let unprocessed: any = null;

  z.File = {
    getContentsAsync: async () => storedContent,
  };
  z.Fulltext = {
    getItemVersion: async () => storedVersion,
    getPages: async () => storedPages,
    getItemCacheFile: () => ({
      path: '/tmp/.zotero-ft-cache',
      exists: () => storedContent !== null,
    }),
    setItemContent: async (libraryID: number, key: string, data: any, version: number) => {
      calls.push({ fn: 'setItemContent', args: [libraryID, key, data, version] });
      assert.equal(typeof libraryID, 'number');
      assert.equal(typeof key, 'string');
      assert.equal(typeof version, 'number');
      unprocessed = { ...data, version };
    },
    indexSyncedContent: async (itemID: number) => {
      calls.push({ fn: 'indexSyncedContent', args: [itemID] });
      assert.equal(typeof itemID, 'number');
      if (!unprocessed) return false;
      storedContent = unprocessed.content;
      storedPages = { indexedPages: unprocessed.indexedPages, total: unprocessed.totalPages };
      storedVersion = unprocessed.version;
      unprocessed = null;
      return true;
    },
  };

  const api = new ZoteroAPI();
  const raw = 'Page 1\fPage 2\fPage 3';
  const sha = await sha256Hex(raw);
  const res = await api.writeFulltextCacheFromOcrBackup(
    { id: 77, key: 'PDFKEY01', libraryID: 1 } as any,
    raw,
    3,
    sha,
  );
  assert.deepEqual(res, { ok: true });
  assert.equal(calls.length, 2);
  assert.equal(calls[0].fn, 'setItemContent');
  assert.deepEqual(calls[0].args.slice(0, 2), [1, 'PDFKEY01']);
  assert.equal(calls[0].args[3], 1);
  assert.equal(calls[1].fn, 'indexSyncedContent');
  assert.deepEqual(calls[1].args, [77]);

  const processContent = z.Fulltext.indexSyncedContent;
  delete z.Fulltext.indexSyncedContent;
  z.Fulltext.indexFromProcessorCache = async function (itemID: number) {
    assert.equal(this, z.Fulltext);
    calls.push({ fn: 'indexFromProcessorCache', args: [itemID] });
    return processContent(itemID);
  };
  const revised = `Revised ${raw}`;
  assert.deepEqual(await api.writeFulltextCacheFromOcrBackup(
    { id: 77, key: 'PDFKEY01', libraryID: 1 } as any, revised, 3, await sha256Hex(revised),
  ), { ok: true });
  assert.deepEqual(calls[3], { fn: 'indexFromProcessorCache', args: [77] });
});

test('P1-02: revised OCR backup HTML and cache trigger re-indexing instead of false already_current', async () => {
  const ctx = await createDeps();
  const initial = await runOcrBackupRestore({ itemKey: 'PARENT01', dryRun: false }, ctx.deps);
  assert.equal(initial.outcome, 'completed');
  assert.equal(initial.items[0].status, 'restored_and_indexed');

  // Update both backup HTML and Zotero full-text cache with revised OCR text on page 2
  const revisedBuilt = await buildOcrBackupHtml({
    sourcePdfKey: 'PDFKEY01',
    sourceParentKey: 'PARENT01',
    pages: ['Cover page text', 'PLAN81_REVISED_PAGE_TWO_FJORD', 'Page three OCR text'],
    ocrModel: 'mineru-2.5',
  });
  const revisedParse = await parseAndVerifyOcrBackupHtml(revisedBuilt.html);
  ctx.setCacheState({
    exists: true,
    indexedPages: 3,
    totalPages: 3,
    content: revisedBuilt.rawContent,
    sha256: revisedBuilt.sha256,
  });

  const revisedDeps: OcrBackupRestoreDeps = {
    ...ctx.deps,
    getOcrBackupCandidates: async () => [{
      htmlAttachmentId: 202,
      htmlAttachmentKey: 'HTMLBK01',
      title: 'OCR Backup [PDFKEY01]',
      parse: revisedParse,
    }],
  };

  ctx.events.length = 0;
  const preview = await runOcrBackupRestore({ itemKey: 'PARENT01', dryRun: true }, revisedDeps);
  assert.equal(preview.outcome, 'preview');
  assert.equal(preview.counts.alreadyCurrent, 0);
  assert.equal(preview.counts.indexOnly, 1);
  assert.equal(preview.items[0].status, 'would_index_only');

  const applied = await runOcrBackupRestore({ itemKey: 'PARENT01', dryRun: false }, revisedDeps);
  assert.equal(applied.outcome, 'completed');
  assert.equal(applied.counts.indexOnly, 1);
  assert.equal(applied.items[0].status, 'indexed_only');
  assert.deepEqual(ctx.events, [
    'lock',
    'index:PARENT01:PDFKEY01:zotero-fulltext-cache',
    'unlock',
  ]);

  // Once indexed with the revised textSha256, a follow-up check is already_current
  const settled = await runOcrBackupRestore({ itemKey: 'PARENT01', dryRun: true }, revisedDeps);
  assert.equal(settled.counts.alreadyCurrent, 1);
  assert.equal(settled.items[0].status, 'already_current');
});

test('P1-03: real Cloud readiness gate blocks before any cache mutation when consent, verification, config, or key is missing', async () => {
  const base = {
    baseOperational: true,
    selectionId: CLOUD_SLOT_SELECTION_ID,
    runtime: 'cloud' as const,
    cloudProvider: 'alibaba-bailian' as const,
    isCloudConfigured: () => true,
    hasCloudConsent: () => true,
    isCloudVerified: () => true,
    hasCloudApiKey: async () => true,
  };
  assert.equal(await isModelOperationalForRestore(base), true);
  assert.equal(await isModelOperationalForRestore({ ...base, isCloudConfigured: () => false }), false);
  assert.equal(await isModelOperationalForRestore({ ...base, hasCloudConsent: () => false }), false);
  assert.equal(await isModelOperationalForRestore({ ...base, isCloudVerified: () => false }), false);
  assert.equal(await isModelOperationalForRestore({ ...base, hasCloudApiKey: async () => false }), false);

  const ctx = await createDeps({
    isModelOperational: () => isModelOperationalForRestore({ ...base, hasCloudConsent: () => false }),
  });
  const res = await runOcrBackupRestore({ itemKey: 'PARENT01', dryRun: false }, ctx.deps);
  assert.equal(res.outcome, 'failed');
  assert.equal(res.reason?.code, 'model_unavailable');
  assert.deepEqual(ctx.events, []);
});

test('P2-02: plain HTML snapshots mentioning zotseek-ocr-backup-version in prose are ignored instead of failing', async () => {
  const z = installZoteroStub();
  const validBackup = await buildOcrBackupHtml({
    sourcePdfKey: 'PDFKEY01',
    sourceParentKey: 'PARENT01',
    pages: ['Page one', 'Page two'],
  });
  const proseSnapshot = `<!DOCTYPE html><html><head><title>Docs Note</title></head><body><p>Format field: zotseek-ocr-backup-version</p></body></html>`;

  const files: Record<string, string> = {
    '/tmp/backup.html': validBackup.html,
    '/tmp/snapshot.html': proseSnapshot,
  };
  z.File = {
    getContentsAsync: async (p: string) => files[p],
  };
  const attachments: Record<number, any> = {
    10: {
      id: 10,
      key: 'HTMLBK01',
      attachmentContentType: 'text/html',
      getField: () => 'OCR Backup [PDFKEY01]',
      getFilePath: async () => '/tmp/backup.html',
    },
    11: {
      id: 11,
      key: 'SNAP0001',
      attachmentContentType: 'text/html',
      getField: () => 'Web Snapshot',
      getFilePath: async () => '/tmp/snapshot.html',
    },
  };
  const parent = {
    id: 1,
    getAttachments: () => [10, 11],
  };
  z.Items.get = (id: number) => (id === 1 ? parent : attachments[id]);

  const api = new ZoteroAPI();
  const candidates = await api.getOcrBackupHtmlCandidates(1);
  assert.equal(candidates.length, 1);
  assert.equal(candidates[0].htmlAttachmentKey, 'HTMLBK01');
  assert.equal(candidates[0].parse.ok, true);
});

test('P1-01 fallback: same cache bytes with drifted page count clears via transaction clearItemWords and recovers', async () => {
  const z = installZoteroStub();
  const raw = 'Page 1\fPage 2\fPage 3';
  const sha = await sha256Hex(raw);
  const events: string[] = [];

  let storedContent: string | null = raw;
  let storedPages = { indexedPages: 2, total: 3 }; // drifted page accounting!
  let storedVersion: number | false = 1;
  let unprocessed: any = null;
  let inTransaction = false;

  z.DB = {
    executeTransaction: async (fn: () => Promise<void>) => {
      events.push('tx:begin');
      inTransaction = true;
      try {
        await fn();
      } finally {
        inTransaction = false;
        events.push('tx:end');
      }
    },
  };
  z.File = {
    getContentsAsync: async () => storedContent,
  };
  z.Fulltext = {
    getItemVersion: async () => storedVersion,
    getPages: async () => storedPages,
    getItemCacheFile: () => ({
      path: '/tmp/.zotero-ft-cache',
      exists: () => storedContent !== null,
    }),
    clearItemWords: async (itemID: number) => {
      assert.equal(inTransaction, true, 'clearItemWords requires an active Zotero DB transaction');
      events.push(`clearItemWords:${itemID}`);
      storedContent = null;
      storedPages = { indexedPages: 0, total: 0 };
      storedVersion = false;
      unprocessed = null;
    },
    setItemContent: async (_libraryID: number, _key: string, data: any, version: number) => {
      events.push(`setItemContent:v${version}`);
      // Mirror Zotero fulltext.js:1102 fast version-only branch when content matches
      if (storedVersion !== false && storedContent === data.content) {
        storedVersion = version;
        return;
      }
      unprocessed = { ...data, version };
    },
    indexSyncedContent: async (itemID: number) => {
      events.push(`indexSyncedContent:${itemID}`);
      if (!unprocessed) return false;
      storedContent = unprocessed.content;
      storedPages = { indexedPages: unprocessed.indexedPages, total: unprocessed.totalPages };
      storedVersion = unprocessed.version;
      unprocessed = null;
      return true;
    },
  };

  const api = new ZoteroAPI();
  const res = await api.writeFulltextCacheFromOcrBackup(
    { id: 88, key: 'PDFKEY02', libraryID: 1 } as any,
    raw,
    3,
    sha,
  );
  assert.deepEqual(res, { ok: true });
  assert.deepEqual(storedPages, { indexedPages: 3, total: 3 });
  assert.deepEqual(events, [
    'setItemContent:v2',
    'indexSyncedContent:88',
    'tx:begin',
    'clearItemWords:88',
    'tx:end',
    'setItemContent:v1',
    'indexSyncedContent:88',
  ]);
});

test('P1-04: getOrCreateItemPk resolves inserted item_pk by stable identity instead of last_insert_rowid()', async () => {
  const z = installZoteroStub();
  const itemsByIdentity = new Map<string, number>();
  let nextItemPk = 1;
  let lastInsertRowid = 0;

  z.DB = {
    queryAsync: async (sql: string, params?: any[]) => {
      if (sql.includes('INSERT INTO zotseek.items')) {
        const key = `${params?.[0]}|${params?.[1]}`;
        itemsByIdentity.set(key, nextItemPk++);
        // Simulate Zotero background translatorCache write interleaving before the follow-up SELECT
        lastInsertRowid = 20;
      }
      return [];
    },
    valueQueryAsync: async (sql: string, params?: any[]) => {
      if (sql.includes('last_insert_rowid')) {
        return lastInsertRowid;
      }
      if (sql.includes('SELECT item_pk FROM zotseek.items WHERE library_key = ? AND item_key = ?')) {
        const key = `${params?.[0]}|${params?.[1]}`;
        return itemsByIdentity.get(key) ?? false;
      }
      return false;
    },
  };

  const store = new VectorStoreSQLite() as any;
  const pk = await store.getOrCreateItemPk({
    libraryKey: 'user',
    itemKey: 'H68LLKYS',
    title: 'Startup Race Paper',
    modelId: 'multilingual-e5-base',
    indexedAt: new Date().toISOString(),
    contentHash: 'hash123',
  });
  assert.equal(pk, 1, 'must return the real item_pk (1), not polluted last_insert_rowid (20)');
});
