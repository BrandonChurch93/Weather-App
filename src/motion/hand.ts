// 9. The hours' hand between frames (kit/spec/MOTION.md, 9.5), the Map's time
// bar while it plays (8.2) and the portfolio loop as a ring (kit/01-BRIEF.md,
// The card). Pure state: each function takes the state and a motion time and
// gives the next state or what the frame reads of it. Nothing here keeps time
// of its own.

import { loadConfig } from '../core/config';
import type { MotionBars } from '../core/time';
import { barsOfBeats, beatsOfBars, timeBarStep, type Beats } from './clock';
import { between, hourMove, moveState, reducedMove, MOVES } from './moves';
import { hoursAfterRelease, hoursRelease, hoursShown, skyHourToward, staysVapour, type HoursRelease } from './touch';
import { LOOP_HOLD_BARS, MAP_HOLD_BEATS, MAP_STEPS, SKY_HOURS_PER_BEAT } from './settings';

// ------------------------------------------------------------------ the hand

/** The hand of the hours between frames. Hours are counted on one line from the time now (`nowHour`) to the last hour the ring carries. */
export interface Hand {
  nowHour: number;
  lastHour: number;
  /** The time shown and the sky's hour, as they stood at `atBars`. */
  shownHour: number;
  skyHour: number;
  atBars: MotionBars;
  dragging: boolean;
  /** The finger's speed at the last drag, hours per beat. */
  hoursPerBeat: number;
  /** The motion time of the last touch. Null: the hand rests at now and was not touched. */
  lastTouchBars: MotionBars | null;
  /** Settling after the finger let go. */
  release: HoursRelease | null;
  /** The way back to now: the hour-to-hour move, from this hour, started at this motion time. */
  back: { fromHour: number; startBars: MotionBars } | null;
  reducedMotion: boolean;
}

/** The hand at rest on the time now. */
export function handAt(nowHour: number, lastHour: number, atBars: MotionBars, reducedMotion = false): Hand {
  return { nowHour, lastHour, shownHour: nowHour, skyHour: nowHour, atBars, dragging: false, hoursPerBeat: 0, lastTouchBars: null, release: null, back: null, reducedMotion };
}

const backMove = (hand: Hand, fromHour: number) => {
  const move = hourMove(fromHour - hand.nowHour);
  return hand.reducedMotion ? reducedMove(move) : move;
};

/** The hand carried to `bars`, with no return started on the way. */
function carried(hand: Hand, bars: MotionBars): Hand {
  if (bars <= hand.atBars) return hand;
  let next = { ...hand };
  if (next.release) {
    next.shownHour = hoursAfterRelease(next.release, bars);
    if (bars >= next.release.endBars) {
      next.shownHour = next.release.toHour;
      next.release = null;
      // Settled on the time now: the hand rests, as if never touched.
      if (next.shownHour === next.nowHour) next.lastTouchBars = null;
    }
  } else if (next.back) {
    const state = moveState(backMove(next, next.back.fromHour), next.back.startBars, bars);
    // Reduced motion: a 1-beat fade, and the hour changes hands at its half.
    const place = next.reducedMotion ? (state.share >= 0.5 ? 1 : 0) : state.travels.find((one) => one.name === 'sky')?.place ?? state.place;
    next.shownHour = state.done ? next.nowHour : between(next.back.fromHour, next.nowHour, place);
    if (state.done) {
      next.back = null;
      next.lastTouchBars = null;
    }
  }
  // The sky follows the time shown, never faster than 4 hours per beat (the planner's ruling of 9.5).
  next.skyHour = skyHourToward(next.skyHour, next.shownHour, beatsOfBars(bars - next.atBars));
  next.atBars = bars;
  return next;
}

/** The hand at `nowBars`. With the hours turned and no touch for `motion.hourHoldBars` bars, the way back to now starts on that bar. */
export function handAdvance(hand: Hand, nowBars: MotionBars): Hand {
  if (nowBars <= hand.atBars) return hand;
  let next = hand;
  if (!next.dragging && !next.back && next.lastTouchBars !== null) {
    const due = next.lastTouchBars + loadConfig().motion.hourHoldBars;
    if (nowBars >= due) {
      next = carried(next, due);
      if (next.lastTouchBars !== null && next.shownHour !== next.nowHour) next = { ...next, release: null, back: { fromHour: next.shownHour, startBars: Math.max(due, next.atBars) } };
      else next = { ...next, lastTouchBars: null };
    }
  }
  return carried(next, nowBars);
}

/** The finger on the ring's band: the time shown follows it one for one, never into the past and never beyond the last hour. */
export function handDrag(hand: Hand, fingerHour: number, nowBars: MotionBars): Hand {
  const at = handAdvance(hand, nowBars);
  const shownHour = hoursShown({ nowHour: at.nowHour, lastHour: at.lastHour, fingerHour });
  const beats: Beats = at.dragging && at.lastTouchBars !== null ? beatsOfBars(nowBars - at.lastTouchBars) : 0;
  return { ...at, dragging: true, release: null, back: null, shownHour, hoursPerBeat: beats > 0 ? (shownHour - at.shownHour) / beats : at.hoursPerBeat, lastTouchBars: nowBars };
}

