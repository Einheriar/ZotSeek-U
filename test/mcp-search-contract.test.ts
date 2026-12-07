import { test } from 'node:test';
import assert from 'node:assert/strict';
import { installZoteroStub } from './helpers/zotero-stub';
import { CloudDisclosureRequiredError } from '../src/core/cloud-disclosure-error';
import { HybridSearchEngine } from '../src/core/hybrid-search';
import { searchEngine } from '../src/core/search-engine';
import { handleMcpRequest, ZotSeekMCPEndpoint } from '../src/server/mcp-endpoint';
import { handleLibraryMapRequest, handleSearchRequest } from '../src/server/rest-endpoints';
import { API_DOCUMENTATION_PATH, ZotSeekApiDocumentationEndpoint } from '../src/server/api-documentation';

async function rpc(method: string, params?: any): Promise<any> {
  const [status, , body] = await handleMcpRequest({ headers: {}, data: { jsonrpc: '2.0', id: 1, method, params } });
  assert.equal(status, 200);
  return JSON.parse(body!);
}

test('MCP fixes threshold zero without changing UI preferences or REST; component scores retain precision', async () => {
  const z = installZoteroStub({ 'zotseek.minSimilarityPercent': 70, 'zotseek.indexingMode': 'notes' });
  const originalSearch = HybridSearchEngine.prototype.search;
  const originalSmart = HybridSearchEngine.prototype.smartSearch;
  const calls: any[] = [];
  const stub = async (_q: string, options: any): Promise<any[]> => {
    calls.push(options);
    return [{ itemKey: 'ABCDEFGH', libraryKey: 'user', title: 'Cached result',
      itemStatus: 'item_not_found', rrfScore: .651360559463501,
      semanticScore: options.mode === 'keyword' ? null : .601360559463501,
      bm25Score: options.mode === 'semantic' ? undefined : 12.345678901,
      source: 'both', chunkText: 'Evidence', textSource: 'summary' }];
  };
  HybridSearchEngine.prototype.search = stub;
  HybridSearchEngine.prototype.smartSearch = stub;
  try {
    for (const extra of [{}, { min_similarity: .99 }, { min_similarity: 'invalid' }]) {
      const response = await rpc('tools/call', { name: 'search', arguments: { query: 'research relation', ...extra } });
      assert.notEqual(response.result.isError, true);
      const item = JSON.parse(response.result.content[0].text).results[0];
      assert.equal(item.score, .651);
      assert.equal(item.semanticScore, .601360559463501);
      assert.equal(item.bm25Score, 12.345678901);
      assert.equal(item.matchedChunk.snippet, 'Evidence');
      assert.equal(calls.at(-1).minSimilarity, 0);
      assert.equal(calls.at(-1).finalTopK, 10);
    }
    for (const mode of ['keyword', 'semantic']) {
      const response = await rpc('tools/call', { name: 'search', arguments: { query: 'terms', mode, max_results: 1000 } });
      const item = JSON.parse(response.result.content[0].text).results[0];
      assert.equal(item[mode === 'keyword' ? 'semanticScore' : 'bm25Score'], null);
      assert.equal(calls.at(-1).finalTopK, 100);
    }
    await handleSearchRequest({ headers: {}, searchParams: new URLSearchParams('q=terms') });
    assert.equal(calls.at(-1).minSimilarity, .7);
    await handleSearchRequest({ headers: {}, searchParams: new URLSearchParams('q=terms&minSimilarity=0.5') });
    assert.equal(calls.at(-1).minSimilarity, .5);
    assert.equal(z.Prefs.get('zotseek.minSimilarityPercent'), 70);
  } finally {
    HybridSearchEngine.prototype.search = originalSearch;
    HybridSearchEngine.prototype.smartSearch = originalSmart;
  }
});

