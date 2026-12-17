// 1. The two clocks and the loop (kit/spec/MOTION.md, 1.2, 1.3 and 2.1).
// World time is handed in by the caller and is never made here. Motion time
// is handed in as bars. Nothing in this file reads a clock.

import { loadConfig } from '../core/config';
import { hashSeed, hashToUnit } from '../core/random';
import { BEATS_PER_BAR } from '../core/settings';
import { liveBarSeconds, motionAtFilmSeconds, motionAtSeconds, type FilmBar, type MotionBars } from '../core/time';
import {
  APART_REDRAWS, AWAY_LATER_LAUNCH_MINUTES, AWAY_TRAVEL_FROM_MINUTES, CYCLE_MARGIN, HALF_SPEED, HALF_SPEED_KINDS, LIGHTNING_GAP_BEATS,
  LIGHTNING_GAP_SECONDS, LIVE_FRAME_CAP_SECONDS, LOOP_BARS, MAP_HOLD_BEATS, MAP_PLAY_BARS, MAP_PLAY_FALLBACK_BARS, MAP_STEPS,
  OTHER_BAR_STEP, PHASE_STEPS, REAL_SPEED, SCHEDULE_BARS, SKY_HOURS_PER_BEAT,
} from './settings';

export type Beats = number;
export type Share = number;

