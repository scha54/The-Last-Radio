const TABLE: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..',
  J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.',
  S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....',
  '6': '-....', '7': '--...', '8': '---..', '9': '----.', '.': '.-.-.-', ',': '--..--', '?': '..--..',
};

const REVERSE: Record<string, string> = Object.fromEntries(Object.entries(TABLE).map(([k, v]) => [v, k]));

export const MORSE_TABLE = TABLE;

/** Letters are separated by a space, words by " / ". Unknown characters are dropped. */
export function encodeMorse(text: string): string {
  return text
    .toUpperCase()
    .trim()
    .split(/\s+/)
    .map((word) =>
      [...word]
        .map((ch) => TABLE[ch])
        .filter(Boolean)
        .join(' '),
    )
    .filter((w) => w.length > 0)
    .join(' / ');
}

/** Inverse of encodeMorse. Unknown symbols decode to "?". */
export function decodeMorse(code: string): string {
  return code
    .trim()
    .split(/\s*\/\s*/)
    .map((word) =>
      word
        .split(/\s+/)
        .filter(Boolean)
        .map((sym) => REVERSE[sym] ?? '?')
        .join(''),
    )
    .join(' ')
    .trim();
}

export interface MorseBeep {
  /** Seconds from the start of playback. */
  start: number;
  duration: number;
}

/** Converts morse code into timed beeps using standard ITU ratios. */
export function morseTimeline(code: string, unit = 0.08): { beeps: MorseBeep[]; total: number } {
  const beeps: MorseBeep[] = [];
  let t = 0;
  const words = code.split(/\s*\/\s*/);
  words.forEach((word, wi) => {
    const letters = word.split(/\s+/).filter(Boolean);
    letters.forEach((letter, li) => {
      [...letter].forEach((sym, si) => {
        const dur = sym === '-' ? unit * 3 : unit;
        beeps.push({ start: t, duration: dur });
        t += dur;
        if (si < letter.length - 1) t += unit;
      });
      if (li < letters.length - 1) t += unit * 3;
    });
    if (wi < words.length - 1) t += unit * 7;
  });
  return { beeps, total: t };
}
