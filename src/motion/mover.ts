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
import { MOVES, fallInTheAir, hourMove, kindShortMove, moveState, reducedMove, reverseMove, screenMove, sizeMove, type MoveSpec, type MoveState } from './moves';
import { MAP_STEP_BEATS, MAX_RUNNING_MOVES, MINUTES_PER_HOUR, SIZE_RING, SKY_CROSSES_OVER } from './settings';
import { changedHands, fallStops, skyCrosses, skyFromShare, stageMove, travelPlace, type StagedMove } from './stageMove';

/** A state a move starts or ends in: the address, and the layout the frame has. */
export interface Shown {
  address: Address;
  layout: Layout;
  /** On Search only: the address of the screen underneath, as the frame's store holds it when the state is asked for. */
  under?: Address | null;
}
/** One move running. */
export interface Leg {
  from: Shown; to: Shown; move: MoveSpec; startedAtBars: MotionBars; film: boolean;
  /** The way back of a move between two screens turned back inside itself (`startLeg`): the move it turned in, which it is staged by, read backward (`moverStaged`). */
  turned?: MoveSpec;
}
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
}
/** What a screen reads of the frame's move. */
export interface MoveNow { from: Address; to: Address; move: MoveSpec; state: MoveState }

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
/**
 * The way back of a move turned back inside itself (`startLeg`) is that move read backward: this is its frame, as far past its start
 * as the way back is before its end. Null for every other leg, and where the way back is not running.
 */
export function turnedState(leg: Leg, nowBars: MotionBars): MoveState | null {
  const state = leg.turned ? legState(leg, nowBars) : null;
  return state?.running ? moveState(leg.turned!, leg.startedAtBars, leg.startedAtBars + state.endBars - nowBars, { film: true }) : null;
}
/** Whether a running leg's words stand on the end it arrives at (`changedHands`): for a way back turned inside its move, where that move's did not yet. */
export function legHanded(leg: Leg, state: MoveState, nowBars: MotionBars): boolean {
  const there = turnedState(leg, nowBars);
  return there ? !changedHands(there) : changedHands(state);
}

function startLeg(mover: Mover, to: Shown, nowBars: MotionBars, underFinger = false): Mover {
  const from = moverTarget({ ...mover, queued: null });
  const between = moveBetween(from, to, undefined, underFinger);
  // Place to place turned back inside itself (the lead's rulings D1826, term 4, and D1849, Dec 14, 2026): both ways of it are the one
  // row of the table, so the way back was a second whole move laid over the first: the place being arrived at stood whole in one frame
  // (its body and its words), and its words then stood about a beat before they dipped. The way back is the move it turned in run the
  // other way (`reverseMove`), and so one leg read backward as a screen's is (row 570, below): the words go back out as they came in.
  const turnsIn = between && mover.legs.length === 1 && !mover.reducedMotion ? mover.legs[0] : null;
  const move = turnsIn && between && between.name === 'place-to-place' && turnsIn.move.name === 'place-to-place' && !turnsIn.move.back && sameShown(turnsIn.from, to) && legState(turnsIn, nowBars).running
    ? reverseMove(turnsIn.move) : between;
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
  const sized = move.name === 'size-to-size';
  // Row 570 (Dec 14, 2026): the same for a move between two screens whose way back is its mirror (`MoveSpec.back`: one of the two is the other
  // run the other way), where it is the one move running. As two legs one over the other, Now to Tonight turned back at a fifth of its way took
  // the showcase and the ring in one frame, stood Tonight's interface whole in one frame, and was about 5 beats coming home.
  const mirrors = sized || (mover.legs.length === 1 && !move.back !== !last.move.back);
  const ran = last && !mover.reducedMotion && last.move.name === move.name && mirrors && sameShown(last.from, to) ? legState(last, nowBars) : null;
  if (ran?.running) {
    const back: Leg = { from, to, move, startedAtBars: nowBars - barsOfBeats((1 - ran.share) * move.lengthBeats), film: true };
    if (sized) return { ...mover, legs: [...mover.legs.slice(0, -1), { ...last, startedAtBars: last.startedAtBars - barsOfBeats(last.move.lengthBeats), film: true }, back], queued: null };
    // Turned a second time, the way is the first move again, as a film leg that far on. Else the way back is staged by the move it turned in
    // read backward (`turnedState`: the fall's two words, the air, the numbers and the hands with the things). The state under it is the
    // one that move was going to.
    return { ...mover, shown: last.to, legs: [last.turned ? back : { ...back, turned: last.move }], queued: null };
  }
  const leg: Leg = { from, to, move: mover.reducedMotion ? reducedMove(move) : move, startedAtBars: nowBars, film: false };
  return { ...mover, legs: [...mover.legs, leg], queued: null };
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
  // A way back turned inside its move ends with its fall whole again (`moverStaged`): it leaves no word of a fall behind it.
  const landed = [...(mover.landed ?? []), ...mover.legs.slice(0, lastDone + 1)].filter((leg) => !leg.turned && fallInTheAir(legState(leg, nowBars)));
  const kept: Mover = landed.length ? { ...mover, landed } : withoutLanded(mover);
  let next: Mover = lastDone < 0 ? kept : { ...kept, shown: mover.legs[lastDone].to, legs: mover.legs.slice(lastDone + 1) };
  if (next.queued && next.legs.length < (underFinger ? 1 : MAX_RUNNING_MOVES)) next = startLeg(next, next.queued, nowBars, underFinger);
  return next;
}

