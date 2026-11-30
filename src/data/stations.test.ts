import { describe, expect, it } from 'vitest';
import { STATIONS, TRANSMISSIONS } from '../data/stations';
import { encodeClue, isCorrect, tryDecode } from '../engine/cipher';

describe('seed data integrity', () => {
  it('has unique ids and frequencies within the band', () => {
    expect(new Set(STATIONS.map((s) => s.id)).size).toBe(STATIONS.length);
    expect(new Set(STATIONS.map((s) => s.frequency)).size).toBe(STATIONS.length);
    for (const s of STATIONS) {
      expect(s.frequency).toBeGreaterThanOrEqual(0);
      expect(s.frequency).toBeLessThanOrEqual(30);
      expect(s.transmission.stationId).toBe(s.id);
      expect(s.transmission.frequency).toBe(s.frequency);
      expect(s.transmission.transcript.length).toBeGreaterThan(0);
    }
  });
  it('keeps stations far enough apart to be separately tunable', () => {
    const f = STATIONS.map((s) => s.frequency).sort((a, b) => a - b);
    for (let i = 1; i < f.length; i++) expect(f[i] - f[i - 1]).toBeGreaterThan(0.3);
  });
  it('every clue is solvable and every lock points at a real clue', () => {
    const ids = new Set(TRANSMISSIONS.map((t) => t.id));
    for (const s of STATIONS) if (s.requiresSolved) expect(ids.has(s.requiresSolved)).toBe(true);
    for (const t of TRANSMISSIONS) {
      if (!t.clue) continue;
      const enc = encodeClue(t.clue.method, t.clue.answer, t.clue.shift);
      expect(isCorrect(tryDecode(t.clue.method, enc, t.clue.shift ?? 0), t.clue.answer)).toBe(true);
    }
  });
  it('each clue answer names the frequency of the station it unlocks', () => {
    for (const t of TRANSMISSIONS) {
      if (!t.clue) continue;
      const unlocked = STATIONS.find((s) => s.requiresSolved === t.id);
      expect(unlocked).toBeDefined();
      expect(t.clue.answer).toContain(unlocked!.frequency.toFixed(3));
    }
  });
});
