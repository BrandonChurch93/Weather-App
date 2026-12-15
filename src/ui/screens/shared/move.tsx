// What a screen's parts show of the move the frame is in (kit/spec/MOTION.md 9; `props.move`): how much of a
// part is there at this instant. A pure function of the move, so a frame of a move is the same frame however it
// was reached; no part keeps a timer or a transition of its own.
//
// Type is not glass, and it follows the move's own beats (9.3). Between screens the type of the screen left goes
// over the two beats its `unform` takes and the type of the screen arrived at comes over the two beats of its
// `form`. Only where the kit gives type a beat of its own does it keep it: the Warning sheet (8.4, "the sheet's
// text fades up over the second beat") and Search's list with it.
import type { CSSProperties, ReactNode } from 'react';
import type { MoveNow } from '../../../motion';
import type { Route, ScreenPart, ScreenProps, ValueName, Values } from '../contract';
import { loadConfig } from '../../../core/config';
import { dipClass, nearClass } from '../../type';

/** The screens whose numbers are the place's: a change of place fades them. On the others (the Map, Places, Search, Storm, Warning, Sources) the parts stay. */
const OF_THE_PLACE: readonly Route[] = ['now', 'tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon'];

/**
 * The parts whose words and numbers change with the kind, by their names (src/ui/screens/now/, reading/, shared/): the
 * place with its date, the hero, a screen's headline, the hours with their degrees and the word NOW, the days, the
 * readings and the facts, a reading page's value, line and sentence, the warning's line. In a change of kind these dip
 * (`partShown`). A title, a drawing (the ring, a chart, a trace) and a touch area are the same on both sides and cross.
 */
const KIND_DIP = /^(hero|place|headline|hour:|day:|reading:|fact:|own:(now-mark|reading|line|sentence|warning))/;
/**
 * Inside a part that dips, the words that are the same on both sides of a change of kind and so keep the cross (the
 * lead's fault rows of Dec 11, 2026, 6:10 PM MT, "only a value that changes should dip", and the ruling of 7:01 PM MT,
 * "a word whose text is the same before and after stands; only changed words dip"), by the class of the type's sheet
 * that names them (src/ui/type/css.ts, `.dipLabel`, `.dipDate`):
 * - a reading's and a fact's label (WIND, HUMIDITY): always;
 * - a day's name and an hour's word (2 PM; Desktop's list and the ring), where the two kinds stand at one moment
 *   (`sameMoment`); else the day is another day, the hour another hour, and the whole part dips;
 * - the place's part: all of it but the line under the name (the date, the hour, a note of the kind), which dips; where
 *   the two kinds stand at one moment the date is the same too and the whole part crosses;
 * - the word NOW on the ring: where the two kinds stand at one moment it stands at one place of the face and crosses;
 *   else it dips, so it never stands at the new end's place while the icons stand at the old end's (the ruling of Dec 8, 2026, 7:14 PM MT).
 * A mark in such a part that is not type says which it is by `data-dip`: `value` (an hour's dot, set by its degrees) or `same` (a row's rule).
 */
const SAME_LABEL = /^(reading:|fact:)/;
const SAME_LABEL_AT_ONE_MOMENT = /^(day:|hour:)/;
const SAME_BUT_DATE = /^place$/;
const SAME_AT_ONE_MOMENT = /^(place|own:now-mark)$/;

/**
 * The Map in a change of kind (fault 452: every word of the Map changed in one frame at the move's half, the date, the
 * stamp's hour, the bar's hours and a town's degrees and note). The Map's numbers are not the place's, so the frame
 * draws one side at a time (the one left until the half, the one arrived at from there) and nothing crosses; the parts
 * whose words change with the kind dip by the same curve as on Now: out over the second half of the vapour's beat,
 * which ends at the half, in over the first half of the beat the new glass clears. Inside such a part what is the same
 * on both sides stands whole (`partSame`): the view's name, the bar's glass, track and the word NOW, a town's name and
 * dot; where the two kinds stand at one moment the date and the bar's hours are the same too and those parts stand, and
 * the stamp stands while the headline under it dips. Every other part (the layers, the legend) stands.
 */
