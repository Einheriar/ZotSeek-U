# ZotSeek MCP Server & REST API

ZotSeek exposes library and collection navigation, search, and stable-identity item, Note, and PDF reading through Zotero's local HTTP server. It also supports targeted index updates and OCR backup workflows. Some commands have both MCP and REST entry points. The REST table lists the operations available to HTTP scripts.

This needs no extra software. The endpoints run inside the Zotero you already have open. They are **opt-in** (off by default) and bound to **localhost only**. AI Agent Access authorizes library reads, targeted ZotSeek indexing, and saving OCR backup attachments through REST. Search can prepare local caches. Semantic/Hybrid query embedding can send query text to the selected cloud provider. Indexing can send document text to the selected embedding provider, subject to the provider's existing consent and verification. Keyword search does not request query embeddings. The connected agent handles returned excerpts, metadata, and operation results according to its configuration.

Everything routes through the running Zotero, where your embeddings and index already live, so **Zotero must be running** for the endpoints to respond.

> Looking for the in-Zotero JavaScript API for other plugins (`Zotero.ZotSeek.api`)? See [API.md](API.md).

## Setup

### 1. Enable AI Agent Access

In Zotero, open **Settings → ZotSeek → AI Agent Access** and enable the local endpoints. This is off by default. Toggling it takes effect immediately. The switch authorizes the documented library read operations, targeted ZotSeek index maintenance, and explicit REST OCR backup saves in libraries that allow attachment edits. Indexing uses the currently selected embedding model and its existing provider authorization.

### 2. Allow Zotero's local HTTP server

The endpoints ride on Zotero's built-in HTTP server, which must be enabled: **Settings → Advanced → "Allow other applications on this computer to communicate with Zotero"**. If this is off, the ZotSeek pane shows a warning. Zotero serves on `localhost:23119`.

### 3. Connect your MCP client

The MCP endpoint is at `http://localhost:23119/zotseek/mcp` (Streamable HTTP transport, stateless). It does not expose an SSE stream, so `GET` explicitly returns **405 Method Not Allowed**; normal client messages use `POST`.

The server negotiates `2024-11-05`, `2025-03-26`, and `2025-06-18`. Under the `2025-03-26` transport contract (also assumed when the version header is absent), it accepts non-initialization JSON-RPC batches, returns one response array entry per request, omits notification entries, and returns 202 with an empty body for notification-only input. `initialize` remains a standalone request. Because MCP `2025-06-18` removed batching, a batch carrying that version header is rejected with a diagnostic 400 response.

`initialize` also returns a short, optional `instructions` string for cross-tool workflow guidance: two stages of usually up to five searches each, candidate reading before follow-up search, generally no more than four full-paper reads, and early stopping when the evidence is sufficient or the uncertainty can be reported honestly. These are soft suggestions, not enforced limits. MCP hosts differ in whether they pass server instructions to the model; the `search` and `get_item` tool descriptions therefore retain brief standalone guidance.

For **Claude Code**, add it with:

```bash
claude mcp add --transport http --scope user zotseek http://localhost:23119/zotseek/mcp
```

For **OpenAI Codex**, add it with (registers globally for your user):

```bash
codex mcp add zotseek --url http://localhost:23119/zotseek/mcp
```

or equivalently in `~/.codex/config.toml`:

```toml
[mcp_servers.zotseek]
url = "http://localhost:23119/zotseek/mcp"
```

Any other MCP client that supports the HTTP transport works the same way (for example, a Claude Desktop custom connector). Point it at the URL above.

### 4. Get the installed command reference

With AI Agent Access enabled, the MCP handshake points clients to the installed command reference. Discover it with `resources/list` and read it on demand with `resources/read` and `{ "uri": "zotseek://docs/commands" }`.

Local HTTP clients can retrieve the same reference as UTF-8 text with `GET /zotseek/docs` on the same host and port as MCP.

## MCP Tools

The behavior below describes the MCP contract. After upgrading the plugin, have the MCP client refresh its tool definitions.

| Tool | Arguments | Returns |
|------|-----------|---------|
| `search` | `query` *(required)*; `max_results` (1–100, default 10); `mode` (`hybrid` \| `semantic` \| `keyword`, default `hybrid`); `granularity` (`papers` \| `passages`, default `papers`); `library_key` (`user` or `group:<groupID>`, omit to search all indexed libraries); optional `collection_key` plus `include_subcollections` (default `true`); optional `exclude_books` (boolean); optional `filter` (`year_from`, `year_to`, `journal`, `author`, `tag`, `exact`) | Ranked results from the selected live scope, optionally filtered before the final return cap |
| `get_library_map` | `library_key` (`user` or `group:<groupID>`, default `user`) | Complete live ordinary-collection tree with stable keys and names |
| `get_item` | `item_key` *(required)*; `library_key` (default `user`); `include_notes` (default `false`); `include_pdf` (`none` \| `pages` \| `full` \| `references`, default `none`); `pdf_pages` (`3` or `3-5`, at most 20 pages); `pdf_attachment_key` | A normalized live Zotero item snapshot, optionally with complete Notes and exact, bounded PDF text |
| `find_similar` | `item_key` *(required, 8-character Zotero key)*; `library_key` (`user` or `group:<groupID>`, default `user`); `max_results` (1–100, default 10) | Papers similar to a known library item, by its stored embeddings |
| `index_status` | *(none)* | `{ready, modelLoaded, indexedPapers, totalChunks, modelId, activeModel, coverage, configurationError?, lastIndexed, storageUsedBytes}` |
| `index_item` | `item_key` *(required)*; `library_key` (default `user`); `force` (default `false`); optional `pdf_attachment_key`; optional `pdf_text_source` (`pdfworker` \| `zotero-fulltext-cache`) | Synchronously index or update one parent item; returns the final outcome and latest attempt |
| `get_item_index_status` | `item_key` *(required)*; `library_key` (default `user`) | Current-model coverage, freshness state, stored sources and latest API/PDF attempt diagnostics |
| `audit_library` | `library_key` and `collection_key` *(required)*; `include_subcollections` (default `false`); `page_size` (1–500, default 200); optional `cursor`; `include_not_checked` (default `false`) | One read-only page of index findings for a specified collection and the current model |
| `restore_ocr_backup` | Optional `library_key` (default `user`), `item_key` (with optional `pdf_attachment_key`), `collection_key` (with optional `include_subcollections`, default `true`), `dry_run` (default `true`), `force` (default `false`) | Preview or execute on-demand restore from sibling v1 OCR Backup HTML attachments into `.zotero-ft-cache` and ZotSeek's active-model index |

