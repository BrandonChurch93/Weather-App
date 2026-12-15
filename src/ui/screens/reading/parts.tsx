// The one layout the five reading pages share (kit/spec/SCREENS.md, section
// 4): the label, the large reading, the line, the sentence, the facts and the
// hour chart. A page names what each slot holds; this file places it. The
// bottom row is the frame's and the instrument is the world's.

import type { CSSProperties, ReactNode } from 'react';
import { controlPlaces } from '../../controls/places';
import { copy } from '../../copy';
import { PAGE_LABEL_WHITE, inkStyle, typeClass, unitClass, whiteAt } from '../../type';
import { limitUnder } from '../../frame/ink';
import { labelWide, lineWide, roleHigh, roleSize, roleWide } from '../../frame/typeBox';
import { TYPE_ROLES } from '../../type/roles';
import { TEXT_SIZE_VARIABLE } from '../../type/settings';
import type { FrameLayout, ReadingPage, ScreenPart, ScreenProps, Value, ValueName, Values } from '../contract';
import { textSizeIn, textSizeNow } from '../shared/textSize';
import { splitUnit } from '../shared/words';
import { CHART_COLUMNS, CHART_LABEL_LINE, CHART_VALUE, DOT, DOT_LIT, READING_PLACES, SHORT_CHART_CLEAR, hangShare, type ReadingPlaces } from './places';
import styles from './reading.module.css';

/** A large value with its unit beside it. */
export function Reading({ text, hang = 0 }: { text: string; hang?: number }): ReactNode {
  const { number, unit, percent } = splitUnit(text);
  return (
    <div className={styles.reading} style={hang === 0 ? undefined : { marginLeft: -hang }} data-reading="">
      <span className={typeClass('reading')}>{number}</span>
      {unit !== '' ? <span className={unitClass({ reading: true, percent })}>{unit}</span> : null}
    </div>
  );
}

/** The most a large value takes with its unit beside it, reference px: the number at the reading's size, the unit at the unit's, 6 px between at most. */
function readingWide(text: string, layout: FrameLayout['layout']): number {
  const { number, unit } = splitUnit(text);
  const iphone = layout !== 'desktop' && layout !== 'ipad';
  return roleWide(number, 'reading', layout) + (unit !== '' ? 6 + lineWide(unit, TYPE_ROLES.reading.unitSize![iphone ? 'iphone' : layout]) : 0);
}

/** The small words a fact sets after a number, as the approved pictures set them. */
const FACT_UNITS: readonly string[] = [copy.unit.speed, copy.unit.miles, copy.unit.inches, copy.unit.am, copy.unit.pm, copy.unit.hours, copy.unit.min, copy.unit.feet];
const PERCENT: string = copy.unit.percent;
const endsInFigure = (word: string): boolean => /[0-9]$/.test(word);

/**
 * A written value as the pieces a fact sets: its words, and each unit after
 * a number set small ("17" and "mph", "5:32" and "AM", "14", "h", "58",
 * "min", "64" and "%"). The characters and their order are the text's own.
 */
export function factPieces(text: string): { text: string; unit: boolean }[] {
  const pieces: { text: string; unit: boolean }[] = [];
  let before = '';
  for (const word of text.split(' ')) {
    const last = pieces[pieces.length - 1];
    if (FACT_UNITS.includes(word) && endsInFigure(before)) pieces.push({ text: word, unit: true });
    else if (word.length > 1 && word.endsWith(PERCENT) && endsInFigure(word.slice(0, -1))) {
      if (last !== undefined && !last.unit) last.text += ` ${word.slice(0, -1)}`;
      else pieces.push({ text: `${last !== undefined ? ' ' : ''}${word.slice(0, -1)}`, unit: false });
      pieces.push({ text: PERCENT, unit: true });
    } else if (last !== undefined && !last.unit) last.text += ` ${word}`;
    else pieces.push({ text: `${last !== undefined ? ' ' : ''}${word}`, unit: false });
    before = word;
  }
  return pieces;
}

