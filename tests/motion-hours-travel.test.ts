// What travels from Now to Tonight (kit/spec/MOTION.md 9.4, Now to Tonight: "The hour sculptures (from the ring on iPad and
// iPhone; from the hours list on desktop, growing from list size to medium) travel to their places above the ribbon, which
// arrives by `form` beneath them. The showcase sculpture draws back and becomes the first hour sculpture."; Going back: "The
// same move run the other way."). Through the real stage (`stageFrame`) and the mover of capture and the film.
//
// NOT YET, and said here so no line below is read as more than it is: on the Desktop the hours list is type and stages no
// object, so there the hours still arrive by `form` with the rest of Tonight; the first test of the Desktop states that.
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import type { WorldObject } from '../src/core/frame';
import * as motion from '../src/motion';
import { MATCHED } from '../src/motion/travellers';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { ringStaged } from '../src/scenes/ring';
import { FIRST_PLACE_AT } from '../src/scenes/settings';

const config = loadConfig();
/** The frames of a bar at the live rate. */
const FRAMES_PER_BAR = 60 * config.motion.liveBeatSeconds * 4;
/** The bar the move starts on: off a bar line, so the weather is mid-loop. */
const START_BARS = 3.37;
/** The ring's hours (kit/spec/SCREENS.md 4: twelve). */
const RING_HOURS = 12;
/** The decimal place two numbers that should be one are compared to. */
const NINTH_PLACE = 9;
/** No word leaves faster than `spring`, under 4.2 times its mean speed (tests/motion.test.ts, M11). */
const FASTEST = 4.2;
const SCULPTURE = 'now.sculpture';
const FIRST_HOUR = 'tonight.hour.0';
const RING_HOUR = 'now.ring.hour.';
const TONIGHT_HOUR = 'tonight.hour.';
const RINGED: readonly Layout[] = ['iphone', 'ipad'];

