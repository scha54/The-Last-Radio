import { useMemo, useState } from 'react';
import { Check, Lightbulb, Play } from 'lucide-react';
import { STATION_BY_ID, TRANSMISSIONS, TRANSMISSION_BY_ID } from '../data/stations';
import type { ClueMethod, Transmission } from '../domain/types';
import { encodeClue, isCorrect, tryDecode } from '../engine/cipher';
import { decodeMorse, MORSE_TABLE } from '../engine/morse';
import { useActions, useApp, useRadio } from '../state/RadioContext';

export function DecoderPanel() {
  const discovered = useApp((s) => s.discovered);
  const solved = useApp((s) => s.solved);
  const requested = useApp((s) => s.decoderTxId);
  const actions = useActions();

  const candidates = useMemo(() => TRANSMISSIONS.filter((t) => t.clue && discovered[t.id]), [discovered]);

  if (candidates.length === 0) {
    return (
      <div className="flex min-h-48 flex-col items-center justify-center gap-2 text-center">
        <h2 className="font-display text-xl tracking-[0.3em] text-amber-dial/80">NOTHING TO DECODE</h2>
        <p className="max-w-md text-sm text-amber-dial/60">Find a transmission with a hidden message. Signals that flash the CODE lamp carry one.</p>
      </div>
    );
  }

  const selectedId =
    requested && candidates.some((c) => c.id === requested)
      ? requested
      : (candidates.find((c) => !solved.includes(c.id)) ?? candidates[0]).id;
  const tx = TRANSMISSION_BY_ID[selectedId];

  return (
    <div className="space-y-4">
      <div role="tablist" aria-label="Encoded transmissions" className="flex flex-wrap gap-2">
        {candidates.map((c) => (
          <button
            key={c.id}
            role="tab"
            aria-selected={c.id === selectedId}
            className={`btn-hw ${c.id === selectedId ? 'ring-1 ring-amber-dial' : ''}`}
            onClick={() => actions.openDecoder(c.id)}
          >
            {c.frequency.toFixed(3)} {solved.includes(c.id) ? '(solved)' : ''}
          </button>
        ))}
      </div>
      {/* key resets local input state when switching transmissions */}
      <DecoderWorkbench key={tx.id} tx={tx} />
    </div>
  );
}

function DecoderWorkbench({ tx }: { tx: Transmission }) {
  const clue = tx.clue!;
  const { audio, player } = useRadio();
  const actions = useActions();
  const alreadySolved = useApp((s) => s.solved.includes(tx.id));
  const cipherText = useMemo(() => encodeClue(clue.method, clue.answer, clue.shift), [clue]);
  const [showHint, setShowHint] = useState(false);
  const [wrong, setWrong] = useState(false);

  const submit = (attempt: string) => {
    if (isCorrect(attempt, clue.answer)) {
      setWrong(false);
      if (!alreadySolved) {
        actions.solveClue(tx.id);
        actions.notify(`Decoded. ${clue.lead}`);
      }
    } else {
      setWrong(true);
    }
  };

  return (
    <section aria-label="Decoder workbench" className="space-y-4">
      <div>
        <h2 className="font-display text-xl text-amber-dial">{STATION_BY_ID[tx.stationId].name}</h2>
        <p className="text-xs tracking-[0.2em] text-amber-dial/60">METHOD: {clue.method.toUpperCase()}</p>
      </div>

      <div className="crt rounded-md p-3">
        <p className="mb-1 text-[10px] tracking-[0.3em] text-phosphor/60">INTERCEPTED</p>
        <p data-testid="ciphertext" className="break-words font-display text-lg tracking-widest text-phosphor glow-green">
          {cipherText}
        </p>
      </div>

      {clue.method === 'morse' ? (
        <MorseBench
          cipherText={cipherText}
          onPlay={() => {
            player.stop();
            audio.playMorse(cipherText);
          }}
          onSubmit={submit}
        />
      ) : (
        <SubstitutionBench method={clue.method} cipherText={cipherText} onSubmit={submit} />
      )}

      <div aria-live="polite" className="min-h-6 text-sm">
        {(alreadySolved) && (
          <p className="flex items-center gap-2 text-phosphor glow-green">
            <Check size={16} aria-hidden /> DECODED: {clue.answer}. {clue.lead}
          </p>
        )}
        {wrong && !alreadySolved && <p role="alert" className="text-red-400">Not quite. The message does not resolve to anything.</p>}
      </div>

      {alreadySolved && (
        <button
          type="button"
          className="btn-hw"
          onClick={() => {
            const m = clue.answer.match(/\d+\.\d+/);
            if (m) actions.setFrequency(Number(m[0]));
            actions.setTab('transmission');
          }}
        >
          TUNE TO THE LEAD
        </button>
      )}

      <div>
        <button type="button" className="btn-hw flex items-center gap-2" onClick={() => setShowHint((v) => !v)} aria-expanded={showHint}>
          <Lightbulb size={14} aria-hidden /> {showHint ? 'HIDE HINT' : 'SHOW HINT'}
        </button>
        {showHint && <p className="mt-2 text-sm text-amber-dial/80">{clue.hint}</p>}
      </div>
    </section>
  );
}

