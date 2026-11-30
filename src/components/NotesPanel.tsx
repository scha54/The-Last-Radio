import { Check, Circle } from 'lucide-react';
import { MYSTERY_CHAIN, STATION_BY_ID, TRANSMISSION_BY_ID } from '../data/stations';
import { demoSteps, mysteryStatus } from '../engine/progression';
import { useActions, useApp } from '../state/RadioContext';

export function NotesPanel() {
  const powered = useApp((s) => s.powered);
  const discovered = useApp((s) => s.discovered);
  const solved = useApp((s) => s.solved);
  const played = useApp((s) => s.played);
  const actions = useActions();

  const dSet = new Set(Object.keys(discovered));
  const sSet = new Set(solved);
  const status = mysteryStatus(dSet, sSet);
  const steps = demoSteps({ powered, discovered: dSet, solved: sSet, played: new Set(played) });

  return (
    <div className="space-y-6">
      <section aria-label="Mystery progress">
        <h2 className="font-display text-xl text-amber-dial">THE NETWORK</h2>
        <p className="text-sm text-amber-dial/70">
          {status.complete
            ? 'You reached the end of the chain. The signal is yours.'
            : `${status.solved} of ${status.total - 1} messages decoded. Some stations only come through once you follow a lead.`}
        </p>
        <div
          role="progressbar"
          aria-label="Mystery progress"
          aria-valuemin={0}
          aria-valuemax={status.total}
          aria-valuenow={status.discovered}
          className="my-3 h-2 w-full overflow-hidden rounded bg-char-600"
        >
          <div className="h-full bg-phosphor shadow-[0_0_8px_#39ff8a]" style={{ width: `${(status.discovered / status.total) * 100}%` }} />
        </div>
        <ol className="space-y-2">
          {MYSTERY_CHAIN.map((id, i) => {
            const tx = TRANSMISSION_BY_ID[id];
            const found = dSet.has(id);
            const done = sSet.has(id);
            return (
              <li key={id} className="rounded border border-char-600 p-2 text-sm">
                <span className="font-display text-amber-dial">
                  {i + 1}. {found ? STATION_BY_ID[tx.stationId].name : 'UNKNOWN SIGNAL'}
                </span>
                {found && tx.clue && done && <p className="mt-1 text-phosphor">{tx.clue.lead}</p>}
                {found && tx.clue && !done && <p className="mt-1 text-amber-dial/60">Encoded message not yet decoded.</p>}
                {!found && <p className="mt-1 text-amber-dial/50">Not yet found.</p>}
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-label="Guided demo">
        <h2 className="font-display text-xl text-amber-dial">FIELD GUIDE</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {steps.map((s) => (
            <li key={s.id} className={`flex items-center gap-2 ${s.done ? 'text-phosphor' : 'text-amber-dial/70'}`}>
              {s.done ? <Check size={14} aria-label="done" /> : <Circle size={14} aria-label="to do" />}
              {s.label}
            </li>
          ))}
        </ul>
      </section>

      <button
        type="button"
        className="btn-hw"
        onClick={() => {
          if (window.confirm('Erase all discoveries and start over?')) actions.reset();
        }}
      >
        RESET PROGRESS
      </button>
    </div>
  );
}