const address = (path: string): Address => parseAddress(`${path}?mode=capture`, config);
const shown = (path: string, layout: Layout): motion.Shown => ({ address: address(path), layout });
const real = (state: motion.Shown): Staged => {
  const size = config.sizes[state.layout];
  const frame = stageFrame({
    address: state.address,
    format: { layout: state.layout, width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: START_BARS,
    worldMs: 0,
    place: { id: state.address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -420 },
    values: null,
    config,
  });
  return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
};
/** Every frame of one move, first to last: the share and the staging. */
function frames(from: motion.Shown, to: motion.Shown): { share: number; staged: motion.StagedMove }[] {
  const mover = motion.moverOfMove(from, to, START_BARS);
  expect(mover.legs.length).toBe(1);
  const lengthBars = motion.barsOfBeats(mover.legs[0].move.lengthBeats);
  const count = Math.round(lengthBars * FRAMES_PER_BAR);
  return Array.from({ length: count + 1 }, (_, i) => ({ share: i / count, staged: motion.moverStaged(mover, START_BARS + (i / count) * lengthBars, real) }));
}
const byId = (staged: Staged, id: string) => staged.objects.find((one) => one.id === id);
const arrivalOf = (object: WorldObject | undefined) => (object as motion.MovedObject | undefined)?.arrival;
/** Whether an object handed is seen at all: whole, or with glass or vapour of it standing. */
const seen = (object: WorldObject): boolean => {
  const arrival = arrivalOf(object);
  return !arrival || arrival.opacity * Math.max(arrival.glass, arrival.vapour) > 0;
};
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(...a.map((n, i) => n - b[i]));
const kOf = (object: WorldObject): number => object.values.k as number;
/** The pairs the two stagings hold: each ring hour and the hour of Tonight that shows the same hour of the values, the first hour left out (it is the showcase's). */
function pairsOf(now: Staged, tonight: Staged): { seat: WorldObject; hour: WorldObject }[] {
  const pairs: { seat: WorldObject; hour: WorldObject }[] = [];
  for (const seat of now.objects.filter((one) => one.id.startsWith(RING_HOUR))) {
    const hour = tonight.objects.find((one) => one.id.startsWith(TONIGHT_HOUR) && one.id !== FIRST_HOUR && kOf(one) === kOf(seat));
    if (hour) pairs.push({ seat, hour });
  }
  return pairs;
}

describe('the table and the names', () => {
  it('the move names the hours and the showcase, and the stager knows the hours by the hour they show', () => {
    const names = motion.moverOfMove(shown('/', 'iphone'), shown('/tonight', 'iphone'), START_BARS).legs[0].move.travels.map((one) => one.name);
    expect(names).toContain('hour-sculptures');
    expect(names).toContain('showcase-to-first-hour');
    expect(MATCHED).toEqual([{ traveller: 'hour-sculptures', seat: 'now.ring.hour.#', bears: 'tonight.hour.#', key: 'k' }]);
  });
});

for (const layout of RINGED) {
  describe(`Now to Tonight on ${layout} (9.4): the ring's hours travel to their places`, () => {
    const now = shown('/', layout), tonight = shown('/tonight', layout);
    const walk = frames(now, tonight);
    const pairs = pairsOf(real(now), real(tonight));

    it('the stage gives both ends the hour they show, and some of the ring\'s are Tonight\'s', () => {
      const ring = real(now).objects.filter((one) => one.id.startsWith(RING_HOUR));
      expect(ring.length).toBe(RING_HOURS);
      for (const one of [...ring, ...real(tonight).objects.filter((hour) => hour.id.startsWith(TONIGHT_HOUR))]) expect(typeof one.values.k, one.id).toBe('number');
      // Each hour of the values stands once in the ring and once at most on Tonight.
      expect(new Set(ring.map(kOf)).size).toBe(RING_HOURS);
      expect(pairs.length).toBeGreaterThanOrEqual(2);
    });

    it('each such hour is in every frame once, whole, under Tonight\'s name and part', () => {
      for (const { share, staged } of walk) {
        for (const { hour } of pairs) {
          const held = staged.objects.filter((one) => one.id === hour.id);
          expect(held.length, `${hour.id} at share ${share}`).toBe(1);
          expect(held[0].part, `${hour.id} at share ${share}`).toBe(hour.part);
          expect(arrivalOf(held[0]), `${hour.id} at share ${share}`).toBeUndefined();
          expect(held[0].values, `${hour.id} at share ${share}`).toEqual(hour.values);
        }
      }
    });

    it('it leaves the ring\'s seat and ends at its place and size, with no step and never back', () => {
      for (const { seat, hour } of pairs) {
        const whole = far(seat.at.position, hour.at.position);
        expect(whole, hour.id).toBeGreaterThan(0.01);
        expect(byId(walk[0].staged, hour.id)!.at.position, hour.id).toEqual(seat.at.position);
        expect(byId(walk[0].staged, hour.id)!.box, hour.id).toEqual(seat.box);
        let before = seat.at.position as readonly number[], gone = 0;
        for (const { share, staged } of walk.slice(1)) {
          const here = byId(staged, hour.id)!.at.position;
          const step = far(here, before);
          expect(step, `${hour.id} at share ${share}`).toBeLessThanOrEqual((FASTEST * whole) / (walk.length - 1));
          const toEnd = far(here, hour.at.position);
          expect(toEnd, `${hour.id} at share ${share}`).toBeLessThanOrEqual(far(before, hour.at.position) + 10 ** -NINTH_PLACE);
          gone += step;
          before = here;
        }
        // A straight way: the steps add up to the distance between the two ends.
        expect(gone).toBeCloseTo(whole, NINTH_PLACE);
      }
      expect(walk[walk.length - 1].staged).toEqual(real(tonight));
    });

    it('its seat stays in the frame, nothing of it seen, while anything of the ring stands, so the ring keeps its place and size', () => {
      const rest = ringStaged({ objects: real(now).objects } as never)!;
      expect(rest).not.toBeNull();
      let frames = 0;
      for (const { share, staged } of walk.slice(0, -1)) {
        const ring = staged.objects.filter((one) => one.id.startsWith(RING_HOUR));
        if (ring.length === 0) continue;
        frames += 1;
        expect(ring.length, `share ${share}`).toBe(RING_HOURS);
        const here = ringStaged({ objects: staged.objects } as never)!;
        expect(here.centre, `share ${share}`).toEqual(rest.centre);
        expect(here.radiusM, `share ${share}`).toBe(rest.radiusM);
        for (const { seat } of pairs) if (share > 0) expect(seen(byId(staged, seat.id)!), `${seat.id} at share ${share}`).toBe(false);
      }
      // The old screen's rest leaves in beats 1 and 2: the ring is in the frames of the first half and in none after it.
      expect(frames).toBeGreaterThan(1);
      expect(frames).toBeLessThanOrEqual((walk.length - 1) / 2 + 1);
    });

    it('the showcase is handed on every frame once and seen, the sculpture first and the first hour last', () => {
      let changed = 0, was = SCULPTURE;
      for (const { share, staged } of walk) {
        const held = staged.objects.filter((one) => one.id === SCULPTURE || one.id === FIRST_HOUR);
        expect(held.length, `share ${share}`).toBe(1);
        expect(seen(held[0]), `share ${share}`).toBe(true);
        if (held[0].id !== was) { changed += 1; was = held[0].id; }
      }
      expect(walk[0].staged.objects.some((one) => one.id === SCULPTURE)).toBe(true);
      expect(was).toBe(FIRST_HOUR);
      expect(changed).toBe(1);
    });

    it('no frame of the move holds one name twice', () => {
      for (const { share, staged } of walk) {
        const ids = staged.objects.map((one) => one.id);
        expect(new Set(ids).size, `share ${share}`).toBe(ids.length);
      }
    });

    it('the way back: the same hours go whole from their places to their seats under Tonight\'s name, and the ring comes round them', () => {
      const back = frames(tonight, now);
      const rest = ringStaged({ objects: real(now).objects } as never)!;
      for (const { share, staged } of back.slice(0, -1)) {
        for (const { seat, hour } of pairs) {
          const held = staged.objects.filter((one) => one.id === hour.id);
          expect(held.length, `${hour.id} at share ${share}`).toBe(1);
          expect(arrivalOf(held[0]), `${hour.id} at share ${share}`).toBeUndefined();
          const sat = byId(staged, seat.id);
          if (sat) expect(seen(sat), `${seat.id} at share ${share}`).toBe(false);
        }
        const ring = staged.objects.filter((one) => one.id.startsWith(RING_HOUR));
        if (ring.length === 0) continue;
        expect(ring.length, `share ${share}`).toBe(RING_HOURS);
        expect(ringStaged({ objects: staged.objects } as never)!.centre, `share ${share}`).toEqual(rest.centre);
      }
      for (const { hour } of pairs) expect(byId(back[0].staged, hour.id)!.at.position, hour.id).toEqual(hour.at.position);
      const last = back[back.length - 2].staged;
      for (const { seat, hour } of pairs) expect(far(byId(last, hour.id)!.at.position, seat.at.position), hour.id).toBeLessThan(far(hour.at.position, seat.at.position) / (back.length - 1));
      expect(back[back.length - 1].staged).toEqual(real(now));
    });
  });
}

describe('Now to Tonight on the Desktop (9.4)', () => {
  const now = shown('/', 'desktop'), tonight = shown('/tonight', 'desktop');
  const walk = frames(now, tonight);

  it('NOT YET the hours from the list: Now stages no hour there, so every hour but the first arrives by form', () => {
    expect(real(now).objects.some((one) => one.id.startsWith(RING_HOUR))).toBe(false);
    const middle = walk[Math.round((walk.length - 1) * 0.75)].staged;
    const hours = middle.objects.filter((one) => one.id.startsWith(TONIGHT_HOUR) && one.id !== FIRST_HOUR);
    expect(hours.length).toBeGreaterThan(0);
    for (const hour of hours) expect(arrivalOf(hour)?.way, hour.id).toBe('form');
  });

  it('the showcase is handed on every frame once and seen, and becomes the first hour', () => {
    for (const { share, staged } of walk) {
      const held = staged.objects.filter((one) => one.id === SCULPTURE || one.id === FIRST_HOUR);
      expect(held.length, `share ${share}`).toBe(1);
      expect(seen(held[0]), `share ${share}`).toBe(true);
    }
    expect(walk[walk.length - 1].staged).toEqual(real(tonight));
  });
});
