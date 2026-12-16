// The high box seen from far, by layout (the lead's D2096, Dec 15, 2026: the Map's fine rain toward approved 09, short
// dense bright streaks and no ruled long hairs; LAB, A LOOK). Three numbers a layout: the count, the run's share and
// the floor's width (RAIN.box.far). The rule is pinned and not the sizes: iPhone stands as it was, no layout draws
// more than the pool holds, and a box no higher than RAIN.box.run says (the Storm's) is not reached.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { poolK } from '../src/world/weather/births';
import { RAIN } from '../src/world/weather/settings';
import { rainDress, rainHeld, rainUniforms, updateRainUniforms, updateRainWeather } from '../src/world/weather/setup';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const frameOf = (address: string, layout: Layout): WorldFrame => {
  const parsed = parseAddress(address, config);
  return stageFrame({
    address: parsed,
    format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config,
  });
};
const set = (layout?: Layout) => rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000, layout });
const at = { bars: 0, loopSeconds: 8 };
const air = { visibilityM: 9000, windFromDeg: 270, windMph: 9, headingDeg: 0 };
/** One frame of an address through the rain's own three steps: the box's run, the births' count, the floor's width over what the set was made with. */
const drawn = (address: string, layout: Layout, by?: Layout) => {
  const objects = frameOf(address, layout).objects, u = set(by), made = u.uMinPx.value;
  updateRainUniforms(u, { ...air, objects });
  const births = updateRainWeather(u, objects.find((o) => o.part === 'rain'), at);
  rainDress(u, u, u, 0);
  return { run: u.uBoxOwn.value.x, countK: births.countK, floor: u.uMinPx.value / made, share: rainHeld(objects)?.share ?? 0 };
};

describe('the high box seen from far, by layout', () => {
  it('leaves iPhone as it was and keeps every number inside its bounds', () => {
    const { count, run, floor, fine } = RAIN.box.far;
    expect([count.iphone, run.iphone, floor.iphone]).toEqual([1, 1, 1]);
    for (const layout of LAYOUTS) {
      expect(count[layout], layout).toBeGreaterThanOrEqual(1);
      expect(run[layout], layout).toBeGreaterThan(0); expect(run[layout], layout).toBeLessThanOrEqual(1); // a run is never longer than the height it is reckoned from
      expect(floor[layout], layout).toBeGreaterThanOrEqual(1); expect(fine * floor[layout], layout).toBeLessThan(1); // seen from far a mark is never wider than the floor
    }
  });

  it('draws the Map\'s fall by the layout\'s three numbers and never more than the pool', () => {
    for (const layout of LAYOUTS) {
      const plain = drawn('/map?kind=rain', layout), far = drawn('/map?kind=rain', layout, layout);
      expect(plain.run, layout).toBeGreaterThan(0); expect(plain.share, layout).toBe(1);
      expect(far.run, layout).toBeCloseTo(plain.run * RAIN.box.far.run[layout], 12);
      expect(far.countK, layout).toBeCloseTo(Math.min(plain.countK * RAIN.box.far.count[layout], poolK()), 12);
      expect(far.countK, layout).toBeLessThanOrEqual(poolK());
      expect(far.floor, layout).toBeCloseTo(RAIN.box.far.floor[layout], 12);
      expect(plain.floor, layout).toBe(1);
    }
    const phone = drawn('/map?kind=rain', 'iphone', 'iphone'), asItWas = drawn('/map?kind=rain', 'iphone');
    expect([phone.run, phone.countK, phone.floor]).toEqual([asItWas.run, asItWas.countK, asItWas.floor]);
  });

  it('does not reach a box no higher than the run\'s first number, nor a frame with no box', () => {
    for (const address of ['/storm', '/warning', '/']) for (const layout of LAYOUTS) {
      const plain = drawn(address, layout), far = drawn(address, layout, layout);
      expect(far.run, `${address} ${layout}`).toBe(0);
      expect([far.countK, far.floor], `${address} ${layout}`).toEqual([plain.countK, 1]);
    }
  });
});
