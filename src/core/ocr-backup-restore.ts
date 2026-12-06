/**
 * On-demand restore coordinator for OCR Backup HTML (v1) attachments.
 *
 * Strictly read-only when `dryRun` is true (default). When `dryRun` is false,
 * verifies HTML integrity, source PDF presence, physical page count, and
 * optional source PDF SHA-256 before writing Zotero's full-text cache via
 * official internal Fulltext APIs and re-indexing via ZotSeek's single-item
 * cache-source path.
 */

import type { IndexingMode } from '../utils/chunker';
import type { FulltextCacheState, OcrBackupAttachmentCandidate, ZoteroAttachment } from '../utils/zotero-api';
import type { ItemIndexReason, ItemIndexResult, ItemPdfAttemptDiagnostic } from './item-indexing';
import { PDF_SOURCES } from './search-policy';
import { CLOUD_SLOT_SELECTION_ID } from './model-registry';
import type { CloudProviderId } from './cloud-model-config';

export interface OcrBackupRestoreRequest {
  libraryKey?: string;
  itemKey?: string;
  pdfAttachmentKey?: string;
  collectionKey?: string;
  includeSubcollections?: boolean;
  /** Defaults to true (read-only preview). Must be explicitly false to write. */
  dryRun?: boolean;
  /** Re-index matching backups even when cache and active-model index already match. */
  force?: boolean;
}

export type OcrBackupRestoreOutcome =
  | 'preview'
  | 'completed'
  | 'partial'
  | 'failed'
  | 'busy';

export type OcrBackupRestoreItemStatus =
  | 'already_current'
  | 'would_index_only'
  | 'would_restore_and_index'
  | 'indexed_only'
  | 'restored_and_indexed'
  | 'skipped'
  | 'failed';

export interface OcrBackupRestoreItemEntry {
  libraryKey: string;
  itemKey: string;
  pdfAttachmentKey?: string;
  htmlAttachmentKey?: string;
  status: OcrBackupRestoreItemStatus;
  cacheAction: 'none' | 'would_restore' | 'restored';
  indexAction: 'none' | 'would_index' | 'indexed';
  pagesTotal?: number;
  ftSha256?: string;
  ocrModel?: string;
  reason?: ItemIndexReason;
}

export interface OcrBackupRestoreCounts {
  scannedItems: number;
  backupsFound: number;
  alreadyCurrent: number;
  indexOnly: number;
  restoredAndIndexed: number;
  skipped: number;
  failed: number;
}

export interface OcrBackupRestoreScope {
  type: 'item' | 'collection' | 'library';
  libraryKey: string;
  itemKey?: string;
  pdfAttachmentKey?: string;
  collectionKey?: string;
  includeSubcollections?: boolean;
}

export interface OcrBackupRestoreResult {
  scope: OcrBackupRestoreScope;
  dryRun: boolean;
  force: boolean;
  modelId: string;
  indexingMode: IndexingMode;
  outcome: OcrBackupRestoreOutcome;
  attemptedAt: string;
  reason?: ItemIndexReason;
  counts: OcrBackupRestoreCounts;
  items: OcrBackupRestoreItemEntry[];
}

export interface NormalizedOcrBackupRestoreRequest {
  scope: OcrBackupRestoreScope;
  dryRun: boolean;
  force: boolean;
}

export interface OcrBackupRestoreTargetItem {
  id: number;
  libraryKey: string;
  itemKey: string;
  title: string;
  excluded: boolean;
}

export interface OcrBackupRestoreCurrentIndexState {
  indexed: boolean;
  sources: string[];
  pdfAttachmentKey?: string;
  lastPdfAttempt: ItemPdfAttemptDiagnostic | null;
}

export interface OcrBackupRestoreDeps {
  getModelId: () => string;
  getIndexingMode: () => IndexingMode;
  isModelOperational: () => boolean | Promise<boolean>;
  tryAcquireLock: () => symbol | null;
  releaseLock: (token: symbol) => void;
  resolveScopeItems: (scope: OcrBackupRestoreScope) => Promise<OcrBackupRestoreTargetItem[]>;
  getOcrBackupCandidates: (parentItemId: number, targetPdfKey?: string) => Promise<OcrBackupAttachmentCandidate[]>;
  getChildPdfAttachment: (parentItemId: number, pdfAttachmentKey: string) => Promise<ZoteroAttachment | null>;
  getPdfPhysicalPageCount: (attachmentId: number) => Promise<number | null>;
  readAttachmentFileSha256: (attachment: ZoteroAttachment) => Promise<string | null>;
  readFulltextCacheState: (attachment: ZoteroAttachment) => Promise<FulltextCacheState>;
  writeFulltextCache: (
    attachment: ZoteroAttachment,
    rawContent: string,
    totalPages: number,
    expectedSha256: string,
  ) => Promise<{ ok: true } | { ok: false; reason: string }>;
  getCurrentIndexState: (
    libraryKey: string,
    itemKey: string,
    modelId: string,
  ) => Promise<OcrBackupRestoreCurrentIndexState>;
  indexItemFromCache: (
    request: {
      libraryKey: string;
      itemKey: string;
      pdfAttachmentKey: string;
      force: true;
      pdfTextSource: 'zotero-fulltext-cache';
    },
    operationToken: symbol,
  ) => Promise<ItemIndexResult>;
}

