// THE FIRE'S LEVEL IS NOT A DRESS (the lead's rulings of Dec 7, 2026, 10:18 and 11:03 PM MT, on the frame's table of makers and the family's lab run of 10:50 PM MT): the sun's fire is drawn at a level of the
// sun's height (`fireShare`, 64 steps through dusk and dawn), and the level stood in the sun's dress key, so every step of it made a new dress in a draw (a new geometry's buffers, and where the icons were
// forming a twin of the sun's program): MEASURED on a live iPad and iPhone at the showcase's moment, a set every 13 to 45 s. Held here: across the fire's levels a sun wears ONE dress (one more for the sea's
// image where that pass draws it), made with the fire whole; the level is told to the dress for each draw (the glass's `fireLight(share)`), the week row's suns and a kind's sun alike.
import type { WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// A dress that writes down what it was made with and each level of the fire it was told.
const made: { fire: readonly [number, number, number] | null; told: number[] }[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    dressGlass: (_renderer: unknown, _mesh: unknown, opts: { fire?: { rgb: readonly [number, number, number] } }) => {
      const one = { fire: opts.fire ? opts.fire.rgb : null, told: [] as number[] };
      made.push(one);
      return { draw: () => true, inner() {}, rimTimes() {}, arrival() {}, milkLight() {}, fireLight(share: number) { one.told.push(share); }, warmBuffers: () => false, dispose() {} };
    },
  };
});

import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { createIconsDrawer, createKindSunDrawer, fireShare } from '../src/world/family/index';
import { KIND_SUNS, SUN, SUN_MIRROR } from '../src/world/family/settings';
import { withRowCodes } from './family-row';

const config = loadConfig();
const renderer = {} as unknown as WebGLRenderer;
/** Sun heights, degrees, whose fire stands at levels apart: the fit's day, the showcase's dusk falling, the horizon, night. */
const HEIGHTS = [30, 7, 5, 2, 0, -4, -12] as const;

function staged(route: string, layout: 'desktop' | 'ipad' | 'iphone') {
  const address = parseAddress(route, config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null };
  // Restated Dec 11, 2026: the row's seven codes are given by the test (tests/family-row.ts); the family no longer fills them in for a frame with no values.
  return withRowCodes(stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config }));
}
type Drawer = { draw(pass: PartPass): void };
/** One frame's passes of a part with the sun at a height. */
function frameAt(one: Drawer, frame: ReturnType<typeof staged>, part: string, sunDeg: number) {
  const objects = frame.objects.filter((object) => object.part === part);
  expect(objects.length, part).toBeGreaterThan(0);
  for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: { sunAltitudeDeg: sunDeg } }, frame, objects, camera: {} as never } as unknown as PartPass);
}

describe('the fire\'s level is told to the dress, not made a dress', () => {
  beforeEach(() => { made.length = 0; });

  it('the heights stand at levels apart', () => {
    expect(new Set(HEIGHTS.map((deg) => fireShare(deg))).size).toBeGreaterThanOrEqual(5);
    expect(fireShare(HEIGHTS[0])).toBe(1);
  });

  for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
    it(`Now's week row on ${layout}: no dress is made by a step of the fire's level, and each sun's dress is told the level`, () => {
      const one = createIconsDrawer({ renderer } as unknown as Parameters<typeof createIconsDrawer>[0]) as unknown as Drawer, frame = staged('/', layout);
      frameAt(one, frame, 'small-icons', HEIGHTS[0]);
      const first = made.length, suns = made.filter((dress) => dress.fire !== null);
      expect(suns.length).toBeGreaterThan(0);
      // Made with the fire whole: the kit's glow at the row's share (`SUN.row.glow`: a sun over a plate wears the row's dress), or the sea's image's share of that.
      for (const sun of suns) expect([SUN.glow * SUN.row.glow, SUN.glow * SUN_MIRROR.glow * SUN.row.glow, SUN.glow, SUN.glow * SUN_MIRROR.glow]).toContain(sun.fire![0]); // the last two: the week's sun made ahead for the move (restated Dec 11, 2026, the sun's carry)
      for (const deg of HEIGHTS.slice(1)) {
        for (const sun of suns) sun.told.length = 0;
        frameAt(one, frame, 'small-icons', deg);
        expect(made.length, `dresses made at ${deg} degrees`).toBe(first);
        // Every sun's dress that was drawn was told this height's level, and no other.
        const told = suns.flatMap((sun) => sun.told);
        expect(told.length).toBeGreaterThan(0);
        expect(new Set(told)).toEqual(new Set([fireShare(deg)]));
      }
    });
  }

  it('a kind\'s sun (Sunny, Desktop): one dress for the body and one for the sea\'s image across the fire\'s levels, each told the level', () => {
    const frame = staged('/?kind=sunny', 'desktop'), part = KIND_SUNS.sunny.rows[0];
    const one = createKindSunDrawer('sunny', true)({ renderer } as never) as unknown as Drawer;
    frameAt(one, frame, part, HEIGHTS[0]);
    const first = made.length;
    expect(first).toBeGreaterThan(0);
    expect(made.every((dress) => dress.fire !== null)).toBe(true);
    for (const deg of HEIGHTS.slice(1)) {
      for (const dress of made) dress.told.length = 0;
      frameAt(one, frame, part, deg);
      expect(made.length, `dresses made at ${deg} degrees`).toBe(first);
      expect(new Set(made.flatMap((dress) => dress.told))).toEqual(new Set([fireShare(deg)]));
    }
  });
});
