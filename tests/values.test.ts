// The value map on the recorded day, the three ways in, and the numbers that
// must agree (kit/spec/DATA.md 1.4, 3, 10.1, 10.12; kit/spec/SCREENS.md 7).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { ALERTS_ADDRESS, ALLOWED_HOSTS, RETRY_WAITS_MS, courteous, liveSet, pointAddress, recordedFolder, screenValues, setValues, type RawSet, type SetValues } from '../src/data/load';
import { parseIconAddress, saysRainAndSnow, wordsOfPart } from '../src/data/codes';
import { AuthoredError } from '../src/data/parse';
import type { Values } from '../src/ui/screens/contract';
import { sky } from '../src/data/sky';
import * as u from '../src/data/units';
import type { PlaceValues } from '../src/data/values';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource, type SourceValues } from '../src/data/source';
import { copy } from '../src/ui/copy';
import { RECORDED, SHOWCASE, diskSet, fromDisk } from './dataSet';

const INSTANT = Date.parse('2026-12-05T06:39:00Z');
/** The eight columns of an hour chart: NOW, then the seven hours after the hour NOW stands in for. */
const CHART = [0, 2, 3, 4, 5, 6, 7, 8];
let raw: RawSet;
let day: SetValues;
const spot = (id: string): { latitude: number; longitude: number } => (raw.manifest as { places: { id: string; latitude: number; longitude: number }[] }).places.find((p) => p.id === id)!;
const place = (id: string): PlaceValues => day.places.find((p) => p.id === id)!;
const text = (p: PlaceValues, name: string): string | undefined => p.values[name]?.text;
const num = (p: PlaceValues, name: string): number => Number((p.values[name]?.text ?? '').replace(/[^0-9.+-]/g, ''));

beforeAll(async () => {
  raw = await diskSet(RECORDED);
  day = setValues(raw, 'recorded');
});

describe('the recorded day 20261205T0639Z', () => {
  it('plays at the instant of its list file, for its five places in order', () => {
    expect(day.instantMs).toBe(INSTANT);
    expect(day.places.map((p) => p.id)).toEqual(['denver-co', 'nampa-id', 'seattle-wa', 'atlanta-ga', 'new-york-ny']);
    expect(day.currentPlace).toBe('denver-co');
  });
  it('Denver: the place, the date and the time in the place zone', () => {
    const d = place('denver-co');
    expect(text(d, 'place.name')).toBe('Denver');
    expect(text(d, 'place.state')).toBe('Colorado');
    expect(text(d, 'place.date')).toBe('Friday, December 4');
    expect(text(d, 'place.time')).toBe('11:39 PM');
    expect(d.values['place.is_current']?.raw).toBe(true);
    expect(place('nampa-id').values['place.is_current']?.raw).toBe(false);
  });
  it('Denver: now, from the first station that has each value (3.2)', () => {
    const d = place('denver-co');
    expect(text(d, 'now.temp')).toBe('36°');
    expect(d.values['now.temp']?.station).toBe('KBJC');
    expect(d.values['now.temp']?.raw).toBeCloseTo(35.6, 6);
    // KBJC sends no icon at this instant: the words step down the ladder.
    expect(text(d, 'now.condition')).toBe('Clear');
    expect(d.values['now.condition']?.station).toBe('KAPA');
    expect(text(d, 'now.feels')).toBe('32°');
    // The moon is under the horizon at this instant: the moon rule gives the stars (4.7).
    expect(d.kind).toBe('stars');
    expect(text(d, 'now.icon')).toBe('I07');
    expect(setValues(raw, 'recorded', { sky: null }).places[0]!.kind).toBe('clear_night');
  });
  it('Denver: the five readings', () => {
    const d = place('denver-co');
    expect(text(d, 'wind.speed')).toBe('5 mph');
    expect(text(d, 'wind.dir')).toBe('W');
    expect(text(d, 'wind.deg')).toBe('270°');
    expect(text(d, 'wind.scale')).toBe('Light breeze');
    expect(d.values['wind.gust']).toBeUndefined();
    expect(text(d, 'hum.value')).toBe('87%');
    expect(text(d, 'hum.dew')).toBe('32°');
    expect(text(d, 'hum.comfort')).toBe('Comfortable');
    expect(text(d, 'pres.value')).toBe('29.93 in');
    expect(text(d, 'pres.past3')).toBe('0.00 in');
    expect(text(d, 'pres.trend')).toBe('Steady');
  });
  it('the other four places read their own stations and zones', () => {
    expect(text(place('nampa-id'), 'now.temp')).toBe('37°');
    expect(text(place('nampa-id'), 'wind.gust')).toBe('25 mph');
    expect(text(place('seattle-wa'), 'now.condition')).toBe('Cloudy');
    expect(text(place('atlanta-ga'), 'now.condition')).toBe('Fog');
    expect(text(place('new-york-ny'), 'now.condition')).toBe('Light rain');
    expect(place('new-york-ny').kind).toBe('rain');
    expect(text(place('atlanta-ga'), 'place.date')).toBe('Saturday, December 5');
  });
  it('holds NOW, 25 hours and 7 days for every place, each written by the units module', () => {
    for (const p of day.places) {
      expect(p.hourCount).toBe(26);
      expect(p.dayCount).toBe(7);
      expect(text(p, 'hour[0].label')).toBe('NOW');
      expect(text(p, 'hour[0].temp')).toBe(text(p, 'now.temp'));
      for (let k = 1; k < p.hourCount; k++) {
        expect(text(p, `hour[${k}].label`), `${p.id} hour ${k}`).toMatch(/^(1[0-2]|[1-9]) (AM|PM)$/);
        expect(text(p, `hour[${k}].temp`)).toMatch(/^-?\d+°$/);
        expect(text(p, `hour[${k}].icon`)).toMatch(/^I\d\d$/);
      }
      expect(text(p, 'day[0].name')).toBe('TODAY');
      for (let d = 1; d < p.dayCount; d++) {
        expect(text(p, `day[${d}].name`)).toMatch(/^(SUN|MON|TUE|WED|THU|FRI|SAT)$/);
        expect(text(p, `day[${d}].high`)).toMatch(/^-?\d+°$/);
        // The list ends on a day period: the last day has no night yet.
        if (d < p.dayCount - 1) expect(text(p, `day[${d}].low`)).toMatch(/^-?\d+°$/);
      }
    }
  });
  it('writes the sentences of 3.11 only when their facts hold', () => {
    expect(text(place('nampa-id'), 'tonight.summary')).toBe('Clear overnight.');
    expect(text(place('atlanta-ga'), 'tonight.summary')).toBe('Rain ends by 7 AM.');
    expect(text(place('new-york-ny'), 'tonight.summary')).toBe('Rain ends by 4 AM.');
    expect(text(place('denver-co'), 'tonight.summary')).toBeUndefined();
    expect(text(place('denver-co'), 'wind.outlook')).toBe('Easing to 1 mph overnight.');
    for (const p of day.places) for (const w of Object.values(p.values)) expect(w.text).not.toMatch(/[!\u2014]|undefined|NaN|null/);
  });
  it('no state is raised: every source answered and every reading is fresh', () => {
    for (const p of day.places) {
      expect(p.state).toBeNull();
      expect(p.down).toEqual([]);
      expect(p.warnings).toEqual([]);
    }
  });
});

describe('determinism', () => {
  it('the same set gives the same values, and no clock is read', () => {
    const now = vi.spyOn(Date, 'now');
    const again = setValues(raw, 'recorded');
    expect(now).not.toHaveBeenCalled();
    now.mockRestore();
    expect(JSON.stringify(again)).toBe(JSON.stringify(day));
  });
});

