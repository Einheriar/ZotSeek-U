/**
 * Plain REST endpoints over Zotero's local HTTP server (issue #32).
 * "Just curl it" interface: GET + query params + JSON out. Shares the
 * tool layer (and result shapes) with the MCP endpoint.
 */
import {
  runSearchTool,
  runFindSimilarTool,
  runIndexStatusTool,
  runGetItemTool,
  runGetLibraryMapTool,
  runIndexItemTool,
  runGetItemIndexStatusTool,
  runRestoreOcrBackupTool,
  ItemIndexArgumentsError,
  isAllowedOrigin,
} from './http-tools';
import { normalizeOcrBackupCreateRequest, OcrBackupCreateError } from '../core/ocr-backup-create';
import { CLOUD_DISCLOSURE_MESSAGE, isCloudDisclosureRequired } from '../core/cloud-disclosure-error';
import { IndexJobRequestError, normalizeIndexJobRequest, type IndexJobQueue } from '../core/index-job-queue';
import { ModelIndexCleanupError, parseModelIndexCleanupRequest, type ModelIndexCleanup } from '../core/model-index-cleanup';
import { getZotero } from '../utils/zotero-helper';

export const REST_PATHS = {
  search: '/zotseek/search',
  similar: '/zotseek/similar',
  stats: '/zotseek/stats',
  item: '/zotseek/item',
  libraryMap: '/zotseek/library-map',
  indexItem: '/zotseek/index-item',
  indexJobs: '/zotseek/index-jobs',
  modelIndexes: '/zotseek/model-indexes',
  modelIndexCleanup: '/zotseek/model-index-cleanup',
  itemIndexStatus: '/zotseek/item-index-status',
  restoreOcrBackup: '/zotseek/restore-ocr-backup',
  createOcrBackup: '/zotseek/create-ocr-backup',
};

type EndpointResponse = [number, string, string];

function json(status: number, payload: any): EndpointResponse {
  return [status, 'application/json', JSON.stringify(payload)];
}

function originGuard(requestData: any): EndpointResponse | null {
  const headers = requestData?.headers || {};
  if (!isAllowedOrigin(headers['origin'])) {
    return json(403, { error: 'Forbidden: non-local Origin' });
  }
  return null;
}

export async function handleSearchRequest(requestData: any): Promise<EndpointResponse> {
  const denied = originGuard(requestData);
  if (denied) return denied;
  const sp: URLSearchParams = requestData.searchParams;
  const q = sp.get('q');
  if (!q || !q.trim()) {
    return json(400, { error: 'Missing required query parameter: q' });
  }
  try {
    const exactParam = sp.get('exact');
    if (exactParam !== null && exactParam !== 'true' && exactParam !== 'false') {
      throw new Error('search: exact must be "true" or "false"');
    }
    const recursiveParam = sp.get('includeSubcollections');
    if (recursiveParam !== null && recursiveParam !== 'true' && recursiveParam !== 'false') {
      throw new Error('search: includeSubcollections must be "true" or "false"');
    }
    const filter = ['yearFrom', 'yearTo', 'journal', 'author', 'tag', 'exact']
      .some(name => sp.has(name))
      ? {
          year_from: sp.has('yearFrom') ? Number(sp.get('yearFrom')) : undefined,
          year_to: sp.has('yearTo') ? Number(sp.get('yearTo')) : undefined,
          journal: sp.get('journal') ?? undefined,
          author: sp.get('author') ?? undefined,
          tag: sp.get('tag') ?? undefined,
          exact: exactParam === null ? undefined : exactParam === 'true',
        }
      : undefined;
    const payload = await runSearchTool({
      query: q,
      library_key: sp.get('libraryKey') || undefined,
      collection_key: sp.has('collectionKey') ? sp.get('collectionKey')! : undefined,
      include_subcollections: recursiveParam === null ? undefined : recursiveParam === 'true',
      max_results: sp.get('topK') ? parseInt(sp.get('topK') as string, 10) : undefined,
      mode: (sp.get('mode') as any) || undefined,
      granularity: (sp.get('granularity') as any) || undefined,
      min_similarity: sp.get('minSimilarity')
        ? parseFloat(sp.get('minSimilarity') as string)
        : undefined,
      filter,
    });
    return json(200, payload);
  } catch (e: any) {
    if (isCloudDisclosureRequired(e)) {
      return json(403, { code: e.code, error: CLOUD_DISCLOSURE_MESSAGE });
    }
    return json(400, { error: e?.message || String(e) });
  }
}

