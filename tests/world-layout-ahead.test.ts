// THE WORLD'S NUMBERS THAT ASK FOR THE LAYOUT (the large cloud's fit, the rain's lists and their runs) ARE BEGUN
// WHEN THE FIRST PAGE STANDS TOO (src/world/early.ts, `layoutNumbersAhead`, Dec 29, 2026). They were asked for when
// the 3D program was in hand and the first 3D frame's programs waited for them: MEASURED from the lead's log of a
// rented Tesla T4 that day (a tablet): "world numbers kept (974 ms)"; on a software-drawn browser here 640 to
// 1,007 ms before and 9 to 97 ms with them begun ahead. Here: the worker works the ask out by the pipeline's own
// rules and says it; what a page's pipeline asks for does not turn on the card's level, so the page can ask before
// the canvas has answered; the pipeline takes the numbers only where they were asked for by its own ask to the
// letter, a turn of the page an answer, and asks its own worker otherwise; a capture begins nothing ahead.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PipelineConfig } from '../src/world/pipeline';
import { layoutAsk } from '../src/world/asks';
import { prebuildAsk, prebuildWorld } from '../src/world/prebuild';
import { layoutNumbersAhead, layoutNumbersOf, seedNumbersAhead } from '../src/world/early';
import type { LayoutOf } from '../src/world/prebuild.worker';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as PipelineConfig;
const text = (path: string): string => readFileSync(path, 'utf8');
const blocks = (layout: LayoutOf['layout']): LayoutOf => ({ layout, config: { camera: config.camera, world: config.world, motion: config.motion } });

/** A worker that answers as src/world/prebuild.worker.ts does: the ask worked out by `layoutAsk`, said first; a fit and a list of its own. */
const asks: Record<string, unknown>[] = [];
const fitAnswer = { part: 'fit', fit: { mark: 'a fit' } }, listAnswer = { part: 'slots', key: 'a key', a: new Float32Array(4), b: new Float32Array(4), flat: new Float64Array(0), picks: [] };
class FakeWorker {
  onmessage: ((event: { data: unknown }) => void) | null = null;
  onerror: (() => void) | null = null;
  onmessageerror: (() => void) | null = null;
  terminate(): void { /* nothing to end */ }
  postMessage(ask: Record<string, unknown>): void {
    asks.push(ask);
    queueMicrotask(() => {
      const say = (data: unknown): void => this.onmessage?.({ data });
      if (ask.parts !== 'seed') {
        const of = ask.of as LayoutOf | undefined;
        if (ask.fit === undefined && of !== undefined) say({ part: 'asked', ...layoutAsk(of.config as PipelineConfig, of.layout, 'high') });
        say(fitAnswer); say(listAnswer);
      }
      if (ask.parts !== 'layout') {
        if (ask.parts === 'seed') say({ part: 'sizes', vapourSize: 1, noiseSize: 1, blueSize: 1 });
        say({ part: 'blue', bytes: new Uint8Array(1) }); say({ part: 'noise', bytes: new Uint8Array(64 * 64 * 64 * 4) }); say({ part: 'vapour', bytes: new Uint8Array(1) });
      }
      say({ part: 'end' });
    });
  }
}

afterEach(() => { vi.unstubAllGlobals(); asks.length = 0; });

