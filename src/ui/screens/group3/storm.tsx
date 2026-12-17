// The parts Storm and Warning share (kit/spec/SCREENS.md, section 4, screens
// 13 and 14): the heading block (the warning line with its dot, the place,
// the end line), a fact of up to three lines, and the marks of the measuring
// rod. The sculpture, the slab and the rod are the world's.

import type { CSSProperties, ReactNode } from 'react';
import { loadConfig } from '../../../core/config';
import { writeHeightNumber } from '../../../data/units';
import { copy } from '../../copy';
import { typeClass, unitClass } from '../../type';
import { TEXT_SIZE_VARIABLE } from '../../type/settings';
import { limitUnder } from '../../frame/ink';
import { labelWide, roleHigh, roleSize, roleWide } from '../../frame/typeBox';
import { typeWidth } from '../../type/width';
import { controlPlaces } from '../../controls/places';
import type { FrameLayout, ScreenPart, ScreenProps, Value, Values } from '../contract';
import { factPieces, StateNote } from '../reading/parts';
import { stormFraming } from '../../../scenes/storm/framing';
import { SCULPTURE_BOXES, type SculptureBox } from '../../../scenes/storm/settings';
import { stagedOn, type Staged } from '../shared/staged';
import { textSizeIn } from '../shared/textSize';
import styles from './group3.module.css';
import { HEADING, STORM_PLACES, PHONE_ROD_CLEAR, PLACE_TRACKING_EM, ROD, ROD_CLEAR_FT, ROD_STEP_FT, SHORT_ROD, SHORT_ROD_CLEAR, SHORT_ROD_TOP, SHORT_ROD_UNDER_BUTTON, WARNING_DOT_COLOUR, WARNING_DOT_ENDED, type Group3Layout, type HeadingPlaces } from './places';

const ONE = { lineHeight: 1 } as const;
/** Short: a third line's share of white, the label's. MEASURED Dec 13, 2026 at 568 x 320 and 640 x 360: at 0.74 the ground's bright end under it gave 3.79 and 3.70 to 1. */
const LIT = { '--type-white': 0.85 } as CSSProperties;
/** The unit of the top rod mark keeps its small letters inside the label role's capitals. */
/** The unit at the rod's top mark: written as it is, at the mark's own size (Desktop 13: "ft" at 12 px beside "50,000"). */
const UNIT_AS_WRITTEN = { textTransform: 'none', letterSpacing: 0, lineHeight: 1, fontSize: 'inherit' } as const;

export interface HeadingWords {
  event: string | undefined;
  place: string | undefined;
  /** "Until 11:00 PM EDT", or the state's words in the end line ("Ended 11:00 PM EDT"). */
  end: string | undefined;
  ended: boolean;
  /** The slot of the state whose words stand as the end line, or undefined when the line is the storm's own. */
  said?: string;
  /** The data note of R49, which follows the end line. */
  note: string | null;
}

/** The words of the heading block: the place and its state as one line, the end line the state's when it gives one. */
export function headingWords({ values, state }: Pick<ScreenProps, 'values' | 'state'>): HeadingWords {
  const place = values.get('storm.place');
  const where = values.get('storm.state');
  const stateLine = state.slot === 'end-line' && state.words.length > 0 ? state.words[0] : undefined;
  return {
    event: values.get('storm.event')?.text,
    place: place === undefined ? undefined : where === undefined ? place.text : `${place.text}, ${where.text}`,
    end: stateLine ?? values.get('storm.until')?.text,
    ended: state.name === 'storm-ended',
    said: stateLine === undefined ? undefined : 'end-line',
    note: state.note,
  };
}

/**
 * The tops of the heading's three lines and its height at the text size `grow`, reference px: each distance under the
 * block's top grows as its type does (R44), so the lines keep the room between them. FOUND Dec 13, 2026, on the
 * Warning sheet on iPhone at 1.3: the place and the end line under it left no clear row between their ink, the type
 * 1.3 times as high and the lines where they stand at 1. At 1 these are the layout's own numbers.
 */
export function headingAt(layout: Group3Layout, grow: number): HeadingPlaces {
  const at = HEADING[layout];
  return { ...at, event: at.event * grow, place: at.place * grow, until: at.until * grow, height: at.height * grow };
}

