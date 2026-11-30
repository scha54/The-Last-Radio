import type { ClueMethod } from '../domain/types';
import { decodeMorse, encodeMorse } from './morse';

const A = 65;

function mapLetters(text: string, fn: (offset: number) => number): string {
  return [...text.toUpperCase()]
    .map((ch) => {
      const code = ch.charCodeAt(0);
      if (code < A || code > A + 25) return ch;
      return String.fromCharCode(A + ((fn(code - A) % 26) + 26) % 26);
    })
    .join('');
}

export function caesar(text: string, shift: number): string {
  return mapLetters(text, (o) => o + shift);
}

export function atbash(text: string): string {
  return mapLetters(text, (o) => 25 - o);
}

/** Collapses whitespace and case so player input can be compared with an answer. */
export function normalize(text: string): string {
  return text.toUpperCase().replace(/\s+/g, ' ').trim();
}

export function isCorrect(attempt: string, answer: string): boolean {
  return normalize(attempt) === normalize(answer);
}

/** Produces the on-air ciphertext for a clue. Morse clues return dot-dash notation. */
export function encodeClue(method: ClueMethod, answer: string, shift = 0): string {
  switch (method) {
    case 'morse':
      return encodeMorse(answer);
    case 'caesar':
      // Players undo the shift, so the broadcast text is shifted forward.
      return caesar(answer, shift);
    case 'atbash':
      return atbash(answer);
  }
}

/** Player-side helper: apply a decoding attempt to ciphertext. */
export function tryDecode(method: ClueMethod | 'none', cipherText: string, shift: number): string {
  switch (method) {
    case 'morse':
      return decodeMorse(cipherText);
    case 'caesar':
      return caesar(cipherText, -shift);
    case 'atbash':
      return atbash(cipherText);
    default:
      return cipherText;
  }
}
