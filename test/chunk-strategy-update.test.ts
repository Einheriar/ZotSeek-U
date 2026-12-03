import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getIndexedChunkStrategy, preservesIndexedPdfText } from '../src/core/chunk-strategy-update';
import { serializeIndexConfigFingerprint } from '../src/core/index-freshness';

test('only a recorded item or legacy model version establishes the strategy', () => {
  const fingerprint = serializeIndexConfigFingerprint({
    indexContractVersion: 1,
    mode: 'full',
    maxChunksPerPaper: 100,
    chunkStrategyVersion: 10,
    modelInputPolicy: 'fixture',
    pdfSourceIdentityVersion: 1,
  });
  assert.equal(getIndexedChunkStrategy(fingerprint, 9), 10);
  assert.equal(getIndexedChunkStrategy('legacy-hash', 9), 9);
  assert.equal(getIndexedChunkStrategy(undefined, undefined), undefined);
});

test('PDF text coverage tolerates new splits and whitespace but blocks lost OCR', () => {
  const paragraph = 'A scanned original includes the irreplaceable OCR sentence on page fourteen.';
  const split = [
    paragraph.slice(0, 58).replace('scanned original', 'scanned \noriginal'),
    paragraph.slice(26),
  ];
  assert.equal(preservesIndexedPdfText([paragraph], split), true);
  assert.equal(preservesIndexedPdfText([paragraph], ['PDF cover page']), false);
  assert.equal(preservesIndexedPdfText([paragraph], ['']), false);
  assert.equal(preservesIndexedPdfText([paragraph], [paragraph.replace('irreplaceable', 'missing')]), false);
});
