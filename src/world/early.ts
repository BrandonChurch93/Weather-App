// THE NUMBERS A SEED ALONE GIVES, BEGUN BEFORE THE 3D PROGRAM IS ASKED FOR. The worker of ./prebuild.ts made all the
// world's heavy numbers in one row once the program was in hand, and the first 3D frame waited for the row whole:
// MEASURED by the lead on a rented Tesla T4, Dec 29, 2026 (the page before this, three sizes): "world numbers kept
// (2180 ms)", "(2214 ms)", "(2438 ms)", each of them time in which nothing else of the 3D picture went on. Three of
// the five (the vapour's noise, the sky's noise, the vapour's dither tile) ask for the seed and nothing else, and the
// vapour's noise is the longest of all (./prebuild.ts). So a page that will ask for the 3D picture begins those three
// when its first page stands, in the same worker's program, and keeps what comes back here: when the program is in
// hand ./prebuild.ts takes them from here and asks its own worker for the two that need the layout alone.
// Nothing here is the page's thread's work but the asking, and nothing here loads the world's program: this file
// holds no part of it. A browser with no worker, or whose worker fails, keeps nothing, and ./prebuild.ts asks for all.
import type { PrebuildAnswer, PrebuildAsk } from './prebuild.worker';

/** The three as they came back, with the sizes they were made at (the worker's own: `SEED_SIZES`). */
export interface SeedNumbers { vapourSize: number; noiseSize: number; blueSize: number; blue: Uint8Array | null; noise: Uint8Array | null; vapour: Uint8Array | null }

const asked = new Map<number, Promise<SeedNumbers | null>>();

/** Begins the three for a seed, once a seed on a page. */
export function seedNumbersAhead(seed: number): void {
  if (asked.has(seed)) return;
  asked.set(seed, new Promise((resolve) => {
    if (typeof Worker === 'undefined') return resolve(null);
    let worker: Worker;
    try { worker = new Worker(new URL('./prebuild.worker.ts', import.meta.url), { type: 'module' }); } catch { return resolve(null); }
    const kept: SeedNumbers = { vapourSize: 0, noiseSize: 0, blueSize: 0, blue: null, noise: null, vapour: null };
    const end = (whole: boolean): void => { worker.terminate(); resolve(whole ? kept : null); };
    worker.onmessage = (event: MessageEvent<PrebuildAnswer>) => {
      const answer = event.data;
      if (answer.part === 'sizes') { kept.vapourSize = answer.vapourSize; kept.noiseSize = answer.noiseSize; kept.blueSize = answer.blueSize; }
      else if (answer.part === 'blue') kept.blue = answer.bytes;
      else if (answer.part === 'noise') kept.noise = answer.bytes;
      else if (answer.part === 'vapour') kept.vapour = answer.bytes;
      else if (answer.part === 'end') end(true);
    };
    worker.onerror = () => end(false);
    worker.onmessageerror = () => end(false);
    const ask: Pick<PrebuildAsk, 'seed' | 'parts'> = { seed, parts: 'seed' };
    worker.postMessage(ask);
  }));
}

/** What was begun for a seed: null where nothing was. Resolves null where the worker failed. */
export function seedNumbersOf(seed: number): Promise<SeedNumbers | null> | null { return asked.get(seed) ?? null; }
