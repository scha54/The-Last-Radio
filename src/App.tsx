import { useEffect } from 'react';
import { Archive, BookOpen, KeyRound, Radio, Tower } from './components/icons';
import { ArchivePanel } from './components/ArchivePanel';
import { DecoderPanel } from './components/DecoderPanel';
import { NotesPanel } from './components/NotesPanel';
import { RadioPanel } from './components/RadioPanel';
import { StationsPanel } from './components/StationsPanel';
import { Toast } from './components/Toast';
import { TransmissionPanel } from './components/TransmissionPanel';
import { mixFor } from './engine/mix';
import { useActions, useApp, useRadio, useReading } from './state/RadioContext';
import { syncDiscovery, type TabId } from './state/store';

const TABS: { id: TabId; label: string; icon: typeof Radio }[] = [
  { id: 'transmission', label: 'Signal', icon: Radio },
  { id: 'decoder', label: 'Decoder', icon: KeyRound },
  { id: 'archive', label: 'Archive', icon: Archive },
  { id: 'stations', label: 'Stations', icon: Tower },
  { id: 'notes', label: 'Case', icon: BookOpen },
];

/** Bridges application state to the audio engine and discovery logging. */
function useRadioEffects() {
  const { audio, store, player } = useRadio();
  const powered = useApp((s) => s.powered);
  const volume = useApp((s) => s.volume);
  const frequency = useApp((s) => s.frequency);
  const reading = useReading();
  const stationId = reading.state === 'tuned' ? reading.station?.transmission.id : undefined;
  const mix = mixFor(reading, powered);

  useEffect(() => {
    if (powered) void audio.start();
    else void audio.shutdown();
  }, [powered, audio]);

  useEffect(() => audio.setVolume(volume), [volume, audio]);
  useEffect(() => audio.setLevels(mix), [mix.noise, mix.carrier, audio]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!powered) player.stop();
  }, [powered]); // eslint-disable-line react-hooks/exhaustive-deps

  // Live playback follows the dial. Moving off the station cuts the recording.
  useEffect(() => {
    if (player.source === 'live' && player.playingId !== stationId) player.stop();
  }, [stationId, frequency]); // eslint-disable-line react-hooks/exhaustive-deps

  // Log new discoveries once the dial settles on a station.
  useEffect(() => {
    const t = window.setTimeout(() => syncDiscovery(store), 400);
    return () => window.clearTimeout(t);
  }, [frequency, powered, store, stationId]);
}

export function App() {
  useRadioEffects();
  const tab = useApp((s) => s.tab);
  const discovered = useApp((s) => s.discovered);
  const actions = useActions();
  const count = Object.keys(discovered).length;

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-4 p-3 sm:p-6">
      <a href="#panel" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-black focus:p-2 focus:text-amber-dial">
        Skip to panel
      </a>
      <div className="grid flex-1 gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <RadioPanel />
        <section className="screen flex min-h-[28rem] flex-col rounded-xl">
          <div role="tablist" aria-label="Receiver panels" className="flex flex-wrap border-b border-char-600">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                role="tab"
                id={`tab-${id}`}
                aria-selected={tab === id}
                aria-controls="panel"
                onClick={() => actions.setTab(id)}
                className={`flex items-center gap-2 px-4 py-3 text-xs tracking-[0.2em] ${tab === id ? 'border-b-2 border-amber-dial text-amber-dial' : 'text-amber-dial/50 hover:text-amber-dial/80'}`}
              >
                <Icon size={14} aria-hidden />
                {label.toUpperCase()}
                {id === 'archive' && count > 0 ? ` (${count})` : ''}
              </button>
            ))}
          </div>
          <div id="panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="flex-1 overflow-y-auto p-4 sm:p-6">
            {tab === 'transmission' && <TransmissionPanel />}
            {tab === 'decoder' && <DecoderPanel />}
            {tab === 'archive' && <ArchivePanel />}
            {tab === 'stations' && <StationsPanel />}
            {tab === 'notes' && <NotesPanel />}
          </div>
        </section>
      </div>
      <footer className="text-center text-[10px] tracking-[0.3em] text-amber-dial/30">
        ALL STATIONS ARE FICTIONAL. AUDIO IS SYNTHESIZED IN YOUR BROWSER.
      </footer>
      <Toast />
    </div>
  );
}