export async function handleItemRequest(requestData: any): Promise<EndpointResponse> {
  const denied = originGuard(requestData);
  if (denied) return denied;
  const sp: URLSearchParams = requestData.searchParams;
  const itemKey = sp.get('itemKey');
  if (!itemKey || !itemKey.trim()) {
    return json(400, { error: 'Missing required query parameter: itemKey' });
  }
  const includeNotes = sp.get('includeNotes');
  if (includeNotes !== null && includeNotes !== 'true' && includeNotes !== 'false') {
    return json(400, { error: 'includeNotes must be "true" or "false"' });
  }
  try {
    return json(200, await runGetItemTool({
      item_key: itemKey,
      library_key: sp.get('libraryKey') || undefined,
      include_notes: includeNotes === null ? undefined : includeNotes === 'true',
      include_pdf: (sp.get('includePdf') as any) || undefined,
      pdf_pages: sp.get('pdfPages') || undefined,
      pdf_attachment_key: sp.get('pdfAttachmentKey') || undefined,
    }));
  } catch (e: any) {
    return json(400, { error: e?.message || String(e) });
  }
}

export async function handleSimilarRequest(requestData: any): Promise<EndpointResponse> {
  const denied = originGuard(requestData);
  if (denied) return denied;
  const sp: URLSearchParams = requestData.searchParams;
  const itemKey = sp.get('itemKey');
  if (!itemKey || !itemKey.trim()) {
    return json(400, { error: 'Missing required query parameter: itemKey' });
  }
  try {
    const payload = await runFindSimilarTool({
      item_key: itemKey,
      library_key: sp.get('libraryKey') || undefined,
      max_results: sp.get('topK') ? parseInt(sp.get('topK') as string, 10) : undefined,
    });
    return json(200, payload);
  } catch (e: any) {
    return json(400, { error: e?.message || String(e) });
  }
}

export async function handleStatsRequest(requestData: any): Promise<EndpointResponse> {
  const denied = originGuard(requestData);
  if (denied) return denied;
  try {
    return json(200, await runIndexStatusTool());
  } catch (e: any) {
    return json(500, { error: e?.message || String(e) });
  }
}

export async function handleLibraryMapRequest(requestData: any): Promise<EndpointResponse> {
  const denied = originGuard(requestData);
  if (denied) return denied;
  const sp: URLSearchParams = requestData.searchParams;
  try {
    return json(200, await runGetLibraryMapTool({
      library_key: sp.get('libraryKey') || undefined,
    }));
  } catch (e: any) {
    return json(400, { error: e?.message || String(e) });
  }
}

export async function handleIndexItemRequest(requestData: any): Promise<EndpointResponse> {
  const denied = originGuard(requestData);
  if (denied) return denied;
  if (String(requestData?.method || 'POST').toUpperCase() !== 'POST') {
    return json(405, { error: 'Index maintenance requires POST.' });
  }
  const data = requestData?.data;
  if (!data || typeof data !== 'object' || Array.isArray(data) ||
      Object.keys(data).some(key => !['libraryKey', 'itemKey', 'force', 'pdfAttachmentKey', 'pdfTextSource'].includes(key))) {
    return json(400, { error: 'Expected a JSON object with itemKey and optional libraryKey, force, pdfAttachmentKey, pdfTextSource.' });
  }
  try {
    const result = await runIndexItemTool({
      item_key: data.itemKey, library_key: data.libraryKey,
      force: data.force, pdf_attachment_key: data.pdfAttachmentKey,
      ...(data.pdfTextSource !== undefined ? { pdf_text_source: data.pdfTextSource } : {}),
    });
    return json(result.outcome === 'busy' ? 409 : result.outcome === 'failed' ? 500 : 200, result);
  } catch (error: any) {
    return json(error instanceof ItemIndexArgumentsError ? 400 : 500, { error: error?.message || 'Item indexing failed.' });
  }
}

export async function handleItemIndexStatusRequest(requestData: any): Promise<EndpointResponse> {
  const denied = originGuard(requestData);
  if (denied) return denied;
  if (String(requestData?.method || 'GET').toUpperCase() !== 'GET') {
    return json(405, { error: 'Item index status requires GET.' });
  }
  const sp: URLSearchParams = requestData.searchParams;
  let invalidQuery = false;
  sp.forEach((_, key) => {
    if (!['itemKey', 'libraryKey'].includes(key) || sp.getAll(key).length !== 1) invalidQuery = true;
  });
  if (invalidQuery) return json(400, { error: 'Expected unique itemKey and optional libraryKey query parameters.' });
  try {
    return json(200, await runGetItemIndexStatusTool({
      item_key: sp.get('itemKey'), library_key: sp.get('libraryKey') ?? undefined,
    }));
  } catch (error: any) {
    return json(error instanceof ItemIndexArgumentsError ? 400 : 500, { error: error?.message || 'Item index status failed.' });
  }
}

