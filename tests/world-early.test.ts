// THE WORLD'S NUMBERS THAT ASK FOR THE SEED ALONE ARE BEGUN BEFORE THE 3D PROGRAM IS ASKED FOR (src/world/early.ts,
// Dec 29, 2026). MEASURED by the lead on a rented Tesla T4 that day (the page before this, three sizes): the first 3D
// frame waited 2,180 to 2,438 ms for the worker's whole row after the program was in hand. MEASURED the same day on a
// software-drawn browser (820 by 1180 at 2, the lead's launch): that wait 1,993 ms before, 770 ms with the three begun
// when the first page stood. Here: what is begun ahead is what the pipeline asks for, what is kept is handed to the
// pipeline, the worker is then asked for the layout's two alone, and nothing of the world's program is loaded for it.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PipelineConfig } from '../src/world/pipeline';
import { prebuildAsk, prebuildWorld } from '../src/world/prebuild';
import { seedNumbersAhead, seedNumbersOf } from '../src/world/early';
import { buildBlueTile, buildVapourNoiseData } from '../src/world/vapour/noise';
import { buildNoise } from '../src/world/shared/noise';
import { VAPOUR } from '../src/world/vapour/settings';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as PipelineConfig;
const text = (path: string): string => readFileSync(path, 'utf8');

/** A worker that answers as src/world/prebuild.worker.ts does, with bytes of its own. */
const asks: Record<string, unknown>[] = [];
const bytes = { blue: new Uint8Array([1]), noise: new Uint8Array(64 * 64 * 64 * 4).fill(2), vapour: new Uint8Array([3]) };
class FakeWorker {
  onmessage: ((event: { data: unknown }) => void) | null = null;
  onerror: (() => void) | null = null;
  onmessageerror: (() => void) | null = null;
  terminate(): void { /* nothing to end */ }
  postMessage(ask: Record<string, unknown>): void {
    asks.push(ask);
    queueMicrotask(() => {
      const say = (data: unknown): void => this.onmessage?.({ data });
      if (ask.parts !== 'layout') {
        if (ask.parts === 'seed') say({ part: 'sizes', vapourSize: ask.vapourSize ?? VAPOUR.noise.size, noiseSize: ask.noiseSize ?? 64, blueSize: ask.blueSize ?? VAPOUR.blueTile });
        say({ part: 'blue', bytes: bytes.blue }); say({ part: 'noise', bytes: bytes.noise }); say({ part: 'vapour', bytes: bytes.vapour });
      }
      say({ part: 'end' });
    });
  }
}

afterEach(() => { vi.unstubAllGlobals(); asks.length = 0; });