function MorseBench({ cipherText, onPlay, onSubmit }: { cipherText: string; onPlay(): void; onSubmit(a: string): void }) {
  const [pad, setPad] = useState('');
  const [text, setText] = useState('');
  const [chart, setChart] = useState(false);
  const decodedPad = decodeMorse(pad);

  return (
    <div className="space-y-4">
      <button type="button" className="btn-hw flex items-center gap-2" onClick={onPlay}>
        <Play size={14} aria-hidden /> PLAY SIGNAL
      </button>

      <fieldset className="space-y-2">
        <legend className="text-[10px] tracking-[0.3em] text-amber-dial/60">MORSE PAD</legend>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn-hw" aria-label="Dot" onClick={() => setPad((p) => p + '.')}>.</button>
          <button type="button" className="btn-hw" aria-label="Dash" onClick={() => setPad((p) => p + '-')}>-</button>
          <button type="button" className="btn-hw" onClick={() => setPad((p) => p.trimEnd() + ' ')}>LETTER GAP</button>
          <button type="button" className="btn-hw" onClick={() => setPad((p) => p.trimEnd() + ' / ')}>WORD GAP</button>
          <button type="button" className="btn-hw" onClick={() => setPad((p) => p.slice(0, -1))}>DEL</button>
          <button type="button" className="btn-hw" onClick={() => setPad('')}>CLEAR</button>
        </div>
        <p className="crt min-h-8 rounded px-2 py-1 font-display text-phosphor" aria-label="Pad code">{pad || ' '}</p>
        <p className="font-display text-sm text-phosphor/80" data-testid="pad-decoded">
          {decodedPad ? `= ${decodedPad}` : ''}
        </p>
        <button type="button" className="btn-hw" onClick={() => setText(decodedPad)} disabled={!decodedPad}>
          USE PAD RESULT
        </button>
      </fieldset>

      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(text);
        }}
      >
        <label htmlFor="morse-answer" className="text-[10px] tracking-[0.3em] text-amber-dial/60">YOUR DECODE</label>
        <input id="morse-answer" className="field w-56" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" />
        <button type="submit" className="btn-hw">TRANSMIT</button>
      </form>

      <div>
        <button type="button" className="btn-hw" onClick={() => setChart((v) => !v)} aria-expanded={chart}>
          {chart ? 'HIDE CHART' : 'MORSE CHART'}
        </button>
        {chart && (
          <ul className="mt-2 grid grid-cols-3 gap-x-4 gap-y-1 font-display text-xs text-amber-dial/80 sm:grid-cols-5" aria-label="Morse reference chart">
            {Object.entries(MORSE_TABLE).map(([k, v]) => (
              <li key={k}>
                <span className="text-amber-dial">{k}</span> {v}
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="sr-only">Signal pattern: {cipherText}</p>
    </div>
  );
}

function SubstitutionBench({ method, cipherText, onSubmit }: { method: ClueMethod; cipherText: string; onSubmit(a: string): void }) {
  const [chosen, setChosen] = useState<ClueMethod | 'none'>('none');
  const [shift, setShift] = useState(0);
  const preview = tryDecode(chosen, cipherText, shift);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-1 text-[10px] tracking-[0.3em] text-amber-dial/60">
          CIPHER
          <select className="field" value={chosen} onChange={(e) => setChosen(e.target.value as ClueMethod | 'none')}>
            <option value="none">None</option>
            <option value="caesar">Caesar shift</option>
            <option value="atbash">Atbash (mirror)</option>
          </select>
        </label>
        {chosen === 'caesar' && (
          <label className="flex flex-col gap-1 text-[10px] tracking-[0.3em] text-amber-dial/60">
            SHIFT: {shift}
            <input type="range" min={0} max={25} value={shift} onChange={(e) => setShift(Number(e.target.value))} aria-label="Caesar shift" className="accent-amber-400" />
          </label>
        )}
      </div>
      <div className="crt rounded-md p-3">
        <p className="mb-1 text-[10px] tracking-[0.3em] text-phosphor/60">WORKING TEXT</p>
        <p data-testid="preview" className="break-words font-display text-lg tracking-widest text-phosphor glow-green">{preview}</p>
      </div>
      <button type="button" className="btn-hw" onClick={() => onSubmit(preview)} data-method={method}>
        TRANSMIT DECODE
      </button>
    </div>
  );
}
