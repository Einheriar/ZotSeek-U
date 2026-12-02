let activeSearches = 0;
let idleCompaction: Promise<unknown> | undefined;

/** Keep the index attached throughout a search, including result hydration. */
export async function trackSearch<T>(search: () => Promise<T>): Promise<T> {
  while (idleCompaction) {
    // The compaction caller reports its own error. A waiting search can retry
    // its normal store initialization once the exclusive operation ends.
    await idleCompaction.catch(() => undefined);
  }
  activeSearches++;
  try {
    return await search();
  } finally {
    activeSearches--;
  }
}

export function isSearchActivityBusy(): boolean {
  return activeSearches > 0 || idleCompaction !== undefined;
}

export function tryIdleCompaction<T>(compact: () => Promise<T>): Promise<T> | undefined {
  if (isSearchActivityBusy()) return undefined;
  // Set the reservation before entering code that detaches the index.
  const pending = Promise.resolve().then(compact).finally(() => { idleCompaction = undefined; });
  idleCompaction = pending;
  return pending;
}
