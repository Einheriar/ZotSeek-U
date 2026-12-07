import {
  buildOcrBackupHtml,
  normalizePageLineEndings,
  parseAndVerifyOcrBackupHtml,
  type OcrBackupParseSuccess,
} from '../utils/ocr-backup-html';
import type { OcrBackupAttachmentCandidate, ZoteroAttachment } from '../utils/zotero-api';

export const OCR_BACKUP_MAX_PAGES = 2000;
export const OCR_BACKUP_MAX_REQUEST_BYTES = 8 * 1024 * 1024;

type BackupVersion = { itemKey: string; ftSha256: string };

export interface OcrBackupCreateRequest {
  libraryKey: string;
  itemKey: string;
  pdfAttachmentKey: string;
  pages: string[];
  dryRun: boolean;
  ocrModel?: string;
  sourcePdfSha256?: string;
  replaceBackup?: BackupVersion;
}

type Outcome = 'would_create' | 'would_replace' | 'created' | 'unchanged' | 'replaced';
type BackupErrorStatus = 400 | 403 | 404 | 409 | 413 | 500;

export class OcrBackupCreateError extends Error {
  constructor(
    readonly status: BackupErrorStatus,
    readonly code: string,
    message: string,
    readonly backupItemKeys: string[] = [],
    readonly existingBackup?: BackupVersion,
  ) {
    super(message);
  }
}

function asRecord(value: unknown, allowed: string[]): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.keys(value).some(key => !allowed.includes(key))) {
    throw new OcrBackupCreateError(400, 'invalid_arguments', 'Expected a JSON object with only supported fields.');
  }
  return value as Record<string, unknown>;
}

function normalizeKey(value: unknown, field: string): string {
  const key = typeof value === 'string' ? value.trim().toUpperCase() : '';
  if (!/^[A-Z0-9]{8}$/.test(key)) {
    throw new OcrBackupCreateError(400, 'invalid_arguments', `${field} must be an 8-character Zotero key.`);
  }
  return key;
}

function normalizeHash(value: unknown, field: string): string {
  if (typeof value !== 'string' || !/^[0-9a-f]{64}$/i.test(value)) {
    throw new OcrBackupCreateError(400, 'invalid_arguments', `${field} must be a SHA-256 hex digest.`);
  }
  return value.toLowerCase();
}

export function normalizeOcrBackupCreateRequest(body: unknown, contentLength: unknown): OcrBackupCreateRequest {
  const length = typeof contentLength === 'string' && /^\d+$/.test(contentLength) ? Number(contentLength) : null;
  if (length !== null && length > OCR_BACKUP_MAX_REQUEST_BYTES) {
    throw new OcrBackupCreateError(413, 'payload_too_large', 'The JSON body exceeds 8 MiB.');
  }
  const data = asRecord(body, ['libraryKey', 'itemKey', 'pdfAttachmentKey', 'pages', 'dryRun',
    'ocrModel', 'sourcePdfSha256', 'replaceBackup']);
  const { pages, ocrModel, sourcePdfSha256, replaceBackup, dryRun = true } = data;
  if ((length === null && new TextEncoder().encode(JSON.stringify(data)).length > OCR_BACKUP_MAX_REQUEST_BYTES) ||
      (Array.isArray(pages) && pages.length > OCR_BACKUP_MAX_PAGES)) {
    throw new OcrBackupCreateError(413, 'payload_too_large', 'The request exceeds 2,000 pages or 8 MiB.');
  }
  const libraryKey = typeof data.libraryKey === 'string' ? data.libraryKey.trim() : '';
  if (libraryKey !== 'user' && (!/^group:[1-9]\d*$/.test(libraryKey) || !Number.isSafeInteger(Number(libraryKey.slice(6))))) {
    throw new OcrBackupCreateError(400, 'invalid_arguments', 'libraryKey must be user or group:<groupID>.');
  }
  if (typeof dryRun !== 'boolean' || (ocrModel !== undefined && (typeof ocrModel !== 'string' || /[\uD800-\uDFFF]/u.test(ocrModel)))) {
    throw new OcrBackupCreateError(400, 'invalid_arguments', 'dryRun must be boolean and ocrModel must be valid text.');
  }
  if (!Array.isArray(pages) || !pages.length ||
      pages.some(page => typeof page !== 'string' || /[\f\uD800-\uDFFF]/u.test(page)) ||
      !pages.some(page => page.trim())) {
    throw new OcrBackupCreateError(400, 'invalid_pages', 'Send one text string per PDF page, with no form feeds and at least one nonblank page.');
  }
  const replacement = replaceBackup === undefined ? null : asRecord(replaceBackup, ['itemKey', 'ftSha256']);
  return {
    libraryKey,
    itemKey: normalizeKey(data.itemKey, 'itemKey'),
    pdfAttachmentKey: normalizeKey(data.pdfAttachmentKey, 'pdfAttachmentKey'),
    pages: pages.map(normalizePageLineEndings),
    dryRun,
    ...(ocrModel?.trim() ? { ocrModel: ocrModel.trim() } : {}),
    ...(sourcePdfSha256 === undefined ? {} : { sourcePdfSha256: normalizeHash(sourcePdfSha256, 'sourcePdfSha256') }),
    ...(replacement ? { replaceBackup: {
      itemKey: normalizeKey(replacement.itemKey, 'replaceBackup.itemKey'),
      ftSha256: normalizeHash(replacement.ftSha256, 'replaceBackup.ftSha256'),
    } } : {}),
  };
}

