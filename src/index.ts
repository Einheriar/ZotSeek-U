/**
 * ZotSeek - Semantic Search for Zotero
 *
 * Main entry point for the plugin.
 */

// Access Zotero through the global context set by bootstrap
declare const _globalThis: any;
declare const Zotero: any;
declare const ChromeUtils: any;
declare const Components: any;
declare const Services: any;  // Zotero 8 global Services object

// Import core modules
import { PaperEmbedding, getVectorStore, IVectorStore } from './core/storage-factory';
import { isSearchActivityBusy, tryIdleCompaction } from './core/search-activity';
import { PDF_SOURCES } from './core/search-policy';
import { getLexicalSnapshotSize } from './core/lexical-snapshot';
import { embeddingPipeline, EmbeddingProgress } from './core/embedding-pipeline';
import { searchEngine, SearchResult } from './core/search-engine';
import {
  textExtractor,
  ExtractedText,
  ExtractedChunks,
  type ExtractionContext,
  type ExtractionErrorDiagnostic,
  type PdfExtractionDiagnostic,
} from './core/text-extractor';
import { ZoteroAPI } from './utils/zotero-api';
import {
  allocateFullModeChunkCounts,
  assessChunkStrategyState,
  CHUNK_STRATEGY_VERSION,
  getChunkOptionsFromPrefs,
  getItemChunkLimit,
  getIndexingMode,
  usesBookChunkLimit,
  FULL_MODE_NOTE_CHUNK_LIMIT,
  type ChunkStrategyState,
  type IndexingMode,
} from './utils/chunker';
import { getZotero } from './utils/zotero-helper';
import {
  DEFAULT_INDEXING_MODE,
  isCanonicalIndexingMode,
  normalizeStoredIndexingMode,
} from './utils/indexing-mode';
import { autoIndexManager, IndexCallbackResult, type BatchIndexProgress, type IndexCommitObserver, type StartupCheckResult } from './core/auto-index-manager';
import { IndexJobQueue, IndexJobRunError, type IndexJobProgress, type IndexJobRequest } from './core/index-job-queue';
import { ModelIndexCleanup } from './core/model-index-cleanup';
import { vectorStoreSQLite } from './core/vector-store-sqlite';
import { createIndexActivityID, saveIndexActivity, shouldRecordIndexActivity, type IndexActivityKind,
  type IndexActivityScope, type IndexItemAttempt } from './core/index-activity';
import { openIndexActivity } from './ui/index-activity';
import { getIndexedChunkStrategy, preservesIndexedPdfText } from './core/chunk-strategy-update';
import {
  isModelOperationalForRestore,
  OcrBackupRestoreRequest,
  OcrBackupRestoreResult,
  OcrBackupRestoreScope,
  OcrBackupRestoreTargetItem,
  runOcrBackupRestore,
} from './core/ocr-backup-restore';
import { OcrBackupCreateError, runOcrBackupCreate, type OcrBackupCreateRequest } from './core/ocr-backup-create';
import {
  getCloudProvider,
  getCloudProviderLabel,
  hasCurrentCloudConsent,
  isCloudConnectionVerified,
  isCloudModelConfigured,
} from './core/cloud-model-config';
import { cloudCredentialStore } from './core/cloud-credential-store';
import {
  assessIndexConfigFingerprint,
  assessModeOnlyIndexConfigTransition,
  indexFreshnessTracker,
  parseIndexConfigFingerprint,
  resolveFreshnessDisplayState,
} from './core/index-freshness';
import { planModeTransitionReuse } from './core/index-mode-transition';
import { indexFreshnessNotifier } from './core/index-freshness-notifier';
import { metadataIdentityCache } from './core/metadata-identity-cache';
import { getIndexingModeLabel, getString } from './utils/locale';
// Use stable progress window from toolkit to avoid crashes
import { StableProgressWindow, showQuickNotification } from './utils/stable-progress';
import { addIndexTruncationWarning, closeDesktopNotifications, createDesktopProgressWindow, createIndexProgressHost } from './utils/index-progress-notification';
// UI components
import { searchDialog } from './ui/search-dialog';
import { searchDialogWithVTable } from './ui/search-dialog-with-vtable';
import { similarDocumentsWrapper } from './ui/similar-documents-wrapper';
import { toolbarButton } from './ui/toolbar-button';
import { itemTreeIndexColumn } from './ui/item-tree-column';
import { preferencesManager } from './ui/preferences';
import { openIndexConfirmationPrompt } from './ui/index-config-change-prompt';
import {
  revealFileLocation,
  showServerModelConfigurationPromptIfNeeded,
} from './ui/server-model-prompt';
import { identityFromItem, libraryKeyFromLocalID, localItemIDFromIdentity, localLibraryIDFromKey } from './core/identity-resolver';
import {
  getActiveModel,
  getActiveModelId,
  getActiveModelSelectionId,
  CLOUD_SLOT_SELECTION_ID,
  SERVER_SLOT_SELECTION_ID,
} from './core/model-registry';
import { initServerManager, shutdownServerManager } from './server/server-manager';
import { isModelOnDisk, registerModelsResourceSubstitution, verifyModelsResourceSubstitution } from './core/model-download';
import { tokenizerService } from './core/tokenizer-service';
import { shouldClearLegacyDefaultChunkPreference } from './core/model-input-policy';
import {
  readItemIndexAttempt,
  writeItemIndexAttempt,
} from './core/item-indexing';
import type {
  ItemIndexAttempt,
  ItemIndexReason,
  ItemIndexRequest,
  ItemIndexResult,
  ItemIndexStatus,
} from './core/item-indexing';
import {
  getLastServerModelConfigLoadResult,
  getSelectedServerModelConfigurationIssue,
  loadServerModelConfig,
  serverModelConfigurationErrorMessage,
} from './core/server-model-config';
// Self-test harness (mounted only when extensions.zotseek.devMode = true)
import { selfTest as zotseekSelfTest } from './dev/self-test';
import { exportPdfWorkerCollection } from './dev/pdf-benchmark-export';
import { exportNotesChunkBenchmark } from './dev/notes-chunk-benchmark-export';
// Task suites: imported for registration side effects only.
import './dev/suites/task-1-identity-resolver';
import './dev/suites/task-6-write-delete';
import './dev/suites/task-7-lookups';
import './dev/suites/task-8-reads';
import './dev/suites/task-9-status-map';
import './dev/suites/task-10-housekeeping';
import './dev/suites/task-13-search';
import './dev/suites/task-25-index-freshness';
import './dev/suites/mcp-server';
import './dev/suites/task-37a-model-registry';
import './dev/suites/task-37b-schema-v9';
import './dev/suites/task-37c-model-aware-store';
import './dev/suites/task-37d-partitioned-search';
import './dev/suites/task-37e-model-download';
import './dev/suites/task-42a-loopback';
import './dev/suites/task-42b-server-registry';
import './dev/suites/task-42c-server-client';
import './dev/suites/task-45-cloud';
import './dev/suites/task-47-z10-db-hooks';
import './dev/suites/task-57-brief';
import './dev/suites/plan76-item-indexing';
import './dev/suites/plan77-cache-indexing';
import './dev/suites/plan80-ocr-backup-restore';
import { collectCollectionItems } from './utils/collection-items';
import {
  BulkIndexScope,
  BULK_INDEX_PENDING_PREF,
  isBulkIndexScope,
  shouldClearMatchingBulkIndexScope,
  shouldRecordBulkIndexScope,
} from './utils/bulk-index-resume';
import {
  isItemExcludedFromIndex,
  readIndexExclusionPolicy,
} from './utils/index-exclusion';

interface IndexingExecutionOptions {
  headless?: boolean;
  batch?: BatchIndexProgress;
  extractionContext?: ExtractionContext;
  updateChunkStrategy?: boolean;
  strategyScopeChecked?: boolean;
  activityKind?: IndexActivityKind;
  activityScope?: IndexActivityScope;
  reportInSummary?: boolean;
  expectedModelId?: string;
  expectedMode?: IndexingMode;
  onFailure?: (stage: 'preflight' | 'configuration' | 'extraction' | 'embedding' | 'storage') => void;
}

function createNoopIndexProgressWindow(): any {
  return {
    updateProgress: () => undefined,
    updateProgressWithETA: () => undefined,
    setHeadline: () => undefined,
    addLine: () => undefined,
    addTruncationWarning: () => undefined,
    addCheckpointLine: () => undefined,
    complete: () => undefined,
    error: () => undefined,
    close: () => undefined,
    markStopped: () => undefined,
    waitIfPaused: async () => undefined,
    isStopRequested: () => false,
    isCancelled: () => false,
  };
}
import {
  briefService,
  getBriefChildNoteState,
  summarizeBriefJobUsage,
  type BriefGenerationPreparation,
  type BriefGenerationRequest,
  type BriefJobResult,
} from './core/brief-service';
import type { BriefSchedulerProgress } from './core/brief-generation-scheduler';

function indexFailureMessage(error: { code?: string; message?: string } | undefined): string {
  return error?.code === 'CLOUD_DISCLOSURE_REQUIRED'
    ? getString('pref-cloudEndpointApprovalRequired')
    : getString('indexing-failed', { error: String(error?.message || error) });
}

/**
 * Localized labels for the known Brief skip-reason machine values.  Historical
 * spellings (underscore vs hyphen) normalize to one label at this single UI
 * boundary; an unknown reason falls back to the plain status label instead of
 * leaking a raw locale key into the progress window.
 */
const BRIEF_SKIP_REASON_LABELS: Readonly<Record<string, string>> = {
  insufficient_text: 'brief-skip-reason-insufficient-text',
  'no-text': 'brief-skip-reason-insufficient-text',
  existing_note: 'brief-skip-reason-existing-note',
  'existing-note': 'brief-skip-reason-existing-note',
  no_main_pdf: 'brief-skip-reason-no-main-pdf',
  garbled_text: 'brief-skip-reason-garbled-text',
};

/**
 * Don't bother compacting zotseek.sqlite on idle below this much reclaimable
 * space. Mirrors the threshold the preferences button label uses.
 */
const IDLE_COMPACT_MIN_BYTES = 10 * 1024 * 1024;

/**
 * Persisted scope of a bulk-index run, used to offer resume on next startup
 * if the run was interrupted (cancel, crash, sleep, plugin reload).
 */
type BulkScope = BulkIndexScope;

type IndexActivityTarget = {
  items: any[];
  bulkScope?: BulkScope;
  scopeLabel: string;
  activityScope: IndexActivityScope;
};

type ModeTransitionReuseState = {
  reusableByItem: Map<number, Map<number, PaperEmbedding>>;
  reusedChunks: number;
};

interface PluginInfo {
  id: string;
  version: string;
  rootURI: string;
}

/**
 * Simple logger - only uses Zotero.debug (no console)
 */
class Logger {
  private prefix: string;

  constructor(prefix: string) {
    this.prefix = `[${prefix}]`;
  }

  private log(level: string, ...args: any[]): void {
    const msg = `${this.prefix} [${level}] ${args.join(' ')}`;
    const Z = getZotero();
    if (Z && Z.debug) {
      Z.debug(msg);
    }
  }

  info(...args: any[]): void {
    this.log('INFO', ...args);
  }

  warn(...args: any[]): void {
    this.log('WARN', ...args);
  }

  error(...args: any[]): void {
    this.log('ERROR', ...args);
  }

  debug(...args: any[]): void {
    this.log('DEBUG', ...args);
  }
}

function hashChunkContent(texts: string[]): string {
  const content = texts.join('\n\n');
  let hash = 0;
  for (let index = 0; index < content.length; index++) {
    hash = ((hash << 5) - hash) + content.charCodeAt(index);
    hash &= hash;
  }
  return hash.toString(16);
}

interface ChunkForEmbedding { id: string; text: string; title: string; }
interface EmbedChunksResult {
  embeddings: Map<string, { embedding: number[]; modelId: string }>;
  failedChunks: number;
  failedItems: Set<string>;
}

// Local Server accepts this many chunks; Cloud applies its provider limit internally.
const SERVER_EMBED_GROUP = 32;

/**
 * Embed a list of chunks with the active pipeline. Shared by the three
 * indexing paths (indexLibrary, auto-index, reindexForActiveModel).
 *
 * Worker runtime: per-chunk with one retry; a chunk that fails twice is
 * skipped and reported (embedding compute is local, failures are per-chunk).
 *
 * HTTP runtimes: groups of SERVER_EMBED_GROUP at the pipeline boundary; the
 * Cloud client further splits these groups to the provider maximum. Errors are NOT
 * swallowed per chunk: the client already retried with backoff, and a dead
 * server must stop the run cleanly (ServerUnavailableError propagates to the
 * caller's outer catch). Falling back to the in-process model is forbidden -
 * it would mix vector spaces under one model_id.
 *
 * onProgress(processed) runs after each chunk (worker) or group (server);
 * it may throw (e.g. 'Cancelled by user') to abort the run.
 */
async function embedChunks(
  chunks: ChunkForEmbedding[],
  onProgress: (processed: number) => Promise<void> | void,
  expectedModelId: string = getActiveModelId(),
): Promise<EmbedChunksResult> {
  const embeddings = new Map<string, { embedding: number[]; modelId: string }>();
  let failedChunks = 0;
  const failedItems = new Set<string>();

  if (embeddingPipeline.supportsBatchEmbedding()) {
    for (let i = 0; i < chunks.length; i += SERVER_EMBED_GROUP) {
      if (getActiveModelId() !== expectedModelId || embeddingPipeline.getModelId() !== expectedModelId) {
        throw new Error('Embedding model changed during indexing; the batch was stopped before saving.');
      }
      const group = chunks.slice(i, i + SERVER_EMBED_GROUP);
      const vectors = await embeddingPipeline.embedDocuments(group.map(c => c.text));
      group.forEach((c, j) => embeddings.set(c.id, { embedding: vectors[j], modelId: expectedModelId }));
      await onProgress(Math.min(i + group.length, chunks.length));
    }
    return { embeddings, failedChunks, failedItems };
  }

  for (let i = 0; i < chunks.length; i++) {
    if (getActiveModelId() !== expectedModelId || embeddingPipeline.getModelId() !== expectedModelId) {
      throw new Error('Embedding model changed during indexing; the batch was stopped before saving.');
    }
    const chunk = chunks[i];
    try {
      const result = await embeddingPipeline.embed(chunk.text);
      if (result) {
        if (result.modelId !== expectedModelId) {
          throw new Error(`Embedding model changed from ${expectedModelId} to ${result.modelId} during indexing.`);
        }
        embeddings.set(chunk.id, result);
      }
    } catch (embedException: any) {
      if (getActiveModelId() !== expectedModelId ||
          embeddingPipeline.getModelId() !== expectedModelId ||
          /Embedding model changed/.test(embedException?.message || '')) {
        throw embedException;
      }
      // Retry once before giving up on this chunk
      try {
        Zotero.debug(`[ZotSeek] Embedding failed for chunk ${chunk.id} ("${chunk.title}"), retrying: ${embedException?.message || embedException}`);
        await new Promise(resolve => setTimeout(resolve, 500));
        const retryResult = await embeddingPipeline.embed(chunk.text);
        if (retryResult) {
          if (retryResult.modelId !== expectedModelId) {
            throw new Error(`Embedding model changed from ${expectedModelId} to ${retryResult.modelId} during indexing.`);
          }
          embeddings.set(chunk.id, retryResult);
        }
      } catch (retryError: any) {
        if (getActiveModelId() !== expectedModelId ||
            embeddingPipeline.getModelId() !== expectedModelId ||
            /Embedding model changed/.test(retryError?.message || '')) {
          throw retryError;
        }
        failedChunks++;
        failedItems.add(chunk.title);
        Zotero.debug(`[ZotSeek] Skipping chunk ${chunk.id} ("${chunk.title}") after retry failure: ${embedException?.message || embedException}`);
      }
    }
    await onProgress(i + 1);
    // Yield to UI thread periodically
    if ((i + 1) % 5 === 0) {
      await new Promise(resolve => setTimeout(resolve, 0));
    }
  }
  return { embeddings, failedChunks, failedItems };
}

/**
 * Main plugin class
 */
class ZotSeekPlugin {
  private info: PluginInfo | null = null;
  private logger: Logger;
  private zoteroAPI: ZoteroAPI;
  public vectorStore: IVectorStore | null = null;  // Public for preference pane access
  private initialized = false;
  private indexing = false;
  private indexOperationActive = false;
  private serverBackgroundSkipLogged = false;
  private chunkStrategyNoticeModelId: string | null = null;
  private collectionMenuRegistrationID: string | null = null;
  private briefProgressWindow: StableProgressWindow | null = null;
  private briefTitles = new Map<string, string>();
  private briefItemMenuPopup: any = null;
  private briefItemMenuShowing: (() => void) | null = null;

  /** Internal REST task registry. The public JS and MCP tool contracts stay synchronous. */
  readonly indexJobs = new IndexJobQueue({
    hasLibrary: libraryKey => localLibraryIDFromKey(libraryKey) !== null,
    getConfig: () => this.getIndexJobConfiguration(),
    createId: () => Services.uuid.generateUUID().toString().slice(1, -1),
    tryAcquire: () => this.tryBeginIndexOperation(false),
    release: token => this.endIndexOperation(token),
    run: (request, token, progress) => this.runIndexJob(request, token, progress),
  });

  readonly modelIndexCleanup = new ModelIndexCleanup({
    activeModelId: () => {
      if (getSelectedServerModelConfigurationIssue() ||
          (getActiveModelSelectionId() === CLOUD_SLOT_SELECTION_ID && !isCloudModelConfigured())) return null;
      return getActiveModelId();
    },
    list: () => vectorStoreSQLite.listModelIndexRecords(),
    snapshot: modelId => vectorStoreSQLite.previewModelIndex(modelId),
    remove: (modelId, verifySnapshot, beforeCommit) =>
      vectorStoreSQLite.deleteModelEmbeddings(modelId, verifySnapshot, beforeCommit),
    tryAcquireIndex: () => this.tryBeginIndexOperation(false),
    releaseIndex: token => this.endIndexOperation(token),
    createToken: () => Services.uuid.generateUUID().toString().slice(1, -1),
  });

  // Hooks for bootstrap.js
  public hooks = {
    onStartup: () => this.onStartup(),
    onShutdown: () => this.onShutdown(),
    onMainWindowLoad: (win: Window) => this.onMainWindowLoad(win),
    onMainWindowUnload: (win: Window) => this.onMainWindowUnload(win),
    onPrefsEvent: (type: string, data: any) => this.onPrefsEvent(type, data),
  };

  constructor() {
    this.logger = new Logger('ZotSeek');
    this.zoteroAPI = new ZoteroAPI();
    this.logger.debug('Plugin initialized with ZoteroToolkit logging');
  }

  private isIndexOperationBusy(): boolean {
    return this.indexOperationActive || this.indexing || autoIndexManager.hasActiveIndexOperation();
  }

  private tryBeginIndexOperation(showAlert = true): symbol | null {
    if (this.indexOperationActive || this.indexing) {
      if (showAlert) this.showAlert(getString('indexing-alreadyInProgress'));
      return null;
    }
    const token = autoIndexManager.tryBeginExplicitOperation();
    if (!token) {
      if (showAlert) this.showAlert(getString('indexing-alreadyInProgress'));
      return null;
    }
    this.indexOperationActive = true;
    return token;
  }

  private endIndexOperation(token: symbol): void {
    this.indexOperationActive = false;
    autoIndexManager.endExplicitOperation(token);
  }

  private getIndexJobConfiguration(): string {
    const Z = getZotero();
    const model = getActiveModel();
    return JSON.stringify([
      getActiveModelSelectionId(), model.id, model.baseUrl, model.serverModelName,
      autoIndexManager.getConfigFingerprint(getIndexingMode(Z)), readIndexExclusionPolicy(Z),
      model.runtime === 'cloud' && [
        hasCurrentCloudConsent(model.cloudProvider), isCloudConnectionVerified(model.cloudProvider),
      ],
    ]);
  }

  private isExplicitIndexModelOperational(): Promise<boolean> {
    const model = getActiveModel();
    return isModelOperationalForRestore({
      baseOperational: this.ensureOperationalModel(false),
      selectionId: getActiveModelSelectionId(),
      runtime: model.runtime,
      cloudProvider: model.cloudProvider ?? getCloudProvider(),
      isCloudConfigured: () => isCloudModelConfigured(),
      hasCloudConsent: provider => hasCurrentCloudConsent(provider),
      isCloudVerified: provider => isCloudConnectionVerified(provider),
      hasCloudApiKey: async provider => Boolean(await cloudCredentialStore.get(provider)),
    });
  }

  private async runIndexJob(request: IndexJobRequest, token: symbol, progress: IndexJobProgress): Promise<void> {
    const Z = getZotero();
    const libraryId = localLibraryIDFromKey(request.libraryKey);
    if (libraryId === null) throw new IndexJobRunError('failed', {
      code: 'library_not_found', message: 'The library is no longer available in Zotero.',
    });
    const exclusionPolicy = readIndexExclusionPolicy(Z);
    const model = getActiveModel();
    const expectedModelId = model.id;
    const expectedMode = getIndexingMode(Z);
    const items: any[] = [];
    const skipReason = (item: any) => {
      if (!item?.isRegularItem?.() || item.deleted || item.inTrash || item.libraryID !== libraryId) {
        return { code: 'item_not_found', message: 'No active parent item with that key exists in the requested library.' };
      }
      if (isItemExcludedFromIndex(item, exclusionPolicy)) {
        return { code: 'excluded_from_index', message: 'The item is excluded by the current indexing policy.' };
      }
      if (!String(item.getField('title') || '').trim()) return { code: 'no_title', message: 'The item has no title.' };
      return undefined;
    };
    for (const itemKey of request.itemKeys) {
      progress.checkpoint();
      const id = Z.Items.getIDFromLibraryAndKey(libraryId, itemKey);
      const item = id ? await Z.Items.getAsync(id) : null;
      const reason = skipReason(item);
      if (reason) progress.record({ itemKey, outcome: 'skipped', reason });
      else items.push(item);
    }
    if (items.length === 0) return;

    if (!await this.isExplicitIndexModelOperational() || (!model.bundled && !await isModelOnDisk(model))) {
      progress.checkpoint();
      throw new IndexJobRunError('failed', { code: 'model_unavailable', message: 'The selected embedding model is not ready for indexing.' });
    }
    progress.checkpoint();
    let committed = false;
    const batch: BatchIndexProgress = { skipReason, progress: {
      checkpoint: progress.checkpoint,
      record: result => {
        if (result.outcome === 'indexed' || result.outcome === 'updated') committed = true;
        progress.record(result);
      },
    } };
    try {
      const result = await this.indexItems(items, undefined, false, token, { headless: true, batch, expectedModelId, expectedMode });
      progress.checkpoint();
      if (!result || result.skipped) throw new IndexJobRunError('failed', {
        code: 'index_not_ready', message: 'Index storage or the current chunking strategy is not ready for updates.',
      });
    } finally {
      if (committed) {
        try {
          await this.vectorStore?.prepareLexicalIndex();
        } catch (error) {
          this.logger.warn(`Could not prepare keyword search after an index job: ${error}`);
        }
      }
    }
  }

  setInfo(info: PluginInfo): void {
    this.info = info;
    this.logger.info(`Plugin version: ${info.version}`);
  }

