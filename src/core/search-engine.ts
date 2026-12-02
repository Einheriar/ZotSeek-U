/**
 * Search Engine - Semantic search using cosine similarity
 * 
 * Supports multi-chunk documents with MaxSim aggregation:
 * - Each document may have multiple embedding chunks
 * - Search returns the max similarity across all chunks per document
 * - This ensures that matching any part of a document ranks it highly
 */

import { Logger } from '../utils/logger';
import { PaperEmbedding, IVectorStore, IndexedTextMatch, getVectorStore } from './storage-factory';
import { VectorStoreSQLite, TextSourceType } from './vector-store-sqlite';
import { EmbeddingPipeline, embeddingPipeline } from './embedding-pipeline';
import { identityFromItem } from './identity-resolver';
import { getActiveModelId } from './model-registry';
import { trackSearch } from './search-activity';

declare const Zotero: any;

export interface SearchResult {
  // Stable identity (always present)
  itemPk: number;              // Internal surrogate PK; stable within DB lifetime, useful for de-dup
  libraryKey: string;          // 'user' | 'group:<groupID>' | 'orphan' (only if explicitly requested)
  itemKey: string;             // Zotero 8-char key, stable across machines

  // Resolved local convenience (may be undefined for orphans)
  itemId?: number;             // Current Zotero.Item.id resolved at read time
  libraryId?: number;          // Current local library ID resolved at read time

  title: string;
  similarity: number;          // 0-1 cosine similarity (max across chunks, or per-chunk if returnAllChunks)
  textSource: TextSourceType;  // Section type: summary, methods, findings, content
  matchedChunkIndex?: number;  // Which chunk had the highest similarity
  chunkIndex?: number;         // Chunk index (when returnAllChunks=true)
  chunkText?: string;          // Text of the matched chunk (populated for top results only, for snippet display)
  sectionPaths?: string[][];   // Child Note heading paths for the matched chunk
  pdfAttachmentKey?: string;   // Exact main PDF source for this matched chunk
  authors?: string[];          // Optional: author names for display
  year?: number;               // Optional: publication year for display
  pageNumber?: number;         // 1-based page number of matched chunk
  paragraphIndex?: number;     // 0-based paragraph index within page
}

/**
 * Unhydrated document-level semantic score retained for a reusable search pass.
 * The score table key is the stable (libraryKey, itemKey) identity.
 */
export interface SemanticScoreEntry {
  itemPk: number;
  libraryKey: string;
  itemKey: string;
  itemId?: number;
  libraryId?: number;
  title: string;
  similarity: number;
  textSource: TextSourceType;
  matchedChunkIndex: number;
  pageNumber?: number;
  paragraphIndex?: number;
}

export type SemanticScoreTable = Map<string, SemanticScoreEntry>;

/** Results and document scores from one semantic vector pass. */
export interface SemanticSearchPass {
  resultsByPartition: Map<string, SearchResult[]>;
  scoresByPartition: Map<string, SemanticScoreTable>;
}

export interface SearchOptions {
  topK?: number;
  minSimilarity?: number;
  libraryId?: number;
  excludeItemIds?: number[];
  /** Internal scope eligibility, evaluated before MaxSim and top-K. */
  candidateFilter?: (identity: { libraryKey: string; itemKey: string; itemId?: number }) => boolean;
  textSources?: TextSourceType[];
  returnAllChunks?: boolean;  // If true, return all matching chunks instead of MaxSim aggregation
}

/** One independently ranked result channel within a shared vector pass. */
export interface SearchPartitionOptions {
  key: string;
  topK: number;
  textSources?: TextSourceType[];
}

export type SearchPartitionCommonOptions = Omit<SearchOptions, 'topK' | 'textSources'>;

const DEFAULT_OPTIONS: Required<Omit<SearchOptions, 'libraryId' | 'excludeItemIds' | 'textSources' | 'candidateFilter'>> = {
  topK: 20,
  minSimilarity: 0.7,
  returnAllChunks: false,
};

/**
 * Internal structure for MaxSim aggregation
 */
interface ItemSimilarity {
  itemPk: number;
  libraryKey: string;
  itemKey: string;
  itemId?: number;
  libraryId?: number;
  title: string;
  textSource: TextSourceType;
  maxSimilarity: number;
  matchedChunkIndex: number;
  pageNumber?: number;
  paragraphIndex?: number;
}

