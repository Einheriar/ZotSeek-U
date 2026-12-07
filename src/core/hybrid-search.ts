/**
 * Hybrid Search - Combines semantic search with Zotero keyword search
 *
 * Uses controlled score fusion to merge results from:
 * 1. Semantic search (embedding similarity)
 * 2. Zotero's built-in quick search (keywords, metadata)
 *
 * This addresses limitations of pure semantic search:
 * - Author names: "Smith 2023" → keyword search finds the author
 * - Acronyms: "RLHF" → keyword matches exact term
 * - Technical terms: "p < 0.05" → keyword captures exact notation
 * - Zotero metadata: tags, collections, item types
 */

import { Logger } from '../utils/logger';
import {
  SearchEngine,
  SearchPartitionOptions,
  SearchResult,
  SemanticScoreTable,
} from './search-engine';
import { TextSourceType } from './vector-store-sqlite';
import { boundedTextSnippet, noteHTMLToStructuredText } from '../utils/note-text';
import { identityFromItem } from './identity-resolver';
import {
  estimateMetadataIdentityCandidateBytes,
  metadataIdentityCache,
  MetadataIdentitySnapshotCandidate,
} from './metadata-identity-cache';
import {
  METADATA_NOTE_SOURCES,
  PDF_SOURCES,
  ProductIndexingMode,
  analyzeMetadataIdentity,
  classifyMetadataIdentity,
  normalizeProductIndexingMode,
  resolveProductHybridPolicy,
} from './search-policy';
import { DEFAULT_INDEXING_MODE } from '../utils/indexing-mode';
import { trackSearch } from './search-activity';
import { isCloudDisclosureRequired } from './cloud-disclosure-error';

declare const Zotero: any;

export interface HybridSearchResult {
  itemId?: number;
  /** Stable machine status; presentation is localized only at the UI boundary. */
  itemStatus?: 'item_not_found';
  itemKey: string;
  libraryKey?: string;
  title: string;
  creators: string;
  year: number;

  // Scores from different sources
  semanticScore: number | null;    // Cosine similarity (0-1)
  keywordScore: number | null;     // Q/L RRF in paper Hybrid; relative display score in Keyword
  /** Unnormalized BM25 score from the indexed-text channel, when available. */
  bm25Score?: number | null;

  // Combined score (kept under the legacy field name for UI/API compatibility)
  rrfScore: number;

  // Rank information (for debugging/display)
  semanticRank: number | null;
  keywordRank: number | null;

  // Source indicator: 'both' | 'semantic' | 'keyword'
  source: 'both' | 'semantic' | 'keyword';

  // Internal product-policy channel identifying the winning Full specialist.
  policyChannel?: 'identity' | 'notes' | 'pdf';

  // Original text source from semantic search (e.g., 'methods', 'findings', 'summary')
  textSource?: TextSourceType;

  // Chunk identification (for all-chunks mode)
  chunkIndex?: number;        // Chunk index within the item

  // Text of the matched chunk (top results only) — for snippet display on hover
  chunkText?: string;
  sectionPaths?: string[][];
  pdfAttachmentKey?: string;

  // Location information from matched chunk
  pageNumber?: number;        // 1-based page number
  paragraphIndex?: number;    // 0-based paragraph index within page

  // Multi-query scores (for tooltip display in multi-query search)
  queryScores?: number[];     // Individual scores from each query
}

export interface HybridSearchOptions {
  // How many results to fetch from each source before fusion
  semanticTopK?: number;      // Default: 50
  keywordTopK?: number;       // Default: 50

  // Final results limit
  finalTopK?: number;         // Default: 20

  // RRF constant (higher = more weight to lower ranks)
  rrfK?: number;              // Default: 60

  // Minimum semantic similarity to include
  minSimilarity?: number;     // Default: 0.7 (multilingual E5)

  // Weight balance (0 = keyword only, 1 = semantic only)
  semanticWeight?: number;    // Default: 0.5 (equal weight)

  // Scope
  collectionId?: number;      // Limit to collection
  includeSubcollections?: boolean; // Existing UI callers remain direct-only unless explicit
  libraryId?: number;         // Limit to library
  excludeBooks?: boolean;     // Explicit true excludes both books and book sections
  candidateFilter?: (identity: { libraryKey: string; itemKey: string; itemId?: number }) => boolean;
  candidateFilterKey?: string; // Stable cache discriminator for the resolved candidate scope

  // Apply live metadata conditions after the bounded candidates are ranked,
  // but before finalTopK is selected.
  postFilter?: (result: HybridSearchResult) => boolean;

  // Search mode override
  mode?: 'hybrid' | 'semantic' | 'keyword';
  /** HTTP searches surface the blocked semantic channel while retaining keyword matches. */
  onCloudDisclosureFallback?: () => void;

  // Stable indexing mode used to choose the product-default hybrid policy.
  indexingMode?: ProductIndexingMode;

  // Internal specialist source constraints.
  semanticTextSources?: TextSourceType[];
  keywordTextSources?: TextSourceType[];

  // Return all chunks instead of MaxSim aggregation (for location-level results)
  returnAllChunks?: boolean;  // Default: false
}

type ResolvedHybridSearchOptions = Required<Omit<
  HybridSearchOptions,
  'collectionId' | 'libraryId' | 'mode' | 'indexingMode' |
  'semanticTextSources' | 'keywordTextSources' | 'candidateFilter' |
  'candidateFilterKey' | 'postFilter' | 'excludeBooks' | 'onCloudDisclosureFallback'
>> & HybridSearchOptions;

const DEFAULT_OPTIONS: Required<Omit<
  HybridSearchOptions,
  'collectionId' | 'libraryId' | 'mode' | 'indexingMode' |
  'semanticTextSources' | 'keywordTextSources' | 'candidateFilter' |
  'candidateFilterKey' | 'postFilter' | 'excludeBooks' | 'onCloudDisclosureFallback'
>> = {
  semanticTopK: 50,
  keywordTopK: 50,
  finalTopK: 20,
  rrfK: 60,
  minSimilarity: 0.7,
  semanticWeight: 0.5,
  includeSubcollections: false,
  returnAllChunks: false,
};

export interface QueryAnalysis {
  semanticWeight: number;
  reasoning: string;
  detectedPatterns: string[];
}

interface KeywordSearchHit {
  itemId?: number;
  itemStatus?: 'item_not_found';
  libraryKey?: string;
  itemKey?: string;
  score: number;
  /** Unnormalized BM25 score; absent for Zotero Quick-only hits. */
  bm25Score?: number | null;
  textSource?: TextSourceType;
  chunkText?: string;
  sectionPaths?: string[][];
  pdfAttachmentKey?: string;
}

interface SemanticSearchHit {
  itemId: number;
  libraryKey: string;
  itemKey: string;
  score: number;
  textSource?: TextSourceType;
  chunkIndex?: number;
  chunkText?: string;
  sectionPaths?: string[][];
  pdfAttachmentKey?: string;
  pageNumber?: number;
  paragraphIndex?: number;
}

interface SemanticSearchPassResult {
  results: SemanticSearchHit[];
  scores: SemanticScoreTable;
}

interface SemanticPartitionPassResult {
  resultsByPartition: Map<string, SemanticSearchHit[]>;
  scoresByPartition: Map<string, SemanticScoreTable>;
}

interface IdentityNavigationCandidate {
  id: string;
  itemId: number;
  itemKey: string;
  libraryKey?: string;
  title: string;
  doi?: string;
  year?: string;
  creators: Array<{ firstName?: string; lastName?: string; name?: string }>;
}

interface IdentityNavigationOutcome {
  /** True when identity classification matched, even if live post-filtering removed every result. */
  matched: boolean;
  results: HybridSearchResult[];
}

function stableRankingKey(result: {
  itemId?: number;
  libraryKey?: string;
  itemKey?: string;
}): string {
  return result.libraryKey && result.itemKey
    ? `${result.libraryKey}|${result.itemKey}`
    : `local:${result.itemId}`;
}

function stablePassageKey(result: HybridSearchResult): string {
  return `${stableRankingKey(result)}|chunk:${result.chunkIndex ?? 0}`;
}

function excludedBookTypes(opts: HybridSearchOptions): readonly string[] {
  if (opts.excludeBooks === true) return ['book', 'bookSection'];
  return (opts.excludeBooks ?? Zotero.Prefs.get('zotseek.excludeBooks', true) ?? true) ? ['book'] : [];
}

interface ItemBatchEntry {
  item: any | null;
  failed: boolean;
}