/** The app's state at this frame. Where it differs from where the mover is heading, a move starts at this frame's motion time. */
export function moverFollow(mover: Mover, next: Shown, nowBars: MotionBars, options: { underFinger?: boolean } = {}): Mover {
  const settled = moverSettle(mover, nowBars, options.underFinger);
  if (sameShown(moverTarget(settled), next)) return settled;
  // Under the finger only one change runs at a time (9.5): the newest kind waits for the one running.
  if (settled.legs.length >= (options.underFinger ? 1 : MAX_RUNNING_MOVES)) return { ...settled, queued: next };
  return startLeg(settled, next, nowBars, options.underFinger);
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
  for (const leg of mover.legs) {
    const state = legState(leg, nowBars);
    const plain = plainOf(leg.to);
    if (leg.turned) {
      // The way back of a move turned inside itself is that move's own frame (`turnedState`), from the state it left to the one it was
      // going to: the fall it stopped is not started anew at the turn and nothing in the air goes in one frame; the beats since the
      // stop run back to none, and at home the fall is whole.
      const there = turnedState(leg, nowBars);
      if (there) {
        const away = plainOf(leg.from), stops = fallStops(plain, away) ? fallWords(plain.air.kind, there) : null;
        staged = stageMove(plain, stops ? stage(leg.from, stops) : away, there, crossOver, { from: leg.to.address.place, to: leg.from.address.place });
      } else staged = plain;
      continue;
    }
    const words = fallStops(staged, plain) ? fallWords(staged.air.kind, state) : null;
    staged = stageMove(staged, words ? stage(leg.to, words) : plain, state, crossOver, { from: leg.from.address.place, to: leg.to.address.place });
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
    const there = turnedState(leg, nowBars);
    const place = there ? 1 - numberPlace(there, crossOver) : numberPlace(legState(leg, nowBars), crossOver);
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
    if (state.done || (state.move === 'reduced-fade' ? state.share > 0 : crossOver && skyCrosses(state.move) ? state.running : legHanded(leg, state, nowBars))) id = of(leg.to).id;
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
    if (state.running) return { from: leg.from.address, to: leg.to.address, move: leg.move, state };
  }
  return null;
}

/** Events are held off while any move runs (9.2). */
export function eventsHeldOff(mover: Mover, nowBars: MotionBars): boolean {
  return mover.legs.some((leg) => legState(leg, nowBars).eventsHeldOff);
}