const MAP_KIND_DIP = /^(headline|place|time-bar|chip:)/;
const MAP_SAME_AT_ONE_MOMENT = /^(place|time-bar)$/;

/** True where the two kinds of a change of kind stand at one moment (config.kinds, `testTime`): the date, the hour and the days' names are then the same on both sides. */
function sameMoment(move: MoveNow): boolean {
  const kinds = loadConfig().kinds;
  const [from, to] = [move.from.kind, move.to.kind].map((kind) => (kind ? kinds[kind]?.testTime : undefined));
  return from !== undefined && from === to && move.from.time === move.to.time;
}

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));

/** A traveller's state by name, with the word the move gives it. */
function traveller(move: MoveNow, name: string): { share: number; clearing: number; word: string } | null {
  const spec = move.move.travels.find((one) => one.name === name);
  const state = move.state.travels.find((one) => one.name === name);
  if (!spec || !state) return null;
  // `form`: the glass's own clearing where the move gives it, else the second half of the window.
  return { share: clamp01(state.share), clearing: clamp01(state.glass ? state.glass.glass : 2 * state.share - 1), word: spec.word };
}

/** The two ends of a move as a screen needs them, and the one being drawn. */
type Ends = Pick<MoveNow['from'], 'route' | 'place'> & { kind?: MoveNow['from']['kind'] };

/**
 * How much of the part is there, 0 to 1, in the frame being drawn. `drawn` is the address the screen is drawn
 * for: a screen is asked for either side of a move and each fades its own way, so the two can be drawn over one
 * another where the kit crosses them. 1 with no move, and for every move that changes nothing a screen draws
 * (the hour, the Map's layer, a size, a hover).
 *
 * - Screen to screen, 1 bar (9.3): the type of the screen left goes over beats 1 and 2, with its `unform`; the
 *   type of the screen arrived at comes over beats 3 and 4, with its `form`.
 * - Instrument to instrument, 2 beats: the old page goes through beat 1, the new comes through beat 2.
 * - Search's list and the Warning's sheet, 2 beats: their type comes up over the second beat and goes over the
 *   first; the screen under them stays.
 * - Place to place, 1 bar (9.3, "Beat 2: ... the numbers cross-fade"): through beat 2 the numbers of the place
 *   left go as those of the new place come, the two at once. Only on the screens whose numbers are the place's.
 * - Kind to kind: the words and numbers that change with the kind (`KIND_DIP`: the hero, the place with its date,
 *   the hours, the days, the readings and the like) dip about the move's half, where the vapour has moved into the
 *   new outline and the ring's icons change: the side left goes out over the second half of the vapour's beat (beat
 *   2 of the bar; beat 1 of the 2-beat move under a finger) and the side arrived at comes in over the first half of
 *   the beat the new glass clears. So two numbers never stand one over the other (the hero's 84 over 82, seen by the
 *   lead on Dec 11, 2026; the ring's by its ruling of Dec 8, 2026, 7:14 PM MT) and no word stands at the new end's
 *   place while the icons stand at the old end's. Inside such a part the words that are the same on both sides (a
 *   reading's label, the place's name, a day's name where the two kinds stand at one moment) keep the cross
 *   (`partSame`), and where the two kinds stand at one moment the place's whole line does. Every other part (a title, a drawing), and whoever asks with no
 *   part's name (the frame's cross of the two sides, the shade behind the type, a screen's icons), keeps the cross
 *   through the vapour's beat, so nothing that is the same on both sides blinks. Only on the screens whose numbers
 *   are the place's. Place to place dips inside its own beat (line 1130; the lead's D1819): out over the first half of beat 2, in over the
 *   second; the words that are the same at both places stand (`placeEqual`, `placeStands`).
 * - Reduced motion, the 1-beat fade: out over the first half, in over the second, with no order.
 * The opening is not a move a screen reads: the frame brings a screen's parts in itself (`ScreenPart.arrives`,
 * `props.opening`).
 */
