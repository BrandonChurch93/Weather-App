// THE RAIN'S FIELD ON THE LAND (src/world/land/index.ts, `rainField`, through the burst's maker of src/world/land/burst.ts;
// the rain's own numbers, `GRAIN` of src/world/weather/settings.ts; approved 09: fine bright grain on the land under the
// rain cloud, inside the land's milk, and a band of grain through a storm cell's burst; the lead's rulings of Dec 8, 2026,
// 2:31, 5:03 and 5:47 PM MT; the land's terms of 4:55 PM): the counts by the layout at every level; the field made and
// laid whole behind the cover; rigid with the land in a move, laid again in the first frame its place has stood, never
// in a frame of a move; the band a second lay through the cell's own maker, kept by the cell's name and ' band'.
// The glass is not drawn here: its dress and the towns' drawer are stood in for by ones that count.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

/** A towns' drawer as it was made: the room its buffers hold (specks), the specks of each lay (the making's own first), its warm calls, the share of each draw. */
type Made = { room: number; laid: number[]; warmed: number; drawn: number[] };
const made = vi.hoisted(() => ({ list: [] as Made[] }));
vi.mock('../src/world/glass/dress', () => ({
  GLASS_PASSES: ['glass-back', 'glass', 'glass-over'],
  GLASS_OVER_PASS: 'glass-over',
  dressGlass: () => {
    let met = 0;
    const warmBuffers = (): boolean => { if (met >= 3) return false; met += 1; return met < 3; };
    return { draw: () => true, arrival: () => undefined, rimTimes: () => undefined, milkLight: () => undefined, inner: () => undefined, warmBuffers, dispose: () => undefined };
  },
}));
vi.mock('../src/world/land/towns', async (real) => ({
  ...(await real<typeof import('../src/world/land/towns')>()),
  drawTowns: (_renderer: unknown, of: { townOf: { length: number } }, _light: unknown, _uv: unknown, _set: unknown, room: number = of.townOf.length) => {
    const one: Made = { room, laid: [of.townOf.length], warmed: 0, drawn: [] };
    made.list.push(one);
    return { specks: 0, towns: 0, triangles: 0, fill: (next: { townOf: { length: number } }) => { one.laid.push(next.townOf.length); }, draw: (_camera: unknown, _model: unknown, lit: { share: number }) => { one.drawn.push(lit.share); }, warm: () => { if (one.warmed) return false; one.warmed += 1; return true; }, dispose: () => undefined };
  },
}));

import type { WorldObject } from '../src/core/frame';
import { burstSpecks } from '../src/world/land/burst';
import { landPart, type LandGiven } from '../src/world/land/index';
import { MAP_CLOUDS } from '../src/world/land/settings';
import { GRAIN } from '../src/world/weather/settings';
import { fields, rectangle, ROOT, testLay } from './land-shared';