  /**
   * Initialize default preferences if not already set
   * Note: Zotero prefs only support string, int, bool - not float
   */
  private initDefaultPreferences(): void {
    const Z = getZotero();
    if (!Z) return;

    // Store minSimilarity as int (70 = 0.7, divide by 100 when reading).
    // Multilingual E5 similarities are concentrated near the high end.
    // This Notes-focused build defaults to multilingual E5 for Chinese and
    // mixed-language retrieval.
    const defaults: { [key: string]: any } = {
      'zotseek.minSimilarityPercent': 70,  // 70% = 0.7
      'zotseek.topK': 20,
      'zotseek.autoIndex': false,
      'zotseek.indexingMode': DEFAULT_INDEXING_MODE,  // 'abstract', 'notes', or 'full'
      'zotseek.maxChunksPerPaper': 100,
      'zotseek.excludeBooks': true,        // Exclude books from search/indexing by default
      'zotseek.excludeTag': 'zotseek-exclude', // Tag name to exclude items from indexing
      'zotseek.indexStatusColumn.firstShown': false, // First-run flag for index-status column
      'zotseek.mcpServer.enabled': false, // Opt-in local MCP/REST endpoints for AI agents
      'zotseek.embeddingModel': 'multilingual-e5-base',
      'zotseek.modelDefaultMigrationE5': false,
      'zotseek.modelInputPolicyMigrationV1': false,
      'zotseek.indexScope': 'user', // 'user' (My Library) or 'all' (all libraries)
      'zotseek.serverModels': '[]', // Validated one-entry runtime cache for the fixed Server slot
      'zotseek.cloud.provider': 'alibaba-bailian',
      'zotseek.cloud.bailianRegion': 'cn',
      'zotseek.cloud.custom.baseUrl': '',
      'zotseek.cloud.custom.modelName': '',
      'zotseek.cloud.custom.dimensions': 0,
      // Custom endpoints do not expose a trustworthy model profile. Keep
      // these unset until the user supplies the model contract; the resolver
      // uses a runtime-safe placeholder without presenting it as a fact.
      'zotseek.cloud.custom.maxInputTokens': 0,
      'zotseek.cloud.custom.batchSize': 1,
      'zotseek.cloud.connectionVerified': false, // legacy global state, read as the Bailian fallback
      'zotseek.cloud.autoIndex': false,
      'zotseek.cloud.consentVersion': 0, // legacy global consent, read as the Bailian fallback
      'zotseek.brief.enabled': false,
      'zotseek.brief.setup.version': 0,
      'zotseek.brief.setup.choice': '',
      'zotseek.cloud.brief.modelName': 'deepseek-v4-flash-0731',
      'zotseek.cloud.brief.maxInputTokens': 1000000,
      'zotseek.cloud.brief.maxOutputTokens': 16384,
      'zotseek.cloud.brief.thinkingEnabled': true,
      'zotseek.cloud.brief.connectionVerified': false,
      'zotseek.cloud.brief.connectionVerified.binding': '',
      'zotseek.cloud.brief.configFingerprint': '',
      'zotseek.cloud.brief.configRevision': 0,
      'zotseek.cloud.brief.consentVersion': 0,
      'zotseek.autoCompact': true, // Reclaim space in zotseek.sqlite during Zotero's idle maintenance (Zotero 10+)
      // Experimental: run embeddings on the GPU via WebGPU (Zotero 11+ only).
      // Off by default: Firefox 153's WebGPU is 6-11x SLOWER than the WASM
      // path for this workload (measured on Apple Silicon; see issue #2).
      // The GPU path also needs fp16 weights (onnx/model_fp16.onnx), which
      // are not bundled.
      'zotseek.webgpu.enabled': false,
    };

    for (const [key, defaultValue] of Object.entries(defaults)) {
      try {
        const currentValue = Z.Prefs.get(key, true);
        if (currentValue === undefined) {
          this.logger.info(`Setting default preference: ${key} = ${defaultValue}`);
          Z.Prefs.set(key, defaultValue, true);
        } else {
          this.logger.info(`Preference ${key} already set: ${currentValue}`);
        }
      } catch (e) {
        this.logger.warn(`Failed to set preference ${key}: ${e}`);
      }
    }

    // Migrate the old upstream default once. A later explicit user choice is
    // preserved because the marker prevents subsequent automatic changes.
    try {
      const migrationKey = 'zotseek.modelDefaultMigrationE5';
      const migrated = Z.Prefs.get(migrationKey, true) === true;
      if (!migrated) {
        const selected = Z.Prefs.get('zotseek.embeddingModel', true);
        if (!selected || selected === 'nomic-embed-text-v1.5') {
          Z.Prefs.set('zotseek.embeddingModel', 'multilingual-e5-base', true);
          const minSimilarity = Z.Prefs.get('zotseek.minSimilarityPercent', true);
          if (minSimilarity === undefined || minSimilarity === 30) {
            Z.Prefs.set('zotseek.minSimilarityPercent', 70, true);
          }
          this.logger.info('Migrated default embedding model to multilingual-e5-base');
        }
        Z.Prefs.set(migrationKey, true, true);
      }
    } catch (error) {
      this.logger.warn(`Could not migrate the default embedding model: ${error}`);
    }

    // The previous build wrote 450 as a global default. Clear that one
    // ambiguous value once so each model can use its own recommendation.
    try {
      const migrationKey = 'zotseek.modelInputPolicyMigrationV1';
      const migrated = Z.Prefs.get(migrationKey, true) === true;
      const maxTokens = Z.Prefs.get('zotseek.maxTokens', true);
      if (shouldClearLegacyDefaultChunkPreference(maxTokens, migrated)) {
        Z.Prefs.clear('zotseek.maxTokens', true);
        this.logger.info('Cleared the legacy global 450-token default');
      }
      if (!migrated) Z.Prefs.set(migrationKey, true, true);
    } catch (error) {
      this.logger.warn(`Could not migrate the model input policy: ${error}`);
    }
  }

  async onStartup(): Promise<void> {
    const Z = getZotero();
    if (!Z) {
      this.logger.error('Zotero not available');
      return;
    }

    // Wait for UI to be ready
    await Z.uiReadyPromise;

    // Log startup with timestamp
    this.logger.info('=== ZotSeek Starting ===');
    this.logger.info(`Version: ${this.info?.version || 'unknown'}`);
    this.logger.info(`Time: ${new Date().toISOString()}`);

    // Set default preferences if not already set
    this.initDefaultPreferences();

    // Load the advanced profile-side template before any model-aware module or
    // startup reconciliation reads the synchronous server-model cache.
    const serverConfig = await loadServerModelConfig();
    if (serverConfig.created) {
      this.logger.info(`Created server model template: ${serverConfig.path}`);
    }
    if (serverConfig.kind === 'unknown') {
      this.logger.warn(
        `Local Server model template loaded with ${serverConfig.errors.length} error(s): ` +
        serverConfig.errors.join(' | '),
      );
    }

    // Initialize core modules
    try {
      await this.initializeCore();
    } catch (error) {
      this.logger.error(`Failed to initialize core modules: ${error}`);
    }

    // Register context menu using Zotero 8 MenuManager API (preferred)
    // Falls back to XUL injection for older versions
    this.registerContextMenu();
    briefService.setProgressListener(progress => this.onBriefProgress(progress));

    // Register preference pane
    this.registerPreferencePane();

    // Map resource://zotseek-models/ to the profile-side models directory so
    // Transformers.js in the ChromeWorker can load downloaded models locally.
    try {
      registerModelsResourceSubstitution();
      const reason = verifyModelsResourceSubstitution();
      if (reason !== null) {
        // Not fatal: the bundled model resolves over chrome:// and still works.
        // But every downloaded model is unloadable until this is fixed, so say
        // so at error level rather than leaving it to a later, opaque failure.
        this.logger.error(`models resource substitution is not usable (${reason}); downloaded models will not load`);
      }
    } catch (e: any) {
      this.logger.error(`models resource substitution failed: ${e?.message || e}; downloaded models will not load`);
    }

    // Keep the process-wide identity snapshot coherent across UI and HTTP
    // search engines before either entry point can issue a query.
    metadataIdentityCache.start();

    // Local MCP/REST endpoints for AI agents (opt-in via preferences)
    initServerManager();

    // Add toolbar button for semantic search
    const win = Z.getMainWindow();
    if (win) {
      toolbarButton.add(win);
      toolbarButton.registerToolsMenu(win);
      this.logger.info('Toolbar button and Tools menu added');
    }

    // Register reader toolbar button
    await toolbarButton.registerReaderToolbar();
    this.logger.info('Reader toolbar button registered');

    // Register reader text selection context menu ("Find Related Papers")
    await toolbarButton.registerReaderContextMenu();
    this.logger.info('Reader context menu registered');

    // Configure scoped/startup reconciliation and a lightweight notifier that
    // only marks parent items dirty while the user edits Zotero data.
    this.initAutoIndexManager();

    // Piggyback on Zotero's idle database maintenance to compact our own
    // attached database (Zotero 10+; no-op on older versions).
    this.registerIdleCompaction();

    // Register the item-tree index-status column.
    // Needs the vector store to be initialised — do it lazily by ensuring
    // the store is ready first, but only if the user opens it later. To keep
    // startup snappy we register the column with a getter that will trigger
    // lazy init on first lookup.
    try {
      // Lazy: pass a vector store wrapper that triggers ensureStoreReady on demand
      await this.ensureStoreReady();
      if (this.vectorStore) {
        await itemTreeIndexColumn.register(this.vectorStore);
        this.logger.info('Item-tree index-status column registered');
        // Do not baseline a legacy configuration during the read-only startup inspection.
        await this.ensureChunkStrategyWritable(false);
        await autoIndexManager.restoreIndexedFreshness();
      }
    } catch (e: any) {
      this.logger.warn(`Could not register item-tree column: ${e?.message || e}`);
    }

    let resumePromptHandled = false;
    try {
      // Resolve interrupted explicit work before scheduling automatic
      // maintenance. Otherwise the 10-second startup timer can race the
      // resume prompt and update a scope the user has just declined.
      resumePromptHandled = await this.checkAndOfferResume();
    } catch (e: any) {
      this.logger.debug(`checkAndOfferResume failed: ${e?.message || e}`);
    }

    let skipStartupReconciliation = true;
    try {
      const strategyWritable = await this.ensureChunkStrategyWritable(!resumePromptHandled);
      skipStartupReconciliation = resumePromptHandled || !strategyWritable || !this.ensureOperationalModel(false);
    } catch (e: any) {
      this.logger.warn(`Could not verify chunk strategy version: ${e?.message || e}`);
      autoIndexManager.setChunkStrategyBlocked(true);
    }
    autoIndexManager.start({ skipReconciliation: skipStartupReconciliation });

    // Dev-only self-test harness (gated by extensions.zotseek.devMode pref)
    try {
      const devMode = Z.Prefs.get('zotseek.devMode', true) === true;
      if (devMode) {
        Z.ZotSeek = Z.ZotSeek || {};
        Z.ZotSeek._selfTest = zotseekSelfTest;
        Z.ZotSeek._pdfBenchmark = { exportPdfWorkerCollection };
        Z.ZotSeek._notesChunkBenchmark = { exportNotesChunkBenchmark };

        // Turn on debug capture too. Zotero.debug() output is discarded unless
        // both of these are set, so without it the harness runs but its logs --
        // and any swallowed exception it was meant to surface -- are lost.
        try {
          Z.Debug.init(true);
          Z.Debug.setStore(true);
        } catch (e: any) {
          this.logger.debug(`Could not enable debug capture: ${e?.message || e}`);
        }

        this.logger.info('Self-test harness mounted (devMode=true, debug capture on)');
      }
    } catch (e: any) {
      this.logger.warn(`Self-test harness failed to mount: ${e?.message || e}`);
    }

    this.logger.info('=== Plugin Started Successfully ===');
    this.logInstallOrigin();
  }

  /**
   * Log where the plugin's code was actually loaded from.
   *
   * An installed XPI silently overrides a dev-mode proxy file, even when Zotero
   * is started with -purgecaches, so a rebuild appears to have no effect and
   * nothing in the UI says why. `rootURI` tells the two apart at a glance:
   *
   *   file:///.../zotseek/build/     proxy file, changes take effect
   *   jar:file:///...xpi!/           packaged XPI, the build directory is ignored
   *
   * Cheap enough to always emit; the alternative is remembering to ask
   * AddonManager by hand every time something looks stale.
   */
  private logInstallOrigin(): void {
    try {
      const rootURI = this.info?.rootURI || '';
      const mode = rootURI.startsWith('jar:')
        ? 'packaged XPI (rebuilds of the build/ directory will NOT take effect)'
        : 'unpackaged directory (dev proxy file)';
      this.logger.info(`Loaded from ${mode}: ${rootURI || 'unknown'}`);
    } catch (e: any) {
      this.logger.debug(`Could not determine install origin: ${e?.message || e}`);
    }
  }

  /**
   * Register a callback on Zotero's idle database maintenance so zotseek.sqlite
   * gets compacted without the user having to find the button in preferences.
   *
   * Zotero 10 runs backup + VACUUM after 300s of idle, and offers onIdle so
   * owners of ATTACHed databases can reclaim their own space in the same
   * window -- its own VACUUM covers only the main database, as its source says.
   *
   * The callbacks run on every idle pass, even when Zotero's own vacuum
   * declines to run (it is throttled to roughly fortnightly). Our throttle is
   * therefore the reclaimable-bytes threshold below, not Zotero's schedule. `zotseek.sqlite` fragments heavily after re-indexes, model
   * switches and orphan purges, so this is where that space comes back.
   *
   * Absent before Zotero 10, so feature-detected; older versions keep the
   * manual Compact Database button as the only path.
   */
  private registerIdleCompaction(): void {
    const Z = getZotero();
    if (typeof Z?.DB?.onIdle !== 'function') {
      this.logger.debug('Zotero.DB.onIdle unavailable; automatic compaction disabled');
      return;
    }

    Z.DB.onIdle(async () => {
      try {
        await this.runIdleCompaction();
      } catch (e: any) {
        // Never let this escape into Zotero's maintenance loop.
        this.logger.error(`Idle compaction failed: ${e?.message || e}`);
      }
    });

    this.logger.info('Registered Zotero.DB.onIdle hook for automatic compaction');
  }

  /**
   * Decide whether an idle pass should compact, and do it if so.
   *
   * compactDatabase() runs DETACH -> IOUtils.move -> ATTACH, which would pull
   * the schema out from under an in-flight indexing run, hence the guards. The
   * size threshold matches the one the preferences button label already uses:
   * below ~10 MB the VACUUM costs more than the space it returns.
   */
  private async runIdleCompaction(): Promise<void> {
    const Z = getZotero();

    if (Z?.Prefs.get('zotseek.autoCompact', true) === false) return;
    if (this.indexing) {
      this.logger.debug('Idle compaction skipped: indexing in progress');
      return;
    }
    if (isSearchActivityBusy()) {
      this.logger.debug('Idle compaction skipped: search or compaction in progress');
      return;
    }
    if (!this.vectorStore?.isReady?.()) return;

    const reclaimable = Number(await (this.vectorStore as any).getReclaimableBytes?.()) || 0;
    if (reclaimable < IDLE_COMPACT_MIN_BYTES) {
      this.logger.debug(`Idle compaction skipped: only ${reclaimable} bytes reclaimable`);
      return;
    }

    // A search or indexing run can start while reclaimable space is measured.
    if (this.indexing) return;
    const compaction = tryIdleCompaction(async () => {
      if (this.indexing || !this.vectorStore?.isReady?.()) return;
      this.logger.info(`Idle compaction starting (${reclaimable} bytes reclaimable)`);
      const { beforeBytes, afterBytes } = await (this.vectorStore as any).compactDatabase();
      this.logger.info(`Idle compaction done: ${beforeBytes} -> ${afterBytes} bytes`);
    });
    if (!compaction) {
      this.logger.debug('Idle compaction skipped: search or compaction in progress');
      return;
    }
    await compaction;
  }

  /**
   * If a previous bulk-indexing run was interrupted, offer the user a chance
   * to resume it. The intent (library or collection) was persisted by
   * `indexItems` when the run started. The whole exact scope is reconciled so
   * completed items can be skipped and stale or failed items can be retried.
   */
  private async checkAndOfferResume(): Promise<boolean> {
    if (!this.ensureOperationalModel(false)) return false;
    const Z = getZotero();
    if (!Z) return false;

    let raw: string | undefined;
    try {
      raw = Z.Prefs.get(BULK_INDEX_PENDING_PREF, true) as string | undefined;
    } catch {
      return false;
    }
    if (!raw) return false;

    let scope: BulkScope | null = null;
    try {
      const parsed = JSON.parse(raw);
      if (!isBulkIndexScope(parsed)) throw new Error('Invalid bulk scope');
      scope = parsed;
    } catch {
      // Corrupt pref — clear it and move on
      try { Z.Prefs.clear(BULK_INDEX_PENDING_PREF, true); } catch { /* ignore */ }
      return false;
    }

    // Rebuild the candidate item list for the recorded scope, then ask the
    // user whether to resume. Cheap to compute (no embedding work yet).
    let items: any[] = [];
    let label = '';
    let activityScope: IndexActivityScope;
    try {
      if (scope.type === 'all-libraries') {
        items = await this.zoteroAPI.getAllLibraryItems();
        label = getString('resume-scopeLibrary');
        activityScope = { type: 'all-libraries' };
      } else if (scope.type === 'library') {
        items = await this.zoteroAPI.getLibraryItems(scope.libraryId);
        const personal = scope.libraryId === Z.Libraries.userLibraryID;
        label = getString(personal ? 'resume-scopeUserLibrary' : 'resume-scopeLibrary');
        activityScope = { type: personal ? 'user-library' : 'library' };
      } else if (scope.type === 'collections') {
        // Same helper as onIndexCollection, so the two can never drift.
        items = await collectCollectionItems(this.zoteroAPI, scope.collections, true);
        label = getString('resume-scopeCollections', { count: scope.collections.length });
        activityScope = { type: 'collections', count: scope.collections.length };
      } else if (scope.type === 'items') {
        const localIDs = scope.items
          .map(identity => localItemIDFromIdentity(identity))
          .filter((id): id is number => id !== null);
        items = localIDs.length > 0 ? await Z.Items.getAsync(localIDs) : [];
        label = getString('resume-scopeItems');
        activityScope = { type: 'items' };
      } else {
        items = await this.zoteroAPI.getCollectionItems(scope.collectionId, scope.libraryId, true);
        const collection = await Z.Collections.getAsync(scope.collectionId);
        label = getString('resume-scopeCollection', { name: collection?.name || '?' });
        activityScope = { type: 'collection', name: collection?.name };
      }
    } catch (e: any) {
      this.logger.debug(`checkAndOfferResume: could not rebuild scope: ${e?.message || e}`);
      // A transient Zotero collection/library read failure is retryable. Keep
      // the marker and skip automatic maintenance for this launch so it cannot
      // race or silently expand the interrupted explicit scope.
      return true;
    }

    // Reconcile the complete recorded scope again. Existing coverage alone
    // cannot prove that Metadata, Notes, or configuration are still current.
    await this.ensureStoreReady();
    if (!this.vectorStore) return false;

    const scopedItems = items.filter(item => item?.isRegularItem?.());
    if (scopedItems.length === 0) {
      try { Z.Prefs.clear(BULK_INDEX_PENDING_PREF, true); } catch { /* ignore */ }
      this.logger.info('Resume marker found but the recorded scope is now empty — clearing');
      return false;
    }
    const win = Z.getMainWindow();
    const proceed = openIndexConfirmationPrompt(
      Services?.prompt,
      win,
      getString('resume-title'),
      getString('resume-message', { count: scopedItems.length, scope: label }),
      getString('resume-confirm'),
      getString('indexing-configChangeLater'),
    );

    if (!proceed) {
      this.logger.info('User deferred resume; keeping the recorded scope');
      return true;
    }

    this.logger.info(`Resuming bulk index reconciliation for ${scopedItems.length} items (${label})`);
    if (!await this.ensureChunkStrategyWritable(false)) {
      const status = await this.getActiveChunkStrategyStatus();
      if (status) {
        const expectedMode = getIndexingMode(Z);
        const ordinary = await this.offerChunkStrategyUpdate(status, {
          items: scopedItems, scopeLabel: label, bulkScope: scope, activityScope, confirmed: true, ordinaryIfEmpty: true,
        });
        if (ordinary) await this.indexItems(ordinary.safeItems, scope, false, undefined, {
          strategyScopeChecked: true, expectedModelId: status.modelId, expectedMode, activityScope,
        });
      }
    } else {
      await this.indexItems(scopedItems, scope, false, undefined, { activityScope });
    }
    return true;
  }

  /** Initialize the one-shot startup reconciliation manager. */
  private initAutoIndexManager(): void {
    autoIndexManager.setIndexCallback(async (items: any[], reportInSummary) => {
      return this.indexItemsSilent(items, true, reportInSummary);
    });
    autoIndexManager.setNoteIndexCallback(async (items: any[]) => {
      return this.indexNoteChangesSilent(items);
    });
    autoIndexManager.setItemProvider(async scope => {
      const Z = getZotero();
      if (!Z) return [];
      return scope === 'all'
        ? this.zoteroAPI.getAllLibraryItems()
        : this.zoteroAPI.getLibraryItems(Z.Libraries.userLibraryID);
    });
    autoIndexManager.setStartupConfigChangeCallback(({ affected, rebuildRequired, reason }, scope) => {
      const Z = getZotero();
      const scopeLabel = scope === 'all'
        ? getString('indexing-scopeAll')
        : getString('indexing-scopeUser');
      const confirmed = openIndexConfirmationPrompt(
        Services?.prompt,
        Z?.getMainWindow(),
        getString('indexing-configChangeTitle'),
        [
          getString(reason === 'max-chunks-increased' ? 'indexing-configChangeChunkReason' : 'indexing-configChangeReason'),
          getString(rebuildRequired === 0 ? 'indexing-configChangeReuse'
            : rebuildRequired === affected ? 'indexing-configChangeReprocess' : 'indexing-configChangeMixed', {
            scope: scopeLabel, rebuild: rebuildRequired, reuse: affected - rebuildRequired,
          }),
          '',
          getString('indexing-configChangeFollowup'),
        ].join('\n'),
        getString('indexing-updateConfirmButton'),
        getString('indexing-configChangeLater'),
      );
      return confirmed ? 'update' : 'cancel';
    });
    autoIndexManager.setCompletionCallback(() => {
      // Baseline-only and unchanged validations do not write embeddings, but
      // they can still make an old-looking status current. Drop the entire
      // UI cache so checked_at is visible immediately after startup or an
      // explicit scoped reconciliation.
      itemTreeIndexColumn.invalidate();
    });
    autoIndexManager.setStartupResultCallback((result, startedAt, scope) => this.reportIndexActivity(
      result, 'startup', { type: scope === 'all' ? 'all-libraries' : 'user-library' },
      startedAt, result.indexedNew + result.rebuilt + result.baselined + result.removed + result.failed > 0,
    ));

    // Set vector store reference for checking indexed status
    if (this.vectorStore) {
      autoIndexManager.setVectorStore(this.vectorStore);
    }
    indexFreshnessNotifier.start(() => autoIndexManager.restoreIndexedFreshness());

    this.logger.info('Startup index reconciliation initialized');
  }

  private async initializeCore(): Promise<void> {
    this.logger.info('Initializing core modules...');

    // Get SQLite vector store (lazy initialization)
    this.vectorStore = getVectorStore();

    // Don't initialize store on startup - do it lazily on first use
    this.logger.info('Vector store configured (will initialize on first use)');

    this.initialized = true;
  }

  /**
   * Ensure vector store is initialized before use
   */
  private async ensureStoreReady(): Promise<void> {
    if (!this.vectorStore) {
      this.logger.info('Getting vector store...');
      this.vectorStore = getVectorStore();
      // Update auto-index manager with vector store reference
      autoIndexManager.setVectorStore(this.vectorStore);
    }

    if (!this.vectorStore.isReady()) {
      this.logger.info('Initializing vector store...');
      try {
        await this.vectorStore.init();
        this.logger.info('Vector store initialized');
      } catch (error: any) {
        this.logger.error(`Vector store init failed: ${error?.message || error}`);
        throw error;
      }
    }
  }

