import type { SignalReading, Station } from '../domain/types';

export const MIN_FREQ = 0;
export const MAX_FREQ = 30;
export const FINE_STEP = 0.005;
/** Half-width in MHz of a station's reception curve. */
export const BANDWIDTH = 0.2;
/** Strength at or above which a station is considered tuned in. */
export const TUNED_THRESHOLD = 0.6;
/** Maximum strength a not-yet-unlocked station can leak through. */
export const VEILED_CAP = 0.3;
/** Below this, signal is reported as noise only. */
export const WEAK_THRESHOLD = 0.08;

export function roundFreq(f: number): number {
  return Math.round(f * 1000) / 1000;
}

export function clampFreq(f: number): number {
  if (!Number.isFinite(f)) return MIN_FREQ;
  return roundFreq(Math.min(MAX_FREQ, Math.max(MIN_FREQ, f)));
}

export function formatFreq(f: number): string {
  return clampFreq(f).toFixed(3).padStart(6, '0');
}

export function isUnlocked(station: Station, solved: ReadonlySet<string>): boolean {
  return !station.requiresSolved || solved.has(station.requiresSolved);
}

/** Bell-shaped (quadratic) response around the station frequency. */
export function stationStrength(frequency: number, station: Station): number {
  const d = Math.abs(frequency - station.frequency);
  if (d >= BANDWIDTH) return 0;
  const x = 1 - d / BANDWIDTH;
  return x * x * station.transmission.signalStrength;
}

export function readSignal(frequency: number, stations: readonly Station[], solved: ReadonlySet<string>): SignalReading {
  const f = clampFreq(frequency);
  let best: { station: Station; strength: number; locked: boolean } | undefined;

  for (const station of stations) {
    const raw = stationStrength(f, station);
    if (raw <= 0) continue;
    const locked = !isUnlocked(station, solved);
    const strength = locked ? Math.min(raw, VEILED_CAP) : raw;
    if (!best || strength > best.strength) best = { station, strength, locked };
  }

  if (!best || best.strength < WEAK_THRESHOLD) {
    return { frequency: f, strength: best?.strength ?? 0, state: 'noise' };
  }
  if (best.locked) return { frequency: f, strength: best.strength, state: 'veiled', station: best.station };
  if (best.strength >= TUNED_THRESHOLD) return { frequency: f, strength: best.strength, state: 'tuned', station: best.station };
  return { frequency: f, strength: best.strength, state: 'weak', station: best.station };
}

/** Next unlocked station frequency strictly above/below the current one, wrapping around the band. */
export function seek(frequency: number, direction: 1 | -1, stations: readonly Station[], solved: ReadonlySet<string>): number {
  const freqs = stations
    .filter((s) => isUnlocked(s, solved))
    .map((s) => s.frequency)
    .sort((a, b) => a - b);
  if (freqs.length === 0) return clampFreq(frequency);
  const f = clampFreq(frequency);
  if (direction === 1) return freqs.find((x) => x > f + 0.02) ?? freqs[0];
  return [...freqs].reverse().find((x) => x < f - 0.02) ?? freqs[freqs.length - 1];
}
