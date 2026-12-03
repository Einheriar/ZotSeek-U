import { test } from 'node:test';
import assert from 'node:assert/strict';
import { installZoteroStub } from './helpers/zotero-stub';
import { HybridSearchEngine } from '../src/core/hybrid-search';
import { SearchEngine } from '../src/core/search-engine';
import { getActiveModelId } from '../src/core/model-registry';
import { T0BM25Index } from '../src/core/lexical-search';

test('lexical eligibility fills top-K without refitting corpus scores', () => {
  const index = new T0BM25Index(Array.from({ length: 70 }, (_, i) => ({
    itemPk: i + 1, libraryKey: 'user', itemKey: `P${String(i).padStart(7, '0')}`,
    chunkIndex: 0, chunkText: 'neural coupling', textSource: 'note' as const,
  })));
  const all = index.search('neural', { limit: 70 });
  const excluded = new Set(all.slice(0, 20).map(hit => hit.itemKey));
  const filtered = index.search('neural', {
    limit: 50, candidateFilter: identity => !excluded.has(identity.itemKey),
  });
  assert.deepEqual(filtered.map(hit => hit.itemKey), all.slice(20).map(hit => hit.itemKey));
  assert.deepEqual(filtered.map(hit => hit.score), all.slice(20).map(hit => hit.score));
  assert.deepEqual(filtered.map(hit => hit.rawScore), all.slice(20).map(hit => hit.rawScore));
  assert.ok(filtered.every(hit => hit.rawScore > 0));
});

test('K50 fuses independent Quick and BM25 ranks with fixed k=10', () => {
  const engine = new HybridSearchEngine({} as any) as any;
  const hit = (itemKey: string, score: number) => ({ libraryKey: 'user', itemKey, score });
  const ranked = engine.fuseKeywordChannels(
    [hit('A', 0.99), hit('B', 0.01)], [hit('B', 10000), hit('C', 9999)], 50,
  );
  assert.deepEqual(ranked.map((r: any) => r.itemKey), ['B', 'A', 'C']);
  assert.equal(ranked[0].score, 0.5 / 12 + 0.5 / 11);
});

test('explicit Keyword uses scoped K50 without embeddings and preserves relative UI scores', async () => {
  for (const indexingMode of ['abstract', 'notes', 'full'] as const) {
    const zotero = installZoteroStub({ 'zotseek.excludeBooks': true });
    zotero.Libraries = { get: () => ({ libraryType: 'user' }), userLibraryID: 1 };
    const items = [1, 2, 3, 4].map(id => ({
      id, key: `P000000${id}`, libraryID: 1,
      itemType: id === 4 ? 'book' : 'journalArticle',
      isRegularItem: () => true, isNote: () => false,
      getField: (field: string) => field === 'title' && id === 1 ? 'coupling' : '',
      getCreators: () => [],
    }));
    zotero.Items = {
      get: (id: number) => items[id - 1],
      getAsync: async (ids: number[]) => ids.map(id => items[id - 1]),
    };
    const conditions: string[] = [];
    zotero.Search = class {
      addCondition(name: string) { conditions.push(name); }
      async search() { return [1, 2, 4]; }
    };
    let captured: any;
    const engine = new HybridSearchEngine({
      search: () => { throw new Error('Keyword must not invoke semantic search'); },
      searchWithScores: () => { throw new Error('Keyword must not invoke semantic scores'); },
      searchIndexedText: async (_query: string, options: any) => {
        captured = options;
        assert.equal(options.candidateFilter({ libraryKey: 'user', itemKey: items[3].key, itemId: 4 }), false);
        return [2, 3].map((id, i) => ({
          libraryKey: 'user', itemKey: items[id - 1].key, itemId: id,
          score: 1 - i * 0.1, rawScore: 8 - i, textSource: 'summary', chunkText: `Evidence ${id}`,
        }));
      },
    } as any);
    (engine as any).populateItemMetadata = async () => {};
    const results = await engine.search('coupling', { mode: 'keyword', indexingMode, finalTopK: 2 });
    assert.deepEqual(results.map(r => r.itemId), [2, 1], 'agreement wins over Quick-only title match');
    assert.equal(results[0].rrfScore, 0.5 / 12 + 0.5 / 11);
    assert.equal(results[1].rrfScore, 0.5 / 11);
    assert.equal(results[0].keywordScore, 1);
    assert.equal(results[1].keywordScore, results[1].rrfScore / results[0].rrfScore);
    assert.equal(results[0].semanticScore, null);
    assert.equal(results[0].bm25Score, 8);
    assert.equal(results[1].bm25Score, null, 'Quick-only result must not invent a BM25 score');
    assert.equal(results[0].chunkText, 'Evidence 2');
    assert.equal(captured.topK, 50, 'return cap does not shrink channel depth');
    assert.equal(typeof captured.candidateFilter, 'function');
    assert.ok(conditions.includes('quicksearch-everything'));
    if (indexingMode === 'full') assert.equal(captured.textSources, undefined);
    else {
      assert.ok(captured.textSources.includes('summary'));
      assert.equal(captured.textSources.includes('note'), indexingMode === 'notes');
      assert.ok(!captured.textSources.includes('content'));
    }
  }
});

