// 2b. Events in the runtime (kit/spec/MOTION.md, M6; 2.1 Natural schedule;
// 3.0; 9.2 Laws for every move; the ruling after 9.7 for `bow.shoot`).
// One pure function gives the events running at a motion time: the kind's
// natural schedule, held off by the moves it is told of, or the film's cues
// in its place; and `bow.shoot` as part of a move that brings `rainbow`.

import type { MotionBars } from '../core/time';
import { barsOfBeats, beatsOfBars, eventSchedule, eventsAt, type Beats, type EventInstant, type EventLine, type EventName, type EventState, type Share } from './clock';
import { EVENT_FORMS, KIND_EVENT_LINES, SCREEN_EVENT_LINES, eventForm } from './eventLines';
import { ease } from './ease';
import { bowLaunchBeat, type MoveSpec } from './moves';
import { BOW_FADE_BEATS, MOVE_MEMORY_BARS, OLD_GOES, REDUCED_COUNT_SHARE, REDUCED_STRENGTH } from './settings';
import { cloudedOverWay } from './travellers';

export { EVENT_FORMS, KIND_EVENT_LINES, SCREEN_EVENT_LINES, eventForm };

/**
 * One cue of the film (kit/spec/FILM.md, the fields `fires`, `on`, `instant`).
 * `atBars` is where the named instant of the event stands (the start where
 * none is named). `lengthBeats` null: the event's written length on the kind
 * the cue names in `on`, or on the kind in view. `startBars`, where the cue
 * sheet says where the event starts: the event is then fitted, start on
 * `startBars` and the instant on `atBars`, and runs its written rest after it.
 */
export interface FilmCue {
  name: EventName; atBars: MotionBars; lengthBeats: Beats | null; instant?: EventInstant; startBars?: MotionBars; on?: string;
  /**
   * For a `bow.shoot` that is not the first of its list: the motion bar the cue sheet holds the bow off from (the
   * start of the hold that names `bow.shoot` and ends in this cue). From that bar until the cue's launch the bow is
   * handed as waiting and the world keeps it dark. Absent: not held, and the bow an earlier cue landed stands until
   * this cue launches it again. The first `bow.shoot` of a list needs none: it waits from the start of motion time.
   */
  heldFromBars?: MotionBars;
}
/** A cue with its numbers worked out: where it starts, where its instant stands, where it ends. */
export interface CueSpan { cue: FilmCue; startBars: MotionBars; atBars: MotionBars; endBars: MotionBars; instantShare: Share }

/** The kind a cue names in `on` (its first word that is a kind), or the kind in view. */
function kindOfCue(cue: FilmCue, kindInView: string | null): string | null {
  const named = (cue.on ?? '').split(/[\s,]+/).find((word) => word in KIND_EVENT_LINES);
  return named ?? kindInView;
}
/** What is wrong with a cue, or null. A cue that names an instant the event's written form does not have cannot be placed. */
export function cueFault(cue: FilmCue, kindInView: string | null = null): string | null {
  if (!(cue.name in EVENT_FORMS)) return `${String(cue.name)} is not an event of kit/spec/MOTION.md`;
  const form = eventForm(cue.name, kindOfCue(cue, kindInView));
  const length = cue.lengthBeats ?? form.lengthBeats;
  if (!(length > 0)) return `${cue.name} at bar ${cue.atBars} has no length`;
  const instant = cue.instant ?? 'start';
  if (instant !== 'start' && form.instants?.[instant] === undefined) return `${cue.name} at bar ${cue.atBars}: its written form has no instant "${instant}"`;
  if (cue.startBars !== undefined && cue.startBars > cue.atBars) return `${cue.name} at bar ${cue.atBars} starts after its own instant`;
  if (cue.heldFromBars !== undefined && cue.heldFromBars > cue.atBars) return `${cue.name} at bar ${cue.atBars} is held from after its own instant`;
  return null;
}
/** A cue's span on the kind in view. Throws on a cue that cannot be placed: a cue is never dropped in silence. */
export function cueSpan(cue: FilmCue, kindInView: string | null): CueSpan {
  const fault = cueFault(cue, kindInView);
  if (fault) throw new Error(`A cue of the film cannot be placed: ${fault}.`);
  const form = eventForm(cue.name, kindOfCue(cue, kindInView));
  const instant = cue.instant ?? 'start';
  const offset = instant === 'start' ? 0 : form.instants![instant]!;
  // A length the cue gives stretches the written form as a whole; its instant keeps its share of it.
  const length = cue.lengthBeats ?? form.lengthBeats;
  const instantShare = offset / form.lengthBeats;
  const startBars = cue.startBars ?? cue.atBars - barsOfBeats(length * instantShare);
  return { cue, startBars, atBars: cue.atBars, endBars: cue.atBars + barsOfBeats(length * (1 - instantShare)), instantShare };
}
/** The share of a cued event at `motionBars`: the instant's own share on `atBars`, straight on each side of it. Null: not running. */
export function cueShare(span: CueSpan, motionBars: MotionBars): Share | null {
  if (motionBars < span.startBars || motionBars >= span.endBars) return null;
  if (motionBars < span.atBars) return span.instantShare * ((motionBars - span.startBars) / (span.atBars - span.startBars));
  return span.instantShare + (1 - span.instantShare) * ((motionBars - span.atBars) / (span.endBars - span.atBars));
}

