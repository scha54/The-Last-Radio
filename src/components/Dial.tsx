import { MAX_FREQ, MIN_FREQ, FINE_STEP } from '../engine/signal';

const MAJOR = Array.from({ length: 7 }, (_, i) => i * 5);
const TICKS = Array.from({ length: 61 }, (_, i) => i * 0.5);

interface DialProps {
  frequency: number;
  powered: boolean;
  onChange(f: number): void;
}

export function Dial({ frequency, powered, onChange }: DialProps) {
  const pct = ((frequency - MIN_FREQ) / (MAX_FREQ - MIN_FREQ)) * 100;
  return (
    <div className={`dial-window relative h-20 overflow-hidden rounded-md ${powered ? 'dial-lit' : ''}`}>
      <div className="absolute inset-x-3 top-3 bottom-3">
        {TICKS.map((t) => {
          const isMajor = t % 5 === 0;
          const isMid = t % 1 === 0;
          return (
            <span
              key={t}
              aria-hidden
              className="absolute top-0 w-px bg-amber-dial/70"
              style={{ left: `${(t / MAX_FREQ) * 100}%`, height: isMajor ? 26 : isMid ? 16 : 9 }}
            />
          );
        })}
        {MAJOR.map((m) => (
          <span
            key={m}
            aria-hidden
            className="absolute top-7 -translate-x-1/2 font-display text-[11px] text-amber-dial/80"
            style={{ left: `${(m / MAX_FREQ) * 100}%` }}
          >
            {m}
          </span>
        ))}
        <span className="absolute bottom-0 left-0 font-display text-[9px] tracking-[0.3em] text-amber-dial/50">MHz</span>
        <span
          aria-hidden
          className="dial-needle absolute -top-2 -bottom-1 w-0.5 bg-red-500"
          style={{ left: `${pct}%` }}
        />
      </div>
      <input
        type="range"
        aria-label="Frequency dial"
        min={MIN_FREQ}
        max={MAX_FREQ}
        step={FINE_STEP}
        value={frequency}
        onChange={(e) => onChange(Number(e.target.value))}
        className="dial-range absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}
