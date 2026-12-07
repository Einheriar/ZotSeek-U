export const MAX_INDEX_JOB_ITEMS = 50;
const MAX_QUEUED_JOBS = 4;
const MAX_FINISHED_JOBS = 50;
const FINISHED_JOB_LIFETIME_MS = 24 * 60 * 60 * 1000;
const BUSY_RETRY_MS = 250;

export type IndexJobRequest = { libraryKey: string; itemKeys: string[]; requestId: string };
export type IndexJobReason = { code: string; message: string };
export type IndexJobStatus = 'queued' | 'running' | 'completed' | 'failed' | 'interrupted';
export type IndexJobOutcome = 'indexed' | 'updated' | 'unchanged' | 'skipped' | 'failed' | 'not_processed';
export type IndexJobItemResult = { itemKey: string; outcome: IndexJobOutcome; reason?: IndexJobReason };

export class IndexJobRequestError extends Error {
  constructor(readonly status: number, readonly reason: IndexJobReason) { super(reason.message); }
}

export class IndexJobRunError extends Error {
  constructor(readonly status: 'failed' | 'interrupted', readonly reason: IndexJobReason) { super(reason.message); }
}

export function normalizeIndexJobRequest(body: unknown): IndexJobRequest {
  const invalid = (message: string) => new IndexJobRequestError(400, { code: 'invalid_arguments', message });
  if (!body || typeof body !== 'object' || Array.isArray(body) ||
      Object.keys(body).some(key => !['libraryKey', 'itemKeys', 'requestId'].includes(key))) {
    throw invalid('Expected only libraryKey, itemKeys and requestId in a JSON object.');
  }
  const { libraryKey, itemKeys, requestId } = body as Record<string, unknown>;
  const library = typeof libraryKey === 'string' ? libraryKey.trim() : '';
  if (library !== 'user' && (!/^group:[1-9]\d*$/.test(library) || !Number.isSafeInteger(Number(library.slice(6))))) {
    throw invalid('libraryKey must be user or group:<groupID>.');
  }
  if (!Array.isArray(itemKeys) || itemKeys.length < 1 || itemKeys.length > MAX_INDEX_JOB_ITEMS ||
      itemKeys.some(key => typeof key !== 'string' || !/^[A-Z0-9]{8}$/i.test(key.trim()))) {
    throw invalid(`itemKeys must contain between 1 and ${MAX_INDEX_JOB_ITEMS} eight-character Zotero keys.`);
  }
  if (typeof requestId !== 'string' || !/^[a-zA-Z0-9._:-]{1,128}$/.test(requestId)) {
    throw invalid('requestId must be 1–128 ASCII characters using letters, digits, period, underscore, colon or hyphen.');
  }
  return { libraryKey: library, itemKeys: [...new Set(itemKeys.map(key => key.trim().toUpperCase()))], requestId };
}

export interface IndexJobProgress {
  checkpoint(): void;
  record(result: IndexJobItemResult): void;
}

interface IndexJobEntry {
  jobId: string;
  request: IndexJobRequest;
  config: string;
  status: IndexJobStatus;
  acceptedAt: number;
  startedAt?: number;
  endedAt?: number;
  reason?: IndexJobReason;
  stopReason?: IndexJobReason;
  results: Map<string, IndexJobItemResult>;
}

interface IndexJobQueueDependencies {
  hasLibrary(libraryKey: string): boolean;
  getConfig(): string;
  createId(): string;
  tryAcquire(): symbol | null;
  release(token: symbol): void;
  run(request: IndexJobRequest, token: symbol, progress: IndexJobProgress): Promise<void>;
  now?: () => number;
}

const accessDisabled = { code: 'access_disabled', message: 'AI Agent Access was disabled.' };

function snapshot(job: IndexJobEntry) {
  const items = job.request.itemKeys.flatMap(key => job.results.get(key) ?? []);
  const counts: Record<IndexJobOutcome, number> = { indexed: 0, updated: 0, unchanged: 0, skipped: 0, failed: 0, not_processed: 0 };
  for (const item of items) counts[item.outcome]++;
  return {
    jobId: job.jobId, libraryKey: job.request.libraryKey, status: job.status,
    acceptedAt: new Date(job.acceptedAt).toISOString(),
    startedAt: job.startedAt === undefined ? null : new Date(job.startedAt).toISOString(),
    endedAt: job.endedAt === undefined ? null : new Date(job.endedAt).toISOString(),
    total: job.request.itemKeys.length, processed: items.length - counts.not_processed,
    counts, items, ...(job.reason ? { reason: job.reason } : {}),
  };
}

/** Keep one writer under ZotSeek's existing index lock. Task state is process-local. */
export class IndexJobQueue {
  private enabled = false;
  private readonly jobs = new Map<string, IndexJobEntry>();
  private readonly requests = new Map<string, IndexJobEntry>();
  private readonly pending: IndexJobEntry[] = [];
  private readonly finished: IndexJobEntry[] = [];
  private active: IndexJobEntry | null = null;
  private activeRun: Promise<void> | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private readonly now: () => number;

