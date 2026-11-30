import { describe, expect, it } from 'vitest';
import { decodeMorse, encodeMorse, morseTimeline } from './morse';

describe('morse', () => {
  it('encodes letters, numbers and words', () => {
    expect(encodeMorse('SOS')).toBe('... --- ...');
    expect(encodeMorse('A 1')).toBe('.- / .----');
  });
  it('round-trips the clue text', () => {
    expect(decodeMorse(encodeMorse('LIGHT 11.430'))).toBe('LIGHT 11.430');
  });
  it('decodes unknown symbols to ?', () => {
    expect(decodeMorse('......... .')).toBe('?E');
  });
  it('drops unsupported characters', () => {
    expect(encodeMorse('A#B')).toBe('.- -...');
  });
  it('builds a timeline with 3:1 dash ratio and word gaps', () => {
    const { beeps, total } = morseTimeline('. -', 1);
    expect(beeps).toEqual([{ start: 0, duration: 1 }, { start: 4, duration: 3 }]);
    expect(total).toBe(7);
    const words = morseTimeline('. / .', 1);
    expect(words.beeps[1].start).toBe(8);
  });
});