/** A move the events are told of: its span, its spec and the kinds at its two ends. */
export interface EventMove {
  startBars: MotionBars; endBars: MotionBars; spec: MoveSpec; fromKind: string | null; toKind: string | null; reduced: boolean;
  /** The bar the schedule is held off from, where it is not the move's own start: the opening holds it off from before it began (`FROM_BEFORE`). */
  heldFromBars?: MotionBars;
  /**
   * A move turned back inside itself (src/motion/mover.ts, `Leg.turned`): the bar it would have ended on. `endBars` is then the bar it
   * is home on. Until then what it brings is read backward, as its picture is; home, it brings nothing: nothing arrived.
   */
  turnedEndBars?: MotionBars;
  /** Turned a second time, the move goes on again to its end (`endBars`), read on its first clock as far as that end and as any move after it. */
  again?: boolean;
  /** The start of the leg that carries the record since a turn (`moveTold`): the leg's own start is not the record's. */
  byBars?: MotionBars;
}
/** A running move as the events are told of it (src/motion/mover.ts, `Leg`). */
export interface ToldLeg { startedAtBars: MotionBars; move: MoveSpec; turned?: MoveSpec }
/**
 * The record of `leg` among `moves`: undefined where the events are not yet told of it. Row 570: a way back turned inside its move
 * (`leg.turned`) has no record of its own: it takes the record of the move it turned in, still running, and that record is from then
 * read backward (`turnedEndBars`). Turned again, the leg that goes on takes the same record (`again`), where it is the one move
 * running (`alone`). So one move turned any number of times is one record: the schedule is held off from its first start to its
 * last end, and it brings its events once. The caller sets the record's `endBars` to the leg's end.
 */
export function moveTold(moves: readonly EventMove[], leg: ToldLeg, motionBars: MotionBars, alone: boolean): EventMove | undefined {
  const own = moves.find((one) => (one.byBars === undefined ? one.startBars === leg.startedAtBars && one.spec === leg.move : one.byBars === leg.startedAtBars));
  if (own || !(leg.turned || alone)) return own;
  const live = moves.find((one) => one.endBars > motionBars && (one.turnedEndBars !== undefined || (leg.turned !== undefined && one.spec === leg.turned)));
  if (!live) return undefined;
  live.turnedEndBars ??= live.endBars;
  live.byBars = leg.startedAtBars;
  if (leg.turned) delete live.again;
  else live.again = true;
  return live;
}
/**
 * The opening is where the app begins (9.3): no event of the schedule began before it. The schedule repeats, so
 * without this an event whose start falls before bar 0 would be found running on the first frames.
 */
