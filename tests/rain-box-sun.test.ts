// A boxed rain's share of the sun (the lead's D1142, Dec 13, 2026): the open rain's share on iPad was raised on Now's
// measure alone and warmed the Map's fall, whose picture is cool. A boxed rain takes the sun by RAIN.box.layoutSun, the
// share it had; an open rain takes RAIN.layoutSun as before. The rule is pinned by the frames the stage makes.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { RAIN } from '../src/world/weather/settings';
import { rainDress, rainHeld, rainUniforms, updateRainUniforms } from '../src/world/weather/setup';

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
const set = (layout: Layout) => rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000, layout });
const air = { visibilityM: 9000, windFromDeg: 270, windMph: 9, headingDeg: 0 };
const dressed = (address: string, layout: Layout, to: Layout = layout, share = 0) => {
  const u = set(layout);
  updateRainUniforms(u, { ...air, objects: frameOf(address, layout).objects });
  rainDress(u, set(layout), set(to), share);
  return u;
};
const sunOf = (address: string, layout: Layout, to: Layout = layout, share = 0): number => dressed(address, layout, to, share).uLeadLight.value.x;
// Every number the layout's share of the sun is in: the long streaks' and the rim's two.
const sunAll = (address: string, layout: Layout): number[] => { const u = dressed(address, layout); return [u.uLeadLight.value.x, u.uRim.value.x, u.uRim.value.y]; };
const sunBy = (k: number): number[] => [RAIN.lead.sun * k, RAIN.sunRim[0] * k, RAIN.sunRim[1] * k];

describe('a boxed rain\'s share of the sun', () => {
  it('is the share it had on every layout: the open rain\'s rise on iPad is not the box\'s', () => {
    expect(RAIN.box.layoutSun).toEqual({ desktop: 1, ipad: 1.3, iphone: 1 });
    expect(RAIN.box.layoutSun.ipad).toBeLessThan(RAIN.layoutSun.ipad);
  });
  it('an open rain takes the layout\'s share, to the bit', () => {
    for (const layout of LAYOUTS) {
      expect(rainHeld(frameOf('/now?kind=rain', layout).objects), layout).toBeNull();
      expect(sunAll('/now?kind=rain', layout), layout).toEqual(sunBy(RAIN.layoutSun[layout]));
    }
  });
  it('the Map\'s fall, boxed whole, takes the box\'s share, to the bit', () => {
    for (const layout of LAYOUTS) {
      expect(rainHeld(frameOf('/map?kind=rain', layout).objects)?.share, layout).toBe(1);
      expect(sunAll('/map?kind=rain', layout), layout).toEqual(sunBy(RAIN.box.layoutSun[layout]));
    }
  });
  it('through a turn of layout the box\'s share goes between the two layouts\' own', () => {
    const half = sunOf('/map?kind=rain', 'ipad', 'desktop', 0.5);
    expect(half).toBeCloseTo(RAIN.lead.sun * (RAIN.box.layoutSun.ipad + RAIN.box.layoutSun.desktop) / 2, 12);
    expect(sunOf('/map?kind=rain', 'ipad', 'desktop', 1)).toBe(RAIN.lead.sun * RAIN.box.layoutSun.desktop);
  });
});
