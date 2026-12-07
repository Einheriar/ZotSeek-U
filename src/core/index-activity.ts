import { getZotero } from '../utils/zotero-helper';
import type { StableIdentity } from './identity-resolver';

declare const IOUtils: any;
declare const PathUtils: any;

export type IndexFailureReason = 'no-text' | 'embedding' | 'storage' | 'preserved' | 'other';
export type IndexItemAttempt = {
  reason?: IndexFailureReason;
  truncated?: boolean;
  adjustableLimit?: boolean;
};
export type IndexActivityItem = StableIdentity & IndexItemAttempt & { title: string; outcome?: 'new' | 'updated' };
export type IndexActivityKind = 'update' | 'rebuild' | 'startup' | 'strategy';
export type IndexActivitySummary = { new: number; updated: number; unchanged: number; failed: number };
export type IndexActivityScope =
  | { type: 'user-library' | 'all-libraries' | 'library' | 'items' }
  | { type: 'collection'; name?: string }
  | { type: 'collections'; count: number };
export type IndexActivity = {
  id: string;
  kind: IndexActivityKind;
  scope: string;
  scopeDetails?: unknown;
  startedAt: string;
  endedAt: string;
  paused: boolean;
  interrupted: boolean;
  checked: number;
  removed: number;
  items: IndexActivityItem[];
  summary?: IndexActivitySummary;
};
type NewIndexActivity = Omit<IndexActivity, 'scope' | 'scopeDetails'> & { scope: IndexActivityScope };

const LEGACY_FILE = 'zotseek-index-activity.json';
const ARCHIVE = 'zotseek-activity';
const MIGRATION_MARKER = 'legacy-imported.json';
const DISPLAY_LIMIT = 20;
const MONTH_FILE = /^\d{4}-(?:0[1-9]|1[0-2])\.json$/;
const kinds: readonly string[] = ['update', 'rebuild', 'startup', 'strategy'];
const reasons: readonly string[] = ['no-text', 'embedding', 'storage', 'preserved', 'other'];
let nextID = 0;
let writeQueue = Promise.resolve();

export function createIndexActivityID(): string {
  return Date.now().toString(36) + '-' + (++nextID).toString(36);
}

function archivePath(): string {
  return PathUtils.join(getZotero().DataDirectory.dir, ARCHIVE);
}

function serialize<T>(operation: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(operation);
  writeQueue = next.then(() => undefined, () => undefined);
  return next;
}

