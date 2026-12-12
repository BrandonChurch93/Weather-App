// The water's own (Dec 12, 2026): the detail pages' sculptures (Wind, Humidity, Pressure, Sun, Moon) stand over the water
// as bodies, so the sea holds an image of them, tight and cut by the waves as Tonight's hours are. Before it both of the
// sea's depths lay at the eye there and the sea put out every image past half a metre.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFormat } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import type { Layout } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { STAND, standDepths, standTight } from '../src/world/water/stand';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const WORLD_MS = Date.parse(config.showcase.moment);
const SIZES: Record<Layout, [number, number]> = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] };
const frameOf = (route: string, layout: Layout) => {
  const format: WorldFormat = { layout, width: SIZES[layout][0], height: SIZES[layout][1], pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return stageFrame({ address: parseAddress(`/${route}`, config), format, motionBars: 0, worldMs: WORLD_MS, place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
};

describe('the detail pages hold an image in the water', () => {
  const detail = { part: 'drop', at: { position: [0.2, 0.3, -1] as const } };
  const plate = { part: 'platforms', at: { position: [0, 0, -0.5] as const } };
  const body = { part: 'glass', at: { position: [0, 0.2, -0.8] as const } };

  it('a detail sculpture alone gives the far depth; the near depth stays at the eye (no near calm, no plates\' row)', () => {
    const stood = standDepths([detail], [0, 1], [0, -1]);
    expect(stood.nearM).toBe(STAND.noneM);
    expect(stood.farM).toBeCloseTo(2, 9);
  });

  it('the nearest of several detail sculptures is the far depth', () => {
    const stood = standDepths([detail, { part: 'arch', at: { position: [0, 0.3, -0.4] as const } }], [0, 1], [0, -1]);
    expect(stood.farM).toBeCloseTo(1.4, 9);
  });

  it('a frame with a plate or the large sculpture is as it was: a detail part moves neither depth', () => {
    expect(standDepths([plate, body, detail], [0, 1], [0, -1])).toEqual(standDepths([plate, body], [0, 1], [0, -1]));
    expect(standDepths([plate, detail], [0, 1], [0, -1])).toEqual(standDepths([plate], [0, 1], [0, -1]));
    expect(standDepths([], [0, 1], [0, -1])).toEqual({ nearM: STAND.noneM, farM: STAND.noneM });
  });

  it('the image is tight on a detail page, and on no frame with a plate or the large sculpture', () => {
    expect(standTight([detail])).toBe(1);
    expect(standTight([detail, plate])).toBe(0);
    expect(standTight([detail, body])).toBe(0);
  });

  it('every detail page stages a sculpture the sea knows, ahead of the eye, on every size', () => {
    for (const route of ['wind', 'humidity', 'pressure', 'sun', 'moon']) for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const frame = frameOf(route, layout);
      const mine = frame.objects.filter((o) => STAND.detailParts.includes(o.part));
      expect(mine.length, `${route} ${layout}`).toBeGreaterThan(0);
      expect(standTight(frame.objects), `${route} ${layout} tight`).toBe(1);
      const stood = standDepths(frame.objects, [frame.camera.position[0], frame.camera.position[2]], [0, -1]);
      expect(stood.farM, `${route} ${layout} far`).toBeGreaterThan(0.3);
    }
  });

  it('Now, Tonight and Week are as they were: no detail part stands there', () => {
    for (const route of ['', 'tonight', 'week']) {
      const frame = frameOf(route, 'desktop');
      expect(frame.objects.some((o) => STAND.detailParts.includes(o.part)), route).toBe(false);
    }
  });
});