/**
 * Resolve items in one Zotero round trip while retaining per-id failure
 * semantics.  The scalar fallback is only used when the batch API rejects;
 * normal reads therefore avoid an N-round-trip loop without turning a batch
 * failure into a result-wide failure.
 */
async function getItemsBatch(ids: Array<number | undefined>): Promise<Map<number, ItemBatchEntry>> {
  const uniqueIds = [...new Set(ids.filter((id): id is number => id !== undefined && Number.isFinite(id)))];
  const entries = new Map<number, ItemBatchEntry>();
  uniqueIds.forEach(id => entries.set(id, { item: null, failed: false }));
  if (uniqueIds.length === 0) return entries;

  try {
    const resolved = await Zotero.Items.getAsync(uniqueIds);
    const items = Array.isArray(resolved) ? resolved : (resolved ? [resolved] : []);
    const requested = new Set(uniqueIds);
    items.forEach((item: any, index: number) => {
      if (!item) return;
      const itemId = Number(item.id);
      // Zotero normally returns item objects with ids.  The positional
      // fallback keeps mocks and older runtimes usable when an id is absent.
      const mappedId = requested.has(itemId)
        ? itemId
        : (items.length === uniqueIds.length ? uniqueIds[index] : undefined);
      if (mappedId !== undefined) entries.set(mappedId, { item, failed: false });
    });
    return entries;
  } catch {
    await Promise.all(uniqueIds.map(async id => {
      try {
        const resolved = await Zotero.Items.getAsync(id);
        const item = Array.isArray(resolved) ? (resolved[0] ?? null) : (resolved ?? null);
        entries.set(id, { item, failed: false });
      } catch {
        entries.set(id, { item: null, failed: true });
      }
    }));
    return entries;
  }
}

interface QuickSearchMatch {
  item: any;
  matchedItem: any;
  isNoteMatch: boolean;
}

async function getQuickSearchMatches(
  itemIds: number[], limit: number, excludedTypesBeforeLimit: readonly string[],
): Promise<QuickSearchMatch[]> {
  const matches: QuickSearchMatch[] = [];
  for (let offset = 0; offset < itemIds.length && matches.length < limit; offset += limit) {
    const ids = itemIds.slice(offset, offset + limit);
    const matchedItems = await getItemsBatch(ids);
    const noteParents = new Map<number, number>();
    for (const id of ids) {
      try {
        const item = matchedItems.get(id)?.item;
        if (item?.isNote?.()) noteParents.set(id, Number(item.parentID));
      } catch {
        matchedItems.delete(id);
      }
    }
    const parents = await getItemsBatch([...noteParents.values()].filter(id => id > 0));
    for (const id of ids) {
      try {
        const matchedItem = matchedItems.get(id)?.item;
        if (!matchedItem) continue;
        const parentId = noteParents.get(id);
        const isNoteMatch = parentId !== undefined;
        const item = isNoteMatch ? parents.get(parentId)?.item : matchedItem;
        if (!item || (isNoteMatch && !item.isRegularItem?.())) continue;
        if (excludedTypesBeforeLimit.includes(item.itemType)) continue;
        matches.push({ item, matchedItem, isNoteMatch });
        if (matches.length === limit) break;
      } catch {
        // Skip unreadable matches without affecting the remaining candidates.
      }
    }
    // Zotero's item-type condition sees Notes, not their parent. Refill an
    // explicit exclusion after resolving parents so excluded Notes use no slots.
    if (excludedTypesBeforeLimit.length === 0) break;
  }
  return matches;
}

/**
 * Hybrid Search Engine
 * Combines semantic and keyword search using Reciprocal Rank Fusion
 */
export class HybridSearchEngine {
  private logger: Logger;
  private semanticSearch: SearchEngine;

  constructor(semanticSearchEngine: SearchEngine) {
    this.logger = new Logger('HybridSearch');
    this.semanticSearch = semanticSearchEngine;
  }

  /**
   * Perform hybrid search combining semantic and keyword results
   */
  search(query: string, options: HybridSearchOptions = {}): Promise<HybridSearchResult[]> {
    return trackSearch(() => this.runSearch(query, options));
  }

  private async runSearch(query: string, options: HybridSearchOptions): Promise<HybridSearchResult[]> {
    const opts = { ...DEFAULT_OPTIONS, ...options };

    this.logger.info('Hybrid search started');

    // Handle mode overrides
    if (opts.mode === 'semantic') {
      return this.semanticOnlySearch(query, opts);
    } else if (opts.mode === 'keyword') {
      return this.keywordOnlySearch(query, opts);
    }

    const indexingMode = this.resolveIndexingMode(opts.indexingMode);
    const policy = opts.returnAllChunks
      ? resolveProductHybridPolicy(indexingMode, 'hybrid') : 'identity-bounded-paper';
    this.logger.info(`Product hybrid policy: ${policy} (indexingMode=${indexingMode})`);

    const identityOutcome = await this.identityNavigationSearch(query, opts);
    // A confirmed identity query never falls through to content retrieval just
    // because live structured filters removed every matched item.
    if (identityOutcome.matched) return identityOutcome.results;

    // The calibrated paper contract is global within the selected indexing
    // mode. Passage mode keeps its existing independent location semantics.
    if (!opts.returnAllChunks) {
      const sources: TextSourceType[] | undefined = indexingMode === 'abstract'
        ? ['summary', 'abstract', 'title_only']
        : indexingMode === 'notes' ? METADATA_NOTE_SOURCES : undefined;
      return this.fixedHybridSearch(query, {
        ...opts, semanticTextSources: sources, keywordTextSources: sources,
      });
    }

    if (policy === 'abstract-identity-semantic') {
      return this.semanticOnlySearch(query, opts);
    }
    if (policy === 'notes-identity-h1') {
      return this.fixedHybridSearch(query, {
        ...opts,
        semanticTextSources: METADATA_NOTE_SOURCES,
        keywordTextSources: METADATA_NOTE_SOURCES,
      });
    }
    if (policy === 'full-identity-notes2-pdf') {
      return this.fullSourceAwareSearch(query, opts);
    }

    return this.fixedHybridSearch(query, opts);
  }

  private resolveIndexingMode(override?: ProductIndexingMode): ProductIndexingMode {
    if (override) return normalizeProductIndexingMode(override);
    try {
      return normalizeProductIndexingMode(Zotero.Prefs.get('zotseek.indexingMode', true));
    } catch {
      return DEFAULT_INDEXING_MODE;
    }
  }

  private addCollectionScope(search: any, opts: ResolvedHybridSearchOptions): void {
    if (!opts.collectionId) return;
    search.addCondition('collectionID', 'is', opts.collectionId.toString());
    if (opts.includeSubcollections) search.addCondition('recursive', 'true');
  }

  private applyPostFilter(
    results: HybridSearchResult[],
    opts: ResolvedHybridSearchOptions,
  ): HybridSearchResult[] {
    return opts.postFilter ? results.filter(opts.postFilter) : results;
  }

  /** Paper MaxSim plus a fixed, bounded K50 bonus; no source slots. */
  private async fixedHybridSearch(
    query: string,
    opts: ResolvedHybridSearchOptions,
    populateMetadata = true,
  ): Promise<HybridSearchResult[]> {
    const [semanticPass, keywordResults] = await Promise.all([
      this.semanticSearchQueryWithScores(query, opts),
      this.keywordSearchQuery(query, opts, !opts.returnAllChunks),
    ]);
    const semanticResults = semanticPass.results;

    this.logger.info(`Got ${semanticResults.length} semantic, ${keywordResults.length} keyword results`);

    const fusedResults = opts.returnAllChunks
      ? this.reciprocalRankFusion(semanticResults, keywordResults, opts)
      : this.boundedLexicalBonusFusion(
        semanticResults,
        semanticPass.scores,
        keywordResults,
        opts,
      );

    // Structured HTTP filters inspect the complete bounded S/K candidate
    // union. Ranking is already fixed; filtering only determines which entries
    // reach the final result window.
    const selected = this.applyPostFilter(fusedResults, opts).slice(0, opts.finalTopK);

    // Populate metadata for top results
    if (populateMetadata) {
      // K-only candidates have a true semantic winner outside S50. Hydrate
      // that winner, never attach its page to a different lexical snippet.
      const missing = selected
        .filter(result => result.semanticRank === null && result.semanticScore !== null)
        .map(result => semanticPass.scores.get(stableRankingKey(result)))
        .filter((entry): entry is NonNullable<typeof entry> => !!entry)
        .map(entry => ({ ...entry, chunkIndex: entry.matchedChunkIndex }));
      if (missing.length) {
        await this.semanticSearch.populateChunkText(missing);
        const hydrated = new Map(missing.map(entry => [stableRankingKey(entry), entry as SearchResult]));
        for (const result of selected) {
          const entry = hydrated.get(stableRankingKey(result));
          if (!entry) continue;
          result.chunkText = entry.chunkText;
          result.sectionPaths = entry.sectionPaths;
          result.pdfAttachmentKey = entry.pdfAttachmentKey;
        }
      }
      await this.populateItemMetadata(selected);
    }

    return selected;
  }

