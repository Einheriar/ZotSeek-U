import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { test } from 'node:test';
import { IndexJobQueue, IndexJobRequestError, normalizeIndexJobRequest, type IndexJobProgress } from '../src/core/index-job-queue';

const request = (requestId: string, itemKeys = ['ABCD1234'], libraryKey = 'user') =>
  normalizeIndexJobRequest({ libraryKey, itemKeys, requestId });
const rejectsWith = (code: string) => (error: unknown) => error instanceof IndexJobRequestError && error.reason.code === code;

async function eventually(check: () => boolean) {
  for (let attempts = 0; attempts < 150; attempts++) {
    if (check()) return;
    await delay(10);
  }
  assert.fail('Expected the queued operation to advance.');
}

function fixture(run: (id: string, progress: IndexJobProgress) => Promise<void>) {
  const state = { held: false, config: 'original', now: Date.now(), acquisitions: 0 };
  let id = 0;
  const queue = new IndexJobQueue({
    hasLibrary: libraryKey => libraryKey === 'user', getConfig: () => state.config, createId: () => `job-${++id}`,
    tryAcquire: () => {
      if (state.held) return null;
      state.held = true;
      state.acquisitions++;
      return Symbol('lock');
    },
    release: () => { state.held = false; },
    now: () => state.now,
    run: (queuedRequest, _token, progress) => run(queuedRequest.requestId, progress),
  });
  queue.setEnabled(true);
  return { queue, state };
}

test('index job request bounds apply before normalization or deduplication', () => {
  assert.deepEqual(request('script-1', [' abcd1234 ', 'ABCD1234', 'bbbb1111']).itemKeys, ['ABCD1234', 'BBBB1111']);
  assert.throws(() => request('script-1', Array(51).fill('ABCD1234')), rejectsWith('invalid_arguments'));
  assert.throws(() => request('script-1', []), rejectsWith('invalid_arguments'));
  assert.throws(() => request('bad value'), rejectsWith('invalid_arguments'));
  assert.throws(() => normalizeIndexJobRequest({ ...request('test'), force: false }), rejectsWith('invalid_arguments'));
});

test('index job queue waits on the shared lock and deduplicates even at capacity, then runs FIFO', async t => {
  const started: string[] = [];
  const { queue, state } = fixture(async (id, progress) => {
    started.push(id);
    progress.record({ itemKey: 'ABCD1234', outcome: 'unchanged' });
  });
  t.after(() => queue.setEnabled(false));
  state.held = true;
  const ids = ['one', 'two', 'three', 'four'].map(id => queue.submit(request(id)).job.jobId);
  assert.throws(() => queue.submit(request('full')), rejectsWith('queue_full'));
  assert.throws(() => queue.submit(request('other-library', ['ABCD1234'], 'group:2')), rejectsWith('library_not_found'));
  assert.throws(() => queue.submit(request('one', ['BBBB1111'])), rejectsWith('request_id_conflict'));
  assert.equal(queue.submit(request('one')).job.jobId, ids[0]);
  assert.equal(queue.get(ids[0]).status, 'queued');
  state.held = false;
  await eventually(() => queue.get(ids[3]).status === 'completed');
  assert.deepEqual(started, ['one', 'two', 'three', 'four']);
  assert.equal(state.acquisitions, 4);
  assert.equal(state.held, false);
  state.now += 24 * 60 * 60 * 1000;
  assert.throws(() => queue.get(ids[0]), rejectsWith('job_not_found'));
  assert.notEqual(queue.submit(request('one')).job.jobId, ids[0]);
});

test('turning access off stops queued and running jobs, including when it is immediately reenabled', async t => {
  let release!: () => void;
  const paused = new Promise<void>(resolve => { release = resolve; });
  const { queue } = fixture(async (_, progress) => {
    progress.record({ itemKey: 'ABCD1234', outcome: 'indexed' });
    await paused;
    throw new Error('Worker ended before reaching the next checkpoint.');
  });
  t.after(() => { queue.setEnabled(false); release(); });
  const a = queue.submit(request('first', ['ABCD1234', 'BBBB1111'])).job.jobId;
  await eventually(() => queue.get(a).processed === 1);
  const b = queue.submit(request('second')).job.jobId;
  queue.setEnabled(false);
  queue.setEnabled(true);
  release();
  await queue.waitForIdle();
  assert.equal(queue.get(b).status, 'interrupted');
  assert.equal(queue.get(a).status, 'interrupted');
  assert.deepEqual(queue.get(a).items.map(item => item.outcome), ['indexed', 'not_processed']);
  assert.equal(queue.get(a).reason?.code, 'access_disabled');
});

test('a job accepted before an index setting change is interrupted before execution', async t => {
  const { queue, state } = fixture(async () => assert.fail('No work should start with changed settings.'));
  t.after(() => queue.setEnabled(false));
  const job = queue.submit(request('original-settings')).job;
  state.config = 'new-config';
  await eventually(() => queue.get(job.jobId).status === 'interrupted');
  assert.equal(queue.get(job.jobId).reason?.code, 'configuration_changed');
  assert.equal(queue.get(job.jobId).counts.not_processed, 1);
  assert.equal(state.held, false);
});
