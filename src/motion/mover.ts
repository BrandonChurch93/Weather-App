// What the live app holds between frames (kit/spec/MOTION.md, 9.2): the
// state shown, the moves running and the bar each started on. Pure state:
// every function takes the mover and gives a new one, or reads it at a
// motion time. Nothing here keeps a clock.
//
// A new state asked for during a move (the kit is silent): the new move
// starts at once, as 9.2 asks of every touch, from the frame as it stands.
// The move that was running goes on to its own end underneath, so the camera
// never jumps and the weather never stops. The staging of the frame is the
// moves folded one into the next by `stageMove`.

import type { Address } from '../app/address';
import type { Layout } from '../core/config';
import type { MotionBars } from '../core/time';
import type { Staged } from '../scenes/contract';
import { barsOfBeats, type Beats } from './clock';
import { MOVES, fallInTheAir, hourMove, kindShortMove, moveState, reducedMove, screenMove, sizeMove, type MoveSpec, type MoveState } from './moves';
import { LIST_ROUTE, LIST_ROW_BAR, LIST_ROW_HALF, MAP_STEP_BEATS, MAX_RUNNING_MOVES, MINUTES_PER_HOUR, SIZE_RING, SKY_CROSSES_OVER } from './settings';
import { KIND_BODIES } from './travellers';
import { changedHands, fallStops, skyCrosses, skyFromShare, stageMove, travelPlace, type StagedMove } from './stageMove';

/** A state a move starts or ends in: the address, and the layout the frame has. */
export interface Shown {
  address: Address;
  layout: Layout;
  /** On Search only: the address of the screen underneath, as the frame's store holds it when the state is asked for. */
  under?: Address | null;
  /** The step of the swipe that asked for this state (./swipe.ts; R50): 1 to the left, -1 to the right. Absent where no swipe asked for it. No part of what makes two states the same. */
  swipe?: -1 | 1;
  /** How far off its rest the finger had carried the place's sculpture when the swipe was let go, metres across the frame (./swipe.ts; row 586): the slide goes on from there. */
  held?: number;
}
/** One move running. */
/** `row`: the close of the list by a row of Search (`listClosesOver`): the place asked for runs after it or beside it (`LIST_ROW_BAR`). */
export interface Leg { from: Shown; to: Shown; move: MoveSpec; startedAtBars: MotionBars; film: boolean; row?: true }
export interface Mover {
  /** The state under every running move: the one shown when none runs. */
  shown: Shown;
  /** The moves running, oldest first. Each starts from where the one before it was heading. */
  legs: readonly Leg[];
  /** A state asked for while `MAX_RUNNING_MOVES` moves run: it starts when one ends. */
  queued: Shown | null;
  reducedMotion: boolean;
  /**
   * Moves that are done and whose fall may still be in the air (`fallInTheAir`), oldest first: no move runs by them and nothing
   * waits on them; they are kept only so that the fall's two words stay on the frame until `FALL_AFTER_BEATS` after the end.
   */
  landed?: readonly Leg[];
  /**
   * The state waiting (`queued`) waits on the list's close and not for room: "Choosing a row closes the list, then place to
   * place" (kit/spec/MOTION.md 9.4, Any screen to Search; `listClosesOver`), for its end or its half (`LIST_ROW_BAR`). Absent where
   * it waits for room alone.
   */
  waits?: true;
}
/**
 * What a screen reads of the frame's move. `leads`: the list's close by a row of Search (`Leg.row`), read alone to its end though
 * the place's own bar may run beside it: past its half the page stands on this `to`, the place the list stood over, or with the
 * bar started at the tap the place asked for (`LIST_ROW_BAR`).
 */
export interface MoveNow { from: Address; to: Address; move: MoveSpec; state: MoveState; leads?: true }

export function moverAt(shown: Shown, reducedMotion = false): Mover {
  return { shown, legs: [], queued: null, reducedMotion };
}
export function sameShown(a: Shown, b: Shown): boolean {
  return a.layout === b.layout && JSON.stringify(a.address) === JSON.stringify(b.address);
}
/** Where the app is heading: the newest state asked for. */
export function moverTarget(mover: Mover): Shown {
  return mover.queued ?? mover.legs[mover.legs.length - 1]?.to ?? mover.shown;
}

