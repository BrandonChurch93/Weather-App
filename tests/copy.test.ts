// The copy table against its one source: kit/spec/SCREENS.md, section 6, read
// from disk. Every phrase of the table is in the module character for
// character, and the module holds no phrase the table (or a file a row of the
// table names) does not.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from './helpers';
import { CONTROL_NAMES, controlName, copy, joined, SEPARATOR } from '../src/ui/copy';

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
/** Ruling D17: the groups that hold words section 6 does not list. They are checked in their own block below. */
const D17_GROUPS = ['title', 'screen', 'mapTitle', 'weekdayLong', 'month', 'compass', 'inOneMinute', 'inUnderAMinute', 'underAMinute', 'readAloud'] as const;
// The credits no row of DATA 12.4 holds: the two of ruling D17 and the state lines (the lead's ruling of Dec 5, 2026).
const D17_CREDITS = ['stars', 'moon', 'stateLines'] as const;
const ofTable = Object.fromEntries(
  Object.entries(copy)
    .filter(([name]) => !(D17_GROUPS as readonly string[]).includes(name))
    .map(([name, value]) => [name, name === 'credit' ? Object.fromEntries(Object.entries(value as object).filter(([key]) => !(D17_CREDITS as readonly string[]).includes(key))) : value]),
);
const stored = leaves(ofTable);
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
    expect(Object.keys(copy.credit)).toEqual(['weatherService', 'spaceWeather', 'census', 'terrainTiles', 'naturalEarth', 'astronomyEngine', 'stars', 'moon', 'stateLines']);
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
    // Row 64 and the word of cold air (the lead's D1680 of Dec 14, 2026: "Damp", ruled before the kit's row names it):
    // the table's words in the table's order, with or without that word in the row.
    const beside = (words: string[]): string[] => words.filter((word) => word !== copy.comfort.damp);
    expect(beside(Object.values(copy.comfort))).toEqual(beside(quoted(row(64)[2]!)));
    expect(copy.comfort.damp).toBe('Damp');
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
    // "Damp" is the word of cold air ruled in D1680; it is a stranger only until the kit's row 64 names it.
    expect(strangers.filter((phrase) => phrase !== copy.comfort.damp)).toEqual(['Tornado Warning']);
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