test('paper Hybrid scans globally, excludes books before S50 and hydrates a K-only PDF winner', async () => {
  const zotero = installZoteroStub({ 'zotseek.excludeBooks': true });
  zotero.Libraries = { get: () => ({ libraryType: 'user' }), userLibraryID: 1 };
  const items = new Map<number, any>();
  const chunks = Array.from({ length: 112 }, (_, i) => {
    const id = i + 1;
    const key = `P${String(id).padStart(7, '0')}`;
    items.set(id, {
      id, key, libraryID: 1, itemType: i < 60 ? 'book' : 'journalArticle',
      isRegularItem: () => true, isNote: () => false,
      getField: () => '', getCreators: () => [],
    });
    const score = i < 60 ? 0.99 : 0.9 - (i - 60) * 0.0005;
    return {
      itemPk: id, libraryKey: 'user', itemKey: key, itemId: id, libraryId: 1,
      chunkIndex: i === 111 ? 7 : 0, title: key,
      textSource: i === 111 ? 'content' as const : 'note' as const,
      pageNumber: i === 111 ? 12 : undefined,
      modelId: getActiveModelId(), embedding: new Float32Array([score, 0]),
    };
  });
  zotero.Items = {
    get: (id: number) => items.get(id),
    getAsync: async (ids: number[]) => ids.map(id => items.get(id)),
  };
  zotero.Search = class { addCondition() {} async search() { return []; } };
  let scans = 0;
  let embedded = 0;
  const winner = chunks[111];
  const semantic = new SearchEngine({
    isReady: () => true,
    embedQuery: async () => { embedded++; return { embedding: [1, 0] }; },
  } as any);
  (semantic as any).store = {
    isReady: () => true,
    getAllCached: async () => { scans++; return chunks; },
    searchText: async () => [{ ...winner, score: 1, rawScore: 4.2, chunkText: 'Wrong lexical snippet', textSource: 'note' }],
    getChunkTexts: async () => new Map([['112:7', { text: 'Winning PDF passage', pdfAttachmentKey: 'PDF00001' }]]),
  };
  const hybrid = new HybridSearchEngine(semantic) as any;
  hybrid.identityNavigationSearch = async () => ({ matched: false, results: [] });
  hybrid.populateItemMetadata = async () => {};
  const results = await hybrid.search('coupling', {
    mode: 'hybrid', indexingMode: 'full', minSimilarity: 0, finalTopK: 55,
  });
  assert.equal(scans, 1);
  assert.equal(embedded, 1);
  assert.equal(results.length, 51, 'S50 plus the independent K-only paper');
  assert.ok(results.every((r: any) => r.itemId > 60));
  assert.equal(results[0].itemId, 112);
  assert.equal(results[0].semanticRank, null);
  assert.equal(results[0].source, 'both');
  assert.equal(results[0].bm25Score, 4.2);
  assert.ok(Math.abs(results[0].rrfScore - (winner.embedding[0] + 0.05)) < 1e-8);
  assert.equal(results[0].textSource, 'content');
  assert.equal(results[0].chunkIndex, 7);
  assert.equal(results[0].pageNumber, 12);
  assert.equal(results[0].chunkText, 'Winning PDF passage');
  assert.equal(results[0].pdfAttachmentKey, 'PDF00001');
});

