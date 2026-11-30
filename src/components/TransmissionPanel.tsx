import { KeyRound, Pause, Play } from 'lucide-react';
import type { Station, Transmission } from '../domain/types';
import { useActions, useApp, useRadio, useReading } from '../state/RadioContext';
import { Waveform } from './Waveform';

export function Transcript({ tx }: { tx: Transmission }) {
  const { player } = useRadio();
  const active = player.playingId === tx.id ? player.line : -1;
  return (
    <ol aria-label="Transcript" className="space-y-2 font-display text-sm leading-relaxed">
      {tx.transcript.map((line, i) => (
        <li key={i} aria-current={i === active ? 'true' : undefined} className={i === active ? 'text-phosphor glow-green' : 'text-phosphor/60'}>
          {line}
        </li>
      ))}
    </ol>
  );
}

export function PlayButton({ tx, source }: { tx: Transmission; source: 'live' | 'archive' }) {
  const { player, audio } = useRadio();
  const playing = player.playingId === tx.id;
  const speechMissing = tx.audioMode === 'speech' && !audio.speechAvailable;
  return (
    <div className="flex flex-col gap-1">
      <button type="button" className="btn-hw flex w-fit items-center gap-2" onClick={() => (playing ? player.stop() : player.play(tx, source))}>
        {playing ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}
        {playing ? 'PAUSE' : 'PLAY'}
      </button>
      {speechMissing && <span className="text-xs text-amber-dial/70">Speech synthesis is unavailable here. The transcript will scroll instead.</span>}
    </div>
  );
}

export function MetaGrid({ tx, station }: { tx: Transmission; station: Station }) {
  const rows: [string, string][] = [
    ['STATION', `${station.callSign} / ${station.name}`],
    ['FREQUENCY', `${tx.frequency.toFixed(3)} MHz`],
    ['LOCATION', tx.location],
    ['TIMESTAMP', tx.timestamp],
    ['LANGUAGE', tx.language],
    ['POWER', `${Math.round(tx.signalStrength * 100)}%`],
  ];
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-1 text-xs sm:grid-cols-2">
      {rows.map(([k, v]) => (
        <div key={k} className="flex gap-2">
          <dt className="w-24 shrink-0 tracking-[0.2em] text-amber-dial/60">{k}</dt>
          <dd className="text-amber-dial">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function TransmissionPanel() {
  const powered = useApp((s) => s.powered);
  const solved = useApp((s) => s.solved);
  const reading = useReading();
  const actions = useActions();
  const station = reading.station;

  if (!powered) {
    return <Empty title="RECEIVER OFF" body="Power on the radio to start listening." />;
  }
  if (reading.state === 'noise') {
    return <Empty title="NO SIGNAL" body="Only static. Turn the dial slowly. Stations are narrow, and signal meter bars appear before audio locks." />;
  }
  if (reading.state === 'weak' && station) {
    return <Empty title="WEAK SIGNAL" body="There is a carrier here. Fine tune with the small step buttons or the keyboard arrows on the dial." />;
  }
  if (reading.state === 'veiled') {
    return <Empty title="BURIED CARRIER" body="A transmission is here but it will not come through yet. Something you have not decoded is the key. Check the clues you already have." />;
  }
  if (!station) return null;

  const tx = station.transmission;
  const isSolved = solved.includes(tx.id);

  return (
    <article aria-label={`Transmission from ${station.name}`} className="space-y-4">
      <header>
        <p className="text-[10px] tracking-[0.3em] text-phosphor/60">{station.kind.toUpperCase()} SIGNAL</p>
        <h2 className="font-display text-2xl text-amber-dial glow-amber">{station.name}</h2>
        <p className="text-sm text-amber-dial/70">{tx.summary}</p>
      </header>
      <MetaGrid tx={tx} station={station} />
      <Waveform active={true} className="h-20" />
      <div className="flex flex-wrap items-center gap-3">
        <PlayButton tx={tx} source="live" />
        {tx.clue && (
          <button type="button" className="btn-hw flex items-center gap-2" onClick={() => actions.openDecoder(tx.id)}>
            <KeyRound size={14} aria-hidden /> {isSolved ? 'REVIEW DECODE' : 'OPEN DECODER'}
          </button>
        )}
      </div>
      <Transcript tx={tx} />
    </article>
  );
}

function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-2 text-center">
      <h2 className="font-display text-xl tracking-[0.3em] text-amber-dial/80">{title}</h2>
      <p className="max-w-md text-sm text-amber-dial/60">{body}</p>
    </div>
  );
}
