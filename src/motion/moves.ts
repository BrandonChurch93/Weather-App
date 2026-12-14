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
  /** Going back (9.4: "The same move run the other way"): this move is another one run the other way (`reverseMove`). Left out: it is not. */
  back?: boolean;
}

const t = (name: string, word: MoveWord, fromBeat: Beats, toBeat: Beats): Traveller => ({ name, word, fromBeat, toBeat });

/** The parts of the interface in the order they arrive (kit/spec/SCREENS.md, R47; kit/spec/MOTION.md, 9.3). */
export const ARRIVAL_ORDER = ['condition', 'readings', 'hours', 'week', 'tab-pill'] as const;

const openingFirstTravels = (shift: Beats): Traveller[] => [
  t('blue', 'steady', shift, shift + 1),
  t('sky', 'swell', shift + 1, shift + 4),
  t('water', 'swell', shift + 1, shift + 4),
  t('sculpture', 'form', shift + 2, shift + 4),
  ...ARRIVAL_ORDER.map((name, n) => t(name, 'form', shift + 4 + n * ARRIVAL_GAP_BEATS, shift + 4 + n * ARRIVAL_GAP_BEATS + FORM_BEATS)),
];

/**
 * The moves, each by its place in kit/spec/MOTION.md: 9.3 The moves, but `hours-settle` (9.5 Dragging the hours), `hover`, `pressed` and
 * `release` (9.6 Hover and pressed), `scroll-stop` (9.7 Scroll) and `reduced-fade` (9.2 Laws for every move, M11). What travels between two
 * screens is 9.4 (Screen to screen: what travels); the short kind move is 9.5.
 */
/** The rest of a screen, last of what travels between two screens (9.3, 9.4): the old one's unforms over the first half, the new one's forms over the second. */
const REST = [t('old-rest', 'unform', 0, 2), t('new-rest', 'form', 2, 4)];

/** One row of the table. The weather's two beats are null where the weather stays and never stops; the camera stays unless the row says it moves. */
const row = (name: MoveName, from: string, to: string, lengthBeats: Beats, word: EaseWord, travels: readonly Traveller[], oldWeatherEndsBeat: Beats | null = null, newWeatherStartsBeat: Beats | null = null, cameraMoves = false): MoveSpec =>
  ({ name, from, to, lengthBeats, word, cameraMoves, travels, oldWeatherEndsBeat, newWeatherStartsBeat });

export const MOVES = Object.fromEntries([
  row('opening-first', 'icon', 'now', OPENING_FIRST_BEATS, 'swell', openingFirstTravels(0), 0, 4),
  row('opening-later', 'icon', 'now', OPENING_LATER_BEATS, 'swell', [t('sky', 'swell', 0, 1), t('water', 'swell', 0, 1), t('sculpture', 'form', 0, 1), t('interface', 'form', 1, 2)], 0, 1),
  row('opening-film', 'home', 'now', OPENING_FILM_SWELL_BEATS + OPENING_FIRST_BEATS, 'swell', [t('icon', 'swell', 0, OPENING_FILM_SWELL_BEATS), ...openingFirstTravels(OPENING_FILM_SWELL_BEATS)], 0, OPENING_FILM_SWELL_BEATS + 4, true),
  row('kind-to-kind', 'kind', 'kind', KIND_BEATS, 'swell', [t('old-glass-clouds-over', 'swell', 0, 1), t('vapour-moves', 'swell', 1, 2), t('new-glass-clears', 'swell', 2, 3), t('sky-light-water', 'swell', 0, 4)], 0, 2),
  row('place-to-place', 'place', 'place', PLACE_BEATS, 'settle', [t('old-sculpture-slides-off', 'settle', 0, 1), t('new-sculpture-gathers', 'settle', 1, 2), t('numbers', 'steady', 1, 2), t('new-glass-clears', 'swell', 2, 3), t('sky', 'swell', 0, 4)], 0, 2),
  row('screen-to-screen', 'screen', 'screen', SCREEN_BEATS, 'swell', [t('camera', 'swell', 0, 4), ...REST], 0, 3, true),
  row('tab-to-tab', 'tab', 'tab', TAB_BEATS, 'swell', [t('old-clouds-over', 'swell', 0, 1), t('new-clears', 'swell', 1, 2)], 0, 1),
  row('size-to-size', 'layout', 'layout', SIZE_REFLOW_BEATS, 'swell', [t('camera', 'swell', 0, SIZE_REFLOW_BEATS), t('parts', 'swell', 0, SIZE_REFLOW_BEATS)], null, null, true),
  row('hour-to-hour', 'hour', 'hour', HOUR_MOVE_MIN_BEATS, 'swell', [t('sky', 'swell', 0, HOUR_MOVE_MIN_BEATS)]),
  row('hours-settle', 'hour', 'hour', 1, 'spring', [t('point-of-light', 'spring', 0, 1)]),
  row('hover', 'rest', 'hover', HOVER_BEATS, 'settle', [t('object', 'settle', 0, HOVER_BEATS)]),
  row('pressed', 'hover', 'pressed', 0, 'settle', []),
  row('release', 'pressed', 'rest', RELEASE_BEATS, 'spring', [t('object', 'spring', 0, RELEASE_BEATS)]),
  row('scroll-stop', 'scroll', 'rest', SCROLL_STOP_BEATS, 'settle', [t('panels', 'settle', 0, SCROLL_STOP_BEATS)]),
  row('reduced-fade', 'old', 'new', REDUCED_FADE_BEATS, 'steady', [t('fade', 'steady', 0, REDUCED_FADE_BEATS)]),
].map((one) => [one.name, one])) as Readonly<Record<MoveName, MoveSpec>>;

