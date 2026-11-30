import { describe, expect, it } from 'vitest';
import { defaultProgress, loadProgress, memoryStore, saveProgress, STORAGE_KEY } from './persistence';

describe('persistence', () => {
  it('round-trips progress', () => {
    const store = memoryStore();
    const p = { ...defaultProgress(), discovered: { 't-lantern': '2024-01-01T00:00:00.000Z' }, solved: ['t-lantern'], lastFrequency: 7.125, volume: 0.3 };
    saveProgress(store, p);
    expect(loadProgress(store)).toEqual(p);
  });
  it('falls back to defaults on corrupt or foreign data', () => {
    const store = memoryStore();
    store.setItem(STORAGE_KEY, '{not json');
    expect(loadProgress(store)).toEqual(defaultProgress());
    store.setItem(STORAGE_KEY, JSON.stringify({ version: 99 }));
    expect(loadProgress(store)).toEqual(defaultProgress());
  });
  it('sanitises out-of-range and wrongly typed fields', () => {
    const store = memoryStore();
    store.setItem(STORAGE_KEY, JSON.stringify({ version: 1, discovered: { a: 1, b: 'x' }, solved: ['ok', 3], lastFrequency: 999, volume: -2 }));
    const p = loadProgress(store);
    expect(p.discovered).toEqual({ b: 'x' });
    expect(p.solved).toEqual(['ok']);
    expect(p.lastFrequency).toBe(30);
    expect(p.volume).toBe(0);
  });
  it('survives a storage that throws', () => {
    const bad = { getItem: () => { throw new Error('no'); }, setItem: () => { throw new Error('no'); }, removeItem: () => { throw new Error('no'); } };
    expect(loadProgress(bad)).toEqual(defaultProgress());
    expect(() => saveProgress(bad, defaultProgress())).not.toThrow();
  });
});
