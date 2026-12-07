import { getZotero } from '../utils/zotero-helper';
import { isAllowedOrigin } from './http-tools';

export const API_DOCUMENTATION_PATH = '/zotseek/docs';
const BUNDLED_DOCUMENTATION_URI = 'chrome://zotseek/content/docs/MCP.md';

export const API_DOCUMENTATION_RESOURCE = {
  uri: 'zotseek://docs/commands',
  name: 'ZotSeek-U API documentation',
  description: 'Installed version’s MCP and REST command reference, including REST-only batch indexing and OCR backup creation.',
  mimeType: 'text/markdown',
};

export async function readApiDocumentation(): Promise<string> {
  const text = await getZotero().File.getContentsFromURLAsync(BUNDLED_DOCUMENTATION_URI);
  if (typeof text !== 'string' || !text.trim()) throw new Error('Bundled API documentation is unavailable.');
  return text;
}

type DocumentationResponse = [number, Record<string, string>, string];

async function handleDocumentationRequest(request: { headers?: Record<string, string> }): Promise<DocumentationResponse> {
  const headers = { 'Content-Type': 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff' };
  if (!isAllowedOrigin(request.headers?.origin)) return [403, headers, 'Forbidden: non-local Origin'];
  try {
    return [200, headers, await readApiDocumentation()];
  } catch {
    return [503, headers, 'Bundled API documentation is unavailable.'];
  }
}

export function ZotSeekApiDocumentationEndpoint(this: any) {}
ZotSeekApiDocumentationEndpoint.prototype = {
  supportedMethods: ['GET'],
  permitBookmarklet: false,
  // Browser navigation is needed for the settings link. The response is a
  // fixed, packaged text file. It never reads Zotero data or caller paths.
  allowRequestsFromUnsafeWebContent: true,
  init: handleDocumentationRequest,
};
