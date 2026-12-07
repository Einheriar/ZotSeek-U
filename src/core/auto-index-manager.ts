/**
 * Startup Index Manager
 *
 * Reconciles the ZotSeek index once after Zotero starts. It deliberately does
 * not register a Zotero.Notifier observer, poll the database, or react while a
 * user is editing a note.
 */

import { Logger } from '../utils/logger';
import { noteHTMLToIndexText } from '../utils/note-text';
import {
  CHUNK_STRATEGY_VERSION,
  PDF_SOURCE_IDENTITY_VERSION,
  getChunkOptionsFromPrefs,
  getItemChunkLimit,
  getIndexingMode,
  usesBookChunkLimit,
} from '../utils/chunker';
import { identityFromItem, localItemIDFromIdentity } from './identity-resolver';
import {
  getActiveModel,
  getActiveModelId,
  getActiveModelSelectionId,
  CLOUD_SLOT_SELECTION_ID,
  SERVER_SLOT_SELECTION_ID,
} from './model-registry';
import {
  allowsStartupAutoIndex,
  hasCurrentCloudConsent,
  isCloudAutoIndexAllowed,
  isCloudConnectionVerified,
} from './cloud-model-config';
import { modelInputPolicyFingerprint, resolveModelInputPolicy } from './model-input-policy';
import { textExtractor } from './text-extractor';
import { isModifiedAfterVerification } from '../utils/timestamp';
import { normalizeStoredIndexingMode } from '../utils/indexing-mode';
import {
  isItemExcludedFromIndex,
  readIndexExclusionPolicy,
  type IndexExclusionPolicy,
} from '../utils/index-exclusion';
import type { StartupFingerprint, TextSourceType } from './vector-store-sqlite';
import {
  assessChangedNoteContent,
  assessIndexConfigFingerprint,
  assessQuickFreshness,
  assessStoredSourceTexts,
  freshnessIdentityKey,
  indexFreshnessTracker,
  metadataFingerprint,
  noteContentFingerprint,
  noteStateFingerprint,
  serializeIndexConfigFingerprint,
  type FreshnessIndexingMode,
  type IndexConfigSnapshot,
} from './index-freshness';

import type { IndexActivityItem, IndexItemAttempt } from './index-activity';
import type { IndexJobOutcome, IndexJobProgress, IndexJobReason } from './index-job-queue';

declare const Zotero: any;

/**
 * Result returned by an indexing callback.
 *
 * The array-only form remains supported for callers that do not expose a
 * pause state.  New callbacks can return this object so reconciliation can
 * preserve the distinction between a partial pause and a normal failure.
 */
export type IndexCallbackResult = {
  successfulIds: number[];
  paused: boolean;
  attempts?: Map<number, IndexItemAttempt>;
  interrupted?: boolean;
  error?: unknown;
};

export type IndexCommitObserver = (itemId: number) => Promise<void>;
type IndexCallback = (items: any[], captureActivity?: boolean, onCommit?: IndexCommitObserver) => Promise<number[] | IndexCallbackResult>;

export interface BatchIndexProgress {
  progress: IndexJobProgress;
  skipReason(item: any): IndexJobReason | undefined;
}

function indexJobFailure(attempt?: IndexItemAttempt): IndexJobReason {
  switch (attempt?.reason) {
    case 'no-text': return { code: 'extraction_failed', message: 'No replacement text could be indexed.' };
    case 'embedding': return { code: 'embedding_failed', message: 'The replacement embeddings were incomplete.' };
    case 'storage': return { code: 'storage_failed', message: 'The index update could not be saved.' };
    case 'preserved': return { code: 'existing_index_preserved', message: 'The existing index could not be safely updated.' };
    default: return { code: 'item_index_failed', message: 'The item index could not be updated.' };
  }
}
type LibraryIndexScope = 'user' | 'all';
type ItemProvider = (scope: LibraryIndexScope) => Promise<any[]>;
type CompletionCallback = (result: StartupCheckResult) => void | Promise<void>;
type StartupResultCallback = (result: StartupCheckResult, startedAt: string, scope: LibraryIndexScope) => void | Promise<void>;
type StartupConfigChangeCallback = (
  context: StartupConfigChangeContext,
  scope: LibraryIndexScope,
) => StartupConfigChangeChoice | Promise<StartupConfigChangeChoice>;

type QuickSnapshot = {
  metadataFingerprint: string;
  noteStateFingerprint: string;
  notes: any[];
};

type ContentSnapshot = {
  noteContentFingerprint: string;
  summaryChunkTexts: string[];
  noteChunkTexts: string[];
};

type ReconciliationSnapshot = {
  configFingerprint: string;
  quick: QuickSnapshot;
  content?: ContentSnapshot;
};

type PurgeResult = {
  removed: number;
  failed: number;
};

export type StartupCheckResult = {
  checked: number;
  indexedNew: number;
  rebuilt: number;
  notesUpdated: number;
  baselined: number;
  removed: number;
  unchanged: number;
  outdated: number;
  failed: number;
  skipped: boolean;
  paused: boolean;
  excludedBooks?: number;
  activity?: IndexActivityItem[];
  interrupted?: boolean;
};

export type StartupConfigChangeChoice = 'update' | 'cancel';

export type StartupConfigChangeContext = {
  affected: number;
  rebuildRequired: number;
  checked: number;
  reason?: 'max-chunks-increased' | 'configuration-changed';
};

export type ScopedReconciliationOptions = {
  allowWrites?: boolean;
  persistFreshness?: boolean;
  purgeMissingScope?: 'user' | 'all' | false;
  fullIndexCallback?: IndexCallback;
  noteIndexCallback?: IndexCallback;
  /** Treat every already-indexed eligible item as needing a full replacement. */
  forceFull?: boolean;
  /** Permit only a confirmed, leased pass over existing items during a strategy transition. */
  updateChunkStrategy?: boolean;
  /** The caller filtered out legacy and unknown strategy records in this explicit scope. */
  strategyScopeChecked?: boolean;
  captureActivity?: boolean;
  batch?: BatchIndexProgress;
  /** Admit the holder of the currently active explicit-operation lease. */
  operationToken?: symbol;
};