export function partShown(move: MoveNow | null | undefined, drawn?: Ends | null, part?: string): number {
  if (!move || move.state.done || !move.state.running) return 1;
  const routes = move.from.route !== move.to.route;
  const places = move.from.place !== move.to.place;
  const kinds = move.from.kind !== move.to.kind;
  // The side being drawn: the one the move leaves only where the address says so.
  const leaving = drawn ? (routes ? drawn.route === move.from.route : places ? drawn.place === move.from.place : kinds ? drawn.kind === move.from.kind : false) : false;
  const route = leaving ? move.from.route : move.to.route;
  const ofThePlace = (places || kinds) && OF_THE_PLACE.includes(route);

  // Now's day words in a move to or from This Week: gone before the week's pillars rise through them (`FOOT_DAY_PARTS`).
  // In a move to or from any other screen: gone before the row's own plates come over them (`nowWordsShown`).
  if (routes && part !== undefined && FOOT_DAY_PARTS.test(part)) {
    const foot = footHoursShown(move, drawn) ?? nowWordsShown(move, drawn);
    if (foot !== null) return foot;
  }
  // The word NOW on the ring goes with the hours' words: the ring leaves its place and the word stood alone in the sky.
  if (routes && part === 'own:now-mark') {
    const mark = nowWordsShown(move, drawn);
    if (mark !== null) return mark;
  }

  const fade = traveller(move, 'fade');
  // The keeper's line (Dec 12, 2026): the hurricane is the one kind with a place of its own (Miami), so its change of kind
  // changes the place too, and every word of the Map changed in one frame at the half again. The Map dips there as well.
  if (!routes && kinds && route === 'map') {
    // One side at a time (see `MAP_KIND_DIP`): whoever asks with no part's name gets 1, so the frame draws no second side.
    if (part === undefined || !MAP_KIND_DIP.test(part) || (MAP_SAME_AT_ONE_MOMENT.test(part) && sameMoment(move))) return 1;
    if (fade) return leaving ? 1 - clamp01(2 * fade.share) : clamp01(2 * fade.share - 1);
    const goes = traveller(move, 'vapour-moves');
    const comes = traveller(move, 'new-glass-clears');
    if (!goes || !comes) return 1;
    return leaving ? 1 - clamp01(2 * goes.share - 1) : clamp01(2 * comes.share);
  }
  if (fade && placeFades(move) && ofThePlace) {
    // The lead's ruling D1826, term 3 (Dec 14, 2026, 12:43 PM MT: "Reduced motion: one fade, no doubled words"): a reduced fade between two
    // places is the same dip on the fade's own share. The words that change go out over its first half and come in over its second; a part
    // that is no word of the place's keeps the fade's cross; and whoever asks with no part's name gets 1, as a screen handed no move does
    // (the frame lays the fade on what it draws itself, src/ui/frame/fade.ts). The words that are the same at both places stand: `placeStands`.
    if (part === undefined) return 1;
    if (KIND_DIP.test(part)) return leaving ? 1 - clamp01(2 * fade.share) : clamp01(2 * fade.share - 1);
    return leaving ? 1 - fade.share : fade.share;
  }
  if (fade) {
    if (!routes && !ofThePlace) return 1;
    return leaving ? 1 - clamp01(2 * fade.share) : clamp01(2 * fade.share - 1);
  }
  if (routes) {
    // The rest of the two screens: the move unforms one over its first two beats and forms the other over its
    // last two (going back swaps them). The type goes and comes over the whole of each, not with the glass alone.
    for (const rest of ['new-rest', 'old-rest']) {
      const one = traveller(move, rest);
      if (one && one.word === (leaving ? 'unform' : 'form')) return leaving ? 1 - one.share : one.share;
    }
    // A list or a sheet over a screen: only its own type comes and goes.
    const list = traveller(move, 'search-list');
    if (list) return route === 'search' ? list.clearing : 1;
    const sheet = traveller(move, 'warning-sheet');
    // The frame's line (Dec 11, 2026; src/ui/frame/sheet.ts): a part of the Warning's side asked by its name is whole: the rod
    // stays (8.4: "nothing in the scene changes place") and the sheet's glass travels whole. The sheet's type asks with no name.
    if (sheet) return route !== 'warning' || part !== undefined ? 1 : leaving ? 1 - clamp01(2 * sheet.share) : clamp01(2 * sheet.share - 1);
    // Instrument to instrument.
    const goes = traveller(move, 'old-clouds-over');
    const comes = traveller(move, 'new-clears');
    if (goes && comes) return leaving ? 1 - goes.share : comes.share;
    return 1;
  }
  if (ofThePlace) {
    // One beat carries both sides: `numbers` in place to place, the vapour's beat in kind to kind.
    const cross = traveller(move, 'numbers') ?? traveller(move, 'vapour-moves');
    if (!cross) return 1;
    const dips = part !== undefined && KIND_DIP.test(part) && (places || !(SAME_AT_ONE_MOMENT.test(part) && sameMoment(move)));
    // The lead's ruling D1819 (Dec 14, 2026, 11:56 AM MT, on Denver to Nampa: two temperatures stood one over the other): place to place
    // dips too, inside its own beat (9.3, "Beat 2: ... the numbers cross-fade"): the side left goes out over the beat's first half and the
    // side arrived at comes in over its second, so the beat still carries both and no two numbers stand at one place. The words that are
    // the same at both places do not dip: `placeEqual`, `placeStands`.
    if (dips && places) return leaving ? 1 - clamp01(2 * cross.share) : clamp01(2 * cross.share - 1);
    const clears = dips ? traveller(move, 'new-glass-clears') : null;
    if (clears) return leaving ? 1 - clamp01(2 * cross.share - 1) : clamp01(2 * clears.share);
    return leaving ? 1 - cross.share : cross.share;
  }
  return 1;
}

