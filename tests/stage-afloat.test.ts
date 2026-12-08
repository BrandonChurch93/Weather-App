// What floats on the sea is never staged on the land (the lead's ruling of Dec 7, 2026, 9:52 AM MT, by the rule of Cold's pans,
// fault 178's second face): the ice's plate stands on every screen of its kind but the Map, whose place is land.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { WORLD_AFLOAT } from '../src/scenes/now/world';
import { FIRST_PLACE_AT, MAP_ROUTE } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
/** The kind that holds a thing afloat, and the thing. */
const AFLOAT: Record<string, string> = { ice: 'world.ice-plate' };
const ON_THE_SEA = ['', 'tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'places', 'storm', 'warning', 'sources'];
const ON_THE_LAND = ['map', 'map?layer=rain', 'map?layer=temperature', 'map?layer=wind', 'map?layer=cloud'];

const frameOf = (route: string, kind: string, layout: Layout): WorldFrame => {
  const parsed = parseAddress(`/${route}${route.includes('?') ? '&' : '?'}kind=${kind}`, config);
  return stageFrame({
    address: parsed,
    format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values: null,
    config,
  });
};
const afloat = (frame: WorldFrame) => frame.objects.filter((object) => WORLD_AFLOAT.includes(object.id));

describe('what floats on the sea', () => {
  it('the lists of this test are the settings\' own, and every screen of the land is the Map', () => {
    expect([...new Set(Object.values(AFLOAT))].sort()).toEqual([...WORLD_AFLOAT].sort());
    expect(ON_THE_LAND.every((route) => route.split('?')[0] === MAP_ROUTE)).toBe(true);
  });

  it('stands on every screen of its kind that stands on the sea, as Now stages it, and on no layer of the Map', () => {
    for (const layout of LAYOUTS) for (const [kind, id] of Object.entries(AFLOAT)) {
      const own = afloat(frameOf('', kind, layout));
      expect(own.map((object) => object.id), `${kind} ${layout}`).toEqual([id]);
      for (const route of ON_THE_SEA) expect(afloat(frameOf(route, kind, layout)), `${kind} /${route} ${layout}`).toEqual(own);
      for (const route of ON_THE_LAND) expect(afloat(frameOf(route, kind, layout)), `${kind} /${route} ${layout}`).toEqual([]);
    }
  });
});
