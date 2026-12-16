// Now on Desktop (and on iPad through `wide`): numbers are px of the reference frame.
import { useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { Press } from '../../controls/Press';
import { FLAT } from '../../controls/standIn';
import { copy, SEPARATOR } from '../../copy';
import type { FrameLayout, Place, ScreenPart, ScreenProps, Value, ValueName, Values } from '../contract';
import { DayColumn, dayColumnInks, type DayArrangement } from '../shared/DayColumn';
import { hoursShown } from './hoursFrom';
import { hourShown, type HourShown } from './ring';
import { Box, inksWithUnit, Noted, Put, StateWords, T, Unseen } from '../shared/Type';
import { bare, numberOf, present, sentences, shortMinutes } from '../shared/words';
import { FEELS_LINE_INK, inkStyle } from '../../type';
import { controlPlaces } from '../../controls/places';
import { limitUnder } from '../../frame/ink';
import { lineWide, roleSize, roleWide } from '../../frame/typeBox';
import type { TypeLayout } from '../../type/roles';
import { frameLayout } from '../../layout/layout';
import { easedSize, typeScale } from '../../type/ease';
import { HERO_FLOOR_IPHONE_PX, PICTURE_TRACKING_EM, TEXT_SIZE_FACTOR, TEXT_SIZE_VARIABLE } from '../../type/settings';
import { titleWidth } from '../../type/width';
import { SHORT_PILL_HALF } from '../reading/marks';
import { textSizeNow } from '../shared/textSize';
import { ringSeen } from './ringSeen';
import { between, comes, Crossed, flowOf, fromOld, goes, Seated, Sized, sizedIn, type Flow, type Seat } from '../shared/reflow';
import { READING_WIDE, ReadingWords } from './readingWords';
import { HOUR_DOT as DOT, HOUR_LIST, HOUR_ROW, HourRowWords, dotLight, dotPlaces, HourTrace, TRACE, tracePath, tracePoints } from './hourWords';
export { tracePath } from './hourWords';

export type ReadingName = 'wind' | 'humidity' | 'pressure' | 'sun';

/** The lines of one reading on Now: label, value, third line, and the name read aloud. */
export interface ReadingLines {
  name: ReadingName;
  label: string;
  value: Value;
  /** A word set before the value: the wind's compass letters. */
  before?: string;
  third?: string;
  spoken: string;
}

export function readings({ values }: ScreenProps): ReadingLines[] {
  const get = (name: ValueName) => values.get(name);
  const out: ReadingLines[] = [];
  const speed = get('wind.speed');
  const dir = get('wind.dir');
  const gust = get('wind.gust');
  if (speed) {
    out.push({
      name: 'wind',
      label: copy.readingLabel.wind,
      value: speed,
      before: dir?.text,
      third: gust ? copy.gusts.short(numberOf(gust.text)) : undefined,
      spoken: copy.readAloud.reading(copy.page.wind, [speed.spoken, dir?.spoken].filter(Boolean).join(' ') + (gust ? `, ${copy.gusts.short(numberOf(gust.text)).toLowerCase()}` : '')),
    });
  }
  const hum = get('hum.value');
  const dew = get('hum.dew');
  if (hum) {
    out.push({ name: 'humidity', label: copy.readingLabel.humidity, value: hum, third: dew ? copy.dewPoint(dew.text) : undefined, spoken: copy.readAloud.reading(copy.page.humidity, hum.spoken) });
  }
  const pres = get('pres.value');
  if (pres) {
    out.push({ name: 'pressure', label: copy.readingLabel.pressure, value: pres, third: get('pres.trend')?.text, spoken: copy.readAloud.reading(copy.page.pressure, pres.spoken) });
  }
  const next = get('sun.next');
  const time = get('sun.next_time');
  const until = get('sun.until');
  if (next && time) {
    out.push({
      name: 'sun',
      label: next.raw === 'sunrise' ? copy.readingLabel.sunrise : copy.readingLabel.sunset,
      value: time,
      // The value's own short form where it has one ("In 48 min", and "Under a minute" in the last minute: the long
      // words ran 8 px past this part, TYPE's measure of Dec 12, 2026); else the long text with its unit shortened.
      third: until ? (until.short ?? shortMinutes(until.text)) : undefined,
      spoken: copy.readAloud.reading(copy.page.sun, time.spoken),
    });
  }
  return out;
}

/**
 * The place block: the place over the date line. It carries the screen's
 * title at every moment: with no place yet the heading is the screen's own
 * word, read aloud and not drawn (SCREENS.md 5 shows no words there). The
 * data note of R49 ends the date line.
 */
/**
 * R13 and R34: the glass pill "Add" after the place name, 28 px tall with a 44 px touch height; it reads "Added"
 * for 2 beats after a tap and leaves. With twelve places saved the tap is refused and the line of R34 stands
 * where "Added" would. `most` is DATA.md's limit of saved places.
 */
const ADD = { gap: 12, height: 28, pad: 12, holdBeats: 2, beatsPerBar: 4, most: 12 };

/** The id of the current location among the places (ruling D123): first in `ids('place')` when location is on, and not one of the twelve. */
export const HERE_ID = 'here';
/** True when twelve places are saved (R34): the current location stands in the list and is not counted. */
export function savedFull(ids: readonly string[]): boolean {
  return ids.filter((id) => id !== HERE_ID).length >= ADD.most;
}

/** The last tap on "Add": which place, at what motion time, and whether it was refused. Kept beside the pill, so the answer stands however the pill is drawn again. */
interface AddTap {
  place: string;
  bars: number;
  refused: boolean;
}
let tapped: AddTap | null = null;
const addTold = new Set<() => void>();
const addListen = (changed: () => void): (() => void) => {
  addTold.add(changed);
  return () => void addTold.delete(changed);
};
const addRead = (): AddTap | null => tapped;

/** What stands after the place name: the pill, "Added", the line of R34, or nothing. */
export function addShows(tap: AddTap | null, place: string, bars: number, offer: boolean): 'add' | 'added' | 'refused' | null {
  const held = tap !== null && tap.place === place && bars >= tap.bars && (bars - tap.bars) * ADD.beatsPerBar < ADD.holdBeats ? tap : null;
  if (held) return held.refused ? 'refused' : 'added';
  return offer ? 'add' : null;
}

/** The text size factor f of R44 as the type's classes read it (src/ui/type/css.ts): a length that hangs on a word's width follows it on the page. */
const F = `clamp(${TEXT_SIZE_FACTOR.min}, var(${TEXT_SIZE_VARIABLE}, 1), ${TEXT_SIZE_FACTOR.max})`;

/** What the pill's place hangs on, px of the frame: the right end of the place name from the block's corner, the name's height and the size of the pill's word. */
export interface NameEnd {
  end: number;
  high: number;
  word: number;
  /** Short, where the pill has no room between the name and the tab pill: its left edge and its middle from the block's corner, px of the frame (`pillAway`). */
  away?: { x: number; mid: number };
  /** A name cut to its room (`nameRoom`): where it would end written whole, px of the frame. `end` is then the room. */
  whole?: number;
  /** The name's room, where the name can reach it at the largest text size (R44): the page then holds the name to it at any size. */
  room?: NameRoom;
}

/**
 * The room a name has, px of the frame from the block's corner: `clear` to 8 px before the control at its right;
 * `fixed` and `word` what the pill beside it takes of that (its gap and padding; its word, which grows by f);
 * `grows` what the control at its right takes for each 1 of text size over 1 (the tab pill: `TAB_PILL_HALF_GROWS`).
 */
export interface NameRoom {
  clear: number;
  fixed: number;
  word: number;
  grows?: number;
}

/** The width a name may have at a text size factor f, px of the frame. */
export const nameRoomAt = (room: NameRoom, f: number): number => Math.max(0, room.clear - room.fixed - room.word * f - (room.grows ?? 0) * (f - 1));

/** The place's name as a layout writes it: with its state (the canonical form) or alone. */
function placeWords(values: Values, as: 'canonical' | 'short'): string | null {
  const name = values.get('place.name');
  const region = values.get('place.state');
  return name ? (as === 'canonical' && region ? copy.place.canonical(name.text, region.text) : copy.place.short(name.text)) : null;
}

/**
 * Where the place name ends, from the type's own advances (src/ui/type/width.ts), so the page and the canvas place
 * the pill by one number. Inside a move between two layouts the sizes are the eased ones the block wears (`Sized`)
 * and the end follows the name as it is drawn: a name that grows makes room over the first half, one that shrinks
 * closes up over the second, one whose letters differ steps at the half, where the letters cross.
 */
export function nameEnd(props: ScreenProps, form: 'canonical' | 'short'): NameEnd | null {
  const { frame, values } = props;
  const here = placeWords(values, form);
  if (here === null) return null;
  const flow = flowOf(props, 'place');
  const px = (role: 'title' | 'rowWord'): number =>
    flow
      ? easedSize(roleSize(role, flow.from), roleSize(role, flow.here), { layout: flow.from, s: flow.rests?.[0] ?? flow.was }, { layout: flow.here, s: flow.s, rest: flow.rests?.[1] }, flow.size) * typeScale(flow.here, flow.s)
      : roleSize(role, frame.layout) * typeScale(frame.layout === 'desktop' || frame.layout === 'ipad' ? frame.layout : 'iphone', frame.s);
  const high = px('title');
  const wide = (words: string): number => titleWidth(words, high, PICTURE_TRACKING_EM.title);
  let end = wide(here);
  const was = flow ? placeWords(values, PLACE_ON_NOW[flow.from].form) : null;
  if (flow && was !== null && was !== here) {
    const share = here.startsWith(was) ? Math.min(1, 2 * flow.arrange) : was.startsWith(here) ? Math.max(0, 2 * flow.arrange - 1) : flow.arrange < 0.5 ? 0 : 1;
    end = wide(was) + (end - wide(was)) * share;
  }
  const seat: NameEnd = { end, high, word: px('rowWord') };
  if (flow) return seat;
  const away = pillAway(frame, seat);
  const beside = away === null && addShows(addRead(), props.address.place, props.time.motionBars, addOffered(props)) !== null;
  const room = nameRoom(frame, seat, beside);
  const cut = room !== null && nameRoomAt(room, 1) < end ? { end: nameRoomAt(room, 1), whole: end } : null;
  // With the text size raised (R44) the name and the pill's word are wider by f: a name that fits at 1 can reach its room.
  const reached = room !== null && end * TEXT_SIZE_FACTOR.max > nameRoomAt(room, TEXT_SIZE_FACTOR.max) ? { room } : null;
  return { ...seat, ...(away ? { away } : null), ...cut, ...reached };
}

/**
 * The room the name has, px of the frame from the block's corner: to 8 px before the control that stands at its
 * height on its right (the tab pill on Short, iPad and Desktop; the search button on iPhone), less the pill's room
 * where the pill stands beside it. Null where no control stands there. A name wider than its room is cut there with
 * an ellipsis; its words stay whole for a reader. FOUND on a live still at 667 x 375, Dec 12, 2026: "Rancho Santa
 * Margarita" ran 15 px under the tab pill, the tab's "Now" printed over its last letters. By the type's widths the
 * same name's pill stood on the search button at 360 x 640, and "Truth or Consequences, New Mexico" put the pill in
 * the tab pill on iPad. START: no page of the kit cuts a name; Places cuts a cell's name the same way.
 */
function nameRoom(frame: FrameLayout, seat: NameEnd, beside: boolean): NameRoom | null {
  const on = placeOn(frame);
  const framed = on.at.space === 'frame';
  const x0 = framed ? on.at.x : frame.x(on.at.x);
  const y0 = framed ? on.at.y : frame.y(on.at.y);
  const controls = controlPlaces(frame, 'now', false);
  const half = (frame.layout === 'short' ? SHORT_PILL_HALF : TAB_PILL_HALF) * frame.s;
  const lefts: { left: number; grows: number }[] = [];
  const atHeight = (box: { y: number; height: number }): boolean => y0 < box.y + box.height && y0 + seat.high > box.y;
  if (controls.tabPill && atHeight(controls.tabPill)) lefts.push({ left: controls.tabPill.x - half, grows: TAB_PILL_HALF_GROWS * frame.s });
  if (controls.searchButton && atHeight(controls.searchButton)) lefts.push({ left: controls.searchButton.x, grows: 0 });
  if (controls.searchField && atHeight(controls.searchField)) lefts.push({ left: controls.searchField.x, grows: 0 });
  const after = lefts.filter((control) => control.left > x0).sort((a, b) => a.left - b.left)[0];
  if (after === undefined) return null;
  const clear = after.left - SHORT_LINE_CLEAR * frame.s - x0;
  const grows = after.grows > 0 ? { grows: after.grows } : null;
  if (!beside) return { clear, fixed: 0, word: 0, ...grows };
  return { clear, fixed: (ADD.gap + 2 * ADD.pad) * frame.s, word: Math.max(lineWide(copy.action.add, seat.word), lineWide(copy.action.added, seat.word)), ...grows };
}

/** The name's room as the page reads it: the pill's word, and the tab pill at its right, are wider by the text size factor f of R44. */
const roomOnPage = (room: NameRoom): string => {
  const grows = room.grows ?? 0;
  return room.word + grows > 0 ? `max(0px, ${room.clear - room.fixed + grows}px - ${room.word + grows}px * ${F})` : `${Math.max(0, room.clear)}px`;
};

/** A name held to its room: one line, an ellipsis at its end. The padding keeps the letters' tails inside the cut box. */
const cutName = (seat: NameEnd | null): { style?: CSSProperties } =>
  seat?.room !== undefined ? { style: { maxWidth: roomOnPage(seat.room), overflow: 'hidden', textOverflow: 'ellipsis', paddingBottom: '0.2em', marginBottom: '-0.2em' } } : {};

/** Where the name ends on the page, as a length: by f, and no further than its room. */
const nameEndOnPage = (seat: NameEnd): string => (seat.room !== undefined ? `min(${seat.whole ?? seat.end}px * ${F}, ${roomOnPage(seat.room)})` : `${seat.end}px * ${F}`);

/**
 * Short: the pill after the name ends before the tab pill, or stands after it. FOUND on live stills of 0445c157
 * (Dec 12, 2026): at 560 x 320 "Seal Beach" and its "Add" pill reached 11 px into the tab pill; by the type's widths
 * "Colorado Springs" and its pill reach 27 px into it at 667 x 375. Where the pill at its widest word ("Added") does
 * not end 8 px before the tab pill it is seated 8 px after the tab pill's right end, its middle on the tab pill's:
 * there is room there on every Short frame (at 560 px wide, 91 px before the search button). The line of R34 stays
 * after the name. START: no page of the kit seats the pill on Short.
 */
function pillAway(frame: FrameLayout, seat: NameEnd): { x: number; mid: number } | null {
  if (frame.layout !== 'short') return null;
  const tabs = controlPlaces(frame, 'now', false).tabPill;
  const on = placeOn(frame);
  if (!tabs || on.at.space !== 'frame') return null;
  const widest = Math.max(lineWide(copy.action.add, seat.word), lineWide(copy.action.added, seat.word)) + 2 * ADD.pad * frame.s;
  const before = tabs.x - (SHORT_PILL_HALF + SHORT_LINE_CLEAR) * frame.s;
  if (on.at.x + seat.end + ADD.gap * frame.s + widest <= before) return null;
  return { x: tabs.x + (SHORT_PILL_HALF + SHORT_LINE_CLEAR) * frame.s - on.at.x, mid: tabs.y + tabs.height / 2 - on.at.y };
}

/**
 * The pill's box from the block's corner, px of the frame, for the word it holds: 12 px after the name, its middle
 * on the name's. `f` is the text size factor of R44 (1 where none is given): the name, its height and the pill's word
 * are larger by it, the name no wider than its room, as the page draws them.
 */
export function pillBox(seat: NameEnd, word: string, s: number, f = 1): { x: number; y: number; width: number; height: number } {
  const height = ADD.height * s;
  const width = 2 * ADD.pad * s + lineWide(word, seat.word) * f;
  if (seat.away) return { x: seat.away.x, y: seat.away.mid - height / 2, width, height };
  const end = seat.room !== undefined ? Math.min((seat.whole ?? seat.end) * f, nameRoomAt(seat.room, f)) : seat.end * f;
  return { x: end + ADD.gap * s, y: (seat.high * f - height) / 2, width, height };
}

export { textSizeNow };

/** What a place offers: true where it is neither saved nor the current place. */
const addOffered = (props: ScreenProps): boolean => !props.values.ids('place').includes(props.address.place) && props.values.get('place.is_current')?.raw !== true;

/**
 * The pill's glass, for the canvas (`screenPanels`, icons.ts): the box the page draws the pill in, in px of the
 * frame, while "Add" or "Added" stands; null where neither does. Pure but for the last tap, which the pill keeps, and the text size the root holds (R44).
 */
export function addPanelBox(props: ScreenProps): { x: number; y: number; width: number; height: number } | null {
  const { frame, address, state } = props;
  if (!address.place || state.bare) return null;
  const shows = addShows(addRead(), address.place, props.time.motionBars, addOffered(props));
  if (shows !== 'add' && shows !== 'added') return null;
  const on = placeOn(frame);
  const seat = nameEnd(props, on.form);
  if (seat === null) return null;
  // FOUND on a live still at 393 x 852 with f 1.3, Dec 12, 2026: the glass stayed at the seat of f 1, the word 60 px to its right.
  const box = pillBox(seat, shows === 'add' ? copy.action.add : copy.action.added, frame.s, textSizeNow());
  const inFrame = on.at.space === 'frame';
  return { ...box, x: (inFrame ? on.at.x : frame.x(on.at.x)) + box.x, y: (inFrame ? on.at.y : frame.y(on.at.y)) + box.y };
}

/**
 * The pill, at its seat after the name. Its glass is the canvas's (`addPanelBox`); the fill here is the page's own,
 * the named fallback, which the frame sets to nothing where the canvas draws the glass.
 */
function AddPill({ s, seat, place, offer, full, bars, save }: { s: number; seat: NameEnd; place: string; offer: boolean; full: boolean; bars: number; save: (place: string) => void }) {
  const tap = useSyncExternalStore(addListen, addRead, addRead);
  const shows = addShows(tap, place, bars, offer);
  const held = shows === 'added' || shows === 'refused' ? { refused: shows === 'refused' } : null;
  // The line of R34 is type alone: it stands where the pill would, its middle on the name's.
  if (held?.refused) return <span role="status" data-add="refused" style={{ position: 'absolute', left: `calc(${nameEndOnPage(seat)} + ${ADD.gap * s}px)`, top: 0, height: `calc(${seat.high}px * ${F})`, display: 'flex', alignItems: 'center' }}><T role="body">{copy.placesLimit}</T></span>;
  if (!held && !offer) return null;
  const box = pillBox(seat, held ? copy.action.added : copy.action.add, s);
  // With the text size raised (R44) the name and the word are wider by f: the pill follows them on the page.
  // Seated after the tab pill (`pillAway`) it hangs on no word's width.
  const at: CSSProperties = seat.away
    ? { position: 'absolute', left: box.x, top: box.y }
    : { position: 'absolute', left: `calc(${nameEndOnPage(seat)} + ${ADD.gap * s}px)`, top: `calc((${seat.high}px * ${F} - ${box.height}px) / 2)` };
  const look: CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', width: `calc(${2 * ADD.pad * s}px + ${box.width - 2 * ADD.pad * s}px * ${F})`, height: box.height, borderRadius: box.height / 2, background: `var(--page-glass, ${FLAT.glass})`, boxShadow: `inset 0 0 0 ${Math.max(1, s)}px var(--page-edge, ${FLAT.edge})` };
  if (held) return <span role="status" data-add="added" style={{ ...at, ...look }}><T role="rowWord" lit>{copy.action.added}</T></span>;
  // `data-glass-of`: the name of the pill's glass on the canvas (`screenPanels`), which the pointer reads before the part's.
  return (
    <span style={at} data-glass-of="place:add">
      <Press
        glass
        part="add"
        onPress={() => {
          tapped = { place, bars, refused: full };
          addTold.forEach((changed) => changed());
          if (!full) save(place);
        }}
        style={look}
      >
        <T role="rowWord" lit>{copy.action.add}</T>
      </Press>
    </span>
  );
}

/** The hour shown while the hours are turned, on the two layouts that have the ring; null everywhere else and at rest. */
function turnedHour(props: ScreenProps): HourShown | null {
  return !props.state.bare && (props.frame.layout === 'ipad' || props.frame.layout === 'iphone') ? hourShown(props) : null;
}

/**
 * The place block inside a move between two layouts. A line whose longer form begins with its shorter one keeps
 * those words standing and brings the rest in over the second half of `arrange` (or lets it go over the first); the
 * pill beside the name moves over the other half, so it follows the name's end (`nameEnd`). A line whose letters
 * differ otherwise goes out whole, then comes in.
 */
function PlaceInMove({ frame, flow, place, placeWas, line, lineWas, note, lineY, lineYWas, children }: { frame: FrameLayout; flow: Flow; place: string | null; placeWas: string | null; line: string; lineWas: string; note: string | null; lineY: number; lineYWas: number; children?: ReactNode }) {
  const grows = place !== null && placeWas !== null ? restAfter(place, placeWas) : null;
  const shrinks = place !== null && placeWas !== null ? restAfter(placeWas, place) : null;
  const lineGrows = note === null ? restAfter(line, lineWas) : null;
  const lineShrinks = note === null ? restAfter(lineWas, line) : null;
  // The two lines differ by one stretch in their middle (the clock time before the day's mode): the words both have
  // stay, and the stretch comes a letter at a time as the room for it opens, one share driving both (the lead's
  // ruling of Dec 9, 2026, 1:02 PM MT: the line is never seen with an empty gap). The letters that have come stand
  // whole; the one arriving is the room, by its size, 0 em to 1 em, so no letter is cut. Going is the mirror.
  // What the stretch ends in that is no letter and no figure (the mark between two facts) comes FIRST, as one
  // piece, and the letters then come in before it, so the line is well formed at every share (SEEN on the draw of
  // 1:20 PM MT: with the mark last the time stood against the next word, '12:00Showcase').
  const lineMid = note === null && lineGrows === null && lineShrinks === null ? midOf(line, lineWas) ?? midOf(lineWas, line) : null;
  const midComes = line.length > lineWas.length;
  const midEnds = lineMid === null ? '' : /[^\p{L}\p{N}]*$/u.exec(lineMid[1])![0];
  const midLetters = lineMid === null ? [] : Array.from(lineMid[1].slice(0, lineMid[1].length - midEnds.length));
  const midShare = (midComes ? flow.arrange : 1 - flow.arrange) * (midLetters.length + (midEnds === '' ? 0 : 1));
  const midMark = midEnds === '' ? 1 : Math.min(1, midShare);
  const midAt = Math.max(0, midShare - (midEnds === '' ? 0 : 1));
  const midWhole = Math.min(midLetters.length, Math.floor(midAt));
  const seen = (share: number): CSSProperties => (share > 0 ? { opacity: share < 1 ? share : undefined } : { visibility: 'hidden' });
  const body = (words: string): ReactNode => <T role="body"><Noted line={words} note={note} separator={SEPARATOR} /></T>;
  return (
    <Sized flow={flow}>
      <Box>
        {place !== null ? (
          <Put frame={frame} y={0}>
            {grows !== null ? (
              <T role="title" heading>{placeWas}<span data-comes="" style={seen(comes(flow))}>{grows}</span></T>
            ) : shrinks !== null ? (
              <T role="title" heading>{place}<span data-goes="" style={seen(goes(flow))}>{shrinks}</span></T>
            ) : (
              // No pair of names the copy writes is neither one name nor one a start of the other, so the name is never crossed whole.
              <T role="title" heading>{place}</T>
            )}
            {children}
          </Put>
        ) : (
          <Unseen>{copy.tab.now}</Unseen>
        )}
        {line !== '' || lineWas !== '' || note !== null ? (
          <Seated frame={frame} flow={flow} was={{ x: 0, y: lineYWas }} here={{ x: 0, y: lineY }}>
            {lineGrows !== null ? (
              <T role="body">{lineWas}<span data-comes="" style={seen(comes(flow))}>{lineGrows}</span></T>
            ) : lineShrinks !== null ? (
              <T role="body">{line}<span data-goes="" style={seen(goes(flow))}>{lineShrinks}</span></T>
            ) : lineMid !== null ? (
              <T role="body">{lineMid[0]}<span {...{ [midComes ? 'data-comes' : 'data-goes']: '' }}>{midLetters.slice(0, midWhole).join('')}{midAt > midWhole ? <span style={{ fontSize: `${midAt - midWhole}em` }}>{midLetters[midWhole]}</span> : null}{midMark < 1 ? (midMark > 0 ? <span style={{ fontSize: `${midMark}em` }}>{midEnds}</span> : null) : midEnds}</span>{lineMid[2]}</T>
            ) : line === lineWas ? (
              body(line)
            ) : (
              <Crossed flow={flow} was={body(lineWas)}>{body(line)}</Crossed>
            )}
          </Seated>
        ) : null}
      </Box>
    </Sized>
  );
}

/** How each layout sets the place block on Now: the form of its words and the top of the date line, reference px. */
export const PLACE_ON_NOW: Record<TypeLayout, { form: 'canonical' | 'short'; lineY: number }> = {
  desktop: { form: 'canonical', lineY: 31 },
  ipad: { form: 'canonical', lineY: 27.5 },
  iphone: { form: 'short', lineY: 27 },
};

/**
 * Where a layout puts the place block and how it sets it: the one arithmetic the layouts' parts and the pill's glass
 * read. iPhone with no bands of its own (and any layout with none of these) is laid as Desktop is.
 */
export function placeOn(frame: FrameLayout): { at: Place; form: 'canonical' | 'short'; lineY: number } {
  if (frame.layout === 'ipad') return { at: { x: 44, y: 43 }, ...PLACE_ON_NOW.ipad };
  if (frame.layout === 'short') return { at: { x: frame.margin, y: frame.top, space: 'frame' }, form: 'short', lineY: 25 };
  if (frame.layout === 'iphone' && frame.bands && ringSeen(frame)) return { at: { x: frame.margin, y: frame.bands.controlsTop + frame.s, space: 'frame' }, ...PLACE_ON_NOW.iphone };
  return { at: { x: 50, y: 47 }, ...PLACE_ON_NOW.desktop };
}

/** `whole` as what `less` begins with, the one stretch `less` lacks, and what `less` ends with; null where `less` is not `whole` with a stretch out of its middle. */
function midOf(whole: string, less: string): [string, string, string] | null {
  let head = 0;
  while (head < less.length && whole[head] === less[head]) head += 1;
  const tail = less.slice(head);
  return head > 0 && tail !== '' && whole.length > less.length && whole.endsWith(tail) ? [whole.slice(0, head), whole.slice(head, whole.length - tail.length), tail] : null;
}

/** `whole` less the words it begins with, or null where it does not begin with them (or is them). */
function restAfter(whole: string, begins: string): string | null {
  return whole !== begins && begins !== '' && whole.startsWith(begins) ? whole.slice(begins.length) : null;
}

/** Desktop and iPad: half the tab pill's width, reference px. MEASURED on live pages, Dec 12, 2026: the pill 244 px wide at 1408x792 and at 1194x834, 209 at 1024x768 (0.857 of it). */
export const TAB_PILL_HALF = 122;

/**
 * How far each half of the tab pill grows for 1 of text size, reference px (R44). MEASURED on live pages, Dec 15,
 * 2026: the pill 243.8 px wide at the text size 1, 259.6 at 1.15 and 275.2 at 1.3 (1408 x 792 and 1194 x 834); on
 * Short 261.5 at 1.3. Its three words grow (111.9 px of advance at the text size 1) and its padding does not; half
 * of the words' advance, taken up. Until then a name kept room for the pill as it stands at 1: a name cut to its
 * room ended 7.7 px under the pill at 1.3 (6.7 px on Short), by the room's own length and the pill as MEASURED.
 */
export const TAB_PILL_HALF_GROWS = 56;

/**
 * The body's line as drawn over its width by the table (`lineWide`: the table's heavier weight; the body is lighter).
 * MEASURED on live pages, Dec 12, 2026: "Saturday, December 12 · 10:14 AM · No connection · Updated 8:45 AM" drawn 500 px
 * wide at 1408x792 for the table's 527 (0.949); "No connection · Updated 9:59 AM" 222 for 233.4 at 393x852 (0.951).
 * Taken a little over, so the line is never read as shorter than it is. Before it Desktop lost its weekday to a line
 * that stood 24 px clear of the pill.
 */
export const BODY_OF_TABLE = 0.96;

/** Short: the room the date line keeps from the tab pill beside it. START: no page of the kit gives it; the reading pages' marks keep the same 8 px from a control. */
export const SHORT_LINE_CLEAR = 8;

/** Where the weekday a date begins with ends: "Thursday, June 18". */
const WEEKDAY_END = ', ';

/**
 * Short: the date line stands in the top row, left of the tab pill, and can be longer than the room there. FOUND on
 * live stills: "Thursday, June 18 · Showcase · No connection" ran under the pill at 852 x 393; with no note at all
 * "Thursday, June 18 · Showcase" ran 52 px under it at 560 x 320, "Now" printed over "Showcase", and stood 1.5 px
 * from it at 667 x 375 (Dec 12, 2026). The words give way from the left until the line fits `room`, reference px at
 * type `size`: the weekday first ("June 18 · Showcase"), then the date, then the day's mode. With a note (R49) the
 * note stands last, down to its first phrase, which is written even where it does not fit, since a visitor must be
 * told. With no note the last words left stand even where they do not fit: the line is never emptied.
 */
export function lineBesidePill(line: string, note: string | null, room: number, size: number): { line: string; note: string | null } {
  const wide = (before: string, after: string | null): number => lineWide(after === null ? before : before === '' ? after : `${before}${SEPARATOR}${after}`, size);
  // The line, shorter at each step: without its weekday (only a date that begins the line has one), then without each of its phrases from the left.
  const steps = [line];
  const firstEnd = line.indexOf(SEPARATOR);
  const day = (firstEnd < 0 ? line : line.slice(0, firstEnd)).indexOf(WEEKDAY_END);
  if (day >= 0) steps.push(line.slice(day + WEEKDAY_END.length));
  for (let rest = steps[steps.length - 1]!; rest.includes(SEPARATOR); ) {
    rest = rest.slice(rest.indexOf(SEPARATOR) + SEPARATOR.length);
    steps.push(rest);
  }
  if (note === null) return { line: steps.find((step) => wide(step, null) <= room) ?? steps[steps.length - 1]!, note };
  const fits = [...steps, ''].find((step) => wide(step, note) <= room);
  if (fits !== undefined) return { line: fits, note };
  return { line: '', note: note.split(SEPARATOR)[0] ?? note };
}

/**
 * How far the date line goes down for each 1 the text size stands over 1, reference px. Its own row, so it follows
 * the name by proportion; on an upright phone the name's size instead, so the gap under the name stays the px it has
 * at text size 1 and the line keeps clear of the numeral under it. FOUND on live stills of main e078f60d with f 1.3,
 * Dec 13, 2026: at 375 x 667 the line's descenders met the numeral's top (0 px between the inks), at 320 x 640
 * 1.5 px; the gap under the name had grown from 3 px to 5.1 px.
 */
export function lineDown(frame: Pick<FrameLayout, 'layout'>, lineY: number): number {
  return frame.layout === 'iphone' ? roleSize('title', 'iphone') : lineY;
}

export function placePart(props: ScreenProps, { at, form, lineY }: { at: Place; form: 'canonical' | 'short'; lineY: number } = placeOn(props.frame)): ScreenPart[] {
  const { frame, values, address, state } = props;
  const date = state.bare ? undefined : values.get('place.date');
  const time = state.bare ? undefined : values.get('place.time');
  const place = placeWords(values, form);
  // While the hours are turned the line gives the hour shown wherever it gives a time (R50). Past midnight it names
  // the next day by its weekday: no value carries that day's date written out.
  const shown = turnedHour(props);
  const day = shown?.nextDay ? values.get('day[1].name')?.spoken : date?.text;
  const clock = shown ? shown.clock : time?.text;
  const lineIn = (as: 'canonical' | 'short'): string => {
    const words = date ? (as === 'canonical' && clock ? (day ? copy.dateLine.canonical(day, clock) : clock) : copy.dateLine.short(day ?? date.text)) : '';
    return words !== '' && values.mode === 'showcase' && address.mode !== 'capture' ? words + copy.dayModeSuffix(values.recorded ? copy.dayMode.recorded : copy.dayMode.showcase) : words;
  };
  // The line ends before the control that stands at its height on its right (`lineBesidePill`). Short: the tab pill,
  // with a note or with none. iPhone: the search button, with a note or with none (FOUND on a live still of main at
  // 320 x 640 with f 1.3, Dec 13, 2026: "Thursday, June 18 · Showcase" ran 25 px under the button, the button's glass
  // over the tops of its last letters). With a note, Desktop and iPad: the tab pill. SEEN Dec 12, 2026
  // on live pages with the connection cut: at 393x852 "Saturday, December 12 · No connection · Updated 8:58 AM" ran
  // under the button and past the page's edge; at 1194x834 and 1024x768 "Saturday, December 12 · 10:38 AM · No
  // connection · Updated 9:59 AM" ran under the pill, "Now" printed over the time. With no note Desktop and iPad are as they were.
  const controls = controlPlaces(frame, 'now', false);
  const framed = at.space === 'frame';
  const room =
    frame.layout === 'short'
      ? framed && controls.tabPill ? (controls.tabPill.x - SHORT_PILL_HALF - SHORT_LINE_CLEAR - at.x) / frame.s : null
      : frame.layout === 'iphone'
        ? framed && controls.searchButton ? ((controls.searchButton.x - at.x) / frame.s - SHORT_LINE_CLEAR) / BODY_OF_TABLE : null
        : state.note === null
          ? null
          : !framed && controls.tabPill ? (controls.tabPill.x / frame.s - at.x - TAB_PILL_HALF - SHORT_LINE_CLEAR) / BODY_OF_TABLE : null;
  // With the text size raised (R44) the line is wider by f, so its room in its own measure is less by f. FOUND on a
  // live still at 667 x 375 with f 1.3, Dec 12, 2026: "Saturday, December 12" ended 4 px before the tab pill.
  // The tab pill is wider then too (`TAB_PILL_HALF_GROWS`), and the room is not made less by that: the table's widths
  // run wide of the drawn line by about as much. MEASURED Dec 15, 2026 at 1.3 with a note: the line ended 16.4 px
  // before the pill at 1194 x 834 and 10.7 px at 1024 x 768; counting the growth here took the time out of both.
  const fitted = room !== null ? lineBesidePill(lineIn(form), state.note, room / textSizeNow(), roleSize('body', frame.layout)) : { line: lineIn(form), note: state.note };
  const line = fitted.line;
  const note = fitted.note;
  // Inside a move between two layouts (shared/reflow.tsx): the words the two forms share never leave; what only the
  // longer form has (", Colorado", the clock time) comes in or goes; the "Add" pill follows the name's end.
  const flow = flowOf(props, 'place');
  const old = flow ? PLACE_ON_NOW[flow.from] : null;
  // The box of the block's type, for the scene's shade (`block`, contract.ts): the name's line and the date's line
  // from the part's corner, 3 px over it (the title's line box), in the unit `at` is in. The "Add" pill beside the
  // name stands on its own glass and is none of it. Sizes only: nothing is placed by it.
  const unit = at.space === 'frame' ? frame.s : 1;
  const sizeOf = (role: 'title' | 'body'): number => roleSize(role, frame.layout);
  const lineWords = note === null ? line : line === '' ? note : `${line}${SEPARATOR}${note}`;
  const wide = Math.max(lineWide(place, sizeOf('title')), lineWide(lineWords, sizeOf('body')));
  // The pill after the name, at the seat the name's end gives it; its glass is handed to the canvas from the same seat (`addPanelBox`).
  const ends = state.bare ? null : nameEnd(props, form);
  const seat = address.place ? ends : null;
  const pill = seat ? <AddPill s={frame.s} seat={seat} place={address.place} offer={addOffered(props)} full={savedFull(values.ids('place'))} bars={props.time.motionBars} save={props.nav.savePlace} /> : null;
  return [
    {
      name: 'place',
      sized: sizedIn(flow),
      at,
      block: wide > 0 ? { x: 0, y: -3 * unit, width: wide * unit, height: (lineY + 24) * unit, limit: limitUnder(place !== null ? 'title' : null, lineWords !== '' ? 'body' : null) } : false,
      title: true,
      content:
        flow && old ? (
          <PlaceInMove frame={frame} flow={flow} place={place} placeWas={placeWords(values, old.form)} line={line} lineWas={lineIn(old.form)} note={note} lineY={lineY} lineYWas={old.lineY}>
            {pill}
          </PlaceInMove>
        ) : (
        <Box>
          {place !== null ? (
            <Put frame={frame} y={0}>
              <T role="title" heading {...cutName(ends)}>{place}</T>
              {pill}
            </Put>
          ) : (
            <Unseen>{copy.tab.now}</Unseen>
          )}
          {/* The line stands under the name, which is higher by f at a raised text size (R44): its row goes down with it. FOUND on a live still at 1024 x 768 with f 1.3, Dec 12, 2026: the line stood against the name's descenders. The wrapper is a block: an inline block sat on its parent line's baseline and set the line 5 px lower at f 1 too (row 527, MEASURED at 393 x 852). */}
          {line !== '' || note !== null ? <Put frame={frame} y={lineY}><span style={{ position: 'relative', display: 'block', top: `calc(${frame.px(lineDown(frame, lineY))}px * (${F} - 1))` }}><T role="body"><Noted line={line} note={note} separator={SEPARATOR} /></T></span></Put> : null}
        </Box>
        ),
    },
  ];
}

export interface HeroRows {
  /** Tops inside the part, reference px: numeral, condition, feels line, note. */
  numeral: number;
  condition: number;
  feels?: number;
  /** How tall the feels line's stated box is, reference px: 24 where it is not given. */
  feelsHigh?: number;
  note?: number;
  /** How far the numeral's box stands left of the block's edge, so the figure's own edge is on it. */
  inset?: number;
  /** The numeral's size over the role's, on a short phone. */
  fit?: number;
  /** The widest the numeral may stand, reference px from its box's left edge: a wider one is set smaller, on the same baseline. */
  most?: number;
  /**
   * The feels line goes down with the condition's height at a raised text size (R44): by the gap between the two rows
   * times (f - 1), nothing at f 1. For the layouts whose two rows stand closer than the condition is tall at f 1.3.
   * FOUND on live stills with f 1.3, Dec 12, 2026: the condition's descenders stood on the feels line at 667 x 375
   * and at 393 x 852. iPad and Desktop keep their rows: there the two lines stay apart (2 px on an iPad still), and
   * a feels line set lower ran into the ring's label of 9 PM. The wrapper that carries the shift is a block: as an
   * inline block it sat on its parent line's baseline, 6 px lower at f 1 too, half a px over a warning's label
   * (row 527, MEASURED at 393 x 852, Dec 12, 2026).
   */
  feelsFollows?: boolean;
  /** How far the feels line stands higher, px of the page: a short phone's warning label closes the lines up (phone.tsx, `labelClosesUp`). */
  feelsUp?: number;
  /**
   * How far the numeral goes down for each 1 the text size stands over 1, reference px: nothing at f 1. Only where
   * the numeral is fitted smaller (a short upright phone): there the name and the date line over it grow into the
   * room it had (12 px at 375 x 667, 21.5 px at 393 x 852, MEASURED between the inks on main e078f60d, Dec 13, 2026).
   */
  numeralDown?: number;
  /**
   * Short at a raised text size, inside a warning whose event names the condition (small.tsx, `shortWarningAt`): the
   * warning's label line stands in the condition word's place, so the word is not painted. It stays in the page's text.
   */
  conditionUnpainted?: boolean;
}

/** The numeral's way down at the largest text size for a numeral fitted away to nothing, reference px: a numeral fitted to 0.78 of its size goes down 0.22 of this (3.5 px). */
export const NUMERAL_DOWN = 16;

/** Where the numeral's baseline stands under the top of its line box, as a share of its size (line height 1): my reading of the face's rise and fall, not measured on a still. */
export const NUMERAL_BASELINE = 0.86;
/** The room kept between the numeral and the readings' column on iPhone, reference px. */
export const NUMERAL_ROOM = 10;
/** The reference phone's width, px: the floor of the hero figure gives way only on windows narrower than this. */
export const PHONE_REFERENCE_WIDE = 393;
/**
 * A phone narrower than the reference: the room the figure keeps before the readings' column, px of the window by
 * the part's own widths (a figure's advance, wider than its ink). At the floor's size the figure stays there
 * wherever it ends this far before the column or farther; nearer, it is set smaller until it ends this far before.
 * 6: at 320 wide a figure of two digits ends 7 px before the column at the floor and stays as it is; at 375 wide
 * one of three digits ends 9.5 px before it and stays as it is.
 */
export const NUMERAL_CLEAR_NARROW = 6;

/** The numeral's own style: its fit where it is set smaller, and its way down at a raised text size (`numeralDown`). */
function numeralStyle(fit: number | undefined, down: number): CSSProperties | undefined {
  const fitted = fit && fit !== 1 ? ({ '--hero-fit': fit } as CSSProperties) : undefined;
  return down > 0 ? { ...fitted, position: 'relative', top: `calc(${down}px * (${F} - 1))` } : fitted;
}

/**
 * The hero's rows on Now in each layout, reference px from the block's corner. iPhone's follow the room its bands
 * give the numeral (`fit`); the feels line stands 29.67 px under the condition's top and its stated box is 22.33 px
 * tall (the lead's words, Dec 7, 2026, 6:11 and 6:35 AM MT; phone.tsx).
 */
export function heroRowsOn(layout: TypeLayout, frame: Pick<FrameLayout, 'bands' | 's'>): HeroRows {
  if (layout === 'desktop') return { numeral: -17, condition: 168, feels: 208, note: 251.5, inset: 13 };
  if (layout === 'ipad') return { numeral: -15, condition: 148, feels: 187.5, note: 231, inset: 11.5 };
  const fit = frame.bands ? frame.bands.heroNumeral / (112 * frame.s) : 1;
  return { numeral: -10 * fit, condition: 102 * fit, feels: 102 * fit + 29.67, feelsHigh: 22.33, inset: 8, fit: fit === 1 ? undefined : fit, feelsFollows: true, numeralDown: fit < 1 ? (NUMERAL_DOWN * (1 - fit)) / (TEXT_SIZE_FACTOR.max - 1) : undefined };
}

/** The top of the note's first line under the top of its bar, reference px, as Desktop 01 has it. */
export const NOTE_LINE_UNDER_BAR = 0.5;

/**
 * The hero block: the temperature, the condition, the feels line and, where
 * the layout has it, the note with its bar. The words of the state in force
 * stand where SCREENS.md 5 puts them: one line where the condition goes, or
 * two lines where the hero goes; a bare state hides the numbers.
 */
export function heroPart(props: ScreenProps, at: Place, rows: HeroRows, feelsForm: 'canonical' | 'short' = 'canonical', title = false): ScreenPart[] {
  const { frame, values, state } = props;
  const get = (name: ValueName) => (state.bare ? undefined : values.get(name));
  const said = state.slot === 'condition' || state.slot === 'hero' ? state.words : [];
  // While the hours are turned (R50) the numeral and the condition are the hour's; the feels line and the note are
  // not shown and their room stays empty.
  const shown = turnedHour(props);
  const temp = shown ? shown.temp : get('now.temp');
  if (!temp && said.length === 0 && !title) return [];
  const condition = said.length > 0 ? undefined : shown ? (shown.words !== undefined ? { text: shown.words } : undefined) : get('now.condition');
  const whole = shown !== null || (state.slot === 'hero' && said.length > 0);
  const feels = whole ? undefined : get('now.feels');
  const high = whole ? undefined : get('day[0].high');
  const low = whole ? undefined : get('day[0].low');
  // R12: inside a warning the note's slot holds the warning (`warningPart`), not the note.
  const noteOn = (on: HeroRows) => (on.note === undefined || whole || get('place.warning') ? undefined : get('now.note'));
  const note = noteOn(rows);
  const feelsLine = present(feels ? copy.feelsLike(feels.text) : null, high && low ? copy.highLow[feelsForm](high.text, low.text) : null);
  const lines = note ? sentences(note.text).slice(0, 2) : [];
  const second = rows.feels ?? rows.condition + 28;
  // Inside a move between two layouts (shared/reflow.tsx): every line rides from the row the layout left had it on
  // to its row here; the note, which iPhone has no room for, comes after the lines have gone half way, or goes first.
  const flow = feelsForm === 'canonical' && !title ? flowOf(props, 'hero') : null;
  const old = flow ? heroRowsOn(flow.from, frameLayout(frame.W, frame.H, frame.insets, null, flow.from)) : null;
  const secondWas = old ? (old.feels ?? old.condition + 28) : second;
  const noteDrawn = old ? (note ?? noteOn(old)) : note;
  const linesDrawn = noteDrawn === note ? lines : noteDrawn ? sentences(noteDrawn.text).slice(0, 2) : [];
  const noteSeat = (on: HeroRows | null, x: number, under: number): Seat | null => (on && on.note !== undefined ? { x, y: on.note + under } : null);
  // A numeral too wide for its room is set smaller and lowered, so its baseline stays where it was. Found by the kinds'
  // sweep of Dec 11, 2026: on iPhone 101 degrees (hot) ran into the readings' column and its degree sign covered WIND.
  const roleNumeral = roleSize('heroNumeral', frame.layout) * (rows.fit ?? 1);
  const numeralWide = temp ? lineWide(temp.text, roleNumeral) - 0.05 * roleNumeral * temp.text.length : 0;
  const squeeze = rows.most !== undefined && numeralWide > rows.most ? rows.most / numeralWide : 1;
  const fitHere = (rows.fit ?? 1) * squeeze;
  // The phone's floor (css.ts) gives way on a window narrower than the reference, and only where the figure at the
  // floor's size would stand nearer the readings' column than NUMERAL_CLEAR_NARROW: there its size is written out,
  // so that it ends that far before the column, and its top is the one for that size. Elsewhere the floor holds.
  // FOUND Dec 14, 2026 at 320 x 640 on hot: held at the floor the figure stood in the readings' column.
  const floorWide = roleNumeral > 0 ? (numeralWide / roleNumeral) * HERO_FLOOR_IPHONE_PX : 0;
  const roomAtFloor = rows.most !== undefined ? (rows.most + NUMERAL_ROOM) * frame.s - NUMERAL_CLEAR_NARROW : Infinity;
  const numeralPx = frame.layout === 'iphone' && frame.W < PHONE_REFERENCE_WIDE && squeeze < 1 && !flow && roleNumeral * squeeze * typeScale('iphone', frame.s) < HERO_FLOOR_IPHONE_PX && floorWide > roomAtFloor
    ? (HERO_FLOOR_IPHONE_PX * roomAtFloor) / floorWide
    : null;
  const numeralTop = rows.numeral + (1 - (numeralPx !== null ? numeralPx / (roleNumeral * typeScale('iphone', frame.s)) : squeeze)) * roleNumeral * NUMERAL_BASELINE;
  const fitDrawn = old && flow ? (old.fit ?? 1) + (fitHere - (old.fit ?? 1)) * flow.size : squeeze === 1 ? rows.fit : fitHere;
  // The opening (MOTION 9.3): how far the condition has arrived, 1 when no opening runs.
  const arrived = props.opening ? Math.min(1, Math.max(0, props.opening.parts.condition)) : 1;
  // The box of the block's type, for the scene's shade (`block`, contract.ts), in reference px from the part's
  // corner: from the numeral's top (its line box stands 0.11 of its size over its row) to the foot of the last line
  // there is, as wide as the widest line. Sizes only: nothing is placed by it.
  const unit = at.space === 'frame' ? frame.s : 1;
  const sizeOf = (role: 'heroNumeral' | 'condition' | 'body' | 'line' | 'sentence'): number => roleSize(role, frame.layout);
  const numeral = sizeOf('heroNumeral') * fitHere;
  const inset = rows.inset ?? 0;
  const heroTop = temp ? numeralTop - 0.11 * numeral : rows.condition - 4;
  let heroFoot = temp ? numeralTop + 1.1 * numeral : rows.condition;
  // The numeral's letters are pulled together by 0.05 of its size each (the role's tracking).
  let heroWide = temp ? lineWide(temp.text, numeral) - 0.05 * numeral * temp.text.length - inset : 0;
  const lineOf = (text: string | undefined, role: 'condition' | 'body' | 'line' | 'sentence', y: number, high: number, x = 0, most = Infinity): void => {
    if (!text) return;
    heroWide = Math.max(heroWide, x + Math.min(most, lineWide(text, sizeOf(role))));
    heroFoot = Math.max(heroFoot, y + high);
  };
  lineOf(condition?.text, 'condition', rows.condition, 40);
  // The feels line wears role `line` (15, 15 and 13 px, no pull between letters), as the pictures have it: MEASURED on
  // Desktop 01, iPad 01 and iPhone 01, the line's ink 243.0, 243.0 and 210.67 px wide (the lead's ruling, Dec 7, 2026, 5:33 AM MT).
  if (rows.feels !== undefined && said.length < 2) lineOf(feelsLine, 'line', rows.feels, rows.feelsHigh ?? 24);
  // The note's two lines stand 15 px in, beside the 40 px bar, and wrap at 330 px.
  if (rows.note !== undefined) lines.forEach((text) => lineOf(text, 'sentence', rows.note!, 44, 15, 330));
  said.forEach((text, i) => (i === 0 ? lineOf(text, 'condition', rows.condition, 40) : lineOf(text, 'body', second + (i - 1) * 22, 24)));
  // The words of a state at a raised text size (R44): a line grows only as far as it ends on the page's margin, never
  // under 1. FOUND on a live still at 393 x 852 with f 1.3, Dec 12, 2026: the first line of the state that has no
  // weather ran off the right edge. Only where the block is placed in the frame's own px, as the phones place it.
  const saidRoom = at.space === 'frame' ? (frame.W - frame.margin - at.x) / frame.s : null;
  const saidGrow = (text: string, role: 'condition' | 'body'): number =>
    saidRoom === null ? TEXT_SIZE_FACTOR.max : Math.min(TEXT_SIZE_FACTOR.max, Math.max(TEXT_SIZE_FACTOR.min, saidRoom / Math.max(1, roleWide(text, role, frame.layout))));
  return [
    {
      name: 'hero',
      sized: sizedIn(flow),
      at,
      block:
        heroWide > 0
          ? {
              x: -inset * unit,
              y: heroTop * unit,
              width: (heroWide + inset) * unit,
              height: (heroFoot - heroTop) * unit,
              // The inks of the lines that are there: the feels line is the pictures' 88% (FEELS_LINE_INK).
              limit: limitUnder(
                temp ? 'heroNumeral' : null,
                condition ? 'condition' : null,
                feelsLine !== '' && rows.feels !== undefined && said.length < 2 ? FEELS_LINE_INK.white : null,
                lines.length > 0 && rows.note !== undefined ? 'sentence' : null,
                said.length > 0 ? 'condition' : null,
                said.length > 1 ? 'body' : null,
              ),
            }
          : false,
      title: title || undefined,
      spoken: temp && condition && feels && high && low ? copy.readAloud.hero(bare(temp.text), condition.text, bare(feels.text), bare(high.text), bare(low.text)) : undefined,
      content: (
        <Sized flow={flow}>
        <Box>
          {temp ? (
            <Seated frame={frame} flow={flow} was={old ? { x: -(old.inset ?? 0), y: old.numeral } : null} here={{ x: -(rows.inset ?? 0), y: numeralTop }}><T role="heroNumeral" heading={title} style={numeralPx !== null ? { ...numeralStyle(fitDrawn, rows.numeralDown ? frame.px(rows.numeralDown) : 0), fontSize: numeralPx } : numeralStyle(fitDrawn, rows.numeralDown && !flow ? frame.px(rows.numeralDown) : 0)}>{temp.text}</T></Seated>
          ) : title ? (
            <Unseen>{copy.tab.now}</Unseen>
          ) : null}
          {/* In an opening the temperature stands from the first frame; what follows it in the hero comes up with the condition (R47). The box is always there. */}
          <div data-arriving={arrived < 1 ? Math.floor(arrived * 1000 + 0.5) / 1000 : undefined} style={arrived < 1 ? { opacity: arrived } : undefined}>
            {condition ? <Seated frame={frame} flow={flow} was={old ? { x: 0, y: old.condition } : null} here={{ x: 0, y: rows.condition }}><T role="condition" style={rows.conditionUnpainted ? { opacity: 0 } : undefined}>{condition.text}</T></Seated> : null}
            {feelsLine !== '' && rows.feels !== undefined && (said.length < 2) ? <Seated frame={frame} flow={flow} was={old ? { x: 0, y: old.feels ?? rows.feels } : null} here={{ x: 0, y: rows.feels }}>{rows.feelsFollows ? <span style={{ position: 'relative', display: 'block', top: `calc(${frame.px(rows.feels - rows.condition)}px * (${F} - 1)${rows.feelsUp ? ` - ${rows.feelsUp}px` : ''})` }}><T role="line" style={inkStyle(FEELS_LINE_INK)}>{feelsLine}</T></span> : <T role="line" style={inkStyle(FEELS_LINE_INK)}>{feelsLine}</T>}</Seated> : null}
            {linesDrawn.length > 0 && (rows.note !== undefined || (old !== null && old.note !== undefined)) ? (
              <>
                <Seated frame={frame} flow={flow} was={noteSeat(old, 0, 0)} here={noteSeat(rows, 0, 0)}>
                  <span data-bar="" style={{ display: 'block', width: frame.px(between(3, 3, flow)), height: frame.px(between(40, 40, flow)), borderRadius: frame.px(1.5), background: 'linear-gradient(#ff8a5c, #ffd36b, #7fe0a6, #6aa8ff, #b48cff)' }} />
                </Seated>
                {linesDrawn.map((text, i) => (
                  <Seated key={text} frame={frame} flow={flow} was={noteSeat(old, 15, NOTE_LINE_UNDER_BAR + i * 22)} here={noteSeat(rows, 15, NOTE_LINE_UNDER_BAR + i * 22)}><T role="sentence" style={{ maxWidth: frame.px(between(330, 330, flow)) }}>{text}</T></Seated>
                ))}
              </>
            ) : null}
          </div>
          {said.map((line, i) => (
            <Seated key={line} frame={frame} flow={flow} was={old ? { x: 0, y: i === 0 ? old.condition : secondWas + (i - 1) * 22 } : null} here={{ x: 0, y: i === 0 ? rows.condition : second + (i - 1) * 22 }}>
              {textSizeNow() > saidGrow(line, i === 0 ? 'condition' : 'body') ? (
                <span data-held-f="" style={{ display: 'contents', [TEXT_SIZE_VARIABLE]: saidGrow(line, i === 0 ? 'condition' : 'body') } as CSSProperties}><StateWords slot={state.slot!} role={i === 0 ? 'condition' : 'body'}>{line}</StateWords></span>
              ) : (
                <StateWords slot={state.slot!} role={i === 0 ? 'condition' : 'body'}>{line}</StateWords>
              )}
            </Seated>
          ))}
        </Box>
        </Sized>
      ),
    },
  ];
}

/** R12: the violet of a warning's bar and dot, the Map's storm dot and its glow (`group3/chips.tsx`). */
export const WARNING_INK = { bar: '#b79cff', dot: '#e3d9ff', glow: '0 0 10px #b79cff' } as const;
/**
 * R12: the control's box, reference px: a 44 px target round the 40 px bar, or over the one label line of iPhone.
 * MEASURED on the build with Atlanta in view. iPad: the ring's label of the twelfth hour starts at x 336, so the box
 * ends at x 324 (`widthPad`; the words end at x 290). iPhone: the line is 224 px long with its dot (`widthLabel`
 * holds it), and the ring's top label starts 18 px under the line's top, so the target stands over the line, its
 * foot 8 px over that label (`leadLabel`), and not centred on it. A phone on its side (the Short layout): the line
 * stands between the feels line and the readings, whose boxes begin 32 px under the feels line's top, so the target
 * stands higher over the line (`leadShort`), its foot 8 px over the readings' boxes.
 */
export const WARNING_BOX = { width: 345, widthPad: 280, widthLabel: 230, height: 44, bar: 40, text: 15, step: 22, dot: 6, label: 14, leadLabel: 34, leadShort: 37 } as const;

/**
 * R12: the place in view is inside a warning, so the note's slot holds the warning instead: a violet bar, the event
 * ("Severe Thunderstorm Warning"), then how long it lasts ("Until 11:00 PM EDT"). On iPhone (`label`) it is one
 * label line under the feels line: a violet dot and the event in capitals. It is a control and opens Storm on that
 * storm. `at` is the slot's top left (the bar's top; on iPhone the label line's top); the target stands centred
 * on it. No picture shows it (section 12), so the bar and the two lines stand as the note's own do. Left out with
 * no warning, in a bare state, and while the hours are turned (R50), as the note is. `held`: the text size the words
 * are held at where the place has no room for the device's (phone.tsx, `warningLabelSeat`); never under 1. `beside`:
 * Short's seat on the condition's line (small.tsx, `shortWarningAt`): the part's own width and the room over the
 * line inside its target, px of the reference; there the part wears no near ground (`bare`).
 */
export function warningPart(props: ScreenProps, at: Place, form: 'bar' | 'label', held?: number, beside?: { wide: number; lead: number }): ScreenPart[] {
  const { frame, values, state, nav } = props;
  if (state.bare || turnedHour(props) !== null || (state.slot === 'hero' && state.words.length > 0)) return [];
  const event = values.get('place.warning');
  if (!event) return [];
  const until = values.get('place.warning_until');
  const storm = values.get('place.warning_storm')?.raw;
  const arrived = props.opening ? Math.min(1, Math.max(0, props.opening.parts.condition)) : 1;
  const k = at.space === 'frame' ? frame.px(1) : 1;
  // The room above the ink inside the 44 px target.
  const leadOf = (layout: string): number => (layout === 'short' ? (beside && layout === frame.layout ? beside.lead : WARNING_BOX.leadShort) : WARNING_BOX.leadLabel);
  const lead = form === 'bar' ? (WARNING_BOX.height - WARNING_BOX.bar) / 2 : leadOf(frame.layout);
  const width = beside?.wide ?? (form === 'label' ? WARNING_BOX.widthLabel : frame.layout === 'ipad' ? WARNING_BOX.widthPad : WARNING_BOX.width);
  // Inside a move between two layouts (shared/reflow.tsx): the bar with its two lines and iPhone's one label line
  // are two forms of one thing, so they cross in place: the form left goes out whole, then this one comes in. Each
  // is drawn from the part's corner at its own lengths (`q` turns a length of the layout left into this one's px).
  const flow = flowOf(props, 'own:warning');
  const formWas: 'bar' | 'label' | null = flow ? (flow.from === 'iphone' ? 'label' : 'bar') : null;
  const drawn = (as: 'bar' | 'label', q: (n: number) => number, layout: string = frame.layout): ReactNode => {
    const top = as === 'bar' ? (WARNING_BOX.height - WARNING_BOX.bar) / 2 : leadOf(layout);
    return as === 'bar' ? (
      <>
        <Put frame={frame} y={q(top)}>
          <span data-bar="" style={{ display: 'block', width: frame.px(q(3)), height: frame.px(q(WARNING_BOX.bar)), borderRadius: frame.px(1.5), background: WARNING_INK.bar }} />
        </Put>
        <Put frame={frame} x={q(WARNING_BOX.text)} y={q(top + NOTE_LINE_UNDER_BAR)}><T role="sentence">{event.text}</T></Put>
        {until ? <Put frame={frame} x={q(WARNING_BOX.text)} y={q(top + NOTE_LINE_UNDER_BAR + WARNING_BOX.step)}><T role="sentence">{until.text}</T></Put> : null}
      </>
    ) : (
      <>
        <Put frame={frame} y={q(top + (WARNING_BOX.label - WARNING_BOX.dot) / 2 - 1.5)}>
          <span data-dot="" style={{ display: 'block', width: frame.px(q(WARNING_BOX.dot)), height: frame.px(q(WARNING_BOX.dot)), borderRadius: '50%', background: WARNING_INK.dot, boxShadow: WARNING_INK.glow }} />
        </Put>
        <Put frame={frame} x={q(WARNING_BOX.dot + 8)} y={q(top)}><T role="label">{event.text}</T></Put>
      </>
    );
  };
  const same = (n: number): number => n;
  return [
    {
      name: 'own:warning',
      sized: sizedIn(flow),
      at: { ...at, y: at.y - lead * k, width: width * k, height: WARNING_BOX.height * k },
      ...(beside ? { bare: true } : {}),
      block: { limit: limitUnder(form === 'bar' ? 'sentence' : 'label') },
      press: () => nav.go('storm', typeof storm === 'string' ? { storm } : undefined),
      spoken: `${[event.spoken, until?.spoken].filter(Boolean).join('. ')}. ${copy.readAloud.opens(copy.screen.storm)}`,
      content: (
        <Box>
          <span data-warning={form} data-arriving={arrived < 1 ? Math.floor(arrived * 1000 + 0.5) / 1000 : undefined} style={arrived < 1 ? { opacity: arrived } : undefined}>
            {flow && formWas && formWas !== form ? (
              <Sized flow={flow}><Crossed flow={flow} was={drawn(formWas, (n) => fromOld(n, flow), flow.from)}>{drawn(form, same)}</Crossed></Sized>
            ) : held !== undefined ? (
              <span data-held-f="" style={{ display: 'contents', [TEXT_SIZE_VARIABLE]: held } as CSSProperties}><Sized flow={flow}>{drawn(form, same)}</Sized></span>
            ) : (
              <Sized flow={flow}>{drawn(form, same)}</Sized>
            )}
          </span>
        </Box>
      ),
    },
  ];
}

/**
 * The hours list. SCREENS gives the dots "the warmest at x 1289, the coolest at x 1218": MEASURED on approved Desktop 01
 * those are the left edges of the two dots' white discs (10 px wide lit, 8 px wide at rest), so their centres stand
 * at x 1294 and x 1222, which is 236 and 164 from the list's left edge.
 */
export const HOURS = { x: 1058, y: 150, rows: 6, ...(HOUR_LIST as Record<keyof typeof HOUR_LIST, number>) };
/** The hour list and the readings are Desktop's right block: laid from the right margin (SCREENS 53). */
const RIGHT: Place['from'] = ['right', 'top'];
/**
 * The hour's small icon, the world's, in px of its row: 30 px at x 1120 (SCREENS 4, Now's rules), its middle on the
 * row's. MEASURED on approved Desktop 01: the six icons' ink is centred on x 1135 and on rows 168, 204, 240, 276, 312, 348.
 */
export const HOUR_ICON = { x: 62, y: 3, size: 30 };

/** The hours the list shows, by k: an hour with no label or no temperature is not a row. */
export function listedHours(values: ScreenProps['values']): number[] {
  const out: number[] = [];
  // From the first whole hour after now (hoursFrom.ts; SCREENS 4, Equal 28).
  for (const k of hoursShown(values, HOURS.rows)) {
    if (k < values.count('hour') && values.get(`hour[${k}].label`) && values.get(`hour[${k}].temp`)) out.push(k);
  }
  return out;
}
/** The six hours of the list: each row a part, and one control over the whole list that opens Tonight. */
export function hoursList(props: ScreenProps): ScreenPart[] {
  const { frame, values, nav } = props;
  const rows: { k: number; label: Value; temp: Value; pop?: Value }[] = [];
  for (const k of listedHours(values)) {
    rows.push({ k, label: values.get(`hour[${k}].label`)!, temp: values.get(`hour[${k}].temp`)!, pop: values.get(`hour[${k}].pop`) });
  }
  if (rows.length === 0) return [];
  const raws = rows.map((row) => (typeof row.temp.raw === 'number' ? row.temp.raw : null));
  const places = dotPlaces(raws);
  const dotAt = (i: number): number | null => places[i] ?? null;
  const points = tracePoints(places);
  // Inside a move between two layouts each row draws its own piece of the line (hourWords.tsx, `HourTrace`), so the
  // line comes and goes with its rows and never stands without its dots: the one line is not a part then.
  const moving = rows.some((row) => flowOf(props, `hour:${row.k}`) !== null);
  const height = rows.length * HOURS.step;
  // The line lies under the rows, so every dot stands on it. In an opening it comes up with the rows it runs
  // through (R47): the part names `hours` as its arrival and the frame brings it up with them.
  const trace: ScreenPart[] =
    points.length < 2 || moving
      ? []
      : [
          {
            name: 'own:trace',
            arrives: 'hours',
            at: { x: HOURS.x, y: HOURS.y, width: HOURS.width, height, from: RIGHT },
            content: (
              <svg data-trace="" aria-hidden="true" width="100%" height="100%" viewBox={`0 0 ${HOURS.width} ${height}`} style={{ display: 'block', overflow: 'visible', pointerEvents: 'none' }}>
                <defs>
                  <linearGradient id="hours-trace-colour" gradientUnits="userSpaceOnUse" x1={HOURS.dotCool} y1={0} x2={HOURS.dotWarm} y2={0}>
                    {TRACE.colours.map(([offset, colour]) => <stop key={colour} offset={offset} stopColor={colour} />)}
                  </linearGradient>
                  <linearGradient id="hours-trace-ends" gradientUnits="userSpaceOnUse" x1={0} y1={points[0]![1] - TRACE.past} x2={0} y2={points[points.length - 1]![1] + TRACE.past}>
                    <stop offset={0} stopColor="#000" />
                    <stop offset={TRACE.past / (points[points.length - 1]![1] - points[0]![1] + 2 * TRACE.past)} stopColor="#fff" />
                    <stop offset={1 - TRACE.past / (points[points.length - 1]![1] - points[0]![1] + 2 * TRACE.past)} stopColor="#fff" />
                    <stop offset={1} stopColor="#000" />
                  </linearGradient>
                  <mask id="hours-trace-mask" maskUnits="userSpaceOnUse" x={0} y={-TRACE.past} width={HOURS.width} height={height + 2 * TRACE.past}>
                    <rect x={0} y={-TRACE.past} width={HOURS.width} height={height + 2 * TRACE.past} fill="url(#hours-trace-ends)" />
                  </mask>
                </defs>
                <path d={tracePath(points, TRACE.past)} fill="none" stroke="url(#hours-trace-colour)" strokeWidth={TRACE.width} strokeLinecap="round" mask="url(#hours-trace-mask)" />
              </svg>
            ),
          },
        ];
  const out: ScreenPart[] = rows.map((row, i) => {
    const dot = dotAt(i);
    // Inside a move between two layouts (hourWords.tsx): the row's words on their way from the ring's stack.
    const flow = flowOf(props, `hour:${row.k}`);
    const furniture = flow ? comes(flow) : 1;
    const rowDot = DOT[i === 0 ? 'lit' : 'rest'];
    // The row's piece of the line runs on to the next row's dot. Under the row's foot it is seen as much as the NEXT row is (the lead's word of
    // Dec 9, 2026, 4:31 PM MT): the line ends at the foot of the last row still seen, by the same share that folds that row.
    const shows = (at: number): number => { const k = rows[at]?.k; return k === undefined ? 1 : props.reflow?.arrange(`hour:${k}`) === 1 ? props.reflow.seen?.(`hour:${k}`) ?? 1 : 0; };
    const under = flow && i < rows.length - 1 && shows(i) > 0 ? Math.min(1, shows(i + 1) / shows(i)) : 1;
    const cut = `linear-gradient(#000 ${frame.px(HOURS.step)}px, rgb(0 0 0 / ${under}) ${frame.px(HOURS.step)}px)`;
    return {
      name: `hour:${row.k}` as const,
      sized: sizedIn(flow),
      group: 'hours' as const,
      // The row's type takes the looks of the one control that covers the list.
      wears: 'own:hours' as const,
      at: { x: HOURS.x, y: HOURS.y + i * HOURS.step, width: HOURS.width, height: HOURS.step, from: RIGHT },
      block: { limit: limitUnder(i === 0 ? 'label.lit' : 'label', row.pop ? 'chanceOfRain' : null, 'value') },
      content: (
        <Sized flow={flow}>
        <Box fill>
          {flow ? (
            <HourRowWords frame={frame} flow={flow} label={row.label} value={row.temp} chance={row.pop} lit={i === 0} />
          ) : (
            <>
              <Put frame={frame} x={HOUR_ROW.label.x} y={HOUR_ROW.label.y}><T role="label" lit={i === 0}>{row.label.text}</T></Put>
              {row.pop ? <Put frame={frame} x={HOUR_ROW.chance.x} y={HOUR_ROW.chance.y}><T role="chanceOfRain">{row.pop.text}</T></Put> : null}
            </>
          )}
          {/* The dot, the rule and the row's piece of the line are the list's own: from the ring they come once the words are half way to their seats. */}
          {flow && furniture > 0 ? <span data-comes="" style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: frame.px(2 * HOURS.step), pointerEvents: 'none', opacity: furniture < 1 ? furniture : undefined, ...(under < 1 ? { maskImage: cut, WebkitMaskImage: cut } : null) }}><HourTrace dots={places} row={i} px={frame.px} left={0} /></span> : null}
          {dot !== null && furniture > 0 ? (
            <Put frame={frame} x={dot} y={18} align="centre">
              <span data-dot="" data-comes={flow ? '' : undefined} style={{ display: 'block', width: frame.px(2 * rowDot.ends), height: frame.px(2 * rowDot.ends), marginTop: frame.px(-rowDot.ends), borderRadius: '50%', background: dotLight(rowDot, frame.px), opacity: furniture < 1 ? furniture : undefined }} data-dip="value" />
            </Put>
          ) : null}
          {flow ? null : <Put frame={frame} x={HOUR_ROW.value.x} y={HOUR_ROW.value.y} align="right"><T role="value">{row.temp.text}</T></Put>}
          {/* MEASURED on approved Desktop 01: the rule is the 1 px under the row's 36 (y 186 under the first row), about 18% white; the last row has none. */}
          {i < rows.length - 1 && furniture > 0 ? <span data-hairline="" data-comes={flow ? '' : undefined} style={{ position: 'absolute', left: 0, right: 0, bottom: -1, height: 1, background: 'rgb(255 255 255 / 0.18)', opacity: furniture < 1 ? furniture : undefined }} data-dip="same" /> : null}
        </Box>
        </Sized>
      ),
    };
  });
  out.push({
    name: 'own:hours',
    at: { x: HOURS.x, y: HOURS.y, width: HOURS.width, height: rows.length * HOURS.step, from: RIGHT },
    press: () => nav.go('tonight'),
    spoken: `${copy.readAloud.hours}. ${copy.readAloud.opens(copy.screen.tonight)}`,
    content: <Box fill />,
  });
  return [...trace, ...out];
}

