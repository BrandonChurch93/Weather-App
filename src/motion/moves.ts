// 3. The moves (kit/spec/MOTION.md, 9.2 to 9.4). One typed table, and
// `moveState`, a pure function of the move, the bar it started on and the bar
// it is now. A move never changes motion time: the weather keeps its own
// clock through every move (9.2, M11), and `MoveState.weatherBars` hands the
// caller that same motion time back so a test can prove it.

import type { MotionBars } from '../core/time';
import { barsOfBeats, beatsOfBars, clamp01, type Beats, type Share } from './clock';
import { ease, form, timeOfWay, unform, type EaseWord, type GlassState, type MoveWord } from './ease';
import {
  CROWN_AT_SEA_WAY,
  ARRIVAL_GAP_BEATS, BOW_LEAD_BEATS, BOW_LONG_MOVE_BEATS, FALL_AFTER_BEATS, FORM_BEATS, HOUR_MOVE_MIN_BEATS, HOVER_BEATS, KIND_BEATS,
  OPENING_FILM_SWELL_BEATS, OPENING_FIRST_BEATS, OPENING_LATER_BEATS, PLACE_BEATS, REDUCED_FADE_BEATS, RELEASE_BEATS,
  SCREEN_BEATS, SCROLL_STOP_BEATS, SIZE_FIT, SIZE_REFLOW_BEATS, SIZE_RING, SKY_HOURS_PER_BEAT, TAB_BEATS, KIND_SHORT_BEATS } from './settings';

export type MoveName =
  | 'opening-first' | 'opening-later' | 'opening-film' | 'kind-to-kind' | 'place-to-place' | 'screen-to-screen'
  | 'tab-to-tab' | 'size-to-size' | 'hour-to-hour' | 'hours-settle' | 'hover' | 'pressed' | 'release' | 'scroll-stop' | 'reduced-fade';

/** One thing that travels or arrives inside a move. Beats count from 0 at the move's start: the kit's "beat 1" runs from 0 to 1. */
export interface Traveller { name: string; word: MoveWord; fromBeat: Beats; toBeat: Beats }

export interface MoveSpec {
  name: MoveName;
  from: string;
  to: string;
  lengthBeats: Beats;
  word: EaseWord;
  cameraMoves: boolean;
  travels: readonly Traveller[];
  /** Beat, from 0, from which the old weather stops being born. Null: the weather stays and never stops. */
  oldWeatherEndsBeat: Beats | null;
  /** Beat, from 0, on which the new weather starts. Null: the weather stays and never stops. */
  newWeatherStartsBeat: Beats | null;
  /** A size move fitted to a handed length (`sizeMove`, `fit`): the ring's clocks read `ringClock`. Left out everywhere else. */
  fitted?: true;
  /** The place in the kit. */
  source: string;
  /** Going back (9.4: "The same move run the other way"): this move is another one run the other way (`reverseMove`). Left out: it is not. */
  back?: boolean;
}

const t = (name: string, word: MoveWord, fromBeat: Beats, toBeat: Beats): Traveller => ({ name, word, fromBeat, toBeat });
const S93 = 'kit/spec/MOTION.md, 9.3 The moves';
const S94 = 'kit/spec/MOTION.md, 9.4 Screen to screen: what travels';

/** The parts of the interface in the order they arrive (kit/spec/SCREENS.md, R47; kit/spec/MOTION.md, 9.3). */
export const ARRIVAL_ORDER = ['condition', 'readings', 'hours', 'week', 'tab-pill'] as const;

const openingFirstTravels = (shift: Beats): Traveller[] => [
  t('blue', 'steady', shift, shift + 1),
  t('sky', 'swell', shift + 1, shift + 4),
  t('water', 'swell', shift + 1, shift + 4),
  t('sculpture', 'form', shift + 2, shift + 4),
  ...ARRIVAL_ORDER.map((name, n) => t(name, 'form', shift + 4 + n * ARRIVAL_GAP_BEATS, shift + 4 + n * ARRIVAL_GAP_BEATS + FORM_BEATS)),
];

