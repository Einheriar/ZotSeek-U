/**
 * Vector Store - SQLite-based storage for paper embeddings
 *
 * Uses a separate SQLite database file (zotseek.sqlite) that is attached
 * to Zotero's database connection. This approach (inspired by Better BibTeX):
 * - Keeps Zotero's main database clean and unbloated
 * - Allows easy cleanup on uninstall (just delete the file)
 * - Uses Zotero.DB API through ATTACH DATABASE
 * - Provides complete data isolation
 *
 * Much faster than JSON file for:
 * - Large libraries (1000+ papers)
 * - Partial lookups (single item)
 * - Incremental updates
 */

import { Logger } from '../utils/logger';
import { legacyModelIdToShortId, DEFAULT_MODEL_ID, getActiveModelId } from './model-registry';
import {
  identityFromItem,
  localItemIDFromIdentity,
  localLibraryIDFromKey,
  bulkResolve,
  libraryKeyFromLocalID,
} from './identity-resolver';
import { LexicalDocument, T0BM25Index } from './lexical-search';
import { loadLexicalSnapshot, persistLexicalSnapshot, sameLexicalIdentity,
  type LexicalSnapshotIdentity } from './lexical-snapshot';
import { itemIndexAttemptKeyAffixes } from './item-indexing';
import { AUDIT_MAX_PAGE_SIZE, type AuditIndexPage, type AuditIndexPageRequest, type AuditIndexRow } from './library-audit';
import type { ModelIndexRecord, ModelIndexSnapshot } from './model-index-cleanup';

declare const Zotero: any;
declare const PathUtils: any;
declare const IOUtils: any;

// Text source types - now includes specific section types for better retrieval info
export type TextSourceType = 
  | 'abstract'      // Title + abstract (summary chunk)
  | 'fulltext'      // Legacy: generic full text
  | 'title_only'    // Title only (no abstract available)
  | 'summary'       // Same as abstract, from chunker
  | 'methods'       // Introduction, Background, Methods, etc.
  | 'findings'      // Results, Discussion, Conclusions, etc.
  | 'content'       // Generic content (fallback when sections not detected)
  | 'note';         // Child Zotero note, indexed under its parent item

export interface PaperEmbedding {
  // Internal surrogate PK (assigned by SQLite on insert). Optional on input,
  // present on output. Callers should not depend on its specific value.
  itemPk?: number;

  // STABLE identity (use these for any cross-session reference)
  libraryKey: string;       // 'user' | 'group:<groupID>'
  itemKey: string;          // Zotero 8-char key, stable across machines

  // LOCAL convenience (resolved at runtime, not stored as identity)
  itemId?: number;          // Current Zotero.Item.id for this row in this session

  chunkIndex: number;       // 0 starts Summary (title+eligible abstract+tags); later chunks are source-specific
  /** @deprecated Use libraryKey for identity. This field is populated at read
   *  time from libraryKey but is not stored in v8. Will be removed in v2.1. */
  libraryId?: number;
  title: string;
  abstract?: string;
  chunkText?: string;       // Faithful evidence text shown in search results
  sectionPaths?: string[][]; // Original Child Note heading paths represented by this chunk
  pdfAttachmentKey?: string; // Exact main PDF attachment that produced this chunk
  textSource: TextSourceType;
  embedding: number[];      // 768 dimensions (nomic-embed-text-v1.5)
  modelId: string;
  indexedAt: string;
  contentHash: string;

  // Passage-level location (Phase 1: passage-level evidence linking)
  pageNumber?: number;       // 1-based page number (null for legacy/abstract-only)
  paragraphIndex?: number;   // 0-based paragraph index within page
  startChar?: number;        // Character offset in full extracted text
  endChar?: number;          // End character offset
  bbox?: string;             // JSON: [l, t, r, b] bounding box coordinates

  // Per-item indexing status (v7) — same value across all chunks of an item.
  // Stored on the items table; populated here so putBatch can write it.
  wasTruncated?: boolean;    // True if maxChunksPerPaper limit cut off content
  pagesIndexed?: number;     // Number of distinct PDF pages with at least one chunk
  pagesTotal?: number;       // Total pages in the source PDF (0 if unknown)
}

/** Lightweight lexical hit that does not load or decode embedding vectors. */
export interface IndexedTextMatch {
  itemPk: number;
  libraryKey: string;
  itemKey: string;
  itemId?: number;
  chunkIndex: number;
  chunkText: string;
  sectionPaths?: string[][];
  pdfAttachmentKey?: string;
  textSource: TextSourceType;
  score: number;
  /** Unnormalized BM25 score; score remains the historical normalized value. */
  rawScore: number;
}

/**
 * Per-item indexing status — used by the item-tree column to decide
 * whether to show "Indexed", "Partial", "Outdated", etc.
 */
export interface ItemIndexStatus {
  libraryKey: string;
  itemKey: string;
  // Legacy field kept for UI compatibility until item-tree-column is migrated.
  // Will be resolved at read time.
  itemId?: number;
  indexedAt: string;
  /** Last successful content-fingerprint reconciliation, if newer than embedding generation. */
  checkedAt?: string;
  wasTruncated: boolean;
  pagesIndexed: number;
  pagesTotal: number;
  chunkCount: number;
}

/** Per-model startup reconciliation state for one Zotero parent item. */
export interface StartupFingerprint {
  libraryKey: string;
  itemKey: string;
  modelId: string;
  configFingerprint: string;
  metadataFingerprint: string;
  noteStateFingerprint: string;
  noteContentFingerprint: string;
  checkedAt: string;
}

export interface VectorStoreStats {
  totalPapers: number;
  indexedPapers: number;
  totalChunks: number;
  avgChunksPerPaper: number;
  modelId: string;
  lastIndexed: Date | null;
  storageUsedBytes: number;

  // Passage-level location stats
  chunksWithLocation: number;     // Chunks that have page_number set
  locationCoveragePercent: number; // Percentage of chunks with location data
}

interface CachedEmbeddingRow {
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

// Database configuration
const DB_NAME = 'zotseek';           // Schema name when attached
const DB_FILE = 'zotseek.sqlite';    // Database filename
const CACHE_WARNING_INTERVAL_MS = 30_000;
const SCHEMA_VERSION = 12;           // v12: exact main-PDF attachment provenance

// Legacy table prefix (for migration from old schema)
const LEGACY_TABLE_PREFIX = 'zs_';

/**
 * SQLite-based Vector Store
 *
 * Uses a separate database file attached to Zotero's connection.
 * Benefits: O(1) lookups, lower memory, atomic updates, clean uninstall
 */
export class VectorStoreSQLite {
  private logger: Logger;
  private initialized = false;
  private attached = false;
  private onConnectRegistered = false;
  private cache: {
    data: CachedEmbeddingRow[];
    modelId: string;
    validAt: number;
    generation: number;
  } | null = null;
  private lexicalCache: {
    modelId: string;
    generation: number;
    index: T0BM25Index;
  } | null = null;
  private cacheGeneration = 0;
  private vectorCacheBuilds = new Map<string, Promise<CachedEmbeddingRow[]>>();
  private lexicalCacheBuilds = new Map<string, Promise<T0BM25Index>>();
  private lexicalPreparation: Promise<void> | null = null;
  private lexicalIdentity: LexicalSnapshotIdentity | null = null;
  private closed = false;
  private corpusWrites = 0;
  private corpusWriteBarrier: Promise<void> = Promise.resolve();
  private cacheWarningAt = new Map<'vector' | 'lexical', number>();

  constructor() {
    this.logger = new Logger('VectorStoreSQLite');
  }

  /**
   * Get the path to the ZotSeek database file
   */
  private getDbPath(): string {
    return PathUtils.join(Zotero.DataDirectory.dir, DB_FILE);
  }

  /**
   * Zotero 8 DB wrapper workaround:
   * - `queryAsync()` can return []/undefined for some SELECTs even when rows exist.
   * - `columnQueryAsync()` is often more reliable for simple one-column result sets.
   */
  private async getItemIdsSafe(whereSql = '', params: any[] = []): Promise<number[]> {
    await this.ensureInit();

    const sql = `
      SELECT item_id
      FROM ${DB_NAME}.items
      ${whereSql}
      ORDER BY item_id
    `;

    try {
      if (Zotero.DB.columnQueryAsync) {
        const ids = await Zotero.DB.columnQueryAsync(sql, params);
        return (ids || []).map((v: any) => Number(v)).filter((n: number) => Number.isFinite(n));
      }
    } catch (e) {
      // Expected on some Zotero builds; we'll fall back to queryAsync below.
      this.logger.debug(`getItemIdsSafe(): columnQueryAsync failed: ${e}`);
    }

    try {
      const rows = await Zotero.DB.queryAsync(sql, params);
      if (!rows || rows.length === 0) return [];
      return rows.map((r: any) => Number(r.item_id)).filter((n: number) => Number.isFinite(n));
    } catch (e) {
      this.logger.debug(`getItemIdsSafe(): queryAsync failed: ${e}`);
      return [];
    }
  }

  /**
   * Initialize the SQLite database
   * - Attaches separate database file to Zotero's connection
   * - Migrates data from old schema if needed
   * - Creates tables in the attached database
   */
  async init(): Promise<void> {
    if (this.initialized) return;

    this.logger.info('Initializing SQLite vector store with separate database...');

    try {
      // Check if Zotero.DB exists
      if (!Zotero.DB) {
        throw new Error('Zotero.DB is not available');
      }

      // Attach the separate database
      await this.attachDatabase();

      // Check for and migrate from old schema (zs_ tables in main database)
      await this.migrateFromOldSchema();

      // Create tables if they don't exist
      this.logger.debug('Creating tables...');
      await this.createTables();

      // A historical createTables() implementation could stamp a modern
      // schema_version onto a legacy layout. Repair only those proven legacy
      // shapes so the existing idempotent migration sequence can run again.
      await this.repairStrandedLegacySchemaVersion();

      // Migrate to v4 (add location columns) if needed
      await this.migrateToV4();

      // Migrate to v5 (base64 embedding storage) if needed
      await this.migrateToV5();

      // Migrate to v6 (normalize: split embeddings into items + chunks) if needed
      await this.migrateToV6();

      // Migrate to v7 (per-item indexing status columns) if needed
      await this.migrateToV7();

      // Migrate to v8 (stable identity: library_key + item_key + item_pk) if needed
      await this.migrateToV8();

      // Migrate to v9 (per-model embeddings: chunks.model_id + item_models) if needed
      await this.migrateToV9();

      // Older migrations can rebuild the normalized tables after the first
      // createTables() pass. Run the idempotent creator once more so v10's
      // startup fingerprint table is always present.
      await this.createTables();

      // Persist Child Note heading paths alongside faithful display text.
      await this.migrateToV11();

      // Persist the exact PDF attachment that produced each Full-mode chunk.
      await this.migrateToV12();

      await this.initializeLexicalRevision();

      this.closed = false;
      this.initialized = true;
      this.logger.info('SQLite store initialized successfully');

      // Zotero 10 lets us learn about connection recycling instead of
      // discovering it through a failed query (see registerReattachHook).
      this.registerReattachHook();

      // Get count
      const count = await this.getCount();
      const itemCount = await this.getItemCount();
      this.logger.info(`SQLite store has ${count} embedding chunks for ${itemCount} items`);
    } catch (error: any) {
      const errorMsg = error?.message || String(error);
      this.logger.error(`Failed to initialize SQLite store: ${errorMsg}`);
      throw new Error(`SQLite init failed: ${errorMsg}`);
    }
  }

  /**
   * Attach the ZotSeek database to Zotero's connection
   */
  private async attachDatabase(): Promise<void> {
    if (this.attached) return;

    const dbPath = this.getDbPath();
    this.logger.info(`Attaching database: ${dbPath}`);

    try {
      // Check if already attached (e.g., from a previous session that didn't clean up)
      const databases = await Zotero.DB.queryAsync("PRAGMA database_list");
      const alreadyAttached = databases?.some((db: any) => db.name === DB_NAME);

      if (alreadyAttached) {
        this.logger.info('Database already attached');
        this.attached = true;
        return;
      }

      // Attach the database
      await Zotero.DB.queryAsync(`ATTACH DATABASE ? AS ${DB_NAME}`, [dbPath]);
      this.attached = true;
      this.logger.info('Database attached successfully');
    } catch (error: any) {
      this.logger.error(`Failed to attach database: ${error?.message || error}`);
      throw error;
    }
  }

  /**
   * Detach the ZotSeek database from Zotero's connection
   */
  async detachDatabase(): Promise<void> {
    if (!this.attached) return;

    try {
      await Zotero.DB.queryAsync(`DETACH DATABASE ${DB_NAME}`);
      this.attached = false;
      this.logger.info('Database detached successfully');
    } catch (error: any) {
      this.logger.warn(`Failed to detach database: ${error?.message || error}`);
    }
  }

  /**
   * Ask Zotero to tell us whenever it opens a new database connection, so the
   * ATTACH is restored immediately rather than on the next failed query.
   *
   * Zotero recycles its connection from several paths -- `Zotero.DB.vacuum()`
   * when it proceeds, an offline backup, a corruption or lock recovery -- and
   * each one silently drops every ATTACHed database (issue #35).
   *
   * Zotero 10 adds a periodic path: an idle observer at 300s runs backup and
   * vacuum. Note that neither recycles the connection on most passes. The
   * backup is taken with `online: true`, which copies through the live
   * connection without closing it, and `vacuum()` returns early unless it has
   * been ~14 days since the last one (`vacuum.interval`) AND the main database
   * has at least 10% free pages (`vacuum.freelistThreshold`). So this is a
   * roughly fortnightly event, not a five-minute one.
   *
   * The hook still earns its place: the lazy liveness check in ensureInit()
   * only protects code paths that go through ensureInit(), and only after
   * something has already failed. This restores the ATTACH before anything
   * observes it missing, whenever a recycle happens.
   *
   * `Zotero.DB.onConnect` landed in 9.0.4 and is absent on Zotero 8, which is
   * still within our supported range, so it is feature-detected and the
   * ensureInit() check stays as the fallback there.
   *
   * The callback must never throw: Zotero invokes it from inside
   * _getConnectionAsync(), before the connection is handed out, so an escaping
   * error would poison every subsequent reconnect. Re-entrancy is safe --
   * _getConnectionAsync() assigns this._connection well before it runs the
   * callbacks, so the queries below hit its early return rather than recursing.
   */
  private registerReattachHook(): void {
    if (this.onConnectRegistered) return;
    if (typeof Zotero.DB?.onConnect !== 'function') {
      this.logger.debug('Zotero.DB.onConnect unavailable; relying on the ensureInit() liveness check');
      return;
    }

    Zotero.DB.onConnect(() => this.recoverAttachment());

    this.onConnectRegistered = true;
    this.logger.info('Registered Zotero.DB.onConnect hook for automatic re-attach');
  }

  /**
   * Restore the ATTACH after Zotero recycled its connection. This is what the
   * onConnect hook calls, and it never rejects: Zotero runs it from inside
   * _getConnectionAsync(), so an escaping error would poison every subsequent
   * reconnect. Also the seam the dev self-test drives.
   */
  async recoverAttachment(): Promise<void> {
    // A reconnect drops the ATTACH, so the `attached` flag is stale by
    // definition -- but if we never finished init() there is nothing to restore.
    if (!this.initialized) return;
    try {
      await this.reattachAfterConnectionLoss();
    } catch (e: any) {
      this.logger.error(`onConnect re-attach failed: ${e?.message || e}`);
    }
  }

  /**
   * Whether the zotseek schema is still attached to Zotero's connection.
   *
   * The ATTACH is bound to Zotero's underlying SQLite connection, which can be
   * recycled mid-session (a sync, a `database is locked` recovery, a backup).
   * When that happens the attachment is silently dropped while our `attached`
   * flag stays true, so every later query fails with `no such table:
   * zotseek.items`. On a large library the indexing run is long enough that
   * this happens reliably part-way through (issue #35).
   */
  private async isAttachmentLive(): Promise<boolean> {
    try {
      const databases = await Zotero.DB.queryAsync('PRAGMA database_list');
      return !!databases?.some((db: any) => db.name === DB_NAME);
    } catch (e) {
      this.logger.debug(`isAttachmentLive() check failed: ${e}`);
      return false;
    }
  }

  /**
   * Re-establish the ATTACH after Zotero recycled its connection and dropped
   * our attached database. Clears the stale flag, re-attaches, and ensures the
   * schema exists (createTables is idempotent). Does not re-run migrations: the
   * file is already at the current schema version from the original init().
   */
  private async reattachAfterConnectionLoss(): Promise<void> {
    this.logger.warn('zotseek database attachment was lost; re-attaching...');
    this.attached = false;
    await this.attachDatabase();
    await this.createTables();
    await this.initializeLexicalRevision();
    this.invalidateCache();
    this.logger.info('zotseek database re-attached successfully');
  }

  /**
   * Migrate data from old schema (zs_ tables in Zotero's main database)
   * to the new separate database
   */
  private async migrateFromOldSchema(): Promise<void> {
    // Check if old tables exist in Zotero's main database
    let hasOldTables = false;
    try {
      const result = await Zotero.DB.valueQueryAsync(
        `SELECT 1 FROM sqlite_master WHERE type='table' AND name='${LEGACY_TABLE_PREFIX}embeddings' LIMIT 1`
      );
      hasOldTables = result === 1;
    } catch (e) {
      this.logger.debug(`Error checking for old tables: ${e}`);
    }

    if (!hasOldTables) {
      this.logger.debug('No old schema found, skipping migration');
      return;
    }

    this.logger.info('Found old zs_ tables, starting migration...');

    try {
      // First, ensure the old-format embeddings table exists as migration target
      // (migrateToV6 will later convert this to items + chunks)
      await Zotero.DB.queryAsync(`
        CREATE TABLE IF NOT EXISTS ${DB_NAME}.embeddings (
          item_id INTEGER NOT NULL,
          chunk_index INTEGER NOT NULL DEFAULT 0,
          item_key TEXT NOT NULL,
          library_id INTEGER NOT NULL,
          title TEXT NOT NULL,
          abstract TEXT,
          chunk_text TEXT,
          text_source TEXT NOT NULL,
          embedding TEXT NOT NULL,
          model_id TEXT NOT NULL,
          indexed_at TEXT NOT NULL,
          content_hash TEXT NOT NULL,
          page_number INTEGER,
          paragraph_index INTEGER,
          start_char INTEGER,
          end_char INTEGER,
          bbox TEXT,
          PRIMARY KEY (item_id, chunk_index)
        )
      `);

      // Check if we already have data in the new database
      const newCount = await Zotero.DB.valueQueryAsync(
        `SELECT COUNT(*) FROM ${DB_NAME}.embeddings`
      );

      if (newCount && newCount > 0) {
        this.logger.info(`New database already has ${newCount} records, skipping data migration`);
      } else {
        // Migrate embeddings data
        this.logger.info('Migrating embeddings data...');

        // Get count of old records
        const oldCount = await Zotero.DB.valueQueryAsync(
          `SELECT COUNT(*) FROM ${LEGACY_TABLE_PREFIX}embeddings`
        );
        this.logger.info(`Found ${oldCount} records to migrate`);

        if (oldCount > 0) {
          // Copy data from old table to new table
          await Zotero.DB.queryAsync(`
            INSERT INTO ${DB_NAME}.embeddings
            (item_id, chunk_index, item_key, library_id, title, abstract, chunk_text,
             text_source, embedding, model_id, indexed_at, content_hash)
            SELECT item_id, chunk_index, item_key, library_id, title, abstract, chunk_text,
                   text_source, embedding, model_id, indexed_at, content_hash
            FROM ${LEGACY_TABLE_PREFIX}embeddings
          `);
          this.logger.info('Embeddings data migrated successfully');
        }

        // Migrate metadata
        const hasOldMetadata = await Zotero.DB.valueQueryAsync(
          `SELECT 1 FROM sqlite_master WHERE type='table' AND name='${LEGACY_TABLE_PREFIX}metadata' LIMIT 1`
        );

        if (hasOldMetadata === 1) {
          this.logger.info('Migrating metadata...');
          await Zotero.DB.queryAsync(`
            INSERT OR REPLACE INTO ${DB_NAME}.metadata (key, value)
            SELECT key, value FROM ${LEGACY_TABLE_PREFIX}metadata
          `);
          this.logger.info('Metadata migrated successfully');
        }
      }

      // Drop old tables from Zotero's main database
      this.logger.info('Dropping old tables from Zotero database...');
      await Zotero.DB.queryAsync(`DROP TABLE IF EXISTS ${LEGACY_TABLE_PREFIX}embeddings`);
      await Zotero.DB.queryAsync(`DROP TABLE IF EXISTS ${LEGACY_TABLE_PREFIX}metadata`);

      // Drop old indexes (they're automatically dropped with the table, but just in case)
      try {
        await Zotero.DB.queryAsync(`DROP INDEX IF EXISTS ${LEGACY_TABLE_PREFIX}idx_item_id`);
        await Zotero.DB.queryAsync(`DROP INDEX IF EXISTS ${LEGACY_TABLE_PREFIX}idx_library_id`);
        await Zotero.DB.queryAsync(`DROP INDEX IF EXISTS ${LEGACY_TABLE_PREFIX}idx_content_hash`);
      } catch (e) {
        // Indexes may not exist or already dropped
      }

      this.logger.info('Old tables dropped successfully');

      // Run VACUUM to reclaim space in Zotero's main database
      this.logger.info('Running VACUUM to reclaim space...');
      try {
        await Zotero.DB.queryAsync('VACUUM');
        this.logger.info('VACUUM completed');
      } catch (e) {
        this.logger.warn(`VACUUM failed (non-critical): ${e}`);
      }

      this.logger.info('Migration from old schema completed successfully');
    } catch (error: any) {
      this.logger.error(`Migration failed: ${error?.message || error}`);
      // Don't throw - we can still continue with a fresh database
    }
  }

