// A KIND'S SUN BY NIGHT (told by the small icons' and the kinds' builders, Dec 12, 2026, 8:42 AM MT: under kind=showers at 11:30 PM the showers sculpture held its amber sun behind the cloud under a sky of
// stars, with gold on the sea; a live night with showers IS the kind `showers`, src/data/codes.ts). Held here: the share a kind's sun is here by the true sun's height (`kindSunDay`): whole with the sun up,
// gone by the end of civil twilight, eased between and never stepping; showers alone (every other kind is as it was at any hour); the drawer tells the body's opacity that share, draws nothing with it gone
// in any pass (so the sea holds no image of it), the door behind the preloader makes the dress at any hour; and the water's road of light goes by the same share.
import { readFileSync } from 'node:fs';
import type { WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// A dress that writes down each draw and the opacity it was told before it.
const made: { draws: number; opacity: number[] }[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    dressGlass: () => {
      const one = { draws: 0, opacity: [] as number[] };
      made.push(one);
      return { draw: () => { one.draws += 1; return true; }, inner() {}, rimTimes() {}, arrival(_glass: number, _vapour: number, opacity: number) { one.opacity.push(opacity); }, milkLight() {}, fireLight() {}, warmBuffers: () => false, dispose() {} };
    },
  };
});

import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { lookOf } from '../src/data/codes';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartPass } from '../src/world';
import { createKindSunDrawer } from '../src/world/family/index';
import { KIND_SUN_NIGHT, KIND_SUNS, kindSunDay } from '../src/world/family/settings';
import { withRowCodes } from './family-row';

const config = loadConfig();
const renderer = {} as unknown as WebGLRenderer;
type Drawer = { draw(pass: PartPass): void };

function staged(kind: string) {
  const address = parseAddress(`/?kind=${kind}`, config);
  const format = { layout: 'desktop', width: config.sizes.desktop.width, height: config.sizes.desktop.height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null };
  return withRowCodes(stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config }));
}
/** One pass of a kind's sun with the true sun at a height: the draws made and the opacities told. */
function drawn(kind: keyof typeof KIND_SUNS, sunDeg: number | undefined, name: 'glass' | 'mirror' = 'glass'): { draws: number; opacity: number[] } {
  const one = createKindSunDrawer(kind, true)({ renderer } as never) as unknown as Drawer, frame = staged(kind);
  const objects = frame.objects.filter((object) => object.part === KIND_SUNS[kind].rows[0]);
  expect(objects.length, kind).toBe(1);
  made.length = 0;
  one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: sunDeg === undefined ? undefined : { sunAltitudeDeg: sunDeg } }, frame, objects, camera: {} as never } as unknown as PartPass);
  return { draws: made.reduce((sum, dress) => sum + dress.draws, 0), opacity: made.flatMap((dress) => dress.opacity) };
}

describe('family-kind-sun-night: the showers\' sun is gone by night', () => {
  beforeEach(() => { made.length = 0; });

  it('the share: whole with the sun up, gone by the end of civil twilight, a half midway, never rising as the sun sinks and never stepping by more than 3 in 100 a tenth of a degree', () => {
    expect([KIND_SUN_NIGHT.wholeDeg, KIND_SUN_NIGHT.goneDeg]).toEqual([0, -6]);
    for (const deg of [60, 8, 0.01, 0]) expect(kindSunDay('showers', deg)).toBe(1);
    for (const deg of [-6, -6.01, -18, -40]) expect(kindSunDay('showers', deg)).toBe(0);
    expect(kindSunDay('showers', -3)).toBeCloseTo(0.5, 12);
    let before = 1;
    for (let deg = 0; deg >= -6.0001; deg -= 0.1) { const now = kindSunDay('showers', deg); expect(now).toBeLessThanOrEqual(before); expect(before - now).toBeLessThanOrEqual(0.03); before = now; }
  });

  it('showers alone, and whole where no height is told: every other kind with a sun is as it was at any hour', () => {
    // Restated Dec 12, 2026 (haze's and smoke's night, tests/family-haze-night.test.ts): the kinds were ['showers'] alone and every other kind was 1 at any hour.
    expect(KIND_SUN_NIGHT.kinds).toEqual(['showers', 'haze', 'smoke']);
    expect(KIND_SUN_NIGHT.gone).toEqual(['showers']);
    for (const kind of Object.keys(KIND_SUNS).filter((name) => !KIND_SUN_NIGHT.kinds.includes(name))) for (const deg of [30, -3, -40]) expect(kindSunDay(kind, deg), kind).toBe(1);
    for (const none of [undefined, null, Number.NaN, '12']) expect(kindSunDay('showers', none)).toBe(1);
    expect(kindSunDay(null, -40)).toBe(1);
  });

  it('why showers: live data hands the night\'s showers as the kind `showers` (the night\'s icon I15), where a partly cloudy night has its own kind', () => {
    const night = lookOf('rain_showers', false, 'moderate', null), day = lookOf('rain_showers', true, 'moderate', null);
    expect([night?.kind, night?.icon, day?.kind, day?.icon]).toEqual(['showers', 'I15', 'showers', 'I14']);
  });

  it('the drawer: one draw at the body\'s whole opacity by day, the share\'s at twilight, none at night, in the eye\'s pass and in the sea\'s image', () => {
    for (const name of ['glass', 'mirror'] as const) {
      expect(drawn('showers', 30, name)).toEqual({ draws: 1, opacity: [1] });
      expect(drawn('showers', undefined, name)).toEqual({ draws: 1, opacity: [1] });
      const dusk = drawn('showers', -3, name);
      expect(dusk.draws).toBe(1);
      expect(dusk.opacity[0]).toBeCloseTo(0.5, 12);
      expect(drawn('showers', -6, name)).toEqual({ draws: 0, opacity: [] });
      expect(drawn('showers', -40, name)).toEqual({ draws: 0, opacity: [] });
    }
  });

  it('the other shoulder sun and the swirling suns are drawn at night as they were', () => {
    for (const kind of ['partly_cloudy', 'sunny', 'hot'] as const) expect(drawn(kind, -40), kind).toEqual({ draws: 1, opacity: [1] });
  });

  it('the sea\'s road of light goes by the same share (the water\'s read in the pipeline)', () => {
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline).toContain('ball ? glassHere(ball) * byAlt((deg) => roadShare(frame.air.kind, kindSunDay(frame.air.kind, deg), kindSunBody(frame.air.kind, deg))) : 0);'); // the water's restated line (Dec 12, 2026, the lead's D724 and D851): the road follows the body too, through the water's roadShare
  });
});