/** Letting go: the point settles on the nearest whole hour, or on the time now when that is nearer, with `spring`, landing on the next beat. */
export function handLetGo(hand: Hand, nowBars: MotionBars): Hand {
  const at = handAdvance(hand, nowBars);
  if (!at.dragging) return at;
  return { ...at, dragging: false, hoursPerBeat: 0, lastTouchBars: nowBars, release: hoursRelease(at.shownHour, at.nowHour, at.lastHour, nowBars) };
}

/** The way back to now, asked for: a tap on the word NOW, a change of place or of screen. It starts on the frame it is asked. */
export function handToNow(hand: Hand, nowBars: MotionBars): Hand {
  const at = handAdvance(hand, nowBars);
  if (at.back) return at;
  if (at.shownHour === at.nowHour) return { ...at, dragging: false, release: null, lastTouchBars: null, hoursPerBeat: 0 };
  return { ...at, dragging: false, release: null, hoursPerBeat: 0, back: { fromHour: at.shownHour, startBars: nowBars } };
}

export interface HandRead {
  /** The time shown: where the point of light stands. */
  shownHour: number;
  /** The hour the world is drawn at (the sun, the moon, the sky and its light). */
  skyHour: number;
  /** Hours the sky is from the time now: what the frame adds to its world time. */
  skyHoursFromNow: number;
  atNow: boolean;
  settling: boolean;
  returning: boolean;
  /** While the finger moves faster than 2 hours per beat the sculpture stays as vapour. */
  vapour: boolean;
}

/**
 * The hours as the film turns them (kit/spec/FILM.md, the cues `hand:turn`
 * and `hand:now`): the thumb drags from `fromBars`, lets go so that the point
 * lands `hours` on from now on the cue `landBars`, and from `backBars` (null:
 * never) the hour-to-hour move brings the time shown back to now.
 */
export interface HandScript { fromBars: MotionBars; landBars: MotionBars; hours: number; backBars: MotionBars | null; nowHour: number }
/** The scripted hand at `nowBars`: a function of the script and the time alone. The sky keeps its limit of 4 hours per beat. */
export function handScripted(script: HandScript, nowBars: MotionBars): HandRead {
  const limit = (offset: number, sinceBars: MotionBars): number => Math.sign(offset) * Math.min(Math.abs(offset), SKY_HOURS_PER_BEAT * Math.max(0, beatsOfBars(sinceBars)));
  const span = script.landBars - script.fromBars;
  const dragged = span <= 0 ? (nowBars >= script.landBars ? 1 : 0) : Math.min(1, Math.max(0, (nowBars - script.fromBars) / span));
  let shown = script.hours * dragged;
  let sky = limit(shown, nowBars - script.fromBars);
  let returning = false;
  if (script.backBars !== null && nowBars >= script.backBars) {
    const back = moveState(hourMove(script.hours), script.backBars, nowBars, { film: true });
    const skyAtBack = limit(script.hours, script.backBars - script.fromBars);
    shown = between(script.hours, 0, back.place);
    sky = between(skyAtBack, 0, back.place);
    returning = !back.done;
  }
  const dragging = nowBars >= script.fromBars && nowBars < script.landBars;
  return {
    shownHour: script.nowHour + shown, skyHour: script.nowHour + sky, skyHoursFromNow: sky, atNow: shown === 0,
    settling: false, returning, vapour: dragging && span > 0 && staysVapour(Math.abs(script.hours) / beatsOfBars(span)),
  };
}

/**
 * The hours held ahead by the address (capture's `ahead=<hours>`, src/app/address.ts):
 * the point of light and the sky both stand `hoursAhead` on from now, at rest.
 */
export function handHeld(nowHour: number, hoursAhead: number): HandRead {
  return { shownHour: nowHour + hoursAhead, skyHour: nowHour + hoursAhead, skyHoursFromNow: hoursAhead, atNow: hoursAhead === 0, settling: false, returning: false, vapour: false };
}

/** The Map's time bar held ahead by the address: the knob stands `hoursAhead` from NOW, at rest. */
export function timeBarHeld(hoursAhead: number): TimeBarRead {
  return { hoursFromNow: hoursAhead, hourLit: Math.floor(hoursAhead), playing: false };
}

/** What a frame reads of the hand at `nowBars`. */
export function handRead(hand: Hand, nowBars: MotionBars): HandRead {
  const at = handAdvance(hand, nowBars);
  return {
    shownHour: at.shownHour,
    skyHour: at.skyHour,
    skyHoursFromNow: at.skyHour - at.nowHour,
    atNow: at.shownHour === at.nowHour && at.skyHour === at.nowHour && !at.dragging,
    settling: at.release !== null,
    returning: at.back !== null,
    vapour: at.dragging && staysVapour(at.hoursPerBeat),
  };
}