/** One or more written values in the value role, each unit set small. */
export function FactValue({ texts, gap }: { texts: readonly string[]; gap: number }): ReactNode {
  return (
    <div className={`${styles.factValue} ${typeClass('value')}`} style={{ marginTop: gap }}>
      {factPieces(texts.join(' ')).map((piece, i) =>
        piece.unit ? (
          <span key={i} className={unitClass({ percent: piece.text === PERCENT })}>{piece.text}</span>
        ) : (
          <span key={i}>{piece.text}</span>
        ),
      )}
    </div>
  );
}

/** A small capitals label over a value. */
export function Fact({ label, texts, width, gap = 0, grow }: { label: string; texts: readonly string[]; width: number; gap?: number; grow?: number }): ReactNode {
  // `grow`: the text size factor the row holds its facts at (`factSeats`), where the page's own is larger.
  return (
    <div className={styles.fact} style={grow !== undefined ? ({ width, [TEXT_SIZE_VARIABLE]: grow } as CSSProperties) : { width }} data-fact={label} data-held-f={grow !== undefined ? '' : undefined}>
      <span className={`${styles.factLabel} ${typeClass('label')}`}>{label}</span>
      <FactValue texts={texts} gap={gap} />
    </div>
  );
}

export interface ChartColumn {
  value: Value;
  label: Value | undefined;
}

/**
 * The eight columns of an hour chart: the reading now, then the seven whole
 * hours after the nearest one (`hour[2]` to `hour[8]`; `hour[1]` is that
 * nearest hour, which NOW stands in for). A column whose value is absent
 * ends the chart there, so no column is ever empty.
 */
export function chartColumns(values: Values, field: 'wind' | 'hum' | 'pres'): ChartColumn[] {
  const columns: ChartColumn[] = [];
  for (let c = 0; c < CHART_COLUMNS; c += 1) {
    const k = c === 0 ? 0 : c + 1;
    const value = values.get(`hour[${k}].${field}` as ValueName);
    if (value === undefined) break;
    columns.push({ value, label: values.get(`hour[${k}].label` as ValueName) });
  }
  return columns;
}

/** Where each dot stands in the band: 0 at the foot, 1 at the top. All equal, all in the middle. */
export function dotHeights(raws: readonly number[]): number[] {
  const low = Math.min(...raws);
  const high = Math.max(...raws);
  return raws.map((raw) => (high > low ? (raw - low) / (high - low) : 0.5));
}

/**
 * The number a column's dot stands by: the number the column shows, so two columns that read the same stand at one
 * height. FOUND on a still, Dec 13, 2026 (Wind under the hurricane, iPhone): eight columns read 81 and the dot of NOW
 * stood at the band's foot with the seven after it at its top, because the dots went by the readings before they
 * were rounded (80.8 and 81.3). A value whose words hold no number stands by its reading.
 */
export function shownNumber(value: Value): number {
  const shown = Number(value.text.replace(/,/g, '').replace('\u2212', '-'));
  if (value.text.trim() !== '' && Number.isFinite(shown)) return shown;
  return typeof value.raw === 'number' ? value.raw : 0;
}

