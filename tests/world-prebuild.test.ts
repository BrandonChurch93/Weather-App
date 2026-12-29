// THE WORLD'S HEAVY NUMBERS ARE MADE OFF THE PAGE'S THREAD (src/world/prebuild.ts, Dec 28, 2026). A visitor's first
// 3D frame made the pipeline in the page's own thread with the first page already in sight: MEASURED on a rented
// Tesla T4 by the lead (Dec 28, 2026, 6:00 PM MST, headless Chrome, one run a size), one task of 2.7 to 3.1 s right
// after the 3D context was made, on every size; on this sandbox's dev build the making was 3.0 s, of which the
// vapour's noise 1.5 s, the cloud's fit and meshes 0.6 s, the sky's noise 0.25 s. A worker now makes those (and the
// rain's lists and the dither tile) by the page's own functions, and the pipeline takes them. Here: what the worker
// is asked for is what the pipeline asks for, what is kept is what is handed out, and the numbers are the same.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cloudFitInput, fitStartHeightM, flightPickAsks, slotCountsHeld, SLOT_REST, type PipelineConfig } from '../src/world/pipeline';
import { prebuildAsk } from '../src/world/prebuild';
import { fitCloud, primeCloudFit } from '../src/world/glass/shape';
import { buildSlots, flatSlots, makeSlots, primeSlots, slotsKey, slotsOfFlat } from '../src/world/weather/slots';
import { makePicks, picksOf, primePicks } from '../src/world/weather/picks';
import { RAIN } from '../src/world/weather/settings';
import { SEA_COST } from '../src/world/water/cost';
import { buildBlueTile, buildVapourNoiseData, makeBlueTile, makeVapourNoiseData, primeBlueTile, primeVapourNoiseData } from '../src/world/vapour/noise';
import { buildNoise, buildNoiseData, primeNoiseData } from '../src/world/shared/noise';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as PipelineConfig;
const text = (path: string): string => readFileSync(path, 'utf8');

