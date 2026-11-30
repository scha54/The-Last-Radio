import type { SpeechManifest } from '../engine/speechAssets';

/**
 * Optional per-line audio for transmissions, keyed by transmission id.
 * Drop files under `public/speech/` and list them here, for example:
 *   'tx-id': ['/speech/tx-id/0.ogg', null, '/speech/tx-id/2.ogg']
 * A null or missing entry falls back to speechSynthesis for that line.
 * Only self-made or freely licensed audio belongs here. The app ships with none.
 */
export const speechManifest: SpeechManifest = {};
