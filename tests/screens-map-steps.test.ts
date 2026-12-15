// The Map's chips at a step other than 0 and the storm's own chip (kit/spec/SCREENS.md section 4: "each chip shows
// its forecast value for that step or no value"; kit/spec/DATA.md 7.6). The values hand a city's fields by the step;
// the screen writes what it is handed, drops the note that is of now alone, and gives the storm's words to the
// chip of the city the values name for the storm.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { screenValues, setValues, stormTownOf } from '../src/data/load';
import { parseAlerts } from '../src/data/parse';
import { parsePlaces, stormPlace } from '../src/data/places';
import { sortStorms, stormPosition } from '../src/data/storm';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenPart, ScreenProps, Value, Values } from '../src/ui/screens/contract';
import { chipWords, stormCityNamed } from '../src/ui/screens/group3/chips';
import { stampWords, stepLabels, stepSpoken } from '../src/ui/screens/group3/map';
import map from '../src/ui/screens/map';
import { SHOWCASE, diskSet, fromDisk } from './dataSet';

const DESKTOP = [1408, 792] as const;
const never = () => undefined;
const value = (text: string, raw: Value['raw'] = text): Value => ({ text, spoken: text, raw });
const withValues = (values: Values, more: Record<string, Value | undefined>): Values => ({ ...values, get: (name: string) => (name in more ? more[name] : values.get(name as never)), count: (of: never) => values.count(of), ids: (of: never) => values.ids(of) }) as Values;