export const MOVES: Readonly<Record<MoveName, MoveSpec>> = {
  'opening-first': {
    name: 'opening-first', from: 'icon', to: 'now', lengthBeats: OPENING_FIRST_BEATS, word: 'swell', cameraMoves: false,
    travels: openingFirstTravels(0), oldWeatherEndsBeat: 0, newWeatherStartsBeat: 4, source: S93,
  },
  'opening-later': {
    name: 'opening-later', from: 'icon', to: 'now', lengthBeats: OPENING_LATER_BEATS, word: 'swell', cameraMoves: false,
    travels: [t('sky', 'swell', 0, 1), t('water', 'swell', 0, 1), t('sculpture', 'form', 0, 1), t('interface', 'form', 1, 2)],
    oldWeatherEndsBeat: 0, newWeatherStartsBeat: 1, source: S93,
  },
  'opening-film': {
    name: 'opening-film', from: 'home', to: 'now', lengthBeats: OPENING_FILM_SWELL_BEATS + OPENING_FIRST_BEATS, word: 'swell', cameraMoves: true,
    travels: [t('icon', 'swell', 0, OPENING_FILM_SWELL_BEATS), ...openingFirstTravels(OPENING_FILM_SWELL_BEATS)],
    oldWeatherEndsBeat: 0, newWeatherStartsBeat: OPENING_FILM_SWELL_BEATS + 4, source: S93,
  },
  'kind-to-kind': {
    name: 'kind-to-kind', from: 'kind', to: 'kind', lengthBeats: KIND_BEATS, word: 'swell', cameraMoves: false,
    travels: [t('old-glass-clouds-over', 'swell', 0, 1), t('vapour-moves', 'swell', 1, 2), t('new-glass-clears', 'swell', 2, 3), t('sky-light-water', 'swell', 0, 4)],
    oldWeatherEndsBeat: 0, newWeatherStartsBeat: 2, source: S93,
  },
  'place-to-place': {
    name: 'place-to-place', from: 'place', to: 'place', lengthBeats: PLACE_BEATS, word: 'settle', cameraMoves: false,
    travels: [t('old-sculpture-slides-off', 'settle', 0, 1), t('new-sculpture-gathers', 'settle', 1, 2), t('numbers', 'steady', 1, 2), t('new-glass-clears', 'swell', 2, 3), t('sky', 'swell', 0, 4)],
    oldWeatherEndsBeat: 0, newWeatherStartsBeat: 2, source: S93,
  },
  'screen-to-screen': {
    name: 'screen-to-screen', from: 'screen', to: 'screen', lengthBeats: SCREEN_BEATS, word: 'swell', cameraMoves: true,
    travels: [t('camera', 'swell', 0, 4), t('old-rest', 'unform', 0, 2), t('new-rest', 'form', 2, 4)],
    oldWeatherEndsBeat: 0, newWeatherStartsBeat: 3, source: S93,
  },
  'tab-to-tab': {
    name: 'tab-to-tab', from: 'tab', to: 'tab', lengthBeats: TAB_BEATS, word: 'swell', cameraMoves: false,
    travels: [t('old-clouds-over', 'swell', 0, 1), t('new-clears', 'swell', 1, 2)],
    oldWeatherEndsBeat: 0, newWeatherStartsBeat: 1, source: S93,
  },
  'size-to-size': {
    name: 'size-to-size', from: 'layout', to: 'layout', lengthBeats: SIZE_REFLOW_BEATS, word: 'swell', cameraMoves: true,
    travels: [t('camera', 'swell', 0, SIZE_REFLOW_BEATS), t('parts', 'swell', 0, SIZE_REFLOW_BEATS)],
    oldWeatherEndsBeat: null, newWeatherStartsBeat: null, source: S93,
  },
  'hour-to-hour': {
    name: 'hour-to-hour', from: 'hour', to: 'hour', lengthBeats: HOUR_MOVE_MIN_BEATS, word: 'swell', cameraMoves: false,
    travels: [t('sky', 'swell', 0, HOUR_MOVE_MIN_BEATS)], oldWeatherEndsBeat: null, newWeatherStartsBeat: null, source: S93,
  },
  'hours-settle': {
    name: 'hours-settle', from: 'hour', to: 'hour', lengthBeats: 1, word: 'spring', cameraMoves: false,
    travels: [t('point-of-light', 'spring', 0, 1)], oldWeatherEndsBeat: null, newWeatherStartsBeat: null, source: 'kit/spec/MOTION.md, 9.5 Dragging the hours',
  },
  hover: {
    name: 'hover', from: 'rest', to: 'hover', lengthBeats: HOVER_BEATS, word: 'settle', cameraMoves: false,
    travels: [t('object', 'settle', 0, HOVER_BEATS)], oldWeatherEndsBeat: null, newWeatherStartsBeat: null, source: 'kit/spec/MOTION.md, 9.6 Hover and pressed',
  },
  pressed: {
    name: 'pressed', from: 'hover', to: 'pressed', lengthBeats: 0, word: 'settle', cameraMoves: false,
    travels: [], oldWeatherEndsBeat: null, newWeatherStartsBeat: null, source: 'kit/spec/MOTION.md, 9.6 Hover and pressed',
  },
  release: {
    name: 'release', from: 'pressed', to: 'rest', lengthBeats: RELEASE_BEATS, word: 'spring', cameraMoves: false,
    travels: [t('object', 'spring', 0, RELEASE_BEATS)], oldWeatherEndsBeat: null, newWeatherStartsBeat: null, source: 'kit/spec/MOTION.md, 9.6 Hover and pressed',
  },
  'scroll-stop': {
    name: 'scroll-stop', from: 'scroll', to: 'rest', lengthBeats: SCROLL_STOP_BEATS, word: 'settle', cameraMoves: false,
    travels: [t('panels', 'settle', 0, SCROLL_STOP_BEATS)], oldWeatherEndsBeat: null, newWeatherStartsBeat: null, source: 'kit/spec/MOTION.md, 9.7 Scroll',
  },
  'reduced-fade': {
    name: 'reduced-fade', from: 'old', to: 'new', lengthBeats: REDUCED_FADE_BEATS, word: 'steady', cameraMoves: false,
    travels: [t('fade', 'steady', 0, REDUCED_FADE_BEATS)], oldWeatherEndsBeat: null, newWeatherStartsBeat: null, source: 'kit/spec/MOTION.md, 9.2 Laws for every move (M11)',
  },
};