export function handleIndexJobRequest(requestData: any): EndpointResponse {
  const denied = originGuard(requestData);
  if (denied) return denied;
  try {
    const queue: IndexJobQueue | undefined = getZotero()?.ZotSeek?.indexJobs;
    if (!queue) return json(503, { reason: { code: 'index_jobs_unavailable', message: 'The index job queue is unavailable.' } });
    if (requestData.method === 'POST') {
      const { reused, job } = queue.submit(normalizeIndexJobRequest(requestData.data));
      return json(reused ? 200 : 202, {
        ...job, statusUrl: `${REST_PATHS.indexJobs}?jobId=${encodeURIComponent(job.jobId)}`,
      });
    }
    if (requestData.method === 'GET') {
      const params: URLSearchParams = requestData.searchParams;
      const jobId = params.get('jobId');
      if (!jobId || !/^[A-Za-z0-9-]{1,128}$/.test(jobId) || [...params.entries()].length !== 1) {
        return json(400, { reason: { code: 'invalid_arguments', message: 'Expected a single jobId query parameter.' } });
      }
      return json(200, queue.get(jobId));
    }
    return json(405, { reason: { code: 'method_not_allowed', message: 'Use POST to submit a job or GET to look one up.' } });
  } catch (error) {
    if (error instanceof IndexJobRequestError) return json(error.status, { reason: error.reason });
    return json(500, { reason: { code: 'index_job_request_failed', message: 'Unable to process the index job request.' } });
  }
}

export async function handleRestoreOcrBackupRequest(requestData: any): Promise<EndpointResponse> {
  const denied = originGuard(requestData);
  if (denied) return denied;
  if (String(requestData?.method || 'POST').toUpperCase() !== 'POST') {
    return json(405, { error: 'OCR backup restore requires POST.' });
  }
  const data = requestData?.data;
  const allowed = [
    'libraryKey',
    'itemKey',
    'pdfAttachmentKey',
    'collectionKey',
    'includeSubcollections',
    'dryRun',
    'force',
  ];
  if (!data || typeof data !== 'object' || Array.isArray(data) ||
      Object.keys(data).some(key => !allowed.includes(key))) {
    return json(400, {
      error: 'Expected a JSON object with optional libraryKey, itemKey, pdfAttachmentKey, collectionKey, includeSubcollections, dryRun, force.',
    });
  }
  try {
    const result = await runRestoreOcrBackupTool({
      ...(data.libraryKey !== undefined ? { library_key: data.libraryKey } : {}),
      ...(data.itemKey !== undefined ? { item_key: data.itemKey } : {}),
      ...(data.pdfAttachmentKey !== undefined ? { pdf_attachment_key: data.pdfAttachmentKey } : {}),
      ...(data.collectionKey !== undefined ? { collection_key: data.collectionKey } : {}),
      ...(data.includeSubcollections !== undefined ? { include_subcollections: data.includeSubcollections } : {}),
      ...(data.dryRun !== undefined ? { dry_run: data.dryRun } : {}),
      ...(data.force !== undefined ? { force: data.force } : {}),
    });
    return json(result.outcome === 'busy' ? 409 : result.outcome === 'failed' ? 500 : 200, result);
  } catch (error: any) {
    return json(error instanceof ItemIndexArgumentsError ? 400 : 500, {
      error: error?.message || 'OCR backup restore failed.',
    });
  }
}

type ModelIndexResponse = [number, Record<string, string>, string];

async function handleModelIndexRequest(request: any, method: 'GET' | 'POST'): Promise<ModelIndexResponse> {
  const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
  const reply = (status: number, payload: unknown): ModelIndexResponse => [status, headers, JSON.stringify(payload)];
  try {
    if (!isAllowedOrigin(request.headers?.origin)) {
      throw new ModelIndexCleanupError(403, 'forbidden_origin', 'Model index maintenance requires a local Origin.');
    }
    if (request.method !== method) throw new ModelIndexCleanupError(405, 'method_not_allowed', `Use ${method}.`);
    const cleanup: ModelIndexCleanup | undefined = getZotero()?.ZotSeek?.modelIndexCleanup;
    if (!cleanup) throw new ModelIndexCleanupError(503, 'unavailable', 'Model index maintenance is unavailable.');
    return reply(200, method === 'GET' ? await cleanup.list() : await cleanup.run(parseModelIndexCleanupRequest(request.data)));
  } catch (error) {
    if (error instanceof ModelIndexCleanupError) return reply(error.status, { reason: { code: error.code, message: error.message } });
    getZotero()?.logError?.(error);
    return reply(500, { reason: { code: 'model_index_request_failed', message: 'Unable to complete model index maintenance.' } });
  }
}

