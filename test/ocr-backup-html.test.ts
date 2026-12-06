import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildOcrBackupHtml,
  defaultOcrBackupFilename,
  defaultOcrBackupTitle,
  hasOcrBackupHeadMarker,
  isHtmlAttachmentContentType,
  parseAndVerifyOcrBackupHtml,
  sha256Hex,
} from '../src/utils/ocr-backup-html';

test('docs/OCR_BACKUP_FORMAT.md minimal v1 example parses and passes SHA-256 verification', async () => {
  const docPath = path.resolve(process.cwd(), 'docs/OCR_BACKUP_FORMAT.md');
  const markdown = fs.readFileSync(docPath, 'utf8');
  const blocks = Array.from(markdown.matchAll(/```html\r?\n([\s\S]*?)\r?\n```/g));
  const example = blocks.find(match => match[1].includes('<!DOCTYPE html>'));
  assert.ok(example, 'Minimal HTML example block should exist in docs/OCR_BACKUP_FORMAT.md');

  const parsed = await parseAndVerifyOcrBackupHtml(example[1]);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.meta.version, '1');
  assert.equal(parsed.meta.sourcePdfKey, 'H7NXLIGH');
  assert.equal(parsed.meta.sourceParentKey, 'SURVMGIB');
  assert.equal(parsed.meta.pagesTotal, 2);
  assert.equal(parsed.source, 'dom-sections');
  assert.deepEqual(parsed.pages, ['First page OCR text...', 'Second page OCR text...']);
  assert.equal(parsed.rawContent, 'First page OCR text...\fSecond page OCR text...');
});

test('round-trip build and parse is lossless with blank pages, CJK, XML symbols, and CRLF', async () => {
  const sourcePdfSha = await sha256Hex(new Uint8Array([0x25, 0x50, 0x44, 0x46]));
  const pages = [
    '',
    '第一页：p < 0.05 && x > 0\r\n保留字面实体 &amp; &lt;tag&gt; "quotes" \'single\'',
    '',
    'Page 4: α + β <= γ\nSecond paragraph',
  ];
  const built = await buildOcrBackupHtml({
    sourcePdfKey: 'h7nxligh',
    sourceParentKey: 'survmgib',
    pages,
    ocrModel: 'mineru-2.5',
    updatedAt: '2026-12-06T02:15:00Z',
    sourcePdfSha256: sourcePdfSha,
  });

  assert.equal(defaultOcrBackupTitle('h7nxligh'), 'OCR Backup [H7NXLIGH]');
  assert.equal(defaultOcrBackupFilename('h7nxligh'), 'OCR Backup [H7NXLIGH].html');
  assert.equal(hasOcrBackupHeadMarker(built.html.slice(0, 4096)), true);

  const parsed = await parseAndVerifyOcrBackupHtml(built.html);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.source, 'dom-sections');
  assert.equal(parsed.meta.sourcePdfKey, 'H7NXLIGH');
  assert.equal(parsed.meta.sourceParentKey, 'SURVMGIB');
  assert.equal(parsed.meta.pagesTotal, 4);
  assert.equal(parsed.meta.ftSha256, built.sha256);
  assert.equal(parsed.meta.ocrModel, 'mineru-2.5');
  assert.equal(parsed.meta.updatedAt, '2026-12-06T02:15:00Z');
  assert.equal(parsed.meta.sourcePdfSha256, sourcePdfSha);
  assert.equal(parsed.rawContent, built.rawContent);
  assert.deepEqual(parsed.pages, [
    '',
    '第一页：p < 0.05 && x > 0\n保留字面实体 &amp; &lt;tag&gt; "quotes" \'single\'',
    '',
    'Page 4: α + β <= γ\nSecond paragraph',
  ]);
});

test('JSON reserve slot takes precedence and safely handles </script> text', async () => {
  const pages = ['Cover text', 'Literal </script> tag & formula x < y'];
  const built = await buildOcrBackupHtml({
    sourcePdfKey: 'PDFKEY01',
    sourceParentKey: 'PARENT01',
    pages,
    includeJsonSlot: true,
  });
  const parsed = await parseAndVerifyOcrBackupHtml(built.html);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.source, 'json-slot');
  assert.deepEqual(parsed.pages, pages);
  assert.equal(parsed.rawContent, built.rawContent);
});

