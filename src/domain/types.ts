export type StationKind = 'ordinary' | 'mystery' | 'rare' | 'noise' | 'silence';
export type ClueMethod = 'morse' | 'caesar' | 'atbash';
export type AudioMode = 'speech' | 'morse' | 'noise' | 'silence';

export interface Clue {
  method: ClueMethod;
  /** Plaintext the player must recover. Compared after normalisation. */
  answer: string;
  /** Caesar shift used to encode (ignored for other methods). */
  shift?: number;
  hint: string;
  /** Short in-world description of the lead once decoded. */
  lead: string;
}

export interface Transmission {
  id: string;
  stationId: string;
  frequency: number;
  location: string;
  /** In-universe broadcast time, free text. */
  timestamp: string;
  language: string;
  /** 0..1 transmitter power; scales peak signal strength. */
  signalStrength: number;
  audioMode: AudioMode;
  transcript: string[];
  summary: string;
  tags: string[];
  clue?: Clue;
}

export interface HistoryEntry {
  year: string;
  entry: string;
}

export interface Station {
  id: string;
  callSign: string;
  name: string;
  frequency: number;
  origin: string;
  era: string;
  kind: StationKind;
  bio: string;
  history: HistoryEntry[];
  /** Transmission id whose clue must be solved before this station can be received. */
  requiresSolved?: string;
  transmission: Transmission;
}

export type SignalState = 'noise' | 'weak' | 'veiled' | 'tuned';

export interface SignalReading {
  frequency: number;
  /** 0..1 strength of the best candidate signal at this frequency. */
  strength: number;
  state: SignalState;
  station?: Station;
}

export interface Progress {
  version: 1;
  discovered: Record<string, string>;
  solved: string[];
  lastFrequency: number;
  volume: number;
}
