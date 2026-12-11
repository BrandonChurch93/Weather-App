// THE KEEP (the lead's ruling of Dec 7, 2026, 6:07 PM MT, on the family's find of 6:08 PM MT): `iconPieces` builds an icon's meshes anew on every call, and the icons' drawer asked it for every icon
// in every one of the glass's passes of every frame, though a dress, once made, never reads its mesh again (the Moon screen's crescent: 16.5 ms a call, three calls a frame; a kind's sun and the crystal
// 2 to 3 ms a call; a row's icon 0.1 to 0.4 ms). Held here, on the Moon screen and on Now's week row, on the three layouts at a live level: after the door and the first frame, three frames more build
// no mesh and make no dress; a step of level and back builds and makes nothing; a step of size makes the new size's dresses and lets the old go, and back again the dresses alive are as many as before.
import type { WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// A dress that writes down that it was made and that it was let go: no GL is needed to count. What is alive is what was made less what was let go.
const dresses = { made: 0, gone: 0 };
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    dressGlass: () => {
      dresses.made += 1;
      return { draw: () => true, inner() {}, rimTimes() {}, arrival() {}, milkLight() {}, fireLight() {}, warmBuffers: () => false, dispose() { dresses.gone += 1; } };
    },
  };
});
// Every maker of the family's shapes, counted where the drawer calls it: a call that answers a mesh is a mesh built (or, the cloud's, a kept one handed out: no call at all is asked for here).
const meshes = { built: 0 };
vi.mock('../src/world/family/geometry', async (original) => {
  const real = await original<typeof import('../src/world/family/geometry')>();
  const counted: Record<string, unknown> = { ...real };
  for (const [name, value] of Object.entries(real)) {
    if (typeof value !== 'function') continue;
    counted[name] = (...args: unknown[]) => {
      const made = (value as (...given: unknown[]) => unknown)(...args);
      if (made !== null && typeof made === 'object' && 'positions' in made) meshes.built += 1;
      return made;
    };
  }
  return counted;
});

import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { createIconsDrawer, createKindSunDrawer } from '../src/world/family/index';
import { KIND_SUNS, MOON_BALL } from '../src/world/family/settings';
import { withRowCodes } from './family-row';

const config = loadConfig();
const renderer = {} as unknown as WebGLRenderer;
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
type Layout = (typeof LAYOUTS)[number];
const valuesOf = (raws: Record<string, unknown>): SceneValues => new Map(Object.entries(raws).map(([name, raw]) => [name, { raw }])) as unknown as SceneValues;

/** A live frame (not a capture) of a route on a layout at a level. */
function staged(route: string, layout: Layout, tier: string, values: SceneValues | null) {
  const address = parseAddress(route, config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier, capture: false, diagnostic: null };
  // Restated Dec 11, 2026: the row's seven codes are given by the test (tests/family-row.ts); the family no longer fills them in for a frame with no values.
  return withRowCodes(stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: values as never, config }));
}
type Drawer = { draw(pass: PartPass): void; warmBuffers?: (renderer: WebGLRenderer, layout: string, frame?: ReturnType<typeof staged>) => unknown };
/** One frame's passes of a part, as the pipeline hands them: the glass's three, in order. */
function drawAll(one: Drawer, frame: ReturnType<typeof staged>, part: string) {
  const objects = frame.objects.filter((object) => object.part === part);
  expect(objects.length, part).toBeGreaterThan(0);
  for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as PartPass);
}
/** What a run of frames made: meshes built, dresses made, and the dresses alive after it. */
function across(run: () => void): { built: number; made: number; alive: number } {
  const built = meshes.built, made = dresses.made;
  run();
  return { built: meshes.built - built, made: dresses.made - made, alive: dresses.made - dresses.gone };
}