export const READING_AT: Record<ReadingName, [number, number]> = { wind: [1058, 394], humidity: [1208, 394], pressure: [1058, 460], sun: [1208, 460] };
/**
 * A reading's glyph, the world's, in px of its box: 30 px at the box's left (SCREENS 4, Readings). MEASURED on approved
 * Desktop 01: the four glyphs' ink is centred 15 px in and 16 px down (1073, 410; 1223, 410; 1073, 476; 1223, 476).
 */
export const READING_GLYPH = { x: 0, y: 1, size: 30 };

/** The four readings, two by two; the glyph is the world's and stands in the first 40 px. */
export function readingsGrid(props: ScreenProps): ScreenPart[] {
  const { frame, nav } = props;
  return readings(props).map((r) => ({
    name: `reading:${r.name}` as const,
    sized: sizedIn(flowOf(props, `reading:${r.name}`)),
    at: { x: READING_AT[r.name][0], y: READING_AT[r.name][1], width: READING_WIDE.desktop, height: 56, from: RIGHT },
    block: { limit: limitUnder('label', ...inksWithUnit(r.value.text), r.third ? 'secondLine' : null) },
    press: () => nav.go(r.name),
    spoken: r.spoken,
    content: (
      <ReadingWords frame={frame} layout="desktop" reading={r} flow={flowOf(props, `reading:${r.name}`)} />
    ),
  }));
}

