// The stand-in drawer draws nothing a visitor sees (Dec 11, 2026). The drawer (src/world/standin/) draws a flat box for
// any object whose part has no drawer of its own. Held here: on every page, under every kind, on the three layouts,
// every object the stage gives names a part that has its own drawer, so the pipeline hands the stand-in drawer no
// object; and no row of parts/PARTS.json is a stand-in of that drawer's. The drawer stays as the way a part with no
// body yet would be seen, and as the whole picture of the `standins` view (tests/film-standins.test.ts).
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { builtParts } from '../src/world';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const rows = readJson<{ parts: { name: string; state: string; file: string | null }[] }>('parts/PARTS.json').parts;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
/** The pages a visitor opens; Now and the Map are read under every kind as well. */
const ROUTES = ['now', 'tonight', 'week', 'wind', 'pressure', 'humidity', 'sun', 'moon', 'storm', 'warning', 'places', 'map', 'search'];
const KIND_ROUTES = ['now', 'map', 'storm', 'places'];
/** Bars into the page at which it is read: its first frame, inside its entrance, and long after it. */
const BARS = [0, 1, 40];

const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null });
function frameAt(path: string, layout: Layout, motionBars: number): WorldFrame {
  const address = parseAddress(path, config);
  return stageFrame({ address, format: formatOf(layout), motionBars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
}

describe('the stand-in drawer', () => {
  it('is handed no object: every object of every page names a part with its own drawer', () => {
    const built = new Set(builtParts());
    const paths = [...ROUTES.map((route) => `/${route}`), ...KIND_ROUTES.flatMap((route) => Object.keys(config.kinds).map((kind) => `/${route}?kind=${kind}`))];
    const left = new Set<string>();
    let read = 0;
    for (const path of paths) for (const layout of LAYOUTS) for (const bars of BARS) {
      for (const object of frameAt(path, layout, bars).objects) { read += 1; if (!built.has(object.part)) left.add(`${path} ${layout}: ${object.part}`); }
    }
    expect(read).toBeGreaterThan(paths.length * LAYOUTS.length * BARS.length);
    expect([...left]).toEqual([]);
  });

  it('has no row of the register: no stand-in is listed under its folder', () => {
    expect(rows.filter((row) => row.state === 'stand-in' && (row.file ?? '').startsWith('src/world/standin/')).map((row) => row.name)).toEqual([]);
  });
});
