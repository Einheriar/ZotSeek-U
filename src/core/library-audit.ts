import { parseIndexConfigFingerprint } from './index-freshness';
import { decodeItemIndexAttemptHistory } from './item-indexing';
import { isItemExcludedFromIndex, type IndexExclusionPolicy } from '../utils/index-exclusion';
import type { IndexingMode } from '../utils/chunker';

export const AUDIT_DEFAULT_PAGE_SIZE = 200;
export const AUDIT_MAX_PAGE_SIZE = 500;

export interface AuditCollectionScope {
  libraryKey: string;
  collectionKey: string;
  includeSubcollections: boolean;
}

type AuditPdfSource = {
  attachmentKey: string;
  state: 'missing' | 'different_parent' | 'not_pdf' | 'linked';
};

/** Metadata projected by the single, read-only SQLite audit statement. */
export interface AuditIndexRow {
  itemKey: string;
  title: string;
  itemType: string;
  matchedTag: string | null;
  indexedAt: string | null;
  configFingerprint: string | null;
  wasTruncated: number | null;
  pagesIndexed: number | null;
  pagesTotal: number | null;
  chunkCount: number;
  pdfChunkCount: number;
  pdfChunksWithoutKey: number;
  pdfSourcesJson: string | null;
  attemptJson: string | null;
}

export interface AuditIndexPageRequest extends AuditCollectionScope {
  libraryId: number;
  modelId: string;
  afterKey: string;
  pageSize: number;
  excludeTag: string;
}

export interface AuditIndexPage {
  rows: AuditIndexRow[];
  hasMore: boolean;
}

const CHECK_IDS = ['A01', 'A02', 'A03', 'A04'] as const;
type CheckId = typeof CHECK_IDS[number];
type CheckState = 'finding' | 'no_finding' | 'not_applicable' | 'not_checked';

type Finding = {
  checkId: CheckId;
  code: string;
  message: string;
  evidence: object;
};
type NotChecked = { checkId: CheckId; reason: string };