export const FROM_BEFORE: MotionBars = Number.NEGATIVE_INFINITY;
/** One event running in a frame. */
export interface RunningEvent extends EventState {
  /** The kind the event is for: the kind of the schedule, the kind a move arrives at, the cue sheet's `on`; null: a cue that names none. A drawer draws it only on that kind (`eventsForDrawers`). */
  on: string | null;
  /** 1, or less where reduced motion asks for less (`sunbreak` at half strength). */
  strength: number;
  /** Where it comes from: the natural schedule, a cue of the film, or a move. */
  by: 'schedule' | 'cue' | 'move';
  /** `bow.shoot` under reduced motion is a fade where the bow stands, with no run and no head. */
  fade: boolean;
  /** True for an event of arrival that a cue holds off: it has not begun (`bow.shoot` before its cue's start; its share is 0). */
  waiting?: boolean;
  /** True where `bow.shoot` is the bow leaving (9.4, a move that takes the bow away): its share is how far the bow has thinned from its end back to the cloud. */
  leaving?: boolean;
}
export interface EventsInput {
  seed: number;
  /** The kind in view. */
  kind: string | null;
  motionBars: MotionBars;
  /** The moves running or lately ended. */
  moves: readonly EventMove[];
  /**
   * The film's cues. Not null: the natural schedule is held off and only these fire (M6); and an event the
   * list cues itself (`bow.shoot`, an event of arrival) is not fired by a move as well: the cue sheet holds it.
   */
  cues: readonly FilmCue[] | null;
  reducedMotion: boolean;
  /** The screen in view where it has lines of its own (`SCREEN_EVENT_LINES`: `map`). Left out or null: the kind's lines alone. */
  screen?: string | null;
}

/** The lines of a kind as reduced motion leaves them (2.1): no event that flashes, jumps or gusts; half the count of the rest but `sunbreak`, which stays. */
export function linesFor(kind: string | null, reducedMotion: boolean): readonly EventLine[] {
  const lines = kind === null ? [] : KIND_EVENT_LINES[kind] ?? [];
  if (!reducedMotion) return lines;
  return lines
    .filter((line) => line.name !== 'gust' && line.name !== 'lightning.glow' && line.name !== 'lightning.strike')
    .map((line) => (line.name === 'sunbreak' ? line : { ...line, timesPerSchedule: Math.floor(line.timesPerSchedule * REDUCED_COUNT_SHARE) }));
}
/**
 * A screen's own lines beside the kind's (8.2, the Map's `twinkle`), as reduced motion leaves them: none ("Reduced: no `twinkle`").
 * They are scheduled as an object of their own (`screen:<name>`), so no start of a kind's schedule moves by them and a kind
 * whose beats are nearly all taken (`cold`) still has room.
 */
export function screenLinesFor(screen: string | null | undefined, reducedMotion: boolean): readonly EventLine[] {
  return reducedMotion || screen === null || screen === undefined ? [] : SCREEN_EVENT_LINES[screen] ?? [];
}
const strengthOf = (name: EventName, reducedMotion: boolean): number => (reducedMotion && name === 'sunbreak' ? REDUCED_STRENGTH : 1);

/**
 * `bow.shoot` in a move that brings `rainbow`: it launches so that it lands
 * on the move's last beat (2 beats before the end of a move of 4 beats or
 * more, on the last beat of a shorter one). Under reduced motion it is a
 * fade of 2 beats that starts when the move's own fade ends. Null: the move
 * brings no bow, or the bow is not on its way at this time.
 *
 * A screen change into Now brings the bow though the kind is `rainbow` at
 * both ends, for the screen it comes from holds no bow (9.4): from the
 * move's start to the launch the event waits (no bow yet). A screen change
 * out of Now takes the bow away: the event is `leaving`, its share running
 * over the move's first beats (as many as the launch stands before a move's
 * end) and held whole from there to the move's end, so no bow stands over
 * the screen that arrives. A change of kind or of place away from `rainbow`
 * takes it away the same way (3.6: it leaves by thinning away from its end),
 * over the travel in which the old sculpture goes (`OLD_GOES`: the move's
 * first beat on every spec), so no bow stands once its cloud is vapour.
 * Under reduced motion neither gives an event: the move's fade takes the bow.
 */
