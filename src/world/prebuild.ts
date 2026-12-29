// THE WORLD'S HEAVY NUMBERS, MADE AHEAD AND OFF THE PAGE'S THREAD (the lead's order of Dec 28, 2026: no single task
// of the page over about 50 ms). The pipeline's first making built the vapour's noise, the sky's noise and the large
// cloud's fitted meshes in the page's own thread: MEASURED Dec 28, 2026 (dev build, this sandbox's processor), 1.5 s,
// 0.25 s and 0.6 s of a 3.0 s making, with the first page already in sight and deaf to a finger meanwhile; the rain's
// lists of slots and the vapour's dither tile were 0.1 s and 0.03 s more. Here a worker makes the same by the same
// functions and the page keeps them for the pipeline to take (`prime...`).
// A browser with no worker, or one whose worker fails, loses nothing: the pipeline makes them itself, as before.
import { primeBlueTile, primeVapourNoiseData } from './vapour/noise';
import { primeSlots, slotsOfFlat } from './weather/slots';
import { primePicks } from './weather/picks';
import { primeNoiseData } from './shared/noise';
import { primeCloudFit } from './glass/shape';
import { VAPOUR } from './vapour/settings';
import { layoutAsk } from './asks';
import type { cloudFitInput, PipelineConfig } from './pipeline';
import { layoutNumbersOf, seedNumbersOf } from './early';
import type { PrebuildAnswer, PrebuildAsk } from './prebuild.worker';

/** The size of the sky's noise (./shared/noise.ts, `buildNoise`'s own; the worker's `SEED_SIZES` holds the same). */
const NOISE_SIZE = 64;

/** A turn of the page's own: what follows runs in a task after this one (no clock: a message to itself). At once where there is no channel. */
const turn = (): Promise<void> => new Promise((resolve) => {
  if (typeof MessageChannel === 'undefined') return resolve();
  const channel = new MessageChannel();
  channel.port1.onmessage = () => { channel.port1.close(); resolve(); };
  channel.port2.postMessage(0);
});

/** What a page's pipeline will ask for, for a seed and a layout. */
export function prebuildAsk(config: PipelineConfig, seed: number, layout: Parameters<typeof cloudFitInput>[1], level: Parameters<typeof cloudFitInput>[3]): PrebuildAsk {
  return { seed, vapourSize: VAPOUR.noise.size, noiseSize: NOISE_SIZE, blueSize: VAPOUR.blueTile, ...layoutAsk(config, layout, level) };
}

/**
 * Makes them in a worker; resolves when all are kept, or at once where that cannot be. Never rejects.
 * The three the seed alone gives may have been begun before the program was in hand (./early.ts): then this worker is
 * asked for the fit and the rain's lists alone, the two go on side by side, and the three are taken when they come.
 * The fit and the lists may have been begun then too: they are taken where they were asked for by this ask.
 * Where they did not come whole at the pipeline's sizes (the worker failed, a size is another), a worker is asked for
 * the three after all, so the page's thread makes none of them.
 */
export function prebuildWorld(ask: PrebuildAsk): Promise<void> {
  const keep = (answer: Extract<PrebuildAnswer, { part: 'fit' | 'slots' }>): void => {
    if (answer.part === 'fit') { primeCloudFit(ask.fit, answer.fit); return; }
    // The list's runs are kept by the list itself (the object the pipeline's `buildSlots` is handed), so no other list's are taken for them.
    const made = { a: answer.a, b: answer.b, list: slotsOfFlat(answer.flat) };
    primeSlots(answer.key, made);
    for (const { ask: of, runs } of answer.picks) primePicks(made, of, runs);
  };
  const run = (parts?: PrebuildAsk['parts']): Promise<void> => new Promise((resolve) => {
    if (typeof Worker === 'undefined') return resolve();
    let worker: Worker;
    try { worker = new Worker(new URL('./prebuild.worker.ts', import.meta.url), { type: 'module' }); } catch { return resolve(); }
    const end = (): void => { worker.terminate(); resolve(); };
    worker.onmessage = (event: MessageEvent<PrebuildAnswer>) => {
      const answer = event.data;
      if (answer.part === 'fit' || answer.part === 'slots') keep(answer);
      else if (answer.part === 'blue') primeBlueTile(ask.seed, ask.blueSize, answer.bytes);
      else if (answer.part === 'noise') primeNoiseData(ask.seed, ask.noiseSize, answer.bytes);
      else if (answer.part === 'vapour') primeVapourNoiseData(ask.seed, ask.vapourSize, answer.bytes);
      else if (answer.part === 'end') end();
    };
    worker.onerror = end;
    worker.onmessageerror = end;
    worker.postMessage(parts === undefined ? ask : { ...ask, parts });
  });
  const ahead = seedNumbersOf(ask.seed), aheadLaid = layoutNumbersOf(ask.seed);
  if (ahead === null && aheadLaid === null) return run();
  // The fit and the lists begun before the program was in hand (./early.ts) are this pipeline's where the worker
  // asked by this very ask, to the letter; where it did not (another layout since), a worker is asked for them now.
  const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
  const laid = aheadLaid === null ? run('layout') : aheadLaid.then((kept) => {
    if (kept === null || !same(kept.asked.fit, ask.fit) || !same(kept.asked.slots, ask.slots)) return run('layout');
    // Each in a turn of its own, as a worker's answers come: this is asked in the tick that works out what the other
    // tabs will need, and a list unpacked in that same task made it the longer (MEASURED Dec 29, 2026, a
    // software-drawn browser, a build with its names: 6 to 28 ms more of a task of 110 to 138 ms).
    return kept.answers.reduce((before, answer) => before.then(turn).then(() => keep(answer)), Promise.resolve());
  });
  const seeded = ahead === null ? run('seed') : ahead.then((kept) => {
    if (kept === null || kept.blue === null || kept.noise === null || kept.vapour === null || kept.blueSize !== ask.blueSize || kept.noiseSize !== ask.noiseSize || kept.vapourSize !== ask.vapourSize) return run('seed');
    primeBlueTile(ask.seed, ask.blueSize, kept.blue);
    primeNoiseData(ask.seed, ask.noiseSize, kept.noise);
    primeVapourNoiseData(ask.seed, ask.vapourSize, kept.vapour);
    return undefined;
  });
  return Promise.all([laid, seeded]).then(() => undefined);
}