export function clamp01(value: number): Share {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

export function beatsOfBars(bars: MotionBars): Beats {
  return bars * BEATS_PER_BAR;
}
export function barsOfBeats(beats: Beats): MotionBars {
  return beats / BEATS_PER_BAR;
}

/** `motion.liveBeatSeconds`. */
export function liveBeatSeconds(): number {
  return loadConfig().motion.liveBeatSeconds;
}
export function liveMotionBars(seconds: number): MotionBars {
  return motionAtSeconds(seconds, liveBeatSeconds());
}
export function liveSecondsOfBars(bars: MotionBars): number {
  return bars * liveBarSeconds(liveBeatSeconds());
}

/** The film's bars from cut/MAP.json: each bar's own start, and its length to the next bar's start. The last entry only closes the bar before it. */
export function filmBarsOfMap(map: { bars: readonly { t: number }[] }): FilmBar[] {
  if (map.bars.length < 2) throw new Error('The bar map needs two bar starts or more.');
  return map.bars.slice(0, -1).map((bar, i) => ({ startSeconds: bar.t, lengthSeconds: map.bars[i + 1].t - bar.t }));
}
export function filmMotionBars(seconds: number, bars: readonly FilmBar[]): MotionBars {
  return motionAtFilmSeconds(seconds, bars);
}
/** The inverse of `filmMotionBars`. Before the first bar and after the last, time runs on at the nearest bar's length, as in src/core/time.ts. */
export function filmSecondsAtBars(motionBars: MotionBars, bars: readonly FilmBar[]): number {
  if (bars.length === 0) throw new Error('The bar map is empty.');
  const index = Math.min(bars.length - 1, Math.max(0, Math.floor(motionBars)));
  const bar = bars[index];
  return bar.startSeconds + (motionBars - index) * bar.lengthSeconds;
}

/** Live (2.1, A page that was not being drawn): motion time goes on by the time between two drawn frames, and by no more than the cap. */
export function advanceLiveMotion(motionBars: MotionBars, secondsSinceLastFrame: number): MotionBars {
  const step = Math.min(Math.max(secondsSinceLastFrame, 0), LIVE_FRAME_CAP_SECONDS);
  return motionBars + step / liveBarSeconds(liveBeatSeconds());
}

export type AfterAway = 'nothing' | 'hour-to-hour' | 'later-launch';
/** Live (2.1): what world time does on the first frame drawn again, from the minutes it moved while the page was not drawn. */
export function afterAway(minutesAway: number): AfterAway {
  if (minutesAway > AWAY_LATER_LAUNCH_MINUTES) return 'later-launch';
  return minutesAway > AWAY_TRAVEL_FROM_MINUTES ? 'hour-to-hour' : 'nothing';
}

/** What has a loop. Every weather kind, screen and object closes in the loop of M5; the kit names one longer run, the Map's play. */
export type LoopOwner = string;
export function loopBars(owner?: LoopOwner): number {
  if (owner === 'map.play') return MAP_PLAY_BARS;
  if (owner === 'map.play.fallback') return MAP_PLAY_FALLBACK_BARS;
  if (owner === 'schedule') return SCHEDULE_BARS;
  return LOOP_BARS;
}
export function scheduleBars(): number {
  return SCHEDULE_BARS;
}
/** Every loop length the kit names, in bars, by the name `loopBars` takes. */
export const LOOP_LENGTHS: Readonly<Record<string, number>> = {
  loop: LOOP_BARS,
  schedule: SCHEDULE_BARS,
  'map.play': MAP_PLAY_BARS,
  'map.play.fallback': MAP_PLAY_FALLBACK_BARS,
};

/**
 * Loop phase p, from 0 up to 1. Snapped to a fine grid so that the phase at t
 * and at t plus one loop are the same number, and a loop closes exactly.
 */
export function loopPhase(motionBars: MotionBars, lengthBars: number = LOOP_BARS): Share {
  if (!(lengthBars > 0)) throw new Error(`A loop has a length: ${lengthBars}`);
  const turns = motionBars / lengthBars;
  const snapped = Math.round((turns - Math.floor(turns)) * PHASE_STEPS) / PHASE_STEPS;
  return snapped >= 1 ? 0 : snapped;
}
/** Exact for a frame number: the phase of a loop that is a whole number of frames long. */
export function loopPhaseAtFrame(frame: number, framesPerLoop: number): Share {
  if (!Number.isInteger(framesPerLoop) || framesPerLoop <= 0) throw new Error(`A loop is a whole number of frames: ${framesPerLoop}`);
  return (((frame % framesPerLoop) + framesPerLoop) % framesPerLoop) / framesPerLoop;
}

/** The time scale S of a weather kind (2.1). */
export function timeScale(kind: string): number {
  return HALF_SPEED_KINDS.includes(kind) ? HALF_SPEED : REAL_SPEED;
}
/** S across a move between two kinds: it goes from one to the other with the share handed in (the move's own ease) and never steps. */
export function timeScaleAcross(fromKind: string, toKind: string, share: Share): number {
  const from = timeScale(fromKind);
  return from + (timeScale(toKind) - from) * clamp01(share);
}

function whole(value: number, what: string): void {
  if (!Number.isInteger(value)) throw new Error(`${what} is a whole number, so that the loop closes: ${value}`);
}

/** Cycle (2.1): period = loop ÷ a whole number. From -1 to 1. */
export function cycle(phase: Share, turnsPerLoop: number, startPhase: Share = 0): number {
  whole(turnsPerLoop, 'Turns per loop');
  // The turn is reduced to one turn before the sine, so p and p + 1 give the same number.
  const turn = phase * turnsPerLoop + startPhase;
  return Math.sin(2 * Math.PI * (turn - Math.floor(turn)));
}
/** The whole number of turns per loop that puts a cycle's period nearest its physical value (1.2), and whether that is within 15%. If not, the motion closes on the schedule instead. */
export function cycleTurns(physicalPeriodSeconds: number, loopSeconds: number): { turns: number; periodSeconds: number; within: boolean } {
  const turns = Math.max(1, Math.round(loopSeconds / physicalPeriodSeconds));
  const periodSeconds = loopSeconds / turns;
  return { turns, periodSeconds, within: Math.abs(periodSeconds - physicalPeriodSeconds) / physicalPeriodSeconds <= CYCLE_MARGIN };
}

export interface SlotCopy {
  /** 0 is the copy born in this loop; 1 the one born a loop before; and so on. */
  copy: number;
  /** Age in physical seconds (seconds of motion time × S). */
  ageSeconds: number;
  /** Age as a share of the slot's life. */
  lifeShare: Share;
}
/**
 * Slot (2.1): born again at the same phase every loop, with a life in
 * physical seconds. Where the life is as long as the loop or longer the slot
 * is drawn as copies born one loop apart, as many as its life divided by the
 * loop, rounded up.
 */
export function slotCopies(phase: Share, birthPhase: Share, lifeSeconds: number, loopSeconds: number, timeScaleS: number = REAL_SPEED): SlotCopy[] {
  const lifeInMotionSeconds = lifeSeconds / timeScaleS;
  const count = Math.max(1, Math.ceil(lifeInMotionSeconds / loopSeconds));
  const since = phase - birthPhase;
  const sinceBirth = since - Math.floor(since);
  const living: SlotCopy[] = [];
  for (let copy = 0; copy < count; copy += 1) {
    const ageInMotionSeconds = (sinceBirth + copy) * loopSeconds;
    if (ageInMotionSeconds < lifeInMotionSeconds) living.push({ copy, ageSeconds: ageInMotionSeconds * timeScaleS, lifeShare: ageInMotionSeconds / lifeInMotionSeconds });
  }
  return living;
}

/** Stream (2.1): travel per loop is a whole number of pattern lengths. The share of one pattern length the pattern stands at, 0 up to 1. */
export function streamTravel(phase: Share, patternsPerLoop: number): number {
  whole(patternsPerLoop, 'Pattern lengths per loop');
  const travel = phase * patternsPerLoop;
  return travel - Math.floor(travel);
}

export type EventName =
  | 'lightning.strike' | 'lightning.glow' | 'gust' | 'lull' | 'flare' | 'ring' | 'crown' | 'drip' | 'twinkle' | 'pulse'
  | 'glint' | 'burst' | 'sheet' | 'sunbreak' | 'aurora.surge' | 'funnel.touch' | 'frost.grow' | 'mercury.set' | 'bow.shoot'
  | 'lightning.swell';
export const EVENT_NAMES: readonly EventName[] = [
  'lightning.strike', 'lightning.glow', 'gust', 'lull', 'flare', 'ring', 'crown', 'drip', 'twinkle', 'pulse',
  'glint', 'burst', 'sheet', 'sunbreak', 'aurora.surge', 'funnel.touch', 'frost.grow', 'mercury.set', 'bow.shoot',
  // Reduced motion's slow glow (3.8; row 628 of kit/FAULTS.md): a name of its own, so that nothing that draws a flash by `lightning.glow` draws one for it.
  'lightning.swell',
];
/** An instant of an event that a cue of the film can stand on a beat (kit/spec/FILM.md, the column Instant). */
export type EventInstant = 'start' | 'peak' | 'let-go' | 'overshoot' | 'touch' | 'launch' | 'landing';
/**
 * Where a line's starts may stand on the schedule: any whole beat (2.1), a bar line ("starting on a bar line",
 * 3.25; "on the first beat of a bar", 3.22), or the first beat of every other bar (3.1).
 */
export type EventStarts = 'beat' | 'bar' | 'other-bar';
/**
 * One event line of an object's block: how many times it fires per schedule, its written length,
 * the beats from its start to each named instant, and whether it comes once on arrival. The last
 * three fields are the rules a kind's own Events line adds to 2.1; each is left out where the kit writes none.
 */
export interface EventLine {
  name: EventName; timesPerSchedule: number; lengthBeats: Beats; instants?: Partial<Record<EventInstant, Beats>>; arrival?: boolean;
  /** Where its starts stand. Left out: any whole beat. */
  starts?: EventStarts;
  /** "Never inside a `burst`" (3.5): the first `clearBeats` of the event never run while an event of that name on the same object runs. */
  neverInside?: { name: EventName; clearBeats: Beats };
  /** "Never two in one beat" (3.21): two starts of the line stand at least this many beats apart, round the schedule. */
  apartBeats?: Beats;
  /**
   * One timetable for a screen's flashes (2.1, line 126; row 119 of kit/FAULTS.md): the starts of every line of the object whose name begins so
   * count as the line's own for `apartBeats`, so a glow and a strike stand as far apart as two glows. Left out: the line's own starts alone.
   */
  apartWith?: string;
}
/** One start on the schedule: a whole beat from 0 up to the schedule's beats. */
export interface ScheduledEvent { name: EventName; startBeat: Beats; lengthBeats: Beats }
export interface MoveSpan { startBars: MotionBars; endBars: MotionBars }
export interface EventState { name: EventName; share: Share; startBars: MotionBars }

/** The beats a line's starts may stand on. `other-bar`: the even bars or the odd ones, by the object's seed and the line. */
function startSlots(starts: EventStarts, objectSeed: number, lineIndex: number): Beats[] {
  const beats = SCHEDULE_BARS * BEATS_PER_BAR;
  if (starts === 'beat') return Array.from({ length: beats }, (_, beat) => beat);
  const bars = Array.from({ length: SCHEDULE_BARS }, (_, bar) => bar);
  if (starts === 'bar') return bars.map((bar) => bar * BEATS_PER_BAR);
  const first = Math.floor(hashToUnit(hashSeed(objectSeed, starts), lineIndex) * OTHER_BAR_STEP);
  return bars.filter((bar) => bar % OTHER_BAR_STEP === first).map((bar) => bar * BEATS_PER_BAR);
}
/** The beats from `from` on to `to`, going round the schedule. */
const beatsOn = (from: Beats, to: Beats, beats: Beats): Beats => (((to - from) % beats) + beats) % beats;

/**
 * The natural schedule of one object (2.1): starts are seeded, on whole beats, and no two events of one object
 * start on the same beat. A line's own rule is kept: its starts stand only where the line lets them, and a seeded
 * start that breaks a rule moves on to the next place that keeps it. The lines whose places are fewest are set
 * first (bar lines, then the lines another must stay out of, then those that stay out, then the rest), each group
 * in the block's order, so an object none of whose lines has a rule is scheduled as 2.1 alone says.
 */
export function eventSchedule(seed: number, objectName: string, lines: readonly EventLine[]): ScheduledEvent[] {
  const beats = SCHEDULE_BARS * BEATS_PER_BAR;
  const objectSeed = hashSeed(seed, objectName);
  const taken = new Set<number>();
  const events: ScheduledEvent[] = [];
  const kept = new Set(lines.map((line) => line.neverInside?.name));
  const rank = (line: EventLine): number => (line.starts !== undefined && line.starts !== 'beat' ? 0 : line.neverInside ? 2 : kept.has(line.name) ? 1 : 3);
  const order = lines.map((line, lineIndex) => ({ line, lineIndex })).sort((a, b) => rank(a.line) - rank(b.line) || a.lineIndex - b.lineIndex);
  for (const { line, lineIndex } of order) {
    const slots = startSlots(line.starts ?? 'beat', objectSeed, lineIndex);
    const own: Beats[] = [];
    // Whether `beat` stands at least `least` beats from every start the line counts as its own (`apartWith`), round the schedule.
    const kin = line.apartWith;
    const far = (beat: Beats, least: Beats): boolean => (kin === undefined ? own : events.filter((one) => one.name.startsWith(kin)).map((one) => one.startBeat)).every((one) => Math.min(beatsOn(one, beat, beats), beatsOn(beat, one, beats)) >= least);
    const free = (beat: Beats): boolean => {
      if (taken.has(beat)) return false;
      const out = line.neverInside;
      if (out && events.some((one) => one.name === out.name && (beatsOn(one.startBeat, beat, beats) < one.lengthBeats || beatsOn(beat, one.startBeat, beats) < out.clearBeats))) return false;
      return line.apartBeats === undefined || far(beat, line.apartBeats);
    };
    for (let n = 0; n < line.timesPerSchedule; n += 1) {
      let slot = Math.floor(hashToUnit(objectSeed, lineIndex, n) * slots.length);
      let tried = 0;
      // A flash is drawn again, not walked on: walked on, it stands on the first beat the gap lets, and the flashes tick. Of its draws the
      // first that stands a beat clear of the gap is taken; with none, the first that keeps the gap; with none, it walks on, so none is lost.
      if (kin !== undefined) {
        const draws = Array.from({ length: APART_REDRAWS + 1 }, (_, again) => Math.floor(hashToUnit(objectSeed, lineIndex, n + again * line.timesPerSchedule) * slots.length));
        slot = draws.find((one) => free(slots[one]!) && far(slots[one]!, line.apartBeats! + 1)) ?? draws.find((one) => free(slots[one]!)) ?? slot;
      }
      while (!free(slots[slot]!)) {
        tried += 1;
        if (tried >= slots.length) throw new Error(`${objectName}: no place on the schedule is left for ${line.name} ${n + 1} of ${line.timesPerSchedule} that keeps its rule.`);
        slot = (slot + 1) % slots.length;
      }
      const beat = slots[slot]!;
      taken.add(beat);
      own.push(beat);
      events.push({ name: line.name, startBeat: beat, lengthBeats: line.lengthBeats });
    }
  }
  return events.sort((a, b) => a.startBeat - b.startBeat);
}

/**
 * The events running at a motion time. The schedule repeats every 8 bars.
 * An event whose start falls inside a held-off span (a move, a unit clip)
 * does not fire: events start again on the first beat after the span (9.2).
 */
export function eventsAt(schedule: readonly ScheduledEvent[], motionBars: MotionBars, heldOff: readonly MoveSpan[] = []): EventState[] {
  const beats = SCHEDULE_BARS * BEATS_PER_BAR;
  const now = beatsOfBars(motionBars);
  const running: EventState[] = [];
  for (const event of schedule) {
    const start = event.startBeat + Math.floor((now - event.startBeat) / beats) * beats;
    const since = now - start;
    if (since < 0 || since >= event.lengthBeats) continue;
    const startBars = barsOfBeats(start);
    if (heldOff.some((span) => startBars >= span.startBars && startBars < span.endBars)) continue;
    running.push({ name: event.name, share: since / event.lengthBeats, startBars });
  }
  return running;
}

/** A cue of the film's sheet (M6): an event fired on a bar and beat. */
export interface EventCue { name: EventName; atBars: MotionBars; lengthBeats: Beats }
export function cuedEventsAt(cues: readonly EventCue[], motionBars: MotionBars): EventState[] {
  const running: EventState[] = [];
  for (const cue of cues) {
    const since = beatsOfBars(motionBars - cue.atBars);
    if (since >= 0 && since < cue.lengthBeats) running.push({ name: cue.name, share: since / cue.lengthBeats, startBars: cue.atBars });
  }
  return running;
}

/**
 * Lightning is timed per screen (2.1): one seeded timetable for the screen,
 * on which no two flashes start within 3 beats of each other, or within
 * 1.1 s where 3 beats are shorter than that. Start beats on the schedule.
 */
export function lightningTimetable(seed: number, screenName: string, flashesPerSchedule: number, beatSeconds: number): Beats[] {
  const beats = SCHEDULE_BARS * BEATS_PER_BAR;
  const gap = Math.max(LIGHTNING_GAP_BEATS, Math.ceil(LIGHTNING_GAP_SECONDS / beatSeconds));
  const spare = beats - flashesPerSchedule * gap;
  if (spare < 0) throw new Error(`${flashesPerSchedule} flashes do not fit a schedule ${gap} beats apart.`);
  const screenSeed = hashSeed(seed, `lightning:${screenName}`);
  const slack = Array.from({ length: flashesPerSchedule }, (_, n) => Math.floor(hashToUnit(screenSeed, n) * (spare + 1))).sort((a, b) => a - b);
  return slack.map((extra, n) => n * gap + extra);
}

/** The Map's time bar while it plays (kit/spec/SCREENS.md, R27; kit/spec/MOTION.md, 8.2): the step the knob is on, from the beats since play was pressed. */
export function timeBarStep(beatsSincePlay: Beats, fallback = false): number {
  const hoursPerBeat = fallback ? SKY_HOURS_PER_BEAT / 2 : SKY_HOURS_PER_BEAT;
  const back = MAP_STEPS / hoursPerBeat;
  const rest = fallback ? MAP_HOLD_BEATS : 0;
  const play = MAP_STEPS + MAP_HOLD_BEATS + back + rest;
  const beat = ((beatsSincePlay % play) + play) % play;
  if (beat <= MAP_STEPS) return beat;
  if (beat <= MAP_STEPS + MAP_HOLD_BEATS) return MAP_STEPS;
  return Math.max(0, MAP_STEPS - (beat - MAP_STEPS - MAP_HOLD_BEATS) * hoursPerBeat);
}
