// THE FORMING NIGHT BODY'S VAPOUR BY NIGHT (the lead's ruling of Dec 8, 2026, 10:42 AM MT on the hero's lab cell): under
// the night's light a night body at the sculpture's size formed as a dark shape until its glass cleared, since the
// vapour it forms from was fitted by day. Held here, on numbers: the vapour's light is told to the dress for each draw
// (the glass's `milkLight`); by day, and where no height of the sun is handed, it is told exactly the light it was made
// with (the night share is nought); from `NIGHT_LINE.fullDeg` down a body all clouded over is told the one named number
// (settings: ARRIVAL.clouded.nightBright); between, by NIGHT_LINE's ramp; a body at rest is told nothing, but for one that glows (MOON_GLOW), which is told its own light times its glow.
import type { WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type Milk = { bright: number; cover: number; sun: number; shade?: number; fill?: readonly [number, number, number] };
// A dress that writes down the vapour it was made with and each light it was told.
const made: { milk: Milk | undefined; told: (readonly [number, number, number, number, readonly [number, number, number]])[] }[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    dressGlass: (_renderer: unknown, _mesh: unknown, opts: { milk?: Milk }) => {
      const one = { milk: opts.milk, told: [] as (typeof made)[number]['told'] };
      made.push(one);
      return { draw: () => true, inner() {}, rimTimes() {}, arrival() {}, milkLight(...light: (typeof one.told)[number]) { one.told.push(light); }, fireLight() {}, warmBuffers: () => false, dispose() {} };
    },
  };
});

import { loadConfig } from '../src/core/config';
import type { WorldObject } from '../src/core/frame';
import type { PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { loopOf, startOf } from '../src/world/small/motion';
import { createNightDrawer, formingBright, moonGlow, NIGHT_PARTS } from '../src/world/small/night';
import { ARRIVAL, MOON_GLOW, NIGHT_LINE } from '../src/world/small/settings';
import { staged } from './camera-shared';

const config = loadConfig(), renderer = {} as unknown as WebGLRenderer;
const KIND: Record<string, string> = { 'northern-lights-crescent': 'northern_lights', 'clear-night-crescent': 'clear_night', 'clear-night-small-stars': 'clear_night', 'partly-cloudy-night-crescent': 'partly_cloudy_night', 'partly-cloudy-night-small-stars': 'partly_cloudy_night', 'full-moon-sphere': 'full_moon', 'full-moon-small-stars': 'full_moon', 'stars-star': 'stars', 'stars-small-stars': 'stars' };
/** One frame's passes of a part, its bodies' glass clear by `glass` (1: at rest), the sun at a height (null: none handed). */
function draw(part: string, glass: number, sunDeg: number | null): typeof made {
  made.length = 0;
  const frame = staged(`/now?kind=${KIND[part]}`, 'desktop'), one = createNightDrawer(part)({ renderer, config, seed: 1 });
  const objects = frame.objects.filter((object) => object.part === part).map((object) => (glass < 1 ? { ...object, arrival: { way: 'cloud', share: 0.5, vapour: 1, glass, opacity: 1, weatherBorn: true } } : object)) as unknown as WorldObject[];
  expect(objects.length, part).toBeGreaterThan(0);
  for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: sunDeg === null ? null : { sunAltitudeDeg: sunDeg } }, frame, objects, camera: {} as never } as unknown as PartPass);
  return made;
}

describe('the small things: a forming night body\'s vapour by night', () => {
  beforeEach(() => { made.length = 0; });

  it('every night part is held here', () => {
    expect(Object.keys(KIND).sort()).toEqual([...NIGHT_PARTS].sort());
  });
  it('by day, at the horizon and where no height is handed, a forming body is told exactly the light it was made with', () => {
    for (const part of NIGHT_PARTS) for (const glass of [0, 0.5, 0.875]) for (const sunDeg of [30, 7.5, 0, null]) {
      const dresses = draw(part, glass, sunDeg);
      expect(dresses.length, part).toBeGreaterThan(0);
      for (const one of dresses) {
        expect(one.told.length, `${part} ${glass} ${sunDeg}`).toBeGreaterThan(0);
        for (const told of one.told) expect(told, `${part} ${glass} ${sunDeg}`).toEqual([one.milk!.bright, one.milk!.cover, one.milk!.sun, one.milk!.shade ?? 0, one.milk!.fill]);
      }
    }
  });
  it('by night a body all clouded over is told the one named number, and the rest of its vapour as made', () => {
    for (const part of NIGHT_PARTS) for (const sunDeg of [NIGHT_LINE.fullDeg, NIGHT_LINE.fullDeg - 14]) for (const one of draw(part, 0, sunDeg)) {
      expect(one.told.length, part).toBeGreaterThan(0);
      for (const told of one.told) {
        expect(told[0], part).toBeCloseTo(ARRIVAL.clouded.nightBright, 9);
        expect(told.slice(1), part).toEqual([one.milk!.cover, one.milk!.sun, one.milk!.shade ?? 0, one.milk!.fill]);
      }
    }
  });
  it('between, the lift goes by the glass that is clouded over and by the night line\'s ramp', () => {
    const lift = ARRIVAL.clouded.nightBright - ARRIVAL.clouded.bright;
    expect(lift).toBeGreaterThan(0);
    for (const part of NIGHT_PARTS) for (const one of draw(part, 0.5, NIGHT_LINE.fullDeg / 2)) for (const told of one.told) expect(told[0], part).toBeCloseTo(one.milk!.bright + lift * 0.5 * 0.5, 9);
    const grade = { glass: ARRIVAL.levels / 4, here: ARRIVAL.levels };
    expect(formingBright(2, grade, NIGHT_LINE.fullDeg)).toBeCloseTo(2 + lift * 0.75, 9);
    expect(formingBright(2, grade, 0.01)).toBe(2);
    expect(formingBright(2, grade, undefined)).toBe(2);
    // No clearer glass is ever lifted more, and no deeper night less.
    for (let glass = 1; glass <= ARRIVAL.levels; glass += 1) expect(formingBright(2, { glass, here: ARRIVAL.levels }, -3)).toBeLessThanOrEqual(formingBright(2, { glass: glass - 1, here: ARRIVAL.levels }, -3));
    for (let deg = 0; deg >= -12; deg -= 1) expect(formingBright(2, grade, deg - 1)).toBeGreaterThanOrEqual(formingBright(2, grade, deg));
  });
  // Restated Dec 12, 2026, 6:42 AM MT. It read: 'a body at rest is told nothing, by day or by night' (every part's told list empty). Since the moon's glow
  // (settings: MOON_GLOW) a part that glows is told its frost's light each draw, times its glow: at the loop's start with no `pulse` running that is the light it was made with.
  it('a body at rest that has no glow is told nothing, by day or by night; one that glows is told the light it was made with, never lifted for the night', () => {
    for (const part of NIGHT_PARTS) for (const sunDeg of [30, NIGHT_LINE.fullDeg - 14]) for (const one of draw(part, 1, sunDeg)) {
      if (MOON_GLOW.on[part] === undefined) expect(one.told, part).toEqual([]);
      else for (const told of one.told) expect(told, part).toEqual([one.milk!.bright * moonGlow(part, [], loopOf(staged(`/now?kind=${KIND[part]}`, 'desktop').motionBars, startOf(1, part))), one.milk!.cover, one.milk!.sun, one.milk!.shade ?? 0, one.milk!.fill]);
    }
    expect(Object.keys(MOON_GLOW.on).every((part) => (NIGHT_PARTS as readonly string[]).includes(part))).toBe(true);
  });
});
