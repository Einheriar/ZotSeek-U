import { parseIndexConfigFingerprint } from './index-freshness';

/** A per-item version takes precedence over the model's legacy marker. */
export function getIndexedChunkStrategy(
  configFingerprint: string | undefined,
  modelVersion: number | undefined,
): number | undefined {
  const fingerprint = configFingerprint ? parseIndexConfigFingerprint(configFingerprint) : null;
  return fingerprint?.chunkStrategyVersion ?? modelVersion;
}

/** An unknown PDF source may have contained manual OCR. Keep it unless the replacement covers its text. */
export function preservesIndexedPdfText(previous: string[], replacement: string[]): boolean {
  const normalize = (text: string) => text.normalize('NFKC').replace(/[\s\u00ad]+/gu, '');
  const replacementText = replacement.map(normalize).join('');
  return replacementText.length > 0 && previous.every(chunk => {
    const text = normalize(chunk);
    if (replacementText.includes(text)) return true;
    // Short spans can survive a new chunk boundary with overlapping context.
    return Array.from(text.matchAll(/.{1,32}/gu), match => match[0])
      .every(part => replacementText.includes(part));
  });
}