/**
 * How much of the ring's lowest hours' words is there in a move between Now and This Week, 0 to 1; null in every other
 * move and with none. The week's pillars and their icons rise through the place under the ring (fault 372; the lead's
 * ruling of Dec 9, 2026, about 4:53 PM MT: no icon over type that is still seen; on iPad and iPhone the ring's lowest
 * hours leave in the move's first beat). MEASURED on iPad under rain (main `40d14587`): the icons reach those words
 * at beat 0.75 and stand on them at beat 1, where the words were 0.62 and 0.5 seen. So they go over the first
 * `FOOT_HOURS_BEATS` of the leaving's two beats, and on the way back they come over the last as much of the coming's.
 */
export const FOOT_HOURS_BEATS = 0.75;
/**
 * The words of Now's week row (a day's name, its high and its low) go and come as the ring's lowest hours do, in the
 * same move: the week's pillars rise out of the row's own plates, and the words stood whole on the domes and on the
 * pillars' glass until beat 1.75 (fault 364; MEASURED on stills of iPad under rain, `98f2a64b`: at beat 0.5 the domes
 * stand behind all 21 words, at beat 1 the pillars' glass). So `partShown` gives them `footHoursShown`. The words of
 * This Week's own days are not these: they stand under the pillars and come with the screen.
 */
export const FOOT_DAY_PARTS = /^day:\d+$/;
export function footHoursShown(move: MoveNow | null | undefined, drawn: Ends | null | undefined): number | null {
  if (!move || move.state.done || !move.state.running || !drawn) return null;
  const between = (move.from.route === 'now' && move.to.route === 'week') || (move.from.route === 'week' && move.to.route === 'now');
  if (!between || drawn.route !== 'now' || traveller(move, 'fade')) return null;
  const whole = partShown(move, drawn);
  // The share of the screen's two beats the words take.
  const share = FOOT_HOURS_BEATS / 2;
  return drawn.route === move.from.route ? clamp01(1 - (1 - whole) / share) : clamp01((whole - (1 - share)) / share);
}

