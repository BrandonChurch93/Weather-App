// THE MOON IN A KIND'S PLACE BY NIGHT (the lead's rulings D687 and D724 of Dec 12, 2026, 6:46 and 7:23 PM MT: at night the kind's place under Haze and Smoke holds the Moon ball, not the sun's;
// "the sun's body leaves over 0 to -3 degrees, the Moon comes over -3 to -6. Never two bodies in one seat"). The stage (the kinds' seat) places the Moon screen's own row `moon-ball` in the kind's
// orb's box and says how far the Moon is here in the row's value `show`. Held here, the family's part: the share of the ball's glass that is drawn is `show` times the kind's air (`KIND_MOON_AIR`);
// with none of it here nothing of it is drawn and the door still makes its dresses; the Moon screen's own row, which names no `show`, is whole as before. The crescent's form is not this file's.
import type { WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const dressed: { draws: number; shares: number[] }[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    // A dress that writes down how often it was drawn and the third number of each forming it was told (the glass's opacity): no GL is needed to count.
    dressGlass: () => {
      const one: (typeof dressed)[number] = { draws: 0, shares: [] };
      dressed.push(one);
      return { draw: () => { one.draws += 1; return true; }, inner() {}, rimTimes() {}, arrival: (_glass: number, _vapour: number, opacity: number) => { one.shares.push(opacity); }, milkLight() {}, fireLight() {}, warmBuffers: () => false, dispose() {} };
    },
  };
});

import { readFileSync } from 'node:fs';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { createIconsDrawer } from '../src/world/family/index';
import { KIND_MOON_AIR, kindMoonHere, MOON_BALL } from '../src/world/family/settings';

const config = loadConfig();
const renderer = {} as unknown as WebGLRenderer;
const valuesOf = (raws: Record<string, unknown>): SceneValues => new Map(Object.entries(raws).map(([name, raw]) => [name, { raw }])) as unknown as SceneValues;

/** The Moon screen's frame with its ball's row told `show` (left out: the Moon screen's own row) under the air of `kind`. */
function staged(kind: string | null, show?: number) {
  const address = parseAddress('/moon?mode=capture', config);
  const format = { layout: 'desktop', width: config.sizes.desktop.width, height: config.sizes.desktop.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  const frame = stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: valuesOf({ 'moon.lit': 16, 'moon.phase': true }) as never, config });
  return { ...frame, air: { ...frame.air, kind }, objects: frame.objects.map((object) => (object.part === MOON_BALL.screen.row && show !== undefined ? { ...object, values: { ...object.values, show } } : object)) } as typeof frame;
}
/** One frame drawn in every pass of the glass: the dresses made, their draws, the shares they were told, and the readout's draws. */
function drawn(kind: string | null, show?: number) {
  dressed.length = 0;
  const one = createIconsDrawer({ renderer } as unknown as Parameters<typeof createIconsDrawer>[0], MOON_BALL.screen.row), frame = staged(kind, show);
  const objects = frame.objects.filter((object) => object.part === MOON_BALL.screen.row);
  expect(objects).toHaveLength(1);
  for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as PartPass);
  return { one, frame, made: dressed.length, draws: dressed.map((dress) => dress.draws), shares: dressed.flatMap((dress) => dress.shares), told: (one.info!() as { icons: { draws: number }[] }).icons.map((icon) => icon.draws) };
}

describe('the Moon in a kind\'s place by night', () => {
  beforeEach(() => { dressed.length = 0; });

  it('the share of the ball that is here is the stage\'s `show` times the kind\'s air; a row that names no `show` (the Moon screen\'s) is whole', () => {
    expect(KIND_MOON_AIR).toEqual({ haze: 0.6, smoke: 0.6 });
    for (const kind of ['haze', 'smoke']) {
      expect(kindMoonHere(kind, 0)).toBe(0);
      expect(kindMoonHere(kind, 1)).toBe(0.6);
      expect(kindMoonHere(kind, 0.5)).toBeCloseTo(0.3, 12);
      expect([kindMoonHere(kind, -2), kindMoonHere(kind, 7)]).toEqual([0, 0.6]);
      for (const none of [undefined, null, Number.NaN, '1', true]) expect(kindMoonHere(kind, none), kind).toBe(1);
    }
    // A kind with no air of its own named, and no kind: the stage's share alone.
    expect([kindMoonHere('sunny', 0.5), kindMoonHere(null, 0.5), kindMoonHere(undefined, 1)]).toEqual([0.5, 0.5, 1]);
    // Never brighter with the Moon coming: the share rises with `show` and never passes the kind's air.
    let before = 0;
    for (let show = 0; show <= 1.0001; show += 0.05) { const now = kindMoonHere('haze', show); expect(now).toBeGreaterThanOrEqual(before); expect(now).toBeLessThanOrEqual(KIND_MOON_AIR.haze); before = now; }
  });

  it('the Moon screen\'s own row is drawn as before under any air: every dress in the mirror\'s pass and the glass\'s own, told whole', () => {
    const moon = drawn(null);
    expect(moon.made).toBe(2);
    expect(moon.draws).toEqual([GLASS_PASSES.length - 1, GLASS_PASSES.length - 1]);
    expect(moon.told).toEqual([2]);
    for (const kind of ['haze', 'smoke', 'sunny']) { const same = drawn(kind); expect([same.made, same.draws, same.told, same.shares], kind).toEqual([moon.made, moon.draws, moon.told, moon.shares]); }
  });

  it('in a kind\'s place the ball and its lit part are told `show` times the kind\'s air of what the Moon screen tells them, in every pass', () => {
    const whole = drawn(null).shares;
    expect(whole.length).toBeGreaterThan(0);
    for (const [kind, show, share] of [['haze', 1, 0.6], ['smoke', 1, 0.6], ['haze', 0.5, 0.3], ['smoke', 0.25, 0.15], ['sunny', 0.5, 0.5]] as const) {
      const here = drawn(kind, show);
      expect(here.made, kind).toBe(2);
      expect(here.told, kind).toEqual([2]);
      expect(here.shares.length, kind).toBe(whole.length);
      here.shares.forEach((told, at) => expect(told, `${kind} ${show} ${at}`).toBeCloseTo(whole[at] * share, 12));
    }
  });

  it('with none of the Moon here nothing of it is drawn, and the door still makes its dresses', () => {
    for (const kind of ['haze', 'smoke']) {
      const none = drawn(kind, 0);
      expect([none.made, none.draws, none.shares, none.told], kind).toEqual([0, [], [], [0]]);
    }
    dressed.length = 0;
    const one = createIconsDrawer({ renderer } as unknown as Parameters<typeof createIconsDrawer>[0], MOON_BALL.screen.row), frame = staged('haze', 0);
    let calls = 1;
    while (one.warmBuffers!(renderer, 'desktop', frame) === true) { calls += 1; if (calls > 50) throw new Error('the door never ends'); }
    expect(dressed.length).toBe(2);
    for (const dress of dressed) expect(dress.draws).toBe(0);
  });

  it('the Moon wears the Moon screen\'s own dress: the drawer reads the share in one place and no number of `MOON_BALL.screen` is another by kind', () => {
    const index = readFileSync(new URL('../src/world/family/index.ts', import.meta.url), 'utf8');
    expect(index.split('kindMoonHere(frame.air.kind, icon.values.show)').length - 1).toBe(1);
    expect(index.split('opacity * (piece.opacity ?? 1) * share * moon').length - 1).toBe(1);
    expect(index.split('kindMoonHere').length - 1).toBe(3);
  });
});