test('parser handles out-of-order sections, single quotes, and attribute reordering', async () => {
  const raw = 'Page one\fPage two';
  const sha = await sha256Hex(raw);
  const html = `<!DOCTYPE html>
<html>
<head>
  <META content='1' name='zotseek-ocr-backup-version' />
  <meta content="PDFKEY01" name="zotseek-source-pdf">
  <meta content="PARENT01" name="zotseek-source-parent">
  <meta content="2" name="zotseek-pages-total">
  <meta content="${sha}" name="zotseek-ft-sha256">
</head>
<body>
  <main id="zotseek-ocr-pages">
    <section data-page="2" class="extra ocr-page"><div class="ocr-page-text">Page two</div></section>
    <section data-page="1" class="ocr-page"><div class="ocr-page-text">Page one</div></section>
  </main>
</body>
</html>`;
  const parsed = await parseAndVerifyOcrBackupHtml(html);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.deepEqual(parsed.pages, ['Page one', 'Page two']);
});

test('parser rejects non-backup, corrupted, tampered, and invalid-sequence HTML with stable codes', async () => {
  assert.equal(isHtmlAttachmentContentType('text/html'), true);
  assert.equal(isHtmlAttachmentContentType('text/html; charset=utf-8'), true);
  assert.equal(isHtmlAttachmentContentType('application/pdf'), false);

  const nonBackup = await parseAndVerifyOcrBackupHtml('<html><head><title>Snapshot</title></head><body>Hi</body></html>');
  assert.equal(nonBackup.ok, false);
  if (!nonBackup.ok) assert.equal(nonBackup.code, 'not_ocr_backup');

  const built = await buildOcrBackupHtml({
    sourcePdfKey: 'PDFKEY01',
    sourceParentKey: 'PARENT01',
    pages: ['Alpha', 'Beta'],
  });

  const wrongVersion = await parseAndVerifyOcrBackupHtml(
    built.html.replace('content="1"', 'content="2"'),
  );
  assert.equal(wrongVersion.ok, false);
  if (!wrongVersion.ok) assert.equal(wrongVersion.code, 'unsupported_version');

  const tampered = await parseAndVerifyOcrBackupHtml(
    built.html.replace('Beta', 'Gamma'),
  );
  assert.equal(tampered.ok, false);
  if (!tampered.ok) assert.equal(tampered.code, 'sha256_mismatch');

  const missingContainer = await parseAndVerifyOcrBackupHtml(
    built.html.replace('id="zotseek-ocr-pages"', 'id="other"'),
  );
  assert.equal(missingContainer.ok, false);
  if (!missingContainer.ok) assert.equal(missingContainer.code, 'missing_pages_container');

  const gapPage = await parseAndVerifyOcrBackupHtml(
    built.html.replace('data-page="2"', 'data-page="3"'),
  );
  assert.equal(gapPage.ok, false);
  if (!gapPage.ok) assert.equal(gapPage.code, 'invalid_page_sequence');

  const badMeta = await parseAndVerifyOcrBackupHtml(
    built.html.replace('content="PDFKEY01"', 'content="BAD"'),
  );
  assert.equal(badMeta.ok, false);
  if (!badMeta.ok) assert.equal(badMeta.code, 'invalid_meta');

  const emptyBuilt = await buildOcrBackupHtml({
    sourcePdfKey: 'PDFKEY01',
    sourceParentKey: 'PARENT01',
    pages: ['   ', '\n\t'],
  });
  const emptyParsed = await parseAndVerifyOcrBackupHtml(emptyBuilt.html);
  assert.equal(emptyParsed.ok, false);
  if (!emptyParsed.ok) assert.equal(emptyParsed.code, 'empty_content');

  const badJson = await parseAndVerifyOcrBackupHtml(
    built.html.replace('</main>', '</main><script type="application/json" id="zotseek-ocr-pages-json">{bad</script>'),
  );
  assert.equal(badJson.ok, false);
  if (!badJson.ok) assert.equal(badJson.code, 'invalid_json_slot');
});