type Door = { warmBuffers(renderer: unknown, layout: string, frame?: { objects: readonly WorldObject[] }): boolean | 'wait' | void };
const PASSES = ['glass-back', 'glass', 'glass-over'];
const slab = { id: 'map.slab', part: 'map-slab', unit: 'map', at: { position: [0, 0.05, 0], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [3, 0.04, 2], values: {} } as unknown as WorldObject;
const body = (part: string, x: number): WorldObject => ({ id: `${part}.one`, part, unit: 'map', at: { position: [x, 0.6, 0.1], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [0.6, 0.3, 0.3], values: {}, arrival: { way: 'form', share: 1, vapour: 1, glass: 1, opacity: 1, weatherBorn: true } }) as unknown as WorldObject;
const through = (drawer: object, layout: string, frame?: { objects: readonly WorldObject[] }): number => {
  for (let calls = 1; ; calls++) {
    if ((drawer as Door).warmBuffers(null, layout, frame) !== true) return calls;
    if (calls > 20_000) throw new Error('the door never ended');
  }
};
/** The land with its files in and its own door walked through (no frame named): the drawer, and how many towns' drawers stand made. */
async function land(layout: string): Promise<{ drawer: ReturnType<ReturnType<typeof landPart>>; from: number }> {
  const lay = testLay(3 / 1540.7, -8, 0.73, 5, [-1.4, 0.9]);
  const given: LandGiven = {
    read: (path) => Promise.resolve(new Uint8Array(readFileSync(join(ROOT, 'public', path)))),
    fields: () => ({ grid: fields.grid, rectangle }), laying: () => ({ key: 'one', lay }), first: 'none',
    layingOf: () => ({ key: 'one', lay, fields: { grid: fields.grid, rectangle }, wallM: 0.07 }),
    underSun: () => ({ latDeg: 10, lonDeg: -100 }),
  };
  const drawer = landPart(given)({ renderer: null, config: { motion: { liveBeatSeconds: 1 } }, seed: 1 } as never);
  expect((drawer as unknown as Door).warmBuffers(null, layout)).toBe('wait');
  await drawer.settled!();
  through(drawer, layout);
  return { drawer, from: made.list.length };
}
const show = (drawer: { draw(pass: never): unknown }, layout: string, objects: readonly WorldObject[], tier = 'high'): void => {
  for (const name of PASSES) drawer.draw({ name, objects: [slab], camera: {}, frame: { format: { capture: false, pixelRatio: 1, layout, tier }, motionBars: 10, reducedMotion: false, objects } } as never);
};

describe('the rain\'s field on the land', () => {
  it('holds the lead\'s counts by the layout (12,000, 8,000 and 6,000), each within the room made for it, the same specks every time', () => {
    expect(GRAIN.count).toEqual({ desktop: 12000, ipad: 8000, iphone: 6000 });
    for (const [layout, count] of Object.entries(GRAIN.count)) {
      expect(count).toBeLessThanOrEqual(GRAIN.specks);
      const set = { ...GRAIN, ...GRAIN.by[layout], specks: count }, one = burstSpecks(0.6, set), again = burstSpecks(0.6, set);
      expect(one.townOf.length, layout).toBe(count + set.cores.length);
      expect([...again.specks]).toEqual([...one.specks]);
      // A speck is no smaller and no larger than the layout's own sizes.
      for (let i = 0; i < count; i++) {
        expect(one.specks[i * 5 + 3]!).toBeGreaterThanOrEqual(set.sizeM[0] - 1e-7);
        expect(one.specks[i * 5 + 3]!).toBeLessThanOrEqual(set.sizeM[1] + 1e-7);
      }
    }
    // The band: its own count, finer than a cell's burst and not as deep as it is long.
    const band = { ...GRAIN, ...GRAIN.band };
    expect(burstSpecks(0.63, band).townOf.length).toBe(GRAIN.band.specks + band.cores.length);
    expect(band.sizeM[1]).toBeLessThan(MAP_CLOUDS.cell.burst.sizeM[1]);
    expect(band.deepShare).toBeLessThan(0.5);
  });

  it('under a rain cloud: made and laid to the layout\'s count behind the cover; the first frame, and every level, draws it and makes and lays nothing', async () => {
    const { drawer, from } = await land('ipad');
    const cloud = body('map-clouds', 0.2), frame = { objects: [slab, cloud] };
    // The door with the frame named: the one field, made and warmed in one call more; asked again, nothing.
    expect(through(drawer, 'ipad', frame)).toBe(2);
    expect(made.list.length - from).toBe(1);
    const field = made.list[from]!, most = { ...GRAIN, ...GRAIN.by.ipad };
    // Its room holds the most a layout asks; it lies behind the cover at iPad's count (no speck where there is no land).
    expect(field.room).toBe(GRAIN.specks + most.cores.length);
    expect(field.warmed).toBe(1);
    expect(field.laid.length).toBe(2);
    expect(field.laid[1]!).toBeLessThanOrEqual(GRAIN.count.ipad! + most.cores.length);
    expect(field.laid[1]!).toBeGreaterThan(GRAIN.count.ipad! * 0.5);
    expect(through(drawer, 'ipad', frame)).toBe(1);
    for (const tier of ['high', 'medium', 'low']) show(drawer, 'ipad', frame.objects, tier);
    expect(field.drawn.length).toBe(3);
    for (const share of field.drawn) expect(share).toBeGreaterThan(0);
    expect(made.list.length - from).toBe(1);
    expect(field.laid.length).toBe(2);
    expect(field.warmed).toBe(1);
    // A cloud not yet there is not drawn; a body that is no cloud of the Map and no cell has no field.
    show(drawer, 'ipad', [slab, { ...cloud, arrival: { ...cloud.arrival!, opacity: 0 } } as WorldObject]);
    show(drawer, 'ipad', [slab, body('rain', 0.2)]);
    expect(field.drawn.length).toBe(3);
    expect(made.list.length - from).toBe(1);
  }, 120_000);

  it('in a move is laid by its seat alone (fault row 495): a few frames of a move lay it, not every one; a place that stands lays nothing; the same place is the same lay', async () => {
    const { drawer, from } = await land('iphone');
    const at = (x: number): WorldObject[] => [slab, body('map-clouds', x)];
    through(drawer, 'iphone', { objects: at(0.2) });
    const field = made.list[from]!, laid = (): number => field.laid.length - 2;
    show(drawer, 'iphone', at(0.2));
    expect(laid()).toBe(0);
    // Twelve frames of a move, a new place in each: drawn in each, laid only where its seat changes (src/world/land/burst.ts,
    // `fieldSeat`: a function of the place and the width alone, so a frame is one picture whatever was drawn before it).
    for (let frame = 1; frame <= 12; frame++) show(drawer, 'iphone', at(0.2 + frame * 0.01));
    expect(field.drawn.length).toBe(13);
    const moved = laid();
    expect(moved).toBeGreaterThan(0);
    expect(moved).toBeLessThanOrEqual(6);
    expect(field.laid[field.laid.length - 1]!).toBeLessThanOrEqual(GRAIN.count.iphone!);
    // At rest where the move ended: nothing is laid.
    show(drawer, 'iphone', at(0.32));
    expect(laid()).toBe(moved);
    for (let frame = 0; frame < 3; frame++) show(drawer, 'iphone', at(0.32));
    expect(laid()).toBe(moved);
    // A move away and back: laid for the seat away and for the seat here again, in the one drawer.
    show(drawer, 'iphone', at(0.4));
    show(drawer, 'iphone', at(0.32));
    show(drawer, 'iphone', at(0.32));
    expect(laid()).toBe(moved + 2);
    expect(made.list.length - from).toBe(1);
  }, 120_000);

  it('under a storm cell: the band is a second lay, kept apart from the cell\'s burst, made behind the cover; the burst follows the cell every frame and the band its seat', async () => {
    const { drawer, from } = await land('desktop');
    const at = (x: number): WorldObject[] => [slab, body('storm-cells', x)];
    // The band and the burst: a call each, and the call that finds none left.
    expect(through(drawer, 'desktop', { objects: at(0.2) })).toBe(3);
    expect(made.list.length - from).toBe(2);
    const B = MAP_CLOUDS.cell.burst, band = made.list.slice(from).find((one) => one.room === GRAIN.band.specks)!, burst = made.list.slice(from).find((one) => one.room === B.specks + B.cores.length)!;
    expect(band).toBeDefined();
    expect(burst).toBeDefined();
    expect(band).not.toBe(burst);
    expect([band.warmed, burst.warmed]).toEqual([1, 1]);
    show(drawer, 'desktop', at(0.2));
    expect([band.laid.length, burst.laid.length]).toEqual([1, 1]);
    // Drawn together, in the cell's one light.
    expect(band.drawn).toEqual(burst.drawn);
    show(drawer, 'desktop', at(0.3));
    expect([band.laid.length, burst.laid.length]).toEqual([2, 2]);
    show(drawer, 'desktop', at(0.3));
    expect([band.laid.length, burst.laid.length]).toEqual([2, 2]);
    expect(made.list.length - from).toBe(2);
  }, 120_000);
});
