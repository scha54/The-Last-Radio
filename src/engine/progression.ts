import { MYSTERY_CHAIN } from '../data/stations';

export interface MysteryStatus {
  /** Chain transmissions discovered. */
  discovered: number;
  /** Clues solved on the chain. */
  solved: number;
  total: number;
  complete: boolean;
  /** Id of the next chain transmission the player can work on, if any. */
  next?: string;
}

export function mysteryStatus(discovered: ReadonlySet<string>, solved: ReadonlySet<string>): MysteryStatus {
  const chain = MYSTERY_CHAIN as readonly string[];
  const d = chain.filter((id) => discovered.has(id)).length;
  const s = chain.filter((id) => solved.has(id)).length;
  const complete = discovered.has(chain[chain.length - 1]);
  const next = chain.find((id) => !discovered.has(id) || (id !== chain[chain.length - 1] && !solved.has(id)));
  return { discovered: d, solved: s, total: chain.length, complete, next };
}

export interface DemoStep {
  id: string;
  label: string;
  done: boolean;
}

export function demoSteps(args: {
  powered: boolean;
  discovered: ReadonlySet<string>;
  solved: ReadonlySet<string>;
  played: ReadonlySet<string>;
}): DemoStep[] {
  const { powered, discovered, solved, played } = args;
  return [
    { id: 'power', label: 'Power on and listen to the static', done: powered },
    { id: 'tune', label: 'Tune to 7.125 MHz and find the beacon', done: discovered.has('t-lantern') },
    { id: 'listen', label: 'Play a transmission and read its transcript', done: played.size > 0 },
    { id: 'morse', label: 'Decode the Morse message in the Decoder tab', done: solved.has('t-lantern') },
    { id: 'follow', label: 'Follow the clue to 11.430 MHz', done: discovered.has('t-skerrow') },
    { id: 'rare', label: 'Chain the clues until TERMINUS (23.980) opens', done: discovered.has('t-terminus') },
    { id: 'archive', label: 'Review the saved discoveries in the Archive', done: discovered.size >= 3 },
  ];
}
