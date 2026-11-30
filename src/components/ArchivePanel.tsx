import { useState } from 'react';
import { Check, Radio } from 'lucide-react';
import { STATION_BY_ID, TRANSMISSION_BY_ID } from '../data/stations';
import { useActions, useApp } from '../state/RadioContext';
import { MetaGrid, PlayButton, Transcript } from './TransmissionPanel';

export function ArchivePanel() {
  const discovered = useApp((s) => s.discovered);
  const solved = useApp((s) => s.solved);
  const actions = useActions();
  const [open, setOpen] = useState<string>();

  const entries = Object.entries(discovered)
    .map(([id, at]) => ({ tx: TRANSMISSION_BY_ID[id], at }))
    .filter((e) => e.tx)
    .sort((a, b) => b.at.localeCompare(a.at));

  if (entries.length === 0) {
    return (
      <div className="flex min-h-48 flex-col items-center justify-center gap-2 text-center">
        <h2 className="font-display text-xl tracking-[0.3em] text-amber-dial/80">ARCHIVE EMPTY</h2>
        <p className="max-w-md text-sm text-amber-dial/60">Every transmission you lock onto is saved here, in this browser, so you can revisit it later.</p>
      </div>
    );
  }

  return (
    <ul aria-label="Discovered transmissions" className="space-y-3">
      {entries.map(({ tx, at }) => {
        const station = STATION_BY_ID[tx.stationId];
        const expanded = open === tx.id;
        return (
          <li key={tx.id} className="rounded-md border border-char-600 bg-char-900/60 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                className="text-left"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? undefined : tx.id)}
              >
                <span className="font-display text-amber-dial">{station.name}</span>
                <span className="ml-3 text-xs text-amber-dial/60">{tx.frequency.toFixed(3)} MHz</span>
                {tx.clue && solved.includes(tx.id) && (
                  <span className="ml-3 inline-flex items-center gap-1 text-xs text-phosphor">
                    <Check size={12} aria-hidden /> decoded
                  </span>
                )}
              </button>
              <div className="flex items-center gap-2">
                <time dateTime={at} className="text-[10px] tracking-widest text-amber-dial/50">
                  LOGGED {new Date(at).toLocaleString()}
                </time>
                <button
                  type="button"
                  className="btn-hw flex items-center gap-1"
                  onClick={() => {
                    actions.setFrequency(tx.frequency);
                    actions.setTab('transmission');
                  }}
                >
                  <Radio size={12} aria-hidden /> TUNE
                </button>
              </div>
            </div>
            {expanded && (
              <div className="mt-3 space-y-3">
                <MetaGrid tx={tx} station={station} />
                <PlayButton tx={tx} source="archive" />
                <Transcript tx={tx} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