  /** Full product default: rank Notes and PDF candidates under one score contract. */
  private async fullSourceAwareSearch(
    query: string,
    opts: ResolvedHybridSearchOptions,
  ): Promise<HybridSearchResult[]> {
    const specialistTopK = Math.max(opts.finalTopK, opts.semanticTopK, opts.keywordTopK);
    const notesOpts: ResolvedHybridSearchOptions = {
      ...opts,
      finalTopK: specialistTopK,
      semanticTextSources: METADATA_NOTE_SOURCES,
      keywordTextSources: METADATA_NOTE_SOURCES,
    };
    const semanticPartitions: SearchPartitionOptions[] = [
      {
        key: 'notes',
        topK: opts.returnAllChunks ? opts.semanticTopK * 3 : opts.semanticTopK,
        textSources: METADATA_NOTE_SOURCES,
      },
      {
        key: 'pdf',
        topK: opts.returnAllChunks ? specialistTopK * 3 : specialistTopK,
        textSources: PDF_SOURCES,
      },
    ];
    const [semanticPass, keywordResults] = await Promise.all([
      this.semanticSearchPartitionsWithScoresQuery(query, semanticPartitions, opts),
      this.keywordSearchQuery(query, notesOpts),
    ]);

    const notesSemantic = semanticPass.resultsByPartition.get('notes') ?? [];
    const pdfSemantic = semanticPass.resultsByPartition.get('pdf') ?? [];
    this.logger.info(`Got ${notesSemantic.length} semantic, ${keywordResults.length} keyword results`);

    const notesResults = this.boundedLexicalBonusFusion(
      notesSemantic,
      semanticPass.scoresByPartition.get('notes') ?? new Map(),
      keywordResults,
      notesOpts,
    ).slice(0, specialistTopK);
    const pdfResults = this.semanticHitsToHybrid(pdfSemantic)
      .slice(0, specialistTopK);

    const taggedNotes = notesResults.map(result => ({ ...result, policyChannel: 'notes' as const }));
    const taggedPdf = pdfResults.map(result => ({ ...result, policyChannel: 'pdf' as const }));
    const candidates = this.mergeFullHybridCandidates(
      taggedNotes,
      taggedPdf,
      taggedNotes.length + taggedPdf.length,
      opts.returnAllChunks,
    );

    const allocated = this.applyPostFilter(candidates, opts).slice(0, opts.finalTopK);
    await this.populateItemMetadata(allocated);
    return allocated;
  }

  /**
   * Metadata-only navigation. Exact identity and author collections return
   * directly, so author/title lookup does not depend on Note/PDF contents.
   */
  private async identityNavigationSearch(
    query: string,
    opts: ResolvedHybridSearchOptions,
  ): Promise<IdentityNavigationOutcome> {
    const totalStartedAt = Date.now();
    const excludedTypes = excludedBookTypes(opts);
    const buildMetrics = { searchMs: 0, metadataLoadMs: 0, filterMs: 0, itemIds: 0 };
    const cacheStartedAt = Date.now();
    const cached = await metadataIdentityCache.getOrBuild({
      libraryId: opts.libraryId,
      collectionId: opts.collectionId,
      includeSubcollections: opts.includeSubcollections,
      candidateFilterKey: opts.candidateFilterKey,
      excludeBooks: excludedTypes.length > 0,
      excludeBookSections: opts.excludeBooks === true,
    }, maxBytes => this.buildMetadataIdentitySnapshot(
      opts,
      excludedTypes,
      maxBytes,
      buildMetrics,
    ));
    const cacheMs = Date.now() - cacheStartedAt;

    if (cached.snapshot) {
      try {
        const scopedCandidates = this.filterIdentityCandidates(cached.snapshot.candidates, opts);
        const analysis = analyzeMetadataIdentity(query, scopedCandidates);
        if (analysis.hasPotentialMatch) {
          // The legacy path first asks Zotero for query-specific candidates.
          // A whole-scope snapshot can safely prove that no candidate could
          // match, but it cannot reproduce every Zotero quick-search edge
          // (punctuation, tokenization, ambiguity). Validate all potential
          // identity hits through the legacy gate to preserve exact behavior.
          this.logger.debug(
            `Identity cache found a potential match; validating with Zotero Search ` +
            `(state=${cached.state} cache=${cacheMs}ms)`
          );
          return this.legacyIdentityNavigationSearch(query, opts, totalStartedAt, cacheMs);
        }
        return await this.classifyIdentityCandidates(
          query,
          opts,
          scopedCandidates,
          {
            path: `cache-${cached.state}`,
            totalStartedAt,
            cacheMs,
            searchMs: buildMetrics.searchMs,
            metadataLoadMs: buildMetrics.metadataLoadMs,
            filterMs: buildMetrics.filterMs,
            itemIds: buildMetrics.itemIds || scopedCandidates.length,
            estimatedBytes: cached.snapshot.estimatedBytes,
          },
          analysis.match,
        );
      } catch (error) {
        this.logger.debug(`Cached identity classification failed; using Zotero Search: ${error}`);
      }
    }

    this.logger.debug(
      `Identity cache fallback: reason=${cached.reason || 'classification-error'} cache=${cacheMs}ms`
    );
    return this.legacyIdentityNavigationSearch(query, opts, totalStartedAt, cacheMs);
  }

  private async buildMetadataIdentitySnapshot(
    opts: ResolvedHybridSearchOptions,
    excludedTypes: readonly string[],
    maxBytes: number,
    metrics: { searchMs: number; metadataLoadMs: number; filterMs: number; itemIds: number },
  ): Promise<MetadataIdentitySnapshotCandidate[]> {
    const search = new Zotero.Search();
    if (opts.libraryId !== undefined) search.libraryID = opts.libraryId;
    this.addCollectionScope(search, opts);
    search.addCondition('itemType', 'isNot', 'attachment');
    search.addCondition('itemType', 'isNot', 'note');

    const searchStartedAt = Date.now();
    const itemIds = await search.search();
    metrics.searchMs = Date.now() - searchStartedAt;
    metrics.itemIds = itemIds.length;

    const candidates: MetadataIdentitySnapshotCandidate[] = [];
    let estimatedBytes = 0;
    // Zotero may return partially loaded Items when one large result set is
    // sliced into follow-up getAsync calls. Resolving the complete scope in one
    // call preserves Zotero's bulk-loading contract; only compact plain data is
    // retained after this method returns.
    const metadataLoadStartedAt = Date.now();
    const resolvedItems = await Zotero.Items.getAsync(itemIds);
    metrics.metadataLoadMs = Date.now() - metadataLoadStartedAt;

    const filterStartedAt = Date.now();
    for (const item of (Array.isArray(resolvedItems) ? resolvedItems : [resolvedItems])) {
      if (!item?.isRegularItem?.()) continue;
      if (excludedTypes.includes(item.itemType)) continue;
      const stable = identityFromItem(item);
      // An incomplete stable identity would make a cached result lossy; abort
      // the whole publication and let the legacy query-specific path decide.
      if (!stable) throw new Error(`stable identity unavailable for item ${item.id}`);
      if (opts.candidateFilter && !opts.candidateFilter({
        libraryKey: stable.libraryKey,
        itemKey: stable.itemKey,
        itemId: item.id,
      })) continue;
      const date = String(item.getField('date') || '');
      const candidate: MetadataIdentitySnapshotCandidate = {
        id: String(item.id),
        itemId: item.id,
        libraryKey: stable.libraryKey,
        itemKey: stable.itemKey,
        title: String(item.getField('title') || ''),
        doi: String(item.getField('DOI') || ''),
        year: date.match(/\b\d{4}\b/)?.[0],
        creators: (item.getCreators?.() || []).map((creator: any) => ({
          firstName: creator.firstName,
          lastName: creator.lastName,
          name: creator.name,
        })),
      };
      estimatedBytes += estimateMetadataIdentityCandidateBytes(candidate);
      if (estimatedBytes > maxBytes) {
        throw new Error(`metadata identity cache exceeds ${maxBytes} bytes`);
      }
      candidates.push(candidate);
    }
    metrics.filterMs = Date.now() - filterStartedAt;
    return candidates;
  }

