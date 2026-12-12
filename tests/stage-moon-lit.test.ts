// THE MOON BALL'S LIT SHARE AND SIDE (the lead's ruling of Dec 7, 2026, 10:25 AM MT, on the family's ask): the stage hands the
// ball the moon's lit share (0 dark to 1 full) and whether it is growing, from the place's values `moon.lit` and `moon.phase`;
// null for each with no value. The ball's place and size do not move by them.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { MOON_LIT_WHOLE } from '../src/scenes/instruments.settings';
import { FIRST_PLACE_AT, KIND_VALUE, SHOWCASE_KIND } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const valuesOf = (raws: Record<string, unknown>): SceneValues =>
  new Map(Object.entries(raws).map(([name, raw]) => [name, { raw }])) as unknown as SceneValues;

function ballOf(layout: Layout, values: SceneValues | null): WorldObject {
  const address = parseAddress('/moon', config);
  const frame = stageFrame({
    address,
    format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values,
    config,
  });
  const balls = frame.objects.filter((object) => object.part === 'moon-ball');
  expect(balls.map((object) => object.id)).toEqual(['moon.ball']);
  return balls[0];
}

describe('the moon ball\'s lit share and side', () => {
  it('says neither with no values, and with values of another shape', () => {
    for (const layout of LAYOUTS) {
      expect(ballOf(layout, null).values, layout).toMatchObject({ lit: null, waxing: null });
      // Values that hold a kind and no `moon.lit`: with no kind a Live map is no weather known and no ball stands (`NO_WEATHER.needs`; tests/stage-no-weather.test.ts).
      expect(ballOf(layout, valuesOf({ [KIND_VALUE]: SHOWCASE_KIND })).values, layout).toMatchObject({ lit: null, waxing: null });
      expect(ballOf(layout, valuesOf({ 'moon.lit': '38%', 'moon.phase': 'Waxing crescent' })).values, layout).toMatchObject({ lit: null, waxing: null });
    }
  });

  it('hands the lit percent as a share of the whole moon, and the growing as it is', () => {
    for (const layout of LAYOUTS) {
      for (const [percent, waxing] of [[0, true], [38, true], [50, false], [99.5, false], [MOON_LIT_WHOLE, true]] as const) {
        const values = ballOf(layout, valuesOf({ 'moon.lit': percent, 'moon.phase': waxing })).values;
        expect(values.lit, `${layout} ${percent}`).toBeCloseTo(percent / MOON_LIT_WHOLE, 12);
        expect(values.waxing, `${layout} ${percent}`).toBe(waxing);
      }
      expect(ballOf(layout, valuesOf({ 'moon.lit': 0, 'moon.phase': true })).values.lit, layout).toBe(0);
      expect(ballOf(layout, valuesOf({ 'moon.lit': MOON_LIT_WHOLE, 'moon.phase': false })).values.lit, layout).toBe(1);
    }
  });

  it('moves the ball\'s place, box and stand-in word by no value', () => {
    for (const layout of LAYOUTS) {
      const bare = ballOf(layout, null), told = ballOf(layout, valuesOf({ 'moon.lit': 38, 'moon.phase': true }));
      expect(told.at, layout).toEqual(bare.at);
      expect(told.box, layout).toEqual(bare.box);
      expect(told.values.phase, layout).toBe(bare.values.phase);
    }
  });
});