  /**
   * Migrate to schema v4: Add passage-level location columns
   * These columns enable click-to-source functionality by storing:
   * - page_number: 1-based page number where the chunk appears
   * - paragraph_index: 0-based paragraph index within the page
   * - start_char/end_char: Character offsets in full text
   * - bbox: Bounding box coordinates as JSON [l, t, r, b]
   */
  private async migrateToV4(): Promise<void> {
    // Check current schema version
    let currentVersion = 0;
    try {
      const versionResult = await Zotero.DB.valueQueryAsync(
        `SELECT value FROM ${DB_NAME}.metadata WHERE key = 'schema_version'`
      );
      currentVersion = parseInt(versionResult, 10) || 0;
    } catch (e) {
      this.logger.debug(`Could not read schema version: ${e}`);
    }

    if (currentVersion >= 4) {
      this.logger.debug('Schema already at v4 or higher, skipping migration');
      return;
    }

    this.logger.info(`Migrating schema from v${currentVersion} to v4 (adding location columns)...`);

    try {
      // Check if columns already exist (in case of partial migration)
      const tableInfo = await Zotero.DB.queryAsync(
        `PRAGMA ${DB_NAME}.table_info(embeddings)`
      );
      const existingColumns = new Set(tableInfo?.map((col: any) => col.name) || []);

      // Add location columns if they don't exist
      const columnsToAdd = [
        { name: 'page_number', type: 'INTEGER' },
        { name: 'paragraph_index', type: 'INTEGER' },
        { name: 'start_char', type: 'INTEGER' },
        { name: 'end_char', type: 'INTEGER' },
        { name: 'bbox', type: 'TEXT' },  // JSON: [l, t, r, b]
      ];

      for (const col of columnsToAdd) {
        if (!existingColumns.has(col.name)) {
          this.logger.debug(`Adding column: ${col.name}`);
          await Zotero.DB.queryAsync(
            `ALTER TABLE ${DB_NAME}.embeddings ADD COLUMN ${col.name} ${col.type}`
          );
        } else {
          this.logger.debug(`Column ${col.name} already exists, skipping`);
        }
      }

      // Create index on page_number for efficient location queries
      await Zotero.DB.queryAsync(`
        CREATE INDEX IF NOT EXISTS ${DB_NAME}.idx_page_number
        ON embeddings(page_number)
      `);

      // Update schema version
      await Zotero.DB.queryAsync(`
        INSERT OR REPLACE INTO ${DB_NAME}.metadata (key, value) VALUES ('schema_version', '4')
      `);

      this.logger.info('Schema migration to v4 completed successfully');

      // Log stats about existing data
      const totalChunks = await Zotero.DB.valueQueryAsync(
        `SELECT COUNT(*) FROM ${DB_NAME}.embeddings`
      );
      this.logger.info(`Existing chunks without location data: ${totalChunks}`);
      this.logger.info('Re-index your library to populate location data for existing papers');
    } catch (error: any) {
      this.logger.error(`Migration to v4 failed: ${error?.message || error}`);
      // Don't throw - existing functionality should still work
    }
  }

  private async migrateToV5(): Promise<void> {
    let currentVersion = 0;
    try {
      const versionResult = await Zotero.DB.valueQueryAsync(
        `SELECT value FROM ${DB_NAME}.metadata WHERE key = 'schema_version'`
      );
      currentVersion = parseInt(versionResult, 10) || 0;
    } catch (e) {
      this.logger.debug(`Could not read schema version: ${e}`);
    }

    if (currentVersion >= 5) {
      this.logger.debug('Schema already at v5 or higher, skipping migration');
      return;
    }

    this.logger.info(`Migrating schema from v${currentVersion} to v5 (base64 embeddings)...`);

    try {
      // No schema change needed - column stays TEXT
      // New writes use base64, reads handle both formats
      // Existing JSON data will be converted to base64 on next re-index

      await Zotero.DB.queryAsync(`
        INSERT OR REPLACE INTO ${DB_NAME}.metadata (key, value)
        VALUES ('schema_version', '5')
      `);

      const rowCount = await Zotero.DB.valueQueryAsync(
        `SELECT COUNT(*) FROM ${DB_NAME}.embeddings`
      );
      this.logger.info(`Schema migration to v5 completed. ${rowCount} existing chunks use JSON format.`);
      this.logger.info('Re-index your library to convert to base64 format (~73% embedding size reduction).');
    } catch (error: any) {
      this.logger.error(`Migration to v5 failed: ${error?.message || error}`);
    }
  }

  /**
   * Migrate to schema v6: Normalize embeddings into items + chunks tables
   * Eliminates per-chunk duplication of item-level data (title, abstract, etc.)
   */
  private async migrateToV6(): Promise<void> {
    let currentVersion = 0;
    try {
      const versionResult = await Zotero.DB.valueQueryAsync(
        `SELECT value FROM ${DB_NAME}.metadata WHERE key = 'schema_version'`
      );
      currentVersion = parseInt(versionResult, 10) || 0;
    } catch (e) {
      this.logger.debug(`Could not read schema version: ${e}`);
    }

    if (currentVersion >= 6) {
      this.logger.debug('Schema already at v6 or higher, skipping migration');
      return;
    }

    // Check if old embeddings table exists (it should if we're migrating)
    const hasEmbeddings = await this.tableExists('embeddings');
    if (!hasEmbeddings) {
      this.logger.debug('No embeddings table found, skipping v6 migration');
      return;
    }

    this.logger.info(`Migrating schema from v${currentVersion} to v6 (items + chunks normalization)...`);

    try {
      await Zotero.DB.executeTransaction(async () => {
        // 1. Create items table
        await Zotero.DB.queryAsync(`
          CREATE TABLE IF NOT EXISTS ${DB_NAME}.items (
            item_id INTEGER PRIMARY KEY,
            item_key TEXT NOT NULL,
            library_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            abstract TEXT,
            model_id TEXT NOT NULL,
            indexed_at TEXT NOT NULL,
            content_hash TEXT NOT NULL
          )
        `);

        // 2. Populate items from embeddings (prefer chunk_index=0 for item metadata)
        await Zotero.DB.queryAsync(`
          INSERT OR IGNORE INTO ${DB_NAME}.items
            (item_id, item_key, library_id, title, abstract, model_id, indexed_at, content_hash)
          SELECT item_id, item_key, library_id, title, abstract, model_id, indexed_at, content_hash
          FROM ${DB_NAME}.embeddings
          WHERE chunk_index = 0
        `);

        // Pick up any items that only have chunk_index > 0 (edge case)
        await Zotero.DB.queryAsync(`
          INSERT OR IGNORE INTO ${DB_NAME}.items
            (item_id, item_key, library_id, title, abstract, model_id, indexed_at, content_hash)
          SELECT item_id, item_key, library_id, title, abstract, model_id, indexed_at, content_hash
          FROM ${DB_NAME}.embeddings
          WHERE item_id NOT IN (SELECT item_id FROM ${DB_NAME}.items)
          GROUP BY item_id
        `);

        // 3. Create chunks table
        await Zotero.DB.queryAsync(`
          CREATE TABLE IF NOT EXISTS ${DB_NAME}.chunks (
            item_id INTEGER NOT NULL,
            chunk_index INTEGER NOT NULL DEFAULT 0,
            chunk_text TEXT,
            text_source TEXT NOT NULL,
            embedding TEXT NOT NULL,
            page_number INTEGER,
            paragraph_index INTEGER,
            start_char INTEGER,
            end_char INTEGER,
            bbox TEXT,
            PRIMARY KEY (item_id, chunk_index)
          )
        `);

        // 4. Copy chunk data from embeddings
        await Zotero.DB.queryAsync(`
          INSERT OR IGNORE INTO ${DB_NAME}.chunks
            (item_id, chunk_index, chunk_text, text_source, embedding,
             page_number, paragraph_index, start_char, end_char, bbox)
          SELECT item_id, chunk_index, chunk_text, text_source, embedding,
                 page_number, paragraph_index, start_char, end_char, bbox
          FROM ${DB_NAME}.embeddings
        `);

        // 5. Drop old embeddings table
        await Zotero.DB.queryAsync(`DROP TABLE IF EXISTS ${DB_NAME}.embeddings`);

        // 6. Create indexes on new tables
        await Zotero.DB.queryAsync(`
          CREATE INDEX IF NOT EXISTS ${DB_NAME}.idx_items_library_id ON items(library_id)
        `);
        await Zotero.DB.queryAsync(`
          CREATE INDEX IF NOT EXISTS ${DB_NAME}.idx_items_content_hash ON items(content_hash)
        `);
        await Zotero.DB.queryAsync(`
          CREATE INDEX IF NOT EXISTS ${DB_NAME}.idx_chunks_item_id ON chunks(item_id)
        `);
        await Zotero.DB.queryAsync(`
          CREATE INDEX IF NOT EXISTS ${DB_NAME}.idx_chunks_page_number ON chunks(page_number)
        `);

        // 7. Update schema version
        await Zotero.DB.queryAsync(`
          INSERT OR REPLACE INTO ${DB_NAME}.metadata (key, value) VALUES ('schema_version', '6')
        `);
      });

      // Log migration stats
      const itemCount = await Zotero.DB.valueQueryAsync(`SELECT COUNT(*) FROM ${DB_NAME}.items`);
      const chunkCount = await Zotero.DB.valueQueryAsync(`SELECT COUNT(*) FROM ${DB_NAME}.chunks`);
      this.logger.info(`Schema migration to v6 completed: ${itemCount} items, ${chunkCount} chunks`);
    } catch (error: any) {
      this.logger.error(`Migration to v6 failed: ${error?.message || error}`);
      // Don't throw - if migration fails, the old embeddings table is still intact
    }
  }

  /**
   * Migrate to schema v7: Add per-item indexing status columns
   *
   * Adds three columns to items so the UI can show whether a paper was
   * fully or partially indexed and how many pages were covered:
   * - was_truncated:  0/1 — true when maxChunksPerPaper cut off content
   * - pages_indexed:  count of distinct PDF pages with at least one chunk
   * - pages_total:    total pages in the PDF (0 when unknown)
   */
  private async migrateToV7(): Promise<void> {
    // Detect v7 by checking for the columns directly, not by reading
    // schema_version. createTables() unconditionally bumps the version
    // even when it CREATE TABLE IF NOT EXISTS is a no-op, so the version
    // marker can lie. The columns are the ground truth.
    let existing: Set<string>;
    try {
      const itemsInfo: any[] = await Zotero.DB.queryAsync(`PRAGMA ${DB_NAME}.table_info(items)`);
      existing = new Set((itemsInfo || []).map((r: any) => r.name));
    } catch (e: any) {
      this.logger.error(`Could not introspect items table for v7 migration: ${e?.message || e}`);
      return;
    }

    if (
      existing.has('was_truncated') &&
      existing.has('pages_indexed') &&
      existing.has('pages_total')
    ) {
      this.logger.debug('items table already has v7 columns, skipping migration');
      return;
    }

    this.logger.info('Migrating items table to v7 (indexing status columns)...');

    try {
      if (!existing.has('was_truncated')) {
        await Zotero.DB.queryAsync(
          `ALTER TABLE ${DB_NAME}.items ADD COLUMN was_truncated INTEGER NOT NULL DEFAULT 0`
        );
      }
      if (!existing.has('pages_indexed')) {
        await Zotero.DB.queryAsync(
          `ALTER TABLE ${DB_NAME}.items ADD COLUMN pages_indexed INTEGER NOT NULL DEFAULT 0`
        );
      }
      if (!existing.has('pages_total')) {
        await Zotero.DB.queryAsync(
          `ALTER TABLE ${DB_NAME}.items ADD COLUMN pages_total INTEGER NOT NULL DEFAULT 0`
        );
      }

      await Zotero.DB.queryAsync(
        `INSERT OR REPLACE INTO ${DB_NAME}.metadata (key, value) VALUES ('schema_version', '7')`
      );

      this.logger.info('Schema migration to v7 completed');
    } catch (error: any) {
      this.logger.error(`Migration to v7 failed: ${error?.message || error}`);
      // Non-fatal: if the columns can't be added, the column UI will fall back
      // to chunk-count-only status and the rest of the plugin still works.
    }
  }

  /**
   * Migrate to schema v8: Stable cross-machine identity.
   *
   * v7 used `items.item_id` (Zotero's local auto-increment ID) as the primary
   * key, which breaks when the database is copied to another Zotero
   * installation because local item IDs aren't stable across machines.
   *
   * v8 introduces:
   * - `items.item_pk` (autoincrement surrogate, ZotSeek-internal)
   * - `items.library_key` ('user' | 'group:<groupID>', stable via sync)
   * - `items.item_key` (already existed, Zotero's stable 8-char key)
   * - UNIQUE(library_key, item_key) as the logical identity
   * - `chunks.item_pk` FK to items.item_pk
   *
   * Migration strategy: resolve each old row's identity using its stored
   * `item_key` and the current Zotero state. Works uniformly whether the
   * database was indexed on this machine OR copied from another. Rows
   * whose `item_key` doesn't resolve to any local Zotero item are moved
   * to the `orphan_items` table (data preserved, not searchable).
   *
   * Detection: presence of `library_key` column in items is the ground truth.
   * The `schema_version` row is unreliable because createTables() bumps it
   * even when its CREATE TABLE statements are no-ops.
   */
  private async migrateToV8(): Promise<void> {
    // Detect v8 by column presence
    let existing: Set<string>;
    try {
      const cols: any[] = await Zotero.DB.queryAsync(`PRAGMA ${DB_NAME}.table_info(items)`);
      existing = new Set((cols || []).map((c: any) => c.name));
    } catch (e: any) {
      this.logger.error(`migrateToV8: could not introspect items table: ${e?.message || e}`);
      return;
    }

    if (existing.has('library_key') && existing.has('item_pk')) {
      this.logger.debug('items table already at v8, skipping migration');
      return;
    }

    // Must have a v7 items table to migrate from
    if (!existing.has('item_id') || !existing.has('item_key')) {
      this.logger.debug('No v7 items table found, skipping v8 migration');
      return;
    }

    this.logger.info('Migrating schema from v7 to v8 (stable cross-machine identity)...');

    // === 1. Pre-migration backup ===
    const dbPath = this.getDbPath();
    const backupPath = `${dbPath}.v7.bak`;
    try {
      // Use IOUtils to copy the file; we need Zotero to flush first.
      // The simplest safe approach is to DETACH, copy, ATTACH.
      await this.detachDatabase();
      await IOUtils.copy(dbPath, backupPath, { noOverwrite: false });
      this.logger.info(`Pre-migration backup written to ${backupPath}`);
      await this.attachDatabase();
    } catch (e: any) {
      this.logger.error(`Backup failed, aborting migration: ${e?.message || e}`);
      // Ensure DB is attached so the rest of init doesn't break
      try { await this.attachDatabase(); } catch { /* ignore */ }
      throw new Error(`v8 migration aborted: backup failed (${e?.message || e})`);
    }

    // === 2. Resolve identity for every old row ===
    // We read the entire items table into memory (4000-10000 rows is trivial).
    // For each row, we resolve (library_key, item_key) using identity-resolver.

    const { findIdentityByItemKey, libraryKeyFromLocalID } = await import('./identity-resolver');

    let oldRows: Array<{
      item_id: number;
      item_key: string;
      library_id: number;
      title: string;
      abstract: string | null;
      model_id: string;
      indexed_at: string;
      content_hash: string;
      was_truncated: number;
      pages_indexed: number;
      pages_total: number;
    }> = [];

    try {
      // Use parallel columnQueryAsync to dodge the multi-column SELECT
      // empty-result quirk of Zotero 8's DB wrapper.
      const orderBy = `ORDER BY item_id`;
      const [
        itemIds, itemKeys, libraryIds, titles, abstracts, modelIds,
        indexedAts, contentHashes, wasTruncateds, pagesIndexeds, pagesTotals
      ] = await Promise.all([
        Zotero.DB.columnQueryAsync(`SELECT item_id FROM ${DB_NAME}.items ${orderBy}`),
        Zotero.DB.columnQueryAsync(`SELECT item_key FROM ${DB_NAME}.items ${orderBy}`),
        Zotero.DB.columnQueryAsync(`SELECT library_id FROM ${DB_NAME}.items ${orderBy}`),
        Zotero.DB.columnQueryAsync(`SELECT title FROM ${DB_NAME}.items ${orderBy}`),
        Zotero.DB.columnQueryAsync(`SELECT abstract FROM ${DB_NAME}.items ${orderBy}`),
        Zotero.DB.columnQueryAsync(`SELECT model_id FROM ${DB_NAME}.items ${orderBy}`),
        Zotero.DB.columnQueryAsync(`SELECT indexed_at FROM ${DB_NAME}.items ${orderBy}`),
        Zotero.DB.columnQueryAsync(`SELECT content_hash FROM ${DB_NAME}.items ${orderBy}`),
        Zotero.DB.columnQueryAsync(`SELECT was_truncated FROM ${DB_NAME}.items ${orderBy}`),
        Zotero.DB.columnQueryAsync(`SELECT pages_indexed FROM ${DB_NAME}.items ${orderBy}`),
        Zotero.DB.columnQueryAsync(`SELECT pages_total FROM ${DB_NAME}.items ${orderBy}`),
      ]);

      const n = (itemIds || []).length;
      for (let i = 0; i < n; i++) {
        oldRows.push({
          item_id: Number(itemIds[i]),
          item_key: itemKeys[i],
          library_id: Number(libraryIds[i]),
          title: titles[i],
          abstract: abstracts[i],
          model_id: modelIds[i],
          indexed_at: indexedAts[i],
          content_hash: contentHashes[i],
          was_truncated: Number(wasTruncateds[i] || 0),
          pages_indexed: Number(pagesIndexeds[i] || 0),
          pages_total: Number(pagesTotals[i] || 0),
        });
      }
    } catch (e: any) {
      this.logger.error(`migrateToV8: failed to read old items: ${e?.message || e}`);
      throw e;
    }

    this.logger.info(`migrateToV8: resolving identity for ${oldRows.length} items...`);

    type ResolvedRow = typeof oldRows[number] & {
      library_key: string | null;
      resolved: boolean;
    };

    const resolved: ResolvedRow[] = [];
    let matchedCount = 0;
    let orphanCount = 0;

    for (const row of oldRows) {
      // First try the row's stored library_id directly — fast path for upgrades
      // on the original machine.
      let libraryKey = libraryKeyFromLocalID(row.library_id);
      let stillMatches = false;
      if (libraryKey) {
        try {
          const liveID = Zotero.Items.getIDFromLibraryAndKey(row.library_id, row.item_key);
          stillMatches = !!(liveID && liveID === row.item_id);
        } catch (e: any) {
          stillMatches = false;
        }
      }

      if (libraryKey && stillMatches) {
        resolved.push({ ...row, library_key: libraryKey, resolved: true });
        matchedCount++;
        continue;
      }

      // Fall back to scanning all libraries by item_key (cross-machine copy case).
      let identity: { libraryKey: string; itemKey: string } | null = null;
      try {
        identity = findIdentityByItemKey(row.item_key, row.library_id);
      } catch (e: any) {
        identity = null;
      }

      if (identity) {
        resolved.push({ ...row, library_key: identity.libraryKey, resolved: true });
        matchedCount++;
      } else {
        resolved.push({ ...row, library_key: null, resolved: false });
        orphanCount++;
      }
    }

    this.logger.info(`migrateToV8: ${matchedCount} matched, ${orphanCount} orphans`);

    // === 2b. Deduplicate by (library_key, item_key) ===
    // v6/v7 items had `item_id INTEGER PRIMARY KEY` and NO uniqueness on
    // item_key. Two rows can share the same item_key when an item was deleted
    // and re-added locally (Zotero regenerates item_id but keeps the synced
    // item_key) or after a local DB restore. v8's UNIQUE(library_key, item_key)
    // would reject the second INSERT and roll back the whole transaction.
    //
    // Strategy: pick one canonical row per (library_key, item_key) — the one
    // with the most recent indexed_at (tiebreaker: largest item_id). Map the
    // other old item_ids to the canonical's new item_pk so their chunks still
    // get re-homed, but only the canonical row is inserted into items.
    type CanonicalRow = ResolvedRow & { duplicateOldIds: number[] };
    const dedupKey = (r: ResolvedRow) =>
      `${r.library_key || 'orphan'}|${r.item_key}`;
    const groups = new Map<string, ResolvedRow[]>();
    for (const r of resolved) {
      const k = dedupKey(r);
      const arr = groups.get(k);
      if (arr) arr.push(r);
      else groups.set(k, [r]);
    }

    const canonicals: CanonicalRow[] = [];
    let duplicateCount = 0;
    for (const [, rows] of groups) {
      if (rows.length === 1) {
        canonicals.push({ ...rows[0], duplicateOldIds: [] });
        continue;
      }
      // Pick canonical: newest indexed_at first, then largest item_id.
      rows.sort((a, b) => {
        const ta = a.indexed_at || '';
        const tb = b.indexed_at || '';
        if (tb !== ta) return tb < ta ? -1 : 1;
        return b.item_id - a.item_id;
      });
      const [head, ...rest] = rows;
      duplicateCount += rest.length;
      canonicals.push({ ...head, duplicateOldIds: rest.map(r => r.item_id) });
    }

    if (duplicateCount > 0) {
      this.logger.warn(
        `migrateToV8: collapsed ${duplicateCount} duplicate items ` +
        `into ${canonicals.length} unique (library_key, item_key) rows`
      );
    }

    // === 3. Build the new tables inside a transaction ===
    try {
      await Zotero.DB.executeTransaction(async () => {
        // Rename old tables out of the way
        await Zotero.DB.queryAsync(`ALTER TABLE ${DB_NAME}.items RENAME TO items_v7_old`);
        await Zotero.DB.queryAsync(`ALTER TABLE ${DB_NAME}.chunks RENAME TO chunks_v7_old`);

        // Create new v8 tables
        await Zotero.DB.queryAsync(`
          CREATE TABLE ${DB_NAME}.items (
            item_pk INTEGER PRIMARY KEY AUTOINCREMENT,
            library_key TEXT NOT NULL,
            item_key TEXT NOT NULL,
            title TEXT NOT NULL,
            abstract TEXT,
            model_id TEXT NOT NULL,
            indexed_at TEXT NOT NULL,
            content_hash TEXT NOT NULL,
            was_truncated INTEGER NOT NULL DEFAULT 0,
            pages_indexed INTEGER NOT NULL DEFAULT 0,
            pages_total INTEGER NOT NULL DEFAULT 0,
            UNIQUE(library_key, item_key)
          )
        `);

        await Zotero.DB.queryAsync(`
          CREATE TABLE ${DB_NAME}.chunks (
            item_pk INTEGER NOT NULL,
            chunk_index INTEGER NOT NULL DEFAULT 0,
            chunk_text TEXT,
            text_source TEXT NOT NULL,
            embedding TEXT NOT NULL,
            page_number INTEGER,
            paragraph_index INTEGER,
            start_char INTEGER,
            end_char INTEGER,
            bbox TEXT,
            PRIMARY KEY (item_pk, chunk_index),
            FOREIGN KEY (item_pk) REFERENCES items(item_pk) ON DELETE CASCADE
          )
        `);

        await Zotero.DB.queryAsync(`
          CREATE TABLE IF NOT EXISTS ${DB_NAME}.orphan_items (
            item_pk INTEGER PRIMARY KEY,
            library_key TEXT NOT NULL,
            item_key TEXT NOT NULL,
            detected_at TEXT NOT NULL,
            reason TEXT NOT NULL
          )
        `);

        // === 4. Copy data using the deduplicated canonical list ===
        // Insert one row per (library_key, item_key) group. Any duplicate
        // old item_ids are remapped to the canonical row's new item_pk so
        // their chunks survive (with canonical winning on chunk_index ties).

        const oldIdToNewPk = new Map<number, number>();
        const canonicalOldIds = new Set<number>();
        const nowIso = new Date().toISOString();

        for (const r of canonicals) {
          const libraryKey = r.library_key || 'orphan';

          if (r.resolved) {
            await Zotero.DB.queryAsync(`
              INSERT INTO ${DB_NAME}.items
                (library_key, item_key, title, abstract, model_id, indexed_at,
                 content_hash, was_truncated, pages_indexed, pages_total)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [
              libraryKey, r.item_key, r.title, r.abstract, r.model_id, r.indexed_at,
              r.content_hash, r.was_truncated, r.pages_indexed, r.pages_total
            ]);
          } else {
            // Orphan path: still insert into items so chunks can point at it,
            // but with a placeholder library_key. We also log to orphan_items
            // for UI surfacing.
            await Zotero.DB.queryAsync(`
              INSERT INTO ${DB_NAME}.items
                (library_key, item_key, title, abstract, model_id, indexed_at,
                 content_hash, was_truncated, pages_indexed, pages_total)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [
              'orphan', r.item_key, r.title, r.abstract, r.model_id, r.indexed_at,
              r.content_hash, r.was_truncated, r.pages_indexed, r.pages_total
            ]);
          }
          const insertedLibraryKey = r.resolved ? libraryKey : 'orphan';
          // Query by the unique (library_key, item_key) identity instead of
          // last_insert_rowid(): Zotero shares one SQLite connection across
          // background writes (e.g. translatorCache), which can overwrite
          // last_insert_rowid() between INSERT and SELECT.
          const newPk = Number(await Zotero.DB.valueQueryAsync(
            `SELECT item_pk FROM ${DB_NAME}.items WHERE library_key = ? AND item_key = ?`,
            [insertedLibraryKey, r.item_key],
          ));
          oldIdToNewPk.set(r.item_id, newPk);
          canonicalOldIds.add(r.item_id);
          for (const dupOldId of r.duplicateOldIds) {
            oldIdToNewPk.set(dupOldId, newPk);
          }

          if (!r.resolved) {
            await Zotero.DB.queryAsync(`
              INSERT INTO ${DB_NAME}.orphan_items
                (item_pk, library_key, item_key, detected_at, reason)
              VALUES (?, ?, ?, ?, ?)
            `, [newPk, 'orphan', r.item_key, nowIso, 'item_key not found in any current Zotero library']);
          }
        }

        // === 5. Copy chunks, remapping item_id -> item_pk ===
        // Two-pass copy so the canonical row's chunks win on chunk_index
        // collisions with chunks from collapsed duplicates.
        await Zotero.DB.queryAsync(`
          CREATE TEMPORARY TABLE _id_map (
            old_id INTEGER PRIMARY KEY,
            new_pk INTEGER NOT NULL,
            is_canonical INTEGER NOT NULL
          )
        `);
        for (const [oldId, newPk] of oldIdToNewPk.entries()) {
          await Zotero.DB.queryAsync(
            `INSERT INTO _id_map (old_id, new_pk, is_canonical) VALUES (?, ?, ?)`,
            [oldId, newPk, canonicalOldIds.has(oldId) ? 1 : 0]
          );
        }

        // Pass 1: canonical chunks (no possible (item_pk, chunk_index) conflict
        // because every canonical maps to a unique new_pk).
        await Zotero.DB.queryAsync(`
          INSERT INTO ${DB_NAME}.chunks
            (item_pk, chunk_index, chunk_text, text_source, embedding,
             page_number, paragraph_index, start_char, end_char, bbox)
          SELECT m.new_pk, c.chunk_index, c.chunk_text, c.text_source, c.embedding,
                 c.page_number, c.paragraph_index, c.start_char, c.end_char, c.bbox
          FROM ${DB_NAME}.chunks_v7_old c
          INNER JOIN _id_map m ON m.old_id = c.item_id
          WHERE m.is_canonical = 1
        `);

        // Pass 2: duplicate chunks fill in any chunk_index slots the canonical
        // didn't cover. OR IGNORE keeps the canonical's row on conflict.
        await Zotero.DB.queryAsync(`
          INSERT OR IGNORE INTO ${DB_NAME}.chunks
            (item_pk, chunk_index, chunk_text, text_source, embedding,
             page_number, paragraph_index, start_char, end_char, bbox)
          SELECT m.new_pk, c.chunk_index, c.chunk_text, c.text_source, c.embedding,
                 c.page_number, c.paragraph_index, c.start_char, c.end_char, c.bbox
          FROM ${DB_NAME}.chunks_v7_old c
          INNER JOIN _id_map m ON m.old_id = c.item_id
          WHERE m.is_canonical = 0
        `);

        await Zotero.DB.queryAsync('DROP TABLE _id_map');

        // === 6. Drop old tables and create indexes ===
        await Zotero.DB.queryAsync(`DROP TABLE ${DB_NAME}.items_v7_old`);
        await Zotero.DB.queryAsync(`DROP TABLE ${DB_NAME}.chunks_v7_old`);

        await Zotero.DB.queryAsync(`
          CREATE INDEX ${DB_NAME}.idx_items_identity ON items(library_key, item_key)
        `);
        await Zotero.DB.queryAsync(`
          CREATE INDEX ${DB_NAME}.idx_items_library_key ON items(library_key)
        `);
        await Zotero.DB.queryAsync(`
          CREATE INDEX ${DB_NAME}.idx_items_content_hash ON items(content_hash)
        `);
        await Zotero.DB.queryAsync(`
          CREATE INDEX ${DB_NAME}.idx_chunks_item_pk ON chunks(item_pk)
        `);
        await Zotero.DB.queryAsync(`
          CREATE INDEX ${DB_NAME}.idx_chunks_page_number ON chunks(page_number)
        `);
        await Zotero.DB.queryAsync(`
          CREATE INDEX ${DB_NAME}.idx_orphan_items_identity ON orphan_items(library_key, item_key)
        `);

        // === 7. Update schema version ===
        await Zotero.DB.queryAsync(`
          INSERT OR REPLACE INTO ${DB_NAME}.metadata (key, value) VALUES ('schema_version', '8')
        `);
      });

      this.logger.info(`Schema migration to v8 completed: ${matchedCount} matched, ${orphanCount} orphans`);

      // Stash post-migration stats for the UI (optional but useful)
      await Zotero.DB.queryAsync(`
        INSERT OR REPLACE INTO ${DB_NAME}.metadata (key, value) VALUES ('v8_migration_matched', ?)
      `, [String(matchedCount)]);
      await Zotero.DB.queryAsync(`
        INSERT OR REPLACE INTO ${DB_NAME}.metadata (key, value) VALUES ('v8_migration_orphans', ?)
      `, [String(orphanCount)]);
      await Zotero.DB.queryAsync(`
        INSERT OR REPLACE INTO ${DB_NAME}.metadata (key, value) VALUES ('v8_migration_completed_at', ?)
      `, [new Date().toISOString()]);

    } catch (error: any) {
      this.logger.error(`Migration to v8 FAILED: ${error?.message || error}`);
      this.logger.error(`Backup at ${backupPath}. To rollback: quit Zotero, restore the backup file over zotseek.sqlite.`);
      throw error;
    }
  }