/**
 * How much of the words of Now's hours and of its week row is there in a move between Now and any screen but This
 * Week, 0 to 1; null in every other move and with none. The world's things start at once and the words stood in their
 * way while they went over two beats. MEASURED on stills of iPad under rain, Now to Wind (a build of main `cd0ca149`):
 * the week row's plates, coming to the eye, reach the days' names at beat 0.375, stand on them at 0.5 and on the
 * highs and lows at 0.75, where the words were still 0.6 seen; the ring, on its way to the instrument's place, has its
 * icons on "2 PM", "3 PM" and "4 PM" from beat 0.75. To the Map the row falls faster (MEASURED on stills of a build of
 * `1eb89248`, iPad and iPhone under rain): the plates touch the days' names at beat 0.125 and stand on names, highs
 * and lows at 0.25; on the way back from the Map they still stand on the names at beat 3.75 and are clear at 3.875.
 * So these words go over the first `NOW_WORDS_BEATS` of the leaving's two beats and come over the last as much of the
 * coming's, one length for every screen, set by the fastest of them, the Map (the lead's ruling of Dec 9, 2026,
 * about 4:53 PM MT: no icon over type that is still seen). The word NOW on the ring goes with them (`partShown`):
 * the ring leaves its place and the word stood alone in the sky. A list or a sheet over Now moves nothing of the
 * scene: there the screen's share is 1 and so is this. Reduced motion keeps its one fade.
 */
export const NOW_WORDS_BEATS = 0.125;
export function nowWordsShown(move: MoveNow | null | undefined, drawn: Ends | null | undefined): number | null {
  if (!move || move.state.done || !move.state.running || !drawn) return null;
  const other = move.from.route === 'now' ? move.to.route : move.to.route === 'now' ? move.from.route : null;
  if (other === null || other === 'now' || other === 'week' || drawn.route !== 'now' || traveller(move, 'fade')) return null;
  const whole = partShown(move, drawn);
  const share = NOW_WORDS_BEATS / 2;
  return drawn.route === move.from.route ? clamp01(1 - (1 - whole) / share) : clamp01((whole - (1 - share)) / share);
}

/** The words of a part that keep the cross in a change of kind: `label`, the labels alone; `date`, all but the line under a name; on the Map `bar`, all of the time bar but its hours, and `chip`, a town's name and dot. */
export type SameWords = 'label' | 'date' | 'bar' | 'chip';

/**
 * The words of a part that are the same on both sides of a change of kind: which they are (`words`, a class of the
 * type's sheet) and how much of them is there, the cross through the vapour's beat, while the part's values dip
 * (`partShown`). Null for every other part and move: the part is one thing and `partShown` says it.
 */
export function partSame(move: MoveNow | null | undefined, drawn: Ends | null | undefined, part: string): { words: SameWords; shown: number } | null {
  if (!move || move.state.done || !move.state.running || !drawn) return null;
  if (move.from.route !== move.to.route || (move.from.place !== move.to.place && drawn.route !== 'map') || move.from.kind === move.to.kind) return null;
  const words: SameWords | null =
    drawn.route === 'map'
      ? part.startsWith('chip:') ? 'chip' : part === 'time-bar' ? 'bar' : part === 'place' ? 'date' : part === 'headline' && sameMoment(move) ? 'label' : null
      : SAME_LABEL.test(part) || (SAME_LABEL_AT_ONE_MOMENT.test(part) && sameMoment(move)) ? 'label' : SAME_BUT_DATE.test(part) && !sameMoment(move) ? 'date' : null;
  if (words === null) return null;
  const values = partShown(move, drawn, part);
  const whole = partShown(move, drawn);
  return values === whole ? null : { words, shown: whole };
}

/**
 * PLACE TO PLACE, THE WORDS THAT ARE THE SAME AT BOTH PLACES (the lead's ruling D1819, Dec 14, 2026, 11:56 AM MT): "NO to dimming a word whose
 * text is the same at both places ... those stand lit and still through the whole move (hour names, day names, the readings' labels, the date
 * line when equal)"; "a word that is equal at both places does not change its own strength in any frame". A cross does not do that: two halves
 * drawn one over the other are three quarters (MEASURED on main f21aa1e8a, iPhone, Denver to Nampa: the name of an hour 221 of 255 at rest,
 * 184 at the beat's half). So such a word is drawn by one side alone, whole: the side left until the half of the numbers' beat, the side arrived
 * at from there, where everything that dips is at nothing.
 *
 * `placeStands`: how much of such a word is there on the side drawn, 1 or 0; null where the move is not one between two places on a screen
 * whose numbers are the place's.
 */
