import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ModelIndexCleanup, ModelIndexCleanupError, parseModelIndexCleanupRequest,
  type ModelIndexRecord } from '../src/core/model-index-cleanup';
import { commitModelConfiguration } from '../src/core/model-index-guard';

const oldId = 'cloud:retired:embedding:1024';
const activeId = 'multilingual-e5-base';

function fixture() {
  let active: string | null = activeId;
  let time = 0;
  let revision = 0;
  let sequence = 0;
  let busy = false;
  let pause: () => Promise<void> = async () => {};
  const history: string[] = [];
  const records: ModelIndexRecord[] = [{ modelId: oldId, libraryKey: 'user', items: 1, chunks: 2, storedEmbeddingBytes: 680 }];
  const snapshot = async (modelId: string) => ({ databaseId: 'db', revision: String(revision),
    records: records.filter(record => record.modelId === modelId) });
  const cleanup = new ModelIndexCleanup({
    activeModelId: () => active, list: async () => [...records], snapshot,
    remove: async (modelId, verify, beforeCommit) => {
      verify(await snapshot(modelId));
      history.push('checked');
      await pause();
      beforeCommit();
      history.push('commit');
      revision++;
      return records.shift()!.chunks;
    },
    tryAcquireIndex: () => {
      if (busy) return null;
      busy = true;
      return Symbol();
    },
    releaseIndex: () => { busy = false; },
    now: () => time,
    createToken: () => `test-${++sequence}`,
  });
  cleanup.setEnabled(true);
  return { cleanup, history,
    preview: () => cleanup.preview(oldId),
    execute: (confirmationToken: string) => cleanup.execute(oldId, confirmationToken),
    switchModel: (modelId: string | null) => commitModelConfiguration(() => { active = modelId; history.push('switch'); }),
    rewrite: () => { revision++; },
    age: () => { time += 600001; },
    busy: (value: boolean) => { busy = value; },
    pause: (gate: () => Promise<void>) => { pause = gate; },
  };
}

const reason = (code: string) => (error: unknown) => error instanceof ModelIndexCleanupError && error.code === code;

test('requires an exact model and explicit action; includes an active partition with zero chunks', async () => {
  const f = fixture();
  for (const invalid of [null, { modelId: oldId }, { action: 'preview', modelId: '*' },
    { action: 'preview', modelId: oldId, force: true }, { action: 'execute', modelId: oldId }]) {
    assert.throws(() => parseModelIndexCleanupRequest(invalid), reason('invalid_arguments'));
  }
  const { models } = await f.cleanup.list();
  assert.deepEqual(models.find(model => model.modelId === activeId), {
    modelId: activeId, isActive: true, canCleanup: false, items: 0, chunks: 0, storedEmbeddingBytes: 0,
  });
  await assert.rejects(f.cleanup.run({ action: 'preview', modelId: activeId }), reason('active_model'));
  const preview = await f.preview();
  await f.switchModel(oldId);
  await assert.rejects(f.execute(preview.confirmationToken!), reason('active_model'));
  await f.switchModel(activeId);
  await assert.rejects(f.execute(preview.confirmationToken!), reason('preview_stale'));
  await f.switchModel(null);
  await assert.rejects(f.preview(), reason('active_model_unresolved'));
  assert.equal(f.history.includes('commit'), false);
});

test('rejects changed snapshots, expiry and access changes without writes', async () => {
  const f = fixture();
  const first = await f.preview();
  f.rewrite();
  await assert.rejects(f.execute(first.confirmationToken!), reason('preview_stale'));
  const second = await f.preview();
  f.age();
  await assert.rejects(f.execute(second.confirmationToken!), reason('confirmation_required'));
  const third = await f.preview();
  f.cleanup.setEnabled(false);
  f.cleanup.setEnabled(true);
  await assert.rejects(f.execute(third.confirmationToken!), reason('confirmation_required'));
  assert.deepEqual(f.history, []);
});

test('busy requests retain the token, deletion is exclusive and model commits wait', async () => {
  const f = fixture();
  const { confirmationToken } = await f.preview();
  f.busy(true);
  await assert.rejects(f.execute(confirmationToken!), reason('busy'));
  f.busy(false);
  let release!: () => void;
  let arrived!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  const reached = new Promise<void>(resolve => { arrived = resolve; });
  f.pause(() => { arrived(); return gate; });
  const deletion = f.execute(confirmationToken!);
  await reached;
  await assert.rejects(f.execute(confirmationToken!), reason('busy'));
  const switching = f.switchModel(oldId);
  assert.deepEqual(f.history, ['checked']);
  release();
  const result = await deletion;
  await switching;
  assert.equal(result.deletedChunks, 2);
  await f.switchModel(activeId);
  await assert.rejects(f.execute(confirmationToken!), reason('confirmation_required'));
  assert.deepEqual(f.history, ['checked', 'commit', 'switch', 'switch']);
});
