import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isSearchActivityBusy, trackSearch, tryIdleCompaction } from '../src/core/search-activity';

function deferred() {
  let resolve!: () => void;
  const promise = new Promise<void>(done => { resolve = done; });
  return { promise, resolve };
}

test('idle compaction waits for all active searches, including a failed one', async () => {
  const first = deferred();
  const second = deferred();
  const good = trackSearch(() => first.promise);
  const bad = trackSearch(async () => { await second.promise; throw new Error('search failed'); });
  const rejected = assert.rejects(bad, /search failed/);
  assert.equal(isSearchActivityBusy(), true);
  assert.equal(tryIdleCompaction(async () => assert.fail('would detach an active search')), undefined);
  first.resolve();
  await good;
  assert.equal(isSearchActivityBusy(), true);
  second.resolve();
  await rejected;
  assert.equal(isSearchActivityBusy(), false);
  assert.equal(await tryIdleCompaction(async () => 'done'), 'done');
});

test('searches arriving after compaction is reserved can proceed once it ends', async () => {
  const release = deferred();
  const compacting = tryIdleCompaction(async () => { await release.promise; throw new Error('compaction failed'); });
  assert.ok(compacting);
  const rejected = assert.rejects(compacting, /compaction failed/);
  const order: string[] = [];
  const search = trackSearch(async () => { order.push('search'); return 42; });
  await Promise.resolve();
  assert.deepEqual(order, []);
  assert.equal(tryIdleCompaction(async () => assert.fail('would overlap compaction')), undefined);
  release.resolve();
  await rejected;
  assert.equal(await search, 42);
  assert.deepEqual(order, ['search']);
  assert.equal(isSearchActivityBusy(), false);
});