function count(value: unknown): boolean {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function validItem(item: any): boolean {
  return !!item && typeof item.title === 'string' && typeof item.libraryKey === 'string' &&
    typeof item.itemKey === 'string' && (item.reason === undefined || reasons.includes(item.reason)) &&
    (item.outcome === undefined || item.outcome === 'new' || item.outcome === 'updated');
}

function validTask(task: any): task is IndexActivity {
  return !!task && typeof task.id === 'string' && task.id.length > 0 && kinds.includes(task.kind) &&
    typeof task.scope === 'string' && typeof task.startedAt === 'string' && Number.isFinite(Date.parse(task.startedAt)) &&
    typeof task.endedAt === 'string' && Number.isFinite(Date.parse(task.endedAt)) &&
    typeof task.paused === 'boolean' && (task.interrupted === undefined || typeof task.interrupted === 'boolean') &&
    count(task.checked) && count(task.removed) && Array.isArray(task.items) && task.items.every(validItem) &&
    (task.summary === undefined || !!task.summary && ['new', 'updated', 'unchanged', 'failed'].every(key => count(task.summary[key])));
}

function monthFile(task: IndexActivity): string {
  const name = new Date(task.endedAt).toISOString().slice(0, 7) + '.json';
  if (!MONTH_FILE.test(name)) throw new Error('Invalid activity month');
  return name;
}

function newestFirst(a: IndexActivity, b: IndexActivity): number {
  return Date.parse(b.endedAt) - Date.parse(a.endedAt) || b.id.localeCompare(a.id);
}

async function readMonth(dir: string, name: string): Promise<IndexActivity[]> {
  const path = PathUtils.join(dir, name);
  if (!await IOUtils.exists(path)) return [];
  const data: unknown = JSON.parse(await IOUtils.readUTF8(path));
  if (!data || typeof data !== 'object' || !('version' in data) || data.version !== 1 ||
      !('tasks' in data) || !Array.isArray(data.tasks) || !data.tasks.every(task => validTask(task) && monthFile(task) === name)) {
    throw new Error(`Invalid activity archive: ${name}`);
  }
  return data.tasks;
}

async function writeJSON(path: string, data: unknown): Promise<void> {
  await IOUtils.writeUTF8(path, JSON.stringify(data), { tmpPath: path + '.tmp' });
}

async function mergeMonth(dir: string, name: string, tasks: IndexActivity[]): Promise<void> {
  const previous = await readMonth(dir, name);
  const byID = new Map(previous.map(task => [task.id, task]));
  if (tasks.every(task => byID.has(task.id))) return;
  for (const task of tasks) if (!byID.has(task.id)) byID.set(task.id, task);
  await writeJSON(PathUtils.join(dir, name), { version: 1, tasks: [...byID.values()].sort(newestFirst) });
}

async function migrateLegacy(dir: string): Promise<{ fallback: IndexActivity[]; partial: boolean }> {
  const legacy = PathUtils.join(getZotero().DataDirectory.dir, LEGACY_FILE);
  const marker = PathUtils.join(dir, MIGRATION_MARKER);
  let fallback: IndexActivity[] = [];
  try {
    if (!await IOUtils.exists(legacy) || await IOUtils.exists(marker)) return { fallback, partial: false };
    const records: unknown = JSON.parse(await IOUtils.readUTF8(legacy));
    if (!Array.isArray(records)) throw new Error('Invalid legacy activity history');
    fallback = records.filter(validTask);
    const buckets = new Map<string, IndexActivity[]>();
    for (const task of fallback) {
      const name = monthFile(task);
      const tasks = buckets.get(name) ?? [];
      tasks.push(task);
      buckets.set(name, tasks);
    }
    if (!records.length) return { fallback, partial: false };
    await IOUtils.makeDirectory(dir, { ignoreExisting: true });
    let partial = fallback.length !== records.length;
    for (const [name, tasks] of buckets) {
      try {
        await mergeMonth(dir, name, tasks);
      } catch (error) {
        getZotero()?.logError?.(error);
        partial = true;
      }
    }
    if (partial) return { fallback, partial };
    await writeJSON(marker, { version: 1 });
    return { fallback: [], partial: false };
  } catch (error) {
    getZotero()?.logError?.(error);
    return { fallback, partial: true };
  }
}

export function readIndexActivity(): Promise<{ tasks: IndexActivity[]; partial: boolean }> {
  return serialize(async () => {
    const dir = archivePath();
    const migration = await migrateLegacy(dir);
    let partial = migration.partial;
    const byID = new Map<string, IndexActivity>(migration.fallback.map(task => [task.id, task]));
    if (await IOUtils.exists(dir)) {
      const names: string[] = (await IOUtils.getChildren(dir)).map((path: string) => PathUtils.filename(path));
      for (const name of names.filter(name => MONTH_FILE.test(name)).sort().reverse()) {
        try {
          for (const task of await readMonth(dir, name)) byID.set(task.id, task);
          const recent = [...byID.values()].sort(newestFirst);
          if (recent.length >= DISPLAY_LIMIT && monthFile(recent[DISPLAY_LIMIT - 1]) >= name) break;
        } catch (error) {
          getZotero()?.logError?.(error);
          partial = true;
        }
      }
    }
    return { tasks: [...byID.values()].sort(newestFirst).slice(0, DISPLAY_LIMIT), partial };
  });
}

export function saveIndexActivity(task: NewIndexActivity): Promise<void> {
  return serialize(async () => {
    const dir = archivePath();
    await migrateLegacy(dir);
    await IOUtils.makeDirectory(dir, { ignoreExisting: true });
    // Keep the legacy string field readable by older versions of the plugin.
    const scope = task.scope.type === 'collection' && task.scope.name ? task.scope.name : task.scope.type;
    const record: IndexActivity = { ...task, scope, scopeDetails: task.scope };
    await mergeMonth(dir, monthFile(record), [record]);
  });
}

export function shouldRecordIndexActivity(kind: IndexActivityKind, summary: IndexActivitySummary,
  removed: number, paused: boolean, interrupted: boolean, skipped: boolean): boolean {
  const hadOutcome = paused || interrupted || summary.new + summary.updated + summary.failed + removed > 0;
  return hadOutcome || (kind !== 'startup' && !skipped);
}