test('structured filters inspect the bounded union before the final result cap', async () => {
  installZoteroStub();
  const engine = new HybridSearchEngine({} as any) as any;
  const candidates = Array.from({ length: 12 }, (_, index) => ({
    itemId: index + 1,
    itemKey: `P${String(index + 1).padStart(7, '0')}`,
    libraryKey: 'user',
    title: `Paper ${index + 1}`,
    creators: '',
    year: 2020,
    semanticScore: 1 - index / 20,
    keywordScore: null,
    bm25Score: null,
    rrfScore: 1 - index / 20,
    semanticRank: index + 1,
    keywordRank: null,
    source: 'semantic',
    textSource: 'summary',
  }));
  engine.semanticSearchQueryWithScores = async () => ({ results: [], scores: new Map() });
  engine.keywordSearchQuery = async () => [];
  engine.boundedLexicalBonusFusion = () => candidates;
  let hydrated: number[] = [];
  engine.populateItemMetadata = async (results: any[]) => { hydrated = results.map(result => result.itemId); };

  const results = await engine.fixedHybridSearch('topic', {
    semanticTopK: 50,
    keywordTopK: 50,
    finalTopK: 2,
    minSimilarity: 0,
    rrfK: 60,
    semanticWeight: 0.5,
    keywordWeight: 0.5,
    returnAllChunks: false,
    indexingMode: 'notes',
    includeSubcollections: false,
    postFilter: (result: any) => result.itemId >= 10,
  });

  assert.deepEqual(results.map((result: any) => result.itemId), [10, 11]);
  assert.deepEqual(hydrated, [10, 11], 'only the filtered final window is hydrated');
});

test('explicit collection candidates reach semantic and passage ranking before top-K', async () => {
  const zotero = installZoteroStub({ 'zotseek.excludeBooks': false });
  const item = {
    id: 1, key: 'P0000001', libraryID: 1, itemType: 'journalArticle',
    isRegularItem: () => true, isNote: () => false,
    getField: () => '', getCreators: () => [],
  };
  zotero.Items = { get: () => item, getAsync: async () => [item] };
  zotero.Libraries = { userLibraryID: 1, get: () => ({ libraryType: 'user' }) };
  const conditions: Array<[string, string, string?]> = [];
  zotero.Search = class {
    addCondition(...condition: [string, string, string?]) { conditions.push(condition); }
    async search() { return []; }
  };

  const semanticCalls: any[] = [];
  const semantic = {
    isReady: () => true,
    search: async (_query: string, options: any) => {
      semanticCalls.push(options);
      return [];
    },
    searchPartitionsWithScores: async (_query: string, partitions: any[], options: any) => {
      semanticCalls.push(options);
      return {
        resultsByPartition: new Map(partitions.map(partition => [partition.key, []])),
        scoresByPartition: new Map(partitions.map(partition => [partition.key, new Map()])),
      };
    },
    searchIndexedText: async () => [],
  };
  const engine = new HybridSearchEngine(semantic as any) as any;
  engine.identityNavigationSearch = async () => ({ matched: false, results: [] });
  engine.populateItemMetadata = async () => {};
  const candidateFilter = (identity: any) => identity.itemKey === 'P0000001';

  await engine.search('topic', {
    mode: 'semantic', collectionId: 10, includeSubcollections: true,
    candidateFilter, candidateFilterKey: 'user:ROOT0001:recursive',
  });
  await engine.search('topic', {
    mode: 'hybrid', indexingMode: 'full', returnAllChunks: true,
    collectionId: 10, includeSubcollections: true,
    candidateFilter, candidateFilterKey: 'user:ROOT0001:recursive',
  });

  assert.equal(semanticCalls.length, 2);
  for (const options of semanticCalls) {
    assert.equal(typeof options.candidateFilter, 'function');
    assert.equal(options.candidateFilter({ libraryKey: 'user', itemKey: 'P0000001', itemId: 1 }), true);
    assert.equal(options.candidateFilter({ libraryKey: 'user', itemKey: 'OUTSIDE1', itemId: 99 }), false);
  }
  assert.ok(conditions.some(([field]) => field === 'collectionID'));
  assert.ok(conditions.some(([field]) => field === 'recursive'));
});