/**
 * A step of the Map's time bar and nothing else: the same screen (the Map), kind, place, time and layer, another hour of the
 * bar. In its move the world glides and the interface does NOT wait for the half: the knob, the lit hour, the stamp and the
 * chips stand on the step asked from its own frame (the knob follows the finger, and lands on the beat while the bar plays).
 */
export function mapStepAlone(a: Address, b: Address): boolean {
  return a.route === 'map' && b.route === 'map' && a.step !== b.step && a.kind === b.kind && a.place === b.place && a.time === b.time && a.layer === b.layer;
}

/**
 * The move of the table between two states, by what differs: the screen
 * (with what travels, 9.4), else the kind, else the place, else the hour,
 * else the Map's layer (tab to tab), else the layout. Null: nothing that
 * moves differs, and the state is simply the new one.
 */
export function moveBetween(from: Shown, to: Shown, lengthBeats?: Beats, underFinger = false, fit = false): MoveSpec | null {
  const a = from.address;
  const b = to.address;
  let move: MoveSpec | null = null;
  if (a.route !== b.route) move = screenMove(a.route, b.route);
  // Under the finger on the hours the kind changes in its short form (9.5).
  else if (a.kind !== b.kind) move = underFinger ? kindShortMove(a.kind ?? 'showcase', b.kind ?? 'showcase') : { ...MOVES['kind-to-kind'], from: a.kind ?? 'showcase', to: b.kind ?? 'showcase' };
  else if (a.place !== b.place) move = { ...MOVES['place-to-place'], from: a.place, to: b.place };
  else if (a.time !== b.time && a.time !== null && b.time !== null) move = hourMove((b.time - a.time) / MINUTES_PER_HOUR);
  else if (a.time !== b.time) move = hourMove(0);
  else if (a.layer !== b.layer) move = { ...MOVES['tab-to-tab'], from: a.layer, to: b.layer };
  // The Map's time bar (kit/spec/MOTION.md 8.2: the map eases between its frames over the beats between them): a step of the hour alone is a move of one beat, the bar's own pace, with no traveller. A first form (Dec 11, 2026): the slab's numbers glide over it (src/scenes/map/index.ts).
  else if (mapStepAlone(a, b)) move = { ...MOVES['hour-to-hour'], lengthBeats: MAP_STEP_BEATS, travels: [], from: String(a.step), to: String(b.step) };
  else if (from.layout !== to.layout) move = { ...sizeMove(lengthBeats, a.route !== SIZE_RING.route || (from.layout === SIZE_RING.ringless) === (to.layout === SIZE_RING.ringless) ? null : to.layout === SIZE_RING.ringless ? 'leaves' : 'arrives', fit), from: from.layout, to: to.layout };
  if (!move || lengthBeats === undefined || move.name === 'size-to-size' || lengthBeats <= 0) return move;
  // A length handed in (the film's cues) stretches the move and every window in it.
  const stretch = lengthBeats / move.lengthBeats;
  return {
    ...move,
    lengthBeats,
    travels: move.travels.map((one) => ({ ...one, fromBeat: one.fromBeat * stretch, toBeat: one.toBeat * stretch })),
    oldWeatherEndsBeat: move.oldWeatherEndsBeat === null ? null : move.oldWeatherEndsBeat * stretch,
    newWeatherStartsBeat: move.newWeatherStartsBeat === null ? null : move.newWeatherStartsBeat * stretch,
  };
}

export function legState(leg: Leg, nowBars: MotionBars): MoveState {
  return moveState(leg.move, leg.startedAtBars, nowBars, { film: leg.film });
}