test('initialize exposes soft workflow instructions while tools retain concise standalone guidance', async () => {
  installZoteroStub();
  const initialized = await rpc('initialize', {
    protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '0' },
  });
  const instructions = initialized.result.instructions;
  assert.match(instructions, /up to 5 meaningfully different searches/);
  assert.match(instructions, /up to 5 more searches/);
  assert.match(instructions, /no more than 4 papers/);
  assert.match(instructions, /Stop when the evidence answers/);
  assert.match(instructions, /soft guidelines, not server quotas/);
  const response = await rpc('tools/list');
  const search = response.result.tools.find((t: any) => t.name === 'search');
  assert.equal('min_similarity' in search.inputSchema.properties, false);
  assert.equal(search.inputSchema.properties.max_results.default, 10);
  assert.equal(search.inputSchema.properties.max_results.maximum, 100);
  assert.equal(search.inputSchema.properties.include_subcollections.default, true);
  assert.equal(search.inputSchema.properties.exclude_books.type, 'boolean');
  assert.equal('default' in search.inputSchema.properties.exclude_books, false);
  assert.ok(search.inputSchema.properties.filter.properties.tag);
  assert.match(search.description, /hybrid\/papers and 10 results/);
  assert.match(search.description, /missing angle/);
  assert.match(search.description, /cloud embedding provider/);
  assert.ok(search.description.length < 900);
  const item = response.result.tools.find((t: any) => t.name === 'get_item');
  assert.match(item.description, /extracted text/);
  assert.match(item.description, /batches of at most 20 pages/);
  assert.match(item.description, /at most 100 pages/);
  assert.match(item.description, /status=partial/);
  assert.match(item.inputSchema.properties.include_pdf.description, /bounded leading prefix/);
  assert.deepEqual(item.inputSchema.properties.include_pdf.enum,
    ['none', 'pages', 'full', 'references']);
  assert.match(item.description, /not_found/);
  assert.match(item.description, /include_pdf=full for no more than 4 papers/);
  assert.ok(item.description.length < 900);
  const libraryMap = response.result.tools.find((t: any) => t.name === 'get_library_map');
  assert.match(libraryMap.description, /complete live collection tree/);
});

test('MCP and REST distinguish blocked Cloud semantics from completed searches with zero hits', async () => {
  const z = installZoteroStub({ 'zotseek.indexingMode': 'notes' });
  const paper = {
    id: 1, key: 'ABCDEFGH', libraryID: 1, itemType: 'journalArticle',
    getField: (field: string) => field === 'title' ? 'A fixture paper' : '',
    getCreators: () => [],
    isRegularItem: () => true,
  };
  z.Libraries.userLibraryID = 1;
  z.Items.get = () => paper;
  z.Items.getAsync = async () => [paper];
  z.Search = class {
    addCondition() {}
    async search() { return []; }
  };
  const original = {
    isReady: searchEngine.isReady, search: searchEngine.search,
    searchPartitionsWithScores: searchEngine.searchPartitionsWithScores, searchIndexedText: searchEngine.searchIndexedText,
  };
  const matchingQuery = 'feline spindle marker';
  let blocked = true;
  let semanticCalls = 0;
  const runSemantic = () => {
    semanticCalls++;
    if (blocked) throw new CloudDisclosureRequiredError();
  };
  searchEngine.isReady = () => true;
  searchEngine.search = async () => { runSemantic(); return []; };
  searchEngine.searchPartitionsWithScores = async () => {
    runSemantic();
    return { resultsByPartition: new Map(), scoresByPartition: new Map() };
  };
  searchEngine.searchIndexedText = async query => query === matchingQuery ? [{
    itemPk: 1, itemId: paper.id, itemKey: paper.key, libraryKey: 'user', chunkIndex: 0, score: 1, rawScore: 2,
    chunkText: matchingQuery, textSource: 'summary',
  }] : [];

  async function search(mode: 'semantic' | 'hybrid' | 'keyword', query: string, granularity = 'papers') {
    const mcp = (await rpc('tools/call', { name: 'search', arguments: { mode, query, granularity } })).result;
    const [status, , restBody] = await handleSearchRequest({
      headers: {}, searchParams: new URLSearchParams({ mode, q: query, granularity }),
    });
    const body = JSON.parse(mcp.content[0].text);
    assert.deepEqual(body, JSON.parse(restBody));
    return { body, status, isError: mcp.isError === true };
  }

  try {
    const semantic = await search('semantic', matchingQuery);
    assert.equal(semantic.status, 403);
    assert.equal(semantic.isError, true);
    assert.equal(semantic.body.code, 'CLOUD_DISCLOSURE_REQUIRED');
    assert.equal('results' in semantic.body, false);

    const hybrid = await search('hybrid', matchingQuery);
    assert.equal(hybrid.status, 200);
    assert.equal(hybrid.isError, false);
    assert.equal(hybrid.body.results[0].itemKey, paper.key);
    assert.equal(hybrid.body.results[0].source, 'keyword');
    assert.equal(hybrid.body.results[0].semanticScore, null);
    assert.equal(hybrid.body.notice.code, 'CLOUD_DISCLOSURE_REQUIRED');
    assert.equal(hybrid.body.notice.fallback, 'keyword');

    const emptyHybrid = await search('hybrid', 'unmatched concept');
    assert.deepEqual(emptyHybrid.body, { results: [], notice: hybrid.body.notice });
    const beforeKeyword = semanticCalls;
    const keyword = await search('keyword', matchingQuery);
    assert.equal(keyword.body.results[0].itemKey, paper.key);
    assert.equal('notice' in keyword.body, false);
    assert.equal(semanticCalls, beforeKeyword);

    z.prefs.set('zotseek.indexingMode', 'full');
    const fullPassages = await search('hybrid', 'unmatched concept', 'passages');
    assert.deepEqual(fullPassages.body, { results: [], notice: hybrid.body.notice });
    z.prefs.set('zotseek.indexingMode', 'abstract');
    const semanticPassages = await search('hybrid', 'unmatched concept', 'passages');
    assert.deepEqual(semanticPassages, semantic);

    blocked = false;
    for (const mode of ['semantic', 'hybrid', 'keyword'] as const) {
      assert.deepEqual(await search(mode, 'unmatched concept'), { body: { results: [] }, status: 200, isError: false });
    }
  } finally {
    Object.assign(searchEngine, original);
  }
});

