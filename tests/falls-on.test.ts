// Everything that falls (the lead's ruling of Dec 5, 2026, 5:12 PM MT): snow and sleet (and hail or ice pellets, staged under those
// ids) fall where rain falls and nowhere else (`FALLS_ON`, src/scenes/settings.ts), and their hold follows.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import type { SceneInput } from '../src/scenes/contract';
import { WORLD_FALLING } from '../src/scenes/now/world';
import { BORN_STOPPED_VALUE, BORN_VALUE, FALLS_ON, FALLS_ON_MAP_LAYERS, FIRST_PLACE_AT } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
/** A kind that falls, and the one id it falls under. */
const FALLS: Record<string, string> = { rain: 'world.rain', heavy_rain: 'world.rain', snow: 'world.snow', blizzard: 'world.snow', ice: 'world.sleet' };
const DRY = 'sunny';
/** The kind whose fall is driven through the air and hangs from no cloud (`FALL_DRIVEN_VALUE`, src/scenes/map/settings.ts). */
const DRIVEN = 'blizzard';
const SHOWN = ['', 'map', 'map?layer=rain', 'storm', 'warning', 'sources'];
const NOT_SHOWN = ['tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'places', 'map?layer=temperature', 'map?layer=wind', 'map?layer=cloud'];

const frameOf = (route: string, kind: string, layout: Layout, more: Partial<SceneInput> = {}): WorldFrame => {
  const parsed = parseAddress(`/${route}${route.includes('?') ? '&' : '?'}kind=${kind}`, config);
  return stageFrame({
    address: parsed,
    format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values: null,
    config,
    ...more,
  });
};
const falling = (frame: WorldFrame) => frame.objects.filter((object) => WORLD_FALLING.includes(object.id));

describe('where the weather falls', () => {
  it('the lists of this test are the settings\' own', () => {
    expect(Object.values(FALLS).every((id) => WORLD_FALLING.includes(id))).toBe(true);
    expect([...new Set(Object.values(FALLS))].sort()).toEqual([...WORLD_FALLING].sort());
    for (const route of SHOWN) expect(FALLS_ON[(route.split('?')[0] || 'now') as keyof typeof FALLS_ON], route).toBe(true);
    for (const route of NOT_SHOWN.filter((one) => !one.startsWith('map'))) expect(FALLS_ON[route as keyof typeof FALLS_ON], route).toBe(false);
    expect(FALLS_ON_MAP_LAYERS).toEqual(['rain']);
  });

  it('rain, snow and sleet fall on a screen whose picture shows rain falling, as Now stages them, and on no other', () => {
    for (const layout of LAYOUTS) for (const [kind, id] of Object.entries(FALLS)) {
      const own = falling(frameOf('', kind, layout));
      expect(own.map((object) => object.id), `${kind} ${layout}`).toEqual([id]);
      for (const route of SHOWN) {
        const there = falling(frameOf(route, kind, layout));
        // The Map alone stages a fall its own way: in its own box under Denver's cloud (the lead's ruling of Dec 6, 2026, 8:10 PM MT; tests/stage-boxes-seen.test.ts pins the box), the snow and the sleet as the rain (his word of Dec 7, 2026, 9:10 AM MT; tests/stage-carry.test.ts pins them). The same object under the same id. The blizzard's driven snow hangs from no cloud and is as Now stages it there too.
        if (route.split('?')[0] === 'map' && kind !== DRIVEN) expect(there.map(({ id, part }) => ({ id, part })), `${kind} /${route} ${layout}`).toEqual(own.map(({ id, part }) => ({ id, part })));
        else expect(there, `${kind} /${route} ${layout}`).toEqual(own);
      }
      for (const route of NOT_SHOWN) expect(falling(frameOf(route, kind, layout)), `${kind} /${route} ${layout}`).toEqual([]);
    }
  });

  it('the hold follows: what fell is held after its weather ends only where it falls', () => {
    for (const layout of LAYOUTS) for (const [kind, id] of Object.entries(FALLS)) {
      const ended = { weatherEnded: { kind, beats: 0.5 } };
      for (const route of SHOWN) {
        const held = falling(frameOf(route, DRY, layout, ended));
        expect(held.map((object) => object.id), `${kind} /${route} ${layout}`).toEqual([id]);
        expect(held[0].values[BORN_VALUE]).toBe(0);
        expect(held[0].values[BORN_STOPPED_VALUE]).toBe(0.5);
      }
      for (const route of NOT_SHOWN) expect(falling(frameOf(route, DRY, layout, ended)), `${kind} /${route} ${layout}`).toEqual([]);
    }
  });
});