const STARTUP_DELAY_MS = 10_000;
const YIELD_EVERY_ITEMS = 50;
const SUMMARY_SOURCES: TextSourceType[] = ['summary', 'abstract', 'title_only'];

export class AutoIndexManager {
  private static instance: AutoIndexManager | null = null;

  private logger = new Logger('StartupIndexManager');
  private running = false;
  private checking = false;
  private explicitOperationToken: symbol | null = null;
  private chunkStrategyBlocked = false;
  private startupTimer: any = null;
  private maintenanceRun: Promise<StartupCheckResult> | null = null;
  private maintenanceIncludesSemantic = false;
  private generation = 0;

  private fullIndexCallback: IndexCallback | null = null;
  private noteIndexCallback: IndexCallback | null = null;
  private itemProvider: ItemProvider | null = null;
  private completionCallback: CompletionCallback | null = null;
  private startupResultCallback: StartupResultCallback | null = null;
  private startupConfigChangeCallback: StartupConfigChangeCallback | null = null;
  private vectorStore: any = null;

  private constructor() {}

  public static getInstance(): AutoIndexManager {
    if (!AutoIndexManager.instance) {
      AutoIndexManager.instance = new AutoIndexManager();
    }
    return AutoIndexManager.instance;
  }

  public setIndexCallback(callback: IndexCallback | null): void {
    this.fullIndexCallback = callback;
  }

  public setNoteIndexCallback(callback: IndexCallback | null): void {
    this.noteIndexCallback = callback;
  }

  public setItemProvider(provider: ItemProvider | null): void {
    this.itemProvider = provider;
  }

  public setCompletionCallback(callback: CompletionCallback | null): void {
    this.completionCallback = callback;
  }

  public setStartupResultCallback(callback: StartupResultCallback | null): void {
    this.startupResultCallback = callback;
  }

  public setStartupConfigChangeCallback(callback: StartupConfigChangeCallback | null): void {
    this.startupConfigChangeCallback = callback;
  }

  public setVectorStore(store: any): void {
    this.vectorStore = store;
  }

  /**
   * Reserve all index writes for one explicit user/API operation. The check and
   * assignment are synchronous, so a reconciliation and a destructive rebuild
   * cannot both cross this boundary in the single-threaded Zotero runtime.
   */
  public tryBeginExplicitOperation(): symbol | null {
    if (this.checking || this.explicitOperationToken) return null;
    const token = Symbol('zotseek-index-operation');
    this.explicitOperationToken = token;
    return token;
  }

  public endExplicitOperation(token: symbol): void {
    if (this.explicitOperationToken === token) {
      this.explicitOperationToken = null;
    } else {
      this.logger.warn('Ignored an index-operation release with a stale token');
    }
  }

  public hasActiveIndexOperation(): boolean {
    return this.checking || this.explicitOperationToken !== null;
  }

  public setChunkStrategyBlocked(blocked: boolean): void {
    this.chunkStrategyBlocked = blocked;
    if (blocked) {
      this.running = false;
      this.generation++;
      if (this.startupTimer) {
        clearTimeout(this.startupTimer);
        this.startupTimer = null;
      }
    }
  }

  private isEnabled(): boolean {
    try {
      return allowsStartupAutoIndex(
        Zotero.Prefs.get('zotseek.autoIndex', true) === true,
        getActiveModelSelectionId() === CLOUD_SLOT_SELECTION_ID,
        isCloudAutoIndexAllowed(),
        hasCurrentCloudConsent() && isCloudConnectionVerified(),
      );
    } catch {
      return false;
    }
  }

  /** Schedule exactly one reconciliation pass after Zotero's UI has settled. */
  public start(options: { skipReconciliation?: boolean } = {}): void {
    if (this.running) return;
    this.running = true;
    const generation = ++this.generation;
    this.startupTimer = setTimeout(() => {
      this.startupTimer = null;
      if (!this.running || generation !== this.generation) return;
      // Local BM25 preparation is independent of cloud consent and auto embedding.
      void this.runMaintenance(true, !options.skipReconciliation && this.isEnabled() &&
        !this.chunkStrategyBlocked).catch(error => {
          this.logger.warn(`Startup search preparation failed: ${error}`);
        });
    }, STARTUP_DELAY_MS);
    this.logger.info('Startup index maintenance scheduled; searches can load the current BM25 index on demand');
  }

  private runMaintenance(prompt: boolean, includeSemantic: boolean): Promise<StartupCheckResult> {
    if (this.maintenanceRun) {
      const existing = this.maintenanceRun;
      // An explicit request arriving during a local-only startup still gets its
      // semantic pass, after that startup task has released the shared builder.
      if (includeSemantic && !this.maintenanceIncludesSemantic) {
        return existing.then(() => this.runMaintenance(prompt, true));
      }
      return existing;
    }
    const generation = this.generation;
    this.maintenanceIncludesSemantic = includeSemantic;
    const task = (async () => {
      try {
        return includeSemantic ? await this.runCheck(prompt) : this.emptyResult(true);
      } finally {
        // Reconciliation may wait for a user decision. Refresh after it ends,
        // while cold searches can load the committed corpus independently.
        if (this.running && this.generation === generation) {
          await this.vectorStore?.prepareLexicalIndex?.();
        }
      }
    })();
    this.maintenanceRun = task;
    void task.finally(() => {
      if (this.maintenanceRun === task) this.maintenanceRun = null;
    }).catch(() => {});
    return task;
  }

  public stop(): void {
    this.running = false;
    this.generation++;
    if (this.startupTimer) {
      clearTimeout(this.startupTimer);
      this.startupTimer = null;
    }
    this.logger.info('Startup index check stopped');
  }

  public reload(): void {
    // The timer checks embedding permissions when it runs. Turning embedding
    // off must not cancel the independent local BM25 preparation.
    if (!this.running) this.start();
  }