test('MCP discovers the bundled reference and only reads that resource URI', async () => {
  const z = installZoteroStub();
  const text = '# API reference\n\nPOST /zotseek/index-jobs\n';
  const reads: string[] = [];
  z.File = { getContentsFromURLAsync: async (uri: string) => { reads.push(uri); return text; } };
  const init = await rpc('initialize', { protocolVersion: '2025-06-18' });
  const uri = 'zotseek://docs/commands';
  assert.deepEqual(init.result.capabilities.resources, {});
  assert.ok(init.result.instructions.includes(uri));
  assert.ok(init.result.instructions.includes(`GET ${API_DOCUMENTATION_PATH}`));
  assert.equal((await rpc('resources/list')).result.resources[0].uri, uri);
  assert.deepEqual((await rpc('resources/templates/list')).result.resourceTemplates, []);
  assert.deepEqual(reads, []);
  assert.equal((await rpc('resources/read')).error.code, -32602);
  assert.equal((await rpc('resources/read', { uri: 'zotseek://docs/missing' })).error.code, -32002);
  assert.deepEqual(reads, []);
  const resource = (await rpc('resources/read', { uri })).result.contents[0];
  assert.deepEqual(resource, { uri, mimeType: 'text/markdown', text });
  assert.deepEqual(reads, ['chrome://zotseek/content/docs/MCP.md']);
  const [status, headers, body] = await ZotSeekApiDocumentationEndpoint.prototype.init({ headers: {} });
  assert.equal(status, 200);
  assert.equal(headers['Content-Type'], 'text/plain; charset=utf-8');
  assert.equal(body, resource.text);
  assert.equal((await ZotSeekApiDocumentationEndpoint.prototype.init({ headers: { origin: 'https://example.invalid' } }))[0], 403);
  assert.equal(reads.length, 2);
});

test('MCP forwards both book overrides without changing the default or exposing them on REST', async () => {
  const z = installZoteroStub({ 'zotseek.excludeBooks': true });
  const originalSearch = HybridSearchEngine.prototype.search;
  const originalSmart = HybridSearchEngine.prototype.smartSearch;
  const seen = new Map<string, boolean | undefined>();
  const search: typeof originalSearch = async (query, options) => {
    seen.set(query, options?.excludeBooks);
    return [];
  };
  HybridSearchEngine.prototype.search = search;
  HybridSearchEngine.prototype.smartSearch = search;
  try {
    const responses = await Promise.all([true, false, undefined].map(exclude_books => rpc('tools/call', {
      name: 'search', arguments: { query: String(exclude_books), exclude_books },
    })));
    assert.ok(responses.every(response => !response.result.isError));
    assert.deepEqual([...seen.entries()].sort(), [['false', false], ['true', true], ['undefined', undefined]]);
    for (const exclude_books of ['false', null, 0]) {
      const invalid = await rpc('tools/call', { name: 'search', arguments: { query: 'invalid', exclude_books } });
      assert.equal(invalid.result.isError, true);
      assert.match(invalid.result.content[0].text, /exclude_books must be a boolean/);
    }
    assert.ok(!seen.has('invalid'));
    await handleSearchRequest({ headers: {}, searchParams: new URLSearchParams('q=rest&excludeBooks=false') });
    assert.ok(seen.has('rest'));
    assert.equal(seen.get('rest'), undefined);
    assert.equal(z.Prefs.get('zotseek.excludeBooks'), true);
  } finally {
    HybridSearchEngine.prototype.search = originalSearch;
    HybridSearchEngine.prototype.smartSearch = originalSmart;
  }
});