export function bowShootAt(move: EventMove, motionBars: MotionBars): RunningEvent | null {
  // A screen change names its two screens in its spec (`screenMove`), and its reduced form keeps them (`reducedMove`).
  // Search is a sheet over the screen under it, no screen change: its reduced form is told from a screen's by its name alone.
  const sheet = move.spec.from === 'search' || move.spec.to === 'search';
  const screens = (move.spec.name === 'screen-to-screen' || move.spec.name === 'reduced-fade') && move.spec.from !== move.spec.to && !sheet;
  const intoNow = screens && move.spec.to === 'now';
  const outOfNow = screens && move.spec.from === 'now';
  const leadBeats = move.spec.lengthBeats - bowLaunchBeat(move.spec);
  // A move that changes the kind or the place away from `rainbow` takes the bow away too, over the travel in which the old sculpture goes.
  const oldGoes = screens ? undefined : move.spec.travels.find((one) => OLD_GOES.includes(one.name));
  const kindOut = oldGoes !== undefined && move.fromKind === 'rainbow' && move.toKind !== 'rainbow';
  if (outOfNow || kindOut) {
    if (move.fromKind !== 'rainbow' || move.reduced || motionBars < move.startBars || motionBars >= move.endBars) return null;
    // LAB (the stage seat's cell, by the keeper's word of 6:21 PM MT, Dec 14, 2026; lands nowhere): where the showcase changes hands under vapour on its way
    // (travellers.ts, `CARRIED_UNDER_VAPOUR`) the bow has thinned away by the way at which the old glass is clouded over, the traveller's own way as the mover reckons it.
    const carried = outOfNow ? move.spec.travels.find((one) => cloudedOverWay(one.name) !== null) : undefined;
    if (carried) {
      const beat = ((motionBars - move.startBars) / (move.endBars - move.startBars)) * move.spec.lengthBeats, span = carried.toBeat - carried.fromBeat;
      const local = span <= 0 ? (beat >= carried.toBeat ? 1 : 0) : Math.min(Math.max((beat - carried.fromBeat) / span, 0), 1);
      const way = carried.word === 'form' || carried.word === 'unform' ? local : ease(carried.word, local);
      return { name: 'bow.shoot', share: Math.min(way / cloudedOverWay(carried.name)!, 1), startBars: move.startBars, strength: 1, by: 'move', fade: false, on: 'rainbow', leaving: true };
    }
    const share: Share = Math.min((motionBars - move.startBars) / barsOfBeats(kindOut ? oldGoes.toBeat : leadBeats), 1);
    return { name: 'bow.shoot', share, startBars: move.startBars, strength: 1, by: 'move', fade: false, on: 'rainbow', leaving: true };
  }
  if (move.toKind !== 'rainbow' || (move.fromKind === 'rainbow' && !intoNow)) return null;
  // LAB (the stage seat's cell; lands nowhere): the mirror of the leaving above (9.4: "The same move run the other way"). Into Now by a traveller that changes
  // hands under vapour, the bow waits while the showcase's glass is still clouded over and grows from there to the move's end, by the traveller's own way.
  const comes = intoNow && !move.reduced ? move.spec.travels.find((one) => cloudedOverWay(one.name) !== null) : undefined;
  if (comes) {
    if (motionBars < move.startBars || motionBars >= move.endBars) return null;
    const beat = ((motionBars - move.startBars) / (move.endBars - move.startBars)) * move.spec.lengthBeats, span = comes.toBeat - comes.fromBeat;
    const local = span <= 0 ? (beat >= comes.toBeat ? 1 : 0) : Math.min(Math.max((beat - comes.fromBeat) / span, 0), 1);
    const way = comes.word === 'form' || comes.word === 'unform' ? 1 - local : ease(comes.word, 1 - local);
    const share: Share = 1 - Math.min(way / cloudedOverWay(comes.name)!, 1);
    const launchBars = move.endBars - barsOfBeats(leadBeats);
    return share > 0 ? { name: 'bow.shoot', share, startBars: launchBars, strength: 1, by: 'move', fade: false, on: 'rainbow' }
      : { name: 'bow.shoot', share: 0, startBars: launchBars, strength: 1, by: 'move', fade: false, on: 'rainbow', waiting: true };
  }
  const lengthBeats = move.reduced ? BOW_FADE_BEATS : leadBeats;
  const startBars = move.reduced ? move.endBars : move.endBars - barsOfBeats(lengthBeats);
  const share: Share = (motionBars - startBars) / barsOfBeats(lengthBeats);
  if (intoNow && share < 0 && motionBars >= move.startBars) return { name: 'bow.shoot', share: 0, startBars, strength: 1, by: 'move', fade: move.reduced, on: 'rainbow', waiting: true };
  if (share < 0 || share >= 1) return null;
  return { name: 'bow.shoot', share, startBars, strength: 1, by: 'move', fade: move.reduced, on: 'rainbow' };
}

