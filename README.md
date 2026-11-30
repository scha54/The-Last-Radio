# The Last Radio

An interactive shortwave radio mystery. Tune a vintage receiver from 0 to 30 MHz, listen to fictional stations, decode hidden messages and follow clues through a forgotten network.

Runs fully in the browser. No API keys, no paid services, no backend.

## Quick start
```bash
npm install
npm run dev        # http://localhost:5173
```
Click **POWER ON** (browsers require a click before audio can start).

| Script | Purpose |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Typecheck and production build to `dist/` |
| `npm run preview` | Serve the build |
| `npm test` | Unit and integration tests (Vitest) |
| `npm run lint` | ESLint |
| `npm run validate` | Typecheck, lint and tests |

## How to play
Power on, turn the tuning knob (drag it, use arrow keys, the dial slider, step buttons, SEEK or direct entry) and watch the signal meter. Stations are narrow, so fine tune. When the LOCK lamp lights, the transmission is logged to the Archive. When the CODE lamp lights, open the Decoder. The **Case** tab tracks the mystery and a field-guide checklist. See [DEMO.md](DEMO.md) for a guided run.

## Architecture
```
src/
  domain/      Types only (Station, Transmission, Clue, Progress)
  data/        Seed stations and the mystery chain
  engine/      Pure logic: signal, morse, cipher, mix, progression, speechAssets (manifest lookup for optional recorded speech)
  storage/     KeyValueStore interface, validated load/save
  audio/       AudioEngine: Web Audio static/carrier/Morse + optional recorded speech + speechSynthesis
  state/       Zustand store, discovery logic, React context and player
  components/  Presentational panels (radio, signal, decoder, archive, stations, case)
```
Dependencies point downward only. `engine` has no React or DOM access, so it is unit-tested directly.

- **Signal model:** quadratic reception curve with 0.2 MHz half-width. Locked stations are capped at 0.3 strength and reported as "buried" until their prerequisite clue is decoded.
- **Discovery:** the dial settles for 400 ms, then a locked station is logged once.
- **Audio:** filtered noise loop with a slow wobble, carrier tone for silent stations, sine beeps for Morse (ITU timing), optional recorded speech files per transcript line (listed in `src/data/speechAssets.ts`, served from `public/speech/`, none shipped), with browser `speechSynthesis` as the fallback. Voice quality of the fallback depends on the voices installed on your system.
- **Persistence:** `localStorage` under `the-last-radio/progress`. Corrupt data resets to defaults. Swap `KeyValueStore` for IndexedDB or a Supabase adapter without touching the rest.

## Configuration
None required. The app is local-first and works offline.

### Optional: Supabase progress sync
`src/storage/supabase.ts` provides an adapter that talks to the Supabase REST API with `fetch` (no extra dependency). It does nothing unless both variables are set:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Create the table (SQL editor):

```sql
create table progress (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);
alter table progress enable row level security;
-- Anyone with the anon key can read and write any row. Use only for casual, non-sensitive progress,
-- or replace with per-user policies using Supabase Auth.
create policy "open read" on progress for select using (true);
create policy "open insert" on progress for insert with check (true);
create policy "open update" on progress for update using (true);
```

Use `readSupabaseConfig(import.meta.env, profileId)` and `createSupabaseProgress(config, fetch)`. `pull()` returns validated `Progress` (corrupt data becomes defaults) or `null`, and `push()` upserts. The adapter is not wired into the UI by default.

## Deployment
Static site, free tiers work.
- **Vercel:** import the repo. Framework Vite, build `npm run build`, output `dist`. `vercel.json` is included.
- **Netlify:** import the repo. `netlify.toml` is included.

## Adding content
Add a station to `src/data/stations.ts`. Keep at least 0.3 MHz between stations. Any clue must be solvable and must name the frequency it unlocks. `npx vitest run src/data` checks this.

## Kiro workflow
`.kiro/specs/the-last-radio/` holds requirements, design and tasks. `.kiro/steering/` holds conventions, architecture and content rules. `.kiro/agents/` defines frontend, audio, transmission-writer and tester agents. `.kiro/hooks/` runs lint, tests, content validation and docs updates on file changes.

## Known limitations
- Voices use the browser's speech synthesis, so they sound different per platform.
- Audio has not been judged by ear on every browser yet (task M13).
- Progress is per browser. Cross-device sync is not implemented.

## Operations
Deploy, rollback, CI, monitoring and security headers are covered in [OPERATIONS.md](OPERATIONS.md).