function props(values: Values, address: Record<string, unknown> = {}, went: unknown[] = []): ScreenProps {
  return {
    frame: frameLayout(DESKTOP[0], DESKTOP[1]),
    address: { route: 'map', place: 'denver-co', layer: 'rain', view: null, step: 0, ...address },
    nav: { go: (...to: unknown[]) => went.push(to), set: (change: unknown) => went.push(change), back: never, openSearch: never, closeSearch: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}
const textOf = (part: ScreenPart | undefined): string => (part === undefined ? '' : renderToStaticMarkup(part.content as ReactElement)).replace(/<[^>]+>/g, '\u0001').replace(/\u0001+/g, ' ').trim();
const chip = (parts: ScreenPart[], id: string): ScreenPart | undefined => parts.find((part) => part.name === `chip:${id}`);

describe.skipIf(!existsSync(join(SHOWCASE, 'manifest.json')))('the Map\'s chips at a step, from the values of that step (Q17)', () => {
  const config = loadConfig();
  const ROOT = join(__dirname, '..');
  const SHOWN_AT = Date.parse('2026-06-19T01:42:00Z');
  const bytesOf = async (file: string) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);
  // The pictures the site ships (`src/data/shipped.ts`): wind at every step, temperature and cloud of now, and of the
  // showcase day temperature and cloud at steps 1 to 24.
  const SHIPPED = /\/(pres|wind)[^/]*\.png$|\/fields\/now\/.*\/(temp|cloud)\.png$|\/day\/fields\/forecast\/.*\/(temp|cloud)-f(09|[12][0-9]|3[0-2])\.png$/;
  const source = createSource(config, parseAddress('/map?mode=capture', config), { shipped: (file) => fromDisk(join(ROOT, file)), shippedBytes: async (file) => (SHIPPED.test(file) ? bytesOf(file) : null) });
  const at = (layer: string, step: number) => {
    const address = parseAddress(`/map?mode=capture&layer=${layer}&step=${step}`, config);
    return map.parts(props(source.values(address, SHOWN_AT) as unknown as Values, { layer, step }));
  };
  beforeAll(async () => {
    for (const layer of ['wind', 'temperature', 'cloud']) await source.load(parseAddress(`/map?mode=capture&layer=${layer}&step=1`, config));
    await source.load(parseAddress('/map?mode=capture&place=new-york-ny', config));
  });

  it('wind: Denver\'s and Atlanta\'s chips write the field\'s wind at steps 0, 4 and 12, never the name alone', () => {
    const rows = [0, 4, 12].map((step) => [textOf(chip(at('wind', step), 'denver-co')), textOf(chip(at('wind', step), 'atlanta-ga'))]);
    expect(rows).toEqual(WIND_ROWS);
  });

  it('temperature and cloud: the value of the step at steps 4 and 12, and no "Feels like" away from step 0', () => {
    const rows = [0, 4, 12].map((step) => textOf(chip(at('temperature', step), 'denver-co')));
    expect(rows).toEqual(TEMP_ROWS);
    expect([0, 4, 12].map((step) => textOf(chip(at('cloud', step), 'denver-co')))).toEqual(CLOUD_ROWS);
  });

  it('a step whose label the values do not give carries none, and the screen reads no clock for the bar', () => {
    const none = { get: () => undefined } as unknown as Values;
    expect(stepLabels((name) => none.get(name), 3)).toEqual([{ step: 0, text: 'NOW' }]);
    const some = (name: string) => (name === 'bar[0].label' ? value('NOW') : name === 'bar[6].label' ? value('2 AM') : undefined);
    expect(stepLabels(some, 3)).toEqual([{ step: 0, text: 'NOW' }, { step: 6, text: '2 AM' }]);
  });
});

const WIND_ROWS: string[][] = [
  ['Denver 9 mph', 'Atlanta 18 mph Gusts 70'],
  ['Denver 5 mph', 'Atlanta 15 mph'],
  ['Denver 6 mph', 'Atlanta 14 mph'],
];
const TEMP_ROWS: string[] = ['Denver 64° Feels like 62°', 'Denver 59°', 'Denver 64°'];
const CLOUD_ROWS: string[] = ['Denver 70% Mostly cloudy', 'Denver 5% Clear', 'Denver 5% Clear'];

describe('the chip\'s words by the step and the storm\'s own city', () => {
  let day: Values;
  beforeAll(async () => {
    day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co');
  });

  it('the bar\'s words are the values\' `bar[k].label`: Denver at 7:42 PM and at 7:10 PM, New York in its own hours', async () => {
    const bar = (values: Values, place: string, frame: readonly [number, number] = DESKTOP) => {
      const parts = map.parts({ ...props(values, { place }), frame: frameLayout(frame[0], frame[1]) });
      return [...renderToStaticMarkup(parts.find((part) => part.name === 'time-bar')!.content as ReactElement).matchAll(/data-bar-label="\d+"[^>]*>([^<]*)</g)].map((found) => found[1]);
    };
    const set = await diskSet(SHOWCASE);
    // 7:42 PM in Denver: the first hour is 8 PM, so every third step reads 11 PM, 2 AM and on to 8 PM.
    expect(bar(day, 'denver-co')).toEqual(['NOW', '11 PM', '2 AM', '5 AM', '8 AM', '11 AM', '2 PM', '5 PM', '8 PM']);
    expect(bar(day, 'denver-co', [393, 852])).toEqual(['NOW', '2 AM', '8 AM', '2 PM', '8 PM']);
    // 7:10 PM in Denver: the first hour is 7 PM, the hours list's own first hour.
    const early = setValues({ ...set, manifest: { ...(set.manifest as Record<string, unknown>), instant: '2026-06-19T01:10:00Z' } } as typeof set, 'showcase');
    expect(bar(screenValues(early, 'denver-co'), 'denver-co')).toEqual(['NOW', '10 PM', '1 AM', '4 AM', '7 AM', '10 AM', '1 PM', '4 PM', '7 PM']);
    // New York at the showcase instant reads its own clock: 9:42 PM there, first hour 10 PM.
    const newYork = screenValues(setValues(set, 'showcase'), 'new-york-ny');
    expect(newYork.get('place.time')?.text).toBe('9:42 PM');
    expect(bar(newYork, 'new-york-ny')).toEqual(['NOW', '1 AM', '4 AM', '7 AM', '10 AM', '1 PM', '4 PM', '7 PM', '10 PM']);
  });

  it('the stamp and the spoken step, which the screen writes with the weekday, name the same hour as the values\' label at every step', async () => {
    const set = await diskSet(SHOWCASE);
    const early = screenValues(setValues({ ...set, manifest: { ...(set.manifest as Record<string, unknown>), instant: '2026-06-19T01:10:00Z' } } as typeof set, 'showcase'), 'denver-co');
    for (const [values, place] of [[day, 'denver-co'], [early, 'denver-co'], [screenValues(setValues(set, 'showcase'), 'new-york-ny'), 'new-york-ny']] as const) {
      const clock = values.get('place.time')?.text;
      const date = values.get('place.date')?.text;
      for (let step = 1; step <= 24; step += 1) {
        const label = values.get(`bar[${step}].label`)!.text;
        expect(stampWords(step, clock, date)!.endsWith(` ${label}`), `${place} ${clock} step ${step}: ${stampWords(step, clock, date)} against ${label}`).toBe(true);
        expect(stepSpoken(step, clock, date), `${place} step ${step}`).toContain(label);
      }
    }
  });

  it('the "Feels like" note is of now: written at step 0, not at another step, whatever the values hand', () => {
    expect(chipWords('temperature', 'denver-co', day, 'selected', false)!.notes.join(' ')).toContain('Feels like');
    expect(chipWords('temperature', 'denver-co', day, 'selected', false, 0)!.notes.join(' ')).toContain('Feels like');
    expect(chipWords('temperature', 'denver-co', day, 'selected', false, 4)!.notes).toEqual([]);
    expect(chipWords('temperature', 'denver-co', day, 'selected', false, 12)!.notes).toEqual([]);
  });

  it('a value handed at a step is written at that step: the screen keeps no name-alone rule of its own', () => {
    const later = withValues(day, { 'city[denver-co].temp': value('59°', 59), 'city[atlanta-ga].temp': undefined, 'city[atlanta-ga].condition': undefined });
    const parts = map.parts(props(later, { step: 4 }));
    expect(textOf(chip(parts, 'denver-co'))).toContain('59°');
    expect(textOf(chip(parts, 'atlanta-ga'))).toBe('Atlanta');
  });

  it('the storm\'s words go to the chip of the city the values name (`storm.city`), and to no other', () => {
    // The showcase day: the values name Atlanta, and Atlanta's chip carries the storm.
    expect(stormCityNamed(day)).toBe('atlanta-ga');
    expect(textOf(chip(map.parts(props(day)), 'atlanta-ga'))).toContain('until');
    // No city named (a values' head before the three): the older rule stands, Atlanta's chip still carries it.
    const unnamed = withValues(day, { 'storm.city': undefined });
    expect(stormCityNamed(unnamed)).toBeNull();
    expect(textOf(chip(map.parts(props(unnamed)), 'atlanta-ga'))).toContain('until');
    // A day whose storm is not near Atlanta: the values name Seattle, and the storm's own point is told with it,
    // for the chip of the storm's city stands on the storm's point (`src/scenes/map/chips.ts`, `mapCityDeg`).
    const named = withValues(day, { 'storm.city': value('Seattle', 'seattle-wa'), 'storm.lat': value('47.61', 47.61), 'storm.lon': value('-122.33', -122.33) });
    expect(stormCityNamed(named)).toBe('seattle-wa');
    const went: unknown[] = [];
    const parts = map.parts(props(named, {}, went));
    expect(textOf(chip(parts, 'atlanta-ga'))).not.toContain('until');
    expect(textOf(chip(parts, 'seattle-wa'))).toContain('until');
    const stormy = parts.filter((part) => part.name.startsWith('chip:') && textOf(part).includes('until')).map((part) => part.name);
    expect(stormy).toEqual(['chip:seattle-wa']);
    // Seattle opens Storm; Atlanta is a city's chip again and makes itself the place in view.
    chip(parts, 'seattle-wa')!.press!();
    chip(parts, 'atlanta-ga')!.press!();
    expect(went).toEqual([['storm', { storm: 'kffc-sv-0142' }], { place: 'atlanta-ga' }]);
    // On Wind the storm's gust words follow the same city.
    expect(chipWords('wind', 'seattle-wa', named, 'plain', true)!.opensStorm).toBe(true);
    // At a step other than 0 no chip speaks of the storm.
    const later = map.parts(props(named, { step: 4 }));
    expect(later.filter((part) => part.name.startsWith('chip:') && textOf(part).includes('until'))).toEqual([]);
  });
});

// Recorded day two (ruling B's test): the first storm is a tornado warning at Waurika, Oklahoma (33.98, -98.10),
// nowhere near Atlanta. The storm's city is not typed here: it is worked out from the day's own alerts and the place
// list by DATA 8.1 (line 783; the lead's ruling D262 g): the largest place whose point lies inside the first storm's
// polygon, else the largest within 30 miles of the storm's point. The storm's chip names it, and so does the values'
// headline (D1876: Fort Worth, the nearest headline city, stands about 96 miles off, further than 30 miles; before
// D1876 the headline named it, by the lead's ruling of 11:10 PM MT on DATA 3.11 and 7.6).
// Read through the app's own source from the day's folder, as the page reads it. The folder comes with main;
// until it is there this block is skipped.
const DAY_TWO = '20261206T0001Z';
describe.skipIf(!existsSync(join(__dirname, '..', 'data', 'recorded', DAY_TWO, 'manifest.json')))('recorded day two: the storm\'s words stand on the chip of the storm\'s city, not on Atlanta\'s', () => {
  const config = loadConfig();
  const ROOT = join(__dirname, '..');
  const json = (file: string) => fromDisk(join(ROOT, file));
  const bytes = async (file: string) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);
  const LAYERS = ['rain', 'temperature', 'wind', 'cloud'] as const;
  const FRAMES: Record<string, readonly [number, number]> = { desktop: DESKTOP, ipad: [1194, 834], iphone: [393, 852] };
  // The first storm of the day in the order of 8.2, and its place by 8.1, from the day's own files.
  const dayJson = (file: string) => JSON.parse(readFileSync(join(ROOT, file), 'utf8')) as unknown;
  const dayInstant = Date.parse((dayJson(`data/recorded/${DAY_TWO}/manifest.json`) as { instant: string }).instant);
  const firstStorm = sortStorms(parseAlerts(dayJson(`data/recorded/${DAY_TWO}/alerts.json`)), dayInstant, [])[0]!;
  const stormAt = stormPosition(firstStorm)!;
  const place = stormPlace(parsePlaces(dayJson('data/places/places.json')), firstStorm, stormAt)!;
  // D1933, one town (before it: `placeId(place.name, place.state)`, Waurika, the storm place of 8.1): the storm's chip is
  // the town the headline names (`stormTownOf`: the largest place within 30 miles where the storm's own has fewer than
  // 10,000 people), worked out from the same files and never typed here.
  const town = stormTownOf(firstStorm, parsePlaces(dayJson('data/places/places.json')), [])!;
  const CITY = town.id;
  const given: Record<string, Values> = {};
  const drawn = (layer: string, frame: string, went: unknown[] = [], step = 0): ScreenPart[] =>
    map.parts({ ...props(given[layer]!, { layer, step, recorded: DAY_TWO }, went), frame: frameLayout(FRAMES[frame]![0], FRAMES[frame]![1]) });
  const stormy = (parts: ScreenPart[]) => parts.filter((part) => part.name.startsWith('chip:') && /until|Tornado|Thunderstorms|Gusts/.test(textOf(part))).map((part) => part.name);
  beforeAll(async () => {
    for (const layer of LAYERS) {
      const address = parseAddress(`/map?mode=capture&place=denver-co&recorded=${DAY_TWO}&layer=${layer}`, config);
      const source = createSource(config, address, { places: () => json('data/places/places.json'), sameOrigin: json, sameOriginBytes: bytes, shippedBytes: bytes });
      await source.load(address);
      given[layer] = source.values(address, Date.parse(config.showcase.moment)) as unknown as Values;
    }
  });

  it('the values tell the storm\'s place and name its city by 8.1; their headline names that city, no headline city standing within 30 miles (DATA 3.11 with 7.6 as D1876 amends them)', () => {
    const rain = given.rain!;
    // Before D1876: 'Storms over Fort Worth.'
    // D1883 (before it, by D1876: 'Storms over Waurika.', the storm's own place, 1,842 people): the largest place within
    // 30 miles of the storm is named where the storm's own has fewer than 10,000 people. The storm's city stays Waurika.
    // D1951 (before it: 'Storms over Wichita Falls.'): Wichita Falls stands outside the storm's polygon, so the storm is near it.
    expect(place.name).toBe('Waurika');
    expect(town.name).toBe('Wichita Falls');
    expect(rain.get('map.headline')?.text).toBe('Storms near Wichita Falls.');
    expect(rain.get('storm.lat')?.raw).toBeCloseTo(33.98, 2);
    expect(rain.get('storm.lon')?.raw).toBeCloseTo(-98.1, 2);
    expect([rain.get('storm.lat')?.raw, rain.get('storm.lon')?.raw]).toEqual([stormAt.latitude, stormAt.longitude]);
    expect(stormCityNamed(rain)).toBe(CITY);
    expect(rain.ids('city')).toContain(CITY);
    // The storm's own city is no city far from the storm: Fort Worth, about 96 miles off, is named by nothing.
    expect(CITY).not.toBe('atlanta-ga');
    expect(CITY).not.toBe('fort-worth-tx');
  });

  it('Rain on Desktop and iPad: the chip of the storm\'s city alone carries the warning and opens the first storm; Atlanta\'s is a city\'s chip', () => {
    for (const frame of ['desktop', 'ipad']) {
      const went: unknown[] = [];
      const parts = drawn('rain', frame, went);
      expect(stormy(parts), frame).toEqual([`chip:${CITY}`]);
      // The chip's number is the values' own for that city, not typed here.
      const temp = given.rain!.get(`city[${CITY}].temp` as never)?.text ?? '';
      expect(temp, frame).toMatch(/^-?\d+°$/);
      // D1951 (before it: `${place.name} ${temp} Tornado`, Waurika's chip with the bare warning word).
      expect(textOf(chip(parts, CITY)), frame).toBe(`${town.name} ${temp} Tornado nearby`);
      expect(textOf(chip(parts, 'atlanta-ga')), frame).toBe('Atlanta 72°');
      chip(parts, CITY)!.press!();
      chip(parts, 'atlanta-ga')!.press!();
      expect(went, frame).toEqual([['storm', { storm: given.rain!.ids('storm')[0] }], { place: 'atlanta-ga' }]);
    }
  });

  it('on no layer and no layout does Atlanta\'s chip speak of the storm, and no chip but the named city\'s ever does', () => {
    for (const layer of LAYERS) {
      for (const frame of Object.keys(FRAMES)) {
        const parts = drawn(layer, frame);
        const atlanta = chip(parts, 'atlanta-ga');
        if (atlanta) expect(textOf(atlanta), `${layer} ${frame}`).toBe({ rain: 'Atlanta 72°', temperature: 'Atlanta 72°', wind: 'Atlanta 6 mph', cloud: 'Atlanta 19%' }[layer]);
        expect(stormy(parts).filter((name) => name !== `chip:${CITY}`), `${layer} ${frame}`).toEqual([]);
      }
    }
  });

  it('at a step other than 0 no chip speaks of the storm', () => {
    expect(stormy(drawn('rain', 'desktop', [], 4))).toEqual([]);
  });
});
