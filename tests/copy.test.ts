// The copy table against its one source: kit/spec/SCREENS.md, section 6, read
// from disk. Every phrase of the table is in the module character for
// character, and the module holds no phrase the table (or a file a row of the
// table names) does not.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from './helpers';
import { copy, joined, SEPARATOR } from '../src/ui/copy';

const screens = readFileSync(join(ROOT, 'kit/spec/SCREENS.md'), 'utf8');
const data = readFileSync(join(ROOT, 'kit/spec/DATA.md'), 'utf8');
const source = readFileSync(join(ROOT, 'src/ui/copy.ts'), 'utf8');

function section(text: string, from: RegExp, to: RegExp): string {
  const start = text.search(from);
  if (start < 0) throw new Error(`no section ${from}`);
  const rest = text.slice(start + 1);
  const end = rest.search(to);
  return text.slice(start, end < 0 ? undefined : start + 1 + end);
}

const section5 = section(screens, /^## 5\. /m, /^## 6\. /m);
const section6 = section(screens, /^## 6\. /m, /^## 7\. /m);
const credits = section(data, /^### 12\.4 /m, /^### 12\.5 /m);
const codes = section(data, /^### 4\.3 /m, /^### 4\.4 /m);

/** The cells of every table row whose first cell is a number or a `state=` name. */
function rows(text: string): string[][] {
  return text
    .split('\n')
    .filter((line) => line.startsWith('| ') && !line.startsWith('|---'))
    .map((line) => line.slice(1, -1).split('|').map((cell) => cell.trim()));
}
const quoted = (cell: string): string[] => [...cell.matchAll(/"([^"]+)"/g)].map((match) => match[1]!);

const table = rows(section6).filter((cells) => /^\d+$/.test(cells[0]!));
const row = (no: number): string[] => {
  const cells = table.find((found) => found[0] === String(no));
  if (!cells) throw new Error(`section 6 has no row ${no}`);
  return cells;
};

/** Every string the module holds, and every phrase its functions write from the table's own example values. */
function leaves(value: unknown, into: string[] = []): string[] {
  if (typeof value === 'string') into.push(value);
  else if (Array.isArray(value)) value.forEach((item) => leaves(item, into));
  else if (value && typeof value === 'object') Object.values(value).forEach((item) => leaves(item, into));
  return into;
}
const stored = leaves(copy);
const written = [
  ...Object.values(copy.tab).map((tab) => copy.backTo(tab)),
  copy.place.canonical('Denver', 'Colorado'),
  copy.place.short('Denver'),
  copy.dateLine.canonical('Thursday, June 18', '7:42 PM'),
  copy.dateLine.short('Thursday, June 18'),
  copy.dayModeSuffix(copy.dayMode.showcase),
  copy.dayModeSuffix(copy.dayMode.recorded),
  copy.feelsLike('62°'),
  copy.highLow.canonical('84°', '57°'),
  copy.highLow.short('84°', '57°'),
  copy.gusts.canonical('17 mph'),
  copy.gusts.short('17'),
  copy.dewPoint('54°'),
  copy.inTime('48 minutes'),
  copy.inTime('48 min'),
  copy.inTime('9 h 12 min'),
  copy.windFrom.canonical('west'),
  copy.windFrom.short('W'),
  copy.until.canonical('11:00 PM EDT'),
  copy.until.short('11 PM EDT'),
  copy.toward('Athens'),
  copy.dataNote.updated('6:12 PM'),
  copy.state.ended('11:00 PM EDT'),
  copy.note.rainbowIn('eastern'),
  // The composed lines of section 5.
  joined(copy.dataNote.noConnection, copy.dataNote.updated('6:12 PM')),
  copy.mapStamp(copy.stampLabel.updated, '7:20 PM'),
  copy.mapStamp(copy.stampLabel.forecast, 'THU 8 PM'),
  copy.mapStamp(copy.nowLabel, '7:42 PM'),
  joined(copy.until.canonical('11:00 PM EDT'), copy.dataNote.updated('9:20 PM EDT')),
];
const have = new Set([...stored, ...written]);

/**
 * Quoted examples in the table that are values written elsewhere, each with
 * the row that owns it. They are not copy and are not stored.
 */
const VALUES_NOT_COPY: Record<string, string> = {
  '14 h 58 min': 'row 51, a length of time, written by the units module',
  '17 mph': 'row 41, a speed, written by the units module',
  NE: 'row 42, a direction, written by the units module',
  Sunday: 'row 52, a weekday spelled out, written by the units module',
  'Storms over Atlanta.': 'row 68, a written sentence, composed by the data module',
};

describe('the copy table, kit/spec/SCREENS.md section 6', () => {
  it('reads the table from disk: rows 1 to 37, 40 to 53 and 60 to 68', () => {
    const numbers = table.map((cells) => Number(cells[0]));
    expect(numbers).toEqual([
      ...Array.from({ length: 37 }, (_, index) => index + 1),
      ...Array.from({ length: 14 }, (_, index) => index + 40),
      ...Array.from({ length: 9 }, (_, index) => index + 60),
    ]);
  });

  it('holds every phrase of rows 1 to 37, canonical and short, character for character', () => {
    const missing: string[] = [];
    for (let no = 1; no <= 37; no += 1) {
      const cells = row(no);
      // Cells 1 and 2 are the two forms; cells 3 and 4 say where, and quote the forms as drawn there.
      for (const cell of cells.slice(1)) {
        for (const phrase of quoted(cell)) {
          if (!have.has(phrase) && !(phrase in VALUES_NOT_COPY)) missing.push(`row ${no}: "${phrase}"`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it('holds the exact words of every state of section 5 (row 32)', () => {
    const states = rows(section5).filter((cells) => /^`[a-z-]+`$/.test(cells[0]!));
    expect(states.length).toBe(11);
    const missing = states.flatMap((cells) => quoted(cells[3]!).filter((phrase) => !have.has(phrase)).map((phrase) => `${cells[0]}: "${phrase}"`));
    expect(missing).toEqual([]);
  });

  it('holds the credit lines of kit/spec/DATA.md 12.4 word for word, in the table\'s order (row 37)', () => {
    const lines = rows(credits).slice(1).flatMap((cells) => quoted(cells[1]!));
    expect(lines.length).toBe(5);
    const held = [copy.credit.weatherService, copy.credit.spaceWeather, copy.credit.census, copy.credit.naturalEarth, copy.credit.astronomyEngine];
    expect(held).toEqual(lines);
    expect(Object.keys(copy.credit)).toEqual(['weatherService', 'spaceWeather', 'census', 'terrainTiles', 'naturalEarth', 'astronomyEngine']);
    expect(copy.credit.terrainTiles.length).toBe(11);
  });

  it('holds the unit words and signs of rows 40 to 53, and nothing else in `unit`', () => {
    const numbers = table.filter((cells) => Number(cells[0]) >= 40 && Number(cells[0]) <= 53).map((cells) => cells.join(' | ')).join('\n');
    for (const word of Object.values(copy.unit)) expect(numbers).toContain(word);
    for (const phrase of ['"9 mph"', '"71%"', '"29.92 in"', '"+0.05 in"', '"9 mi"', '"Under 1 mi"', '"50,000 ft"', '"7:42 PM"', '"5:32 AM"', '"In 48 minutes"', '"In 48 min"', '"14 h 58 min"', '"-4°"']) {
      expect(numbers).toContain(phrase);
    }
    expect(copy.unit.underOneMile).toBe(`Under 1 ${copy.unit.miles}`);
    expect(row(53)[2]).toBe(`"${SEPARATOR}"`);
    expect(copy.unit.separator).toBe(SEPARATOR);
    expect(copy.inTime(`48 ${copy.unit.minutes}`)).toBe('In 48 minutes');
    expect(copy.inTime(`48 ${copy.unit.min}`)).toBe('In 48 min');
    expect(copy.gusts.canonical(`17 ${copy.unit.speed}`)).toBe('Gusts 17 mph');
  });

  it('holds every word of the closed lists, rows 60 to 67, in the table\'s order', () => {
    const missing: string[] = [];
    for (let no = 60; no <= 67; no += 1) {
      for (const phrase of quoted(row(no)[2]!)) if (!have.has(phrase)) missing.push(`row ${no}: "${phrase}"`);
    }
    // Row 67 quotes the word every hail name ends with; it is not a phrase by itself.
    expect(missing).toEqual(['row 67: "size"']);
    for (const name of Object.values(copy.hailName)) expect(name.endsWith(' size')).toBe(true);
    // Row 60: each weather kind named in the row has its word.
    const kinds = [...row(60)[2]!.matchAll(/((?:`[a-z_]+`(?:, )?)+) "([^"]+)"/g)].flatMap((match) =>
      [...match[1]!.matchAll(/`([a-z_]+)`/g)].map((kind) => [kind[1]!, match[2]!] as const),
    );
    expect(kinds.length).toBe(25);
    expect(Object.fromEntries(kinds)).toEqual(copy.condition);
    expect(quoted(row(61)[2]!)).toEqual([...copy.note.rainbow, ...copy.note.stars, ...copy.note.full_moon, ...copy.note.northern_lights]);
    expect(quoted(row(62)[2]!)).toEqual(Object.values(copy.sky));
    expect(quoted(row(63)[2]!)).toEqual([...copy.windScale]);
    expect(quoted(row(64)[2]!)).toEqual(Object.values(copy.comfort));
    expect(quoted(row(65)[2]!)).toEqual(Object.values(copy.trend));
    expect(quoted(row(66)[2]!)).toEqual([...copy.moonPhase]);
  });

  it('holds the hail size names of kit/spec/DATA.md 8.3, each followed by "size" (row 67)', () => {
    const line = data.split('\n').find((found) => found.startsWith('- Hail size names'));
    expect(line).toBeDefined();
    const names = [...line!.matchAll(/\d\.\d\d ([A-Z][a-z ]+?)(?:;|\.)/g)].map((match) => `${match[1]} size`);
    expect(names.length).toBe(13);
    expect(Object.values(copy.hailName)).toEqual(['Pea size', ...names]);
    expect(line).toContain('"Pea size"');
  });

  it('holds the closed list of condition words of kit/spec/DATA.md 4.3 (row 60)', () => {
    const words = new Set(
      rows(codes)
        .filter((cells) => cells[0]!.startsWith('`'))
        .flatMap((cells) => cells[6]!.split(';'))
        .map((word) => word.replace(/\(.*\)/, '').replace(/, by intensity| when light/, '').trim()),
    );
    expect([...words].sort()).toEqual([...new Set(Object.values(copy.conditionWord))].sort());
    for (const word of Object.values(copy.condition)) expect(words.has(word)).toBe(true);
  });

  it('holds no phrase that the table, or a file a row of the table names, does not', () => {
    const terrain = new Set<string>(copy.credit.terrainTiles);
    const hail = new Set<string>(Object.values(copy.hailName));
    const units = new Set<string>(Object.values(copy.unit));
    const liveWords = new Set<string>(Object.values(copy.conditionWord));
    const strangers = [...have].filter((phrase) => {
      if (section6.includes(`"${phrase}"`) || section5.includes(`"${phrase}"`) || credits.includes(`"${phrase}"`)) return false;
      if (units.has(phrase)) return false; // checked against rows 40 to 53 above
      if (hail.has(phrase)) return false; // checked against DATA.md 8.3 above
      if (liveWords.has(phrase)) return false; // checked against DATA.md 4.3 above
      if (terrain.has(phrase)) return false; // the attribution text row 37 names; it is not in this repo
      return true;
    });
    // "Tornado Warning" is row 23's rule for Desktop and iPad Now applied to its second warning.
    expect(strangers).toEqual(['Tornado Warning']);
    expect(copy.warningOnNow.tornado.toUpperCase()).toBe(copy.warning.tornado);
    expect(copy.warningOnNow.severeThunderstorm.toUpperCase()).toBe(copy.warning.severeThunderstorm);
  });

  it('has no em dash and no exclamation point, in any phrase or anywhere in the file', () => {
    for (const phrase of have) expect(phrase).not.toMatch(/[\u2014!]/);
    expect(source).not.toContain('\u2014');
    expect(source.replace(/!==?/g, '')).not.toContain('!');
  });

  it('stores small labels as written, in capitals', () => {
    const labels = [
      copy.nowLabel,
      copy.todayLabel,
      ...copy.weekday,
      ...Object.values(copy.readingLabel),
      ...Object.values(copy.factLabel),
      ...Object.values(copy.pressureMark),
      copy.legend.rain.low,
      copy.legend.rain.high,
      copy.legend.temperature.low,
      copy.legend.temperature.high,
      ...Object.values(copy.stampLabel),
      ...Object.values(copy.warning),
      ...Object.values(copy.stormLabel),
      ...Object.values(copy.topGust),
      ...Object.values(copy.largestHail),
      ...Object.values(copy.warningLabel),
      copy.search.recent,
    ];
    for (const label of labels) {
      expect(label).toBe(label.toUpperCase());
      expect(section6).toContain(`"${label}"`);
    }
    // And every phrase the table writes in capitals is stored in capitals.
    const capitals = [...new Set(quoted(section6))].filter((phrase) => /^[A-Z][A-Z0-9 ]+$/.test(phrase) && !(phrase in VALUES_NOT_COPY));
    expect(capitals.filter((phrase) => !stored.includes(phrase))).toEqual([]);
  });

  it('writes United States units only', () => {
    expect(JSON.stringify([...have])).not.toMatch(/km|hPa|°C|\bmb\b|m\/s/);
  });
});
