// THE SUN'S PATH: ITS TWO ENDS AND ITS TOP (the lead's D691 and D707, Dec 12, 2026). MEASURED on the stack 0b1245cd at 8:30 PM,
// "In 0 minutes": the sun stood whole over the water inside the arch with its image under it. Held here (src/scenes/sun/index.ts,
// `ARCH_SUN_ENDS_SHARE`, `ARCH_SUN_UP_SHARE` of src/scenes/instruments.settings.ts): at sunset and at sunrise the sun's middle is on
// the water line inside the arch, so the family's water cut draws its upper half alone; the lift eases over the day's first and last
// stretch; and at 7:42 PM of the made day (0.947 of it) the sun stands whole over the water where approved 07 has it.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import type { WorldFormat, WorldFrame, WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { ARCH_SUN_ACROSS_SHARE, ARCH_SUN_ENDS_SHARE, ARCH_SUN_SHARE, ARCH_SUN_UNDER_MINUTES, ARCH_SUN_UNDER_SHARE, ARCH_SUN_UP_SHARE } from '../src/scenes/instruments.settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { ARCH_SUN } from '../src/world/family/settings';

const config = loadConfig();
const MOMENT = Date.parse(config.showcase.moment);
const MINUTE_MS = 60_000;
/** The made day: sunrise 5:32 AM, sunset 8:30 PM, 898 minutes; 7:42 PM is 850 minutes in. */
const DAY_MINUTES = 898, AT_742_MINUTES = 850;
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
type Layout = (typeof LAYOUTS)[number];