describe('the three ways in, one parser path (1.4)', () => {
  const addresses = (): Map<string, string> => {
    const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[] };
    return new Map(manifest.files.map((f) => [f.address, f.path]));
  };
  it('Showcase and a recorded day give the same values from the same files', () => {
    const asShowcase = setValues(raw, 'showcase');
    expect(JSON.stringify(asShowcase.places)).toBe(JSON.stringify(day.places));
  });
  it('Live, answered with the recorded replies at their own addresses, gives the same values', async () => {
    const byAddress = addresses();
    const called: string[] = [];
    const answer = async (address: string): Promise<unknown | null> => {
      called.push(address);
      const file = byAddress.get(address);
      return file ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
    };
    const waits: number[] = [];
    const manifest = raw.manifest as { places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
    const live = await liveSet(manifest.places, answer, async (ms) => void waits.push(ms));
    const values = setValues(live, 'live', { instantMs: INSTANT, currentPlace: 'denver-co' });
    for (const [i, p] of values.places.entries()) expect(p, p.id).toEqual(day.places[i]);
    expect(called).toContain(pointAddress(39.7392, -104.9903));
    expect(called).toContain(ALERTS_ADDRESS);
    expect(called.every((a) => new URL(a).host === 'api.weather.gov')).toBe(true);
    expect(new Set(called).size).toBe(called.length);
  });
  it('Live asks POINT with at most four decimals, as the recorded calls were made', () => {
    expect(pointAddress(39.73921234, -104.99)).toBe('https://api.weather.gov/points/39.7392,-104.99');
    for (const [address, file] of addresses()) if (file.startsWith('points/')) expect(address).toMatch(/points\/-?\d+(\.\d{1,4})?,-?\d+(\.\d{1,4})?$/);
  });
  it('a failed call is tried again after 5 s and after 30 s, then given up', async () => {
    const waits: number[] = [];
    let calls = 0;
    const ask = courteous(async () => {
      calls++;
      return null;
    }, async (ms) => void waits.push(ms));
    expect(await ask('https://api.weather.gov/alerts/active')).toBeNull();
    expect(calls).toBe(3);
    expect(waits).toEqual([5000, 30000]);
    expect(RETRY_WAITS_MS).toEqual([5000, 30000]);
  });
  it('one request at a time per address, and no host off the list', async () => {
    let calls = 0;
    const ask = courteous(async () => {
      calls++;
      return { ok: true };
    }, async () => undefined);
    const [a, b] = await Promise.all([ask('https://api.weather.gov/points/1,2'), ask('https://api.weather.gov/points/1,2')]);
    expect(a).toBe(b);
    expect(calls).toBe(1);
    expect(await ask('https://example.com/points/1,2')).toBeNull();
    expect(calls).toBe(1);
    expect(ALLOWED_HOSTS.showcase).toEqual([]);
    expect(ALLOWED_HOSTS.recorded).toEqual([]);
  });
  it('an authored file is refused in Live mode and on a recorded day (10.1)', () => {
    const marked: RawSet = { manifest: { ...(raw.manifest as object), authored: true }, files: raw.files };
    expect(() => setValues(marked, 'recorded')).toThrow(AuthoredError);
    expect(() => setValues(marked, 'live', { instantMs: INSTANT })).toThrow(AuthoredError);
    expect(() => setValues(marked, 'showcase')).not.toThrow();
    const oneFile: RawSet = { manifest: raw.manifest, files: { ...raw.files, 'alerts.json': { ...(raw.files['alerts.json'] as object), authored: true } } };
    expect(() => setValues(oneFile, 'recorded')).toThrow(AuthoredError);
    expect(() => setValues(oneFile, 'live', { instantMs: INSTANT })).toThrow(AuthoredError);
  });
  it('a recorded day is named by a folder name and nothing else', () => {
    expect(recordedFolder('data/recorded/', '20261205T0639Z')).toBe('data/recorded/20261205T0639Z');
    expect(() => recordedFolder('data/recorded', '../showcase/day')).toThrow();
  });
});

describe('missing replies (section 12)', () => {
  const without = (...files: string[]): PlaceValues => {
    const kept = { ...raw.files };
    for (const file of files) kept[file] = null;
    return setValues({ manifest: raw.manifest, files: kept }, 'recorded').places[0]!;
  };
  it('a station that did not answer is stepped over', () => {
    const d = without('obs/KBJC.json', 'obslist/KBJC.json');
    expect(['KBKF', 'KAPA', 'KEIK']).toContain(d.values['now.temp']?.station);
    expect(d.values['now.temp']?.text).toMatch(/^-?\d+°$/);
  });
  it('with no station at all the readings are absent, never 0', () => {
    const d = without('stations/denver-co.json');
    expect(d.values['wind.speed']).toBeUndefined();
    expect(d.values['hum.value']).toBeUndefined();
    expect(d.values['pres.value']).toBeUndefined();
  });
  it('with no forecast the hours and days are absent and the state is source-down', () => {
    const d = without('hourly/denver-co.json', 'forecast/denver-co.json', 'grid/denver-co.json');
    expect(d.hourCount).toBe(0);
    expect(d.dayCount).toBe(0);
    expect(d.state).toBe('source-down');
    expect(d.down).toContain('forecast');
  });
  it('the height of a place is not written when no reply holds it; where it stands is still written', () => {
    const d = without('hourly/denver-co.json');
    expect(d.values['place.elevation_m']).toBeUndefined();
    expect([d.values['place.lat']?.raw, d.values['place.lon']?.raw]).toEqual([39.7392, -104.9903]);
    // With the reply every place of the recorded day has all three, as numbers.
    for (const p of day.places) for (const name of ['place.lat', 'place.lon', 'place.elevation_m']) expect(Number.isFinite(p.values[name]?.raw), `${p.id} ${name}`).toBe(true);
  });
  it('a recorded day keeps the height its own reply gives: a height in a manifest is the showcase fixture\'s alone (5.2, D16)', () => {
    const own = (raw.files['hourly/denver-co.json'] as { properties: { elevation: { value: number } } }).properties.elevation.value;
    expect(place('denver-co').values['place.elevation_m']?.raw).toBe(own);
    expect(own).not.toBe(1609);
    const manifest = raw.manifest as { places?: unknown[] };
    const high = { ...manifest, places: [{ id: 'denver-co', name: 'Denver', state: 'CO', latitude: 39.7392, longitude: -104.9903, elevationM: 1609 }] };
    expect(setValues({ manifest: high, files: raw.files }, 'recorded').places[0]!.values['place.elevation_m']?.raw).toBe(own);
  });
  it('with no warnings reply the state names the warnings', () => {
    const d = without('alerts.json');
    expect(d.state).toBe('source-down');
    expect(d.down).toContain('warnings');
  });
});

