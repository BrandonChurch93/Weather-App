// The motion module (kit/spec/MOTION.md, sections 1, 2.1, 9, 11 and 12.9 to 12.12).
// Every export is a pure function of the time and the state it is handed.
// Nothing here reads a clock: the app's one clock hands motion time in.
// FIRST PUSH: the names, the types and the signatures. Bodies that say
// "not built" are filled in by the next pushes on agent/motion.

import type { FilmBar, MotionBars } from '../core/time';

const notBuilt = (name: string): never => {
  throw new Error(`src/motion: ${name} is not built yet.`);
};

// ------------------------------------------------------------ 1. the clocks

export type { FilmBar, MotionBars } from '../core/time';
/** A length or an instant in beats. One bar is 4 beats (M4). */
export type Beats = number;
/** A share from 0 to 1. */
export type Share = number;

export function beatsOfBars(bars: MotionBars): Beats { return notBuilt('beatsOfBars'); }
export function barsOfBeats(beats: Beats): MotionBars { return notBuilt('barsOfBeats'); }
/** Live: motion time in bars at a time in seconds of the app's one clock (`motion.liveBeatSeconds`). */
export function liveMotionBars(seconds: number): MotionBars { return notBuilt('liveMotionBars'); }
/** Live: the seconds a length in bars takes. */
export function liveSecondsOfBars(bars: MotionBars): number { return notBuilt('liveSecondsOfBars'); }
/** The film's bars, from the object cut/MAP.json holds. */
export function filmBarsOfMap(map: { bars: readonly { t: number }[] }): FilmBar[] { return notBuilt('filmBarsOfMap'); }
/** The film: motion time in bars at a time in seconds, each bar read from the map. */
export function filmMotionBars(seconds: number, bars: readonly FilmBar[]): MotionBars { return notBuilt('filmMotionBars'); }
/** The film: the time in seconds at a motion time in bars. The inverse of `filmMotionBars`. */
export function filmSecondsAtBars(motionBars: MotionBars, bars: readonly FilmBar[]): number { return notBuilt('filmSecondsAtBars'); }
/** Live: motion time after one drawn frame, never more than the cap of 2.1 ahead. */
export function advanceLiveMotion(motionBars: MotionBars, secondsSinceLastFrame: number): MotionBars { return notBuilt('advanceLiveMotion'); }

/** What has a loop: a weather kind, a screen, or a named thing of the kit. */
export type LoopOwner = string;
/** The loop of an owner, in bars (M5: 2 bars unless the kit names another). */
export function loopBars(owner?: LoopOwner): number { return notBuilt('loopBars'); }
/** The schedule, in bars (M5: 8 bars). */
export function scheduleBars(): number { return notBuilt('scheduleBars'); }
/** Loop phase p, from 0 up to 1, of a loop `lengthBars` long. */
export function loopPhase(motionBars: MotionBars, lengthBars?: number): Share { return notBuilt('loopPhase'); }
/** The time scale S of a weather kind (2.1). */
export function timeScale(kind: string): number { return notBuilt('timeScale'); }
/** S across a move between two kinds: it eases and never steps. */
export function timeScaleAcross(fromKind: string, toKind: string, share: Share): number { return notBuilt('timeScaleAcross'); }

/** Cycle (2.1): a whole number of turns per loop. From -1 to 1; the same at p = 0 and p = 1. */
export function cycle(phase: Share, turnsPerLoop: number, startPhase?: Share): number { return notBuilt('cycle'); }
/** The whole number of turns per loop that puts a cycle's period nearest its physical value, and whether it is within 15%. */
export function cycleTurns(physicalPeriodSeconds: number, loopSeconds: number): { turns: number; periodSeconds: number; within: boolean } { return notBuilt('cycleTurns'); }
export interface SlotCopy { copy: number; ageSeconds: number; lifeShare: Share }
/** Slot (2.1): the living copies of a slot born at `birthPhase` every loop, with a life in physical seconds. */
export function slotCopies(phase: Share, birthPhase: Share, lifeSeconds: number, loopSeconds: number, timeScaleS?: number): SlotCopy[] { return notBuilt('slotCopies'); }
/** Stream (2.1): how far along its path a pattern has been carried, in pattern lengths; whole at p = 1. */
export function streamTravel(phase: Share, patternsPerLoop: number): number { return notBuilt('streamTravel'); }

export type EventName =
  | 'lightning.strike' | 'lightning.glow' | 'gust' | 'lull' | 'flare' | 'ring' | 'crown' | 'drip' | 'twinkle' | 'pulse'
  | 'glint' | 'burst' | 'sheet' | 'sunbreak' | 'aurora.surge' | 'funnel.touch' | 'frost.grow' | 'mercury.set' | 'bow.shoot';