/**
 * Now to This Week, the lift's beats (the family's line, Dec 12, 2026; fault 364, ruling D406 d: "the lift waits until the place
 * it rises through is empty"). The row's icons, their pillars and the sinking plates went from beat 0: on iPad and iPhone the
 * icons crossed the hour ring's glass while it still stood (the ring leaves with Now's rest in beats 0 to 2, its glass gone at
 * beat 1), and on every size the pillars' domes rose over the row's day words. They wait the first beat, all three together (an
 * icon never hangs over a plate that has gone), and are at rest half a beat before the end, so a pillar's foot is past the
 * week's day words as early as it was.
 */
export const WEEK_LIFT_BEATS = [1, 3.5] as const;
/**
 * Now to This Week, the camera's first beat (kit/FAULTS.md row 580, the lead's D1141 of Dec 13, 2026). The camera goes nearer
 * and up from the move's first frame, and Now's plates stand at the frame's foot: on iPad the plate and the crown that takes its
 * icon were under the frame's foot from frame 80 to frame 85 of 240 (MEASURED on the frame's own numbers), so the icon stood over
 * nothing that was in the frame. The camera waits half a beat; a whole beat holds too and costs the camera's pace more.
 */
export const WEEK_CAMERA_FROM_BEAT = 0.5;
/**
 * Now to This Week, the plates' sinking (kit/FAULTS.md rows 580 and 594, the lead's D1167, worked with the family's builder, Dec 13,
 * 2026). 9.4: "their pillars rise out of the sea beneath them as rigid wholes. The plates sink under the water." `WEEK_PLATES_SINK_TIMES`:
 * how long a plate takes to go under, in times of what the crown takes to come to the sea (settings.ts, `CROWN_AT_SEA_WAY`, on the
 * lift's own word). At 2 the plate's top is half its way down on the frame the crown is at the sea beneath it (the word is `swell`,
 * half its way at half its time), the crown's top passes the plate's top a frame or two on, and the plate is under a third of a beat
 * after the crown came. So the crown wells up inside a plate that is still seen, and there is glass to see under the icon on every
 * frame. Tried and refused, by frames drawn on three sizes:
 * - 1 (the plate's top at the sea on the crown's frame): a plate cut by the sea is clear glass with next to no wall, SEEN as a faint
 *   ring at 2.8 mm over the sea and as nothing at 1.7 mm, so the icon stood over bare water for six frames before the crown's.
 * - the whole lift (as main had it): the plate's top was 7 to 9 mm up when the crown came and it stood through the dome until the
 *   lift's end.
 * Going back is the mirror: the plate comes up round the dome as the crown goes under.
 */