function startLeg(mover: Mover, to: Shown, nowBars: MotionBars, underFinger = false): Mover {
  const from = moverTarget({ ...mover, queued: null });
  const move = moveBetween(from, to, undefined, underFinger);
  if (!move) {
    // Nothing that moves differs: the newest state is the new one, with no move.
    if (mover.legs.length === 0) return { ...mover, shown: to, queued: null };
    const last = mover.legs[mover.legs.length - 1];
    return { ...mover, legs: [...mover.legs.slice(0, -1), { ...last, to }], queued: null };
  }
  // LAB (the lead's ruling of Dec 10, 2026, 11:19 AM MT, under D316; the kit is silent, MOTION 9.2): a change of size that turns
  // back inside itself goes on from where the bodies stand. The move it turns in is taken as arrived (set back by its own written
  // length, not lengthened), and the way back starts as far before its end as that move was past its start, by its written beats
  // and not lengthened to a beat: every clock that reads the newest move reads the mirror of the instant it turned at, so no body
  // goes back to its first beat and none stands whole in one frame. Under reduced motion the fade is as before.
  const last = mover.legs[mover.legs.length - 1];
  const ran = last && !mover.reducedMotion && last.move.name === move.name && move.name === 'size-to-size' && sameShown(last.from, to) ? legState(last, nowBars) : null;
  if (ran?.running) {
    const arrived: Leg = { ...last, startedAtBars: last.startedAtBars - barsOfBeats(last.move.lengthBeats), film: true };
    const back: Leg = { from, to, move, startedAtBars: nowBars - barsOfBeats((1 - ran.share) * move.lengthBeats), film: true };
    return { ...mover, legs: [...mover.legs.slice(0, -1), arrived, back], queued: null };
  }
  const leg: Leg = { from, to, move: mover.reducedMotion ? reducedMove(move) : move, startedAtBars: nowBars, film: false };
  return { ...mover, legs: [...mover.legs, leg], queued: null };
}

/**
 * "Choosing a row closes the list, then place to place" (kit/spec/MOTION.md 9.4, Any screen to Search): the state a row of Search
 * leads through, the screen the list closes onto with the place the list stood over. Null where no list closes or the place holds.
 * MEASURED before it (Dec 13, 2026, 11:11 AM MT, the live page in headless Chrome on iPad, the row "Nampa, Idaho" tapped): the
 * route's change took the whole move (`moveBetween`), the sculpture stood at x 0 through it and clouded over in place.
 */
export function listClosesOver(from: Shown, to: Shown): Shown | null {
  const a = from.address, b = to.address;
  if (a.route !== LIST_ROUTE || b.route === LIST_ROUTE || a.place === b.place) return null;
  return { layout: to.layout, address: { ...b, place: a.place } };
}

function withoutWait(mover: Mover): Mover {
  if (mover.waits === undefined) return mover;
  const { waits: _gone, ...rest } = mover;
  return rest;
}

function withoutLanded(mover: Mover): Mover {
  if (mover.landed === undefined) return mover;
  const { landed: _gone, ...rest } = mover;
  return rest;
}

/** Drops every move that is done, and starts a state that was waiting. When the newest move is done, the state shown is the one it arrived at. */
export function moverSettle(mover: Mover, nowBars: MotionBars, underFinger = false): Mover {
  let lastDone = -1;
  mover.legs.forEach((leg, i) => {
    if (legState(leg, nowBars).done) lastDone = i;
  });
  // A move dropped as done is kept aside while its fall may still be in the air; one whose words have gone is forgotten.
  const landed = [...(mover.landed ?? []), ...mover.legs.slice(0, lastDone + 1)].filter((leg) => fallInTheAir(legState(leg, nowBars)));
  const kept: Mover = landed.length ? { ...mover, landed } : withoutLanded(mover);
  let next: Mover = lastDone < 0 ? kept : { ...kept, shown: mover.legs[lastDone].to, legs: mover.legs.slice(lastDone + 1) };
  // A row of Search whose bar starts at the half of the list's close (`LIST_ROW_BAR`): the place waits for that half and no longer.
  const lead = next.waits && LIST_ROW_BAR === 'half' ? next.legs[next.legs.length - 1] : undefined;
  const room = lead ? legState(lead, nowBars).share >= LIST_ROW_HALF : next.legs.length < (underFinger || next.waits ? 1 : MAX_RUNNING_MOVES);
  if (next.queued && room) next = withoutWait(startLeg(next, next.queued, nowBars, underFinger));
  return next;
}

/** The app's state at this frame. Where it differs from where the mover is heading, a move starts at this frame's motion time. */
export function moverFollow(mover: Mover, next: Shown, nowBars: MotionBars, options: { underFinger?: boolean } = {}): Mover {
  const settled = moverSettle(mover, nowBars, options.underFinger);
  if (sameShown(moverTarget(settled), next)) return settled;
  // Under the finger only one change runs at a time (9.5): the newest kind waits for the one running.
  if (settled.legs.length >= (options.underFinger ? 1 : MAX_RUNNING_MOVES)) return { ...settled, queued: next };
  // A row of Search: the list closes over the place it stood on, and the place changes when it has closed (9.4), or from the
  // close's half, or beside the close from the tap (`LIST_ROW_BAR`). Under reduced motion it is one fade from the old to the new (9.2).
  const over = settled.reducedMotion ? null : listClosesOver(moverTarget({ ...settled, queued: null }), next);
  if (over) {
    const closing = withoutWait(startLeg(settled, over, nowBars, options.underFinger));
    if (closing.legs.length > settled.legs.length) {
      const led: Mover = { ...closing, legs: [...closing.legs.slice(0, -1), { ...closing.legs[closing.legs.length - 1], row: true }] };
      return LIST_ROW_BAR === 'tap' ? startLeg(led, next, nowBars, options.underFinger) : { ...led, queued: next, waits: true };
    }
  }
  return withoutWait(startLeg(settled, next, nowBars, options.underFinger));
}

