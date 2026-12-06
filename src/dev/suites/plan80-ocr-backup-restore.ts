import { selfTest, scenario, assertEq, assertTrue } from '../self-test';
import { buildOcrBackupHtml, parseAndVerifyOcrBackupHtml } from '../../utils/ocr-backup-html';

declare const Zotero: any;
declare const IOUtils: any;
declare const PathUtils: any;

const OCR_SOURCE = 'zotero-fulltext-cache';

async function loadPlan80Files(): Promise<{ request: any; fixture: any }> {
  const requestPath = PathUtils.join(Zotero.Profile.dir, 'plan80-request.json');
  const request = JSON.parse(await IOUtils.readUTF8(requestPath));
  if (request.syncDisabled !== true || request.cloudDisabled !== true || request.httpPort !== 23180) {
    throw new Error('Plan 80 runtime safety flags or port are not enabled');
  }
  if (Zotero.DataDirectory.dir !== request.dataDir) {
    throw new Error('Plan 80 suite is running against the wrong Zotero data directory');
  }
  const fixture = JSON.parse(await IOUtils.readUTF8(PathUtils.join(request.base, 'fixture.json')));
  return { request, fixture };
}

async function searchItemChunks(query: string, itemKey: string): Promise<any[]> {
  const results = await Zotero.ZotSeek.api.search(query, {
    topK: 100,
    minSimilarity: -1,
    returnAllChunks: true,
  });
  return results.filter((result: any) => result.itemKey === itemKey);
}