export const WEEK_PLATES_SINK_TIMES = 2.5;
export const WEEK_PLATES_UNDER_BEAT = WEEK_LIFT_BEATS[0] + WEEK_PLATES_SINK_TIMES * timeOfWay('swell', CROWN_AT_SEA_WAY) * (WEEK_LIFT_BEATS[1] - WEEK_LIFT_BEATS[0]);
/**
 * LAB CELL (kit/FAULTS.md row 629, the lead's D1429 item 5, Dec 13, 2026; lands nowhere): by timing alone, the crowns come later than the row opens.
 * The icons go across from the lift's first beat as before (main's places); the pillars' rise and the plates' sinking start this many beats
 * later, 8 frames of 240. READ from main's own places (iPad, days 2 and 3): the rims' least gap with a crown over the sea is -3.4 mm as it stands,
 * 5.6 mm with the crowns 8 frames later.
 */
export const WEEK_CROWNS_LATER_BEATS = 8 / 60;
const INSTRUMENTS = ['wind', 'humidity', 'pressure', 'sun', 'moon'];
const GLYPH: Record<string, string> = { wind: 'wind', humidity: 'drop', pressure: 'gauge', sun: 'sunset' };
const screen = (from: string, to: string, travels: Traveller[], source = S94, cameraFromBeat = 0): MoveSpec => ({
  ...MOVES['screen-to-screen'], from, to, travels: [t('camera', 'swell', cameraFromBeat, 4), ...travels], source,
});
const sheet = (from: string, to: string, travels: Traveller[]): MoveSpec => ({
  ...MOVES['tab-to-tab'], from, to, travels, oldWeatherEndsBeat: null, newWeatherStartsBeat: null, source: S94,
});

function forward(from: string, to: string): MoveSpec | null {
  if (to === 'search') return sheet(from, to, [t('search-list', 'form', 0, TAB_BEATS)]);
  if (from === 'storm' && to === 'warning') return sheet(from, to, [t('warning-sheet', 'settle', 0, TAB_BEATS)]);
  if (INSTRUMENTS.includes(from) && INSTRUMENTS.includes(to)) return { ...MOVES['tab-to-tab'], from, to, source: S94 };
  if (from === 'now' && to === 'tonight') return screen(from, to, [t('hour-sculptures', 'swell', 0, 4), t('showcase-to-first-hour', 'swell', 0, 4), t('ribbon', 'form', 2, 4), t('old-rest', 'unform', 0, 2), t('new-rest', 'form', 2, 4)]);
  if (from === 'now' && to === 'week') return screen(from, to, [t('platform-icons-rise', 'swell', WEEK_LIFT_BEATS[0], WEEK_LIFT_BEATS[1]), t('pillars-rise', 'swell', WEEK_LIFT_BEATS[0] + WEEK_CROWNS_LATER_BEATS, WEEK_LIFT_BEATS[1] + WEEK_CROWNS_LATER_BEATS), t('plates-sink', 'swell', WEEK_LIFT_BEATS[0] + WEEK_CROWNS_LATER_BEATS, WEEK_PLATES_UNDER_BEAT + WEEK_CROWNS_LATER_BEATS), t('old-rest', 'unform', 0, 2), t('new-rest', 'form', 2, 4)], S94, WEEK_CAMERA_FROM_BEAT);
  if (from === 'now' && to in GLYPH) return screen(from, to, [t(`glyph:${GLYPH[to]}`, 'swell', 0, 2), t('glyph-clouds', 'swell', 2, 4), t('instrument', 'form', 2, 4), t('showcase', 'unform', 0, 2), t('old-rest', 'unform', 0, 2), t('new-rest', 'form', 2, 4)]);
  if (from === 'now' && to === 'map') return screen(from, to, [t('slab-rises', 'swell', 0, 4), t('showcase-to-map-cloud', 'swell', 0, 4), t('old-rest', 'unform', 0, 2), t('new-rest', 'form', 2, 4)]);
  if (from === 'map' && to === 'storm') return screen(from, to, [t('storm-cell', 'swell', 0, 4), t('cell-glass-clears', 'swell', 2, 3), t('measuring-rod', 'form', 3, 4), t('slab', 'swell', 0, 4), t('old-rest', 'unform', 0, 2), t('new-rest', 'form', 2, 4)]);
  if (from === 'places' && to === 'now') return screen(from, to, [t('dome-glass-lifts', 'swell', 0, 4), t('old-rest', 'unform', 0, 2), t('new-rest', 'form', 2, 4)]);
  return null;
}

