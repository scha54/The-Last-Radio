import { describe, expect, it } from 'vitest';
import { atbash, caesar, encodeClue, isCorrect, normalize, tryDecode } from './cipher';

describe('cipher', () => {
  it('shifts letters and keeps digits and punctuation', () => {
    expect(caesar('ORPHEUS 17.760', -3)).toBe('LOMEBRP 17.760');
    expect(caesar('abc', 27)).toBe('BCD');
  });
  it('atbash is its own inverse', () => {
    expect(atbash('TERMINUS 23.980')).toBe('GVINRMFH 23.980');
    expect(atbash(atbash('HELLO'))).toBe('HELLO');
  });
  it('encodeClue and tryDecode are inverses', () => {
    const enc = encodeClue('caesar', 'ORPHEUS 17.760', 3);
    expect(enc).toBe('RUSKHXV 17.760');
    expect(tryDecode('caesar', enc, 3)).toBe('ORPHEUS 17.760');
    expect(tryDecode('atbash', encodeClue('atbash', 'TERMINUS'), 0)).toBe('TERMINUS');
    expect(tryDecode('none', 'XYZ', 4)).toBe('XYZ');
  });
  it('normalises whitespace and case when checking answers', () => {
    expect(normalize('  light   11.430 ')).toBe('LIGHT 11.430');
    expect(isCorrect('light 11.430', 'LIGHT 11.430')).toBe(true);
    expect(isCorrect('light 11.43', 'LIGHT 11.430')).toBe(false);
  });
});
