# Requirements: The Last Radio

A browser-based shortwave receiver. The player tunes fictional stations, decodes hidden messages and follows clues through a connected mystery. Runs locally with no paid services or API keys.

## R1. Radio interface
**User story:** As a player, I want to operate a vintage receiver so the experience feels physical.
1. The dial covers 0 to 30 MHz and shows the frequency to three decimals.
2. I can tune with a draggable knob, a dial slider, step buttons (1, 0.1, 0.005 MHz), seek buttons and direct numeric entry.
3. A segmented signal meter and status line reflect reception quality (no carrier, weak, buried, locked).
4. Power, lock and code indicators are lit according to state.
5. Direct entry outside 0 to 30 shows an error and does not change the frequency.
6. Every control works with the keyboard and has an accessible name.

## R2. Signal simulation and discovery
1. Each station has a reception curve around its frequency. Strength falls to zero at 0.2 MHz away.
2. Strength at or above 0.6 locks the station. Between 0.08 and 0.6 it is weak. Below 0.08 only noise is heard.
3. Stations can be silence, noise, ordinary, mystery or rare. Locked stations (see R7) are heard only as a buried carrier.
4. Locking a station while powered on logs it to the archive once, with a timestamp.
5. Nothing is logged while the radio is off.

## R3. Transmissions
1. Each transmission has station ID, frequency, location, timestamp, language, signal strength, audio mode, transcript and summary.
2. The signal panel shows these fields, a waveform, a play/pause control and the transcript.
3. The current transcript line is highlighted while audio plays.
4. Playback stops when the player tunes away from a live transmission.

## R4. Audio
1. Static is synthesized with the Web Audio API. Its level follows reception quality.
2. Speech plays an optional recorded asset per transcript line when the manifest lists one. Otherwise, or if the asset fails to load or play, it uses the browser speechSynthesis API. When that is missing too, the transcript advances on a timer and the UI says so.
3. Morse is rendered as beeps with ITU timing.
4. Volume is adjustable and persisted.
5. Audio starts only after a user gesture (Power on).
6. If Web Audio is unavailable the app still works visually.

## R5. Decoder
1. Clues use Morse, Caesar or Atbash.
2. Morse: play the signal, build code on a dot/dash pad with live translation, open a reference chart, submit a text answer.
3. Caesar and Atbash: choose a cipher and shift, see a live preview, submit it.
4. Answers are compared ignoring case and extra whitespace.
5. A hint is available for each clue. Wrong answers show an error. Correct answers mark the clue solved and show the lead.

## R6. Archive and profiles
1. The archive lists discovered transmissions, newest first, with playback, transcript, metadata and a Tune button.
2. Station profiles show origin, era, background and history for stations the player has logged.
3. Progress is stored in the browser and survives reload. Corrupt stored data falls back to defaults.
4. The player can reset all progress after confirming.

## R7. Mystery progression
1. The chain is LANTERN (7.125) to SKERROW (11.430) to ORPHEUS (17.760) to TERMINUS (23.980).
2. Each station in the chain stays buried until the previous clue is decoded.
3. Ordinary stations carry hints toward the chain (for example 5.810 names 7.125).
4. The Case tab shows chain progress and a field-guide checklist for the demo path.

## R8. Quality
1. TypeScript strict mode, ESLint and Vitest pass.
2. Unit tests cover Morse, ciphers, signal, mix, persistence and progression. Integration tests cover the full chain and the UI flow.
3. The README explains setup, architecture, configuration and deployment.
