import { describe, expect, it } from 'vitest';
import { STATIONS } from '../data/stations';
import { mixFor } from './mix';
import { clampFreq, formatFreq, readSignal, seek, TUNED_THRESHOLD } from './signal';

const none = new Set<string>();

describe('signal simulation', () => {
  it('clamps and formats frequencies', () => {
    expect(clampFreq(-4)).toBe(0);
    expect(clampFreq(99)).toBe(30);
    expect(clampFreq(NaN)).toBe(0);
    expect(formatFreq(7.125)).toBe('7.125'.padStart(6, '0'));
  });
  it('reports noise away from stations', () => {
    expect(readSignal(6.2, STATIONS, none).state).toBe('noise');
  });
  it('locks on exactly and weakens off-centre', () => {
    const exact = readSignal(5.81, STATIONS, none);
    expect(exact.state).toBe('tuned');
    expect(exact.station?.id).toBe('meridian');
    const off = readSignal(5.9, STATIONS, none);
    expect(off.state).toBe('weak');
    expect(off.strength).toBeLessThan(TUNED_THRESHOLD);
    expect(readSignal(5.81, STATIONS, none).strength).toBeGreaterThan(off.strength);
  });
  it('veils locked stations until their prerequisite is solved', () => {
    expect(readSignal(11.43, STATIONS, none).state).toBe('veiled');
    expect(readSignal(11.43, STATIONS, new Set(['t-lantern'])).state).toBe('tuned');
  });
  it('every station is tunable at its own frequency once unlocked', () => {
    const all = new Set(STATIONS.map((s) => s.transmission.id));
    for (const s of STATIONS) expect(readSignal(s.frequency, STATIONS, all).state).toBe('tuned');
  });
  it('seeks only unlocked stations and wraps', () => {
    expect(seek(6.2, 1, STATIONS, none)).toBe(7.125);
    expect(seek(6.2, -1, STATIONS, none)).toBe(5.81);
    expect(seek(26.4, 1, STATIONS, none)).toBe(1.8);
    expect(seek(10, 1, STATIONS, none)).toBe(14.2);
  });
  it('mixes static by reception quality', () => {
    expect(mixFor(readSignal(6.2, STATIONS, none), false).noise).toBe(0);
    expect(mixFor(readSignal(6.2, STATIONS, none), true).noise).toBeGreaterThan(0.5);
    expect(mixFor(readSignal(1.8, STATIONS, none), true).carrier).toBe(true);
    expect(mixFor(readSignal(5.81, STATIONS, none), true).noise).toBeLessThan(0.3);
  });
});