  /** Ordinary writes wait during a strategy transition. Searches still use committed chunks. */
  private async ensureChunkStrategyWritable(
    showNotice: boolean,
    forceNotice = false,
  ): Promise<boolean> {
    const status = await this.getActiveChunkStrategyStatus();
    if (!status || !this.vectorStore) return false;
    const { metadataKey, state } = status;

    if (state === 'initialize') {
      await this.vectorStore.setMetadata(metadataKey, CHUNK_STRATEGY_VERSION);
      autoIndexManager.setChunkStrategyBlocked(false);
      this.chunkStrategyNoticeModelId = null;
      return true;
    }

    const current = state === 'current';
    autoIndexManager.setChunkStrategyBlocked(!current);
    if (current) this.chunkStrategyNoticeModelId = null;
    if (!current && showNotice) {
      if (!this.isIndexOperationBusy() && (forceNotice || this.chunkStrategyNoticeModelId !== status.modelId)) {
        this.chunkStrategyNoticeModelId = status.modelId;
        await this.offerChunkStrategyUpdate(status);
      } else if (forceNotice && this.isIndexOperationBusy()) {
        showQuickNotification(getString('indexing-strategyUpdateBlocked'), 'fail');
      }
    }
    return current;
  }

  /** Read the active model's partition state without mutating its marker. */
  private async getActiveChunkStrategyStatus(): Promise<{
    modelId: string;
    metadataKey: string;
    storedVersion?: number;
    state: ChunkStrategyState;
  } | null> {
    await this.ensureStoreReady();
    if (!this.vectorStore) return null;

    const modelId = getActiveModelId();
    const metadataKey = `chunk_strategy_version:${modelId}`;
    const stats = await this.vectorStore.getPerModelStats();
    const chunkCount = stats.find(stat => stat.modelId === modelId)?.chunks ?? 0;
    const rawVersion = await this.vectorStore.getMetadata(metadataKey);
    const numericVersion = Number(rawVersion);
    const storedVersion = Number.isInteger(numericVersion) && numericVersion > 0 ? numericVersion : undefined;
    return {
      modelId,
      metadataKey,
      storedVersion,
      state: assessChunkStrategyState(chunkCount, storedVersion),
    };
  }

  private async offerChunkStrategyUpdate(
    status: { modelId: string; metadataKey: string; storedVersion?: number },
    requested?: IndexActivityTarget & { selected?: boolean; confirmed?: boolean; ordinaryIfEmpty?: boolean },
  ): Promise<{ safeItems: any[] } | null> {
    const store = this.vectorStore;
    const Z = getZotero();
    if (!store || !Z || !this.ensureOperationalModel(false)) return null;
    const operationToken = this.tryBeginIndexOperation(false);
    if (!operationToken) return null;
    const { modelId, metadataKey, storedVersion } = status;
    const mode = getIndexingMode(Z);
    try {
      const target = requested ?? await this.getLibraryIndexTarget();
      if (!target || getActiveModelId() !== modelId) return null;
      const exclusion = readIndexExclusionPolicy(Z);
      const byIdentity = new Map<string, any>();
      for (const item of target.items) {
        if (!item?.isRegularItem?.() || item.deleted || item.inTrash || isItemExcludedFromIndex(item, exclusion)) continue;
        const identity = identityFromItem(item);
        if (identity) byIdentity.set(`${identity.libraryKey}|${identity.itemKey}`, item);
      }
      const candidates: any[] = [];
      const legacyIds = new Set<number>();
      let pending = 0;
      for (const identity of await store.getIndexedIdentities(modelId)) {
        const { libraryKey, itemKey } = identity;
        const fingerprint = await store.getStartupFingerprint(libraryKey, itemKey, modelId);
        const version = getIndexedChunkStrategy(fingerprint?.configFingerprint, storedVersion);
        if (version === CHUNK_STRATEGY_VERSION) continue;
        pending++;
        const item = byIdentity.get(`${libraryKey}|${itemKey}`);
        if (item) {
          legacyIds.add(item.id);
          if (version !== undefined && version < CHUNK_STRATEGY_VERSION) candidates.push(item);
        }
      }
      if (getActiveModelId() !== modelId || getIndexingMode(Z) !== mode) return null;
      if (pending === 0) {
        await store.setMetadata(metadataKey, CHUNK_STRATEGY_VERSION);
        autoIndexManager.setChunkStrategyBlocked(false);
        return requested ? { safeItems: target.items } : null;
      }
      if (candidates.length === 0) {
        if (requested?.ordinaryIfEmpty) {
          return { safeItems: target.items.filter(item => !legacyIds.has(item.id)) };
        }
        showQuickNotification(getString('indexing-strategyUpdateUnavailable'), 'fail');
        return null;
      }
      let message = getString(requested?.selected ? 'indexing-strategyUpdateSelected' : 'indexing-strategyUpdateMessage',
        { count: candidates.length, scope: target.scopeLabel });
      message += '\n\n' + getString('indexing-strategyUpdatePreserve');
      const cloudProvider = getActiveModel().cloudProvider;
      if (cloudProvider) {
        message += '\n\n' + getString('indexing-strategyUpdateCloud', { provider: getCloudProviderLabel(cloudProvider) });
      }
      const confirmed = requested?.confirmed || openIndexConfirmationPrompt(
        Services?.prompt,
        Z.getMainWindow(),
        getString('indexing-strategyUpdateTitle'),
        message,
        getString('indexing-strategyUpdateButton'),
        getString('indexing-configChangeLater'),
      );
      if (!confirmed || getActiveModelId() !== modelId || getIndexingMode(Z) !== mode) return null;

      const startedAt = new Date().toISOString();
      const bulkScope = 'bulkScope' in target ? target.bulkScope : undefined;
      const result = await autoIndexManager.reconcileItems(candidates, {
        updateChunkStrategy: true,
        forceFull: true,
        operationToken,
        captureActivity: true,
        fullIndexCallback: items => this.indexItemsCandidates(items, bulkScope, {
          expectedModelId: modelId,
          expectedMode: mode,
          updateChunkStrategy: true,
          reportInSummary: true,
        }),
      });
      const remaining = pending - result.rebuilt;
      if (remaining === 0 && getActiveModelId() === modelId) {
        await store.setMetadata(metadataKey, CHUNK_STRATEGY_VERSION);
        autoIndexManager.setChunkStrategyBlocked(false);
      }
      itemTreeIndexColumn.invalidate();
      await store.prepareLexicalIndex();
      await this.reportIndexActivity(result, 'strategy', target.activityScope, startedAt, false);
      if (bulkScope) this.clearCompletedBulkScope(bulkScope, result);
      if (result.skipped || result.paused) return null;
      const kept = result.activity?.filter(item => item.reason).length ?? 0;
      showQuickNotification(getString('indexing-strategyUpdateResult', {
        processed: result.rebuilt + kept,
        updated: result.rebuilt,
        kept,
      }), kept ? 'fail' : 'success');
    } catch (error: any) {
      this.logger.error(`Chunk strategy update failed: ${error?.message || error}`);
      this.showAlert(indexFailureMessage(error));
    } finally {
      this.endIndexOperation(operationToken);
    }
    return null;
  }

  private clearCompletedBulkScope(scope: BulkScope, result: StartupCheckResult): void {
    try {
      const prefs = getZotero()?.Prefs;
      const raw = prefs?.get(BULK_INDEX_PENDING_PREF, true);
      if (!raw) return;
      const pending = JSON.parse(raw);
      if (isBulkIndexScope(pending) && shouldClearMatchingBulkIndexScope(pending, scope, result)) {
        prefs.clear(BULK_INDEX_PENDING_PREF, true);
      }
    } catch (error) {
      this.logger.debug('Could not clear completed resume scope', error);
    }
  }

  private async reportIndexActivity(
    result: StartupCheckResult, kind: IndexActivityKind, scope: IndexActivityScope, startedAt: string, show: boolean,
  ): Promise<void> {
    const items = result.activity ?? [];
    const updated = result.rebuilt + result.notesUpdated + result.baselined;
    const failures = items.filter(item => item.reason);
    const interrupted = result.interrupted === true;
    const summary = { new: result.indexedNew, updated, unchanged: result.unchanged,
      failed: result.paused || interrupted ? failures.length : result.failed };
    if (!shouldRecordIndexActivity(kind, summary, result.removed, result.paused, interrupted, result.skipped)) return;
    const taskID = createIndexActivityID();
    let saved = false;
    try {
      await saveIndexActivity({
        id: taskID, kind, scope, startedAt, endedAt: new Date().toISOString(), paused: result.paused,
        interrupted, checked: result.checked, removed: result.removed, items, summary,
      });
      saved = true;
    } catch (error) {
      this.logger.error('Could not save the index activity', error);
    }
    if (!show || result.skipped || result.paused) return;
    const progress = new StableProgressWindow({
      title: getString('indexing-complete'),
    });
    progress.complete(getString(result.interrupted ? 'indexing-activityInterrupted' : 'indexing-resultChecked', {
      count: result.checked,
    }));
    if (result.interrupted) progress.addLine(getString('indexing-resultChecked', { count: result.checked }));
    progress.addLine(getString('indexing-resultNew', { count: result.indexedNew }));
    progress.addLine(getString('indexing-resultUpdated', { count: updated }));
    progress.addLine(getString('indexing-resultRemoved', { count: result.removed }));
    progress.addLine(getString('indexing-resultFailed', {
      count: result.interrupted ? failures.length : result.failed,
    }));
    if (result.excludedBooks) progress.addLine(getString('indexing-resultExcludedBooks', { count: result.excludedBooks }));
    const truncated = items.filter(item => !item.reason && item.truncated);
    if (truncated.length) {
      progress.addTruncationWarning(truncated.length, truncated.some(item => item.adjustableLimit));
    }
    if (failures.length) {
      const counts = new Map<string, number>();
      for (const { reason } of failures) counts.set(reason!, (counts.get(reason!) ?? 0) + 1);
      const reasons = [...counts].map(([reason, count]) => getString('indexing-failureCount', {
        reason: getString('indexing-failure-' + reason), count,
      }));
      progress.addWarning(getString('indexing-incompleteTitle', { count: failures.length }),
        reasons.join(getString('indexing-reasonSeparator')));
      if (saved) progress.addAction(getString('indexing-activityOpenTask'), () => openIndexActivity(taskID));
    }
  }

  onMainWindowLoad(window: Window): void {
    this.logger.info('Main window loaded');
    // Menu is registered via MenuManager in onStartup, no need to re-register here
  }

  onMainWindowUnload(window: Window): void {
    this.logger.info('Main window unloading');
    // MenuManager handles cleanup automatically
  }

  /**
   * Handle preference pane events
   */
  async onPrefsEvent(type: string, data: any): Promise<void> {
    switch (type) {
      case 'load':
        this.logger.info('Preference pane loaded');
        await preferencesManager.init(data.window, this.info?.version);
        break;
      case 'unload':
        this.logger.info('Preference pane unloaded');
        preferencesManager.destroy();
        break;
      case 'updateModeCards':
        preferencesManager.updateModeCards();
        break;
      default:
        break;
    }
  }

  /**
   * Register context menu items
   * Note: MenuManager API requires l10nID (localization) for labels.
   * Using XUL injection for now as it works with plain text labels.
   * Reference: https://www.zotero.org/support/dev/zotero_8_for_developers
   */
  private registerContextMenu(): void {
    const Z = getZotero();
    if (!Z) return;

    // Item context menu actions still use XUL injection.
    this.registerWithXUL(Z);

    // Collection actions belong in the collection tree context menu.
    this.registerCollectionContextMenu(Z);
  }

  /**
   * Register the collection-specific action in the collection tree menu.
   */
  private registerCollectionContextMenu(Z: any): void {
    try {
      const win = Z.getMainWindow();
      if (!win) {
        this.logger.warn('No main window available for collection menu registration');
        return;
      }

      win.MozXULElement.insertFTLIfNeeded('zotseek-menu.ftl');

      if (!Z.MenuManager) {
        this.logger.warn('MenuManager not available - skipping collection menu registration');
        return;
      }

      if (this.collectionMenuRegistrationID) return;

      this.collectionMenuRegistrationID = Z.MenuManager.registerMenu({
        menuID: 'zotseek-index-collection-context',
        pluginID: this.info?.id || 'zotseek@zotero.org',
        target: 'main/library/collection',
        menus: [
          {
            menuType: 'menuitem',
            l10nID: 'zotseek-menuCollection-index',
            icon: 'chrome://zotseek/content/icons/icon-toolbar.svg',
            onCommand: () => {
              void this.onIndexCollection();
            },
          },
          {
            menuType: 'menuitem',
            l10nID: 'zotseek-menuCollection-generateBriefs',
            icon: 'chrome://zotseek/content/icons/icon-toolbar.svg',
            onShowing: (_event: any, context: any) => {
              context.setVisible(briefService.isEnabled());
            },
            onCommand: () => {
              void this.onGenerateCollectionBriefs();
            },
          },
        ],
      });

      this.logger.info('Collection context menu registered successfully');
    } catch (error) {
      this.logger.error('Failed to register collection context menu:', error);
    }
  }

  /**
   * Register menus using XUL element injection
   */
  private registerWithXUL(Z: any): void {
    this.logger.info('Registering menus via XUL injection');

    const win = Z.getMainWindow();
    if (!win) {
      this.logger.warn('No main window available for XUL injection');
      return;
    }

    const doc = win.document;
    const itemMenu = doc.getElementById('zotero-itemmenu');

    if (!itemMenu) {
      this.logger.warn('Could not find zotero-itemmenu');
      return;
    }

    // Remove entries created by older builds before the idempotency check.
    // This also handles in-process plugin reloads where the existing XUL nodes
    // can outlive the code that originally registered them.
    for (const obsoleteId of ['zotseek-open-dialog', 'zotseek-index-library']) {
      doc.getElementById(obsoleteId)?.remove();
    }

    // Check if already registered
    if (doc.getElementById('zotseek-find-similar')) {
      this.logger.debug('Context menu already registered');
      return;
    }

    // Create separator
    const separator = doc.createXULElement('menuseparator');
    separator.id = 'zotseek-separator';

    // Create "Find Similar Documents" menu item
    const findSimilarItem = doc.createXULElement('menuitem');
    findSimilarItem.id = 'zotseek-find-similar';
    findSimilarItem.setAttribute('label', getString('menu-findSimilar'));
    findSimilarItem.addEventListener('command', () => this.onFindSimilar());

    // Create "Index Selected" menu item
    const indexSelectedItem = doc.createXULElement('menuitem');
    indexSelectedItem.id = 'zotseek-index-selected';
    indexSelectedItem.setAttribute('label', getString('menu-indexSelected'));
    indexSelectedItem.addEventListener('command', () => this.onIndexSelected());

    // Create "Remove from Index" menu item
    const removeFromIndexItem = doc.createXULElement('menuitem');
    removeFromIndexItem.id = 'zotseek-remove-from-index';
    removeFromIndexItem.setAttribute('label', getString('menu-removeFromIndex'));
    removeFromIndexItem.addEventListener('command', () => this.onRemoveFromIndex());

    const generateBriefItem = doc.createXULElement('menuitem');
    generateBriefItem.id = 'zotseek-generate-brief';
    generateBriefItem.setAttribute('label', getString('menu-generateBrief'));
    generateBriefItem.classList.add('menuitem-iconic');
    generateBriefItem.style.listStyleImage = 'url("chrome://zotseek/content/icons/icon-brief.svg")';
    generateBriefItem.style.fill = 'var(--fill-secondary)';
    generateBriefItem.style.setProperty('-moz-context-properties', 'fill');
    generateBriefItem.addEventListener('command', () => this.onGenerateSelectedBrief());
    const updateBriefVisibility = () => {
      generateBriefItem.hidden = !briefService.isEnabled();
    };
    updateBriefVisibility();
    itemMenu.addEventListener('popupshowing', updateBriefVisibility);
    this.briefItemMenuPopup = itemMenu;
    this.briefItemMenuShowing = updateBriefVisibility;

    itemMenu.appendChild(separator);
    itemMenu.appendChild(findSimilarItem);
    itemMenu.appendChild(indexSelectedItem);
    itemMenu.appendChild(removeFromIndexItem);
    itemMenu.appendChild(generateBriefItem);

    this.logger.info('Context menu registered successfully');
  }

  /**
   * Register the preference pane
   * Reference: https://www.zotero.org/support/dev/zotero_7_for_developers#preference_panes
   */
  private registerPreferencePane(): void {
    const Z = getZotero();
    if (!Z || !Z.PreferencePanes) {
      this.logger.warn('Zotero.PreferencePanes not available');
      return;
    }

    try {
      Z.PreferencePanes.register({
        pluginID: this.info?.id || 'zotseek@zotero.org',
        src: `${this.info?.rootURI || 'chrome://zotseek/'}content/preferences.xhtml`,
        label: getString('pref-title'),
        image: `${this.info?.rootURI || 'chrome://zotseek/'}content/icons/favicon.png`,
      });
      this.logger.info('Preference pane registered successfully');
    } catch (error) {
      this.logger.error(`Failed to register preference pane: ${error}`);
    }
  }

  /**
   * Public method to clear the index (called from preferences pane)
   */
  public async clearIndex(): Promise<void> {
    if (this.isIndexOperationBusy()) {
      this.showAlert(getString('indexing-alreadyInProgress'));
      return;
    }
    const Z = getZotero();

    const confirmed = openIndexConfirmationPrompt(
      Services?.prompt,
      Z?.getMainWindow(),
      getString('indexing-clearConfirmTitle'),
      getString('indexing-clearConfirmMsg'),
      getString('indexing-clearConfirmButton'),
      getString('indexing-confirmCancel'),
    );

    if (!confirmed) return;

    const operationToken = this.tryBeginIndexOperation();
    if (!operationToken) return;

    // Create stable progress window for clearing
    const progressWindow = new StableProgressWindow({
      title: getString('indexing-clearTitle'),
    });

    try {
      progressWindow.updateProgress(getString('indexing-initStorage'), null);
      await this.ensureStoreReady();

      if (this.vectorStore) {
        progressWindow.updateProgress(getString('indexing-deletingAll'), 50);
        await this.vectorStore.clear();
        await this.ensureChunkStrategyWritable(false);
        itemTreeIndexColumn.invalidate();

        progressWindow.complete(getString('indexing-clearedSuccess'));
        this.logger.info('Index cleared via preferences');

        // Show additional alert for confirmation
        setTimeout(() => {
          this.showAlert(getString('indexing-clearedMsg'));
        }, 500);
      }
    } catch (error: any) {
      this.logger.error(`Failed to clear index: ${error}`);
      const message = getString('indexing-clearFailed', { error: String(error?.message || error) });
      progressWindow.error(message, true);
      this.showAlert(message);
    } finally {
      this.endIndexOperation(operationToken);
    }
  }

  /**
   * Public method to index all libraries (called from preferences pane)
   */
  public indexLibrary(): Promise<void> {
    return this.onIndexLibrary();
  }

  /** Run the same one-shot reconciliation used after startup. */
  public async checkForIndexUpdates(): Promise<import('./core/auto-index-manager').StartupCheckResult> {
    await this.ensureStoreReady();
    if (!this.ensureOperationalModel(true)) {
      await this.vectorStore?.prepareLexicalIndex();
      return {
        checked: 0, indexedNew: 0, rebuilt: 0, notesUpdated: 0,
        baselined: 0, removed: 0, unchanged: 0, outdated: 0, failed: 0, skipped: true, paused: false,
      };
    }
    if (!await this.ensureChunkStrategyWritable(true, true)) {
      await this.vectorStore?.prepareLexicalIndex();
      return {
        checked: 0, indexedNew: 0, rebuilt: 0, notesUpdated: 0,
        baselined: 0, removed: 0, unchanged: 0, outdated: 0, failed: 0, skipped: true, paused: false,
      };
    }
    if (this.vectorStore) autoIndexManager.setVectorStore(this.vectorStore);
    return autoIndexManager.runNow();
  }

  public async refreshChunkStrategyState(showNotice = true): Promise<boolean> {
    return this.ensureChunkStrategyWritable(showNotice);
  }

  /** Explicit maintenance entry from preferences. Confirm the target before writing. */
  public async rebuildIndex(): Promise<void> {
    if (this.isIndexOperationBusy()) {
      this.showAlert(getString('indexing-alreadyInProgress'));
      return;
    }
    if (!this.ensureOperationalModel(true)) return;
    const Z = getZotero();
    const strategyStatus = await this.getActiveChunkStrategyStatus();
    if (!Z || !strategyStatus) return;
    const target = await this.getLibraryIndexTarget();
    if (!target || getActiveModelId() !== strategyStatus.modelId) return;

    const cloudRuntime = getActiveModel().runtime === 'cloud';
    const strategyMigration = strategyStatus.state === 'rebuild-required';
    const clearsModelIndex = !cloudRuntime || strategyMigration;
    const messageId = !cloudRuntime
      ? 'indexing-rebuildConfirmMsg'
      : strategyMigration ? 'indexing-cloudStrategyRebuildConfirmMsg' : 'indexing-cloudRebuildConfirmMsg';
    const exclusionPolicy = readIndexExclusionPolicy(Z);
    const eligibleCount = target.items.filter(item =>
      item?.isRegularItem?.() && !isItemExcludedFromIndex(item, exclusionPolicy)
    ).length;
    const confirmed = openIndexConfirmationPrompt(
      Services?.prompt,
      Z.getMainWindow(),
      getString(cloudRuntime ? 'indexing-cloudRebuildConfirmTitle' : 'indexing-rebuildConfirmTitle'),
      getString(messageId, { count: eligibleCount, scope: target.scopeLabel }) +
        '\n\n' + getString('indexing-rebuildOcrNotice'),
      getString('indexing-rebuildConfirmButton'),
      getString('indexing-confirmCancel'),
      true,
    );
    if (!confirmed || getActiveModelId() !== strategyStatus.modelId ||
        !this.ensureOperationalModel(true)) return;

    // On a routine cloud rebuild each item replaces its previous index only after success.
    if (!clearsModelIndex) {
      await this.indexItems(target.items, target.bulkScope, true, undefined, { activityKind: 'rebuild', activityScope: target.activityScope });
      return;
    }

    const operationToken = this.tryBeginIndexOperation();
    if (!operationToken) return;

    // A strategy migration cannot mix old/new chunks. Clear only the active
    // model so unrelated model partitions remain intact.
    const progressWindow = new StableProgressWindow({
      title: getString('indexing-rebuildingTitle'),
    });

    try {
      progressWindow.updateProgress(getString('indexing-clearingExisting'), null);
      await this.ensureStoreReady();

      if (this.vectorStore) {
        const activeModelId = strategyStatus.modelId;
        if (getActiveModelId() !== activeModelId) {
          throw new Error('Embedding model changed before rebuild; no index was deleted.');
        }
        await this.vectorStore.deleteModelEmbeddings(activeModelId);
        await this.ensureChunkStrategyWritable(false);
        itemTreeIndexColumn.invalidate();
        this.logger.info(`Model index cleared for rebuild: ${activeModelId}`);
        progressWindow.addLine(getString('indexing-existingCleared'), 'chrome://zotero/skin/tick.png');

        // Close the progress window briefly
        progressWindow.close();

        // Record the confirmed scope for pause/failure recovery.
        await this.indexItems(target.items, target.bulkScope, false, operationToken, {
          activityKind: 'rebuild', activityScope: target.activityScope,
        });
      }
    } catch (error: any) {
      this.logger.error(`Failed to rebuild index: ${error}`);
      const message = getString('indexing-rebuildFailed', { error: String(error?.message || error) });
      progressWindow.error(message, true);
      this.showAlert(message);
    } finally {
      this.endIndexOperation(operationToken);
    }
  }