export interface OcrBackupCreateDependencies {
  tryAcquireLock(): symbol | null;
  releaseLock(token: symbol): void;
  resolveTarget(): { parentId: number; pdf: ZoteroAttachment };
  getPdfPhysicalPageCount(attachmentId: number): Promise<number | null>;
  readPdfSha256(pdf: ZoteroAttachment): Promise<string | null>;
  getCandidates(parentId: number, pdfKey: string): Promise<OcrBackupAttachmentCandidate[]>;
  saveHtml(parentId: number, pdfKey: string, html: string): Promise<ZoteroAttachment>;
  readHtml(attachment: ZoteroAttachment): Promise<string | null>;
  trashHtml(parentId: number, attachmentId: number, attachmentKey: string): Promise<void>;
}

type ValidBackup = OcrBackupAttachmentCandidate & { parse: OcrBackupParseSuccess };

/** Persist only an HTML attachment. The PDF cache and index belong to the restore operation. */
export async function runOcrBackupCreate(request: OcrBackupCreateRequest, deps: OcrBackupCreateDependencies) {
  const { libraryKey, itemKey, pdfAttachmentKey, pages, dryRun, replaceBackup, sourcePdfSha256 } = request;
  const token = dryRun ? null : deps.tryAcquireLock();
  if (!dryRun && !token) throw new OcrBackupCreateError(409, 'busy', 'Another indexing or OCR backup operation is active.');

  try {
    const { parentId, pdf } = deps.resolveTarget();
    const pagesTotal = await deps.getPdfPhysicalPageCount(pdf.id);
    if (pagesTotal === null) throw new OcrBackupCreateError(404, 'source_pdf_unavailable', 'The source PDF must be present and readable locally.');
    if (pagesTotal !== pages.length) {
      throw new OcrBackupCreateError(400, 'page_count_mismatch', `The PDF has ${pagesTotal} physical pages. Received ${pages.length} page slots.`);
    }

    let observedPdfSha256: string | null | undefined;
    const verifySourceHash = async (expected: string, backupKey?: string) => {
      if (observedPdfSha256 === undefined) observedPdfSha256 = await deps.readPdfSha256(pdf);
      if (!observedPdfSha256) throw new OcrBackupCreateError(404, 'source_pdf_unavailable', 'Unable to read source PDF bytes.');
      if (observedPdfSha256 !== expected) {
        throw new OcrBackupCreateError(409, 'source_pdf_sha256_mismatch', 'The source PDF SHA-256 has changed.', backupKey ? [backupKey] : []);
      }
    };
    if (sourcePdfSha256) await verifySourceHash(sourcePdfSha256);
    const { html, sha256: ftSha256 } = await buildOcrBackupHtml({
      sourcePdfKey: pdfAttachmentKey, sourceParentKey: itemKey, pages,
      sourcePdfSha256, ocrModel: request.ocrModel, updatedAt: new Date().toISOString(), includeJsonSlot: true,
    });
    const isRequestedText = (parsed: OcrBackupParseSuccess) => parsed.meta.ftSha256 === ftSha256 &&
      parsed.pages.length === pagesTotal && parsed.pages.every((page, index) => page === pages[index]);
    const isBound = (parsed: OcrBackupParseSuccess) => parsed.meta.sourceParentKey === itemKey &&
      parsed.meta.sourcePdfKey === pdfAttachmentKey;
    const verifies = async (payload: string) => {
      const parsed = await parseAndVerifyOcrBackupHtml(payload);
      return parsed.ok && isBound(parsed) && isRequestedText(parsed) &&
        parsed.meta.sourcePdfSha256 === sourcePdfSha256 && parsed.meta.ocrModel === request.ocrModel;
    };
    if (!await verifies(html)) throw new OcrBackupCreateError(500, 'backup_verification_failed', 'Generated HTML failed validation.');

    const result = (outcome: Outcome, backupItemKey: string | null, previousBackupItemKey?: string) => ({
      outcome, dryRun, libraryKey, itemKey, pdfAttachmentKey, backupItemKey, pagesTotal, ftSha256,
      sourcePdfIntegrity: observedPdfSha256 ? 'pdf_sha256_verified' : 'attachment_and_page_count',
      ...(previousBackupItemKey ? { previousBackupItemKey } : {}),
    });
    const readCandidates = () => deps.getCandidates(parentId, pdfAttachmentKey);
    const candidates = await readCandidates();
    const verified = candidates.filter((candidate): candidate is ValidBackup => candidate.parse.ok && isBound(candidate.parse));
    const matchesReplacement = (candidate: OcrBackupAttachmentCandidate) => candidate.parse.ok &&
      candidate.htmlAttachmentKey === replaceBackup?.itemKey && candidate.parse.meta.ftSha256 === replaceBackup.ftSha256;
    const previous = verified.find(matchesReplacement);
    const matching = verified.find(candidate => isRequestedText(candidate.parse));
    const activeKeys = candidates.map(candidate => candidate.htmlAttachmentKey);

    const retirePrevious = async (old: ValidBackup, freshKey: string) => {
      // Re-read the active files before retiring the explicitly named backup. A
      // second client may have changed attachments through Zotero's own UI/API.
      const current = await readCandidates();
      if (current.length !== 2 || !current.some(candidate => candidate.parse.ok && isBound(candidate.parse) &&
          matchesReplacement(candidate) && candidate.htmlAttachmentId === old.htmlAttachmentId) ||
          !current.some(candidate => candidate.htmlAttachmentKey === freshKey && candidate.parse.ok &&
            isBound(candidate.parse) && isRequestedText(candidate.parse))) {
        throw new OcrBackupCreateError(409, 'replace_conflict', 'The backup set changed during replacement.', [old.htmlAttachmentKey, freshKey]);
      }
      try {
        await deps.trashHtml(parentId, old.htmlAttachmentId, old.htmlAttachmentKey);
      } catch {
        // Keep both verified files so the same guarded request can finish the replacement.
        throw new OcrBackupCreateError(500, 'backup_cleanup_failed', 'Unable to retire the old backup. Retry with the same replacement guard.', [old.htmlAttachmentKey, freshKey]);
      }
    };

    if (candidates.length > 1) {
      if (candidates.length !== 2 || !previous || !matching || previous === matching ||
          (sourcePdfSha256 && matching.parse.meta.sourcePdfSha256 !== sourcePdfSha256)) {
        throw new OcrBackupCreateError(409, 'duplicate_backups', 'More than one candidate backup exists for the source PDF.', activeKeys);
      }
      const knownHash = matching.parse.meta.sourcePdfSha256;
      if (knownHash) await verifySourceHash(knownHash, matching.htmlAttachmentKey);
      if (dryRun) return result('would_replace', matching.htmlAttachmentKey, previous.htmlAttachmentKey);
      await retirePrevious(previous, matching.htmlAttachmentKey);
      return result('replaced', matching.htmlAttachmentKey, previous.htmlAttachmentKey);
    }
    if (candidates.length !== verified.length) {
      throw new OcrBackupCreateError(409, 'invalid_backup', 'An existing backup candidate could not be verified.', activeKeys);
    }
    if (matching) {
      const knownHash = matching.parse.meta.sourcePdfSha256;
      if (knownHash) await verifySourceHash(knownHash, matching.htmlAttachmentKey);
      return result('unchanged', matching.htmlAttachmentKey);
    }
    const existing = verified[0];
    const existingVersion = existing && { itemKey: existing.htmlAttachmentKey, ftSha256: existing.parse.meta.ftSha256 };
    if (existing && !replaceBackup) {
      throw new OcrBackupCreateError(409, 'backup_exists', 'A different verified backup already exists for this PDF.', activeKeys, existingVersion);
    }
    if (replaceBackup && !previous) {
      throw new OcrBackupCreateError(409, 'replace_conflict', 'The requested previous backup key and hash did not match.', activeKeys, existingVersion);
    }
    if (dryRun) return result(previous ? 'would_replace' : 'would_create', previous?.htmlAttachmentKey ?? null, previous?.htmlAttachmentKey);

    const live = deps.resolveTarget();
    if (live.parentId !== parentId || live.pdf.id !== pdf.id) {
      throw new OcrBackupCreateError(409, 'source_pdf_changed', 'The target item or PDF changed during validation.');
    }
    let saved: ZoteroAttachment;
    try {
      saved = await deps.saveHtml(parentId, pdfAttachmentKey, html);
    } catch {
      throw new OcrBackupCreateError(500, 'backup_save_failed', 'Unable to save the HTML attachment.', activeKeys);
    }
    let verifiedSaved = false;
    try {
      const persisted = await deps.readHtml(saved);
      verifiedSaved = persisted !== null && await verifies(persisted);
    } catch {
      // Treat an unreadable generated attachment as a failed write.
    }
    if (!verifiedSaved) {
      try {
        await deps.trashHtml(parentId, saved.id, saved.key);
      } catch {
        throw new OcrBackupCreateError(500, 'backup_cleanup_failed', 'Unable to retire the new attachment after read-back failed.', [...activeKeys, saved.key]);
      }
      throw new OcrBackupCreateError(500, 'backup_verification_failed', 'The saved HTML failed read-back validation.', [...activeKeys, saved.key]);
    }
    if (previous) {
      await retirePrevious(previous, saved.key);
      return result('replaced', saved.key, previous.htmlAttachmentKey);
    }
    return result('created', saved.key);
  } finally {
    if (token) deps.releaseLock(token);
  }
}