/** Every state the mover holds, restated (the Map's view, folded into its address as the Map is left). No move starts or ends by it. */
export function moverRestated(mover: Mover, restate: (shown: Shown) => Shown): Mover {
  return {
    ...mover,
    shown: restate(mover.shown),
    legs: mover.legs.map((leg) => ({ ...leg, from: restate(leg.from), to: restate(leg.to) })),
    ...(mover.landed ? { landed: mover.landed.map((leg) => ({ ...leg, from: restate(leg.from), to: restate(leg.to) })) } : {}),
    queued: mover.queued ? restate(mover.queued) : null,
  };
}

/** Capture and the film: one move, exactly as long as written, on the bar it is told. A pure function of what it is handed. */
export function moverOfMove(from: Shown, to: Shown, startedAtBars: MotionBars, options: { lengthBeats?: Beats; reducedMotion?: boolean; fit?: boolean } = {}): Mover {
  const move = moveBetween(from, to, options.lengthBeats, false, options.fit ?? false);
  if (!move) return moverAt(to, options.reducedMotion ?? false);
  return { shown: from, legs: [{ from, to, move: options.reducedMotion ? reducedMove(move) : move, startedAtBars, film: true }], queued: null, reducedMotion: options.reducedMotion ?? false };
}

export function setReducedMotion(mover: Mover, reducedMotion: boolean): Mover {
  return { ...mover, reducedMotion };
}

/**
 * The stage's two words for a fall that stops and starts in a move (`weatherEnded`, `weatherStartedBeats` of the stage's input,
 * src/scenes/contract.ts): the kind that was in view before, with the beats since its weather ended, and the beats since the new
 * weather began. The stage holds nothing between frames; the mover does, so it says them.
 */
export interface FallWords { weatherEnded: { kind: string; beats: Beats } | null; weatherStartedBeats: Beats | null }

/** The two words for the state a leg arrives at, or null: the leg stops no fall, neither instant has come, or `FALL_AFTER_BEATS` have passed since its end. */
export function fallWords(fromKind: string | null, state: MoveState): FallWords | null {
  if (state.oldWeatherEndedBeats === null && state.newWeatherStartedBeats === null) return null;
  return {
    weatherEnded: state.oldWeatherEndedBeats === null || fromKind === null ? null : { kind: fromKind, beats: state.oldWeatherEndedBeats },
    weatherStartedBeats: state.newWeatherStartedBeats,
  };
}

/**
 * The words of a fall whose move is done and dropped (`Mover.landed`), with the kind it arrived at; null when none stands. The
 * newest such move speaks: an older one's drops have had at least as long to land.
 */
function fallAfter(mover: Mover, nowBars: MotionBars, stage: (shown: Shown) => Staged): { kind: string | null; words: FallWords } | null {
  const landed = mover.landed ?? [];
  for (let i = landed.length - 1; i >= 0; i -= 1) {
    const state = legState(landed[i], nowBars);
    if (!fallInTheAir(state)) continue;
    const from = stage(landed[i].from);
    const to = stage(landed[i].to);
    const words = fallStops(from, to) ? fallWords(from.air.kind, state) : null;
    if (words) return { kind: to.air.kind, words };
  }
  return null;
}

/** Whether the frame is more than the state shown drawn alone: a move runs, or the fall of a move just done is still said. */
export function moverStages(mover: Mover, nowBars: MotionBars): boolean {
  return mover.legs.length > 0 || (mover.landed ?? []).some((leg) => fallInTheAir(legState(leg, nowBars)));
}