/** The hour chart. `px` turns reference px into frame px. */
export function HourChart({ columns, places, px, grow, labelGrow }: { columns: readonly ChartColumn[]; places: NonNullable<ReadingPlaces['chart']>; px: (n: number) => number; grow?: number; labelGrow?: number }): ReactNode {
  const heights = dotHeights(columns.map((column) => shownNumber(column.value)));
  const width = px(places.step * CHART_COLUMNS);
  const height = px(places.labels - places.values + 17);
  // A dot's centre keeps half a px inside the band at its top and at its foot.
  const bandTop = px(places.band - places.values + 0.5);
  const band = px(places.bandHeight - 1);
  const points = heights.map((h, i) => ({ x: px(places.step * (i + 0.5)), y: bandTop + band * (1 - h) }));
  const first = points[0]!;
  const last = points[points.length - 1]!;
  const lead = px(places.step * 0.5);
  let path = `M ${(first.x - lead).toFixed(2)} ${first.y.toFixed(2)} L ${first.x.toFixed(2)} ${first.y.toFixed(2)}`;
  // A smooth curve through the dots: each bend leans on its two neighbours.
  for (let i = 1; i < points.length; i += 1) {
    const before = points[Math.max(0, i - 2)]!;
    const a = points[i - 1]!;
    const b = points[i]!;
    const after = points[Math.min(points.length - 1, i + 1)]!;
    const c1 = { x: a.x + (b.x - before.x) / 6, y: a.y + (b.y - before.y) / 6 };
    const c2 = { x: b.x - (after.x - a.x) / 6, y: b.y - (after.y - a.y) / 6 };
    path += ` C ${c1.x.toFixed(2)} ${c1.y.toFixed(2)} ${c2.x.toFixed(2)} ${c2.y.toFixed(2)} ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
  }
  path += ` L ${(last.x + lead).toFixed(2)} ${last.y.toFixed(2)}`;
  return (
    <ol className={styles.chart} style={{ width, height }} aria-label={copy.readAloud.hours} data-chart="">
      {/* The curve's box ends where the curve does, so the fade at its two ends is a mask across the box (reading.module.css). */}
      {/* One column has no curve: a line says how a reading changes from hour to hour, and one reading says nothing of that. */}
      {points.length < 2 ? null : (
      <svg className={styles.curve} width={last.x + lead} height={height} aria-hidden="true">
        <defs>
          {/* Its colour is its height's, as the approved pictures have it (Desktop 04, 05, 06): warm at the band's top, blue at its foot. */}
          <linearGradient id="reading-curve" gradientUnits="userSpaceOnUse" x1={0} y1={bandTop} x2={0} y2={bandTop + band}>
            <stop offset="0" stopColor="#f3c790" />
            <stop offset="0.5" stopColor="#e4ddce" />
            <stop offset="1" stopColor="#8ec4f7" />
          </linearGradient>
        </defs>
        <path d={path} fill="none" stroke="url(#reading-curve)" strokeWidth={px(2)} strokeLinecap="round" />
      </svg>
      )}
      {columns.map((column, i) => {
        const lit = i === 0;
        const labelled = places.labelled.includes(i) && column.label !== undefined;
        const said = column.label !== undefined ? `${column.label.spoken}, ${column.value.spoken}` : column.value.spoken;
        const side = px(lit ? DOT_LIT : DOT);
        return (
          <li key={i} className={styles.column} style={{ left: px(places.step * i), width: px(places.step) }} aria-label={said} data-column={i}>
            <span className={`${styles.cell} ${styles.chartValue} ${lit ? styles.lit : ''} ${typeClass('secondLine')}`} style={{ top: px(places.drop[0]), fontWeight: CHART_VALUE.weight, ...whiteAt(lit ? 1 : CHART_VALUE.white).style, ...(grow !== undefined ? { [TEXT_SIZE_VARIABLE]: grow } : null) } as CSSProperties} aria-hidden="true" data-chart-value="">
              {column.value.text}
            </span>
            <span className={`${styles.dot} ${lit ? styles.lit : ''}`} style={{ left: '50%', top: points[i]!.y, width: side, height: side }} aria-hidden="true" data-dot="" />
            {labelled ? (
              <span className={`${styles.cell} ${typeClass('label', { lit })}`} style={{ top: px(places.labels - places.values + places.drop[1]), ...(labelGrow !== undefined ? { [TEXT_SIZE_VARIABLE]: labelGrow } : null) } as CSSProperties} aria-hidden="true" data-chart-label="" data-held-f={labelGrow !== undefined ? '' : undefined}>
                {column.label!.text}
              </span>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

/** What one fact holds: its label and the values that make its text. An absent value leaves the fact out. */
export interface FactSlot {
  label: string;
  values: readonly (Value | undefined)[];
}

/** What a reading page puts in the shared layout. Anything absent is left out and what follows closes up. */
export interface ReadingSpec {
  page: ReadingPage;
  /** The small capitals label beside the glyph. */
  label: string;
  /** How much narrower than its box this page's glyph is drawn, as a share of the box's side, so the word sits as near it as the pictures set it. Left out, 0. */
  glyphTrim?: number;
  /** The large value. */
  reading: Value | undefined;
  /** The line under it, already in words. */
  line: string | undefined;
  /** The written sentence. */
  sentence: Value | undefined;
  facts: readonly FactSlot[];
  /** The field of the hours the chart reads; left out, the page has no chart. */
  chart?: 'wind' | 'hum' | 'pres';
}

function placesOf(frame: FrameLayout): ReadingPlaces {
  return READING_PLACES[frame.layout];
}

/**
 * How a glyph stands in the label's box where the pictures draw it smaller than the box: `side` is the share of the
 * box's side the glyph's own box takes, `left` how far its middle stands left of the box's middle, in box sides.
 * The drop of Humidity, measured on Desktop 05, iPad 05 and iPhone 05: its ink is 17 px tall in the 20 px box
 * (15 in the 18 px box of iPhone) and its middle stands 4 px left of the box's middle, which leaves 7 px before the word.
 */
export const GLYPH_FIT: Partial<Record<string, { side: number; left: number }>> = { humidity: { side: 0.8, left: 0.2 } };

/**
 * The box of the label's glyph, px of the frame: the first `glyph` px of the label row, where `readingParts` leaves
 * room for it. The glyph itself is the world's (`screenIcons` gives it this box). A page named in `GLYPH_FIT` gets
 * the smaller box of its picture, level with the row's.
 */
export function labelGlyphBox(frame: FrameLayout, page?: string): { x: number; y: number; width: number; height: number } {
  const places = placesOf(frame);
  const whole =
    frame.layout === 'desktop' || frame.layout === 'ipad' || frame.layout === 'iphone'
      ? { x: frame.x(places.left, 'left'), y: frame.y(places.top, 'top'), width: frame.px(places.glyph), height: frame.px(places.glyph) }
      : { x: frame.margin, y: places.top + (frame.layout === 'glance' ? frame.top : 0), width: places.glyph, height: places.glyph };
  const fit = page === undefined ? undefined : GLYPH_FIT[page];
  if (!fit) return whole;
  const side = whole.width * fit.side;
  return { x: whole.x + (whole.width - side) / 2 - whole.width * fit.left, y: whole.y + (whole.height - side) / 2, width: side, height: side };
}

/** The facts stand three across (section 4). */
export const FACTS_ACROSS = 3;
/**
 * A phone's fact wider than its column (FOUND Dec 12, 2026, at 360 x 640: Humidity's label LOWEST TONIGHT broke in two and
 * its value stood a line lower than its neighbours'): the facts then stand each as wide as its own words, the room that is
 * left shared between them, the first at the left margin and the last ending where the row ends (`factSeats`). `least`:
 * the least room between two facts, reference px.
 */
export const FACT_BY_NEED = { least: 8 } as const;

/**
 * Where the facts stand (R44; FOUND live Dec 12, 2026, on iPhone 393 x 852 at f 1.3: Wind's second fact
 * "Moderate breeze" ran off the page's right edge). `needs` are the facts' widths at the factor 1, `seats` the
 * layout's even columns (`x` and `width`, reference px), `end` where the row ends, `f` the text size factor.
 *
 * At the factor 1 the columns stand while every fact fits its own. One that does not (a phone's "Moderate breeze";
 * fault row 534: the moon's time with its day, "Wed 12:48 AM", on a phone 360 px wide or on its side) is given its
 * room: on a phone (`byWidths`) the facts stand by their own widths, the room left shared between them; elsewhere
 * a fact keeps its seat or starts later, the least room (`FACT_BY_NEED`) after the label that passes its seat; and
 * where the row does not hold them with that least room it is shared by their widths, so the widest has the most
 * (the widths are the type's safe ones, a little over the type as drawn: src/ui/frame/typeBox.ts).
 *
 * At f a fact keeps that seat, or starts later where the fact before it passes its own; where the last would pass
 * the row's end so, the facts stand by their own widths at f, the last ending where the row ends; where the row
 * does not hold them at f, it holds its own factor lower, the largest at which it does, never under 1. `grow` is
 * that factor where it is under f.
 *
 * `labels` are the widths of the facts' labels alone. A label's width is the type as drawn, so the least room
 * follows it; a value's is the safe one, wider than the type as drawn by more than that room wherever the value
 * passes a seat, so the next fact may start where it ends (SEEN Dec 13, 2026, iPad and Desktop at 1.15: MOONRISE
 * moved 7.9 px off its seat beside a MOONSET that stood 12.4 px clear of it). Left out, every width is held a label's.
 */
/**
 * A row too narrow for its facts with the least room between, shared by their widths (the widest has the most), and
 * no fact with less than its own label is wide: one whose share would be under its label keeps the label's width and
 * the others share what is left (FOUND Dec 13, 2026, on a phone 320 px wide with both of the Moon's times wearing a
 * day, "Wed 12:59 AM" twice: FULL MOON had 69.3 px for a label 70.3 px wide, broke in two, and its date stood a line
 * lower than its neighbours' values). Where the labels alone do not fit the row, the plain shares stand.
 */
export function sharedWidths(needs: readonly number[], labels: readonly number[], span: number): number[] {
  const total = needs.reduce((sum, need) => sum + need, 0);
  const plain = needs.map((need) => (need * span) / total);
  const kept = new Set<number>();
  for (let pass = 0; pass < needs.length; pass += 1) {
    const held = [...kept].reduce((sum, i) => sum + labels[i]!, 0);
    const rest = needs.reduce((sum, need, i) => (kept.has(i) ? sum : sum + need), 0);
    if (kept.size === needs.length || held >= span) return plain;
    const widths = needs.map((need, i) => (kept.has(i) ? labels[i]! : (need * (span - held)) / rest));
    const under = widths.findIndex((width, i) => !kept.has(i) && width < labels[i]!);
    if (under < 0) return widths;
    kept.add(under);
  }
  return plain;
}

export function factSeats(needs: readonly number[], seats: readonly { x: number; width: number }[], end: number, f: number, byWidths = false, labels = needs): { seats: readonly { x: number; width: number }[]; grow?: number } {
  if (needs.length === 0) return { seats };
  const left = seats[0]!.x;
  const total = needs.reduce((sum, need) => sum + need, 0);
  const room = end - left - FACT_BY_NEED.least * (needs.length - 1);
  /** Each fact at its seat, or later where the fact before it passes its own; null where the last would pass the row's end. */
  const pushed = (factor: number, from: readonly { x: number; width: number }[]): { x: number; width: number }[] | null => {
    let next = -Infinity;
    let last = 0;
    const made = from.map((seat, i) => {
      const x = Math.max(seat.x, next);
      const ends = seat.x + seat.width;
      last = x + needs[i]! * factor;
      next = Math.max(ends, last, x + labels[i]! * factor + FACT_BY_NEED.least);
      return { x, width: Math.max(last, ends) - x };
    });
    return last <= end ? made : null;
  };
  /** Each fact its own width at the factor, the room left shared between them. */
  const byNeed = (factor: number): { x: number; width: number }[] => {
    const between = needs.length > 1 ? (end - left - total * factor) / (needs.length - 1) : 0;
    let x = left;
    return needs.map((need) => {
      const one = { x, width: need * factor };
      x += need * factor + between;
      return one;
    });
  };
  let plain = seats;
  if (needs.some((need, i) => need > seats[i]!.width)) {
    let x = left;
    plain = (byWidths ? null : pushed(1, seats)) ?? (total <= room ? byNeed(1) : sharedWidths(needs, labels, end - left).map((width) => {
      const one = { x, width };
      x += width;
      return one;
    }));
  }
  if (f <= 1) return { seats: plain };
  const later = pushed(f, plain);
  if (later !== null) return { seats: later };
  const grow = textSizeIn(total, room, f);
  if (grow >= f) return { seats: byNeed(f) };
  if (grow <= 1) return { seats: plain, grow: 1 };
  return { seats: byNeed(grow), grow };
}

/**
 * The data note of R49: one short phrase in body type at 76% white, after a
 * raised dot when something stands before it. The words are the frame's.
 */
export function StateNote({ note, after }: { note: string; after: boolean }): ReactNode {
  return (
    <span className={typeClass('body')} style={{ fontSize: 'inherit', lineHeight: 'inherit', whiteSpace: 'pre' }}>
      {after ? ' \u00b7 ' : ''}
      <span data-state-note="">{note}</span>
    </span>
  );
}

/** Short: true where the hour chart's foot stands clear of the row of pages along the frame's foot (`SHORT_CHART_CLEAR`). */
export function shortChartFits(frame: FrameLayout): boolean {
  const chart = READING_PLACES.short.chart;
  const row = controlPlaces(frame, 'wind', true).bottomRow;
  if (chart === null || row === null) return false;
  return chart.labels + CHART_LABEL_LINE + SHORT_CHART_CLEAR <= row.y;
}

/** The least room between two values of the hour chart at a larger text size (R44), reference px. */
export const CHART_VALUE_CLEAR = 4;
const heldGrow = (grow: number, f: number): number | undefined => (grow < f ? grow : undefined);
/** The least room between two hour labels of the chart at a larger text size (R44), reference px: about two of the spaces inside a label, so two hours still read as two. */
export const CHART_LABEL_CLEAR = 6;
/**
 * R44 (FOUND Dec 15, 2026, iPad and Desktop at f 1.3 on Wind and Humidity: every column carries its hour and a column is
 * 52 px wide, so "10 PM", "11 PM" and "12 AM" stood end to end with nothing between them): the text size the chart's hour
 * labels take, the largest at which the widest keeps `CHART_LABEL_CLEAR` to the next labelled column, never under 1.
 */
export function chartLabelGrow(columns: readonly ChartColumn[], chart: Pick<NonNullable<ReadingPlaces['chart']>, 'step' | 'labelled'>, layout: FrameLayout['layout'], f: number): number {
  const at = chart.labelled.filter((i) => columns[i]?.label !== undefined);
  if (at.length < 2) return f;
  const apart = Math.min(...at.slice(1).map((i, k) => i - at[k]!));
  return textSizeIn(Math.max(...at.map((i) => labelWide(columns[i]!.label!.text, layout))), chart.step * apart - CHART_LABEL_CLEAR, f);
}

/**
 * The text size factor a one-row line of a reading page is held at on a phone, or nothing where it stands at the
 * page's own. The line and the sentence do not wrap, and a phone's type does not narrow with its window, so at a
 * larger text size a long row ended past the window. FOUND Dec 15, 2026 on Sun at 320 x 640 at 1.3: "Golden light
 * until the sun goes down." was cut at the window's edge, 32.6 px past the right margin. `wide` is the row at the
 * factor 1 and `room` the width from the left margin to the right one, both reference px. The row keeps the largest
 * factor at which it ends on the right margin, never under 1 (`textSizeIn`); the other layouts are not held.
 */
export function rowGrow(wide: number, room: number, layout: FrameLayout['layout'], f: number): number | undefined {
  if (layout !== 'iphone') return undefined;
  return heldGrow(textSizeIn(wide, room, f), f);
}
const rowHeld = (grow: number | undefined): CSSProperties | undefined => (grow !== undefined ? ({ [TEXT_SIZE_VARIABLE]: grow } as CSSProperties) : undefined);

/** The parts of a reading page in the layout in view. */
export function readingParts({ frame, state, values }: ScreenProps, spec: ReadingSpec): ScreenPart[] {
  const places = placesOf(frame);
  const reference = frame.layout === 'desktop' || frame.layout === 'ipad' || frame.layout === 'iphone';
  const space = reference ? ('reference' as const) : ('frame' as const);
  // Short and Glance are written in px of the frame: the block starts at the margin.
  const left = reference ? places.left : frame.margin;
  const down = reference ? 0 : frame.layout === 'glance' ? frame.top : 0;
  const px = reference ? (n: number) => frame.px(n) : (n: number) => n;
  const at = (x: number, y: number) => ({ x, y: y + down, space, from: ['left', 'top'] as ['left', 'top'] });
  const bare = state.bare;
  const parts: ScreenPart[] = [];

  parts.push({
    name: 'title',
    title: true,
    at: at(left, places.top),
    // The box of its type, for the scene's shade (`block`, contract.ts): the word after the glyph, as high as the glyph's row.
    block: { x: places.glyph + places.glyphGap - places.glyph * (spec.glyphTrim ?? 0), width: labelWide(spec.label, frame.layout), height: places.glyph, limit: limitUnder(PAGE_LABEL_WHITE) },
    content: (
      <h1 className={`${styles.label} ${typeClass('label')}`} style={{ ...inkStyle({ white: PAGE_LABEL_WHITE }), paddingLeft: px(places.glyph + places.glyphGap - places.glyph * (spec.glyphTrim ?? 0)), height: px(places.glyph), lineHeight: `${px(places.glyph)}px` }} data-reading-label={spec.page}>
        {spec.label}
      </h1>
    ),
  });

  if (!bare && spec.reading !== undefined) {
    parts.push({
      name: 'own:reading',
      at: at(left, places.reading),
      // The large value's line: hung left by its hang, from a tenth of its size over its top to a tenth under its foot, and as wide as its words at its size at most.
      block: { x: -places.hang, y: -0.11 * roleSize('reading', frame.layout), width: places.hang + readingWide(spec.reading.text, frame.layout), height: 1.22 * roleSize('reading', frame.layout), limit: limitUnder('reading', splitUnit(spec.reading.text).unit !== '' ? 'reading.unit' : null) },
      content: <Reading text={spec.reading.text} hang={px(places.hang * hangShare(spec.reading.text))} />,
    });
  }
  if (frame.layout === 'glance') return parts;

  // A page whose reading is absent while its line stands (Sun where the sun does not rise or set: "No sunrise today.", fault row 506):
  // the line stands in the reading's place and what follows closes up by as much, so no empty line reads as a missing number.
  const closed = !bare && spec.reading === undefined && spec.line !== undefined ? places.line - places.reading : 0;

  const words = state.slot === 'line' && state.words.length > 0 ? state.words.join(' ') : bare ? undefined : spec.line;
  // R49: on a reading page the data note follows the line under the reading, after a raised dot.
  // R44 on a narrow phone: the line and the sentence are one row each, so each grows as far as its row holds it (`rowGrow`).
  const f = textSizeNow();
  const rowRoom = (reference ? frame.area.width / frame.s : frame.W) - 2 * left;
  const lineGrow = rowGrow(roleWide(`${words ?? ''}${state.note !== null ? `   ${state.note}` : ''}`, 'line', frame.layout), rowRoom, frame.layout, f);
  if (words !== undefined || state.note !== null) {
    parts.push({
      name: 'own:line',
      at: at(left, places.line - closed),
      block: { y: -1, width: roleWide(`${words ?? ''}${state.note !== null ? `   ${state.note}` : ''}`, 'line', frame.layout), height: roleHigh('line', frame.layout), limit: limitUnder(words !== undefined ? 'line' : null, state.note !== null ? 'body' : null) },
      content: (
        <p className={`${styles.row} ${typeClass('line')}`} style={rowHeld(lineGrow)} data-reading-line="" data-held-f={lineGrow !== undefined ? '' : undefined}>
          {words}
          {state.note !== null ? <StateNote note={state.note} after={words !== undefined} /> : null}
        </p>
      ),
    });
  }
  if (bare) return parts;

  if (spec.sentence !== undefined) {
    const sentenceGrow = rowGrow(roleWide(spec.sentence.text, 'sentence', frame.layout), rowRoom, frame.layout, f);
    parts.push({ name: 'own:sentence', at: at(left, places.sentence - closed), block: { width: roleWide(spec.sentence.text, 'sentence', frame.layout), height: roleHigh('sentence', frame.layout) }, content: <p className={`${styles.row} ${typeClass('sentence')}`} style={rowHeld(sentenceGrow)} data-reading-sentence="" data-held-f={sentenceGrow !== undefined ? '' : undefined}>{spec.sentence.text}</p> });
  }

  // A phone narrower than the reference frame (360 and 375 px wide, section 9) keeps the scale of 1,
  // so the three facts and the eight columns of the chart share the width it has.
  const room = reference ? frame.area.width / frame.s : frame.W;
  // The space the reference frame leaves at the right of the third fact is kept.
  const factsRight = frame.reference.width - left - FACTS_ACROSS * places.fact;
  const factWidth = frame.layout === 'iphone' ? Math.min(places.fact, (room - left - factsRight) / FACTS_ACROSS) : places.fact;

  // A fact with an absent value is left out and the facts after it close up.
  const shown = spec.facts.map((fact, i) => ({ fact, i, texts: fact.values.map((value) => value?.text ?? '') })).filter(({ fact }) => !fact.values.some((value) => value === undefined));
  const labels = shown.map(({ fact }) => labelWide(fact.label, frame.layout));
  const needs = shown.map(({ texts }, place) => Math.ceil(Math.max(labels[place]!, roleWide(texts.join(' '), 'value', frame.layout))));
  // Three even columns, or as the facts' widths and the text size need (`factSeats`).
  const phone = frame.layout === 'iphone';
  const sized = factSeats(needs, shown.map((_, place) => ({ x: left + factWidth * place, width: factWidth })), phone ? room - factsRight : left + FACTS_ACROSS * factWidth, f, phone, labels);
  shown.forEach(({ fact, i, texts }, place) => {
    const seat = sized.seats[place]!;
    parts.push({
      name: `fact:${i}`,
      at: at(seat.x, places.facts - closed),
      // A label's line over a value's line, the fact's own width, from 1 px over it (iPhone's label stands 1 px over the row).
      block: { y: -1, width: seat.width, height: 1 + roleHigh('label', frame.layout) + places.factGap + roleHigh('value', frame.layout), limit: limitUnder('label', 'value', factPieces(texts.join(' ')).some((piece) => piece.unit) ? 'unit' : null) },
      content: <Fact label={fact.label} texts={texts} width={px(seat.width)} gap={px(places.factGap)} grow={sized.grow} />,
    });
  });

  if (spec.chart !== undefined && places.chart !== null && (frame.layout !== 'short' || shortChartFits(frame))) {
    const columns = chartColumns(values, spec.chart);
    // One column is a chart too: a place outside the pressure grid, or a day whose forecast fields are missing, shows the
    // reading now alone (kit/spec/DATA.md 3.5 and 12.6; fault row 526: such a place had no chart at all).
    if (columns.length >= 1) {
      const chart = frame.layout === 'iphone' ? { ...places.chart, step: Math.min(places.chart.step, (room - 2 * places.chart.x) / CHART_COLUMNS) } : places.chart;
      parts.push({
        name: 'own:chart',
        at: { x: (reference ? 0 : left) + chart.x, y: chart.values, space, from: ['left', chart.from] },
        // The chart's own box (`HourChart`): its eight columns across, from its values down to under its hour labels.
        // Its inks: the first value and label lit, the other values the pictures' 86% (CHART_VALUE), the other labels the label's.
        // One column alone is the lit one, so its box carries the lit ink's row and no stricter one.
        block: { width: chart.step * columns.length, height: chart.labels - chart.values + CHART_LABEL_LINE, limit: columns.length > 1 ? limitUnder('label.lit', CHART_VALUE.white, 'label') : limitUnder('label.lit') },
        // R44 (FOUND live Dec 12, 2026, iPhone at f 1.3: Pressure's values ran into one another): the values grow as far as a column holds the widest with `CHART_VALUE_CLEAR` beside it.
        content: <HourChart columns={columns} places={chart} px={px} grow={heldGrow(textSizeIn(Math.max(...columns.map((column) => roleWide(column.value.text, 'secondLine', frame.layout))), chart.step - CHART_VALUE_CLEAR, f), f)} labelGrow={heldGrow(chartLabelGrow(columns, chart, frame.layout, f), f)} />,
      });
    }
  }
  return parts;
}