interface CachedSearchEmbedding {
  itemPk: number;
  libraryKey: string;
  itemKey: string;
  itemId?: number;
  libraryId?: number;
  chunkIndex: number;
  title: string;
  textSource: TextSourceType;
  modelId: string;
  embedding: Float32Array;
  pageNumber?: number;
  paragraphIndex?: number;
}

interface SearchPartitionAccumulator {
  options: SearchPartitionOptions;
  allowedSources?: Set<TextSourceType>;
  itemResults: Map<number, ItemSimilarity>;
  chunkResults: SearchResult[];
}

export class SearchEngine {
  private store: IVectorStore | null = null;
  private pipeline: EmbeddingPipeline;
  private logger: Logger;

  constructor(pipeline: EmbeddingPipeline = embeddingPipeline) {
    this.pipeline = pipeline;
    this.logger = new Logger('SearchEngine');
  }

  /**
   * Initialize the search engine (pipeline and store)
   */
  async init(): Promise<void> {
    this.logger.info('Initializing search engine...');
    
    // Initialize embedding pipeline if needed
    if (!this.pipeline.isReady()) {
      this.logger.info('Initializing embedding pipeline...');
      await this.pipeline.init();
    }
    
    // Initialize vector store if needed
    const store = this.getStore();
    if (!store.isReady()) {
      this.logger.info('Initializing vector store...');
      await store.init();
    }
    
    this.logger.info('Search engine initialized');
  }

  /**
   * Check if the search engine is ready
   */
  isReady(): boolean {
    return this.pipeline.isReady();
  }

  /**
   * Get the vector store (lazy initialization)
   */
  private getStore(): IVectorStore {
    if (!this.store) {
      this.store = getVectorStore();
    }
    return this.store;
  }

  /** Exact lexical search over ZotSeek's stored chunk text, without model I/O. */
  async searchIndexedText(
    query: string,
    options: { topK?: number; libraryId?: number; textSources?: TextSourceType[];
      candidateFilter?: SearchOptions['candidateFilter'] } = {}
  ): Promise<IndexedTextMatch[]> {
    const store = this.getStore();
    if (!store.isReady()) await store.init();
    return store.searchText(query, {
      limit: options.topK,
      libraryId: options.libraryId,
      textSources: options.textSources,
      candidateFilter: options.candidateFilter,
    });
  }

  /**
   * Search for papers similar to a query string
   * Uses MaxSim aggregation: returns max similarity across all chunks per document
   */
  async search(query: string, options: SearchOptions = {}): Promise<SearchResult[]> {
    const opts = { ...DEFAULT_OPTIONS, ...options };

    const partitions = await this.searchPartitions(query, [{
      key: 'default',
      topK: opts.topK,
      textSources: opts.textSources,
    }], {
      minSimilarity: opts.minSimilarity,
      libraryId: opts.libraryId,
      excludeItemIds: opts.excludeItemIds,
      candidateFilter: opts.candidateFilter,
      returnAllChunks: opts.returnAllChunks,
    });
    return partitions.get('default') ?? [];
  }

  /**
   * Search independently ranked source partitions with one query embedding,
   * one cached-vector filter, and one vector traversal. A similarity is
   * calculated once per eligible chunk and routed to every matching partition;
   * MaxSim, top-K selection, and snippet hydration remain partition-local.
   */
  async searchPartitions(
    query: string,
    partitions: SearchPartitionOptions[],
    options: SearchPartitionCommonOptions = {},
  ): Promise<Map<string, SearchResult[]>> {
    const pass = await this.searchPartitionsWithScores(query, partitions, options);
    return pass.resultsByPartition;
  }

  /**
   * Run the semantic search once and retain every eligible document's MaxSim
   * score for a later ranking stage. Top results keep the same hydrated shape
   * as searchPartitions(); score tables remain unhydrated.
   */
  async searchPartitionsWithScores(
    query: string,
    partitions: SearchPartitionOptions[],
    options: SearchPartitionCommonOptions = {},
  ): Promise<SemanticSearchPass> {
    return trackSearch(() => this.searchPartitionsWithScoresInternal(query, partitions, options));
  }

