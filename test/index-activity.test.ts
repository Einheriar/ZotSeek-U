import assert from 'node:assert/strict';
import { test } from 'node:test';
import { basename, dirname, join } from 'node:path/posix';
import { readIndexActivity, saveIndexActivity, shouldRecordIndexActivity,
  type IndexActivity } from '../src/core/index-activity';
import { formatIndexActivityScope } from '../src/ui/index-activity-scope';

const root = '/library';
const archive = root + '/zotseek-activity';
const legacy = root + '/zotseek-index-activity.json';
const path = (month: string) => `${archive}/${month}.json`;

function task(id: string, date = '2026-12-01T00:00:00.000Z'): Parameters<typeof saveIndexActivity>[0] {
  return { id, kind: 'update', scope: { type: 'user-library' }, startedAt: date, endedAt: date, paused: false,
    interrupted: false, checked: 2, removed: 0, items: [] };
}

function files() {
  const values = new Map<string, string>();
  const directories = new Set([root]);
  const reads: string[] = [];
  let denied = '';
  Object.assign(globalThis, {
    Zotero: { DataDirectory: { dir: root }, logError: () => {} },
    PathUtils: { join, filename: basename },
    IOUtils: {
      exists: async (name: string) => values.has(name) || directories.has(name),
      makeDirectory: async (name: string) => { directories.add(name); },
      getChildren: async (dir: string) => [...values.keys()].filter(name => dirname(name) === dir),
      readUTF8: async (name: string) => { reads.push(name); return values.get(name); },
      writeUTF8: async (name: string, value: string, options: { tmpPath: string }) => {
        assert.equal(options.tmpPath, name + '.tmp');
        if (denied === name) throw Error('fault injected');
        values.set(name, value);
      },
    },
  });
  return { values, reads, deny: (name: string) => { denied = name; },
    month: (name: string) => JSON.parse(values.get(path(name))!).tasks as IndexActivity[] };
}

test('fresh history creates no folder until first write and only reads enough monthly archives', async () => {
  const fake = files();
  assert.deepEqual(await readIndexActivity(), { tasks: [], partial: false });
  assert.equal(fake.values.size, 0);
  const old = task('old', '2026-11-30T23:59:59Z');
  await saveIndexActivity(old);
  const oldBytes = fake.values.get(path('2026-11'));
  await Promise.all(Array.from({ length: 25 }, (_, i) => saveIndexActivity(task(`current-${i.toString().padStart(2, '0')}`))));
  assert.equal(fake.month('2026-12').length, 25);
  assert.equal(fake.values.get(path('2026-11')), oldBytes);
  fake.reads.length = 0;
  const recent = await readIndexActivity();
  assert.equal(recent.tasks.length, 20);
  assert.equal(recent.tasks[0].id, 'current-24');
  assert.deepEqual(fake.reads, [path('2026-12')]);
});

test('legacy migration is retryable across months and preserves the original history and older schema', async () => {
  const fake = files();
  const older = { ...task('older', '2026-11-30T23:59:59Z'), scope: '您的个人文献库', paused: true };
  const current = { ...task('current'), scope: 'Unidentified scope' };
  const original = JSON.stringify([current, older]);
  fake.values.set(legacy, original);
  fake.deny(path('2026-11'));
  const interrupted = await readIndexActivity();
  assert.equal(interrupted.partial, true);
  assert.deepEqual(interrupted.tasks.map(entry => entry.id), ['current', 'older']);
  assert.equal(fake.month('2026-12').length, 1);
  fake.deny('');
  const recovered = await readIndexActivity();
  assert.equal(recovered.partial, false);
  assert.deepEqual(recovered.tasks, [current, older]);
  assert.equal(fake.month('2026-12').length, 1);
  assert.equal(fake.month('2026-11').length, 1);
  assert.equal(fake.values.get(legacy), original);
  assert.equal(recovered.tasks[0].summary, undefined);
  assert.deepEqual(await readIndexActivity(), recovered);
});

test('new tasks store stable scope data and coexist with existing text-only records in the same month', async () => {
  const fake = files();
  const original = { ...task('old'), scope: '您的个人文献库' };
  fake.values.set(path('2026-12'), JSON.stringify({ version: 1, tasks: [original] }));
  const named = ' 研究合集「学习」 & Project A ';
  await saveIndexActivity({ ...task('named'), scope: { type: 'collection', name: named } });
  await saveIndexActivity({ ...task('new'), scope: { type: 'collections', count: 4 } });
  const bytes = fake.values.get(path('2026-12'));
  const { tasks, partial } = await readIndexActivity();
  assert.equal(partial, false);
  assert.deepEqual(tasks.find(entry => entry.id === 'old'), original);
  assert.deepEqual(tasks.find(entry => entry.id === 'named')?.scopeDetails, { type: 'collection', name: named });
  assert.equal(tasks.find(entry => entry.id === 'named')?.scope, named);
  assert.deepEqual(tasks.find(entry => entry.id === 'new')?.scopeDetails, { type: 'collections', count: 4 });
  assert.equal(tasks.find(entry => entry.id === 'new')?.scope, 'collections');
  assert.equal(fake.values.get(path('2026-12')), bytes);
});