  private async legacyIdentityNavigationSearch(
    query: string,
    opts: ResolvedHybridSearchOptions,
    totalStartedAt = Date.now(),
    cacheMs = 0,
  ): Promise<IdentityNavigationOutcome> {
    let searchMs = 0;
    let metadataLoadMs = 0;
    let candidateFilterMs = 0;
    let itemIdCount = 0;
    try {
      const search = new Zotero.Search();
      if (opts.libraryId !== undefined) search.libraryID = opts.libraryId;
      this.addCollectionScope(search, opts);
      const doiQuery = /(?:^|doi(?:\.org)?[/:\s])10\.\d{4,9}\//i.test(query);
      search.addCondition(
        doiQuery ? 'quicksearch-everything' : 'quicksearch-titleCreatorYear',
        'contains',
        query,
      );
      search.addCondition('itemType', 'isNot', 'attachment');
      search.addCondition('itemType', 'isNot', 'note');
      const searchStartedAt = Date.now();
      const itemIds = await search.search().catch(() => []);
      searchMs = Date.now() - searchStartedAt;
      itemIdCount = itemIds.length;
      const excludedTypes = excludedBookTypes(opts);
      const candidates: IdentityNavigationCandidate[] = [];
      // Identity and author-set semantics require the complete metadata match
      // set. Bulk resolution avoids an N-round-trip loop and lets the final
      // author collection be sorted deterministically instead of depending on
      // Zotero Search's unspecified result order.
      const metadataLoadStartedAt = Date.now();
      const resolvedItems = itemIds.length > 0
        ? await Zotero.Items.getAsync(itemIds)
        : [];
      metadataLoadMs = Date.now() - metadataLoadStartedAt;
      const candidateFilterStartedAt = Date.now();
      for (const item of (Array.isArray(resolvedItems) ? resolvedItems : [resolvedItems])) {
        if (!item?.isRegularItem?.()) continue;
        if (excludedTypes.includes(item.itemType)) continue;
        const date = String(item.getField('date') || '');
        const stable = identityFromItem(item);
        candidates.push({
          id: String(item.id),
          itemId: item.id,
          itemKey: item.key || '',
          libraryKey: stable?.libraryKey,
          title: String(item.getField('title') || ''),
          doi: String(item.getField('DOI') || ''),
          year: date.match(/\b\d{4}\b/)?.[0],
          creators: (item.getCreators?.() || []).map((creator: any) => ({
            firstName: creator.firstName,
            lastName: creator.lastName,
            name: creator.name,
          })),
        });
      }
      candidateFilterMs = Date.now() - candidateFilterStartedAt;
      return this.classifyIdentityCandidates(query, opts, candidates, {
        path: 'legacy',
        totalStartedAt,
        cacheMs,
        searchMs,
        metadataLoadMs,
        filterMs: candidateFilterMs,
        itemIds: itemIdCount,
      });
    } catch (error) {
      this.logger.debug(
        `Identity navigation abstained after metadata error: ${error}; ` +
        `path=legacy itemIds=${itemIdCount} search=${searchMs}ms ` +
        `metadata=${metadataLoadMs}ms filter=${candidateFilterMs}ms ` +
        `cache=${cacheMs}ms total=${Date.now() - totalStartedAt}ms`
      );
      return { matched: false, results: [] };
    }
  }

  private async classifyIdentityCandidates<T extends IdentityNavigationCandidate>(
    query: string,
    opts: ResolvedHybridSearchOptions,
    candidates: T[],
    timing: {
      path: string;
      totalStartedAt: number;
      cacheMs: number;
      searchMs: number;
      metadataLoadMs: number;
      filterMs: number;
      itemIds: number;
      estimatedBytes?: number;
    },
    precomputedMatch?: ReturnType<typeof classifyMetadataIdentity<T>>,
  ): Promise<IdentityNavigationOutcome> {
    candidates = this.filterIdentityCandidates(candidates, opts);
    const classifyStartedAt = Date.now();
    const match = precomputedMatch === undefined
      ? classifyMetadataIdentity(query, candidates)
      : precomputedMatch;
    const classifyMs = Date.now() - classifyStartedAt;
    const memory = timing.estimatedBytes === undefined ? '' : ` bytes=${timing.estimatedBytes}`;
    if (!match) {
      this.logger.debug(
        `Identity prepass: path=${timing.path} match=none itemIds=${timing.itemIds} ` +
        `candidates=${candidates.length}${memory} cache=${timing.cacheMs}ms ` +
        `search=${timing.searchMs}ms metadata=${timing.metadataLoadMs}ms ` +
        `filter=${timing.filterMs}ms classify=${classifyMs}ms ` +
        `total=${Date.now() - timing.totalStartedAt}ms`
      );
      return { matched: false, results: [] };
    }

    const resultStartedAt = Date.now();
    const matchedCandidates = [...match.candidates];
    const candidateIdentity = (candidate: T) => candidate.libraryKey && candidate.itemKey
      ? `${candidate.libraryKey}|${candidate.itemKey}`
      : `local:${candidate.itemId}`;
    if (match.kind === 'author-set' || match.kind === 'author-year-set') {
      matchedCandidates.sort((left, right) =>
        String(right.year ?? '').localeCompare(String(left.year ?? '')) ||
        left.title.localeCompare(right.title) ||
        candidateIdentity(left).localeCompare(candidateIdentity(right)));
    } else {
      matchedCandidates.sort((left, right) =>
        candidateIdentity(left).localeCompare(candidateIdentity(right)));
    }
    const results = matchedCandidates.map((candidate, index) => ({
      libraryKey: candidate.libraryKey,
      itemId: candidate.itemId,
      itemKey: candidate.itemKey,
      title: candidate.title || 'Untitled',
      creators: '',
      year: Number(candidate.year || 0),
      semanticScore: null,
      keywordScore: 1,
      bm25Score: null,
      rrfScore: 1 / (opts.rrfK + index + 1),
      semanticRank: null,
      keywordRank: index + 1,
      source: 'keyword' as const,
      policyChannel: 'identity' as const,
      textSource: 'summary' as TextSourceType,
    }));
    const selected = this.applyPostFilter(results, opts).slice(0, opts.finalTopK);
    await this.populateItemMetadata(selected);
    this.logger.info(
      `Identity navigation: path=${timing.path} match=${match.kind} results=${selected.length} ` +
      `itemIds=${timing.itemIds} candidates=${candidates.length}${memory} ` +
      `cache=${timing.cacheMs}ms search=${timing.searchMs}ms metadata=${timing.metadataLoadMs}ms ` +
      `filter=${timing.filterMs}ms classify=${classifyMs}ms ` +
      `finalize=${Date.now() - resultStartedAt}ms ` +
      `total=${Date.now() - timing.totalStartedAt}ms`
    );
    return { matched: true, results: selected };
  }

  private filterIdentityCandidates<T extends IdentityNavigationCandidate>(
    candidates: T[],
    opts: ResolvedHybridSearchOptions,
  ): T[] {
    if (!opts.candidateFilter) return candidates;
    return candidates.filter(candidate => !!candidate.libraryKey && !!candidate.itemKey &&
      opts.candidateFilter!({
        libraryKey: candidate.libraryKey,
        itemKey: candidate.itemKey,
        itemId: candidate.itemId,
      }));
  }

  /**
   * Semantic-only search (converts to HybridSearchResult format)
   */
  private async semanticOnlySearch(
    query: string,
    opts: ResolvedHybridSearchOptions,
    populateMetadata = true,
  ): Promise<HybridSearchResult[]> {
    const results = await this.semanticSearchQuery(query, opts);
    const hybridResults = this.semanticHitsToHybrid(results);
    const selected = this.applyPostFilter(hybridResults, opts).slice(0, opts.finalTopK);

    if (populateMetadata) {
      await this.populateItemMetadata(selected);
    }
    return selected;
  }

  private semanticHitsToHybrid(results: SemanticSearchHit[]): HybridSearchResult[] {
    return results.map((r, index) => ({
      itemId: r.itemId,
      libraryKey: r.libraryKey,
      itemKey: r.itemKey,
      title: '',
      creators: '',
      year: 0,
      semanticScore: r.score,
      keywordScore: null,
      bm25Score: null,
      rrfScore: r.score,
      semanticRank: index + 1,
      keywordRank: null,
      source: 'semantic' as const,
      textSource: r.textSource,
      chunkIndex: r.chunkIndex,
      chunkText: r.chunkText,
      sectionPaths: r.sectionPaths,
      pdfAttachmentKey: r.pdfAttachmentKey,
      pageNumber: r.pageNumber,
      paragraphIndex: r.paragraphIndex,
    }));
  }