  private async searchPartitionsWithScoresInternal(
    query: string,
    partitions: SearchPartitionOptions[],
    options: SearchPartitionCommonOptions = {},
  ): Promise<SemanticSearchPass> {
    const opts = { ...DEFAULT_OPTIONS, ...options };

    this.logger.info('Semantic search started');
    const startTime = Date.now();

    const accumulators = partitions.map((partition): SearchPartitionAccumulator => ({
      options: partition,
      allowedSources: partition.textSources?.length
        ? new Set(partition.textSources)
        : undefined,
      itemResults: new Map<number, ItemSimilarity>(),
      chunkResults: [],
    }));
    const seenKeys = new Set<string>();
    for (const partition of partitions) {
      if (seenKeys.has(partition.key)) {
        throw new Error(`Duplicate search partition key: ${partition.key}`);
      }
      seenKeys.add(partition.key);
    }
    if (accumulators.length === 0) {
      return {
        resultsByPartition: new Map(),
        scoresByPartition: new Map(),
      };
    }

    // Auto-initialize pipeline if needed (supports cold-start from API)
    if (!this.pipeline.isReady()) {
      this.logger.info('Auto-initializing embedding pipeline for search...');
      await this.pipeline.init();
    }

    // Use embedQuery for search queries (applies search_query: prefix)
    const { embedding: queryEmbedding } = await this.pipeline.embedQuery(query);
    
    // Convert query embedding to normalized Float32Array for fast comparison
    const queryFloat32 = new Float32Array(queryEmbedding);
    let queryNorm = 0;
    for (let i = 0; i < queryFloat32.length; i++) {
      queryNorm += queryFloat32[i] * queryFloat32[i];
    }
    queryNorm = Math.sqrt(queryNorm);
    if (queryNorm > 0) {
      for (let i = 0; i < queryFloat32.length; i++) {
        queryFloat32[i] /= queryNorm;
      }
    }

    // Get cached embeddings for fast search
    const store = this.getStore();
    let embeddings: CachedSearchEmbedding[];

    // Reuse the pre-normalized cache for both global and library-specific
    // searches. The previous scoped path decoded and normalized every vector
    // on every query before filtering, which scaled poorly with chunk count.
    embeddings = await (store as VectorStoreSQLite).getAllCached();
    if (opts.libraryId !== undefined) {
      embeddings = embeddings.filter(e => e.libraryId === opts.libraryId);
    }

    // Filter candidates to only those indexed by the currently active embedding model.
    // This prevents dimension mismatches when the user switches models.
    const activeModelId = getActiveModelId();
    embeddings = embeddings.filter((e: any) => e.modelId === activeModelId);
    // Filter out excluded items (by resolved local itemId; orphans are never excluded here)
    if (opts.excludeItemIds && opts.excludeItemIds.length > 0) {
      const excludeSet = new Set(opts.excludeItemIds);
      embeddings = embeddings.filter(
        e => e.itemId === undefined || e.itemId < 0 || !excludeSet.has(e.itemId)
      );
    }

    for (const chunk of embeddings) {
      if (opts.candidateFilter && !opts.candidateFilter(chunk)) continue;
      if (!chunk.embedding || chunk.embedding.length === 0) continue;
      let similarity: number | undefined;
      for (const partition of accumulators) {
        if (partition.allowedSources && !partition.allowedSources.has(chunk.textSource)) continue;
        // Calculate lazily and reuse the score if future partitions overlap.
        similarity ??= this.dotProductFloat32(queryFloat32, chunk.embedding);
        if (opts.returnAllChunks) {
          if (similarity >= opts.minSimilarity) {
            partition.chunkResults.push(this.chunkSearchResult(chunk, similarity));
          }
          continue;
        }

        const existing = partition.itemResults.get(chunk.itemPk);
        if (!existing || similarity > existing.maxSimilarity) {
          partition.itemResults.set(chunk.itemPk, this.itemSimilarity(chunk, similarity));
        }
      }
    }

    const partitionEntries = await Promise.all(accumulators.map(async partition => {
      const results = opts.returnAllChunks
        ? partition.chunkResults
        : this.itemSimilaritiesToResults(partition.itemResults, opts.minSimilarity);
      results.sort((a, b) => b.similarity - a.similarity ||
        a.libraryKey.localeCompare(b.libraryKey) || a.itemKey.localeCompare(b.itemKey));
      const topResults = results.slice(0, partition.options.topK);

      // Hydration stays separate so every specialist retains its own bounded
      // candidate window and matched-passage metadata.
      await this.populateChunkText(topResults);
      return [partition.options.key, topResults] as const;
    }));
    const resultsByPartition = new Map<string, SearchResult[]>(partitionEntries);
    const scoresByPartition = new Map<string, SemanticScoreTable>();
    if (!opts.returnAllChunks) {
      for (const partition of accumulators) {
        scoresByPartition.set(
          partition.options.key,
          this.itemSimilaritiesToScoreTable(partition.itemResults),
        );
      }
    }

    const searchTime = Date.now() - startTime;
    const counts = [...resultsByPartition.entries()]
      .map(([key, results]) => `${key}=${results.length}`)
      .join(', ');
    this.logger.info(
      `Found partition results (${counts}) in ${searchTime}ms (single vector pass)`
    );

    return { resultsByPartition, scoresByPartition };
  }

