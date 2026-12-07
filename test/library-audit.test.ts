import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarizeLibraryAudit, type AuditIndexRow } from '../src/core/library-audit';
import { VectorStoreSQLite } from '../src/core/vector-store-sqlite';
import { serializeIndexConfigFingerprint } from '../src/core/index-freshness';
import type { IndexingMode } from '../src/utils/chunker';

const scope = { libraryKey: 'user', collectionKey: 'COLLECTA', includeSubcollections: false };
const modelId = 'multilingual-e5-base';
const excluded = { excludeBooks: true, excludeTag: 'ignore' };

function fingerprint(mode: IndexingMode): string {
  return serializeIndexConfigFingerprint({ indexContractVersion: 2, mode, maxChunksPerPaper: 100,
    chunkStrategyVersion: 10, modelInputPolicy: 'fixture', pdfSourceIdentityVersion: 1 });
}

function row(itemKey: string, overrides: Partial<AuditIndexRow> = {}): AuditIndexRow {
  return { itemKey, title: itemKey, itemType: 'journalArticle', matchedTag: null,
    indexedAt: '2026-12-06T00:00:00Z', configFingerprint: fingerprint('full'), wasTruncated: 0,
    pagesIndexed: 4, pagesTotal: 4, chunkCount: 4, pdfChunkCount: 4, pdfChunksWithoutKey: 0,
    pdfSourcesJson: JSON.stringify([{ attachmentKey: 'PDFKEYAA', state: 'linked' }]), attemptJson: null, ...overrides };
}

function audit(rows: AuditIndexRow[], includeNotChecked = true) {
  return summarizeLibraryAudit({ rows, hasMore: false }, scope, modelId, 'full', excluded, includeNotChecked, null);
}

test('audit distinguishes proven truncation, suspicious PDF coverage, and non-PDF indexing modes', () => {
  const result = audit([
    row('ITEMAAA1', { wasTruncated: 1, pagesIndexed: 1, itemType: 'book' }),
    row('ITEMAAA2', { pagesIndexed: 1, pagesTotal: 1, chunkCount: 500 }),
    row('ITEMAAA3', { configFingerprint: fingerprint('notes'), pagesIndexed: 0, pdfChunkCount: 0 }),
    row('ITEMAAA4', { pagesIndexed: 0, pagesTotal: 0, pdfChunkCount: 0 }),
    row('ITEMAAA5', { configFingerprint: null, pagesIndexed: 1 }),
  ]);
  assert.deepEqual(result.summary.findingsByCode, { index_truncated: 1, pdf_low_page_coverage: 1 });
  assert.equal(result.summary.itemsWithFindings, 1);
  assert.equal(result.summary.checks.A02.not_applicable, 2);
  assert.equal(result.summary.checks.A02.not_checked, 2);
  assert.equal(result.items[0].currentlyExcluded, true);
  assert.equal(result.summary.notCheckedByReason.pdf_page_count_unknown, 1);
  assert.equal(result.summary.notCheckedByReason.indexed_mode_unknown, 1);
  assert.equal(audit([row('ITEMAAA5', { configFingerprint: null })], false).items.length, 0);
});

test('PDF attempt evidence is identity- and model-bound, and can coexist with surviving PDF chunks', () => {
  const attempt = { itemKey: 'ITEMAAA1', libraryKey: 'user', modelId, indexingMode: 'full', outcome: 'failed',
    attemptedAt: '2026-12-07T01:00:00Z', pdfDiagnostic: { status: 'abstained', reason: 'multiple-main' } };
  const result = audit([
    row('ITEMAAA1', { attemptJson: JSON.stringify({ lastPdfAttempt: attempt }) }),
    row('ITEMAAA2', { attemptJson: JSON.stringify({ lastPdfAttempt: { ...attempt, itemKey: 'ITEMAAA2', modelId: 'other' } }) }),
    row('ITEMAAA3', { attemptJson: JSON.stringify({ lastPdfAttempt: { ...attempt,
      itemKey: 'ITEMAAA3', pdfDiagnostic: { status: 'selected', reason: null } } }) }),
  ]);
  assert.deepEqual(result.summary.checks.A03, { finding: 1, no_finding: 1, not_applicable: 0, not_checked: 1 });
  assert.deepEqual(result.items[0].findings[0].evidence, {
    attemptedAt: attempt.attemptedAt, attemptOutcome: 'failed', hasPdfChunks: true,
  });
});

test('audit keeps a provenance evidence gap alongside known missing and mismatched attachments', () => {
  const result = audit([row('ITEMAAA1', { pdfChunksWithoutKey: 1, pdfSourcesJson: JSON.stringify([
    { attachmentKey: 'PDFKEYAA', state: 'missing' }, { attachmentKey: 'PDFKEYAB', state: 'different_parent' },
  ]) })]);
  assert.deepEqual(result.summary.findingsByCode, {
    indexed_pdf_sources_mixed: 1, indexed_pdf_attachment_missing: 1, indexed_pdf_attachment_mismatch: 1,
  });
  assert.equal(result.summary.checks.A04.finding, 1);
  assert.equal(result.summary.checks.A04.not_checked, 0);
  assert.equal(result.summary.notCheckedByReason.pdf_provenance_missing, 1);
  assert.equal(result.pdfContentVerification, 'not_checked');
});

test('a cold audit fails without initializing, querying or repairing storage', async () => {
  const store = new VectorStoreSQLite();
  store.init = async () => { assert.fail('audit attempted to initialize the index'); };
  await assert.rejects(store.readCollectionAuditPage({ ...scope, modelId, libraryId: 1,
    afterKey: '', pageSize: 1, excludeTag: '' }), /initialized ZotSeek index is unavailable/);
});