  /** Manual entry point; runs the same one-shot reconciliation immediately. */
  public async runNow(options: { promptForConfigChanges?: boolean } = {}): Promise<StartupCheckResult> {
    if (this.startupTimer) {
      clearTimeout(this.startupTimer);
      this.startupTimer = null;
    }
    this.running = true;
    return this.runMaintenance(options.promptForConfigChanges === true, true);
  }

  private emptyResult(skipped = false): StartupCheckResult {
    return {
      checked: 0,
      indexedNew: 0,
      rebuilt: 0,
      notesUpdated: 0,
      baselined: 0,
      removed: 0,
      unchanged: 0,
      outdated: 0,
      failed: 0,
      skipped,
      paused: false,
    };
  }

  private normalizeIndexCallbackResult(
    callbackResult: number[] | IndexCallbackResult,
  ): IndexCallbackResult {
    if (Array.isArray(callbackResult)) {
      return { successfulIds: callbackResult, paused: false };
    }
    return {
      successfulIds: Array.isArray(callbackResult?.successfulIds)
        ? callbackResult.successfulIds
        : [],
      paused: callbackResult?.paused === true,
      attempts: callbackResult?.attempts,
      interrupted: callbackResult?.interrupted,
      error: callbackResult?.error,
    };
  }

  private getConfigSnapshot(mode: FreshnessIndexingMode): IndexConfigSnapshot {
    const maxChunks = getItemChunkLimit(undefined, getChunkOptionsFromPrefs(Zotero).maxChunks);
    const policy = resolveModelInputPolicy(
      getActiveModel(),
      Zotero.Prefs.get('zotseek.maxTokens', true),
    );
    return {
      indexContractVersion: 4,
      mode,
      maxChunksPerPaper: maxChunks,
      chunkStrategyVersion: CHUNK_STRATEGY_VERSION,
      modelInputPolicy: modelInputPolicyFingerprint(policy),
      pdfSourceIdentityVersion: mode === 'full' ? PDF_SOURCE_IDENTITY_VERSION : 0,
    };
  }

  private getItemConfigSnapshot(config: IndexConfigSnapshot, itemType: unknown): IndexConfigSnapshot {
    const maxChunksPerPaper = getItemChunkLimit(itemType, config.maxChunksPerPaper);
    return maxChunksPerPaper === config.maxChunksPerPaper ? config : { ...config, maxChunksPerPaper };
  }

  /** Expose the active configuration for a particular item type. */
  public getConfigFingerprint(mode: FreshnessIndexingMode, itemType?: string): string {
    return serializeIndexConfigFingerprint(this.getItemConfigSnapshot(this.getConfigSnapshot(mode), itemType));
  }

  private isScopedParent(item: any): boolean {
    if (!item || item.deleted || item.parentID) return false;
    if (typeof item.isRegularItem === 'function' && !item.isRegularItem()) return false;
    if (item.isNote?.() || item.isAttachment?.()) return false;
    return true;
  }

  private shouldProcess(item: any, exclusionPolicy = readIndexExclusionPolicy(Zotero)): boolean {
    if (!this.isScopedParent(item)) return false;
    const title = String(item.getField?.('title') || '').trim();
    if (!title) return false;
    return !isItemExcludedFromIndex(item, exclusionPolicy);
  }

  private async quickSnapshot(
    item: any,
    mode: FreshnessIndexingMode,
  ): Promise<QuickSnapshot> {
    const noteIDs: number[] = mode === 'abstract'
      ? []
      : (item.getNotes?.() || []);
    const loaded = noteIDs.length > 0 ? await Zotero.Items.getAsync(noteIDs) : [];
    const notes = (Array.isArray(loaded) ? loaded : [loaded])
      .filter((note: any) => note?.isNote?.() && !note.deleted)
      .sort((a: any, b: any) => String(a.key).localeCompare(String(b.key)));
    const parentIdentity = identityFromItem(item);
    if (parentIdentity) {
      notes.forEach((note: any) => indexFreshnessTracker.rememberChildNote(
        note,
        parentIdentity,
        identityFromItem(note),
      ));
    }
    return {
      metadataFingerprint: metadataFingerprint(item),
      noteStateFingerprint: noteStateFingerprint(notes, mode),
      notes,
    };
  }

  private async contentSnapshot(
    item: any,
    quick: QuickSnapshot,
    mode: FreshnessIndexingMode,
  ): Promise<ContentSnapshot> {
    const normalizedNotes = quick.notes.map((note: any) => ({
      key: String(note.key || ''),
      text: noteHTMLToIndexText(note.getNote?.() || ''),
    }));

    // Notes mode produces the same metadata/note text used by both Notes and
    // Full modes, without touching Zotero's PDF full-text APIs.
    const snapshotMode = mode === 'abstract' ? 'abstract' : 'notes';
    const extracted = await textExtractor.extractChunksFromItem(item, snapshotMode);
    return {
      noteContentFingerprint: noteContentFingerprint(normalizedNotes, mode),
      summaryChunkTexts: (extracted?.chunks || [])
        .filter(chunk => SUMMARY_SOURCES.includes(chunk.type as TextSourceType))
        .map(chunk => chunk.text),
      noteChunkTexts: (extracted?.chunks || [])
        .filter(chunk => chunk.type === 'note')
        .map(chunk => chunk.text),
    };
  }

  private async storedSourceTexts(identity: { libraryKey: string; itemKey: string }): Promise<{
    summary: string[];
    notes: string[];
  }> {
    const [summary, notes] = await Promise.all([
      this.vectorStore.getChunkTextsBySources(identity.libraryKey, identity.itemKey, SUMMARY_SOURCES),
      this.vectorStore.getChunkTextsBySources(identity.libraryKey, identity.itemKey, ['note']),
    ]);
    return { summary, notes };
  }

  private async persistFingerprint(
    item: any,
    quick: QuickSnapshot,
    content: ContentSnapshot,
    configFingerprint: string,
    modelId: string,
  ): Promise<void> {
    const identity = identityFromItem(item);
    if (!identity) return;
    const fingerprint: StartupFingerprint = {
      libraryKey: identity.libraryKey,
      itemKey: identity.itemKey,
      modelId,
      configFingerprint,
      metadataFingerprint: quick.metadataFingerprint,
      noteStateFingerprint: quick.noteStateFingerprint,
      noteContentFingerprint: content.noteContentFingerprint,
      checkedAt: new Date().toISOString(),
    };
    await this.vectorStore.setStartupFingerprint(fingerprint);
  }

