/**
 * Optional recorded or neural speech assets. A manifest maps a transmission id to one
 * audio URL per transcript line. Missing entries mean "use speechSynthesis". Pure: no I/O.
 */
export type SpeechManifest = Readonly<Record<string, ReadonlyArray<string | null | undefined>>>;

const SAFE_URL = /^(\/(?!\/)|\.\/|https?:\/\/)\S+$/;

/** Returns one URL (or undefined) per transcript line. Unsafe or empty entries become undefined. */
export function resolveSpeechAssets(
  manifest: SpeechManifest,
  transmissionId: string,
  lineCount: number,
): Array<string | undefined> {
  const entry = Object.prototype.hasOwnProperty.call(manifest, transmissionId) ? manifest[transmissionId] : undefined;
  return Array.from({ length: lineCount }, (_, i) => {
    const url = entry?.[i];
    return typeof url === 'string' && SAFE_URL.test(url) ? url : undefined;
  });
}

export function hasSpeechAssets(urls: ReadonlyArray<string | undefined>): boolean {
  return urls.some((u) => u !== undefined);
}