  constructor(private readonly deps: IndexJobQueueDependencies) { this.now = deps.now ?? Date.now; }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (enabled) return;
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
    if (this.active) this.active.stopReason = accessDisabled;
    for (const job of this.pending.splice(0)) this.finish(job, 'interrupted', accessDisabled);
  }

  waitForIdle(): Promise<void> { return this.activeRun ?? Promise.resolve(); }

  submit(request: IndexJobRequest) {
    if (!this.enabled) throw new IndexJobRequestError(404, accessDisabled);
    this.prune();
    const previous = this.requests.get(request.requestId);
    if (previous) {
      const priorRequest = previous.request;
      if (priorRequest.libraryKey !== request.libraryKey || priorRequest.itemKeys.length !== request.itemKeys.length ||
          priorRequest.itemKeys.some((key, index) => key !== request.itemKeys[index])) {
        throw new IndexJobRequestError(409, { code: 'request_id_conflict', message: 'requestId is already in use for a different list.' });
      }
      return { reused: true, job: snapshot(previous) };
    }
    if (!this.deps.hasLibrary(request.libraryKey)) {
      throw new IndexJobRequestError(404, { code: 'library_not_found', message: 'The requested library is not available in Zotero.' });
    }
    if (this.pending.length >= MAX_QUEUED_JOBS) {
      throw new IndexJobRequestError(429, { code: 'queue_full', message: 'Four index jobs are already waiting. Try again later.' });
    }
    const job: IndexJobEntry = {
      jobId: this.deps.createId(), request, config: this.deps.getConfig(),
      status: 'queued', acceptedAt: this.now(), results: new Map(),
    };
    this.jobs.set(job.jobId, job);
    this.requests.set(request.requestId, job);
    this.pending.push(job);
    this.schedule(0);
    return { reused: false, job: snapshot(job) };
  }

  get(jobId: string) {
    this.prune();
    const job = this.jobs.get(jobId);
    if (!job) throw new IndexJobRequestError(404, { code: 'job_not_found', message: 'The index job is unknown or has expired.' });
    return snapshot(job);
  }

  private schedule(delay: number): void {
    if (!this.enabled || this.active || this.timer !== null || this.pending.length === 0) return;
    this.timer = setTimeout(() => {
      this.timer = null;
      this.startNext();
    }, delay);
  }

  private startNext(): void {
    if (!this.enabled || this.active || this.pending.length === 0) return;
    const token = this.deps.tryAcquire();
    if (!token) {
      this.schedule(BUSY_RETRY_MS);
      return;
    }
    const job = this.pending.shift()!;
    this.active = job;
    job.status = 'running';
    job.startedAt = this.now();
    this.activeRun = this.run(job, token).finally(() => {
      this.activeRun = null;
      this.active = null;
      this.schedule(0);
    });
  }

  private async run(job: IndexJobEntry, token: symbol): Promise<void> {
    const checkpoint = () => {
      if (job.stopReason) throw new IndexJobRunError('interrupted', job.stopReason);
      if (this.deps.getConfig() !== job.config) {
        throw new IndexJobRunError('interrupted', { code: 'configuration_changed', message: 'Index settings changed since this job was accepted.' });
      }
    };
    const requestedKeys = new Set(job.request.itemKeys);
    try {
      checkpoint();
      await this.deps.run(job.request, token, {
        checkpoint,
        record: result => {
          if (requestedKeys.has(result.itemKey) && !job.results.has(result.itemKey)) job.results.set(result.itemKey, result);
        },
      });
      checkpoint();
      if (job.results.size !== requestedKeys.size) {
        throw new IndexJobRunError('failed', { code: 'incomplete_results', message: 'Indexing ended before all item results were available.' });
      }
      this.finish(job, 'completed');
    } catch (error) {
      // The underlying Worker can detect a model change before the next job checkpoint.
      let failure = error;
      try { checkpoint(); } catch (interruption) { failure = interruption; }
      if (failure instanceof IndexJobRunError) this.finish(job, failure.status, failure.reason);
      else this.finish(job, 'failed', { code: 'index_job_failed', message: 'Batch indexing failed. See the Zotero debug log.' });
    } finally {
      this.deps.release(token);
    }
  }

  private finish(job: IndexJobEntry, status: 'completed' | 'failed' | 'interrupted', reason?: IndexJobReason): void {
    job.status = status;
    job.endedAt = this.now();
    job.reason = reason;
    for (const itemKey of job.request.itemKeys) {
      if (!job.results.has(itemKey)) job.results.set(itemKey, { itemKey, outcome: 'not_processed', reason });
    }
    this.finished.push(job);
    this.prune();
  }

  private prune(): void {
    const cutoff = this.now() - FINISHED_JOB_LIFETIME_MS;
    while (this.finished.length > 0 &&
        (this.finished.length > MAX_FINISHED_JOBS || this.finished[0].endedAt! <= cutoff)) {
      const job = this.finished.shift()!;
      this.jobs.delete(job.jobId);
      this.requests.delete(job.request.requestId);
    }
  }
}
