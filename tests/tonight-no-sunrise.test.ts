// Tonight with no sunrise in reach (the stage's row (b), KEEPER's by the lead's ruling of Dec 12, 2026): SCREENS.md, screen 3,
// "a warm glow that stands on the ribbon at the time of sunrise". Far northern Alaska has days with no sunrise within 24
// hours; the values then say the event waited for (`sun.next`) and give no `sun.rise` (src/data/values.ts, "sun and moon").
// The ribbon then holds no gold. Before, such a night fell to the no-value place and the ribbon's east third stood gold.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { liveSet, screenValues, setValues, type RawSet } from '../src/data/load';
import { stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { ribbonGlow } from '../src/world/stage';
import { RIBBON } from '../src/world/stage/settings';
import { tubeLine } from '../src/world/water/tube';
import { RECORDED, diskSet } from './dataSet';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const MS_PER_HOUR = 3600000;
const moment = Date.parse(config.showcase.moment);

/** One value Tonight's own bodies read (`NO_WEATHER.reads.tonight`): the temperature now, degrees. With it the forecast is not down. */
const FORECAST_CAME = { name: 'now.temp', raw: 20 } as const;

/** Tonight's frame with these raw values (null: no values at all, the first open). */
function tonight(layout: Layout, raws: Record<string, number | string> | null, worldMs = moment, whole: SceneValues | null = null): WorldFrame {
  const size = config.sizes[layout];
  const told: SceneValues | null = whole ?? (raws === null ? null : { get: (name) => (name in raws ? { raw: raws[name] } : undefined), count: () => 0, ids: () => [] });
  // The forecast came (the stage's rule of the forecast alone down, src/scenes/settings.ts, `NO_WEATHER.reads`: where the page holds
  // values and not one of those Tonight's own bodies read came, the ribbon and its glow are not staged at all). These cases are of
  // the sunrise alone, so each set of values holds one of the ribbon's own, `FORECAST_CAME`, beside what the case tells of the sun.
  const values: SceneValues | null = told && { ...told, get: (name) => told.get(name) ?? (name === FORECAST_CAME.name ? { raw: FORECAST_CAME.raw } : undefined), count: (of) => told.count(of), ids: (of) => told.ids(of) };
  return stageFrame({
    address: parseAddress('/tonight', config),
    format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs,
    place: { id: 'utqiagvik-ak', latDeg: 71.2906, lonDeg: -156.7886, heightM: 3, utcOffsetMinutes: -540 },
    values,
    config,
  });
}
const sunriseOf = (frame: WorldFrame) => frame.objects.find((object) => object.id === 'tonight.sunrise')!;
const piecesOf = (frame: WorldFrame) => frame.objects.filter((object) => object.part === RIBBON.part);
const goldOf = (frame: WorldFrame) => ribbonGlow(piecesOf(frame), sunriseOf(frame), 0);

describe('Tonight: no sunrise in reach, no gold on the ribbon', () => {
  it('a polar night (the sunrise waited for, with no time): the glow is held at the run\'s end and the tube lights no gold', () => {
    for (const layout of LAYOUTS) {
      const frame = tonight(layout, { 'sun.next': 'sunrise' });
      const glow = sunriseOf(frame);
      expect(glow.values.held, layout).toBe(true);
      expect(glow.values.hoursAhead, layout).toBeNull();
      expect(goldOf(frame), layout).toEqual([]);
      // It stands east of every piece of the ribbon, so the water's copy has no gold on the run either.
      const pieces = piecesOf(frame);
      expect(glow.at.position[0], layout).toBeGreaterThanOrEqual(pieces[pieces.length - 1].at.position[0]);
      expect(tubeLine(frame.objects).gold, layout).toBe(1);
    }
  });

  it('a polar day (the sunset waited for, with no time, and no sunrise): the same', () => {
    for (const layout of LAYOUTS) {
      const frame = tonight(layout, { 'sun.next': 'sunset' });
      expect(sunriseOf(frame).values.held, layout).toBe(true);
      expect(goldOf(frame), layout).toEqual([]);
      expect(tubeLine(frame.objects).gold, layout).toBe(1);
    }
  });

  it('a sunset today and no sunrise within 24 hours (the last sunset of the autumn): the same', () => {
    for (const layout of LAYOUTS) {
      const frame = tonight(layout, { 'sun.next': 'sunset', 'sun.set': moment + MS_PER_HOUR });
      expect(sunriseOf(frame).values.held, layout).toBe(true);
      expect(goldOf(frame), layout).toEqual([]);
    }
  });

  it('a sunrise ahead still lights the gold from its place on, as before', () => {
    for (const layout of LAYOUTS) {
      const frame = tonight(layout, { 'sun.next': 'sunrise', 'sun.rise': moment + 2 * MS_PER_HOUR });
      const glow = sunriseOf(frame);
      expect(glow.values.held, layout).toBe(false);
      // The hours are counted from the whole hour nearest the instant (`hour[1]`), so two hours on reads within half an hour of 2.
      expect(Math.abs(Number(glow.values.hoursAhead) - 2), layout).toBeLessThanOrEqual(0.5);
      expect(goldOf(frame).length, layout).toBe(RIBBON.glow.bands);
      expect(tubeLine(frame.objects).gold, layout).toBeLessThan(1);
    }
  });

  it('with no values, and with values that say nothing of the sun, the glow keeps its no-value place (the first open is not a polar night)', () => {
    for (const layout of LAYOUTS) {
      for (const raws of [null, {}] as const) {
        const frame = tonight(layout, raws);
        const glow = sunriseOf(frame);
        expect(glow.values.held, layout).toBe(false);
        expect(glow.values.hoursAhead, layout).toBeNull();
        expect(goldOf(frame).length, layout).toBe(RIBBON.glow.bands);
      }
    }
  });

  // The values as the app makes them (tests/polar-sun.test.ts has the same place): Utqiagvik, Alaska, with the recorded
  // replies of Seattle for its weather; the sun is the sky's own at the place.
  describe('by the values the app makes for Utqiagvik', () => {
    const UTQIAGVIK = { id: 'utqiagvik-ak', name: 'Utqiagvik', state: 'AK', latitude: 71.2906, longitude: -156.7886 };
    const SEATTLE_POINT = 'https://api.weather.gov/points/47.6062,-122.3321';
    const WINTER = Date.parse('2026-12-05T06:39:00Z');
    const SUMMER = Date.parse('2026-06-19T01:42:00Z');
    let byAddress: Map<string, string>;
    beforeAll(async () => {
      const recorded: RawSet = await diskSet(RECORDED);
      byAddress = new Map((recorded.manifest as { files: { path: string; address: string }[] }).files.map((f) => [f.address, f.path]));
    });
    const ask = async (address: string): Promise<unknown | null> => {
      const file = byAddress.get(address.includes('/points/') ? SEATTLE_POINT : address);
      return file ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
    };
    const valuesAt = async (instantMs: number) => screenValues(setValues(await liveSet([UTQIAGVIK], ask, async () => undefined), 'live', { instantMs, currentPlace: UTQIAGVIK.id }), UTQIAGVIK.id);

    it('in the polar night of December and under the midnight sun of June the ribbon holds no gold, on the three layouts', async () => {
      for (const instant of [WINTER, SUMMER]) {
        const values = await valuesAt(instant);
        expect(values.get('sun.rise')).toBeUndefined();
        expect(values.get('sun.next')).toBeDefined();
        for (const layout of LAYOUTS) {
          const frame = tonight(layout, null, instant, values as unknown as SceneValues);
          expect(sunriseOf(frame).values.held, layout).toBe(true);
          expect(goldOf(frame), layout).toEqual([]);
          expect(tubeLine(frame.objects).gold, layout).toBe(1);
        }
      }
    });
  });
});