const ZOTERO_KEY_RE = /^[A-Z0-9]{8}$/i;
const LIBRARY_KEY_RE = /^(user|group:[1-9]\d*)$/;

export function normalizeOcrBackupRestoreRequest(
  request: OcrBackupRestoreRequest,
): NormalizedOcrBackupRestoreRequest {
  if (!request || typeof request !== 'object' || Array.isArray(request)) {
    throw new Error('Request must be an object.');
  }
  const rawLibraryKey = request.libraryKey === undefined ? 'user' : request.libraryKey;
  if (typeof rawLibraryKey !== 'string' || !LIBRARY_KEY_RE.test(rawLibraryKey.trim())) {
    throw new Error('libraryKey must be "user" or "group:<groupID>".');
  }
  const libraryKey = rawLibraryKey.trim();

  if (request.dryRun !== undefined && typeof request.dryRun !== 'boolean') {
    throw new Error('dryRun must be a boolean.');
  }
  if (request.force !== undefined && typeof request.force !== 'boolean') {
    throw new Error('force must be a boolean.');
  }
  if (request.includeSubcollections !== undefined && typeof request.includeSubcollections !== 'boolean') {
    throw new Error('includeSubcollections must be a boolean.');
  }

  const itemKey = request.itemKey === undefined
    ? undefined
    : String(request.itemKey).trim().toUpperCase();
  if (request.itemKey !== undefined && !ZOTERO_KEY_RE.test(itemKey || '')) {
    throw new Error('itemKey must be an 8-character Zotero key.');
  }

  const collectionKey = request.collectionKey === undefined
    ? undefined
    : String(request.collectionKey).trim().toUpperCase();
  if (request.collectionKey !== undefined && !ZOTERO_KEY_RE.test(collectionKey || '')) {
    throw new Error('collectionKey must be an 8-character Zotero key.');
  }

  const pdfAttachmentKey = request.pdfAttachmentKey === undefined
    ? undefined
    : String(request.pdfAttachmentKey).trim().toUpperCase();
  if (request.pdfAttachmentKey !== undefined && !ZOTERO_KEY_RE.test(pdfAttachmentKey || '')) {
    throw new Error('pdfAttachmentKey must be an 8-character Zotero key.');
  }

  if (itemKey && collectionKey) {
    throw new Error('Specify either itemKey or collectionKey, not both.');
  }
  if (pdfAttachmentKey && !itemKey) {
    throw new Error('pdfAttachmentKey requires itemKey.');
  }
  if (request.includeSubcollections !== undefined && !collectionKey) {
    throw new Error('includeSubcollections requires collectionKey.');
  }

  const scope: OcrBackupRestoreScope = itemKey
    ? {
        type: 'item',
        libraryKey,
        itemKey,
        ...(pdfAttachmentKey ? { pdfAttachmentKey } : {}),
      }
    : collectionKey
      ? {
          type: 'collection',
          libraryKey,
          collectionKey,
          includeSubcollections: request.includeSubcollections !== false,
        }
      : {
          type: 'library',
          libraryKey,
        };

  return {
    scope,
    dryRun: request.dryRun !== false,
    force: request.force === true,
  };
}

function emptyCounts(): OcrBackupRestoreCounts {
  return {
    scannedItems: 0,
    backupsFound: 0,
    alreadyCurrent: 0,
    indexOnly: 0,
    restoredAndIndexed: 0,
    skipped: 0,
    failed: 0,
  };
}