  private async persistFingerprintSafely(
    item: any,
    quick: QuickSnapshot,
    content: ContentSnapshot,
    configFingerprint: string,
    modelId: string,
  ): Promise<boolean> {
    const identity = identityFromItem(item);
    try {
      await this.persistFingerprint(item, quick, content, configFingerprint, modelId);
      return true;
    } catch (error: any) {
      if (identity) indexFreshnessTracker.markDirty(identity);
      this.logger.warn(
        `Could not persist freshness for ` +
        `${identity?.libraryKey || 'unknown'}/${identity?.itemKey || item?.id || 'unknown'}: ` +
        `${error?.message || error}`,
      );
      return false;
    }
  }

  private async persistSuccessful(
    items: any[],
    successfulIds: number[],
    configFingerprint: string,
    snapshots: Map<number, ReconciliationSnapshot>,
    mode: FreshnessIndexingMode,
    modelId: string,
  ): Promise<Set<number>> {
    const successful = new Set(successfulIds);
    const persisted = new Set<number>();
    const configurationChanged =
      getActiveModelId() !== modelId ||
      getIndexingMode(Zotero) !== mode ||
      this.getConfigFingerprint(mode) !== configFingerprint;
    if (configurationChanged) {
      for (const item of items) {
        if (!successful.has(item.id)) continue;
        const identity = identityFromItem(item);
        if (identity) indexFreshnessTracker.markDirty(identity);
      }
      this.logger.warn('Index configuration changed during reconciliation; freshness remains outdated');
      return persisted;
    }
    for (const item of items) {
      if (!successful.has(item.id)) continue;
      const identity = identityFromItem(item);
      if (!identity) continue;
      try {
        const before = snapshots.get(item.id);
        const quick = await this.quickSnapshot(item, mode);
        const content = await this.contentSnapshot(item, quick, mode);
        if (!before || this.getConfigFingerprint(mode, item.itemType) !== before.configFingerprint ||
          before.quick.metadataFingerprint !== quick.metadataFingerprint ||
          before.quick.noteStateFingerprint !== quick.noteStateFingerprint ||
          (before.content &&
            before.content.noteContentFingerprint !== content.noteContentFingerprint)
        ) {
          // The write completed, but Zotero changed again while extraction or
          // embedding was running. Keep the parent dirty for the next pass.
          indexFreshnessTracker.markDirty(identity);
          continue;
        }
        await this.persistFingerprint(item, quick, content, before.configFingerprint, modelId);
        indexFreshnessTracker.clearDirty(identity);
        persisted.add(item.id);
      } catch (error: any) {
        indexFreshnessTracker.markDirty(identity);
        this.logger.warn(`Could not persist freshness for ${identity.libraryKey}/${identity.itemKey}: ${error?.message || error}`);
      }
    }
    return persisted;
  }

  private async purgeMissingIndexedItems(
    indexed: Array<{ libraryKey: string; itemKey: string }>,
    scope: 'user' | 'all',
  ): Promise<PurgeResult> {
    const result: PurgeResult = { removed: 0, failed: 0 };
    for (const identity of indexed) {
      if (scope === 'user' && identity.libraryKey !== 'user') continue;
      if (localItemIDFromIdentity(identity) !== null) continue;
      try {
        await this.vectorStore.deleteItem(identity.libraryKey, identity.itemKey);
        indexFreshnessTracker.clearDirty(identity);
        result.removed++;
      } catch (error: any) {
        result.failed++;
        this.logger.warn(
          `Could not remove missing identity ${identity.libraryKey}/${identity.itemKey}: ` +
          `${error?.message || error}`,
        );
      }
    }
    return result;
  }

  private async getAllIndexedIdentities(
    activeModelId: string,
    activeIdentities: Array<{ libraryKey: string; itemKey: string }>,
  ): Promise<Array<{ libraryKey: string; itemKey: string }>> {
    const byKey = new Map(activeIdentities.map(identity => [
      freshnessIdentityKey(identity),
      identity,
    ]));
    if (typeof this.vectorStore.getPerModelStats !== 'function') {
      return Array.from(byKey.values());
    }
    const stats = await this.vectorStore.getPerModelStats();
    for (const stat of stats || []) {
      const modelId = String(stat?.modelId || '');
      if (!modelId || modelId === activeModelId) continue;
      const identities = await this.vectorStore.getIndexedIdentities(modelId);
      for (const identity of identities) {
        byKey.set(freshnessIdentityKey(identity), identity);
      }
    }
    return Array.from(byKey.values());
  }

  private async purgeExcludedIndexedItems(
    items: any[],
    indexed: Array<{ libraryKey: string; itemKey: string }>,
    exclusionPolicy: IndexExclusionPolicy,
    libraryScope: 'user' | 'all' | false,
  ): Promise<PurgeResult> {
    const result: PurgeResult = { removed: 0, failed: 0 };
    const indexedKeys = new Set(indexed.map(identity => freshnessIdentityKey(identity)));
    for (const item of items) {
      if (!isItemExcludedFromIndex(item, exclusionPolicy)) continue;
      const identity = identityFromItem(item);
      if (!identity || !indexedKeys.has(freshnessIdentityKey(identity))) continue;
      if (libraryScope === 'user' && identity.libraryKey !== 'user') continue;
      try {
        // Exclusion is a global policy, so remove every model partition and
        // fingerprint for this stable identity in one transaction.
        await this.vectorStore.deleteItem(identity.libraryKey, identity.itemKey);
        indexFreshnessTracker.clearDirty(identity);
        result.removed++;
      } catch (error: any) {
        indexFreshnessTracker.markDirty(identity);
        result.failed++;
        this.logger.warn(
          `Could not remove excluded identity ${identity.libraryKey}/${identity.itemKey}: ` +
          `${error?.message || error}`,
        );
      }
    }
    return result;
  }

