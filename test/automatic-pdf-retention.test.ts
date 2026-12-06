import { test } from 'node:test';
import assert from 'node:assert/strict';
import { installZoteroStub } from './helpers/zotero-stub';
import '../src/index';
import { textExtractor } from '../src/core/text-extractor';

test('automatic Full re-index protects existing text while the same PDF is attached', async () => {
  const plugin = (globalThis as any).Zotero.ZotSeek;
  const z = installZoteroStub({ 'zotseek.indexingMode': 'full', 'zotseek.embeddingModel': 'multilingual-e5-base' });
  z.Libraries = { userLibraryID: 1, get: () => ({ id: 1, libraryType: 'user' }) };
  z.Items.get = (id: number) => ({ key: `PDF0000${id - 10}`, isPDFAttachment: () => true });
  z.ProgressWindow = class {
    changeHeadline() {}
    show() {}
    startCloseTimer() {}
    ItemProgress = class { setIcon() {} setText() {} };
  };
  plugin.ensureOperationalModel = () => true;
  plugin.ensureChunkStrategyWritable = async () => true;
  plugin.ensureStoreReady = async () => {};
  const consideredForReplacement: string[] = [];
  plugin.vectorStore = {
    isIndexedByIdentity: async () => true,
    getItemIndexSources: async (_libraryKey: string, itemKey: string) => itemKey === 'ITEM0004'
      ? { sources: ['summary'] }
      : itemKey === 'ITEM0005' ? { sources: ['content'] }
      : { sources: ['summary', 'content'], pdfAttachmentKey: 'PDF00001' },
    needsReindexByIdentity: async (_libraryKey: string, itemKey: string) => {
      consideredForReplacement.push(itemKey);
      return false;
    },
  };
  const items = [1, 2, 3, 4, 5, 6].map(id => ({
    id, key: `ITEM000${id}`, libraryID: 1,
    getField: () => 'Fixture', getAttachments: () => id === 2 ? [12] : [11],
  }));
  const original = textExtractor.extractChunksFromItems;
  textExtractor.extractChunksFromItems = async () => items.map(item => ({
    ...item, itemId: item.id, itemKey: item.key, libraryId: 1, title: 'Fixture', abstract: null,
    chunks: [], contentHash: 'hash', wasTruncated: item.id === 3, pagesTotal: 1, pagesIndexed: item.id === 6 ? 1 : 0,
    pdfDiagnostic: { status: 'partial', reason: item.id === 3 ? 'chunk_limit' : 'unavailable', pagesIndexed: 0, pagesTotal: 1 },
  }));
  try {
    const result = await plugin.indexItemsSilent(items);
    assert.deepEqual(result.successfulIds, [2, 3, 4, 6]);
    assert.equal(result.attempts.get(1)?.reason, 'preserved');
    assert.deepEqual(consideredForReplacement, ['ITEM0002', 'ITEM0003', 'ITEM0004', 'ITEM0006']);
  } finally {
    textExtractor.extractChunksFromItems = original;
  }
});
