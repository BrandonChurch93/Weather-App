// The film's cues for the app's events and for the hour hand, read once from the cut list (kit/spec/MOTION.md M6;
// the lead's ruling of Dec 5, 2026, 2:05 AM MT: the film hands the cues once at ready and the runtime fires from
// motion time, so a frame drawn twice is the same). Pure: the cut list in, plain lists out.
//
// The way in is the runtime keeper's: `window.drawn.setCues(cues | null)` and `window.drawn.setHand(script | null)`
// (src/capture/drawn.ts on `agent/motion`). Both are held until set again, and with cues set the natural schedule
// is held off, which is every `hold` of the cue sheet at once.

import { EVENT_NAMES, type EventName } from '../motion/clock';
import { CUTLIST, cueFrame, type FilmCue } from './timeline';
import { motionBars } from './moves';
import { HAND_HOURS } from './settings';

const BEATS_PER_BAR = 4;

/** Which instant of the event stands on the cue's beat, in the cue sheet's own words made into one name. */
export type CueInstant = 'start' | 'peak' | 'let-go' | 'overshoot' | 'touch' | 'launch';

export interface FilmEventCue {
  /** The cue of the cut list that fires it. */
  cue: string;
  /** The film frame the cue stands on. */
  frame: number;
  name: EventName;
  /** What it is fired on, as the cue sheet says (a kind, or a screen and its objects). */
  on: string | null;
  /** The bar, as motion bars, of the instant the cue names. */
  atBars: number;
  instant: CueInstant;
  /** Where the cue sheet says the event starts before its instant (`it starts on 37.1`): that bar. Else null. */
  startsAtBars: number | null;
  /** Beats from the start to the instant where the cue sheet gives the start; else null: the event's written length. */
  beatsToInstant: number | null;
}

const INSTANTS: Record<string, CueInstant> = {
  start: 'start',
  'start of the rise': 'start',
  peak: 'peak',
  'the let-go': 'let-go',
  'the overshoot': 'overshoot',
  'the touch': 'touch',
  launch: 'launch',
};

/**
 * The cues that run a whole bar (a line of the small things' builder, Dec 12, 2026): `tour:hours`, "The hour sculptures
 * glint in order from now, one on each half beat of the bar". One written glint is 0.75 beat, so the cue is handed
 * with the bar's length and Tonight's drawer (src/world/small) times each hour's star from the cue's start.
 * `tour:drip` (a line of the week icons' builder, Dec 12, 2026), "A drop falls from each rainy day's icon, the second on
 * 22.3": one written drip is 2 beats and would end as the second drop is let go, so the cue is handed with the bar's
 * length and the week icons' drawer (src/world/family) times both drops from the cue's start.
 */
const A_WHOLE_BAR = ['tonight, hour sculptures', 'this week, rainy days'];

/** The objects that are the film's own, not the app's: their cues are drawn by the film (src/film/shots/home.ts). */
const THE_FILMS_OWN = ['home screen icon'];

const frameOfBeat = (at: string): number => {
  for (const bar of CUTLIST.bars) for (const cell of bar.cells) if (cell.at === at) return cell.frame;
  throw new Error(`cut/CUTLIST.json has no beat ${at}.`);
};

function eventCue(cue: FilmCue): FilmEventCue {
  const [what, rest] = (cue.instant ?? 'start').split(';').map((part) => part.trim());
  const instant = INSTANTS[what];
  if (!instant) throw new Error(`The cue ${cue.id} names an instant the film does not know: \`${cue.instant}\`.`);
  const startsOn = /^it starts on (\d+\.\d\+?)$/.exec(rest ?? '')?.[1] ?? null;
  const atBars = motionBars(cue.frame);
  const startsAtBars = startsOn === null ? null : motionBars(frameOfBeat(startsOn));
  return {
    cue: cue.id,
    frame: cue.frame,
    name: cue.fires as EventName,
    on: cue.on ?? null,
    atBars,
    instant,
    startsAtBars,
    beatsToInstant: startsAtBars === null ? null : Math.round((atBars - startsAtBars) * BEATS_PER_BAR * 1000) / 1000,
  };
}