describe('numbers that must agree, at the level of values (SCREENS 7), on the recorded day', () => {
  it('1, 25, 27: the slot the screens read gives the same characters as the map, and a city reads its own place', () => {
    // The slot is the screens' own `Values`: this line is the proof, at compile time.
    const slot: Values = screenValues(day, 'denver-co');
    expect(slot.get('now.temp')?.text).toBe('36°');
    expect(slot.get('city[denver-co].temp')?.text).toBe(slot.get('now.temp')?.text);
    expect(slot.get('city[seattle-wa].temp')?.text).toBe(text(place('seattle-wa'), 'now.temp'));
    expect(slot.get('place.time')?.text).toBe('11:39 PM');
    expect(slot.get('place.date')?.text).toBe('Friday, December 4');
    expect(slot.count('hour')).toBe(26);
    expect(slot.count('day')).toBe(7);
    expect(slot.ids('place')).toHaveLength(5);
    expect(slot.mode).toBe('showcase');
    expect(screenValues(day, 'denver-co').get('no.such.value')).toBeUndefined();
  });
  it('4, 5, 8: every low is at or under its high, and tonight is not colder than the low', () => {
    for (const p of day.places) {
      for (let d = 1; d < p.dayCount - 1; d++) expect(num(p, `day[${d}].low`), `${p.id} day ${d}`).toBeLessThanOrEqual(num(p, `day[${d}].high`));
      if (p.values['day[0].high']) expect(num(p, 'day[0].high')).toBeGreaterThanOrEqual(num(p, 'now.temp'));
    }
  });
  it('9, 14, 18: column 1 of each hour chart is the reading itself', () => {
    for (const p of day.places) {
      expect(`${text(p, 'hour[0].wind')} mph`.replace('Calm mph', 'Calm')).toBe(text(p, 'wind.speed'));
      expect(`${text(p, 'hour[0].hum')}%`).toBe(text(p, 'hum.value'));
      expect(`${text(p, 'hour[0].pres')} in`).toBe(text(p, 'pres.value'));
    }
  });
  it('10: a gust shown is not below the speed', () => {
    for (const p of day.places) if (p.values['wind.gust']) expect(num(p, 'wind.gust')).toBeGreaterThanOrEqual(num(p, 'wind.speed'));
  });
  it('11: letters, words and degrees name the same one of eight points', () => {
    for (const p of day.places) {
      const deg = p.values['wind.deg'];
      if (!deg) continue;
      const point = u.pointOf(deg.raw as number);
      expect(text(p, 'wind.dir')).toBe(point);
      expect(text(p, 'wind.dir_words')).toBe(u.writeFromDirection(deg.raw as number));
    }
  });
  it('12, 17, 20: the scale, the comfort word and the trend are the words of their numbers', () => {
    for (const p of day.places) {
      expect(text(p, 'wind.scale')).toBe(u.windScale(p.values['wind.speed']!.raw as number));
      expect(text(p, 'hum.comfort')).toBe(u.comfortWord(p.values['hum.dew']!.raw as number));
      if (p.values['pres.past3']) expect(text(p, 'pres.trend')).toBe(u.trendWord(p.values['pres.past3']!.raw as number));
    }
  });
  it('13: "Easing to" names the lowest value in the Wind hour chart', () => {
    const d = place('denver-co');
    const lowest = Math.min(...CHART.map((k) => num(d, `hour[${k}].wind`)));
    expect(text(d, 'wind.outlook')).toBe(`Easing to ${lowest} mph overnight.`);
  });
  it('15: the dew point is not above the temperature', () => {
    for (const p of day.places) expect(num(p, 'hum.dew')).toBeLessThanOrEqual(num(p, 'now.temp'));
  });
  it('26: each place shows the instant shifted by its own zone', () => {
    expect(day.places.map((p) => text(p, 'place.time'))).toEqual(['11:39 PM', '11:39 PM', '10:39 PM', '1:39 AM', '1:39 AM']);
  });
  it('28: NOW stands in for the whole hour nearest the instant; the list on Now starts at the first whole hour after it', () => {
    const d = place('denver-co');
    expect(text(d, 'hour[0].label')).toBe('NOW');
    expect(text(d, 'hour[1].label')).toBe('12 AM');
    expect(d.listFrom).toBe(1);
    // NOW stands in for that hour on the charts: it has no column of its own.
    expect(d.values['hour[1].wind']).toBeUndefined();
    expect(text(d, 'hour[2].label')).toBe('1 AM');
    expect(d.values['hour[8].wind']).toBeDefined();
    expect(d.values['hour[9].wind']).toBeUndefined();
  });
  it('an hour drawn `snow` and worded rain and snow is rain and snow (LAB, Dec 15, 2026)', () => {
    // READ in data/recorded/20261205T0639Z/hourly/denver-co.json: 11 AM to 1 PM "Chance Rain And Snow Showers", 2 PM to 4 PM
    // "Rain And Snow Showers Likely", 5 PM "Rain And Snow Likely", each with the icon `snow`; 10 AM "Patchy Fog", the icon `snow` too.
    const d = place('denver-co');
    const at = (label: string): number => Array.from({ length: d.hourCount }, (_, i) => i).find((i) => text(d, `hour[${i}].label`) === label)!;
    expect(['11 AM', '1 PM', '2 PM', '4 PM', '5 PM'].map((label) => text(d, `hour[${at(label)}].icon`))).toEqual(['I22', 'I22', 'I22', 'I22', 'I22']);
    // Before: I20 at each of them. An hour worded otherwise keeps its icon's code.
    expect(text(d, `hour[${at('10 AM')}].icon`)).toBe('I20');
    expect(['Chance Rain And Snow Showers', 'Rain And Snow Likely', 'rain and snow'].map(saysRainAndSnow)).toEqual([true, true, true]);
    expect(['Snow Showers', 'Chance Rain Showers', 'Patchy Fog', 'Snow And Freezing Rain', null].map(saysRainAndSnow)).toEqual([false, false, false, false, false]);
  });
  it('a day drawn `snow` and worded rain and snow is rain and snow, by the part that speaks (LAB, Dec 15, 2026)', async () => {
    // READ in data/recorded/20261205T0639Z/forecast/denver-co.json: Saturday "Patchy Fog then Rain And Snow Showers Likely",
    // icon `snow,40/snow,70`: the second part speaks (70 percent), and its words are rain and snow. Before: I20.
    const d = place('denver-co');
    expect([text(d, 'day[1].name'), text(d, 'day[1].icon'), d.values['day[1].icon']?.spoken]).toEqual(['SAT', 'I22', 'rain and snow']);
    // The other days keep the code of their icon.
    for (const k of [2, 3, 4, 5, 6]) expect(text(d, `day[${k}].icon`), `day ${k}`).not.toBe('I22');
    // SEEN Dec 15, 2026, api.weather.gov: Missoula Today "Rain And Snow", `snow,90/snow,30`: one piece of words for both parts.
    const icon = (parts: string) => parseIconAddress(`https://api.weather.gov/icons/land/day/${parts}?size=medium`);
    expect(wordsOfPart(icon('snow,90/snow,30'), 'Rain And Snow')).toBe('Rain And Snow');
    // Boise Today "Chance Rain And Snow Showers then Partly Sunny", `snow,40/bkn`: the first part speaks. Friday, `bkn/snow,50`: the second.
    expect(wordsOfPart(icon('snow,40/bkn'), 'Chance Rain And Snow Showers then Partly Sunny')).toBe('Chance Rain And Snow Showers');
    expect(wordsOfPart(icon('bkn/snow,50'), 'Mostly Cloudy then Chance Rain And Snow Showers')).toBe('Chance Rain And Snow Showers');
    // Salt Lake City "Slight Chance Light Rain then Chance Rain And Snow", `rain,20/snow,30`: the second speaks.
    expect(wordsOfPart(icon('rain,20/snow,30'), 'Slight Chance Light Rain then Chance Rain And Snow')).toBe('Chance Rain And Snow');
    // Two pieces of words and one part: not told, so the icon's code stands.
    expect([wordsOfPart(icon('snow,40'), 'Snow then Rain And Snow'), wordsOfPart(null, null)]).toEqual([null, null]);
    // READ in data/recorded/20261206T0001Z/forecast/denver-co.json: This Afternoon "Rain And Snow", icon `snow,90`.
    const two = setValues(await diskSet(join(RECORDED, '..', '20261206T0001Z')), 'recorded').places.find((p) => p.id === 'denver-co')!;
    expect(text(two, 'day[0].icon')).toBe('I22');
  });
  it('39: a place rain-free by an hour has no rain icon at that hour', () => {
    for (const p of day.places) {
      const ends = p.values['tonight.rain_ends'];
      if (!ends) continue;
      const k = Array.from({ length: p.hourCount }, (_, i) => i).find((i) => text(p, `hour[${i}].label`) === ends.text)!;
      expect(['I11', 'I12', 'I13', 'I14', 'I15', 'I17']).not.toContain(text(p, `hour[${k}].icon`));
      expect(text(p, 'tonight.summary')).toContain(`Rain ends by ${ends.text}.`);
    }
  });
  it('16: hum.low_tonight is not above any value of the Humidity hour chart', () => {
    for (const p of day.places) {
      const chart = CHART.map((k) => num(p, `hour[${k}].hum`));
      expect(num(p, 'hum.low_tonight'), p.id).toBeLessThanOrEqual(Math.min(...chart));
    }
  });
  it('21, 22: from sunset to sunrise the day length is the sunset that follows the sunrise shown minus that sunrise', () => {
    const d = place('denver-co');
    expect(text(d, 'sun.next')).toBe('sunrise');
    expect(text(d, 'sun.rise')).toBe('7:06 AM');
    expect(text(d, 'sun.next_time')).toBe(text(d, 'sun.rise'));
    expect(text(d, 'sun.set')).toBe('4:35 PM');
    expect(text(d, 'sun.daylight')).toBe('9 h 29 min');
    for (const p of day.places) {
      const times = sky.sunTimes(INSTANT, { ...spot(p.id), elevationM: null });
      expect(times.sunIsUp, p.id).toBe(false);
      expect(p.values['sun.set']!.raw as number).toBeLessThan(INSTANT);
      expect(p.values['sun.rise']!.raw as number).toBeGreaterThan(INSTANT);
      expect(p.values['sun.daylight']!.raw as number).toBeGreaterThan(8 * 60);
      expect(p.values['sun.daylight']!.raw as number).toBeLessThan(11 * 60);
    }
  });
  it('23: the sunrise shown minus the time now equals sun.until, in both forms', () => {
    for (const p of day.places) {
      const minutes = u.minutesBetween(INSTANT, p.values['sun.next_time']!.raw as number);
      expect(p.values['sun.until']!.raw).toBe(minutes);
      expect(text(p, 'sun.until')).toBe(u.writeUntil(minutes));
      expect(p.values['sun.until']!.short).toBe(u.writeUntil(minutes, 'short'));
    }
    expect(text(place('denver-co'), 'sun.until')).toBe('In 7 h 27 min');
  });
  it('24: from sunset to sunrise, first light comes before the sunrise shown; last light follows the sunset shown', () => {
    for (const p of day.places) {
      expect(p.values['sun.first_light']!.raw as number).toBeLessThan(p.values['sun.rise']!.raw as number);
      expect(p.values['sun.last_light']!.raw as number).toBeGreaterThan(p.values['sun.set']!.raw as number);
    }
  });
  it('38: moon.phase is the name for moon.lit and its direction', () => {
    const d = place('denver-co');
    expect(text(d, 'moon.lit')).toBe('13%');
    expect(text(d, 'moon.phase')).toBe('Waning crescent');
    expect(text(d, 'moon.next_full')).toBe('December 23');
    for (const p of day.places) expect(text(p, 'moon.phase')).toBe('Waning crescent');
  });
  it('2: the condition on Now, in the chip note on Map rain and in the cell on Places is one value; only its short form may differ', () => {
    const slot = screenValues(day, 'denver-co');
    for (const p of day.places) {
      const now = p.values['now.condition']!;
      expect(slot.of(p.id)?.get('now.condition')?.text, p.id).toBe(now.text);
      expect(slot.get(`city[${p.id}].condition`)?.text, p.id).toBe(now.text);
      // The short form of row 25 is the one the icon's row gives, and never longer than the long one.
      expect(slot.of(p.id)?.get('now.condition_short')?.text, p.id).toBe(now.short);
      expect(now.short!.length).toBeLessThanOrEqual(now.text.length);
    }
    expect(day.places.map((p) => text(p, 'now.condition'))).toEqual(['Clear', 'Clear', 'Cloudy', 'Fog', 'Light rain']);
  });
  it('3: now.feels is one value, written by the units module from its own number', () => {
    for (const p of day.places) {
      const feels = p.values['now.feels'];
      if (feels === undefined) continue;
      expect(feels.text, p.id).toBe(u.writeTemp(feels.raw as number));
      expect(screenValues(day, p.id).get('now.feels')?.text).toBe(feels.text);
    }
    // Row 606: New York's station sent no index, and the forecast's feels like (58°) stood on a temperature 3° over the reading (55°): hidden.
    expect(day.places.map((p) => text(p, 'now.feels'))).toEqual(['32°', '28°', '47°', '67°', undefined]);
  });
  it('5: every day high and low, days 1 to 6, is one value per day, written from its own number', () => {
    for (const p of day.places) {
      const slot = screenValues(day, p.id);
      for (let d = 1; d <= 6; d++) {
        for (const part of ['high', 'low']) {
          const value = p.values[`day[${d}].${part}`];
          // The last day of the reply may end on its daytime period: its low is then absent, never invented.
          if (!value) continue;
          expect(value.text, `${p.id} day ${d} ${part}`).toBe(u.writeTemp(value.raw as number));
          expect(slot.get(`day[${d}].${part}`)?.text).toBe(value.text);
        }
        expect(p.values[`day[${d}].high`], `${p.id} day ${d}`).toBeDefined();
      }
    }
  });
  it('6: an hour has one temperature wherever it shows: each hour of the 25 is named once and written from its own number', () => {
    for (const p of day.places) {
      const hours = Array.from({ length: p.hourCount }, (_, k) => k);
      // No clock hour is listed twice within a day's span, so a label on Now, the ring and Tonight is one hour.
      const firstDay = hours.slice(1, 25).map((k) => text(p, `hour[${k}].label`));
      expect(new Set(firstDay).size, p.id).toBe(firstDay.length);
      for (const k of hours) {
        const temp = p.values[`hour[${k}].temp`];
        if (temp) expect(temp.text, `${p.id} hour ${k}`).toBe(u.writeTemp(temp.raw as number));
      }
      expect(screenValues(day, p.id).get('hour[3].temp')?.text).toBe(text(p, 'hour[3].temp'));
    }
    const d = place('denver-co');
    expect([1, 2, 3].map((k) => `${text(d, `hour[${k}].label`)} ${text(d, `hour[${k}].temp`)}`)).toEqual(['12 AM 33°', '1 AM 32°', '2 AM 31°']);
  });
  it('an extra, not line 7 (SCREENS 7 runs line 7 on the showcase day only): the chance of rain is hidden under 20 and written whole, each from its own reply', () => {
    // On a recorded day HOURLY gives the hour and FORECAST the day, so the two need not be equal: each is checked
    // against its own number.
    for (const p of day.places) {
      for (const name of ['hour[1].pop', 'day[0].pop']) {
        const pop = p.values[name];
        if (!pop) continue;
        expect(pop.raw as number, `${p.id} ${name}`).toBeGreaterThanOrEqual(20);
        expect(pop.text).toBe(u.writePercent(pop.raw as number));
      }
    }
    expect(text(place('atlanta-ga'), 'hour[1].pop')).toBe('35%');
    expect(text(place('atlanta-ga'), 'day[0].pop')).toBe('23%');
    expect(text(place('denver-co'), 'hour[1].pop')).toBeUndefined();
  });
  // SCREENS 7: "A line whose values are not on screen on a recorded day is logged as not run, not as passed."
  // Each test below skips itself, with the reason in its name, while the day does not hold the values (D133).
  it('19: column 7 of the Pressure hour chart minus column 1 equals pres.next6 (NOT RUN while the recorded day holds no `pres` field: no column 7)', (context) => {
    const held = day.places.filter((p) => p.values['hour[7].pres'] !== undefined);
    if (held.length === 0) {
      // With no field there is no change either: nothing is shown that the sum could contradict.
      for (const p of day.places) expect(p.values['pres.next6'], p.id).toBeUndefined();
      context.skip();
    }
    for (const p of held) expect(text(p, 'pres.next6'), p.id).toBe(u.writePressureChange(Number(text(p, 'hour[7].pres')) - Number(text(p, 'hour[0].pres'))));
  });
  it('29, 30: a city\'s temperature and wind on the Map are the place\'s own point values (D8), the same as on Places and Now', () => {
    const slot = screenValues(day, 'denver-co');
    for (const p of day.places) {
      expect(slot.get(`city[${p.id}].temp`)?.text, p.id).toBe(text(p, 'now.temp'));
      expect(slot.of(p.id)?.get('now.temp')?.text, p.id).toBe(text(p, 'now.temp'));
      expect(slot.get(`city[${p.id}].wind`)?.text, p.id).toBe(text(p, 'wind.speed'));
      expect(slot.get(`city[${p.id}].gust`)?.text, p.id).toBe(text(p, 'wind.gust'));
    }
    expect(slot.get('city[nampa-id].wind')?.text).toBe('18 mph');
    expect(slot.get('city[nampa-id].gust')?.text).toBe('25 mph');
  });
  it('29, 30: a city that is not a saved place, on its chip and in the Map line (NOT RUN while the recorded day holds no map field: no Map line on temperature or wind)', (context) => {
    const lines = (['temperature', 'wind'] as const).map((layer) => [layer, day.mapWords[layer]?.['map.line']?.text] as const).filter((entry): entry is readonly ['temperature' | 'wind', string] => entry[1] !== undefined);
    if (lines.length === 0) {
      expect(screenValues(day, 'denver-co').get('city[phoenix-az].temp')).toBeUndefined();
      context.skip();
    }
    for (const [layer, line] of lines) {
      // The city the line names first shows, on its chip, the characters the line holds.
      const slot = screenValues(day, 'denver-co', undefined, layer);
      const id = day.cityOrder.named[layer]?.[0];
      expect(id, layer).toBeDefined();
      expect(line, layer).toContain(slot.get(`city[${id}].${layer === 'temperature' ? 'temp' : 'wind'}`)!.text);
      expect(line, layer).toContain(slot.get(`city[${id}].name`)!.text);
    }
  });
  it('31, 33 to 36: the storm\'s gust, hail, top, end time and the order of issued, now and until (NOT RUN while no warning is active at the recorded instant; line 32 runs on the showcase day only)', (context) => {
    if (day.storms.length === 0) {
      expect(day.alerts?.warnings).toEqual([]);
      expect(screenValues(day, 'atlanta-ga').count('storm')).toBe(0);
      context.skip();
    }
    for (const storm of day.storms) {
      const slot = screenValues(day, 'denver-co', storm.id);
      const until = slot.get('storm.untilTime');
      // 35: the two forms of the end time are one instant; 36: issued is not after now, and the end is.
      expect(slot.get('storm.until')?.raw, storm.id).toBe(until?.raw);
      expect(slot.get('warning.issued')!.raw as number, storm.id).toBeLessThanOrEqual(day.instantMs);
      expect(until!.raw as number, storm.id).toBeGreaterThan(day.instantMs);
      // 31, 33, 34: each is written by the units module from its own number, and the hail has its name.
      const gust = slot.get('storm.gust');
      if (gust) expect(gust.text).toBe(u.writeSpeed(gust.raw as number));
      expect(slot.get('storm.hail_name') !== undefined).toBe(slot.get('storm.hail') !== undefined);
      const top = slot.get('storm.top');
      if (top) expect(top.text).toMatch(/^[\d,]+ ft$/);
    }
  });
  it('ids(\'city\') on a day with no map field: the place in view, then the anchors the set knows, each with its name (DATA 7.6)', () => {
    const slot = screenValues(day, 'denver-co');
    expect(slot.ids('city')).toEqual(['denver-co', 'atlanta-ga', 'new-york-ny', 'seattle-wa']);
    expect(slot.count('city')).toBe(4);
    // A saved place that is no anchor is listed while it is the place in view.
    expect(screenValues(day, 'nampa-id').ids('city')).toEqual(['nampa-id', 'denver-co', 'atlanta-ga', 'new-york-ny', 'seattle-wa']);
    expect(slot.ids('city').map((id) => slot.get(`city[${id}].name`)?.text)).toEqual(['Denver', 'Atlanta', 'New York', 'Seattle']);
    // The saved places are still the saved places.
    expect(slot.ids('place')).toEqual(['denver-co', 'nampa-id', 'seattle-wa', 'atlanta-ga', 'new-york-ny']);
  });
  it('37: city.sky is the word of row 62 for city.cloud', () => {
    const slot = screenValues(day, 'denver-co');
    for (const p of day.places) {
      const cloud = slot.get(`city[${p.id}].cloud`)!;
      expect(cloud.text, p.id).toBe(text(p, 'air.cover'));
      expect(slot.get(`city[${p.id}].sky`)?.text, p.id).toBe(u.skyWord(cloud.raw as number));
    }
    expect(day.places.map((p) => `${slot.get(`city[${p.id}].cloud`)?.text} ${slot.get(`city[${p.id}].sky`)?.text}`)).toEqual(['42% Partly cloudy', '15% Mostly clear', '80% Mostly cloudy', '86% Mostly cloudy', '100% Overcast']);
  });
});

