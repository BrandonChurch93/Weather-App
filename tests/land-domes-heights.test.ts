// The jars' bodies by height (src/world/land/domes.ts; kit/spec/MOTION.md 7.5, approved 16). The stage's jar is 1.39 m
// high on Desktop and iPad and 0.83 m on iPhone, its low make (the lead's ruling of Dec 8, 2026, 11:17 AM MT: the half
// ball over a wall of 0.41 m, the dome of approved iPhone 16). Held here: a jar is drawn by a body of its own height, a
// height is made once, a window that crosses from one layout to the other keeps the first body beside the second, and
// the door makes the body of the frame it is given.
import { describe, expect, it, vi } from 'vitest';

const dressed: { highM: number; draws: number; disposed: boolean }[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  // A dress that writes down how high its mesh stands over the box's foot, and that it was drawn: no GL is needed to count.
  return { ...real, dressGlass: (_renderer: unknown, mesh: { positions: ArrayLike<number> }) => {
    let high = -Infinity;
    for (let v = 1; v < mesh.positions.length; v += 3) high = Math.max(high, mesh.positions[v]!);
    // To a tenth of a millimetre: the mesh holds its places in 32 bits.
    const one = { highM: Math.round(2 * high * 1e4) / 1e4, draws: 0, disposed: false };
    dressed.push(one);
    return { arrival: () => undefined, draw: () => { one.draws += 1; return true; }, warmBuffers: () => false, dispose() { one.disposed = true; } };
  } };
});

import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartPass } from '../src/world';
import { domeMesh, domesPart } from '../src/world/land/domes';

const config = loadConfig();
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
/** The low make's height and its wall, metres (the ruling above). */
const LOW_M = 0.83, LOW_WALL_M = 0.41;
/** Places as the stage lays it, live, at a layout. */
function staged(layout: (typeof LAYOUTS)[number]) {
  const address = parseAddress('/places', config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null };
  return stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config });
}
const jarsOf = (layout: (typeof LAYOUTS)[number]) => { const frame = staged(layout); return { frame, objects: frame.objects.filter((object) => object.part === 'domes') }; };
const pass = (frame: unknown, objects: unknown) => ({ name: 'mirror', mirrored: true, shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never }) as unknown as PartPass;
const tenth = (metres: number) => Math.round(metres * 1e4) / 1e4;
const part = () => domesPart({ renderer: {} } as unknown as Parameters<typeof domesPart>[0]);

describe('the jars\' bodies by height', () => {
  it('the low jar is the same half ball over a shorter wall: as wide as the tall one, 0.83 m high, its wall 0.41 m', () => {
    const jar = jarsOf('iphone').objects[0]!, tall = jarsOf('desktop').objects[0]!;
    expect(jar.box[0]).toBe(tall.box[0]);
    expect(jar.box[1]).toBeCloseTo(LOW_M, 9);
    const P = domeMesh(jar.box[0], jar.box[1]).positions, R = jar.box[0] / 2, foot = jar.box[1] / 2 - R;
    expect(jar.box[1] - R).toBeCloseTo(LOW_WALL_M, 9);
    for (let v = 0; v < P.length; v += 3) {
      const r = Math.hypot(P[v]!, P[v + 2]!), y = P[v + 1]!;
      // Over the wall every point lies on the ball of the jar's own radius; on the wall at the full radius.
      if (y > foot + 1e-6) expect(Math.hypot(r, y - foot)).toBeCloseTo(R, 5);
      else if (y > -jar.box[1] / 2 + 1e-6) expect(r).toBeCloseTo(R, 6);
    }
  });

  it('a jar is drawn by a body of its own height; a height is made once; a crossing keeps the first body beside the second', () => {
    dressed.length = 0;
    const drawer = part(), wide = jarsOf('desktop'), narrow = jarsOf('iphone');
    drawer.draw(pass(wide.frame, wide.objects));
    expect(dressed.map((one) => [one.highM, one.draws])).toEqual([[tenth(wide.objects[0]!.box[1]), wide.objects.length]]);
    // The window narrows to iPhone: the low jars are drawn by a low body, not by the tall one that stands.
    drawer.draw(pass(narrow.frame, narrow.objects));
    expect(dressed.length).toBe(2);
    expect(dressed[1]!.highM).toBe(LOW_M);
    expect(dressed.map((one) => one.draws)).toEqual([wide.objects.length, narrow.objects.length]);
    // And widens again: nothing more is made, the tall body that was kept draws.
    drawer.draw(pass(wide.frame, wide.objects));
    expect(dressed.map((one) => one.draws)).toEqual([2 * wide.objects.length, narrow.objects.length]);
    expect(dressed.some((one) => one.disposed)).toBe(false);
    drawer.dispose?.();
    expect(dressed.every((one) => one.disposed)).toBe(true);
  });

  it('the door makes the body of the frame it is given, so the frame that first shows a low jar makes nothing', () => {
    for (const layout of LAYOUTS) {
      dressed.length = 0;
      const drawer = part(), { frame, objects } = jarsOf(layout);
      drawer.warmBuffers!({} as never, layout, frame);
      expect(dressed.map((one) => one.highM), layout).toEqual([tenth(objects[0]!.box[1])]);
      drawer.draw(pass(frame, objects));
      expect(dressed.length, layout).toBe(1);
      drawer.dispose?.();
    }
  });
});