  /**
   * Find papers similar to a given paper, by local Zotero item ID.
   *
   * Resolves the local item to its stable identity (libraryKey + itemKey) and
   * delegates to {@link findSimilarByIdentity}. Prefer the identity-keyed
   * method for any code path that already has stable identity in hand.
   */
  async findSimilar(itemId: number, options: SearchOptions = {}): Promise<SearchResult[]> {
    const item = Zotero.Items.get(itemId);
    if (!item) {
      throw new Error(`findSimilar: item ${itemId} not in Zotero`);
    }
    const identity = identityFromItem(item);
    if (!identity) {
      throw new Error(`findSimilar: unable to resolve identity for item ${itemId}`);
    }
    return this.findSimilarByIdentity(identity.libraryKey, identity.itemKey, options);
  }

  /**
   * Find papers similar to a source paper identified by (libraryKey, itemKey).
   * Uses MaxSim aggregation: returns max similarity across all chunks per document.
   *
   * This is the identity-keyed entry point for "similar documents". Source paper
   * lookups go through the identity-keyed store API; callers don't need a live
   * Zotero item.
   */
  async findSimilarByIdentity(
    libraryKey: string,
    itemKey: string,
    options: SearchOptions = {}
  ): Promise<SearchResult[]> {
    return trackSearch(() => this.findSimilarForIdentity(libraryKey, itemKey, options));
  }

