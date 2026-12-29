// OFF THE PAGE'S THREAD: the makings of the world that are numbers alone and took the page's thread longest
// when the pipeline was first made (./prebuild.ts). Each is the page's own function, so the numbers are the same to
// the bit. Nothing here reads a clock, the browser's random numbers, or the page.
import { makeBlueTile, makeVapourNoiseData } from './vapour/noise';
import { flatSlots, makeSlots, slotsKey } from './weather/slots';
import { makePicks, type PickRun, type PickAsk } from './weather/picks';
import { buildNoiseData } from './shared/noise';
import { fitCloud, type CloudFit, type CloudFitInput } from './glass/shape';
import { VAPOUR } from './vapour/settings';
import { layoutAsk } from './asks';
import type { PipelineConfig } from './pipeline';

/** The sizes the three that ask for the seed alone are made at when nobody names them (`parts: 'seed'`, ./early.ts): the pipeline's own (the sky's noise: ./shared/noise.ts, `buildNoise`). */
export const SEED_SIZES = { vapourSize: VAPOUR.noise.size, noiseSize: 64, blueSize: VAPOUR.blueTile } as const;

export interface PrebuildAsk {
  seed: number; vapourSize: number; noiseSize: number; blueSize: number; fit: CloudFitInput;
  /**
   * Which of them: left out, all five (as ever). 'seed': the three the seed alone gives, at the ask's sizes, or at
   * `SEED_SIZES` where the ask names none (./early.ts), the sizes said first (`part: 'sizes'`); the fit and the
   * lists are not read. 'layout': the fit and the rain's lists alone.
   */
  parts?: 'seed' | 'layout';
  /**
   * With 'layout' and no fit and no lists named: the layout whose fit and lists are asked for, and the blocks of
   * the configuration they are made from (./early.ts, before the 3D program is in hand). The worker works the ask
   * out by the pipeline's own rules (./asks.ts) and says it first (`part: 'asked'`), so whoever takes the numbers
   * can tell they are the ones its pipeline asks for.
   */
  of?: LayoutOf;
  /** The rain's lists of slots: a list a count, each made from the fit's lobes. */
  slots: {
    counts: number[]; k: number; rain: { crownShare: number; areaM: number[]; areaMidM?: number[] }; g: number; S: number; poolMmH?: number;
    /** The runs the pipeline cuts the lists into at its making (./weather/picks.ts): each made with its count's list. Left out: none. */
    picks?: PickAsk[];
  };
}
/** A layout and the blocks of the configuration its fit and lists read (`PipelineConfig`'s `camera`, `world`, `motion`). */
export interface LayoutOf { layout: 'desktop' | 'ipad' | 'iphone'; config: Pick<PipelineConfig, 'camera' | 'world' | 'motion'> }
export type PrebuildAnswer =
  | { part: 'asked'; fit: CloudFitInput; slots: PrebuildAsk['slots'] }
  | { part: 'vapour'; bytes: Uint8Array }
  | { part: 'noise'; bytes: Uint8Array }
  | { part: 'fit'; fit: CloudFit }
  | { part: 'slots'; key: string; a: Float32Array; b: Float32Array; /** The list as numbers alone (`flatSlots`). */ flat: Float64Array; /** The list's runs, an asking each (`makePicks`). */ picks: { ask: PickAsk; runs: PickRun[] }[] }
  | { part: 'blue'; bytes: Uint8Array }
  | { part: 'sizes'; vapourSize: number; noiseSize: number; blueSize: number }
  | { part: 'end' };

const scope = self as unknown as { onmessage: ((event: { data: PrebuildAsk | Pick<PrebuildAsk, 'seed' | 'parts' | 'of'> }) => void) | null; postMessage(answer: PrebuildAnswer, transfer?: ArrayBufferLike[]): void };
scope.onmessage = (event) => {
  const ask = event.data;
  if (ask.parts !== 'seed') {
    let all = ask as PrebuildAsk;
    if (all.fit === undefined && ask.of !== undefined) {
      // A page holds every level's rungs and lists, so the level named here changes nothing (./asks.ts).
      const made = layoutAsk(ask.of.config as PipelineConfig, ask.of.layout, 'high');
      all = { ...all, ...made };
      scope.postMessage({ part: 'asked', ...made });
    }
    // The fit first: the pipeline asks for it first.
    const fit = fitCloud(all.fit);
    scope.postMessage({ part: 'fit', fit }, fit.clouds.flatMap((cloud) => [cloud.P.buffer, cloud.N.buffer, cloud.R.buffer]));
    const lobes = fit.lobes, of = all.slots;
    for (const count of of.counts) {
      const made = makeSlots(all.seed, count, lobes, of.k, of.rain, of.g, of.S, of.poolMmH);
      const flat = flatSlots(made.list);
      // The list's runs before the list leaves this thread: they are cut from its two attributes.
      const picks = (of.picks ?? []).filter((pick) => pick.count === count).map((pick) => ({ ask: pick, runs: makePicks(made, pick) }));
      scope.postMessage({ part: 'slots', key: slotsKey(all.seed, count, lobes, of.k, of.rain, of.g, of.S, of.poolMmH), a: made.a, b: made.b, flat, picks }, [made.a.buffer, made.b.buffer, flat.buffer, ...picks.flatMap(({ runs }) => runs.flatMap((run) => [run.a.buffer, run.b.buffer]))]);
    }
  }
  if (ask.parts !== 'layout') {
    const named = ask as Partial<PrebuildAsk>;
    const sizes = { vapourSize: named.vapourSize ?? SEED_SIZES.vapourSize, noiseSize: named.noiseSize ?? SEED_SIZES.noiseSize, blueSize: named.blueSize ?? SEED_SIZES.blueSize };
    if (ask.parts === 'seed') scope.postMessage({ part: 'sizes', ...sizes });
    const blue = makeBlueTile(ask.seed, sizes.blueSize);
    scope.postMessage({ part: 'blue', bytes: blue }, [blue.buffer]);
    const noise = buildNoiseData(ask.seed, sizes.noiseSize);
    scope.postMessage({ part: 'noise', bytes: noise }, [noise.buffer]);
    const vapour = makeVapourNoiseData(ask.seed, sizes.vapourSize);
    scope.postMessage({ part: 'vapour', bytes: vapour }, [vapour.buffer]);
  }
  scope.postMessage({ part: 'end' });
};
