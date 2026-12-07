import { getModelConfigurationRevision, reserveModelIndexCleanup } from './model-index-guard';
import { trackSearch } from './search-activity';

export interface ModelIndexCounts {
  items: number;
  chunks: number;
  storedEmbeddingBytes: number;
}

export interface ModelIndexRecord extends ModelIndexCounts {
  modelId: string;
  libraryKey: string;
}

export interface ModelIndexSnapshot {
  databaseId: string;
  revision: string;
  records: ModelIndexRecord[];
}

type CleanupRequest = { action: 'preview'; modelId: string }
  | { action: 'execute'; modelId: string; confirmationToken: string };

export class ModelIndexCleanupError extends Error {
  constructor(readonly status: number, readonly code: string, message: string) {
    super(message);
  }
}

export function parseModelIndexCleanupRequest(value: unknown): CleanupRequest {
  const invalid = () => new ModelIndexCleanupError(400, 'invalid_arguments',
    'Use a complete modelId with action preview, or action execute and its confirmationToken.');
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw invalid();
  const { action, modelId, confirmationToken } = value as Record<string, unknown>;
  if ((action !== 'preview' && action !== 'execute') || typeof modelId !== 'string' ||
      !modelId || modelId !== modelId.trim() || /[\u0000-\u001f*?]/.test(modelId) || modelId.length > 512) throw invalid();
  const allowed = action === 'preview' ? ['action', 'modelId'] : ['action', 'modelId', 'confirmationToken'];
  if (Object.keys(value).some(key => !allowed.includes(key))) throw invalid();
  if (action === 'preview') return { action, modelId };
  if (typeof confirmationToken !== 'string' || !/^[a-z0-9-]{1,128}$/i.test(confirmationToken)) throw invalid();
  return { action, modelId, confirmationToken };
}

interface ModelIndexCleanupDependencies {
  activeModelId: () => string | null;
  list: () => Promise<ModelIndexRecord[]>;
  snapshot: (modelId: string) => Promise<ModelIndexSnapshot>;
  remove: (modelId: string, verifySnapshot: (snapshot: ModelIndexSnapshot) => void,
    beforeCommit: () => void) => Promise<number>;
  tryAcquireIndex: () => symbol | null;
  releaseIndex: (token: symbol) => void;
  createToken: () => string;
  now?: () => number;
}

interface Confirmation {
  modelId: string;
  activeModelId: string;
  modelRevision: number;
  snapshot: ModelIndexSnapshot;
  expiresAt: number;
}

const CONFIRMATION_MS = 10 * 60 * 1000;
const MAX_CONFIRMATIONS = 32;

function summarize(records: ModelIndexRecord[]): ModelIndexCounts {
  const total = { items: 0, chunks: 0, storedEmbeddingBytes: 0 };
  for (const record of records) {
    total.items += record.items;
    total.chunks += record.chunks;
    total.storedEmbeddingBytes += record.storedEmbeddingBytes;
  }
  return total;
}

export class ModelIndexCleanup {
  private enabled = false;
  private accessRevision = 0;
  private readonly confirmations = new Map<string, Confirmation>();

  constructor(private readonly deps: ModelIndexCleanupDependencies) {}

  setEnabled(enabled: boolean): void {
    if (enabled === this.enabled) return;
    this.enabled = enabled;
    this.accessRevision++;
    this.confirmations.clear();
  }

  async list() {
    const records = await trackSearch(() => this.deps.list());
    const activeModelId = this.deps.activeModelId();
    const partitions = new Map<string, ModelIndexRecord[]>();
    for (const record of records) {
      const partition = partitions.get(record.modelId) ?? [];
      partition.push(record);
      partitions.set(record.modelId, partition);
    }
    if (activeModelId && !partitions.has(activeModelId)) partitions.set(activeModelId, []);
    const models = [...partitions.keys()].sort().map(modelId => ({
      modelId, isActive: modelId === activeModelId,
      canCleanup: activeModelId !== null && modelId !== activeModelId,
      ...summarize(partitions.get(modelId)!),
    }));
    return { outcome: 'listed', activeModelId, models };
  }