test('activity scopes use the current language and recognize only known legacy labels', () => {
  const english = (key: string, args?: Record<string, string | number>) => {
    if (key === 'indexing-activityScopeUser') return 'My Library';
    if (key === 'indexing-activityScopeAll') return 'All libraries';
    if (key === 'indexing-activityScopeNamedCollection') return 'Collection: ' + args?.name;
    if (key === 'indexing-activityScopeCollections') return 'Selected collections: ' + args?.count;
    if (key === 'indexing-activityScopeItems') return 'Selected items';
    throw new Error(key);
  };
  const chinese = (key: string) => {
    assert.equal(key, 'indexing-activityScopeUser');
    return '我的文献库';
  };
  for (const [text, details] of [
    ['user-library', { type: 'user-library' }],
    ['您的个人文献库', undefined],
    ['Ihre persönliche Bibliothek', undefined],
  ] as const) {
    assert.equal(formatIndexActivityScope(text, details, english), 'My Library');
    assert.equal(formatIndexActivityScope(text, details, chinese), '我的文献库');
  }
  assert.equal(formatIndexActivityScope('всех ваших библиотек (личных и групповых)', undefined, english), 'All libraries');
  assert.equal(formatIndexActivityScope('選択項目の範囲', undefined, english), 'Selected items');
  assert.equal(formatIndexActivityScope('选定的 \u20683\u2069 个合集', undefined, english), 'Selected collections: 3');
  const grouped = new Intl.NumberFormat('fr-FR').format(1234);
  assert.equal(formatIndexActivityScope(`les ${grouped} collections sélectionnées`, undefined, english), 'Selected collections: 1234');
  const name = ' 我的文献库「原名」 & 資料 ';
  assert.equal(formatIndexActivityScope(`「\u2068${name}\u2069」合集`, undefined, english), 'Collection: ' + name);
  assert.equal(formatIndexActivityScope('your personal library', { type: 'collection', name: 'your personal library' }, english),
    'Collection: your personal library');
  for (const text of ['您的文献库', 'your libraries', '「?」合集', '选定的 12.3 个合集', '  Unidentified scope  ']) {
    assert.equal(formatIndexActivityScope(text, undefined, english), text);
  }
  assert.equal(formatIndexActivityScope('your personal library', { type: 'future-scope' }, english), 'your personal library');
  assert.equal(formatIndexActivityScope('Bad scope', { type: 'collections', count: -1 }, english), 'Bad scope');
});

test('bad archives are kept and do not prevent other months from being read or written', async () => {
  const fake = files();
  await saveIndexActivity(task('earlier', '2026-11-30T23:59:59Z'));
  fake.values.set(path('2026-12'), '{broken');
  await assert.rejects(saveIndexActivity(task('will-not-replace')));
  assert.equal(fake.values.get(path('2026-12')), '{broken');
  fake.values.set(legacy, '{broken legacy');
  await saveIndexActivity(task('next-month', '2027-01-01T00:00:00Z'));
  const result = await readIndexActivity();
  assert.equal(result.partial, true);
  assert.deepEqual(result.tasks.map(entry => entry.id), ['next-month', 'earlier']);
  assert.equal(fake.values.get(legacy), '{broken legacy');
});

test('routine no-change startup checks stay out of history while manual checks and meaningful outcomes are recorded', () => {
  const unchanged = { new: 0, updated: 0, failed: 0, unchanged: 8 };
  assert.equal(shouldRecordIndexActivity('startup', unchanged, 0, false, false, false), false);
  assert.equal(shouldRecordIndexActivity('update', unchanged, 0, false, false, false), true);
  assert.equal(shouldRecordIndexActivity('update', unchanged, 0, false, false, true), false);
  assert.equal(shouldRecordIndexActivity('startup', unchanged, 0, true, false, false), true);
  assert.equal(shouldRecordIndexActivity('startup', unchanged, 0, false, true, false), true);
  assert.equal(shouldRecordIndexActivity('startup', unchanged, 1, false, false, false), true);
  assert.equal(shouldRecordIndexActivity('startup', { ...unchanged, failed: 1 }, 0, false, false, false), true);
});

test('large task details are retained while older months are skipped when the window is full', async () => {
  const fake = files();
  const large = task('large', '2026-12-02T00:00:00Z');
  large.items = Array.from({ length: 5000 }, (_, i) => ({
    libraryKey: 'user', itemKey: `title-${i}`, title: `Synthetic title ${i}`, outcome: 'new',
  }));
  large.checked = large.items.length;
  large.summary = { new: 5000, updated: 0, unchanged: 0, failed: 0 };
  await saveIndexActivity(task('old', '2026-10-01T00:00:00Z'));
  await saveIndexActivity(task('middle', '2026-11-01T00:00:00Z'));
  await Promise.all(Array.from({ length: 20 }, (_, i) => saveIndexActivity(task(`small-${i}`))));
  const before = performance.now();
  await saveIndexActivity(large);
  fake.reads.length = 0;
  const recent = await readIndexActivity();
  assert.equal(recent.tasks[0].items.length, 5000);
  assert.equal(recent.tasks.length, 20);
  assert.deepEqual(fake.reads, [path('2026-12')]);
  assert.equal(fake.month('2026-12').length, 21);
  assert.equal(fake.month('2026-11').length, 1);
  console.log(`Large monthly archive fixture: 5,000 item records, ${(performance.now() - before).toFixed(1)} ms in memory`);
});