describe.skipIf(!existsSync(join(SHOWCASE, 'manifest.json')))('the showcase day: numbers that must agree (SCREENS 7)', () => {
  let shown: SetValues;
  let d: PlaceValues;
  const at = (id: string): PlaceValues => shown.places.find((p) => p.id === id)!;
  const hourAt = (label: string): number => Array.from({ length: d.hourCount }, (_, k) => k).find((k) => text(d, `hour[${k}].label`) === label)!;
  /** The same day through the source, with its map fields: the pressure steps, the cities of the Map and the Map's words. */
  const config = loadConfig();
  const ROOT = join(__dirname, '..');
  const SHOWN_AT = Date.parse('2026-06-19T01:42:00Z');
  const source = createSource(config, parseAddress('/map?mode=capture', config), {
    shipped: (file) => fromDisk(join(ROOT, file)),
    shippedBytes: async (file) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null),
  });
  const through = (address: string): SourceValues => source.values(parseAddress(address, config), SHOWN_AT);
  beforeAll(async () => {
    const set = await diskSet(SHOWCASE);
    shown = setValues(set, 'showcase');
    d = at('denver-co');
    await source.load(parseAddress('/map?mode=capture', config));
  });
  it('is authored: read in Showcase mode, refused as a recorded day and in Live mode', async () => {
    const set = await diskSet(SHOWCASE);
    expect(() => setValues(set, 'recorded')).toThrow(AuthoredError);
    expect(() => setValues(set, 'live', { instantMs: shown.instantMs })).toThrow(AuthoredError);
    expect(shown.instantMs).toBe(Date.parse('2026-06-19T01:42:00Z'));
    expect(shown.saved).toEqual(['denver-co', 'nampa-id', 'seattle-wa', 'atlanta-ga', 'new-york-ny']);
    // The five places held for Search alone carry Now and no forecast (10.3, D33).
    expect(shown.places).toHaveLength(10);
    expect(screenValues(shown, 'denver-co').count('place')).toBe(5);
    // A cell of Places reads another place of the set through `of`; a place the set does not hold has none.
    const cells = screenValues(shown, 'denver-co');
    expect(cells.ids('place').map((id) => cells.of(id)?.get('place.name')?.text)).toEqual(['Denver', 'Nampa', 'Seattle', 'Atlanta', 'New York']);
    expect(cells.ids('place').every((id) => /^-?\d+°$/.test(cells.of(id)?.get('now.temp')?.text ?? ''))).toBe(true);
    expect(cells.of('boise-id')).toBeUndefined();
    expect(shown.places[5]!.values['now.temp']?.text).toMatch(/^-?\d+°$/);
  });
  it('1, 3, 4: now, feels, high and low', () => {
    expect(text(d, 'now.temp')).toBe('64°');
    expect(text(d, 'now.feels')).toBe('62°');
    expect(text(d, 'day[0].high')).toBe('84°');
    expect(text(d, 'day[0].low')).toBe('57°');
  });
  it('2: the condition on Now, in the chip note on Map rain and in the cell on Places; only the short form of row 25 may differ', () => {
    const slot = screenValues(shown, 'denver-co');
    expect(slot.get('now.condition')?.text).toBe('Light rain');
    expect(slot.get('city[denver-co].condition')?.text).toBe('Light rain');
    expect(slot.of('denver-co')?.get('now.condition')?.text).toBe('Light rain');
    expect(slot.get('now.condition_short')?.text).toBe('Light rain');
    for (const id of shown.saved) {
      const now = at(id).values['now.condition']!;
      expect(slot.get(`city[${id}].condition`)?.text, id).toBe(now.text);
      expect(slot.of(id)?.get('now.condition')?.text, id).toBe(now.text);
      expect(slot.of(id)?.get('now.condition_short')?.text, id).toBe(now.short);
    }
    // The one place whose short form differs: the cell on Places says "Storms".
    expect([text(at('atlanta-ga'), 'now.condition'), at('atlanta-ga').values['now.condition']?.short]).toEqual(['Thunderstorms', 'Storms']);
    expect(through('/map?mode=capture').get('city[denver-co].condition')?.text).toBe('Light rain');
  });
  it('5: every day high and low, days 1 to 6', () => {
    const want = [['FRI', '86°', '58°'], ['SAT', '88°', '60°'], ['SUN', '91°', '62°'], ['MON', '85°', '59°'], ['TUE', '74°', '54°'], ['WED', '79°', '55°']];
    const slot = screenValues(shown, 'denver-co');
    for (let day = 1; day <= 6; day++) {
      expect([text(d, `day[${day}].name`), text(d, `day[${day}].high`), text(d, `day[${day}].low`)], `day ${day}`).toEqual(want[day - 1]);
      // Now's week row and This week read the same two names: one value each.
      expect([slot.get(`day[${day}].high`)?.text, slot.get(`day[${day}].low`)?.text]).toEqual(want[day - 1]!.slice(1));
      expect(text(d, `day[${day}].high`)).toBe(u.writeTemp(d.values[`day[${day}].high`]!.raw as number));
    }
  });
  it('6: the hour temperatures', () => {
    const want: [string, string][] = [['9 PM', '61°'], ['11 PM', '59°'], ['12 AM', '59°'], ['1 AM', '58°'], ['3 AM', '57°'], ['5 AM', '57°'], ['6 AM', '58°'], ['7 AM', '61°']];
    for (const [label, temp] of want) expect(text(d, `hour[${hourAt(label)}].temp`), label).toBe(temp);
  });
  it('7, 28: hour[1] is 8 PM, the first of the list on Now, and its chance is the day chance', () => {
    expect(text(d, 'hour[1].label')).toBe('8 PM');
    expect(d.listFrom).toBe(1);
    expect(text(d, 'hour[1].pop')).toBe('40%');
    expect(text(d, 'day[0].pop')).toBe('40%');
  });
  it('8: the low is not above any hour of tonight, the high not below now', () => {
    for (let k = 1; k <= hourAt('5 AM'); k++) expect(num(d, `hour[${k}].temp`)).toBeGreaterThanOrEqual(num(d, 'day[0].low'));
    expect(num(d, 'day[0].high')).toBeGreaterThanOrEqual(num(d, 'now.temp'));
  });
  it('9 to 13: wind', () => {
    expect(text(d, 'wind.speed')).toBe('9 mph');
    expect(text(d, 'wind.gust')).toBe('17 mph');
    expect(text(d, 'wind.dir')).toBe('W');
    expect(text(d, 'wind.dir_words')).toBe('From the west');
    expect(text(d, 'wind.deg')).toBe('270°');
    expect(text(d, 'wind.scale')).toBe('Gentle breeze');
    expect(CHART.map((k) => text(d, `hour[${k}].wind`))).toEqual(['9', '8', '7', '6', '5', '5', '4', '4']);
    expect(text(d, 'wind.outlook')).toBe('Easing to 4 mph overnight.');
  });
  it('14 to 17: humidity', () => {
    expect(text(d, 'hum.value')).toBe('71%');
    expect(text(d, 'hum.dew')).toBe('54°');
    expect(text(d, 'hum.low_tonight')).toBe('64%');
    expect(text(d, 'hum.comfort')).toBe('Comfortable');
    expect(CHART.map((k) => text(d, `hour[${k}].hum`))).toEqual(['71', '70', '66', '64', '65', '67', '69', '71']);
  });
  it('18, 20: pressure', () => {
    expect(text(d, 'pres.value')).toBe('29.92 in');
    expect(text(d, 'hour[0].pres')).toBe('29.92');
    expect(text(d, 'pres.past3')).toBe('+0.01 in');
    expect(text(d, 'pres.trend')).toBe('Steady');
  });
  it('21 to 24: the sun', () => {
    expect(text(d, 'sun.set')).toBe('8:30 PM');
    expect(text(d, 'sun.rise')).toBe('5:32 AM');
    expect(text(d, 'sun.daylight')).toBe('14 h 58 min');
    expect(text(d, 'sun.until')).toBe('In 48 minutes');
    expect(text(d, 'sun.last_light')).toBe('9:03 PM');
  });
  it('25 to 27: the time, the date and each place in its own zone', () => {
    expect(text(d, 'place.time')).toBe('7:42 PM');
    expect(text(d, 'place.date')).toBe('Thursday, June 18');
    expect(shown.places.slice(0, 5).map((p) => text(p, 'place.time'))).toEqual(['7:42 PM', '7:42 PM', '6:42 PM', '9:42 PM', '9:42 PM']);
  });
  it('19: column 7 of the Pressure hour chart minus column 1 equals pres.next6', () => {
    const v = through('/pressure?mode=capture');
    const columns = CHART.map((k) => v.get(`hour[${k}].pres`)?.text);
    expect(columns).toEqual(['29.92', '29.92', '29.93', '29.94', '29.95', '29.96', '29.97', '29.98']);
    expect(v.get('pres.next6')?.text).toBe('+0.05 in');
    expect(u.writePressureChange(Number(columns[6]) - Number(columns[0]))).toBe(v.get('pres.next6')?.text);
    expect(v.get('pres.value')?.text).toBe(`${columns[0]} in`);
  });
  it('29: the saved cities', () => {
    expect(text(at('seattle-wa'), 'now.temp')).toBe('63°');
    expect(text(at('atlanta-ga'), 'now.temp')).toBe('79°');
    expect(text(at('new-york-ny'), 'now.temp')).toBe('75°');
  });
  it('29: a city\'s temperature is the same on its chip (Map rain and Map temperature), on Places, in Search and in the Map line', async () => {
    const rain = through('/map?mode=capture');
    const temperature = through('/map?mode=capture&layer=temperature');
    for (const [id, temp] of [['denver-co', '64°'], ['seattle-wa', '63°'], ['atlanta-ga', '79°'], ['new-york-ny', '75°'], ['phoenix-az', '103°'], ['el-paso-tx', '96°']] as const) {
      expect(rain.get(`city[${id}].temp`)?.text, id).toBe(temp);
      expect(temperature.get(`city[${id}].temp`)?.text, id).toBe(temp);
    }
    // Places and Search: the saved places' own values.
    for (const id of ['seattle-wa', 'atlanta-ga', 'new-york-ny']) expect(rain.of(id)?.get('now.temp')?.text, id).toBe(rain.get(`city[${id}].temp`)?.text);
    // Search opens the whole place list: the page waits for the address it draws (src/app/main.tsx, `setAddress`), and so does this.
    await source.load(parseAddress('/search?mode=capture&q=seattle', config));
    const search = through('/search?mode=capture&q=seattle');
    const row = search.ids('result').indexOf('seattle-wa');
    expect(row).toBeGreaterThanOrEqual(0);
    expect(search.get(`result[${row}].temp`)?.text).toBe('63°');
    // The Map line names the warmest headline city with the chip's own characters.
    expect(temperature.get('map.line')?.text).toBe(`${temperature.get('city[phoenix-az].temp')?.text} in Phoenix. Cooler behind the rain in Denver.`);
  });
  it('30: a city\'s wind on its chip and in the Map line', () => {
    const wind = through('/map?mode=capture&layer=wind');
    expect(wind.get('city[omaha-ne].wind')?.text).toBe('21 mph');
    expect(wind.get('city[albuquerque-nm].wind')?.text).toBe('12 mph');
    expect(wind.get('map.line')?.text).toBe(`South at ${wind.get('city[omaha-ne].wind')?.text} in Omaha. Gusts to ${wind.get('storm.gust')?.text} near Atlanta.`);
    // The saved places show their point values (D8): Denver's chip is the reading on Now.
    expect(wind.get('city[denver-co].wind')?.text).toBe(text(d, 'wind.speed'));
    expect(wind.get('city[denver-co].gust')?.text).toBe(text(d, 'wind.gust'));
  });
  it('31: storm.gust on the storm chip on Map wind, in the Map wind line, on Storm and in the Warning hazard', () => {
    const wind = through('/map?mode=capture&layer=wind&place=atlanta-ga');
    expect(wind.get('storm.gust')?.text).toBe('70 mph');
    expect(wind.get('city[atlanta-ga].gust')?.text).toBe('70 mph');
    expect(wind.get('map.line')?.text).toContain('Gusts to 70 mph near Atlanta.');
    expect(wind.get('warning.hazard')?.text).toContain('70 mph wind gusts');
  });
  it('37: city.sky is the word of row 62 for city.cloud', () => {
    const cloud = through('/map?mode=capture&layer=cloud');
    expect([cloud.get('city[denver-co].cloud')?.text, cloud.get('city[denver-co].sky')?.text]).toEqual(['70%', 'Mostly cloudy']);
    const cities = ['denver-co', 'atlanta-ga', 'seattle-wa', 'new-york-ny', 'nampa-id', 'phoenix-az', 'chicago-il', 'miami-fl', 'dallas-tx', 'los-angeles-ca', 'san-francisco-ca', 'minneapolis-mn', 'omaha-ne', 'albuquerque-nm', 'el-paso-tx'];
    for (const id of cities) {
      const cover = cloud.get(`city[${id}].cloud`);
      expect(cover, id).toBeDefined();
      expect(cloud.get(`city[${id}].sky`)?.text, id).toBe(u.skyWord(cover!.raw as number));
    }
    expect(cities.map((id) => cloud.get(`city[${id}].cloud`)?.text)).toEqual(['70%', '96%', '100%', '30%', '30%', '0%', '100%', '10%', '10%', '5%', '35%', '40%', '20%', '10%', '0%']);
    // Without the fields the saved places still give both, from their own sky cover.
    expect(screenValues(shown, 'denver-co').get('city[denver-co].sky')?.text).toBe('Mostly cloudy');
  });
  it('31 to 36: the storm over Atlanta', () => {
    const slot = screenValues(shown, 'atlanta-ga');
    expect(at('atlanta-ga').kind).toBe('thunderstorm');
    expect(slot.get('storm.event')?.text).toBe('SEVERE THUNDERSTORM WARNING');
    expect(slot.get('storm.until')?.text).toBe('Until 11:00 PM EDT');
    expect(slot.get('storm.dir')?.text).toBe('NE');
    expect(slot.get('storm.speed')?.text).toBe('25 mph');
    expect(slot.get('storm.gust')?.text).toBe('70 mph');
    expect(slot.get('storm.hail')?.text).toBe('1.00 in');
    expect(slot.get('storm.hail_name')?.text).toBe('Quarter size');
    expect(slot.get('warning.issued')?.text).toBe('9:38 PM EDT');
    expect(slot.get('warning.office')?.text).toBe('National Weather Service Peachtree City GA');
    expect(slot.get('warning.hazard')?.text).toBe('70 mph wind gusts and quarter size hail.');
    expect(slot.get('warning.text')?.text).toMatch(/^At 9:38 PM EDT, a severe thunderstorm was located over /);
  });
  it('ids(\'city\'): the candidates for a chip in the order of R24 (DATA 7.6): Denver, Atlanta, on wind Omaha, then the other nine anchors (New York before Chicago), and no other city', () => {
    const ANCHORS = ['denver-co', 'atlanta-ga', 'phoenix-az', 'new-york-ny', 'chicago-il', 'seattle-wa', 'miami-fl', 'dallas-tx', 'los-angeles-ca', 'san-francisco-ca', 'minneapolis-mn'];
    const rest = ANCHORS.slice(2);
    expect(through('/map?mode=capture').ids('city')).toEqual(['denver-co', 'atlanta-ga', ...rest]);
    expect(through('/map?mode=capture&layer=wind').ids('city')).toEqual(['denver-co', 'atlanta-ga', 'omaha-ne', ...rest]);
    // Temperature names Phoenix and Denver, cloud names anchors alone: the same eleven, the named ones first.
    expect(through('/map?mode=capture&layer=temperature').ids('city')).toEqual(['denver-co', 'atlanta-ga', ...rest]);
    expect([...through('/map?mode=capture&layer=cloud').ids('city')].sort()).toEqual([...ANCHORS].sort());
    expect(through('/map?mode=capture&layer=cloud').ids('city').slice(0, 2)).toEqual(['denver-co', 'atlanta-ga']);
    // The place in view stands first; a saved place that is no anchor is a candidate only while it is in view.
    expect(through('/map?mode=capture&place=nampa-id').ids('city')).toEqual(['nampa-id', 'atlanta-ga', 'denver-co', ...rest]);
    expect(through('/map?mode=capture&layer=wind&place=atlanta-ga').ids('city')).toEqual(['atlanta-ga', 'omaha-ne', 'denver-co', ...rest]);
    // The count is the list's, every candidate has its name, and the saved places are not this list.
    const wind = through('/map?mode=capture&layer=wind');
    expect(wind.count('city')).toBe(12);
    expect(wind.ids('city').map((id) => wind.get(`city[${id}].name`)?.text)).toEqual(['Denver', 'Atlanta', 'Omaha', 'Phoenix', 'New York', 'Chicago', 'Seattle', 'Miami', 'Dallas', 'Los Angeles', 'San Francisco', 'Minneapolis']);
    expect(wind.ids('place')).toEqual(['denver-co', 'nampa-id', 'seattle-wa', 'atlanta-ga', 'new-york-ny']);
    // Every chip's value is what the data gives for that city (7.6): a value, or the name alone.
    for (const id of wind.ids('city')) expect(wind.get(`city[${id}].wind`)?.text, id).toMatch(/^(\d+ mph|Calm)$/);
  });
  it('R12, the warning of the place in view: Atlanta lies inside one at the showcase moment (event, until, the storm\'s id); Denver lies inside none', () => {
    const atlanta = through('/now?mode=capture&place=atlanta-ga');
    expect(atlanta.get('place.warning' as never)?.text).toBe('Severe Thunderstorm Warning');
    expect(atlanta.get('place.warning_until' as never)?.text).toBe('Until 11:00 PM EDT');
    expect(atlanta.get('place.warning_until' as never)).toEqual(atlanta.get('storm.until'));
    expect(atlanta.get('place.warning' as never)?.raw).toBe(atlanta.get('storm.event')?.raw);
    expect(atlanta.get('place.warning' as never)?.spoken).toBe('Severe Thunderstorm Warning');
    expect(atlanta.get('place.warning_until' as never)?.short).toBe(atlanta.get('storm.until')?.short);
    // The id is the one `ids('storm')` lists and the address takes as `storm=`.
    const id = atlanta.get('place.warning_storm' as never)?.raw;
    expect(atlanta.ids('storm')).toEqual([id]);
    expect(through(`/storm?mode=capture&storm=${String(id)}`).get('storm.place')?.text).toBe('Atlanta');
    // Denver: `storm.*` still reads the first storm (the Storm screen's fallback), and the place says it lies in none.
    const denver = through('/now?mode=capture');
    expect(denver.get('storm.event')?.raw).toBe('Severe Thunderstorm Warning');
    for (const name of ['place.warning', 'place.warning_until', 'place.warning_storm']) expect(denver.get(name as never), name).toBeUndefined();
    // Every other place of the day, and a cell of Places read through `of`.
    for (const id of ['nampa-id', 'seattle-wa', 'new-york-ny']) expect(denver.of(id)?.get('place.warning' as never), id).toBeUndefined();
    expect(denver.of('atlanta-ga')?.get('place.warning_storm' as never)?.raw).toBe(id);
    // The recorded day: the place in view lies inside no warning.
    expect(text(place('denver-co'), 'place.warning')).toBeUndefined();
  });
  it('ids(\'city\') with the two storm kinds: the city under the Tornado Warning stands before the city under the thunderstorm warning (R24, 8.2)', async () => {
    const ALERTS = 'data/showcase/day/alerts.json';
    const first = JSON.parse(readFileSync(join(ROOT, ALERTS), 'utf8')) as { features: { id: string; geometry: unknown; properties: Record<string, unknown> }[] };
    const storm = first.features[0]!;
    // A second warning, of the other kind, over Dallas: an anchor, and no saved place. Its storm stands over Dallas
    // too and has its own tracking code, so Dallas is its storm place (8.1).
    const tornado = {
      ...storm,
      id: `${storm.id}.tornado`,
      geometry: { type: 'Polygon', coordinates: [[[-97.1, 32.5], [-97.1, 33.1], [-96.4, 33.1], [-96.4, 32.5], [-97.1, 32.5]]] },
      properties: { ...storm.properties, '@id': `${String(storm.properties['@id'])}.tornado`, id: `${String(storm.properties.id)}.tornado`, event: 'Tornado Warning', areaDesc: 'Dallas, TX', parameters: { ...(storm.properties.parameters as Record<string, unknown>), eventMotionDescription: ['2026-06-19T01:38:00-00:00...storm...240DEG...22KT...32.80,-96.75'], VTEC: ['/O.NEW.KFWD.TO.W.0007.260619T0138Z-260619T0300Z/'] } },
    };
    const ANCHORS = ['denver-co', 'atlanta-ga', 'phoenix-az', 'new-york-ny', 'chicago-il', 'seattle-wa', 'miami-fl', 'dallas-tx', 'los-angeles-ca', 'san-francisco-ca', 'minneapolis-mn'];
    const rest = ANCHORS.filter((id) => !['denver-co', 'atlanta-ga', 'dallas-tx'].includes(id));
    for (const features of [[storm, tornado], [tornado, storm]]) {
      const two = createSource(config, parseAddress('/map?mode=capture', config), {
        shipped: async (file) => (file === ALERTS ? { ...first, features } : fromDisk(join(ROOT, file))),
        shippedBytes: async (file) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null),
      });
      await two.load(parseAddress('/map?mode=capture', config));
      const values = (address: string): SourceValues => two.values(parseAddress(address, config), SHOWN_AT);
      expect(values('/map?mode=capture').count('storm')).toBe(2);
      // The place in view, the tornado's city, the thunderstorm's city, then the anchors that are left, each once.
      expect(values('/map?mode=capture').ids('city')).toEqual(['denver-co', 'dallas-tx', 'atlanta-ga', ...rest]);
      // The place in view stands first even when it is under the later storm, and is not listed twice.
      expect(values('/map?mode=capture&place=atlanta-ga').ids('city').slice(0, 3)).toEqual(['atlanta-ga', 'dallas-tx', 'denver-co']);
      for (const layer of ['temperature', 'wind', 'cloud']) {
        const ids = values(`/map?mode=capture&layer=${layer}`).ids('city');
        expect(ids.slice(0, 3), layer).toEqual(['denver-co', 'dallas-tx', 'atlanta-ga']);
        expect(new Set(ids).size, layer).toBe(ids.length);
      }
    }
    // The day as shipped has the one storm: Atlanta alone stands under a warning.
    expect(through('/map?mode=capture').ids('city').slice(0, 3)).toEqual(['denver-co', 'atlanta-ga', 'phoenix-az']);
  });
  it('result[n].temp and result[n].icon: every row of "Sea" has both (DATA 10, the Search rows); a row of a place the set does not hold has name and state alone (3.10)', () => {
    const sea = through('/search?mode=capture&q=Sea');
    const rows = (v: SourceValues): string[] => v.ids('result').map((id, n) => [id, v.get(`result[${n}].name`)?.text, v.get(`result[${n}].state`)?.text, v.get(`result[${n}].icon`)?.raw, v.get(`result[${n}].temp`)?.text].filter((word) => word !== undefined).join(' | '));
    expect(rows(sea)).toEqual([
      'seattle-wa | Seattle | Washington | I27 | 63°',
      'seatac-wa | SeaTac | Washington | I27 | 62°',
      'seaside-ca | Seaside | California | I27 | 59°',
      'seal-beach-ca | Seal Beach | California | I01 | 70°',
      'searcy-ar | Searcy | Arkansas | I06 | 79°',
      'seagoville-tx | Seagoville | Texas | I06 | 91°',
    ]);
    // A row's temperature and icon are the place's own, the ones Now and Places show (SCREENS 7).
    sea.ids('result').forEach((id, n) => {
      expect(sea.get(`result[${n}].temp`)?.text, id).toBe(sea.of(id)?.get('now.temp')?.text);
      expect(sea.get(`result[${n}].icon`)?.raw, id).toBe(sea.of(id)?.get('now.condition')?.raw);
    });
    // No row has one of the two without the other, on any text.
    for (const q of ['Sea', 'Den', 'Chic', 'Omaha', 'New', 'Atl', 'Nam']) {
      const v = through(`/search?mode=capture&q=${q}`);
      v.ids('result').forEach((id, n) => expect(v.get(`result[${n}].temp`) === undefined, `${q} ${id}`).toBe(v.get(`result[${n}].icon`) === undefined));
    }
    // Showcase asks no source: a place the day does not hold shows name and state only (3.10's ladder).
    expect(rows(through('/search?mode=capture&q=Den')).slice(0, 2)).toEqual(['denver-co | Denver | Colorado | I16 | 64°', 'denton-tx | Denton | Texas']);
  });
  it('place.lat, place.lon and place.elevation_m: where each place stands, the very numbers its sun is computed from', () => {
    // What the data gives on the showcase day. Denver's height is the fixture's own, in its manifest (5.2, D16); the
    // other four stand at their grid cell's height, from the HOURLY reply of the set.
    const STANDS: Record<string, [number, number, number]> = {
      'denver-co': [39.7392, -104.9903, 1609],
      'nampa-id': [43.5407, -116.5635, 776.0208],
      'seattle-wa': [47.6062, -122.3321, 73.152],
      'atlanta-ga': [33.749, -84.388, 305.1048],
      'new-york-ny': [40.7128, -74.006, 2.1336],
    };
    expect(shown.saved).toEqual(Object.keys(STANDS));
    for (const id of shown.saved) {
      const slot = through(`/now?mode=capture&place=${id}`);
      const stands = (['place.lat', 'place.lon', 'place.elevation_m'] as const).map((name) => slot.get(name)?.raw);
      expect(stands, id).toEqual(STANDS[id]);
      // The sun of these three numbers is the sun the place's values hold.
      const times = sky.sunTimes(SHOWN_AT, { latitude: stands[0] as number, longitude: stands[1] as number, elevationM: stands[2] as number });
      expect(slot.get('sun.rise')?.raw, id).toBe(u.nearestMinute(times.sunriseMs!));
      expect(slot.get('sun.set')?.raw, id).toBe(u.nearestMinute(times.sunsetMs!));
    }
  });
  it('34, 35, 36: the cloud top, the end time in both forms, and the order of issued, now and until', () => {
    const slot = screenValues(shown, 'atlanta-ga');
    expect(slot.get('storm.top')?.text).toBe('50,000 ft');
    expect(slot.get('storm.untilTime')?.text).toBe('11:00 PM EDT');
    expect(slot.get('storm.untilTime')?.short).toBe('11 PM EDT');
    expect([slot.get('storm.until')?.text, slot.get('storm.until')?.short]).toEqual(['Until 11:00 PM EDT', 'until 11 PM EDT']);
    expect(screenValues(shown, 'atlanta-ga', undefined, 'rain').get('map.line')?.text).toBe(`Thunderstorms ${slot.get('storm.until')?.short}.`);
    const issued = slot.get('warning.issued')!.raw as number;
    const until = slot.get('storm.untilTime')!.raw as number;
    expect(issued).toBeLessThanOrEqual(shown.instantMs);
    expect(until).toBeGreaterThan(shown.instantMs);
    expect(at('atlanta-ga').values['place.time']?.text).toBe('9:42 PM');
  });
  it('38: the moon', () => {
    expect(text(d, 'moon.lit')).toBe('21%');
    expect(text(d, 'moon.phase')).toBe('Waxing crescent');
  });
  it('39: rain-free by 10 PM in every sentence and in the hour icons', () => {
    expect(text(d, 'tonight.summary')).toContain('Rain ends by 10 PM.');
    expect(screenValues(shown, 'denver-co').get('places.line')?.text).toBe('Rain ends in Denver by 10 PM. Quiet elsewhere.');
    expect(screenValues(shown, 'denver-co').get('places.headline')?.text).toBe('Storms over Atlanta.');
    expect(['I11', 'I12', 'I13', 'I14', 'I15', 'I17']).not.toContain(text(d, `hour[${hourAt('10 PM')}].icon`));
  });
});

