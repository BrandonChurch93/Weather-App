// The ice's fall (kit/spec/MOTION.md 3.11) as one part: every drip and pellet is a slot of one seeded list and a
// formula of the share of the loop. "Rate shown: 2.5 mm/h ... drips and pellets counted together"; "a mix gives 40%";
// pellets "strike the ice plate and bounce 2 to 4 times, each bounce lower, then skitter, lie for 2 to 4 beats and
// melt"; "first bounce 30% of the fall"; a drip "spreads into a small star 6 to 10 mm wide that dulls over 2 beats";
// under reduced motion "drips stay; pellets at half the count with one bounce"; "nothing piles up over a loop".
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { beadAt, buildIceBeads, buildIceFall, iceAt, iceBoxedSize, iceCount, iceGoing, iceLeft, pelletTimes, type IceBox, type IcePlate } from '../src/world/weather/ice';
import { iceBox, iceCountMost, icePlateHere, icePlateOf, iceShown } from '../src/world/weather/parts';
import { FALL_AFTER_BEATS } from '../src/motion/settings';
import { FALL_HELD_BEATS } from '../src/scenes/settings';
import { MOTION } from '../src/world/shared/motion';
import { ICE, RAIN } from '../src/world/weather/settings';
import { ICE_PLATE } from '../src/world/water/ice';