export function placeStands(move: MoveNow | null | undefined, drawn: Ends | null | undefined): number | null {
  if (!move || move.state.done || !move.state.running || !drawn) return null;
  if (move.from.route !== move.to.route || move.from.place === move.to.place || !OF_THE_PLACE.includes(drawn.route)) return null;
  // Under reduced motion the fade's own share carries the dip (`placeFades`).
  const cross = traveller(move, 'numbers') ?? traveller(move, 'fade');
  if (!cross) return null;
  const leaving = drawn.place === move.from.place;
  return (cross.share < PLACE_HALF) === leaving ? 1 : 0;
}
/**
 * Whether the move is a reduced fade between two places of one screen whose numbers are the place's: there the screens dip their own words
 * as in full motion (D1826, term 3), so the frame hands them the move and lays no share on the two sides' words itself (src/ui/frame/fade.ts).
 */
export function placeFades(move: MoveNow | null | undefined): boolean {
  if (!move || move.state.done || !move.state.running || !traveller(move, 'fade')) return false;
  return move.from.route === move.to.route && move.from.place !== move.to.place && OF_THE_PLACE.includes(move.from.route);
}
/** The share of the numbers' beat at which the words that are the same at both places pass from the side left to the side arrived at: the dip's own nothing. */
export const PLACE_HALF = 0.5;

/**
 * PLACE TO PLACE, WORD BY WORD (the lead's ruling D1849, Dec 14, 2026, 2:40 PM MT: "a unit is part of its reading. A unit (mph, the percent sign,
 * in, PM) may dip with its figure only where the figure's text differs between the two places. Where the figure's text is the same at both
 * places, figure and unit both stand lit and still. A label that is the same at both places always stands."). A part's words are told one by
 * one: each is a group of the names its text is written from, and it is the same where every one of them reads the same at both places. The
 * screens draw each word of these parts with its mark (`placeMarks`): `same`, it stands; `value`, it dips. A unit is drawn inside its figure
 * and goes with it.
 */
export type WordGroups = Readonly<Record<string, readonly ValueName[]>>;
export type DipMark = 'same' | 'value' | undefined;
/** A reading's words: its label (the sun's is told by which comes next; the others are the copy's own), its figure with its unit, and the line under it. */
const READING_WORDS: Readonly<Record<string, WordGroups>> = {
  wind: { label: [], value: ['wind.speed', 'wind.dir'], third: ['wind.gust'] },
  humidity: { label: [], value: ['hum.value'], third: ['hum.dew'] },
  pressure: { label: [], value: ['pres.value'], third: ['pres.trend'] },
  sun: { label: ['sun.next'], value: ['sun.next_time'], third: ['sun.until'] },
};
/** The hero's words with no hour chosen: the temperature, the condition, the feels line and the note (a warning takes the note's room). */
const HERO_WORDS: WordGroups = { numeral: ['now.temp'], condition: ['now.condition'], line: ['now.feels', 'day[0].high', 'day[0].low'], note: ['now.note', 'place.warning'] };
/** The words of a part of a place's own, by the part's name; null for a part that is told whole (`placeEqual`). */
export function placeWords(part: string): WordGroups | null {
  const hour = /^hour:(\d+)$/.exec(part);
  if (hour) return { label: [`hour[${Number(hour[1])}].label`], value: [`hour[${Number(hour[1])}].temp`], chance: [`hour[${Number(hour[1])}].pop`] };
  const day = /^day:(\d+)$/.exec(part);
  if (day) return { label: [`day[${Number(day[1])}].name`], value: [`day[${Number(day[1])}].high`], second: [`day[${Number(day[1])}].low`], chance: [`day[${Number(day[1])}].pop`] };
  const reading = /^reading:(.+)$/.exec(part);
  if (reading) return READING_WORDS[reading[1]!] ?? null;
  if (part === 'hero') return HERO_WORDS;
  return null;
}
/** True where every one of the names reads the same at the other place of the move. A word no name tells (a reading's label) is the copy's own and the same wherever the two places are. */
function sameThere(move: MoveNow, drawn: Ends, values: Values | undefined, names: readonly ValueName[]): boolean {
  if (names.length === 0) return true;
  const there = drawn.place === move.from.place ? move.to.place : move.from.place;
  const other = there ? values?.of?.(there) : undefined;
  return values !== undefined && other !== undefined && names.every((name) => values.get(name)?.text === other.get(name)?.text);
}
/**
 * The marks of a part's words in a move between two places, for the screen that draws them (`data-dip` on each word; src/ui/type/css.ts,
 * `.dipLabel`): `same` on a word whose text is the same at both places, `value` on one whose text differs. Every mark undefined outside such
 * a move, on a screen whose numbers are not the place's, and with an hour chosen on the hero (the words are then the hour's).
 */