  private async findSimilarForIdentity(
    libraryKey: string,
    itemKey: string,
    options: SearchOptions,
  ): Promise<SearchResult[]> {
    this.logger.info(`Finding papers similar to (${libraryKey}, ${itemKey})`);

    const store = this.getStore();

    // Ensure store is initialized
    if (!store.isReady()) {
      this.logger.info('Store not ready, initializing...');
      await store.init();
    }

    // Get all chunks for the source paper via identity
    const sourceChunks = await store.getItemChunksByIdentity(libraryKey, itemKey);
    if (!sourceChunks || sourceChunks.length === 0) {
      // Fall back to single get-by-identity
      const sourcePaper = await store.getByIdentity(libraryKey, itemKey);
      if (!sourcePaper) {
        throw new Error(`Paper (${libraryKey}, ${itemKey}) not indexed`);
      }
      if (!sourcePaper.embedding || sourcePaper.embedding.length === 0) {
        throw new Error(`Paper (${libraryKey}, ${itemKey}) has invalid embedding data`);
      }
      return this.findSimilarWithEmbedding(
        sourcePaper.embedding,
        libraryKey,
        itemKey,
        sourcePaper.itemId,
        options
      );
    }

    // Validate source chunks
    const validSourceChunks = sourceChunks.filter(c =>
      c.embedding && Array.isArray(c.embedding) && c.embedding.length > 0
    );

    if (validSourceChunks.length === 0) {
      throw new Error(`Paper (${libraryKey}, ${itemKey}) has no valid embedding chunks`);
    }

    this.logger.debug(`Source paper has ${validSourceChunks.length} valid chunks`);

    // Resolve source itemId (may be undefined for orphans — in which case we
    // can't exclude self by itemId, but the identity match below covers it).
    const sourceItemId = sourceChunks[0].itemId;
    const excludeItemIds =
      sourceItemId !== undefined && sourceItemId >= 0
        ? [...(options.excludeItemIds || []), sourceItemId]
        : [...(options.excludeItemIds || [])];
    const opts = { ...DEFAULT_OPTIONS, ...options, excludeItemIds };

    // Get cached embeddings for fast similarity computation
    let embeddings: Array<{
      itemPk: number;
      libraryKey: string;
      itemKey: string;
      itemId?: number;
      libraryId?: number;
      chunkIndex: number;
      title: string;
      textSource: TextSourceType;
      modelId: string;
      embedding: Float32Array;
      pageNumber?: number;
      paragraphIndex?: number;
    }>;

    embeddings = await (store as VectorStoreSQLite).getAllCached();
    if (opts.libraryId !== undefined) {
      embeddings = embeddings.filter(e => e.libraryId === opts.libraryId);
    }

    // Filter candidates to only those indexed by the currently active embedding model.
    // This prevents dimension mismatches when the user switches models.
    const activeModelId = getActiveModelId();
    embeddings = embeddings.filter((e: any) => e.modelId === activeModelId);
    if (opts.textSources?.length) {
      const allowedSources = new Set(opts.textSources);
      embeddings = embeddings.filter(e => allowedSources.has(e.textSource));
    }

    this.logger.info(`Retrieved ${embeddings.length} embedding chunks from store`);

    // Filter out the source paper by identity (covers both orphan and live cases)
    // and any excluded itemIds.
    const excludeSet = new Set(excludeItemIds);
    embeddings = embeddings.filter(e => {
      if (e.libraryKey === libraryKey && e.itemKey === itemKey) return false;
      if (e.itemId !== undefined && e.itemId >= 0 && excludeSet.has(e.itemId)) return false;
      return true;
    });
    // Filter out invalid embeddings (shouldn't happen with cached data)
    const validEmbeddings = embeddings.filter(e => e.embedding && e.embedding.length > 0);

    // Convert source chunks to normalized Float32Arrays
    const sourceFloat32Chunks = validSourceChunks.map(chunk => {
      const float32 = new Float32Array(chunk.embedding);
      let norm = 0;
      for (let i = 0; i < float32.length; i++) {
        norm += float32[i] * float32[i];
      }
      norm = Math.sqrt(norm);
      if (norm > 0) {
        for (let i = 0; i < float32.length; i++) {
          float32[i] /= norm;
        }
      }
      return float32;
    });

    // For multi-chunk source, use the maximum similarity from any source chunk
    // to any target chunk (MaxSim on both sides). Key by itemPk so orphans
    // (which have no itemId) participate correctly.
    const itemResults = new Map<number, ItemSimilarity>();

    for (const targetChunk of validEmbeddings) {
      let maxSim = 0;
      for (const sourceFloat32 of sourceFloat32Chunks) {
        const sim = this.dotProductFloat32(sourceFloat32, targetChunk.embedding);
        if (sim > maxSim) {
          maxSim = sim;
        }
      }

      const existing = itemResults.get(targetChunk.itemPk);
      if (!existing || maxSim > existing.maxSimilarity) {
        itemResults.set(targetChunk.itemPk, {
          itemPk: targetChunk.itemPk,
          libraryKey: targetChunk.libraryKey,
          itemKey: targetChunk.itemKey,
          itemId: targetChunk.itemId,
          libraryId: targetChunk.libraryId,
          title: targetChunk.title,
          textSource: targetChunk.textSource,
          maxSimilarity: maxSim,
          matchedChunkIndex: targetChunk.chunkIndex ?? 0,
        });
      }
    }

    const results: SearchResult[] = [];
    for (const item of itemResults.values()) {
      if (item.maxSimilarity >= opts.minSimilarity) {
        results.push({
          itemPk: item.itemPk,
          libraryKey: item.libraryKey,
          itemKey: item.itemKey,
          itemId: item.itemId,
          libraryId: item.libraryId,
          title: item.title,
          similarity: item.maxSimilarity,
          textSource: item.textSource,
          matchedChunkIndex: item.matchedChunkIndex,
        });
      }
    }

    results.sort((a, b) => b.similarity - a.similarity ||
      a.libraryKey.localeCompare(b.libraryKey) || a.itemKey.localeCompare(b.itemKey));
    const topResults = results.slice(0, opts.topK);

    this.logger.info(`Found ${topResults.length} similar papers`);

    return topResults;
  }