  /**
   * Migrate schema from v8 to v9.
   *
   * v9 adds:
   * - `chunks.model_id TEXT NOT NULL` — identifies which embedding model produced each chunk
   * - New composite PK `(item_pk, chunk_index, model_id)` on chunks
   * - New `item_models` table — per-(item, model) indexing status
   *
   * Detection: presence of `model_id` in chunks is the ground truth because
   * createTables() can bump schema_version even when no table definition changes.
   * Backfills legacy hfPath model_ids (e.g. 'Xenova/nomic-embed-text-v1.5') to short ids
   * via legacyModelIdToShortId, reading per-item model_id from the items table.
   */
  private async migrateToV9(): Promise<void> {
    // Detect completion by column presence, not the unreliable schema-version marker.
    let chunkCols: Set<string>;
    try {
      const cols: any[] = await Zotero.DB.queryAsync(`PRAGMA ${DB_NAME}.table_info(chunks)`);
      chunkCols = new Set((cols || []).map((c: any) => c.name));
    } catch (e: any) {
      const msg = e?.message || String(e);
      this.logger.error(`migrateToV9: cannot introspect chunks: ${msg}`);
      throw new Error(`v9 migration aborted: cannot introspect chunks (${msg})`);
    }
    if (chunkCols.has('model_id')) {
      this.logger.debug('chunks already at v9, skipping migration');
      return;
    }

    this.logger.info('Migrating schema from v8 to v9 (per-model embeddings)...');

    // 1. Pre-migration backup (DETACH -> copy -> ATTACH), mirroring migrateToV8.
    const dbPath = this.getDbPath();
    const backupPath = `${dbPath}.v8.bak`;
    try {
      await this.detachDatabase();
      await IOUtils.copy(dbPath, backupPath, { noOverwrite: false });
      this.logger.info(`Pre-migration backup written to ${backupPath}`);
      await this.attachDatabase();
    } catch (e: any) {
      this.logger.error(`v9 backup failed, aborting: ${e?.message || e}`);
      try { await this.attachDatabase(); } catch { /* ignore */ }
      throw new Error(`v9 migration aborted: backup failed (${e?.message || e})`);
    }

    try {
      await Zotero.DB.executeTransaction(async () => {
        // 2. Add chunks.model_id (nullable first; SQLite can't add NOT NULL w/o default to a populated table).
        await Zotero.DB.queryAsync(`ALTER TABLE ${DB_NAME}.chunks ADD COLUMN model_id TEXT`);

        // 3. Create item_models table.
        await Zotero.DB.queryAsync(`
          CREATE TABLE IF NOT EXISTS ${DB_NAME}.item_models (
            item_pk INTEGER NOT NULL,
            model_id TEXT NOT NULL,
            indexed_at TEXT NOT NULL,
            content_hash TEXT NOT NULL,
            was_truncated INTEGER NOT NULL DEFAULT 0,
            pages_indexed INTEGER NOT NULL DEFAULT 0,
            pages_total INTEGER NOT NULL DEFAULT 0,
            PRIMARY KEY (item_pk, model_id),
            FOREIGN KEY (item_pk) REFERENCES items(item_pk) ON DELETE CASCADE
          )
        `);

        // 4. Backfill chunks.model_id + populate item_models, set-based (O(distinct models)).
        const distinctLegacy: string[] = (await Zotero.DB.columnQueryAsync(
          `SELECT DISTINCT model_id FROM ${DB_NAME}.items`)) || [];
        for (const legacy of distinctLegacy) {
          const shortId = legacyModelIdToShortId(legacy || '') || DEFAULT_MODEL_ID;
          await Zotero.DB.queryAsync(`
            UPDATE ${DB_NAME}.chunks SET model_id = ?
            WHERE model_id IS NULL
              AND item_pk IN (SELECT item_pk FROM ${DB_NAME}.items WHERE model_id = ?)
          `, [shortId, legacy]);
          await Zotero.DB.queryAsync(`
            INSERT OR REPLACE INTO ${DB_NAME}.item_models
              (item_pk, model_id, indexed_at, content_hash, was_truncated, pages_indexed, pages_total)
            SELECT item_pk, ?, indexed_at, content_hash, was_truncated, pages_indexed, pages_total
            FROM ${DB_NAME}.items WHERE model_id = ?
          `, [shortId, legacy]);
        }
        // Orphan safety: any chunk whose item_pk has no matching items row keeps NULL; default it
        // so the NOT NULL rebuild below cannot abort the whole migration.
        await Zotero.DB.queryAsync(
          `UPDATE ${DB_NAME}.chunks SET model_id = ? WHERE model_id IS NULL`, [DEFAULT_MODEL_ID]);

        // 5. Rebuild chunks with the new composite PK (item_pk, chunk_index, model_id).
        await Zotero.DB.queryAsync(`ALTER TABLE ${DB_NAME}.chunks RENAME TO chunks_v8`);
        await Zotero.DB.queryAsync(`
          CREATE TABLE ${DB_NAME}.chunks (
            item_pk INTEGER NOT NULL,
            chunk_index INTEGER NOT NULL DEFAULT 0,
            model_id TEXT NOT NULL,
            chunk_text TEXT,
            text_source TEXT NOT NULL,
            embedding TEXT NOT NULL,
            page_number INTEGER,
            paragraph_index INTEGER,
            start_char INTEGER,
            end_char INTEGER,
            bbox TEXT,
            PRIMARY KEY (item_pk, chunk_index, model_id),
            FOREIGN KEY (item_pk) REFERENCES items(item_pk) ON DELETE CASCADE
          )
        `);
        await Zotero.DB.queryAsync(`
          INSERT INTO ${DB_NAME}.chunks
            (item_pk, chunk_index, model_id, chunk_text, text_source, embedding,
             page_number, paragraph_index, start_char, end_char, bbox)
          SELECT item_pk, chunk_index, model_id, chunk_text, text_source, embedding,
             page_number, paragraph_index, start_char, end_char, bbox
          FROM ${DB_NAME}.chunks_v8
        `);
        await Zotero.DB.queryAsync(`DROP TABLE ${DB_NAME}.chunks_v8`);

        // 7. Version bump.
        await Zotero.DB.queryAsync(
          `INSERT OR REPLACE INTO ${DB_NAME}.metadata (key, value) VALUES ('schema_version', '9')`
        );
      });
    } catch (error: any) {
      this.logger.error(`Migration to v9 FAILED: ${error?.message || error}`);
      this.logger.error(`Backup at ${backupPath}. To rollback: quit Zotero, restore the backup file over zotseek.sqlite.`);
      throw error;
    }

    this.logger.info('Migrated zotseek DB to schema v9');
    this.invalidateCache();
  }

  /** Add the nullable JSON section-path column without rewriting old vectors. */
  private async migrateToV11(): Promise<void> {
    const columns: any[] = await Zotero.DB.queryAsync(
      `PRAGMA ${DB_NAME}.table_info(chunks)`
    );
    const names = new Set((columns || []).map((column: any) => column.name));
    if (!names.has('section_paths')) {
      this.logger.info('Migrating schema to v11 (Child Note section paths)...');
      await Zotero.DB.queryAsync(
        `ALTER TABLE ${DB_NAME}.chunks ADD COLUMN section_paths TEXT`
      );
    }
    await Zotero.DB.queryAsync(
      `INSERT OR REPLACE INTO ${DB_NAME}.metadata (key, value) VALUES ('schema_version', '11')`
    );
  }

  /** Add exact PDF-source provenance without rewriting or guessing old rows. */
  private async migrateToV12(): Promise<void> {
    const columns: any[] = await Zotero.DB.queryAsync(
      `PRAGMA ${DB_NAME}.table_info(chunks)`
    );
    const names = new Set((columns || []).map((column: any) => column.name));
    if (!names.has('pdf_attachment_key')) {
      this.logger.info('Migrating schema to v12 (exact PDF attachment provenance)...');
      await Zotero.DB.queryAsync(
        `ALTER TABLE ${DB_NAME}.chunks ADD COLUMN pdf_attachment_key TEXT`
      );
    }
    await Zotero.DB.queryAsync(
      `INSERT OR REPLACE INTO ${DB_NAME}.metadata (key, value) VALUES ('schema_version', '12')`
    );
  }

  /**
   * Check if a table exists in the attached database
   */
  private async tableExists(tableName: string): Promise<boolean> {
    try {
      const result = await Zotero.DB.valueQueryAsync(
        `SELECT COUNT(*) FROM ${DB_NAME}.sqlite_master WHERE type='table' AND name=?`,
        [tableName]
      );
      return Number(result) > 0;
    } catch (e) {
      return false;
    }
  }

  /**
   * Create database schema in the attached database
   */
  private async createTables(): Promise<void> {
    // If old embeddings table exists (very old schema), defer to legacy migration.
    const oldTableExists = await this.tableExists('embeddings');
    if (oldTableExists) {
      this.logger.debug('Old embeddings table found, deferring to migration');
      return;
    }

    // If a v7 items table exists, the v8 migration will recreate the tables.
    // Skip create here; migrateToV8() handles the transition.
    const v7ItemsExists = await this.tableExists('items');
    if (v7ItemsExists) {
      // Check if it's already v8 (has library_key column)
      const cols = await Zotero.DB.queryAsync(`PRAGMA ${DB_NAME}.table_info(items)`);
      const hasLibraryKey = (cols || []).some((c: any) => c.name === 'library_key');
      if (!hasLibraryKey) {
        this.logger.debug('v7 items table present, deferring to migrateToV8');
        return;
      }
      // Already v8, fall through to ensure indexes exist
    } else {
      // Fresh install: create v8 schema from scratch
      await Zotero.DB.queryAsync(`
        CREATE TABLE IF NOT EXISTS ${DB_NAME}.items (
          item_pk INTEGER PRIMARY KEY AUTOINCREMENT,
          library_key TEXT NOT NULL,
          item_key TEXT NOT NULL,
          title TEXT NOT NULL,
          abstract TEXT,
          model_id TEXT NOT NULL,
          indexed_at TEXT NOT NULL,
          content_hash TEXT NOT NULL,
          was_truncated INTEGER NOT NULL DEFAULT 0,
          pages_indexed INTEGER NOT NULL DEFAULT 0,
          pages_total INTEGER NOT NULL DEFAULT 0,
          UNIQUE(library_key, item_key)
        )
      `);

      await Zotero.DB.queryAsync(`
        CREATE TABLE IF NOT EXISTS ${DB_NAME}.chunks (
          item_pk INTEGER NOT NULL,
          chunk_index INTEGER NOT NULL DEFAULT 0,
          model_id TEXT NOT NULL,
          chunk_text TEXT,
          section_paths TEXT,
          pdf_attachment_key TEXT,
          text_source TEXT NOT NULL,
          embedding TEXT NOT NULL,
          page_number INTEGER,
          paragraph_index INTEGER,
          start_char INTEGER,
          end_char INTEGER,
          bbox TEXT,
          PRIMARY KEY (item_pk, chunk_index, model_id),
          FOREIGN KEY (item_pk) REFERENCES items(item_pk) ON DELETE CASCADE
        )
      `);

      await Zotero.DB.queryAsync(`
        CREATE TABLE IF NOT EXISTS ${DB_NAME}.item_models (
          item_pk INTEGER NOT NULL,
          model_id TEXT NOT NULL,
          indexed_at TEXT NOT NULL,
          content_hash TEXT NOT NULL,
          was_truncated INTEGER NOT NULL DEFAULT 0,
          pages_indexed INTEGER NOT NULL DEFAULT 0,
          pages_total INTEGER NOT NULL DEFAULT 0,
          PRIMARY KEY (item_pk, model_id),
          FOREIGN KEY (item_pk) REFERENCES items(item_pk) ON DELETE CASCADE
        )
      `);

      await Zotero.DB.queryAsync(`
        CREATE TABLE IF NOT EXISTS ${DB_NAME}.orphan_items (
          item_pk INTEGER PRIMARY KEY,
          library_key TEXT NOT NULL,
          item_key TEXT NOT NULL,
          detected_at TEXT NOT NULL,
          reason TEXT NOT NULL
        )
      `);
    }

    // Kept separate from items so each embedding model can be reconciled
    // independently without changing Zotero's own database.
    await Zotero.DB.queryAsync(`
      CREATE TABLE IF NOT EXISTS ${DB_NAME}.startup_fingerprints (
        library_key TEXT NOT NULL,
        item_key TEXT NOT NULL,
        model_id TEXT NOT NULL,
        config_fingerprint TEXT NOT NULL,
        metadata_fingerprint TEXT NOT NULL,
        note_state_fingerprint TEXT NOT NULL,
        note_content_fingerprint TEXT NOT NULL,
        checked_at TEXT NOT NULL,
        PRIMARY KEY (library_key, item_key, model_id)
      )
    `);

    await this.createIndexes();
    await this.updateSchemaVersion();

    this.logger.debug('Tables created successfully (v12)');
  }

  /**
   * Recover the two legacy layouts that old releases could mark newer than
   * their physical schema. Structure is authoritative; current v8+ layouts are
   * left to their own structure-detected migrations.
   */
  private async repairStrandedLegacySchemaVersion(): Promise<void> {
    let structuralVersion: number | null = null;
    if (await this.tableExists('embeddings')) {
      // v4 is column-idempotent and v5 is metadata-only, so v3 is the safe
      // replay point for every still-denormalized embeddings table.
      structuralVersion = 3;
    } else if (await this.tableExists('items')) {
      const columns: any[] = await Zotero.DB.queryAsync(
        `PRAGMA ${DB_NAME}.table_info(items)`
      );
      const names = new Set((columns || []).map((column: any) => column.name));
      if (!names.has('library_key')) {
        structuralVersion = ['was_truncated', 'pages_indexed', 'pages_total']
          .every(name => names.has(name)) ? 7 : 6;
      }
    }
    if (structuralVersion === null) return;

    let recordedVersion = 0;
    try {
      recordedVersion = parseInt(await Zotero.DB.valueQueryAsync(
        `SELECT value FROM ${DB_NAME}.metadata WHERE key = 'schema_version'`
      ), 10) || 0;
    } catch {
      return;
    }
    if (recordedVersion <= structuralVersion) return;

    this.logger.warn(
      `Legacy schema layout is v${structuralVersion} but metadata says v${recordedVersion}; ` +
      'replaying idempotent migrations'
    );
    await Zotero.DB.queryAsync(
      `INSERT OR REPLACE INTO ${DB_NAME}.metadata (key, value) VALUES ('schema_version', ?)`,
      [String(structuralVersion)]
    );
  }

  /**
   * Create indexes for items and chunks tables
   */
  private async createIndexes(): Promise<void> {
    // Identity lookup (library_key, item_key) → item_pk. The UNIQUE constraint
    // on items already provides this, but an explicit index helps query planners.
    await Zotero.DB.queryAsync(`
      CREATE INDEX IF NOT EXISTS ${DB_NAME}.idx_items_identity
      ON items(library_key, item_key)
    `);

    await Zotero.DB.queryAsync(`
      CREATE INDEX IF NOT EXISTS ${DB_NAME}.idx_items_library_key
      ON items(library_key)
    `);

    await Zotero.DB.queryAsync(`
      CREATE INDEX IF NOT EXISTS ${DB_NAME}.idx_items_content_hash
      ON items(content_hash)
    `);

    await Zotero.DB.queryAsync(`
      CREATE INDEX IF NOT EXISTS ${DB_NAME}.idx_chunks_item_pk
      ON chunks(item_pk)
    `);

    await Zotero.DB.queryAsync(`
      CREATE INDEX IF NOT EXISTS ${DB_NAME}.idx_chunks_page_number
      ON chunks(page_number)
    `);

    await Zotero.DB.queryAsync(`
      CREATE INDEX IF NOT EXISTS ${DB_NAME}.idx_orphan_items_identity
      ON orphan_items(library_key, item_key)
    `);
  }

  /**
   * Update schema version in metadata
   */
  private async updateSchemaVersion(): Promise<void> {
    // Ensure metadata table exists
    await Zotero.DB.queryAsync(`
      CREATE TABLE IF NOT EXISTS ${DB_NAME}.metadata (
        key TEXT PRIMARY KEY,
        value TEXT
      )
    `);

    // Set schema version
    await Zotero.DB.queryAsync(`
      INSERT OR REPLACE INTO ${DB_NAME}.metadata (key, value) VALUES ('schema_version', ?)
    `, [String(SCHEMA_VERSION)]);
  }

