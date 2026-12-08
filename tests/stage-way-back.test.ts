// THE WAY BACK (kit/sheets/stage.md, fault 146's LEFT (0) and (b); the lead's order of Dec 6, 2026, 7:56 PM MT; kit/spec/MOTION.md
// 9.2: "Nothing in the air is removed"). THE RULE, one line: while the Map's hearer holds a moment of the fall (a stop, none
// born, or a start), every screen's stage says that same word on the world's falls, so a fold of the Map and another screen
// has it on both sides, no word changes hands, and a fall never comes whole in one frame.
// Every frame here is a real frame (`stageFrame`), folded by the mover's own `stageMove` and heard by the stage's own hearer.
import { beforeEach, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { BEATS_PER_BAR } from '../src/core/settings';
import { moveEndBars, moveState, screenMove } from '../src/motion/moves';
import { stageMove } from '../src/motion/stageMove';
import { stageFrame } from '../src/scenes';
import type { SceneInput, Staged } from '../src/scenes/contract';
import { FALL_NONE, FALL_UNHEARD, FALL_WHOLE, hearFall, type FallHeard } from '../src/scenes/map/fall';
import { mapFallHeard, mapLandGiven } from '../src/scenes/map/land';
import { BORN_STARTED_VALUE, BORN_STOPPED_VALUE, BORN_VALUE, FALL_HELD_BEATS, FIRST_PLACE_AT } from '../src/scenes/settings';
import { GLASS } from '../src/world/glass/settings';
import { cameShare } from '../src/world/land/index';
import { MOTION } from '../src/world/shared/motion';
import { rainBirths, slotAgeS, slotBorn } from '../src/world/weather/births';
import { RAIN } from '../src/world/weather/settings';
import { buildSlots } from '../src/world/weather/slots';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const RAINS = 'rainbow', DRY = 'sunny';
const MAP = `/map?kind=${RAINS}`, NOW = `/?kind=${RAINS}`;
// A live frame's step: a sixtieth of a second, in bars (a beat is the config's second).
const BEAT_S = config.motion.liveBeatSeconds;
const FRAME_BARS = 1 / 60 / BEAT_S / BEATS_PER_BAR;
const LOOP_S = MOTION.loopBars * MOTION.beatsPerBar * BEAT_S;
const AIR_S = RAIN.births.airShownS;
const slots = buildSlots(7, 400, [[0, 0.4, 0, 0.3]], GLASS.smoothK, RAIN, 9.81, 0.5).list;
/** The share of the whole fall one frame may take out of the air or put into it. */
const FEW_SHARE = 0.05;

const staged = (address: string, bars: number, live: boolean, more: Partial<SceneInput> = {}): WorldFrame => {
  const parsed = parseAddress(address, config);
  return stageFrame({
    address: parsed,
    format: { layout: 'desktop', width: config.sizes.desktop.width, height: config.sizes.desktop.height, pixelRatio: 1, tier: live ? 'high' : 'final', capture: !live, diagnostic: null },
    motionBars: bars,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values: null,
    config,
    ...more,
  });
};
const rainOf = (frame: WorldFrame): WorldObject | undefined => frame.objects.find((object) => object.id === 'world.rain');
/** The drops of the list in the air on a frame (younger than the longest fall) that the frame's births keep, over the loop. */
const inTheAir = (frame: WorldFrame): number => {
  const births = rainBirths(rainOf(frame), { loopSeconds: LOOP_S });
  let kept = 0;
  for (let loop = 0; loop < 1; loop += 1 / 16) for (const slot of slots) if (slotAgeS(slot, loop, LOOP_S) < AIR_S && slotBorn(slot, loop, LOOP_S, births)) kept += 1;
  return kept;
};
const WHOLE_IN_THE_AIR = inTheAir(staged(MAP, 0, false));
const asStaged = (frame: WorldFrame): Staged => ({ camera: frame.camera, air: frame.air, objects: [...frame.objects] });
const hearer = () => mapLandGiven(config, { file: async () => { throw new Error('no file is read here'); }, shipped: async () => null });
const hasSlab = (frame: WorldFrame): boolean => frame.objects.some((object) => object.part === 'map-slab');

/**
 * The Map opened alone on a late land, then left for Now by the mover's own move. `leaveAfterFrames`: frames on the Map before
 * the move begins; `waitFrames`: frames from the Map's first to the land's rise (the rise takes the hearer's own `comeBars`).
 * Each row: the drops in the air, what the hearer held when the frame was staged, and the frame's rain.
 */
const wayBack = (leaveAfterFrames: number, waitFrames: number): { air: number[]; states: string[]; rains: (WorldObject | undefined)[]; moveFrom: number; slabGone: number } => {
  hearFall(FALL_UNHEARD);
  const given = hearer();
  const move = screenMove('map', 'now');
  const from = 3, cameAt = from + waitFrames * FRAME_BARS;
  const start = from + leaveAfterFrames * FRAME_BARS, end = moveEndBars(move, start);
  const air: number[] = [], states: string[] = [], rains: (WorldObject | undefined)[] = [];
  let slabGone = -1;
  for (let n = 0; from + n * FRAME_BARS < end + 4 * FALL_HELD_BEATS / BEATS_PER_BAR; n += 1) {
    const bars = from + n * FRAME_BARS;
    states.push(mapFallHeard().is);
    let frame: WorldFrame;
    if (n < leaveAfterFrames) frame = staged(MAP, bars, true);
    else {
      const state = moveState(move, start, bars);
      const to = staged(NOW, bars, true);
      frame = state.done ? to : { ...to, ...stageMove(asStaged(staged(MAP, bars, true)), asStaged(to), state) };
    }
    air.push(inTheAir(frame));
    rains.push(rainOf(frame));
    // The land speaks in every frame that holds its slab, and every frame is drawn.
    if (hasSlab(frame)) given.came(n < waitFrames ? 0 : cameShare(bars, cameAt, given.comeBars), frame);
    else if (slabGone < 0) slabGone = n;
    given.ahead(frame);
  }
  return { air, states, rains, moveFrom: leaveAfterFrames, slabGone };
};

beforeEach(() => hearFall(FALL_UNHEARD));

describe('the way back: leaving the Map for Now while the fall is not whole', () => {
  it('the Map left with nothing born yet (the land not risen): no frame puts more than a few drops in the air, Now\'s rain begins from its first drops and is whole a hold later', () => {
    // The land would rise only after the move is over: on the Map nothing falls at all.
    const run = wayBack(20, 100000);
    for (let n = 0; n <= run.moveFrom; n += 1) expect(run.air[n], `frame ${n}`).toBe(0);
    for (let n = 1; n < run.air.length; n += 1) {
      expect(run.air[n], `frame ${n}`).toBeGreaterThanOrEqual(run.air[n - 1]);
      expect(run.air[n] - run.air[n - 1], `frame ${n}`).toBeLessThan(WHOLE_IN_THE_AIR * FEW_SHARE);
    }
    // Nothing falls while the slab is in the frames (the cloud of the Map was never born): the fall begins in the frame after
    // the first with no slab, from its first drops, as the Map's own birth begins it.
    expect(run.slabGone).toBeGreaterThan(run.moveFrom);
    for (let n = 0; n <= run.slabGone; n += 1) expect(run.air[n], `frame ${n}`).toBe(0);
    expect(run.states[run.slabGone]).toBe('none');
    expect(run.states[run.slabGone + 1]).toBe('started');
    expect(run.rains[run.slabGone]!.values[BORN_STOPPED_VALUE]).toBe(FALL_HELD_BEATS);
    expect(run.rains[run.slabGone + 1]!.values[BORN_STARTED_VALUE] as number).toBeCloseTo(FRAME_BARS * BEATS_PER_BAR, 9);
    expect(run.rains[run.slabGone + 1]!.values[BORN_STOPPED_VALUE]).toBeUndefined();
    expect(run.air[run.air.length - 1]).toBe(WHOLE_IN_THE_AIR);
    expect(run.rains[run.rains.length - 1]).toEqual(rainOf(staged(NOW, 9, false)));
    expect(mapFallHeard()).toEqual(FALL_WHOLE);
    // The count is in the beats alone, never in `born`.
    for (const rain of run.rains) expect(rain!.values[BORN_VALUE]).toBe(1);
  });

  it('the Map left inside the land\'s rise, before and after the birth: no frame takes more than a few drops out of the air or puts more than a few in', () => {
    for (const [leave, wait] of [[40, 10], [70, 10], [100, 10], [130, 10], [12, 0], [3, 0]] as const) {
      const run = wayBack(leave, wait);
      for (let n = 1; n < run.air.length; n += 1) expect(Math.abs(run.air[n] - run.air[n - 1]), `left after ${leave}, frame ${n}`).toBeLessThan(WHOLE_IN_THE_AIR * FEW_SHARE);
      expect(run.air[run.air.length - 1], `left after ${leave}`).toBe(WHOLE_IN_THE_AIR);
      expect(mapFallHeard(), `left after ${leave}`).toEqual(FALL_WHOLE);
    }
  });

  it('the word is on both sides of the fold: in every frame of the move with the slab in it the Map\'s staging and Now\'s carry the same stop or the same start', () => {
    for (const state of [FALL_NONE, { is: 'stopped', atBars: 2.95 }, { is: 'started', atBars: 2.95 }] as FallHeard[]) {
      hearFall(state);
      const map = rainOf(staged(MAP, 3, true))!, now = rainOf(staged(NOW, 3, true))!, storm = rainOf(staged(`/storm?kind=${RAINS}`, 3, true))!;
      const word = state.is === 'started' ? BORN_STARTED_VALUE : BORN_STOPPED_VALUE;
      expect(typeof map.values[word], state.is).toBe('number');
      expect(now.values[word], state.is).toBe(map.values[word]);
      expect(storm.values[word], state.is).toBe(map.values[word]);
      expect(now.values[BORN_VALUE], state.is).toBe(1);
    }
  });

  it('nothing heard and a whole fall say nothing off the Map: a first frame on Now rains whole, live and in capture, and capture is as staged whatever is held', () => {
    const whole = JSON.stringify(staged(NOW, 3, false));
    for (const state of [FALL_UNHEARD, FALL_WHOLE] as FallHeard[]) {
      hearFall(state);
      expect(inTheAir(staged(NOW, 3, true)), state.is).toBe(WHOLE_IN_THE_AIR);
      expect(rainOf(staged(NOW, 3, true)), state.is).toEqual(rainOf(staged(NOW, 3, false)));
    }
    for (const state of [FALL_NONE, { is: 'stopped', atBars: 2.95 }, { is: 'started', atBars: 2.95 }] as FallHeard[]) {
      hearFall(state);
      expect(JSON.stringify(staged(NOW, 3, false)), state.is).toBe(whole);
      expect(JSON.stringify(staged(MAP, 3, false)), state.is).toBe(JSON.stringify((hearFall(FALL_WHOLE), staged(MAP, 3, false))));
    }
  });

  it('a moment left behind ends: on a screen with nothing falling it is dropped at once, and under a frame whose bars are below it the fall is whole', () => {
    const left = (state: FallHeard, address: string, bars: number): FallHeard => { hearFall(state); hearer().ahead(staged(address, bars, true)); return mapFallHeard(); };
    for (const state of [FALL_NONE, { is: 'stopped', atBars: 3 }, { is: 'started', atBars: 3 }] as FallHeard[]) expect(left(state, `/?kind=${DRY}`, 3.01), state.is).toEqual(FALL_UNHEARD);
    expect(left({ is: 'stopped', atBars: 3 }, NOW, 2.5)).toEqual(FALL_WHOLE);
    expect(left({ is: 'started', atBars: 3 }, NOW, 2.5)).toEqual(FALL_WHOLE);
    // In use it goes on: a stop until its drops have landed, then the start; a start until the fall is whole.
    expect(left({ is: 'stopped', atBars: 3 }, NOW, 3.01)).toEqual({ is: 'stopped', atBars: 3 });
    expect(left({ is: 'stopped', atBars: 3 }, NOW, 3 + FALL_HELD_BEATS / BEATS_PER_BAR)).toEqual({ is: 'started', atBars: 3 + FALL_HELD_BEATS / BEATS_PER_BAR });
    expect(left(FALL_NONE, NOW, 3.01)).toEqual({ is: 'started', atBars: 3.01 });
    expect(left({ is: 'started', atBars: 3 }, NOW, 3.01)).toEqual({ is: 'started', atBars: 3 });
    expect(left({ is: 'started', atBars: 3 }, NOW, 3 + FALL_HELD_BEATS / BEATS_PER_BAR)).toEqual(FALL_WHOLE);
  });
});

describe('the later of two beginnings: the mover\'s start of a weather and the birth of the Map\'s cloud on one fall', () => {
  const MOVER_BEATS = 0.8;
  const startedBy = (state: FallHeard, address: string): WorldObject => { hearFall(state); return rainOf(staged(address, 3, true, { weatherStartedBeats: MOVER_BEATS }))!; };
  it('a whole fall begins by the mover\'s word, as before', () => {
    for (const address of [MAP, NOW]) expect(startedBy(FALL_WHOLE, address).values[BORN_STARTED_VALUE], address).toBe(MOVER_BEATS);
    expect(startedBy(FALL_UNHEARD, NOW).values[BORN_STARTED_VALUE]).toBe(MOVER_BEATS);
  });
  it('a birth after the mover\'s start stands, and a birth before it gives way to the mover\'s', () => {
    const later = 3 - (MOVER_BEATS / 2) / BEATS_PER_BAR, sooner = 3 - 1 / BEATS_PER_BAR;
    for (const address of [MAP, NOW]) {
      expect(startedBy({ is: 'started', atBars: later }, address).values[BORN_STARTED_VALUE] as number, address).toBeCloseTo(MOVER_BEATS / 2, 9);
      expect(startedBy({ is: 'started', atBars: sooner }, address).values[BORN_STARTED_VALUE], address).toBe(MOVER_BEATS);
    }
  });
  it('a fall the birth holds stopped does not begin by the mover\'s word: the stop stands alone', () => {
    for (const state of [FALL_NONE, { is: 'stopped', atBars: 2.95 }] as FallHeard[]) {
      for (const address of [MAP, NOW]) {
        const rain = startedBy(state, address);
        expect(typeof rain.values[BORN_STOPPED_VALUE], `${address} ${state.is}`).toBe('number');
        expect(rain.values[BORN_STARTED_VALUE], `${address} ${state.is}`).toBeUndefined();
      }
    }
    // Nothing heard on the Map holds the fall back too (the land's first word decides).
    expect(startedBy(FALL_UNHEARD, MAP).values[BORN_STARTED_VALUE]).toBeUndefined();
  });
});
