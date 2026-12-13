// HAZE'S AND SMOKE'S SUN BY NIGHT (told by the kinds' builder, Dec 12, 2026, 9:28 AM MT: at 11:30 PM kind=haze held its amber sun with gold on the sea under the stars, kind=smoke its red sun with a
// red road; src/data/codes.ts gives both kinds with no day test, so a live hazy or smoky night is those kinds). There the sun IS the sculpture, so it does not leave as the showers' does: its fire
// goes out with the true sun and its glass stands. Held here: live data hands the night as the same kind; the body is drawn whole at any hour (`kindSunBody`), where the showers' goes; the level
// told to the fire is the hour's own by day, the share's at twilight and nothing by night, in the eye's pass and in the sea's image; the door makes the dress lit; Sunny's and Hot's fire burn at
// night as they did (an address a visitor types); and the road on the sea goes by the same share for the three kinds.
import type { WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// A dress that writes down each draw, the opacity and the fire's level it was told.
const made: { draws: number; opacity: number[]; fire: number[] }[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    dressGlass: () => {
      const one = { draws: 0, opacity: [] as number[], fire: [] as number[] };
      made.push(one);
      return { draw: () => { one.draws += 1; return true; }, inner() {}, rimTimes() {}, arrival(_glass: number, _vapour: number, opacity: number) { one.opacity.push(opacity); }, milkLight() {}, fireLight(share: number) { one.fire.push(share); }, warmBuffers: () => false, dispose() {} };
    },
  };
});

import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { lookOf } from '../src/data/codes';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartPass } from '../src/world';
import { createKindSunDrawer, fireShare } from '../src/world/family/index';
import { KIND_SUN_NIGHT, KIND_SUNS, kindSunBody, kindSunDay, kindSunFire } from '../src/world/family/settings';
import { withRowCodes } from './family-row';

const config = loadConfig();
const renderer = {} as unknown as WebGLRenderer;
type Drawer = { draw(pass: PartPass): void };

function staged(kind: string) {
  const address = parseAddress(`/?kind=${kind}`, config);
  const format = { layout: 'desktop', width: config.sizes.desktop.width, height: config.sizes.desktop.height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null };
  return { ...withRowCodes(stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config })), reducedMotion: true, events: [] };
}
/** One pass of a kind's sun with the true sun at a height: the draws made, the opacities and the fire's levels told. */
function drawn(kind: keyof typeof KIND_SUNS, sunDeg: number, name: 'glass' | 'mirror' = 'glass'): { draws: number; opacity: number[]; fire: number[] } {
  const one = createKindSunDrawer(kind, true)({ renderer } as never) as unknown as Drawer, frame = staged(kind);
  const objects = frame.objects.filter((object) => object.part === KIND_SUNS[kind].rows[0]);
  expect(objects.length, kind).toBe(1);
  made.length = 0;
  one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: { sunAltitudeDeg: sunDeg } }, frame, objects, camera: {} as never } as unknown as PartPass);
  return { draws: made.reduce((sum, dress) => sum + dress.draws, 0), opacity: made.flatMap((dress) => dress.opacity), fire: made.flatMap((dress) => dress.fire) };
}

