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
export type IndexActivityItem = StableIdentity & IndexItemAttempt & { title: string };
export type IndexActivityKind = 'update' | 'rebuild' | 'startup' | 'strategy';
export type IndexActivity = {
  id: string;
  kind: IndexActivityKind;
  scope: string;
  startedAt: string;
  endedAt: string;
  paused: boolean;
  interrupted: boolean;
  checked: number;
  removed: number;
  items: IndexActivityItem[];
};

const FILE_NAME = 'zotseek-index-activity.json';
const RETAINED_TASKS = 20;
let nextID = 0;
let writeQueue = Promise.resolve();

export function createIndexActivityID(): string {
  return Date.now().toString(36) + '-' + (++nextID).toString(36);
}

function logPath(): string {
  return PathUtils.join(getZotero().DataDirectory.dir, FILE_NAME);
}

export async function readIndexActivity(): Promise<IndexActivity[]> {
  const path = logPath();
  if (!await IOUtils.exists(path)) return [];
  const data: unknown = JSON.parse(await IOUtils.readUTF8(path));
  return Array.isArray(data) ? data.slice(0, RETAINED_TASKS) : [];
}

export function saveIndexActivity(task: IndexActivity): Promise<void> {
  const appending = writeQueue.then(async () => {
    const previous = await readIndexActivity();
    const path = logPath();
    const tasks = [task, ...previous.filter(entry => entry.id !== task.id)].slice(0, RETAINED_TASKS);
    await IOUtils.writeUTF8(path, JSON.stringify(tasks), { tmpPath: path + '.tmp' });
  });
  writeQueue = appending.catch(() => undefined);
  return appending;
}
