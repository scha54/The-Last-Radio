import { describe, expect, it } from 'vitest';
import { loadProgress, memoryStore } from '../storage/persistence';
import { createAppStore, selectReading, syncDiscovery } from './store';

function tuneAndLog(store: ReturnType<typeof createAppStore>, f: number) {
  store.getState().setFrequency(f);
  return syncDiscovery(store);
}

describe('full mystery run (integration)', () => {
  it('walks the chain from static to TERMINUS and persists it', () => {
    const storage = memoryStore();
    const store = createAppStore(storage);
    const s = () => store.getState();

    // Nothing is logged while powered off.
    expect(tuneAndLog(store, 7.125)).toBeUndefined();
    s().setPower(true);

    expect(selectReading(s()).state).toBe('tuned');
    expect(tuneAndLog(store, 7.125)).toBe('t-lantern');
    expect(tuneAndLog(store, 7.125)).toBeUndefined(); // already logged

    // 11.430 is veiled until the Morse clue is decoded.
    s().setFrequency(11.43);
    expect(selectReading(s()).state).toBe('veiled');
    expect(syncDiscovery(store)).toBeUndefined();

    s().solveClue('t-lantern');
    expect(tuneAndLog(store, 11.43)).toBe('t-skerrow');
    s().solveClue('t-skerrow');
    expect(tuneAndLog(store, 17.76)).toBe('t-orpheus');
    s().solveClue('t-orpheus');
    expect(tuneAndLog(store, 23.98)).toBe('t-terminus');

    expect(Object.keys(s().discovered)).toHaveLength(4);

    // A fresh store over the same storage restores the run.
    const reloaded = createAppStore(storage);
    expect(Object.keys(reloaded.getState().discovered)).toHaveLength(4);
    expect(reloaded.getState().solved).toEqual(['t-lantern', 't-skerrow', 't-orpheus']);
    expect(loadProgress(storage).lastFrequency).toBe(23.98);
  });

  it('reset clears progress', () => {
    const storage = memoryStore();
    const store = createAppStore(storage);
    store.getState().setPower(true);
    tuneAndLog(store, 5.81);
    store.getState().reset();
    expect(store.getState().discovered).toEqual({});
    expect(loadProgress(storage).discovered).toEqual({});
  });

  it('clamps frequency and volume', () => {
    const store = createAppStore(memoryStore());
    store.getState().setFrequency(500);
    store.getState().setVolume(7);
    expect(store.getState().frequency).toBe(30);
    expect(store.getState().volume).toBe(1);
  });
});
