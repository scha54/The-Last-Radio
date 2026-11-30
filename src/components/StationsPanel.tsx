import { STATIONS, STATION_BY_ID } from '../data/stations';
import { useActions, useApp } from '../state/RadioContext';

export function StationsPanel() {
  const discovered = useApp((s) => s.discovered);
  const selectedId = useApp((s) => s.selectedStationId);
  const actions = useActions();
  const known = STATIONS.filter((s) => discovered[s.transmission.id]).sort((a, b) => a.frequency - b.frequency);
  const selected = selectedId ? STATION_BY_ID[selectedId] : known[0];

  if (known.length === 0) {
    return (
      <div className="flex min-h-48 flex-col items-center justify-center gap-2 text-center">
        <h2 className="font-display text-xl tracking-[0.3em] text-amber-dial/80">NO STATIONS LOGGED</h2>
        <p className="max-w-md text-sm text-amber-dial/60">{STATIONS.length} stations are out there. Profiles unlock when you tune them in.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-[14rem_1fr]">
      <nav aria-label="Known stations">
        <p className="mb-2 text-[10px] tracking-[0.3em] text-amber-dial/60">
          {known.length} OF {STATIONS.length} LOGGED
        </p>
        <ul className="space-y-1">
          {known.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                aria-current={selected?.id === s.id}
                onClick={() => actions.selectStation(s.id)}
                className={`w-full rounded px-2 py-1 text-left font-display text-sm ${selected?.id === s.id ? 'bg-char-600 text-amber-dial' : 'text-amber-dial/70 hover:bg-char-700'}`}
              >
                {s.frequency.toFixed(3)} {s.callSign}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      {selected && (
        <article aria-label={`Profile of ${selected.name}`} className="space-y-3">
          <header>
            <p className="text-[10px] tracking-[0.3em] text-phosphor/60">{selected.kind.toUpperCase()} / {selected.callSign}</p>
            <h2 className="font-display text-2xl text-amber-dial glow-amber">{selected.name}</h2>
          </header>
          <dl className="grid grid-cols-[6rem_1fr] gap-y-1 text-sm">
            <dt className="text-xs tracking-[0.2em] text-amber-dial/60">FREQUENCY</dt>
            <dd className="text-amber-dial">{selected.frequency.toFixed(3)} MHz</dd>
            <dt className="text-xs tracking-[0.2em] text-amber-dial/60">ORIGIN</dt>
            <dd className="text-amber-dial">{selected.origin}</dd>
            <dt className="text-xs tracking-[0.2em] text-amber-dial/60">ERA</dt>
            <dd className="text-amber-dial">{selected.era}</dd>
          </dl>
          <p className="text-sm leading-relaxed text-amber-dial/80">{selected.bio}</p>
          <h3 className="text-[10px] tracking-[0.3em] text-amber-dial/60">TRANSMISSION HISTORY</h3>
          <ul className="space-y-2 border-l border-amber-dim pl-4">
            {selected.history.map((h) => (
              <li key={h.year + h.entry} className="text-sm">
                <span className="font-display text-amber-dial">{h.year}</span>
                <span className="ml-3 text-amber-dial/70">{h.entry}</span>
              </li>
            ))}
          </ul>
        </article>
      )}
    </div>
  );
}