### Search parameter behavior

The short `search` and `get_item` descriptions state when to use each tool, important data/reading limits and fallback guidance if a host ignores `initialize.instructions`. Detailed field, ranking and PDF behavior is documented below; the guidance adds no search parameters or automatic workflow.

- `query` is a required non-empty string. Use keywords for `keyword`, a focused research question for `semantic` or `hybrid`, and a known title or DOI for Hybrid identity navigation. The parameter does not itself rewrite or split a query.
- `max_results` defaults to **10**, independently of the UI's result-count preference. It is a return cap, not a promise to fill the window. Exploratory calls can explicitly request **20**. Increasing it does not expand internal channel depth: paper Hybrid normally uses S50 and K50, whose union may contain fewer than 100 distinct papers.
- `mode` defaults to `hybrid`; `granularity` defaults to `papers`. Passage search may return several locations from one paper and retains its existing compatibility ranking. It is not the paper-ranking formula applied to chunks.
- Keyword and hybrid queries can use the existing index while Zotero waits for a startup index-update decision. Queries share any BM25 snapshot load or build already in progress.
- MCP `search` uses a fixed semantic candidate floor of **0** instead of the UI preference. The MCP schema does not expose `min_similarity`; if an older client still sends that field, the server ignores it and keeps the fixed floor. The normal S50 candidate depth and non-negative semantic eligibility rules still apply; a zero floor does not return every scored paper. K50 candidates are still included through the keyword channel. The REST `minSimilarity` parameter retains its separate behavior described in the REST section below.
- `library_key` limits the library. Omitting it searches all indexed libraries. `collection_key` is an 8-character stable key returned by `get_library_map`; it requires an explicit `library_key`. Collection membership is resolved from live Zotero data before semantic/keyword TopK, includes all descendants by default, and can be restricted to direct members with `include_subcollections:false`. An unknown collection or a failed membership read returns an explicit error rather than widening the scope. The indexing content mode (`abstract`, `notes`, `full`) follows ZotSeek settings; `search` does not expose an indexing-mode override.
- `exclude_books` accepts a boolean. `true` excludes Zotero `book` and `bookSection` items, including hits from their child notes, before candidate limits in all search modes and both granularities. `false` allows both types. Omit it to follow the ZotSeek setting for whole books and keep book sections eligible. Keyword search can find Zotero metadata for eligible items. Semantic and indexed-text matches depend on existing index coverage. Each search uses the current index and shared BM25 corpus statistics.
- `filter` inspects the normal bounded ranked candidate pool, then `max_results` is applied, as detailed below. It does not expose candidate-depth control, semantic threshold, lexical-bonus coefficient or RRF-weight parameters.

### Cloud approval during search

If Cloud endpoint approval blocks semantic retrieval, `search` reports the following for MCP and REST:

| Retrieval executed | MCP tool result | REST `GET /zotseek/search` |
| --- | --- | --- |
| A semantic-only request or a hybrid passage policy that runs only semantics | `isError: true` with `{ "code": "CLOUD_DISCLOSURE_REQUIRED", "error": "Confirm the current Cloud endpoint in ZotSeek settings." }` in the text payload | HTTP 403 with the same JSON error |
| Hybrid with a keyword channel | A successful tool result containing `results` and a top-level `notice` with `code: "CLOUD_DISCLOSURE_REQUIRED"`, `fallback: "keyword"`, and a message | HTTP 200 with the same JSON notice and results |

Hybrid includes the notice even when keyword retrieval returns zero matches. Explicit keyword search and hybrid identity navigation can complete without calling Cloud embeddings. A completed search with zero matches returns `{ "results": [] }`.

### `index_item`

`index_item` synchronously invokes the existing single-item reconciliation path and returns when that operation finishes. It accepts one parent bibliographic item identified by `library_key + item_key`; it does not use Zotero's current UI selection. The default `force:false` checks normal Metadata/Notes freshness and can return `unchanged`. `force:true` re-extracts the item's current indexing mode. An active indexing operation returns `busy` without being queued.

Eligible Zotero `book` and standalone `bookSection` items each have a fixed internal budget of 500 chunks across indexed sources. Other items, including articles, use the general chunk budget. The `exclude_books` argument sets eligibility for a single search. Indexing follows ZotSeek's indexing exclusion settings.

`pdf_attachment_key` is an optional, per-call source override. It is valid only when the current indexing mode is `full`; it must identify a live PDF attachment belonging to that same parent item and library. Supplying it forces this call to extract the named PDF directly, bypasses automatic main-PDF selection, and does not save a future default choice. The resulting PDF chunks retain their real page numbers and attachment key. If the supplied attachment cannot be read, or its extracted text produces no body chunks after filtering, minimum-length checks or the shared chunk limit, the call fails and preserves the previous index; it does not silently choose a sibling PDF. Without this argument, the ordinary main-PDF selector runs. If automatic PDF extraction yields no body chunks, indexing may still succeed from available metadata/notes and reports a `partial` PDF diagnostic with a reason.

`pdf_text_source` optionally chooses how this call reads the explicitly named PDF. It is accepted only with `pdf_attachment_key` in `full` mode; values are `pdfworker` (the default) and `zotero-fulltext-cache`. Cache mode requires a complete set of page slots with consistent physical page count and separators checked through PDFWorker. Individual blank pages are allowed, but the complete cache must contain text; it is used as one source without mixing in PDFWorker text. A missing, invalid, incomplete, or entirely empty cache is a failure and preserves the previous index. No OCR is added. This source choice applies only to this call: automatic PDF selection, batch indexing and later rebuilds keep their existing PDFWorker behavior unless the source is explicitly supplied again. External OCR tools that need durable backup outside Zotero's volatile full-text cache can store a per-PDF HTML backup attachment under the same parent item following [OCR_BACKUP_FORMAT.md](OCR_BACKUP_FORMAT.md), restore `.zotero-ft-cache` via the Zotero local API when needed, and then call `index_item` with `pdf_text_source: "zotero-fulltext-cache"`.

