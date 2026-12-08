// A move between two sizes at a boundary between layouts (D58; MOTION 9.3,
// size to size; SCREENS R04), and the parts that travel in it by name: the
// hour ring slides as one rigid ring and keeps its size (MOTION 7, the ring);
// the plates travel (SP35).
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { layoutOfInstant } from '../src/capture/layout';
import { loadConfig, type Layout } from '../src/core/config';
import * as motion from '../src/motion';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';

const config = loadConfig();
const address = (path: string): Address => parseAddress(`${path}${path.includes('?') ? '&' : '?'}mode=capture`, config);
const shown = (path: string, layout: Layout): motion.Shown => ({ address: address(path), layout });
const real = (state: motion.Shown, motionBars: number): Staged => {
  const size = config.sizes[state.layout];
  const frame = stageFrame({
    address: state.address, format: { layout: state.layout, width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars, worldMs: 0, place: { id: state.address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -420 }, values: null, config,
  });
  return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
};
type Placed = { id: string; at: { position: readonly number[]; scale: readonly number[] }; arrival?: motion.ObjectArrival };
const START = 3;
/** Every frame of a move at 60 a second, as the mover stages it. */
function frames(from: motion.Shown, to: motion.Shown): { share: number; objects: Placed[] }[] {
  let mover = motion.moverFollow(motion.moverAt(from), to, START);
  const out: { share: number; objects: Placed[] }[] = [];
  for (let f = 0; f <= 240; f += 1) {
    const bars = START + f / 120;
    mover = motion.moverSettle(mover, bars);
    const moving = motion.moveNow(mover, bars);
    if (!moving && f > 0) break;
    out.push({ share: moving ? moving.state.share : 0, objects: motion.moverStaged(mover, bars, (state) => real(state, bars)).objects as unknown as Placed[] });
  }
  return out;
}
const byId = (objects: Placed[], id: string) => objects.find((one) => one.id === id);

describe('the layout of the instant inside a size move, at the boundary of 1300 px with 24 px of give (R04, D58)', () => {
  it('going up from 1260 to 1340 px at 792 px high the layout changes once, at 1324 px', () => {
    const left = { width: 1260, height: 792 };
    const changes: number[] = [];
    let last = layoutOfInstant(left, 1260, 792);
    for (let width = 1260; width <= 1340; width += 1) {
      const now = layoutOfInstant(left, width, 792);
      if (now !== last) changes.push(width);
      last = now;
    }
    expect(layoutOfInstant(left, 1260, 792)).toBe('ipad');
    expect(changes).toEqual([1324]);
    expect(last).toBe('desktop');
  });
  it('coming down from 1340 to 1260 px it changes once, at 1276 px', () => {
    const left = { width: 1340, height: 792 };
    const changes: number[] = [];
    let last = layoutOfInstant(left, 1340, 792);
    for (let width = 1340; width >= 1260; width -= 1) {
      const now = layoutOfInstant(left, width, 792);
      if (now !== last) changes.push(width);
      last = now;
    }
    expect(layoutOfInstant(left, 1340, 792)).toBe('desktop');
    expect(changes).toEqual([1276]);
    expect(last).toBe('ipad');
  });
  it('a move that rests on the boundary keeps the layout it left, either way', () => {
    expect(layoutOfInstant({ width: 1260, height: 792 }, 1300, 792)).toBe('ipad');
    expect(layoutOfInstant({ width: 1340, height: 792 }, 1300, 792)).toBe('desktop');
  });
});

describe('the parts that travel in a move between layouts, by name', () => {
  for (const [from, to] of [['ipad', 'iphone'], ['iphone', 'ipad']] as [Layout, Layout][]) {
    it(`the hour ring, ${from} to ${to}: it slides and rises as one rigid ring, keeps its size, and neither leaves nor arrives`, () => {
      const all = frames(shown('/now?kind=rainbow', from), shown('/now?kind=rainbow', to));
      expect(all.length).toBeGreaterThan(30);
      const a = real(shown('/now?kind=rainbow', from), START).objects as unknown as Placed[];
      const b = real(shown('/now?kind=rainbow', to), START).objects as unknown as Placed[];
      const across = (objects: Placed[]) => {
        const top = byId(objects, 'now.ring.hour.0')!.at.position;
        const foot = byId(objects, 'now.ring.hour.6')!.at.position;
        const side = byId(objects, 'now.ring.hour.3')!.at.position;
        return { diameter: Math.hypot(top[0] - foot[0], top[1] - foot[1], top[2] - foot[2]), centre: [(top[0] + foot[0]) / 2, (top[1] + foot[1]) / 2, (top[2] + foot[2]) / 2], half: Math.hypot(side[0] - (top[0] + foot[0]) / 2, side[1] - (top[1] + foot[1]) / 2) };
      };
      const ends = [across(a), across(b)];
      expect(ends[0].diameter).toBeCloseTo(ends[1].diameter, 9);
      let gone = 0;
      for (const frame of all) {
        const now = across(frame.objects);
        // One rigid ring: its diameter and its half width never change.
        expect(now.diameter).toBeCloseTo(ends[0].diameter, 9);
        expect(now.half).toBeCloseTo(ends[0].half, 9);
        for (let hour = 0; hour < 12; hour += 1) {
          const one = byId(frame.objects, `now.ring.hour.${hour}`)!;
          expect(one.arrival).toBeUndefined();
          expect(one.at.scale).toEqual([1, 1, 1]);
        }
        // It slides: the share of the way its centre has gone only grows.
        const way = (now.centre[2] - ends[0].centre[2]) / (ends[1].centre[2] - ends[0].centre[2]);
        expect(way).toBeGreaterThanOrEqual(gone - 1e-9);
        gone = way;
      }
      expect(gone).toBeGreaterThan(0.9);
    });
  }
  it('the plates, ipad to desktop: each plate and the icon over it travel as one, from the one row to the other, with no arrival', () => {
    const from = shown('/now?kind=rainbow', 'ipad');
    const to = shown('/now?kind=rainbow', 'desktop');
    const all = frames(from, to);
    const a = real(from, START).objects as unknown as Placed[];
    const b = real(to, START).objects as unknown as Placed[];
    for (let n = 0; n < 7; n += 1) {
      const start = byId(a, `now.plate.${n}`)!.at.position;
      const end = byId(b, `now.plate.${n}`)!.at.position;
      let gone = 0;
      for (const frame of all) {
        const plate = byId(frame.objects, `now.plate.${n}`)!;
        const icon = byId(frame.objects, `now.plate.${n}.icon`)!;
        expect(plate.arrival).toBeUndefined();
        const way = (plate.at.position[2] - start[2]) / (end[2] - start[2]);
        expect(way).toBeGreaterThanOrEqual(gone - 1e-9);
        gone = way;
        // The icon stays over its plate.
        expect(icon.at.position[0]).toBeCloseTo(plate.at.position[0], 9);
        expect(icon.at.position[2]).toBeCloseTo(plate.at.position[2], 9);
      }
    }
  });
  it('a plate is rigid in a move inside one layout: the same place in every frame (SP35)', () => {
    const all = frames(shown('/now?kind=rainbow', 'desktop'), shown('/now?kind=thunderstorm', 'desktop'));
    const rest = byId(real(shown('/now?kind=rainbow', 'desktop'), START).objects as unknown as Placed[], 'now.plate.3')!;
    for (const frame of all) {
      const plate = byId(frame.objects, 'now.plate.3');
      if (plate) expect(plate.at).toEqual(rest.at);
    }
  });
  it('the plates ease to the new size as one whole inside a move between layouts, and only there (SP35): the size is the object\'s box', () => {
    type Boxed = Placed & { box: readonly number[] };
    const box = (objects: Placed[], id: string) => (byId(objects, id) as Boxed).box;
    for (const [left, arrived] of [['ipad', 'desktop'], ['desktop', 'ipad'], ['iphone', 'ipad']] as [Layout, Layout][]) {
      const from = shown('/now?kind=rainbow', left);
      const to = shown('/now?kind=rainbow', arrived);
      const a = real(from, START).objects as unknown as Placed[];
      const b = real(to, START).objects as unknown as Placed[];
      const start = box(a, 'now.plate.0');
      const end = box(b, 'now.plate.0');
      expect(start[0]).not.toBe(end[0]);
      let gone = 0;
      let between = 0;
      let thickBefore = start[1] / start[0];
      for (const frame of frames(from, to)) {
        const plate = box(frame.objects, 'now.plate.0');
        const icon = box(frame.objects, 'now.plate.0.icon');
        const way = (plate[0] - start[0]) / (end[0] - start[0]);
        expect(way).toBeGreaterThanOrEqual(gone - 1e-9);
        expect(way).toBeLessThanOrEqual(1 + 1e-9);
        gone = way;
        if (way > 0.05 && way < 0.95) between += 1;
        // One whole: the depth keeps the width's shape, and the icon over the plate grows with it. D295 (the lead's rulings of
        // Dec 6, 2026, 12:27 and 12:40 PM MT: a thickness per layout, each fitted on its own approved picture;
        // `PLATE_THICK_SHARES`, src/scenes/now/settings.ts): the plate's side over its width at an instant lies between the two
        // layouts' own, ends included, and goes one way through the move, with no overshoot.
        const thicks = [start[1] / start[0], end[1] / end[0]];
        const thick = plate[1] / plate[0];
        expect(thick).toBeGreaterThanOrEqual(Math.min(...thicks) - 1e-9);
        expect(thick).toBeLessThanOrEqual(Math.max(...thicks) + 1e-9);
        expect((thick - thickBefore) * Math.sign(thicks[1] - thicks[0])).toBeGreaterThanOrEqual(-1e-9);
        thickBefore = thick;
        expect(plate[2] / plate[0]).toBeCloseTo(start[2] / start[0], 9);
        // The icon's share of its plate is the share of the instant: between the two layouts' own (equal today; D111 may give iPad its own).
        const shares = [box(a, 'now.plate.0.icon')[0] / start[0], box(b, 'now.plate.0.icon')[0] / end[0]];
        expect(icon[0] / plate[0]).toBeGreaterThanOrEqual(Math.min(...shares) - 1e-9);
        expect(icon[0] / plate[0]).toBeLessThanOrEqual(Math.max(...shares) + 1e-9);
      }
      expect(between).toBeGreaterThan(10);
    }
    // 38% from tablet to desktop, 11% from phone to tablet (MOTION 12, the plates).
    const width = (layout: Layout) => box(real(shown('/now?kind=rainbow', layout), START).objects as unknown as Placed[], 'now.plate.0')[0];
    expect(width('desktop') / width('ipad')).toBeCloseTo(1.38, 1);
    expect(width('ipad') / width('iphone')).toBeCloseTo(1.11, 1);
    // Rigid at every other time: in a move inside one layout the box never changes.
    const rest = box(real(shown('/now?kind=rainbow', 'desktop'), START).objects as unknown as Placed[], 'now.plate.3');
    for (const frame of frames(shown('/now?kind=rainbow', 'desktop'), shown('/now?kind=thunderstorm', 'desktop'))) {
      if (byId(frame.objects, 'now.plate.3')) expect(box(frame.objects, 'now.plate.3')).toEqual(rest);
    }
  });
});