test('MCP and REST library maps include nested and empty collections in the requested library', async () => {
  const z = installZoteroStub();
  z.Libraries = { userLibraryID: 1, get: (id: number) => ({ name: id === 1 ? 'Personal Library' : 'Group' }) };
  z.Groups = { getLibraryIDFromGroupID: (id: number) => id === 42 ? 7 : false };
  const collections = [
    { id: 1, key: 'ROOT0001', name: 'Root', libraryID: 1, parentID: false },
    { id: 2, key: 'CHILD001', name: '2026-09', libraryID: 1, parentID: 1 },
    { id: 3, key: 'GRAND001', name: 'Empty grandchild', libraryID: 1, parentID: 2 },
    { id: 4, key: 'ROOT0002', name: 'Group root', libraryID: 7, parentID: false },
    { id: 5, key: 'CHILD002', name: 'Empty group child', libraryID: 7, parentID: 4 },
  ];
  z.Collections = { getByLibrary: (id: number, recursive = false) =>
    collections.filter(collection => collection.libraryID === id && (recursive || !collection.parentID)),
  };
  for (const libraryKey of ['user', 'group:42']) {
    const response = await rpc('tools/call', {
      name: 'get_library_map', arguments: { library_key: libraryKey },
    });
    assert.equal(response.result.isError, undefined);
    const payload = JSON.parse(response.result.content[0].text);
    assert.equal(payload.libraryKey, libraryKey);
    assert.deepEqual(payload.collections, libraryKey === 'user' ? [
      { collectionKey: 'ROOT0001', name: 'Root', children: [
        { collectionKey: 'CHILD001', name: '2026-09', children: [
          { collectionKey: 'GRAND001', name: 'Empty grandchild', children: [] },
        ] },
      ] },
    ] : [
      { collectionKey: 'ROOT0002', name: 'Group root', children: [
        { collectionKey: 'CHILD002', name: 'Empty group child', children: [] },
      ] },
    ]);
    const [status, , body] = await handleLibraryMapRequest({
      headers: {}, searchParams: new URLSearchParams({ libraryKey }),
    });
    assert.equal(status, 200);
    assert.deepEqual(JSON.parse(body!), payload);
  }
});

test('collection scope is resolved once and live tag filtering fills the final window', async () => {
  const z = installZoteroStub({ 'zotseek.indexingMode': 'notes' });
  const makeItem = (id: number, key: string, year: string, tags: string[]) => ({
    id, key, libraryID: 1, itemType: 'journalArticle', deleted: false,
    isRegularItem: () => true,
    getField: (field: string) => ({ title: `Paper ${id}`, date: year } as Record<string, string>)[field] || '',
    getCreators: () => [],
    getTags: () => tags.map(tag => ({ tag })),
    getBestAttachment: async () => null,
  });
  const items = new Map<number, any>([
    [1, makeItem(1, 'PAPER001', '2019', [])],
    [2, makeItem(2, 'PAPER002', '2024', ['Review'])],
    [3, makeItem(3, 'PAPER003', '2023', ['Review'])],
  ]);
  const searchConditions: Array<Array<[string, string, string]>> = [];
  z.Libraries = {
    userLibraryID: 1,
    get: () => ({ libraryType: 'user', name: 'Personal Library' }),
  };
  z.Collections = {
    getByLibraryAndKey: (libraryId: number, key: string) =>
      libraryId === 1 && key === 'ROOT0001'
        ? { id: 10, key, name: 'Root', libraryID: 1 }
        : null,
  };
  z.Search = class {
    private conditions: Array<[string, string, string]> = [];
    constructor() { searchConditions.push(this.conditions); }
    addCondition(field: string, operator: string, value: string): void {
      this.conditions.push([field, operator, value]);
    }
    async search(): Promise<number[]> { return [1, 2, 3]; }
  };
  z.Items = {
    get: (id: number) => items.get(id),
    getAsync: async (ids: number[]) => ids.map(id => items.get(id)),
    getByLibraryAndKey: () => null,
  };

  const originalSearch = HybridSearchEngine.prototype.search;
  const originalSmart = HybridSearchEngine.prototype.smartSearch;
  const calls: any[] = [];
  const stub = async (_query: string, options: any): Promise<any[]> => {
    calls.push(options);
    assert.equal(options.candidateFilter({ libraryKey: 'user', itemKey: 'PAPER002', itemId: 2 }), true);
    assert.equal(options.candidateFilter({ libraryKey: 'user', itemKey: 'OUTSIDE1', itemId: 99 }), false);
    const ranked = [1, 2, 3].map((id, index) => ({
      itemId: id,
      itemKey: items.get(id).key,
      libraryKey: 'user',
      title: `Paper ${id}`,
      creators: '',
      year: Number(items.get(id).getField('date')),
      rrfScore: 1 - index * 0.1,
      semanticScore: 1 - index * 0.1,
      keywordScore: null,
      source: 'semantic',
    }));
    return ranked.filter(options.postFilter).slice(0, options.finalTopK);
  };
  HybridSearchEngine.prototype.search = stub;
  HybridSearchEngine.prototype.smartSearch = stub;
  try {
    const response = await rpc('tools/call', {
      name: 'search',
      arguments: {
        query: 'topic', library_key: 'user', collection_key: 'ROOT0001',
        max_results: 2, filter: { tag: 'Review' },
      },
    });
    const payload = JSON.parse(response.result.content[0].text);
    assert.deepEqual(payload.results.map((entry: any) => entry.itemKey), ['PAPER002', 'PAPER003']);
    assert.equal(calls[0].includeSubcollections, true);
    assert.ok(searchConditions[0].some(([field]) => field === 'recursive'));

    const [restStatus] = await handleSearchRequest({
      headers: {},
      searchParams: new URLSearchParams(
        'q=topic&libraryKey=user&collectionKey=ROOT0001&includeSubcollections=false&tag=Review',
      ),
    });
    assert.equal(restStatus, 200);
    assert.equal(calls[1].includeSubcollections, false);
    assert.ok(!searchConditions[1].some(([field]) => field === 'recursive'));
  } finally {
    HybridSearchEngine.prototype.search = originalSearch;
    HybridSearchEngine.prototype.smartSearch = originalSmart;
  }
});

