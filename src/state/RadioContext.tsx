import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useStore } from 'zustand';
import { AudioEngine } from '../audio/AudioEngine';
import type { SignalReading, Transmission } from '../domain/types';
import { speechManifest } from '../data/speechAssets';
import { encodeMorse } from '../engine/morse';
import { resolveSpeechAssets } from '../engine/speechAssets';
import { selectReading, type AppState, type AppStore } from './store';

export interface Player {
  playingId?: string;
  /** Transcript line currently being spoken, or -1. */
  line: number;
  source?: 'live' | 'archive';
  play(tx: Transmission, source: 'live' | 'archive'): void;
  stop(): void;
}

interface RadioContextValue {
  store: AppStore;
  audio: AudioEngine;
  player: Player;
}

const Ctx = createContext<RadioContextValue | null>(null);

export function RadioProvider({ store, audio, children }: { store: AppStore; audio: AudioEngine; children: ReactNode }) {
  const [playingId, setPlayingId] = useState<string>();
  const [line, setLine] = useState(-1);
  const [source, setSource] = useState<'live' | 'archive'>();
  const tokenRef = useRef(0);

  const stop = useCallback(() => {
    tokenRef.current++;
    audio.stopAllPlayback();
    setPlayingId(undefined);
    setLine(-1);
    setSource(undefined);
  }, [audio]);

  const play = useCallback(
    (tx: Transmission, src: 'live' | 'archive') => {
      audio.stopAllPlayback();
      const token = ++tokenRef.current;
      const finish = () => {
        if (token !== tokenRef.current) return;
        setPlayingId(undefined);
        setLine(-1);
        setSource(undefined);
      };
      setPlayingId(tx.id);
      setSource(src);
      store.getState().markPlayed(tx.id);

      if (tx.audioMode === 'speech') {
        audio.speak(
          tx.transcript,
          {
            onLine: (i) => token === tokenRef.current && setLine(i),
            onEnd: finish,
          },
          resolveSpeechAssets(speechManifest, tx.id, tx.transcript.length),
        );
      } else if (tx.audioMode === 'morse' && tx.clue) {
        setLine(0);
        audio.playMorse(encodeMorse(tx.clue.answer), finish);
      } else {
        // Noise and silence have no voice track. Show the transcript, then end after a moment.
        setLine(0);
        window.setTimeout(finish, 3000);
      }
    },
    [audio, store],
  );

  useEffect(() => () => audio.stopAllPlayback(), [audio]);

  const player = useMemo<Player>(() => ({ playingId, line, source, play, stop }), [playingId, line, source, play, stop]);
  const value = useMemo(() => ({ store, audio, player }), [store, audio, player]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useRadio(): RadioContextValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useRadio must be used inside <RadioProvider>');
  return v;
}

export function useApp<T>(selector: (s: AppState) => T): T {
  return useStore(useRadio().store, selector);
}

export function useActions(): AppState {
  return useRadio().store.getState();
}

export function useReading(): SignalReading {
  const frequency = useApp((s) => s.frequency);
  const solved = useApp((s) => s.solved);
  return useMemo(() => selectReading({ frequency, solved }), [frequency, solved]);
}