  /**
   * Keyword-only search (converts to HybridSearchResult format)
   */
  private async keywordOnlySearch(
    query: string,
    opts: ResolvedHybridSearchOptions
  ): Promise<HybridSearchResult[]> {
    const indexingMode = this.resolveIndexingMode(opts.indexingMode);
    const keywordTextSources = opts.keywordTextSources ?? (indexingMode === 'abstract'
      ? ['summary', 'abstract', 'title_only'] as TextSourceType[]
      : indexingMode === 'notes' ? METADATA_NOTE_SOURCES : undefined);
    // Share the validated Q/L rank fusion, including eligibility before top-K.
    // Keyword never calls the semantic embedding/scoring path.
    const results = await this.keywordSearchQuery(query, { ...opts, keywordTextSources }, true);
    const displayScale = results[0]?.score || 1;

    const hybridResults: HybridSearchResult[] = results.map((r, index) => ({
      itemId: r.itemId,
      libraryKey: r.libraryKey,
      itemKey: r.itemKey || '',
      title: '',
      creators: '',
      year: 0,
      semanticScore: null,
      keywordScore: r.score / displayScale, // Relative UI relevance, not confidence.
      bm25Score: r.bm25Score ?? null,
      rrfScore: r.score, // Preserve the actual Q/L RRF score for ranking and APIs.
      ...(r.itemStatus ? { itemStatus: r.itemStatus } : {}),
      semanticRank: null,
      keywordRank: index + 1,
      source: 'keyword' as const,
      textSource: r.textSource,
      chunkText: r.chunkText,
      sectionPaths: r.sectionPaths,
      pdfAttachmentKey: r.pdfAttachmentKey,
    }));

    const selected = this.applyPostFilter(hybridResults, opts).slice(0, opts.finalTopK);
    await this.populateItemMetadata(selected);
    return selected;
  }

  /**
   * Semantic search using embeddings
   */
  private async semanticSearchQueryWithScores(
    query: string,
    opts: ResolvedHybridSearchOptions
  ): Promise<SemanticSearchPassResult> {
    try {
      if (!this.semanticSearch.isReady()) {
        await this.semanticSearch.init();
      }

      const pass = await this.semanticSearch.searchPartitionsWithScores(query, [{
        key: 'default',
        topK: opts.returnAllChunks ? opts.semanticTopK * 3 : opts.semanticTopK,
        textSources: opts.semanticTextSources,
      }], {
        minSimilarity: opts.minSimilarity,
        libraryId: opts.libraryId,
        returnAllChunks: opts.returnAllChunks,
        candidateFilter: this.candidateEligibility(opts),
      });
      return {
        results: await this.filterAndMapSemanticResults(
          pass.resultsByPartition.get('default') ?? [], opts,
        ),
        scores: pass.scoresByPartition.get('default') ?? new Map(),
      };
    } catch (error) {
      if ((error as any)?.code === 'SERVER_MODEL_NOT_READY') throw error;
      if (isCloudDisclosureRequired(error)) opts.onCloudDisclosureFallback?.();
      this.logger.error('Semantic search with score table failed:', error);
      return { results: [], scores: new Map() };
    }
  }

  private async semanticSearchQuery(
    query: string,
    opts: ResolvedHybridSearchOptions
  ): Promise<SemanticSearchHit[]> {
    try {
      // Initialize search engine if needed
      if (!this.semanticSearch.isReady()) {
        await this.semanticSearch.init();
      }

      const results = await this.semanticSearch.search(query, {
        topK: opts.returnAllChunks ? opts.semanticTopK * 3 : opts.semanticTopK, // Get more chunks when returning all
        minSimilarity: opts.minSimilarity,
        libraryId: opts.libraryId,
        textSources: opts.semanticTextSources,
        returnAllChunks: opts.returnAllChunks,
        candidateFilter: this.scopedCandidateEligibility(opts),
      });

      return this.filterAndMapSemanticResults(results, opts);
    } catch (error) {
      // Some hybrid passage policies run only this channel, so there is no keyword fallback here.
      if ((error as any)?.code === 'SERVER_MODEL_NOT_READY' ||
          (opts.onCloudDisclosureFallback && isCloudDisclosureRequired(error))) throw error;
      this.logger.error('Semantic search failed:', error);
      return [];
    }
  }

  /** Full-mode semantic specialists share vector work and retain their score tables. */
  private async semanticSearchPartitionsWithScoresQuery(
    query: string,
    partitions: SearchPartitionOptions[],
    opts: ResolvedHybridSearchOptions,
  ): Promise<SemanticPartitionPassResult> {
    try {
      if (!this.semanticSearch.isReady()) {
        await this.semanticSearch.init();
      }
      const pass = await this.semanticSearch.searchPartitionsWithScores(query, partitions, {
        minSimilarity: opts.minSimilarity,
        libraryId: opts.libraryId,
        returnAllChunks: opts.returnAllChunks,
        candidateFilter: this.scopedCandidateEligibility(opts),
      });
      const mappedEntries = await Promise.all(partitions.map(async partition => [
        partition.key,
        await this.filterAndMapSemanticResults(
          pass.resultsByPartition.get(partition.key) ?? [], opts,
        ),
      ] as const));
      return {
        resultsByPartition: new Map(mappedEntries),
        scoresByPartition: pass.scoresByPartition,
      };
    } catch (error) {
      if ((error as any)?.code === 'SERVER_MODEL_NOT_READY') throw error;
      if (isCloudDisclosureRequired(error)) opts.onCloudDisclosureFallback?.();
      this.logger.error('Partitioned semantic search with score tables failed:', error);
      return {
        resultsByPartition: new Map(partitions.map(partition => [partition.key, []])),
        scoresByPartition: new Map(partitions.map(partition => [partition.key, new Map()])),
      };
    }
  }

  private async filterAndMapSemanticResults(
    results: SearchResult[], opts: ResolvedHybridSearchOptions,
  ): Promise<SemanticSearchHit[]> {
    // Hybrid search needs a local item for keyword merging and navigation.
    let filteredResults = results.filter(
      (r): r is SearchResult & { itemId: number } => r.itemId !== undefined
    );

    const excludedTypes = excludedBookTypes(opts);
    if (excludedTypes.length > 0) {
      const itemsById = await getItemsBatch(filteredResults.map(r => r.itemId));
      const kept: typeof filteredResults = [];
      for (const r of filteredResults) {
        const entry = itemsById.get(r.itemId);
        // Only a request without an explicit exclusion retains legacy fail-open behavior.
        if (entry?.failed && opts.excludeBooks !== true) kept.push(r);
        else if (entry?.item && !excludedTypes.includes(entry.item.itemType)) kept.push(r);
      }
      filteredResults = kept;
    }

    return filteredResults.map((r) => ({
      itemId: r.itemId,
      libraryKey: r.libraryKey,
      itemKey: r.itemKey,
      score: r.similarity,
      textSource: r.textSource,
      chunkIndex: r.chunkIndex ?? r.matchedChunkIndex,
      chunkText: r.chunkText,
      sectionPaths: r.sectionPaths,
      pdfAttachmentKey: r.pdfAttachmentKey,
      pageNumber: r.pageNumber,
      paragraphIndex: r.paragraphIndex,
    }));
  }

  /** Cache live eligibility once per identity for this query, not per chunk. */
  private candidateEligibility(opts: ResolvedHybridSearchOptions) {
    const answers = new Map<string, boolean>();
    const excludedTypes = excludedBookTypes(opts);
    return (identity: { libraryKey: string; itemKey: string; itemId?: number }): boolean => {
      const key = stableRankingKey(identity);
      if (answers.has(key)) return answers.get(key)!;
      // Missing snapshot identities remain explicit item_not_found hits. They
      // cannot prove collection membership and must not leak into that scope.
      const item = identity.itemId && identity.itemId > 0
        ? Zotero.Items.get(identity.itemId) : undefined;
      const liveIdentity = identityFromItem(item);
      const missing = !item || item.deleted || !liveIdentity || stableRankingKey(liveIdentity) !== key;
      const customEligible = !opts.candidateFilter || opts.candidateFilter(identity);
      const collectionEligible = !opts.collectionId ? true : opts.candidateFilter
        ? customEligible
        : !!Zotero.Collections.get(opts.collectionId)?.hasItem(item?.id);
      const eligible = missing ? opts.excludeBooks !== true && !opts.collectionId && !opts.candidateFilter :
        !!item.isRegularItem?.() && !excludedTypes.includes(item.itemType) &&
        (opts.libraryId === undefined || item.libraryID === opts.libraryId) &&
        collectionEligible && customEligible;
      answers.set(key, eligible);
      return eligible;
    };
  }

