import { createStore, type StoreApi } from 'zustand/vanilla';
import { STATIONS } from '../data/stations';
import { clampFreq, readSignal, seek } from '../engine/signal';
import {
  clearProgress,
  defaultProgress,
  loadProgress,
  saveProgress,
  type KeyValueStore,
} from '../storage/persistence';
import type { SignalReading } from '../domain/types';

export type TabId = 'transmission' | 'decoder' | 'archive' | 'stations' | 'notes';

export interface AppState {
  powered: boolean;
  frequency: number;
  volume: number;
  discovered: Record<string, string>;
  solved: string[];
  /** Transmissions the player has played this session (drives the demo checklist). */
  played: string[];
  tab: TabId;
  selectedStationId?: string;
  decoderTxId?: string;
  toast?: { id: number; message: string };

  setPower(on: boolean): void;
  setFrequency(f: number): void;
  nudge(delta: number): void;
  seek(direction: 1 | -1): void;
  setVolume(v: number): void;
  setTab(tab: TabId): void;
  selectStation(id: string | undefined): void;
  openDecoder(txId: string): void;
  markPlayed(txId: string): void;
  markDiscovered(txId: string, now?: Date): boolean;
  solveClue(txId: string): void;
  notify(message: string): void;
  reset(): void;
}

export type AppStore = StoreApi<AppState>;

let toastSeq = 0;

export function createAppStore(storage: KeyValueStore): AppStore {
  const saved = loadProgress(storage);

  const store = createStore<AppState>()((set, get) => ({
    powered: false,
    frequency: saved.lastFrequency,
    volume: saved.volume,
    discovered: saved.discovered,
    solved: saved.solved,
    played: [],
    tab: 'transmission',

    setPower: (on) => set({ powered: on }),
    setFrequency: (f) => set({ frequency: clampFreq(f) }),
    nudge: (delta) => set({ frequency: clampFreq(get().frequency + delta) }),
    seek: (direction) =>
      set({ frequency: seek(get().frequency, direction, STATIONS, new Set(get().solved)) }),
    setVolume: (v) => set({ volume: Math.min(1, Math.max(0, v)) }),
    setTab: (tab) => set({ tab }),
    selectStation: (id) => set({ selectedStationId: id }),
    openDecoder: (txId) => set({ decoderTxId: txId, tab: 'decoder' }),
    markPlayed: (txId) => {
      if (!get().played.includes(txId)) set({ played: [...get().played, txId] });
    },
    markDiscovered: (txId, now = new Date()) => {
      if (get().discovered[txId]) return false;
      set({ discovered: { ...get().discovered, [txId]: now.toISOString() } });
      return true;
    },
    solveClue: (txId) => {
      if (get().solved.includes(txId)) return;
      set({ solved: [...get().solved, txId] });
    },
    notify: (message) => set({ toast: { id: ++toastSeq, message } }),
    reset: () => {
      clearProgress(storage);
      const d = defaultProgress();
      set({
        discovered: d.discovered,
        solved: d.solved,
        frequency: d.lastFrequency,
        volume: d.volume,
        played: [],
        tab: 'transmission',
        selectedStationId: undefined,
        decoderTxId: undefined,
      });
    },
  }));

  store.subscribe((s, prev) => {
    if (
      s.discovered !== prev.discovered ||
      s.solved !== prev.solved ||
      s.frequency !== prev.frequency ||
      s.volume !== prev.volume
    ) {
      saveProgress(storage, {
        version: 1,
        discovered: s.discovered,
        solved: s.solved,
        lastFrequency: s.frequency,
        volume: s.volume,
      });
    }
  });

  return store;
}

/**
 * Logs the currently tuned transmission into the archive. Returns the transmission id if it is new.
 * Called whenever the dial settles or power changes.
 */
export function syncDiscovery(store: AppStore): string | undefined {
  const s = store.getState();
  if (!s.powered) return undefined;
  const reading = selectReading(s);
  if (reading.state !== 'tuned' || !reading.station) return undefined;
  const tx = reading.station.transmission;
  if (!s.markDiscovered(tx.id)) return undefined;
  s.notify(`New transmission logged: ${reading.station.name} (${reading.station.frequency.toFixed(3)} MHz)`);
  return tx.id;
}

export function selectReading(s: Pick<AppState, 'frequency' | 'solved'>): SignalReading {
  return readSignal(s.frequency, STATIONS, new Set(s.solved));
}