export interface WeekRow {
  first: number;
  step: number;
  y: number;
  width: number;
  height: number;
  form: 'line' | 'stack';
  rows: readonly [number, number, number];
  /** True when first, step, y, width and height are already px of the frame (the phone's bands). */
  inFrame?: boolean;
  /** How many days the row shows where it has no room for seven. */
  days?: number;
  /** How far each day's column stands from the even step, in the row's own px: read off the picture. */
  nudge?: readonly number[];
  /** Where the row is laid from: Desktop's from the frame's middle, with the hero the camera fits there (SCREENS 53). Left out, the corner. */
  from?: Place['from'];
  /** The text size factor the row's type is held at where its days stand too near for the root's (phone.tsx, `weekGrow`). */
  grow?: number;
}

/** How each layout arranges a day of Now's week row: the form and the rows `desktopParts`, `ipadParts` and `phoneParts` hand `weekRow`; a test holds them equal. */
export const DAY_ON_NOW: Record<TypeLayout, DayArrangement> = {
  desktop: { form: 'line', rows: [6, 24.5, 0] },
  ipad: { form: 'line', rows: [5, 24.5, 0] },
  iphone: { form: 'stack', rows: [1.5, 18.5, 38] },
};

/** The week's labels: one control a day, each opening This week. */
export function weekRow(props: ScreenProps, row: WeekRow): ScreenPart[] {
  const { frame, values, nav } = props;
  const out: ScreenPart[] = [];
  const held = row.grow !== undefined && row.grow < textSizeNow() ? ({ display: 'contents', [TEXT_SIZE_VARIABLE]: row.grow } as CSSProperties) : null;
  for (let d = 0; d < (row.days ?? 7) && d < values.count('day'); d += 1) {
    const name = values.get(`day[${d}].name`);
    if (!name) continue;
    const high = values.get(`day[${d}].high`);
    const low = values.get(`day[${d}].low`);
    const icon = values.get(`day[${d}].icon`);
    const flow = flowOf(props, `day:${d}`);
    const column = <DayColumn frame={frame} name={name} high={high} low={low} lit={d === 0} width={row.inFrame ? row.width / frame.s : row.width} form={row.form} rows={row.rows} flow={flow} was={flow ? DAY_ON_NOW[flow.from] : undefined} />;
    out.push({
      name: `day:${d}`,
      sized: sizedIn(flow),
      group: 'days',
      at: { x: row.first + d * row.step + (row.nudge?.[d] ?? 0) - row.width / 2, y: row.y, width: row.width, height: row.height, space: row.inFrame ? 'frame' : 'reference', from: row.from },
      block: { limit: limitUnder(...dayColumnInks({ high, low, lit: d === 0, rows: row.rows })) },
      press: () => nav.go('week'),
      spoken: high && low && icon ? `${copy.readAloud.day(name.spoken, icon.spoken, bare(high.text), bare(low.text))}. ${copy.readAloud.opens(copy.screen.thisWeek)}` : `${name.spoken}. ${copy.readAloud.opens(copy.screen.thisWeek)}`,
      content: held ? <span data-held-f="" style={held}>{column}</span> : column,
    });
  }
  return out;
}

export function desktopParts(props: ScreenProps): ScreenPart[] {
  return [
    ...placePart(props),
    ...heroPart(props, { x: 50, y: 150 }, heroRowsOn('desktop', props.frame)),
    ...warningPart(props, { x: 50, y: 150 + 251.5 }, 'bar'),
    ...hoursList(props),
    ...readingsGrid(props),
    ...weekRow(props, { first: 212, step: 163.9, y: 696, width: 120, height: 48, ...DAY_ON_NOW.desktop, from: ['centre', 'middle'] }),
  ];
}
