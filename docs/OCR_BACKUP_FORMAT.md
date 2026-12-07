# OCR Backup HTML Format (v1)

This specification defines a durable, lossless, per-PDF **OCR Backup HTML** attachment format for external OCR workflows collaborating with ZotSeek-U (`pdf_text_source: "zotero-fulltext-cache"`).

OCR is performed externally. ZotSeek-U can turn submitted page text into a validated backup attachment via `POST /zotseek/create-ocr-backup`. A separate, on-demand restore is available through `restore_ocr_backup` (MCP), `POST /zotseek/restore-ocr-backup` (REST), and `Zotero.ZotSeek.api.restoreOcrBackup()` (JavaScript API). Both operations default to preview. Routine batch indexing, auto-sync, and full rebuilds continue to read the PDF and other configured indexing sources. The original PDF bytes are preserved.

---

## 1. Terminology and Data Flow

To avoid ambiguity across UI, documentation, and automation scripts:

| Term (EN) | Term (ZH) | Meaning |
|---|---|---|
| `zotero-fulltext-cache` | `zotero-fulltext-cache` | Stable machine value for ZotSeek's `pdf_text_source` / `pdfTextSource` parameter |
| Zotero full-text cache | Zotero 全文缓存 | Zotero's own `.zotero-ft-cache` file and `fulltextItems` metadata (volatile derived cache; Zotero may overwrite or clear it on re-indexing) |
| OCR Backup HTML | OCR 备份 HTML | Durable `text/html` child attachment following this v1 specification |

### One-Way Data Flow

```text
External OCR page array pages[] (length = physical PDF pages)
   └──▶ POST /zotseek/create-ocr-backup → verified sibling OCR Backup HTML attachment
          └──▶ POST /zotseek/restore-ocr-backup → source PDF full-text cache → ZotSeek index
```

- **Never modify the original PDF.** Source PDF attachments remain untouched.
- **Never write directly to `zotero.sqlite` or `fulltext.sqlite`.** Always use the Zotero local API while Zotero is running.

---

## 2. Attachment Uniqueness, MIME Type, and Naming

- **Uniqueness scope:** Keep one active OCR Backup HTML attachment per `libraryKey`, parent `itemKey`, and source PDF `attachmentKey`. Each PDF under a parent item may have its own backup. An explicit replacement saves and verifies the new HTML before moving the previous attachment to the Trash.
- **MIME type:** `text/html` (standard imported child attachment under the same parent item as the source PDF).
- **Default title:** `OCR Backup [<pdfKey>]`
- **Default filename:** `OCR Backup [<pdfKey>].html` (where `<pdfKey>` is the 8-character Zotero attachment key of the source PDF, e.g. `H7NXLIGH`).
- **Discovery and deduplication priority:**
  1. Authoritative check: parse `<head>` metadata for `<meta name="zotseek-ocr-backup-version" content="1">` and `<meta name="zotseek-source-pdf" content="<pdfKey>">`.
  2. Inspect the metadata of readable HTML child attachments. A renamed backup can still be identified by its metadata. If an attachment with the reserved name is unreadable, resolve the conflict before saving another backup for that PDF.

---

## 3. HTML v1 Structure and Lossless Reversibility

The format balances human readability (clean layout when opened in a browser) with exact byte-level reversibility back to `pages.join('\f')`.

### 3.1 Encoding and Escaping

- **Encoding:** UTF-8 without BOM.
- **Line endings:** Normalize every page's line endings to LF (`\n`) before escaping and hashing, preventing cross-platform CRLF/LF hash drift.
- **HTML escaping:** Escape text content inside `.ocr-page-text` using standard HTML text escaping (`&` → `&amp;`, `<` → `&lt;`, `>` → `&gt;`). Do not wrap lines or inject indentation.

### 3.2 Metadata (`<meta>` tags in `<head>`)

#### Required `<meta>` fields

| `name` | Value format | Purpose |
|---|---|---|
| `zotseek-ocr-backup-version` | `1` | Format schema version |
| `zotseek-source-pdf` | 8-char Zotero key (e.g. `H7NXLIGH`) | Exact source PDF `attachmentKey` |
| `zotseek-source-parent` | 8-char Zotero key (e.g. `SURVMGIB`) | Parent item `itemKey` for cross-checking |
| `zotseek-pages-total` | Positive integer string (e.g. `2`) | Physical page count of source PDF; must match `<section>` count |
| `zotseek-ft-sha256` | 64-char lowercase hex SHA-256 | UTF-8 SHA-256 of `pages.join('\f')` for integrity verification and fast diffing |

#### Optional `<meta>` fields (recommended)

| `name` | Value format | Purpose |
|---|---|---|
| `zotseek-ocr-model` | Free-form identifier (e.g. `mineru-2.5`, `qwen-vl-ocr`) | Provenance of OCR provider/model |
| `zotseek-updated-at` | ISO-8601 UTC timestamp (e.g. `2026-12-06T02:15:00Z`) | Generation/update timestamp |
| `zotseek-source-pdf-sha256` | 64-char lowercase hex SHA-256 | Raw byte SHA-256 of the source PDF to detect file replacement even when page counts match |

