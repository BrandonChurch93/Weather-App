// What travels from Now to Tonight (kit/spec/MOTION.md 9.4, Now to Tonight: "The hour sculptures (from the ring on iPad and
// iPhone; from the hours list on desktop, growing from list size to medium) travel to their places above the ribbon, which
// arrives by `form` beneath them. The showcase sculpture draws back and becomes the first hour sculpture."; Going back: "The
// same move run the other way."). Through the real stage (`stageFrame`) and the mover of capture and the film.
//
// On the Desktop the hours list is the interface's (icon boxes, no staged object): the runtime hands the mover a seat for each
// listed hour (src/motion/listHours.ts); here the icons are made up, and the real face's places are looked at in the captures.
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import type { WorldIcon, WorldObject } from '../src/core/frame';
import * as motion from '../src/motion';
import { DRAWN_OF_BOX, FORM_BEATS } from '../src/motion/settings';
import { BORN, BORN_STARTED, BORN_STOPPED } from '../src/motion/stageMove';
import { HAND_OVER, MATCHED } from '../src/motion/travellers';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { ringStaged } from '../src/scenes/ring';
import { BORN_STARTED_VALUE, BORN_STOPPED_VALUE, BORN_VALUE, FIRST_PLACE_AT } from '../src/scenes/settings';
import { BOX_FILL, TONIGHT_HOURS_SHARE } from '../src/world/small/settings';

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
    expect(MATCHED).toEqual([
      { traveller: 'hour-sculptures', seat: 'now.ring.hour.#', bears: 'tonight.hour.#', key: 'k', fill: 1 / TONIGHT_HOURS_SHARE },
      { traveller: 'hour-sculptures', seat: 'now.list.hour.#', bears: 'tonight.hour.#', key: 'k', fill: BOX_FILL.icon / TONIGHT_HOURS_SHARE },
    ]);
  });

  it('the shares of their boxes the small things are drawn across are the small things\' own numbers, and the fall\'s words the stage\'s', () => {
    expect(DRAWN_OF_BOX).toEqual({ tonightHour: TONIGHT_HOURS_SHARE, listIcon: BOX_FILL.icon, ringHour: 1 });
    expect([BORN, BORN_STOPPED, BORN_STARTED]).toEqual([BORN_VALUE, BORN_STOPPED_VALUE, BORN_STARTED_VALUE]);
  });

  it('the hand-over: the old vapour thins while the new one gathers, the two windows lapped', () => {
    // `unform` from `leavesFrom` to `leftBy` thins its vapour over its second half; `form` from `comesFrom` gathers over its first half.
    const thins = [(HAND_OVER.leavesFrom + HAND_OVER.leftBy) / 2, HAND_OVER.leftBy], gathers = [HAND_OVER.comesFrom, (1 + HAND_OVER.comesFrom) / 2];
    expect(gathers[0]).toBeLessThanOrEqual(thins[0]);
    expect(gathers[1]).toBeLessThanOrEqual(thins[1]);
    expect(Math.min(thins[1], gathers[1]) - Math.max(thins[0], gathers[0])).toBeGreaterThan(0);
    expect(HAND_OVER.leavesFrom).toBeGreaterThanOrEqual(0);
    expect(HAND_OVER.leftBy).toBeLessThan(1);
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
        // At the seat it is drawn as large as the ring's hour was: the ring's hour across its whole box, Tonight's across `TONIGHT_HOURS_SHARE` of its own.
        expect(byId(walk[0].staged, hour.id)!.box.map((side) => side * TONIGHT_HOURS_SHARE), hour.id).toEqual(seat.box.map((side) => expect.closeTo(side, NINTH_PLACE)));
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

    it('the showcase is seen on every frame, the sculpture first and the first hour last, and its vapour passes from the one outline into the other', () => {
      let both = 0, firstBoth = -1, lastBoth = -1;
      const hourBox = byId(real(tonight), FIRST_HOUR)!.box;
      walk.forEach(({ share, staged }, i) => {
        const old = byId(staged, SCULPTURE), next = byId(staged, FIRST_HOUR);
        expect(old !== undefined || next !== undefined, `share ${share}`).toBe(true);
        for (const one of [old, next]) if (one) expect(seen(one), `${one.id} at share ${share}`).toBe(true);
        if (!old || !next) return;
        both += 1;
        if (firstBoth < 0) firstBoth = i;
        lastBoth = i;
        // Both stand at the one place, the hour in its own box's shape as high as the sculpture's travelling box, and never both whole.
        expect(old.at, `share ${share}`).toEqual(next.at);
        expect(next.box[1], `share ${share}`).toBeCloseTo(old.box[1], NINTH_PLACE);
        expect(next.box[0] / next.box[1], `share ${share}`).toBeCloseTo(hourBox[0] / hourBox[1], NINTH_PLACE);
        const a = arrivalOf(old)!, b = arrivalOf(next)!;
        expect(a.glass, `share ${share}`).toBeLessThan(1);
        expect(b.glass, `share ${share}`).toBeLessThan(1);
        // The vapour passes from the one outline into the other: the two together are never less than one whole body of it.
        expect(a.vapour + b.vapour, `share ${share}`).toBeGreaterThanOrEqual(1 - 10 ** -NINTH_PLACE);
      });
      expect(byId(walk[0].staged, SCULPTURE)).toEqual(byId(real(now), SCULPTURE));
      expect(byId(walk[0].staged, FIRST_HOUR)).toBeUndefined();
      expect(byId(walk[walk.length - 1].staged, SCULPTURE)).toBeUndefined();
      expect(both).toBeGreaterThan(2);
      // The two are handed together in one run of frames, the sculpture alone before it and the first hour alone after.
      expect(lastBoth - firstBoth + 1).toBe(both);
      for (const { staged } of walk.slice(0, firstBoth)) expect(byId(staged, FIRST_HOUR)).toBeUndefined();
      for (const { staged } of walk.slice(lastBoth + 1)) expect(byId(staged, SCULPTURE)).toBeUndefined();
    });

    it('no part of the showcase steps: from frame to frame its glass and its vapour change by a small share', () => {
      // The largest change of a grade between two frames: a grade goes over a quarter of the showcase's time (half a beat of its two) at the least.
      const MOST = 0.12;
      for (const id of [SCULPTURE, FIRST_HOUR]) {
        let before: { vapour: number; glass: number } | null = null;
        for (const { share, staged } of walk) {
          const one = byId(staged, id);
          if (!one) { before = null; continue; }
          const here = arrivalOf(one) ?? { vapour: 1, glass: 1 };
          if (before) {
            expect(Math.abs(here.vapour - before.vapour), `${id} vapour at share ${share}`).toBeLessThan(MOST);
            expect(Math.abs(here.glass - before.glass), `${id} glass at share ${share}`).toBeLessThan(MOST);
          }
          before = here;
        }
      }
      // It comes as thin vapour and goes as thin vapour: the first frame the hour is handed and the last the sculpture is.
      const firstHour = walk.find(({ staged }) => byId(staged, FIRST_HOUR))!, lastOld = [...walk].reverse().find(({ staged }) => byId(staged, SCULPTURE))!;
      expect(arrivalOf(byId(firstHour.staged, FIRST_HOUR))!.vapour).toBeLessThan(MOST);
      expect(arrivalOf(byId(lastOld.staged, SCULPTURE))!.vapour).toBeLessThan(MOST);
    });

    it('the fall under the showcase: nothing is born once the showcase goes, what is in the air lands, and on the way back it begins with the rest', () => {
      const falls = real(now).objects.filter((one) => one.id.startsWith('world.') && typeof one.values[BORN] === 'number' && !byId(real(tonight), one.id));
      expect(falls.length).toBeGreaterThan(0);
      for (const fall of falls) {
        let before = -1;
        for (const { share, staged } of walk.slice(1)) {
          const here = byId(staged, fall.id);
          if (share >= 0.5) { expect(here, `${fall.id} at share ${share}`).toBeUndefined(); continue; }
          expect(here!.values[BORN], `${fall.id} at share ${share}`).toBe(0);
          expect(arrivalOf(here)?.way, `${fall.id} at share ${share}`).toBe('unform');
          expect(here!.at, `${fall.id} at share ${share}`).toEqual(fall.at);
          const stopped = here!.values[BORN_STOPPED] as number;
          expect(stopped, `${fall.id} at share ${share}`).toBeGreaterThan(before);
          expect(stopped, `${fall.id} at share ${share}`).toBeLessThanOrEqual(FORM_BEATS);
          before = stopped;
        }
        const back = frames(tonight, now);
        let began = -1;
        for (const { share, staged } of back.slice(0, -1)) {
          const here = byId(staged, fall.id);
          if (share <= 0.5) { expect(here, `${fall.id} back at share ${share}`).toBeUndefined(); continue; }
          expect(here!.values[BORN], `${fall.id} back at share ${share}`).toBe(fall.values[BORN]);
          expect(here!.values[BORN_STOPPED], `${fall.id} back at share ${share}`).toBeUndefined();
          expect(arrivalOf(here)?.way, `${fall.id} back at share ${share}`).toBe('form');
          const started = here!.values[BORN_STARTED] as number;
          expect(started, `${fall.id} back at share ${share}`).toBeGreaterThan(began);
          began = started;
        }
        expect(began).toBeLessThanOrEqual(FORM_BEATS);
        expect(byId(back[back.length - 1].staged, fall.id)).toEqual(fall);
      }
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

describe('Now to Tonight on the Desktop (9.4): the hours of the hours list travel to their places', () => {
  const now = shown('/', 'desktop'), tonight = shown('/tonight', 'desktop');
  const size = config.sizes.desktop;
  /** The six hours of the list as the interface would hand their icons: made up here, 20 px boxes down the right of the frame, hours 1 to 6. */
  const LISTED = [1, 2, 3, 4, 5, 6];
  const icons: WorldIcon[] = LISTED.map((k, i) => ({ id: `hour:${k}:icon`, rect: { x: size.width - 200, y: 120 + i * 32, width: 20, height: 20 }, code: 'I01', state: 'rest', phase: 1 }));
  const rest = real(now), there = real(tonight);
  const seats = motion.listSeats([...icons, { id: 'reading:wind:glyph', rect: { x: 0, y: 0, width: 16, height: 16 }, code: 'wind', state: 'rest', phase: 1 }], rest.camera, size.height, there.objects);
  /** The stage as the runtime hands it to the mover while this move runs: Now with the seats (src/capture/drawn.ts, `listSeatsOf`). */
  const seated = (state: motion.Shown): Staged => (state.address.route === 'now' ? { ...real(state), objects: [...real(state).objects, ...seats] } : real(state));
  const walkOf = (from: motion.Shown, to: motion.Shown, stage: (state: motion.Shown) => Staged) => {
    const mover = motion.moverOfMove(from, to, START_BARS);
    const lengthBars = motion.barsOfBeats(mover.legs[0].move.lengthBeats);
    const count = Math.round(lengthBars * FRAMES_PER_BAR);
    return Array.from({ length: count + 1 }, (_, i) => ({ share: i / count, staged: motion.moverStaged(mover, START_BARS + (i / count) * lengthBars, stage) }));
  };
  /** The hours that travel: listed, shown by Tonight, and not the first (the showcase's). */
  const travels = there.objects.filter((one) => one.id.startsWith(TONIGHT_HOUR) && one.id !== FIRST_HOUR && LISTED.includes(kOf(one)));

  it('a point of the frame and the point of the stage seen there are each other\'s answer', () => {
    for (const [x, y, z] of [[100, 80, 0], [size.width - 190, 130, 0], [size.width / 2, size.height / 2, -1.5], [20, size.height - 30, 0.4]]) {
      const at = motion.pointOfFrame(x, y, rest.camera, size.height, z)!;
      expect(at[2]).toBe(z);
      const seen = motion.pointOnFrame(at, rest.camera, size.height)!;
      expect(seen.xPx).toBeCloseTo(x, NINTH_PLACE);
      expect(seen.yPx).toBeCloseTo(y, NINTH_PLACE);
    }
  });

  it('a seat for each listed hour Tonight shows, seen where its icon is and as large, and a place alone', () => {
    expect(rest.objects.some((one) => one.id.startsWith(RING_HOUR))).toBe(false);
    expect(travels.length).toBeGreaterThanOrEqual(2);
    // The first hour is the showcase's and has no seat, though the list shows it.
    expect(LISTED.includes(kOf(byId(there, FIRST_HOUR)!))).toBe(true);
    expect(seats.map((seat) => seat.id).sort()).toEqual(travels.map((hour) => `${motion.LIST_SEAT_START}${kOf(hour)}`).sort());
    for (const seat of seats) {
      const icon = icons.find((one) => motion.listIconHour(one.id) === kOf(seat))!;
      const seen = motion.pointOnFrame(seat.at.position, rest.camera, size.height)!;
      expect(seen.xPx).toBeCloseTo(icon.rect.x + icon.rect.width / 2, NINTH_PLACE);
      expect(seen.yPx).toBeCloseTo(icon.rect.y + icon.rect.height / 2, NINTH_PLACE);
      expect((seat.box[0] * seat.at.scale[0] * rest.camera.focalPx) / seen.depthM).toBeCloseTo(icon.rect.width, NINTH_PLACE);
      expect(seat.values[motion.SEAT_ONLY]).toBe(true);
    }
    expect(motion.listIconHour('hour:12:icon')).toBe(12);
    expect(motion.listIconHour('reading:wind:glyph')).toBeNull();
  });

  it('each such hour is in every frame once, whole, under Tonight\'s name, from its seat to its place with no step; no seat is handed', () => {
    const walk = walkOf(now, tonight, seated);
    for (const hour of travels) {
      const seat = seats.find((one) => kOf(one) === kOf(hour))!;
      const whole = far(seat.at.position, hour.at.position);
      let before = seat.at.position as readonly number[];
      for (const { share, staged } of walk) {
        const held = staged.objects.filter((one) => one.id === hour.id);
        expect(held.length, `${hour.id} at share ${share}`).toBe(1);
        expect(arrivalOf(held[0]), `${hour.id} at share ${share}`).toBeUndefined();
        expect(held[0].values, `${hour.id} at share ${share}`).toEqual(hour.values);
        expect(far(held[0].at.position, before), `${hour.id} at share ${share}`).toBeLessThanOrEqual((FASTEST * whole) / (walk.length - 1));
        before = held[0].at.position;
      }
      expect(byId(walk[0].staged, hour.id)!.at.position).toEqual(seat.at.position);
      // At the seat it is drawn as large as the list's icon was: the icon across `BOX_FILL.icon` of its box, Tonight's hour across `TONIGHT_HOURS_SHARE` of its own.
      expect(byId(walk[0].staged, hour.id)!.box[0] * TONIGHT_HOURS_SHARE).toBeCloseTo(seat.box[0] * BOX_FILL.icon, NINTH_PLACE);
      expect(byId(walk[walk.length - 1].staged, hour.id)).toEqual(hour);
    }
    // The mover's first frame is Now as it was handed and its last Tonight: a seat is in neither of the frames between, and the runtime takes it out of those two.
    for (const { share, staged } of walk.slice(1, -1)) expect(staged.objects.filter((one) => one.values[motion.SEAT_ONLY] === true).length, `share ${share}`).toBe(0);
    expect(motion.listHoursCarried(seats, walk[Math.round((walk.length - 1) / 2)].staged.objects).sort()).toEqual(travels.map(kOf).sort());
  });

  it('the way back: the same hours go whole from their places to their seats', () => {
    const back = walkOf(tonight, now, seated);
    for (const hour of travels) {
      const seat = seats.find((one) => kOf(one) === kOf(hour))!;
      for (const { share, staged } of back.slice(0, -1)) {
        const held = staged.objects.filter((one) => one.id === hour.id);
        expect(held.length, `${hour.id} at share ${share}`).toBe(1);
        expect(arrivalOf(held[0]), `${hour.id} at share ${share}`).toBeUndefined();
      }
      expect(far(byId(back[back.length - 2].staged, hour.id)!.at.position, seat.at.position)).toBeLessThan(far(hour.at.position, seat.at.position) / (back.length - 1));
    }
    for (const { share, staged } of back.slice(1, -1)) expect(staged.objects.filter((one) => one.values[motion.SEAT_ONLY] === true).length, `share ${share}`).toBe(0);
  });

  it('handed no seats (no face): every hour but the first arrives by form, as on main', () => {
    const walk = walkOf(now, tonight, real);
    const middle = walk[Math.round((walk.length - 1) * 0.75)].staged;
    const hours = middle.objects.filter((one) => one.id.startsWith(TONIGHT_HOUR) && one.id !== FIRST_HOUR);
    expect(hours.length).toBeGreaterThan(0);
    for (const hour of hours) expect(arrivalOf(hour)?.way, hour.id).toBe('form');
  });

  it('the showcase is seen on every frame and becomes the first hour', () => {
    const walk = walkOf(now, tonight, seated);
    for (const { share, staged } of walk) {
      const held = staged.objects.filter((one) => one.id === SCULPTURE || one.id === FIRST_HOUR);
      expect(held.length, `share ${share}`).toBeGreaterThanOrEqual(1);
      for (const one of held) expect(seen(one), `${one.id} at share ${share}`).toBe(true);
    }
    expect(walk[walk.length - 1].staged).toEqual(real(tonight));
  });
});