  /** Reconcile only the explicit items supplied by a manual command. */
  public async reconcileItems(
    items: any[],
    options: ScopedReconciliationOptions = {},
  ): Promise<StartupCheckResult> {
    return this.reconcileProvidedItems(items, {
      ...options,
      allowWrites: options.allowWrites !== false,
      purgeMissingScope: options.purgeMissingScope || false,
    });
  }

  /**
   * Restore status after restart without adding items or invoking embedding.
   * Only identities already covered by the active model are inspected.
   */
  public async restoreIndexedFreshness(): Promise<StartupCheckResult> {
    if (!this.vectorStore) return this.emptyResult(true);
    try {
      const identities = await this.vectorStore.getIndexedIdentities(getActiveModelId());
      const items: any[] = [];
      for (const identity of identities) {
        const localID = localItemIDFromIdentity(identity);
        if (localID === null) continue;
        const item = Zotero.Items.get(localID);
        if (item) items.push(item);
      }
      // A later startup prompt must remain a true zero-write decision point.
      // If any indexed item proves that configuration changed, restore only
      // in-memory status and defer every fingerprint write until that choice.
      const configChanges = await this.inspectStartupConfigChanges(items);
      return this.reconcileProvidedItems(items, {
        allowWrites: false,
        persistFreshness: !this.chunkStrategyBlocked && configChanges.affected === 0,
        purgeMissingScope: false,
      });
    } catch (error: any) {
      this.logger.error(`Freshness restore failed: ${error?.message || error}`);
      return this.emptyResult(true);
    }
  }

  private async inspectStartupConfigChanges(
    suppliedItems: any[],
  ): Promise<StartupConfigChangeContext> {
    if (!this.vectorStore) return { affected: 0, rebuildRequired: 0, checked: 0 };

    const mode = getIndexingMode(Zotero) as FreshnessIndexingMode;
    const configSnapshot = this.getConfigSnapshot(mode);
    const modelId = getActiveModelId();
    const exclusionPolicy = readIndexExclusionPolicy(Zotero);
    const storedMode = typeof this.vectorStore.getMetadata === 'function'
      ? normalizeStoredIndexingMode(await this.vectorStore.getMetadata('indexingMode'))
      : undefined;
    const storedModeChanged = storedMode !== undefined && storedMode !== mode;
    const indexedIdentities = await this.vectorStore.getIndexedIdentities(modelId);
    const indexed = new Set(indexedIdentities.map((identity: any) =>
      `${identity.libraryKey}\u0000${identity.itemKey}`));
    const suppliedKeys = new Set(suppliedItems
      .filter(item => this.shouldProcess(item, exclusionPolicy))
      .map(item => identityFromItem(item))
      .filter(Boolean)
      .map(identity => freshnessIdentityKey(identity!)));
    const scopedIndexedIdentities = indexedIdentities.filter((identity: any) =>
      suppliedKeys.has(freshnessIdentityKey(identity)));
    const indexStatus = typeof this.vectorStore.getIndexStatusByIdentity === 'function'
      ? await this.vectorStore.getIndexStatusByIdentity(scopedIndexedIdentities)
      : new Map<string, { wasTruncated: boolean }>();
    const seen = new Set<string>();
    let affected = 0;
    let rebuildRequired = 0;
    let checked = 0;
    let generalChange = false;

    for (const item of suppliedItems) {
      if (!this.shouldProcess(item, exclusionPolicy)) continue;
      const identity = identityFromItem(item);
      if (!identity) continue;
      const key = freshnessIdentityKey(identity);
      if (seen.has(key)) continue;
      seen.add(key);
      checked++;
      if (!indexed.has(key)) continue;
      const stored = await this.vectorStore.getStartupFingerprint(
        identity.libraryKey,
        identity.itemKey,
        modelId,
      );
      const status = indexStatus.get(`${identity.libraryKey}|${identity.itemKey}`);
      if (!stored) {
        if (storedModeChanged || (usesBookChunkLimit(item.itemType) && (!status || status.wasTruncated))) {
          affected++;
          rebuildRequired++;
          generalChange = true;
        }
        continue;
      }
      const configAssessment = assessIndexConfigFingerprint(
        stored.configFingerprint,
        this.getItemConfigSnapshot(configSnapshot, item.itemType),
      );
      if (configAssessment === 'changed') {
        affected++;
        rebuildRequired++;
        generalChange = true;
      } else if (configAssessment === 'max-chunks-increased') {
        affected++;
        // Missing status cannot prove that selective baseline advancement is safe.
        if (!status || status.wasTruncated) rebuildRequired++;
      }
    }

    return {
      affected, rebuildRequired, checked,
      ...(affected > 0 ? { reason: generalChange ? 'configuration-changed' : 'max-chunks-increased' } : {}),
    };
  }

  private async runCheck(promptForConfigChanges = false): Promise<StartupCheckResult> {
    if (!this.itemProvider) return this.emptyResult(true);
    try {
      const purgeMissingScope: LibraryIndexScope =
        Zotero.Prefs.get('zotseek.indexScope', true) === 'all' ? 'all' : 'user';
      const items = await this.itemProvider(purgeMissingScope);
      if (promptForConfigChanges && this.startupConfigChangeCallback) {
        const context = await this.inspectStartupConfigChanges(items);
        if (context.affected > 0) {
          let choice: StartupConfigChangeChoice = 'cancel';
          try {
            choice = await this.startupConfigChangeCallback(context, purgeMissingScope);
          } catch (error: any) {
            this.logger.warn(`Startup configuration decision failed: ${error?.message || error}`);
          }
          if (choice !== 'update') {
            const result = this.emptyResult(true);
            result.checked = context.checked;
            result.outdated = context.affected;
            return result;
          }
        }
      }
      const startedAt = new Date().toISOString();
      const result = await this.reconcileProvidedItems(items, {
        allowWrites: true,
        purgeMissingScope,
        captureActivity: promptForConfigChanges,
      });
      if (promptForConfigChanges && !result.skipped) await this.startupResultCallback?.(result, startedAt, purgeMissingScope);
      return result;
    } catch (error: any) {
      this.logger.error(`Startup item collection failed: ${error?.message || error}`);
      return this.emptyResult(true);
    }
  }

