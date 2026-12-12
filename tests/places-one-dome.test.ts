// Places with nothing saved (kit/spec/SCREENS.md section 5, `no-places`: "with location on: the current place alone, one dome;
// with location off: one empty glass dome"). Seen on a Live page at 1:58 AM MT, Dec 12, 2026: "No places yet." over five empty
// jars, because the stage stood the whole row whenever the values' list of places was empty.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { COLUMNS } from '../src/scenes/places/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';

const config = loadConfig();
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
const staged = (layout: (typeof LAYOUTS)[number], values: unknown): WorldFrame => {
  const at = config.sizes[layout];
  const format: WorldFormat = { layout, width: at.width, height: at.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return stageFrame({ address: parseAddress(`/places?size=${layout}`, config), format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: values as never, config });
};
const valuesOf = (places: readonly string[]) => ({ get: () => undefined, count: (of: string) => (of === 'place' ? places.length : 0), ids: (of: string) => (of === 'place' ? places : []) });
const domesOf = (frame: WorldFrame) => frame.objects.filter((one) => one.part === 'domes');
const platesOf = (frame: WorldFrame) => frame.objects.filter((one) => one.part === 'dome-plates');

describe('Places: with nothing saved one empty dome stands', () => {
  it.each(LAYOUTS)('%s: an empty list gives one jar, in the first slot, holding no place', (layout) => {
    const frame = staged(layout, valuesOf([]));
    const domes = domesOf(frame);
    expect(domes.length).toBe(1);
    expect(platesOf(frame).length).toBe(1);
    expect((domes[0]!.values as { slot: number; place: string | null }).slot).toBe(0);
    expect((domes[0]!.values as { slot: number; place: string | null }).place).toBeNull();
    // The same slot, and so the same glass, as the one place of a list of one (the current place, when location answers).
    const one = domesOf(staged(layout, valuesOf(['here'])));
    expect(one.length).toBe(1);
    expect(domes[0]!.at.position).toEqual(one[0]!.at.position);
    expect(domes[0]!.box).toEqual(one[0]!.box);
  });

  it.each(LAYOUTS)('%s: with no values at all the row stands whole, and a full list stands every jar, as before', (layout) => {
    expect(domesOf(staged(layout, null)).length).toBe(COLUMNS[layout]);
    const five = ['a', 'b', 'c', 'd', 'e'];
    expect(domesOf(staged(layout, valuesOf(five))).length).toBe(COLUMNS[layout]);
    expect(domesOf(staged(layout, valuesOf(five.slice(0, 2)))).length).toBe(2);
  });
});