/** "Going back: the same move run the other way." */
export function reverseMove(move: MoveSpec): MoveSpec {
  const swap = (word: MoveWord): MoveWord => (word === 'form' ? 'unform' : word === 'unform' ? 'form' : word);
  return {
    ...move, from: move.to, to: move.from, back: !move.back,
    travels: move.travels.map((one) => ({ name: one.name, word: swap(one.word), fromBeat: move.lengthBeats - one.toBeat, toBeat: move.lengthBeats - one.fromBeat })),
  };
}

/** The short form of a kind change under the finger (9.5): 2 beats, cloud over and move, then clear. */
export function kindShortMove(from: string, to: string): MoveSpec {
  return {
    ...MOVES['kind-to-kind'], from, to, lengthBeats: KIND_SHORT_BEATS,
    travels: [t('old-glass-clouds-over', 'swell', 0, 1), t('vapour-moves', 'swell', 0, 1), t('new-glass-clears', 'swell', 1, KIND_SHORT_BEATS), t('sky-light-water', 'swell', 0, KIND_SHORT_BEATS)],
    oldWeatherEndsBeat: 0, newWeatherStartsBeat: 1, source: 'kit/spec/MOTION.md, 9.5 Dragging the hours',
  };
}

/** The move between two screens (routes of src/app/address.ts), with what travels (9.4). Where 9.4 names nothing for the pair, the travels are those of 9.3 alone and `source` says so. */
export function screenMove(from: string, to: string): MoveSpec {
  const there = forward(from, to);
  if (there) return there;
  const back = forward(to, from);
  if (back) return reverseMove(back);
  return { ...MOVES['screen-to-screen'], from, to, source: `${S93} (9.4 names nothing that travels from ${from} to ${to})` };
}

/** Hour to hour: 1 bar, or the hours moved ÷ 4 in beats where that is more. */
export function hourMove(hoursMoved: number): MoveSpec {
  const lengthBeats = Math.max(HOUR_MOVE_MIN_BEATS, Math.abs(hoursMoved) / SKY_HOURS_PER_BEAT);
  return { ...MOVES['hour-to-hour'], lengthBeats, travels: [t('sky', 'swell', 0, lengthBeats)] };
}

/**
 * Size to size. Live: the 2-beat re-flow. Film: the time between the two cues, never less than 2 beats. `fit` (the film's page alone,
 * FILM's seam D537): where a ring arrives or leaves the move lasts the beats between the cues even under `SIZE_RING.beats`, and the room
 * is `SIZE_FIT.roomShare` of it.
 */
export function sizeMove(beatsBetweenCues: Beats = SIZE_REFLOW_BEATS, ring: 'arrives' | 'leaves' | null = null, fit = false): MoveSpec {
  if (ring) {
    // LAB (the ring's entrance): the room is made in the first beats where the ring arrives and in the last where it leaves.
    const fitted = fit && beatsBetweenCues > 0;
    const whole = fitted ? beatsBetweenCues : Math.max(SIZE_RING.beats, beatsBetweenCues), room = fitted ? whole * SIZE_FIT.roomShare : SIZE_RING.room;
    const from = ring === 'arrives' ? 0 : whole - room;
    return { ...MOVES['size-to-size'], lengthBeats: whole, travels: [t('camera', 'swell', from, from + room), t('parts', 'swell', from, from + room)], ...(fitted ? { fitted: true as const } : {}) };
  }
  const lengthBeats = Math.max(SIZE_REFLOW_BEATS, beatsBetweenCues);
  return { ...MOVES['size-to-size'], lengthBeats, travels: [t('camera', 'swell', 0, lengthBeats), t('parts', 'swell', 0, lengthBeats)] };
}

