// OFF THE PAGE'S THREAD: the makings of the world that are numbers alone and took the page's thread longest
// when the pipeline was first made (./prebuild.ts). Each is the page's own function, so the numbers are the same to
// the bit. Nothing here reads a clock, the browser's random numbers, or the page.
import { makeBlueTile, makeVapourNoiseData } from './vapour/noise';
import { flatSlots, makeSlots, slotsKey } from './weather/slots';
import { buildNoiseData } from './shared/noise';
import { fitCloud, type CloudFit, type CloudFitInput } from './glass/shape';

export interface PrebuildAsk {
  seed: number; vapourSize: number; noiseSize: number; blueSize: number; fit: CloudFitInput;
  /** The rain's lists of slots: a list a count, each made from the fit's lobes. */
  slots: { counts: number[]; k: number; rain: { crownShare: number; areaM: number[]; areaMidM?: number[] }; g: number; S: number; poolMmH?: number };
}
export type PrebuildAnswer =
  | { part: 'vapour'; bytes: Uint8Array }
  | { part: 'noise'; bytes: Uint8Array }
  | { part: 'fit'; fit: CloudFit }
  | { part: 'slots'; key: string; a: Float32Array; b: Float32Array; /** The list as numbers alone (`flatSlots`). */ flat: Float64Array }
  | { part: 'blue'; bytes: Uint8Array }
  | { part: 'end' };

const scope = self as unknown as { onmessage: ((event: { data: PrebuildAsk }) => void) | null; postMessage(answer: PrebuildAnswer, transfer?: ArrayBufferLike[]): void };
scope.onmessage = (event) => {
  const ask = event.data;
  // The fit first: the pipeline asks for it first.
  const fit = fitCloud(ask.fit);
  scope.postMessage({ part: 'fit', fit }, fit.clouds.flatMap((cloud) => [cloud.P.buffer, cloud.N.buffer, cloud.R.buffer]));
  const lobes = fit.lobes, of = ask.slots;
  for (const count of of.counts) {
    const made = makeSlots(ask.seed, count, lobes, of.k, of.rain, of.g, of.S, of.poolMmH);
    const flat = flatSlots(made.list);
    scope.postMessage({ part: 'slots', key: slotsKey(ask.seed, count, lobes, of.k, of.rain, of.g, of.S, of.poolMmH), a: made.a, b: made.b, flat }, [made.a.buffer, made.b.buffer, flat.buffer]);
  }
  const blue = makeBlueTile(ask.seed, ask.blueSize);
  scope.postMessage({ part: 'blue', bytes: blue }, [blue.buffer]);
  const noise = buildNoiseData(ask.seed, ask.noiseSize);
  scope.postMessage({ part: 'noise', bytes: noise }, [noise.buffer]);
  const vapour = makeVapourNoiseData(ask.seed, ask.vapourSize);
  scope.postMessage({ part: 'vapour', bytes: vapour }, [vapour.buffer]);
  scope.postMessage({ part: 'end' });
};