describe('the words section 6 does not list (ruling D17)', () => {
  const assets = readFileSync(join(ROOT, 'kit/06-ASSETS.md'), 'utf8');
  const section4 = section(screens, /^## 4\. /m, /^## 5\. /m);
  const section9 = section(screens, /^## 9\. /m, /^## 10\. /m);
  const aloud = copy.readAloud;
  /** Every name of section 9, written by the module from the kit's own showcase values. */
  const names = [
    aloud.showcase(copy.condition.rainbow, 'Denver'),
    aloud.hero('64', copy.condition.rainbow, '62', '84', '57'),
    aloud.windReading('9', copy.compass.word[12]!, '17'),
    aloud.hours,
    aloud.hour('8 PM', copy.condition.rain, '40', '62'),
    aloud.ringAtRest('7:42 PM'),
    aloud.ringTurned('11 PM'),
    aloud.returnToNow,
    aloud.week,
    aloud.day(copy.weekdayLong[5]!, copy.condition.sunny, '86', '58'),
    aloud.ribbon('64', '57', '3 AM'),
    aloud.windInstrument(copy.compass.word[12]!, '9'),
    aloud.humidityInstrument('71'),
    aloud.pressureInstrument('29.92', copy.trend.steady),
    aloud.sunInstrument('sunset', '8:30 PM', `48 ${copy.unit.minutes}`),
    aloud.moonInstrument(copy.moonPhase[1]!, '21'),
    aloud.map(copy.mapTitle.wide, copy.layer.rain),
    aloud.chip('Seattle', '63', copy.condition.fog),
    aloud.stormCell(aloud.warning.severeThunderstorm, 'Atlanta', '11 PM', aloud.zone.eastern),
    aloud.layerRow,
    aloud.selected(copy.layer.rain),
    aloud.timeBar,
    aloud.timeBarNow,
    aloud.timeBarAt(copy.weekdayLong[5]!, '2 AM'),
    aloud.play,
    aloud.pause,
    aloud.stormSculpture('50,000', copy.compass.word[2]!, '25'),
    aloud.warning.severeThunderstorm,
    copy.searchField,
    aloud.dome('Denver', true, '64', copy.condition.rainbow, '7:42 PM'),
    aloud.sourcesLink,
    copy.sources,
    aloud.nowShowing('Atlanta'),
    aloud.warningFor(aloud.warning.severeThunderstorm, 'Atlanta'),
    `64 ${aloud.degrees}`,
    `9 ${aloud.milesPerHour}`,
    `29.92 ${aloud.inchesOfMercury}`,
    `71 ${aloud.percent}`,
    `11 PM ${aloud.zone.eastern}`,
    `9 ${aloud.miles}`,
    aloud.underOneMile,
  ];
  const all = [
    ...leaves(Object.fromEntries(D17_GROUPS.map((name) => [name, copy[name]]))),
    ...D17_CREDITS.map((name) => copy.credit[name]),
    ...names,
    copy.issued('9:38 PM EDT'),
    copy.warningFoot('National Weather Service Peachtree City GA', '9:38 PM EDT'),
    ...Object.values(copy.layer).map((layer) => copy.mapScreen(layer)),
    aloud.opens(copy.screen.storm),
    aloud.reading(copy.page.humidity, `71 ${aloud.percent}`),
    aloud.map(copy.mapTitle.region.california, copy.layer.rain, false),
    aloud.dome('Seattle', false, '63', copy.condition.fog, '6:42 PM'),
    ...Object.values(CONTROL_NAMES),
  ];

  it('holds the titles and the screen names of section 4, and the map titles of R22', () => {
    expect(section4).toContain('| Title | "Tonight" |');
    expect(section4).toContain('| Title | "This week" |');
    expect(section4).toContain(`the title reads "${copy.title.tonight}" when h0 is from 4 PM to 3 AM and "${copy.title.today}" when`);
    const headings = [...section4.matchAll(/^### Screen (\d+)\. (.+)$/gm)].map((match) => match[2]!);
    expect(headings.length).toBe(16);
    const mine = [
      copy.screen.now, copy.screen.tonight, copy.screen.thisWeek, copy.screen.wind, copy.screen.humidity, copy.screen.pressure, copy.screen.sun, copy.screen.moon,
      ...Object.values(copy.layer).map((layer) => copy.mapScreen(layer)),
      copy.screen.storm, copy.screen.warning, copy.screen.search, copy.screen.places,
    ];
    expect(mine).toEqual(headings);
    const r22 = section4.split('\n').find((line) => line.startsWith('- R22:'))!;
    expect(quoted(r22)).toEqual([copy.mapTitle.wide, ...Object.values(copy.mapTitle.region)]);
    expect(Object.values(copy.mapTitle.region).length).toBe(11);
  });

  it('writes every name read aloud of section 9 character for character', () => {
    const table = rows(section9).filter((cells) => cells.length === 3 && cells[0] !== 'Part');
    expect(table.length).toBe(26);
    const said = new Set(names);
    const listed = [...table.flatMap((cells) => quoted(cells[2]!)), ...quoted(section9.split('\n').find((line) => line.startsWith('A screen reader hears'))!), ...quoted(section9.split('\n').find((line) => line.startsWith('- A change of the place'))!)];
    // "Sources" in the first cell of its row is the word on Places; "Under 1 mi" is the short form being read.
    const missing = listed.filter((name) => !said.has(name) && name !== copy.unit.underOneMile);
    expect(missing).toEqual([]);
    expect(listed.length).toBeGreaterThanOrEqual(40);
  });

  it('holds the foot line of the Warning sheet, the credits of kit/06-ASSETS.md and the singular', () => {
    expect(section4).toContain(`"${copy.warningFoot('National Weather Service Peachtree City GA', '9:38 PM EDT')}"`);
    expect(assets).toContain(`"${copy.credit.stars}"`);
    expect(assets).toContain(`credit "${copy.credit.moon}"`);
    expect(copy.credit.stateLines).toBe('State lines: U.S. Census Bureau.');
    expect(copy.inOneMinute).toBe('In 1 minute');
    expect(copy.inTime(`48 ${copy.unit.minutes}`).replace('48 minutes', '1 minute')).toBe(copy.inOneMinute);
  });

  it('names every control aloud: by its visible word, or "Clear" and "Close" (decision D27)', () => {
    const interfaceSheet = readFileSync(join(ROOT, 'kit/sheets/interface.md'), 'utf8');
    expect(interfaceSheet).toContain('| O12 | Names read aloud');
    expect(controlName('clear')).toBe('Clear');
    expect(controlName('close')).toBe('Close');
    expect(controlName('tab.map')).toBe(copy.tab.map);
    expect(copy.backTo(copy.tab.now)).toContain(controlName('back.now'));
    expect(controlName('back.now')).not.toContain('\u2039');
    expect([controlName('cancel'), controlName('add'), controlName('edit')]).toEqual(['Cancel', 'Add', 'Edit']);
    for (const name of Object.values(CONTROL_NAMES)) expect(name).toMatch(/^[A-Z][a-z]+$/);
    expect(Object.keys(CONTROL_NAMES).length).toBe(13);
  });

  it('holds the weekdays, the months and the sixteen compass points in order', () => {
    expect(copy.weekdayLong.map((day) => day.slice(0, 3).toUpperCase())).toEqual([...copy.weekday]);
    expect(copy.weekdayLong.length).toBe(7);
    expect(copy.month.length).toBe(12);
    const english = (options: Intl.DateTimeFormatOptions, date: Date): string => new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(date);
    copy.weekdayLong.forEach((day, index) => expect(day).toBe(english({ weekday: 'long' }, new Date(Date.UTC(2026, 5, 14 + index)))));
    copy.month.forEach((month, index) => expect(month).toBe(english({ month: 'long' }, new Date(Date.UTC(2026, index, 15)))));
    // The kit's own examples: "Thursday, June 18", "June 29", "Sunday".
    expect(`${copy.weekdayLong[4]}, ${copy.month[5]} 18`).toBe('Thursday, June 18');
    expect(section6).toContain('"Thursday, June 18"');
    expect(copy.compass.short.length).toBe(16);
    expect(copy.compass.word.length).toBe(16);
    expect(new Set(copy.compass.short).size).toBe(16);
    copy.compass.word.forEach((word, index) => {
      const initials = word.split('-').map((part) => part.replace(/(north|south)(east|west)/, (_, a: string, b: string) => `${a[0]}${b[0]}`).replace(/^(north|south|east|west)$/, (a) => a[0]!)).join('').toUpperCase();
      expect(initials).toBe(copy.compass.short[index]);
    });
    expect([copy.compass.short[0], copy.compass.short[4], copy.compass.short[8], copy.compass.short[12]]).toEqual(Object.values(copy.windMark));
    expect(copy.windFrom.canonical(copy.compass.word[12]!)).toBe('From the west');
    expect(copy.compass.short[2]).toBe('NE');
  });

  it('has no em dash, no exclamation point, United States units only, and names no maker', () => {
    for (const phrase of all) {
      expect(phrase).not.toMatch(/[\u2014!]/);
      expect(phrase).not.toMatch(/\bkm\b|kilomet|hPa|°C|Celsius|\bmb\b|m\/s|millimet|\bmm\b/);
      expect(phrase).not.toMatch(/perplexity|\bAI\b|\bagent|claude|anthropic|openai|\bGPT|language model|chatbot|built by|made by|made with/i);
    }
    expect(source).not.toMatch(/perplexity|claude|anthropic|openai/i);
  });
});

describe('the page dots of Places (decision D66)', () => {
  it('are read aloud by the page in view and the count of pages', () => {
    expect(copy.readAloud.pageOf(1, 2)).toBe('Page 1 of 2');
    expect(copy.readAloud.pageOf(2, 2)).toBe('Page 2 of 2');
  });

  it('and the two controls with no visible word keep their names (decision D27)', () => {
    expect(controlName('clear')).toBe('Clear');
    expect(controlName('close')).toBe('Close');
  });
});

describe('no string of the copy file is typed in a second place (SCREENS 7, line 40), in the screens and the type', () => {
  // The reach is the screens' own ground: `src/ui/screens` and `src/ui/type`. A quoted string there that equals a
  // unit or sign of the copy file, or a phrase of it (a string with a capital or a space), is a second place.
  // Names that only look like a word (a part named `north`, a region named `southwest`, a CSS length) are not type.
  const strings = new Map<string, string>();
  const walk = (value: unknown, path: string): void => {
    if (typeof value === 'string') strings.set(value, path);
    else if (Array.isArray(value)) value.forEach((one, i) => walk(one, `${path}[${i}]`));
    else if (value !== null && typeof value === 'object') for (const [key, one] of Object.entries(value)) walk(one, `${path}.${key}`);
  };
  walk(copy, 'copy');
  const units = new Set<string>((Object.values(copy.unit) as string[]).filter((one) => one !== copy.unit.minus && one !== copy.unit.plus));
  const files = (folder: string): string[] =>
    readdirSync(join(ROOT, folder)).flatMap((name) => {
      const path = `${folder}/${name}`;
      return statSync(join(ROOT, path)).isDirectory() ? files(path) : /\.tsx?$/.test(name) ? [path] : [];
    });
  const typedAgain = (text: string): string[] => {
    const found: string[] = [];
    text.split('\n').forEach((line, i) => {
      if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;
      const code = line.replace(/`[^`]*`/g, '``').replace(/\s\/\/ .*$/, '');
      for (const match of code.matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"|>([^<>{}]+)</g)) {
        const literal = (match[1] ?? match[2] ?? match[3] ?? '').trim();
        if (literal === '' || !strings.has(literal)) continue;
        if (units.has(literal) || /[A-Z ]/.test(literal)) found.push(`${i + 1}: "${literal}" is ${strings.get(literal)}`);
      }
    });
    return found;
  };

  it('finds a unit, a sign and a phrase typed again, and passes over a name and a CSS length', () => {
    expect(typedAgain(`const a = ['mph', 'PM'];\nconst b = x === '%';\nconst c = <span>Use my location</span>;\nconst d = 'Sources';`)).toHaveLength(5);
    expect(typedAgain(`const side = 'north';\nconst width = '100%';\n// "PM" in a comment\nconst key = \`\${a} PM\`;`)).toEqual([]);
  });

  it('holds for every file of the screens and the type', () => {
    const hits = [...files('src/ui/screens'), ...files('src/ui/type')].flatMap((file) => typedAgain(readFileSync(join(ROOT, file), 'utf8')).map((hit) => `${file}:${hit}`));
    expect(hits).toEqual([]);
  });
});