  /**
   * Public method to refresh stats in the preferences pane
   */
  public async refreshStats(): Promise<void> {
    const doc = getZotero()?.getMainWindow()?.document;
    if (!doc) return;

    const setText = (id: string, value: string) => {
      const el = doc.getElementById(id);
      if (el) el.textContent = value;
    };

      setText('zotseek-stat-papers', getString('indexing-loading'));

    try {
      const stats = await this.getStats();
      setText('zotseek-stat-papers', stats.indexedPapers.toLocaleString());
      setText('zotseek-stat-chunks', stats.totalChunks.toLocaleString());
      setText('zotseek-stat-avgchunks', stats.avgChunksPerPaper.toString());
      setText('zotseek-stat-storage', stats.storageSize);
      setText('zotseek-stat-dbpath', stats.databasePath || '-');
      setText('zotseek-stat-model', stats.modelId);
      setText('zotseek-stat-lastindexed', stats.lastIndexed);
    } catch (e) {
      this.logger.error(`Failed to refresh stats: ${e}`);
      setText('zotseek-stat-papers', 'Error');
    }
  }

  /**
   * Compact the database to reclaim space after migrations or deletions.
   */
  public async compactDatabase(): Promise<string> {
    const token = this.tryBeginIndexOperation(false);
    if (!token) throw Object.assign(new Error('An index operation is active.'), { code: 'INDEX_BUSY' });
    try {
      await this.ensureStoreReady();
      if (!this.vectorStore) throw new Error(getString('pref-compactionError'));
      const { beforeBytes, afterBytes } = await (this.vectorStore as any).compactDatabase();
      const mb = (bytes: number) => (bytes / (1024 * 1024)).toLocaleString(undefined, { maximumFractionDigits: 1 });
      return getString('pref-compactionResult', {
        before: mb(beforeBytes), after: mb(afterBytes), saved: mb(Math.max(0, beforeBytes - afterBytes)),
      });
    } finally {
      this.endIndexOperation(token);
    }
  }

