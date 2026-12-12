// The ice's fall (kit/spec/MOTION.md 3.11) as one part: every drip and pellet is a slot of one seeded list and a
// formula of the share of the loop. "Rate shown: 2.5 mm/h ... drips and pellets counted together"; "a mix gives 40%";
// pellets "strike the ice plate and bounce 2 to 4 times, each bounce lower, then skitter, lie for 2 to 4 beats and
// melt"; "first bounce 30% of the fall"; a drip "spreads into a small star 6 to 10 mm wide that dulls over 2 beats";
// under reduced motion "drips stay; pellets at half the count with one bounce"; "nothing piles up over a loop".
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { beadAt, buildIceBeads, buildIceFall, iceAt, iceCount, pelletTimes, type IceBox, type IcePlate } from '../src/world/weather/ice';
import { iceCountMost, icePlateOf, iceShown } from '../src/world/weather/parts';
import { FALL_AFTER_BEATS } from '../src/motion/settings';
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

  it('bounces a pellet 2 to 4 times, each lower, the first 30% of its fall, then skitters, lies its share of the beats left and melts; one bounce under reduced motion', () => {
    const pellets = slots.filter((slot) => slot.pellet).slice(0, 16), fallM = box.top - plate.top;
    expect(new Set(pellets.map((slot) => slot.bounces)).size).toBeGreaterThan(1);
    for (const slot of pellets) {
      expect(slot.bounces).toBeGreaterThanOrEqual(2); expect(slot.bounces).toBeLessThanOrEqual(4);
      const times = pelletTimes(slot, fallM, LOOP_S, BEAT_S, S, false);
      expect(times.fallS).toBeCloseTo(fallM / (ICE.pellet.fallMS * S), 12);
      expect(times.heightM[0]).toBeCloseTo(0.3 * fallM, 12);
      for (let i = 1; i < times.heightM.length; i++) expect(times.heightM[i]!).toBeLessThan(times.heightM[i - 1]!);
      expect(times.lieS).toBeGreaterThan(0.8 * BEAT_S); expect(times.lieS).toBeLessThanOrEqual(slot.lieBeats * BEAT_S); // restated Dec 11, 2026 (the lead's order of 5:28 PM MT): was no less than 2 beats and no more than 4; its melt is done by ICE.pellet.lastBeats, so it lies 0.88 to 2.11 beats here
      // Its melt is done by ICE.pellet.lastBeats from its birth, which is no more than the stage keeps a fall's words past a move's end.
      expect(times.fallS + times.bounceS.reduce((a, b) => a + b, 0) + times.skitterS + times.lieS + times.meltS).toBeLessThan(ICE.pellet.lastBeats * BEAT_S);
      expect(ICE.pellet.lastBeats).toBeLessThanOrEqual(FALL_AFTER_BEATS);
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

  it('takes no chance and no clock: the seeded stream alone', () => {
    for (const file of ['src/world/weather/ice.ts', 'src/world/weather/parts.ts']) {
      const text = readFileSync(file, 'utf8');
      expect(text).not.toMatch(/Math\.random|Date\.now|performance\.now|new Date/);
    }
  });
});