/**
 * The staging of the frame: the state shown, with every running move folded in, oldest first. `stage` stages one state at this frame's
 * two times. Where the fall stops in a leg (`fallStops`) the state arrived at is staged with the two words of the fall (`falls`), so
 * the stage keeps what is in the air of the old weather and says how long the new has run. The words stay past the move's end for
 * `FALL_AFTER_BEATS` (9.2 law 2: what is in the air lands): a move done and dropped still says them to every state of the kind it
 * arrived at. From the frame they go null on, the frame is the arrived state drawn alone.
 */
export function moverStaged(mover: Mover, nowBars: MotionBars, stage: (shown: Shown, falls?: FallWords) => Staged, crossOver: boolean = SKY_CROSSES_OVER): StagedMove {
  const after = fallAfter(mover, nowBars, stage);
  const plainOf = (shown: Shown): Staged => {
    const plain = stage(shown);
    return after && plain.air.kind === after.kind ? stage(shown, after.words) : plain;
  };
  let staged: StagedMove = plainOf(mover.shown);
  // A place's bar that runs beside the close of the list (`LIST_ROW_BAR`): what the close is still gathering by `form` (the ring, the hero, the week's row, which
  // Search does not hold on a phone) keeps the close's gathering under the bar's own word. MEASURED without it (Dec 13, 2026, 2:00 PM MT, live, iPhone): the bar's
  // word replaced the close's and all of it stood whole in the one frame of the list's half, 28,821 px by over 24 of 255 (form A), 19,310 px (form B).
  let gathering: StagedMove['objects'] | null = null;
  for (const leg of mover.legs) {
    const state = legState(leg, nowBars);
    const plain = plainOf(leg.to);
    const words = fallStops(staged, plain) ? fallWords(staged.air.kind, state) : null;
    staged = stageMove(staged, words ? stage(leg.to, words) : plain, state, crossOver, { from: leg.from.address.place, to: leg.to.address.place, ...(leg.to.swipe === -1 ? { back: true } : {}), ...(leg.to.held ? { held: leg.to.held } : {}) });
    const under = gathering;
    if (under) staged = { ...staged, objects: staged.objects.map((one) => {
      const was = under.find((old) => old.id === one.id || `${old.id}${KIND_BODIES.was}` === one.id)?.arrival;
      if (!was || was.way !== 'form') return one;
      const mine = one.arrival;
      return { ...one, arrival: mine ? { ...mine, vapour: Math.min(mine.vapour, was.vapour), glass: Math.min(mine.glass, was.glass), opacity: mine.opacity * was.opacity } : was };
    }) };
    gathering = leg.row && !state.done ? staged.objects : null;
  }
  return staged;
}

/**
 * A number of the state (the world time's start, for one) carried through the moves as the camera is: it glides and never steps.
 * With `crossOver`, in a move whose sky crosses over (O27) it does not glide: it is the arriving end's from the move's first frame
 * (the leaving end's goes whole on `WorldFrame.skyFrom`: `moverSkyFrom`).
 */
export function moverNumber(mover: Mover, nowBars: MotionBars, of: (shown: Shown) => number, crossOver = false): number {
  let value = of(mover.shown);
  for (const leg of mover.legs) {
    const place = numberPlace(legState(leg, nowBars), crossOver);
    const to = of(leg.to);
    value = value === to ? value : value + (to - value) * place;
  }
  return value;
}

/**
 * How far a number of the state has gone across one move, 0 to 1, as `moverNumber` carries it: 1 when the move is done; under a
 * reduced fade 1 once its share is over 0; with `crossOver`, in a move whose sky crosses over, 1 from its first frame; else the
 * sky's traveller's place, and where the move has no such traveller the travel's own place. Said once, here, for every caller
 * that carries a number across a move it holds the state of (the late values' arrival, src/capture/drawn.ts).
 */
export function numberPlace(state: MoveState, crossOver = false): number {
  const sky = state.travels.find((one) => one.name === 'sky' || one.name === 'sky-light-water');
  const begun = state.running || state.done;
  return state.done ? 1 : state.move === 'reduced-fade' ? (state.share > 0 ? 1 : 0) : crossOver && skyCrosses(state.move) ? (begun ? 1 : 0) : sky?.place ?? travelPlace(state);
}

/** A number of the sky (the start of its instant) through the moves: as `moverNumber`, and where the cross-over is handed (O27) it is the arriving end's from the first frame of a move whose sky crosses over. */
export function moverSkyNumber(mover: Mover, nowBars: MotionBars, of: (shown: Shown) => number, crossOver: boolean = SKY_CROSSES_OVER): number {
  return moverNumber(mover, nowBars, of, crossOver);
}