const staged = (values: unknown, layout: Layout): WorldFrame => {
  const at = config.sizes[layout];
  const format: WorldFormat = { layout, width: at.width, height: at.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return stageFrame({ address: parseAddress(`/sun?size=${layout}`, config), format, motionBars: 0, worldMs: MOMENT, place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: values as never, config });
};
const sunOf = (frame: WorldFrame): WorldObject => frame.objects.find((one) => one.id === 'sun.arch.sun')!;
/** The sun with the day's share `share` passed at the moment staged. */
const sunAt = (share: number, layout: Layout): WorldObject => {
  const rise = MOMENT - share * DAY_MINUTES * MINUTE_MS, set = rise + DAY_MINUTES * MINUTE_MS;
  return sunOf(staged({ get: (name: string) => (name === 'sun.rise' ? { raw: rise, text: '' } : name === 'sun.set' ? { raw: set, text: '' } : undefined), ids: () => [] }, layout));
};
/** With no value the sun stands at the path's top, over the arch's middle: the arch's middle across, and its height by the top. */
const archOf = (layout: Layout): { middle: number; widthM: number; heightM: number } => {
  const top = sunOf(staged(null, layout));
  return { middle: top.at.position[0], widthM: top.box[0] / ARCH_SUN_SHARE, heightM: (top.at.position[1] - top.box[1] / 2) / ARCH_SUN_UP_SHARE };
};

describe('the Sun page: the two ends of the sun\'s path', () => {
  it.each(LAYOUTS)('%s: at sunset the sun\'s middle is on the water line, inside the arch at the right, its upper half over the line', (layout) => {
    const sun = sunAt(1, layout), arch = archOf(layout);
    expect(sun.values.share).toBe(1);
    expect(sun.values.sunk).toBe(0);
    expect(sun.at.position[1]).toBeCloseTo(ARCH_SUN.waterCut.levelM, 9);
    expect(sun.at.position[0] - arch.middle).toBeCloseTo((arch.widthM * ARCH_SUN_ACROSS_SHARE) / 2, 9);
    expect(sun.at.position[0] + (sun.box[0] * ARCH_SUN.widthShare) / 2).toBeLessThan(arch.middle + arch.widthM / 2);
  });

  it.each(LAYOUTS)('%s: at sunrise the sun\'s middle is on the water line, inside the arch at the left', (layout) => {
    const sun = sunAt(0, layout), arch = archOf(layout);
    expect(sun.values.share).toBe(0);
    expect(sun.at.position[1]).toBeCloseTo(ARCH_SUN.waterCut.levelM, 9);
    expect(arch.middle - sun.at.position[0]).toBeCloseTo((arch.widthM * ARCH_SUN_ACROSS_SHARE) / 2, 9);
    expect(sun.at.position[0] - (sun.box[0] * ARCH_SUN.widthShare) / 2).toBeGreaterThan(arch.middle - arch.widthM / 2);
  });

  it.each(LAYOUTS)('%s: at 7:42 PM of the made day the sun holds its place: outside the ends, whole over the water', (layout) => {
    const share = AT_742_MINUTES / DAY_MINUTES, sun = sunAt(share, layout), arch = archOf(layout);
    expect(1 - share).toBeGreaterThan(ARCH_SUN_ENDS_SHARE);
    expect(sun.values.share).toBeCloseTo(0.947, 3);
    // Its whole lift: resting on the water plus the path's height at this share, nothing taken off by the ends.
    expect(sun.at.position[1]).toBeCloseTo(sun.box[1] / 2 + Math.sin(share * Math.PI) * arch.heightM * ARCH_SUN_UP_SHARE, 9);
    expect(sun.at.position[1] - sun.box[1] / 2).toBeGreaterThan(0);
    expect((sun.at.position[0] - arch.middle) / (arch.widthM / 2)).toBeCloseTo(-Math.cos(share * Math.PI) * ARCH_SUN_ACROSS_SHARE, 9);
  });

  it('Desktop at 7:42 PM: approved 07\'s place, 0.61 of the half width across and 0.25 of the height up, within the grid it was read on', () => {
    // Round R4's grid on Desktop 07: about 10 px either way of an arch 717 px wide and 385 px high (src/scenes/instruments.settings.ts).
    const sun = sunAt(AT_742_MINUTES / DAY_MINUTES, 'desktop'), arch = archOf('desktop');
    expect(Math.abs((sun.at.position[0] - arch.middle) / (arch.widthM / 2) - 0.61)).toBeLessThan(10 / (717 / 2));
    expect(Math.abs(sun.at.position[1] / arch.heightM - 0.25)).toBeLessThan(10 / 385);
  });

  it('the lift eases over the day\'s first and last stretch: whole at its inner edge, half at its middle, the two ends alike', () => {
    for (const layout of LAYOUTS) {
      const arch = archOf(layout), path = (share: number) => Math.sin(share * Math.PI) * arch.heightM * ARCH_SUN_UP_SHARE;
      const edge = sunAt(1 - ARCH_SUN_ENDS_SHARE, layout), half = sunAt(1 - ARCH_SUN_ENDS_SHARE / 2, layout), early = sunAt(ARCH_SUN_ENDS_SHARE / 2, layout);
      expect(edge.at.position[1] - path(1 - ARCH_SUN_ENDS_SHARE), layout).toBeCloseTo(edge.box[1] / 2, 9);
      expect(half.at.position[1] - path(1 - ARCH_SUN_ENDS_SHARE / 2), layout).toBeCloseTo(half.box[1] / 4, 9);
      expect(early.at.position[1], layout).toBeCloseTo(half.at.position[1], 9);
      // Going down all the way through the last stretch.
      let last = Infinity;
      for (let step = 0; step <= 10; step += 1) { const up = sunAt(1 - ARCH_SUN_ENDS_SHARE * (1 - step / 10), layout).at.position[1]; expect(up, `${layout} step ${step}`).toBeLessThan(last); last = up; }
    }
  });
});

// THE SUN GOES UNDER BY THE CLOCK (fault row 477, the lead's D742 of Dec 12, 2026). MEASURED on 5d8319bb, one still a minute: a half
// sun on the line at 8:30 PM, none at 8:31 PM; none at 5:32 AM, a half sun at 5:33 AM: half a disc cut in one step. Held here: over
// the night's first and last `ARCH_SUN_UNDER_MINUTES` the sun eases between the line and its rest under it.
describe('the Sun page: the sun goes under by the clock', () => {
  const NIGHT_MINUTES = 24 * 60 - DAY_MINUTES;
  /** The sun `minutes` after the last sunset (the next sunrise the night's length on from it). */
  const afterSet = (minutes: number, layout: Layout): WorldObject => {
    const set = MOMENT - minutes * MINUTE_MS, rise = set + NIGHT_MINUTES * MINUTE_MS;
    return sunOf(staged({ get: (name: string) => (name === 'sun.rise' ? { raw: rise, text: '' } : name === 'sun.set' ? { raw: set, text: '' } : undefined), ids: () => [] }, layout));
  };

  it.each(LAYOUTS)('%s: a minute after sunset the sun has hardly left the line; it goes on down and rests whole under it once the ease has ended', (layout) => {
    const first = afterSet(1, layout);
    expect(first.values.sunk).toBe(1);
    expect(first.at.position[1]).toBeLessThan(0);
    expect(first.at.position[1]).toBeGreaterThan(-first.box[1] * 0.01);
    let last = 0;
    for (let minute = 1; minute <= ARCH_SUN_UNDER_MINUTES; minute += 1) { const up = afterSet(minute, layout).at.position[1]; expect(up, `minute ${minute}`).toBeLessThan(last); last = up; }
    for (const minute of [ARCH_SUN_UNDER_MINUTES, ARCH_SUN_UNDER_MINUTES + 1, 120]) expect(afterSet(minute, layout).at.position[1], `minute ${minute}`).toBeCloseTo(-first.box[1] * ARCH_SUN_UNDER_SHARE, 12);
  });

  it.each(LAYOUTS)('%s: before sunrise it comes up the same way at the left foot', (layout) => {
    for (const minute of [1, 7, 15, 29]) {
      const evening = afterSet(minute, layout), small = afterSet(NIGHT_MINUTES - minute, layout), arch = archOf(layout);
      expect(small.at.position[1], `minute ${minute}`).toBeCloseTo(evening.at.position[1], 9);
      expect(arch.middle - small.at.position[0], `minute ${minute}`).toBeCloseTo(evening.at.position[0] - arch.middle, 9);
    }
  });

  it('a clock outside the night the values name eases nothing: the sun rests whole under the line', () => {
    // The values of 11:00 PM staged at the clock of 7:42 PM (tests/sun-night.test.ts does so): 48 minutes before the sunset they name.
    const set = MOMENT + 48 * MINUTE_MS, rise = set + NIGHT_MINUTES * MINUTE_MS;
    const sun = sunOf(staged({ get: (name: string) => (name === 'sun.rise' ? { raw: rise, text: '' } : name === 'sun.set' ? { raw: set, text: '' } : undefined), ids: () => [] }, 'desktop'));
    expect(sun.at.position[1]).toBeCloseTo(-sun.box[1] * ARCH_SUN_UNDER_SHARE, 12);
  });

  it('from 45 minutes before sunset to 45 after, no minute moves the sun more than a twentieth of its width up or down', () => {
    for (const layout of LAYOUTS) {
      const at = (minute: number): WorldObject => (minute <= 0 ? sunAt(1 + minute / DAY_MINUTES, layout) : afterSet(minute, layout));
      let most = 0;
      for (let minute = -45; minute < 45; minute += 1) most = Math.max(most, Math.abs(at(minute + 1).at.position[1] - at(minute).at.position[1]) / at(minute).box[1]);
      expect(most, layout).toBeLessThan(0.05);
      expect(most, layout).toBeGreaterThan(0.01);
    }
  });
});