// ------------------------------------------------------------- the time bar

/** One play of the Map's time bar (8.2): 24 hours out at 1 hour per beat, 2 beats held, back at 4 hours per beat: 8 bars. The fallback of 9.5 halved: 10 bars. */
export function timeBarPlayBeats(fallback = false): Beats {
  const hoursPerBeat = fallback ? SKY_HOURS_PER_BEAT / 2 : SKY_HOURS_PER_BEAT;
  return MAP_STEPS + MAP_HOLD_BEATS + MAP_STEPS / hoursPerBeat + (fallback ? MAP_HOLD_BEATS : 0);
}

/** Play pressed at `pressedAtBars`: the knob leaves NOW on the next beat, so every hour label lights on a beat. */
export function timeBarPlay(pressedAtBars: MotionBars): MotionBars {
  return barsOfBeats(Math.ceil(beatsOfBars(pressedAtBars) - 1e-9));
}

export interface TimeBarRead {
  /** Hours the knob stands from NOW: what the frame adds to its world time on the Map. */
  hoursFromNow: number;
  /** The last hour label the knob has passed on the way out. */
  hourLit: number;
  playing: boolean;
}

/** The time bar at `nowBars`. `playedAtBars` null: at rest on NOW. Reduced motion: the knob steps one hour per beat. */
export function timeBarAt(playedAtBars: MotionBars | null, nowBars: MotionBars, options: { fallback?: boolean; reducedMotion?: boolean } = {}): TimeBarRead {
  if (playedAtBars === null) return { hoursFromNow: 0, hourLit: 0, playing: false };
  const beats = beatsOfBars(nowBars - playedAtBars);
  if (beats < 0 || beats >= timeBarPlayBeats(options.fallback)) return { hoursFromNow: 0, hourLit: 0, playing: false };
  const hours = timeBarStep(beats, options.fallback);
  return { hoursFromNow: options.reducedMotion ? Math.floor(hours + 1e-9) : hours, hourLit: Math.floor(hours + 1e-9), playing: true };
}

// ---------------------------------------------------------- the portfolio loop

export interface LoopFrame {
  /** The frame within the ring, 0 to `frames` - 1. */
  frame: number;
  frames: number;
  /** Motion time, bars from the ring's start: 0 up to the loop's bars, never the loop's bars itself. */
  motionBars: MotionBars;
  /** True in a kind's hold; false while it changes to the next. */
  holding: boolean;
  /** For the recorder: the real seconds from the ring's start to this frame, the frames in a second and the real seconds one bar of the loop lasts (`loop.barSeconds`). */
  seconds: number;
  fps: number;
  barSeconds: number;
  /** The move this frame is an instant of, as `setMove` takes it. In a hold it is the change that brought the kind, past its end. */
  move: { from: string; to: string; startedAtBars: MotionBars; lengthBeats: Beats };
}

/** The keys of `loop` in config/showcase.json that the ring reads. */
interface LoopConfig { kinds: string[]; barSeconds: number; seconds: number; fps: number }
const loopConfig = (): LoopConfig => loadConfig().loop as LoopConfig;

/** The frames of one turn of the loop. */
export function loopFrames(): number {
  const loop = loopConfig();
  return Math.round(loop.seconds * loop.fps);
}

/**
 * The portfolio loop, drawn as a ring (The card): frame n and frame n plus
 * the loop's frame count are the same call. Each kind of `loop.kinds` has an
 * equal share of the loop's bars: it holds for 1 bar, then changes to the
 * next by the kind-to-kind move over the rest; the last lands on the first.
 */
export function loopAt(frame: number, size = 'desktop'): LoopFrame {
  const loop = loopConfig();
  const frames = loopFrames();
  const within = ((Math.round(frame) % frames) + frames) % frames;
  const kinds = loop.kinds;
  const bars = loop.seconds / loop.barSeconds;
  const each = bars / kinds.length;
  const motionBars = within / (loop.fps * loop.barSeconds);
  const index = Math.min(kinds.length - 1, Math.floor(motionBars / each));
  const holding = motionBars - index * each < LOOP_HOLD_BARS;
  const address = (kind: string) => `/now?kind=${kind}&size=${size}`;
  const lengthBeats = Math.max(MOVES['kind-to-kind'].lengthBeats, beatsOfBars(each - LOOP_HOLD_BARS));
  const before = kinds[(index + kinds.length - 1) % kinds.length];
  const after = kinds[(index + 1) % kinds.length];
  return {
    frame: within, frames, motionBars, holding, seconds: within / loop.fps, fps: loop.fps, barSeconds: loop.barSeconds,
    move: holding
      ? { from: address(before), to: address(kinds[index]), startedAtBars: index * each - barsOfBeats(lengthBeats), lengthBeats }
      : { from: address(kinds[index]), to: address(after), startedAtBars: index * each + LOOP_HOLD_BARS, lengthBeats },
  };
}
