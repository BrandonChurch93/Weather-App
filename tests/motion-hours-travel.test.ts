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
import { CLEARED_LEAST_BEATS, DRAWN_OF_BOX, FORM_BEATS, HELD_FORM_BEATS, HELD_READ_PER_BEAT, REDUCED_TURNS, REDUCED_TURN_AT, TURN_MIRRORS } from '../src/motion/settings';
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

/** One thing as it is seen through a frame's camera: its middle, and half its drawn width and height (`share` of its box), in px. The test's own reading, not the stager's. */
function seenShape(staged: Staged, one: WorldObject, share: number): { x: number; y: number; a: number; b: number } {
  const at = motion.pointOnFrame(one.at.position, staged.camera, 0)!;
  const px = staged.camera.focalPx / at.depthM;
  return { x: at.xPx, y: at.yPx, a: (px * one.box[0] * one.at.scale[0] * share) / 2, b: (px * one.box[1] * one.at.scale[1] * share) / 2 };
}
/** The hours of Tonight that are whole in a frame (no arrival: travelling or at rest) and are seen meeting the showcase there (D993): the round of the hour against the oval of the showcase. */
function hoursMeeting(staged: Staged): string[] {
  const heroes = staged.objects.filter((one) => one.id === SCULPTURE || one.id === FIRST_HOUR).map((one) => seenShape(staged, one, one.id === FIRST_HOUR ? TONIGHT_HOURS_SHARE : 1));
  const met: string[] = [];
  for (const one of staged.objects) {
    if (!one.id.startsWith(TONIGHT_HOUR) || one.id === FIRST_HOUR || arrivalOf(one)) continue;
    const mine = seenShape(staged, one, TONIGHT_HOURS_SHARE);
    if (heroes.some((hero) => ((mine.x - hero.x) / (hero.a + mine.a)) ** 2 + ((mine.y - hero.y) / (hero.b + mine.a)) ** 2 < 1)) met.push(one.id);
  }
  return met;
}
/** The hours of the ring of which anything is seen in a frame and that are seen meeting the showcase there (D993). */
function ringHoursMeeting(staged: Staged): string[] {
  const heroes = staged.objects.filter((one) => one.id === SCULPTURE || one.id === FIRST_HOUR).map((one) => seenShape(staged, one, one.id === FIRST_HOUR ? TONIGHT_HOURS_SHARE : 1));
  return staged.objects.filter((one) => one.id.startsWith(RING_HOUR) && seen(one)).filter((one) => {
    const mine = seenShape(staged, one, 1);
    return heroes.some((hero) => ((mine.x - hero.x) / (hero.a + mine.a)) ** 2 + ((mine.y - hero.y) / (hero.b + mine.a)) ** 2 < 1);
  }).map((one) => one.id);
}
/** Every frame of one move with nothing held (the stager alone, as before the ruling D993): what the hours would do if all of them travelled. */
function framesNoneHeld(from: motion.Shown, to: motion.Shown, stage: (state: motion.Shown) => Staged = real): motion.StagedMove[] {
  const mover = motion.moverOfMove(from, to, START_BARS), leg = mover.legs[0];
  const lengthBars = motion.barsOfBeats(leg.move.lengthBeats), count = Math.round(lengthBars * FRAMES_PER_BAR);
  return Array.from({ length: count + 1 }, (_, i) => motion.stageMove(stage(from), stage(to), motion.legState(leg, START_BARS + (i / count) * lengthBars)));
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

  it('the hand-over: the new one waits until the old one has left (D993), and each has time for its two grades', () => {
    expect(HAND_OVER.leavesFrom).toBeGreaterThanOrEqual(0);
    expect(HAND_OVER.leftBy).toBeGreaterThan(HAND_OVER.leavesFrom);
    expect(HAND_OVER.comesFrom).toBeGreaterThanOrEqual(HAND_OVER.leftBy);
    expect(HAND_OVER.comesFrom).toBeLessThan(1);
    expect(HELD_FORM_BEATS).toBe(1);
  });
});