selfTest.register('plan80-ocr-backup-restore', async () => {
  const { request, fixture } = await loadPlan80Files();
  const api = Zotero.ZotSeek?.api;
  const scenarios = [];

  if (request.stage === 2) {
    scenarios.push(await scenario('restored OCR backup index and provenance survive Zotero restart', async () => {
      const status = await api.getItemIndexStatus({ libraryKey: fixture.libraryKey, itemKey: fixture.itemKey });
      assertTrue(status.indexed, 'restored OCR index missing after restart');
      assertEq(status.pdfAttachmentKey, fixture.pdfAttachmentKey, 'PDF provenance lost after restart');
      assertEq(status.lastPdfAttempt?.pdfTextSource, OCR_SOURCE, 'cache source lost after restart');
      const p2 = await searchItemChunks('PLAN80_OCR_PAGE_TWO_CANARY', fixture.itemKey);
      assertTrue(p2.some((r: any) => r.pageNumber === 2 && r.pdfAttachmentKey === fixture.pdfAttachmentKey),
        'page 2 OCR canary not searchable after restart');
      const preview = await api.restoreOcrBackup({
        libraryKey: fixture.libraryKey,
        itemKey: fixture.itemKey,
        dryRun: true,
      });
      assertEq(preview.outcome, 'preview', 'post-restart preview outcome should be preview');
      assertEq(preview.counts.alreadyCurrent, 1, 'post-restart preview should report already_current');
    }));
    return scenarios;
  }

  scenarios.push(await scenario('dry_run=true previews restore with zero cache or index writes', async () => {
    const preview = await api.restoreOcrBackup({
      libraryKey: fixture.libraryKey,
      itemKey: fixture.itemKey,
    });
    assertEq(preview.dryRun, true, 'dryRun should default to true');
    assertEq(preview.outcome, 'preview', 'dry-run should return preview');
    assertEq(preview.counts.backupsFound, 1, 'should find 1 OCR Backup HTML');
    assertEq(preview.counts.restoredAndIndexed, 1, 'should plan 1 cache restore + index');
    assertEq(preview.items[0]?.status, 'would_restore_and_index', 'item status should be would_restore_and_index');

    const status = await api.getItemIndexStatus({ libraryKey: fixture.libraryKey, itemKey: fixture.itemKey });
    assertEq(status.indexed, false, 'dry_run must not write index');
    assertTrue(!(await IOUtils.exists(fixture.cachePath)), 'dry_run must not create .zotero-ft-cache');
  }));

  scenarios.push(await scenario('dry_run=false restores .zotero-ft-cache and indexes all OCR pages', async () => {
    const result = await api.restoreOcrBackup({
      libraryKey: fixture.libraryKey,
      itemKey: fixture.itemKey,
      dryRun: false,
    });
    assertEq(result.outcome, 'completed', `restore failed: ${JSON.stringify(result)}`);
    assertEq(result.counts.restoredAndIndexed, 1, 'should restore and index 1 item');
    assertEq(result.items[0]?.status, 'restored_and_indexed', 'status should be restored_and_indexed');
    assertTrue(await IOUtils.exists(fixture.cachePath), '.zotero-ft-cache should exist after restore');

    const pageInfo = await Zotero.Fulltext.getPages(fixture.pdfAttachmentId);
    assertEq(Number(pageInfo?.indexedPages), 3, 'Fulltext indexedPages should be 3');
    assertEq(Number(pageInfo?.total ?? pageInfo?.totalPages), 3, 'Fulltext totalPages should be 3');

    const p2 = await searchItemChunks('PLAN80_OCR_PAGE_TWO_CANARY', fixture.itemKey);
    const p3 = await searchItemChunks('PLAN80_OCR_PAGE_THREE_CANARY', fixture.itemKey);
    assertTrue(p2.some((r: any) => r.pageNumber === 2 && r.pdfAttachmentKey === fixture.pdfAttachmentKey),
      'page 2 OCR text not indexed');
    assertTrue(p3.some((r: any) => r.pageNumber === 3 && r.pdfAttachmentKey === fixture.pdfAttachmentKey),
      'page 3 OCR text not indexed');
  }));

  scenarios.push(await scenario('tampered backup HTML fails verification without damaging cache or index', async () => {
    const originalHtml = await IOUtils.readUTF8(fixture.backupHtmlPath);
    await IOUtils.writeUTF8(fixture.backupHtmlPath, originalHtml.replace('PLAN80_OCR_PAGE_TWO_CANARY', 'TAMPERED'));
    try {
      const res = await api.restoreOcrBackup({
        libraryKey: fixture.libraryKey,
        itemKey: fixture.itemKey,
        dryRun: false,
        force: true,
      });
      assertEq(res.outcome, 'failed', 'tampered HTML must fail');
      assertEq(res.items[0]?.reason?.code, 'backup_sha256_mismatch', 'expected backup_sha256_mismatch');
      const p2 = await searchItemChunks('PLAN80_OCR_PAGE_TWO_CANARY', fixture.itemKey);
      assertTrue(p2.length > 0, 'existing index must be preserved after tampered HTML rejection');
    } finally {
      await IOUtils.writeUTF8(fixture.backupHtmlPath, originalHtml);
    }
  }));

  scenarios.push(await scenario('revised OCR backup HTML and cache trigger re-indexing rather than false already_current', async () => {
    const originalHtml = await IOUtils.readUTF8(fixture.backupHtmlPath);
    const parsedOriginal = await parseAndVerifyOcrBackupHtml(originalHtml);
    assertTrue(parsedOriginal.ok, `fixture HTML should parse cleanly: ${JSON.stringify(parsedOriginal)}`);
    if (!parsedOriginal.ok) return;

    const revisedPages = parsedOriginal.pages.map(page =>
      page.replace('PLAN80_OCR_PAGE_TWO_CANARY', 'PLAN81_REVISED_PAGE_TWO_FJORD'),
    );
    const rebuilt = await buildOcrBackupHtml({
      sourcePdfKey: parsedOriginal.meta.sourcePdfKey,
      sourceParentKey: parsedOriginal.meta.sourceParentKey,
      pages: revisedPages,
      ocrModel: parsedOriginal.meta.ocrModel,
      updatedAt: parsedOriginal.meta.updatedAt,
      sourcePdfSha256: parsedOriginal.meta.sourcePdfSha256,
    });
    const revisedRaw = rebuilt.rawContent;
    const revisedHtml = rebuilt.html;

    try {
      await IOUtils.writeUTF8(fixture.backupHtmlPath, revisedHtml);
      const attachment = Zotero.Items.get(fixture.pdfAttachmentId);
      const currentVersion = Number(await Zotero.Fulltext.getItemVersion(attachment.id)) || 0;
      await Zotero.Fulltext.setItemContent(
        attachment.libraryID,
        attachment.key,
        {
          content: revisedRaw,
          indexedChars: revisedRaw.length,
          totalChars: revisedRaw.length,
          indexedPages: 3,
          totalPages: 3,
        },
        currentVersion + 1,
      );
      await Zotero.Fulltext.indexSyncedContent(attachment.id);

      const preview = await api.restoreOcrBackup({
        libraryKey: fixture.libraryKey,
        itemKey: fixture.itemKey,
        dryRun: true,
      });
      assertEq(preview.counts.alreadyCurrent, 0, 'revised OCR must not report already_current');
      assertEq(preview.counts.indexOnly, 1, 'revised OCR with updated cache should plan index_only');
      assertEq(preview.items[0]?.status, 'would_index_only', 'status should be would_index_only');

      const applied = await api.restoreOcrBackup({
        libraryKey: fixture.libraryKey,
        itemKey: fixture.itemKey,
        dryRun: false,
      });
      assertEq(applied.outcome, 'completed', `revised OCR index_only failed: ${JSON.stringify(applied)}`);
      assertEq(applied.items[0]?.status, 'indexed_only', 'status should be indexed_only');
      const revisedHits = await searchItemChunks('PLAN81_REVISED_PAGE_TWO_FJORD', fixture.itemKey);
      assertTrue(revisedHits.some((r: any) => r.pageNumber === 2 && r.pdfAttachmentKey === fixture.pdfAttachmentKey),
        'revised page 2 OCR canary not indexed');
    } finally {
      await IOUtils.writeUTF8(fixture.backupHtmlPath, originalHtml);
      await api.restoreOcrBackup({
        libraryKey: fixture.libraryKey,
        itemKey: fixture.itemKey,
        dryRun: false,
        force: true,
      });
    }
  }));

  return scenarios;
});
