import type { Progress } from '../domain/types';
import { clampFreq } from '../engine/signal';

/** Minimal storage contract so localStorage can be swapped for IndexedDB or Supabase later. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const STORAGE_KEY = 'the-last-radio/progress';
export const DEFAULT_FREQUENCY = 6.2;

export function defaultProgress(): Progress {
  return { version: 1, discovered: {}, solved: [], lastFrequency: DEFAULT_FREQUENCY, volume: 0.6 };
}

export function memoryStore(): KeyValueStore {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
  };
}

export function browserStore(): KeyValueStore {
  try {
    const probe = '__tlr_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    return memoryStore();
  }
}

/** Reads and validates saved progress. Corrupt or foreign data falls back to defaults. */
export function loadProgress(store: KeyValueStore): Progress {
  try {
    return parseProgress(store.getItem(STORAGE_KEY));
  } catch {
    return defaultProgress();
  }
}

/** Validates a serialized Progress string. Anything invalid yields defaults. */
export function parseProgress(raw: string | null): Progress {
  const base = defaultProgress();
  try {
    if (!raw) return base;
    const data = JSON.parse(raw) as Partial<Progress> | null;
    if (!data || data.version !== 1) return base;
    const discovered: Record<string, string> = {};
    if (data.discovered && typeof data.discovered === 'object') {
      for (const [k, v] of Object.entries(data.discovered)) if (typeof v === 'string') discovered[k] = v;
    }
    return {
      version: 1,
      discovered,
      solved: Array.isArray(data.solved) ? data.solved.filter((s): s is string => typeof s === 'string') : [],
      lastFrequency: typeof data.lastFrequency === 'number' ? clampFreq(data.lastFrequency) : base.lastFrequency,
      volume: typeof data.volume === 'number' ? Math.min(1, Math.max(0, data.volume)) : base.volume,
    };
  } catch {
    return base;
  }
}

export function saveProgress(store: KeyValueStore, progress: Progress): void {
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Storage may be full or blocked. Playing continues without persistence.
  }
}

export function clearProgress(store: KeyValueStore): void {
  try {
    store.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