/** Every event of the app the cue sheet fires, in frame order. */
export function filmEventCues(): FilmEventCue[] {
  return [...CUTLIST.cues]
    .filter((cue) => typeof cue.fires === 'string' && (EVENT_NAMES as readonly string[]).includes(cue.fires) && !THE_FILMS_OWN.includes(cue.on ?? ''))
    .sort((a, b) => a.frame - b.frame)
    .map(eventCue);
}

/** One cue as the runtime takes it (`FilmCue` of src/motion/events.ts, through `window.drawn.setCues`). */
export interface CueForTheApp { name: EventName; atBars: number; lengthBeats: number | null; instant: CueInstant; on?: string; startBars?: number; heldFromBars?: number }

/**
 * The cue sheet's events as they are handed to the app, once, at ready. A cue's length is the event's own written
 * one (null), but for a cue that runs a whole bar (`A_WHOLE_BAR`). Where the cue sheet names the event's start (the mercury on 37.1, the funnel on 41.1) the start is
 * handed too, and the runtime fits the event to both.
 *
 * Where a `hold` of the cue sheet ends in the cue (the hold names the cue's event, and the cue is the next to fire
 * it), the bar the hold starts on is handed as `heldFromBars` (`FilmCue` of src/motion/events.ts; the runtime
 * keeper's words: the `fromBars` of the hold whose `untilBars` is the cue's `atBars`). The runtime reads it for
 * `bow.shoot`: from `closeups:back` (43.1) the bow of `hand:bow` is no longer standing, it waits, dark, until
 * `closeups:bow` (43.2) launches it. Where several holds end in one cue (`lightning.glow` is held from `street:open`,
 * `tour:map` and `desk:gather`, all until `desk:glow`), the first of them is the bar the event is held from.
 */
export function cuesForTheApp(): CueForTheApp[] {
  const holds = filmHolds();
  return filmEventCues().map((cue) => {
    const ending = holds.filter((hold) => hold.name === cue.name && hold.untilBars === cue.atBars);
    const heldFromBars = ending.length === 0 ? null : Math.min(...ending.map((hold) => hold.fromBars));
    return {
      name: cue.name,
      atBars: cue.atBars,
      lengthBeats: A_WHOLE_BAR.includes(cue.on ?? '') ? BEATS_PER_BAR : null,
      instant: cue.instant,
      ...(cue.on === null ? {} : { on: cue.on }),
      ...(cue.startsAtBars === null ? {} : { startBars: cue.startsAtBars }),
      ...(heldFromBars === null ? {} : { heldFromBars }),
    };
  });
}

export interface FilmHold {
  /** The cue from which the event is held off. */
  cue: string;
  name: EventName;
  fromBars: number;
  /** The bar of the next cue that fires it; null: held to the end. */
  untilBars: number | null;
}

/** Every `hold` of the cue sheet: the event is not to fire by itself from the cue until a cue fires it. */
export function filmHolds(): FilmHold[] {
  const fired = filmEventCues();
  const holds: FilmHold[] = [];
  for (const cue of [...CUTLIST.cues].sort((a, b) => a.frame - b.frame)) {
    for (const name of cue.hold ?? []) {
      if (!(EVENT_NAMES as readonly string[]).includes(name)) throw new Error(`The cue ${cue.id} holds \`${name}\`, which is not an event of the motion unit.`);
      const fromBars = motionBars(cue.frame);
      const next = fired.find((one) => one.name === name && one.atBars >= fromBars);
      holds.push({ cue: cue.id, name: name as EventName, fromBars, untilBars: next ? next.atBars : null });
    }
  }
  return holds;
}

/** The hours of `hand:close` to `hand:now`, as the runtime's scripted hand takes them. */
export interface FilmHand {
  /** The thumb is down on the point of light. */
  fromBars: number;
  /** It lets go: the point lands exactly `hours` on. */
  landBars: number;
  hours: number;
  /** The tap on NOW: from here the app's own hour-to-hour move brings the hour back. */
  backBars: number;
}

export function filmHand(): FilmHand {
  return {
    fromBars: motionBars(cueFrame('hand:close')),
    landBars: motionBars(cueFrame('hand:turn')),
    hours: HAND_HOURS,
    backBars: motionBars(cueFrame('hand:now')),
  };
}
