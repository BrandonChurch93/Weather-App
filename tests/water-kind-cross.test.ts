// The lead's ruling of Dec 7, 2026, 11:29 PM MT: across a change of kind no frame's share of the glitter, the pans or
// the slush steps from whole to none or back in one frame. kit/spec/MOTION.md, the row "Kind to kind": "The water
// never stops." The frames are the mover's own, at 60 a second, from the move's first frame to past the last word
// of its fall; the shares are read as src/world/pipeline.ts reads them (its lines are pinned below).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { WorldObject } from '../src/core/frame';
import { BEATS_PER_BAR } from '../src/core/settings';
import * as motion from '../src/motion';
import { stageFrame } from '../src/scenes';
import { FALL_NONE, FALL_WHOLE, fallByCloud, type FallHeard } from '../src/scenes/map/fall';
import type { Staged } from '../src/scenes/contract';
import { FALL_HELD_BEATS, FIRST_PLACE_AT } from '../src/scenes/settings';
import { KIND_SUN_NIGHT, kindSunBody, kindSunDay } from '../src/world/family/settings';
import { acrossKinds, curtainsRead } from '../src/world/water/curtains';
import * as stand from '../src/world/water/stand';
import { SUNNY_GLITTER, SUNNY_SEA, SUN_ROADS, roadShare, seaDeepFarTimes, seaDeepTimes } from '../src/world/water/sunny';
import { config } from './camera-shared';

const pipeline = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
const FRAME_BARS = 1 / 60 / motion.liveSecondsOfBars(1);
/** The frames read after the move's end: the fall's two words stay on the frame for the motion's FALL_AFTER_BEATS. */
const AFTER_FRAMES = 300;
/** The most a share may move in one frame: the quickest is the orb's glass, whole to none in half a beat (30 frames). */
const STEP_MOST = 0.05;
const START_BARS = 2;