describe('the numbers a seed alone gives, begun ahead', () => {
  it('are made at the sizes the pipeline asks for', () => {
    const ask = prebuildAsk(config, 7, 'desktop', 'medium');
    expect(text('src/world/prebuild.worker.ts')).toContain('export const SEED_SIZES = { vapourSize: VAPOUR.noise.size, noiseSize: 64, blueSize: VAPOUR.blueTile } as const;');
    expect({ vapourSize: ask.vapourSize, noiseSize: ask.noiseSize, blueSize: ask.blueSize }).toEqual({ vapourSize: VAPOUR.noise.size, noiseSize: 64, blueSize: VAPOUR.blueTile });
  });

  it('load nothing of the world\'s program on the page: the file takes types alone', () => {
    const early = text('src/world/early.ts');
    const imports = early.split('\n').filter((line) => line.startsWith('import '));
    expect(imports.length).toBeGreaterThan(0);
    for (const line of imports) expect(line.startsWith('import type ')).toBe(true);
    expect(early).toContain("new Worker(new URL('./prebuild.worker.ts', import.meta.url), { type: 'module' })");
  });

  it('where none were begun, the worker is asked for all five, as ever', async () => {
    vi.stubGlobal('Worker', FakeWorker);
    const ask = prebuildAsk(config, 11, 'desktop', 'medium');
    expect(seedNumbersOf(11)).toBeNull();
    await prebuildWorld(ask);
    expect(asks.length).toBe(1);
    expect(asks[0].parts).toBeUndefined();
    expect(buildVapourNoiseData(11, ask.vapourSize)).toBe(bytes.vapour);
  });

  it('begun once a seed; kept; the pipeline takes the three and the worker is asked for the layout\'s two alone', async () => {
    vi.stubGlobal('Worker', FakeWorker);
    seedNumbersAhead(12);
    seedNumbersAhead(12);
    expect(asks).toEqual([{ seed: 12, parts: 'seed' }]);
    const kept = await seedNumbersOf(12)!;
    expect(kept).toMatchObject({ vapourSize: VAPOUR.noise.size, noiseSize: 64, blueSize: VAPOUR.blueTile });
    const ask = prebuildAsk(config, 12, 'iphone', 'low');
    await prebuildWorld(ask);
    expect(asks.length).toBe(2);
    expect(asks[1].parts).toBe('layout');
    expect(asks[1].fit).toEqual(ask.fit);
    expect(buildVapourNoiseData(12, ask.vapourSize)).toBe(bytes.vapour);
    expect(buildBlueTile(12, ask.blueSize)).toBe(bytes.blue);
    expect(buildNoise(12, ask.noiseSize).image.data).toBe(bytes.noise);
  });

  it('a worker that failed ahead keeps nothing, and the three are asked for after all, off the page\'s thread', async () => {
    class Failing extends FakeWorker { postMessage(ask: Record<string, unknown>): void { asks.push(ask); queueMicrotask(() => this.onerror?.()); } }
    vi.stubGlobal('Worker', Failing);
    seedNumbersAhead(13);
    expect(await seedNumbersOf(13)!).toBeNull();
    vi.stubGlobal('Worker', FakeWorker);
    const ask = prebuildAsk(config, 13, 'desktop', 'medium');
    await prebuildWorld(ask);
    expect(asks.map((one) => one.parts)).toEqual(['seed', 'layout', 'seed']);
    expect(asks[2].vapourSize).toBe(ask.vapourSize);
    expect(buildVapourNoiseData(13, ask.vapourSize)).toBe(bytes.vapour);
  });

  it('a page with no worker begins nothing and loses nothing', async () => {
    vi.stubGlobal('Worker', undefined);
    seedNumbersAhead(14);
    expect(await seedNumbersOf(14)!).toBeNull();
    await prebuildWorld(prebuildAsk(config, 14, 'desktop', 'medium'));
    expect(asks.length).toBe(0);
  });

  it('the worker makes the three alone for the one ask, the layout\'s two alone for the other', () => {
    const worker = text('src/world/prebuild.worker.ts');
    expect(worker).toContain("if (ask.parts !== 'seed') {");
    expect(worker).toContain("if (ask.parts !== 'layout') {");
    expect(worker.indexOf('const fit = fitCloud(all.fit);')).toBeGreaterThan(worker.indexOf("if (ask.parts !== 'seed') {"));
    expect(worker.indexOf('const fit = fitCloud(all.fit);')).toBeLessThan(worker.indexOf("if (ask.parts !== 'layout') {"));
  });

  it('a visitor\'s page begins them when its first page is in sight, before the canvas is asked, and never on a page told to keep the simple picture', () => {
    const main = text('src/app/main.tsx');
    expect(main).toContain("import { layoutNumbersAhead, seedNumbersAhead } from '../world/early';");
    const begin = main.slice(main.indexOf("let seedAsked = graphicsWord === 'light';"), main.indexOf('stopGraphicsLoad = startGraphicsLoad(load, current, ready, visitorFallback);'));
    expect(begin).toContain('if (!seedAsked && sceneShown && !covering && !coverWaitsPace && !document.hidden) {\n          seedAsked = true; seedNumbersAhead(config.seed);');
    expect(begin.indexOf('seedNumbersAhead(config.seed)')).toBeLessThan(begin.indexOf('startVisitorCanvas(mount.canvas)'));
    // The runtime's seed is the config's (src/capture/drawn.ts): what was begun is what its pipeline asks for.
    const drawn = text('src/capture/drawn.ts');
    expect(drawn).toContain('const random = createRandom(config.seed);');
    expect(drawn).toContain('prebuild: () => prebuildWorld(prebuildAsk(config as unknown as PipelineConfig, random.seed, layout(), level)),');
  });
});