export interface EventLine { name: EventName; timesPerSchedule: number; lengthBeats: Beats }
export interface ScheduledEvent { name: EventName; startBeat: Beats; lengthBeats: Beats }
/** The natural schedule of one object (2.1): seeded starts on whole beats, no two on one beat. */
export function eventSchedule(seed: number, objectName: string, lines: readonly EventLine[]): ScheduledEvent[] { return notBuilt('eventSchedule'); }
export interface EventState { name: EventName; share: Share; startBars: MotionBars }
/** The events running at a motion time, held off inside the spans given (a move, a clip). */
export function eventsAt(schedule: readonly ScheduledEvent[], motionBars: MotionBars, heldOff?: readonly MoveSpan[]): EventState[] { return notBuilt('eventsAt'); }
export interface MoveSpan { startBars: MotionBars; endBars: MotionBars }

// ------------------------------------------------------- 2. the words of 9.1

export type EaseWord = 'settle' | 'swell' | 'spring' | 'steady';
export type MoveWord = EaseWord | 'form' | 'unform';
export function settle(share: Share): number { return notBuilt('settle'); }
export function swell(share: Share): number { return notBuilt('swell'); }
export function spring(share: Share): number { return notBuilt('spring'); }
export function steady(share: Share): number { return notBuilt('steady'); }
export function ease(word: EaseWord, share: Share): number { return notBuilt('ease'); }
/** An ease over a length in beats, from the beats since it started. */
export function easeOverBeats(word: EaseWord, beatsSinceStart: Beats, lengthBeats: Beats): number { return notBuilt('easeOverBeats'); }
/** How rigid glass stands during `form` or `unform`: each from 0 to 1. */
export interface GlassState { vapour: Share; glass: Share; weather: Share; scale: 1 }
export function form(beatsSinceStart: Beats): GlassState { return notBuilt('form'); }
export function unform(beatsSinceStart: Beats): GlassState { return notBuilt('unform'); }

// ------------------------------------------------------- 3. the moves of 9.3

export type MoveName =
  | 'opening-first' | 'opening-later' | 'opening-film' | 'kind-to-kind' | 'place-to-place' | 'screen-to-screen'
  | 'tab-to-tab' | 'size-to-size' | 'hour-to-hour' | 'hours-settle' | 'hover' | 'pressed' | 'release' | 'scroll-stop' | 'reduced-fade';
export interface Traveller { name: string; word: MoveWord; fromBeat: Beats; toBeat: Beats }
export interface MoveSpec {
  name: MoveName;
  from: string;
  to: string;
  lengthBeats: Beats;
  word: EaseWord;
  cameraMoves: boolean;
  travels: readonly Traveller[];
  /** Beat, counted from 0, from which the old weather stops being born; null if it never stops. */
  oldWeatherEndsBeat: Beats | null;
  /** Beat, counted from 0, on which the new weather starts; null if it never stopped. */
  newWeatherStartsBeat: Beats | null;
  source: string;
}
export const MOVES: Readonly<Record<MoveName, MoveSpec>> = {} as Readonly<Record<MoveName, MoveSpec>>;
/** The move between two screens, with what travels (9.4). Going back is the same move run the other way. */
export function screenMove(from: string, to: string): MoveSpec { return notBuilt('screenMove'); }
/** Hour to hour: 1 bar, or the hours moved ÷ 4 in beats where that is more. */
export function hourMove(hoursMoved: number): MoveSpec { return notBuilt('hourMove'); }
/** Size to size in the film: the time between two cues, never less than 2 beats. */
export function sizeMove(beatsBetweenCues?: Beats): MoveSpec { return notBuilt('sizeMove'); }
/** The 1-beat fade every move becomes under reduced motion (M10). */
export function reducedMove(move: MoveSpec): MoveSpec { return notBuilt('reducedMove'); }
/** Live: where a move started at `startedAtBars` ends, lengthened by up to 1 beat to end on a beat. */
export function moveEndBars(move: MoveSpec, startedAtBars: MotionBars): MotionBars { return notBuilt('moveEndBars'); }
export interface TravellerState { name: string; share: Share; place: Share; glass: GlassState | null }
export interface MoveState {
  running: boolean;
  done: boolean;
  /** The share of the move's time that has passed, 0 to 1. */
  share: Share;
  /** The share of the way gone, by the move's word. */
  place: Share;
  beat: Beats;
  endBars: MotionBars;
  travels: TravellerState[];
  oldWeatherBorn: boolean;
  newWeatherBorn: boolean;
  eventsHeldOff: boolean;
  /** Motion time itself, as handed in: a move never changes it (9.2). */
  weatherBars: MotionBars;
}
export function moveState(move: MoveSpec, startedAtBars: MotionBars, nowBars: MotionBars): MoveState { return notBuilt('moveState'); }
/** A travelling thing's place between its two ends. */
export function between(from: number, to: number, place: Share): number { return notBuilt('between'); }
/** `bow.shoot` inside a move that ends on `rainbow` (9.7, the ruling after it): its launch beat, counted from 0. */
export function bowLaunchBeat(move: MoveSpec): Beats { return notBuilt('bowLaunchBeat'); }