/**
 * The ring's clock in a size move: the beat and the whole as the ring's own settings are written (`SIZE_RING`: the room first, then
 * the mark, the glass and the hours), and the share of that whole. Unfitted it is the move's own beat, length and share. In a fitted
 * move (`sizeMove`, `fit`) the room is read from the running move, the camera's own window, and laid on the written room; the rest of
 * the move is laid on the rest of the written whole, so the ring's parts keep their lengths one to another. One function for the
 * stage's clock (src/capture/drawn.ts, `reflowNow`) and the interface's (src/app/main.tsx, `ringRun` and `slideNow`).
 */
export function ringClock(move: MoveSpec, state: { beat: Beats; share: number }): { beat: Beats; beats: Beats; share: number } {
  const beat = state.beat;
  const camera = move.fitted ? move.travels.find((one) => one.name === 'camera') : undefined;
  if (!camera || move.lengthBeats <= 0) return { beat, beats: move.lengthBeats, share: state.share };
  const arrives = camera.fromBeat <= 0, room = camera.toBeat - camera.fromBeat, rest = move.lengthBeats - room;
  const since = arrives ? beat : move.lengthBeats - beat;
  const written = since <= room ? (room <= 0 ? 0 : (since / room) * SIZE_RING.room) : SIZE_RING.room + (rest <= 0 ? 0 : ((since - room) / rest) * (SIZE_RING.beats - SIZE_RING.room));
  const at = arrives ? written : SIZE_RING.beats - written;
  return { beat: at, beats: SIZE_RING.beats, share: at / SIZE_RING.beats };
}

/** Reduced motion (9.2, M10): every move becomes a 1-beat fade from the old to the new. Nothing travels and the camera does not move. The weather keeps falling. */
export function reducedMove(move: MoveSpec): MoveSpec {
  return { ...MOVES['reduced-fade'], from: move.from, to: move.to };
}

export const NEAR_A_BEAT = 1e-9;
/** Live (9.2): the move starts at once and is lengthened by up to 1 beat so that it ends on a beat. A move with no length (pressed, "within one frame") is done as it starts. */
export function moveEndBars(move: MoveSpec, startedAtBars: MotionBars): MotionBars {
  if (move.lengthBeats <= 0) return startedAtBars;
  return barsOfBeats(Math.ceil(beatsOfBars(startedAtBars) + move.lengthBeats - NEAR_A_BEAT));
}

/** A traveller on one frame: its name, the word the move gives it (going back, `form` and `unform` are swapped), its share, its place and its glass. */
export interface TravellerState { name: string; word: MoveWord; share: Share; place: Share; glass: GlassState | null }
export interface MoveState {
  /** The move's name in the table. */
  move: MoveName;
  running: boolean;
  done: boolean;
  /** The share of the move's time that has passed, 0 to 1. */
  share: Share;
  /** The share of the way gone, by the move's word. */
  place: Share;
  /** Where the move stands in its own written beats, from 0. */
  beat: Beats;
  endBars: MotionBars;
  travels: TravellerState[];
  oldWeatherBorn: boolean;
  newWeatherBorn: boolean;
  /**
   * Beats of motion time since the old weather ended in this move: while the move runs and for `FALL_AFTER_BEATS` after its end
   * (what was in the air at the end still lands: 9.2 law 2). Null before it ends, where the move stops no weather, and from
   * `FALL_AFTER_BEATS` after the end on.
   */
  oldWeatherEndedBeats: Beats | null;
  /** Beats of motion time since the new weather began in this move, over the same span (the new fall fills past the end); null before it begins, where the move starts no weather, and from `FALL_AFTER_BEATS` after the end on. */
  newWeatherStartedBeats: Beats | null;
  eventsHeldOff: boolean;
  /** Motion time itself, as handed in. A move never changes it: the weather reads this and nothing of the move. */
  weatherBars: MotionBars;
  /**
   * Going back (9.4: "The same move run the other way"): the state of the move this one runs backward, at the instant as far
   * before its end as this one is past its start, so that what is handed at share s is what that move hands at 1 - s. Null in
   * a move that is not another run the other way.
   */
  forward: MoveState | null;
}
export interface MoveOptions {
  /** In the film a move starts and ends on the beats its cues name, so it is not lengthened. */
  film?: boolean;
}