### 3.3 Page Container (`<main id="zotseek-ocr-pages">`)

- Inside `<main id="zotseek-ocr-pages">`, place strictly `N` sequential elements:
  ```html
  <section class="ocr-page" data-page="k"><div class="ocr-page-text">...</div></section>
  ```
  where `k` runs continuously from `1` to `N` (`zotseek-pages-total`).
- The escaped text of page `k` **must sit directly inside** `<div class="ocr-page-text">...</div>` with **no extra leading/trailing spaces, tabs, or newlines** added by HTML formatting.
- Blank pages are represented as an empty element: `<div class="ocr-page-text"></div>`.
- Visual page labels are rendered via CSS pseudo-element `section.ocr-page::before { content: "Page " attr(data-page); }` so page headers never pollute DOM text extraction.

### 3.4 Optional Rich-Rendering Reserve Slot

If a future producer renders rich formatted HTML (such as math or tables) for human reading while still needing exact plain-text recovery, it may append a JSON payload at the end of `<body>`:

```html
<script type="application/json" id="zotseek-ocr-pages-json">["page1","page2"]</script>
```

Parsers must prefer `#zotseek-ocr-pages-json` when present, and otherwise extract from `.ocr-page-text`. Default v1 files use plain text + CSS styling and do not need dual storage.

### 3.5 Exact Decoding and Verification Algorithm

To reconstruct `.zotero-ft-cache` text from an OCR Backup HTML file:

1. Parse `<meta>` tags and verify `zotseek-ocr-backup-version === "1"`, valid `zotseek-source-pdf`, positive integer `pagesTotal = Number(zotseek-pages-total)`, and 64-hex `expectedSha256 = zotseek-ft-sha256`.
2. If `<script type="application/json" id="zotseek-ocr-pages-json">` exists, parse it as `string[]`; otherwise find all `<section class="ocr-page" data-page="k">` elements inside `#zotseek-ocr-pages`, verify `data-page` covers `1..pagesTotal` strictly once each, sort ascending by `data-page`, and decode each child `.ocr-page-text`'s text content into `pages[]`.
3. Verify `pages.length === pagesTotal` and at least one page contains non-whitespace text.
4. Compute `raw = pages.join('\f')` (U+000C form feed separator, matching Zotero full-text cache pagination).
5. Verify `sha256(utf8(raw)) === expectedSha256`.
6. Verify the source PDF (`zotseek-source-pdf`) still exists under the expected parent item, and (when `zotseek-source-pdf-sha256` is present) verify the source PDF's bytes still match.
7. Only if all checks pass, write `raw` to Zotero's full-text cache and trigger ZotSeek indexing.

---

## 4. Minimal Valid v1 Example