/**
 * The heading block. `px` turns reference px into px of the frame. A line with no words is left out; the lines keep
 * their places. `grow`: the text size its lines stand apart by (`headingAt`). `eventGrow`: the text size the
 * warning's name is held at where the page's would carry it too far (the Warning sheet's close button). `cut`: the
 * room a name too long for one line at that size is cut to, with an ellipsis, reference px.
 */
export function Heading({ words: given, layout, px, grow = 1, eventGrow, cut, show = 'all' }: { words: HeadingWords; layout: Group3Layout; px: (n: number) => number; grow?: number; eventGrow?: number; cut?: number; show?: 'all' | 'name' }): ReactNode {
  const at = headingAt(layout, grow);
  // `show`: 'name' draws the warning's line alone (the Warning sheet holds it at its top once its words scroll).
  const words: HeadingWords = show === 'name' ? { event: given.event, place: undefined, end: undefined, ended: given.ended, note: null } : given;
  const event = <span className={typeClass('label', { lit: true })} style={cut === undefined ? ONE : { ...ONE, display: 'block', maxWidth: px(cut), overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} data-heading-cut={cut === undefined ? undefined : ''}>{words.event}</span>;
  return (
    <span className={styles.block} style={{ minHeight: px(at.height) }} data-heading="">
      {words.event !== undefined ? (
        <span className={styles.row} style={{ marginTop: px(at.event) }} data-heading-event="">
          <span className={styles.dot} style={{ width: px(at.dot), height: px(at.dot), marginRight: px(at.dotGap), background: words.ended ? WARNING_DOT_ENDED : WARNING_DOT_COLOUR }} data-warning-dot={words.ended ? 'ended' : 'live'} />
          {eventGrow !== undefined && eventGrow < grow ? <span data-held-f="" style={{ display: 'contents', [TEXT_SIZE_VARIABLE]: eventGrow } as CSSProperties}>{event}</span> : event}
        </span>
      ) : null}
      {words.place !== undefined ? (
        <span className={`${styles.row} ${typeClass('condition')}`} style={{ marginTop: px(at.place), letterSpacing: `${PLACE_TRACKING_EM}em`, ...ONE }} data-heading-place="">{words.place}</span>
      ) : null}
      {words.end !== undefined || words.note !== null ? (
        <span className={`${styles.row} ${typeClass('line')}`} style={{ marginTop: px(at.until), ...ONE }} data-heading-end="">
          {words.said !== undefined ? <span data-state-words={words.said}>{words.end}</span> : words.end}
          {words.note !== null ? <StateNote note={words.note} after={words.end !== undefined} /> : null}
        </span>
      ) : null}
    </span>
  );
}

export interface StormFact {
  id: 'moving' | 'gust' | 'hail' | 'top';
  label: string;
  texts: string[];
  third: string | undefined;
}

/**
 * The four facts in order, each only when it has a value (section 4: "A fact
 * with no value is hidden and the others close up"). `short` picks "GUST" and
 * "HAIL" (Storm on iPhone); Warning keeps the long labels on every size.
 */
export function stormFacts(values: Values, short: boolean): StormFact[] {
  const text = (v: Value | undefined): string[] => (v === undefined ? [] : [v.text]);
  const all: StormFact[] = [
    { id: 'moving', label: copy.stormLabel.moving, texts: [...text(values.get('storm.dir')), ...text(values.get('storm.speed'))], third: values.get('storm.toward')?.text },
    { id: 'gust', label: short ? copy.topGust.short : copy.topGust.canonical, texts: text(values.get('storm.gust')), third: undefined },
    { id: 'hail', label: short ? copy.largestHail.short : copy.largestHail.canonical, texts: text(values.get('storm.hail')), third: values.get('storm.hail_name')?.text },
    { id: 'top', label: copy.stormLabel.cloudTop, texts: text(values.get('storm.top')), third: undefined },
  ];
  return all.filter((fact) => fact.texts.length > 0);
}

/**
 * One fact: the label, the value with its unit set small, and a third line when it has one. `lit`: the third line
 * at the label's share of white, for the Short layout, whose lower facts stand on the lit ground (fault 598).
 */
export function FactBlock({ fact, value, third, lit = false, figure }: { fact: StormFact; value: number; third: number; lit?: boolean; figure?: number }): ReactNode {
  return (
    <span className={styles.block} data-storm-fact={fact.id}>
      <span className={`${styles.row} ${typeClass('label')}`} style={ONE} data-fact-label="">{fact.label}</span>
      <span className={`${styles.row} ${styles.value} ${typeClass('value')}`} style={{ marginTop: value, ...ONE, ...(figure === undefined ? null : { [TEXT_SIZE_VARIABLE]: figure }) }} data-fact-value="">
        {factPieces(fact.texts.join(' ')).map((piece, i) =>
          piece.unit ? <span key={i} className={unitClass()}>{piece.text}</span> : <span key={i}>{piece.text}</span>,
        )}
      </span>
      {fact.third !== undefined ? (
        <span className={`${styles.row} ${typeClass('secondLine')}`} style={{ marginTop: third, ...ONE, ...(lit ? LIT : null) }} data-fact-third="">{fact.third}</span>
      ) : null}
    </span>
  );
}

/** The most a fact takes at the text size 1: the widest of its lines, reference px (the value at its own size, its unit counted as large as its number). */
export function factWide(fact: StormFact, layout: Group3Layout): number {
  return Math.max(labelWide(fact.label, layout), roleWide(fact.texts.join(' '), 'value', layout), roleWide(fact.third, 'secondLine', layout));
}

/**
 * A fact's widest line at the text size 1 as it is set, reference px: the value's number at the value's size and
 * weight and each unit at the unit's, 3 px after it; the third line at its own weight. `factWide` is the safe box of
 * the same lines (every line at the heavier weight, the unit as large as its number); a row is closed up by this one.
 */
export function factLine(fact: StormFact, layout: Group3Layout): number {
  return Math.max(factRest(fact, layout), factFigure(fact, layout));
}

/** A fact's widest line other than its value, as set at the text size 1: the label, or the third line at its own weight. */
export function factRest(fact: StormFact, layout: Group3Layout): number {
  return Math.max(labelWide(fact.label, layout), typeWidth(fact.third ?? '', roleSize('secondLine', layout), 500));
}

/** A fact's value as it is set at the text size 1, reference px: the number at the value's size and weight, each unit at the unit's, 3 px after it. */
export function factFigure(fact: StormFact, layout: Group3Layout): number {
  return factPieces(fact.texts.join(' ')).reduce((sum, piece) => sum + (piece.unit ? 3 + typeWidth(piece.text, roleSize('unit', layout), 500) : typeWidth(piece.text, roleSize('value', layout), 600)), 0);
}

/**
 * The value figures alone. Where one row holds the facts at a size g under f (the phone: two rows would stand on the
 * picture), the labels and the third lines stay at g and the values grow to the largest size up to f at which the row
 * still closes: the first fact at its place, each as far before the next as the nearest two stand at g (`FACT_CLEAR`
 * at most), the last ending by `end`, where the row ends at g. `lefts`: each fact's left at g; `rest`: its widest
 * line other than the value, at g; `figure`: its value's width at 1. A row whose facts meet at g is left as it is.
 * FOUND Dec 14, 2026, on 320 wide: the row as written leaves 7 px between the first fact and the second.
 */
export function figuresAt(given: { lefts: readonly number[]; rest: readonly number[]; figure: readonly number[]; end: number; g: number; f: number }): { grow: number; lefts: number[] } {
  const { lefts, rest, figure, end, g, f } = given;
  const wide = (v: number): number[] => rest.map((r, i) => Math.max(r, figure[i]! * v));
  const out = lefts.slice();
  const held = wide(g);
  const clear = Math.min(FACT_CLEAR, ...out.slice(1).map((x, i) => x - out[i]! - held[i]!));
  const fits = (v: number): boolean => wide(v).reduce((sum, w) => sum + w + clear, out[0]! - clear) <= end + 1e-6;
  if (out.length === 0 || f <= g || clear < 0 || !fits(g)) return { grow: g, lefts: out };
  let grow = fits(f) ? f : g;
  for (let step = (f - g) / 2, k = 0; grow < f && k < 12; k += 1, step /= 2) if (fits(grow + step)) grow += step;
  const at = wide(grow);
  for (let i = out.length - 1, limit = end; i >= 0; i -= 1) {
    out[i] = Math.min(lefts[i]!, limit - at[i]!);
    limit = out[i]! - clear;
  }
  return { grow, lefts: out };
}

export const FACT_CLEAR = 8;
export const FACT_COLUMN_GAP = 16;
/** From the foot of a fact to the top of the fact under it, at the text size 1: iPad's picture has 71.8 from top to top and 53.4 of fact. */
export const FACT_ROW_GAP = 18;

export interface FactsAt {
  /** The top left of each fact, in order. */
  places: readonly (readonly [number, number])[];
  /** The tops of the value and of the third line under the label's top. */
  value: number;
  third: number;
  /** The text size the facts are drawn at: f, or under it where two columns at f are wider than the room. */
  grow: number;
  /** How many rows they stand in. */
  rows: number;
}

/**
 * The facts' places at the text size f (R44). At 1 they are the layout's own, to the bit. Over 1 a fact's lines stand
 * apart as its type grows, and the facts keep their row where each at f ends `FACT_CLEAR` before the next and the
 * last ends inside `room`; else they stand two by two, as iPad's picture has them, the right column `FACT_COLUMN_GAP`
 * after the widest fact of the left one. FOUND Dec 13, 2026 on stills at 1.3: on iPhone 393 wide the four in one row
 * left 4 px between the first fact's third line and the second fact, the last fact's label ended on the frame's
 * edge, and on every layout the label, the value and the third line met.
 * `tops`: the facts hang from the heading (Desktop, iPad, Short) and go down by `drop`, the heading's own growth;
 * else they stand on the foot of the frame (iPhone) and the last row keeps its foot, the rows growing upward.
 * `xs`: each written place's left, `ys` its top; `wide`: each fact's width at 1; `room`: the right edge the facts keep inside.
 * `floor`: where facts hang from the heading, the lowest their foot may stand (Short: the frame's foot less its margin);
 * facts that would pass it are drawn at the largest size under f that keeps them over it, never under 1.
 * A row closes up before it breaks: each fact stands as near its written place as the next one, or the room's edge,
 * lets it at f. FOUND Dec 14, 2026, on iPhone 393 wide at 1.15: one row held the four, 8 px apart, and they stood two
 * by two.
 * `ceiling`: where facts stand on the frame's foot, the highest their top may stand (the phone: the foot of the
 * picture's room). Two rows that would pass it are not drawn: the one row is, at the largest size under f that holds
 * it, never under 1. FOUND Dec 14, 2026, on 320 x 640 at 1.3: the upper row of two lay across the hail.
 */
export function factsAt(given: { layout: Group3Layout; f: number; xs: readonly number[]; ys: readonly number[]; wide: readonly number[]; room: number; tops: boolean; drop: number; floor?: number; ceiling?: number }): FactsAt {
  const { layout, f, xs, ys, wide, room, tops, drop, floor, ceiling } = given;
  const at = STORM_PLACES[layout];
  const n = wide.length;
  const written = wide.map((_, i): readonly [number, number] => [xs[i]!, ys[i]!]);
  const rowsWritten = new Set(written.map(([, y]) => y)).size;
  // At 1 the written places; under a heading that has grown (facts held at 1 by the floor) they still go down by its growth.
  if (f <= 1 || n === 0) return { places: tops && drop !== 0 ? written.map(([x, y]): readonly [number, number] => [x, y + drop]) : written, value: at.value, third: at.third, grow: f, rows: rowsWritten };
  const high = at.third + roleHigh('secondLine', layout);
  const first = Math.min(...ys.slice(0, n));
  const last = Math.max(...ys.slice(0, n));
  /** `laid` where its foot keeps over the floor; else the same facts at the size that does. `tall`: from the first top to the foot at 1. */
  const held = (laid: FactsAt, tall: number): FactsAt => {
    if (!tops || floor === undefined || laid.grow <= 1 || first + drop + tall * laid.grow <= floor) return laid;
    return factsAt({ layout, f: Math.max(1, Math.min(laid.grow, (floor - first - drop) / tall)), xs, ys, wide, room, tops, drop });
  };
  /** The written rows closed up at the size g: each fact's left, or null where a row's first fact would leave its place. */
  const closed = (g: number): number[] | null => {
    const out = xs.slice(0, n);
    for (const y of new Set(ys.slice(0, n))) {
      let limit = room;
      for (const i of out.map((_, k) => k).filter((k) => ys[k] === y).sort((p, q) => xs[q]! - xs[p]!)) {
        out[i] = Math.min(xs[i]!, limit - wide[i]! * g);
        if (out[i]! < Math.min(...xs.slice(0, n)) - 1e-6) return null;
        limit = out[i]! - FACT_CLEAR;
      }
    }
    return out;
  };
  /** The written rows at the size g, closed up to `lefts`: they stand apart as the type grows. */
  const rowsAt = (lefts: readonly number[], g: number): FactsAt => ({ places: lefts.map((x, i): readonly [number, number] => (tops ? [x, first + drop + (ys[i]! - first) * g] : [x, last + high - high * g - (last - ys[i]!) * g])), value: at.value * g, third: at.third * g, grow: g, rows: rowsWritten });
  const row = closed(f);
  if (row !== null) return held(rowsAt(row, f), (last - first) + high);
  const left = Math.max(...wide.filter((_, i) => i % 2 === 0));
  const right = Math.max(0, ...wide.filter((_, i) => i % 2 === 1));
  const x0 = xs[0]!;
  const grow = textSizeIn(left + right, room - x0 - FACT_COLUMN_GAP, f);
  const x1 = x0 + left * grow + FACT_COLUMN_GAP;
  const step = (high + FACT_ROW_GAP) * grow;
  const rows = Math.ceil(n / 2);
  const top = tops ? first + drop : last + high - high * grow - (rows - 1) * step;
  const places = wide.map((_, i): readonly [number, number] => [i % 2 === 0 ? x0 : x1, top + Math.floor(i / 2) * step]);
  if (!tops && ceiling !== undefined && rows > rowsWritten && top < ceiling) {
    const g = Math.max(1, Math.min(f, (room - x0 - (n - 1) * FACT_CLEAR) / wide.reduce((sum, one) => sum + one, 0)));
    const one = g > 1 ? closed(g - 1e-9) : null;
    return one !== null ? rowsAt(one, g) : { places: written, value: at.value, third: at.third, grow: 1, rows: rowsWritten };
  }
  return held({ places, value: at.value * grow, third: at.third * grow, grow, rows }, (rows - 1) * (high + FACT_ROW_GAP) + high);
}

export interface RodMark {
  ft: number;
  text: string;
  top: boolean;
}

/**
 * The heights marked on the rod, top first: the cloud top as written, then
 * every 10,000 ft under it down to 10,000, without a round mark closer than
 * 4,000 ft to the top (R28). The lower marks are written by the units module.
 */
export function rodMarks(top: Value | undefined): RodMark[] {
  if (top === undefined || typeof top.raw !== 'number' || !(top.raw > 0)) return [];
  const marks: RodMark[] = [{ ft: top.raw, text: top.text, top: true }];
  for (let ft = Math.floor(top.raw / ROD_STEP_FT) * ROD_STEP_FT; ft >= ROD_STEP_FT; ft -= ROD_STEP_FT) {
    if (top.raw - ft < ROD_CLEAR_FT) continue;
    marks.push({ ft, text: writeHeightNumber(ft), top: false });
  }
  return marks;
}

interface Box {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/**
 * The box of the sculpture's anvil in reference px: the whole width of the sculpture's box and the top share of its
 * height the scene gives the piece `top` (src/scenes/storm/settings.ts, `SCULPTURE_BOXES`).
 */
export function anvilBox(layout: string): Box | undefined {
  const screens = (loadConfig().camera as { screens?: Record<string, Record<string, { box?: Partial<Box> }>> }).screens;
  const box = screens?.storm?.[layout]?.box;
  const top = (SCULPTURE_BOXES as Readonly<Record<string, readonly SculptureBox[]>>)[layout]?.find((piece) => piece.name === 'top');
  if (!box || top === undefined || box.x0 === undefined || box.x1 === undefined || box.y0 === undefined || box.y1 === undefined) return undefined;
  return { x0: box.x0, x1: box.x1, y0: box.y0, y1: box.y0 + (box.y1 - box.y0) * top.heightShare };
}

/** The box the rod is staged to on a layout, or undefined where the config gives none. */
export function rodBox(layout: string): Box | undefined {
  const screens = (loadConfig().camera as { screens?: Record<string, Record<string, { rodBox?: Partial<Box> }>> }).screens;
  const box = screens?.storm?.[layout]?.rodBox;
  if (!box || typeof box.x0 !== 'number' || typeof box.x1 !== 'number' || typeof box.y0 !== 'number' || typeof box.y1 !== 'number') return undefined;
  return { x0: box.x0, x1: box.x1, y0: box.y0, y1: box.y1 };
}

/** The height of a mark's middle in the reference frame: the top mark by the top of the rod, 0 ft by its foot, even between. */
export function rodY(box: Box, layout: Group3Layout, topFt: number, ft: number): number {
  const at = ROD[layout];
  const high = box.y0 + at.topDrop;
  const low = box.y1 - at.footLift;
  return low - (ft / topFt) * (low - high);
}

/**
 * The Storm picture on a phone lower than the reference frame, as the stage frames it there (shared/staged.ts, `stagedOn`), or
 * null on the reference frame, on a taller phone and on every other layout: the marks then keep their reference places, to the bit.
 */
export function phoneRodStaged(frame: FrameLayout): Staged | null {
  if (frame.layout !== 'iphone') return null;
  return stormFraming(loadConfig(), { layout: 'iphone', width: frame.W, height: frame.H }) ? stagedOn(frame, 'storm') : null;
}

/** The rod marks as parts. They are type on a picture already described aloud as one thing (section 9), so they are not read again. */
export function rodParts({ frame, values, state }: ScreenProps): ScreenPart[] {
  if (frame.layout !== 'desktop' && frame.layout !== 'ipad' && frame.layout !== 'iphone') return [];
  const layout = frame.layout;
  const box = rodBox(layout);
  const given = state.bare ? [] : rodMarks(values.get('storm.top'));
  const first = given[0];
  if (!box || first === undefined) return [];
  const at = ROD[layout];
  let marks = given;
  // A phone lower than the reference frame: the stage lays the picture in the room between the heading and the facts
  // (src/scenes/storm/framing.ts), so the marks stand where that framing lays the rod (shared/staged.ts); null elsewhere.
  const staged = phoneRodStaged(frame);
  if (layout === 'iphone') {
    // A phone narrower than the reference frame has less room at the right of the rod: the marks stand as written
    // where each ends clear of the frame's edge, else the top mark is its number alone, as the marks under it are
    // written (the unit stands in the CLOUD TOP fact), else none stand (Short's own rule, `shortRodMarks`). The
    // width is the type box's safe one (capitals), some 10 px over the mark as drawn.
    const room = (frame.W - frame.insets.right - PHONE_ROD_CLEAR - (staged ? staged.x(box.x1) + at.out * frame.s : frame.x(box.x1 + at.out, 'centre'))) / frame.s - at.rule - at.ruleGap;
    const wide = (list: readonly RodMark[]): number => Math.max(...list.map((mark) => labelWide(mark.text, layout)));
    if (wide(marks) > room) marks = given.map((mark) => (mark.top ? { ...mark, text: writeHeightNumber(mark.ft) } : mark));
    if (wide(marks) > room) return [];
  }
  return marks.map((mark): ScreenPart => ({
    name: `own:rod-${mark.top ? 'top' : mark.ft}`,
    at: staged
      ? { x: staged.x(box.x1) + at.out * frame.s, y: staged.y(rodY(box, layout, first.ft, mark.ft)), space: 'frame', from: ['left', 'top'], hang: ['left', 'middle'] }
      : { x: box.x1 + at.out, y: rodY(box, layout, first.ft, mark.ft), from: ['centre', 'middle'], hang: ['left', 'middle'] },
    // The box of its type, for the scene's shade (`block`, contract.ts): one line of small capitals after the rule.
    block: { x: at.rule + at.ruleGap, width: labelWide(mark.text, layout), height: roleHigh('label', layout), limit: limitUnder('label', factPieces(mark.text).some((piece) => piece.unit) ? 'unit' : null) },
    content: (
      <span className={styles.rodMark} aria-hidden="true" data-rod-mark={mark.ft}>
        <span className={styles.rule} style={{ width: frame.px(at.rule), marginRight: frame.px(at.ruleGap) }} />
        <span className={typeClass('label')} style={ONE} data-rod-text="">
          {factPieces(mark.text).map((piece, i) => (piece.unit ? <span key={i} className={unitClass()} style={UNIT_AS_WRITTEN}>{piece.text}</span> : <span key={i}>{piece.text}</span>))}
        </span>
      </span>
    ),
  }));
}

/**
 * A Short rod mark on the frame: its text, the side of the rod it stands on, the end of its rule next to the rod
 * (at the right of the rod the rule's left end, at the left its right end) and the middle of its line, px of the frame.
 * `over`: the top mark's number alone over the rod's top, no rule; `x` is then the right end of the number and
 * `width` the number's own.
 */
export interface ShortRodMark extends RodMark {
  side: 'right' | 'left' | 'over';
  x: number;
  y: number;
  width: number;
}

/**
 * Short: the rod's marks beside the rod as the stage's framing of the frame draws it (shared/staged.ts), the type at
 * its own size. All of them or none: each stands inside the frame, clear of the search button and of the mark over
 * it. At the right of the rod, as the pictures have them: where the top mark as written has no room and its number
 * alone has, it is the number alone, as the marks under it are written (the unit stands in the CLOUD TOP fact beside
 * it). Where the rod stands too near the frame's right edge for that (a phone on its side narrower than 800 px), the
 * marks stand at the left of the rod, number then rule, in the picture's half of the frame; a number that would lie
 * on the anvil there is left out (the top mark aside), so the left side has four of the showcase's five. Where the
 * top mark's own number would lie on the anvil (the lowest frames, 568 x 320, 640 x 360), it stands over the rod's top (`over`).
 */
export function shortRodMarks(frame: FrameLayout, top: Value | undefined): ShortRodMark[] {
  if (frame.layout !== 'short') return [];
  const staged = stagedOn(frame, 'storm');
  const box = rodBox(staged.as);
  const given = rodMarks(top);
  const first = given[0];
  if (!box || first === undefined) return [];
  const lead = SHORT_ROD.rule + SHORT_ROD.ruleGap;
  const wide = (marks: readonly RodMark[]): number => Math.max(...marks.map((mark) => labelWide(mark.text, frame.layout)));
  const numbers = given.map((mark) => (mark.top ? { ...mark, text: writeHeightNumber(mark.ft) } : mark));
  const half = roleHigh('label', frame.layout) / 2;
  const button = controlPlaces(frame, 'storm', true).searchButton;
  const stand = (marks: readonly RodMark[], side: 'right' | 'left'): ShortRodMark[] => {
    const x = side === 'right' ? staged.x(box.x1) + SHORT_ROD.out : staged.x(box.x0) - SHORT_ROD.out;
    const placed = marks.map((mark): ShortRodMark => ({ ...mark, side, x, y: staged.y(rodY(box, staged.as, first.ft, mark.ft)), width: lead + labelWide(mark.text, frame.layout) }));
    const fits = placed.every((mark, index) => {
      const left = side === 'right' ? mark.x : mark.x - mark.width;
      const right = left + mark.width;
      if (right > frame.W - frame.insets.right - SHORT_ROD_CLEAR || left < frame.W / 2) return false;
      if (mark.y - half < SHORT_ROD_CLEAR || mark.y + half > frame.H - SHORT_ROD_CLEAR) return false;
      const over = placed[index - 1];
      if (over !== undefined && mark.y - over.y < 2 * half) return false;
      if (!button) return true;
      return right + SHORT_ROD_CLEAR <= button.x || left - SHORT_ROD_CLEAR >= button.x + (button.width ?? 0) || mark.y - half - (side === 'left' ? SHORT_ROD_UNDER_BUTTON : SHORT_ROD_CLEAR) >= button.y + button.height || mark.y + half + SHORT_ROD_CLEAR <= button.y;
    });
    return fits ? placed : [];
  };
  const room = frame.W - frame.insets.right - SHORT_ROD_CLEAR - (staged.x(box.x1) + SHORT_ROD.out) - lead;
  const beside = wide(given) <= room ? stand(given, 'right') : wide(numbers) <= room ? stand(numbers, 'right') : [];
  if (beside.length > 0) return beside;
  // At the left a number stands in the picture. One that would lie on the anvil is left out, the top mark aside:
  // the rod keeps its tick there and the top mark gives the height. SEEN on stills at 667 x 375 and 740 x 360,
  // Dec 12, 2026: "40,000" lay on the anvil's right end.
  const cap = anvilBox(staged.as);
  const end = staged.x(box.x0) - SHORT_ROD.out;
  const onAnvil = (mark: RodMark): boolean => {
    if (!cap || mark.top) return false;
    const y = staged.y(rodY(box, staged.as, first.ft, mark.ft));
    return end - lead - labelWide(mark.text, frame.layout) < staged.x(cap.x1) && end > staged.x(cap.x0) && y - half < staged.y(cap.y1) && y + half > staged.y(cap.y0);
  };
  const left = stand(numbers.filter((mark) => !onAnvil(mark)), 'left');
  // The top mark keeps its place at the left while its number stands over the anvil's end. On the lowest frames the
  // picture is small under type of the same size and the number lies on the anvil's spheres (SEEN on a still at
  // 568 x 320, Dec 12, 2026: the lower half of "50,000"); there the number stands over the rod's top, no rule, its
  // right end at the rod's right side, where that is inside the frame, clear of the search button and over the anvil.
  // Where it is not (from 600 to 750 px wide at 320 to 340 px high the rod's top stands close under the button) the
  // number is left out, as the one on the anvil under it is: the rod keeps its ticks and CLOUD TOP stands in the facts.
  const topMark = left[0];
  if (topMark === undefined || !topMark.top || !cap) return left;
  const crown = staged.y(cap.y0);
  if (topMark.x - topMark.width >= staged.x(cap.x1)) return left;
  // Kept at the left, the number's foot stood within a pixel of the end spheres' rim (SEEN on stills at 667 x 375
  // and 700 x 350, Dec 13, 2026): the mark is raised to its rest over them, by no more than its room under the button.
  const foot = topMark.y + half - crown;
  const tall = staged.y(cap.y1) - crown;
  if (foot <= SHORT_ROD_TOP.onAnvil * tall) {
    topMark.y -= Math.max(0, Math.min(foot - SHORT_ROD_TOP.rest * tall, button ? topMark.y - half - SHORT_ROD_UNDER_BUTTON - button.y - button.height : 0));
    return left;
  }
  const width = labelWide(topMark.text, frame.layout);
  const over: ShortRodMark = { ...topMark, side: 'over', x: staged.x(box.x1), y: staged.y(box.y0) - SHORT_ROD_TOP.over - half, width };
  const inFrame = over.x <= frame.W - frame.insets.right - SHORT_ROD_CLEAR && over.y - half >= SHORT_ROD_CLEAR;
  const offAnvil = over.y + half <= crown || over.x - width >= staged.x(cap.x1);
  const offButton = !button || over.x + SHORT_ROD_CLEAR <= button.x || over.x - width - SHORT_ROD_CLEAR >= button.x + (button.width ?? 0) || over.y - half - SHORT_ROD_UNDER_BUTTON >= button.y + button.height;
  return inFrame && offAnvil && offButton ? [over, ...left.slice(1)] : left.slice(1);
}

/** Short: the rod marks as parts, named as on the reference layouts. */
export function shortRodParts({ frame, values, state }: ScreenProps): ScreenPart[] {
  if (state.bare) return [];
  return shortRodMarks(frame, values.get('storm.top')).map((mark): ScreenPart => ({
    name: `own:rod-${mark.top ? 'top' : mark.ft}`,
    at: { x: mark.x, y: mark.y, space: 'frame', from: ['left', 'top'], hang: [mark.side === 'right' ? 'left' : 'right', 'middle'] },
    block: { x: mark.side === 'right' ? SHORT_ROD.rule + SHORT_ROD.ruleGap : mark.side === 'left' ? -(SHORT_ROD.rule + SHORT_ROD.ruleGap) : 0, width: mark.side === 'over' ? mark.width : mark.width - SHORT_ROD.rule - SHORT_ROD.ruleGap, height: roleHigh('label', frame.layout), limit: limitUnder('label', factPieces(mark.text).some((piece) => piece.unit) ? 'unit' : null) },
    content: (
      <span className={styles.rodMark} aria-hidden="true" data-rod-mark={mark.ft} data-rod-side={mark.side}>
        {mark.side === 'right' ? <span className={styles.rule} style={{ width: SHORT_ROD.rule, marginRight: SHORT_ROD.ruleGap }} /> : null}
        <span className={typeClass('label')} style={ONE} data-rod-text="">
          {factPieces(mark.text).map((piece, i) => (piece.unit ? <span key={i} className={unitClass()} style={UNIT_AS_WRITTEN}>{piece.text}</span> : <span key={i}>{piece.text}</span>))}
        </span>
        {mark.side === 'left' ? <span className={styles.rule} style={{ width: SHORT_ROD.rule, marginLeft: SHORT_ROD.ruleGap }} /> : null}
      </span>
    ),
  }));
}