export function placeMarks(props: Pick<ScreenProps, 'move' | 'address' | 'values'>, part: string): Record<string, DipMark> {
  const move = props.move ?? null;
  const words = placeWords(part);
  if (!move || !words || placeStands(move, props.address) === null || (part === 'hero' && (move.from.time != null || move.to.time != null))) return {};
  return Object.fromEntries(Object.entries(words).map(([word, names]) => [word, sameThere(move, props.address, props.values, names) ? 'same' : 'value']));
}
/**
 * Which words of a part are the same at both places of a move, told from the two places' own values (`Values.of`): `all`, every word of
 * it, and the part stands; `label`, some of them (each word then says which it is by its mark, `placeMarks`; a reading's or a fact's label that
 * no value tells stands with no mark); `date`, on the place's part the line under the name; null, none, and the whole part dips. Where the other
 * place's values cannot be read nothing is known to be the same but what the copy alone says (a reading's label that no value tells).
 */
export function placeEqual(move: MoveNow, drawn: Ends, part: string, values: Values | undefined): 'all' | 'label' | 'date' | null {
  const same = (names: readonly ValueName[]): boolean => names.length > 0 && sameThere(move, drawn, values, names);
  const words = placeWords(part);
  if (words) {
    // The hero with an hour chosen: the words are the hour's, and nothing is told.
    if (part === 'hero' && (move.from.time != null || move.to.time != null)) return null;
    const groups = Object.values(words);
    const equal = (names: readonly ValueName[]): boolean => sameThere(move, drawn, values, names);
    // A word that is there: one the copy alone writes, or one a value of this place writes. A word neither place has is no word that stands.
    const there = (names: readonly ValueName[]): boolean => names.length === 0 || names.some((name) => values?.get(name) !== undefined);
    if (groups.every(equal) && groups.some(same)) return 'all';
    return groups.some((names) => there(names) && equal(names)) ? 'label' : null;
  }
  // A reading that is not one of Now's four, and a fact: the label is the copy's own.
  if (/^(reading|fact):/.test(part)) return 'label';
  if (part === 'place') return !same(['place.date', 'place.time']) ? null : same(['place.name', 'place.state']) ? 'all' : 'date';
  // The word NOW stands where the place's hour puts it on the ring's face.
  if (part === 'own:now-mark') return same(['place.time']) ? 'all' : null;
  return null;
}

/**
 * One part's content, with how much of it is there. The box is always drawn, so nothing inside is made again when a move starts or ends.
 * `same` (a change of kind, `partSame`): some words of the part keep the cross while its values dip. The box then stands
 * at the greater of the two shares and the type's sheet brings each word down to its own (`--dip-value`, `--dip-same`).
 */
function Shown({ shown, same, inControl, near, children }: { shown: number; same: { words: SameWords; shown: number; turned?: boolean } | null; inControl: boolean; near: string | undefined; children: ReactNode }) {
  // Inside a control (the frame draws the part as a button) the box is a span; elsewhere a div, so a heading may sit in it.
  const Box = inControl ? 'span' : 'div';
  const said = (share: number) => Math.floor(share * 1000 + 0.5) / 1000;
  const top = same ? Math.max(shown, same.shown) : shown;
  const of = (share: number) => (top > 0 ? said(share / top) : 0);
  // `turned` (place to place, the place's part): the sheet's `date` gives the line under the name the values' share and the name the same words'; there the line is the same and the name dips.
  const dip = same ? ({ '--dip-value': of(same.turned ? same.shown : shown), '--dip-same': of(same.turned ? shown : same.shown) } as CSSProperties) : null;
  return (
    <Box
      className={same ? [near, dipClass(same.words)].filter(Boolean).join(' ') : near}
      data-shown={shown < 1 ? said(shown) : undefined}
      data-same={same ? said(same.shown) : undefined}
      style={{ display: 'block', width: '100%', height: '100%', opacity: top < 1 ? top : undefined, ...dip }}
    >
      {children}
    </Box>
  );
}