For `pages = ["First page OCR text...", "Second page OCR text..."]`, the UTF-8 SHA-256 of `"First page OCR text...\fSecond page OCR text..."` is `a601e5389c9dd9a15e5777bf13c50d9bbcc5042e5c9c76e712e02d654d476947`:

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>OCR Backup [H7NXLIGH]</title>
  <meta name="zotseek-ocr-backup-version" content="1">
  <meta name="zotseek-source-pdf" content="H7NXLIGH">
  <meta name="zotseek-source-parent" content="SURVMGIB">
  <meta name="zotseek-pages-total" content="2">
  <meta name="zotseek-ft-sha256" content="a601e5389c9dd9a15e5777bf13c50d9bbcc5042e5c9c76e712e02d654d476947">
  <meta name="zotseek-ocr-model" content="vision-ocr-v1">
  <meta name="zotseek-updated-at" content="2026-12-06T02:15:00Z">
  <style>
    body { max-width: 820px; margin: 2rem auto; padding: 0 1.25rem; font: 15px/1.75 system-ui, sans-serif; color: #1f2328; background: #fff; }
    .ocr-page { margin-bottom: 2rem; padding-top: 1.25rem; border-top: 1px solid #d0d7de; }
    .ocr-page::before { content: "Page " attr(data-page); display: block; margin-bottom: 0.5rem; font-size: 12px; color: #57606a; font-family: ui-monospace, monospace; }
    .ocr-page-text { white-space: pre-wrap; word-break: break-word; }
  </style>
</head>
<body>
  <main id="zotseek-ocr-pages">
    <section class="ocr-page" data-page="1"><div class="ocr-page-text">First page OCR text...</div></section>
    <section class="ocr-page" data-page="2"><div class="ocr-page-text">Second page OCR text...</div></section>
  </main>
</body>
</html>
```

---

## 5. External Integration via Zotero Local API and ZotSeek REST/MCP

When Zotero is running locally (`http://127.0.0.1:23119`), external tools should follow these steps without touching SQLite files directly:

### 5.1 Writing / Updating an OCR Backup HTML Attachment

Send the physical page array to [`POST /zotseek/create-ocr-backup`](MCP.md#create-an-ocr-backup) and pass `dryRun: false` to save. The endpoint creates and checks the stored HTML. To replace verified content, pass the old attachment key and `ftSha256` in `replaceBackup`. For source PDF cache and index updates, continue with the explicit restore in §5.3.

An external client that generates v1 HTML itself can also use the attachment upload API. Identify any previous backup from the HTML metadata, and keep it until the new attachment has been registered and verified.

1. **Attachment upload:**
   1. `POST /api/users/0/items` — create a `imported_file` attachment item (`parentItem: <parentKey>`, `contentType: "text/html"`, `title: "OCR Backup [<pdfKey>]"`, `filename: "OCR Backup [<pdfKey>].html"`).
   2. `POST /api/users/0/items/<newHtmlKey>/file` with header `If-None-Match: *` and `application/x-www-form-urlencoded` body (`md5`, `filename`, `filesize`, `mtime`) to request an `uploadKey`.
   3. Upload the file bytes using the returned upload endpoint and confirm HTTP `201`.
   4. Register the upload with `POST /api/users/0/items/<newHtmlKey>/file` (`upload=<uploadKey>`, `If-None-Match: *`) and confirm HTTP `204`, then verify the stored attachment file is readable.
2. **Upload details:**
   - **Never skip step 4 (upload registration):** without it, step 3 returns HTTP `201` but the file is never committed on disk (`path` stays empty).
   - **Use strict percent-encoding for filenames (`quote`, not `quote_plus`):** `quote_plus` encodes spaces as `+`, which Zotero writes literally into the disk filename (`OCR+Backup+...html`).

### 5.2 Updating the Cache and Index Directly from an External Script

1. **Write `.zotero-ft-cache` and `fulltextItems` safely:**
   - `PUT /api/users/0/items/<pdfKey>/fulltext` with JSON payload containing `content: pages.join('\f')`, `indexedPages: pages.length`, and `totalPages: pages.length`.
   - ZotSeek validates that `PDFWorker` physical page count, `Zotero.Fulltext.getPages(attachment.id)`, and `\f` page slot count all match strictly.
2. **Trigger single-item indexing in ZotSeek:**
   - Call REST `POST http://127.0.0.1:23119/zotseek/index-item` (or MCP `index_item`):
     ```json
     {
       "itemKey": "<parentKey>",
       "libraryKey": "user",
       "force": true,
       "pdfAttachmentKey": "<pdfKey>",
       "pdfTextSource": "zotero-fulltext-cache"
     }
     ```
   - See [MCP.md](MCP.md#index_item) for full response fields, error codes, and `get_item_index_status` diagnostics.

### 5.3 On-Demand Restore Workflow (Built-In API & External CLI)

ZotSeek-U provides built-in on-demand restore with no external scripts required:

- **MCP tool:** `restore_ocr_backup` (`dry_run: true` by default; supports `item_key` + optional `pdf_attachment_key`, `collection_key` + `include_subcollections`, or whole `library_key`)
- **REST endpoint:** `POST http://127.0.0.1:23119/zotseek/restore-ocr-backup`
- **JavaScript API:** `Zotero.ZotSeek.api.restoreOcrBackup(request)`

The restore uses Zotero's native `Fulltext.setItemContent` with the host's per-item processor (`indexFromProcessorCache` in Zotero 9, `indexSyncedContent` in Zotero 10). It verifies the cache digest and page counts before updating the ZotSeek index.

When using an external restore script instead (e.g. `restore_ocr_backups.py`, defaulting to `--dry-run` and requiring `--apply` to mutate), follow the same contract:

1. Scan target scope (item / collection / library) for `text/html` child attachments matching Section 2.
2. Parse and verify each backup HTML using Section 3.5 (version, page count, SHA-256, live source PDF under same parent).
3. Compare `GET /api/users/0/items/<pdfKey>/fulltext` hash against `zotseek-ft-sha256`, and optionally inspect `GET /zotseek/item-index-status` to check whether ZotSeek's active-model index is missing or not using `zotero-fulltext-cache`.
4. Only when `--apply` is set: `PUT /fulltext` for drifted/missing caches, then `POST /zotseek/index-item` for missing/drifted ZotSeek indexes; report per-category counts (already current / index-only refresh / cache restored + indexed / skipped or failed with reason).

---

## 6. Compatibility Guarantees with ZotSeek-U

- **Main PDF selection unaffected:** `getSelectedMainPdfText` filters by `attachment.isPDFAttachment()` before scoring candidates, so `text/html` backup attachments never enter the PDF candidate pool and never cause `multiple-main` abstention.
- **Search channels unaffected:** ZotSeek's semantic and BM25 search query `zotseek.sqlite` chunks only, and Zotero `quicksearch` in hybrid search excludes standalone attachments (`itemType isNot attachment`).
- **Zotero UI unaffected:** Zotero's built-in `getBestAttachment()` prioritizes PDF over HTML, so double-clicking a parent item continues to open the PDF.