describe('the world\'s heavy numbers, made ahead', () => {
  it('asks the worker for the fit the page\'s pipeline asks for: the layout\'s, a page\'s rungs, the named starting height', () => {
    for (const layout of ['desktop', 'iphone', 'ipad'] as const) {
      const ask = prebuildAsk(config, 7, layout, 'medium');
      expect(ask.fit).toEqual(cloudFitInput(config, layout, false, 'high', fitStartHeightM(config))); // a page holds every rung whatever its level
      expect(ask.slots.counts).toEqual(slotCountsHeld(config, layout, false, 'low'));
      expect(ask.slots).toMatchObject(SLOT_REST);
    }
    const pipeline = text('src/world/pipeline.ts');
    expect(pipeline).toContain('const fitOf = cloudFitInput(config, layout, capture, level, heightM), fit = fitCloud(fitOf);');
    expect(pipeline).toContain('layout: f.layout, level, capture: f.capture, heightM: fitStartHeightM(context.config as unknown as PipelineConfig), meetLater: true,');
  });

  it('a fit kept is handed out once, to the same ask alone, and is the page\'s own numbers', () => {
    const input = cloudFitInput(config, 'desktop', false, 'high', fitStartHeightM(config));
    const own = fitCloud(input);
    const kept = fitCloud(structuredClone(input)); // as a worker makes it: from a copy of the ask
    expect(kept.lobes).toEqual(own.lobes);
    expect(kept.clouds.length).toBe(input.details.length);
    kept.clouds.forEach((cloud, n) => { expect(cloud.P).toEqual(own.clouds[n].P); expect(cloud.N).toEqual(own.clouds[n].N); });
    primeCloudFit(input, kept);
    expect(fitCloud(cloudFitInput(config, 'iphone', false, 'high', fitStartHeightM(config)))).not.toBe(kept);
    expect(fitCloud(input)).toBe(kept);
    expect(fitCloud(input)).not.toBe(kept);
  });

  it('the noises, the dither tile and a list of slots kept are the ones handed out, and equal the page\'s own', () => {
    const size = 8;
    const vapour = makeVapourNoiseData(3, size);
    primeVapourNoiseData(3, size, vapour);
    expect(buildVapourNoiseData(3, size)).toBe(vapour);
    expect(makeVapourNoiseData(3, size)).toEqual(vapour);
    const blue = makeBlueTile(3, 16);
    primeBlueTile(3, 16, blue);
    expect(buildBlueTile(3, 16)).toBe(blue);
    const noise = buildNoiseData(3, size);
    primeNoiseData(3, size, noise);
    expect(buildNoise(3, size).image.data).toBe(noise);
    expect(buildNoise(3, size).image.data).toEqual(noise); // taken once: made again, the same bytes
    const lobes = fitCloud(cloudFitInput(config, 'desktop', false, 'high', fitStartHeightM(config))).lobes;
    const args = [3, 40, lobes, SLOT_REST.k, SLOT_REST.rain, SLOT_REST.g, SLOT_REST.S, SLOT_REST.poolMmH] as const;
    const made = makeSlots(...(args as unknown as Parameters<typeof makeSlots>));
    primeSlots(slotsKey(...(args as unknown as Parameters<typeof slotsKey>)), made);
    expect(buildSlots(...(args as unknown as Parameters<typeof buildSlots>))).toBe(made);
    const again = buildSlots(...(args as unknown as Parameters<typeof buildSlots>));
    expect(again).not.toBe(made);
    expect(again.a).toEqual(made.a);
    expect(again.list).toEqual(made.list);
    // The list crosses from the worker as numbers alone and is read back the list it was, name for name.
    const back = slotsOfFlat(flatSlots(made.list));
    expect(back).toStrictEqual(made.list);
    expect(back.map((slot) => Object.keys(slot))).toEqual(made.list.map((slot) => Object.keys(slot)));
    expect(made.list.some((slot) => slot.tier !== undefined) && made.list.some((slot) => slot.tier === undefined)).toBe(true);
  });

  // Dec 29, 2026: the lists' runs (which slots a draw holds, the cut by birth, each run's share of the two attributes)
  // were made in the page's thread at the pipeline's making: MEASURED (this sandbox, a phone's frame) 47 ms of that
  // one 84 ms task; the lead's rented Tesla T4 gave the task 149 to 197 ms. The worker makes them with the lists.
  it('the runs of a list are asked for as the pipeline asks, kept by the list itself, handed out once, and equal the page\'s own', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const asks = flightPickAsks(config, layout, false, 'high'), counts = slotCountsHeld(config, layout, false, 'high');
      // three lists of runs for each count in use among a page's three levels (two counts: `high` and `medium` share theirs), each of a list the page holds
      expect(asks).toHaveLength(6);
      expect(new Set(asks.map((ask) => ask.inUse)).size).toBe(2);
      for (const ask of asks) expect(counts, `${layout}: an asking's list`).toContain(ask.count);
      // the strokes and the mirror's by the rain's card (two triangles) in the fall's count of runs; the crowns by the card in the water's count on a live iPad and iPhone, by the tube (64) on Desktop
      for (let n = 0; n < asks.length; n += 3) {
        expect(asks.slice(n, n + 3).map((ask) => [ask.keep === null ? 'all' : Object.keys(ask.keep)[0], ask.parts, ask.triangles])).toEqual([
          ['all', RAIN.flight.parts, 2], ['sizeMm', RAIN.flight.parts, 2], layout === 'desktop' ? ['w', RAIN.flight.parts, 64] : ['w', SEA_COST.crownRuns, 2],
        ]);
      }
      expect(prebuildAsk(config, 3, layout, 'high').slots.picks).toEqual(asks);
      // a capture holds its level's one count
      expect(flightPickAsks(config, layout, true, 'low')).toHaveLength(3);
      expect(flightPickAsks(config, layout, true, 'low').every((ask) => ask.triangles === (ask.keep !== null && 'w' in ask.keep ? 64 : 2) && ask.parts === RAIN.flight.parts)).toBe(true);
    }
    const lobes = fitCloud(cloudFitInput(config, 'iphone', false, 'high', fitStartHeightM(config))).lobes;
    const args = [3, 400, lobes, SLOT_REST.k, SLOT_REST.rain, SLOT_REST.g, SLOT_REST.S, SLOT_REST.poolMmH] as unknown as Parameters<typeof makeSlots>;
    const list = makeSlots(...args), other = makeSlots(...args);
    const ask = { inUse: 200, count: 400, keep: { sizeMm: RAIN.mirror.fromMm }, parts: 4, triangles: 2 };
    const kept = makePicks(list, ask);
    expect(kept.length).toBeGreaterThan(0);
    primePicks(list, ask, kept);
    expect(picksOf(other, ask)).not.toBe(kept); // another list of the same numbers: its own
    expect(picksOf(list, { ...ask, parts: 5 })).not.toBe(kept); // another asking: made
    expect(picksOf(list, ask)).toBe(kept);
    const again = picksOf(list, ask);
    expect(again).not.toBe(kept); // taken once
    expect(again).toStrictEqual(kept); // made again: the same runs, the same numbers
    expect(picksOf(other, ask)).toStrictEqual(kept);
    // the worker makes them from the list before the list leaves it, and the page keeps them by the list it hands the pipeline
    const worker = text('src/world/prebuild.worker.ts'), page = text('src/world/prebuild.ts'), pipeline = text('src/world/pipeline.ts');
    expect(worker).toContain('const picks = (of.picks ?? []).filter((pick) => pick.count === count).map((pick) => ({ ask: pick, runs: makePicks(made, pick) }));');
    expect(page).toContain('primeSlots(answer.key, made);');
    expect(page).toContain('for (const { ask: of, runs } of answer.picks) primePicks(made, of, runs);');
    expect(pipeline).toContain('return picksOf(slots, { inUse, count, keep, parts, triangles: markTriangles(base) }).map(({ part, a, b }) => {');
  });

  it('a draw that ends a try cannot unmake the pipeline: the meeting is the holder\'s to call, after the pipeline stands', () => {
    const pipeline = text('src/world/pipeline.ts');
    const stand = pipeline.slice(pipeline.indexOf('  const stand = (f: WorldFrame[\'format\']): Pipeline => {'), pipeline.indexOf('    inner.relevel(level, f.pixelRatio);'));
    expect(stand.indexOf('key = made; madeCount += 1;')).toBeGreaterThan(0);
    expect(stand.indexOf('    inner.meet();')).toBeGreaterThan(stand.indexOf('key = made; madeCount += 1;'));
    // Whatever ends the meeting's draws, the ranges and the target are given back.
    expect(pipeline).toContain('finally { renderer.setRenderTarget(kept); for (const m of unseen.children) (m as THREE.Mesh).geometry.setDrawRange(0, Infinity); }');
  });

  it('the page waits for the numbers before its first try, never longer than a named time, and no worker is no fault', () => {
    const main = text('src/app/main.tsx'), prebuild = text('src/world/prebuild.ts');
    expect(main).toContain("if (unseen && asksFirst && prebuilt !== 'kept') {");
    expect(main).toContain('const PREBUILD_MOST_MS = 15000;');
    expect(prebuild).toContain("if (typeof Worker === 'undefined') return resolve();");
    expect(prebuild).toContain('worker.onerror = end;');
  });
});