const shown = (kind: string): motion.Shown => ({ address: parseAddress(`/?kind=${kind}&mode=capture`, config), layout: 'desktop' });
const stage = (bars: number) => (state: motion.Shown, falls?: motion.FallWords): Staged => {
  const size = config.sizes.desktop;
  const frame = stageFrame({
    address: state.address, format: { layout: 'desktop', width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: bars, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config,
    ...(falls ? { weatherEnded: falls.weatherEnded, weatherStartedBeats: falls.weatherStartedBeats } : {}),
  });
  return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
};
const part = (objects: readonly WorldObject[], name: string): WorldObject | undefined => objects.find((object) => object.part === name);
/** The three shares of one frame, as the pipeline's lines read them (no slab staged: afloat 1). */
const shares = (staged: Staged): { glitter: number; pans: number; slush: number } => {
  const kind = staged.air.kind, ball = part(staged.objects, SUNNY_GLITTER.ball), crystal = part(staged.objects, 'cold-crystal'), fall = part(staged.objects, 'snow');
  return {
    glitter: kind === SUNNY_SEA.kind && ball ? stand.glassHere(ball) : 0,
    pans: kind === 'cold' && crystal ? stand.glassHere(crystal) : 0,
    slush: kind === 'snow' && fall ? (fall.arrival ? fall.arrival.opacity : 1) * stand.slushLies(fall.values) : 0,
  };
};
const framesOf = (from: string, to: string): Staged[] => {
  let mover = motion.moverOfMove(shown(from), shown(to), START_BARS);
  const count = Math.ceil((motion.moveEndBars(mover.legs[0].move, START_BARS) - START_BARS) / FRAME_BARS) + AFTER_FRAMES;
  return Array.from({ length: count + 1 }, (_, f) => {
    const bars = START_BARS + f * FRAME_BARS;
    mover = motion.moverSettle(mover, bars);
    return motion.moverStages(mover, bars) ? motion.moverStaged(mover, bars, stage(bars)) : stage(bars)(mover.shown);
  });
};

describe('the sea across a change of kind', () => {
  const PAIRS: [string, string, 'glitter' | 'pans' | 'slush'][] = [
    ['sunny', 'cloudy', 'glitter'], ['sunny', 'clear_night', 'glitter'], ['sunny', 'rain', 'glitter'],
    ['cold', 'cloudy', 'pans'], ['cold', 'snow', 'pans'], ['cold', 'sunny', 'pans'],
    ['snow', 'cloudy', 'slush'], ['snow', 'rain', 'slush'], ['snow', 'blizzard', 'slush'], ['snow', 'cold', 'slush'],
  ];
  for (const [kind, other, name] of PAIRS) {
    for (const [from, to] of [[kind, other], [other, kind]]) {
      it(`${from} to ${to}: the ${name} is whole at the end that holds it, at nothing at the other, and steps on no frame`, () => {
        const read = framesOf(from, to).map((staged) => shares(staged)[name]);
        expect(read[0]).toBe(from === kind ? 1 : 0);
        expect(read[read.length - 1]).toBe(to === kind ? 1 : 0);
        let most = 0, at = 0;
        for (let f = 1; f < read.length; f += 1) if (Math.abs(read[f] - read[f - 1]) > most) { most = Math.abs(read[f] - read[f - 1]); at = f; }
        expect(most, `frame ${at}: ${read[at - 1]} to ${read[at]}`).toBeLessThanOrEqual(STEP_MOST);
      });
    }
  }

  it("the pipeline's three lines read the shares as this test does, each once", () => {
    // Restated Dec 12, 2026 (the family's line of haze-night, commit 0aa0cafe; the pin was 'ball ? glassHere(ball) : 0'): the road's share carries the sun's day share of the hazy, smoky and
    // showery kinds (`kindSunDay`), mixed across a move by the sun's two heights. For the kind read here it is 1 at every height, so the glitter's share is still the glass's alone.
    // Restated again Dec 12, 2026 (the lead's D724; the pin was 'ball ? glassHere(ball) * byAlt((deg) => kindSunDay(frame.air.kind, deg)) : 0'): the road follows the body too, the lesser of the
    // fire's share and the body's (`kindSunBody`), so no road glitters under a seat the sun's body has left. The height the body is gone by is the family's own (KIND_SUN_NIGHT.bodyGoneDeg), read here.
    // Restated a third time Dec 12, 2026 (the lead's D851, fault row 514; the pin was 'ball ? glassHere(ball) * byAlt((deg) => Math.min(kindSunDay(frame.air.kind, deg), kindSunBody(frame.air.kind, deg))) : 0'):
    // the two shares go through the water's `roadShare`, which takes the body's share to the power its kind's row names (Smoke and Haze alone), so the road thins away while the body is still seen.
    expect(pipeline.split('ball ? glassHere(ball) * byAlt((deg) => roadShare(frame.air.kind, kindSunDay(frame.air.kind, deg), kindSunBody(frame.air.kind, deg))) : 0').length - 1).toBe(1);
    for (const deg of [-90, -6, -3, 0, 40]) expect(roadShare(SUNNY_SEA.kind, kindSunDay(SUNNY_SEA.kind, deg), kindSunBody(SUNNY_SEA.kind, deg))).toBe(1);
    for (const [kind, gone] of Object.entries(KIND_SUN_NIGHT.bodyGoneDeg)) {
      const road = (deg: number): number => roadShare(kind, kindSunDay(kind, deg), kindSunBody(kind, deg));
      expect(road(KIND_SUN_NIGHT.wholeDeg), kind).toBe(1);
      expect(road(gone), kind).toBe(0); // gone when the body is gone
      expect(road(gone - 1.1), kind).toBe(0);
      expect(kindSunDay(kind, gone), kind).toBeGreaterThan(0); // where the fire's share alone still lit a road
      const half = (KIND_SUN_NIGHT.wholeDeg + gone) / 2;
      expect(road(half), kind).toBeGreaterThan(0);
      expect(road(half), kind).toBeLessThanOrEqual(kindSunDay(kind, half));
      expect(SUN_ROADS[kind].bodyPow, kind).toBeGreaterThan(1); // the kinds whose body goes are the kinds whose row names a power
      expect(road(half), kind).toBeCloseTo(Math.min(kindSunDay(kind, half), kindSunBody(kind, half) ** (SUN_ROADS[kind].bodyPow ?? 1)), 12);
      expect(road(half), kind).toBeLessThan(Math.min(kindSunDay(kind, half), kindSunBody(kind, half))); // thinner than the body between the two heights
      for (const deg of [KIND_SUN_NIGHT.wholeDeg, 10, 40]) expect(road(deg), kind).toBe(kindSunDay(kind, deg)); // with the sun up the road is the old one
    }
    // Every other kind's row names no power: its road is the lesser of the two shares, as before (showers too).
    for (const [kind, row] of Object.entries(SUN_ROADS)) {
      if (Object.hasOwn(KIND_SUN_NIGHT.bodyGoneDeg, kind)) continue;
      expect(row.bodyPow, kind).toBeUndefined();
      for (const deg of [-12, -3, -1.5, 0, 20]) expect(roadShare(kind, kindSunDay(kind, deg), kindSunBody(kind, deg)), kind).toBe(Math.min(kindSunDay(kind, deg), kindSunBody(kind, deg)));
    }
    expect(pipeline.split('crystal ? afloat * glassHere(crystal) : 0').length - 1).toBe(1);
    expect(pipeline.split('fall ? afloat * (fall.arrival ? fall.arrival.opacity : 1) * slushLies(fall.values) : 0').length - 1).toBe(1);
  });

  it("the slush's beats are the stage's hold of a stopped fall: at nothing on the frame the held fall goes", () => {
    expect(stand.STAND.fallBeats).toBe(FALL_HELD_BEATS);
    expect(stand.slushLies({ born: 0, bornStoppedBeats: 0 })).toBe(1);
    expect(stand.slushLies({ born: 0, bornStoppedBeats: FALL_HELD_BEATS })).toBe(0);
    expect(stand.slushLies({ born: 0, bornStoppedBeats: 2 * FALL_HELD_BEATS })).toBe(0); // snow to blizzard: the fall is held to the hand-over
    expect(stand.slushLies({ born: 1, bornStartedBeats: 0 })).toBe(0);
    expect(stand.slushLies({ born: 1, bornStartedBeats: 6 })).toBe(1); // the word stays the motion's FALL_AFTER_BEATS past the move
  });

  // The lead's ruling of Dec 8, 2026, 12:22 AM MT: the Map's live stop and start of the fall are not gated on a change
  // of kind. The two words are written here as the Map's hearer writes them (src/scenes/map/fall.ts, `fallByCloud`).
  it("the Map's hearer stops and starts the fall with no change of kind: the slush steps on no frame", () => {
    const fall = part(stage(START_BARS)(shown('snow')).objects, 'snow')!;
    const hold = Math.ceil(FALL_HELD_BEATS / BEATS_PER_BAR / FRAME_BARS), GAP = 10; // frames: the stage's hold, and a wait past it
    const bars = (f: number): number => START_BARS + f * FRAME_BARS;
    // whole; the land's first late word at frame 1; nothing left in the air; the cloud's weather born; whole again
    const heard = (f: number): FallHeard => (f < 1 ? FALL_WHOLE : f <= hold + GAP ? { is: 'stopped', atBars: bars(1) } : f <= hold + 2 * GAP ? FALL_NONE
      : f <= 2 * (hold + GAP) + GAP ? { is: 'started', atBars: bars(hold + 2 * GAP + 1) } : FALL_WHOLE);
    const read = Array.from({ length: 2 * (hold + GAP) + 2 * GAP }, (_, f) => stand.slushLies(fallByCloud(fall, heard(f), bars(f), true).values));
    expect(read[0]).toBe(1);
    expect(read[hold + GAP]).toBe(0);
    expect(read[hold + 2 * GAP]).toBe(0);
    expect(read[read.length - 1]).toBe(1);
    let most = 0, at = 0;
    for (let f = 1; f < read.length; f += 1) if (Math.abs(read[f] - read[f - 1]) > most) { most = Math.abs(read[f] - read[f - 1]); at = f; }
    expect(most, `frame ${at}: ${read[at - 1]} to ${read[at]}`).toBeLessThanOrEqual(STEP_MOST);
    expect(most).toBeGreaterThan(0);
  });

  // The lead's fault and ruling of Dec 8, 2026, 1:03 AM MT: the sea state's numbers by kind (the deep colour's times, the
  // cosine the sky's share falls over, the low sky's read) moved whole on the one frame the word changed hands (frame
  // 120 of 240; the near sea on Desktop 29.5 to 37.1 levels in a frame, MEASURED). Across a move no frame moves one of
  // them by more than a twentieth of its whole change.
  const STATE_PAIRS: [string, string][] = [['sunny', 'cloudy'], ['cloudy', 'sunny'], ['sunny', 'rain'], ['rain', 'sunny'], ['cloudy', 'northern_lights'], ['northern_lights', 'cloudy'], ['rainbow', 'cloudy'], ['cloudy', 'rainbow'], ['clear_night', 'northern_lights'], ['northern_lights', 'clear_night'], ['cloudy', 'dust'], ['dust', 'cloudy'], ['cloudy', 'smoke'], ['smoke', 'dust']];
  /** The sea state's numbers of one frame, as the pipeline's two lines read them (pinned below), at a nearness of the camera. */
  const seaState = (staged: Staged, close: number): number[] => [
    ...acrossKinds(staged.air, (kind) => [...seaDeepTimes(kind), ...seaDeepFarTimes(kind, 'desktop')]),
    ...acrossKinds(staged.air, (kind) => { const read = curtainsRead(kind, 'iphone', close); return [read.skyLow, read.fallOver, read.farLift, read.skyLift]; }),
  ];
  for (const [from, to] of STATE_PAIRS) {
    it(`${from} to ${to}: the sea state is the old kind's at the first frame, the new kind's at the last, and steps on no frame`, () => {
      const frames = framesOf(from, to);
      for (const close of [0, 1]) {
        const read = frames.map((staged) => seaState(staged, close));
        const ends = [from, to].map((kind) => [...seaDeepTimes(kind), ...seaDeepFarTimes(kind, 'desktop'), curtainsRead(kind, 'iphone', close).skyLow, curtainsRead(kind, 'iphone', close).fallOver, curtainsRead(kind, 'iphone', close).farLift, curtainsRead(kind, 'iphone', close).skyLift]); // iPhone's read: the one layout whose lift is the kind's own under the curtains
        expect(read[0]).toEqual(ends[0]);
        expect(read[read.length - 1]).toEqual(ends[1]);
        let moved = 0;
        ends[0].forEach((first, i) => {
          const whole = Math.abs(ends[1][i] - first);
          if (whole === 0) return;
          moved += 1;
          for (let f = 1; f < read.length; f += 1) expect(Math.abs(read[f][i] - read[f - 1][i]), `number ${i}, frame ${f}: ${read[f - 1][i]} to ${read[f][i]}`).toBeLessThanOrEqual(whole / 20);
        });
        expect(moved).toBeGreaterThan(0);
      }
    });
  }

  it('a move between two screens of one kind, and a frame at rest, read the kind\'s own numbers to the bit', () => {
    const own = [1.5, 2.75, 3.15];
    expect(acrossKinds({ kind: 'sunny' }, () => own)).toEqual(own);
    expect(acrossKinds({ kind: 'sunny', kindFrom: 'sunny', kindTo: 'sunny', kindShare: 0.37 }, () => own)).toEqual(own);
    expect(acrossKinds({ kind: 'cloudy', kindFrom: 'sunny', kindTo: 'cloudy', kindShare: 0.5 }, (kind) => (kind === 'sunny' ? [3] : [1]))).toEqual([2]);
    expect(pipeline.split('acrossKinds(frame.air, ').length - 1).toBe(10); // RESTATED Dec 12, 2026, 9 to 10 where two heads met on main (each had made it 9): a warm kind's night colour of the sea (seaNightTimes, ./water/dusk.ts) is one more read crossed by the air; and, 8 to 9: the close swell's times by kind (uSwellClose, ./water/storm.ts closeLongerBy) is one more read crossed by the air; 7 to 8: the mud of dust's sea (uMud, ./water/storm.ts) is one more read crossed by the air; Dec 11, 2026, 6 to 7: the cat's paw of a gust (uPaw, ./water/paw.ts) is one more read crossed by the air; 5 to 6 before it: the night's level streaks (uSwellLow); // the two lines of tests/water-sunny.test.ts and tests/water-curtains.test.ts, the close view's (seaCloseTimes), the storm sea's (seaStorm, tests/water-storm.test.ts) and the curtains' image read softly across (curtainsAcross, tests/water-curtains.test.ts; restated Dec 11, 2026, from 4)
  });

  it('a thing at rest is whole, and a fall with neither word lies whole (no still at rest moves)', () => {
    expect(stand.glassHere({})).toBe(1);
    expect(stand.slushLies({ born: 1 })).toBe(1);
  });
});
