// Numbers that must agree, as the screens draw them (kit/spec/SCREENS.md 7): the same characters on two
// screens. Each line of section 7 that names more than one screen is one test here, with its number in the
// title. A screen is drawn from the value source's own `Values` for the day, the type is read back out of the
// drawing, and the two readings are compared: no number is typed here but the showcase day's own examples.
// The lines run on the showcase day and on the recorded day. Where a line needs what only the app's own source
// gives (a typed query's results, the hour pressures of the day's fields, another place's Now), the source
// itself reads the day's folder from the disk (`sourced`).
import { existsSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parseAddress } from '../src/app/address';
import { isRainIcon } from '../src/data/codes';
import { screenValues, setValues } from '../src/data/load';
import { createSource } from '../src/data/source';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { screenIcons } from '../src/ui/screens/icons';
import { SCREENS } from '../src/ui/screens/registry';
import { chipWords, stormCity, type ChipKind, type ChipWords } from '../src/ui/screens/group3/chips';
import type { Layer } from '../src/ui/screens/group3/mapPlaces';
import { skyWord } from '../src/data/units';
import { diskSet, RECORDED, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const FRAMES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] } as const;
type Layout = keyof typeof FRAMES;
const PLACE = 'denver-co';

/** A screen as drawn: each part's pieces of type, in order. */
type Drawn = Map<string, string[]>;
const pieces = (part: ScreenPart): string[] =>
  renderToStaticMarkup(createElement(Fragment, null, part.content)).replace(/<[^>]+>/g, '\u0001').split('\u0001').map((t) => t.replace(/&#x27;/g, "'").replace(/&amp;/g, '&').trim()).filter((t) => t !== '');

const DAYS = [
  { name: 'the showcase day', folder: SHOWCASE, way: 'showcase' as const, showcase: true },
  { name: 'the recorded day', folder: RECORDED, way: 'recorded' as const, showcase: false },
];

describe.each(DAYS)('numbers that must agree on the screens (SCREENS 7), $name', ({ folder, way, showcase }) => {
  let values: Values;
  const get = (name: string): string | undefined => values.get(name as Parameters<Values['get']>[0])?.text;
  const never = () => undefined;
  const propsOf = (address: ReturnType<typeof parseAddress>, layout: Layout, given: Values, place: string): ScreenProps => {
    const [W, H] = FRAMES[layout];
    return {
      frame: frameLayout(W, H),
      address: { ...address, place, mode: 'capture' },
      nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '' },
      values: given,
      state: { name: null, words: [], slot: null, note: null, bare: false },
      time: { motionBars: 0, worldMinutes: 0 },
      reducedMotion: false,
    } as unknown as ScreenProps;
  };
  const drawnOf = (props: ScreenProps): Drawn => {
    const screen = (SCREENS as unknown as Record<string, ScreenDefinition>)[props.address.route]!;
    return new Map(screen.parts(props).map((part) => [part.name, pieces(part)]));
  };
  const draw = (hash: string, layout: Layout = 'desktop'): Drawn => drawnOf(propsOf(parseAddress(hash, CONFIG), layout, values, PLACE));
  /**
   * A screen drawn from the app's own source (`createSource`) reading the day's folder from the disk: the showcase
   * day as it ships, the recorded day by `recorded=<its folder>`. `path` is the address without its "#".
   */
  const sourced = async (path: string, place: string = PLACE, layout: Layout = 'desktop'): Promise<{ drawn: Drawn; props: ScreenProps; given: Values }> => {
    const json = async (file: string): Promise<unknown | null> => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null);
    const bytes = async (file: string): Promise<Uint8Array | null> => (existsSync(file) ? new Uint8Array(readFileSync(file)) : null);
    const places = (): Promise<unknown | null> => json('data/places/places.json');
    const query = `mode=capture&place=${place}${showcase ? '' : `&recorded=${basename(folder)}`}`;
    const address = parseAddress(`${path}${path.includes('?') ? '&' : '?'}${query}`, CONFIG);
    const source = createSource(CONFIG, address, { places, sameOrigin: json, sameOriginBytes: bytes, shippedBytes: bytes });
    await source.load(address);
    const at = Date.parse(CONFIG.showcase.moment);
    // Search asks for the place list at its first read; the rows are there at the next.
    source.values(address, at).count('result');
    await new Promise<void>((resolve) => queueMicrotask(resolve));
    await places();
    await Promise.resolve();
    const given = source.values(address, at) as unknown as Values;
    const props = propsOf(address, layout, given, place);
    return { drawn: drawnOf(props), props, given };
  };
  /** A part's pieces; the test fails by name when the screen does not draw it. */
  const of = (drawn: Drawn, name: string): string[] => {
    const found = drawn.get(name);
    if (!found) throw new Error(`no part "${name}" among ${[...drawn.keys()].join(', ')}`);
    return found;
  };
  /** The hours a screen shows, label to temperature ("9 PM" to "61°"). */
  const hours = (drawn: Drawn): Map<string, string> => {
    const out = new Map<string, string>();
    for (const [name, words] of drawn) {
      if (!/^hour:\d+$/.test(name)) continue;
      const temp = words.find((word) => /^-?\d+°$/.test(word));
      if (words[0] !== undefined && temp !== undefined) out.set(words[0], temp);
    }
    return out;
  };
  /** The days a screen shows: label, high, low. */
  const temps = (words: string[]): string[] => words.filter((word) => /^-?\d+°$/.test(word));
  /** The days a screen shows: the label, then the temperatures (high, low). */
  const days = (drawn: Drawn): string[][] => [...drawn].filter(([name]) => /^day:\d+$/.test(name)).map(([, words]) => [words[0]!, ...temps(words)]);

  beforeAll(async () => {
    values = screenValues(setValues(await diskSet(folder), way), PLACE) as unknown as Values;
  });

  it('1: the temperature now is the same characters on Now, at the NOW point of Tonight and in the place\'s cell on Places', () => {
    const temp = get('now.temp')!;
    expect(temp).toMatch(/^-?\d+°$/);
    if (showcase) expect(temp).toBe('64°');
    for (const layout of Object.keys(FRAMES) as Layout[]) {
      expect(of(draw('#/', layout), 'hero')[0]).toBe(temp);
      expect(of(draw('#/tonight', layout), 'hour:0')).toEqual(['NOW', temp]);
      expect(of(draw('#/places', layout), `cell:${PLACE}`)).toContain(temp);
    }
  });
  // ------------------------------------------------------------------ the Map's chips
  // The words of a chip are `chipWords`, the one function the Map draws its chips with. The source names a
  // city's own name from the values' commit `ce395db` on; a tree without it has no chip to read, and says so.
  const chip = (layer: Layer, id: string, kind: ChipKind = id === PLACE ? 'selected' : 'plain'): ChipWords => {
    const words = chipWords(layer, id, values, kind, id === stormCity(values));
    if (!words) throw new Error(`no chip for ${id}`);
    return words;
  };
  const named = (): boolean => values.get(`city[${PLACE}].name` as Parameters<Values['get']>[0]) !== undefined;
  const short = (name: string): string | undefined => values.get(name as Parameters<Values['get']>[0])?.short;

  it('1, 2, 3: the selected chip reads the temperature now on Rain and on Temperature, the condition as its Rain note, the feels-like in its Temperature note', (ctx) => {
    if (!named()) return ctx.skip();
    const temp = get('now.temp')!;
    expect(chip('rain', PLACE).value).toBe(temp);
    expect(chip('temperature', PLACE).value).toBe(temp);
    expect(of(draw('#/'), 'hero')[0]).toBe(temp);
    // 2: only the short form of row 25 may stand for the condition.
    expect([get('now.condition'), get('now.condition_short')]).toContain(chip('rain', PLACE).notes[0]);
    // 3: the same characters as Now's feels line.
    expect(chip('temperature', PLACE).notes).toEqual([`Feels like ${get('now.feels')!}`]);
    expect(of(draw('#/'), 'hero').join(' ')).toContain(`Feels like ${get('now.feels')!}`);
    if (showcase) expect([chip('rain', PLACE).notes, chip('temperature', PLACE).notes]).toEqual([['Light rain'], ['Feels like 62°']]);
  });

  it('9, 10: the selected chip on Wind reads the wind\'s speed and, where the wind gusts, its gust', (ctx) => {
    if (!named()) return ctx.skip();
    const words = chip('wind', PLACE);
    expect([words.value, words.unit]).toEqual([short('wind.speed'), 'mph']);
    expect(`${words.value} ${words.unit}`).toBe(get('wind.speed'));
    const gust = short('wind.gust');
    expect(words.notes).toEqual(gust === undefined ? [] : [`Gusts ${gust}`]);
    if (showcase) expect([words.value, words.notes]).toEqual(['9', ['Gusts 17']]);
  });

  it('29, 30: a city\'s temperature and wind on its chip are the characters of its cell on Places and of the source', (ctx) => {
    if (!named()) return ctx.skip();
    const places = draw('#/places');
    for (const id of values.ids('city')) {
      const temp = get(`city[${id}].temp`)!;
      expect(chip('rain', id).value, id).toBe(temp);
      expect(chip('temperature', id).value, id).toBe(temp);
      if (places.has(`cell:${id}`)) expect(of(places, `cell:${id}`), id).toContain(temp);
      const wind = chip('wind', id);
      // A calm chip (New York on the recorded day, read from Central Park's own list) has the word and no unit.
      expect(wind.unit === undefined ? wind.value : `${wind.value} ${wind.unit}`, id).toBe(get(`city[${id}].wind`));
    }
    if (showcase) expect(['seattle-wa', 'atlanta-ga', 'new-york-ny'].map((id) => [chip('rain', id).value, chip('wind', id).value])).toEqual([['63°', '6'], ['79°', '18'], ['75°', '9']]);
  });

  it.runIf(showcase)('31, 35: the storm chip reads the storm\'s gust on Wind and its end on Rain, the same as Storm', (ctx) => {
    if (!named()) return ctx.skip();
    const storm = draw('#/storm');
    const warned = stormCity(values)!;
    expect(warned).toBe('atlanta-ga');
    // 31: "Gusts 70", the number of the fact on Storm.
    expect(chip('wind', warned).notes).toEqual([`Gusts ${of(storm, 'fact:1')[1]!}`]);
    expect(chip('wind', warned).notes).toEqual(['Gusts 70']);
    // 35: the end in its short form, "11 PM EDT" for Storm's "Until 11:00 PM EDT".
    const until = of(storm, 'title').find((word) => word.startsWith('Until '))!;
    expect(until).toBe(`Until ${get('storm.untilTime')!}`);
    expect(chip('rain', warned, 'storm').notes[0]).toBe(`Thunderstorms until ${short('storm.untilTime')!}`);
    expect(chip('rain', warned, 'storm').notes).toEqual(['Thunderstorms until 11 PM EDT', 'Thunderstorms', 'Storms']);
  });

  it('37: a city\'s sky word is row 62\'s word for its cloud cover, and stands as the Cloud note beside that cover', (ctx) => {
    if (!named()) return ctx.skip();
    for (const id of values.ids('city')) {
      const cloud = values.get(`city[${id}].cloud` as Parameters<Values['get']>[0])!;
      const sky = get(`city[${id}].sky`)!;
      expect(sky, id).toBe(skyWord(cloud.raw as number));
      const words = chip('cloud', id);
      expect(words.value, id).toBe(cloud.text);
      expect(id === PLACE ? words.notes : [words.hover], id).toEqual([sky]);
    }
    if (showcase) expect([chip('cloud', PLACE).value, chip('cloud', PLACE).notes]).toEqual(['70%', ['Mostly cloudy']]);
  });

  // The same lines on the chips the Map draws, at the stage's points (`src/scenes/map/chips.ts`).
  it('1, 2, 3, 9, 10 (drawn): the place\'s chip on the Map, layer by layer', () => {
    expect(of(draw('#/map'), `chip:${PLACE}`).slice(1)).toEqual([get('now.temp')!, get('now.condition')!]);
    expect(of(draw('#/map?layer=temperature'), `chip:${PLACE}`).slice(1)).toEqual([get('now.temp')!, `Feels like ${get('now.feels')!}`]);
    const gust = short('wind.gust');
    expect(of(draw('#/map?layer=wind'), `chip:${PLACE}`).slice(1)).toEqual([short('wind.speed')!, 'mph', ...(gust === undefined ? [] : [`Gusts ${gust}`])]);
  });
  it('29, 30, 37 (drawn): every city\'s chip on the Map', () => {
    const [rain, wind, cloud] = [draw('#/map'), draw('#/map?layer=wind'), draw('#/map?layer=cloud')];
    const ids = values.ids('city').filter((id) => rain.has(`chip:${id}`));
    expect(ids.length).toBeGreaterThan(1);
    for (const id of ids) {
      expect(of(rain, `chip:${id}`)[1], id).toBe(get(`city[${id}].temp`));
      expect(of(wind, `chip:${id}`).slice(1, 3).join(' '), id).toBe(get(`city[${id}].wind`));
      expect(of(cloud, `chip:${id}`)[1], id).toBe(get(`city[${id}].cloud`));
    }
    expect(of(cloud, `chip:${PLACE}`)[2]).toBe(get(`city[${PLACE}].sky`));
  });
  it.runIf(showcase)('31, 35 (drawn): the storm chip on the Map', () => {
    expect(of(draw('#/map?layer=wind'), 'chip:atlanta-ga').slice(1)).toEqual(['18', 'mph', 'Gusts 70']);
    expect(['Thunderstorms until 11 PM EDT', 'Thunderstorms', 'Storms']).toContain(of(draw('#/map'), 'chip:atlanta-ga')[2]);
  });
  it('1, 29: the place\'s row in Search reads the temperature now, and a city\'s row in Search reads its temperature on the Map and on Places', async () => {
    // Search is drawn with the city's name typed (`/search?q=Denver`): its first row is the city, with the
    // temperature when the set holds that place's weather (SCREENS, screen 15: the row does not wait for it).
    const row = async (typed: string): Promise<string[]> => of((await sourced(`/search?q=${encodeURIComponent(typed)}`)).drawn, 'own:row:0');
    // 1: the place in view.
    const temp = get('now.temp')!;
    const own = await row(get('place.name') ?? 'Denver');
    expect(own[0]).toBe('Denver');
    expect(own[own.length - 1]).toBe(temp);
    expect(of(draw('#/'), 'hero')[0]).toBe(temp);
    if (showcase) expect(own).toEqual(['Denver', 'Colorado', '64°']);
    // 29: every city of the Map whose row carries a temperature.
    const rain = draw('#/map');
    const places = draw('#/places');
    const read: Record<string, string> = {};
    for (const id of values.ids('city')) {
      const name = get(`city[${id}].name`);
      if (id === PLACE || name === undefined) continue;
      const words = await row(name);
      const shown = words[words.length - 1]!;
      if (words[0] !== name || !/^-?\d+°$/.test(shown)) continue;
      expect(shown, `${name} in Search`).toBe(get(`city[${id}].temp`));
      if (rain.has(`chip:${id}`)) expect(of(rain, `chip:${id}`)[1], `${name} on the Map`).toBe(shown);
      if (places.has(`cell:${id}`)) expect(of(places, `cell:${id}`), `${name} on Places`).toContain(shown);
      read[name] = shown;
    }
    expect(Object.keys(read).length).toBeGreaterThanOrEqual(3);
    if (showcase) expect(read).toMatchObject({ Seattle: '63°', Atlanta: '79°', 'New York': '75°' });
  });

  it('2: the condition is the same on Now and in the cell on Places, allowing only its short form', () => {
    const long = get('now.condition')!;
    const allowed = [long, get('now.condition_short')].filter((word) => word !== undefined);
    if (showcase) expect(long).toBe('Light rain');
    for (const layout of Object.keys(FRAMES) as Layout[]) {
      expect(of(draw('#/', layout), 'hero')[1]).toBe(long);
      expect(of(draw('#/places', layout), `cell:${PLACE}`).some((word) => allowed.includes(word))).toBe(true);
    }
  });

  it('4: today\'s high and low are the same on Now\'s feels line, Now\'s week row, This week and the cell on Places', () => {
    // Late in a day the source may give the low alone: then the two rows show it alone and no line names a high.
    const [high, low] = [get('day[0].high'), get('day[0].low')];
    const given = [high, low].filter((word): word is string => word !== undefined);
    expect(given.length).toBeGreaterThan(0);
    if (showcase) expect([high, low]).toEqual(['84°', '57°']);
    const now = draw('#/');
    expect(temps(of(now, 'day:0'))).toEqual(given);
    expect(temps(of(draw('#/week'), 'day:0'))).toEqual(given);
    const feels = of(now, 'hero').join(' ');
    const cell = of(draw('#/places'), `cell:${PLACE}`).join(' ').replace(/\s+/g, ' ');
    if (high !== undefined && low !== undefined) {
      expect(feels).toContain(`High ${high} · Low ${low}`);
      expect(cell).toContain(`H ${high} L ${low}`);
    } else {
      expect(feels).not.toMatch(/High|Low/);
      expect(cell).not.toMatch(/\bH \b|\bL \b/);
    }
  });

  it('5: every later day\'s high and low are the same on Now\'s week row and on This week', () => {
    for (const layout of Object.keys(FRAMES) as Layout[]) {
      const [now, week] = [days(draw('#/', layout)), days(draw('#/week', layout))];
      expect(now).toHaveLength(7);
      expect(week).toEqual(now);
      for (const day of now.slice(1)) expect(day).toHaveLength(3);
    }
  });

  it('6: an hour shown on more than one of the hours list, the iPad ring, the iPhone ring and Tonight reads the same temperature on each', () => {
    const shown = [hours(draw('#/', 'desktop')), hours(draw('#/', 'ipad')), hours(draw('#/', 'iphone')), hours(draw('#/tonight', 'desktop')), hours(draw('#/tonight', 'iphone'))];
    const all = new Map<string, Set<string>>();
    let shared = 0;
    for (const one of shown) for (const [label, temp] of one) all.set(label, (all.get(label) ?? new Set()).add(temp));
    for (const [label, temps] of all) {
      expect([label, ...temps]).toHaveLength(2);
      if (shown.filter((one) => one.has(label)).length > 1) shared += 1;
    }
    expect(shared).toBeGreaterThanOrEqual(6);
    if (showcase) for (const [label, temp] of [['9 PM', '61°'], ['11 PM', '59°'], ['12 AM', '59°'], ['1 AM', '58°'], ['3 AM', '57°'], ['5 AM', '57°'], ['6 AM', '58°'], ['7 AM', '61°']]) expect([...all.get(label!)!]).toEqual([temp]);
  });

  it.runIf(showcase)('7: the chance of rain in the first hour on Now and today\'s on This week both read 40% on the showcase day', () => {
    expect(of(draw('#/'), 'hour:1')).toContain('40%');
    expect(of(draw('#/week'), 'day:0')).toContain('40%');
  });

  it('9, 10: the wind\'s speed and gust are the same on Now, on the Wind reading, in its fact and in column 1 of its chart', () => {
    const now = of(draw('#/'), 'reading:wind');
    const wind = draw('#/wind');
    const [number, unit] = of(wind, 'own:reading');
    expect(`${number} ${unit}`).toBe(get('wind.speed'));
    expect(now[1]!.split(' ').pop()).toBe(number);
    expect(now[2]).toBe(unit);
    expect(of(wind, 'own:chart')[0]).toBe(number);
    // The gust: where the source gives one it is the same on both; where it gives none neither names one.
    const fact = [...wind].find(([name, words]) => name.startsWith('fact:') && words[0] === 'GUSTS')?.[1];
    if (get('wind.gust') === undefined) {
      expect(fact).toBeUndefined();
      expect(now.join(' ')).not.toContain('Gusts');
    } else {
      const gust = fact![1]!;
      expect(`${gust} ${fact![2]}`).toBe(get('wind.gust'));
      expect(now.join(' ')).toContain(`Gusts ${gust}`);
      expect(Number(gust)).toBeGreaterThanOrEqual(Number(number));
    }
    if (showcase) expect([number, unit, fact?.[1]]).toEqual(['9', 'mph', '17']);
  });

  it('14, 15: the humidity and the dew point are the same on Now and on the Humidity page', () => {
    const now = of(draw('#/'), 'reading:humidity');
    const page = draw('#/humidity');
    expect(of(page, 'own:reading').join('')).toBe(get('hum.value'));
    expect(now.slice(1, 3).join('')).toBe(get('hum.value'));
    expect(of(page, 'own:chart')[0]).toBe(now[1]);
    const dew = get('hum.dew')!;
    expect(now.join(' ')).toContain(dew);
    expect([...page.values()].flat().join(' ')).toContain(dew);
    if (showcase) expect([get('hum.value'), dew]).toEqual(['71%', '54°']);
  });

  it('18: the pressure is the same on Now and on the Pressure reading, and in column 1 of its chart where the chart is drawn', () => {
    const now = of(draw('#/'), 'reading:pressure');
    const page = draw('#/pressure');
    expect(of(page, 'own:reading').join(' ')).toBe(get('pres.value'));
    expect(now.slice(1, 3).join(' ')).toBe(get('pres.value'));
    // The chart is drawn wherever the pressure now is held: all its columns when the source gives the hours'
    // pressures, and the NOW column alone when it gives no later hour (fault rows 526 and 537).
    expect(page.has('own:chart')).toBe(get('hour[0].pres') !== undefined);
    if (page.has('own:chart')) {
      expect(of(page, 'own:chart')[0]).toBe(now[1]);
      const columns = of(page, 'own:chart').filter((word) => /^\d+\.\d\d$/.test(word));
      if (get('hour[2].pres') === undefined) expect(columns).toHaveLength(1);
      else expect(columns.length).toBeGreaterThan(1);
    }
    if (showcase) expect(get('pres.value')).toBe('29.92 in');
  });
  it('18, 19: column 1 of the Pressure hour chart is the pressure now and column 7 less column 1 is the next 6 hours, on the day as it stands on disk', async () => {
    // The hour pressures of a day are on disk in its own map fields: the `pres` steps of `fields/forecast/`
    // (kit/spec/DATA.md 6.5, 10.5), which the app's source reads at the place. `tests/screens-reading.test.ts`
    // ("Pressure on %s with the hour pressures of the showcase day") holds the same eight columns from the
    // steps of DATA 10.5 typed out. A day recorded before the fields were published holds no `fields/` (DATA
    // 10.12): its chart is the NOW column alone (fault rows 526 and 537) and its "NEXT 6 HOURS" is not drawn,
    // and that is what stands here for it.
    const { drawn, given } = await sourced('/pressure');
    const held = existsSync(join(folder, 'fields', 'index.json'));
    expect(drawn.has('own:chart')).toBe(true);
    expect(given.get('pres.next6') !== undefined).toBe(held);
    if (showcase) expect(held).toBe(true);
    // 18, the reading itself, on every day.
    expect(of(drawn, 'own:reading').join(' ')).toBe(get('pres.value'));
    const columns = of(drawn, 'own:chart').filter((word) => /^\d+\.\d\d$/.test(word));
    expect(columns).toHaveLength(held ? 8 : 1);
    if (!held) {
      // 18 on the one column: it is the reading.
      expect(`${columns[0]} in`).toBe(get('pres.value'));
      return;
    }
    // 18: column 1, the reading and Now.
    expect(`${columns[0]} in`).toBe(get('pres.value'));
    expect(of(draw('#/'), 'reading:pressure')[1]).toBe(columns[0]);
    // 19: column 7 less column 1, to 0.01 in, is the fact's own characters.
    const next6 = given.get('pres.next6')!.text;
    const change = Math.round((Number(columns[6]) - Number(columns[0])) * 100) / 100;
    expect(next6).toBe(`${change < 0 ? '-' : '+'}${Math.abs(change).toFixed(2)} in`);
    expect(of(drawn, 'fact:0').slice(1).join(' ')).toBe(next6);
    if (showcase) expect([columns[0], columns[6], next6]).toEqual(['29.92', '29.97', '+0.05 in']);
  });

  it('21: the sun\'s next event reads the same time on Now, on the Sun reading and at its foot of the arch; the other event the same in the Sun fact and at the other foot', () => {
    const now = of(draw('#/'), 'reading:sun');
    const page = draw('#/sun');
    // Now's label is the page's title: SUNSET from sunrise to sunset, SUNRISE after it.
    expect(of(page, 'title')[0]).toBe(now[0]);
    const next = of(page, 'own:reading').join(' ');
    expect(now.slice(1, 3).join(' ')).toBe(next);
    const feet = [of(page, 'own:mark-rise').join(' '), of(page, 'own:mark-set').join(' ')];
    expect(feet).toContain(next);
    const other = of(page, 'fact:0').slice(1).join(' ');
    expect(feet).toContain(other);
    expect(other).not.toBe(next);
    if (showcase) expect([now[0], next, other, ...feet]).toEqual(['SUNSET', '8:30 PM', '5:32 AM', '5:32 AM', '8:30 PM']);
  });

  it('25, 27: the place\'s time is the same on Now, in the Map stamp and in the cell on Places; its date the same on Now and the Map', () => {
    const [time, date] = [get('place.time')!, get('place.date')!];
    expect(of(draw('#/'), 'place')[1]).toBe(`${date} · ${time}`);
    expect(of(draw('#/map'), 'headline')).toContain(`NOW · ${time}`);
    expect(of(draw('#/map'), 'place')).toContain(date);
    expect(of(draw('#/places'), `cell:${PLACE}`)[0]).toBe(time);
    if (showcase) expect([time, date]).toEqual(['7:42 PM', 'Thursday, June 18']);
  });
  it('26: each cell\'s local time on Places is the time now shifted by that place\'s zone', () => {
    // One instant, written in each place's own zone: Mountain for Denver and Nampa, Pacific an hour behind, Eastern two ahead.
    const SHIFT: Record<string, number> = { 'denver-co': 0, 'nampa-id': 0, 'seattle-wa': -60, 'atlanta-ga': 120, 'new-york-ny': 120 };
    const minutes = (text: string): number => {
      const [, hour, minute, half] = /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(text)!;
      return (Number(hour) % 12) * 60 + Number(minute) + (half === 'PM' ? 720 : 0);
    };
    const places = draw('#/places');
    const here = minutes(get('place.time')!);
    const ids = values.ids('place').filter((id) => id !== 'here');
    expect(ids).toEqual(Object.keys(SHIFT));
    for (const id of ids) {
      const own = values.of!(id)!;
      const time = own.get('place.time')!;
      expect(time.raw, id).toBe(values.get('place.time')!.raw);
      expect(of(places, `cell:${id}`)[0], id).toBe(time.text);
      expect((minutes(time.text) - here + 1440) % 1440, id).toBe((SHIFT[id]! + 1440) % 1440);
    }
    if (showcase) expect(ids.map((id) => of(places, `cell:${id}`)[0])).toEqual(['7:42 PM', '7:42 PM', '6:42 PM', '9:42 PM', '9:42 PM']);
  });

  it('1, 2, 29: a saved city\'s temperature and condition in its cell on Places are the characters the map reads for that city', () => {
    const places = draw('#/places');
    for (const id of values.ids('place').filter((one) => one !== 'here')) {
      const cell = of(places, `cell:${id}`);
      const temp = get(`city[${id}].temp`)!;
      expect(temp, id).toMatch(/^-?\d+°$/);
      expect(cell, id).toContain(temp);
      expect(values.of!(id)!.get('now.temp')!.text, id).toBe(temp);
      const own = values.of!(id)!;
      expect([own.get('now.condition')?.text, own.get('now.condition_short')?.text], id).toContain(cell[3]);
    }
    if (showcase) expect(['seattle-wa', 'atlanta-ga', 'new-york-ny'].map((id) => of(places, `cell:${id}`)[2])).toEqual(['63°', '79°', '75°']);
  });

  it.runIf(showcase)('28: the first hour on Now and the hour NOW stands in for on Tonight are both 8 PM at 7:42 PM', () => {
    expect(of(draw('#/'), 'hour:1')[0]).toBe('8 PM');
    // Tonight's NOW stands where 8 PM would: the next label is 9 PM on Desktop's two-hour step.
    expect(of(draw('#/tonight'), 'hour:0')[0]).toBe('NOW');
    expect(of(draw('#/tonight'), 'hour:2')[0]).toBe('9 PM');
  });

  it.runIf(showcase)('31 to 35: the storm\'s gust, way, hail, top and end are the same on Storm and in the Warning, facts and text', () => {
    const storm = draw('#/storm');
    const sheet = of(draw('#/warning'), 'own:sheet');
    const said = sheet.join('|');
    for (const fact of ['fact:0', 'fact:1', 'fact:2', 'fact:3']) expect(said).toContain(of(storm, fact).join('|'));
    // The end, on both.
    const until = of(storm, 'title').find((word) => word.startsWith('Until '))!;
    expect(until).toBe('Until 11:00 PM EDT');
    expect(sheet).toContain(until);
    // 31, 32, 33: the Warning's own sentences name the same numbers as the facts.
    expect(of(storm, 'fact:0').slice(1)).toEqual(['NE 25', 'mph']);
    expect(said).toContain('moving northeast at 25 mph');
    expect(of(storm, 'fact:1').slice(1)).toEqual(['70', 'mph']);
    expect(said).toContain('70 mph wind gusts');
    expect(of(storm, 'fact:2').slice(1)).toEqual(['1.00', 'in', 'Quarter size']);
    expect(said).toContain('quarter size hail');
    // 34: the top, in the fact and at the top mark of the rod.
    expect(of(storm, 'fact:3').slice(1)).toEqual(['50,000', 'ft']);
    expect(of(storm, 'own:rod-top')).toEqual(['50,000', 'ft']);
  });

  it.runIf(showcase)('39: the hour the rain ends is the same in Tonight\'s sentence and in Places\' line', () => {
    const tonight = of(draw('#/tonight'), 'headline').join(' ');
    const places = of(draw('#/places'), 'headline').join(' ');
    expect(tonight).toContain('Rain ends by 10 PM.');
    expect(places).toContain('Rain ends in Denver by 10 PM.');
  });
  it('39: an hour a sentence names as rain-free carries no rain icon in the hours list on Now', async (ctx) => {
    // The hour icons are `screenIcons`, the screen's own pure function the canvas draws them from. The sentences
    // that name an hour: Tonight's for the place in view ("Rain ends by 10 PM.") and Places' line for a city
    // ("Rain ends in Denver by 10 PM."). Each named place's Now is drawn from the app's source on the day's folder.
    const named: [string, string][] = [];
    const tonight = /Rain ends by (\d+ [AP]M)\./.exec((draw('#/tonight').get('headline') ?? []).join(' '));
    if (tonight) named.push([PLACE, tonight[1]!]);
    const places = /Rain ends in (.+?) by (\d+ [AP]M)\./.exec((draw('#/places').get('headline') ?? []).join(' '));
    const city = places ? values.ids('city').find((id) => get(`city[${id}].name`) === places[1]) : undefined;
    if (places && city !== undefined) named.push([city, places[2]!]);
    if (showcase) expect(named).toEqual([[PLACE, '10 PM'], [PLACE, '10 PM']]);
    let read = 0;
    for (const [place, hour] of named) {
      const { drawn, props } = await sourced('/', place);
      const part = [...drawn].find(([name, words]) => /^hour:\d+$/.test(name) && words[0] === hour)?.[0];
      // The hours list shows six hours; an hour past them has no icon on Now to read.
      if (part === undefined) continue;
      const icon = screenIcons(props).find((one) => one.id === `${part}:icon`);
      expect(icon, `${place} at ${hour}`).toBeDefined();
      expect(isRainIcon(icon!.code), `${place} at ${hour}: ${icon!.code}`).toBe(false);
      // SCREENS, screen 1, the hours list: "10 PM" I06, the clear night.
      if (showcase) expect(icon!.code).toBe('I06');
      read += 1;
    }
    if (showcase) expect(read).toBe(2);
    if (read === 0) ctx.skip(named.length === 0 ? 'no sentence of this day names an hour as rain-free' : 'the hour named is not among the six of the hours list');
  });
});