export function moveState(move: MoveSpec, startedAtBars: MotionBars, nowBars: MotionBars, options: MoveOptions = {}): MoveState {
  const endBars = options.film ? startedAtBars + barsOfBeats(move.lengthBeats) : moveEndBars(move, startedAtBars);
  const length = endBars - startedAtBars;
  const since = nowBars - startedAtBars;
  const share = length <= 0 ? (since >= 0 ? 1 : 0) : clamp01(since / length);
  const beat = share * move.lengthBeats;
  const travels = move.travels.map((one): TravellerState => {
    const span = one.toBeat - one.fromBeat;
    const local = span <= 0 ? (beat >= one.toBeat ? 1 : 0) : clamp01((beat - one.fromBeat) / span);
    if (one.word === 'form') return { name: one.name, word: one.word, share: local, place: local, glass: form(local * FORM_BEATS) };
    if (one.word === 'unform') return { name: one.name, word: one.word, share: local, place: local, glass: unform(since < 0 || beat < one.fromBeat ? -1 : local * FORM_BEATS) };
    return { name: one.name, word: one.word, share: local, place: ease(one.word, local), glass: null };
  });
  const started = since >= 0;
  const running = started && share < 1;
  // Past the end the fall's two words run on in plain beats of motion time, for `FALL_AFTER_BEATS`.
  const afterBeats = started && share >= 1 ? Math.max(0, beatsOfBars(nowBars - endBars)) : 0;
  const inTheAir = running || (started && share >= 1 && afterBeats < FALL_AFTER_BEATS);
  return {
    move: move.name,
    running: started && share < 1,
    done: share >= 1,
    share,
    place: ease(move.word, share),
    beat,
    endBars,
    travels,
    oldWeatherBorn: move.oldWeatherEndsBeat === null ? true : !started || beat < move.oldWeatherEndsBeat,
    newWeatherBorn: move.newWeatherStartsBeat === null ? true : started && beat >= move.newWeatherStartsBeat,
    oldWeatherEndedBeats: inTheAir && move.oldWeatherEndsBeat !== null && beat >= move.oldWeatherEndsBeat ? beat - move.oldWeatherEndsBeat + afterBeats : null,
    newWeatherStartedBeats: inTheAir && move.newWeatherStartsBeat !== null && beat >= move.newWeatherStartsBeat ? beat - move.newWeatherStartsBeat + afterBeats : null,
    eventsHeldOff: started && share < 1,
    weatherBars: nowBars,
    // Going back: the move run the other way, read as far before its end as this one is past its start.
    forward: move.back && running ? moveState(reverseMove(move), startedAtBars, startedAtBars + (endBars - nowBars), options) : null,
  };
}

/** Whether a move that is done still says a word of its fall: something of it may still be in the air, or its new fall is not yet full. */
export function fallInTheAir(state: MoveState): boolean {
  return state.done && (state.oldWeatherEndedBeats !== null || state.newWeatherStartedBeats !== null);
}

/** A travelling thing's place between its two ends. */
export function between(from: number, to: number, place: Share): number {
  return from + (to - from) * place;
}

/** `bow.shoot` in a move that ends on `rainbow` (the ruling after 9.7): the beat, from 0, on which it launches. In a move of 4 beats or more, 2 beats before the end; in a shorter move, on the move's last beat. */
export function bowLaunchBeat(move: MoveSpec): Beats {
  return move.lengthBeats >= BOW_LONG_MOVE_BEATS ? move.lengthBeats - BOW_LEAD_BEATS : move.lengthBeats - 1;
}
