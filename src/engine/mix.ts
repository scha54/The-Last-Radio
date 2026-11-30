import type { SignalReading } from '../domain/types';

export interface Mix {
  noise: number;
  carrier: boolean;
}

/** Maps a reception reading to how much static the listener hears. Pure, so it is unit-testable. */
export function mixFor(reading: SignalReading, powered: boolean): Mix {
  if (!powered) return { noise: 0, carrier: false };
  switch (reading.state) {
    case 'noise':
      return { noise: 0.75, carrier: false };
    case 'weak':
      return { noise: Math.min(1, 0.95 - reading.strength * 0.7), carrier: false };
    case 'veiled':
      return { noise: 0.85, carrier: false };
    case 'tuned': {
      const kind = reading.station?.kind;
      if (kind === 'noise') return { noise: 1, carrier: false };
      if (kind === 'silence') return { noise: 0.02, carrier: true };
      return { noise: 0.12 + (1 - reading.strength) * 0.5, carrier: false };
    }
  }
}