const LOOP_S = 8, S = 0.5, BEAT_S = 1;
const slots = buildIceFall(7, iceCountMost());
const box: IceBox = { x: 0, z: 0, w: 0.42, d: 0.21, top: 0.23 };
const plate: IcePlate = { x: -0.03, z: -0.21, r: 0.53, top: 0.0095 }, none: IcePlate = { x: 0, z: 0, r: 0, top: 0 };
const sleet = (values: Record<string, unknown>): WorldObject =>
  ({ id: 'world.sleet', part: 'ice-fall', unit: 'm', at: { position: [0, 0.115, 0], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [0.42, 0.23, 0.21], values }) as unknown as WorldObject;

describe('the ice fall', () => {
  it('counts drips and pellets together by the 2.5 row, four pellets in ten, and under reduced motion keeps the drips and half the pellets', () => {
    expect(iceCount(2.5)).toBe(ICE.fall.count); expect(iceCount(null)).toBe(ICE.fall.count);
    expect(iceCount(7.6)).toBeGreaterThan(iceCount(2.5)); expect(iceCount(1.3)).toBeLessThan(iceCount(2.5));
    const whole = iceShown(slots, sleet({ rateMmH: 2.5 }), false, LOOP_S).list;
    expect(whole.length).toBe(ICE.fall.count);
    expect(whole.filter((slot) => slot.pellet).length).toBe(Math.round(ICE.fall.count * ICE.pelletShare));
    expect(whole.filter((slot) => !slot.pellet && !slot.rain).length).toBe(Math.round(ICE.fall.count * ICE.dripShare));
    expect(whole.filter((slot) => slot.rain && slot.pellet).length).toBe(0);
    const reduced = iceShown(slots, sleet({ rateMmH: 2.5 }), true, LOOP_S).list;
    expect(reduced.filter((slot) => !slot.pellet).length).toBe(whole.filter((slot) => !slot.pellet).length);
    expect(reduced.filter((slot) => slot.pellet).length).toBe(Math.round(whole.filter((slot) => slot.pellet).length * ICE.pellet.reduced.countK));
    // A lighter fall is the first slots of a heavier one; an object half born shows half; the most any rate asks is in the list.
    expect(iceShown(slots, sleet({ rateMmH: 2.5, born: 0.5 }), false, LOOP_S).list).toEqual(whole.slice(0, ICE.fall.count / 2));
    expect(iceShown(slots, sleet({ rateMmH: 50 }), false, LOOP_S).list.length).toBeLessThanOrEqual(slots.length);
    expect(buildIceFall(7, 30)).toEqual(slots.slice(0, 30)); expect(buildIceFall(8, 30)).not.toEqual(slots.slice(0, 30));
  });

  it('is a formula of the loop: the same again a loop on, the sizes the kit names, nothing under the plate, nothing left lying at the end of a round', () => {
    for (const slot of slots.slice(0, ICE.fall.count)) {
      const range = slot.pellet ? ICE.pellet.sizeM : slot.rain ? ICE.rain.sizeM : ICE.drip.sizeM;
      expect(slot.sizeM).toBeGreaterThanOrEqual(range[0]); expect(slot.sizeM).toBeLessThanOrEqual(range[1]);
      expect(iceAt(slot, 0, LOOP_S, box, plate, S)).toEqual(iceAt(slot, 1, LOOP_S, box, plate, S));
      expect(iceAt(slot, 0.37, LOOP_S, box, plate, S)).toEqual(iceAt(slot, 0.37, LOOP_S, box, plate, S));
      for (let i = 0; i < 400; i++) for (const body of iceAt(slot, i / 400, LOOP_S, box, plate, S).bodies) {
        expect(body.y - (body.wideM * body.high * body.grown) / 2).toBeGreaterThanOrEqual(plate.top - 1e-9);
        expect(body.y).toBeLessThanOrEqual(box.top + body.wideM * body.high);
        expect(body.grown).toBeGreaterThanOrEqual(0); expect(body.grown).toBeLessThanOrEqual(1);
      }
    }
  });

  it('bounces a pellet 2 to 4 times, each lower, the first 30% of its fall, then skitters, lies 2 to 4 beats and melts; one bounce under reduced motion', () => {
    const pellets = slots.filter((slot) => slot.pellet).slice(0, 16), fallM = box.top - plate.top;
    expect(new Set(pellets.map((slot) => slot.bounces)).size).toBeGreaterThan(1);
    for (const slot of pellets) {
      expect(slot.bounces).toBeGreaterThanOrEqual(2); expect(slot.bounces).toBeLessThanOrEqual(4);
      const times = pelletTimes(slot, fallM, LOOP_S, BEAT_S, S, false);
      expect(times.fallS).toBeCloseTo(fallM / (ICE.pellet.fallMS * S), 12);
      expect(times.heightM[0]).toBeCloseTo(0.3 * fallM, 12);
      for (let i = 1; i < times.heightM.length; i++) expect(times.heightM[i]!).toBeLessThan(times.heightM[i - 1]!);
      expect(times.lieS).toBeGreaterThanOrEqual(2 * BEAT_S); expect(times.lieS).toBeLessThanOrEqual(4 * BEAT_S);
      // The whole of it, to its melt's end, is no longer than the stage keeps a fall's words past a move's end (D541: the number is the rain's, 7).
      expect(times.fallS + times.bounceS.reduce((a, b) => a + b, 0) + times.skitterS + times.lieS + times.meltS).toBeLessThanOrEqual(FALL_AFTER_BEATS * BEAT_S);
      expect(pelletTimes(slot, fallM, LOOP_S, BEAT_S, S, true).bounceS.length).toBe(1);
      // Walked through its round: the stages come in order, the peaks of the bounces fall, it does not move while it lies, and it is gone before the round ends.
      const order = ['fall', 'bounce', 'skitter', 'lie', 'melt', 'gone'], seen: string[] = [], lying: number[][] = [];
      let last = iceAt(slot, 1 - slot.phase, LOOP_S, box, plate, S);
      for (let i = 0; i <= 2000; i++) {
        const now = iceAt(slot, (1 - slot.phase + i / 2000) % 1, LOOP_S, box, plate, S);
        if (seen[seen.length - 1] !== now.stage) seen.push(now.stage);
        if (now.stage === 'lie') lying.push([now.bodies[0]!.x, now.bodies[0]!.z]);
        // No jump: from one step to the next (4 ms shown) a body moves less than 6 mm.
        if (i > 0 && i < 2000 && now.bodies.length === 1 && last.bodies.length === 1) expect(Math.hypot(now.bodies[0]!.x - last.bodies[0]!.x, now.bodies[0]!.y - last.bodies[0]!.y, now.bodies[0]!.z - last.bodies[0]!.z)).toBeLessThan(0.006);
        last = now;
      }
      expect(seen.filter((stage, i) => i === 0 || stage !== 'fall')).toEqual(order);
      for (const at of lying) { expect(at[0]).toBe(lying[0]![0]); expect(at[1]).toBe(lying[0]![1]); }
      // With no plate under it, it is gone at the water: no bounce.
      const open = new Set<string>(); for (let i = 0; i < 400; i++) open.add(iceAt(slot, i / 400, LOOP_S, box, none, S).stage);
      expect([...open].sort()).toEqual(['fall', 'gone']);
    }
  });

  it('swells a drip at the top, drops it from rest, and leaves a mark 6 to 10 mm wide on the plate that dulls over 2 beats', () => {
    const drips = slots.filter((slot) => !slot.pellet && !slot.rain).slice(0, 12);
    for (const slot of drips) {
      expect(slot.starM).toBeGreaterThanOrEqual(0.006); expect(slot.starM).toBeLessThanOrEqual(0.01);
      const roundS = LOOP_S / ICE.drip.falls, start = (1 - slot.phase) / ICE.drip.falls;
      const at = (s: number) => iceAt(slot, (start + s / LOOP_S) % 1, LOOP_S, box, plate, S);
      const early = at(0.05), bead = (now: ReturnType<typeof at>) => now.bodies.find((body) => !body.star)!;
      expect(early.stage).toBe('swell'); expect(bead(early).grown).toBeLessThan(0.01);
      expect(bead(at(roundS * 0.5)).grown).toBeGreaterThan(bead(early).grown);
      const fallS = Math.sqrt((2 * (box.top - plate.top)) / (ICE.gravityMS2 * S * S));
      expect(at(roundS - fallS * 0.5).stage).toBe('fall');
      // From rest: a quarter of the way down at half the fall's time.
      expect(box.top - slot.sizeM / 2 - bead(at(roundS - fallS * 0.5)).y).toBeCloseTo((box.top - plate.top) / 4, 6);
      // The mark of the fall before: whole at the round's start, less a beat on, gone after 2 beats.
      const mark = (now: ReturnType<typeof at>) => now.bodies.find((body) => body.star);
      expect(mark(at(0.001))!.grown).toBeGreaterThan(0.99); expect(mark(at(BEAT_S))!.grown).toBeCloseTo(0.5, 6); expect(mark(at(2 * BEAT_S + 0.01))).toBeUndefined();
      expect(mark(at(0.001))!.wideM).toBe(slot.starM);
    }
  });

  it('drops the freezing rain again and again, a whole number of times a loop at about 2.1 m/s real, each fall at a new place, gone where it lands', () => {
    for (const slot of slots.filter((one) => one.rain).slice(0, 12)) {
      const rounds = Math.round((LOOP_S * ICE.rain.fallMS * S) / box.top), places = new Set<string>();
      for (let n = 0; n < rounds; n++) {
        const start = (n + 1 - slot.phase) / rounds;
        const a = iceAt(slot, (start + 0.3 / rounds) % 1, LOOP_S, box, plate, S), b = iceAt(slot, (start + 0.5 / rounds) % 1, LOOP_S, box, plate, S);
        expect(a.stage).toBe('fall'); expect(b.stage).toBe('fall'); expect(a.bodies[0]!.frost).toBe(true);
        expect((a.bodies[0]!.y - b.bodies[0]!.y) / ((0.2 / rounds) * LOOP_S)).toBeCloseTo(box.top / (LOOP_S / rounds), 6);
        expect(a.bodies[0]!.x).toBe(b.bodies[0]!.x);
        places.add(a.bodies[0]!.x.toFixed(6));
        expect(iceAt(slot, (start + 0.999 / rounds) % 1, LOOP_S, box, plate, S).stage).toBe('gone');
      }
      expect(Math.abs(box.top / (LOOP_S / rounds) - ICE.rain.fallMS * S)).toBeLessThan(0.05);
      expect(places.size).toBe(rounds);
    }
  });

  it('lays the beads on the plate, inside it, at the plate the frame carries; with no plate there are none to lay', () => {
    const beads = buildIceBeads(7);
    expect(beads.length).toBe(ICE.beads.count); expect(buildIceBeads(7)).toEqual(beads);
    for (const bead of beads) {
      const body = beadAt(bead, plate);
      expect(Math.hypot(body.x - plate.x, body.z - plate.z)).toBeLessThanOrEqual(plate.r * ICE.beads.reach + 1e-12);
      expect(body.y - (body.wideM * body.high) / 2).toBeCloseTo(plate.top, 12);
    }
    const object = { part: 'ice-plate', at: { position: [-0.03, 0.006, -0.21], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [1.06, 0.012, 1.06], values: {} } as unknown as WorldObject;
    expect(icePlateOf([sleet({}), object])).toEqual({ x: -0.03, z: -0.21, r: 0.53, top: ICE_PLATE.thick * 0.53 });
    expect(icePlateOf([sleet({})]).r).toBe(0);
  });

  it('comes in under a form that says only its share: the air fills from where the glass clears, what was there comes by the share, the stage\'s beats stand over it', () => {
    const forming = (share: number, weatherBorn = true, values: Record<string, unknown> = {}): WorldObject => ({ ...sleet({ rateMmH: 2.5, ...values }), arrival: { way: 'form', share, weatherBorn } }) as unknown as WorldObject;
    const from = RAIN.births.formFromShare, beatS = LOOP_S / (MOTION.loopBars * MOTION.beatsPerBar), rest = iceShown(slots, sleet({ rateMmH: 2.5 }), false, LOOP_S);
    expect(rest.came).toBe(-1); expect(rest.startedS).toBe(Infinity);
    expect(iceShown(slots, forming(from), false, LOOP_S)).toMatchObject({ came: 0, startedS: 0 });
    expect(iceShown(slots, forming(from / 2), false, LOOP_S)).toMatchObject({ came: 0, startedS: 0 });
    const half = iceShown(slots, forming((1 + from) / 2), false, LOOP_S);
    expect(half.came).toBeCloseTo(0.5, 12); expect(half.startedS).toBeCloseTo(0.5 * (1 - from) * RAIN.births.unformBeats * beatS, 12);
    const whole = iceShown(slots, forming(1), false, LOOP_S);
    expect(whole.came).toBe(1); expect(whole.list).toEqual(rest.list);
    // The stage's beats, where it writes them, are the start and no share is read; a form that is not the weather's own says none.
    expect(iceShown(slots, forming(0.75, true, { bornStartedBeats: 0.3 }), false, LOOP_S)).toMatchObject({ came: -1, startedS: 0.3 * beatS });
    expect(iceShown(slots, forming(0.75, false), false, LOOP_S).came).toBe(-1);
  });

  it('melts out over the last half beat of the stage\'s hold of a stopped fall: whole at 1.375 beats, gone at 1.875, never cut in one frame', () => {
    expect(ICE.stop.heldBeats).toBe(FALL_HELD_BEATS); expect(ICE.stop.meltBeats).toBe(0.5);
    for (const whole of [undefined, null, 0, 1, 1.375]) expect(iceLeft(whole)).toBe(1);
    for (const gone of [1.875, 2, 8]) expect(iceLeft(gone)).toBe(0);
    expect(iceLeft(1.625)).toBeCloseTo(0.5, 12);
    // What lies on the plate thins with the plate (the sea's own reading of the plate's arrival): whole at rest and with no plate.
    const plateAt = (arrival?: Record<string, unknown>): WorldObject => ({ part: 'ice-plate', at: { position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [1, 0.01, 1], values: {}, ...(arrival ? { arrival } : {}) }) as unknown as WorldObject;
    expect(icePlateHere([])).toBe(1); expect(icePlateHere([plateAt()])).toBe(1);
    expect(icePlateHere([plateAt({ way: 'unform', share: 0.5, opacity: 1, glass: 0.25, vapour: 0 })])).toBe(0.25);
    expect(icePlateHere([plateAt({ way: 'unform', share: 1, opacity: 1, glass: 0, vapour: 0 })])).toBe(0);
    // Frame by frame of the hold (60 frames a beat) it only falls, and by no more than a small step a frame.
    let last = 1;
    for (let frame = 0; frame <= 120; frame += 1) { const left = iceLeft(frame / 60); expect(left).toBeLessThanOrEqual(last); expect(last - left).toBeLessThan(0.06); last = left; }
  });

  it('leaves with its page: what lies thins over the unform\'s second half, whole to the half, none at its end, never cut in one frame', () => {
    expect(ICE.leave.fromShare).toBe(0.5);
    for (const whole of [undefined, null, 0, 0.25, 0.5]) expect(iceGoing(whole)).toBe(1);
    expect(iceGoing(0.75)).toBeCloseTo(0.5, 12);
    for (const gone of [1, 1.2]) expect(iceGoing(gone)).toBe(0);
    // Frame by frame of an unform of two beats (120 frames) it only falls, and by no more than a small step a frame.
    let last = 1;
    for (let frame = 0; frame <= 120; frame += 1) { const left = iceGoing(frame / 120); expect(left).toBeLessThanOrEqual(last); expect(last - left).toBeLessThan(0.03); last = left; }
    const text = readFileSync('src/world/weather/parts.ts', 'utf8');
    expect(text).toContain("away.way === 'unform' && !away.weatherBorn ? iceGoing(away.share) : 1");
    expect(text).toContain('const on = came < 0 ? here * going : 1;');
    expect(text).toContain('body.grown * left * here * going');
  });

  it('under a cloud that stands on a box (the Map) falls in the gap: from the box\'s top to its foot, gone at the land, the pellets again and again', () => {
    // The stage's object on the Map (read off the drawn frame): the box 0.444 by 0.1147 by 0.075 m about 0.38265, the gap its own height.
    const boxed = iceBox({ ...sleet({ rateMmH: 2.5, gapM: 0.1147 }), at: { position: [0, 0.38265, 0.21], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [0.444, 0.1147, 0.075] } as unknown as WorldObject);
    expect(boxed.top).toBeCloseTo(0.44, 12); expect(boxed.floor).toBeCloseTo(0.3253, 12);
    // No gap said (the open fall over the plate): no foot, and every body where it stood before.
    expect(iceBox(sleet({ rateMmH: 2.5 })).floor).toBeUndefined(); expect(iceBox(sleet({ rateMmH: 2.5, gapM: null })).floor).toBeUndefined();
    const STEPS = 240; let inGap = 0, pelletsUp = 0;
    for (const slot of slots.slice(0, ICE.fall.count)) for (let i = 0; i < STEPS; i++) {
      const now = iceAt(slot, i / STEPS, LOOP_S, boxed, none, S);
      expect(['swell', 'fall', 'gone']).toContain(now.stage);
      for (const body of now.bodies) {
        // The body's own foot never reaches under the box's foot, and never stands over the box's top.
        const foot = body.y - (body.wideM * body.high) / 2;
        expect(foot).toBeGreaterThan(boxed.floor! - 1e-9); expect(foot).toBeLessThanOrEqual(boxed.top + 1e-9);
        inGap += 1; if (slot.pellet) pelletsUp += 1;
      }
    }
    // Before the mend a body stood in the gap for a quarter of its fall and a pellet for a tenth of a second in eight:
    // now most slots have a body in the gap at any step, and of the pellets more than half.
    expect(inGap / STEPS).toBeGreaterThan(ICE.fall.count * 0.7);
    expect(pelletsUp / STEPS).toBeGreaterThan(Math.round(ICE.fall.count * ICE.pelletShare) * 0.5);
    // The loop still closes.
    for (const slot of slots.slice(0, ICE.fall.count)) expect(iceAt(slot, 0, LOOP_S, boxed, none, S)).toEqual(iceAt(slot, 1, LOOP_S, boxed, none, S));
    expect(readFileSync('src/world/weather/parts.ts', 'utf8')).toContain('const box = iceBox(object);');
    // Its bodies come in with the carry: none where the stage first says the gap (share 0.84375 at beat 3 of Now to the Map), whole at rest, never whole in one frame.
    expect(ICE.boxed.size).toBe(2); expect(ICE.boxed.fromShare).toBe(0.85);
    expect(iceBoxedSize(0.84375)).toBe(0); expect(iceBoxedSize(1)).toBe(2); expect(iceBoxedSize(undefined)).toBe(2);
    let was = 0;
    for (let frame = 0; frame <= 60; frame += 1) { const now = iceBoxedSize(0.84375 + (1 - 0.84375) * (frame / 60)); expect(now).toBeGreaterThanOrEqual(was); expect(now - was).toBeLessThan(0.1); was = now; }
    expect(readFileSync('src/world/weather/parts.ts', 'utf8')).toContain('iceBoxedSize(object.values[RAIN.box.share])');
  });

  it('takes no chance and no clock: the seeded stream alone', () => {
    for (const file of ['src/world/weather/ice.ts', 'src/world/weather/parts.ts']) {
      const text = readFileSync(file, 'utf8');
      expect(text).not.toMatch(/Math\.random|Date\.now|performance\.now|new Date/);
    }
  });
});