/**
 * The kind a screen's words stand over, by the scene's own rule (src/scenes/index.ts, `kindShown`): the kind the address
 * names, and with none named the kind the values of the place in view hold (`now.kind`, which the value map writes beside
 * the screen's own names).
 */
function kindDrawn(props: Pick<ScreenProps, 'address' | 'values'>): string | null {
  if (typeof props.address.kind === 'string') return props.address.kind;
  const held = (props.values as { get(name: string): { raw: unknown } | undefined } | undefined)?.get('now.kind')?.raw;
  return typeof held === 'string' ? held : null;
}

/**
 * The class of the near ground for a box of words drawn at this address with these values (src/ui/type/settings.ts,
 * `NEAR_ROUTES` and `NEAR_KINDS`): by the kind of the side drawn, so in a change of kind each side's words wear their own
 * and it comes and goes with them; `part` names the part, for the week row's days, and the frame's layout tells the Short layout, for its readings. None on every other screen and in every other kind.
 */
export function nearOf(props: Pick<ScreenProps, 'address' | 'values'> & { frame?: Pick<ScreenProps['frame'], 'layout'> }, part?: string): string | undefined {
  const address = props.address as ScreenProps['address'] | undefined; // a caller without an address (a part drawn alone) wears none
  return address ? nearClass(address.route, kindDrawn({ address, values: props.values }), part, props.frame?.layout) : undefined;
}

/** The screens that draw each word of an hour, a day, a reading and the hero with its mark (`placeMarks`): Now on every layout, and This Week's days. */
const MARKED: readonly Route[] = ['now', 'week'];

/** The screen's parts as the move has them. Every screen hands its list through this. */
export function inMove(props: ScreenProps, parts: ScreenPart[]): ScreenPart[] {
  const move = props.move ?? null;
  // Place to place (D1819): the words that are the same at both places stand, drawn by one side alone; the rest of a part dips.
  // The glance draws one side alone (src/ui/frame/Frame.tsx: no other side there), so there the words that are the same stand on the side drawn in every frame.
  const side = placeStands(move, props.address);
  const glance = side !== null && props.frame?.layout === 'glance';
  const stands = glance ? 1 : side;
  return parts.map((part) => {
    const told = stands !== null && move ? placeEqual(move, props.address, part.name, props.values) : null;
    // A part some of whose words stand asks each word for its mark (`placeMarks`). Where the words are drawn with none (a move between two
    // layouts, whose pieces are the flow's own; a screen that is not Now or This Week) a label that differs would stand with no mark, so there
    // such a part dips whole, as before D1849.
    const unmarked = told === 'label' && placeWords(part.name) !== null && (props.reflow !== undefined || !MARKED.includes(props.address.route));
    const equal = unmarked && placeMarks(props, part.name).label === 'value' ? null : told;
    // The glance in full motion: its one side goes out over the whole of the numbers' beat, as before D1819, and the side arrived at stands
    // whole from the frame the words change hands, where that beat ends. The dip's half would leave the glance with no word from the beat's
    // half to its end (MEASURED on d463f400b, 400 by 300, Denver to Nampa: no temperature on frames 115 to 152).
    const dips = glance && !placeFades(move) ? partShown(move, props.address) : partShown(move, props.address, part.name);
    const shown = equal === 'all' && stands !== null ? stands : dips;
    const same = stands === null ? partSame(move, props.address, part.name) : equal === 'label' || equal === 'date' ? (stands === dips ? null : { words: equal, shown: stands, turned: equal === 'date' }) : null;
    return { ...part, content: <Shown shown={shown} same={same} inControl={part.press !== undefined} near={part.bare ? undefined : nearOf(props, part.name)}>{part.content}</Shown> };
  });
}

/** A screen whose parts follow the move. */
export function moved<T extends { parts(props: ScreenProps): ScreenPart[] }>(screen: T): T {
  return { ...screen, parts: (props: ScreenProps) => inMove(props, screen.parts(props)) };
}
