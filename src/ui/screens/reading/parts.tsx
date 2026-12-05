// The one layout the five reading pages share (kit/spec/SCREENS.md, section
// 4): the label, the large reading, the line, the sentence, the facts and the
// hour chart. A page names what each slot holds; this file places it. The
// bottom row is the frame's and the instrument is the world's.

import type { ReactNode } from 'react';
import { copy } from '../../copy';
import { typeClass, unitClass } from '../../type';
import type { FrameLayout, ReadingPage, ScreenPart, ScreenProps, Value, ValueName, Values } from '../contract';
import { CHART_COLUMNS, READING_PLACES, SHORT_CHART_LEAST, type ReadingPlaces } from './places';
import styles from './reading.module.css';

/** The units a written value may end in; the unit is set smaller than its number. */
const UNITS = ['mph', 'mi', 'in', '%', 'AM', 'PM'] as const;

/**
 * The number and the unit of a value that is already written: "9 mph" is
 * "9" and "mph", "71%" is "71" and "%". Nothing is formatted: the two halves
 * are the characters of the text. A text with no unit comes back whole.
 */
export function splitUnit(text: string): { number: string; unit: string | null } {
  for (const unit of UNITS) {
    if (text.length > unit.length && text.endsWith(unit)) {
      const head = text.slice(0, -unit.length);
      const number = head.trimEnd();
      if (/[0-9]$/.test(number) && !number.includes(' ')) return { number, unit };
    }
  }
  return { number: text, unit: null };
}

/** A large value with its unit beside it. */
export function Reading({ text }: { text: string }): ReactNode {
  const { number, unit } = splitUnit(text);
  return (
    <div className={styles.reading} data-reading="">
      <span className={typeClass('reading')}>{number}</span>
      {unit !== null ? <span className={unitClass({ reading: true, percent: unit === '%' })}>{unit}</span> : null}
    </div>
  );
}

/** One or more written values in the value role, each unit set small. */
export function FactValue({ texts }: { texts: readonly string[] }): ReactNode {
  return (
    <div className={styles.factValue}>
      {texts.map((text, i) => {
        const { number, unit } = splitUnit(text);
        const small = unit !== null && unit !== 'AM' && unit !== 'PM';
        return (
          <span key={i} className={typeClass('value')}>
            {i > 0 ? ' ' : ''}
            {small ? number : text}
            {small ? <span className={unitClass({ percent: unit === '%' })}>{unit}</span> : null}
          </span>
        );
      })}
    </div>
  );
}

