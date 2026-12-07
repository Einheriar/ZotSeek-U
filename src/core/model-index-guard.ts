let cleanup: Promise<void> | undefined;
let configurationRevision = 0;

export function getModelConfigurationRevision(): number {
  return configurationRevision;
}

/** The callback commits preferences synchronously. Network and UI work stay outside. */
export async function commitModelConfiguration<T>(commit: () => T): Promise<T> {
  while (cleanup) await cleanup;
  const result = commit();
  configurationRevision++;
  return result;
}

export function reserveModelIndexCleanup(): (() => void) | undefined {
  if (cleanup) return undefined;
  let release!: () => void;
  cleanup = new Promise<void>(resolve => { release = resolve; });
  return () => {
    cleanup = undefined;
    release();
  };
}