  async run(request: CleanupRequest) {
    return request.action === 'preview' ? this.preview(request.modelId)
      : this.execute(request.modelId, request.confirmationToken);
  }

  private now(): number { return this.deps.now?.() ?? Date.now(); }

  private checkTarget(modelId: string): string {
    const active = this.deps.activeModelId();
    if (modelId === active) throw new ModelIndexCleanupError(409, 'active_model',
      'The currently active model index is protected.');
    if (!active) throw new ModelIndexCleanupError(409, 'active_model_unresolved',
      'The active model could not be resolved.');
    return active;
  }

  private requireEnabled(revision: number): void {
    if (!this.enabled || revision !== this.accessRevision) {
      throw new ModelIndexCleanupError(403, 'access_disabled', 'AI Agent Access is disabled or has changed.');
    }
  }

  private stale(): never {
    throw new ModelIndexCleanupError(409, 'preview_stale', 'The index or model configuration changed. Preview again.');
  }

  async preview(modelId: string) {
    const accessRevision = this.accessRevision;
    this.requireEnabled(accessRevision);
    const activeModelId = this.checkTarget(modelId);
    const modelRevision = getModelConfigurationRevision();
    const snapshot = await trackSearch(() => this.deps.snapshot(modelId));
    this.requireEnabled(accessRevision);
    if (this.checkTarget(modelId) !== activeModelId || modelRevision !== getModelConfigurationRevision()) this.stale();
    if (!snapshot.records.length) throw new ModelIndexCleanupError(404, 'model_index_not_found',
      'No stored index records exist for this modelId.');
    const now = this.now();
    for (const [token, confirmation] of this.confirmations) {
      if (confirmation.expiresAt <= now || confirmation.modelRevision !== modelRevision) this.confirmations.delete(token);
    }
    if (this.confirmations.size >= MAX_CONFIRMATIONS) this.confirmations.delete(this.confirmations.keys().next().value!);
    const confirmationToken = this.deps.createToken();
    const expiresAt = now + CONFIRMATION_MS;
    this.confirmations.set(confirmationToken, { modelId, activeModelId, modelRevision, snapshot, expiresAt });
    return { outcome: 'preview', modelId, ...summarize(snapshot.records),
      libraries: snapshot.records.map(record => record.libraryKey), confirmationToken, expiresAt: new Date(expiresAt).toISOString() };
  }

  async execute(modelId: string, confirmationToken: string) {
    const accessRevision = this.accessRevision;
    const verify = () => {
      this.requireEnabled(accessRevision);
      const activeModelId = this.checkTarget(modelId);
      const confirmation = this.confirmations.get(confirmationToken);
      if (!confirmation || confirmation.modelId !== modelId || confirmation.expiresAt <= this.now()) {
        throw new ModelIndexCleanupError(409, 'confirmation_required', 'Use a valid confirmation token from preview for this model.');
      }
      if (confirmation.activeModelId !== activeModelId || confirmation.modelRevision !== getModelConfigurationRevision()) this.stale();
      return confirmation;
    };
    const confirmation = verify();
    const indexLock = this.deps.tryAcquireIndex();
    if (!indexLock) throw new ModelIndexCleanupError(409, 'busy', 'An index operation is in progress.');
    try {
      const releaseModel = reserveModelIndexCleanup();
      if (!releaseModel) throw new ModelIndexCleanupError(409, 'busy', 'Model index maintenance is in progress.');
      try {
        const deletedChunks = await trackSearch(() => this.deps.remove(modelId, snapshot => {
          verify();
          const expected = confirmation.snapshot;
          if (snapshot.databaseId !== expected.databaseId || snapshot.revision !== expected.revision ||
              JSON.stringify(snapshot.records) !== JSON.stringify(expected.records)) this.stale();
        }, verify));
        this.confirmations.delete(confirmationToken);
        return { outcome: 'deleted', modelId, deletedChunks,
          libraries: confirmation.snapshot.records.map(record => record.libraryKey) };
      } finally {
        releaseModel();
      }
    } finally {
      this.deps.releaseIndex(indexLock);
    }
  }
}