for (const layout of RINGED) {
  describe(`Now to Tonight on ${layout} (9.4): the ring's hours travel to their places`, () => {
    const now = shown('/', layout), tonight = shown('/tonight', layout);
    const walk = frames(now, tonight);
    const all = pairsOf(real(now), real(tonight));
    /** The hours held (D993): the ones the walk does not hand whole in its second frame. The rest travel. */
    const stays = all.filter(({ hour }) => !byId(walk[1].staged, hour.id) || arrivalOf(byId(walk[1].staged, hour.id)));
    const pairs = all.filter((pair) => !stays.includes(pair));
    const hourBox = byId(real(tonight), FIRST_HOUR)!.box;
    const lastBeatFrom = 1 - HELD_FORM_BEATS / motion.moverOfMove(now, tonight, START_BARS).legs[0].move.lengthBeats;

    it('the stage gives both ends the hour they show, and some of the ring\'s are Tonight\'s', () => {
      const ring = real(now).objects.filter((one) => one.id.startsWith(RING_HOUR));
      expect(ring.length).toBe(RING_HOURS);
      for (const one of [...ring, ...real(tonight).objects.filter((hour) => hour.id.startsWith(TONIGHT_HOUR))]) expect(typeof one.values.k, one.id).toBe('number');
      // Each hour of the values stands once in the ring and once at most on Tonight.
      expect(new Set(ring.map(kOf)).size).toBe(RING_HOURS);
      expect(all.length).toBeGreaterThanOrEqual(2);
      // At this hour of the test's day one at least travels and one at least is held (the ring is a clock: an hour on its left crosses the showcase's way).
      expect(pairs.length).toBeGreaterThanOrEqual(1);
      expect(stays.length).toBeGreaterThanOrEqual(1);
    });

    it('no hour stands before the showcase at any beat (the lead\'s ruling D993), there or back', () => {
      for (const [name, way] of [['there', walk], ['back', frames(tonight, now)]] as const) {
        for (const { share, staged } of way.slice(1, -1)) expect(hoursMeeting(staged), `${name} at share ${share}`).toEqual([]);
      }
    });

    it('no hour of the ring stands before the showcase either: one its way crosses is gone before it gets there, and holds the ring\'s shape unseen', () => {
      const back = frames(tonight, now);
      for (const [name, way] of [['there', walk], ['back', back]] as const) {
        for (const { share, staged } of way.slice(1, -1)) expect(ringHoursMeeting(staged), `${name} at share ${share}`).toEqual([]);
      }
      // The stager's own reading, at the instants the mover reads it at: one such hour at least on this day, each gone early and still handed while the ring is.
      const leg = motion.moverOfMove(now, tonight, START_BARS).legs[0], lengthBars = motion.barsOfBeats(leg.move.lengthBeats);
      const count = leg.move.lengthBeats * HELD_READ_PER_BEAT;
      const read = motion.hoursBefore(real(now), real(tonight), Array.from({ length: count - 1 }, (_, i) => motion.legState(leg, START_BARS + (lengthBars * (i + 1)) / count)));
      expect(read.clear.size).toBeGreaterThanOrEqual(1);
      expect([...read.stay].sort()).toEqual(stays.map(({ hour }) => hour.id).sort());
      for (const [id, span] of read.clear) {
        expect(id.startsWith(RING_HOUR), id).toBe(true);
        let unseen = 0;
        for (const { share, staged } of walk.slice(1, -1)) {
          const here = byId(staged, id);
          if (!here) continue;
          if (share >= span.from && share >= CLEARED_LEAST_BEATS / leg.move.lengthBeats) { expect(seen(here), `${id} at share ${share}`).toBe(false); unseen += 1; }
          expect(arrivalOf(here)?.way, `${id} at share ${share}`).toBe('unform');
        }
        expect(unseen, id).toBeGreaterThan(0);
      }
    });

    it('the hours held are held by geometry: each would meet the showcase on its way if it travelled, and no hour that travels would', () => {
      const would = new Set(framesNoneHeld(now, tonight).slice(1, -1).flatMap(hoursMeeting));
      expect([...would].sort()).toEqual(stays.map(({ hour }) => hour.id).sort());
      // With none held every such hour travels whole: the rule alone keeps these from it.
      const middle = framesNoneHeld(now, tonight)[Math.round((walk.length - 1) / 2)];
      for (const { hour } of all) expect(arrivalOf(byId(middle, hour.id)), hour.id).toBeUndefined();
    });

    it('an hour held is not in the frame before the move\'s last beat, forms in its place over it, and its ring seat leaves by unform, with the ring or sooner', () => {
      for (const { seat, hour } of stays) {
        let before = 0;
        for (const { share, staged } of walk.slice(1, -1)) {
          const here = byId(staged, hour.id), sat = byId(staged, seat.id);
          if (share <= lastBeatFrom + 10 ** -NINTH_PLACE) expect(here, `${hour.id} at share ${share}`).toBeUndefined();
          else {
            expect(here, `${hour.id} at share ${share}`).toBeDefined();
            const arrival = arrivalOf(here)!;
            expect(arrival.way, `${hour.id} at share ${share}`).toBe('form');
            expect(arrival.share, `${hour.id} at share ${share}`).toBeCloseTo((share - lastBeatFrom) / (1 - lastBeatFrom), NINTH_PLACE);
            expect(arrival.share, `${hour.id} at share ${share}`).toBeGreaterThan(before);
            before = arrival.share;
            expect(here!.at, `${hour.id} at share ${share}`).toEqual(hour.at);
            expect(here!.box, `${hour.id} at share ${share}`).toEqual(hour.box);
          }
          // Its seat is the ring's own hour again: it leaves by `unform`, with the rest of the ring or sooner where the showcase comes to it, seen at the first step.
          if (sat) expect(arrivalOf(sat)?.way, `${seat.id} at share ${share}`).toBe('unform');
        }
        expect(before).toBeGreaterThan(1 - FASTEST / (walk.length - 1));
        expect(seen(byId(walk[1].staged, seat.id)!), seat.id).toBe(true);
      }
      // On the way back it goes over the first beat, and its seat comes with the ring.
      const back = frames(tonight, now);
      for (const { seat, hour } of stays) {
        for (const { share, staged } of back.slice(1, -1)) {
          const here = byId(staged, hour.id);
          if (share >= 1 - lastBeatFrom - 10 ** -NINTH_PLACE) expect(here, `${hour.id} back at share ${share}`).toBeUndefined();
          else expect(arrivalOf(here)?.way, `${hour.id} back at share ${share}`).toBe('unform');
          const sat = byId(staged, seat.id);
          if (sat) expect(arrivalOf(sat)?.way, `${seat.id} back at share ${share}`).toBe('form');
        }
      }
    });

    it('turned back in the move (the ring pressed, then Back before the move has ended): the hours held keep the leg\'s one reading and do not travel, and no frame holds one name twice', () => {
      const leg = motion.moverOfMove(now, tonight, START_BARS).legs[0], lengthBars = motion.barsOfBeats(leg.move.lengthBeats);
      const count = Math.round(lengthBars * FRAMES_PER_BAR);
      for (const at of [0.05, 0.1, 0.2, 0.3, 0.45, 0.7, 0.9]) {
        const turned = START_BARS + at * lengthBars;
        const mover = motion.moverFollow(motion.moverOfMove(now, tonight, START_BARS), now, turned);
        expect(mover.legs.length, `turned at ${at}`).toBe(2);
        const turnBars = motion.legState(mover.legs[1], turned).endBars - turned, turnFrames = Math.round(turnBars * FRAMES_PER_BAR);
        if (TURN_MIRRORS) {
          // LAB, the third cell: the way back takes as long as the move had run, and its first frame is the frame the move stood on, thing for thing.
          expect(turnBars, `turned at ${at}`).toBeCloseTo(at * lengthBars, NINTH_PLACE);
          const before = motion.moverStaged(motion.moverOfMove(now, tonight, START_BARS), turned, real), after = motion.moverStaged(mover, turned, real);
          expect(after.objects.map((one) => one.id).sort(), `turned at ${at}`).toEqual(before.objects.map((one) => one.id).sort());
          for (const one of before.objects) {
            const two = byId(after, one.id)!;
            const said = (thing: WorldObject): number[] => [...thing.at.position, ...thing.at.scale, arrivalOf(thing)?.opacity ?? 1, arrivalOf(thing)?.glass ?? 1, arrivalOf(thing)?.vapour ?? 1];
            said(one).forEach((value, k) => expect(said(two)[k], `${one.id} turned at ${at}, number ${k}`).toBeCloseTo(value, 6));
          }
        } else expect(turnFrames).toBeGreaterThanOrEqual(count);
        for (let i = 1; i < turnFrames; i += 1) {
          const staged = motion.moverStaged(mover, turned + (i / turnFrames) * turnBars, real);
          const ids = staged.objects.map((one) => one.id);
          expect(new Set(ids).size, `turned at ${at}, frame ${i}`).toBe(ids.length);
          // An hour held is never handed whole (travelling or at rest) on the way back: it forms, goes, or is not there.
          for (const { hour } of stays) { const here = byId(staged, hour.id); if (here) expect(arrivalOf(here), `${hour.id} turned at ${at}, frame ${i}`).toBeDefined(); }
          // No hour stands before the showcase at any instant of the turn either (the lead's ruling D1073: D993 holds in a turn inside the move): no
          // hour of Tonight, and none of the ring's own (before the mend two of them did, turned at 0.2 and at 0.45: by this reading, Dec 13, 2026).
          expect(hoursMeeting(staged), `turned at ${at}, frame ${i}`).toEqual([]);
          expect(ringHoursMeeting(staged), `turned at ${at}, frame ${i}`).toEqual([]);
        }
      }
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

    it('the showcase has a name on every frame, the sculpture first and the first hour after it, never both (D993: the hour waits until the vapour is gone)', () => {
      let unseen = 0, turned = -1;
      walk.forEach(({ share, staged }, i) => {
        const old = byId(staged, SCULPTURE), next = byId(staged, FIRST_HOUR);
        expect((old ? 1 : 0) + (next ? 1 : 0), `share ${share}`).toBe(1);
        if (next && turned < 0) turned = i;
        // Once the first hour is handed the sculpture is not handed again.
        if (turned >= 0) expect(old, `share ${share}`).toBeUndefined();
        if (!seen((old ?? next)!)) unseen += 1;
        // The hour stands in its own box's shape, no higher than the sculpture's box at rest and never under its own.
        if (next && i < walk.length - 1) expect(next.box[0] / next.box[1], `share ${share}`).toBeCloseTo(hourBox[0] / hourBox[1], NINTH_PLACE);
      });
      // Nothing of either is seen in one frame at the most: the one the hour is first handed in, with none of its vapour gathered yet.
      expect(unseen).toBeLessThanOrEqual(1);
      expect(turned).toBeGreaterThan(0);
      expect(walk[turned].share).toBeGreaterThan(walk[walk.length - 1].share * HAND_OVER.leftBy * 0.25);
      expect(byId(walk[0].staged, SCULPTURE)).toEqual(byId(real(now), SCULPTURE));
      expect(byId(walk[walk.length - 1].staged, FIRST_HOUR)).toEqual(byId(real(tonight), FIRST_HOUR));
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
  /** The hours with a seat: listed, shown by Tonight, and not the first (the showcase's). */
  const seatedHours = there.objects.filter((one) => one.id.startsWith(TONIGHT_HOUR) && one.id !== FIRST_HOUR && LISTED.includes(kOf(one)));
  /** The hours held (D993): the ones the walk does not hand whole in its second frame. The rest travel. */
  const second = walkOf(now, tonight, seated)[1].staged;
  const stays = seatedHours.filter((hour) => !byId(second, hour.id) || arrivalOf(byId(second, hour.id)));
  const travels = seatedHours.filter((hour) => !stays.includes(hour));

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
    expect(seatedHours.length).toBeGreaterThanOrEqual(2);
    // The first hour is the showcase's and has no seat, though the list shows it.
    expect(LISTED.includes(kOf(byId(there, FIRST_HOUR)!))).toBe(true);
    expect(seats.map((seat) => seat.id).sort()).toEqual(seatedHours.map((hour) => `${motion.LIST_SEAT_START}${kOf(hour)}`).sort());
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

  it('no hour stands before the showcase at any beat (D993), there or back; the held are held by geometry, form over the last beat, and their icons stay the list\'s', () => {
    const walk = walkOf(now, tonight, seated), back = walkOf(tonight, now, seated);
    for (const [name, way] of [['there', walk], ['back', back]] as const) {
      for (const { share, staged } of way.slice(1, -1)) expect(hoursMeeting(staged), `${name} at share ${share}`).toEqual([]);
    }
    const would = new Set(framesNoneHeld(now, tonight, seated).slice(1, -1).flatMap(hoursMeeting));
    expect([...would].sort()).toEqual(stays.map((hour) => hour.id).sort());
    const lastBeatFrom = 1 - HELD_FORM_BEATS / motion.moverOfMove(now, tonight, START_BARS).legs[0].move.lengthBeats;
    for (const hour of stays) {
      for (const { share, staged } of walk.slice(1, -1)) {
        const here = byId(staged, hour.id);
        if (share <= lastBeatFrom + 10 ** -NINTH_PLACE) expect(here, `${hour.id} at share ${share}`).toBeUndefined();
        else expect(arrivalOf(here)?.way, `${hour.id} at share ${share}`).toBe('form');
        // The runtime leaves out of the face only the icons of the hours that travel: a held hour's icon leaves with the list.
        expect(motion.listHoursCarried(seats, staged.objects), `share ${share}`).not.toContain(kOf(hour));
      }
    }
  });

  it('handed no seats (no face): every hour but the first arrives by form, as on main', () => {
    const walk = walkOf(now, tonight, real);
    const middle = walk[Math.round((walk.length - 1) * 0.75)].staged;
    const hours = middle.objects.filter((one) => one.id.startsWith(TONIGHT_HOUR) && one.id !== FIRST_HOUR);
    expect(hours.length).toBeGreaterThan(0);
    for (const hour of hours) expect(arrivalOf(hour)?.way, hour.id).toBe('form');
  });

  it('the showcase has a name on every frame and becomes the first hour', () => {
    const walk = walkOf(now, tonight, seated);
    let unseen = 0;
    for (const { share, staged } of walk) {
      const held = staged.objects.filter((one) => one.id === SCULPTURE || one.id === FIRST_HOUR);
      expect(held.length, `share ${share}`).toBe(1);
      if (!seen(held[0])) unseen += 1;
    }
    expect(unseen).toBeLessThanOrEqual(1);
    expect(walk[walk.length - 1].staged).toEqual(real(tonight));
  });
});

describe('LAB, off: under reduced motion the showcase and the hours that meet it give way in turn inside the one fade (the lead\'s ruling D1056 (b))', () => {
  const SHARES = [0, 0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9, 1];
  const opacity = (staged: { objects: readonly WorldObject[] }, id: string): number => arrivalOf(staged.objects.find((one) => one.id === id))?.opacity ?? 1;
  it('it is off: the stager\'s frame of a reduced fade is the picture arrived at, whole, as on main', () => {
    expect(REDUCED_TURNS).toBe(false);
    const now = shown('/', 'iphone'), tonight = shown('/tonight', 'iphone');
    const mover = motion.moverOfMove(now, tonight, START_BARS, { reducedMotion: true });
    const end = motion.legState(mover.legs[0], START_BARS).endBars;
    expect(motion.moverStaged(mover, (START_BARS + end) / 2, real)).toEqual(real(tonight));
  });
  for (const layout of ['iphone', 'ipad', 'desktop'] as const) {
    it(`on ${layout}: what meets is read by geometry, nothing travels, and at no share of the fade are the showcase and an hour that meets it both seen`, () => {
      const left = real(shown('/', layout)), come = real(shown('/tonight', layout));
      const hero = seenShape(left, byId(left, SCULPTURE)!, 1);
      const met = come.objects.filter((one) => one.id.startsWith(TONIGHT_HOUR)).filter((one) => {
        const mine = seenShape(come, one, TONIGHT_HOURS_SHARE);
        return ((mine.x - hero.x) / (hero.a + mine.a)) ** 2 + ((mine.y - hero.y) / (hero.b + mine.a)) ** 2 < 1;
      }).map((one) => one.id);
      if (process.env.KEEPER_SAYS) console.log(`${layout}: hours of Tonight whose seats meet the showcase of Now: ${met.join(' ') || 'none'}`);
      for (const back of [false, true]) {
        // There: Now is the picture left. Back: Tonight is.
        const [first, second] = back ? [come, left] : [left, come];
        for (const share of SHARES) {
          const held = motion.reducedTurns(first, second, share, true), live = motion.reducedTurns(second, first, share, false);
          // No travel: every thing is where its own picture has it at rest, under its own name, once.
          expect(held.objects.map((one) => [one.id, one.at, one.box])).toEqual(first.objects.map((one) => [one.id, one.at, one.box]));
          expect(live.objects.map((one) => [one.id, one.at, one.box])).toEqual(second.objects.map((one) => [one.id, one.at, one.box]));
          const now = back ? live : held, tonight = back ? held : live;
          // Only the showcase and the hours that meet it are touched.
          for (const one of now.objects) if (one.id !== SCULPTURE) expect(arrivalOf(one), one.id).toEqual(arrivalOf(byId(left, one.id)));
          for (const one of tonight.objects) if (!met.includes(one.id)) expect(arrivalOf(one), one.id).toEqual(arrivalOf(byId(come, one.id)));
          // With no hour that meets, the picture of Tonight is the very one handed in; the showcase turns all the same.
          if (met.length === 0) expect(tonight).toBe(back ? first : second);
          // What leaves is gone by the turn, what comes is not there before it: never both.
          const leaves = Math.max(0, 1 - share / REDUCED_TURN_AT), comes = Math.max(0, (share - REDUCED_TURN_AT) / (1 - REDUCED_TURN_AT));
          expect(opacity(now, SCULPTURE), `showcase at ${share}`).toBeCloseTo(back ? comes : leaves, 9);
          for (const id of met) {
            expect(opacity(tonight, id), `${id} at ${share}`).toBeCloseTo(back ? leaves : comes, 9);
            expect(opacity(now, SCULPTURE) * opacity(tonight, id), `${id} at ${share}`).toBe(0);
          }
        }
      }
    });
  }
});