/** A small capitals label over a value. */
export function Fact({ label, texts, width }: { label: string; texts: readonly string[]; width: number }): ReactNode {
  return (
    <div className={styles.fact} style={{ width }} data-fact={label}>
      <span className={typeClass('label')}>{label}</span>
      <FactValue texts={texts} />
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

const DOT = 9;
const DOT_LIT = 11;

/** The hour chart. `px` turns reference px into frame px. */
export function HourChart({ columns, places, px }: { columns: readonly ChartColumn[]; places: NonNullable<ReadingPlaces['chart']>; px: (n: number) => number }): ReactNode {
  const heights = dotHeights(columns.map((column) => (typeof column.value.raw === 'number' ? column.value.raw : 0)));
  const width = px(places.step * CHART_COLUMNS);
  const height = px(places.labels - places.values + 16);
  const bandTop = px(places.band - places.values);
  const band = px(places.bandHeight);
  const points = heights.map((h, i) => ({ x: px(places.step * (i + 0.5)), y: bandTop + band * (1 - h) }));
  const first = points[0]!;
  const last = points[points.length - 1]!;
  const lead = px(places.step * 0.5);
  let path = `M ${(first.x - lead).toFixed(2)} ${first.y.toFixed(2)} L ${first.x.toFixed(2)} ${first.y.toFixed(2)}`;
  for (let i = 1; i < points.length; i += 1) {
    const a = points[i - 1]!;
    const b = points[i]!;
    const mid = (a.x + b.x) / 2;
    path += ` C ${mid.toFixed(2)} ${a.y.toFixed(2)} ${mid.toFixed(2)} ${b.y.toFixed(2)} ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
  }
  path += ` L ${(last.x + lead).toFixed(2)} ${last.y.toFixed(2)}`;
  return (
    <ol className={styles.chart} style={{ width, height }} aria-label={copy.readAloud.hours} data-chart="">
      <svg className={styles.curve} width={width} height={height} aria-hidden="true">
        <defs>
          <linearGradient id="reading-curve" gradientUnits="userSpaceOnUse" x1={first.x - lead} y1={0} x2={last.x + lead} y2={0}>
            <stop offset="0" stopColor="#ffc890" stopOpacity="0" />
            <stop offset="0.06" stopColor="#ffc890" stopOpacity="1" />
            <stop offset="0.45" stopColor="#dfe6f5" stopOpacity="1" />
            <stop offset="0.94" stopColor="#8ec5ff" stopOpacity="1" />
            <stop offset="1" stopColor="#8ec5ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={path} fill="none" stroke="url(#reading-curve)" strokeWidth={px(2)} strokeLinecap="round" />
      </svg>
      {columns.map((column, i) => {
        const lit = i === 0;
        const labelled = places.labelled.includes(i) && column.label !== undefined;
        const said = column.label !== undefined ? `${column.label.spoken}, ${column.value.spoken}` : column.value.spoken;
        const side = px(lit ? DOT_LIT : DOT);
        return (
          <li key={i} className={styles.column} style={{ left: px(places.step * i), width: px(places.step) }} aria-label={said} data-column={i}>
            <span className={`${styles.cell} ${styles.chartValue} ${lit ? styles.lit : ''} ${typeClass('line')}`} style={{ top: 0 }} aria-hidden="true" data-chart-value="">
              {column.value.text}
            </span>
            <span className={`${styles.dot} ${lit ? styles.lit : ''}`} style={{ left: '50%', top: points[i]!.y, width: side, height: side }} aria-hidden="true" data-dot="" />
            {labelled ? (
              <span className={`${styles.cell} ${typeClass('label', { lit })}`} style={{ top: px(places.labels - places.values) }} aria-hidden="true" data-chart-label="">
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
    content: (
      <h1 className={`${styles.label} ${typeClass('label')}`} style={{ paddingLeft: px(places.glyph + places.glyphGap), height: px(places.glyph), lineHeight: `${px(places.glyph)}px` }} data-reading-label={spec.page}>
        {spec.label}
      </h1>
    ),
  });

  if (!bare && spec.reading !== undefined) {
    parts.push({
      name: 'own:reading',
      at: at(left, places.reading),
      content: <Reading text={spec.reading.text} />,
    });
  }
  if (frame.layout === 'glance') return parts;

  const words = state.slot === 'line' && state.words.length > 0 ? state.words.join(' ') : bare ? undefined : spec.line;
  if (words !== undefined) {
    parts.push({ name: 'own:line', at: at(left, places.line), content: <p className={`${styles.row} ${typeClass('line')}`} data-reading-line="">{words}</p> });
  }
  if (bare) return parts;

  if (spec.sentence !== undefined) {
    parts.push({ name: 'own:sentence', at: at(left, places.sentence), content: <p className={`${styles.row} ${typeClass('sentence')}`} data-reading-sentence="">{spec.sentence.text}</p> });
  }

  // A fact with an absent value is left out and the facts after it close up.
  let place = 0;
  spec.facts.forEach((fact, i) => {
    if (fact.values.some((value) => value === undefined)) return;
    const texts = fact.values.map((value) => value!.text);
    parts.push({
      name: `fact:${i}`,
      at: at(left + places.fact * place, places.facts),
      content: <Fact label={fact.label} texts={texts} width={px(places.fact)} />,
    });
    place += 1;
  });

  if (spec.chart !== undefined && places.chart !== null && (frame.layout !== 'short' || frame.H >= SHORT_CHART_LEAST)) {
    const columns = chartColumns(values, spec.chart);
    if (columns.length >= 2) {
      const chart = places.chart;
      parts.push({
        name: 'own:chart',
        at: { x: (reference ? 0 : left) + chart.x, y: chart.values, space, from: ['left', chart.from] },
        content: <HourChart columns={columns} places={chart} px={px} />,
      });
    }
  }
  return parts;
}