function auditItem(row: AuditIndexRow, libraryKey: string, modelId: string,
  currentMode: IndexingMode, exclusionPolicy: IndexExclusionPolicy) {
  const indexed = row.indexedAt !== null;
  const indexedMode = parseIndexConfigFingerprint(row.configFingerprint ?? '')?.mode ?? null;
  const currentlyExcluded = isItemExcludedFromIndex({
    itemType: row.itemType,
    getTags: () => row.matchedTag === null ? [] : [{ tag: row.matchedTag }],
  }, exclusionPolicy);
  const findings: Finding[] = [];
  const notChecked: NotChecked[] = [];
  const notApplicable = new Set<CheckId>();

  if (!indexed) {
    notApplicable.add('A01');
  } else if (row.wasTruncated === 1) {
    findings.push({ checkId: 'A01', code: 'index_truncated', message: 'The stored index records truncation.',
      evidence: { wasTruncated: true, chunkCount: row.chunkCount, pagesIndexed: row.pagesIndexed, pagesTotal: row.pagesTotal } });
  }

  const { pagesIndexed, pagesTotal } = row;
  if (!indexed || (indexedMode !== null && indexedMode !== 'full')) {
    notApplicable.add('A02');
  } else if (indexedMode === null) {
    notChecked.push({ checkId: 'A02', reason: 'indexed_mode_unknown' });
  } else if (pagesTotal === null || pagesTotal === 0) {
    notChecked.push({ checkId: 'A02', reason: 'pdf_page_count_unknown' });
  } else if (!Number.isInteger(pagesTotal) || pagesTotal < 0 || pagesIndexed === null ||
    !Number.isInteger(pagesIndexed) || pagesIndexed < 0 || pagesIndexed > pagesTotal) {
    notChecked.push({ checkId: 'A02', reason: 'pdf_page_counts_invalid' });
  } else if (pagesTotal === 1) {
    notApplicable.add('A02');
  } else if (pagesIndexed <= 1) {
    findings.push({ checkId: 'A02', code: 'pdf_low_page_coverage',
      message: `The stored PDF index covers ${pagesIndexed}/${pagesTotal} pages.`, evidence: { pagesIndexed, pagesTotal } });
  }

  let history: unknown = null;
  if (row.attemptJson !== null) {
    try {
      history = JSON.parse(row.attemptJson);
    } catch {
      // A legacy or malformed metadata value supplies no usable attempt evidence.
    }
  }
  const { lastPdfAttempt } = decodeItemIndexAttemptHistory(history, libraryKey, row.itemKey, modelId);
  if (lastPdfAttempt?.indexingMode === 'full' && Number.isFinite(Date.parse(lastPdfAttempt.attemptedAt))) {
    if (lastPdfAttempt.pdfDiagnostic.status === 'abstained' && lastPdfAttempt.pdfDiagnostic.reason === 'multiple-main') {
      findings.push({ checkId: 'A03', code: 'pdf_multiple_main_abstained',
        message: 'The last recorded Full-mode PDF attempt abstained because several attachments qualified as the main PDF.',
        evidence: { attemptedAt: lastPdfAttempt.attemptedAt, attemptOutcome: lastPdfAttempt.outcome,
          hasPdfChunks: row.pdfChunkCount > 0 } });
    }
  } else if ((currentlyExcluded && !indexed) ||
    (currentMode !== 'full' && (!indexed || (indexedMode !== null && indexedMode !== 'full')))) {
    notApplicable.add('A03');
  } else {
    notChecked.push({ checkId: 'A03', reason: 'pdf_attempt_missing' });
  }

  if (row.pdfChunkCount === 0) {
    notApplicable.add('A04');
  } else {
    if (row.pdfChunksWithoutKey > 0) notChecked.push({ checkId: 'A04', reason: 'pdf_provenance_missing' });
    const sources: AuditPdfSource[] = row.pdfSourcesJson === null ? [] : JSON.parse(row.pdfSourcesJson);
    if (sources.length > 1) {
      findings.push({ checkId: 'A04', code: 'indexed_pdf_sources_mixed',
        message: 'The stored PDF chunks reference multiple attachment keys.',
        evidence: { attachmentKeys: sources.map(source => source.attachmentKey), sourceCount: sources.length } });
    }
    const missing = sources.filter(source => source.state === 'missing');
    if (missing.length) {
      findings.push({ checkId: 'A04', code: 'indexed_pdf_attachment_missing',
        message: 'A PDF attachment referenced by the stored chunks is missing or trashed.', evidence: { attachments: missing } });
    }
    const mismatches = sources.filter(source => source.state === 'different_parent' || source.state === 'not_pdf');
    if (mismatches.length) {
      findings.push({ checkId: 'A04', code: 'indexed_pdf_attachment_mismatch',
        message: 'A stored PDF source is no longer a PDF attachment of this item.', evidence: { attachments: mismatches } });
    }
  }

  return {
    item: { libraryKey, itemKey: row.itemKey, title: row.title, indexed, indexedMode,
      indexedAt: row.indexedAt, currentlyExcluded, findings, notChecked },
    notApplicable,
  };
}

export function summarizeLibraryAudit(page: AuditIndexPage, scope: AuditCollectionScope, modelId: string,
  currentMode: IndexingMode, exclusionPolicy: IndexExclusionPolicy, includeNotChecked: boolean, nextCursor: string | null) {
  const checks = Object.fromEntries(CHECK_IDS.map(id => [id,
    { finding: 0, no_finding: 0, not_applicable: 0, not_checked: 0 },
  ])) as Record<CheckId, Record<CheckState, number>>;
  const summary = {
    scannedItems: page.rows.length,
    indexedItems: 0,
    unindexedItems: 0,
    itemsWithFindings: 0,
    checks,
    findingsByCode: {} as Record<string, number>,
    notCheckedByReason: {} as Record<string, number>,
  };
  const items = [];
  for (const row of page.rows) {
    const { item, notApplicable } = auditItem(row, scope.libraryKey, modelId, currentMode, exclusionPolicy);
    summary[item.indexed ? 'indexedItems' : 'unindexedItems']++;
    if (item.findings.length) summary.itemsWithFindings++;
    for (const { code } of item.findings) summary.findingsByCode[code] = (summary.findingsByCode[code] ?? 0) + 1;
    for (const { reason } of item.notChecked) summary.notCheckedByReason[reason] = (summary.notCheckedByReason[reason] ?? 0) + 1;
    for (const id of CHECK_IDS) {
      const state = item.findings.some(finding => finding.checkId === id) ? 'finding'
        : item.notChecked.some(gap => gap.checkId === id) ? 'not_checked'
          : notApplicable.has(id) ? 'not_applicable' : 'no_finding';
      checks[id][state]++;
    }
    if (item.findings.length || (includeNotChecked && item.notChecked.length)) items.push(item);
  }
  return { schemaVersion: 1, scope, modelId, currentMode, summary, items,
    pdfContentVerification: 'not_checked', hasMore: page.hasMore, nextCursor };
}