  /** Preserve unscoped legacy mode behavior while enforcing explicit scopes before top-K. */
  private scopedCandidateEligibility(opts: ResolvedHybridSearchOptions) {
    return opts.collectionId || opts.candidateFilter || opts.excludeBooks === true
      ? this.candidateEligibility(opts)
      : undefined;
  }

  private fuseKeywordChannels(
    quick: KeywordSearchHit[], lexical: KeywordSearchHit[], limit: number,
  ): KeywordSearchHit[] {
    const scores = new Map<string, KeywordSearchHit>();
    for (const channel of [quick, lexical]) {
      channel.slice(0, limit).forEach((hit, index) => {
        const key = stableRankingKey(hit);
        const score = (scores.get(key)?.score ?? 0) + 0.5 / (10 + index + 1);
        // Lexical evidence carries the indexed passage and wins representation.
        scores.set(key, { ...hit, score });
      });
    }
    return [...scores.values()].sort((a, b) => b.score - a.score ||
      stableRankingKey(a).localeCompare(stableRankingKey(b))).slice(0, limit);
  }

  /**
   * Keyword search using Zotero's built-in search
   *
   * Zotero's quicksearch doesn't rank by relevance, so we add our own scoring:
   * - Title contains query terms → higher score
   * - Year matches query year → bonus
   * - Author matches query pattern → bonus
   */
  private async keywordSearchQuery(
    query: string,
    opts: ResolvedHybridSearchOptions,
    fuseChannels = false,
  ): Promise<KeywordSearchHit[]> {
    try {
      const eligibility = fuseChannels ? this.candidateEligibility(opts) : this.scopedCandidateEligibility(opts);
      // Search ZotSeek's own stored chunks as well as Zotero metadata. This is
      // the reliable path for exact text inside child notes, because Zotero's
      // quicksearch does not consistently promote a matching note to its parent.
      const indexedTextPromise = this.semanticSearch.searchIndexedText(query, {
        topK: opts.keywordTopK,
        libraryId: opts.libraryId,
        textSources: opts.keywordTextSources,
        candidateFilter: eligibility,
      }).catch((error: any) => {
        this.logger.debug(`Indexed text search failed: ${error?.message || error}`);
        return [];
      });

      // Use Zotero's quick search
      const search = new Zotero.Search();
      if (opts.libraryId !== undefined) search.libraryID = opts.libraryId;

      // Add collection constraint if specified
      this.addCollectionScope(search, opts);

      // Quick search searches title, creators, year, tags, etc.
      // This is the same search used in Zotero's search bar
      search.addCondition(
        !fuseChannels && opts.keywordTextSources ? 'quicksearch-titleCreatorYear' : 'quicksearch-everything',
        'contains',
        query,
      );

      // Attachments are not standalone search results. Notes are deliberately
      // included and mapped to their parent bibliographic item below.
      search.addCondition('itemType', 'isNot', 'attachment');

      const excludedTypes = excludedBookTypes(opts);
      for (const itemType of excludedTypes) {
        search.addCondition('itemType', 'isNot', itemType);
      }

      const itemIds = await search.search().catch((error: any) => {
        this.logger.debug(`Zotero keyword search failed: ${error?.message || error}`);
        return [];
      });

      // Extract query components for scoring
      const queryLower = query.toLowerCase();
      const queryTerms = queryLower.split(/\s+/).filter(t => t.length > 1);
      const queryYearMatch = query.match(/\b(19|20)\d{2}\b/);
      const queryYear = queryYearMatch ? queryYearMatch[0] : null;

      // Score each result based on match quality
      const scoredResults = new Map<string, KeywordSearchHit>();

      const quickMatches = await getQuickSearchMatches(
        itemIds, opts.keywordTopK * 2, opts.excludeBooks === true ? excludedTypes : [],
      );
      for (const { item, matchedItem, isNoteMatch } of quickMatches) {
        try {
          if (excludedTypes.includes(item.itemType)) continue;

          if (eligibility && !eligibility({ ...identityFromItem(item)!, itemId: item.id })) continue;

          const noteText = isNoteMatch
            ? noteHTMLToStructuredText(matchedItem.getNote?.() || '').filteredText : '';
          let score = 0.5; // Base score

          // Title matching
          const title = (item.getField('title') || '').toLowerCase();
          let titleMatchCount = 0;
          for (const term of queryTerms) {
            if (title.includes(term)) {
              titleMatchCount++;
            }
          }
          // Bonus for title matches (up to 0.3)
          if (queryTerms.length > 0) {
            score += 0.3 * (titleMatchCount / queryTerms.length);
          }

          // Exact title match bonus
          if (queryTerms.length > 0 && queryTerms.every(term => title.includes(term))) {
            score += 0.15; // All query terms in title
          }

          // Child notes are returned by Zotero quicksearch as note items. Map
          // them back to the indexed parent and score against clean note text.
          // This guarantees that an exact phrase in a note is not lost merely
          // because its embedding similarity falls below the semantic cutoff.
          if (isNoteMatch && noteText) {
            const noteLower = noteText.toLowerCase();
            const matchedTerms = queryTerms.filter(term => noteLower.includes(term)).length;
            if (queryLower && noteLower.includes(queryLower)) {
              score = Math.max(score, 1.0);
            } else if (queryTerms.length > 0 && matchedTerms > 0) {
              score = Math.max(score, 0.65 + 0.3 * (matchedTerms / queryTerms.length));
            } else {
              // Zotero quicksearch saw only content filtered from our index
              // (for example Basic Information or References).
              continue;
            }
          }

          // Year matching
          if (queryYear) {
            const itemDate = item.getField('date') || '';
            if (itemDate.includes(queryYear)) {
              score += 0.15; // Year match bonus
            }
          }

          // Author matching (check if query contains author-like patterns)
          // Only check names with 3+ chars to avoid false positives like "Li" in "literature"
          const creators = item.getCreators();
          if (creators && creators.length > 0) {
            for (const creator of creators) {
              const lastName = (creator.lastName || '').toLowerCase();
              if (lastName && lastName.length >= 3 && queryLower.includes(lastName)) {
                score += 0.1; // Author match bonus
                break;
              }
            }
          }

          // Cap score at 1.0 (100%)
          score = Math.min(score, 1.0);

          const hit: KeywordSearchHit = {
            itemId: item.id,
            libraryKey: identityFromItem(item)?.libraryKey,
            itemKey: item.key,
            score,
            textSource: isNoteMatch ? 'note' : undefined,
            chunkText: isNoteMatch ? boundedTextSnippet(noteText, query) : undefined,
          };
          const previous = scoredResults.get(stableRankingKey(hit));
          // Indexed text is already a bounded production chunk and may carry
          // section paths, so it wins ties over the quicksearch fallback.
          if (!previous || hit.score >= previous.score) {
            scoredResults.set(stableRankingKey(hit), hit);
          }
        } catch (e) {
          this.logger.debug(`Could not score keyword result ${matchedItem.id}: ${e}`);
        }
      }

      // Merge exact matches from the ZotSeek index. These hits already point
      // at the parent bibliographic item and carry the matched note passage.
      const quickResults = [...scoredResults.values()].sort((a, b) => b.score - a.score ||
        stableRankingKey(a).localeCompare(stableRankingKey(b))).slice(0, opts.keywordTopK);
      if (fuseChannels) scoredResults.clear();
      const indexedMatches = await indexedTextPromise;
      const indexedItems = await getItemsBatch(
        indexedMatches
          .map(match => match.itemId)
          .filter((itemId): itemId is number => itemId !== undefined),
      );
      for (const match of indexedMatches) {
        try {
          const entry = match.itemId === undefined ? undefined : indexedItems.get(match.itemId);
          if (entry?.failed) continue;
          const item = entry?.item;
          const liveIdentity = identityFromItem(item);
          if (!item || item.deleted || (item.key && item.key !== match.itemKey) ||
              (liveIdentity && liveIdentity.libraryKey !== match.libraryKey)) {
            if (opts.excludeBooks === true) continue;
            // Preserve the stale hit as an explicit error, never as a local-ID
            // alias for a different paper. No real-time deletion index is needed.
            scoredResults.set(stableRankingKey(match), {
              ...match, itemId: undefined, itemStatus: 'item_not_found',
            });
            continue;
          }
          if (!item?.isRegularItem?.()) continue;
          if (excludedTypes.includes(item.itemType)) continue;

          if (eligibility && !eligibility({
            libraryKey: match.libraryKey,
            itemKey: match.itemKey,
            itemId: match.itemId,
          })) continue;

          const hit: KeywordSearchHit = {
            itemId: match.itemId,
            libraryKey: match.libraryKey,
            itemKey: match.itemKey,
            score: match.score,
            bm25Score: typeof match.rawScore === 'number' ? match.rawScore : null,
            textSource: match.textSource,
            chunkText: match.chunkText,
            sectionPaths: match.sectionPaths,
            pdfAttachmentKey: match.pdfAttachmentKey,
          };
          const previous = scoredResults.get(stableRankingKey(hit));
          if (!previous || hit.score > previous.score) {
            scoredResults.set(stableRankingKey(hit), hit);
          } else if (previous.bm25Score == null && hit.bm25Score != null) {
            // A Quick result may win the keyword display score while the same
            // paper still has useful BM25 evidence. Preserve that evidence
            // without changing the existing representative or its ranking.
            scoredResults.set(stableRankingKey(hit), {
              ...previous,
              bm25Score: hit.bm25Score,
            });
          }
        } catch (error) {
          this.logger.debug(`Could not merge indexed text result ${match.itemId}: ${error}`);
        }
      }

      // Sort by score descending
      const sortedResults = Array.from(scoredResults.values())
        .sort((a, b) => b.score - a.score ||
          stableRankingKey(a).localeCompare(stableRankingKey(b)));

      // Return top K with normalized scores
      return fuseChannels
        ? this.fuseKeywordChannels(quickResults, sortedResults, opts.keywordTopK)
        : sortedResults.slice(0, opts.keywordTopK);
    } catch (error) {
      this.logger.error('Keyword search failed:', error);
      return [];
    }
  }