/** The events of arrival handed as waiting while their move still runs (see `arrivalEventsAt`). */
const ARRIVAL_WAITS: readonly EventName[] = ['mercury.set'];

/**
 * The events of arrival (`frost.grow`, `mercury.set`, `funnel.touch`: 3.0, 3.9, 3.17, 3.19): once, on the
 * move's end, which is the first beat after it, in a move that brings the kind. Not under reduced motion,
 * where the object arrives as it is after the event.
 */
export function arrivalEventsAt(move: EventMove, motionBars: MotionBars): RunningEvent[] {
  if (move.reduced || move.toKind === null || move.toKind === move.fromKind) return [];
  const running: RunningEvent[] = [];
  for (const line of KIND_EVENT_LINES[move.toKind] ?? []) {
    if (!line.arrival) continue;
    const share: Share = beatsOfBars(motionBars - move.endBars) / line.lengthBeats;
    if (share >= 0 && share < 1) running.push({ name: line.name, share, startBars: move.endBars, strength: 1, by: 'move', fade: false, on: move.toKind });
    // The family's line (Dec 11, 2026): while the move that brings the kind still runs, `mercury.set` is handed as waiting, as a cue's hold hands it, so the liquid stands in the bulb while its
    // glass forms and does not fall from its level to the bulb in one frame on the move's end.
    else if (share < 0 && ARRIVAL_WAITS.includes(line.name) && motionBars >= move.startBars) running.push({ name: line.name, share: 0, startBars: move.endBars, strength: 1, by: 'move', fade: false, on: move.toKind, waiting: true });
  }
  return running;
}

/** The moves the events still need at `motionBars`: those begun, and ended less than one schedule ago. */
export function movesRemembered(moves: readonly EventMove[], motionBars: MotionBars): EventMove[] {
  return moves.filter((one) => one.endBars + MOVE_MEMORY_BARS > motionBars && one.startBars <= motionBars);
}

/**
 * The events a frame's drawers are handed: a drawer draws an event only on the kind it names. An event whose `on`
 * is a kind the frame does not draw reaches no drawer (a cue of one kind still running when a cut brings another).
 * `kinds` are the kinds the frame draws: its own, and inside a move the two its air is between. An event with no
 * `on` (a cue that names none) reaches every kind.
 *
 * `screen` (a line of the small things' builder, Dec 12, 2026): the route of the screen the frame draws. A cue the cue
 * sheet fires on a screen and its objects (`tonight, hour sculptures`: the first words before the comma are the route)
 * reaches that screen's drawers, with its `on` as written, and the drawer of those objects reads it by that `on`.
 * Without it such a cue reached no drawer at all.
 *
 * `SCREEN_WORDS` (a line of the week icons' builder, Dec 12, 2026): where the cue sheet names a screen by its title and
 * not by its route (`this week, rainy days`: the route is `week`), the title's route.
 */
export const SCREEN_WORDS: Readonly<Record<string, string>> = { 'this week': 'week' };
export function eventsForDrawers<T extends { on: string | null }>(events: readonly T[], kinds: readonly unknown[], screen: string | null = null): T[] {
  const routeOf = (on: string): string => { const words = on.split(',')[0].trim(); return SCREEN_WORDS[words] ?? words; };
  return events.filter((one) => one.on === null || kinds.includes(one.on) || (screen !== null && one.on.includes(',') && routeOf(one.on) === screen));
}