function isIndexMatchingCacheBackup(
  state: OcrBackupRestoreCurrentIndexState,
  pdfAttachmentKey: string,
  expectedFtSha256: string,
): boolean {
  if (!state.indexed) return false;
  if (!PDF_SOURCES.some(source => state.sources.includes(source))) return false;
  if (state.pdfAttachmentKey !== pdfAttachmentKey) return false;
  const pdfAttempt = state.lastPdfAttempt;
  if (!pdfAttempt) return false;
  const usedCache = (pdfAttempt.pdfDiagnostic?.textSource ?? pdfAttempt.pdfTextSource) === 'zotero-fulltext-cache';
  const attemptPdfKey = pdfAttempt.pdfDiagnostic?.attachmentKey ?? pdfAttempt.pdfAttachmentKey;
  const succeeded = pdfAttempt.outcome === 'indexed' || pdfAttempt.outcome === 'updated';
  // Require an exact content SHA-256 match so a revised OCR backup and cache
  // cannot be mistaken for an already-synchronized older index.
  const indexedTextSha256 = pdfAttempt.pdfDiagnostic?.textSha256;
  return usedCache &&
    attemptPdfKey === pdfAttachmentKey &&
    succeeded &&
    indexedTextSha256 === expectedFtSha256;
}

export interface RestoreModelReadinessInput {
  baseOperational: boolean;
  selectionId: string;
  runtime: 'onnx' | 'server' | 'cloud';
  cloudProvider?: CloudProviderId;
  isCloudConfigured: () => boolean;
  hasCloudConsent: (provider: CloudProviderId) => boolean;
  isCloudVerified: (provider: CloudProviderId) => boolean;
  hasCloudApiKey: (provider: CloudProviderId) => Promise<boolean>;
}

/**
 * Verify model readiness before any cache mutation occurs.
 * For Cloud models, enforces configuration, disclosure consent, connection
 * verification, and a stored API key up front rather than waiting for embedding.
 */
export async function isModelOperationalForRestore(
  input: RestoreModelReadinessInput,
): Promise<boolean> {
  if (!input.baseOperational) return false;
  if (input.selectionId === CLOUD_SLOT_SELECTION_ID || input.runtime === 'cloud') {
    const provider = input.cloudProvider;
    if (!provider) return false;
    if (!input.isCloudConfigured()) return false;
    if (!input.hasCloudConsent(provider)) return false;
    if (!input.isCloudVerified(provider)) return false;
    if (!(await input.hasCloudApiKey(provider))) return false;
  }
  return true;
}