  /**
   * Bounded lexical bonus over the independent S50/K50 union.
   * Reuses real MaxSim outside S50; a missing K50 rank contributes no bonus.
   * The 0.05 cap and rank decay are independent of legacy RRF options.
   */
  private boundedLexicalBonusFusion(
    semanticResults: SemanticSearchHit[],
    semanticScores: SemanticScoreTable,
    keywordResults: KeywordSearchHit[],
    opts: ResolvedHybridSearchOptions,
  ): HybridSearchResult[] {
    const lexicalBonusCap = 0.05;
    const useChunkKey = opts.returnAllChunks;
    const semanticMap = new Map<string, SemanticSearchHit & { rank: number }>();
    semanticResults.forEach((result, index) => {
      const baseKey = stableRankingKey(result);
      const key = useChunkKey
        ? `${baseKey}|chunk:${result.chunkIndex ?? 0}`
        : baseKey;
      if (!semanticMap.has(key)) semanticMap.set(key, { ...result, rank: index + 1 });
    });

    const keywordMap = new Map<string, KeywordSearchHit & { rank: number }>();
    keywordResults.forEach((result, index) => {
      const key = stableRankingKey(result);
      if (!keywordMap.has(key)) keywordMap.set(key, { ...result, rank: index + 1 });
    });

    const allKeys = new Set<string>([
      ...semanticMap.keys(),
      ...keywordMap.keys(),
    ]);
    const fusedResults: HybridSearchResult[] = [];

    for (const key of allKeys) {
      const semantic = semanticMap.get(key);
      const baseKey = useChunkKey ? key.replace(/\|chunk:\d+$/, '') : key;
      const scoreEntry = semanticScores.get(baseKey);
      const keyword = keywordMap.get(baseKey);
      const representative = semantic ?? keyword;
      if (!representative) continue;

      const semanticScore = scoreEntry?.similarity ?? semantic?.score ?? null;
      const lexicalBonus = keyword
        ? lexicalBonusCap * (11 / (10 + keyword.rank))
        : 0;
      const hybridScore = (semanticScore ?? 0) + lexicalBonus;
      const hasSemantic = semanticScore !== null;
      const source: 'both' | 'semantic' | 'keyword' = hasSemantic && keyword
        ? 'both'
        : hasSemantic
          ? 'semantic'
          : 'keyword';

      fusedResults.push({
        itemId: representative.itemId,
        libraryKey: representative.libraryKey,
        itemKey: representative.itemKey || '',
        title: '',
        creators: '',
        year: 0,
        semanticScore,
        keywordScore: keyword?.score ?? null,
        bm25Score: keyword?.bm25Score ?? null,
        rrfScore: hybridScore,
        semanticRank: semantic?.rank ?? null,
        keywordRank: keyword?.rank ?? null,
        source,
        ...(keyword?.itemStatus ? { itemStatus: keyword.itemStatus, itemId: undefined } : {}),
        textSource: semantic?.textSource ?? scoreEntry?.textSource ?? keyword?.textSource,
        chunkIndex: semantic?.chunkIndex ?? scoreEntry?.matchedChunkIndex,
        chunkText: semantic?.chunkText ?? (scoreEntry ? undefined : keyword?.chunkText),
        sectionPaths: semantic?.sectionPaths ?? (scoreEntry ? undefined : keyword?.sectionPaths),
        pdfAttachmentKey: semantic?.pdfAttachmentKey ?? (scoreEntry ? undefined : keyword?.pdfAttachmentKey),
        pageNumber: semantic?.pageNumber ?? scoreEntry?.pageNumber,
        paragraphIndex: semantic?.paragraphIndex ?? scoreEntry?.paragraphIndex,
      });
    }

    fusedResults.sort((a, b) => b.rrfScore - a.rrfScore ||
      stableRankingKey(a).localeCompare(stableRankingKey(b)) ||
      (a.chunkIndex ?? 0) - (b.chunkIndex ?? 0));
    return fusedResults;
  }

  private mergeFullHybridCandidates(
    notesResults: HybridSearchResult[],
    pdfResults: HybridSearchResult[],
    finalTopK: number,
    returnAllChunks: boolean,
  ): HybridSearchResult[] {
    const identity = returnAllChunks ? stablePassageKey : stableRankingKey;
    const selected = new Map<string, HybridSearchResult>();
    for (const candidate of [...notesResults, ...pdfResults]) {
      const key = identity(candidate);
      const existing = selected.get(key);
      if (!existing || candidate.rrfScore > existing.rrfScore) {
        selected.set(key, candidate);
      }
    }

    return [...selected.values()]
      .sort((a, b) => b.rrfScore - a.rrfScore ||
        stableRankingKey(a).localeCompare(stableRankingKey(b)) ||
        (a.chunkIndex ?? 0) - (b.chunkIndex ?? 0))
      .slice(0, finalTopK);
  }