  /** Add cache metadata without changing table layout or the schema version. */
  private async initializeLexicalRevision(): Promise<void> {
    await Zotero.DB.executeTransaction(async () => {
      await Zotero.DB.queryAsync(`INSERT OR IGNORE INTO ${DB_NAME}.metadata (key, value)
        VALUES ('bm25_database_id', lower(hex(randomblob(16))))`);
      await Zotero.DB.queryAsync(`INSERT OR IGNORE INTO ${DB_NAME}.metadata (key, value)
        VALUES ('bm25_corpus_revision', '0')`);
    });
  }

  private async readLexicalIdentity(modelId: string): Promise<LexicalSnapshotIdentity> {
    const databaseId = await Zotero.DB.valueQueryAsync(
      `SELECT value FROM ${DB_NAME}.metadata WHERE key = 'bm25_database_id'`);
    const revision = await Zotero.DB.valueQueryAsync(
      `SELECT value FROM ${DB_NAME}.metadata WHERE key = 'bm25_corpus_revision'`);
    if (typeof databaseId !== 'string' || !/^[a-f0-9]{32}$/.test(databaseId) ||
        !/^\d+$/.test(String(revision))) throw new Error('Invalid BM25 revision metadata');
    return { databaseId, revision: String(revision), modelId };
  }

  /** The revision commits or rolls back with the chunks, never after them. */
  private async mutateLexicalCorpus(write: () => Promise<void>, beforeCommit?: () => void): Promise<void> {
    this.corpusWrites++;
    const task = (async () => {
      try {
        await Zotero.DB.executeTransaction(async () => {
          await write();
          await Zotero.DB.queryAsync(`UPDATE ${DB_NAME}.metadata
            SET value = CAST(value AS INTEGER) + 1 WHERE key = 'bm25_corpus_revision'`);
          beforeCommit?.();
        });
      } finally { this.corpusWrites--; }
    })();
    this.corpusWriteBarrier = Promise.all([this.corpusWriteBarrier, task]).then(() => {}, () => {});
    await task;
  }

  private async waitForCorpusWrites(): Promise<void> {
    // Zotero shares a connection with writers. Do not inspect an uncommitted
    // revision, or publish while that connection contains partial chunk writes.
    while (this.corpusWrites > 0) await this.corpusWriteBarrier;
  }

  /**
   * Convert embedding array to base64 string for storage
   * Stores raw Float32Array bytes as base64 (4096 bytes for 768 dims vs ~15000 JSON)
   */
  private embeddingToBase64(embedding: number[]): string {
    const float32 = new Float32Array(embedding);
    const bytes = new Uint8Array(float32.buffer);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  }

  /**
   * Convert stored string back to embedding array
   * Handles both base64 (v5+) and legacy JSON TEXT (v4 and earlier)
   */
  private base64ToEmbedding(data: string): number[] {
    if (!data) {
      this.logger.error('base64ToEmbedding received null/undefined data');
      return [];
    }

    try {
      // Detect format: JSON starts with '[', base64 does not
      if (data.startsWith('[')) {
        // Legacy JSON format
        const parsed = JSON.parse(data);
        if (!Array.isArray(parsed)) {
          this.logger.error('base64ToEmbedding: JSON parsed to non-array');
          return [];
        }
        return parsed;
      }

      // Base64 format
      const binary = atob(data);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const float32 = new Float32Array(bytes.buffer);
      return Array.from(float32);
    } catch (e) {
      this.logger.error(`base64ToEmbedding failed: ${e}`);
      return [];
    }
  }

  private sectionPathsToJSON(paths?: string[][]): string | null {
    if (!paths || paths.length === 0) return null;
    return JSON.stringify(paths);
  }

  private sectionPathsFromJSON(value?: string | null): string[][] | undefined {
    if (!value) return undefined;
    try {
      const parsed = JSON.parse(value);
      if (!Array.isArray(parsed)) return undefined;
      const paths = parsed
        .filter((path: unknown): path is unknown[] => Array.isArray(path))
        .map(path => path.filter((part): part is string => typeof part === 'string'))
        .filter(path => path.length > 0);
      return paths.length > 0 ? paths : undefined;
    } catch {
      return undefined;
    }
  }

  /**
   * Convert a joined items+chunks row into a PaperEmbedding.
   * Resolves the local Zotero itemId on the fly via the identity resolver.
   */
  private rowToEmbedding(row: {
    itemPk: number;
    libraryKey: string;
    itemKey: string;
    title: string;
    abstract?: string | null;
    modelId: string;
    indexedAt: string;
    contentHash: string;
    chunkIndex: number;
    chunkText?: string | null;
    sectionPaths?: string | null;
    pdfAttachmentKey?: string | null;
    textSource: string;
    embedding: string;
    pageNumber?: number | null;
    paragraphIndex?: number | null;
    startChar?: number | null;
    endChar?: number | null;
    bbox?: string | null;
  }): PaperEmbedding {
    const itemId = localItemIDFromIdentity({
      libraryKey: row.libraryKey,
      itemKey: row.itemKey,
    }) ?? undefined;
    const libraryId = localLibraryIDFromKey(row.libraryKey) ?? undefined;

    return {
      itemPk: row.itemPk,
      libraryKey: row.libraryKey,
      itemKey: row.itemKey,
      itemId,
      libraryId,
      chunkIndex: row.chunkIndex,
      title: row.title,
      abstract: row.abstract || undefined,
      chunkText: row.chunkText || undefined,
      sectionPaths: this.sectionPathsFromJSON(row.sectionPaths),
      pdfAttachmentKey: row.pdfAttachmentKey || undefined,
      textSource: (row.textSource as TextSourceType) || 'abstract',
      embedding: this.base64ToEmbedding(row.embedding),
      modelId: row.modelId,
      indexedAt: row.indexedAt,
      contentHash: row.contentHash,
      pageNumber: row.pageNumber != null ? Number(row.pageNumber) : undefined,
      paragraphIndex: row.paragraphIndex != null ? Number(row.paragraphIndex) : undefined,
      startChar: row.startChar != null ? Number(row.startChar) : undefined,
      endChar: row.endChar != null ? Number(row.endChar) : undefined,
      bbox: row.bbox || undefined,
    };
  }

  /**
   * Resolve (library_key, item_key) to an existing item_pk, or create a new
   * row in items if absent. Updates item-level metadata on UPSERT.
   *
   * Uses a manual "SELECT then INSERT" pattern because the version of SQLite
   * bundled with Zotero 8 doesn't reliably support RETURNING.
   */
  private async getOrCreateItemPk(meta: {
    libraryKey: string;
    itemKey: string;
    title: string;
    abstract?: string | null;
    modelId: string;
    indexedAt: string;
    contentHash: string;
    wasTruncated?: boolean;
    pagesIndexed?: number;
    pagesTotal?: number;
  }): Promise<number> {
    // Try to find existing
    const existing = await Zotero.DB.valueQueryAsync(
      `SELECT item_pk FROM ${DB_NAME}.items WHERE library_key = ? AND item_key = ?`,
      [meta.libraryKey, meta.itemKey]
    );

    if (existing && Number(existing) > 0) {
      // Update metadata in case it changed (re-index path)
      await Zotero.DB.queryAsync(`
        UPDATE ${DB_NAME}.items
        SET title = ?, abstract = ?, model_id = ?, indexed_at = ?,
            content_hash = ?, was_truncated = ?, pages_indexed = ?, pages_total = ?
        WHERE item_pk = ?
      `, [
        meta.title, meta.abstract ?? null, meta.modelId, meta.indexedAt,
        meta.contentHash,
        meta.wasTruncated ? 1 : 0,
        meta.pagesIndexed ?? 0,
        meta.pagesTotal ?? 0,
        Number(existing)
      ]);
      return Number(existing);
    }

    // Insert new
    await Zotero.DB.queryAsync(`
      INSERT INTO ${DB_NAME}.items
        (library_key, item_key, title, abstract, model_id, indexed_at,
         content_hash, was_truncated, pages_indexed, pages_total)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      meta.libraryKey, meta.itemKey, meta.title, meta.abstract ?? null,
      meta.modelId, meta.indexedAt, meta.contentHash,
      meta.wasTruncated ? 1 : 0, meta.pagesIndexed ?? 0, meta.pagesTotal ?? 0
    ]);
    // Query by the unique (library_key, item_key) identity instead of
    // last_insert_rowid(): Zotero shares one SQLite connection across
    // background writes (e.g. translatorCache), which can overwrite
    // last_insert_rowid() between INSERT and SELECT.
    const newPk = await Zotero.DB.valueQueryAsync(
      `SELECT item_pk FROM ${DB_NAME}.items WHERE library_key = ? AND item_key = ?`,
      [meta.libraryKey, meta.itemKey],
    );
    return Number(newPk);
  }

  /**
   * Upsert a row in item_models for the given item_pk + model.
   * Called by put() and putBatch() after getOrCreateItemPk() so that
   * per-(item, model) indexing status is always kept current.
   */
  private async upsertItemModel(itemPk: number, m: {
    modelId: string; indexedAt: string; contentHash: string;
    wasTruncated?: boolean; pagesIndexed?: number; pagesTotal?: number;
  }): Promise<void> {
    await Zotero.DB.queryAsync(`
      INSERT OR REPLACE INTO ${DB_NAME}.item_models
        (item_pk, model_id, indexed_at, content_hash, was_truncated, pages_indexed, pages_total)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [itemPk, m.modelId, m.indexedAt, m.contentHash,
        m.wasTruncated ? 1 : 0, m.pagesIndexed ?? 0, m.pagesTotal ?? 0]);
  }

  /**
   * Check whether an item is indexed by stable identity.
   */
  async isIndexedByIdentity(libraryKey: string, itemKey: string): Promise<boolean> {
    await this.ensureInit();
    try {
      // Model-aware: "indexed" means indexed for the ACTIVE model. An item with
      // only other-model coverage is treated as not-yet-indexed so the normal
      // index paths (Index Library, auto-index) backfill the active model,
      // consistent with partitioned search. (Final review #37 Finding 3.)
      const result = await Zotero.DB.valueQueryAsync(
        `SELECT 1 FROM ${DB_NAME}.items i
         JOIN ${DB_NAME}.item_models im ON i.item_pk = im.item_pk
         WHERE i.library_key = ? AND i.item_key = ? AND im.model_id = ? LIMIT 1`,
        [libraryKey, itemKey, getActiveModelId()]
      );
      return result === 1;
    } catch (e) {
      this.logger.error(`isIndexedByIdentity(${libraryKey}, ${itemKey}): ${e}`);
      return false;
    }
  }

  async hasIndexInAnyModel(libraryKey: string, itemKey: string): Promise<boolean> {
    await this.ensureInit();
    return Number(await Zotero.DB.valueQueryAsync(
      `SELECT 1 FROM ${DB_NAME}.items i JOIN ${DB_NAME}.item_models m ON m.item_pk = i.item_pk
       WHERE i.library_key = ? AND i.item_key = ? LIMIT 1`,
      [libraryKey, itemKey],
    )) === 1;
  }

  async getChunkCountByIdentity(libraryKey: string, itemKey: string): Promise<number> {
    await this.ensureInit();
    try {
      const result = await Zotero.DB.valueQueryAsync(`
        SELECT COUNT(*) FROM ${DB_NAME}.chunks c
        INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk
        WHERE i.library_key = ? AND i.item_key = ?
      `, [libraryKey, itemKey]);
      return Number(result) || 0;
    } catch (e) {
      return 0;
    }
  }

  async needsReindexByIdentity(
    libraryKey: string,
    itemKey: string,
    contentHash: string,
    modelId: string = getActiveModelId(),
  ): Promise<boolean> {
    await this.ensureInit();
    const stored = await Zotero.DB.valueQueryAsync(
      `SELECT im.content_hash FROM ${DB_NAME}.items i
       INNER JOIN ${DB_NAME}.item_models im ON im.item_pk = i.item_pk
       WHERE i.library_key = ? AND i.item_key = ? AND im.model_id = ?`,
      [libraryKey, itemKey, modelId]
    );
    if (!stored) return true;          // not indexed for this model
    return String(stored) !== contentHash;
  }

  /** Return identities covered by a model without loading embedding vectors. */
  async getIndexedIdentities(modelId: string = getActiveModelId()): Promise<Array<{ libraryKey: string; itemKey: string }>> {
    await this.ensureInit();
    const [libraryKeys, itemKeys] = await Promise.all([
      Zotero.DB.columnQueryAsync(`
        SELECT i.library_key FROM ${DB_NAME}.items i
        INNER JOIN ${DB_NAME}.item_models im ON im.item_pk = i.item_pk
        WHERE i.library_key != 'orphan' AND im.model_id = ?
        ORDER BY i.item_pk
      `, [modelId]).then((rows: any) => rows || []),
      Zotero.DB.columnQueryAsync(`
        SELECT i.item_key FROM ${DB_NAME}.items i
        INNER JOIN ${DB_NAME}.item_models im ON im.item_pk = i.item_pk
        WHERE i.library_key != 'orphan' AND im.model_id = ?
        ORDER BY i.item_pk
      `, [modelId]).then((rows: any) => rows || []),
    ]);
    return (libraryKeys as string[]).map((libraryKey, index) => ({
      libraryKey,
      itemKey: String((itemKeys as string[])[index]),
    }));
  }

  /** Read persisted startup reconciliation state for one item/model. */
  async getStartupFingerprint(
    libraryKey: string,
    itemKey: string,
    modelId: string = getActiveModelId()
  ): Promise<StartupFingerprint | null> {
    await this.ensureInit();
    const rows = await Zotero.DB.queryAsync(`
      SELECT config_fingerprint, metadata_fingerprint, note_state_fingerprint,
             note_content_fingerprint, checked_at
      FROM ${DB_NAME}.startup_fingerprints
      WHERE library_key = ? AND item_key = ? AND model_id = ?
      LIMIT 1
    `.trim(), [libraryKey, itemKey, modelId]);
    const row = rows?.[0];
    if (!row) return null;
    return {
      libraryKey,
      itemKey,
      modelId,
      configFingerprint: String(row.config_fingerprint || ''),
      metadataFingerprint: String(row.metadata_fingerprint || ''),
      noteStateFingerprint: String(row.note_state_fingerprint || ''),
      noteContentFingerprint: String(row.note_content_fingerprint || ''),
      checkedAt: String(row.checked_at || ''),
    };
  }