The result includes stable item identity, the model and indexing mode used, `force`, `outcome` (`indexed`, `updated`, `unchanged`, `skipped`, `failed`, or `busy`), attempt time, a stable short `reason` when needed, reconciliation counts (`checked`, `indexedNew`, `rebuilt`, `notesUpdated`, `unchangedCount`, `failedCount`, `removed`), and optional PDF diagnostics (`selected`, `abstained`, `partial`, `empty`, or `failed`, with a reason, page coverage and `textSource`). `textSource` records the source requested for extraction; on success it is the source actually used. Recent API attempt data is retained by item and model and is available from `get_item_index_status`. `lastAttempt` describes only the most recent API call. Separately, `lastPdfAttempt` preserves the latest Full-mode PDF extraction diagnostic and request context, including the requested source and, on success, the source actually used; calls that do not extract a PDF leave it intact. It is one bounded latest record, not a history, and may refer to a previous attachment or source. Success replaces a prior failed `lastAttempt`. No historical cause is inferred when `lastAttempt` is `null`; no automatic retry or background job is created. Existing provider request retries and consent/verification checks continue to apply.

### `get_item_index_status`

This reads one Zotero parent item's current-model index status. The response separates the current ZotSeek configuration (`currentMode`) from the mode recorded for the stored index (`indexedMode`, or `null` when unavailable), reports whether that model currently covers the item, indexed sources, timestamps, chunks/pages/truncation and the exact PDF key when available. `state` summarizes index freshness as `not-indexed`, `indexed`, `partial`, `outdated`, or `excluded`. `configurationError` is present when the selected Server model configuration is incomplete or invalid; in that case `indexed:false` means coverage could not be established for a usable active model, not necessarily that no stored index exists. This configuration error is distinct from a missing local Worker: status remains readable without loading the Worker. `pdfFreshness` is always `not_checked`: the existing freshness contract does not detect that a PDF file was replaced or changed. `lastAttempt` is the most recent API call or `null`. `lastPdfAttempt` is the latest actual Full-mode extraction diagnostic with its request identity, model, mode, time, outcome, optional reason and PDF diagnostic (including `textSource`, which is the requested source and is the actual source on successful extraction); it can describe an earlier PDF/source and does not verify the current file. An existing index may remain searchable after a failed update, so attempt outcome and stored coverage are separate fields.

Invalid identities and SQLite status-query errors are reported as errors rather than represented as an unindexed item. This tool is per-item; the existing `index_status` remains the global model and coverage summary.

The REST equivalents accept the same stable item identity: `POST /zotseek/index-item` with a JSON object (`itemKey`, `libraryKey`, `force`, `pdfAttachmentKey`, `pdfTextSource`), and `GET /zotseek/item-index-status?itemKey=...&libraryKey=...`. Invalid request types return HTTP 400; indexing or status-storage failures return HTTP 500; an active indexing operation returns HTTP 409. MCP represents a failed or busy index tool call as an error result the agent can inspect.

### `audit_library`

Specify one live Zotero collection using `library_key` (`user` or `group:<groupID>`) and its eight-character `collection_key`. The default covers direct members. Set `include_subcollections: true` to include descendants, with membership deduplicated. The tool processes up to `page_size` live parent items in item-key order. Send `nextCursor` as `cursor` with the same scope while `hasMore` is true, even when the returned `items` list is empty. Scope or model/mode changes require a fresh first page. Each page reports the data observed for that request. An absent or invalid collection, unavailable index, or failed query returns a tool error.

| Check | Evidence |
|---|---|
| `A01` | `index_truncated` comes from the stored truncation flag, including Notes or input truncation. |
| `A02` | `pdf_low_page_coverage` flags a stored Full index with zero or one indexed PDF page out of multiple known pages. It is a review cue. |
| `A03` | `pdf_multiple_main_abstained` refers to the latest recorded Full-mode PDF attempt with `multiple-main`, even if an older index survived or no index was written. |
| `A04` | `indexed_pdf_attachment_missing`, `indexed_pdf_attachment_mismatch`, and `indexed_pdf_sources_mixed` inspect the saved PDF keys and live attachment relations. Missing legacy provenance is an evidence gap. `pdfContentVerification` is `not_checked`. |

`summary` counts scanned and indexed items, affected items, findings by code, and evidence gaps for this page. Each check counts `finding`, `no_finding`, `not_applicable` and `not_checked`. The `items` array gives stable library/item keys, current exclusion, stored mode and timestamp, `findings` with evidence, and `notChecked`. Set `include_not_checked: true` to also list items that only have evidence gaps. Audit executes read-only metadata queries against the initialized index. It performs no PDF extraction, model loading, index updates, repairs, or rebuilds.

### `restore_ocr_backup`

`restore_ocr_backup` scans one parent item (optionally filtered to one `pdf_attachment_key`), one collection (recursive by default via `include_subcollections`), or one library (`library_key`, default `user`) for sibling OCR Backup HTML (v1) attachments defined in [OCR_BACKUP_FORMAT.md](OCR_BACKUP_FORMAT.md). It requires `full` indexing mode and defaults to `dry_run: true` (read-only preview with zero locks or writes).

