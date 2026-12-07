/**
 * Registers/unregisters ZotSeek's local HTTP endpoints (MCP + REST) on
 * Zotero.Server, gated by the opt-in pref `zotseek.mcpServer.enabled`
 * (default false). A pref observer toggles registration live, so changing
 * the checkbox in preferences needs no restart.
 *
 * Module-level functions are used for reliability under the esbuild IIFE
 * bundle; this module accesses the Zotero global directly.
 */
import { Logger } from '../utils/logger';
import { ZotSeekMCPEndpoint, MCP_PATH } from './mcp-endpoint';
import {
  ZotSeekSearchEndpoint,
  ZotSeekSimilarEndpoint,
  ZotSeekStatsEndpoint,
  ZotSeekItemEndpoint,
  ZotSeekLibraryMapEndpoint,
  ZotSeekIndexItemEndpoint,
  ZotSeekIndexJobsEndpoint,
  ZotSeekModelIndexesEndpoint,
  ZotSeekModelIndexCleanupEndpoint,
  ZotSeekItemIndexStatusEndpoint,
  ZotSeekRestoreOcrBackupEndpoint,
  ZotSeekCreateOcrBackupEndpoint,
  REST_PATHS,
} from './rest-endpoints';
import { ZotSeekOpenEndpoint, OPEN_PATH } from './open-endpoint';
import { API_DOCUMENTATION_PATH, ZotSeekApiDocumentationEndpoint } from './api-documentation';

declare const Zotero: any;

const logger = new Logger('ZotSeekServer');

export const MCP_SERVER_PREF = 'zotseek.mcpServer.enabled';

let registered = false;
let observerSymbol: symbol | null = null;

const ALL_PATHS = [
  MCP_PATH,
  API_DOCUMENTATION_PATH,
  REST_PATHS.search,
  REST_PATHS.similar,
  REST_PATHS.stats,
  REST_PATHS.item,
  REST_PATHS.libraryMap,
  REST_PATHS.indexItem,
  REST_PATHS.indexJobs,
  REST_PATHS.modelIndexes,
  REST_PATHS.modelIndexCleanup,
  REST_PATHS.itemIndexStatus,
  REST_PATHS.restoreOcrBackup,
  REST_PATHS.createOcrBackup,
  OPEN_PATH,
];

export function registerEndpoints(): void {
  if (registered) return;
  if (!Zotero.Server?.Endpoints) {
    logger.warn('Zotero.Server.Endpoints not available; cannot register');
    return;
  }
  Zotero.Server.Endpoints[MCP_PATH] = ZotSeekMCPEndpoint;
  Zotero.Server.Endpoints[API_DOCUMENTATION_PATH] = ZotSeekApiDocumentationEndpoint;
  Zotero.Server.Endpoints[REST_PATHS.search] = ZotSeekSearchEndpoint;
  Zotero.Server.Endpoints[REST_PATHS.similar] = ZotSeekSimilarEndpoint;
  Zotero.Server.Endpoints[REST_PATHS.stats] = ZotSeekStatsEndpoint;
  Zotero.Server.Endpoints[REST_PATHS.item] = ZotSeekItemEndpoint;
  Zotero.Server.Endpoints[REST_PATHS.libraryMap] = ZotSeekLibraryMapEndpoint;
  Zotero.Server.Endpoints[REST_PATHS.indexItem] = ZotSeekIndexItemEndpoint;
  Zotero.Server.Endpoints[REST_PATHS.indexJobs] = ZotSeekIndexJobsEndpoint;
  Zotero.Server.Endpoints[REST_PATHS.modelIndexes] = ZotSeekModelIndexesEndpoint;
  Zotero.Server.Endpoints[REST_PATHS.modelIndexCleanup] = ZotSeekModelIndexCleanupEndpoint;
  Zotero.Server.Endpoints[REST_PATHS.itemIndexStatus] = ZotSeekItemIndexStatusEndpoint;
  Zotero.Server.Endpoints[REST_PATHS.restoreOcrBackup] = ZotSeekRestoreOcrBackupEndpoint;
  Zotero.Server.Endpoints[REST_PATHS.createOcrBackup] = ZotSeekCreateOcrBackupEndpoint;
  Zotero.Server.Endpoints[OPEN_PATH] = ZotSeekOpenEndpoint;
  registered = true;
  Zotero.ZotSeek?.indexJobs?.setEnabled(true);
  Zotero.ZotSeek?.modelIndexCleanup?.setEnabled(true);
  const port = Zotero.Server?.port;
  if (port) {
    logger.info(`Local endpoints registered on http://127.0.0.1:${port} (MCP: ${MCP_PATH})`);
  } else {
    logger.warn(
      'Endpoints registered, but Zotero HTTP server is not running. ' +
      'Enable "Allow other applications on this computer to communicate ' +
      'with Zotero" in Zotero Settings > Advanced.'
    );
  }
}

export function unregisterEndpoints(): void {
  Zotero.ZotSeek?.indexJobs?.setEnabled(false);
  Zotero.ZotSeek?.modelIndexCleanup?.setEnabled(false);
  if (!registered) return;
  for (const path of ALL_PATHS) {
    try {
      delete Zotero.Server.Endpoints[path];
    } catch {
      // ignore — endpoint may already be gone
    }
  }
  registered = false;
  logger.info('Local endpoints unregistered');
}

export function isRegistered(): boolean {
  return registered;
}

export function initServerManager(): void {
  try {
    if (Zotero.Prefs.get(MCP_SERVER_PREF, true) === true) {
      registerEndpoints();
    }
    observerSymbol = Zotero.Prefs.registerObserver(
      MCP_SERVER_PREF,
      (value: any) => {
        if (value === true) {
          registerEndpoints();
        } else {
          unregisterEndpoints();
        }
      },
      true
    );
  } catch (e: any) {
    logger.warn(`Server manager init failed: ${e?.message || e}`);
  }
}

export function shutdownServerManager(): void {
  try {
    if (observerSymbol) {
      Zotero.Prefs.unregisterObserver(observerSymbol);
      observerSymbol = null;
    }
  } catch {
    // ignore
  }
  unregisterEndpoints();
}