/**
 * Now to This Week, the lift's beats (the family's line, Dec 12, 2026; fault 364, ruling D406 d: "the lift waits until the place
 * it rises through is empty"). The row's icons, their pillars and the sinking plates went from beat 0: on iPad and iPhone the
 * icons crossed the hour ring's glass while it still stood (the ring leaves with Now's rest in beats 0 to 2, its glass gone at
 * beat 1), and on every size the pillars' domes rose over the row's day words. They wait the first beat, all three together (an
 * icon never hangs over a plate that has gone), and are at rest half a beat before the end, so a pillar's foot is past the
 * week's day words as early as it was.
 */
/**
 * LAB ONLY (the lead's D1791, Dec 14, 2026; kit/FAULTS.md row 594; KEEPER's yes of 9:46 AM MT). The lift this much earlier, in beats:
 * 0.42 of a frame of the 60 a second grid at the film's beat. It sets where the crossing stands ON a frame and nothing else: on a
 * live page, whose frames fall anywhere, it changes nothing a viewer can tell. WHY: from beat 1 the crown broke the sea at frame
 * 79.54, so frame 80 drew it 0.46 of a frame grown, a dash about 10 px wide under a hanging icon (Desktop, MEASURED 0.30 to 0.79 mm
 * over the sea). With this it breaks at frame 79.12 and frame 80 draws it 0.88 of a frame grown (0.59 to 1.53 mm; about 35 px),
 * and the plate's top is still over the sea at frame 79 (under at 79.02). The row's icons, their pillars and the plates all read
 * `WEEK_LIFT_BEATS`, so the three start together still, and `WEEK_PLATES_UNDER_BEAT` moves with it by its own sum.
 * NOT HELD BY THE GRID ALONE (the keeper's word, 10:03 AM MT): since a crown is not drawn as a speck (settings.ts,
 * `CROWN_SEEN_OF_PLATE`) there are frames with neither plate nor crown on the grid too (Desktop 1 to 2), and off it, with the move
 * started a part of a frame late or at the film's beat, the count is 0 to 3 (MEASURED, tests/stage-rise.test.ts, 'the crossing off
 * the frame grid'). What this number still gives on the grid is the crown a frame sooner. HELD by tests/stage-rise.test.ts ('the
 * crossing stands on the frame grid': the first frame after the break finds the crown 0.8 of a frame grown or more, with the
 * plate's top over the sea on the frame before): do not round it back to 1 and 3.5.
 */
export const WEEK_LIFT_ON_GRID_BEATS = 0.42 / 60;
export const WEEK_LIFT_BEATS = [1 - WEEK_LIFT_ON_GRID_BEATS, 3.5 - WEEK_LIFT_ON_GRID_BEATS] as const;
/**
 * Now to This Week, the camera's first beat (kit/FAULTS.md row 580, the lead's D1141 of Dec 13, 2026). The camera goes nearer
 * and up from the move's first frame, and Now's plates stand at the frame's foot: on iPad the plate and the crown that takes its
 * icon were under the frame's foot from frame 80 to frame 85 of 240 (MEASURED on the frame's own numbers), so the icon stood over
 * nothing that was in the frame. The camera waits half a beat; a whole beat holds too and costs the camera's pace more.
 */