  /**
   * Public method to get index statistics (called from preferences pane)
   */
  public async getStats(): Promise<{
    indexedPapers: number;
    totalChunks: number;
    avgChunksPerPaper: number;
    modelId: string;
    storageSize: string;
    databasePath: string;
    lastIndexed: string;
    lastIndexDuration?: string;
    /** Stable persisted machine value used for comparisons. */
    indexedMode?: string;
    /** @deprecated Compatibility display label; never use for business logic. */
    indexedWithMode?: string;
  }> {
    try {
      this.logger.debug('getStats() called');
      await this.ensureStoreReady();
      if (!this.vectorStore) {
        this.logger.warn('getStats(): vectorStore is null');
        // Try to get database path even if store is not ready
        let databasePath = '-';
        try {
          const Z = getZotero();
          if (Z?.DataDirectory?.dir) {
            databasePath = Z.DataDirectory.dir + '/zotseek.sqlite';
          }
        } catch (e) { /* ignore */ }

        return {
          indexedPapers: 0,
          totalChunks: 0,
          avgChunksPerPaper: 0,
          modelId: 'none',
          storageSize: '0 KB',
          databasePath,
          lastIndexed: 'Never',
        };
      }

      this.logger.debug('getStats(): Calling vectorStore.getStats()');
      const stats = await this.vectorStore.getStats();
      this.logger.debug(`getStats(): Got stats: ${JSON.stringify(stats)}`);

      // Get the indexing mode that was used to build the current index
      let indexedMode: string | undefined;
      let indexedWithMode: string | undefined;
      try {
        const storedMode = await this.vectorStore.getMetadata('indexingMode');
        if (storedMode) {
          indexedMode = normalizeStoredIndexingMode(storedMode);
          // Keep the historical field for external callers, but the settings
          // UI localizes indexedMode and never compares this display string.
          const compatibilityLabels = {
            abstract: 'Abstract Only',
            notes: 'Metadata + Notes',
            full: 'Full Paper',
          };
          indexedWithMode = indexedMode && isCanonicalIndexingMode(indexedMode)
            ? compatibilityLabels[indexedMode]
            : indexedMode;
        }
      } catch (e) {
        this.logger.debug(`Could not get indexing mode from metadata: ${e}`);
      }

      // Get the last index duration
      let lastIndexDuration: string | undefined;
      try {
        const storedDuration = await this.vectorStore.getMetadata('lastIndexDurationMs');
        if (storedDuration) {
          const durationMs = parseInt(storedDuration, 10);
          if (!isNaN(durationMs)) {
            lastIndexDuration = this.formatDuration(durationMs);
          }
        }
      } catch (e) {
        this.logger.debug(`Could not get last index duration from metadata: ${e}`);
      }

      // Preferences show both saved index files; the raw API keeps its database-only contract.
      const storageBytes = stats.storageUsedBytes + await getLexicalSnapshotSize();
      let storageSize: string;
      if (storageBytes < 1024) {
        storageSize = `${storageBytes} B`;
      } else if (storageBytes < 1024 * 1024) {
        storageSize = `${(storageBytes / 1024).toFixed(1)} KB`;
      } else if (storageBytes < 1024 * 1024 * 1024) {
        storageSize = `${(storageBytes / (1024 * 1024)).toFixed(1)} MB`;
      } else {
        storageSize = `${(storageBytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
      }

      // Format last indexed date
      let lastIndexed: string;
      if (stats.lastIndexed) {
        lastIndexed = stats.lastIndexed.toLocaleString();
      } else {
        lastIndexed = 'Never';
      }

      // Get database path - use vectorStore method if available, otherwise construct it
      let databasePath = '-';
      try {
        if (this.vectorStore && typeof this.vectorStore.getDatabasePath === 'function') {
          databasePath = this.vectorStore.getDatabasePath();
        } else {
          // Fallback: construct path directly
          const Z = getZotero();
          if (Z?.DataDirectory?.dir) {
            databasePath = Z.DataDirectory.dir + '/zotseek.sqlite';
          }
        }
      } catch (e) {
        this.logger.debug(`Could not get database path: ${e}`);
      }

      return {
        indexedPapers: stats.indexedPapers,
        totalChunks: stats.totalChunks,
        avgChunksPerPaper: stats.avgChunksPerPaper,
        modelId: stats.modelId === 'none' ? 'None' : stats.modelId.replace('Xenova/', ''),
        storageSize,
        databasePath,
        lastIndexed,
        lastIndexDuration,
        indexedMode,
        indexedWithMode,
      };
    } catch (error) {
      this.logger.error(`Failed to get stats: ${error}`);
      // Try to get database path even on error
      let databasePath = '-';
      try {
        const Z = getZotero();
        if (Z?.DataDirectory?.dir) {
          databasePath = Z.DataDirectory.dir + '/zotseek.sqlite';
        }
      } catch (e) { /* ignore */ }

      return {
        indexedPapers: 0,
        totalChunks: 0,
        avgChunksPerPaper: 0,
        modelId: 'Error',
        storageSize: 'Error',
        databasePath,
        lastIndexed: 'Error',
      };
    }
  }

  /**
   * Index selected items for semantic search
   */
  private async onIndexSelected(): Promise<void> {
    if (this.isIndexOperationBusy()) {
      this.showAlert(getString('indexing-alreadyInProgress'));
      return;
    }
    if (!this.ensureOperationalModel(true)) return;

    const Z = getZotero();
    if (!Z) return;

    const selectedItems = this.zoteroAPI.getSelectedItems();
    if (selectedItems.length === 0) {
      this.showAlert(getString('indexing-selectItems'));
      return;
    }

    this.logger.info(`Indexing ${selectedItems.length} selected items`);
    const identities = selectedItems
      .map(item => identityFromItem(item))
      .filter((identity): identity is { libraryKey: string; itemKey: string } => identity !== null);
    const scope: BulkScope | undefined = identities.length > 0
      ? { type: 'items', items: identities }
      : undefined;
    await this.indexRequestedItems({
      items: selectedItems, bulkScope: scope, scopeLabel: getString('resume-scopeItems'), activityScope: { type: 'items' },
    }, true);
  }

  private async indexRequestedItems(target: IndexActivityTarget, selected = false): Promise<void> {
    const { items, bulkScope, activityScope } = target;
    if (await this.ensureChunkStrategyWritable(false)) {
      await this.indexItems(items, bulkScope, false, undefined, { activityScope });
      return;
    }
    const status = await this.getActiveChunkStrategyStatus();
    if (!status) return;
    const mode = getIndexingMode(getZotero());
    const result = await this.offerChunkStrategyUpdate(status, { ...target, selected, ordinaryIfEmpty: true });
    if (result) {
      await this.indexItems(result.safeItems, bulkScope, false, undefined, {
        strategyScopeChecked: true, expectedModelId: status.modelId, expectedMode: mode, activityScope,
      });
    }
  }

  private openBriefSetupWizard(): void {
    const Z = getZotero();
    const mainWindow = Z?.getMainWindow?.();
    mainWindow?.openDialog?.(
      'chrome://zotseek/content/briefPromptWizard.xhtml',
      '',
      'chrome,dialog,modal,centerscreen,resizable=yes',
      {
        input: {
          initialLanguage: String(
            Services?.locale?.appLocaleAsBCP47 || Z?.locale || '',
          ),
        },
        output: null,
      },
    );
  }

  private async ensureBriefGenerationReady(allowManualQueue = false): Promise<boolean> {
    try {
      let status = await briefService.getStatus();
      if (!status.enabled) {
        this.showAlert(getString('brief-disabled'));
        return false;
      }
      // Manual jobs are FIFO and may accept another distinct item while the
      // current item is running.  Collection and prompt jobs remain mutually
      // exclusive with every new entry point.
      if (status.busy && !(allowManualQueue && status.busyMode === 'manual')) {
        this.showAlert(getString('brief-busy'), getString('brief-cannot-start-title'));
        return false;
      }
      if (status.setup.status !== 'ready') {
        this.openBriefSetupWizard();
        status = await briefService.getStatus();
        if (status.setup.status !== 'ready') return false;
      }
      if (!status.providerSupported || !status.hasCredential || !status.connectionVerified) {
        this.showAlert(getString('brief-connection-required'));
        return false;
      }
      return true;
    } catch (error: any) {
      this.showAlert(getString('brief-start-failed', { error: error?.message || error }));
      return false;
    }
  }

  private resolveBriefSelection(item: any): {
    parent: any;
    target: { parent?: any; attachment?: any };
  } | null {
    const Z = getZotero();
    const feedItem = typeof item?.isFeedItem === 'function'
      ? item.isFeedItem() === true
      : item?.isFeedItem === true;
    if (!item || item.deleted === true || item.isDeleted?.() === true
        || feedItem
        || item.inTrash === true) return null;
    if (item.isRegularItem?.() === true) {
      return { parent: item, target: { parent: item } };
    }
    if (item.isAttachment?.() === true && item.isPDFAttachment?.() === true) {
      const parentID = Number(item.parentID ?? item.parentItemID);
      const parent = Number.isSafeInteger(parentID) && parentID > 0
        ? Z?.Items?.get?.(parentID)
        : null;
      const parentFeed = typeof parent?.isFeedItem === 'function'
        ? parent.isFeedItem() === true
        : parent?.isFeedItem === true;
      if (parent?.isRegularItem?.() !== true || parent.deleted === true
          || parent.isDeleted?.() === true || parentFeed) return null;
      return { parent, target: { attachment: item } };
    }
    return null;
  }

  private startBriefProgress(titles: Map<string, string>): void {
    // Manual FIFO entries share one progress window.  Replacing it for every
    // click would orphan the first task's window and lose its title mapping.
    if (this.briefProgressWindow) {
      for (const [key, title] of titles) this.briefTitles.set(key, title);
      return;
    }
    this.briefTitles = new Map(titles);
    let progressWindow: StableProgressWindow;
    const cancel = () => {
      briefService.cancelAll();
      progressWindow.updateProgress(getString('brief-cancelling'), null);
    };
    progressWindow = new StableProgressWindow({
      title: getString('brief-progress-title'),
      closeOnClick: false,
      cancelCallback: cancel,
      cancelOnWindowClose: true,
      stopCallback: () => {
        cancel();
        return true;
      },
      stopLabel: getString('brief-cancel-task'),
      stoppingLabel: getString('brief-cancelling'),
      stopTooltip: getString('brief-cancel-tooltip'),
    });
    this.briefProgressWindow = progressWindow;
  }

  private onBriefProgress(progress: BriefSchedulerProgress): void {
    const window = this.briefProgressWindow;
    if (!window) return;
    const percent = progress.total > 0
      ? Math.round((progress.completed / progress.total) * 100)
      : 0;
    const active = progress.activeKeys.slice(0, 3).map(key =>
      getString('brief-progress-active', { title: this.briefTitles.get(key) || key })
    );
    window.updateProgress(
      getString('brief-progress-summary', {
        completed: progress.completed,
        total: progress.total,
        success: progress.counts.success,
        failed: progress.counts.failed,
        skipped: progress.counts.skipped,
        cancelled: progress.counts.cancelled,
      }),
      percent,
      active,
    );
    if (progress.latest) {
      const title = this.briefTitles.get(progress.latest.key) || progress.latest.key;
      const status = getString(`brief-status-${progress.latest.status}`);
      const reasonKey = progress.latest.status === 'skipped' && progress.latest.reason
        ? BRIEF_SKIP_REASON_LABELS[progress.latest.reason]
        : undefined;
      window.addCheckpointLine(reasonKey
        ? getString('brief-progress-latest-with-reason', { title, status, reason: getString(reasonKey) })
        : getString('brief-progress-latest', { title, status }));
    }
    if (progress.total > 0 && progress.completed === progress.total
        && progress.activeKeys.length === 0 && progress.queuedKeys.length === 0) {
      window.complete(getString('brief-progress-complete'), true);
      this.briefProgressWindow = null;
      this.briefTitles.clear();
    }
  }

  private showBriefSummary(results: readonly BriefJobResult[]): void {
    const counts = { success: 0, failed: 0, skipped: 0, cancelled: 0 };
    for (const result of results) counts[result.status]++;
    const lines = [counts.cancelled
      ? getString('brief-summary-with-cancelled', counts)
      : getString('brief-summary-message', counts)];
    const usage = summarizeBriefJobUsage(results);
    if (usage?.reportedRequests === 0) {
      lines.push('', getString('brief-usage-none'));
    } else if (usage) {
      const format = (value: number) => value.toLocaleString();
      lines.push('');
      if (usage.totalTokens !== undefined) {
        lines.push(getString('brief-usage-total', { tokens: format(usage.totalTokens) }));
      }
      const details: string[] = [];
      if (usage.promptTokens !== undefined) {
        details.push(getString('brief-usage-input', { tokens: format(usage.promptTokens) }));
      }
      if (usage.completionTokens !== undefined) {
        details.push(getString('brief-usage-output', { tokens: format(usage.completionTokens) }));
      }
      if (usage.reasoningTokens !== undefined) {
        details.push(getString('brief-usage-reasoning', { tokens: format(usage.reasoningTokens) }));
      }
      if (details.length) {
        lines.push(getString('brief-usage-detail-line', {
          details: details.join(getString('indexing-reasonSeparator')),
        }));
      }
      if (!usage.complete) {
        lines.push(getString('brief-usage-incomplete', {
          reported: usage.reportedRequests,
          total: usage.requestCount,
        }));
      }
    }
    this.showAlert(lines.join('\n'), getString('brief-summary-title'));
  }

  private confirmBriefGeneration(
    preparations: readonly Extract<BriefGenerationPreparation, { status: 'ready' }>[],
    forCollection = false,
  ): boolean {
    if (preparations.length === 0) return false;
    const first = preparations[0];
    const consistent = preparations.every(preparation =>
      preparation.provider === first.provider
      && preparation.model === first.model
      && preparation.estimate.maxOutputTokensPerRequest
        === first.estimate.maxOutputTokensPerRequest
    );
    if (!consistent) {
      this.showAlert(getString('brief-preparation-changed'));
      return false;
    }
    const inputTokens = preparations.reduce(
      (sum, preparation) => sum + preparation.estimate.inputTokens,
      0,
    );
    const minimumRequests = preparations.reduce(
      (sum, preparation) => sum + preparation.estimate.minimumRequests,
      0,
    );
    const ordinaryNotes = forCollection
      ? preparations.filter(({ request }) => {
        const notes = getBriefChildNoteState(request.source.parent.value);
        return notes.any && !notes.generated;
      }).length
      : 0;
    const introduction = ordinaryNotes
      ? getString('brief-generation-confirm-with-notes', { count: preparations.length, notes: ordinaryNotes })
      : getString('brief-generation-confirm-count', { count: preparations.length });
    return Services.prompt.confirm(
      getZotero()?.getMainWindow() || null,
      getString('brief-generation-confirm-title'),
      introduction + '\n\n' + getString('brief-generation-confirm-details', {
        provider: first.providerLabel,
        model: first.model,
        inputTokens: inputTokens.toLocaleString(),
        outputTokens: first.estimate.maxOutputTokensPerRequest.toLocaleString(),
        requests: minimumRequests,
      }),
    );
  }

  private async onGenerateSelectedBrief(): Promise<void> {
    const selected = this.zoteroAPI.getSelectedItems();
    if (selected.length !== 1) {
      this.showAlert(getString('brief-select-one'));
      return;
    }
    const resolved = this.resolveBriefSelection(selected[0]);
    if (!resolved) {
      this.showAlert(getString('brief-invalid-selection'));
      return;
    }
    const identity = identityFromItem(resolved.parent);
    if (!identity) {
      this.showAlert(getString('brief-invalid-selection'));
      return;
    }
    let hasNotes = false;
    try {
      hasNotes = getBriefChildNoteState(resolved.parent).any;
    } catch (error: any) {
      this.showAlert(getString('brief-start-failed', { error: error?.message || error }));
      return;
    }
    if (hasNotes && !openIndexConfirmationPrompt(
      Services.prompt, getZotero()?.getMainWindow() || null,
      getString('brief-existing-note-title'),
      getString('brief-existing-note-message'),
      getString('brief-existing-note-continue'), getString('indexing-confirmCancel'),
    )) return;
    if (!await this.ensureBriefGenerationReady(true)) return;

    const key = `${identity.libraryKey}|${identity.itemKey}`;
    const title = resolved.parent.getField?.('title') || identity.itemKey;
    try {
      const preparation = await briefService.prepareGeneration({
        key,
        target: resolved.target,
        allowExistingNotes: hasNotes,
      });
      if (preparation.status !== 'ready') {
        this.showBriefSummary([preparation.result]);
        return;
      }
      if (!this.confirmBriefGeneration([preparation])) return;
      this.startBriefProgress(new Map([[key, title]]));
      const result = await briefService.enqueueManual(preparation.request);
      this.showBriefSummary([result]);
    } catch (error: any) {
      // A duplicate/manual-queue race must not close the window belonging to
      // an already-running FIFO task.
      if (briefService.getBusyMode() !== 'manual') {
        this.briefProgressWindow?.error(getString('brief-start-failed', {
          error: error?.message || error,
        }), true);
        this.briefProgressWindow = null;
      }
      this.showAlert(getString('brief-start-failed', { error: error?.message || error }));
    }
  }

  private async onGenerateCollectionBriefs(): Promise<void> {
    if (briefService.isBusy()) {
      this.showAlert(getString('brief-busy'), getString('brief-cannot-start-title'));
      return;
    }
    const Z = getZotero();
    const pane = Z?.getActiveZoteroPane?.();
    const collections: any[] = typeof pane?.getSelectedCollections === 'function'
      ? (pane.getSelectedCollections() || [])
      : [pane?.getSelectedCollection?.()].filter(Boolean);
    if (collections.length === 0) {
      this.showAlert(getString('brief-select-collection'));
      return;
    }
    try {
      const items = await collectCollectionItems(
        this.zoteroAPI,
        collections.map(collection => ({
          libraryId: collection.libraryID,
          collectionId: collection.id,
        })),
      );
      const requests: BriefGenerationRequest[] = [];
      const titles = new Map<string, string>();
      const stableSeen = new Set<string>();
      let billableCount = 0;
      for (const item of items) {
        const resolved = this.resolveBriefSelection(item);
        if (!resolved || resolved.target.attachment) continue;
        const identity = identityFromItem(resolved.parent);
        if (!identity) continue;
        const key = `${identity.libraryKey}|${identity.itemKey}`;
        if (stableSeen.has(key)) continue;
        stableSeen.add(key);
        const existing = getBriefChildNoteState(resolved.parent).generated;
        requests.push({
          key,
          target: { parent: resolved.parent },
          skipExistingBrief: true,
          ...(existing ? { skipReason: 'existing_note' } : {}),
        });
        if (!existing) billableCount++;
        titles.set(key, resolved.parent.getField?.('title') || identity.itemKey);
      }
      if (requests.length === 0) {
        this.showAlert(getString('brief-no-eligible'), getString('brief-cannot-start-title'));
        return;
      }
      if (billableCount === 0) {
        this.showBriefSummary(requests.map(request => ({
          key: request.key,
          status: 'skipped',
          reason: 'existing_note',
        })));
        return;
      }
      if (!await this.ensureBriefGenerationReady()) return;
      const preparations: Extract<BriefGenerationPreparation, { status: 'ready' }>[] = [];
      const immediateResults: BriefJobResult[] = [];
      const scheduledRequests: BriefGenerationRequest[] = [];
      for (const request of requests) {
        if (request.skipReason) {
          scheduledRequests.push(request);
          continue;
        }
        const preparation = await briefService.prepareGeneration(request);
        if (preparation.status === 'ready') {
          preparations.push(preparation);
          scheduledRequests.push(preparation.request);
        } else immediateResults.push(preparation.result);
      }
      if (preparations.length === 0) {
        const existingResults = scheduledRequests.map(request => ({
          key: request.key,
          status: 'skipped' as const,
          reason: request.skipReason,
        }));
        this.showBriefSummary([...existingResults, ...immediateResults]);
        return;
      }
      if (!this.confirmBriefGeneration(preparations, true)) return;
      this.startBriefProgress(titles);
      const results = await briefService.runCollection(scheduledRequests);
      this.showBriefSummary([...results, ...immediateResults]);
    } catch (error: any) {
      this.briefProgressWindow?.error(getString('brief-start-failed', {
        error: error?.message || error,
      }), true);
      this.briefProgressWindow = null;
      this.showAlert(getString('brief-start-failed', { error: error?.message || error }));
    }
  }

  /**
   * Index current collection
   * Reference: https://windingwind.github.io/doc-for-zotero-plugin-dev/main/collection-operations.html
   */
  private async onIndexCollection(): Promise<void> {
    if (this.isIndexOperationBusy()) {
      this.showAlert(getString('indexing-alreadyInProgress'));
      return;
    }
    if (!this.ensureOperationalModel(true)) return;

    const Z = getZotero();
    if (!Z) return;

    // Get the selected collections using ZoteroPane. Zotero 10 removed the
    // singular getter in favour of a plural one for multi-collection selection;
    // the old name still exists but throws, so feature-detect the new one and
    // fall back for Zotero 8/9, where only one collection can be selected.
    const ZoteroPane = Z.getActiveZoteroPane();
    const collections: any[] = typeof ZoteroPane?.getSelectedCollections === 'function'
      ? (ZoteroPane.getSelectedCollections() || [])
      : [ZoteroPane?.getSelectedCollection()].filter(Boolean);

    if (collections.length === 0) {
      this.showAlert(getString('indexing-selectCollection'));
      return;
    }

    let items: any[];
    try {
      items = await collectCollectionItems(
        this.zoteroAPI,
        collections.map((c: any) => ({ libraryId: c.libraryID, collectionId: c.id })),
        true,
      );
    } catch (error) {
      this.logger.warn('Selected collections could not be read', error);
      this.showAlert(collections.length === 1
        ? getString('indexing-collectionReadFailed', { name: collections[0].name })
        : getString('indexing-collectionsReadFailed', { count: collections.length }));
      return;
    }

    if (items.length === 0) {
      this.showAlert(collections.length === 1
        ? getString('indexing-emptyCollection', { name: collections[0].name })
        : getString('indexing-emptyCollections', { count: collections.length }));
      return;
    }

    // Keep the single-collection scope shape: it is what 1.19.0 wrote, so a
    // pending marker stays readable across the upgrade, and it gives the
    // resume prompt a collection name instead of a bare count.
    const scope: BulkScope = collections.length === 1
      ? { type: 'collection', libraryId: collections[0].libraryID, collectionId: collections[0].id }
      : {
        type: 'collections',
        collections: collections.map((c: any) => ({ libraryId: c.libraryID, collectionId: c.id })),
      };

    const label = collections.map((c: any) => `"${c.name}"`).join(', ');
    this.logger.info(`Indexing ${collections.length} collection(s) ${label} (${items.length} items)`);
    const scopeLabel = collections.length === 1
      ? getString('indexing-scopeCollection', { name: collections[0].name })
      : getString('resume-scopeCollections', { count: collections.length });
    const activityScope: IndexActivityScope = collections.length === 1
      ? { type: 'collection', name: collections[0].name }
      : { type: 'collections', count: collections.length };
    await this.indexRequestedItems({ items, bulkScope: scope, scopeLabel, activityScope });
  }

  /**
   * Read the user's index scope preference.
   * 'user' = My Library only, 'all' = all libraries (user + groups).
   */
  private getIndexScope(): 'user' | 'all' {
    const Z = getZotero();
    try {
      const scope = Z?.Prefs.get('zotseek.indexScope', true);
      if (scope === 'all') return 'all';
    } catch (e: any) {
      this.logger.debug(`Could not read indexScope pref: ${e?.message || e}`);
    }
    return 'user';
  }

  /** Resolve the current library scope once so confirmation and execution agree. */
  private async getLibraryIndexTarget(): Promise<(IndexActivityTarget & { bulkScope: BulkScope }) | null> {
    const Z = getZotero();
    if (!Z) return null;
    if (this.getIndexScope() === 'all') {
      return {
        items: await this.zoteroAPI.getAllLibraryItems(),
        bulkScope: { type: 'all-libraries' },
        scopeLabel: getString('indexing-scopeAll'),
        activityScope: { type: 'all-libraries' },
      };
    }
    const libraryId = Z.Libraries.userLibraryID;
    return {
      items: await this.zoteroAPI.getLibraryItems(libraryId),
      bulkScope: { type: 'library', libraryId },
      scopeLabel: getString('indexing-scopeUser'),
      activityScope: { type: 'user-library' },
    };
  }


  /**
   * Index all libraries (user + groups)
   */

  private async onIndexLibrary(): Promise<void> {
    if (this.isIndexOperationBusy()) {
      const status = await this.getActiveChunkStrategyStatus().catch(() => null);
      if (status?.state === 'rebuild-required') {
        showQuickNotification(getString('indexing-strategyUpdateBlocked'), 'fail');
      } else this.showAlert(getString('indexing-alreadyInProgress'));
      return;
    }
    if (!this.ensureOperationalModel(true)) return;
    const Z = getZotero();
    if (!Z) return;

    const target = await this.getLibraryIndexTarget();
    if (!target) return;
    const { items, bulkScope, activityScope } = target;
    this.logger.info(`Found ${items.length} items to index`);

    const modelId = getActiveModelId();
    const provider = getActiveModel().cloudProvider;
    if (provider) {
      const confirmed = openIndexConfirmationPrompt(
        Services?.prompt,
        Z.getMainWindow(),
        getString('indexing-cloudCostTitle'),
        getString('indexing-cloudCostMessage', { provider: getCloudProviderLabel(provider) }),
        getString('indexing-cloudCostContinue'),
        getString('indexing-confirmCancel'),
      );

      if (!confirmed || getActiveModelId() !== modelId) return;
    }

    if (!await this.ensureChunkStrategyWritable(false)) {
      const status = await this.getActiveChunkStrategyStatus();
      if (!status || !await this.offerChunkStrategyUpdate(status, { ...target, confirmed: true })) return;
    }
    await this.indexItems(items, bulkScope, false, undefined, { activityScope });
  }

  /**
   * Remove selected items from the ZotSeek index
   */
  private async onRemoveFromIndex(): Promise<void> {
    const Z = getZotero();
    if (!Z) return;

    const ZoteroPane = Z.getActiveZoteroPane();
    const selectedItems = ZoteroPane?.getSelectedItems() || [];

    if (selectedItems.length === 0) {
      showQuickNotification(getString('indexing-noItemsSelected'), 'default');
      return;
    }

    const operationToken = this.tryBeginIndexOperation();
    if (!operationToken) return;

    try {
      await this.ensureStoreReady();
      if (!this.vectorStore) return;

      const selected = new Map<string, NonNullable<ReturnType<typeof identityFromItem>>>();
      for (const item of selectedItems) {
        if (!item.isRegularItem?.()) continue;
        const identity = identityFromItem(item);
        if (identity) selected.set(`${identity.libraryKey}|${identity.itemKey}`, identity);
      }
      if (!selected.size) return;
      const indexed = [];
      for (const identity of selected.values()) {
        if (await this.vectorStore.hasIndexInAnyModel(identity.libraryKey, identity.itemKey)) indexed.push(identity);
      }
      if (!openIndexConfirmationPrompt(
        Services?.prompt, Z.getMainWindow(), getString('indexing-removeConfirmTitle'),
        getString('indexing-removeConfirmMessage', { selected: selected.size, indexed: indexed.length }),
        getString('indexing-removeConfirmButton'), getString('indexing-confirmCancel'), true,
      )) return;
      let removed = 0;
      for (const identity of indexed) {
        if (await this.vectorStore.deleteItem(identity.libraryKey, identity.itemKey)) removed++;
      }
      itemTreeIndexColumn.invalidate();
      const msg = [
        getString('indexing-removeResult', { count: removed }),
        getString('indexing-removeNotIndexed', { count: selected.size - removed }),
      ].join('\n');
      showQuickNotification(msg, removed > 0 ? 'success' : 'default');
      this.logger.info(msg);
    } catch (error: any) {
      this.logger.error(`Failed to remove from index: ${error?.message || error}`);
      showQuickNotification(getString('indexing-removeFailed'), 'fail');
    } finally {
      this.endIndexOperation(operationToken);
    }
  }

  /**
   * Find target chunks whose vectors can survive a proven mode-only change.
   * Any missing/legacy fingerprint or simultaneous configuration change falls
   * back to the caller's existing full-embedding path.
   */
  private async prepareModeTransitionReuse(
    extractedItems: ExtractedChunks[],
    targetMode: IndexingMode,
    modelId: string,
  ): Promise<ModeTransitionReuseState> {
    const state: ModeTransitionReuseState = {
      reusableByItem: new Map(),
      reusedChunks: 0,
    };
    if (!this.vectorStore || extractedItems.length === 0) return state;

    for (const extracted of extractedItems) {
      const libraryKey = libraryKeyFromLocalID(extracted.libraryId);
      if (!libraryKey) continue;
      try {
        const itemType = getZotero().Items.get(extracted.itemId)?.itemType;
        const currentConfigFingerprint = autoIndexManager.getConfigFingerprint(targetMode, itemType);
        const storedFingerprint = await this.vectorStore.getStartupFingerprint(
          libraryKey,
          extracted.itemKey,
          modelId,
        );
        if (!storedFingerprint || !assessModeOnlyIndexConfigTransition(
          storedFingerprint.configFingerprint,
          currentConfigFingerprint,
        )) {
          continue;
        }

        const existing = await this.vectorStore.getItemChunksByIdentity(
          libraryKey,
          extracted.itemKey,
        );
        const plan = planModeTransitionReuse(extracted.chunks, existing, modelId);
        if (plan.reusableByTargetIndex.size > 0) {
          state.reusableByItem.set(extracted.itemId, plan.reusableByTargetIndex);
          state.reusedChunks += plan.reusableByTargetIndex.size;
        }
        this.logger.info(
          `Mode transition reuse for ${libraryKey}/${extracted.itemKey}: ` +
          `${plan.reusableByTargetIndex.size}/${extracted.chunks.length} target chunks reused`,
        );
      } catch (error: any) {
        // Reuse is an optimization. Failure to prove it must never block the
        // established complete replacement path.
        this.logger.warn(
          `Mode transition reuse unavailable for ${libraryKey}/${extracted.itemKey}: ` +
          `${error?.message || error}`,
        );
      }
    }
    return state;
  }

  /** Assess freshness inside the caller's exact scope, then write only changes. */
  private async indexItems(
    items: any[],
    scope?: BulkScope,
    forceFull = false,
    reservedOperationToken?: symbol,
    executionOptions: IndexingExecutionOptions = {},
  ): Promise<import('./core/auto-index-manager').StartupCheckResult | null> {
    if (!this.ensureOperationalModel(!executionOptions.headless)) return null;
    const ownsOperation = reservedOperationToken === undefined;
    const operationToken = reservedOperationToken ?? this.tryBeginIndexOperation(!executionOptions.headless);
    if (!operationToken) return null;
    const startedAt = new Date().toISOString();
    const batch = executionOptions.batch;
    try {
      if (executionOptions.strategyScopeChecked) {
        if (getActiveModelId() !== executionOptions.expectedModelId ||
            getIndexingMode(getZotero()) !== executionOptions.expectedMode) return null;
      } else if (!await this.ensureChunkStrategyWritable(false)) return null;
      await this.ensureStoreReady();
      batch?.progress.checkpoint();
      if (!this.vectorStore) return null;
      autoIndexManager.setVectorStore(this.vectorStore);
      const itemIdentities = scope ? [] : items
        .map(item => identityFromItem(item))
        .filter((identity): identity is { libraryKey: string; itemKey: string } => identity !== null);
      const recoverableScope: BulkScope | undefined = batch ? undefined : scope || (itemIdentities.length > 0
        ? { type: 'items', items: itemIdentities }
        : undefined);
      if (shouldRecordBulkIndexScope(recoverableScope, items.length)) {
        try {
          getZotero()?.Prefs.set(BULK_INDEX_PENDING_PREF, JSON.stringify(recoverableScope), true);
        } catch (e: any) {
          this.logger.debug(`Could not persist resume scope: ${e?.message || e}`);
        }
      }
      const purgeMissingScope = scope?.type === 'all-libraries'
        ? 'all' as const
        : scope?.type === 'library'
          ? 'user' as const
          : false;
      const result = await autoIndexManager.reconcileItems(items, {
        purgeMissingScope,
        fullIndexCallback: (candidates, _, onCommit) => this.indexItemsCandidates(candidates, recoverableScope, {
          ...executionOptions, reportInSummary: !executionOptions.headless,
        }, onCommit),
        noteIndexCallback: (candidates, _, onCommit) => this.indexNoteChangesSilent(candidates, executionOptions, onCommit),
        forceFull,
        strategyScopeChecked: executionOptions.strategyScopeChecked,
        captureActivity: !executionOptions.headless,
        batch,
        operationToken,
      });
      // The existing explicit update action includes refreshing its keyword index.
      if (!batch) await this.vectorStore?.prepareLexicalIndex();
      if (recoverableScope) this.clearCompletedBulkScope(recoverableScope, result);
      if (!executionOptions.headless && !result.skipped) await this.reportIndexActivity(
        result, executionOptions.activityKind ?? 'update',
        executionOptions.activityScope ?? { type: 'items' }, startedAt, true,
      );
      return result;
    } catch (error: any) {
      this.logger.error(`Scoped reconciliation failed: ${error?.message || error}`);
      executionOptions.onFailure?.(/configuration changed|model changed|mode changed/i.test(String(error?.message || error))
        ? 'configuration'
        : 'preflight');
      if (executionOptions.headless) throw error;
      this.showAlert(indexFailureMessage(error));
      return null;
    } finally {
      if (ownsOperation) this.endIndexOperation(operationToken);
    }
  }

  private async extractChunkStrategyBatch(
    items: any[],
    mode: IndexingMode,
    modelId: string,
    onProgress: (progress: { current: number; currentTitle: string }) => void,
  ): Promise<ExtractedChunks[]> {
    const store = this.vectorStore!;
    const batch: ExtractedChunks[] = [];
    for (const [index, item] of items.entries()) {
      onProgress({ current: index + 1, currentTitle: item.getField('title') });
      const identity = identityFromItem(item);
      if (!identity) continue;
      const { libraryKey, itemKey } = identity;
      try {
        const previous = await store.getChunkTextsBySources(libraryKey, itemKey, PDF_SOURCES, modelId);
        if (previous.length === 0) {
          const extracted = await textExtractor.extractChunksFromItem(item, mode);
          if (extracted) batch.push(extracted);
          continue;
        }
        if (mode !== 'full') continue;

        const stored = await store.getItemIndexSources(libraryKey, itemKey, modelId);
        const { lastPdfAttempt } = await readItemIndexAttempt(store, libraryKey, itemKey, modelId);
        const cached = (lastPdfAttempt?.pdfDiagnostic.textSource ?? lastPdfAttempt?.pdfTextSource) === 'zotero-fulltext-cache';
        const attemptedKey = lastPdfAttempt?.pdfDiagnostic.attachmentKey || lastPdfAttempt?.pdfAttachmentKey;
        const key = stored.pdfAttachmentKey || (cached ? attemptedKey : undefined);
        const useCache = cached && key === attemptedKey;
        const preservesPdf = (candidate: ExtractedChunks | null) => candidate !== null &&
          preservesIndexedPdfText(previous, candidate.chunks
            .filter(chunk => PDF_SOURCES.some(source => source === chunk.type))
            .map(chunk => chunk.text));

        let extracted = useCache && !key ? null : await textExtractor.extractChunksFromItem(item, mode, undefined, {
          pdfAttachmentKey: key,
          ...(useCache ? { pdfTextSource: 'zotero-fulltext-cache' } : {}),
        });
        if (!useCache && !preservesPdf(extracted)) {
          const fallbackKey = key || extracted?.pdfDiagnostic?.attachmentKey;
          if (fallbackKey) {
            extracted = await textExtractor.extractChunksFromItem(item, mode, undefined, {
              pdfAttachmentKey: fallbackKey,
              pdfTextSource: 'zotero-fulltext-cache',
            });
          }
        }
        if (extracted && preservesPdf(extracted)) {
          batch.push(extracted);
        } else {
          this.logger.warn(`Chunk strategy update preserved old PDF text for ${libraryKey}/${itemKey}`);
        }
      } catch (error: any) {
        this.logger.warn(`Chunk strategy extraction failed for ${libraryKey}/${itemKey}: ${error?.message || error}`);
      }
    }
    return batch;
  }

  /** Index candidates already classified as new or needing a full rebuild. */
  private async indexItemsCandidates(
    items: any[],
    scope?: BulkScope,
    executionOptions: IndexingExecutionOptions = {},
    onCommit?: IndexCommitObserver,
  ): Promise<IndexCallbackResult> {
    const job = executionOptions.batch;
    if (!this.ensureOperationalModel(!executionOptions.headless)) {
      executionOptions.onFailure?.('preflight');
      return { successfulIds: [], paused: false };
    }

    // Explicit indexing actions must fail before opening a progress window and
    // must always explain why, even if startup already displayed this notice.
    try {
      if (!executionOptions.updateChunkStrategy && !executionOptions.strategyScopeChecked &&
          !await this.ensureChunkStrategyWritable(!executionOptions.headless, !executionOptions.headless)) {
        executionOptions.onFailure?.('preflight');
        return { successfulIds: [], paused: false };
      }
    } catch (error: any) {
      this.logger.error(`Indexing preflight failed: ${error}`);
      if (!executionOptions.headless) this.showAlert(indexFailureMessage(error));
      return { successfulIds: [], paused: false };
    }

    this.indexing = true;
    const Z = getZotero();
    const indexingModelId = getActiveModelId();
    const exclusionPolicy = readIndexExclusionPolicy(Z);

    const indexStartTime = Date.now(); // Track total indexing time

    // Checkpoint batch size - save every N items to prevent data loss.
    // Kept small (10) so a cancel or crash mid-batch loses at most ~10 items
    // of extraction/embedding work. Trade-off: more transaction overhead.
    const CHECKPOINT_BATCH_SIZE = 10;
    const successfulItemIds: number[] = [];
    const attempts = new Map<number, IndexItemAttempt>();
    let activeItemIds: number[] = [];

    // Create stable progress window using toolkit
    const progressWindow: any = executionOptions.headless ? createNoopIndexProgressWindow() : new StableProgressWindow({
      title: getString('indexing-title'),
      stopOnWindowClose: true,
      stopLabel: getString('indexing-pauseAction'),
      stoppingLabel: getString('indexing-pausingAction'),
      stopTooltip: getString('indexing-pauseTooltip'),
      stopCallback: () => {
        // Persist even small explicit scopes when the user deliberately pauses.
        // The normal crash-recovery threshold remains unchanged.
        if (scope) {
          try {
            Z?.Prefs.set(BULK_INDEX_PENDING_PREF, JSON.stringify(scope), true);
          } catch (error: any) {
            this.logger.error(`Could not persist paused index scope: ${error?.message || error}`);
            this.showAlert(getString('indexing-failed', { error: error?.message || error }));
            return false;
          }
        } else {
          this.logger.error('Safe indexing stop rejected because no recoverable scope is available');
          return false;
        }
        embeddingPipeline.cancelPendingRequests();
        return true;
      },
    });

    let failureStage: 'extraction' | 'embedding' | 'storage' = 'extraction';
    try {
      // Ensure vector store is ready
      progressWindow.updateProgress(getString('indexing-initStorage'), null);
      await this.ensureStoreReady();

      // Get indexing mode
      const indexingMode = getIndexingMode(Z);
      if ((executionOptions.expectedMode && indexingMode !== executionOptions.expectedMode) ||
          (executionOptions.expectedModelId && indexingModelId !== executionOptions.expectedModelId)) {
        throw new Error('Index configuration changed before extraction started.');
      }
      this.logger.info(`Indexing mode: ${indexingMode}`);
      const indexingModeLabel = getIndexingModeLabel(indexingMode);
      progressWindow.addLine(getString('indexing-mode', { mode: indexingModeLabel }));

      // === PHASE 1: Keep only valid candidates. Freshness was already
      // assessed by AutoIndexManager, so existing items here need rebuilding. ===
      progressWindow.setHeadline(getString('indexing-checking'));
      const itemsToIndex: any[] = [];
      let skippedExcluded = 0;
      for (const item of items) {
        const skip = job?.skipReason(item);
        if (skip) {
          job?.progress.record({ itemKey: item.key, outcome: 'skipped', reason: skip });
          continue;
        }
        if (isItemExcludedFromIndex(item, exclusionPolicy)) {
          skippedExcluded++;
          continue;
        }
        const identity = identityFromItem(item);
        if (!identity) continue;
        itemsToIndex.push(item);
      }
      if (skippedExcluded > 0) {
        this.logger.info(`Skipped ${skippedExcluded} items excluded by indexing policy`);
        progressWindow.addLine(getString('indexing-skippedExcluded', { count: skippedExcluded }), 'chrome://zotero/skin/tick.png');
      }
      if (itemsToIndex.length === 0) {
        progressWindow.setHeadline(getString('indexing-allIndexed'));
        progressWindow.addLine(getString('indexing-allInIndex', { count: items.length }), 'chrome://zotero/skin/tick.png');
        progressWindow.complete(getString('indexing-nothingToIndex'), true);
        return { successfulIds: [], paused: false };
      }

      // === PHASE 2: Process items in batches with checkpoints ===
      const totalBatches = Math.ceil(itemsToIndex.length / CHECKPOINT_BATCH_SIZE);
      let pipelineInitialized = false;
      let totalItemsIndexed = 0;
      let totalChunksIndexed = 0;
      let totalItemsSkipped = 0; // Items with no extractable content
      let totalItemsTruncated = 0; // Items where maxChunksPerPaper cut content
      const truncatedTitles: string[] = []; // For end-of-run summary log

      this.logger.info(`Processing ${itemsToIndex.length} items in ${totalBatches} batches of ${CHECKPOINT_BATCH_SIZE}`);

      for (let batchStart = 0; batchStart < itemsToIndex.length; batchStart += CHECKPOINT_BATCH_SIZE) {
        job?.progress.checkpoint();
        await progressWindow.waitIfPaused();
        if (progressWindow.isStopRequested()) {
          throw new Error('Paused by user');
        }
        if (progressWindow.isCancelled()) {
          throw new Error('Cancelled by user');
        }

        const batchEnd = Math.min(batchStart + CHECKPOINT_BATCH_SIZE, itemsToIndex.length);
        const batchItems = itemsToIndex.slice(batchStart, batchEnd);
        activeItemIds = batchItems.map(item => item.id);
        const batchNumber = Math.floor(batchStart / CHECKPOINT_BATCH_SIZE) + 1;

        // === STEP 1: Extract chunks for this batch ===
        progressWindow.setHeadline(getString('indexing-batchExtracting', { current: batchNumber, total: totalBatches }));
        this.logger.info(`Batch ${batchNumber}/${totalBatches}: Extracting ${batchItems.length} items`);

        const reportExtraction = (progress: { current: number; currentTitle: string }) => {
          job?.progress.checkpoint();
          if (progressWindow.isStopRequested()) {
            throw new Error('Paused by user');
          }
          if (progressWindow.isCancelled()) {
            throw new Error('Cancelled by user');
          }
          progressWindow.updateProgressWithETA(
            getString('indexing-batchExtractingItem', { current: batchNumber, total: totalBatches, title: progress.currentTitle }),
            batchStart + progress.current,
            itemsToIndex.length
          );
        };
        const extractedBatch = executionOptions.updateChunkStrategy
          ? await this.extractChunkStrategyBatch(batchItems, indexingMode, indexingModelId, reportExtraction)
          : await textExtractor.extractChunksFromItems(
            batchItems, indexingMode, undefined, reportExtraction, executionOptions.extractionContext,
          );

        const batchSkipped = batchItems.length - extractedBatch.length;
        totalItemsSkipped += batchSkipped;
        const extractedIds = new Set(extractedBatch.map(extracted => extracted.itemId));
        for (const item of batchItems) {
          if (!extractedIds.has(item.id)) attempts.set(item.id, {
            reason: executionOptions.updateChunkStrategy ? 'preserved' : 'no-text',
          });
        }

        if (progressWindow.isStopRequested()) {
          throw new Error('Paused by user');
        }
        if ((executionOptions.expectedMode && getIndexingMode(Z) !== executionOptions.expectedMode) ||
            (executionOptions.expectedModelId && getActiveModelId() !== executionOptions.expectedModelId)) {
          throw new Error('Index configuration changed while extracting.');
        }

        // === STEP 2: Reuse exact mode-transition vectors, then embed only the rest ===
        const transitionReuse = await this.prepareModeTransitionReuse(
          extractedBatch,
          indexingMode,
          indexingModelId,
        );
        failureStage = 'embedding';
        const batchChunks: Array<{ id: string; text: string; title: string }> = [];
        for (const extracted of extractedBatch) {
          const reusable = transitionReuse.reusableByItem.get(extracted.itemId);
          for (const chunk of extracted.chunks) {
            if (reusable?.has(chunk.index)) continue;
            batchChunks.push({
              id: `${extracted.itemId}_${chunk.index}`,
              text: chunk.embedText ?? chunk.text,
              title: extracted.title,
            });
          }
        }

        progressWindow.setHeadline(getString('indexing-batchEmbedding', { current: batchNumber, total: totalBatches }));
        this.logger.info(
          `Batch ${batchNumber}/${totalBatches}: Reusing ${transitionReuse.reusedChunks} chunks, ` +
          `embedding ${batchChunks.length} chunks`,
        );

        let embeddingMap = new Map<string, { embedding: number[]; modelId: string }>();
        let failedChunks = 0;
        let failedItems = new Set<string>();
        if (batchChunks.length > 0) {
          job?.progress.checkpoint();
          if (!pipelineInitialized) {
            embeddingPipeline.reset();
            progressWindow.updateProgress(getString('indexing-loadingModel'), null);
            await embeddingPipeline.init();
            job?.progress.checkpoint();
            if (embeddingPipeline.getModelId() !== indexingModelId) {
              throw new Error('Embedding model changed while the indexing batch was starting.');
            }
            pipelineInitialized = true;
            this.logger.info('Embedding pipeline initialized (Transformers.js)');
            progressWindow.addLine(getString('indexing-modelLoaded'), 'chrome://zotero/skin/tick.png');
          }
          const embedded = await embedChunks(
            batchChunks,
            async (processed) => {
              job?.progress.checkpoint();
              await progressWindow.waitIfPaused();
              if (progressWindow.isStopRequested()) {
                throw new Error('Paused by user');
              }
              if (progressWindow.isCancelled()) {
                throw new Error('Cancelled by user');
              }
              progressWindow.updateProgressWithETA(
                getString('indexing-batchEmbeddingChunks', { current: batchNumber, total: totalBatches }),
                batchStart + Math.floor((processed / batchChunks.length) * batchItems.length),
                itemsToIndex.length
              );
            },
            indexingModelId,
          );
          embeddingMap = embedded.embeddings;
          failedChunks = embedded.failedChunks;
          failedItems = embedded.failedItems;
        }

        if (progressWindow.isStopRequested()) {
          throw new Error('Paused by user');
        }
        if (getActiveModelId() !== indexingModelId) {
          throw new Error('Embedding model changed before the indexing batch could be saved.');
        }
        if (executionOptions.expectedMode && getIndexingMode(Z) !== executionOptions.expectedMode) {
          throw new Error('Index mode changed before the indexing batch could be saved.');
        }

        if (failedChunks > 0) {
          executionOptions.onFailure?.('embedding');
          const itemList = Array.from(failedItems).join(', ');
          this.logger.warn(`Batch ${batchNumber}: ${failedChunks} chunks failed embedding and were skipped in: ${itemList}`);
        }

        // === STEP 3: Save this batch (CHECKPOINT) ===
        failureStage = 'storage';
        progressWindow.setHeadline(getString('indexing-batchSaving', { current: batchNumber, total: totalBatches }));

        const batchEmbeddings: PaperEmbedding[] = [];
        const batchSuccessfulIds: number[] = [];
        for (const extracted of extractedBatch) {
          job?.progress.checkpoint();
          // The replacement itself is atomic. Check immediately before each
          // item so a stop request cannot drain the rest of an embedded batch.
          if (progressWindow.isStopRequested()) {
            throw new Error('Paused by user');
          }
          if ((executionOptions.expectedMode && getIndexingMode(Z) !== executionOptions.expectedMode) ||
              (executionOptions.expectedModelId && getActiveModelId() !== executionOptions.expectedModelId)) {
            throw new Error('Index configuration changed before saving.');
          }
          const libraryKey = libraryKeyFromLocalID(extracted.libraryId);
          if (!libraryKey) {
            this.logger.warn(`[bulk-index] Cannot resolve libraryKey for item ${extracted.itemId} (libraryId=${extracted.libraryId}); skipping item`);
            totalItemsSkipped++;
            attempts.set(extracted.itemId, { reason: 'other' });
            continue;
          }
          const itemEmbeddings: PaperEmbedding[] = [];
          const indexedAt = new Date().toISOString();
          const reusable = transitionReuse.reusableByItem.get(extracted.itemId);
          for (const chunk of extracted.chunks) {
            const embeddingKey = `${extracted.itemId}_${chunk.index}`;
            const embeddingResult = embeddingMap.get(embeddingKey);
            const reusedEmbedding = reusable?.get(chunk.index);
            if (embeddingResult || reusedEmbedding) {
              itemEmbeddings.push({
                itemId: extracted.itemId,
                chunkIndex: chunk.index,
                libraryKey,
                itemKey: extracted.itemKey,
                libraryId: extracted.libraryId,
                title: extracted.title,
                abstract: extracted.abstract || undefined,
                chunkText: chunk.text,
                sectionPaths: chunk.sectionPaths,
                pdfAttachmentKey: chunk.pdfAttachmentKey,
                textSource: chunk.type,
                embedding: embeddingResult?.embedding || reusedEmbedding!.embedding,
                modelId: embeddingResult?.modelId || reusedEmbedding!.modelId,
                indexedAt,
                contentHash: extracted.contentHash,
                pageNumber: chunk.pageNumber,
                paragraphIndex: chunk.paragraphIndex,
                startChar: chunk.startChar,
                endChar: chunk.endChar,
                wasTruncated: extracted.wasTruncated,
                pagesIndexed: extracted.pagesIndexed,
                pagesTotal: extracted.pagesTotal,
              });
            }
          }
          if (itemEmbeddings.length !== extracted.chunks.length || itemEmbeddings.length === 0) {
            // Never destroy a complete old index when even one replacement
            // embedding is missing. The freshness tracker remains dirty.
            totalItemsSkipped++;
            attempts.set(extracted.itemId, { reason: 'embedding' });
            continue;
          }

          const skip = job?.skipReason(Z.Items.get(extracted.itemId));
          if (skip) {
            job?.progress.record({ itemKey: extracted.itemKey, outcome: 'skipped', reason: skip });
            continue;
          }
          try {
            await this.vectorStore!.replaceItemModelChunks(itemEmbeddings);
          } catch (error) {
            if (!job) throw error;
            this.logger.warn(`Could not save batch item ${extracted.itemKey}: ${error}`);
            attempts.set(extracted.itemId, { reason: 'storage' });
            continue;
          }
          batchEmbeddings.push(...itemEmbeddings);
          batchSuccessfulIds.push(extracted.itemId);
          successfulItemIds.push(extracted.itemId);
          attempts.set(extracted.itemId, {
            truncated: extracted.wasTruncated,
            adjustableLimit: extracted.canRaiseChunkLimit,
          });
          if (onCommit) await onCommit(extracted.itemId);

          if (extracted.wasTruncated) {
            totalItemsTruncated++;
            truncatedTitles.push(extracted.title);
            const coverage = extracted.pagesTotal > 0
              ? `${extracted.pagesIndexed}/${extracted.pagesTotal} pages`
              : `${extracted.chunks.length} chunks`;
            this.logger.warn(
              `⚠ Truncated at chunk limit: "${extracted.title}" (${coverage}). ` +
              `Increase Max Chunks per Paper or switch to Summary mode to capture full content.`
            );
          }
        }

        itemTreeIndexColumn.invalidate(batchSuccessfulIds);
        totalItemsIndexed += batchSuccessfulIds.length;
        totalChunksIndexed += batchEmbeddings.length;

        this.logger.info(`Checkpoint ${batchNumber}/${totalBatches}: Saved ${batchEmbeddings.length} chunks from ${batchSuccessfulIds.length} items`);
        progressWindow.addCheckpointLine(getString('indexing-checkpoint', { current: batchNumber, total: totalBatches, items: batchSuccessfulIds.length, chunks: batchEmbeddings.length }));
        activeItemIds = [];
      }

      if (progressWindow.isStopRequested()) {
        throw new Error('Paused by user');
      }

      // A targeted API job commits per-item freshness and stays out of the
      // legacy desktop resume and library-wide indexing metadata.
      if (job) return { successfulIds: successfulItemIds, paused: false, attempts };

      // Global legacy metadata is only safe to advance when every candidate
      // completed. Per-item fingerprints preserve mixed progress, but an old
      // fingerprint-less item still relies on this value after a restart.
      if (!executionOptions.updateChunkStrategy && successfulItemIds.length === itemsToIndex.length) {
        await this.vectorStore!.setMetadata('indexingMode', indexingMode);
        this.logger.info(`Stored indexing mode '${indexingMode}' in metadata`);
      } else if (!executionOptions.updateChunkStrategy) {
        this.logger.warn(
          `Indexing mode metadata remains unchanged because only ` +
          `${successfulItemIds.length}/${itemsToIndex.length} candidates completed`,
        );
      }

      // Calculate and store indexing duration
      const indexDurationMs = Date.now() - indexStartTime;
      await this.vectorStore!.setMetadata('lastIndexDurationMs', String(indexDurationMs));
      this.logger.info(`Indexing completed in ${indexDurationMs}ms`);

      // Calculate stats for display
      const avgChunksPerItem = totalItemsIndexed > 0
        ? Math.round((totalChunksIndexed / totalItemsIndexed) * 10) / 10
        : 0;

      // Format duration for display
      const durationFormatted = this.formatDuration(indexDurationMs);

      if (executionOptions.reportInSummary) {
        progressWindow.close();
        return { successfulIds: successfulItemIds, paused: false, attempts };
      }
      // Show completion for callers that own no summary.
      progressWindow.setHeadline(getString('indexing-complete'));
      progressWindow.addLine(getString('indexing-completeMode', { mode: indexingModeLabel }), 'chrome://zotero/skin/tick.png');
      progressWindow.addLine(getString('indexing-completeNew', { count: totalItemsIndexed }), 'chrome://zotero/skin/tick.png');
      progressWindow.addLine(getString('indexing-completeChunks', { count: totalChunksIndexed }), 'chrome://zotero/skin/tick.png');
      progressWindow.addLine(getString('indexing-completeAvg', { avg: avgChunksPerItem }), 'chrome://zotero/skin/tick.png');
      progressWindow.addLine(getString('indexing-completeDuration', { duration: durationFormatted }), 'chrome://zotero/skin/tick.png');

      if (totalItemsSkipped > 0) {
        progressWindow.addLine(getString('indexing-completeNoContent', { count: totalItemsSkipped }));
      }

      if (totalItemsTruncated > 0) {
        progressWindow.addTruncationWarning(totalItemsTruncated, [...attempts.values()].some(attempt => attempt.adjustableLimit));
        // Repeat to debug log so the warning survives the auto-close
        this.logger.warn(
          `Indexing summary: ${totalItemsTruncated} of ${totalItemsIndexed} items hit the Max Chunks per Paper limit. ` +
          `Affected (first 5): ${truncatedTitles.slice(0, 5).join(' | ')}`
        );
      }

      progressWindow.complete(getString('indexing-completeSuccess'), true);

      return { successfulIds: successfulItemIds, paused: false, attempts };

    } catch (error: any) {
      if (job) {
        this.logger.error(`Index job stopped: ${error?.message || error}`);
        return { successfulIds: successfulItemIds, paused: false, attempts, interrupted: true, error };
      }
      if (executionOptions.headless) {
        executionOptions.onFailure?.(/configuration changed|model changed|mode changed/i.test(String(error?.message || error))
          ? 'configuration'
          : failureStage);
        this.logger.error(`Headless indexing failed: ${error?.message || error}`);
        throw error;
      }
      if (progressWindow.isStopRequested()) {
        this.logger.info('Indexing paused by user at a safe checkpoint');
        progressWindow.markStopped();
        showQuickNotification(getString('indexing-paused'), 'default', 5000);
        // The exact scope was persisted by stopCallback. Never clear it here;
        // the startup resume prompt owns the next user decision.
        return { successfulIds: successfulItemIds, paused: true, attempts };
      } else if (progressWindow.isCancelled()) {
        this.logger.info('Indexing cancelled by user');
        showQuickNotification(getString('indexing-cancelled'), 'default', 3000);
        // Explicit cancel = user's choice. Don't prompt them to resume on
        // next startup; they can re-trigger Index Library themselves.
        if (scope) {
          try { Z?.Prefs.clear(BULK_INDEX_PENDING_PREF, true); } catch { /* ignore */ }
        }
      } else {
        this.logger.error(`Indexing failed: ${error}`);
        progressWindow.error(indexFailureMessage(error), false);
        // Keep window open for 10 seconds so user can see the error
        progressWindow.closeAfter(10000);
        this.showAlert(indexFailureMessage(error));
        // Leave PENDING_PREF set — user may want to retry on next startup.
      }
      for (const id of activeItemIds) {
        if (!attempts.has(id)) attempts.set(id, { reason: failureStage === 'extraction' ? 'no-text' : failureStage });
      }
      return { successfulIds: successfulItemIds, paused: false, attempts, interrupted: true };
    } finally {
      this.indexing = false;
    }
  }

  /**
   * Index items silently (for auto-indexing)
   * Shows a progress indicator while running
   */
  private async indexItemsSilent(items: any[], force = false, reportInSummary = false): Promise<IndexCallbackResult> {
    if (this.indexing) {
      this.logger.debug('Indexing already in progress, skipping auto-index');
      return { successfulIds: [], paused: false };
    }

    if (items.length === 0) {
      return { successfulIds: [], paused: false };
    }

    if (!this.ensureOperationalModel(false)) return { successfulIds: [], paused: false };
    if (!await this.ensureChunkStrategyWritable(false)) return { successfulIds: [], paused: false };

    this.indexing = true;
    const Z = getZotero();
    const indexingModelId = getActiveModelId();

    this.logger.info(`Auto-indexing ${items.length} items...`);

    // Show progress window immediately
    const desktopHost = createIndexProgressHost();
    const progressWin = createDesktopProgressWindow(true, desktopHost);
    progressWin.changeHeadline(getString('indexing-progressTitle'));

    // Use the document title for one named item and a localized count otherwise.
    const firstTitle = items.length === 1 ? items[0]?.getField?.('title') : '';
    const progressText = firstTitle
      ? getString('indexing-progressItem', { title: firstTitle.length > 35 ? firstTitle.substring(0, 32) + '...' : firstTitle })
      : getString('indexing-progressItems', { count: items.length });

    const itemRow = new progressWin.ItemProgress(
      'chrome://zotero/skin/spinner-16px.png',
      progressText
    );
    progressWin.show();
    const successfulItemIds: number[] = [];
    const attempts = new Map<number, IndexItemAttempt>();
    let failureStage: 'no-text' | 'embedding' | 'storage' = 'no-text';

    try {
      // Ensure vector store is ready
      await this.ensureStoreReady();

      // Get indexing mode
      const indexingMode = getIndexingMode(Z);

      // Defence in depth: reconciliation already excludes these candidates.
      const exclusionPolicy = readIndexExclusionPolicy(Z);
      const filteredItems = items.filter(item => !isItemExcludedFromIndex(item, exclusionPolicy));
      if (filteredItems.length === 0) {
        this.logger.info('All items excluded by indexing policy');
        try { itemRow.setIcon('chrome://zotero/skin/tick.png'); } catch { /* ignore */ }
        itemRow.setText(getString('indexing-allExcluded'));
        progressWin.startCloseTimer(3000);
        return { successfulIds: [], paused: false };
      }

      // Extract chunks from items
      itemRow.setText(getString('indexing-extracting'));
      const extractedCandidates = await textExtractor.extractChunksFromItems(filteredItems, indexingMode);
      const extractedIds = new Set(extractedCandidates.map(extracted => extracted.itemId));
      for (const item of filteredItems) {
        if (!extractedIds.has(item.id)) attempts.set(item.id, { reason: 'no-text' });
      }

      if (extractedCandidates.length === 0) {
        this.logger.info('No content extracted from items');
        try { itemRow.setIcon('chrome://zotero/skin/cross.png'); } catch { /* ignore */ }
        itemRow.setText(getString('indexing-noContent'));
        progressWin.startCloseTimer(3000);
        return { successfulIds: [], paused: false, attempts };
      }

      // Compare normalized content before loading the model. In Notes mode this
      // makes formatting-only editor events effectively free after extraction.
      const extractedItems: ExtractedChunks[] = [];
      const unchangedItemIds: number[] = [];
      const sourceItems = new Map(filteredItems.map(item => [item.id, item]));
      let preservedPdfCount = 0;
      for (const extracted of extractedCandidates) {
        const libraryKey = libraryKeyFromLocalID(extracted.libraryId);
        if (!libraryKey) continue;
        const indexedForActiveModel = await this.vectorStore!.isIndexedByIdentity(
          libraryKey,
          extracted.itemKey
        );
        if (indexedForActiveModel && indexingMode === 'full' && extracted.pagesIndexed === 0 &&
            extracted.pdfDiagnostic?.reason !== 'chunk_limit') {
          const attachmentKeys = (sourceItems.get(extracted.itemId)?.getAttachments?.() ?? [])
            .map((id: number) => Z.Items.get(id))
            .filter((attachment: any) => !attachment?.deleted && attachment?.isPDFAttachment?.())
            .map((attachment: any) => attachment.key);
          if (attachmentKeys.length > 0) {
            const previous = await this.vectorStore!.getItemIndexSources(libraryKey, extracted.itemKey, indexingModelId);
            // An attached PDF can be temporarily unreadable. Keep the existing
            // PDF chunks and let reconciliation retry the item later.
            if (PDF_SOURCES.some(source => previous.sources.includes(source)) &&
                (!previous.pdfAttachmentKey || attachmentKeys.includes(previous.pdfAttachmentKey))) {
              preservedPdfCount++;
              attempts.set(extracted.itemId, { reason: 'preserved' });
              this.logger.warn(`Auto-index preserved PDF text for ${libraryKey}/${extracted.itemKey}: ${extracted.pdfDiagnostic?.reason ?? 'no PDF chunks'}`);
              continue;
            }
          }
        }
        const needsReindex = force || !indexedForActiveModel ||
          await this.vectorStore!.needsReindexByIdentity(
            libraryKey,
            extracted.itemKey,
            extracted.contentHash,
          );
        if (needsReindex) {
          extractedItems.push(extracted);
        } else {
          unchangedItemIds.push(extracted.itemId);
        }
      }

      if (extractedItems.length === 0) {
        if (preservedPdfCount > 0) {
          try { itemRow.setIcon('chrome://zotero/skin/cross.png'); } catch { /* ignore */ }
          itemRow.setText(getString('indexing-noContent'));
        } else {
          this.logger.info('Auto-index skipped: normalized content is unchanged');
          try { itemRow.setIcon('chrome://zotero/skin/tick.png'); } catch { /* ignore */ }
          itemRow.setText(getString('indexing-nothingToIndex'));
        }
        progressWin.startCloseTimer(2000);
        return { successfulIds: unchangedItemIds, paused: false, attempts };
      }

      // Count total chunks
      const totalChunks = extractedItems.reduce((sum, item) => sum + item.chunks.length, 0);
      this.logger.info(`Extracted ${totalChunks} chunks from ${extractedItems.length} items`);

      const transitionReuse = await this.prepareModeTransitionReuse(
        extractedItems,
        indexingMode,
        indexingModelId,
      );

      // Prepare chunks for embedding
      const textsForEmbedding: Array<{ id: string; text: string; title: string }> = [];
      for (const extracted of extractedItems) {
        const reusable = transitionReuse.reusableByItem.get(extracted.itemId);
        for (const chunk of extracted.chunks) {
          if (reusable?.has(chunk.index)) continue;
          textsForEmbedding.push({
            id: `${extracted.itemId}_${chunk.index}`,
            text: chunk.embedText ?? chunk.text,
            title: extracted.title,
          });
        }
      }

      // Generate only missing embeddings. A pure shrinking transition can
      // complete without loading the model at all.
      let embeddingMap = new Map<string, { embedding: number[]; modelId: string }>();
      let failedChunks = 0;
      let failedItems = new Set<string>();
      if (textsForEmbedding.length > 0) {
        failureStage = 'embedding';
        itemRow.setText(getString('indexing-progressLoadingModel'));
        embeddingPipeline.reset();
        await embeddingPipeline.init();
        const embedded = await embedChunks(
          textsForEmbedding,
          (processed) => {
            itemRow.setText(getString('indexing-embedding', { current: processed, total: textsForEmbedding.length }));
          },
          indexingModelId,
        );
        embeddingMap = embedded.embeddings;
        failedChunks = embedded.failedChunks;
        failedItems = embedded.failedItems;
      }
      this.logger.info(
        `Mode-aware indexing: reused ${transitionReuse.reusedChunks} chunks, ` +
        `embedded ${textsForEmbedding.length} chunks`,
      );
      if (getActiveModelId() !== indexingModelId) {
        throw new Error('Embedding model changed before auto-index results could be saved.');
      }

      // Store embeddings with chunk metadata
      itemRow.setText(getString('indexing-saving'));
      failureStage = 'storage';
      const paperEmbeddings: PaperEmbedding[] = [];
      let autoTruncatedCount = 0;

      for (const extracted of extractedItems) {
        const libraryKey = libraryKeyFromLocalID(extracted.libraryId);
        if (!libraryKey) {
          this.logger.warn(`[auto-index] Cannot resolve libraryKey for item ${extracted.itemId} (libraryId=${extracted.libraryId}); skipping`);
          continue;
        }
        const itemEmbeddings: PaperEmbedding[] = [];
        const indexedAt = new Date().toISOString();
        const reusable = transitionReuse.reusableByItem.get(extracted.itemId);
        for (const chunk of extracted.chunks) {
          const embeddingKey = `${extracted.itemId}_${chunk.index}`;
          const embeddingData = embeddingMap.get(embeddingKey);
          const reusedEmbedding = reusable?.get(chunk.index);
          if (!embeddingData && !reusedEmbedding) continue;

          itemEmbeddings.push({
            itemId: extracted.itemId,
            chunkIndex: chunk.index,
            libraryKey,
            itemKey: extracted.itemKey,
            libraryId: extracted.libraryId,
            title: extracted.title,
            abstract: extracted.abstract || undefined,
            chunkText: chunk.text,
            sectionPaths: chunk.sectionPaths,
            pdfAttachmentKey: chunk.pdfAttachmentKey,
            textSource: chunk.type,
            embedding: embeddingData?.embedding || reusedEmbedding!.embedding,
            modelId: embeddingData?.modelId || reusedEmbedding!.modelId,
            indexedAt,
            contentHash: extracted.contentHash,
            pageNumber: chunk.pageNumber,
            paragraphIndex: chunk.paragraphIndex,
            startChar: chunk.startChar,
            endChar: chunk.endChar,
            wasTruncated: extracted.wasTruncated,
            pagesIndexed: extracted.pagesIndexed,
            pagesTotal: extracted.pagesTotal,
          });
        }
        if (itemEmbeddings.length !== extracted.chunks.length || itemEmbeddings.length === 0) {
          attempts.set(extracted.itemId, { reason: 'embedding' });
          continue;
        }
        await this.vectorStore!.replaceItemModelChunks(itemEmbeddings);
        paperEmbeddings.push(...itemEmbeddings);
        successfulItemIds.push(extracted.itemId);
        attempts.set(extracted.itemId, { truncated: extracted.wasTruncated, adjustableLimit: extracted.canRaiseChunkLimit });

        if (extracted.wasTruncated) {
          autoTruncatedCount++;
          const coverage = extracted.pagesTotal > 0
            ? `${extracted.pagesIndexed}/${extracted.pagesTotal} pages`
            : `${extracted.chunks.length} chunks`;
          this.logger.warn(
            `Auto-index truncated: "${extracted.title}" (${coverage}).`,
          );
        }
      }

      // Refresh column status for the items we just indexed
      itemTreeIndexColumn.invalidate(successfulItemIds);

      if (failedChunks > 0) {
        const itemList = Array.from(failedItems).join(', ');
        this.logger.warn(`Auto-index: ${failedChunks} chunks failed in: ${itemList}`);
      }
      // Do not advance the legacy global marker when extraction skipped any
      // eligible item. Fingerprint-less indexes still depend on this fallback.
      if (successfulItemIds.length === filteredItems.length) {
        await this.vectorStore!.setMetadata('indexingMode', indexingMode);
      }
      this.logger.info(`Auto-indexed ${successfulItemIds.length} items (${paperEmbeddings.length} chunks, ${failedChunks} failed)`);

      if (reportInSummary) {
        progressWin.close();
        return { successfulIds: successfulItemIds, paused: false, attempts };
      }
      // Show success - use try-catch for setIcon as it may not exist in all Zotero versions
      try { itemRow.setIcon('chrome://zotero/skin/tick.png'); } catch { /* ignore */ }
      itemRow.setText(failedChunks > 0
        ? getString('indexing-chunksIndexedWithFailed', { count: paperEmbeddings.length, failed: failedChunks })
        : getString('indexing-chunksIndexed', { count: paperEmbeddings.length }));

      if (autoTruncatedCount > 0) {
        // Append a partial-content warning so the user sees it before the window auto-closes
        try {
          addIndexTruncationWarning(progressWin, desktopHost, autoTruncatedCount, undefined,
            [...attempts.values()].some(attempt => attempt.adjustableLimit));
        } catch { /* ignore — progress row API can vary across Zotero versions */ }
        progressWin.startCloseTimer(8000);
      } else {
        progressWin.startCloseTimer(3000);
      }

      return { successfulIds: successfulItemIds, paused: false, attempts };

    } catch (error: any) {
      this.logger.error(`Auto-indexing failed: ${error?.message || error}`);
      // Show error in progress window - use try-catch for setIcon
      try { itemRow.setIcon('chrome://zotero/skin/cross.png'); } catch { /* ignore */ }
      itemRow.setText(getString('indexing-activityInterrupted'));
      progressWin.startCloseTimer(4000);
      for (const item of items) {
        if (!attempts.has(item.id)) attempts.set(item.id, { reason: failureStage });
      }
      return { successfulIds: successfulItemIds, paused: false, attempts, interrupted: true };
    } finally {
      this.indexing = false;
    }
  }

  /**
   * Replace note vectors while carrying the active model's existing summary
   * and PDF vectors forward unchanged. No PDF extraction API is called here.
   */
  private async indexNoteChangesSilent(
    items: any[],
    executionOptions: IndexingExecutionOptions = {},
    onCommit?: IndexCommitObserver,
  ): Promise<IndexCallbackResult> {
    const job = executionOptions.batch;
    if (this.indexing || items.length === 0) return { successfulIds: [], paused: false };
    if (!this.ensureOperationalModel(false)) return { successfulIds: [], paused: false };
    if (!executionOptions.strategyScopeChecked && !await this.ensureChunkStrategyWritable(false)) {
      return { successfulIds: [], paused: false };
    }
    this.indexing = true;
    const Z = getZotero();
    const indexingModelId = getActiveModelId();
    const progressWin = executionOptions.headless ? null : createDesktopProgressWindow();
    progressWin?.changeHeadline(getString('indexing-progressTitle'));
    const itemRow: any = executionOptions.headless
      ? { setText: () => undefined, setIcon: () => undefined }
      : new progressWin.ItemProgress(
          'chrome://zotero/skin/spinner-16px.png',
          getString('indexing-noteUpdate', { count: items.length })
        );
    progressWin?.show();
    const successful: number[] = [];
    const attempts = new Map<number, IndexItemAttempt>();
    let failureStage: 'extraction' | 'embedding' | 'storage' = 'extraction';

    try {
      await this.ensureStoreReady();
      job?.progress.checkpoint();
      if ((executionOptions.expectedModelId && getActiveModelId() !== executionOptions.expectedModelId) ||
          (executionOptions.expectedMode && getIndexingMode(Z) !== executionOptions.expectedMode)) {
        throw new Error('Index configuration changed before note extraction started.');
      }
      const exclusionPolicy = readIndexExclusionPolicy(Z);
      const filteredItems = items.filter(item => {
        const skip = job?.skipReason(item);
        if (!skip) return !isItemExcludedFromIndex(item, exclusionPolicy);
        job?.progress.record({ itemKey: item.key, outcome: 'skipped', reason: skip });
        return false;
      });
      const itemTypes = new Map(filteredItems.map(item => [item.id, item.itemType]));
      const standardLimit = getChunkOptionsFromPrefs(Z).maxChunks;
      const extractedItems = await textExtractor.extractChunksFromItems(filteredItems, 'notes', undefined, job?.progress.checkpoint);
      const extractedIDs = new Set(extractedItems.map(item => item.itemId));
      for (const item of filteredItems) {
        if (!extractedIDs.has(item.id)) attempts.set(item.id, { reason: 'no-text' });
      }
      const statusIdentities = extractedItems
        .map(extracted => {
          const libraryKey = libraryKeyFromLocalID(extracted.libraryId);
          return libraryKey ? { libraryKey, itemKey: extracted.itemKey } : null;
        })
        .filter((identity): identity is { libraryKey: string; itemKey: string } => identity !== null);
      const statusMap = await this.vectorStore!.getIndexStatusByIdentity(statusIdentities);

      const plans: Array<{
        extracted: ExtractedChunks;
        libraryKey: string;
        preservedSummary: PaperEmbedding[];
        preservedPDF: PaperEmbedding[];
        noteChunks: ExtractedChunks['chunks'];
      }> = [];
      const textsForEmbedding: ChunkForEmbedding[] = [];

      for (const extracted of extractedItems) {
        const libraryKey = libraryKeyFromLocalID(extracted.libraryId);
        if (!libraryKey) continue;
        const existing = await this.vectorStore!.getItemChunksByIdentity(
          libraryKey,
          extracted.itemKey
        );
        const preserved = existing
          .filter(chunk => chunk.textSource !== 'note')
          .sort((a, b) => a.chunkIndex - b.chunkIndex);
        if (preserved.length === 0) {
          this.logger.warn(`Cannot preserve non-note chunks for ${extracted.itemKey}; deferring to next startup`);
          attempts.set(extracted.itemId, { reason: 'preserved' });
          continue;
        }

        const preservedSummary = preserved.filter(chunk =>
          ['summary', 'abstract', 'title_only'].includes(chunk.textSource));
        const allPDF = preserved.filter(chunk =>
          !['summary', 'abstract', 'title_only'].includes(chunk.textSource));
        const allNotes = extracted.chunks.filter(chunk => chunk.type === 'note');
        const allocation = allocateFullModeChunkCounts({
          summary: preservedSummary.length,
          notes: allNotes.length,
          pdf: allPDF.length,
        }, getItemChunkLimit(itemTypes.get(extracted.itemId), standardLimit));
        const noteChunks = allNotes.slice(0, allocation.noteCount);
        const preservedPDF = allPDF.slice(0, allocation.pdfCount);

        plans.push({
          extracted: {
            ...extracted,
            wasTruncated: extracted.wasTruncated || allocation.wasTruncated,
          },
          libraryKey,
          preservedSummary: preservedSummary.slice(0, allocation.summaryCount),
          preservedPDF,
          noteChunks,
        });
        noteChunks.forEach((chunk, index) => {
          textsForEmbedding.push({
            id: `startup-note:${extracted.itemId}:${index}`,
            text: chunk.embedText ?? chunk.text,
            title: extracted.title,
          });
        });
      }

      let embeddingMap = new Map<string, { embedding: number[]; modelId: string }>();
      if (textsForEmbedding.length > 0) {
        job?.progress.checkpoint();
        failureStage = 'embedding';
        itemRow.setText(getString('indexing-progressLoadingModel'));
        embeddingPipeline.reset();
        await embeddingPipeline.init();
        job?.progress.checkpoint();
        const embedded = await embedChunks(textsForEmbedding, processed => {
          job?.progress.checkpoint();
          itemRow.setText(getString('indexing-embedding', {
            current: processed,
            total: textsForEmbedding.length,
          }));
        }, indexingModelId);
        embeddingMap = embedded.embeddings;
      }

      for (const plan of plans) {
        job?.progress.checkpoint();
        if ((executionOptions.expectedModelId && getActiveModelId() !== executionOptions.expectedModelId) ||
            (executionOptions.expectedMode && getIndexingMode(Z) !== executionOptions.expectedMode)) {
          throw new Error('Index configuration changed before note chunks could be saved.');
        }
        const { extracted, libraryKey, preservedSummary, preservedPDF, noteChunks } = plan;
        const newNotes: PaperEmbedding[] = [];
        let complete = true;
        for (let index = 0; index < noteChunks.length; index++) {
          const embedded = embeddingMap.get(`startup-note:${extracted.itemId}:${index}`);
          if (!embedded) {
            complete = false;
            break;
          }
          newNotes.push({
            itemId: extracted.itemId,
            chunkIndex: 0,
            libraryKey,
            itemKey: extracted.itemKey,
            libraryId: extracted.libraryId,
            title: extracted.title,
            abstract: extracted.abstract || undefined,
            chunkText: noteChunks[index].text,
            sectionPaths: noteChunks[index].sectionPaths,
            textSource: 'note',
            embedding: embedded.embedding,
            modelId: embedded.modelId,
            indexedAt: new Date().toISOString(),
            contentHash: '',
          });
        }
        if (!complete) {
          attempts.set(extracted.itemId, { reason: 'embedding' });
          continue;
        }

        const now = new Date().toISOString();
        const combined = [...preservedSummary, ...newNotes, ...preservedPDF];
        const contentHash = hashChunkContent(combined.map(chunk => chunk.chunkText || ''));
        const status = statusMap.get(`${libraryKey}|${extracted.itemKey}`);
        const indexedPages = new Set<number>();
        for (const chunk of preservedPDF) {
          if (chunk.pageNumber != null) indexedPages.add(chunk.pageNumber);
        }
        const normalized = combined.map((chunk, chunkIndex): PaperEmbedding => ({
          ...chunk,
          itemId: extracted.itemId,
          chunkIndex,
          libraryKey,
          itemKey: extracted.itemKey,
          libraryId: extracted.libraryId,
          title: extracted.title,
          abstract: extracted.abstract || undefined,
          modelId: indexingModelId,
          indexedAt: now,
          contentHash,
          // A previously truncated Full index may have omitted PDF chunks that
          // Note-only extraction cannot recover. Keep that conservative marker;
          // AutoIndexManager routes its next Note change through a full rebuild.
          wasTruncated: status?.wasTruncated || extracted.wasTruncated,
          pagesIndexed: indexedPages.size,
          pagesTotal: status?.pagesTotal ?? 0,
        }));

        failureStage = 'storage';
        const skip = job?.skipReason(Z.Items.get(extracted.itemId));
        if (skip) {
          job?.progress.record({ itemKey: extracted.itemKey, outcome: 'skipped', reason: skip });
          continue;
        }
        try {
          await this.vectorStore!.replaceItemModelChunks(normalized);
        } catch (error) {
          if (!job) throw error;
          this.logger.warn(`Could not save batch notes for ${extracted.itemKey}: ${error}`);
          attempts.set(extracted.itemId, { reason: 'storage' });
          continue;
        }
        successful.push(extracted.itemId);
        attempts.set(extracted.itemId, {
          truncated: normalized[0]?.wasTruncated,
          adjustableLimit: extracted.canRaiseChunkLimit && noteChunks.length < FULL_MODE_NOTE_CHUNK_LIMIT,
        });
        if (onCommit) await onCommit(extracted.itemId);
      }

      itemTreeIndexColumn.invalidate(successful);
      try { itemRow.setIcon('chrome://zotero/skin/tick.png'); } catch { /* ignore */ }
      itemRow.setText(getString('indexing-noteUpdateComplete', { count: successful.length }));
      progressWin?.startCloseTimer(3000);
      return { successfulIds: successful, paused: false, attempts };
    } catch (error: any) {
      this.logger.error(`Startup note update failed: ${error?.message || error}`);
      if (job) return { successfulIds: successful, paused: false, attempts, interrupted: true, error };
      if (executionOptions.headless) {
        executionOptions.onFailure?.(/configuration changed|model changed|mode changed/i.test(String(error?.message || error))
          ? 'configuration'
          : failureStage);
        return { successfulIds: successful, paused: false, attempts };
      }
      try { itemRow.setIcon('chrome://zotero/skin/cross.png'); } catch { /* ignore */ }
      itemRow.setText(getString('indexing-activityInterrupted'));
      progressWin?.startCloseTimer(4000);
      for (const item of items) {
        if (!attempts.has(item.id)) attempts.set(item.id, { reason: failureStage === 'extraction' ? 'no-text' : failureStage });
      }
      return { successfulIds: successful, paused: false, attempts, interrupted: true };
    } finally {
      this.indexing = false;
    }
  }

  /**
   * Format duration in milliseconds to human-readable string
   */
  private formatDuration(ms: number): string {
    if (ms < 1000) {
      return `${ms}ms`;
    } else if (ms < 60000) {
      return `${(ms / 1000).toFixed(1)}s`;
    } else if (ms < 3600000) {
      const minutes = Math.floor(ms / 60000);
      const seconds = Math.round((ms % 60000) / 1000);
      return `${minutes}m ${seconds}s`;
    } else {
      const hours = Math.floor(ms / 3600000);
      const minutes = Math.round((ms % 3600000) / 60000);
      return `${hours}h ${minutes}m`;
    }
  }

  /**
   * Find papers similar to selected item
   */
  private async onFindSimilar(): Promise<void> {
    this.logger.info('Find Similar Documents triggered');

    if (!this.ensureOperationalModel(true)) return;

    const Z = getZotero();
    if (!Z) return;

    const selectedItems = this.zoteroAPI.getSelectedItems();
    if (selectedItems.length === 0) {
      this.showAlert(getString('indexing-selectItems'));
      return;
    }

    const item = selectedItems[0];
    const title = item.getField('title');
    this.logger.info(`Finding papers similar to: ${title}`);
    this.logger.info(`Item ID: ${item.id}, Key: ${item.key}, Type: ${typeof item.id}`);

    try {
      // Ensure store is ready
      await this.ensureStoreReady();

      // Check if item is indexed
      const identity = identityFromItem(item);
      this.logger.debug(
        `Checking if item ${identity ? `${identity.libraryKey}/${identity.itemKey}` : item.id} is indexed...`
      );
      const isIndexed = identity
        ? await this.vectorStore!.isIndexedByIdentity(identity.libraryKey, identity.itemKey)
        : false;
      this.logger.debug(`isIndexed result: ${isIndexed}`);

      if (!isIndexed) {
        // Use Services.prompt for Zotero 8 compatibility
        const provider = getActiveModel().cloudProvider;
        const modelId = getActiveModelId();
        let message = getString('indexing-similarUnindexedMessage', { title });
        if (provider) message += '\n\n' + getString('indexing-similarCloud', { provider: getCloudProviderLabel(provider) });
        const indexNow = openIndexConfirmationPrompt(
          Services.prompt, Z.getMainWindow(), getString('indexing-similarUnindexedTitle'),
          message, getString('indexing-similarIndexNow'), getString('indexing-confirmCancel'),
        );

        if (indexNow && identity && getActiveModelId() === modelId) {
          await this.indexItems([item]);
          if (!await this.vectorStore!.isIndexedByIdentity(identity.libraryKey, identity.itemKey)) return;
        } else {
          return;
        }
      }

      // Check if embedding pipeline is ready
      if (!embeddingPipeline.isReady()) {
        // The dialog will show its own loading message
        await embeddingPipeline.init();
      }

      // Open the similar documents dialog
      similarDocumentsWrapper.open(item);

    } catch (error) {
      this.logger.error(`Find similar failed: ${error}`);
      this.showAlert(getString('search-failedTryAgain'));
    }
  }

  /**
   * Display search results in a dialog
   */
  private showSearchResults(queryTitle: string, results: SearchResult[]): void {
    const Z = getZotero();
    const win = Z?.getMainWindow();
    if (!win) return;

    const resultText = results.map((r, i) =>
      `${i + 1}. [${Math.round(r.similarity * 100)}%] ${r.title}`
    ).join('\n');

    win.alert(
      `Similar to: "${queryTitle}"\n\n` +
      `Found ${results.length} similar papers:\n\n` +
      resultText +
      '\n\n(Click on items in the list to navigate)'
    );

    // Select first result in Zotero (itemId is resolved per-session and may
    // be missing if the local item was deleted; skip in that case).
    if (results.length > 0 && results[0].itemId !== undefined) {
      this.zoteroAPI.selectItem(results[0].itemId);
    }
  }

  /**
   * Show progress (placeholder - will be replaced with proper UI)
   */
  private showProgress(message: string, current: number, total: number): void {
    this.logger.info(`Progress: ${message} (${current}/${total})`);
    // TODO: Show actual progress bar UI
  }

  /** Gate embedding work without substituting the default local model. */
  private ensureOperationalModel(userInitiated: boolean): boolean {
    if (getActiveModelSelectionId() !== SERVER_SLOT_SELECTION_ID) {
      this.serverBackgroundSkipLogged = false;
      return true;
    }

    const result = getLastServerModelConfigLoadResult();
    if (result?.kind === 'ready' && result.model &&
        getActiveModelId() !== SERVER_SLOT_SELECTION_ID) {
      this.serverBackgroundSkipLogged = false;
      return true;
    }

    const issue = getSelectedServerModelConfigurationIssue();
    if (userInitiated) {
      showServerModelConfigurationPromptIfNeeded();
    } else if (!this.serverBackgroundSkipLogged) {
      this.logger.info(
        `Background embedding work skipped: Local Server (${issue?.state || 'NONE'}) is selected; ` +
        `edit ${issue?.path || 'the profile template'}`,
      );
      this.serverBackgroundSkipLogged = true;
    }
    return false;
  }

  /** Show an alert through Zotero's prompt service. */
  private showAlert(message: string, title = 'ZotSeek'): void {
    const Z = getZotero();
    const win = Z?.getMainWindow();
    if (!win) return;

    try {
      // Use Mozilla's prompt service for proper titled dialogs
      const ps = Services.prompt;
      if (ps) {
        ps.alert(win, title, message);
      } else {
        // Fallback to window.alert if Services not available
        win.alert(message);
      }
    } catch (error) {
      this.logger.error('Failed to show alert:', error);
    }
  }

  async onShutdown(): Promise<void> {
    this.logger.info('Shutting down plugin');
    shutdownServerManager();
    await this.indexJobs.waitForIdle();

    // Stop billable Brief work before tearing down windows and shared state.
    briefService.cancelAll();
    await briefService.waitForIdle();
    briefService.setProgressListener(null);
    this.briefProgressWindow?.close();
    this.briefProgressWindow = null;

    // Cancel a scheduled/running startup reconciliation pass.
    autoIndexManager.stop();
    indexFreshnessNotifier.stop();
    metadataIdentityCache.stop();
    closeDesktopNotifications();

    // Release the main-thread tokenizer and its bounded text-count cache.
    tokenizerService.reset();

    // Remove XUL-injected menu elements and toolbar button
    const Z = getZotero();
    const win = Z?.getMainWindow();
    if (win) {
      this.removeXULElements(win);
      toolbarButton.remove(win);
    }

    if (this.collectionMenuRegistrationID && Z?.MenuManager) {
      Z.MenuManager.unregisterMenu(this.collectionMenuRegistrationID);
      this.collectionMenuRegistrationID = null;
    }

    if (this.briefItemMenuPopup && this.briefItemMenuShowing) {
      try {
        this.briefItemMenuPopup.removeEventListener(
          'popupshowing',
          this.briefItemMenuShowing,
        );
      } catch { /* main window may already be gone */ }
    }
    this.briefItemMenuPopup = null;
    this.briefItemMenuShowing = null;

    // Unregister Tools menu and reader toolbar
    toolbarButton.unregisterToolsMenu();
    toolbarButton.unregisterReaderToolbar();

    // Unregister item-tree column
    await itemTreeIndexColumn.unregister();

    if (this.vectorStore) {
      await this.vectorStore.close();
    }
  }

  /**
   * Remove XUL-injected menu elements (fallback cleanup)
   */
  private removeXULElements(window: Window): void {
    const doc = window.document;
    const ids = [
      'zotseek-find-similar',
      'zotseek-open-dialog',
      'zotseek-index-selected',
      'zotseek-index-collection',
      'zotseek-index-library',
      'zotseek-remove-from-index',
      'zotseek-generate-brief',
      'zotseek-separator',
    ];
    for (const id of ids) {
      const el = doc.getElementById(id);
      if (el) el.remove();
    }
    this.logger.debug('XUL elements removed');
  }

  /**
   * Index items that are missing coverage for the currently active embedding
   * model, without touching other models' existing chunks.
   *
   * Called from the preferences pane after the user switches models and
   * confirms the background re-index prompt.
   */
  public async reindexForActiveModel(): Promise<void> {
    if (this.isIndexOperationBusy()) {
      this.logger.debug('reindexForActiveModel: indexing already in progress, skipping');
      return;
    }
    if (!this.ensureOperationalModel(true)) return;

    const operationToken = this.tryBeginIndexOperation(false);
    if (!operationToken) {
      this.logger.debug('reindexForActiveModel: reconciliation already in progress, skipping');
      return;
    }

    const activeModelId = getActiveModelId();
    const zoteroItems: any[] = [];
    try {
      if (!await this.ensureChunkStrategyWritable(true)) return;
      await this.ensureStoreReady();
      if (!this.vectorStore) return;
      const missing = await this.vectorStore.getItemsMissingModel(activeModelId);
      const exclusionPolicy = readIndexExclusionPolicy(getZotero());
      for (const identity of missing) {
        const localId = localItemIDFromIdentity(identity);
        if (localId == null) continue;
        const item = Zotero.Items.get(localId);
        if (!item || isItemExcludedFromIndex(item, exclusionPolicy)) continue;
        zoteroItems.push(item);
      }
      // Never broaden a missing-coverage request to the whole library, or let a
      // model switch during asynchronous discovery redirect paid embedding.
      if (getActiveModelId() !== activeModelId || zoteroItems.length === 0) return;
      // Keep the same reservation through reconciliation so a startup check
      // cannot enter between coverage discovery and the first write.
      await this.indexItems(zoteroItems, undefined, false, operationToken);
    } catch (error: any) {
      this.logger.error(`reindexForActiveModel failed: ${error?.message || error}`);
      this.showAlert(getString('indexing-failed', { error: error?.message || error }));
    } finally {
      this.endIndexOperation(operationToken);
    }
  }
  private resolveItemIndexIdentity(request: Pick<ItemIndexRequest, 'libraryKey' | 'itemKey'>): {
    item: any;
    identity: { libraryKey: string; itemKey: string };
  } {
    const libraryKey = typeof request?.libraryKey === 'string' ? request.libraryKey.trim() : '';
    const itemKey = typeof request?.itemKey === 'string' ? request.itemKey.trim().toUpperCase() : '';
    if (!libraryKey || !itemKey) throw new Error('libraryKey and itemKey are required.');
    if (libraryKey !== 'user' && !/^group:[1-9]\d*$/.test(libraryKey)) {
      throw new Error('libraryKey must be "user" or "group:<groupID>".');
    }
    if (!/^[A-Z0-9]{8}$/i.test(itemKey)) throw new Error('itemKey must be an 8-character Zotero key.');
    const identity = { libraryKey, itemKey };
    const localID = localItemIDFromIdentity(identity);
    const item = localID ? getZotero()?.Items.get(localID) : null;
    const actualIdentity = identityFromItem(item);
    if (!item?.isRegularItem?.() || item.deleted === true || item.isDeleted?.() === true || item.inTrash === true ||
        actualIdentity?.libraryKey !== libraryKey || actualIdentity?.itemKey !== itemKey) {
      throw new Error('The requested parent item is not available in this Zotero library.');
    }
    return { item, identity };
  }

  /** Run one stable-identity indexing operation without creating Zotero UI. */
  public async indexItem(
    request: ItemIndexRequest,
    externalOperationToken?: symbol,
  ): Promise<ItemIndexResult> {
    const { item, identity } = this.resolveItemIndexIdentity(request);
    if (request.force !== undefined && typeof request.force !== 'boolean') {
      throw new Error('force must be a boolean.');
    }
    const pdfAttachmentKey = request.pdfAttachmentKey === undefined
      ? undefined
      : String(request.pdfAttachmentKey).trim().toUpperCase();
    if (request.pdfAttachmentKey !== undefined && !/^[A-Z0-9]{8}$/i.test(pdfAttachmentKey || '')) {
      throw new Error('pdfAttachmentKey must be an 8-character Zotero key.');
    }
    const pdfTextSource = request.pdfTextSource;
    if (pdfTextSource !== undefined &&
        (pdfTextSource !== 'pdfworker' && pdfTextSource !== 'zotero-fulltext-cache')) {
      throw new Error('pdfTextSource must be "pdfworker" or "zotero-fulltext-cache".');
    }
    if (pdfTextSource !== undefined && !pdfAttachmentKey) {
      throw new Error('pdfTextSource requires pdfAttachmentKey.');
    }

    const modelId = getActiveModelId();
    const indexingMode = getIndexingMode(getZotero());
    const force = request.force === true || !!pdfAttachmentKey;
    const attemptedAt = new Date().toISOString();
    const ownsOperationToken = externalOperationToken === undefined;
    const operationToken = ownsOperationToken
      ? this.tryBeginIndexOperation(false)
      : externalOperationToken;
    const makeAttempt = (
      outcome: ItemIndexAttempt['outcome'],
      reason?: ItemIndexReason,
      result?: import('./core/auto-index-manager').StartupCheckResult | null,
      pdfDiagnostic?: PdfExtractionDiagnostic,
    ): ItemIndexAttempt => ({
      ...identity,
      modelId,
      indexingMode,
      force,
      ...(pdfAttachmentKey ? { pdfAttachmentKey } : {}),
      ...(pdfTextSource ? { pdfTextSource } : {}),
      outcome,
      attemptedAt,
      ...(reason ? { reason } : {}),
      checked: result?.checked ?? 0,
      indexedNew: result?.indexedNew ?? 0,
      rebuilt: result?.rebuilt ?? 0,
      notesUpdated: result?.notesUpdated ?? 0,
      unchangedCount: result?.unchanged ?? 0,
      failedCount: result?.failed ?? 0,
      removed: result?.removed ?? 0,
      ...(pdfDiagnostic ? { pdfDiagnostic } : {}),
    });
    const persistAttempt = async (attempt: ItemIndexAttempt): Promise<ItemIndexAttempt> => {
      if (!this.vectorStore) throw new Error('Index storage is unavailable; the attempt could not be recorded.');
      await writeItemIndexAttempt(this.vectorStore, attempt);
      return attempt;
    };

    if (!operationToken) {
      return {
        ...identity,
        modelId,
        indexingMode,
        force,
        ...(pdfAttachmentKey ? { pdfAttachmentKey } : {}),
        ...(pdfTextSource ? { pdfTextSource } : {}),
        outcome: 'busy',
        attemptedAt,
        reason: { code: 'index_busy', message: 'Another indexing operation is already running.' },
        checked: 0,
        indexedNew: 0,
        rebuilt: 0,
        notesUpdated: 0,
        unchangedCount: 0,
        failedCount: 0,
        removed: 0,
      };
    }

    let pdfDiagnostic: PdfExtractionDiagnostic | undefined;
    let extractionError: ExtractionErrorDiagnostic | undefined;
    let failureStage: 'preflight' | 'configuration' | 'extraction' | 'embedding' | 'storage' | undefined;
    try {
      await this.ensureStoreReady();
      if (!this.vectorStore) throw new Error('Index storage is unavailable.');
      if (getActiveModelId() !== modelId || getIndexingMode(getZotero()) !== indexingMode) {
        return await persistAttempt(makeAttempt('failed', this.itemIndexFailureReason('configuration')));
      }
      if (!String(item.getField?.('title') || '').trim()) {
        return await persistAttempt(makeAttempt('skipped', {
          code: 'no_title',
          message: 'This item has no title and cannot be indexed.',
        }));
      }
      if (pdfAttachmentKey && indexingMode !== 'full') {
        return await persistAttempt(makeAttempt('failed', {
          code: 'pdf_mode_required',
          message: 'A specific PDF can only be indexed in Full mode.',
        }));
      }
      if (!this.ensureOperationalModel(false)) {
        return await persistAttempt(makeAttempt('failed', {
          code: 'model_unavailable',
          message: 'The selected embedding model is not ready for indexing.',
        }));
      }
      if (isItemExcludedFromIndex(item, readIndexExclusionPolicy(getZotero()))) {
        return await persistAttempt(makeAttempt('skipped', {
          code: 'excluded_from_index',
          message: 'This item is excluded by the current indexing policy.',
        }));
      }

      const executionOptions: IndexingExecutionOptions = {
        headless: true,
        expectedModelId: modelId,
        expectedMode: indexingMode,
        ...(indexingMode === 'full' ? {
          extractionContext: {
            ...(pdfAttachmentKey ? { pdfAttachmentKey } : {}),
            ...(pdfTextSource ? { pdfTextSource } : {}),
            onDiagnostic: (diagnostic: PdfExtractionDiagnostic) => { pdfDiagnostic = diagnostic; },
            onError: (diagnostic: ExtractionErrorDiagnostic) => { extractionError = diagnostic; },
          },
        } : {}),
        onFailure: stage => { failureStage = stage; },
      };
      const result = await this.indexItems(
        [item],
        { type: 'items', items: [identity] },
        force,
        operationToken,
        executionOptions,
      );
      // Unchanged reconciliation has no write callback, so it needs this guard too.
      if (getActiveModelId() !== modelId || getIndexingMode(getZotero()) !== indexingMode) {
        return await persistAttempt(makeAttempt('failed', this.itemIndexFailureReason('configuration'), result, pdfDiagnostic));
      }
      if (!result) {
        return await persistAttempt(makeAttempt('failed', {
          code: 'index_not_ready',
          message: 'Indexing could not start because the current model or index configuration is unavailable.',
        }, result, pdfDiagnostic));
      }
      if (result.failed > 0 || result.skipped || result.paused) {
        const reason = extractionError
          ? { code: extractionError.code, message: extractionError.message }
          : this.itemIndexFailureReason(failureStage);
        return await persistAttempt(makeAttempt('failed', reason, result, pdfDiagnostic));
      }

      const outcome: ItemIndexAttempt['outcome'] = result.indexedNew > 0
        ? 'indexed'
        : result.rebuilt > 0 || result.notesUpdated > 0
          ? 'updated'
          : 'unchanged';
      return await persistAttempt(makeAttempt(outcome, undefined, result, pdfDiagnostic));
    } catch (error: any) {
      this.logger.warn(`Single-item indexing failed for ${identity.libraryKey}/${identity.itemKey}: ${error?.message || error}`);
      const reason: ItemIndexReason = extractionError
        ? { code: extractionError.code, message: extractionError.message }
        : this.itemIndexFailureReason(failureStage);
      return await persistAttempt(makeAttempt('failed', reason, null, pdfDiagnostic));
    } finally {
      if (ownsOperationToken) {
        this.endIndexOperation(operationToken);
      }
    }
  }

  private itemIndexFailureReason(
    stage?: 'preflight' | 'configuration' | 'extraction' | 'embedding' | 'storage',
  ): ItemIndexReason {
    switch (stage) {
      case 'configuration':
        return { code: 'configuration_changed', message: 'Model or indexing mode changed during the operation.' };
      case 'extraction':
        return { code: 'extraction_failed', message: 'Text extraction did not complete.' };
      case 'embedding':
        return { code: 'embedding_failed', message: 'Embedding did not complete.' };
      case 'storage':
        return { code: 'storage_failed', message: 'Index storage did not complete; inspect the current item status.' };
      case 'preflight':
        return { code: 'index_not_ready', message: 'Indexing prerequisites are not ready.' };
      default:
        return { code: 'index_failed', message: 'Indexing did not complete; inspect the current item status.' };
    }
  }

  /** Read one item's active-model status and most recent API attempt. */
  public async getItemIndexStatus(
    request: Pick<ItemIndexRequest, 'libraryKey' | 'itemKey'>,
  ): Promise<ItemIndexStatus> {
    const { item, identity } = this.resolveItemIndexIdentity(request);
    await this.ensureStoreReady();
    if (!this.vectorStore) throw new Error('The ZotSeek index is unavailable.');
    const modelId = getActiveModelId();
    const currentMode = getIndexingMode(getZotero());
    const serverIssue = getSelectedServerModelConfigurationIssue();
    if (serverIssue) {
      const attempts = await readItemIndexAttempt(this.vectorStore, identity.libraryKey, identity.itemKey, modelId);
      if (getActiveModelId() !== modelId || getIndexingMode(getZotero()) !== currentMode) {
        throw new Error('Index configuration changed while reading item status.');
      }
      return {
        ...identity,
        modelId,
        configurationError: serverModelConfigurationErrorMessage(serverIssue),
        currentMode,
        indexedMode: null,
        indexed: false,
        state: 'not-indexed',
        indexedAt: null,
        checkedAt: null,
        chunkCount: 0,
        pagesIndexed: 0,
        pagesTotal: 0,
        wasTruncated: false,
        sources: [],
        pdfFreshness: 'not_checked',
        lastAttempt: attempts.lastAttempt,
        lastPdfAttempt: attempts.lastPdfAttempt,
      };
    }
    const [statusMap, sourceInfo, fingerprint, attempts] = await Promise.all([
      this.vectorStore.getIndexStatusByIdentity([identity], { strict: true }),
      this.vectorStore.getItemIndexSources(identity.libraryKey, identity.itemKey, modelId),
      this.vectorStore.getStartupFingerprint(identity.libraryKey, identity.itemKey, modelId),
      readItemIndexAttempt(this.vectorStore, identity.libraryKey, identity.itemKey, modelId),
    ]);
    if (getActiveModelId() !== modelId || getIndexingMode(getZotero()) !== currentMode) {
      throw new Error('Index configuration changed while reading item status.');
    }
    const indexedStatus = statusMap.get(`${identity.libraryKey}|${identity.itemKey}`);
    const indexed = !!indexedStatus;
    const indexedMode = fingerprint
      ? parseIndexConfigFingerprint(fingerprint.configFingerprint)?.mode ?? null
      : null;
    const currentConfig = parseIndexConfigFingerprint(autoIndexManager.getConfigFingerprint(currentMode, item.itemType));
    const configAssessment = fingerprint
      ? currentConfig
        ? assessIndexConfigFingerprint(fingerprint.configFingerprint, currentConfig)
        : 'changed'
      : null;
    const configurationOutdated = configAssessment === 'changed' ||
      (configAssessment === 'max-chunks-increased' && !!indexedStatus?.wasTruncated) ||
      (!fingerprint && usesBookChunkLimit(item.itemType) && !!indexedStatus?.wasTruncated) ||
      (!!indexedMode && indexedMode !== currentMode);
    const timestampOutdated = !!indexedStatus?.indexedAt && !indexedStatus.checkedAt &&
      Number.isFinite(Date.parse(item.dateModified)) &&
      Number.isFinite(Date.parse(indexedStatus.indexedAt)) &&
      Date.parse(item.dateModified) > Date.parse(indexedStatus.indexedAt);
    const state = resolveFreshnessDisplayState({
      excluded: isItemExcludedFromIndex(item, readIndexExclusionPolicy(getZotero())),
      covered: indexed,
      dirty: indexFreshnessTracker.isDirty(identity) || configurationOutdated,
      timestampOutdated,
      truncated: !!indexedStatus?.wasTruncated,
    });
    const pdfAttachmentKey = sourceInfo.pdfAttachmentKey;
    return {
      ...identity,
      modelId,
      currentMode,
      indexedMode,
      indexed,
      state,
      indexedAt: indexedStatus?.indexedAt || null,
      checkedAt: indexedStatus?.checkedAt || null,
      chunkCount: indexedStatus?.chunkCount || 0,
      pagesIndexed: indexedStatus?.pagesIndexed || 0,
      pagesTotal: indexedStatus?.pagesTotal || 0,
      wasTruncated: !!indexedStatus?.wasTruncated,
      sources: sourceInfo.sources,
      ...(pdfAttachmentKey ? { pdfAttachmentKey } : {}),
      pdfFreshness: 'not_checked',
      lastAttempt: attempts.lastAttempt,
      lastPdfAttempt: attempts.lastPdfAttempt,
    };
  }

  /** Internal REST entry point. Saving a backup does not open the index or load a model. */
  public createOcrBackup(request: OcrBackupCreateRequest) {
    const Z = getZotero();
    return runOcrBackupCreate(request, {
      tryAcquireLock: () => this.tryBeginIndexOperation(false),
      releaseLock: token => this.endIndexOperation(token),
      resolveTarget: () => {
        let parent;
        try {
          parent = this.resolveItemIndexIdentity(request).item;
        } catch {
          throw new OcrBackupCreateError(404, 'parent_not_found', 'The parent item is unavailable in the requested library.');
        }
        const library = Z.Libraries.get(parent.libraryID);
        if (!request.dryRun && (!library?.editable || !library?.filesEditable)) {
          throw new OcrBackupCreateError(403, 'library_read_only', 'The library must allow item and file edits to save a backup.');
        }
        const pdfId = Z.Items.getIDFromLibraryAndKey(parent.libraryID, request.pdfAttachmentKey);
        const pdf = pdfId ? Z.Items.get(pdfId) : null;
        if (!pdf?.isPDFAttachment?.() || pdf.parentID !== parent.id || pdf.deleted || pdf.inTrash || pdf.isDeleted?.()) {
          throw new OcrBackupCreateError(404, 'source_pdf_not_found', 'The PDF is not an active attachment of the requested item.');
        }
        return { parentId: parent.id, pdf };
      },
      getPdfPhysicalPageCount: attachmentId => this.zoteroAPI.getPdfPhysicalPageCount(attachmentId),
      readPdfSha256: pdf => this.zoteroAPI.readAttachmentFileSha256(pdf),
      getCandidates: (parentId, pdfKey) => this.zoteroAPI.getOcrBackupHtmlCandidates(parentId, pdfKey, true),
      saveHtml: (parentId, pdfKey, html) => this.zoteroAPI.importOcrBackupHtml(parentId, pdfKey, html),
      readHtml: attachment => this.zoteroAPI.readAttachmentUtf8(attachment),
      trashHtml: (parentId, attachmentId, key) => this.zoteroAPI.trashOcrBackupHtml(parentId, attachmentId, key),
    });
  }

  /** On-demand restore from v1 OCR Backup HTML attachments without creating UI. */
  public async restoreOcrBackup(
    request: OcrBackupRestoreRequest,
  ): Promise<OcrBackupRestoreResult> {
    await this.ensureStoreReady();
    const Z = getZotero();
    if (!Z) throw new Error('Zotero is unavailable.');

    const resolveLibraryIdForKey = (libraryKey: string): number => {
      if (libraryKey === 'user') return Z.Libraries.userLibraryID;
      const groupId = Number(libraryKey.slice('group:'.length));
      const libraryId = Z.Groups?.getLibraryIDFromGroupID?.(groupId);
      if (libraryId === false || !Number.isSafeInteger(Number(libraryId))) {
        throw new Error(`Unknown group library for "${libraryKey}".`);
      }
      return Number(libraryId);
    };

    const resolveScopeItems = async (
      scope: OcrBackupRestoreScope,
    ): Promise<OcrBackupRestoreTargetItem[]> => {
      const exclusion = readIndexExclusionPolicy(Z);
      const toTarget = (item: any, libraryKey: string): OcrBackupRestoreTargetItem | null => {
        if (!item?.isRegularItem?.() || item.deleted === true || item.isDeleted?.() === true || item.inTrash === true) {
          return null;
        }
        const identity = identityFromItem(item);
        if (!identity || identity.libraryKey !== libraryKey) return null;
        return {
          id: item.id,
          libraryKey: identity.libraryKey,
          itemKey: identity.itemKey,
          title: String(item.getField?.('title') || ''),
          excluded: isItemExcludedFromIndex(item, exclusion),
        };
      };

      if (scope.type === 'item') {
        const { item, identity } = this.resolveItemIndexIdentity({
          libraryKey: scope.libraryKey,
          itemKey: scope.itemKey!,
        });
        return [{
          id: item.id,
          libraryKey: identity.libraryKey,
          itemKey: identity.itemKey,
          title: String(item.getField?.('title') || ''),
          excluded: isItemExcludedFromIndex(item, exclusion),
        }];
      }

      const libraryId = resolveLibraryIdForKey(scope.libraryKey);
      let rawItems: any[] = [];
      if (scope.type === 'collection') {
        const collection = Z.Collections?.getByLibraryAndKey?.(libraryId, scope.collectionKey);
        if (!collection || Number(collection.libraryID) !== libraryId) {
          throw new Error(`Collection ${scope.collectionKey} was not found in library ${scope.libraryKey}.`);
        }
        if (scope.includeSubcollections !== false) {
          rawItems = await this.zoteroAPI.getCollectionItems(collection.id, libraryId);
        } else {
          rawItems = typeof collection.getChildItems === 'function'
            ? collection.getChildItems()
            : await this.zoteroAPI.getCollectionItems(collection.id, libraryId);
        }
      } else {
        rawItems = await this.zoteroAPI.getLibraryItems(libraryId);
      }

      const seen = new Set<number>();
      const targets: OcrBackupRestoreTargetItem[] = [];
      for (const item of rawItems || []) {
        if (!item || seen.has(item.id)) continue;
        seen.add(item.id);
        const target = toTarget(item, scope.libraryKey);
        if (target) targets.push(target);
      }
      return targets;
    };

    const result = await runOcrBackupRestore(request, {
      getModelId: () => getActiveModelId(),
      getIndexingMode: () => getIndexingMode(Z),
      isModelOperational: () => this.isExplicitIndexModelOperational(),
      tryAcquireLock: () => this.tryBeginIndexOperation(false),
      releaseLock: token => this.endIndexOperation(token),
      resolveScopeItems,
      getOcrBackupCandidates: (parentItemId, targetPdfKey) =>
        this.zoteroAPI.getOcrBackupHtmlCandidates(parentItemId, targetPdfKey),
      getChildPdfAttachment: async (parentItemId, pdfAttachmentKey) => {
        const parent = this.zoteroAPI.getItem(parentItemId);
        if (!parent) return null;
        const attachmentId = Z.Items.getIDFromLibraryAndKey(parent.libraryID, pdfAttachmentKey);
        const attachment = attachmentId ? Z.Items.get(attachmentId) : null;
        if (!attachment || attachment.deleted === true || attachment.isDeleted?.() === true || attachment.inTrash === true) {
          return null;
        }
        if (attachment.parentID !== parent.id || !attachment.isPDFAttachment?.()) {
          return null;
        }
        return attachment;
      },
      getPdfPhysicalPageCount: attachmentId => this.zoteroAPI.getPdfPhysicalPageCount(attachmentId),
      readAttachmentFileSha256: attachment => this.zoteroAPI.readAttachmentFileSha256(attachment),
      readFulltextCacheState: attachment => this.zoteroAPI.readItemFulltextCacheState(attachment),
      writeFulltextCache: (attachment, rawContent, totalPages, expectedSha256) =>
        this.zoteroAPI.writeFulltextCacheFromOcrBackup(attachment, rawContent, totalPages, expectedSha256),
      getCurrentIndexState: async (libraryKey, itemKey, modelId) => {
        if (!this.vectorStore) {
          return { indexed: false, sources: [], lastPdfAttempt: null };
        }
        const [sourceInfo, attempts] = await Promise.all([
          this.vectorStore.getItemIndexSources(libraryKey, itemKey, modelId),
          readItemIndexAttempt(this.vectorStore, libraryKey, itemKey, modelId),
        ]);
        const indexed = await this.vectorStore.isIndexedByIdentity(libraryKey, itemKey);
        return {
          indexed,
          sources: sourceInfo.sources,
          ...(sourceInfo.pdfAttachmentKey ? { pdfAttachmentKey: sourceInfo.pdfAttachmentKey } : {}),
          lastPdfAttempt: attempts.lastPdfAttempt,
        };
      },
      indexItemFromCache: (req, token) => this.indexItem(req, token),
    });

    if (!result.dryRun && (result.counts.restoredAndIndexed > 0 || result.counts.indexOnly > 0)) {
      itemTreeIndexColumn.invalidate();
      try {
        await this.vectorStore?.prepareLexicalIndex();
      } catch (error: any) {
        this.logger.warn(`Lexical index refresh after OCR backup restore failed: ${error?.message || error}`);
      }
    }
    return result;
  }

  // Public API for other plugins/scripts
  public api = {
    search: (query: string, options?: any) => {
      const issue = getSelectedServerModelConfigurationIssue();
      if (issue) return Promise.reject(new Error(serverModelConfigurationErrorMessage(issue)));
      return searchEngine.search(query, options);
    },
    findSimilar: (itemId: number, options?: any) => {
      const issue = getSelectedServerModelConfigurationIssue();
      if (issue) return Promise.reject(new Error(serverModelConfigurationErrorMessage(issue)));
      return searchEngine.findSimilar(itemId, options);
    },
    indexItem: (request: ItemIndexRequest) => this.indexItem(request),
    restoreOcrBackup: (request: OcrBackupRestoreRequest) => this.restoreOcrBackup(request),
    getItemIndexStatus: (request: Pick<ItemIndexRequest, 'libraryKey' | 'itemKey'>) =>
      this.getItemIndexStatus(request),
    indexItems: (items: any[]) => this.indexItems(items),
    getStats: () => this.vectorStore?.getStats() ?? Promise.resolve({ totalPapers: 0, indexedPapers: 0, modelId: 'none', lastIndexed: null, storageUsedBytes: 0 }),
    compactDatabase: () => this.compactDatabase(),
    getReclaimableBytes: () => (this.vectorStore as any)?.getReclaimableBytes?.() ?? Promise.resolve(0),
    isReady: () => this.initialized && embeddingPipeline.isReady(),
    reindexForActiveModel: () => this.reindexForActiveModel(),
    checkForIndexUpdates: () => this.checkForIndexUpdates(),
    refreshChunkStrategyState: (showNotice?: boolean) => this.refreshChunkStrategyState(showNotice),
    getBriefStatus: () => briefService.getStatus(),
    updateBriefSettings: (settings: any) => briefService.updateSettings(settings),
    discoverBriefModels: (force?: boolean) => briefService.discoverModels(force === true),
    testBriefConnection: () => briefService.testConnection(),
    useBundledBriefPrompts: () => briefService.useBundledPrompts(),
    cancelBriefJobs: () => briefService.cancelAll(),
    customizeBriefPrompts: async (form: any) => {
      const result = await briefService.customizePrompts(form);
      const downloadRecords = result.save?.downloads?.files
        ? Object.values(result.save.downloads.files) as any[]
        : [];
      const files = downloadRecords
        .map((file: any) => ({ path: file.path }))
        .filter(file => typeof file.path === 'string' && file.path.length > 0);
      const outputPath = downloadRecords.find(file => file.status === 'downloaded'
        && typeof file.path === 'string' && file.path.length > 0)?.path
        || files[0]?.path;
      const publicSave = result.save
        ? {
            status: result.save.status,
            downloads: result.save.downloads,
            ...(result.save.publication ? {
              publication: {
                status: result.save.publication.status,
                version: result.save.publication.version,
                error: result.save.publication.error,
              },
            } : {}),
          }
        : undefined;
      return {
        correctedProtocol: result.correctedProtocol,
        ...(publicSave ? { save: publicSave } : {}),
        // The file picker helper accepts a file path and can reveal its
        // containing folder.  Returning the directory here made the wrapper
        // point one level above the actual downloaded prompt files.
        outputPath,
        files,
      };
    },
    cancelBriefPromptCustomization: () => briefService.cancelPromptCustomization(),
    openBriefPromptDownloadLocation: (path: string) => {
      if (!revealFileLocation(path)) {
        throw new Error('Could not reveal the prompt download location.');
      }
    },
  };
}

// Create plugin instance
const addon = new ZotSeekPlugin();

// Attach to Zotero global (like BetterNotes does)
const Z = getZotero();
if (Z) {
  Z.ZotSeek = addon;
  // Exposed for runtime diagnostics/testing via execute_js
  Z.ZotSeek.StableProgressWindow = StableProgressWindow;
}

// Also expose on _globalThis for bootstrap access
if (typeof _globalThis !== 'undefined') {
  _globalThis.addon = addon;
}