// ------------------------------------- 4. the hours, hover, scroll, the view

export interface HoursDragInput { nowHour: number; lastHour: number; fingerHour: number }
/** 9.5: the time shown under the finger, never before now and never past the last hour. */
export function hoursShown(input: HoursDragInput): number { return notBuilt('hoursShown'); }
/** 9.5: the sky's hour one step later, never faster than 4 hours per beat. */
export function skyHourToward(skyHour: number, shownHour: number, beatsPassed: Beats): number { return notBuilt('skyHourToward'); }
export interface HoursRelease { fromHour: number; toHour: number; startBars: MotionBars; endBars: MotionBars }
/** 9.5: letting go. The nearest whole hour, or now when that is nearer; lands on the next beat. */
export function hoursRelease(shownHour: number, nowHour: number, lastHour: number, letGoAtBars: MotionBars): HoursRelease { return notBuilt('hoursRelease'); }
export function hoursAfterRelease(release: HoursRelease, nowBars: MotionBars): number { return notBuilt('hoursAfterRelease'); }
/** 9.5: whether the hours go back to now: `motion.hourHoldBars` bars after the last touch. */
export function hoursReturnDue(lastTouchBars: MotionBars, nowBars: MotionBars): boolean { return notBuilt('hoursReturnDue'); }
/** 9.5: whether the sculpture stays as vapour (the finger faster than 2 hours per beat). */
export function staysVapour(hoursPerBeat: number): boolean { return notBuilt('staysVapour'); }

export type TouchScale = 'large' | 'medium' | 'small';
export interface TouchInput { scale: TouchScale; hoverSinceBars: MotionBars | null; pressedSinceBars: MotionBars | null; releasedAtBars: MotionBars | null }
export interface TouchState { rise: number; rimBrightness: number; ringOfLight: Share | null }
/** 9.6: hover and pressed, from the state the app sets. */
export function touchState(input: TouchInput, nowBars: MotionBars): TouchState { return notBuilt('touchState'); }

export interface ScrollState { panel: number; scene: number }
/** 9.7: panels follow the finger one for one; the scene behind at 30% of that. */
export function scrollUnderFinger(fingerPx: number, reducedMotion?: boolean): ScrollState { return notBuilt('scrollUnderFinger'); }
export interface ScrollStop { fromPx: number; toPx: number; startBars: MotionBars; lengthBeats: Beats; overshootPx: number }
export function scrollStop(atPx: number, speedPxPerBeat: number, minPx: number, maxPx: number, letGoAtBars: MotionBars): ScrollStop { return notBuilt('scrollStop'); }
export function scrollAfterStop(stop: ScrollStop, nowBars: MotionBars, reducedMotion?: boolean): ScrollState { return notBuilt('scrollAfterStop'); }

export interface ViewTurn { yawDegrees: number; pitchDegrees: number }
/** 12.9: the view under a pointer's drag, inside its limits. */
export function viewUnderDrag(dragAcrossShare: number, dragDownShare: number): ViewTurn { return notBuilt('viewUnderDrag'); }
/** 12.9: the view easing back after the drag is let go. */
export function viewAfterRelease(at: ViewTurn, releasedAtBars: MotionBars, nowBars: MotionBars, reducedMotion?: boolean): ViewTurn { return notBuilt('viewAfterRelease'); }
export interface Breath { dolly: number; yawDegrees: number; pitchDegrees: number }
/** 12.10: the camera's breathing at a motion time; it closes with the loop. */
export function breathing(motionBars: MotionBars, reducedMotion?: boolean): Breath { return notBuilt('breathing'); }
/** 12.10: the camera's answer to an event, from the beats since the event began. */
export function answering(event: EventName, beatsSinceStart: Beats, reducedMotion?: boolean): Breath { return notBuilt('answering'); }

export interface Rect { x: number; y: number; width: number; height: number }
export interface LayoutChange { startBars: MotionBars; lengthBeats: Beats; reducedMotion?: boolean }
export interface PartInChange { rect: Rect; opacity: Share; share: Share }
/** 12.12 with SCREENS R05: a part travelling between its old and new rectangles; null where it has no place. */
export function layoutChange(from: Rect | null, to: Rect | null, change: LayoutChange, nowBars: MotionBars): PartInChange { return notBuilt('layoutChange'); }
/** 12.12: the camera's rest values easing from one layout's to the other's. */
export function cameraAcrossLayouts<T extends Record<string, number>>(from: T, to: T, change: LayoutChange, nowBars: MotionBars): T { return notBuilt('cameraAcrossLayouts'); }

// --------------------------------------------------------------- 5. readout

export type ReadoutName = string;
/** The numbers the tests of MOTION 11 need, by name. */
export function readout(name: ReadoutName, motionBars: MotionBars): number { return notBuilt('readout'); }
export const READOUT_NAMES: readonly ReadoutName[] = [];
