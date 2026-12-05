// Now on Desktop (and on iPad through `wide`): numbers are px of the reference frame.
import type { CSSProperties } from 'react';
import { copy } from '../../copy';
import type { Place, ScreenPart, ScreenProps, Value, ValueName } from '../contract';
import { DayColumn } from '../shared/DayColumn';
import { Box, Put, T, WithUnit } from '../shared/Type';
import { bare, numberOf, present, sentences, shortMinutes } from '../shared/words';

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
      third: until ? shortMinutes(until.text) : undefined,
      spoken: copy.readAloud.reading(copy.page.sun, time.spoken),
    });
  }
  return out;
}

/** The place block: the place over the date line. It carries the screen's title. */
export function placePart(props: ScreenProps, at: Place, form: 'canonical' | 'short', lineY: number): ScreenPart[] {
  const { frame, values, address } = props;
  const name = values.get('place.name');
  if (!name) return [];
  const state = values.get('place.state');
  const date = values.get('place.date');
  const time = values.get('place.time');
  const place = form === 'canonical' && state ? copy.place.canonical(name.text, state.text) : copy.place.short(name.text);
  let line = date ? (form === 'canonical' && time ? copy.dateLine.canonical(date.text, time.text) : copy.dateLine.short(date.text)) : '';
  if (line !== '' && values.mode === 'showcase' && address.mode !== 'capture') line += copy.dayModeSuffix(values.recorded ? copy.dayMode.recorded : copy.dayMode.showcase);
  return [
    {
      name: 'place',
      at,
      title: true,
      content: (
        <Box>
          <Put frame={frame} y={0}><T role="title" heading>{place}</T></Put>
          {line !== '' ? <Put frame={frame} y={lineY}><T role="body">{line}</T></Put> : null}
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
  note?: number;
  /** How far the numeral's box stands left of the block's edge, so the figure's own edge is on it. */
  inset?: number;
  /** The numeral's size over the role's, on a short phone. */
  fit?: number;
}

/** The hero block: the temperature, the condition, the feels line and, where the layout has it, the note with its bar. */
export function heroPart(props: ScreenProps, at: Place, rows: HeroRows, feelsForm: 'canonical' | 'short' = 'canonical', title = false): ScreenPart[] {
  const { frame, values } = props;
  const temp = values.get('now.temp');
  if (!temp) return [];
  const condition = values.get('now.condition');
  const feels = values.get('now.feels');
  const high = values.get('day[0].high');
  const low = values.get('day[0].low');
  const note = rows.note === undefined ? undefined : values.get('now.note');
  const feelsLine = present(feels ? copy.feelsLike(feels.text) : null, high && low ? copy.highLow[feelsForm](high.text, low.text) : null);
  const lines = note ? sentences(note.text).slice(0, 2) : [];
  return [
    {
      name: 'hero',
      at,
      title: title || undefined,
      spoken: condition && feels && high && low ? copy.readAloud.hero(bare(temp.text), condition.text, bare(feels.text), bare(high.text), bare(low.text)) : undefined,
      content: (
        <Box>
          <Put frame={frame} x={-(rows.inset ?? 0)} y={rows.numeral}><T role="heroNumeral" heading={title} style={rows.fit ? ({ '--hero-fit': rows.fit } as CSSProperties) : undefined}>{temp.text}</T></Put>
          {condition ? <Put frame={frame} y={rows.condition}><T role="condition">{condition.text}</T></Put> : null}
          {feelsLine !== '' && rows.feels !== undefined ? <Put frame={frame} y={rows.feels}><T role="body">{feelsLine}</T></Put> : null}
          {lines.length > 0 && rows.note !== undefined ? (
            <>
              <Put frame={frame} y={rows.note}>
                <span data-bar="" style={{ display: 'block', width: frame.px(3), height: frame.px(40), borderRadius: frame.px(1.5), background: 'linear-gradient(#ff8a5c, #ffd36b, #7fe0a6, #6aa8ff, #b48cff)' }} />
              </Put>
              {lines.map((text, i) => (
                <Put key={text} frame={frame} x={15} y={rows.note! + 3 + i * 22}><T role="sentence" style={{ maxWidth: frame.px(330) }}>{text}</T></Put>
              ))}
            </>
          ) : null}
        </Box>
      ),
    },
  ];
}

const HOURS = { x: 1058, y: 150, width: 300, step: 36, rows: 6, dotCool: 160, dotWarm: 231 };

/** The six hours of the list: each row a part, and one control over the whole list that opens Tonight. */
export function hoursList(props: ScreenProps): ScreenPart[] {
  const { frame, values, nav } = props;
  const rows: { k: number; label: Value; temp: Value; pop?: Value }[] = [];
  for (let k = 1; k <= HOURS.rows && k < values.count('hour'); k += 1) {
    const label = values.get(`hour[${k}].label`);
    const temp = values.get(`hour[${k}].temp`);
    if (label && temp) rows.push({ k, label, temp, pop: values.get(`hour[${k}].pop`) });
  }
  if (rows.length === 0) return [];
  const raws = rows.map((row) => (typeof row.temp.raw === 'number' ? row.temp.raw : null));
  const known = raws.filter((n): n is number => n !== null);
  const cool = Math.min(...known);
  const warm = Math.max(...known);
  const out: ScreenPart[] = rows.map((row, i) => {
    const raw = raws[i];
    const dot = raw === null ? null : HOURS.dotCool + (warm === cool ? 0.5 : (raw - cool) / (warm - cool)) * (HOURS.dotWarm - HOURS.dotCool);
    return {
      name: `hour:${row.k}` as const,
      group: 'hours' as const,
      at: { x: HOURS.x, y: HOURS.y + i * HOURS.step, width: HOURS.width, height: HOURS.step },
      content: (
        <Box fill>
          <Put frame={frame} x={0} y={12}><T role="label" lit={i === 0}>{row.label.text}</T></Put>
          {row.pop ? <Put frame={frame} x={100} y={11}><T role="chanceOfRain">{row.pop.text}</T></Put> : null}
          {dot !== null ? (
            <Put frame={frame} x={dot} y={18} align="centre">
              <span data-dot="" style={{ display: 'block', width: frame.px(i === 0 ? 8 : 6), height: frame.px(i === 0 ? 8 : 6), marginTop: frame.px(i === 0 ? -4 : -3), borderRadius: '50%', background: i === 0 ? 'rgb(255 244 214)' : 'rgb(255 255 255 / 0.9)', boxShadow: i === 0 ? `0 0 ${frame.px(8)}px rgb(255 214 140 / 0.9)` : undefined }} />
            </Put>
          ) : null}
          <Put frame={frame} x={HOURS.width} y={9.5} align="right"><T role="value" style={{ fontWeight: 500 }}>{row.temp.text}</T></Put>
          <span data-hairline="" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 1, background: 'rgb(255 255 255 / 0.12)' }} />
        </Box>
      ),
    };
  });
  out.push({
    name: 'own:hours',
    at: { x: HOURS.x, y: HOURS.y, width: HOURS.width, height: rows.length * HOURS.step },
    press: () => nav.go('tonight'),
    spoken: `${copy.readAloud.hours}. ${copy.readAloud.opens(copy.screen.tonight)}`,
    content: <Box fill />,
  });
  return out;
}

const READING_AT: Record<ReadingName, [number, number]> = { wind: [1058, 394], humidity: [1208, 394], pressure: [1058, 460], sun: [1208, 460] };

/** The four readings, two by two; the glyph is the world's and stands in the first 40 px. */
export function readingsGrid(props: ScreenProps): ScreenPart[] {
  const { frame, nav } = props;
  return readings(props).map((r) => ({
    name: `reading:${r.name}` as const,
    at: { x: READING_AT[r.name][0], y: READING_AT[r.name][1], width: 140, height: 56 },
    press: () => nav.go(r.name),
    spoken: r.spoken,
    content: (
      <Box fill>
        <Put frame={frame} x={40} y={2}><T role="label">{r.label}</T></Put>
        <Put frame={frame} x={40} y={18.5}><WithUnit text={r.value.text} before={r.before} /></Put>
        {r.third ? <Put frame={frame} x={40} y={41.5}><T role="secondLine">{r.third}</T></Put> : null}
      </Box>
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
}

/** The week's labels: one control a day, each opening This week. */
export function weekRow(props: ScreenProps, row: WeekRow): ScreenPart[] {
  const { frame, values, nav } = props;
  const out: ScreenPart[] = [];
  for (let d = 0; d < 7 && d < values.count('day'); d += 1) {
    const name = values.get(`day[${d}].name`);
    if (!name) continue;
    const high = values.get(`day[${d}].high`);
    const low = values.get(`day[${d}].low`);
    const icon = values.get(`day[${d}].icon`);
    out.push({
      name: `day:${d}`,
      group: 'days',
      at: { x: row.first + d * row.step - row.width / 2, y: row.y, width: row.width, height: row.height, space: row.inFrame ? 'frame' : 'reference' },
      press: () => nav.go('week'),
      spoken: high && low && icon ? `${copy.readAloud.day(name.spoken, icon.spoken, bare(high.text), bare(low.text))}. ${copy.readAloud.opens(copy.screen.thisWeek)}` : `${name.spoken}. ${copy.readAloud.opens(copy.screen.thisWeek)}`,
      content: <DayColumn frame={frame} name={name} high={high} low={low} lit={d === 0} width={row.inFrame ? row.width / frame.s : row.width} form={row.form} rows={row.rows} />,
    });
  }
  return out;
}

export function desktopParts(props: ScreenProps): ScreenPart[] {
  return [
    ...placePart(props, { x: 50, y: 47 }, 'canonical', 31),
    ...heroPart(props, { x: 50, y: 150 }, { numeral: -17, condition: 168, feels: 208, note: 251, inset: 13 }),
    ...hoursList(props),
    ...readingsGrid(props),
    ...weekRow(props, { first: 212, step: 163.9, y: 696, width: 120, height: 48, form: 'line', rows: [6, 24.5, 0] }),
  ];
}
