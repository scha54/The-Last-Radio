import { describe, expect, it } from 'vitest';
import { speechManifest } from '../data/speechAssets';
import { hasSpeechAssets, resolveSpeechAssets } from './speechAssets';

describe('resolveSpeechAssets', () => {
  it('returns no assets for an empty manifest', () => {
    const urls = resolveSpeechAssets({}, 'tx', 3);
    expect(urls).toEqual([undefined, undefined, undefined]);
    expect(hasSpeechAssets(urls)).toBe(false);
  });

  it('maps per-line urls and leaves gaps for fallback', () => {
    const urls = resolveSpeechAssets({ tx: ['/speech/tx/0.ogg', null] }, 'tx', 3);
    expect(urls).toEqual(['/speech/tx/0.ogg', undefined, undefined]);
    expect(hasSpeechAssets(urls)).toBe(true);
  });

  it('rejects unsafe urls and prototype keys', () => {
    expect(resolveSpeechAssets({ tx: ['javascript:alert(1)', '//evil.test/a.ogg', ''] }, 'tx', 3)).toEqual([
      undefined,
      undefined,
      undefined,
    ]);
    expect(resolveSpeechAssets({}, 'toString', 1)).toEqual([undefined]);
  });

  it('ships with an empty manifest', () => {
    expect(Object.keys(speechManifest)).toHaveLength(0);
  });
});
