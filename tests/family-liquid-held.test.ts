// THE LIQUID IS MADE FROM THE LEVEL IT IS KEPT UNDER (the film's find of Dec 12, 2026, 10:31 AM MT: the order pin of shot 11, closeups:hot, differed between a recording and a fresh page in 166
// pixels at the liquid's top). Until then a kind's thermometer kept its liquid under the level's thousandth but made it from the level itself, so two frames whose levels shared a thousandth drew
// the liquid of whichever came first: a frame was not a function of its number. Held here on a real frame of Now under kind=hot and kind=cold, with a dress that only writes down its draws: the
// liquid a frame draws is the same whatever was drawn before it; a thousandth on is another liquid; the held level is the level to the thousandth.
import { type Matrix4, type WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type Draw = { mesh: { positions: ArrayLike<number> }; at: Matrix4 };
const draws: Draw[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    dressGlass: (_renderer: unknown, mesh: { positions: ArrayLike<number> }) => ({ draw: (_pass: unknown, at: Matrix4) => { draws.push({ mesh, at: at.clone() }); return true; }, inner() {}, rimTimes() {}, arrival() {}, milkLight() {}, fireLight() {}, warmBuffers: () => false, dispose() {} }),
  };
});

import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { createThermometerDrawer, heldLevel } from '../src/world/family/index';
import { KIND_THERMOMETERS } from '../src/world/family/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const renderer = {} as unknown as WebGLRenderer;
const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null });
/** Now under a kind, reduced motion (so nothing trembles), no event running, the thermometer's level set to `level`. */
function now(kind: 'hot' | 'cold', level: number): WorldFrame {
  const address = parseAddress(`/?kind=${kind}`, config);
  const frame = stageFrame({ address, format: formatOf('desktop'), motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
  return { ...frame, reducedMotion: true, events: [], objects: frame.objects.map((object) => (object.part !== KIND_THERMOMETERS[kind].row ? object : { ...object, values: { ...object.values, levelShare: level } })) } as WorldFrame;
}
type Drawer = { draw(pass: PartPass): void };
/** The liquid's draw of the glass pass of one frame (the liquid is drawn first, the glass over it). */
function liquid(one: Drawer, kind: 'hot' | 'cold', frame: WorldFrame): Draw {
  const objects = frame.objects.filter((object) => object.part === KIND_THERMOMETERS[kind].row);
  expect(objects.length).toBe(1);
  let out: Draw[] = [];
  for (const name of GLASS_PASSES) {
    draws.length = 0;
    one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as PartPass);
    if (name === 'glass') out = draws.slice();
  }
  expect(out.length).toBe(2);
  return out[0];
}
const top = (positions: ArrayLike<number>) => { let high = -Infinity; for (let v = 1; v < positions.length; v += 3) high = Math.max(high, positions[v]); return high; };

beforeEach(() => { draws.length = 0; });

describe('the liquid of a kind\'s thermometer is made from the level it is kept under', () => {
  it('the held level is the level to the thousandth of the tube', () => {
    expect(heldLevel(0.5004)).toBe(0.5);
    expect(heldLevel(0.5001)).toBe(0.5);
    expect(heldLevel(0.5006)).toBe(0.501);
    expect(heldLevel(0)).toBe(0);
    expect(heldLevel(1)).toBe(1);
    for (let k = 0; k <= 1000; k++) expect(heldLevel(k / 1000)).toBe(k / 1000);
  });

  for (const kind of ['hot', 'cold'] as const) {
    it(`${kind}: a frame's liquid is the same whatever was drawn before it`, () => {
      const make = () => createThermometerDrawer(kind)({ renderer, config } as never) as unknown as Drawer;
      // A recording: the frame before, then the frame. A fresh page: the frame alone. Two levels of one thousandth.
      const recorded = make(), before = liquid(recorded, kind, now(kind, 0.5004)), after = liquid(recorded, kind, now(kind, 0.5001));
      const fresh = liquid(make(), kind, now(kind, 0.5001)), other = liquid(make(), kind, now(kind, 0.5004));
      expect(Array.from(after.mesh.positions)).toEqual(Array.from(fresh.mesh.positions));
      expect(Array.from(other.mesh.positions)).toEqual(Array.from(fresh.mesh.positions));
      expect(after.at.elements).toEqual(fresh.at.elements);
      // Kept, not made twice: one thousandth, one liquid.
      expect(after.mesh).toBe(before.mesh);
      // A thousandth on is another liquid, its top higher, and the same in either order too.
      const next = liquid(recorded, kind, now(kind, 0.5006)), nextFresh = liquid(make(), kind, now(kind, 0.5006));
      expect(next.mesh).not.toBe(after.mesh);
      expect(top(next.mesh.positions)).toBeGreaterThan(top(after.mesh.positions));
      expect(Array.from(next.mesh.positions)).toEqual(Array.from(nextFresh.mesh.positions));
    });
  }
});