  /**
   * Find similar papers using a single embedding (legacy single-chunk path).
   * Source identity is required so we can exclude the source row by identity,
   * not just itemId (orphans have no itemId).
   */
  private async findSimilarWithEmbedding(
    sourceEmbedding: number[],
    sourceLibraryKey: string,
    sourceItemKey: string,
    sourceItemId: number | undefined,
    options: SearchOptions
  ): Promise<SearchResult[]> {
    const store = this.getStore();
    const opts = { ...DEFAULT_OPTIONS, ...options };
    const excludeItemIds =
      sourceItemId !== undefined && sourceItemId >= 0
        ? [...(options.excludeItemIds || []), sourceItemId]
        : [...(options.excludeItemIds || [])];

    // Get all embeddings
    let embeddings: PaperEmbedding[];
    if (opts.libraryId !== undefined) {
      embeddings = await store.getByLibrary(opts.libraryId);
    } else {
      embeddings = await store.getAll();
    }

    // Filter out source paper by identity, plus any excluded itemIds.
    const excludeSet = new Set(excludeItemIds);
    embeddings = embeddings.filter(e => {
      if (e.libraryKey === sourceLibraryKey && e.itemKey === sourceItemKey) return false;
      if (e.itemId !== undefined && excludeSet.has(e.itemId)) return false;
      return true;
    });

    // Filter valid embeddings
    const allowedSources = opts.textSources?.length ? new Set(opts.textSources) : null;
    const validEmbeddings = embeddings.filter(e =>
      e.embedding && Array.isArray(e.embedding) && e.embedding.length > 0 &&
      (!allowedSources || allowedSources.has(e.textSource))
    );

    // Use MaxSim aggregation
    const results = this.computeMaxSimResults(sourceEmbedding, validEmbeddings, opts.minSimilarity);

    // Sort and return top K
    results.sort((a, b) => b.similarity - a.similarity ||
      a.libraryKey.localeCompare(b.libraryKey) || a.itemKey.localeCompare(b.itemKey));
    return results.slice(0, opts.topK);
  }

  /**
   * Compute MaxSim results: max similarity per item across all its chunks.
   * Keys by itemPk so orphans (without itemId) participate correctly.
   */
  private computeMaxSimResults(
    queryEmbedding: number[],
    embeddings: PaperEmbedding[],
    minSimilarity: number
  ): SearchResult[] {
    const itemResults = new Map<number, ItemSimilarity>();

    for (const chunk of embeddings) {
      if (!chunk.embedding || !Array.isArray(chunk.embedding) || chunk.embedding.length === 0) {
        continue;
      }
      if (chunk.itemPk === undefined) {
        // Defensive: cannot key without surrogate PK
        continue;
      }

      const similarity = this.cosineSimilarity(queryEmbedding, chunk.embedding);

      const existing = itemResults.get(chunk.itemPk);
      if (!existing || similarity > existing.maxSimilarity) {
        itemResults.set(chunk.itemPk, {
          itemPk: chunk.itemPk,
          libraryKey: chunk.libraryKey,
          itemKey: chunk.itemKey,
          itemId: chunk.itemId,
          libraryId: chunk.libraryId,
          title: chunk.title,
          textSource: chunk.textSource,
          maxSimilarity: similarity,
          matchedChunkIndex: chunk.chunkIndex ?? 0,
        });
      }
    }

    const results: SearchResult[] = [];
    for (const item of itemResults.values()) {
      if (item.maxSimilarity >= minSimilarity) {
        results.push({
          itemPk: item.itemPk,
          libraryKey: item.libraryKey,
          itemKey: item.itemKey,
          itemId: item.itemId,
          libraryId: item.libraryId,
          title: item.title,
          similarity: item.maxSimilarity,
          textSource: item.textSource,
          matchedChunkIndex: item.matchedChunkIndex,
        });
      }
    }

    return results;
  }