export function ZotSeekModelIndexesEndpoint(this: any) {}
ZotSeekModelIndexesEndpoint.prototype = {
  supportedMethods: ['GET'],
  permitBookmarklet: false,
  init: (request: any) => handleModelIndexRequest(request, 'GET'),
};

export function ZotSeekModelIndexCleanupEndpoint(this: any) {}
ZotSeekModelIndexCleanupEndpoint.prototype = {
  supportedMethods: ['POST'],
  supportedDataTypes: ['application/json'],
  permitBookmarklet: false,
  init: (request: any) => handleModelIndexRequest(request, 'POST'),
};

export async function handleCreateOcrBackupRequest(requestData: any): Promise<EndpointResponse> {
  const denied = originGuard(requestData);
  if (denied) return denied;
  if (String(requestData?.method || 'POST').toUpperCase() !== 'POST') {
    return json(405, { error: 'OCR backup creation requires POST.' });
  }
  try {
    const request = normalizeOcrBackupCreateRequest(requestData?.data, requestData?.headers?.['content-length']);
    const result = await getZotero().ZotSeek.createOcrBackup(request);
    return json(result.outcome === 'created' ? 201 : 200, result);
  } catch (error) {
    if (error instanceof OcrBackupCreateError) {
      return json(error.status, {
        outcome: error.code === 'busy' ? 'busy' : 'failed',
        reason: { code: error.code, message: error.message },
        ...(error.backupItemKeys.length ? { backupItemKeys: error.backupItemKeys } : {}),
        ...(error.existingBackup ? { existingBackup: error.existingBackup } : {}),
      });
    }
    return json(500, { outcome: 'failed', reason: { code: 'backup_create_failed', message: 'OCR backup creation failed.' } });
  }
}

export function ZotSeekSearchEndpoint(this: any) {}
ZotSeekSearchEndpoint.prototype = {
  supportedMethods: ['GET'],
  supportedDataTypes: ['application/json'],
  permitBookmarklet: false,
  init: handleSearchRequest,
};

export function ZotSeekSimilarEndpoint(this: any) {}
ZotSeekSimilarEndpoint.prototype = {
  supportedMethods: ['GET'],
  supportedDataTypes: ['application/json'],
  permitBookmarklet: false,
  init: handleSimilarRequest,
};

export function ZotSeekStatsEndpoint(this: any) {}
ZotSeekStatsEndpoint.prototype = {
  supportedMethods: ['GET'],
  supportedDataTypes: ['application/json'],
  permitBookmarklet: false,
  init: handleStatsRequest,
};

export function ZotSeekItemEndpoint(this: any) {}
ZotSeekItemEndpoint.prototype = {
  supportedMethods: ['GET'],
  supportedDataTypes: ['application/json'],
  permitBookmarklet: false,
  init: handleItemRequest,
};

export function ZotSeekLibraryMapEndpoint(this: any) {}
ZotSeekLibraryMapEndpoint.prototype = {
  supportedMethods: ['GET'],
  supportedDataTypes: ['application/json'],
  permitBookmarklet: false,
  init: handleLibraryMapRequest,
};

export function ZotSeekIndexItemEndpoint(this: any) {}
ZotSeekIndexItemEndpoint.prototype = {
  supportedMethods: ['POST'],
  supportedDataTypes: ['application/json'],
  permitBookmarklet: false,
  init: handleIndexItemRequest,
};

export function ZotSeekIndexJobsEndpoint(this: any) {}
ZotSeekIndexJobsEndpoint.prototype = {
  supportedMethods: ['POST', 'GET'],
  supportedDataTypes: ['application/json'],
  permitBookmarklet: false,
  init: handleIndexJobRequest,
};

export function ZotSeekItemIndexStatusEndpoint(this: any) {}
ZotSeekItemIndexStatusEndpoint.prototype = {
  supportedMethods: ['GET'],
  supportedDataTypes: ['application/json'],
  permitBookmarklet: false,
  init: handleItemIndexStatusRequest,
};

export function ZotSeekRestoreOcrBackupEndpoint(this: any) {}
ZotSeekRestoreOcrBackupEndpoint.prototype = {
  supportedMethods: ['POST'],
  supportedDataTypes: ['application/json'],
  permitBookmarklet: false,
  init: handleRestoreOcrBackupRequest,
};

export function ZotSeekCreateOcrBackupEndpoint(this: any) {}
ZotSeekCreateOcrBackupEndpoint.prototype = {
  supportedMethods: ['POST'],
  supportedDataTypes: ['application/json'],
  permitBookmarklet: false,
  init: handleCreateOcrBackupRequest,
};
