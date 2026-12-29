// THE WORLD'S HEAVY NUMBERS, MADE AHEAD AND OFF THE PAGE'S THREAD (the lead's order of Dec 28, 2026: no single task
// of the page over about 50 ms). The pipeline's first making built the vapour's noise, the sky's noise and the large
// cloud's fitted meshes in the page's own thread: MEASURED Dec 28, 2026 (dev build, this sandbox's processor), 1.5 s,
// 0.25 s and 0.6 s of a 3.0 s making, with the first page already in sight and deaf to a finger meanwhile; the rain's
// lists of slots and the vapour's dither tile were 0.1 s and 0.03 s more. Here a worker makes the same by the same
// functions and the page keeps them for the pipeline to take (`prime...`).
// A browser with no worker, or one whose worker fails, loses nothing: the pipeline makes them itself, as before.
import { primeBlueTile, primeVapourNoiseData } from './vapour/noise';
import { primeSlots, slotsOfFlat } from './weather/slots';
import { primeNoiseData } from './shared/noise';
import { primeCloudFit } from './glass/shape';
import { VAPOUR } from './vapour/settings';
import { cloudFitInput, fitStartHeightM, slotCountsHeld, SLOT_REST, type PipelineConfig } from './pipeline';
import type { PrebuildAnswer, PrebuildAsk } from './prebuild.worker';

/** The size of the sky's noise (./shared/noise.ts, `buildNoise`'s own). */
const NOISE_SIZE = 64;

/** What a page's pipeline will ask for, for a seed and a layout. */
export function prebuildAsk(config: PipelineConfig, seed: number, layout: Parameters<typeof cloudFitInput>[1], level: Parameters<typeof cloudFitInput>[3]): PrebuildAsk {
  return {
    seed, vapourSize: VAPOUR.noise.size, noiseSize: NOISE_SIZE, blueSize: VAPOUR.blueTile, fit: cloudFitInput(config, layout, false, level, fitStartHeightM(config)),
    slots: { counts: slotCountsHeld(config, layout, false, level), ...SLOT_REST },
  };
}

/** Makes them in a worker; resolves when all are kept, or at once where that cannot be. Never rejects. */
export function prebuildWorld(ask: PrebuildAsk): Promise<void> {
  return new Promise((resolve) => {
    if (typeof Worker === 'undefined') return resolve();
    let worker: Worker;
    try { worker = new Worker(new URL('./prebuild.worker.ts', import.meta.url), { type: 'module' }); } catch { return resolve(); }
    const end = (): void => { worker.terminate(); resolve(); };
    worker.onmessage = (event: MessageEvent<PrebuildAnswer>) => {
      const answer = event.data;
      if (answer.part === 'fit') primeCloudFit(ask.fit, answer.fit);
      else if (answer.part === 'slots') primeSlots(answer.key, { a: answer.a, b: answer.b, list: slotsOfFlat(answer.flat) });
      else if (answer.part === 'blue') primeBlueTile(ask.seed, ask.blueSize, answer.bytes);
      else if (answer.part === 'noise') primeNoiseData(ask.seed, ask.noiseSize, answer.bytes);
      else if (answer.part === 'vapour') primeVapourNoiseData(ask.seed, ask.vapourSize, answer.bytes);
      else end();
    };
    worker.onerror = end;
    worker.onmessageerror = end;
    worker.postMessage(ask);
  });
}