const KINDS = join(SHOWCASE, '..', 'kinds');
describe.skipIf(!existsSync(KINDS))('the showcase kinds: each set gives its own kind (section 4)', () => {
  const keys = existsSync(KINDS) ? readdirSync(KINDS).sort() : ['none'];
  it.each(keys)('%s', async (key) => {
    const shown = setValues(await diskSet(join(KINDS, key)), 'showcase');
    expect(shown.places[0]!.kind).toBe(key);
    expect(shown.places[0]!.values['now.temp']?.text).toMatch(/^-?\d+°$/);
  });

  // Fault 28 (`kit/FAULTS.md`): a kind's set is a base week with the kind laid over its own day, as `rainbow` is
  // (DATA 10.10: a summer base and a winter base; the lead's ruling of Dec 5, 2026, 4:36 PM MT). A week of one day
  // seven times does not read as a week.
  /** A week reads as a week from this many different days of its six after today on. */
  const DAYS_APART = 4;
  it.each(keys)('%s: its week is not one day seven times', async (key) => {
    if (key === 'none') return;
    expect(weekOf(setValues(await diskSet(join(KINDS, key)), 'showcase')).size).toBeGreaterThanOrEqual(DAYS_APART);
  });
});
/** The different days of a set's week after today: each day's high, low, icon and chance of rain as one text. */
function weekOf(shown: ReturnType<typeof setValues>): Set<string> {
  const place = shown.places[0]!;
  const days = new Set<string>();
  for (let d = 1; d < place.dayCount; d += 1) days.add(['high', 'low', 'icon', 'pop'].map((part) => String(place.values[`day[${d}].${part}`]?.raw)).join(' '));
  return days;
}

