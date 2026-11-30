import { useState, type FormEvent } from 'react';
import { ChevronsLeft, ChevronsRight, Power } from 'lucide-react';
import { clampFreq, formatFreq, MAX_FREQ, MIN_FREQ } from '../engine/signal';
import { useActions, useApp, useRadio, useReading } from '../state/RadioContext';
import { Dial } from './Dial';
import { Knob } from './Knob';
import { SignalMeter } from './SignalMeter';

function Led({ on, color, label }: { on: boolean; color: 'green' | 'amber' | 'red'; label: string }) {
  const c = { green: 'bg-phosphor shadow-[0_0_10px_#39ff8a]', amber: 'bg-amber-dial shadow-[0_0_10px_#ffb000]', red: 'bg-red-500 shadow-[0_0_10px_#ef4444]' }[color];
  return (
    <div className="flex items-center gap-2" role="status" aria-label={`${label}: ${on ? 'on' : 'off'}`}>
      <span className={`h-3 w-3 rounded-full border border-black/60 ${on ? c : 'bg-char-600'}`} />
      <span className="text-[10px] tracking-[0.2em] text-amber-dial/70">{label}</span>
    </div>
  );
}

const STEPS = [
  { label: '-1', delta: -1 },
  { label: '-.1', delta: -0.1 },
  { label: '-.005', delta: -0.005 },
  { label: '+.005', delta: 0.005 },
  { label: '+.1', delta: 0.1 },
  { label: '+1', delta: 1 },
];

export function statusText(state: ReturnType<typeof useReading>['state'], callSign?: string): string {
  switch (state) {
    case 'noise':
      return 'SCANNING... NO CARRIER';
    case 'weak':
      return 'WEAK SIGNAL. FINE TUNE';
    case 'veiled':
      return 'FAINT CARRIER. SOMETHING IS BURIED HERE';
    case 'tuned':
      return `LOCK ${callSign ?? ''}`.trim();
  }
}

export function RadioPanel() {
  const { audio } = useRadio();
  const actions = useActions();
  const powered = useApp((s) => s.powered);
  const frequency = useApp((s) => s.frequency);
  const volume = useApp((s) => s.volume);
  const reading = useReading();
  const [entry, setEntry] = useState('');
  const [entryError, setEntryError] = useState(false);

  const tune = (f: number) => {
    actions.setFrequency(f);
    audio.chirp(f);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const n = Number(entry);
    if (!entry.trim() || !Number.isFinite(n) || n < MIN_FREQ || n > MAX_FREQ) {
      setEntryError(true);
      return;
    }
    setEntryError(false);
    tune(n);
    setEntry('');
  };

  const decodeLed = reading.state === 'tuned' && !!reading.station?.transmission.clue;

  return (
    <section aria-label="Shortwave receiver" className="chassis rounded-xl p-4 sm:p-6">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl tracking-[0.35em] text-amber-dial">THE LAST RADIO</h1>
          <p className="text-[10px] tracking-[0.3em] text-amber-dial/50">MODEL SW-30 / 0 TO 30 MHz</p>
        </div>
        <button
          type="button"
          onClick={() => actions.setPower(!powered)}
          aria-pressed={powered}
          className={`btn-hw flex items-center gap-2 ${powered ? 'text-phosphor' : 'text-amber-dial'}`}
        >
          <Power size={16} aria-hidden /> {powered ? 'POWER OFF' : 'POWER ON'}
        </button>
      </header>

      <div className="mb-4 grid gap-4 md:grid-cols-[auto_1fr]">
        <div className="crt rounded-md px-4 py-3">
          <div className="text-[10px] tracking-[0.3em] text-amber-dial/60">FREQUENCY</div>
          <output
            aria-label="Frequency in megahertz"
            className={`block font-display text-5xl tabular-nums text-amber-dial glow-amber ${powered ? 'animate-flicker' : 'opacity-25'}`}
          >
            {formatFreq(frequency)}
            <span className="ml-2 text-lg">MHz</span>
          </output>
        </div>
        <div className="crt flex flex-col justify-between gap-2 rounded-md px-4 py-3">
          <SignalMeter strength={reading.strength} powered={powered} />
          <p
            role="status"
            aria-live="polite"
            className={`font-display text-sm tracking-widest ${powered ? 'text-phosphor glow-green' : 'text-phosphor-dim'}`}
          >
            {powered ? statusText(reading.state, reading.station?.callSign) : 'STANDBY'}
          </p>
        </div>
      </div>

      <Dial frequency={frequency} powered={powered} onChange={tune} />

      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
        <Knob
          label="Tuning"
          value={frequency}
          min={MIN_FREQ}
          max={MAX_FREQ}
          step={0.005}
          sensitivity={0.004}
          angle={frequency * 90}
          valueText={`${formatFreq(frequency)} megahertz`}
          size={104}
          onChange={(v) => tune(clampFreq(v))}
        />
        <Knob
          label="Volume"
          value={volume}
          min={0}
          max={1}
          step={0.05}
          sensitivity={0.008}
          valueText={`${Math.round(volume * 100)} percent`}
          onChange={(v) => actions.setVolume(v)}
        />
        <div className="flex flex-col gap-2">
          <Led on={powered} color="green" label="POWER" />
          <Led on={powered && reading.state === 'tuned'} color="amber" label="LOCK" />
          <Led on={powered && decodeLed} color="red" label="CODE" />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <button type="button" className="btn-hw flex items-center gap-1" onClick={() => { actions.seek(-1); }} aria-label="Seek down to next station">
          <ChevronsLeft size={14} aria-hidden /> SEEK
        </button>
        {STEPS.map((s) => (
          <button key={s.label} type="button" className="btn-hw tabular-nums" onClick={() => tune(frequency + s.delta)} aria-label={`Tune ${s.delta > 0 ? 'up' : 'down'} ${Math.abs(s.delta)} megahertz`}>
            {s.label}
          </button>
        ))}
        <button type="button" className="btn-hw flex items-center gap-1" onClick={() => { actions.seek(1); }} aria-label="Seek up to next station">
          SEEK <ChevronsRight size={14} aria-hidden />
        </button>
      </div>

      <form onSubmit={submit} className="mt-4 flex items-center justify-center gap-2">
        <label htmlFor="freq-entry" className="text-[10px] tracking-[0.25em] text-amber-dial/60">
          DIRECT ENTRY
        </label>
        <input
          id="freq-entry"
          inputMode="decimal"
          value={entry}
          onChange={(e) => setEntry(e.target.value)}
          placeholder="e.g. 11.430"
          aria-invalid={entryError}
          aria-describedby={entryError ? 'freq-entry-error' : undefined}
          className="field w-28"
        />
        <button type="submit" className="btn-hw">GO</button>
        {entryError && (
          <span id="freq-entry-error" role="alert" className="text-xs text-red-400">
            Enter 0 to 30
          </span>
        )}
      </form>
    </section>
  );
}