describe('the numbers a layout gives, begun ahead', () => {
  it('a page\'s ask does not turn on the card\'s level: every level\'s rungs and lists are held, so it is known before the canvas answers', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const high = JSON.stringify(layoutAsk(config, layout, 'high'));
      expect(JSON.stringify(layoutAsk(config, layout, 'medium'))).toBe(high);
      expect(JSON.stringify(layoutAsk(config, layout, 'low'))).toBe(high);
      const ask = prebuildAsk(config, 5, layout, 'low');
      expect(JSON.stringify({ fit: ask.fit, slots: ask.slots })).toBe(high);
    }
    expect(JSON.stringify(layoutAsk(config, 'iphone', 'high'))).not.toBe(JSON.stringify(layoutAsk(config, 'desktop', 'high')));
  });

  it('the three blocks the page posts are all the ask reads of the configuration', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const of = blocks(layout);
      expect(JSON.stringify(layoutAsk(JSON.parse(JSON.stringify(of.config)) as PipelineConfig, layout, 'high'))).toBe(JSON.stringify(layoutAsk(config, layout, 'high')));
    }
  });

  it('the worker works the ask out by the pipeline\'s rules and says it before the numbers', () => {
    const worker = text('src/world/prebuild.worker.ts');
    expect(worker).toContain("import { layoutAsk } from './asks';");
    expect(worker).toContain("const made = layoutAsk(ask.of.config as PipelineConfig, ask.of.layout, 'high');");
    expect(worker.indexOf("scope.postMessage({ part: 'asked', ...made });")).toBeGreaterThan(0);
    expect(worker.indexOf("scope.postMessage({ part: 'asked', ...made });")).toBeLessThan(worker.indexOf('const fit = fitCloud(all.fit);'));
    // One rule for the two: the pipeline reads its own ask from the same file.
    expect(text('src/world/prebuild.ts')).toContain('...layoutAsk(config, layout, level) };');
    expect(text('src/world/pipeline.ts')).toContain("import { cloudFitInput, crownTube, fitStartHeightM, keepCrown, keepMirror, rainCard } from './asks';");
  });

  it('begun once a seed; handed out once; the pipeline takes them and asks no worker for the layout', async () => {
    vi.stubGlobal('Worker', FakeWorker);
    vi.stubGlobal('navigator', { hardwareConcurrency: 8 });
    layoutNumbersAhead(21, blocks('iphone'));
    layoutNumbersAhead(21, blocks('desktop'));
    await Promise.resolve();
    expect(asks.length).toBe(1);
    expect(asks[0]).toMatchObject({ seed: 21, parts: 'layout', of: { layout: 'iphone' } });
    expect(asks[0].fit).toBeUndefined();
    await prebuildWorld(prebuildAsk(config, 21, 'iphone', 'medium'));
    // The seed's three were not begun ahead here, so a worker is asked for them alone; none for the layout.
    expect(asks.map((one) => one.parts)).toEqual(['layout', 'seed']);
    expect(layoutNumbersOf(21)).toBeNull();
  });

  it('another layout by then (a window turned): what was begun is left and the pipeline asks its own worker, as before', async () => {
    vi.stubGlobal('Worker', FakeWorker);
    vi.stubGlobal('navigator', { hardwareConcurrency: 8 });
    layoutNumbersAhead(22, blocks('iphone'));
    const ask = prebuildAsk(config, 22, 'desktop', 'high');
    await prebuildWorld(ask);
    const own = asks.filter((one) => one.parts === 'layout' && one.fit !== undefined);
    expect(own.length).toBe(1);
    expect(own[0].fit).toEqual(ask.fit);
    expect(own[0].of).toBeUndefined();
  });

  it('a worker that failed ahead keeps nothing, and the pipeline asks its own', async () => {
    class Failing extends FakeWorker { postMessage(ask: Record<string, unknown>): void { asks.push(ask); queueMicrotask(() => this.onerror?.()); } }
    vi.stubGlobal('Worker', Failing);
    vi.stubGlobal('navigator', { hardwareConcurrency: 8 });
    layoutNumbersAhead(23, blocks('ipad'));
    await Promise.resolve();
    vi.stubGlobal('Worker', FakeWorker);
    const ask = prebuildAsk(config, 23, 'ipad', 'high');
    await prebuildWorld(ask);
    expect(asks.filter((one) => one.parts === 'layout').map((one) => one.fit !== undefined)).toEqual([false, true]);
  });

  it('on a machine that names fewer than four processors the layout\'s worker begins when the seed\'s has ended', async () => {
    vi.stubGlobal('Worker', FakeWorker);
    vi.stubGlobal('navigator', { hardwareConcurrency: 2 });
    seedNumbersAhead(24);
    layoutNumbersAhead(24, blocks('iphone'));
    expect(asks.map((one) => one.parts)).toEqual(['seed']);
    await layoutNumbersOf(24);
    expect(asks.map((one) => one.parts)).toEqual(['seed', 'layout']);
    vi.stubGlobal('navigator', { hardwareConcurrency: 8 });
    seedNumbersAhead(25);
    layoutNumbersAhead(25, blocks('iphone'));
    await Promise.resolve();
    expect(asks.map((one) => one.parts)).toEqual(['seed', 'layout', 'seed', 'layout']);
  });

  it('a page with no worker begins nothing and loses nothing', async () => {
    vi.stubGlobal('Worker', undefined);
    layoutNumbersAhead(26, blocks('desktop'));
    expect(await layoutNumbersOf(26)!).toBeNull();
    await prebuildWorld(prebuildAsk(config, 26, 'desktop', 'medium'));
    expect(asks.length).toBe(0);
  });

  it('a capture begins nothing ahead, so its worker is asked for all five in one, as ever', async () => {
    vi.stubGlobal('Worker', FakeWorker);
    const ask = prebuildAsk(config, 27, 'desktop', 'high');
    await prebuildWorld(ask);
    expect(asks.length).toBe(1);
    expect(asks[0].parts).toBeUndefined();
    const main = text('src/app/main.tsx');
    // Begun at one place, a visitor's first page, beside the seed's; the capture path never reaches it.
    expect(main.split('layoutNumbersAhead(').length).toBe(2);
    expect(text('src/capture/drawn.ts')).not.toMatch(/layoutNumbersAhead|seedNumbersAhead/);
  });

  it('nothing of the world\'s program is loaded for it, and each answer is unpacked in a turn of its own', () => {
    const early = text('src/world/early.ts');
    for (const line of early.split('\n').filter((one) => one.startsWith('import '))) expect(line.startsWith('import type ')).toBe(true);
    const prebuild = text('src/world/prebuild.ts');
    expect(prebuild).toContain('return kept.answers.reduce((before, answer) => before.then(turn).then(() => keep(answer)), Promise.resolve());');
    expect(prebuild).toContain("if (kept === null || !same(kept.asked.fit, ask.fit) || !same(kept.asked.slots, ask.slots)) return run('layout');");
    expect(prebuild).not.toMatch(/setTimeout|setInterval|Date\.now|performance\.now/);
  });

  it('a visitor\'s page begins them beside the seed\'s, for the layout its 3D picture will stage the window in', () => {
    const main = text('src/app/main.tsx');
    const begin = main.slice(main.indexOf("let seedAsked = graphicsWord === 'light';"), main.indexOf('stopGraphicsLoad = startGraphicsLoad(load, current, ready, visitorFallback);'));
    expect(begin).toContain('const wide = frameWidth(), high = frameHeight(), staged = stagingOf(pickLayout(wide, high, null), wide, high, config);');
    expect(begin).toContain('layoutNumbersAhead(config.seed, { layout: staged, config: { camera: blocks.camera, world: blocks.world, motion: blocks.motion } });');
    expect(begin.indexOf('layoutNumbersAhead(config.seed')).toBeLessThan(begin.indexOf('startVisitorCanvas(mount.canvas)'));
    // The runtime stages by the same rule (src/capture/layout.ts): the layout picked for the size, then staged.
    const layout = text('src/capture/layout.ts');
    expect(layout).toContain('return pickLayout(width, height, before);');
    expect(layout).toContain('return stagingOf(frameLayoutOf(width, height, before), width, height, config);');
  });
});