/**
 * The cued `bow.shoot` that waits at `motionBars`, or null (the lead's ruling, Dec 5, 2026, 2:00 PM MT). A bow waits
 * (a) before the first bow cue of the list, from the start of motion time until that cue's launch; (b) before a later
 * bow cue only inside a hold, from the cue's `heldFromBars` until its launch. Between a bow that has landed and a
 * later cue with no hold nothing waits, and the bow stands. (c) The list never holds a waiting bow beside a running
 * one, nor two waiting: a running one wins, and of two that wait the nearer launch.
 */
export function bowWaiting(cues: readonly FilmCue[], kindInView: string | null, motionBars: MotionBars): FilmCue | null {
  const bows = cues.filter((cue) => cue.name === 'bow.shoot').map((cue) => cueSpan(cue, kindInView));
  if (bows.some((span) => cueShare(span, motionBars) !== null)) return null;
  const firstStart = Math.min(...bows.map((span) => span.startBars));
  let nearest: CueSpan | null = null;
  for (const span of bows) {
    if (motionBars >= span.startBars) continue;
    const first = span.startBars === firstStart;
    const held = span.cue.heldFromBars !== undefined && motionBars >= span.cue.heldFromBars;
    if ((first || held) && (nearest === null || span.startBars < nearest.startBars)) nearest = span;
  }
  return nearest ? nearest.cue : null;
}

/** The events running at one motion time, in the order: the schedule or the cues, then what the moves bring. */
export function eventsOfFrame(input: EventsInput): RunningEvent[] {
  const running: RunningEvent[] = [];
  const cued = new Set<EventName>();
  if (input.cues !== null) {
    const waits = bowWaiting(input.cues, input.kind, input.motionBars);
    for (const cue of input.cues) {
      cued.add(cue.name);
      const span = cueSpan(cue, input.kind);
      const share = cueShare(span, input.motionBars);
      if (share !== null) running.push({ name: cue.name, share, startBars: span.startBars, strength: strengthOf(cue.name, input.reducedMotion), by: 'cue', fade: input.reducedMotion && cue.name === 'bow.shoot', on: cue.on ?? null });
      if (cue === waits) running.push({ name: cue.name, share: 0, startBars: span.startBars, strength: 1, by: 'cue', fade: input.reducedMotion, on: cue.on ?? null, waiting: true });
    }
  } else if (input.kind !== null) {
    // A natural schedule by its name: its events that run now, the moves holding it off.
    const natural = (name: string, lines: readonly EventLine[]): void => {
      const heldOff = input.moves.map((move) => ({ startBars: move.heldFromBars ?? move.startBars, endBars: move.endBars }));
      for (const one of eventsAt(eventSchedule(input.seed, name, lines), input.motionBars, heldOff)) running.push({ ...one, strength: strengthOf(one.name, input.reducedMotion), by: 'schedule', fade: false, on: input.kind });
    };
    const lines = linesFor(input.kind, input.reducedMotion);
    if (lines.some((line) => line.timesPerSchedule > 0)) natural(`showcase:${input.kind}`, lines);
    const screens = screenLinesFor(input.screen, input.reducedMotion);
    if (screens.length > 0) natural(`screen:${input.screen}`, screens);
  }
  for (const told of input.moves) {
    const left = told.endBars - input.motionBars;
    // Turned and home: nothing arrived. Turned again and ended: a move as any other.
    if (told.turnedEndBars !== undefined && !told.again && left <= 0) continue;
    // Turned, and on its way: the move as it was first told, at the bar it stood on when its picture was this one. It ran by its own clock
    // (a live move is lengthened to end on a beat), a turned way runs by its written beats: `pace` is the one over the other. Turned back
    // it is read from its start, that far from home; turned again, from its end, that far from it.
    const first = told.turnedEndBars !== undefined && left > 0;
    const move = first ? { ...told, endBars: told.turnedEndBars! } : told;
    const pace = (move.endBars - told.startBars) / barsOfBeats(told.spec.lengthBeats);
    const at = first ? (told.again ? move.endBars - left * pace : told.startBars + left * pace) : input.motionBars;
    const bow = cued.has('bow.shoot') ? null : bowShootAt(move, at);
    if (bow) running.push(bow);
    for (const one of arrivalEventsAt(move, at)) if (!cued.has(one.name)) running.push(one);
  }
  return running;
}