  /** Persist reconciliation state only after the corresponding index is valid. */
  async setStartupFingerprint(fingerprint: StartupFingerprint): Promise<void> {
    await this.ensureInit();
    await Zotero.DB.queryAsync(`
      INSERT OR REPLACE INTO ${DB_NAME}.startup_fingerprints
        (library_key, item_key, model_id, config_fingerprint,
         metadata_fingerprint, note_state_fingerprint,
         note_content_fingerprint, checked_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      fingerprint.libraryKey,
      fingerprint.itemKey,
      fingerprint.modelId,
      fingerprint.configFingerprint,
      fingerprint.metadataFingerprint,
      fingerprint.noteStateFingerprint,
      fingerprint.noteContentFingerprint,
      fingerprint.checkedAt,
    ]);
  }

  /** Fetch stored text only; no vector decoding is performed. */
  async getChunkTextsBySources(
    libraryKey: string,
    itemKey: string,
    sources: TextSourceType[],
    modelId: string = getActiveModelId()
  ): Promise<string[]> {
    await this.ensureInit();
    if (sources.length === 0) return [];
    const placeholders = sources.map(() => '?').join(', ');
    const rows = await Zotero.DB.columnQueryAsync(`
      SELECT COALESCE(c.chunk_text, '')
      FROM ${DB_NAME}.chunks c
      INNER JOIN ${DB_NAME}.items i ON i.item_pk = c.item_pk
      WHERE i.library_key = ? AND i.item_key = ? AND c.model_id = ?
        AND c.text_source IN (${placeholders})
      ORDER BY c.chunk_index
    `, [libraryKey, itemKey, modelId, ...sources]);
    return (rows || []).map((value: any) => String(value || ''));
  }

  /** Return the exact Full-mode PDF source persisted for the active model. */
  async getIndexedPdfAttachmentKey(
    libraryKey: string,
    itemKey: string,
    modelId: string = getActiveModelId()
  ): Promise<string | undefined> {
    await this.ensureInit();
    const value = await Zotero.DB.valueQueryAsync(`SELECT c.pdf_attachment_key
      FROM ${DB_NAME}.chunks c
      INNER JOIN ${DB_NAME}.items i ON i.item_pk = c.item_pk
      WHERE i.library_key = ? AND i.item_key = ? AND c.model_id = ?
        AND c.pdf_attachment_key IS NOT NULL
      ORDER BY c.chunk_index
      LIMIT 1`, [libraryKey, itemKey, modelId]);
    return typeof value === 'string' && value ? value : undefined;
  }

  /** Strict source-only projection for diagnostics; no vector decoding or swallowed chunk errors. */
  async getItemIndexSources(
    libraryKey: string,
    itemKey: string,
    modelId: string = getActiveModelId(),
  ): Promise<{ sources: string[]; pdfAttachmentKey?: string }> {
    await this.ensureInit();
    const from = `FROM ${DB_NAME}.chunks c
      INNER JOIN ${DB_NAME}.items i ON i.item_pk = c.item_pk
      WHERE i.library_key = ? AND i.item_key = ? AND c.model_id = ?`;
    const params = [libraryKey, itemKey, modelId];
    const [sources, pdfKeys] = await Promise.all([
      Zotero.DB.columnQueryAsync(`SELECT DISTINCT c.text_source ${from} ORDER BY c.text_source`, params),
      Zotero.DB.columnQueryAsync(`SELECT DISTINCT c.pdf_attachment_key ${from}
        AND c.pdf_attachment_key IS NOT NULL AND c.pdf_attachment_key != ''
        ORDER BY c.pdf_attachment_key`, params),
    ]);
    if ((pdfKeys || []).length > 1) throw new Error('Stored item PDF sources are inconsistent.');
    return {
      sources: (sources || []).map((source: unknown) => String(source)),
      ...(pdfKeys?.length === 1 ? { pdfAttachmentKey: String(pdfKeys[0]) } : {}),
    };
  }

  /** Inspect one bounded collection page without initializing or repairing storage. */
  async readCollectionAuditPage(request: AuditIndexPageRequest): Promise<AuditIndexPage> {
    if (!Number.isInteger(request.pageSize) || request.pageSize < 1 || request.pageSize > AUDIT_MAX_PAGE_SIZE) {
      throw new Error('audit_library: invalid internal page size.');
    }
    if (!this.initialized || !this.attached || !(await this.isAttachmentLive())) {
      throw new Error('audit_library: the initialized ZotSeek index is unavailable.');
    }
    const db = Zotero.DB;
    if (db.inTransaction?.()) throw new Error('audit_library: database transaction in progress; retry this page.');
    const [attemptPrefix, attemptSuffix] = itemIndexAttemptKeyAffixes(request.libraryKey, request.modelId);

    // Use one SELECT for membership, chunks, diagnostics and live attachment relations.
    // Zotero.DB.queryAsync returns rows only for statements starting with SELECT or PRAGMA.
    let rows: Array<AuditIndexRow & { hasMore: number }>;
    try {
      rows = await db.queryAsync(`SELECT * FROM (
        WITH RECURSIVE
        request AS (
          SELECT ? AS libraryID, ? AS collectionKey, ? AS recursive, ? AS afterKey,
                 ? AS pageSize, ? AS libraryKey, ? AS modelId, ? AS excludedTag,
                 ? AS attemptPrefix, ? AS attemptSuffix, ? AS linkedUrlMode
        ),
        root AS (
          SELECT c.collectionID FROM main.collections c, request r
          WHERE c.libraryID = r.libraryID AND c.key = r.collectionKey
            AND NOT EXISTS (SELECT 1 FROM main.deletedCollections d WHERE d.collectionID = c.collectionID)
        ),
        scope(collectionID) AS (
          SELECT collectionID FROM root
          UNION
          SELECT c.collectionID FROM scope s JOIN main.collections c ON c.parentCollectionID = s.collectionID, request r
          WHERE r.recursive = 1 AND c.libraryID = r.libraryID
            AND NOT EXISTS (SELECT 1 FROM main.deletedCollections d WHERE d.collectionID = c.collectionID)
        ),
        members AS (
          SELECT i.itemID, i.key AS itemKey, i.itemTypeID, t.typeName AS itemType
          FROM request r JOIN main.items i ON i.libraryID = r.libraryID
          JOIN main.itemTypesCombined t ON t.itemTypeID = i.itemTypeID
          WHERE i.key > r.afterKey AND t.typeName NOT IN ('attachment', 'note', 'annotation')
            AND NOT EXISTS (SELECT 1 FROM main.deletedItems d WHERE d.itemID = i.itemID)
            AND EXISTS (SELECT 1 FROM main.collectionItems ci JOIN scope s USING (collectionID) WHERE ci.itemID = i.itemID)
          ORDER BY i.key LIMIT (SELECT pageSize + 1 FROM request)
        ),
        page AS (SELECT * FROM members ORDER BY itemKey LIMIT (SELECT pageSize FROM request)),
        index_rows AS (
          SELECT p.itemID, i.item_pk, i.title, im.indexed_at, im.was_truncated, im.pages_indexed, im.pages_total
          FROM page p CROSS JOIN request r
          JOIN ${DB_NAME}.items i ON i.library_key = r.libraryKey AND i.item_key = p.itemKey
          JOIN ${DB_NAME}.item_models im ON im.item_pk = i.item_pk AND im.model_id = r.modelId
        ),
        pdf_tags AS (
          SELECT i.itemID, c.pdf_attachment_key AS attachmentKey, COUNT(*) AS chunkCount,
                 c.text_source IN ('fulltext', 'methods', 'findings', 'content') AS isPdf
          FROM index_rows i CROSS JOIN request r
          JOIN ${DB_NAME}.chunks c ON c.item_pk = i.item_pk AND c.model_id = r.modelId
          GROUP BY i.itemID, isPdf, attachmentKey
        ),
        chunk_counts AS (
          SELECT itemID, SUM(chunkCount) AS chunkCount,
                 SUM(CASE WHEN isPdf THEN chunkCount ELSE 0 END) AS pdfChunkCount,
                 SUM(CASE WHEN isPdf AND COALESCE(attachmentKey, '') = '' THEN chunkCount ELSE 0 END) AS pdfChunksWithoutKey
          FROM pdf_tags GROUP BY itemID
        ),
        pdf_sources AS (
          SELECT p.itemID, json_group_array(json_object('attachmentKey', p.attachmentKey, 'state', CASE
            WHEN a.itemID IS NULL OR d.itemID IS NOT NULL THEN 'missing'
            WHEN at.itemID IS NULL OR COALESCE(at.contentType, '') != 'application/pdf'
              OR at.linkMode = r.linkedUrlMode THEN 'not_pdf'
            WHEN at.parentItemID IS NOT p.itemID THEN 'different_parent'
            ELSE 'linked' END)) AS sourcesJson
          FROM pdf_tags p CROSS JOIN request r
          LEFT JOIN main.items a ON a.libraryID = r.libraryID AND a.key = p.attachmentKey
          LEFT JOIN main.itemAttachments at ON at.itemID = a.itemID
          LEFT JOIN main.deletedItems d ON d.itemID = a.itemID
          WHERE p.isPdf AND COALESCE(p.attachmentKey, '') != ''
          GROUP BY p.itemID
        ),
        title_field AS (SELECT fieldID FROM main.fields WHERE fieldName = 'title')
        SELECT p.itemKey,
               COALESCE(title_value.value, i.title, '') AS title,
               p.itemType,
               (SELECT t.name FROM main.itemTags it JOIN main.tags t USING (tagID)
                WHERE r.excludedTag != '' AND it.itemID = p.itemID AND t.name = r.excludedTag LIMIT 1) AS matchedTag,
               i.indexed_at AS indexedAt, f.config_fingerprint AS configFingerprint,
               i.was_truncated AS wasTruncated, i.pages_indexed AS pagesIndexed, i.pages_total AS pagesTotal,
               COALESCE(n.chunkCount, 0) AS chunkCount, COALESCE(n.pdfChunkCount, 0) AS pdfChunkCount,
               COALESCE(n.pdfChunksWithoutKey, 0) AS pdfChunksWithoutKey,
               sources.sourcesJson AS pdfSourcesJson, attempt.value AS attemptJson,
               (SELECT COUNT(*) FROM members) > r.pageSize AS hasMore
        FROM root CROSS JOIN request r LEFT JOIN page p ON 1
        LEFT JOIN index_rows i ON i.itemID = p.itemID
        LEFT JOIN chunk_counts n ON n.itemID = p.itemID
        LEFT JOIN pdf_sources sources ON sources.itemID = p.itemID
        LEFT JOIN ${DB_NAME}.startup_fingerprints f
          ON f.library_key = r.libraryKey AND f.item_key = p.itemKey AND f.model_id = r.modelId
        LEFT JOIN ${DB_NAME}.metadata attempt ON attempt.key = r.attemptPrefix || p.itemKey || r.attemptSuffix
        LEFT JOIN title_field tf ON 1
        LEFT JOIN main.baseFieldMappings b ON b.itemTypeID = p.itemTypeID AND b.baseFieldID = tf.fieldID
        LEFT JOIN main.itemData td ON td.itemID = p.itemID AND td.fieldID = COALESCE(b.fieldID, tf.fieldID)
        LEFT JOIN main.itemDataValues title_value ON title_value.valueID = td.valueID
      ) ORDER BY itemKey`, [request.libraryId, request.collectionKey, request.includeSubcollections ? 1 : 0,
        request.afterKey, request.pageSize, request.libraryKey, request.modelId, request.excludeTag,
        attemptPrefix, attemptSuffix, Zotero.Attachments.LINK_MODE_LINKED_URL]);
    } catch (error) {
      this.logger.warn('Collection audit query failed', error);
      throw new Error('audit_library: could not read a consistent collection audit page.');
    }
    if (db.inTransaction?.()) throw new Error('audit_library: database changed during the audit; retry this page.');
    if (!rows.length) throw new Error('audit_library: collection_key must be a live collection in the specified library.');
    // A NULL item key is the sentinel for an existing collection with no members on this page.
    return { rows: rows.filter(row => row.itemKey !== null), hasMore: rows[0].hasMore === 1 };
  }

  /**
   * Store a paper embedding (single chunk).
   *
   * Requires stable identity (libraryKey + itemKey) on the embedding.
   */
  async put(embedding: PaperEmbedding): Promise<void> {
    await this.ensureInit();

    if (!embedding.libraryKey || !embedding.itemKey) {
      throw new Error(`put: embedding missing libraryKey/itemKey identity`);
    }

    await this.mutateLexicalCorpus(async () => {
      const itemPk = await this.getOrCreateItemPk({
        libraryKey: embedding.libraryKey,
        itemKey: embedding.itemKey,
        title: embedding.title,
        abstract: embedding.abstract,
        modelId: embedding.modelId,
        indexedAt: embedding.indexedAt,
        contentHash: embedding.contentHash,
        wasTruncated: embedding.wasTruncated,
        pagesIndexed: embedding.pagesIndexed,
        pagesTotal: embedding.pagesTotal,
      });

      const embeddingStr = this.embeddingToBase64(embedding.embedding);
      const chunkIndex = embedding.chunkIndex ?? 0;

      await this.upsertItemModel(itemPk, {
        modelId: embedding.modelId, indexedAt: embedding.indexedAt, contentHash: embedding.contentHash,
        wasTruncated: embedding.wasTruncated, pagesIndexed: embedding.pagesIndexed, pagesTotal: embedding.pagesTotal,
      });

      await Zotero.DB.queryAsync(`
        INSERT OR REPLACE INTO ${DB_NAME}.chunks
        (item_pk, chunk_index, model_id, chunk_text, section_paths, pdf_attachment_key, text_source, embedding,
         page_number, paragraph_index, start_char, end_char, bbox)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        itemPk, chunkIndex, embedding.modelId,
        embedding.chunkText || null,
        this.sectionPathsToJSON(embedding.sectionPaths),
        embedding.pdfAttachmentKey ?? null,
        embedding.textSource,
        embeddingStr,
        embedding.pageNumber ?? null,
        embedding.paragraphIndex ?? null,
        embedding.startChar ?? null,
        embedding.endChar ?? null,
        embedding.bbox ?? null,
      ]);

    });
    this.invalidateCache(true);
    this.logger.debug(`Stored chunk for (${embedding.libraryKey}, ${embedding.itemKey}) idx=${embedding.chunkIndex ?? 0}`);
  }

  /**
   * Store multiple embeddings in a batch using transaction.
   *
   * Resolves all unique (libraryKey, itemKey) identities to item_pks first
   * (dedup'd in-process), then writes chunks pointing at those pks.
   */
  async putBatch(embeddings: PaperEmbedding[]): Promise<void> {
    await this.ensureInit();
    if (embeddings.length === 0) return;

    this.logger.info(`Storing ${embeddings.length} embeddings...`);
    const idents = new Set(embeddings.map(e => `${e.libraryKey}|${e.itemKey}`));
    this.logger.info(`Storing embeddings for ${idents.size} unique items`);

    const withLocation = embeddings.filter(e => e.pageNumber != null).length;
    if (withLocation > 0) {
      this.logger.info(`${withLocation}/${embeddings.length} chunks have location data`);
    }

    await this.mutateLexicalCorpus(async () => {
      // Resolve all unique items to item_pks (insert-or-update)
      const pkByIdent = new Map<string, number>();
      const seen = new Set<string>();
      for (const e of embeddings) {
        if (!e.libraryKey || !e.itemKey) {
          throw new Error('putBatch: embedding missing libraryKey/itemKey');
        }
        const key = `${e.libraryKey}|${e.itemKey}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const pk = await this.getOrCreateItemPk({
          libraryKey: e.libraryKey,
          itemKey: e.itemKey,
          title: e.title,
          abstract: e.abstract,
          modelId: e.modelId,
          indexedAt: e.indexedAt,
          contentHash: e.contentHash,
          wasTruncated: e.wasTruncated,
          pagesIndexed: e.pagesIndexed,
          pagesTotal: e.pagesTotal,
        });
        await this.upsertItemModel(pk, {
          modelId: e.modelId, indexedAt: e.indexedAt, contentHash: e.contentHash,
          wasTruncated: e.wasTruncated, pagesIndexed: e.pagesIndexed, pagesTotal: e.pagesTotal,
        });
        pkByIdent.set(key, pk);
      }

      // Write chunks
      for (const embedding of embeddings) {
        const key = `${embedding.libraryKey}|${embedding.itemKey}`;
        const itemPk = pkByIdent.get(key);
        if (!itemPk) throw new Error(`putBatch: lost pk for ${key}`); // defensive
        const embeddingStr = this.embeddingToBase64(embedding.embedding);
        const chunkIndex = embedding.chunkIndex ?? 0;

        await Zotero.DB.queryAsync(`
          INSERT OR REPLACE INTO ${DB_NAME}.chunks
          (item_pk, chunk_index, model_id, chunk_text, section_paths, pdf_attachment_key, text_source, embedding,
           page_number, paragraph_index, start_char, end_char, bbox)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          itemPk, chunkIndex, embedding.modelId,
          embedding.chunkText || null,
          this.sectionPathsToJSON(embedding.sectionPaths),
          embedding.pdfAttachmentKey ?? null,
          embedding.textSource,
          embeddingStr,
          embedding.pageNumber ?? null,
          embedding.paragraphIndex ?? null,
          embedding.startChar ?? null,
          embedding.endChar ?? null,
          embedding.bbox ?? null,
        ]);
      }
    });

    // The transaction has committed. Invalidate synchronously before any
    // diagnostic await so a failed verification query cannot leave stale data.
    this.invalidateCache(true);
    this.logger.info(`Stored ${embeddings.length} embeddings`);

    // Verification log only — not a correctness check
    try {
      const verifyRows = await Zotero.DB.queryAsync(
        `SELECT COUNT(*) as count FROM ${DB_NAME}.chunks`
      );
      this.logger.info(`Table now has ${verifyRows?.[0]?.count || 0} total embedding chunks`);
    } catch (error: any) {
      this.logger.debug(`putBatch verification query skipped: ${error?.message || error}`);
    }
  }

  /**
   * Atomically replace one item's chunks for one model. Used by startup note
   * reconciliation to carry unchanged PDF vectors forward while replacing
   * only note vectors.
   */
  async replaceItemModelChunks(embeddings: PaperEmbedding[]): Promise<void> {
    await this.ensureInit();
    if (embeddings.length === 0) return;
    const first = embeddings[0];
    if (!first.libraryKey || !first.itemKey || !first.modelId) {
      throw new Error('replaceItemModelChunks: missing identity or model');
    }
    if (embeddings.some(embedding =>
      embedding.libraryKey !== first.libraryKey ||
      embedding.itemKey !== first.itemKey ||
      embedding.modelId !== first.modelId)) {
      throw new Error('replaceItemModelChunks: all chunks must belong to one item/model');
    }

    await this.mutateLexicalCorpus(async () => {
      const itemPk = await this.getOrCreateItemPk({
        libraryKey: first.libraryKey,
        itemKey: first.itemKey,
        title: first.title,
        abstract: first.abstract,
        modelId: first.modelId,
        indexedAt: first.indexedAt,
        contentHash: first.contentHash,
        wasTruncated: first.wasTruncated,
        pagesIndexed: first.pagesIndexed,
        pagesTotal: first.pagesTotal,
      });
      await this.upsertItemModel(itemPk, {
        modelId: first.modelId,
        indexedAt: first.indexedAt,
        contentHash: first.contentHash,
        wasTruncated: first.wasTruncated,
        pagesIndexed: first.pagesIndexed,
        pagesTotal: first.pagesTotal,
      });
      await Zotero.DB.queryAsync(
        `DELETE FROM ${DB_NAME}.chunks WHERE item_pk = ? AND model_id = ?`,
        [itemPk, first.modelId]
      );
      for (const embedding of embeddings) {
        await Zotero.DB.queryAsync(`
          INSERT INTO ${DB_NAME}.chunks
          (item_pk, chunk_index, model_id, chunk_text, section_paths, pdf_attachment_key, text_source, embedding,
           page_number, paragraph_index, start_char, end_char, bbox)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          itemPk,
          embedding.chunkIndex,
          embedding.modelId,
          embedding.chunkText || null,
          this.sectionPathsToJSON(embedding.sectionPaths),
          embedding.pdfAttachmentKey ?? null,
          embedding.textSource,
          this.embeddingToBase64(embedding.embedding),
          embedding.pageNumber ?? null,
          embedding.paragraphIndex ?? null,
          embedding.startChar ?? null,
          embedding.endChar ?? null,
          embedding.bbox ?? null,
        ]);
      }
      await Zotero.DB.queryAsync(
        `DELETE FROM ${DB_NAME}.startup_fingerprints WHERE library_key = ? AND item_key = ? AND model_id = ?`,
        [first.libraryKey, first.itemKey, first.modelId]
      );
    });
    this.invalidateCache(true);
  }

  /**
   * Delete all chunks AND the item row for a given stable identity.
   * No-op if the item is not indexed.
   *
   * SQLite foreign-key enforcement is OFF by default in Zotero's DB
   * connection, so we cannot rely on `ON DELETE CASCADE`. We delete
   * chunks explicitly inside a transaction.
   */
  async deleteItem(libraryKey: string, itemKey: string): Promise<boolean> {
    await this.ensureInit();

    const pk = await Zotero.DB.valueQueryAsync(
      `SELECT item_pk FROM ${DB_NAME}.items WHERE library_key = ? AND item_key = ?`,
      [libraryKey, itemKey]
    );
    if (!pk || Number(pk) <= 0) {
      this.logger.debug(`deleteItem: no item for (${libraryKey}, ${itemKey})`);
      return false;
    }

    await this.mutateLexicalCorpus(async () => {
      await Zotero.DB.queryAsync(
        `DELETE FROM ${DB_NAME}.chunks WHERE item_pk = ?`,
        [Number(pk)]
      );
      await Zotero.DB.queryAsync(
        `DELETE FROM ${DB_NAME}.item_models WHERE item_pk = ?`,
        [Number(pk)]
      );
      await Zotero.DB.queryAsync(
        `DELETE FROM ${DB_NAME}.items WHERE item_pk = ?`,
        [Number(pk)]
      );
      await Zotero.DB.queryAsync(
        `DELETE FROM ${DB_NAME}.orphan_items WHERE item_pk = ?`,
        [Number(pk)]
      );
      await Zotero.DB.queryAsync(
        `DELETE FROM ${DB_NAME}.startup_fingerprints WHERE library_key = ? AND item_key = ?`,
        [libraryKey, itemKey]
      );
    });

    this.invalidateCache(true);
    this.logger.debug(`Deleted item (${libraryKey}, ${itemKey})`);
    return true;
  }

  async purgeOrphanIndexes(): Promise<number> {
    await this.ensureInit();
    let removed = 0;
    await this.mutateLexicalCorpus(async () => {
      removed = Number(await Zotero.DB.valueQueryAsync(`SELECT COUNT(*) FROM ${DB_NAME}.orphan_items`));
      await Zotero.DB.queryAsync(
        `DELETE FROM ${DB_NAME}.chunks WHERE item_pk IN (SELECT item_pk FROM ${DB_NAME}.items WHERE library_key = 'orphan')`,
      );
      await Zotero.DB.queryAsync(`DELETE FROM ${DB_NAME}.items WHERE library_key = 'orphan'`);
      await Zotero.DB.queryAsync(`DELETE FROM ${DB_NAME}.orphan_items`);
    });
    this.invalidateCache(true);
    return removed;
  }

  /**
   * Delete only the chunks for an item, preserving the items row.
   * When modelId is provided, scopes the delete to that model only so
   * re-indexing one model does not wipe other models' chunks.
   * When omitted, deletes all chunks for the item (original behaviour).
   */
  async deleteChunksForItem(libraryKey: string, itemKey: string, modelId?: string): Promise<void> {
    await this.ensureInit();
    const pk = await Zotero.DB.valueQueryAsync(
      `SELECT item_pk FROM ${DB_NAME}.items WHERE library_key = ? AND item_key = ?`,
      [libraryKey, itemKey]
    );
    if (!pk || Number(pk) <= 0) return;
    await this.mutateLexicalCorpus(async () => {
      if (modelId) {
        await Zotero.DB.queryAsync(
          `DELETE FROM ${DB_NAME}.chunks WHERE item_pk = ? AND model_id = ?`, [Number(pk), modelId]);
        await Zotero.DB.queryAsync(
          `DELETE FROM ${DB_NAME}.item_models WHERE item_pk = ? AND model_id = ?`, [Number(pk), modelId]);
        await Zotero.DB.queryAsync(
          `DELETE FROM ${DB_NAME}.startup_fingerprints WHERE library_key = ? AND item_key = ? AND model_id = ?`,
          [libraryKey, itemKey, modelId]
        );
      } else {
        // No model given: fully unindex the item, so drop its item_models rows too
        // (otherwise getCoverage would still count it as covered with no chunks left).
        await Zotero.DB.queryAsync(
          `DELETE FROM ${DB_NAME}.chunks WHERE item_pk = ?`,
          [Number(pk)]
        );
        await Zotero.DB.queryAsync(
          `DELETE FROM ${DB_NAME}.item_models WHERE item_pk = ?`,
          [Number(pk)]
        );
        await Zotero.DB.queryAsync(
          `DELETE FROM ${DB_NAME}.startup_fingerprints WHERE library_key = ? AND item_key = ?`,
          [libraryKey, itemKey]
        );
      }
    });
    this.invalidateCache(true);
  }

  /** @deprecated Use deleteItem(libraryKey, itemKey). Resolves identity via the resolver. */
  async delete(itemId: number): Promise<void> {
    await this.ensureInit();
    const item = Zotero.Items.get(itemId);
    if (!item) {
      this.logger.warn(`delete(${itemId}): item not in Zotero`);
      return;
    }
    const id = identityFromItem(item);
    if (!id) return;
    await this.deleteItem(id.libraryKey, id.itemKey);
  }

  /** @deprecated Use deleteChunksForItem(libraryKey, itemKey). */
  async deleteItemChunks(itemId: number, modelId?: string): Promise<void> {
    const item = Zotero.Items.get(itemId);
    if (!item) return;
    const id = identityFromItem(item);
    if (!id) return;
    return this.deleteChunksForItem(id.libraryKey, id.itemKey, modelId);
  }

  /**
   * Return items in the store that have no coverage for the given modelId.
   * Uses parallel columnQueryAsync calls (Zotero multi-column quirk).
   */
  async getItemsMissingModel(modelId: string): Promise<Array<{ libraryKey: string; itemKey: string }>> {
    await this.ensureInit();
    const [libraryKeys, itemKeys] = await Promise.all([
      Zotero.DB.columnQueryAsync(`
        SELECT i.library_key FROM ${DB_NAME}.items i
        WHERE i.library_key != 'orphan'
          AND NOT EXISTS (SELECT 1 FROM ${DB_NAME}.item_models im WHERE im.item_pk = i.item_pk AND im.model_id = ?)
        ORDER BY i.item_pk`, [modelId]).then((r: any) => r || []),
      Zotero.DB.columnQueryAsync(`
        SELECT i.item_key FROM ${DB_NAME}.items i
        WHERE i.library_key != 'orphan'
          AND NOT EXISTS (SELECT 1 FROM ${DB_NAME}.item_models im WHERE im.item_pk = i.item_pk AND im.model_id = ?)
        ORDER BY i.item_pk`, [modelId]).then((r: any) => r || []),
    ]);
    return (libraryKeys as string[]).map((lk: string, i: number) => ({ libraryKey: lk, itemKey: (itemKeys as string[])[i] }));
  }

  /**
   * Get all chunks for a specific item by local Zotero item ID.
   * @deprecated Use getItemChunksByIdentity(libraryKey, itemKey).
   */
  async getItemChunks(itemId: number): Promise<PaperEmbedding[]> {
    const item = Zotero.Items.get(itemId);
    if (!item) return [];
    const id = identityFromItem(item);
    if (!id) return [];
    return this.getItemChunksByIdentity(id.libraryKey, id.itemKey);
  }

  /**
   * Get all chunks for a specific item by stable identity.
   * Only returns chunks for the currently active embedding model, so
   * find_similar source vectors always match the candidate model.
   */
  async getItemChunksByIdentity(libraryKey: string, itemKey: string): Promise<PaperEmbedding[]> {
    await this.ensureInit();
    const pk = await Zotero.DB.valueQueryAsync(
      `SELECT item_pk FROM ${DB_NAME}.items WHERE library_key = ? AND item_key = ?`,
      [libraryKey, itemKey]
    );
    if (!pk) return [];

    const activeModelId = getActiveModelId();
    const rawChunkIdxs = await Zotero.DB.columnQueryAsync(
      `SELECT chunk_index FROM ${DB_NAME}.chunks WHERE item_pk = ? AND model_id = ? ORDER BY chunk_index`,
      [Number(pk), activeModelId]
    );
    const chunkIndexes: number[] = (rawChunkIdxs || []).map((v: any) => Number(v));

    const chunks = await Promise.all(
      chunkIndexes.map((ci: number) => this.getChunkByPk(Number(pk), ci))
    );
    return chunks.filter((c): c is PaperEmbedding => c !== undefined);
  }

  /**
   * Get the summary embedding (chunk_index=0) for a specific item.
   * @deprecated Use getByIdentity(libraryKey, itemKey).
   */
  async get(itemId: number): Promise<PaperEmbedding | undefined> {
    const item = Zotero.Items.get(itemId);
    if (!item) return undefined;
    const id = identityFromItem(item);
    if (!id) return undefined;
    return this.getByIdentity(id.libraryKey, id.itemKey);
  }

  /**
   * Get the summary chunk for an item by stable identity. Falls back to the
   * lowest-indexed chunk when no chunk_index=0 row exists.
   */
  async getByIdentity(libraryKey: string, itemKey: string): Promise<PaperEmbedding | undefined> {
    await this.ensureInit();

    const pk = await Zotero.DB.valueQueryAsync(
      `SELECT item_pk FROM ${DB_NAME}.items WHERE library_key = ? AND item_key = ?`,
      [libraryKey, itemKey]
    );
    if (!pk || Number(pk) <= 0) return undefined;

    // Prefer summary chunk (chunk_index=0); otherwise pick the smallest index
    let chunkIndex = 0;
    const hasZero = await Zotero.DB.valueQueryAsync(
      `SELECT 1 FROM ${DB_NAME}.chunks WHERE item_pk = ? AND chunk_index = 0 LIMIT 1`,
      [Number(pk)]
    );
    if (hasZero !== 1) {
      const firstChunk = await Zotero.DB.valueQueryAsync(
        `SELECT chunk_index FROM ${DB_NAME}.chunks WHERE item_pk = ? ORDER BY chunk_index LIMIT 1`,
        [Number(pk)]
      );
      if (firstChunk == null) return undefined;
      chunkIndex = Number(firstChunk);
    }

    return this.getChunkByPk(Number(pk), chunkIndex);
  }

  /**
   * Get a specific chunk for an item by local Zotero item ID.
   * @deprecated Use getChunkByPk for internal callers, or getByIdentity for external callers.
   */
  async getChunk(itemId: number, chunkIndex: number): Promise<PaperEmbedding | undefined> {
    const item = Zotero.Items.get(itemId);
    if (!item) return undefined;
    const id = identityFromItem(item);
    if (!id) return undefined;
    const pk = await Zotero.DB.valueQueryAsync(
      `SELECT item_pk FROM ${DB_NAME}.items WHERE library_key = ? AND item_key = ?`,
      [id.libraryKey, id.itemKey]
    );
    if (!pk) return undefined;
    return this.getChunkByPk(Number(pk), chunkIndex);
  }

  /**
   * Internal: fetch a chunk by item_pk + chunk_index, joined with items.
   * Uses parallel valueQueryAsync calls - most reliable method in Zotero 8.
   *
   * All chunk-table reads are scoped to the ACTIVE model so that find_similar
   * source vectors always come from the same model as the candidate set.
   * If the active-model chunk does not exist, returns undefined (the item has
   * not been indexed with the active model yet).
   */
  private async getChunkByPk(itemPk: number, chunkIndex: number): Promise<PaperEmbedding | undefined> {
    await this.ensureInit();
    try {
      const activeModelId = getActiveModelId();
      const [
        library_key, item_key, title, indexed_at, content_hash, abstract,
        text_source, chunk_text, section_paths, pdf_attachment_key, embedding,
        page_number, paragraph_index, start_char, end_char, bbox
      ] = await Promise.all([
        Zotero.DB.valueQueryAsync(`SELECT library_key FROM ${DB_NAME}.items WHERE item_pk = ?`, [itemPk]),
        Zotero.DB.valueQueryAsync(`SELECT item_key FROM ${DB_NAME}.items WHERE item_pk = ?`, [itemPk]),
        Zotero.DB.valueQueryAsync(`SELECT title FROM ${DB_NAME}.items WHERE item_pk = ?`, [itemPk]),
        Zotero.DB.valueQueryAsync(`SELECT indexed_at FROM ${DB_NAME}.items WHERE item_pk = ?`, [itemPk]),
        Zotero.DB.valueQueryAsync(`SELECT content_hash FROM ${DB_NAME}.items WHERE item_pk = ?`, [itemPk]),
        Zotero.DB.valueQueryAsync(`SELECT abstract FROM ${DB_NAME}.items WHERE item_pk = ?`, [itemPk]),
        Zotero.DB.valueQueryAsync(`SELECT text_source FROM ${DB_NAME}.chunks WHERE item_pk = ? AND chunk_index = ? AND model_id = ?`, [itemPk, chunkIndex, activeModelId]),
        Zotero.DB.valueQueryAsync(`SELECT chunk_text FROM ${DB_NAME}.chunks WHERE item_pk = ? AND chunk_index = ? AND model_id = ?`, [itemPk, chunkIndex, activeModelId]),
        Zotero.DB.valueQueryAsync(`SELECT section_paths FROM ${DB_NAME}.chunks WHERE item_pk = ? AND chunk_index = ? AND model_id = ?`, [itemPk, chunkIndex, activeModelId]),
        Zotero.DB.valueQueryAsync(`SELECT pdf_attachment_key FROM ${DB_NAME}.chunks WHERE item_pk = ? AND chunk_index = ? AND model_id = ?`, [itemPk, chunkIndex, activeModelId]),
        Zotero.DB.valueQueryAsync(`SELECT embedding FROM ${DB_NAME}.chunks WHERE item_pk = ? AND chunk_index = ? AND model_id = ?`, [itemPk, chunkIndex, activeModelId]),
        Zotero.DB.valueQueryAsync(`SELECT page_number FROM ${DB_NAME}.chunks WHERE item_pk = ? AND chunk_index = ? AND model_id = ?`, [itemPk, chunkIndex, activeModelId]),
        Zotero.DB.valueQueryAsync(`SELECT paragraph_index FROM ${DB_NAME}.chunks WHERE item_pk = ? AND chunk_index = ? AND model_id = ?`, [itemPk, chunkIndex, activeModelId]),
        Zotero.DB.valueQueryAsync(`SELECT start_char FROM ${DB_NAME}.chunks WHERE item_pk = ? AND chunk_index = ? AND model_id = ?`, [itemPk, chunkIndex, activeModelId]),
        Zotero.DB.valueQueryAsync(`SELECT end_char FROM ${DB_NAME}.chunks WHERE item_pk = ? AND chunk_index = ? AND model_id = ?`, [itemPk, chunkIndex, activeModelId]),
        Zotero.DB.valueQueryAsync(`SELECT bbox FROM ${DB_NAME}.chunks WHERE item_pk = ? AND chunk_index = ? AND model_id = ?`, [itemPk, chunkIndex, activeModelId]),
      ]);

      if (!library_key || !item_key || !embedding) return undefined;

      return this.rowToEmbedding({
        itemPk,
        libraryKey: library_key,
        itemKey: item_key,
        title: title || '',
        abstract,
        modelId: activeModelId,
        indexedAt: indexed_at || '',
        contentHash: content_hash || '',
        chunkIndex,
        chunkText: chunk_text,
        sectionPaths: section_paths,
        pdfAttachmentKey: pdf_attachment_key,
        textSource: text_source || 'abstract',
        embedding,
        pageNumber: page_number,
        paragraphIndex: paragraph_index,
        startChar: start_char,
        endChar: end_char,
        bbox,
      });
    } catch (e) {
      this.logger.error(`getChunkByPk(${itemPk}, ${chunkIndex}): ${e}`);
      return undefined;
    }
  }

  /**
   * Batch-fetch chunk text for a set of (item_pk, chunk_index) pairs.
   *
   * Returns faithful evidence text and optional Child Note heading paths for
   * the active model, without loading either into the global vector cache.
   */
  async getChunkTexts(
    pairs: Array<{ itemPk: number; chunkIndex: number }>
  ): Promise<Map<string, { text: string; sectionPaths?: string[][]; pdfAttachmentKey?: string }>> {
    const out = new Map<string, { text: string; sectionPaths?: string[][]; pdfAttachmentKey?: string }>();
    if (pairs.length === 0) return out;
    await this.ensureInit();

    // De-duplicate pairs (same chunk can back several results in some modes).
    const unique = new Map<string, { itemPk: number; chunkIndex: number }>();
    for (const p of pairs) unique.set(`${p.itemPk}:${p.chunkIndex}`, p);

    // Parallel single-value queries dodge the Zotero 8 multi-column SELECT quirk.
    // The batch is bounded by topK (~20-50), so this is cheap.
    const entries = Array.from(unique.values());
    const modelId = getActiveModelId();
    const [texts, paths, pdfAttachmentKeys] = await Promise.all([
      Promise.all(entries.map(p => Zotero.DB.valueQueryAsync(
        `SELECT chunk_text FROM ${DB_NAME}.chunks WHERE item_pk = ? AND chunk_index = ? AND model_id = ?`,
        [p.itemPk, p.chunkIndex, modelId]
      ).catch(() => null))),
      Promise.all(entries.map(p => Zotero.DB.valueQueryAsync(
        `SELECT section_paths FROM ${DB_NAME}.chunks WHERE item_pk = ? AND chunk_index = ? AND model_id = ?`,
        [p.itemPk, p.chunkIndex, modelId]
      ).catch(() => null))),
      Promise.all(entries.map(p => Zotero.DB.valueQueryAsync(
        `SELECT pdf_attachment_key FROM ${DB_NAME}.chunks WHERE item_pk = ? AND chunk_index = ? AND model_id = ?`,
        [p.itemPk, p.chunkIndex, modelId]
      ).catch(() => null))),
    ]);

    entries.forEach((p, i) => {
      const t = texts[i];
      if (typeof t === 'string' && t.length > 0) {
        out.set(`${p.itemPk}:${p.chunkIndex}`, {
          text: t,
          sectionPaths: this.sectionPathsFromJSON(paths[i]),
          pdfAttachmentKey: typeof pdfAttachmentKeys[i] === 'string' && pdfAttachmentKeys[i]
            ? pdfAttachmentKeys[i]
            : undefined,
        });
      }
    });
    return out;
  }

  /**
   * Get all embeddings with in-memory caching
   * Returns cached data if available, otherwise fetches from DB and caches
   */
  async getAllCached(): Promise<CachedEmbeddingRow[]> {
    await this.ensureInit();

    for (let attempt = 0; attempt < 2; attempt++) {
      const modelId = getActiveModelId();
      const generation = this.cacheGeneration;
      const now = Date.now();
      if (this.cache && this.cache.modelId === modelId &&
          this.cache.generation === generation &&
          (now - this.cache.validAt) < 5 * 60 * 1000) {
        this.logger.debug(`getAllCached(): Cache hit! Returning ${this.cache.data.length} cached embeddings`);
        return this.cache.data;
      }

      const cachedData = await this.getOrStartVectorCacheBuild(modelId, generation);
      if (this.cacheGeneration === generation && this.initialized &&
          getActiveModelId() === modelId) {
        // Joined callers can publish the same immutable build idempotently.
        // Do not reuse an older TTL-expired cache merely because its mutation
        // generation is unchanged.
        this.cache = { data: cachedData, modelId, validAt: Date.now(), generation };
        this.logger.debug(`getAllCached(): Cached ${cachedData.length} embeddings ` +
          `model=${modelId} at generation ${generation}`);
        return cachedData;
      }

      this.logger.debug(`getAllCached(): Discarded stale model/generation ` +
        `model=${modelId} generation=${generation}`);
      if (!this.initialized) throw new Error('Vector store closed during cache build');
    }

    this.warnCacheDegraded(
      'vector',
      'getAllCached(): Cache changed during both build attempts; semantic search will degrade'
    );
    throw new Error('Vector cache changed during both build attempts');
  }

  private async getOrStartVectorCacheBuild(
    modelId: string,
    generation: number,
  ): Promise<CachedEmbeddingRow[]> {
    const key = `${modelId}\u0000${generation}`;
    const existing = this.vectorCacheBuilds.get(key);
    if (existing) {
      this.logger.debug(`getAllCached(): Joining model=${modelId} generation=${generation} build`);
      return existing;
    }

    this.logger.debug(`getAllCached(): Cache miss at model=${modelId} generation=${generation}, ` +
      'fetching from database...');
    const build = this.buildVectorCache(modelId);
    this.vectorCacheBuilds.set(key, build);
    try {
      return await build;
    } finally {
      if (this.vectorCacheBuilds.get(key) === build) {
        this.vectorCacheBuilds.delete(key);
      }
    }
  }

  /**
   * Build the semantic cache from a narrow, active-model-only projection.
   *
   * Keep this separate from getAll(): that public bulk method intentionally
   * retains its complete cross-model PaperEmbedding contract. The cache only
   * needs fields consumed by vector scoring/result location, and decodes the
   * stored vector directly to Float32Array to avoid a temporary number[].
   */
  private async buildVectorCache(modelId: string): Promise<CachedEmbeddingRow[]> {
    const fromWhere = `
      FROM ${DB_NAME}.chunks c
      INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk
      WHERE i.library_key != 'orphan' AND c.model_id = ?
      ORDER BY c.item_pk, c.chunk_index
    `;
    const params = [modelId];
    let pks: number[] = [];
    let libraryKeys: string[] = [];
    let itemKeys: string[] = [];
    let chunkIndexes: number[] = [];
    let titles: string[] = [];
    let textSources: string[] = [];
    let embeddings: string[] = [];
    let pageNumbers: (number | null)[] = [];
    let paragraphIndexes: (number | null)[] = [];

    try {
      // Keep the parallel single-column form: Zotero 8 can return an empty
      // result for otherwise valid multi-column SELECT statements.
      [pks, libraryKeys, itemKeys, chunkIndexes, titles, textSources, embeddings,
        pageNumbers, paragraphIndexes] = await Promise.all([
        Zotero.DB.columnQueryAsync(`SELECT c.item_pk ${fromWhere}`, params)
          .then((r: any) => (r || []).map(Number)),
        Zotero.DB.columnQueryAsync(`SELECT i.library_key ${fromWhere}`, params)
          .then((r: any) => r || []),
        Zotero.DB.columnQueryAsync(`SELECT i.item_key ${fromWhere}`, params)
          .then((r: any) => r || []),
        Zotero.DB.columnQueryAsync(`SELECT c.chunk_index ${fromWhere}`, params)
          .then((r: any) => (r || []).map(Number)),
        Zotero.DB.columnQueryAsync(`SELECT i.title ${fromWhere}`, params)
          .then((r: any) => r || []),
        Zotero.DB.columnQueryAsync(`SELECT c.text_source ${fromWhere}`, params)
          .then((r: any) => r || []),
        Zotero.DB.columnQueryAsync(`SELECT c.embedding ${fromWhere}`, params)
          .then((r: any) => r || []),
        Zotero.DB.columnQueryAsync(`SELECT c.page_number ${fromWhere}`, params)
          .then((r: any) => r || []),
        Zotero.DB.columnQueryAsync(`SELECT c.paragraph_index ${fromWhere}`, params)
          .then((r: any) => r || []),
      ]);
    } catch (e) {
      this.logger.error(`buildVectorCache(${modelId}): narrow batch failed: ${e}`);
      return [];
    }

    if (pks.length === 0) return [];

    const identities = pks.map((_, i) => ({
      libraryKey: libraryKeys[i],
      itemKey: itemKeys[i],
    }));
    const idMap = bulkResolve(identities);
    const localLibraryIds = new Map<string, number | undefined>();
    const result: CachedEmbeddingRow[] = [];
    let sliceStarted = Date.now();

    for (let i = 0; i < pks.length; i++) {
      // Decoding is synchronous Gecko work. Yield between vectors without
      // changing arithmetic; getAllCached still validates generation on publish.
      if (i > 0 && i % 16 === 0 && Date.now() - sliceStarted >= 8) {
        await new Promise<void>(resolve => setTimeout(resolve, 0));
        sliceStarted = Date.now();
      }
      const libraryKey = String(libraryKeys[i]);
      const itemKey = String(itemKeys[i]);
      const lookupKey = `${libraryKey}|${itemKey}`;
      if (!localLibraryIds.has(libraryKey)) {
        localLibraryIds.set(libraryKey, localLibraryIDFromKey(libraryKey) ?? undefined);
      }

      const embedding = this.base64ToFloat32Embedding(embeddings[i]);
      let norm = 0;
      for (let j = 0; j < embedding.length; j++) norm += embedding[j] * embedding[j];
      norm = Math.sqrt(norm);
      if (norm > 0) {
        for (let j = 0; j < embedding.length; j++) embedding[j] /= norm;
      }

      result.push({
        itemPk: pks[i],
        libraryKey,
        itemKey,
        itemId: idMap.get(lookupKey) ?? -1,
        libraryId: localLibraryIds.get(libraryKey),
        chunkIndex: chunkIndexes[i],
        title: titles[i] || '',
        textSource: (textSources[i] as TextSourceType) || 'abstract',
        modelId,
        embedding,
        pageNumber: pageNumbers[i] != null ? Number(pageNumbers[i]) : undefined,
        paragraphIndex: paragraphIndexes[i] != null ? Number(paragraphIndexes[i]) : undefined,
      });
    }

    this.logger.debug(`buildVectorCache(${modelId}): returning ${result.length} embeddings`);
    return result;
  }

  /** Decode base64 or legacy JSON directly to a mutable Float32Array. */
  private base64ToFloat32Embedding(data: string): Float32Array {
    if (!data) {
      this.logger.error('base64ToFloat32Embedding received null/undefined data');
      return new Float32Array(0);
    }

    try {
      if (data.startsWith('[')) {
        const parsed = JSON.parse(data);
        if (!Array.isArray(parsed)) {
          this.logger.error('base64ToFloat32Embedding: JSON parsed to non-array');
          return new Float32Array(0);
        }
        return new Float32Array(parsed);
      }

      const binary = atob(data);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      if (bytes.byteLength % Float32Array.BYTES_PER_ELEMENT !== 0) {
        this.logger.error(`base64ToFloat32Embedding: invalid byte length ${bytes.byteLength}`);
        return new Float32Array(0);
      }
      return new Float32Array(bytes.buffer);
    } catch (e) {
      this.logger.error(`base64ToFloat32Embedding failed: ${e}`);
      return new Float32Array(0);
    }
  }

  /**
   * Invalidate the in-memory cache
   */
  invalidateCache(preserveLexical = false): void {
    this.cacheGeneration++;
    if (this.cache) {
      this.logger.debug('invalidateCache(): Cache invalidated');
      this.cache = null;
    }
    if (preserveLexical && this.lexicalCache) {
      // Ordinary writes are deliberately visible at the next maintenance pass.
      this.lexicalCache.generation = this.cacheGeneration;
    } else {
      this.lexicalCache = null;
      this.lexicalIdentity = null;
    }
  }

  /**
   * Search the text already stored in ZotSeek's chunk index.
   *
   * Builds the frozen T0 BM25 contract over faithful chunk text. For each item,
   * the active model partition is preferred; a deterministic fallback partition
   * keeps lexical search available while a model migration is incomplete. Large
   * embedding blobs are never decoded. Ordinary writes preserve the session
   * lexical index; explicit maintenance checks its durable corpus revision.
   */
  async searchText(
    query: string,
    options: { limit?: number; libraryId?: number; textSources?: TextSourceType[];
      candidateFilter?: (identity: { libraryKey: string; itemKey: string; itemId?: number }) => boolean } = {}
  ): Promise<IndexedTextMatch[]> {
    if (this.closed) return [];
    await this.ensureInit();
    try {
      if (this.closed) return [];
      // Join actual BM25 work only. Startup reconciliation can be waiting
      // for confirmation even though the committed corpus is searchable.
      if (this.lexicalPreparation) await this.lexicalPreparation;
      for (let attempt = 0; attempt < 2; attempt++) {
        const modelId = getActiveModelId();
        const generation = this.cacheGeneration;
        if (this.lexicalCache?.modelId === modelId &&
            this.lexicalCache.generation === generation) {
          return this.searchLexicalCache(this.lexicalCache.index, query, options);
        }

        const index = await this.getOrStartLexicalCacheBuild(modelId, generation);
        if (this.cacheGeneration === generation && this.initialized &&
            getActiveModelId() === modelId) {
          // Joined callers publish the same immutable build idempotently.
          this.lexicalCache = { modelId, generation, index };
          return this.searchLexicalCache(index, query, options);
        }

        this.logger.debug(
          `searchText(): Discarded stale build model=${modelId} generation=${generation}`
        );
        if (!this.initialized) {
          this.logger.debug('searchText(): Store closed during cache build; lexical evidence omitted');
          return [];
        }
      }

      this.warnCacheDegraded(
        'lexical',
        'searchText(): Cache changed during both build attempts; lexical evidence will degrade'
      );
      return [];
    } catch (error) {
      this.logger.error(`searchText failed: ${error}`);
      return [];
    }
  }

  private searchLexicalCache(
    index: T0BM25Index,
    query: string,
    options: { limit?: number; libraryId?: number; textSources?: TextSourceType[];
      candidateFilter?: (identity: { libraryKey: string; itemKey: string; itemId?: number }) => boolean }
  ): IndexedTextMatch[] {
    const libraryKey = options.libraryId === undefined
      ? undefined
      : libraryKeyFromLocalID(options.libraryId) ?? undefined;
    if (options.libraryId !== undefined && !libraryKey) return [];
    return index.search(query, {
      limit: options.limit,
      libraryKey,
      textSources: options.textSources,
      candidateFilter: options.candidateFilter
        ? identity => options.candidateFilter!({ ...identity, itemId: localItemIDFromIdentity(identity) ?? undefined })
        : undefined,
    }).map(hit => ({ ...hit, itemId: localItemIDFromIdentity(hit) ?? undefined }));
  }

  /** Explicit maintenance checks the durable revision; ordinary searches do not. */
  prepareLexicalIndex(): Promise<void> {
    if (this.lexicalPreparation) return this.lexicalPreparation;
    const task = (async () => {
      if (this.closed) return;
      await this.ensureInit();
      await this.waitForCorpusWrites();
      const current = await this.readLexicalIdentity(getActiveModelId());
      if (this.lexicalCache && this.lexicalIdentity &&
          sameLexicalIdentity(current, this.lexicalIdentity)) return;
      this.lexicalCache = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        if (this.closed) return;
        const modelId = getActiveModelId();
        const generation = this.cacheGeneration;
        const index = await this.getOrStartLexicalCacheBuild(modelId, generation);
        if (this.initialized && !this.closed && this.cacheGeneration === generation &&
            getActiveModelId() === modelId) {
          this.lexicalCache = { modelId, generation, index };
          return;
        }
      }
      throw new Error('BM25 corpus changed during preparation; retry maintenance when indexing finishes');
    })();
    this.lexicalPreparation = task;
    void task.finally(() => {
      if (this.lexicalPreparation === task) this.lexicalPreparation = null;
    }).catch(() => {});
    return task;
  }

  private async getOrStartLexicalCacheBuild(
    modelId: string,
    generation: number
  ): Promise<T0BM25Index> {
    const key = `${modelId}\u0000${generation}`;
    const existing = this.lexicalCacheBuilds.get(key);
    if (existing) {
      this.logger.debug(`searchText(): Joining model=${modelId} generation=${generation} build`);
      return existing;
    }

    const build = this.buildLexicalCache(modelId, generation);
    this.lexicalCacheBuilds.set(key, build);
    try {
      return await build;
    } finally {
      if (this.lexicalCacheBuilds.get(key) === build) {
        this.lexicalCacheBuilds.delete(key);
      }
    }
  }

  /**
   * Deterministic corpus selection, including the active-model fallback.
   * Snapshot identity includes modelId because this selection depends on it.
   */
  public lexicalCorpusQuery(modelId: string): { fromWhere: string; params: any[] } {
    const params = [modelId, modelId];
    const fromWhere = `
      FROM ${DB_NAME}.chunks c
      INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk
      WHERE i.library_key != 'orphan'
        AND c.chunk_text IS NOT NULL
        AND (
          c.model_id = ?
          OR (
            NOT EXISTS (
              SELECT 1 FROM ${DB_NAME}.chunks active
              WHERE active.item_pk = c.item_pk AND active.model_id = ?
            )
            AND c.model_id = (
              SELECT MIN(fallback.model_id)
              FROM ${DB_NAME}.chunks fallback
              WHERE fallback.item_pk = c.item_pk
            )
          )
        )
      ORDER BY c.item_pk, c.chunk_index
    `;
    return { fromWhere, params };
  }

  private async buildLexicalCache(modelId: string, generation: number): Promise<T0BM25Index> {
    const startedAt = Date.now();
    await this.waitForCorpusWrites();
    const identity = await this.readLexicalIdentity(modelId);
    const canPublish = () => this.initialized && !this.closed &&
      this.corpusWrites === 0 && this.cacheGeneration === generation && getActiveModelId() === modelId;
    const restored = await loadLexicalSnapshot(identity);
    if (restored) {
      await this.waitForCorpusWrites();
      const latest = await this.readLexicalIdentity(modelId);
      if (!sameLexicalIdentity(identity, latest)) throw new Error('BM25 snapshot changed during loading');
      if (canPublish()) this.lexicalIdentity = identity;
      return restored;
    }
    const { fromWhere, params } = this.lexicalCorpusQuery(modelId);
    const [pks, libraryKeys, itemKeys, chunkIndexes, chunkTexts, sectionPaths, pdfAttachmentKeys, textSources] = await Promise.all([
      Zotero.DB.columnQueryAsync(`SELECT c.item_pk ${fromWhere}`, params),
      Zotero.DB.columnQueryAsync(`SELECT i.library_key ${fromWhere}`, params),
      Zotero.DB.columnQueryAsync(`SELECT i.item_key ${fromWhere}`, params),
      Zotero.DB.columnQueryAsync(`SELECT c.chunk_index ${fromWhere}`, params),
      Zotero.DB.columnQueryAsync(`SELECT c.chunk_text ${fromWhere}`, params),
      Zotero.DB.columnQueryAsync(`SELECT c.section_paths ${fromWhere}`, params),
      Zotero.DB.columnQueryAsync(`SELECT c.pdf_attachment_key ${fromWhere}`, params),
      Zotero.DB.columnQueryAsync(`SELECT c.text_source ${fromWhere}`, params),
    ]);
    const identities = (pks || []).map((_: any, index: number) => ({
      libraryKey: String(libraryKeys[index]),
      itemKey: String(itemKeys[index]),
    }));
    const idMap = bulkResolve(identities);
    const documents: LexicalDocument[] = (pks || []).map((value: any, index: number) => {
      const libraryKey = String(libraryKeys[index]);
      const itemKey = String(itemKeys[index]);
      return {
        itemPk: Number(value),
        libraryKey,
        itemKey,
        itemId: idMap.get(`${libraryKey}|${itemKey}`),
        chunkIndex: Number(chunkIndexes[index]),
        chunkText: String(chunkTexts[index] || ''),
        sectionPaths: this.sectionPathsFromJSON(sectionPaths[index]),
        pdfAttachmentKey: pdfAttachmentKeys[index] || undefined,
        textSource: (textSources[index] as TextSourceType) || 'content',
      };
    });
    const index = await T0BM25Index.buildAsync(documents, () => this.initialized && !this.closed);
    await this.waitForCorpusWrites();
    const latest = await this.readLexicalIdentity(modelId);
    if (!sameLexicalIdentity(identity, latest) && canPublish()) {
      // Also reject database writes that did not pass through in-memory invalidation.
      this.invalidateCache(true);
    }
    const stats = index.stats;
    this.logger.info(
      `Built T0 BM25 cache model=${modelId} generation=${generation} chunks=${stats.documentCount} ` +
      `chars=${stats.totalTextChars} bytes=${stats.totalTextBytes} ` +
      `terms=${stats.termCount} postings=${stats.postingCount} ` +
      `in ${Date.now() - startedAt}ms`
    );
    if (canPublish()) {
      this.lexicalIdentity = identity;
      await persistLexicalSnapshot(identity, index, canPublish);
    }
    return index;
  }

  private warnCacheDegraded(channel: 'vector' | 'lexical', message: string): void {
    const now = Date.now();
    if (now - (this.cacheWarningAt.get(channel) ?? 0) < CACHE_WARNING_INTERVAL_MS) return;
    this.cacheWarningAt.set(channel, now);
    this.logger.warn(message);
  }

  /**
   * Get all embeddings (all chunks) by joining items+chunks on item_pk.
   * Orphans (library_key='orphan') are excluded from results, even though
   * they remain in the database.
   *
   * Local Zotero IDs are bulk-resolved at read time via the identity resolver.
   */
  async getAll(): Promise<PaperEmbedding[]> {
    await this.ensureInit();

    // Fetch all chunks joined with items in one go using parallel column queries
    // (Zotero 8 DB wrapper workaround - multi-column SELECTs are unreliable).
    let pks: number[] = [];
    let libraryKeys: string[] = [];
    let itemKeys: string[] = [];
    let titles: string[] = [];
    let abstracts: (string | null)[] = [];
    let modelIds: string[] = [];
    let indexedAts: string[] = [];
    let contentHashes: string[] = [];
    let chunkIndexes: number[] = [];
    let chunkTexts: (string | null)[] = [];
    let sectionPaths: (string | null)[] = [];
    let pdfAttachmentKeys: (string | null)[] = [];
    let textSources: string[] = [];
    let embeddings: string[] = [];
    let pageNumbers: (number | null)[] = [];
    let paragraphIndexes: (number | null)[] = [];
    let startChars: (number | null)[] = [];
    let endChars: (number | null)[] = [];
    let bboxes: (string | null)[] = [];

    try {
      [
        pks, libraryKeys, itemKeys, titles, abstracts, modelIds, indexedAts, contentHashes,
        chunkIndexes, chunkTexts, sectionPaths, pdfAttachmentKeys, textSources, embeddings,
        pageNumbers, paragraphIndexes, startChars, endChars, bboxes
      ] = await Promise.all([
        Zotero.DB.columnQueryAsync(`SELECT c.item_pk FROM ${DB_NAME}.chunks c INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk WHERE i.library_key != 'orphan' ORDER BY c.item_pk, c.chunk_index`).then((r: any) => (r || []).map(Number)),
        Zotero.DB.columnQueryAsync(`SELECT i.library_key FROM ${DB_NAME}.chunks c INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk WHERE i.library_key != 'orphan' ORDER BY c.item_pk, c.chunk_index`).then((r: any) => r || []),
        Zotero.DB.columnQueryAsync(`SELECT i.item_key FROM ${DB_NAME}.chunks c INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk WHERE i.library_key != 'orphan' ORDER BY c.item_pk, c.chunk_index`).then((r: any) => r || []),
        Zotero.DB.columnQueryAsync(`SELECT i.title FROM ${DB_NAME}.chunks c INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk WHERE i.library_key != 'orphan' ORDER BY c.item_pk, c.chunk_index`).then((r: any) => r || []),
        Zotero.DB.columnQueryAsync(`SELECT i.abstract FROM ${DB_NAME}.chunks c INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk WHERE i.library_key != 'orphan' ORDER BY c.item_pk, c.chunk_index`).then((r: any) => r || []),
        Zotero.DB.columnQueryAsync(`SELECT c.model_id FROM ${DB_NAME}.chunks c INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk WHERE i.library_key != 'orphan' ORDER BY c.item_pk, c.chunk_index`).then((r: any) => r || []),
        Zotero.DB.columnQueryAsync(`SELECT i.indexed_at FROM ${DB_NAME}.chunks c INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk WHERE i.library_key != 'orphan' ORDER BY c.item_pk, c.chunk_index`).then((r: any) => r || []),
        Zotero.DB.columnQueryAsync(`SELECT i.content_hash FROM ${DB_NAME}.chunks c INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk WHERE i.library_key != 'orphan' ORDER BY c.item_pk, c.chunk_index`).then((r: any) => r || []),
        Zotero.DB.columnQueryAsync(`SELECT c.chunk_index FROM ${DB_NAME}.chunks c INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk WHERE i.library_key != 'orphan' ORDER BY c.item_pk, c.chunk_index`).then((r: any) => (r || []).map(Number)),
        Zotero.DB.columnQueryAsync(`SELECT c.chunk_text FROM ${DB_NAME}.chunks c INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk WHERE i.library_key != 'orphan' ORDER BY c.item_pk, c.chunk_index`).then((r: any) => r || []),
        Zotero.DB.columnQueryAsync(`SELECT c.section_paths FROM ${DB_NAME}.chunks c INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk WHERE i.library_key != 'orphan' ORDER BY c.item_pk, c.chunk_index`).then((r: any) => r || []),
        Zotero.DB.columnQueryAsync(`SELECT c.pdf_attachment_key FROM ${DB_NAME}.chunks c INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk WHERE i.library_key != 'orphan' ORDER BY c.item_pk, c.chunk_index`).then((r: any) => r || []),
        Zotero.DB.columnQueryAsync(`SELECT c.text_source FROM ${DB_NAME}.chunks c INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk WHERE i.library_key != 'orphan' ORDER BY c.item_pk, c.chunk_index`).then((r: any) => r || []),
        Zotero.DB.columnQueryAsync(`SELECT c.embedding FROM ${DB_NAME}.chunks c INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk WHERE i.library_key != 'orphan' ORDER BY c.item_pk, c.chunk_index`).then((r: any) => r || []),
        Zotero.DB.columnQueryAsync(`SELECT c.page_number FROM ${DB_NAME}.chunks c INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk WHERE i.library_key != 'orphan' ORDER BY c.item_pk, c.chunk_index`).then((r: any) => r || []),
        Zotero.DB.columnQueryAsync(`SELECT c.paragraph_index FROM ${DB_NAME}.chunks c INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk WHERE i.library_key != 'orphan' ORDER BY c.item_pk, c.chunk_index`).then((r: any) => r || []),
        Zotero.DB.columnQueryAsync(`SELECT c.start_char FROM ${DB_NAME}.chunks c INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk WHERE i.library_key != 'orphan' ORDER BY c.item_pk, c.chunk_index`).then((r: any) => r || []),
        Zotero.DB.columnQueryAsync(`SELECT c.end_char FROM ${DB_NAME}.chunks c INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk WHERE i.library_key != 'orphan' ORDER BY c.item_pk, c.chunk_index`).then((r: any) => r || []),
        Zotero.DB.columnQueryAsync(`SELECT c.bbox FROM ${DB_NAME}.chunks c INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk WHERE i.library_key != 'orphan' ORDER BY c.item_pk, c.chunk_index`).then((r: any) => r || []),
      ]);
    } catch (e) {
      this.logger.error(`getAll(): batch failed: ${e}`);
      return [];
    }

    if (pks.length === 0) {
      this.logger.debug('getAll(): No embeddings found');
      return [];
    }

    // Bulk-resolve local Zotero IDs for the embedded rows
    const identities = pks.map((_, i) => ({
      libraryKey: libraryKeys[i],
      itemKey: itemKeys[i],
    }));
    const idMap = bulkResolve(identities);

    const results: PaperEmbedding[] = [];
    for (let i = 0; i < pks.length; i++) {
      const lookupKey = `${libraryKeys[i]}|${itemKeys[i]}`;
      results.push({
        itemPk: pks[i],
        libraryKey: libraryKeys[i],
        itemKey: itemKeys[i],
        itemId: idMap.get(lookupKey),
        libraryId: localLibraryIDFromKey(libraryKeys[i]) ?? undefined,
        chunkIndex: chunkIndexes[i],
        title: titles[i] || '',
        abstract: abstracts[i] || undefined,
        chunkText: chunkTexts[i] || undefined,
        sectionPaths: this.sectionPathsFromJSON(sectionPaths[i]),
        pdfAttachmentKey: pdfAttachmentKeys[i] || undefined,
        textSource: (textSources[i] as TextSourceType) || 'abstract',
        embedding: this.base64ToEmbedding(embeddings[i]),
        modelId: modelIds[i] || '',
        indexedAt: indexedAts[i] || '',
        contentHash: contentHashes[i] || '',
        pageNumber: pageNumbers[i] != null ? Number(pageNumbers[i]) : undefined,
        paragraphIndex: paragraphIndexes[i] != null ? Number(paragraphIndexes[i]) : undefined,
        startChar: startChars[i] != null ? Number(startChars[i]) : undefined,
        endChar: endChars[i] != null ? Number(endChars[i]) : undefined,
        bbox: bboxes[i] || undefined,
      });
    }

    this.logger.debug(`getAll(): returning ${results.length} embeddings`);
    return results;
  }

  /**
   * Get all chunk keys (item_id, chunk_index pairs)
   * Uses robust fallback strategy for Zotero 8 DB wrapper quirks
   */
  private async getAllChunkKeys(): Promise<Array<{ itemId: number; chunkIndex: number }>> {
    // Try the batch query first
    const rows = await Zotero.DB.queryAsync(`
      SELECT item_id, chunk_index FROM ${DB_NAME}.chunks ORDER BY item_id, chunk_index
    `);

    if (rows && rows.length > 0) {
      return rows.map((r: any) => ({ itemId: r.item_id, chunkIndex: r.chunk_index }));
    }

    // Fallback: Get item IDs first using columnQueryAsync, then get chunk indexes per item
    this.logger.debug('getAllChunkKeys(): Batch query returned empty, using fallback...');

    const itemIds = await this.getItemIdsSafe();
    if (itemIds.length === 0) {
      this.logger.debug('getAllChunkKeys(): No item IDs found');
      return [];
    }

    this.logger.debug(`getAllChunkKeys(): Found ${itemIds.length} item IDs, fetching chunk indexes...`);
    const results: Array<{ itemId: number; chunkIndex: number }> = [];

    for (const itemId of itemIds) {
      try {
        // Try columnQueryAsync first for chunk indexes of this item
        let chunkIndexes: number[] = [];

        try {
          if (Zotero.DB.columnQueryAsync) {
            const indexes = await Zotero.DB.columnQueryAsync(
              `SELECT chunk_index FROM ${DB_NAME}.chunks WHERE item_id = ? ORDER BY chunk_index`,
              [itemId]
            );
            if (indexes && indexes.length > 0) {
              chunkIndexes = indexes.map((v: any) => Number(v)).filter((n: number) => Number.isFinite(n));
            }
          }
        } catch (e) {
          this.logger.debug(`getAllChunkKeys(): columnQueryAsync failed for item ${itemId}: ${e}`);
        }

        // Fallback: try valueQueryAsync for single chunk (most items have chunk_index = 0)
        if (chunkIndexes.length === 0) {
          const singleIndex = await Zotero.DB.valueQueryAsync(
            `SELECT chunk_index FROM ${DB_NAME}.chunks WHERE item_id = ? LIMIT 1`,
            [itemId]
          );
          if (singleIndex !== null && singleIndex !== undefined) {
            chunkIndexes = [Number(singleIndex)];
          }
        }

        // Add to results
        for (const chunkIndex of chunkIndexes) {
          results.push({ itemId, chunkIndex });
        }
      } catch (e) {
        this.logger.error(`getAllChunkKeys(): Error getting chunk indexes for item ${itemId}: ${e}`);
      }
    }

    this.logger.debug(`getAllChunkKeys(): Fallback found ${results.length} chunks`);
    return results;
  }

  /**
   * Get chunk keys for a specific library (item_id, chunk_index pairs)
   * Uses robust fallback strategy for Zotero 8 DB wrapper quirks
   */
  private async getChunkKeysByLibrary(libraryId: number): Promise<Array<{ itemId: number; chunkIndex: number }>> {
    // Try the batch query first - join chunks with items for library_id filter
    const rows = await Zotero.DB.queryAsync(`
      SELECT c.item_id, c.chunk_index FROM ${DB_NAME}.chunks c
      INNER JOIN ${DB_NAME}.items i ON c.item_id = i.item_id
      WHERE i.library_id = ? ORDER BY c.item_id, c.chunk_index
    `, [libraryId]);

    if (rows && rows.length > 0) {
      return rows.map((r: any) => ({ itemId: r.item_id, chunkIndex: r.chunk_index }));
    }

    // Fallback: Get item IDs first, then get chunk indexes per item
    this.logger.debug(`getChunkKeysByLibrary(${libraryId}): Batch query returned empty, using fallback...`);

    const itemIds = await this.getItemIdsSafe('WHERE library_id = ?', [libraryId]);
    if (itemIds.length === 0) {
      this.logger.debug(`getChunkKeysByLibrary(${libraryId}): No item IDs found`);
      return [];
    }

    this.logger.debug(`getChunkKeysByLibrary(${libraryId}): Found ${itemIds.length} item IDs, fetching chunk indexes...`);
    const results: Array<{ itemId: number; chunkIndex: number }> = [];

    for (const itemId of itemIds) {
      try {
        // Try columnQueryAsync first for chunk indexes of this item
        let chunkIndexes: number[] = [];

        try {
          if (Zotero.DB.columnQueryAsync) {
            const indexes = await Zotero.DB.columnQueryAsync(
              `SELECT chunk_index FROM ${DB_NAME}.chunks WHERE item_id = ? ORDER BY chunk_index`,
              [itemId]
            );
            if (indexes && indexes.length > 0) {
              chunkIndexes = indexes.map((v: any) => Number(v)).filter((n: number) => Number.isFinite(n));
            }
          }
        } catch (e) {
          this.logger.debug(`getChunkKeysByLibrary(): columnQueryAsync failed for item ${itemId}: ${e}`);
        }

        // Fallback: try valueQueryAsync for single chunk
        if (chunkIndexes.length === 0) {
          const singleIndex = await Zotero.DB.valueQueryAsync(
            `SELECT chunk_index FROM ${DB_NAME}.chunks WHERE item_id = ? LIMIT 1`,
            [itemId]
          );
          if (singleIndex !== null && singleIndex !== undefined) {
            chunkIndexes = [Number(singleIndex)];
          }
        }

        // Add to results
        for (const chunkIndex of chunkIndexes) {
          results.push({ itemId, chunkIndex });
        }
      } catch (e) {
        this.logger.error(`getChunkKeysByLibrary(): Error getting chunk indexes for item ${itemId}: ${e}`);
      }
    }

    this.logger.debug(`getChunkKeysByLibrary(${libraryId}): Fallback found ${results.length} chunks`);
    return results;
  }

  /**
   * Return current local Zotero itemIDs for all indexed items.
   * Items whose stable identity does not resolve to a local Zotero item
   * (orphans) are excluded.
   */
  async getUniqueItemIds(): Promise<number[]> {
    await this.ensureInit();

    let libraryKeys: string[] = [];
    let itemKeys: string[] = [];
    try {
      [libraryKeys, itemKeys] = await Promise.all([
        Zotero.DB.columnQueryAsync(
          `SELECT library_key FROM ${DB_NAME}.items WHERE library_key != 'orphan' ORDER BY item_pk`
        ).then((r: any) => r || []),
        Zotero.DB.columnQueryAsync(
          `SELECT item_key FROM ${DB_NAME}.items WHERE library_key != 'orphan' ORDER BY item_pk`
        ).then((r: any) => r || []),
      ]);
    } catch (e) {
      this.logger.error(`getUniqueItemIds(): ${e}`);
      return [];
    }

    const result: number[] = [];
    for (let i = 0; i < libraryKeys.length; i++) {
      const localID = localItemIDFromIdentity({
        libraryKey: libraryKeys[i],
        itemKey: itemKeys[i]
      });
      if (localID !== null) result.push(localID);
    }
    return result;
  }

  /**
   * Get embeddings for a specific library by local Zotero library ID.
   * Translates to library_key and delegates to getByLibraryKey.
   */
  async getByLibrary(libraryId: number): Promise<PaperEmbedding[]> {
    const libraryKey = libraryKeyFromLocalID(libraryId);
    if (!libraryKey) return [];
    return this.getByLibraryKey(libraryKey);
  }

  /**
   * Get embeddings for a specific library by stable library_key.
   *
   * Note: Implemented as a filter on getAll() for code simplicity and correctness.
   * Acceptable for libraries with <50k chunks. If profiling shows this is a
   * bottleneck, inline a library-filtered version of the getAll JOIN.
   */
  async getByLibraryKey(libraryKey: string): Promise<PaperEmbedding[]> {
    await this.ensureInit();
    const all = await this.getAll();
    return all.filter(e => e.libraryKey === libraryKey);
  }

  /** @deprecated Use isIndexedByIdentity(libraryKey, itemKey). */
  async isIndexed(itemId: number): Promise<boolean> {
    await this.ensureInit();
    const item = Zotero.Items.get(itemId);
    if (!item) return false;
    const id = identityFromItem(item);
    if (!id) return false;
    return this.isIndexedByIdentity(id.libraryKey, id.itemKey);
  }

  /** @deprecated Use getChunkCountByIdentity(libraryKey, itemKey). */
  async getChunkCount(itemId: number): Promise<number> {
    const item = Zotero.Items.get(itemId);
    if (!item) return 0;
    const id = identityFromItem(item);
    if (!id) return 0;
    return this.getChunkCountByIdentity(id.libraryKey, id.itemKey);
  }

  /**
   * Get per-item indexing status for a list of items.
   *
   * Returns a Map keyed by item_id with indexedAt / wasTruncated /
   * pagesIndexed / pagesTotal / chunkCount. Items not in the index are
   * absent from the map. Designed for the item-tree column which can be
   * called with many ids at once.
   */
  async getIndexStatusMap(itemIds: number[]): Promise<Map<number, ItemIndexStatus>> {
    const result = new Map<number, ItemIndexStatus>();
    if (itemIds.length === 0) return result;

    const identities: Array<{ libraryKey: string; itemKey: string }> = [];
    const idByLookupKey = new Map<string, number>();
    for (const id of itemIds) {
      const item = Zotero.Items.get(id);
      if (!item) continue;
      const identity = identityFromItem(item);
      if (!identity) continue;
      identities.push(identity);
      idByLookupKey.set(`${identity.libraryKey}|${identity.itemKey}`, id);
    }

    const byIdentity = await this.getIndexStatusByIdentity(identities);

    for (const [lookupKey, status] of byIdentity.entries()) {
      const itemId = idByLookupKey.get(lookupKey);
      if (itemId !== undefined) {
        result.set(itemId, { ...status, itemId });
      }
    }

    return result;
  }

  /**
   * Identity-keyed variant of {@link getIndexStatusMap}.
   *
   * Returns a Map keyed by `${libraryKey}|${itemKey}` with per-item status.
   * Status fields and chunk count are scoped to the ACTIVE embedding model:
   * - Status (indexedAt / wasTruncated / pagesIndexed / pagesTotal) comes from
   *   `item_models` for the active model.
   * - chunkCount counts only active-model chunks.
   * - Items with no `item_models` row for the active model are absent from the map
   *   (not yet indexed with this model).
   *
   * Items not in the index at all are absent from the map. Batched in groups of 200
   * using a composite OR-clause because SQLite cannot match tuples via IN.
   */
  async getIndexStatusByIdentity(
    identities: Array<{ libraryKey: string; itemKey: string }>,
    options: { strict?: boolean } = {},
  ): Promise<Map<string, ItemIndexStatus>> {
    await this.ensureInit();
    const result = new Map<string, ItemIndexStatus>();
    if (identities.length === 0) return result;

    const activeModelId = getActiveModelId();
    const CHUNK = 200;
    try {
      for (let start = 0; start < identities.length; start += CHUNK) {
        const batch = identities.slice(start, start + CHUNK);

        // SQLite cannot match tuples via IN, and Zotero 8's DB wrapper
        // returns mozIStorageRow objects for multi-column SELECTs that don't
        // expose named properties. Workaround: parallel columnQueryAsync per
        // column, anchored by a stable ORDER BY (item_pk).
        const placeholders = batch.map(() => '(library_key = ? AND item_key = ?)').join(' OR ');
        const params: any[] = [];
        for (const id of batch) { params.push(id.libraryKey, id.itemKey); }

        const baseWhere = `WHERE ${placeholders} ORDER BY item_pk`;
        const [pks, libKeys, itemKeys] = await Promise.all([
          Zotero.DB.columnQueryAsync(`SELECT item_pk FROM ${DB_NAME}.items ${baseWhere}`, params),
          Zotero.DB.columnQueryAsync(`SELECT library_key FROM ${DB_NAME}.items ${baseWhere}`, params),
          Zotero.DB.columnQueryAsync(`SELECT item_key FROM ${DB_NAME}.items ${baseWhere}`, params),
        ]);

        const pkArr: number[] = (pks || []).map((v: any) => Number(v));
        if (pkArr.length === 0) continue;

        // A startup reconciliation can prove that indexed content is current
        // without regenerating embeddings. Keep that verification timestamp
        // alongside indexed_at so the item-tree column does not report a
        // permanent false "outdated" state.
        const sfWhere = `WHERE model_id = ? AND (${placeholders}) ORDER BY library_key, item_key`;
        const sfParams = [activeModelId, ...params];
        const [sfLibKeys, sfItemKeys, sfCheckedAts] = await Promise.all([
          Zotero.DB.columnQueryAsync(
            `SELECT library_key FROM ${DB_NAME}.startup_fingerprints ${sfWhere}`,
            sfParams
          ),
          Zotero.DB.columnQueryAsync(
            `SELECT item_key FROM ${DB_NAME}.startup_fingerprints ${sfWhere}`,
            sfParams
          ),
          Zotero.DB.columnQueryAsync(
            `SELECT checked_at FROM ${DB_NAME}.startup_fingerprints ${sfWhere}`,
            sfParams
          ),
        ]);
        const checkedAtByIdentity = new Map<string, string>();
        for (let i = 0; i < (sfLibKeys || []).length; i++) {
          checkedAtByIdentity.set(
            `${String(sfLibKeys[i])}|${String(sfItemKeys?.[i] ?? '')}`,
            String(sfCheckedAts?.[i] ?? '')
          );
        }

        // Read per-(item, model) status from item_models for the active model.
        const imPlaceholders = pkArr.map(() => '?').join(',');
        const imParams = [...pkArr, activeModelId];
        const [imPks, imIndexedAts, imTruncs, imPIdx, imPTot] = await Promise.all([
          Zotero.DB.columnQueryAsync(
            `SELECT item_pk FROM ${DB_NAME}.item_models WHERE item_pk IN (${imPlaceholders}) AND model_id = ? ORDER BY item_pk`,
            imParams
          ),
          Zotero.DB.columnQueryAsync(
            `SELECT indexed_at FROM ${DB_NAME}.item_models WHERE item_pk IN (${imPlaceholders}) AND model_id = ? ORDER BY item_pk`,
            imParams
          ),
          Zotero.DB.columnQueryAsync(
            `SELECT was_truncated FROM ${DB_NAME}.item_models WHERE item_pk IN (${imPlaceholders}) AND model_id = ? ORDER BY item_pk`,
            imParams
          ),
          Zotero.DB.columnQueryAsync(
            `SELECT pages_indexed FROM ${DB_NAME}.item_models WHERE item_pk IN (${imPlaceholders}) AND model_id = ? ORDER BY item_pk`,
            imParams
          ),
          Zotero.DB.columnQueryAsync(
            `SELECT pages_total FROM ${DB_NAME}.item_models WHERE item_pk IN (${imPlaceholders}) AND model_id = ? ORDER BY item_pk`,
            imParams
          ),
        ]);

        // Build a map: item_pk -> active-model status.
        const itemModelMap = new Map<number, {
          indexedAt: string; wasTruncated: boolean; pagesIndexed: number; pagesTotal: number;
        }>();
        for (let i = 0; i < (imPks || []).length; i++) {
          itemModelMap.set(Number(imPks[i]), {
            indexedAt: String(imIndexedAts?.[i] ?? ''),
            wasTruncated: Number(imTruncs?.[i] ?? 0) === 1,
            pagesIndexed: Number(imPIdx?.[i] ?? 0),
            pagesTotal: Number(imPTot?.[i] ?? 0),
          });
        }

        // Build chunk-count map keyed by item_pk, scoped to the active model.
        // Only query item_pks that have an item_models row (others are un-indexed for this model).
        const coveredPkArr = pkArr.filter(pk => itemModelMap.has(pk));
        const chunkCountMap = new Map<number, number>();
        if (coveredPkArr.length > 0) {
          const chunkPlaceholders = coveredPkArr.map(() => '?').join(',');
          const chunkParams = [...coveredPkArr, activeModelId];
          const [cPks, cCounts] = await Promise.all([
            Zotero.DB.columnQueryAsync(
              `SELECT item_pk FROM ${DB_NAME}.chunks WHERE item_pk IN (${chunkPlaceholders}) AND model_id = ? GROUP BY item_pk ORDER BY item_pk`,
              chunkParams
            ),
            Zotero.DB.columnQueryAsync(
              `SELECT COUNT(*) FROM ${DB_NAME}.chunks WHERE item_pk IN (${chunkPlaceholders}) AND model_id = ? GROUP BY item_pk ORDER BY item_pk`,
              chunkParams
            ),
          ]);
          for (let i = 0; i < (cPks || []).length; i++) {
            chunkCountMap.set(Number(cPks[i]), Number(cCounts[i]) || 0);
          }
        }

        for (let i = 0; i < pkArr.length; i++) {
          const pk = pkArr[i];
          const modelStatus = itemModelMap.get(pk);
          // No item_models row for this model -> item not covered -> skip.
          if (!modelStatus) continue;
          const lk = String(libKeys?.[i] ?? '');
          const ik = String(itemKeys?.[i] ?? '');
          const key = `${lk}|${ik}`;
          result.set(key, {
            libraryKey: lk,
            itemKey: ik,
            indexedAt: modelStatus.indexedAt,
            checkedAt: checkedAtByIdentity.get(key),
            wasTruncated: modelStatus.wasTruncated,
            pagesIndexed: modelStatus.pagesIndexed,
            pagesTotal: modelStatus.pagesTotal,
            chunkCount: chunkCountMap.get(pk) ?? 0,
          });
        }
      }
    } catch (e) {
      this.logger.error(`getIndexStatusByIdentity(): ${e}`);
      // Agent diagnostics must distinguish a failed query from missing coverage.
      if (options.strict) throw new Error('Unable to read item index status.');
    }

    return result;
  }

  /** @deprecated Use needsReindexByIdentity. */
  async needsReindex(itemId: number, contentHash: string): Promise<boolean> {
    const { identityFromItem } = await import('./identity-resolver');
    const item = Zotero.Items.get(itemId);
    if (!item) return true;
    const id = identityFromItem(item);
    if (!id) return true;
    return this.needsReindexByIdentity(id.libraryKey, id.itemKey, contentHash);
  }

  /**
   * Clear all embeddings: empties chunks, item_models, items, and orphan_items,
   * and resets the autoincrement counter so item_pk starts back at 1.
   */
  async clear(): Promise<void> {
    await this.ensureInit();

    await this.mutateLexicalCorpus(async () => {
      await Zotero.DB.queryAsync(`DELETE FROM ${DB_NAME}.chunks`);
      await Zotero.DB.queryAsync(`DELETE FROM ${DB_NAME}.item_models`);
      await Zotero.DB.queryAsync(`DELETE FROM ${DB_NAME}.items`);
      await Zotero.DB.queryAsync(`DELETE FROM ${DB_NAME}.orphan_items`);
      await Zotero.DB.queryAsync(`DELETE FROM ${DB_NAME}.startup_fingerprints`);
      // Reset autoincrement counter so item_pks start from 1 again.
      // sqlite_sequence is the SQLite system table; failure here is non-fatal
      // (e.g. if AUTOINCREMENT was never used), so isolate the error.
      try {
        await Zotero.DB.queryAsync(
          `DELETE FROM ${DB_NAME}.sqlite_sequence WHERE name IN ('items')`
        );
      } catch (e) {
        this.logger.warn(`clear(): could not reset sqlite_sequence: ${e}`);
      }
    });
    this.invalidateCache();
    this.logger.info('Cleared all embeddings');
  }

  /**
   * Get count of stored embedding chunks (excludes chunks belonging to
   * orphaned items so the figure matches what search will actually see).
   */
  async getCount(): Promise<number> {
    if (!this.initialized) return 0;

    try {
      const v = await Zotero.DB.valueQueryAsync(`
        SELECT COUNT(*) FROM ${DB_NAME}.chunks c
        INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk
        WHERE i.library_key != 'orphan'
      `);
      return Number(v) || 0;
    } catch (e) {
      return 0;
    }
  }

  /**
   * Get count of unique items (papers), excluding orphans.
   */
  async getItemCount(): Promise<number> {
    if (!this.initialized) return 0;

    try {
      const v = await Zotero.DB.valueQueryAsync(`
        SELECT COUNT(*) FROM ${DB_NAME}.items WHERE library_key != 'orphan'
      `);
      return Number(v) || 0;
    } catch (e) {
      return 0;
    }
  }

  /**
   * Return coverage for a specific model: how many non-orphan items have at
   * least one chunk indexed by that model vs. total non-orphan items.
   */
  async getCoverage(modelId: string): Promise<{ covered: number; total: number }> {
    await this.ensureInit();
    const total = Number(await Zotero.DB.valueQueryAsync(
      `SELECT COUNT(*) FROM ${DB_NAME}.items WHERE library_key != 'orphan'`));
    const covered = Number(await Zotero.DB.valueQueryAsync(
      `SELECT COUNT(DISTINCT im.item_pk) FROM ${DB_NAME}.item_models im
       JOIN ${DB_NAME}.items i ON im.item_pk = i.item_pk
       WHERE i.library_key != 'orphan' AND im.model_id = ?`, [modelId]));
    return { covered, total };
  }

  /**
   * Per-model index statistics: for every model that has embeddings stored,
   * the number of items and chunks and the approximate embedding storage (bytes).
   * Uses a per-model loop (small model set) to avoid the Zotero multi-column
   * SELECT quirk.
   */
  async getPerModelStats(): Promise<Array<{ modelId: string; items: number; chunks: number; storageBytes: number }>> {
    await this.ensureInit();
    const modelIds: string[] = (await Zotero.DB.columnQueryAsync(
      `SELECT DISTINCT model_id FROM ${DB_NAME}.chunks ORDER BY model_id`)) || [];
    const out: Array<{ modelId: string; items: number; chunks: number; storageBytes: number }> = [];
    for (const modelId of modelIds) {
      const chunks = Number(await Zotero.DB.valueQueryAsync(
        `SELECT COUNT(*) FROM ${DB_NAME}.chunks WHERE model_id = ?`, [modelId]));
      const items = Number(await Zotero.DB.valueQueryAsync(
        `SELECT COUNT(DISTINCT item_pk) FROM ${DB_NAME}.chunks WHERE model_id = ?`, [modelId]));
      const storageBytes = Number(await Zotero.DB.valueQueryAsync(
        `SELECT SUM(LENGTH(embedding)) FROM ${DB_NAME}.chunks WHERE model_id = ?`, [modelId])) || 0;
      out.push({ modelId, items, chunks, storageBytes });
    }
    return out;
  }

  async listModelIndexRecords(): Promise<ModelIndexRecord[]> {
    await this.ensureInit();
    return this.readModelIndexRecords();
  }

  async previewModelIndex(modelId: string): Promise<ModelIndexSnapshot> {
    await this.ensureInit();
    return Zotero.DB.executeTransaction(() => this.readModelIndexSnapshot(modelId));
  }

  private async readModelIndexSnapshot(modelId: string): Promise<ModelIndexSnapshot> {
    const { databaseId, revision } = await this.readLexicalIdentity(modelId);
    const records = await this.readModelIndexRecords(modelId);
    return { databaseId, revision, records };
  }

  private async readModelIndexRecords(modelId?: string): Promise<ModelIndexRecord[]> {
    // Include partitions that have freshness records but no remaining chunks.
    const filter = modelId === undefined ? '' : 'WHERE entry.model_id = ?';
    // Zotero's DB wrapper only returns rows when the outer statement is SELECT.
    const rows = await Zotero.DB.queryAsync(`SELECT * FROM (
      WITH partitions AS (
        SELECT entry.model_id, COALESCE(i.library_key, 'orphan') AS library_key,
               COUNT(DISTINCT entry.item_pk) AS items, COUNT(*) AS chunks,
               SUM(LENGTH(CAST(entry.embedding AS BLOB))) AS bytes
        FROM ${DB_NAME}.chunks entry LEFT JOIN ${DB_NAME}.items i ON i.item_pk = entry.item_pk
        ${filter} GROUP BY entry.model_id, COALESCE(i.library_key, 'orphan')
        UNION ALL
        SELECT DISTINCT entry.model_id, COALESCE(i.library_key, 'orphan'), 0, 0, 0
        FROM ${DB_NAME}.item_models entry LEFT JOIN ${DB_NAME}.items i ON i.item_pk = entry.item_pk
        ${filter}
        UNION ALL
        SELECT DISTINCT entry.model_id, entry.library_key, 0, 0, 0
        FROM ${DB_NAME}.startup_fingerprints entry ${filter}
      )
      SELECT model_id, library_key, SUM(items) AS item_count, SUM(chunks) AS chunk_count, SUM(bytes) AS stored_bytes
      FROM partitions GROUP BY model_id, library_key
    ) ORDER BY model_id, library_key`,
      modelId === undefined ? [] : [modelId, modelId, modelId]);
    return rows.map((row: any) => ({
      modelId: row.model_id, libraryKey: row.library_key, items: Number(row.item_count),
      chunks: Number(row.chunk_count), storedEmbeddingBytes: Number(row.stored_bytes),
    }));
  }

  /**
   * Delete all chunks and item_models rows for a given model, leaving the
   * items identity rows intact. Returns the count of chunks deleted.
   */
  async deleteModelEmbeddings(modelId: string, verifySnapshot?: (snapshot: ModelIndexSnapshot) => void,
    beforeCommit?: () => void): Promise<number> {
    await this.ensureInit();
    let deleted = 0;
    await this.mutateLexicalCorpus(async () => {
      if (verifySnapshot) verifySnapshot(await this.readModelIndexSnapshot(modelId));
      deleted = Number(await Zotero.DB.valueQueryAsync(
        `SELECT COUNT(*) FROM ${DB_NAME}.chunks WHERE model_id = ?`, [modelId]));
      await Zotero.DB.queryAsync(`DELETE FROM ${DB_NAME}.chunks WHERE model_id = ?`, [modelId]);
      await Zotero.DB.queryAsync(`DELETE FROM ${DB_NAME}.item_models WHERE model_id = ?`, [modelId]);
      await Zotero.DB.queryAsync(`DELETE FROM ${DB_NAME}.startup_fingerprints WHERE model_id = ?`, [modelId]);
    }, beforeCommit);
    this.invalidateCache();
    return deleted;
  }

  /**
   * Get store statistics
   * Uses robust fallbacks for Zotero 8 DB wrapper quirks
   */
  async getStats(): Promise<VectorStoreStats> {
    await this.ensureInit();

    this.logger.debug('getStats(): Fetching statistics...');

    // Count total chunks (excluding chunks owned by orphan items so the
    // user-visible totals match what search actually returns).
    let chunkCount = 0;
    try {
      const countResult = await Zotero.DB.valueQueryAsync(`
        SELECT COUNT(*) FROM ${DB_NAME}.chunks c
        INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk
        WHERE i.library_key != 'orphan'
      `);
      chunkCount = Number(countResult) || 0;
      this.logger.debug(`getStats(): Total chunks = ${chunkCount}`);
    } catch (e) {
      this.logger.error(`getStats(): Failed to count chunks: ${e}`);
    }

    // Count unique items (papers), excluding orphans.
    let itemCount = 0;
    try {
      const itemCountResult = await Zotero.DB.valueQueryAsync(`
        SELECT COUNT(*) FROM ${DB_NAME}.items WHERE library_key != 'orphan'
      `);
      itemCount = Number(itemCountResult) || 0;
      this.logger.debug(`getStats(): Unique items = ${itemCount}`);
    } catch (e) {
      this.logger.error(`getStats(): Failed to count items: ${e}`);
    }

    // Report the currently active model (from preferences), not a stale
    // items.model_id value which holds the legacy hfPath string.
    const modelId = getActiveModelId();
    this.logger.debug(`getStats(): Model = ${modelId}`);

    // Get last indexed date among live (non-orphan) items.
    let lastIndexed: Date | null = null;
    try {
      const lastResult = await Zotero.DB.valueQueryAsync(`
        SELECT MAX(indexed_at) FROM ${DB_NAME}.items WHERE library_key != 'orphan'
      `);
      if (lastResult) {
        lastIndexed = new Date(String(lastResult));
      }
      this.logger.debug(`getStats(): Last indexed = ${lastIndexed}`);
    } catch (e) {
      this.logger.error(`getStats(): Failed to get last indexed: ${e}`);
    }

    // Get actual storage size from file
    let storageUsedBytes = 0;
    try {
      const dbPath = this.getDbPath();
      const fileInfo = await IOUtils.stat(dbPath);
      storageUsedBytes = fileInfo.size;
    } catch (e) {
      // Fallback to estimation if file stat fails
      this.logger.warn(`getStats(): Could not stat database file: ${e}`);
      storageUsedBytes = chunkCount * (768 * 4 + 200);
    }
    const avgChunksPerPaper = itemCount > 0 ? chunkCount / itemCount : 0;

    // Count chunks with location data (v4 feature), excluding orphans so the
    // coverage percent matches the chunkCount denominator above.
    let chunksWithLocation = 0;
    try {
      const locationResult = await Zotero.DB.valueQueryAsync(`
        SELECT COUNT(*) FROM ${DB_NAME}.chunks c
        INNER JOIN ${DB_NAME}.items i ON c.item_pk = i.item_pk
        WHERE c.page_number IS NOT NULL AND i.library_key != 'orphan'
      `);
      chunksWithLocation = Number(locationResult) || 0;
      this.logger.debug(`getStats(): Chunks with location = ${chunksWithLocation}`);
    } catch (e) {
      this.logger.error(`getStats(): Failed to count chunks with location: ${e}`);
    }

    const locationCoveragePercent = chunkCount > 0
      ? Math.round((chunksWithLocation / chunkCount) * 100)
      : 0;

    const stats: VectorStoreStats = {
      totalPapers: 0,
      indexedPapers: itemCount,
      totalChunks: chunkCount,
      avgChunksPerPaper: Math.round(avgChunksPerPaper * 10) / 10,
      modelId,
      lastIndexed,
      storageUsedBytes,
      // Location coverage (v4)
      chunksWithLocation,
      locationCoveragePercent,
    };

    this.logger.debug(`getStats(): Returning stats: ${JSON.stringify({...stats, lastIndexed: stats.lastIndexed?.toISOString()})}`);
    return stats;
  }

  /**
   * Get metadata value
   */
  async getMetadata(key: string): Promise<any> {
    await this.ensureInit();

    const value = await Zotero.DB.valueQueryAsync(`
      SELECT value FROM ${DB_NAME}.metadata WHERE key = ?
    `, [key]);

    if (value === null || value === undefined) return undefined;
    if (typeof value !== 'string') return value;

    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }

  /**
   * Set metadata value
   */
  async setMetadata(key: string, value: any): Promise<void> {
    await this.ensureInit();

    const stringValue = typeof value === 'string' ? value : JSON.stringify(value);

    await Zotero.DB.queryAsync(`
      INSERT OR REPLACE INTO ${DB_NAME}.metadata (key, value) VALUES (?, ?)
    `, [key, stringValue]);
  }

  /**
   * Ensure store is initialized
   */
  private async ensureInit(): Promise<void> {
    if (!this.initialized) {
      await this.init();
      return;
    }

    // Already initialized, but Zotero may have recycled its DB connection
    // mid-session and silently dropped our ATTACHed database. Verify the
    // attachment is still live and re-establish it if not, so a long indexing
    // run survives connection recycling instead of failing on every remaining
    // item with `no such table: zotseek.items` (issue #35).
    //
    // Skip while inside a Zotero transaction: ATTACH/DETACH is illegal there,
    // and public methods always call ensureInit() before opening one, so the
    // attachment is already verified for the duration of the transaction.
    if (Zotero.DB.inTransaction && Zotero.DB.inTransaction()) return;

    if (!(await this.isAttachmentLive())) {
      await this.reattachAfterConnectionLoss();
    }
  }

  /**
   * Check if store is ready
   */
  isReady(): boolean {
    return this.initialized;
  }

  /**
   * Close the vector store and detach the database
   */
  async close(): Promise<void> {
    // Prevent in-flight builders from publishing while detach is awaiting.
    this.closed = true;
    this.initialized = false;
    this.invalidateCache();
    await this.detachDatabase();
    this.logger.debug('SQLite store closed');
  }

  /**
   * Compact the database to reclaim unused space.
   * Uses VACUUM INTO to create a compacted copy, then replaces the original.
   * This is necessary because SQLite VACUUM doesn't work on ATTACHed databases.
   */
  async compactDatabase(): Promise<{ beforeBytes: number; afterBytes: number }> {
    await this.ensureInit();

    const dbPath = this.getDbPath();
    const tempPath = dbPath + '.compact';

    // Get size before
    const beforeInfo = await IOUtils.stat(dbPath);
    const beforeBytes = beforeInfo.size;

    this.logger.info(`Compacting database (current size: ${beforeBytes} bytes)...`);

    try {
      // VACUUM INTO creates a fresh, compacted copy
      // Note: VACUUM INTO does not support parameter binding in SQLite's grammar
      const safePath = tempPath.replace(/'/g, "''");
      await Zotero.DB.queryAsync(`VACUUM ${DB_NAME} INTO '${safePath}'`);

      // Detach current database
      await Zotero.DB.queryAsync(`DETACH DATABASE ${DB_NAME}`);
      this.attached = false;

      // Replace original with compacted copy
      await IOUtils.move(tempPath, dbPath);

      // Re-attach
      await this.attachDatabase();

      // Get size after
      const afterInfo = await IOUtils.stat(dbPath);
      const afterBytes = afterInfo.size;

      this.logger.info(
        `Database compacted: ${beforeBytes} -> ${afterBytes} bytes ` +
        `(saved ${beforeBytes - afterBytes} bytes, ${Math.round((1 - afterBytes / beforeBytes) * 100)}%)`
      );

      this.invalidateCache();
      return { beforeBytes, afterBytes };
    } catch (error: any) {
      // Clean up temp file if it exists
      try { await IOUtils.remove(tempPath); } catch (e) { /* ignore */ }
      this.logger.error(`Compaction failed: ${error?.message || error}`);
      throw error;
    }
  }

  /**
   * Delete the database file (for uninstall cleanup)
   * Should be called after detaching the database
   */
  async deleteDatabase(): Promise<void> {
    const dbPath = this.getDbPath();
    this.logger.info(`Deleting database file: ${dbPath}`);

    try {
      // Make sure database is detached first
      await this.detachDatabase();

      // Delete the database file
      await IOUtils.remove(dbPath, { ignoreAbsent: true });
      this.logger.info('Database file deleted successfully');
    } catch (error: any) {
      this.logger.error(`Failed to delete database file: ${error?.message || error}`);
    }
  }

  /**
   * Get the database file path (for external use)
   */
  getDatabasePath(): string {
    return this.getDbPath();
  }

  /**
   * Bytes that would be reclaimed by VACUUM. Reads the SQLite freelist
   * (pages marked free by DROP/DELETE that the file still holds onto until
   * VACUUM rewrites the database).
   */
  async getReclaimableBytes(): Promise<number> {
    await this.ensureInit();
    try {
      const pageSize = await Zotero.DB.valueQueryAsync(`PRAGMA ${DB_NAME}.page_size`);
      const freelistCount = await Zotero.DB.valueQueryAsync(`PRAGMA ${DB_NAME}.freelist_count`);
      return Number(pageSize) * Number(freelistCount);
    } catch (e: any) {
      this.logger.warn(`getReclaimableBytes failed: ${e?.message || e}`);
      return 0;
    }
  }
}

// Export singleton
export const vectorStoreSQLite = new VectorStoreSQLite();