test('explicit book and chapter exclusion applies before semantic, passage and BM25 limits', async () => {
  const z = installZoteroStub({ 'zotseek.excludeBooks': true });
  z.Libraries = { userLibraryID: 1, get: () => ({ libraryType: 'user' }) };
  const items = ['book', 'bookSection', 'journalArticle'].map((itemType, index) => ({
    id: index + 1, key: `ITEM000${index + 1}`, libraryID: 1, itemType,
    isRegularItem: () => true, isNote: () => false, getField: () => '', getCreators: () => [],
  }));
  z.Items = { get: (id: number) => items[id - 1], getAsync: async (ids: number[]) => ids.map(id => items[id - 1]) };
  z.Search = class { addCondition() {} async search() { return []; } };
  const chunks = items.flatMap(item => Array.from({ length: item.id === 1 ? 10 : 1 }, (_, index) => ({
    itemPk: item.id, itemId: item.id, itemKey: item.key, libraryKey: 'user', libraryId: 1,
    chunkIndex: index, textSource: 'content' as const, pageNumber: index + 1,
    embedding: new Float32Array([1 - item.id / 10, 0]), modelId: getActiveModelId(),
  })));
  const semantic = new SearchEngine({ isReady: () => true, embedQuery: async () => ({ embedding: [1, 0] }) } as any);
  (semantic as any).store = {
    isReady: () => true,
    getAllCached: async () => chunks,
    getChunkTexts: async () => new Map(),
    searchText: async (_query: string, options: any) => chunks.filter(row => row.chunkIndex === 0 &&
      (options.candidateFilter?.(row) ?? true)).slice(0, options.limit).map(row => ({ ...row, score: 1 })),
  };
  const hybrid = new HybridSearchEngine(semantic) as any;
  hybrid.identityNavigationSearch = async () => ({ matched: false, results: [] });
  hybrid.populateItemMetadata = async () => {};
  for (const search of [
    { mode: 'semantic' }, { mode: 'semantic', returnAllChunks: true },
    { mode: 'hybrid' }, { mode: 'hybrid', returnAllChunks: true }, { mode: 'keyword' },
  ]) {
    const options = { ...search, indexingMode: 'full', minSimilarity: 0, semanticTopK: 1, keywordTopK: 1, finalTopK: 1 };
    const [exclude, include, inherited] = await Promise.all([
      hybrid.search('topic', { ...options, excludeBooks: true }),
      hybrid.search('topic', { ...options, excludeBooks: false }),
      hybrid.search('topic', { ...options, semanticTopK: 20, keywordTopK: 20, finalTopK: 20 }),
    ]);
    assert.equal(exclude[0]?.itemId, 3, JSON.stringify(search));
    assert.equal(include[0]?.itemId, 1, JSON.stringify(search));
    assert.ok(inherited.some((result: { itemId?: number }) => result.itemId === 2), JSON.stringify(search));
    assert.ok(inherited.every((result: { itemId?: number }) => result.itemId !== 1), JSON.stringify(search));
  }
  assert.equal(z.Prefs.get('zotseek.excludeBooks'), true);
});

test('Notes of excluded books and chapters do not consume Quick Search slots', async () => {
  const z = installZoteroStub({ 'zotseek.excludeBooks': false });
  z.Libraries = { userLibraryID: 1, get: () => ({ libraryType: 'user' }) };
  const book = { id: 1, key: 'BOOK0001', libraryID: 1, itemType: 'book', isRegularItem: () => true,
    isNote: () => false, getField: () => 'Book', getCreators: () => [] };
  const article = { ...book, id: 2, key: 'ITEM0002', itemType: 'journalArticle', getField: () => 'Article' };
  const chapter = { ...book, id: 3, key: 'CHAP0003', itemType: 'bookSection', getField: () => 'Chapter' };
  const notes = [1, 3].map((parentID, index) => ({
    id: index + 4, parentID, isNote: () => true, getNote: () => '<p>target match</p>',
  }));
  const items = [book, article, chapter, ...notes];
  z.Items = { get: (id: number) => items[id - 1], getAsync: async (ids: number[]) => ids.map(id => items[id - 1]) };
  const bookConditions: string[][] = [];
  z.Search = class {
    addCondition(...condition: string[]) {
      if (condition[2] === 'book' || condition[2] === 'bookSection') bookConditions.push(condition);
    }
    async search() { return [4, 5, 2]; }
  };
  const engine = new HybridSearchEngine({ searchIndexedText: async () => [] } as any) as any;
  engine.populateItemMetadata = async () => {};
  const options = { mode: 'keyword', keywordTopK: 1, finalTopK: 1 };
  const exclude = await engine.search('target', { ...options, excludeBooks: true });
  const inherited = await engine.search('target', options);
  assert.equal(exclude[0]?.itemId, 2);
  assert.equal(inherited[0]?.itemId, 1);
  assert.deepEqual(bookConditions, [['itemType', 'isNot', 'book'], ['itemType', 'isNot', 'bookSection']]);
  assert.equal(z.Prefs.get('zotseek.excludeBooks'), false);
});
