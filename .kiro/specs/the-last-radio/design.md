# Design: The Last Radio

## Overview
Local-first single-page app. No backend is required. All content is seeded in code and progress is stored in `localStorage` behind a small interface, so IndexedDB or Supabase can replace it later.

## Layers and boundaries
| Layer | Path | Depends on | Notes |
|---|---|---|---|
| Domain types | `src/domain` | none | Plain interfaces: Station, Transmission, Clue, Progress |
| Content | `src/data` | domain | Seed stations and the mystery chain |
| Engine | `src/engine` | domain, data | Pure functions: signal, morse, cipher, mix, progression. No DOM, no React |
| Storage | `src/storage` | domain, engine | `KeyValueStore` interface, validated load/save |
| Audio | `src/audio` | engine/morse | `AudioEngine` class around Web Audio, optional recorded speech assets and speechSynthesis fallback |
| State | `src/state` | all above | Zustand vanilla store, React context, player |
| UI | `src/components`, `src/App.tsx` | state | Presentational panels |

Rule: dependencies point downward only. Engine code never imports React or touches `window`.

## Data models
```ts
Station { id, callSign, name, frequency, origin, era, kind, bio, history[], requiresSolved?, transmission }
Transmission { id, stationId, frequency, location, timestamp, language, signalStrength, audioMode, transcript[], summary, tags[], clue? }
Clue { method: 'morse'|'caesar'|'atbash', answer, shift?, hint, lead }
Progress { version: 1, discovered: Record<txId, ISO time>, solved: txId[], lastFrequency, volume }
```

## Signal model
`stationStrength = (1 - |f - station.f| / 0.2)^2 * transmitterPower`. `readSignal` picks the strongest candidate. A station whose `requiresSolved` clue is unsolved is capped at 0.3 and reported as `veiled`.

## Discovery flow
Dial change, then a 400 ms settle timer, then `syncDiscovery(store)`. It logs a transmission only when powered on and the reading is `tuned`. The log call is idempotent.

## Audio flow
`mixFor(reading, powered)` returns static level and carrier flag. `App` pushes them into `AudioEngine.setLevels`. Playback goes through `RadioProvider.play`, which dispatches by `audioMode` (speech, morse, noise, silence) and tracks the active line.

## API contracts
There is no server API in the MVP. The persistence contract is:
```ts
interface KeyValueStore { getItem(k): string|null; setItem(k, v): void; removeItem(k): void }
```
A future Supabase adapter would implement the same load/save functions with the `Progress` shape.

## Error handling
- Storage failures are swallowed and the app keeps running in memory.
- Audio start failures return `false`. The UI keeps working silently.
- Missing speech synthesis falls back to a timed transcript.
- Invalid direct entry shows an inline alert.

## Accessibility
Knobs are `role="slider"` with arrow, page and home/end keys. Tabs use `role="tablist"`. Live regions announce lock state and toasts. Animations respect `prefers-reduced-motion`.

## Decisions
- Zustand vanilla store, so logic is testable without React.
- Synthesized audio and browser speech, so there are no assets, keys or licences to manage.
- Bandwidth 0.2 MHz so mouse tuning can find stations.