export async function runOcrBackupRestore(
  rawRequest: OcrBackupRestoreRequest,
  deps: OcrBackupRestoreDeps,
): Promise<OcrBackupRestoreResult> {
  const { scope, dryRun, force } = normalizeOcrBackupRestoreRequest(rawRequest);
  const attemptedAt = new Date().toISOString();
  const modelId = deps.getModelId();
  const indexingMode = deps.getIndexingMode();
  const counts = emptyCounts();
  const entries: OcrBackupRestoreItemEntry[] = [];

  if (indexingMode !== 'full') {
    return {
      scope,
      dryRun,
      force,
      modelId,
      indexingMode,
      outcome: 'failed',
      attemptedAt,
      reason: {
        code: 'pdf_mode_required',
        message: 'OCR backup restore requires the Full indexing mode.',
      },
      counts,
      items: entries,
    };
  }

  let operationToken: symbol | null = null;
  if (!dryRun) {
    if (!(await deps.isModelOperational())) {
      return {
        scope,
        dryRun,
        force,
        modelId,
        indexingMode,
        outcome: 'failed',
        attemptedAt,
        reason: {
          code: 'model_unavailable',
          message: 'The active embedding model is not ready or lacks required consent/verification.',
        },
        counts,
        items: entries,
      };
    }
    operationToken = deps.tryAcquireLock();
    if (operationToken === null) {
      return {
        scope,
        dryRun,
        force,
        modelId,
        indexingMode,
        outcome: 'busy',
        attemptedAt,
        reason: {
          code: 'index_busy',
          message: 'Another indexing operation is already running.',
        },
        counts,
        items: entries,
      };
    }
  }

  try {
    const targets = await deps.resolveScopeItems(scope);
    counts.scannedItems = targets.length;

    for (const target of targets) {
      const candidates = await deps.getOcrBackupCandidates(target.id, scope.pdfAttachmentKey);
      if (candidates.length === 0) {
        if (scope.type === 'item') {
          counts.skipped++;
          entries.push({
            libraryKey: target.libraryKey,
            itemKey: target.itemKey,
            ...(scope.pdfAttachmentKey ? { pdfAttachmentKey: scope.pdfAttachmentKey } : {}),
            status: 'skipped',
            cacheAction: 'none',
            indexAction: 'none',
            reason: {
              code: 'backup_not_found',
              message: 'No matching OCR Backup HTML attachment was found on this item.',
            },
          });
        }
        continue;
      }

      counts.backupsFound += candidates.length;

      // Detect duplicate valid/declared backups targeting the same source PDF key.
      const countByPdfKey = new Map<string, number>();
      for (const candidate of candidates) {
        const key = candidate.parse.ok
          ? candidate.parse.meta.sourcePdfKey
          : candidate.parse.meta?.sourcePdfKey?.toUpperCase();
        if (key) countByPdfKey.set(key, (countByPdfKey.get(key) || 0) + 1);
      }

      for (const candidate of candidates) {
        if (!candidate.parse.ok) {
          counts.failed++;
          entries.push({
            libraryKey: target.libraryKey,
            itemKey: target.itemKey,
            ...(candidate.parse.meta?.sourcePdfKey ? { pdfAttachmentKey: candidate.parse.meta.sourcePdfKey } : {}),
            htmlAttachmentKey: candidate.htmlAttachmentKey,
            status: 'failed',
            cacheAction: 'none',
            indexAction: 'none',
            reason: {
              code: `backup_${candidate.parse.code}`,
              message: candidate.parse.message,
            },
          });
          continue;
        }

        const { meta, rawContent } = candidate.parse;
        const baseEntry = {
          libraryKey: target.libraryKey,
          itemKey: target.itemKey,
          pdfAttachmentKey: meta.sourcePdfKey,
          htmlAttachmentKey: candidate.htmlAttachmentKey,
          pagesTotal: meta.pagesTotal,
          ftSha256: meta.ftSha256,
          ...(meta.ocrModel ? { ocrModel: meta.ocrModel } : {}),
        };

        if ((countByPdfKey.get(meta.sourcePdfKey) || 0) > 1) {
          counts.failed++;
          entries.push({
            ...baseEntry,
            status: 'failed',
            cacheAction: 'none',
            indexAction: 'none',
            reason: {
              code: 'duplicate_backup_html',
              message: `Multiple OCR Backup HTML attachments target PDF ${meta.sourcePdfKey}; keep only one before restoring.`,
            },
          });
          continue;
        }

        if (meta.sourceParentKey !== target.itemKey) {
          counts.failed++;
          entries.push({
            ...baseEntry,
            status: 'failed',
            cacheAction: 'none',
            indexAction: 'none',
            reason: {
              code: 'parent_key_mismatch',
              message: `Backup HTML declares parent ${meta.sourceParentKey}, which does not match live parent ${target.itemKey}.`,
            },
          });
          continue;
        }

        if (target.excluded) {
          counts.skipped++;
          entries.push({
            ...baseEntry,
            status: 'skipped',
            cacheAction: 'none',
            indexAction: 'none',
            reason: {
              code: 'excluded_from_index',
              message: 'This item is excluded by the current indexing policy.',
            },
          });
          continue;
        }

        if (!target.title.trim()) {
          counts.skipped++;
          entries.push({
            ...baseEntry,
            status: 'skipped',
            cacheAction: 'none',
            indexAction: 'none',
            reason: {
              code: 'no_title',
              message: 'This item has no title and cannot be indexed.',
            },
          });
          continue;
        }

        const pdfAttachment = await deps.getChildPdfAttachment(target.id, meta.sourcePdfKey);
        if (!pdfAttachment) {
          counts.failed++;
          entries.push({
            ...baseEntry,
            status: 'failed',
            cacheAction: 'none',
            indexAction: 'none',
            reason: {
              code: 'source_pdf_not_found',
              message: `Source PDF attachment ${meta.sourcePdfKey} was not found under parent ${target.itemKey}.`,
            },
          });
          continue;
        }

        const physicalPages = await deps.getPdfPhysicalPageCount(pdfAttachment.id);
        if (physicalPages === null) {
          counts.failed++;
          entries.push({
            ...baseEntry,
            status: 'failed',
            cacheAction: 'none',
            indexAction: 'none',
            reason: {
              code: 'pdf_unavailable',
              message: `Could not read physical page count for source PDF ${meta.sourcePdfKey}.`,
            },
          });
          continue;
        }
        if (physicalPages !== meta.pagesTotal) {
          counts.failed++;
          entries.push({
            ...baseEntry,
            status: 'failed',
            cacheAction: 'none',
            indexAction: 'none',
            reason: {
              code: 'page_count_mismatch',
              message: `Source PDF ${meta.sourcePdfKey} has ${physicalPages} pages, but backup HTML declares ${meta.pagesTotal}.`,
            },
          });
          continue;
        }

        if (meta.sourcePdfSha256) {
          const actualPdfSha256 = await deps.readAttachmentFileSha256(pdfAttachment);
          if (!actualPdfSha256 || actualPdfSha256 !== meta.sourcePdfSha256) {
            counts.failed++;
            entries.push({
              ...baseEntry,
              status: 'failed',
              cacheAction: 'none',
              indexAction: 'none',
              reason: {
                code: 'source_pdf_sha256_mismatch',
                message: `Source PDF ${meta.sourcePdfKey} bytes do not match zotseek-source-pdf-sha256 in the backup HTML.`,
              },
            });
            continue;
          }
        }

        const cacheState = await deps.readFulltextCacheState(pdfAttachment);
        const cacheMatches =
          cacheState.exists &&
          cacheState.indexedPages === meta.pagesTotal &&
          cacheState.totalPages === meta.pagesTotal &&
          cacheState.sha256 === meta.ftSha256;

        const indexState = await deps.getCurrentIndexState(target.libraryKey, target.itemKey, modelId);
        const indexMatches = !force && isIndexMatchingCacheBackup(indexState, meta.sourcePdfKey, meta.ftSha256);

        if (cacheMatches && indexMatches) {
          counts.alreadyCurrent++;
          entries.push({
            ...baseEntry,
            status: 'already_current',
            cacheAction: 'none',
            indexAction: 'none',
          });
          continue;
        }

        if (dryRun) {
          if (cacheMatches) {
            counts.indexOnly++;
            entries.push({
              ...baseEntry,
              status: 'would_index_only',
              cacheAction: 'none',
              indexAction: 'would_index',
            });
          } else {
            counts.restoredAndIndexed++;
            entries.push({
              ...baseEntry,
              status: 'would_restore_and_index',
              cacheAction: 'would_restore',
              indexAction: 'would_index',
            });
          }
          continue;
        }

        // Guard against configuration changes mid-batch before mutating state.
        if (deps.getModelId() !== modelId || deps.getIndexingMode() !== indexingMode) {
          counts.failed++;
          entries.push({
            ...baseEntry,
            status: 'failed',
            cacheAction: 'none',
            indexAction: 'none',
            reason: {
              code: 'configuration_changed',
              message: 'Model or indexing mode changed during OCR backup restore.',
            },
          });
          break;
        }

        let cacheRestored = false;
        if (!cacheMatches) {
          const written = await deps.writeFulltextCache(
            pdfAttachment,
            rawContent,
            meta.pagesTotal,
            meta.ftSha256,
          );
          if (!written.ok) {
            counts.failed++;
            entries.push({
              ...baseEntry,
              status: 'failed',
              cacheAction: 'none',
              indexAction: 'none',
              reason: {
                code: 'cache_write_failed',
                message: written.reason,
              },
            });
            continue;
          }
          cacheRestored = true;
        }

        const indexResult = await deps.indexItemFromCache(
          {
            libraryKey: target.libraryKey,
            itemKey: target.itemKey,
            pdfAttachmentKey: meta.sourcePdfKey,
            force: true,
            pdfTextSource: 'zotero-fulltext-cache',
          },
          operationToken!,
        );

        const indexedOk = indexResult.outcome === 'indexed' ||
          indexResult.outcome === 'updated' ||
          indexResult.outcome === 'unchanged';
        if (!indexedOk) {
          counts.failed++;
          entries.push({
            ...baseEntry,
            status: 'failed',
            cacheAction: cacheRestored ? 'restored' : 'none',
            indexAction: 'none',
            reason: indexResult.reason || {
              code: 'index_failed',
              message: `Indexing after restore ended with outcome "${indexResult.outcome}".`,
            },
          });
          continue;
        }

        if (cacheRestored) {
          counts.restoredAndIndexed++;
          entries.push({
            ...baseEntry,
            status: 'restored_and_indexed',
            cacheAction: 'restored',
            indexAction: 'indexed',
          });
        } else {
          counts.indexOnly++;
          entries.push({
            ...baseEntry,
            status: 'indexed_only',
            cacheAction: 'none',
            indexAction: 'indexed',
          });
        }
      }
    }

    let outcome: OcrBackupRestoreOutcome;
    if (dryRun) {
      outcome = 'preview';
    } else if (counts.failed === 0) {
      outcome = 'completed';
    } else if (counts.restoredAndIndexed + counts.indexOnly + counts.alreadyCurrent > 0) {
      outcome = 'partial';
    } else {
      outcome = 'failed';
    }

    return {
      scope,
      dryRun,
      force,
      modelId,
      indexingMode,
      outcome,
      attemptedAt,
      counts,
      items: entries,
    };
  } finally {
    if (operationToken !== null) {
      deps.releaseLock(operationToken);
    }
  }
}