When `dry_run: false`, it acquires the shared indexing lock (returning `outcome: "busy"` / HTTP 409 without queueing if another operation is active) and verifies that the active model is ready before any cache write occurs (Cloud models check configuration, disclosure consent, connection verification, and stored API key up front and refuse with `model_unavailable` if unready). For each candidate backup HTML, it strictly checks format version `1`, `zotseek-source-parent`, live sibling PDF presence, physical page count via `PDFWorker`, optional `zotseek-source-pdf-sha256`, and `zotseek-ft-sha256` before writing anything. If Zotero's `.zotero-ft-cache` and `fulltextItems` already match the backup SHA-256 and active-model index diagnostics already indexed that exact attachment and `textSha256` via `zotero-fulltext-cache`, the item is reported as `already_current` unless `force: true`. Otherwise it restores Zotero's full-text cache only when needed (strictly through Zotero's internal `Fulltext` APIs) and re-indexes via the single-item `zotero-fulltext-cache` path. Pre-write validation failures leave both the existing cache and existing ZotSeek index untouched; if cache restoration succeeds but subsequent indexing fails, the previous ZotSeek index is preserved while the newly restored cache is kept (not rolled back) and reported with `cacheAction: "restored"` and `indexAction: "none"`. Failed items do not block remaining items (`outcome: "partial"`).

The REST equivalent is `POST /zotseek/restore-ocr-backup` with camelCase JSON fields (`libraryKey`, `itemKey`, `pdfAttachmentKey`, `collectionKey`, `includeSubcollections`, `dryRun`, `force`). Validation errors return HTTP 400, busy returns HTTP 409, and failed returns HTTP 500. In Zotero's live HTTP server, Zotero's native router rejects unsupported HTTP methods (HTTP 400) and blocks non-local browser Origins before the plugin handler runs; the plugin handler additionally keeps 405 and 403 defense-in-depth guards.

`mode` mirrors the ZotSeek UI. Paper-level **hybrid** first attempts explicit
metadata identity navigation. Content queries independently retrieve semantic
S50 and lexical K50 (equal Quick/BM25 RRF, k=10), then rank their union using
`semantic MaxSim + 0.05 * 11/(10 + rankK50)`, with zero bonus outside K50.
Abstract, Metadata + Notes and Full share this formula over their respective
chunk sources; Full reserves no source positions. Legacy automatic-weight
preferences do not change it. **semantic** and **keyword** bypass this Hybrid
policy. `granularity: "passages"` retains the existing location-level
compatibility paths, which have not been replaced by the paper-level experiment.

If the fixed Server model slot is selected but its profile JSON template is `NONE` or `UNKNOWN`, semantic/hybrid `search` and `find_similar` return a configuration error containing the template path; keyword-only search remains available. `index_status` remains callable and reports `ready: false`, zero usable coverage and the same text in `configurationError`. This state never falls back to a local model.

`get_library_map` defaults to the personal library. It returns `{libraryKey, name, collections}`, where every collection node is `{collectionKey, name, children}`. The tree includes nested and empty ordinary collections exactly once; it deliberately omits saved searches, item lists, tags and index-coverage claims. Use the returned `collectionKey` with the same `library_key` in `search`. A hierarchy that cannot be read completely returns an error instead of a partial tree.

The shared MCP/REST implementation explicitly requests recursive Zotero collection enumeration before building the tree. `children` contains immediate subcollections, each with its own descendants; leaf collections have `children: []`. Trashed collections are excluded by Zotero's default enumeration behavior. Node tests cover nested personal/group libraries and matching MCP/REST payloads; the `mcp-server` Zotero self-test checks all live collection keys, names and parent relationships.

`search.filter` is deliberately a **bounded-candidate filter**, not an exhaustive Zotero field query. Collection/library scope is applied first; the selected retrieval mode then produces its normal bounded candidates; live metadata/tag conditions remove candidates without changing their order; finally `max_results` truncates the surviving list. This lets lower-ranked candidates fill the requested window when earlier candidates fail, but never searches beyond the mode's existing pool. Paper Hybrid filters the S50∪K50 union; Semantic filters S50; Keyword filters K50; identity navigation filters its complete identity match set. Passage mode filters its existing compatibility candidate lists and does not adopt a new paper formula.

`journal` checks publication, book, and proceedings titles. `author` checks first name, last name, `First Last`, `Last, First`, and institutional creator names. These string fields trim values, normalize Unicode NFC, ignore case, and use substring matching unless `exact:true`. `tag` matches one complete live Zotero tag after NFC normalization and remains case-sensitive; `exact` does not change tag semantics. Because the filter reads live Zotero items, stale/missing results cannot satisfy it.

For `index_status`, `ready` is `true` when the index contains papers and the selected model has an operational identity. `modelLoaded` reports pipeline initialization, not whether BM25 and vector caches are both warm. A first semantic/Hybrid request can incur provider initialization, query embedding and local cache preparation; timing depends on the provider and library, and readiness does not guarantee request success or a fixed delay. `activeModel` is the short identifier of the currently configured embedding model (e.g. `"bge-m3"`), or `"server-slot"` while an incomplete Server choice is retained. `coverage` is `{ covered, total }` — the number of library items indexed under the operational model vs. the total items in the index, letting agents detect when a model switch has left items to be re-indexed.

### Result shape

`search` and `find_similar` both return `{ "results": [...] }`, where each result item looks like this:

```json
{
  "itemKey": "ABCD2345",
  "libraryKey": "user",
  "title": "Attention Is All You Need",
  "authors": "Vaswani et al.",
  "year": 2017,
  "score": 0.812,
  "semanticScore": 0.804321,
  "bm25Score": 12.7345,
  "source": "both",
  "journalMetrics": {
    "provider": "zotero-style",
    "impactFactor": 8.9,
    "sciQuartile": "Q1"
  },
  "metadata": {
    "itemType": "journalArticle",
    "title": "Attention Is All You Need",
    "creators": [{ "creatorType": "author", "firstName": "Ashish", "lastName": "Vaswani" }],
    "date": "2017-06-12",
    "year": 2017,
    "publicationTitle": "Advances in Neural Information Processing Systems",
    "DOI": "10.48550/arXiv.1706.03762",
    "abstractNote": "The dominant sequence transduction models are based on..."
  },
  "matchedChunk": {
    "snippet": "The Transformer relies entirely on self-attention to compute representations...",
    "page": 3,
    "textSource": "methods",
    "pdfAttachmentKey": "WXYZ6789"
  },
  "links": {
    "select": "zotero://select/library/items/ABCD2345",
    "selectHttp": "http://localhost:23119/zotseek/open?target=select&key=ABCD2345",
    "openPdf": "zotero://open-pdf/library/items/WXYZ6789?page=3",
    "openPdfHttp": "http://localhost:23119/zotseek/open?target=pdf&key=WXYZ6789&page=3"
  }
}
```

Notes on the shape:

- `source` (`"both"` | `"semantic"` | `"keyword"`) is present on `search` results only — it reports which engine found the item.
- `metadata` (present when the item resolves locally) is a normalized bibliographic snapshot read from the live Zotero item — `itemType`, typed `creators` (including institutional `name`), `date`/`year`, `publicationTitle`/`bookTitle`/`proceedingsTitle`, `volume`/`issue`/`pages`, `publisher`/`place`, `DOI`/`ISBN`/`ISSN`, `url`, and `abstractNote`. The `filter` parameters operate on these fields. It is omitted for items that can no longer be resolved locally.
- `journalMetrics` is optional best-effort enrichment from Zotero Style's existing local journal cache. Style 6.x stores that cache by publication title under `rank` in `<Zotero data directory>/zoterostyle.json`; the adapter also retains a legacy in-memory-cache fallback for older releases. It checks the runtime global first and uses Zotero's Add-on Manager as a read-only fallback when extension compartments hide that global, so a disabled or uninstalled Style does not expose leftover file data. `provider` is the stable value `"zotero-style"`; `impactFactor` is a finite non-negative number read from Style's `sciif`, and `sciQuartile` is JCR SCI `Q1`–`Q4` read from `sci`. This is not a Zotero bibliographic field or a search score. It is included on resolvable `search` / `find_similar` results and `get_item` only when at least one valid metric exists. The whole object, or either metric within it, is omitted when Style is absent, disabled, has no cached data, or changes its internal storage. ZotSeek keeps a short-lived read snapshot to avoid reparsing the file for every result; it never reads Style credentials, calls EasyScholar, invokes Style's column data provider, or triggers a metric refresh while serving MCP/REST. Values can therefore be stale and never affect ranking or filtering.
- Plan 62: BM25 prepares after startup maintenance and during the existing manual update action. Early keyword/Hybrid requests may wait for preparation. Ordinary additions, edits and deletions can leave BM25 session-stale until the next maintenance pass; metadata navigation remains live.
- A stale hit whose Zotero item no longer exists returns `itemStatus: "item_not_found"` and `title: "Item not found"`, preserving `libraryKey`/`itemKey` and any cached matched snippet. `links` and live `metadata` are omitted. Do not treat that snippet as evidence that the item still exists. The same optional status applies to MCP and REST; live results keep their prior shape. UI labels are localized independently of the machine status.
- `libraryKey` is `"user"` or `"group:<groupID>"`, or `null` for items that can no longer be resolved locally (e.g. indexed on another machine and not present in this library); a `null` `libraryKey` also means no `links` are emitted.
- `authors` is a formatted string for `search` results and an array of strings for `find_similar` results.
- `matchedChunk` is `null` when no excerpt or page is available; `page`, `textSource`, `sectionPaths`, and `pdfAttachmentKey` may be absent within it. `pdfAttachmentKey` is present on newly indexed Full-mode PDF chunks and identifies the exact attachment that produced the hit; copy it into `get_item.pdf_attachment_key`. Old Full indexes remain searchable but return no exact PDF key until refreshed.
- Child Note keyword fallbacks return a query-centred excerpt capped at 1200 Unicode characters, never the complete long Note. When the stored index has the matching chunk, its faithful chunk text and `sectionPaths` take precedence.
- `score` is the selected search policy's final ranking score, rounded to three decimals. Paper Hybrid returns semantic MaxSim plus the bounded lexical bonus, possibly above 1; it is not a percentage or probability. `semanticScore` is the raw, unrounded semantic MaxSim when semantic retrieval was run and the item has a usable semantic match; otherwise it is `null`. `bm25Score` is the raw, unnormalized BM25 score for the best lexical chunk when BM25 produced one; otherwise it is `null`. Keyword still combines Quick Search and BM25 with raw equal-weight RRF (k=10), and does not run semantic retrieval merely to populate `semanticScore`. `find_similar` is semantic-only, so its `semanticScore` is populated and `bm25Score` is `null`. The UI keyword percentage remains separately normalized to the best result in the query. Hybrid passage paths retain their own score conventions. Compare scores within the same query and policy; raw BM25 values from different queries are not confidence values and should not be compared directly. A genuinely missing vector retains a null internal semantic score and compatible zero-baseline lexical bonus; this case is outside the complete-vector offline quality validation. `source: "both"` means a semantic score exists and the paper is in K50, even if it is outside S50; it does not imply confidence.

### `get_item` result and PDF behavior

`get_item` always returns stable identity, normalized bibliographic metadata (including abstract), tags, collections, related-item identities, attachments, and deep links. It also returns the same optional cached Zotero Style `journalMetrics` as search results when available. Each `attachments` entry carries `key`, `contentType`, `isPDF`, `filename`, `isIndexedPdfSource` (true for the exact PDF attachment a new Full-mode index was built from), and — for PDF attachments — direct `openPdf`/`openPdfHttp` deep links. `include_notes:true` adds all Child Notes sorted by `noteKey`; every Note contains complete visible `text`, live `sections` (`path`, `pathLevels`, `paragraphs`), and deduplicated `sectionPaths`. Read-side Notes do not apply ZotSeek's indexing exclusions for Basic Information or References.

PDF reading never reruns the main-PDF classifier. A supplied `pdf_attachment_key` must be a PDF child of the requested parent in the same library. Without it, ZotSeek uses the exact source persisted by a new Full index; if no exact source is available, `pdf.status` is `unresolved` and the caller can choose a key from `attachments`. `pages` accepts one physical page or one continuous range such as `3-5`, with at most 20 pages per request.

`references` returns only a detected reference-list region, with the source PDF's real physical page numbers. It reuses the same References v2 detector as production PDF preprocessing but exposes the detector's inverse view: the region excluded from semantic indexing is returned as page-aligned plain text. It does not parse citations into author/title/journal/DOI fields. The server probes from the end in batches of at most 20 pages and scans at most 100 pages or approximately 300,000 source characters. `referenceDetection` reports the strategy/version and scanned physical-page interval. A complete scan with no reliable region returns `status:"not_found"`, `complete:true`, and empty `pages`; reaching a scan bound first returns `status:"partial"`, `complete:false`, empty `pages`, and `limitReason`. This distinction prevents a bounded miss from being reported as an empty bibliography. Detection can still miss unusual headings or layouts.

`full` means “return the leading PDF prefix in full if it fits the server limits”, not an unbounded whole-document promise. The server reads at most 20 physical pages per PDFWorker batch and returns at most 100 pages or approximately 300,000 text characters. It never splits a physical page merely to meet the character threshold; consequently, one exceptionally large first page can exceed that approximate threshold. These limits apply equally to MCP and REST and also bound responses served entirely from Zotero's cache.

When the attachment exceeds either boundary, `pdf.status` is `partial`, `complete` is `false`, `limitReason` is the stable machine value `page_limit` or `character_limit`, and `nextPage` is the first omitted physical page. Continue, when needed, with `include_pdf:"pages"` and a range starting at `nextPage`; there is no opaque continuation token. A complete result has `status:"ok"` (or `empty`) and `complete:true` and omits the limit fields.

`pdf.status` otherwise uses the stable machine values `ok`, `partial`, `not_found`, `missing`, `unresolved`, `empty`, or `failed`; `not_found` is specific to a completed `references` scan. `source` is `zotero-fulltext-cache`, `pdfworker`, or `cache+pdfworker`. Zotero's `.zotero-ft-cache` is used first; missing explicit pages use one PDFWorker batch, while bounded `full` and `references` reads use sequential batches. If a worker batch's form-feed count does not match the requested pages, only those pages are reread individually and sequentially: Zotero's final `trim()` can erase boundaries around empty edge pages. Single-page text (including empty text or embedded form feeds) belongs to that requested physical page. Invalid or inconsistent fallback results fail rather than fabricate pages. Normal batches, response limits and continuation fields are unchanged. This bounds newly enqueued work but is not a hard timeout: Zotero's shared PDFWorker queue exposes no cancellation API, so ZotSeek does not use a `Promise.race` that would return early while leaving an invisible job running. `pages` and `full` return Zotero/PDF.js plain text without ZotSeek's indexing cleanup; `references` returns only the References v2-classified region.

### Recommended workflow for AI agents

An agent should separate discovery from complete-item reading:

1. Call `index_status` before a retrieval session. If `ready` is false, `coverage.covered` is lower than `coverage.total`, or `configurationError` is present, report the limitation instead of presenting the result set as complete.
2. First turn the user's natural-language request into a focused search expression. Keep reliable objects, relations, directions and conditions; preserve uncertain clues as uncertain instead of inventing a year, method, result or exact wording. The agent may choose `semantic` or `keyword` when the query clearly calls for it, but `hybrid` is the default and no routine multi-mode round-robin is required.
3. For literature discovery, start with `search` using `mode: "hybrid"`, `granularity: "papers"` and the default 10 results. Request a larger window, up to 100, only when the question needs broader coverage. Read titles, metadata, matched chunks and all three scores as retrieval evidence; scores are not answer correctness or confidence.
4. Use search in two stages. In the first stage, usually make no more than 5 calls from meaningfully different angles to form candidates. After reading those candidates, make up to 5 additional calls only when a key condition remains unresolved; do not repeat queries merely by changing synonyms or word order. Stop when the evidence is sufficient or the remaining uncertainty can be reported honestly, and reuse existing candidates for follow-up. Deduplicate papers by `libraryKey + itemKey`.
5. Use `granularity: "passages"` only for targeted evidence gathering. Passage results may contain several chunks from the same paper, so they should not replace paper-level discovery when document diversity matters.
6. For a chosen result, call `get_item` with its `libraryKey` and `itemKey`. Prefer metadata, Child Notes and relevant pages; generally use `include_pdf:"full"` for no more than 4 papers. For a PDF hit, pass `matchedChunk.pdfAttachmentKey` and request the matched page or a small adjacent range before requesting bounded `full`. If `full` returns `partial`, request further 20-page-or-smaller ranges only when the unresolved question needs them. The returned PDF text is parser-produced plain text: Greek characters, mathematical symbols, subscripts/superscripts, columns and tables can be misread or reordered. Treat suspicious text as a prompt to verify the source, and do not silently guess a correction.
7. Synthesize only from evidence actually returned, distinguish direct evidence from background material, and say when one side of a comparison remains unsupported. Broaden or rephrase the focused query before concluding that the library contains no relevant paper.

`matchedChunk.snippet` remains one bounded matching chunk or excerpt, **not the complete Child Note or PDF**. Use `get_item` for complete Notes or exact page/bounded-full PDF text rather than trying to reconstruct a document through repeated search queries. PDF content returned by `get_item` is parsed text and may contain extraction errors; it is not a layout-faithful transcription.

The stage and full-text counts above are concise soft guidance for the model, not server-enforced quotas. ZotSeek does not keep per-task counters and does not reject an eleventh search or a fifth full-paper read. Hosts that ignore `initialize.instructions` may not deliver the complete staged workflow; the individual tool descriptions still explain how to begin and read selectively.

### Deep links

Each result carries `zotero://` deep links so an agent can cite a paper with a link that opens it directly in Zotero:

| Field | Opens | Notes |
|-------|-------|-------|
| `links.select` | The item in the Zotero main pane | Always present for a resolvable item |
| `links.openPdf` | The exact indexed PDF in Zotero's reader, at the matched page | New Full-mode PDF hits use `matchedChunk.pdfAttachmentKey`; older/non-PDF results may use Zotero's best attachment |
| `links.selectHttp` | Same as `select`, via a local http launcher | For clients that only linkify `http(s)` URLs |
| `links.openPdfHttp` | Same as `openPdf`, via a local http launcher | Present whenever `openPdf` is |

These links work only on the machine where this Zotero instance is running. Used together with `matchedChunk.page`, they give an agent page-precise grounding: it can quote the matched passage and hand the user a link that opens the PDF right at that page.

**Which form to use:** some chat clients only turn `http(s)://` URLs into clickable links and leave custom schemes like `zotero://` as plain text — and embedded webviews often block the protocol handoff even when the link is clicked. The `*Http` variants exist for those clients: they point at `GET /zotseek/open` on the local server, and since that request is answered by Zotero itself, the action happens directly inside Zotero (the item is selected, or the PDF opens at the page) — no `zotero://` handoff involved. The page that loads just confirms it. Clients that render `zotero://` links directly (Claude Code, for example) get a smoother jump with the plain `select`/`openPdf` forms.

## REST API

REST reads use `GET`, and the indexing and OCR operations use `POST`. The endpoints use the same AI Agent Access switch and are available to local HTTP clients at `localhost:23119`. Where a corresponding MCP tool exists, it shares the same implementation. Search results on both surfaces include `score`, `semanticScore` and `bm25Score` with the meanings above.

REST keeps its existing `minSimilarity` query parameter and preference-based default. This is intentionally separate from MCP: only MCP search uses the fixed semantic candidate threshold of 0 and omits the threshold from its public schema. REST callers that send `minSimilarity` continue to receive the REST behavior documented by the endpoint implementation. Index maintenance uses a separate POST request so it cannot be triggered by an ordinary GET.

| Endpoint | Query parameters |
|----------|------------------|
| `GET /zotseek/docs` | *(none)*. Returns the installed command reference as UTF-8 text. |
| `GET /zotseek/search` | `q` *(required)*, `topK`, `mode`, `granularity`, `minSimilarity`, `libraryKey`, optional `collectionKey` and `includeSubcollections` (`true`/`false`), plus `yearFrom`, `yearTo`, `journal`, `author`, `tag`, `exact` (`true`/`false`) |
| `GET /zotseek/library-map` | `libraryKey` (default `user`) |
| `GET /zotseek/item` | `itemKey` *(required)*, `libraryKey`, `includeNotes`, `includePdf` (`none`/`pages`/`full`/`references`), `pdfPages`, `pdfAttachmentKey` |
| `GET /zotseek/similar` | `itemKey` *(required)*, `libraryKey` (`user` or `group:N`), `topK` |
| `GET /zotseek/stats` | *(none)* |
| `POST /zotseek/index-item` | JSON `{ itemKey, libraryKey?, force?, pdfAttachmentKey?, pdfTextSource?: 'pdfworker' \| 'zotero-fulltext-cache' }`; indexes one parent item synchronously and returns its final outcome |
| `POST /zotseek/index-jobs` | JSON `{ libraryKey, itemKeys, requestId }`; queues an incremental index check for explicitly identified parent items and returns `202` with a job ID |
| `GET /zotseek/index-jobs?jobId=…` | Returns one batch job's current status, counts, and per-item results |
| `GET /zotseek/model-indexes` | Read-only inventory of stored indexes by embedding model |
| `POST /zotseek/model-index-cleanup` | Previews or executes a confirmed deletion of one inactive model index. REST only |
| `GET /zotseek/item-index-status` | `itemKey` *(required)*, `libraryKey` (default `user`); returns one item's current-model coverage, latest API call and latest Full-PDF diagnostic |
| `POST /zotseek/create-ocr-backup` | JSON `{ libraryKey, itemKey, pdfAttachmentKey, pages, ocrModel?, sourcePdfSha256?, dryRun?, replaceBackup? }`; previews or saves one verified v1 HTML backup. REST only |
| `POST /zotseek/restore-ocr-backup` | JSON `{ libraryKey?, itemKey?, pdfAttachmentKey?, collectionKey?, includeSubcollections?, dryRun?, force? }`; defaults to `dryRun: true`; previews or restores verified v1 OCR Backup HTML attachments into `.zotero-ft-cache` and indexes them |
| `GET /zotseek/open` | `target` (`select` \| `pdf`) *(required)*, `key` *(required)*, `library` (`user` or `group:N`), `page` (pdf only) — selects the item or opens the PDF directly in Zotero and returns a confirmation page (`404` if the item isn't in this library) |

Example:

```bash
curl 'http://localhost:23119/zotseek/search?q=transformer+attention&topK=2&mode=hybrid'
```

Discover a collection key and search its whole subtree with a complete live tag:

```bash
curl 'http://localhost:23119/zotseek/library-map?libraryKey=user'
curl 'http://localhost:23119/zotseek/search?q=neural+synchrony&libraryKey=user&collectionKey=ABCD2345&includeSubcollections=true&tag=Review'
```

```json
{
  "results": [
    {
      "itemKey": "ABCD2345",
      "libraryKey": "user",
      "title": "Attention Is All You Need",
      "authors": "Vaswani et al.",
      "year": 2017,
      "score": 0.016,
      "semanticScore": 0.804321,
      "bm25Score": 12.7345,
      "source": "both",
      "matchedChunk": { "snippet": "The Transformer relies entirely on self-attention...", "page": 3, "textSource": "methods" },
      "links": { "select": "zotero://select/library/items/ABCD2345", "selectHttp": "http://localhost:23119/zotseek/open?target=select&key=ABCD2345", "openPdf": "zotero://open-pdf/library/items/WXYZ6789?page=3", "openPdfHttp": "http://localhost:23119/zotseek/open?target=pdf&key=WXYZ6789&page=3" }
    }
  ]
}
```

### Model index cleanup

With AI Agent Access enabled, `GET /zotseek/model-indexes` lists the stored model partitions and `activeModelId` (null if unresolved). Each entry has the full `modelId`, `isActive`, `canCleanup`, `items`, `chunks`, and `storedEmbeddingBytes`. The active model is listed even with zero index coverage. The byte count measures stored embedding values. It does not estimate how much the SQLite file would shrink after compaction.

Send `POST /zotseek/model-index-cleanup` with `{ "action": "preview", "modelId": "<full ID from the list>" }`. This reads the target's counts and affected `libraries` and returns `confirmationToken` and `expiresAt`. The scope is the model's index in every affected local library. `orphan` denotes records that could not be matched to a live library item. Show the scope to the user and obtain explicit confirmation in the agent conversation. Send the same POST with `{ "action": "execute", "modelId": "<same full ID>", "confirmationToken": "<token from preview>" }`. The token expires after 10 minutes, is consumed upon success, and is scoped to the process, access session, model configuration and previewed index revision. The server validates the token and the preview scope; the agent obtains user confirmation.

Success returns `outcome: "deleted"`, the `modelId`, `deletedChunks` and affected `libraries`. Only the target model's index records are removed. Model downloads, other model indexes, Zotero items, attachments, Notes and OCR caches stay in place. The operation does not compact or rebuild the index. Reusing the removed model later requires indexing it again.

Both preview and execute reject the active model (`409 active_model`), even if it became active after preview. An unresolved active model returns `409 active_model_unresolved`. A conflicting index operation returns `409 busy` without consuming a still-valid token. `409 preview_stale` or `409 confirmation_required` calls for a fresh preview and confirmation. Invalid input returns `400`, a missing partition at preview returns `404`, and a failed deletion transaction rolls back with `500`. Disabling access removes both routes and invalidates the tokens. For an interrupted or lost response, list the partitions again to check the outcome. Exposed through REST only.

### Batch index jobs

Use `POST /zotseek/index-jobs` with one `libraryKey` (`user` or `group:<groupID>`), an `itemKeys` array of 1–50 Zotero keys, and a caller-generated `requestId`. The request ID accepts up to 128 ASCII characters drawn from letters, digits, `.`, `_`, `:`, and `-`. The key limit applies before duplicate keys are removed. Keys are trimmed and normalized to uppercase, and results follow the first occurrence of each key. The queue accepts explicit parent items and uses the current incremental indexing rules. Use `index_item` for a synchronous one-item result or an explicit PDF or text source. Batch jobs are REST-only.

```bash
curl -X POST http://127.0.0.1:23119/zotseek/index-jobs \
  -H 'Content-Type: application/json' \
  -d '{"libraryKey":"user","itemKeys":["ABCD2345","WXYZ6789"],"requestId":"e90752f0-6729-476a-b79f-f67d6bafb320"}'
```

On `202`, use the returned `statusUrl` on the same host, or call `GET /zotseek/index-jobs?jobId=<jobId>`. Resending the same request ID, library, and normalized key list returns HTTP `200` and the existing job. A different list under the same request ID returns `409 request_id_conflict`. One job runs at a time under ZotSeek's index lock and up to four jobs can wait, including behind desktop maintenance. An additional submission returns `429 queue_full`. Invalid arguments return `400`. An unknown library or job returns `404` with `library_not_found` or `job_not_found`. Disabled AI Agent Access removes the endpoints.

Both replies include `jobId`, `libraryKey`, `status`, `acceptedAt`, `startedAt`, `endedAt`, `total`, `processed`, `counts`, and `items`. `startedAt` and `endedAt` are `null` until the corresponding event. `items` lists the known outcomes of the submitted items, each with `itemKey`, `outcome` and an optional `reason` with a machine `code` and display `message`. A job moves from `queued` to `running` when it acquires the index lock. `completed` includes jobs with individual `failed` or `skipped` outcomes. `failed` can also describe the entire job, with a top-level reason. Missing items, items without titles and excluded items are `skipped`. Failed extraction, embeddings or atomic replacement preserve existing index data. `freshness_unverified` on an `indexed` or `updated` item means the index write committed and its current freshness could not be verified. Other item outcomes are `indexed`, `updated`, `unchanged`, and `not_processed`. At a terminal status, `processed + counts.not_processed` equals `total`.

Changing the accepted job's indexing configuration or turning off AI Agent Access interrupts the job at a safe checkpoint. The response lists `not_processed` items for a later submission. Committed items remain searchable. Job history is process-local and retains up to 50 completed or stopped jobs for up to 24 hours. After a restart or expiry, submit the keys again for an incremental check. Background jobs use their own status endpoint and leave the desktop's pause and resume records alone.

### Create an OCR backup

Send JSON to `POST /zotseek/create-ocr-backup` with `libraryKey` (`user` or `group:<groupID>`), the parent's `itemKey`, the sibling `pdfAttachmentKey`, and `pages`. Provide one string for each physical PDF page, with `""` for an empty page. At least one page must contain text, and page strings must be free of form-feed characters. ZotSeek normalizes line endings and preserves the text and page slots. The PDF must be readable locally. `ocrModel` is an optional provenance label. Supply `sourcePdfSha256` if you can hash the PDF used for OCR. ZotSeek compares that digest with the current local bytes. The `sourcePdfIntegrity` field reports `pdf_sha256_verified` or `attachment_and_page_count`.

The default `dryRun: true` previews a save. Explicit `dryRun: false` imports and verifies one HTML attachment using Zotero's attachment API. Zotero may prepare its own search data for the HTML attachment. The create operation leaves the source PDF, its full-text cache, and the ZotSeek index untouched. Zotero's HTTP server buffers and decodes JSON before dispatching it. The create handler checks the request `Content-Length` and the 2,000-page limit before opening the PDF or generating HTML. Limit the JSON body to 8 MiB. Zotero's debug logging can include an excerpt from the incoming request body when enabled.

The reply contains `outcome`, `dryRun`, `libraryKey`, `itemKey`, `pdfAttachmentKey`, `pagesTotal`, `ftSha256`, `sourcePdfIntegrity`, and `backupItemKey` (which is `null` for `would_create`). A first save returns HTTP `201` with `created`. Previews and `unchanged` or `replaced` return `200`. An identical retry returns the current backup key and checks any previously recorded source hash. To replace different text, pass `replaceBackup: { "itemKey": "<old-backup-key>", "ftSha256": "<old-text-hash>" }`. The old attachment goes to Zotero's Trash after the new one passes read-back validation. The reply also includes `previousBackupItemKey`. If retiring the old backup fails, the same guarded request can finish the replacement once both files can be verified.

Errors include a machine code in `reason.code`. A current verified backup with different text returns `409 backup_exists` with `existingBackup.itemKey` and `existingBackup.ftSha256`. Other conflicts include `replace_conflict`, `duplicate_backups`, `invalid_backup`, `source_pdf_sha256_mismatch`, and `busy`. The reply includes `backupItemKeys` when there are candidate attachments to inspect. Invalid page slots or page counts return `400`, a library that does not allow saves returns `403`, a missing item or unreadable PDF returns `404`, and an oversized request returns `413`. Attachment save, read-back, and cleanup failures return `500`.

To make the OCR text searchable in ZotSeek, make a second `POST /zotseek/restore-ocr-backup` with the same library, parent, and PDF keys, and set `dryRun: false`. Compare the restore item's `htmlAttachmentKey` and `ftSha256` with the create response's `backupItemKey` and `ftSha256` to confirm the same revision was applied. Check `cacheAction` and `indexAction` for the outcome. See [OCR Backup HTML (v1)](OCR_BACKUP_FORMAT.md#51-writing--updating-an-ocr-backup-html-attachment) and [restore_ocr_backup](#restore_ocr_backup).

### Errors

| Status | When |
|--------|------|
| `400` | Invalid input, unsupported HTTP method rejected by Zotero's router (e.g. `GET` on a `POST`-only endpoint), or search failed (e.g. missing `q` / `itemKey`, or an item not indexed) |
| `403` | Request reaches a ZotSeek handler with a forged non-local `Origin` header (note: Zotero's native HTTP server may close non-local browser-Origin connections before the handler runs) |
| `404` | AI Agent Access is disabled (the endpoints are not registered) |
| `409` | Indexing is already in progress and this single-item request was not queued |
| `500` | Index operation or status read failed, or unexpected failure on `GET /zotseek/stats`, with a bounded diagnostic |

Zotero can close browser-like requests before a ZotSeek handler runs. PowerShell's default User-Agent can trigger this check; when testing with `Invoke-WebRequest`, pass `-UserAgent 'ZotSeek-API-Test/1.0'` as a native API client. Keep the normal Origin restrictions; a closed connection alone does not identify an indexing failure.

## Security

| Property | Guarantee |
|----------|-----------|
| **Opt-in** | Off by default; you enable it explicitly in ZotSeek settings |
| **Scoped write** | `index_item` writes index data for one parent item. REST batch jobs index only specified items in one library. OCR creation can save and replace an HTML attachment for one PDF. Explicit OCR restore can write the source PDF cache and update the corresponding ZotSeek index |
| **Localhost only** | Endpoints bind to the loopback interface; not reachable from the network |
| **Browser access** | Zotero's server blocks browser-originated requests to data endpoints before they reach ZotSeek, and ZotSeek additionally validates the `Origin` header. The `GET /zotseek/open` link launcher lets a browser select an item or open a PDF in Zotero. The browser-readable `GET /zotseek/docs` route serves fixed text shipped inside the plugin and rejects non-local `Origin` headers. |
| **Provider-dependent inference** | Index retrieval is local; semantic/Hybrid query embedding can use the selected cloud provider. Returned data is also available to the connected agent |

## See also

- [API.md](API.md) — the in-Zotero JavaScript API (`Zotero.ZotSeek.api`) for other Zotero plugins running inside Zotero.
- [SEARCH_ARCHITECTURE_EN.md](SEARCH_ARCHITECTURE_EN.md) — how hybrid search, RRF fusion, and chunking work (Chinese version: [SEARCH_ARCHITECTURE_CN.md](SEARCH_ARCHITECTURE_CN.md)).