  private async reconcileProvidedItems(
    suppliedItems: any[],
    options: ScopedReconciliationOptions,
  ): Promise<StartupCheckResult> {
    const allowWrites = options.allowWrites !== false;
    const persistFreshness = options.persistFreshness !== false;
    const fullIndexCallback = options.fullIndexCallback || this.fullIndexCallback;
    const noteIndexCallback = options.noteIndexCallback || this.noteIndexCallback;
    const ownsExplicitLease = options.operationToken !== undefined &&
      options.operationToken === this.explicitOperationToken;
    const explicitLeaseConflict = this.explicitOperationToken !== null
      ? !ownsExplicitLease
      : options.operationToken !== undefined;
    if (this.checking || explicitLeaseConflict || !this.vectorStore ||
        (allowWrites && (!fullIndexCallback || !noteIndexCallback))) {
      return this.emptyResult(true);
    }
    const strategyUpdate = options.updateChunkStrategy === true && ownsExplicitLease && options.forceFull === true;
    if (allowWrites && this.chunkStrategyBlocked && !strategyUpdate &&
        !(ownsExplicitLease && options.strategyScopeChecked)) {
      this.logger.info('Reconciliation paused until old chunking strategies are updated');
      return this.emptyResult(true);
    }
    if (getActiveModelSelectionId() === SERVER_SLOT_SELECTION_ID &&
        getActiveModelId() === SERVER_SLOT_SELECTION_ID) {
      this.logger.info('Reconciliation skipped: the selected Local Server model is incomplete');
      return this.emptyResult(true);
    }

    this.checking = true;
    const result = this.emptyResult();
    const batch = options.batch;
    if (options.captureActivity && allowWrites) result.activity = [];
    const record = (item: any, outcome: IndexItemAttempt & Pick<IndexActivityItem, 'outcome'>) => {
      if (!result.activity) return;
      const identity = identityFromItem(item);
      if (identity) result.activity.push({
        ...identity, title: String(item.getField?.('title') || identity.itemKey), ...outcome,
      });
    };
    const mode = getIndexingMode(Zotero) as FreshnessIndexingMode;
    const configSnapshot = this.getConfigSnapshot(mode);
    const configFingerprint = serializeIndexConfigFingerprint(configSnapshot);
    const modelId = getActiveModelId();
    const exclusionPolicy = readIndexExclusionPolicy(Zotero);
    const snapshots = new Map<number, ReconciliationSnapshot>();
    const report = (item: any, outcome: IndexJobOutcome, reason?: IndexJobReason) =>
      batch?.progress.record({ itemKey: item.key, outcome, ...(reason ? { reason } : {}) });

    try {
      const storedMode = typeof this.vectorStore.getMetadata === 'function'
        ? normalizeStoredIndexingMode(await this.vectorStore.getMetadata('indexingMode'))
        : undefined;
      const storedModeChanged = storedMode !== undefined && storedMode !== mode;
      const seen = new Set<string>();
      const scopedItems: any[] = [];
      const items: any[] = [];
      for (const item of suppliedItems) {
        const skipped = batch?.skipReason(item);
        if (skipped) {
          report(item, 'skipped', skipped);
          continue;
        }
        if (!this.isScopedParent(item)) continue;
        const identity = identityFromItem(item);
        if (!identity) continue;
        const key = freshnessIdentityKey(identity);
        if (seen.has(key)) continue;
        seen.add(key);
        if (isItemExcludedFromIndex(item, exclusionPolicy)) {
          scopedItems.push(item);
        } else if (this.shouldProcess(item, exclusionPolicy)) {
          scopedItems.push(item);
          items.push(item);
        }
      }
      result.checked = scopedItems.length;

      const excludedItems = scopedItems.filter(item =>
        isItemExcludedFromIndex(item, exclusionPolicy));
      if (options.captureActivity && exclusionPolicy.excludeBooks) {
        const excludedBooks = excludedItems.filter(item => item.itemType === 'book').length;
        if (excludedBooks) result.excludedBooks = excludedBooks;
      }

      // The REST job checks coverage for its explicit keys. Desktop maintenance
      // still needs the partition-wide identities for missing/excluded cleanup.
      const indexedIdentities = batch ? [] : await this.vectorStore.getIndexedIdentities(modelId);
      const indexed = new Set(indexedIdentities.map((identity: any) => freshnessIdentityKey(identity)));
      const scopedIdentities = items
        .map(item => identityFromItem(item))
        .filter((identity): identity is { libraryKey: string; itemKey: string } => !!identity);
      const indexStatus = batch
        ? await this.vectorStore.getIndexStatusByIdentity(scopedIdentities, { strict: true })
        : typeof this.vectorStore.getIndexStatusByIdentity === 'function'
          ? await this.vectorStore.getIndexStatusByIdentity(scopedIdentities.filter(identity => indexed.has(freshnessIdentityKey(identity))))
          : new Map<string, { wasTruncated: boolean }>();
      if (batch) {
        for (const identity of scopedIdentities) {
          if (indexStatus.has(`${identity.libraryKey}|${identity.itemKey}`)) indexed.add(freshnessIdentityKey(identity));
        }
      }
      let excludedOutdated = 0;

      if (!batch && allowWrites && !strategyUpdate && (options.purgeMissingScope || excludedItems.length > 0)) {
        // Missing Zotero identities and exclusion rules are global across
        // embedding models, so inspect every partition before deleting.
        const allIndexedIdentities = await this.getAllIndexedIdentities(
          modelId,
          indexedIdentities,
        );
        if (options.purgeMissingScope) {
          const missing = await this.purgeMissingIndexedItems(
            allIndexedIdentities,
            options.purgeMissingScope,
          );
          result.removed += missing.removed;
          result.failed += missing.failed;
        }
        if (excludedItems.length > 0) {
          const excluded = await this.purgeExcludedIndexedItems(
            excludedItems,
            allIndexedIdentities,
            exclusionPolicy,
            options.purgeMissingScope || false,
          );
          result.removed += excluded.removed;
          result.failed += excluded.failed;
        }
      } else if (!allowWrites && excludedItems.length > 0) {
        excludedOutdated = excludedItems.filter(item => {
          const identity = identityFromItem(item);
          return !!identity && indexed.has(freshnessIdentityKey(identity));
        }).length;
      }

      const newItems: any[] = [];
      const rebuildItems: any[] = [];
      const noteItems: any[] = [];

      for (let index = 0; index < items.length; index++) {
        batch?.progress.checkpoint();
        const item = items[index];
        const identity = identityFromItem(item)!;
        const identityKey = `${identity.libraryKey}\u0000${identity.itemKey}`;
        const itemConfig = this.getItemConfigSnapshot(configSnapshot, item.itemType);
        const itemConfigFingerprint = serializeIndexConfigFingerprint(itemConfig);
        const quick = await this.quickSnapshot(item, mode);
        const snapshot: ReconciliationSnapshot = { configFingerprint: itemConfigFingerprint, quick };
        snapshots.set(item.id, snapshot);

        if (!indexed.has(identityKey)) {
          if (!strategyUpdate) newItems.push(item);
          continue;
        }

        if (options.forceFull === true) {
          indexFreshnessTracker.markDirty(identity);
          rebuildItems.push(item);
          continue;
        }
        const storedFingerprint = await this.vectorStore.getStartupFingerprint(
          identity.libraryKey,
          identity.itemKey,
          modelId,
        );
        const status = indexStatus.get(`${identity.libraryKey}|${identity.itemKey}`);
        // A legacy truncated book or chapter needs extraction under the new
        // quota before baselining. Complete items still use the source check.
        if (!storedFingerprint && (storedModeChanged ||
            (usesBookChunkLimit(item.itemType) && (!status || status.wasTruncated)))) {
          indexFreshnessTracker.markDirty(identity);
          rebuildItems.push(item);
          continue;
        }
        const configAssessment = storedFingerprint
          ? assessIndexConfigFingerprint(
              storedFingerprint.configFingerprint,
              itemConfig,
            )
          : null;
        const requiresConfigRebuild =
          configAssessment === 'changed' ||
          (configAssessment === 'max-chunks-increased' &&
            (!status || status.wasTruncated));
        const quickAssessment = assessQuickFreshness({
          indexed: true,
          mode,
          // Legacy-equal and safe max-chunk increases still need normal
          // Metadata/Note checks before their config fingerprint can advance.
          configFingerprint: requiresConfigRebuild
            ? itemConfigFingerprint
            : (storedFingerprint?.configFingerprint || itemConfigFingerprint),
          metadataFingerprint: quick.metadataFingerprint,
          noteStateFingerprint: quick.noteStateFingerprint,
          storedFingerprint,
        });

        if (quickAssessment === 'current') {
          const configFingerprintNeedsUpgrade = !!storedFingerprint &&
            storedFingerprint.configFingerprint !== itemConfigFingerprint;
          // Advance checkedAt only when the parent changed since verification,
          // avoiding writes for every unchanged item on every startup.
          if (persistFreshness && storedFingerprint &&
              (configFingerprintNeedsUpgrade ||
               isModifiedAfterVerification(item.dateModified, storedFingerprint.checkedAt))) {
            batch?.progress.checkpoint();
            try {
              await this.vectorStore.setStartupFingerprint({
                ...storedFingerprint,
                configFingerprint: itemConfigFingerprint,
                metadataFingerprint: quick.metadataFingerprint,
                noteStateFingerprint: quick.noteStateFingerprint,
                checkedAt: new Date().toISOString(),
              });
            } catch (error: any) {
              indexFreshnessTracker.markDirty(identity);
              result.failed++;
              record(item, { reason: 'storage' });
              report(item, 'failed', indexJobFailure({ reason: 'storage' }));
              this.logger.warn(
                `Could not advance config fingerprint for ` +
                `${identity.libraryKey}/${identity.itemKey}: ${error?.message || error}`,
              );
              continue;
            }
          }
          indexFreshnessTracker.clearDirty(identity);
          if (persistFreshness && configFingerprintNeedsUpgrade) {
            result.baselined++;
            record(item, { outcome: 'updated' });
          }
          else result.unchanged++;
          report(item, 'unchanged');
        } else if (quickAssessment === 'config-changed' ||
                   quickAssessment === 'metadata-changed') {
          indexFreshnessTracker.markDirty(identity);
          rebuildItems.push(item);
        } else if (quickAssessment === 'note-state-changed' && storedFingerprint) {
          const content = await this.contentSnapshot(item, quick, mode);
          snapshot.content = content;
          if (assessChangedNoteContent(storedFingerprint, content.noteContentFingerprint) === 'current') {
            if (persistFreshness) {
              batch?.progress.checkpoint();
              const persisted = await this.persistFingerprintSafely(
                item,
                quick,
                content,
                itemConfigFingerprint,
                modelId,
              );
              if (!persisted) {
                result.failed++;
                record(item, { reason: 'storage' });
                report(item, 'failed', indexJobFailure({ reason: 'storage' }));
                continue;
              }
            }
            indexFreshnessTracker.clearDirty(identity);
            if (persistFreshness) {
              result.baselined++;
              record(item, { outcome: 'updated' });
            }
            else result.unchanged++;
            report(item, 'unchanged');
          } else {
            indexFreshnessTracker.markDirty(identity);
            // A truncated Full index may have omitted PDF chunks. When Note
            // demand changes, only a full extraction can refill newly available
            // PDF slots and recompute wasTruncated truthfully.
            if (mode === 'full' && status?.wasTruncated) rebuildItems.push(item);
            else noteItems.push(item);
          }
        } else {
          // Fingerprint-less indexes must be compared with the source text that
          // was actually embedded before a baseline can be trusted.
          const content = await this.contentSnapshot(item, quick, mode);
          snapshot.content = content;
          const stored = await this.storedSourceTexts(identity);
          const assessment = assessStoredSourceTexts(stored, {
            summary: content.summaryChunkTexts,
            notes: content.noteChunkTexts,
          });
          if (assessment === 'metadata-changed') {
            indexFreshnessTracker.markDirty(identity);
            rebuildItems.push(item);
          } else if (assessment === 'notes-changed') {
            indexFreshnessTracker.markDirty(identity);
            if (mode === 'full' && status?.wasTruncated) rebuildItems.push(item);
            else noteItems.push(item);
          } else {
            if (persistFreshness) {
              batch?.progress.checkpoint();
              const persisted = await this.persistFingerprintSafely(
                item,
                quick,
                content,
                itemConfigFingerprint,
                modelId,
              );
              if (!persisted) {
                result.failed++;
                record(item, { reason: 'storage' });
                report(item, 'failed', indexJobFailure({ reason: 'storage' }));
                continue;
              }
            }
            indexFreshnessTracker.clearDirty(identity);
            if (persistFreshness) {
              result.baselined++;
              record(item, { outcome: 'updated' });
            }
            else result.unchanged++;
            report(item, 'unchanged');
          }
        }

        if ((index + 1) % YIELD_EVERY_ITEMS === 0) {
          await new Promise(resolve => setTimeout(resolve, 0));
        }
      }

      const fullItems = [...newItems, ...rebuildItems];
      if (!allowWrites) {
        result.outdated = excludedOutdated + fullItems.length + noteItems.length + result.failed;
      } else {
        batch?.progress.checkpoint();
        const configurationChanged =
          getActiveModelId() !== modelId ||
          getIndexingMode(Zotero) !== mode ||
          this.getConfigFingerprint(mode) !== configFingerprint;
        if (configurationChanged) {
          for (const item of items) {
            const identity = identityFromItem(item);
            if (identity && indexed.has(freshnessIdentityKey(identity))) {
              indexFreshnessTracker.markDirty(identity);
            }
          }
          result.outdated += items.filter(item => {
            const identity = identityFromItem(item);
            return !!identity && indexed.has(freshnessIdentityKey(identity));
          }).length;
          result.failed += fullItems.length + noteItems.length;
          result.skipped = true;
          this.logger.warn('Index configuration changed during freshness assessment; write callbacks skipped');
          return result;
        }
        const newIDs = new Set(newItems.map(item => item.id));
        const runPhase = async (phaseItems: any[], callback: IndexCallback, full: boolean) => {
          const finalized = new Map<number, boolean>();
          const phaseById = batch ? new Map(phaseItems.map(item => [item.id, item])) : undefined;
          const onCommit: IndexCommitObserver | undefined = phaseById && (async id => {
            const item = phaseById.get(id);
            const verified = (await this.persistSuccessful([item], [id], configFingerprint, snapshots, mode, modelId)).has(id);
            finalized.set(id, verified);
            // The vectors are durable even when a concurrent change prevents
            // verification of the new freshness fingerprint.
            report(item, newIDs.has(id) ? 'indexed' : 'updated', verified ? undefined : {
              code: 'freshness_unverified', message: 'Index data was saved, but freshness still needs verification.',
            });
          });
          let callbackResult: IndexCallbackResult = {
            successfulIds: [],
            paused: false,
          };
          try {
            callbackResult = this.normalizeIndexCallbackResult(
              await callback(phaseItems, full ? options.captureActivity : undefined, onCommit),
            );
          } catch (error: any) {
            if (batch) throw error;
            this.logger.error(`${full ? 'Full-item' : 'Note'} reconciliation failed: ${error?.message || error}`);
          }
          const persisted = await this.persistSuccessful(
            phaseItems,
            callbackResult.successfulIds.filter(id => !finalized.has(id)),
            configFingerprint,
            snapshots,
            mode,
            modelId,
          );
          for (const [id, verified] of finalized) if (verified) persisted.add(id);
          if (full) {
            for (const id of persisted) {
              if (newIDs.has(id)) result.indexedNew++;
              else result.rebuilt++;
            }
          } else result.notesUpdated = persisted.size;
          result.failed += phaseItems.length - persisted.size;
          if (callbackResult.interrupted) result.interrupted = true;
          for (const item of phaseItems) {
            const attempted = callbackResult.attempts?.get(item.id);
            if (persisted.has(item.id)) record(item, { ...attempted, outcome: newIDs.has(item.id) ? 'new' : 'updated' });
            else if ((!callbackResult.paused && !callbackResult.interrupted) || attempted) {
              record(item, { reason: attempted?.reason || 'other' });
              if (!finalized.has(item.id)) report(item, 'failed', indexJobFailure(attempted));
            }
          }
          if (callbackResult.error !== undefined) throw callbackResult.error;
          return callbackResult;
        };
        if (fullItems.length > 0 && fullIndexCallback) {
          if ((await runPhase(fullItems, fullIndexCallback, true)).paused) {
            result.paused = true;
            // A paused full pass must not enter the Notes phase: the callback
            // may have stopped between items and the original scope must stay
            // recoverable for the next reconciliation.
            result.failed += noteItems.length;
            result.outdated = result.failed;
            return result;
          }
        }
        if (noteItems.length > 0 && noteIndexCallback) {
          batch?.progress.checkpoint();
          if ((await runPhase(noteItems, noteIndexCallback, false)).paused) result.paused = true;
        }
        result.outdated = result.failed;
      }

      this.logger.info(
        `Reconciliation complete: checked=${result.checked}, new=${result.indexedNew}, ` +
        `rebuilt=${result.rebuilt}, notes=${result.notesUpdated}, baseline=${result.baselined}, ` +
        `removed=${result.removed}, unchanged=${result.unchanged}, outdated=${result.outdated}, ` +
        `failed=${result.failed}`,
      );
      return result;
    } catch (error: any) {
      this.logger.error(`Reconciliation failed: ${error?.message || error}`);
      if (batch) throw error;
      result.skipped = true;
      return result;
    } finally {
      this.checking = false;
      if (this.completionCallback) {
        try {
          await this.completionCallback(result);
        } catch (error: any) {
          this.logger.warn(`Reconciliation completion callback failed: ${error?.message || error}`);
        }
      }
    }
  }

}

export const autoIndexManager = AutoIndexManager.getInstance();
