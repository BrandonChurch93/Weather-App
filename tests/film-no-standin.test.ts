// No shot of the film shows a flat stand-in of the world's (Dec 11, 2026): at every beat of the body, under the
// address the film hands the app for that frame and at the size it hands it, every object the stage gives names a
// part with a drawer of its own, so the pipeline hands the stand-in drawer no object. The app's own pages are held
// by tests/standin-none-left.test.ts; this holds the film's addresses, which a page test never opens.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { stagingFor } from '../src/capture/layout';
import type { AppConfig } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { builtParts } from '../src/world';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const g = globalThis as Record<string, unknown>;
g.__FILM_BLOCK__ = (config as unknown as { film: unknown }).film;
g.__FILM_RECORDED__ = ['20261205T0639Z'];

let shots: typeof import('../src/film/shots');
let timeline: typeof import('../src/film/timeline');
let common: typeof import('../src/film/shots/common');
beforeAll(async () => {
  shots = await import('../src/film/shots');
  timeline = await import('../src/film/timeline');
  common = await import('../src/film/shots/common');
});

function frameAt(path: string, size: { width: number; height: number }, motionBars: number): WorldFrame {
  const address = parseAddress(path, config);
  const format: WorldFormat = { layout: stagingFor(size.width, size.height, config), width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return stageFrame({ address, format, motionBars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
}

describe('film-no-standin', () => {
  it('at every beat of the body, every object under the film\'s own address names a part with its own drawer', () => {
    const built = new Set(builtParts());
    const left = new Set<string>();
    const shotsRead = new Set<number>();
    let read = 0;
    for (let frame = 0; frame < timeline.FILM_FRAMES; frame += common.BEAT_FRAMES) {
      const at = Math.round(frame);
      const state = shots.shotState(at);
      if (!state.address || !state.appFrame) continue;
      shotsRead.add(state.shot);
      for (const bars of [0, 1, 40]) {
        for (const object of frameAt(state.address, state.appFrame, bars).objects) {
          read += 1;
          if (!built.has(object.part)) left.add(`shot ${state.shot}: ${object.part}`);
        }
      }
    }
    expect(read).toBeGreaterThan(1000);
    expect(shotsRead.size).toBeGreaterThanOrEqual(18);
    expect([...left].sort()).toEqual([]);
  });
});