test('MCP 2025-03-26 receives mixed JSON-RPC batches and omits notification responses', async () => {
  installZoteroStub();
  const [status, contentType, body] = await handleMcpRequest({
    method: 'POST',
    headers: { 'mcp-protocol-version': '2025-03-26' },
    data: [
      { jsonrpc: '2.0', id: 'list', method: 'tools/list' },
      { jsonrpc: '2.0', method: 'notifications/initialized' },
      { jsonrpc: '2.0', id: 2, method: 'ping' },
      { nope: true },
    ],
  });
  assert.equal(status, 200);
  assert.equal(contentType, 'application/json');
  const responses = JSON.parse(body);
  assert.deepEqual(responses.map((entry: any) => entry.id), ['list', 2, null]);
  assert.equal(responses[0].result.tools.length, 9);
  assert.deepEqual(responses[1].result, {});
  assert.equal(responses[2].error.code, -32600);

  const [notificationStatus, , notificationBody] = await handleMcpRequest({
    method: 'POST',
    headers: { 'mcp-protocol-version': '2025-03-26' },
    data: [
      { jsonrpc: '2.0', method: 'notifications/initialized' },
      { jsonrpc: '2.0', method: 'ping' },
    ],
  });
  assert.equal(notificationStatus, 202);
  assert.equal(notificationBody, '');
});

test('MCP batch boundaries reject empty, initialization, and the 2025-06 contract', async () => {
  installZoteroStub();
  const [emptyStatus, , emptyBody] = await handleMcpRequest({ headers: {}, data: [] });
  assert.equal(emptyStatus, 400);
  assert.equal(JSON.parse(emptyBody).error.code, -32600);

  const [initStatus, , initBody] = await handleMcpRequest({
    headers: { 'mcp-protocol-version': '2025-03-26' },
    data: [{
      jsonrpc: '2.0', id: 1, method: 'initialize',
      params: { protocolVersion: '2025-03-26' },
    }],
  });
  assert.equal(initStatus, 200);
  assert.match(JSON.parse(initBody)[0].error.message, /must not be sent.*batch/);

  const [newStatus, , newBody] = await handleMcpRequest({
    headers: { 'mcp-protocol-version': '2025-06-18' },
    data: [{ jsonrpc: '2.0', id: 1, method: 'ping' }],
  });
  assert.equal(newStatus, 400);
  assert.match(JSON.parse(newBody).error.message, /not supported.*2025-06-18/);
});

test('MCP endpoint explicitly returns 405 for GET when SSE is unavailable', async () => {
  installZoteroStub();
  assert.deepEqual((ZotSeekMCPEndpoint as any).prototype.supportedMethods, ['POST', 'GET']);
  const [status, contentType, body] = await handleMcpRequest({ method: 'GET', headers: {} });
  assert.equal(status, 405);
  assert.equal(contentType, 'text/plain');
  assert.equal(body, 'Method Not Allowed');
});