  /**
   * Compute cosine similarity between two vectors
   */
  private cosineSimilarity(a: number[], b: number[]): number {
    // Defensive checks
    if (!a || !Array.isArray(a)) {
      this.logger.error(`cosineSimilarity: vector 'a' is invalid: ${typeof a}`);
      return 0;
    }
    if (!b || !Array.isArray(b)) {
      this.logger.error(`cosineSimilarity: vector 'b' is invalid: ${typeof b}`);
      return 0;
    }
    if (a.length === 0 || b.length === 0) {
      return 0;
    }
    if (a.length !== b.length) {
      this.logger.error(`Vectors must have the same length (a=${a.length}, b=${b.length})`);
      return 0;
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    normA = Math.sqrt(normA);
    normB = Math.sqrt(normB);

    if (normA === 0 || normB === 0) {
      return 0;
    }

    return dotProduct / (normA * normB);
  }

  private itemSimilarity(
    chunk: Omit<CachedSearchEmbedding, 'modelId'>,
    similarity: number,
  ): ItemSimilarity {
    return {
      itemPk: chunk.itemPk,
      libraryKey: chunk.libraryKey,
      itemKey: chunk.itemKey,
      itemId: chunk.itemId,
      libraryId: chunk.libraryId,
      title: chunk.title,
      textSource: chunk.textSource,
      maxSimilarity: similarity,
      matchedChunkIndex: chunk.chunkIndex,
      pageNumber: chunk.pageNumber,
      paragraphIndex: chunk.paragraphIndex,
    };
  }

  private chunkSearchResult(
    chunk: Omit<CachedSearchEmbedding, 'modelId'>,
    similarity: number,
  ): SearchResult {
    return {
      itemPk: chunk.itemPk,
      libraryKey: chunk.libraryKey,
      itemKey: chunk.itemKey,
      itemId: chunk.itemId,
      libraryId: chunk.libraryId,
      title: chunk.title,
      similarity,
      textSource: chunk.textSource,
      chunkIndex: chunk.chunkIndex,
      matchedChunkIndex: chunk.chunkIndex,
      pageNumber: chunk.pageNumber,
      paragraphIndex: chunk.paragraphIndex,
    };
  }

  private itemSimilaritiesToResults(
    itemResults: Map<number, ItemSimilarity>,
    minSimilarity: number,
  ): SearchResult[] {
    const results: SearchResult[] = [];
    for (const item of itemResults.values()) {
      if (item.maxSimilarity < minSimilarity) continue;
      results.push({
        itemPk: item.itemPk,
        libraryKey: item.libraryKey,
        itemKey: item.itemKey,
        itemId: item.itemId,
        libraryId: item.libraryId,
        title: item.title,
        similarity: item.maxSimilarity,
        textSource: item.textSource,
        matchedChunkIndex: item.matchedChunkIndex,
        pageNumber: item.pageNumber,
        paragraphIndex: item.paragraphIndex,
      });
    }
    return results;
  }

  private itemSimilaritiesToScoreTable(
    itemResults: Map<number, ItemSimilarity>,
  ): SemanticScoreTable {
    const table: SemanticScoreTable = new Map();
    for (const item of itemResults.values()) {
      const key = `${item.libraryKey}|${item.itemKey}`;
      const existing = table.get(key);
      if (existing && existing.similarity >= item.maxSimilarity) continue;
      table.set(key, {
        itemPk: item.itemPk,
        libraryKey: item.libraryKey,
        itemKey: item.itemKey,
        itemId: item.itemId,
        libraryId: item.libraryId,
        title: item.title,
        similarity: item.maxSimilarity,
        textSource: item.textSource,
        matchedChunkIndex: item.matchedChunkIndex,
        pageNumber: item.pageNumber,
        paragraphIndex: item.paragraphIndex,
      });
    }
    return table;
  }

  /**
   * Compute MaxSim results with Float32Array for optimal performance
   * Expects pre-normalized vectors for fast dot product computation
   */
  private computeMaxSimResultsFloat32(
    queryEmbedding: Float32Array,
    embeddings: Array<{
      itemPk: number;
      libraryKey: string;
      itemKey: string;
      itemId?: number;
      libraryId?: number;
      chunkIndex: number;
      title: string;
      textSource: TextSourceType;
      embedding: Float32Array;
      pageNumber?: number;
      paragraphIndex?: number;
    }>,
    minSimilarity: number
  ): SearchResult[] {
    const itemResults = new Map<number, ItemSimilarity>();

    for (const chunk of embeddings) {
      if (!chunk.embedding || chunk.embedding.length === 0) {
        continue;
      }

      // Since both vectors are normalized, dot product = cosine similarity
      const similarity = this.dotProductFloat32(queryEmbedding, chunk.embedding);

      // MaxSim: keep only the highest similarity per item (keyed by itemPk)
      const existing = itemResults.get(chunk.itemPk);
      if (!existing || similarity > existing.maxSimilarity) {
        itemResults.set(chunk.itemPk, {
          itemPk: chunk.itemPk,
          libraryKey: chunk.libraryKey,
          itemKey: chunk.itemKey,
          itemId: chunk.itemId,
          libraryId: chunk.libraryId,
          title: chunk.title,
          textSource: chunk.textSource,
          maxSimilarity: similarity,
          matchedChunkIndex: chunk.chunkIndex,
          pageNumber: chunk.pageNumber,
          paragraphIndex: chunk.paragraphIndex,
        });
      }
    }

    const results: SearchResult[] = [];
    for (const item of itemResults.values()) {
      if (item.maxSimilarity >= minSimilarity) {
        results.push({
          itemPk: item.itemPk,
          libraryKey: item.libraryKey,
          itemKey: item.itemKey,
          itemId: item.itemId,
          libraryId: item.libraryId,
          title: item.title,
          similarity: item.maxSimilarity,
          textSource: item.textSource,
          matchedChunkIndex: item.matchedChunkIndex,
          pageNumber: item.pageNumber,
          paragraphIndex: item.paragraphIndex,
        });
      }
    }

    return results;
  }

  /**
   * Compute ALL chunk results (no aggregation) with Float32Array
   * Returns every matching chunk with its individual score and location
   * Used for "By Location" mode in parent-child retrieval
   */
  private computeAllChunkResultsFloat32(
    queryEmbedding: Float32Array,
    embeddings: Array<{
      itemPk: number;
      libraryKey: string;
      itemKey: string;
      itemId?: number;
      libraryId?: number;
      chunkIndex: number;
      title: string;
      textSource: TextSourceType;
      embedding: Float32Array;
      pageNumber?: number;
      paragraphIndex?: number;
    }>,
    minSimilarity: number
  ): SearchResult[] {
    const results: SearchResult[] = [];

    for (const chunk of embeddings) {
      if (!chunk.embedding || chunk.embedding.length === 0) {
        continue;
      }

      // Since both vectors are normalized, dot product = cosine similarity
      const similarity = this.dotProductFloat32(queryEmbedding, chunk.embedding);

      if (similarity >= minSimilarity) {
        results.push({
          itemPk: chunk.itemPk,
          libraryKey: chunk.libraryKey,
          itemKey: chunk.itemKey,
          itemId: chunk.itemId,
          libraryId: chunk.libraryId,
          title: chunk.title,
          similarity,
          textSource: chunk.textSource,
          chunkIndex: chunk.chunkIndex,
          matchedChunkIndex: chunk.chunkIndex,
          pageNumber: chunk.pageNumber,
          paragraphIndex: chunk.paragraphIndex,
        });
      }
    }

    return results;
  }

  /**
   * Fill in `chunkText` on the given results by batch-fetching the matched
   * chunk's text from the store. Best-effort: failures leave chunkText
   * undefined (the UI simply shows no snippet for that row).
   */
  async populateChunkText(results: SearchResult[]): Promise<void> {
    if (results.length === 0) return;

    const store = this.getStore();
    if (typeof (store as VectorStoreSQLite).getChunkTexts !== 'function') return;

    const pairs = results
      .map(r => ({ itemPk: r.itemPk, chunkIndex: r.matchedChunkIndex }))
      .filter((p): p is { itemPk: number; chunkIndex: number } => p.chunkIndex !== undefined);
    if (pairs.length === 0) return;

    try {
      const texts = await (store as VectorStoreSQLite).getChunkTexts(pairs);
      for (const r of results) {
        if (r.matchedChunkIndex === undefined) continue;
        const passage = texts.get(`${r.itemPk}:${r.matchedChunkIndex}`);
        if (passage) {
          r.chunkText = passage.text;
          r.sectionPaths = passage.sectionPaths;
          r.pdfAttachmentKey = passage.pdfAttachmentKey;
        }
      }
    } catch (e) {
      this.logger.debug(`populateChunkText failed (non-fatal): ${e}`);
    }
  }

  /**
   * Optimized dot product for normalized Float32Arrays
   * Since vectors are pre-normalized, dot product equals cosine similarity
   */
  private dotProductFloat32(a: Float32Array, b: Float32Array): number {
    if (a.length !== b.length) {
      this.logger.error(`Vectors must have the same length (a=${a.length}, b=${b.length})`);
      return 0;
    }

    let dotProduct = 0;
    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
    }

    return dotProduct;
  }

  /**
   * Get search statistics
   */
  async getStats(): Promise<{ indexedPapers: number; modelId: string }> {
    const store = this.getStore();
    const stats = await store.getStats();
    return {
      indexedPapers: stats.indexedPapers,
      modelId: stats.modelId,
    };
  }
}

// Singleton instance
export const searchEngine = new SearchEngine();