const SCREENS = [
  { name: "the Moon screen's ball", route: '/moon', part: MOON_BALL.screen.row, values: valuesOf({ 'moon.lit': 16, 'moon.phase': true }) },
  { name: "Now's week row", route: '/', part: 'small-icons', values: null },
] as const;

describe('the keep: a frame after the first builds no mesh and makes no dress', () => {
  beforeEach(() => { dresses.made = 0; dresses.gone = 0; meshes.built = 0; });

  for (const screen of SCREENS) for (const layout of LAYOUTS) {
    it(`${screen.name} on ${layout}: three frames after the first, a step of level and back, a step of size and back`, () => {
      const one = createIconsDrawer({ renderer } as unknown as Parameters<typeof createIconsDrawer>[0], screen.part) as unknown as Drawer;
      const at = (tier: string) => staged(screen.route, layout, tier, screen.values);
      // The door behind the preloader, to its end, and the first frame: here the meshes are built and the dresses made.
      const door = (frame: ReturnType<typeof staged>) => { let calls = 1; while (one.warmBuffers!(renderer, layout, frame) === true) { calls += 1; if (calls > 200) throw new Error('the door never ends'); } };
      const frames = (frame: ReturnType<typeof staged>) => across(() => { for (let n = 0; n < 3; n += 1) drawAll(one, frame, screen.part); });
      door(at('low'));
      const first = across(() => drawAll(one, at('low'), screen.part));
      expect(first.alive).toBeGreaterThan(0);
      // Three frames more: nothing built, nothing made.
      const rest = frames(at('low'));
      expect([rest.built, rest.made, rest.alive]).toEqual([0, 0, first.alive]);
      // A step of size (every body a quarter larger: another span, so every seat a new key) and back: the new size's dresses are made, the old size's are let go once a whole frame has not asked
      // for them; back, with the door walked again (it makes the levels the draw at one level does not), as many dresses are alive as before, and three frames more build and make nothing.
      const larger = { ...at('low'), objects: at('low').objects.map((object) => ({ ...object, at: { ...object.at, scale: object.at.scale.map((v) => v * 1.25) } })) } as unknown as ReturnType<typeof staged>;
      const moved = frames(larger);
      expect(moved.made).toBeGreaterThan(0);
      expect(moved.alive).toBeLessThanOrEqual(first.alive);
      frames(at('low'));
      door(at('low'));
      const back = frames(at('low'));
      expect([back.built, back.made, back.alive]).toEqual([0, 0, first.alive]);
      // A step of level, up and back, three frames at each. The Moon screen: the door made every level's crescent, so nothing is built or made and as many dresses are alive.
      const levels = across(() => { for (const tier of ['medium', 'high', 'low']) for (let n = 0; n < 3; n += 1) drawAll(one, at(tier), screen.part); });
      if (screen.part === MOON_BALL.screen.row) expect([levels.built, levels.made, levels.alive]).toEqual([0, 0, first.alive]);
      // The week row: no mesh is built (the seat's pieces are kept), and back at the first level nothing more is made. (What a level's own passes make where the door walked another level's is the
      // door's, not the keep's: iPad's two suns' dress of the sea's image, made at the first frame that draws the icons there.)
      expect(levels.built).toBe(0);
      const again = frames(at('low'));
      expect([again.built, again.made, again.alive]).toEqual([0, 0, levels.alive]);
    });
  }

  it("a kind's sun at the sculpture's size: its maker is called for a new dress alone", () => {
    const frame = staged('/?kind=sunny', 'desktop', 'high', null), part = KIND_SUNS.sunny.rows[0];
    const one = createKindSunDrawer('sunny', true)({ renderer } as never) as unknown as Drawer;
    const first = across(() => drawAll(one, frame, part));
    expect(first.made).toBeGreaterThan(0);
    const rest = across(() => { for (let n = 0; n < 3; n += 1) drawAll(one, frame, part); });
    expect([rest.built, rest.made, rest.alive]).toEqual([0, 0, first.alive]);
  });
});