  private reciprocalRankFusion(
    semanticResults: SemanticSearchHit[],
    keywordResults: KeywordSearchHit[],
    opts: ResolvedHybridSearchOptions
  ): HybridSearchResult[] {
    const k = opts.rrfK;
    const semanticWeight = opts.semanticWeight;
    const keywordWeight = 1 - semanticWeight;

    // When returnAllChunks is true, use itemId-chunkIndex as key to preserve all chunks
    // Otherwise, use just itemId (MaxSim-style aggregation)
    const useChunkKey = opts.returnAllChunks;

    // Build maps for quick lookup
    // Key is either stable paper identity or stable identity + chunk index.
    const semanticMap = new Map<string, SemanticSearchHit & { rank: number }>();
    semanticResults.forEach((r, index) => {
      const baseKey = stableRankingKey(r);
      const key = useChunkKey ? `${baseKey}|chunk:${r.chunkIndex ?? 0}` : baseKey;
      // In all-chunks mode, keep all entries; in MaxSim mode, keep only first (best) per item
      if (!semanticMap.has(key)) {
        semanticMap.set(key, { ...r, rank: index + 1 });
      }
    });

    const keywordMap = new Map<string, KeywordSearchHit & { rank: number }>();
    keywordResults.forEach((r, index) => {
      const key = stableRankingKey(r);
      if (!keywordMap.has(key)) {
        keywordMap.set(key, { ...r, rank: index + 1 });
      }
    });

    // Get all unique keys from both result sets
    const allKeys = new Set<string>([
      ...semanticMap.keys(),
      ...keywordMap.keys(),
    ]);

    // Calculate RRF score for each unique entry
    const fusedResults: HybridSearchResult[] = [];

    for (const key of allKeys) {
      const semantic = semanticMap.get(key);
      // Keyword results are paper-level, even when semantic results are passages.
      const baseKey = useChunkKey ? key.replace(/\|chunk:\d+$/, '') : key;
      const keyword = keywordMap.get(baseKey);
      const representative = semantic ?? keyword;
      if (!representative) continue;
      const itemId = representative.itemId;

      // RRF formula with weights:
      // RRF(d) = semanticWeight / (k + semantic_rank) + keywordWeight / (k + keyword_rank)
      let rrfScore = 0;
      if (semantic) {
        rrfScore += semanticWeight * (1 / (k + semantic.rank));
      }
      if (keyword) {
        rrfScore += keywordWeight * (1 / (k + keyword.rank));
      }

      // Determine source
      let source: 'both' | 'semantic' | 'keyword';
      if (semantic && keyword) {
        source = 'both';
      } else if (semantic) {
        source = 'semantic';
      } else {
        source = 'keyword';
      }

      fusedResults.push({
        itemId,
        libraryKey: representative.libraryKey,
        itemKey: representative.itemKey || '',
        title: '',
        creators: '',
        year: 0,
        semanticScore: semantic?.score ?? null,
        keywordScore: keyword?.score ?? null,
        bm25Score: keyword?.bm25Score ?? null,
        rrfScore,
        semanticRank: semantic?.rank ?? null,
        keywordRank: keyword?.rank ?? null,
        source,
        ...(keyword?.itemStatus ? { itemStatus: keyword.itemStatus, itemId: undefined } : {}),
        textSource: semantic?.textSource ?? keyword?.textSource,
        chunkIndex: semantic?.chunkIndex,
        chunkText: semantic?.chunkText ?? keyword?.chunkText,
        sectionPaths: semantic?.sectionPaths ?? keyword?.sectionPaths,
        pdfAttachmentKey: semantic?.pdfAttachmentKey ?? keyword?.pdfAttachmentKey,
        pageNumber: semantic?.pageNumber,
        paragraphIndex: semantic?.paragraphIndex,
      });
    }

    // Sort by RRF score descending (highest score first)
    fusedResults.sort((a, b) => b.rrfScore - a.rrfScore ||
      stableRankingKey(a).localeCompare(stableRankingKey(b)) ||
      (a.chunkIndex ?? 0) - (b.chunkIndex ?? 0));

    return fusedResults;
  }

  /**
   * Populate item metadata (title, creators, year) for results
   */
  private async populateItemMetadata(results: HybridSearchResult[]): Promise<void> {
    const itemsById = await getItemsBatch(results.map(result => result.itemId));
    for (const result of results) {
      try {
        if (result.itemStatus === 'item_not_found') continue;
        const entry = result.itemId === undefined ? undefined : itemsById.get(result.itemId);
        if (entry?.failed) throw new Error(`Failed to resolve item ${result.itemId}`);
        const item = entry?.item;
        const identity = identityFromItem(item);
        if (!item || item.deleted || (result.itemKey && item.key && result.itemKey !== item.key) ||
            (result.libraryKey && identity && result.libraryKey !== identity.libraryKey)) {
          result.itemStatus = 'item_not_found';
          result.itemId = undefined;
          continue;
        }
        if (item) {
          result.itemKey = item.key;
          result.libraryKey = identityFromItem(item)?.libraryKey ?? result.libraryKey;
          result.title = item.getField('title') || 'Untitled';

          // Get year from date field
          const dateStr = item.getField('date');
          if (dateStr) {
            const yearMatch = dateStr.match(/\d{4}/);
            if (yearMatch) {
              result.year = parseInt(yearMatch[0]);
            }
          }

          // Format creators
          const creators = item.getCreators();
          if (creators && creators.length > 0) {
            const firstAuthor = creators[0].lastName || creators[0].name || '';
            if (creators.length === 1) {
              result.creators = firstAuthor;
            } else if (creators.length === 2) {
              const secondAuthor = creators[1].lastName || creators[1].name || '';
              result.creators = `${firstAuthor} & ${secondAuthor}`;
            } else {
              result.creators = `${firstAuthor} et al.`;
            }
          }
        }
      } catch (error) {
        this.logger.warn(`Failed to get metadata for item ${result.itemId}:`, error);
      }
    }
  }

  /**
   * Analyze query to determine optimal search strategy
   *
   * Returns recommended weights based on query characteristics:
   * - Author patterns → boost keyword
   * - Year patterns → boost keyword
   * - Acronyms → boost keyword
   * - Exact phrases (quotes) → boost keyword
   * - Questions → boost semantic
   * - Long conceptual queries → boost semantic
   */
  analyzeQuery(query: string): QueryAnalysis {
    const tokens = query.toLowerCase().split(/\s+/);
    const detectedPatterns: string[] = [];

    // Patterns that suggest keyword search is important
    const hasYear = /\b(19|20)\d{2}\b/.test(query);
    const hasAuthorPattern = /\b[A-Z][a-z]+\s+(et\s+al\.?|&|\band\b)/i.test(query);
    const hasAcronym = /\b[A-Z]{2,}\b/.test(query);
    const hasQuotes = query.includes('"') || query.includes("'");
    const hasSpecialChars = /[<>=]/.test(query);
    const hasShortTerms = tokens.some(t => t.length <= 3 && t.length > 0);

    // Patterns that suggest semantic search is important
    const isQuestion = /^(what|how|why|when|where|which|who)\b/i.test(query);
    const isConceptual = tokens.length >= 4 && !hasYear && !hasAuthorPattern;
    const hasConceptualPhrases = /\b(related to|similar to|about|regarding|concerning)\b/i.test(query);

    let keywordBoost = 0;

    if (hasYear) {
      keywordBoost += 0.15;
      detectedPatterns.push('year');
    }
    if (hasAuthorPattern) {
      keywordBoost += 0.2;
      detectedPatterns.push('author pattern');
    }
    if (hasAcronym) {
      keywordBoost += 0.1;
      detectedPatterns.push('acronym');
    }
    if (hasQuotes) {
      keywordBoost += 0.15;
      detectedPatterns.push('exact phrase');
    }
    if (hasSpecialChars) {
      keywordBoost += 0.1;
      detectedPatterns.push('special characters');
    }
    if (hasShortTerms && tokens.length <= 2) {
      keywordBoost += 0.1;
      detectedPatterns.push('short terms');
    }

    let semanticBoost = 0;
    if (isQuestion) {
      semanticBoost += 0.15;
      detectedPatterns.push('question');
    }
    if (isConceptual) {
      semanticBoost += 0.1;
      detectedPatterns.push('conceptual');
    }
    if (hasConceptualPhrases) {
      semanticBoost += 0.1;
      detectedPatterns.push('conceptual phrases');
    }

    // Base weight is 0.5 (equal), adjust based on detected patterns
    // Clamp to [0.2, 0.8] to always give both methods some weight
    const semanticWeight = Math.max(0.2, Math.min(0.8, 0.5 + semanticBoost - keywordBoost));

    let reasoning: string;
    if (detectedPatterns.length > 0) {
      reasoning = detectedPatterns.join(', ');
    } else {
      reasoning = 'balanced query';
    }

    return {
      semanticWeight,
      reasoning,
      detectedPatterns,
    };
  }

  /**
   * Smart search that auto-adjusts weights based on query analysis
   */
  async smartSearch(query: string, options: HybridSearchOptions = {}): Promise<HybridSearchResult[]> {
    const analysis = this.analyzeQuery(query);
    this.logger.info(`Query analysis: weight=${analysis.semanticWeight.toFixed(2)}, ${analysis.reasoning}`);
    return this.search(query, {
      ...options,
      semanticWeight: analysis.semanticWeight,
    });
  }

  /**
   * Get source indicator emoji for display
   */
  static getSourceIndicator(result: HybridSearchResult): string {
    switch (result.source) {
      case 'both':
        return '🔗';  // Found in both searches (high confidence)
      case 'semantic':
        return '🧠';  // Found by semantic search only
      case 'keyword':
        return '🔤';  // Found by keyword search only
      default:
        return '';
    }
  }

  /**
   * Get source description for tooltips
   */
  static getSourceDescription(result: HybridSearchResult): string {
    switch (result.source) {
      case 'both':
        return `Found by both semantic (rank #${result.semanticRank}) and keyword (rank #${result.keywordRank}) search`;
      case 'semantic':
        return `Found by semantic search (rank #${result.semanticRank}, similarity ${((result.semanticScore || 0) * 100).toFixed(0)}%)`;
      case 'keyword':
        return `Found by keyword search (rank #${result.keywordRank})`;
      default:
        return '';
    }
  }
}

// Export types for use in UI
export type SearchMode = 'hybrid' | 'semantic' | 'keyword';

