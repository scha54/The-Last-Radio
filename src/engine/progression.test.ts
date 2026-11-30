import { describe, expect, it } from 'vitest';
import { mysteryStatus } from './progression';

describe('mystery progression', () => {
  it('tracks the chain', () => {
    expect(mysteryStatus(new Set(), new Set()).next).toBe('t-lantern');
    const s = mysteryStatus(new Set(['t-lantern']), new Set());
    expect(s).toMatchObject({ discovered: 1, solved: 0, complete: false, next: 't-lantern' });
    expect(mysteryStatus(new Set(['t-lantern']), new Set(['t-lantern'])).next).toBe('t-skerrow');
  });
  it('completes when the final transmission is discovered', () => {
    const all = new Set(['t-lantern', 't-skerrow', 't-orpheus', 't-terminus']);
    expect(mysteryStatus(all, new Set(['t-lantern', 't-skerrow', 't-orpheus'])).complete).toBe(true);
  });
});
