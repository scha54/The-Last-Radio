---
inclusion: always
---
# Architecture constraints
- Dependency direction: domain, data, engine, storage, audio, state, components. Never import upward.
- `src/engine` is pure. No React, no `window`, no `document`, no timers.
- All browser audio goes through `AudioEngine`. Components never create `AudioContext`.
- Persisted data goes through `src/storage/persistence.ts` and must be validated on load. Bump `Progress.version` on shape changes.
- Content lives in `src/data/stations.ts`. Every clue must be solvable and must name the frequency of the station it unlocks. `stations.test.ts` enforces this.
- Keep stations at least 0.3 MHz apart.
- No paid APIs, API keys or proprietary dependencies. The app must run offline after install.
