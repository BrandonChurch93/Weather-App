// THE MAP'S FALL GOES BY DENVER'S CLOUD (kit/FAULTS.md 146; the lead's order of Dec 6, 2026, 6:31 PM MT and rulings of
// 6:46 PM MT; kit/spec/MOTION.md 9.1, 9.2, law M11; src/scenes/map/fall.ts). Every frame here is a real Map frame
// (`stageFrame`), heard by the stage's own hearer of the land (`mapLandGiven`) as the world calls it: the land says its
// share in the frame (`came`), the frame is drawn (`ahead`), and the frame after is staged by what was heard.
import { beforeEach, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { BEATS_PER_BAR } from '../src/core/settings';
import { moveEndBars, moveState, screenMove } from '../src/motion/moves';
import { LATE_OBJECTS_BEATS } from '../src/motion/settings';
import { stageMove } from '../src/motion/stageMove';
import { stageFrame } from '../src/scenes';
import type { SceneInput, Staged } from '../src/scenes/contract';
import { FALL_NONE, FALL_UNHEARD, FALL_WHOLE, fallHeardNext, hearFall, type FallHeard } from '../src/scenes/map/fall';
import { mapFallHeard, mapLandGiven, ridersForm, ridingAt } from '../src/scenes/map/land';
import { BORN_STARTED_VALUE, BORN_STOPPED_VALUE, BORN_VALUE, FALL_HELD_BEATS, FIRST_PLACE_AT } from '../src/scenes/settings';
import { GLASS } from '../src/world/glass/settings';
import { cameShare } from '../src/world/land/index';
import { MOTION } from '../src/world/shared/motion';
import { rainBirths, slotAgeS, slotBorn, veilShare } from '../src/world/weather/births';
import { RAIN } from '../src/world/weather/settings';
import { buildSlots } from '../src/world/weather/slots';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const RAINS = 'rainbow', DRY = 'sunny';
const MAP = `/map?kind=${RAINS}`, NOW = `/?kind=${RAINS}`;
const SIZES = ['desktop', 'ipad', 'iphone'] as const;
// A live frame's step: a sixtieth of a second, in bars (a beat is the config's second).
const BEAT_S = config.motion.liveBeatSeconds;
const FRAME_BARS = 1 / 60 / BEAT_S / BEATS_PER_BAR;
const LOOP_S = MOTION.loopBars * MOTION.beatsPerBar * BEAT_S;
const AIR_S = RAIN.births.airShownS;
/** The longest a new fall may wait after its cloud's weather is born, in beats (the lead's word, Dec 9, 2026). */
const FALL_AFTER_BIRTH_MOST_BEATS = 0.5;
const slots = buildSlots(7, 400, [[0, 0.4, 0, 0.3]], GLASS.smoothK, RAIN, 9.81, 0.5).list;

const staged = (address: string, bars: number, live: boolean, size: (typeof SIZES)[number] = 'desktop', more: Partial<SceneInput> = {}): WorldFrame => {
  const parsed = parseAddress(address, config);
  return stageFrame({
    address: parsed,
    format: { layout: size, width: config.sizes[size].width, height: config.sizes[size].height, pixelRatio: 1, tier: live ? 'high' : 'final', capture: !live, diagnostic: null },
    motionBars: bars,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values: null,
    config,
    ...more,
  });
};
const rainOf = (frame: WorldFrame): WorldObject | undefined => frame.objects.find((object) => object.id === 'world.rain');
const cloudOf = (frame: WorldFrame): WorldObject => frame.objects.find((object) => object.id === 'map.cloud.denver')!;
const birthsOf = (frame: WorldFrame) => rainBirths(rainOf(frame), { loopSeconds: LOOP_S });
/** The drops of the list in the air on a frame (younger than the longest fall) that the frame's births keep, over the loop. */
const inTheAir = (frame: WorldFrame): number => {
  const births = birthsOf(frame);
  let kept = 0;
  for (let loop = 0; loop < 1; loop += 1 / 16) for (const slot of slots) if (slotAgeS(slot, loop, LOOP_S) < AIR_S && slotBorn(slot, loop, LOOP_S, births)) kept += 1;
  return kept;
};
const WHOLE_IN_THE_AIR = inTheAir(staged(MAP, 0, false));

/** A frame as the mover's fold takes it. */
const asStaged = (frame: WorldFrame): Staged => ({ camera: frame.camera, air: frame.air, objects: [...frame.objects] });

const hearer = () => mapLandGiven(config, { file: async () => { throw new Error('no file is read here'); }, shipped: async () => null });
type Hearer = ReturnType<typeof hearer>;

/** One frame as the world draws it: staged by what was heard, then the land says `share` in it, then it is drawn. */
const drawn = (given: Hearer, address: string, bars: number, share: number | null, more: Partial<SceneInput> = {}): WorldFrame => {
  const frame = staged(address, bars, true, 'desktop', more);
  if (share !== null) given.came(share, frame);
  given.ahead(frame);
  return frame;
};

/**
 * A late land, frame for frame, as the land's drawer says it (`cameShare`): `waitFrames` frames with no land (share 0), then the
 * rise over the hearer's own `comeBars`. Each row is the frame, the share the land said in it and the bars.
 */
const lateLand = (given: Hearer, fromBars: number, waitFrames: number, frames: number, more: Partial<SceneInput> = {}): { frame: WorldFrame; share: number; bars: number }[] => {
  const rows: { frame: WorldFrame; share: number; bars: number }[] = [];
  const cameAt = fromBars + waitFrames * FRAME_BARS;
  for (let n = 0; n < frames; n += 1) {
    const bars = fromBars + n * FRAME_BARS;
    const share = n < waitFrames ? 0 : cameShare(bars, cameAt, given.comeBars);
    rows.push({ frame: drawn(given, MAP, bars, share, more), share, bars });
  }
  return rows;
};
/** Whether the weather of Denver's cloud is born where the land is there by `share`: the cloud's own word, `ridingAt`. */
const cloudBorn = (frame: WorldFrame, share: number): boolean => ridingAt(cloudOf(frame), share).arrival?.weatherBorn ?? true;

beforeEach(() => hearFall(FALL_UNHEARD));

describe("the Map's fall goes by Denver's cloud", () => {
  it('B. the Map opened alone on a late land: no frame before the birth holds a drop, a stroke, a veil or a landing; from the birth the first drops leave and land a fall later', () => {
    const given = hearer();
    const rows = lateLand(given, 3, 14, 14 + 5 * 60);
    const whole = rainOf(staged(MAP, 0, false))!;
    // The frame after the first one in which the cloud's weather is born is the first staged with the birth heard.
    const birthRow = rows.findIndex((row) => cloudBorn(row.frame, row.share));
    expect(birthRow).toBeGreaterThan(14);
    expect(rows[birthRow].share).toBeLessThan(1);
    rows.forEach((row, n) => {
      const rain = rainOf(row.frame)!, births = birthsOf(row.frame);
      if (n <= birthRow) {
        // Before the birth (and in the one frame staged before the birth was heard): nothing of it.
        expect(rain.values[BORN_VALUE], `frame ${n}`).toBe(whole.values[BORN_VALUE]);
        expect(rain.values[BORN_STOPPED_VALUE], `frame ${n}`).toBe(FALL_HELD_BEATS);
        expect(births.stoppedS, `frame ${n}`).toBeGreaterThanOrEqual(AIR_S);
        expect(veilShare(births), `frame ${n}`).toBe(0);
        expect(inTheAir(row.frame), `frame ${n}`).toBe(0);
        return;
      }
      const sinceBeats = (row.bars - rows[birthRow].bars) * BEATS_PER_BAR;
      if (sinceBeats < FALL_HELD_BEATS - 1e-9) {
        // The fall builds: born as staged, begun at the birth's frame, so no drop older than that is kept.
        expect(rain.values[BORN_VALUE], `frame ${n}`).toBe(whole.values[BORN_VALUE]);
        expect(rain.values[BORN_STOPPED_VALUE], `frame ${n}`).toBeUndefined();
        expect(rain.values[BORN_STARTED_VALUE] as number, `frame ${n}`).toBeCloseTo(sinceBeats, 9);
        expect(births.startedS, `frame ${n}`).toBeCloseTo(sinceBeats * BEAT_S, 9);
        for (const slot of slots) if (slotBorn(slot, 0.3, LOOP_S, births)) expect(slotAgeS(slot, 0.3, LOOP_S)).toBeLessThanOrEqual(births.startedS);
        // A first landing is a fall's time after the birth: before it the veil is short of whole.
        if (births.startedS < AIR_S) expect(veilShare(births), `frame ${n}`).toBeLessThan(1);
      } else {
        // Whole again, object for object as a whole land stages it, and nothing remembered.
        expect(rain, `frame ${n}`).toEqual(whole);
      }
    });
    // The count in the air only grows from the birth to the whole rain: no column appears at once.
    let last = 0;
    rows.slice(birthRow + 1).forEach((row, n) => {
      const now = inTheAir(row.frame);
      expect(now, `frame ${birthRow + 1 + n}`).toBeGreaterThanOrEqual(last);
      expect(now - last, `frame ${birthRow + 1 + n}`).toBeLessThan(WHOLE_IN_THE_AIR * 0.05);
      last = now;
    });
    expect(last).toBe(WHOLE_IN_THE_AIR);
    expect(mapFallHeard()).toEqual(FALL_WHOLE);
  });

  it('A. a tap from a raining Now onto a late land: nothing vanishes in a frame; what is in the air lands, none is born until the birth, then the rain begins with its cloud', () => {
    const given = hearer();
    drawn(given, NOW, 2.9, null);
    expect(mapFallHeard()).toEqual(FALL_WHOLE);
    const rows = lateLand(given, 3, 30, 30 + 5 * 60);
    const whole = rainOf(staged(MAP, 0, false))!;
    // The first frame on the Map is staged before the land has spoken: the rain of the frame before it goes on, whole.
    expect(rainOf(rows[0].frame)).toEqual(whole);
    const birthRow = rows.findIndex((row) => cloudBorn(row.frame, row.share));
    let last = inTheAir(rows[0].frame);
    expect(last).toBe(WHOLE_IN_THE_AIR);
    for (let n = 1; n <= birthRow; n += 1) {
      const rain = rainOf(rows[n].frame)!, births = birthsOf(rows[n].frame);
      // Stopped at the first late word's frame, in true beats: every drop born before it is kept, none after.
      const sinceBeats = Math.min((rows[n].bars - rows[0].bars) * BEATS_PER_BAR, FALL_HELD_BEATS);
      expect(rain.values[BORN_VALUE], `frame ${n}`).toBe(whole.values[BORN_VALUE]);
      expect(rain.values[BORN_STOPPED_VALUE] as number, `frame ${n}`).toBeCloseTo(sinceBeats, 9);
      for (const slot of slots) expect(slotBorn(slot, 0.3, LOOP_S, births), `frame ${n}`).toBe(slotAgeS(slot, 0.3, LOOP_S) >= births.stoppedS);
      // What is in the air only lands: the count falls by a few drops a frame, never at once.
      const now = inTheAir(rows[n].frame);
      expect(now, `frame ${n}`).toBeLessThanOrEqual(last);
      expect(last - now, `frame ${n}`).toBeLessThan(WHOLE_IN_THE_AIR * 0.05);
      last = now;
    }
    // All of it has landed before the birth: nothing falls between.
    expect(last).toBe(0);
    expect(veilShare(birthsOf(rows[birthRow].frame))).toBe(0);
    // From the birth it begins again from its first drops, and is whole a fall's hold later.
    const first = rainOf(rows[birthRow + 1].frame)!;
    expect(first.values[BORN_VALUE]).toBe(whole.values[BORN_VALUE]);
    expect(first.values[BORN_STARTED_VALUE] as number).toBeCloseTo(FRAME_BARS * BEATS_PER_BAR, 9);
    for (const row of rows.slice(birthRow + 1)) {
      const now = inTheAir(row.frame);
      expect(now).toBeGreaterThanOrEqual(last);
      expect(now - last).toBeLessThan(WHOLE_IN_THE_AIR * 0.05);
      last = now;
    }
    expect(rainOf(rows[rows.length - 1].frame)).toEqual(whole);
  });

  it("A through the move itself (the mover's fold of Now and the Map, `stageMove`): the fold shows Now's rain until the land's first late word (both sides say the stop from the frame after), and no frame takes more than a few drops out of the air or puts more than a few in", () => {
    // `waitFrames`: frames from the slab's first frame to the land's rise. 27: the birth comes after the stop
    // (the rain stops, lands and begins again). 0 with a rise begun before the Map (`ahead` frames): the birth is
    // heard while the fold still shows Now's rain, and the rain never stops.
    const run = (waitFrames: number, riseBeganFramesBefore: number): { air: number[]; states: string[]; stoppedSeen: boolean } => {
      hearFall(FALL_UNHEARD);
      const given = hearer();
      const move = screenMove('now', 'map');
      const start = 1, end = moveEndBars(move, start);
      const air: number[] = [], states: string[] = [];
      let slabFrom: number | null = null, cameAt: number | null = null, stoppedSeen = false;
      given.ahead(staged(NOW, start - FRAME_BARS, true));
      for (let n = 0; start + n * FRAME_BARS < end + 2; n += 1) {
        const bars = start + n * FRAME_BARS;
        const state = moveState(move, start, bars);
        const to = staged(MAP, bars, true);
        const frame: WorldFrame = state.done ? to : { ...to, ...stageMove(asStaged(staged(NOW, bars, true)), asStaged(to), state) };
        const slab = frame.objects.some((object) => object.part === 'map-slab');
        if (slab && slabFrom === null) slabFrom = n;
        if (slabFrom !== null && cameAt === null && n >= slabFrom + waitFrames) cameAt = bars - riseBeganFramesBefore * FRAME_BARS;
        air.push(inTheAir(frame));
        states.push(mapFallHeard().is);
        if (typeof rainOf(frame)?.values[BORN_STOPPED_VALUE] === 'number') stoppedSeen = true;
        // Nothing of the fall is ever thinned by its count: the stop and the start are in their beats alone.
        expect(rainOf(frame)!.values[BORN_VALUE], `frame ${n}`).toBe(1);
        if (slab) given.came(cameAt === null ? 0 : cameShare(bars, cameAt, given.comeBars), frame);
        given.ahead(frame);
      }
      return { air, states, stoppedSeen };
    };
    const few = WHOLE_IN_THE_AIR * 0.05;
    const late = run(27, 0);
    expect(late.air[0]).toBe(WHOLE_IN_THE_AIR);
    for (let n = 1; n < late.air.length; n += 1) expect(Math.abs(late.air[n] - late.air[n - 1]), `frame ${n}`).toBeLessThan(few);
    // It stopped (the word was shown), all of it landed, it began again and is whole at the end.
    expect(late.stoppedSeen).toBe(true);
    expect(Math.min(...late.air)).toBe(0);
    expect(late.states).toContain('started');
    expect(late.air[late.air.length - 1]).toBe(WHOLE_IN_THE_AIR);
    expect(mapFallHeard()).toEqual(FALL_WHOLE);
    // The frames between the last drop landed and the birth hold nothing, and the count only falls before and only rises after.
    const empty = late.air.indexOf(0), begun = late.states.indexOf('started');
    for (let n = 1; n <= empty; n += 1) expect(late.air[n], `frame ${n}`).toBeLessThanOrEqual(late.air[n - 1]);
    for (let n = empty + 1; n < late.air.length; n += 1) expect(late.air[n], `frame ${n}`).toBeGreaterThanOrEqual(late.air[n - 1]);
    expect(begun).toBeGreaterThan(empty);
    // A land whose cloud's weather is born before the words change hands: the rain of Now goes on and never stops.
    const soon = run(0, 100);
    expect(soon.stoppedSeen).toBe(false);
    for (const count of soon.air) expect(count).toBe(WHOLE_IN_THE_AIR);
    expect(mapFallHeard()).toEqual(FALL_WHOLE);
  });

  it("the birth is the cloud's own: the fall begins in the frame after the first in which `ridingAt` says the cloud's weather is born, on every layout", () => {
    for (const size of SIZES) {
      hearFall(FALL_UNHEARD);
      const given = hearer();
      let before: boolean | null = null;
      for (let n = 0; n < 200; n += 1) {
        const bars = 5 + n * FRAME_BARS, share = cameShare(bars, 5 + 10 * FRAME_BARS, given.comeBars), land = n < 10 ? 0 : share;
        const frame = staged(MAP, bars, true, size);
        const begun = rainOf(frame)!.values[BORN_STOPPED_VALUE] === undefined;
        if (before !== null) expect(begun, `${size} frame ${n}`).toBe(before);
        given.came(land, frame);
        given.ahead(frame);
        before = cloudBorn(frame, land);
        expect(before).toBe(land >= 1 || ridersForm(land).weatherBorn);
      }
      expect(before).toBe(true);
    }
  });

  it('C. a whole land: the hearer holds nothing and every frame is as staged, live and in capture', () => {
    const given = hearer();
    drawn(given, NOW, 0, null);
    for (let n = 0; n < 240; n += 1) {
      const frame = drawn(given, MAP, 1 + n * FRAME_BARS, 1);
      expect(mapFallHeard()).toEqual(FALL_WHOLE);
      expect(frame.objects).toEqual(staged(MAP, 1 + n * FRAME_BARS, false).objects.map((object) => ({ ...object })));
    }
    // A capture page, a judged still and the film: as staged whatever the hearer holds.
    const states: FallHeard[] = [FALL_UNHEARD, FALL_WHOLE, FALL_NONE, { is: 'stopped', atBars: 1 }, { is: 'started', atBars: 1 }];
    for (const size of SIZES) {
      hearFall(FALL_WHOLE);
      const still = JSON.stringify(staged(MAP, 1.1, false, size));
      for (const state of states) { hearFall(state); expect(JSON.stringify(staged(MAP, 1.1, false, size)), `${size} ${state.is}`).toBe(still); }
    }
  });

  it('a kind with no fall and another layer are as staged whatever the hearer holds (another screen says the held moment too: the way back, tests/stage-way-back.test.ts)', () => {
    for (const state of [FALL_NONE, { is: 'stopped', atBars: 1 }, { is: 'started', atBars: 1 }] as FallHeard[]) {
      for (const address of [`/map?kind=${DRY}`, `/map?layer=temperature&kind=${RAINS}`]) {
        hearFall(FALL_WHOLE);
        const whole = JSON.stringify(staged(address, 1.1, true));
        hearFall(state);
        expect(JSON.stringify(staged(address, 1.1, true)), `${address} ${state.is}`).toBe(whole);
      }
    }
  });

  it('the first late word\'s moment is dropped when its use is past, when the Map is left for a screen with nothing falling, and when a frame\'s bars are under it', () => {
    const late = (): Hearer => { hearFall(FALL_UNHEARD); const given = hearer(); drawn(given, NOW, 2.9, null); drawn(given, MAP, 3, 0); return given; };
    // Kept while it is used.
    let given = late();
    expect(mapFallHeard()).toEqual({ is: 'stopped', atBars: 3 });
    drawn(given, MAP, 3 + (FALL_HELD_BEATS - 0.01) / BEATS_PER_BAR, 0);
    expect(mapFallHeard()).toEqual({ is: 'stopped', atBars: 3 });
    // Its use is past: the hold after it.
    drawn(given, MAP, 3 + FALL_HELD_BEATS / BEATS_PER_BAR, 0);
    expect(mapFallHeard()).toEqual(FALL_NONE);
    // The Map is left: a frame with no slab. With a fall in it the stop goes on until its drops have landed (the way back,
    // tests/stage-way-back.test.ts); with none it is dropped.
    given = late();
    drawn(given, NOW, 3.01, null);
    expect(mapFallHeard()).toEqual({ is: 'stopped', atBars: 3 });
    given = late();
    drawn(given, `/?kind=${DRY}`, 3.01, null);
    expect(mapFallHeard()).toEqual(FALL_UNHEARD);
    // A frame under it (a seek back, or the bars begun again): nothing stale is left.
    given = late();
    drawn(given, MAP, 2.5, 0);
    expect(mapFallHeard()).toEqual(FALL_NONE);
    given = late();
    drawn(given, MAP, 2.5, 1);
    expect(mapFallHeard()).toEqual(FALL_WHOLE);
  });

  it('the birth\'s moment is dropped when its use is past, when the Map is left for a screen with nothing falling, and when a frame\'s bars are under it', () => {
    const born = (): Hearer => { hearFall(FALL_UNHEARD); const given = hearer(); drawn(given, MAP, 3, 0); drawn(given, MAP, 4, 0.9); return given; };
    let given = born();
    expect(mapFallHeard()).toEqual({ is: 'started', atBars: 4 });
    drawn(given, MAP, 4 + (FALL_HELD_BEATS - 0.01) / BEATS_PER_BAR, 1);
    expect(mapFallHeard()).toEqual({ is: 'started', atBars: 4 });
    drawn(given, MAP, 4 + FALL_HELD_BEATS / BEATS_PER_BAR, 1);
    expect(mapFallHeard()).toEqual(FALL_WHOLE);
    // Left for a screen with a fall in it, the start goes on until the fall is whole (the way back).
    given = born();
    drawn(given, NOW, 4.01, null);
    expect(mapFallHeard()).toEqual({ is: 'started', atBars: 4 });
    given = born();
    drawn(given, `/?kind=${DRY}`, 4.01, null);
    expect(mapFallHeard()).toEqual(FALL_UNHEARD);
    given = born();
    drawn(given, MAP, 3.5, 1);
    expect(mapFallHeard()).toEqual(FALL_WHOLE);
    given = born();
    drawn(given, MAP, 3.5, 0.2);
    expect(mapFallHeard()).toEqual(FALL_NONE);
  });

  it('a stale moment draws no rain of its own: a frame staged under it is stopped or begun at no beats, never at beats under none', () => {
    hearFall({ is: 'stopped', atBars: 4 });
    expect(rainOf(staged(MAP, 3, true))!.values[BORN_STOPPED_VALUE]).toBe(0);
    hearFall({ is: 'started', atBars: 4 });
    expect(rainOf(staged(MAP, 3, true))!.values[BORN_STARTED_VALUE]).toBe(0);
  });

  it('a stop and a start never ride one object: a start is heard no sooner than the hold after the stop, and the fall begins no later than half a beat after its cloud\'s weather is born', () => {
    // The lowest share at which the riders' weather is born, by their own form, times the rise's beats.
    let birthShare = 1;
    for (let share = 1; share >= 0; share -= 1 / 4096) if (ridersForm(share).weatherBorn) birthShare = share;
    expect(birthShare).toBeLessThan(1);
    // The riders' weather may be born before the old drops have landed (the lead's word, Dec 9, 2026): the new fall then waits, and
    // no longer than this.
    expect(FALL_HELD_BEATS - birthShare * LATE_OBJECTS_BEATS).toBeLessThanOrEqual(FALL_AFTER_BIRTH_MOST_BEATS);
    // A birth heard sooner than the hold: the stop stands until its drops have landed, and the start is heard at the hold's end.
    const stopped: FallHeard = { is: 'stopped', atBars: 3 };
    expect(fallHeardNext(stopped, { share: 0.9, born: true, bars: 3 + (FALL_HELD_BEATS - 0.01) / BEATS_PER_BAR })).toEqual(stopped);
    expect(fallHeardNext(stopped, { share: 0.9, born: true, bars: 3 + FALL_HELD_BEATS / BEATS_PER_BAR })).toEqual({ is: 'started', atBars: 3 + FALL_HELD_BEATS / BEATS_PER_BAR });
    // No object of any frame above carried both words.
    hearFall(FALL_UNHEARD);
    const given = hearer();
    drawn(given, NOW, 2.9, null);
    for (const row of lateLand(given, 3, 30, 30 + 5 * 60)) {
      const rain = rainOf(row.frame)!;
      expect(rain.values[BORN_STOPPED_VALUE] !== undefined && rain.values[BORN_STARTED_VALUE] !== undefined).toBe(false);
    }
  });

  it('under reduced motion the land is there at once when it comes: nothing falls while it is read, and the rain begins from its first drops', () => {
    const given = hearer();
    const reduced = { reducedMotion: true };
    for (let n = 0; n < 20; n += 1) expect(inTheAir(drawn(given, MAP, 3 + n * FRAME_BARS, 0, reduced))).toBe(0);
    expect(given.comeBars).toBe(0);
    drawn(given, MAP, 3 + 20 * FRAME_BARS, cameShare(3 + 20 * FRAME_BARS, 3 + 20 * FRAME_BARS, given.comeBars), reduced);
    expect(mapFallHeard()).toEqual({ is: 'started', atBars: 3 + 20 * FRAME_BARS });
    const next = drawn(given, MAP, 3 + 21 * FRAME_BARS, 1, reduced);
    expect(rainOf(next)!.values[BORN_STARTED_VALUE] as number).toBeCloseTo(FRAME_BARS * BEATS_PER_BAR, 9);
  });
});