describe('family-haze-night: haze\'s and smoke\'s fire goes out by night, the glass stands', () => {
  beforeEach(() => { made.length = 0; });

  it('why: live data hands a hazy and a smoky night as the kinds `haze` and `smoke`, sun and all', () => {
    for (const [code, kind, icon] of [['haze', 'haze', 'I28'], ['smoke', 'smoke', 'I29']] as const) {
      const night = lookOf(code, false, 'moderate', null), day = lookOf(code, true, 'moderate', null);
      expect([night?.kind, night?.icon, day?.kind, day?.icon]).toEqual([kind, icon, kind, icon]);
    }
  });

  it('the kinds: showers, haze and smoke lose their sun\'s light by night; the showers\' body alone leaves', () => {
    expect(KIND_SUN_NIGHT.kinds).toEqual(['showers', 'haze', 'smoke']);
    expect(KIND_SUN_NIGHT.gone).toEqual(['showers']);
    for (const kind of ['haze', 'smoke']) {
      // D687 and D724 (Dec 12, 2026): the body leaves over 0 to -3 degrees, and the Moon comes after it (src/scenes/kind-moon.ts). It was 1 at every height.
      for (const deg of [30, 0]) expect(kindSunBody(kind, deg), kind).toBe(1);
      expect(kindSunBody(kind, -1.5), kind).toBeCloseTo(0.5, 12);
      for (const deg of [-3, -6, -40]) expect(kindSunBody(kind, deg), kind).toBe(0);
      expect([kindSunDay(kind, 5), kindSunDay(kind, -6), kindSunDay(kind, -40)]).toEqual([1, 0, 0]);
      expect(kindSunDay(kind, -3)).toBeCloseTo(0.5, 12);
    }
    for (const deg of [30, -3, -40]) expect(kindSunBody('showers', deg)).toBe(kindSunDay('showers', deg));
    for (const kind of ['sunny', 'hot', 'partly_cloudy']) for (const deg of [30, -40]) expect([kindSunBody(kind, deg), kindSunDay(kind, deg)], kind).toEqual([1, 1]);
    expect(kindSunBody(null, -40)).toBe(1);
  });

  it('the drawer: one draw at whole opacity at every hour; the fire told its hour\'s own by day, half of it midway down the twilight, nothing by night (Smoke: its coal\'s share); in the eye\'s pass and the sea\'s image', () => {
    for (const kind of ['haze', 'smoke'] as const) for (const name of ['glass', 'mirror'] as const) {
      const day = drawn(kind, 30, name);
      expect(day.draws, kind).toBe(1);
      expect(day.opacity).toEqual([1]);
      expect(day.fire).toEqual([fireShare(30)]);
      // D687 and D724: midway down the body's own leaving (-1.5 degrees) it is drawn once, and from -3 down nothing of it is drawn (it was one draw at whole opacity at every hour, a coal by night).
      const dusk = drawn(kind, -1.5, name);
      expect(dusk.draws).toBe(1);
      const coal = KIND_SUN_NIGHT.coal[kind] ?? 0;
      expect(dusk.fire[0]).toBeCloseTo(fireShare(-1.5) * (coal + (1 - coal) * kindSunDay(kind, -1.5)), 12);
      for (const deg of [-3, -6, -18, -40]) { const night = drawn(kind, deg, name); expect([night.draws, night.opacity], `${kind} ${deg}`).toEqual([0, []]); }
    }
  });

  it('never a step: the fire told never rises as the sun sinks through the twilight', () => {
    for (const kind of ['haze', 'smoke'] as const) {
      let before = Infinity;
      // D687 and D724: while the body stands (over -3 degrees); under that nothing is drawn. It ran to -7 and ended on the coal's share.
      for (let deg = 2; deg > -3; deg -= 0.25) { const now = drawn(kind, deg).fire[0]; expect(now).toBeLessThanOrEqual(before + 1e-12); before = now; }
      expect(drawn(kind, -3).draws).toBe(0);
    }
  });

  it('the coal: Smoke and Haze keep a share of their fire by night, less than their day\'s; the road on the sea still goes with the true sun', () => {
    expect(Object.keys(KIND_SUN_NIGHT.coal)).toEqual(['smoke', 'haze']);
    expect(KIND_SUN_NIGHT.coal.smoke).toBeGreaterThan(0);
    expect(KIND_SUN_NIGHT.coal.smoke).toBeLessThan(1);
    expect([kindSunFire('smoke', 30), kindSunFire('smoke', -6), kindSunFire('smoke', -40)]).toEqual([1, KIND_SUN_NIGHT.coal.smoke, KIND_SUN_NIGHT.coal.smoke]);
    expect([kindSunFire('haze', 30), kindSunFire('haze', -40), kindSunFire('showers', -40), kindSunFire('sunny', -40), kindSunFire(null, -40)]).toEqual([1, KIND_SUN_NIGHT.coal.haze, 0, 1, 1]);
    expect(kindSunDay('smoke', -40)).toBe(0);
  });

  it('Sunny\'s and Hot\'s fire burn at a typed night hour as they did; the showers\' sun leaves as it did', () => {
    for (const kind of ['sunny', 'hot'] as const) expect(drawn(kind, -40), kind).toEqual({ draws: 1, opacity: [1], fire: [fireShare(-40)] });
    expect(fireShare(-40)).toBeGreaterThan(0);
    expect(drawn('showers', -40)).toEqual({ draws: 0, opacity: [], fire: [] });
    expect(drawn('showers', -3).fire).toEqual([fireShare(-3)]);
  });
});