/** The leaving end of the frame's cross-over (O27): the state the newest move whose sky crosses over left, and its sky's part of the mix. Null outside such a move. */
export interface SkyFrom { from: Shown; share: number }
export function moverSkyFrom(mover: Mover, nowBars: MotionBars, crossOver: boolean = SKY_CROSSES_OVER): SkyFrom | null {
  const ends = crossOver ? moverSkyEnds(mover, nowBars) : null;
  return ends && { from: ends.from, share: ends.share };
}

/**
 * The two ends of the frame's cross-over of the sky (`WorldFrame.skyEnds`), whatever `SKY_CROSSES_OVER` says: the states the newest
 * running move whose sky crosses over left and arrives at, the leaving sky's part of the mix and the motion time the move began at.
 * Null outside such a move: at rest, in every other move and under a reduced fade (its name is not one of `SKY_CROSS_MOVES`).
 */
export interface SkyEnds { from: Shown; to: Shown; share: number; startBars: MotionBars }
export function moverSkyEnds(mover: Mover, nowBars: MotionBars): SkyEnds | null {
  for (let i = mover.legs.length - 1; i >= 0; i -= 1) {
    const leg = mover.legs[i];
    if (!skyCrosses(leg.move.name)) continue;
    const state = legState(leg, nowBars);
    if (state.running) return { from: leg.from, to: leg.to, share: skyFromShare(state), startBars: leg.startedAtBars };
  }
  return null;
}

/** A place on the earth as a frame carries it (the seam's `WorldPlace`, src/core/frame.ts): its name and its numbers. */
export interface PlaceAt { id: string; latDeg: number; lonDeg: number; heightM: number; utcOffsetMinutes: number }
/**
 * The place of the frame through the moves (kit/spec/MOTION.md, 9.2, M11: nothing is cut or reset). Its numbers (where it
 * stands on the earth, its height, its clock's offset) glide with the sky as world time does (`moverNumber`), so the light
 * never steps: at the start of a move the place is the left state's own, at its end the arrived one's. Its name cannot
 * ease: it changes hands where a word does (`changedHands`).
 */
export function moverPlace(mover: Mover, nowBars: MotionBars, of: (shown: Shown) => PlaceAt, crossOver: boolean = SKY_CROSSES_OVER): PlaceAt {
  const number = (read: (place: PlaceAt) => number): number => moverNumber(mover, nowBars, (shown) => read(of(shown)), crossOver);
  let id = of(mover.shown).id;
  for (const leg of mover.legs) {
    const state = legState(leg, nowBars);
    // Under reduced motion the frame is the arrived one whole as soon as the fade has begun (`stageMove`): so is its place.
    // In a cross-over (O27) the frame's place is the arriving end's whole, its name with it, from the move's first frame.
    if (state.done || (state.move === 'reduced-fade' ? state.share > 0 : crossOver && skyCrosses(state.move) ? state.running : changedHands(state))) id = of(leg.to).id;
  }
  return {
    id,
    latDeg: number((place) => place.latDeg),
    lonDeg: number((place) => place.lonDeg),
    heightM: number((place) => place.heightM),
    utcOffsetMinutes: number((place) => place.utcOffsetMinutes),
  };
}

/** The newest move running at this motion time, for the interface's own parts. Null when none runs. */
export function moveNow(mover: Mover, nowBars: MotionBars): MoveNow | null {
  for (let i = mover.legs.length - 1; i >= 0; i -= 1) {
    const leg = mover.legs[i];
    const state = legState(leg, nowBars);
    if (!state.running) continue;
    // A row of Search: while the list closes the interface reads the close alone, whatever the place's bar does beside it.
    const lead = leg.row ? leg : i > 0 && mover.legs[i - 1].row ? mover.legs[i - 1] : null;
    const closing = lead === leg ? state : lead ? legState(lead, nowBars) : null;
    if (lead && closing?.running) return { from: lead.from.address, to: (LIST_ROW_BAR === 'tap' && lead !== leg ? leg : lead).to.address, move: lead.move, state: closing, leads: true };
    return { from: leg.from.address, to: leg.to.address, move: leg.move, state };
  }
  return null;
}

/** Events are held off while any move runs (9.2). */
export function eventsHeldOff(mover: Mover, nowBars: MotionBars): boolean {
  return mover.legs.some((leg) => legState(leg, nowBars).eventsHeldOff);
}