export const WEEK_CAMERA_FROM_BEAT = 0.5;
/**
 * Now to This Week, the plates' sinking (kit/FAULTS.md rows 580 and 594). 9.4: "their pillars rise out of the sea beneath them as
 * rigid wholes. The plates sink under the water."
 * LAB ONLY (the lead's D1722 and D1773, Dec 14, 2026), in place of `WEEK_PLATES_SINK_TIMES` (the plate under long after the
 * crown came, the crown welling up inside it: the hat, refused). The plate's top is under the sea BEFORE the crown's top breaks
 * it, by this much, in beats: a tenth of a frame at 60 a second at the live beat. A whole frame left one frame of 240 with neither
 * plate nor crown under the icons (frame 79 there, 161 back; D1773 (2): no frame may be bare); the crown breaks the sea between
 * frames 79 and 80, and a tenth of a frame before it lies between the same two, so frame 79 has the plate and frame 80 the crown
 * (held on every frame of both ways, three layouts, by tests/motion-stage.test.ts and tests/stage-rise.test.ts). The plate's top
 * meets the sea at half its way (settings.ts, `PLATE_TOP_UNDER_BOX`), so its way is twice the time to there. The kit gives the
 * plate's sink no time of its own.
 */
export const WEEK_PLATE_LEADS_CROWN_BEATS = 1 / 600;
export const WEEK_PLATES_UNDER_BEAT = WEEK_LIFT_BEATS[0] + 2 * (timeOfWay('swell', CROWN_AT_SEA_WAY) * (WEEK_LIFT_BEATS[1] - WEEK_LIFT_BEATS[0]) - WEEK_PLATE_LEADS_CROWN_BEATS);
const INSTRUMENTS = ['wind', 'humidity', 'pressure', 'sun', 'moon'];
const GLYPH: Record<string, string> = { wind: 'wind', humidity: 'drop', pressure: 'gauge', sun: 'sunset' };
const screen = (from: string, to: string, travels: Traveller[], cameraFromBeat = 0): MoveSpec => ({
  ...MOVES['screen-to-screen'], from, to, travels: [t('camera', 'swell', cameraFromBeat, 4), ...travels, ...REST],
});
const sheet = (from: string, to: string, travels: Traveller[]): MoveSpec => ({
  ...MOVES['tab-to-tab'], from, to, travels, oldWeatherEndsBeat: null, newWeatherStartsBeat: null,
});

function forward(from: string, to: string): MoveSpec | null {
  if (to === 'search') return sheet(from, to, [t('search-list', 'form', 0, TAB_BEATS)]);
  if (from === 'storm' && to === 'warning') return sheet(from, to, [t('warning-sheet', 'settle', 0, TAB_BEATS)]);
  if (INSTRUMENTS.includes(from) && INSTRUMENTS.includes(to)) return { ...MOVES['tab-to-tab'], from, to };
  if (from === 'now' && to === 'tonight') return screen(from, to, [t('hour-sculptures', 'swell', 0, 4), t('showcase-to-first-hour', 'swell', 0, 4), t('ribbon', 'form', 2, 4)]);
  if (from === 'now' && to === 'week') return screen(from, to, [t('platform-icons-rise', 'swell', WEEK_LIFT_BEATS[0], WEEK_LIFT_BEATS[1]), t('pillars-rise', 'swell', WEEK_LIFT_BEATS[0], WEEK_LIFT_BEATS[1]), t('plates-sink', 'swell', WEEK_LIFT_BEATS[0], WEEK_PLATES_UNDER_BEAT)], WEEK_CAMERA_FROM_BEAT);
  if (from === 'now' && to in GLYPH) return screen(from, to, [t(`glyph:${GLYPH[to]}`, 'swell', 0, 2), t('glyph-clouds', 'swell', 2, 4), t('instrument', 'form', 2, 4), t('showcase', 'unform', 0, 2)]);
  if (from === 'now' && to === 'map') return screen(from, to, [t('slab-rises', 'swell', 0, 4), t('showcase-to-map-cloud', 'swell', 0, 4)]);
  if (from === 'map' && to === 'storm') return screen(from, to, [t('storm-cell', 'swell', 0, 4), t('cell-glass-clears', 'swell', 2, 3), t('measuring-rod', 'form', 3, 4), t('slab', 'swell', 0, 4)]);
  if (from === 'places' && to === 'now') return screen(from, to, [t('dome-glass-lifts', 'swell', 0, 4)]);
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
    oldWeatherEndsBeat: 0, newWeatherStartsBeat: 1,
  };
}

/** The move between two screens (routes of src/app/address.ts), with what travels (9.4). Where 9.4 names nothing for the pair, the travels are those of 9.3 alone. */
export function screenMove(from: string, to: string): MoveSpec {
  const there = forward(from, to);
  if (there) return there;
  const back = forward(to, from);
  if (back) return reverseMove(back);
  return { ...MOVES['screen-to-screen'], from, to };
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