describe('40 (SCREENS 7): no string of the copy file is typed a second time in src/data', () => {
  // The values module writes with the copy file's own strings. A quoted string in src/data that is, letter for
  // letter, a string of the copy file is a second place, unless it is a word of the data itself: those are listed
  // here by file, each with its reason. `src/data/astro/` is not read here: it is the stage's.
  const DATA_WORDS: Record<string, Record<string, string>> = {
    'parse.ts': { FORECAST: 'the name of the reply of DATA 3.1, in the reader\'s own message' },
    'zones.ts': { '-': 'the separator inside a place id' },
    'regions.ts': {
      NE: 'the postal code of Nebraska',
      'Great Lakes': 'a region of DATA 3.11, its own list: not the Map title of R22',
      California: 'a region of DATA 3.11',
      Southwest: 'a region of DATA 3.11',
      '-': 'the separator inside the id of a seat of the rain',
    },
    'shippedTowns.ts': { Central: 'the name of a town, in the list of the shipped sets\' towns', NE: 'the postal code of Nebraska' },
    'states.ts': { California: 'the name of the state, in the list of states' },
    'storm.ts': { HAZARD: 'a marker in the warning\'s own text', SOURCE: 'a marker in the warning\'s own text', IMPACT: 'a marker in the warning\'s own text' },
    'units.ts': { mph: 'a unit code of the replies', mi: 'a unit code of the replies', percent: 'a unit code of the replies', '-': 'the sign of an offset in an ISO time' },
    'values.ts': { Cancel: 'the message type of the ALERTS reply', 'Tornado Warning': 'the event name of the ALERTS reply', 'Severe Thunderstorm Warning': 'the event name of the ALERTS reply' },
  };
  const phrases = new Set<string>();
  const gather = (value: unknown): void => {
    if (typeof value === 'string') phrases.add(value);
    else if (Array.isArray(value)) value.forEach(gather);
    else if (value !== null && typeof value === 'object') Object.values(value).forEach(gather);
  };
  gather(copy);
  const DIR = join(__dirname, '..', 'src', 'data');
  const filesOf = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? (entry.name === 'astro' ? [] : filesOf(join(dir, entry.name))) : /\.tsx?$/.test(entry.name) ? [join(dir, entry.name)] : []));
  /** Every quoted string of a file, comments left out. */
  const stringsOf = (file: string): string[] => {
    const code = readFileSync(file, 'utf8').split('\n').filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line)).join('\n');
    return [...code.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g)].map((found) => (found[1] ?? found[2] ?? found[3] ?? '').replace(/\\'/g, "'"));
  };

  it('holds the copy file\'s strings to compare with', () => {
    expect(phrases.size).toBeGreaterThan(250);
    expect(filesOf(DIR).length).toBeGreaterThan(15);
  });
  it('40: a quoted string that is a string of the copy file is a word of the data itself, and nothing else', () => {
    const second: string[] = [];
    const used = new Set<string>();
    for (const file of filesOf(DIR)) {
      const name = file.slice(DIR.length + 1);
      for (const text of stringsOf(file)) {
        if (!phrases.has(text)) continue;
        if (DATA_WORDS[name]?.[text] !== undefined) used.add(`${name}: ${text}`);
        else second.push(`${name}: ${text}`);
      }
    }
    expect(second).toEqual([]);
    // No reason is kept for a word that is no longer there.
    expect(Object.entries(DATA_WORDS).flatMap(([name, words]) => Object.keys(words).map((text) => `${name}: ${text}`)).filter((entry) => !used.has(entry))).toEqual([]);
  });
  it('40: no phrase of two words or more of the copy file stands inside a longer string of src/data', () => {
    const inside: string[] = [];
    const long = [...phrases].filter((phrase) => phrase.includes(' ') && phrase.length >= 8);
    for (const file of filesOf(DIR)) {
      for (const text of stringsOf(file)) for (const phrase of long) if (text !== phrase && text.includes(phrase)) inside.push(`${file.slice(DIR.length + 1)}: ${phrase}`);
    }
    expect(inside).toEqual([]);
  });
});
