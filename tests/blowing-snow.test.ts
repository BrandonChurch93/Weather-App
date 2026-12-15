// BLOWING SNOW IS NOT A BLIZZARD (a lab step of DATA on the table of kit/spec/DATA.md 4.3, Dec 15, 2026).
// SEEN on Live that day at Pinedale, Wyoming, 4:40 PM its time: the hours 5 PM to 7 PM stood as "Blizzard" and the Week
// said "Today, blizzard" where NWS said "Chance Snow Showers And Patchy Blowing Snow" at 20 mph. NWS draws its icon
// `blizzard` for any blowing snow. MEASURED the same hour from api.weather.gov: 23 hours at 7 places carried that icon,
// at 17 to 30 mph, none in NWS's own words a blizzard, and no Blizzard Warning stood anywhere. Held here on the function
// and on the replies of the recorded day 20261205T0639Z read as Live, with Denver given the words those places had,
// and on the made blizzard, which stays a blizzard.
import { beforeAll, describe, expect, it } from 'vitest';
import { join } from 'node:path';
import { BLIZZARD_FROM_MPH, blowingSnowCode } from '../src/data/codes';
import { setValues, type RawSet } from '../src/data/load';
import type { PlaceValues } from '../src/data/values';
import { diskSet, RECORDED } from './dataSet';

describe('the code `blizzard` by the source\'s own wind and words', () => {
  it('the line is NWS\'s own: 35 mph', () => {
    expect(BLIZZARD_FROM_MPH).toBe(35);
  });
  it('blowing snow under 35 mph is snow when snow falls, else no code at all', () => {
    expect(blowingSnowCode(20, 'Chance Snow Showers And Patchy Blowing Snow')).toBe('snow');
    expect(blowingSnowCode(25, 'Snow Showers Likely And Areas Of Blowing Snow')).toBe('snow');
    expect(blowingSnowCode(26, 'Chance Light Snow And Patchy Blowing Snow')).toBe('snow');
    expect(blowingSnowCode(23, 'Patchy Blowing Snow')).toBeNull();
    expect(blowingSnowCode(34.9, 'Blowing Snow')).toBeNull();
    expect(blowingSnowCode(null, null)).toBeNull();
  });
  it('a blizzard by its wind or by the source\'s word stays a blizzard', () => {
    expect(blowingSnowCode(35, 'Patchy Blowing Snow')).toBe('blizzard');
    expect(blowingSnowCode(38, 'Heavy Snow And Blowing Snow')).toBe('blizzard');
    expect(blowingSnowCode(20, 'Blizzard')).toBe('blizzard');
    expect(blowingSnowCode(null, 'Blizzard Conditions')).toBe('blizzard');
  });
});

type Files = Record<string, { properties: Record<string, unknown> }>;
const KMH_PER_MPH = 1.609344;
const ICON = 'https://api.weather.gov/icons/land/night/blizzard,40?size=small';
const word = (weather: string, intensity: string | null, coverage: string) => ({ coverage, weather, intensity });

describe('through the values: hours and a day NWS draws with its blizzard icon', () => {
  const INSTANT = Date.parse('2026-12-05T06:39:00Z');
  let raw: RawSet;
  /** Denver with every hour and the first two periods of its week in the icon `blizzard`, at `mph`, under NWS's `words`. */
  const denver = (mphSaid: number, words: string, falls: boolean): PlaceValues => {
    const files = structuredClone(raw.files) as Files;
    const grid = files['grid/denver-co.json']!.properties as { windSpeed: { values: { value: number }[] }; weather: { values: { value: unknown }[] } };
    for (const span of grid.windSpeed.values) span.value = mphSaid * KMH_PER_MPH;
    for (const span of grid.weather.values) span.value = [...(falls ? [word('snow_showers', 'light', 'chance')] : []), word('blowing_snow', null, 'patchy')];
    for (const name of ['hourly/denver-co.json', 'forecast/denver-co.json']) {
      const periods = files[name]!.properties.periods as { icon: string; shortForecast: string; windSpeed: string }[];
      (name.startsWith('hourly') ? periods : periods.slice(0, 2)).forEach((period) => {
        period.icon = ICON;
        period.shortForecast = words;
        period.windSpeed = `${mphSaid} mph`;
      });
    }
    return setValues({ manifest: raw.manifest, files }, 'live', { instantMs: INSTANT, currentPlace: 'denver-co' }).places.find((one) => one.id === 'denver-co')!;
  };
  const hours = (place: PlaceValues): string[] => [2, 3, 4, 5, 6].map((k) => place.values[`hour[${k}].icon`]?.short ?? '');
  beforeAll(async () => {
    raw = await diskSet(RECORDED);
  });
  it('chance of snow showers and patchy blowing snow at 20 mph: the hours and the day say light snow', () => {
    const place = denver(20, 'Chance Snow Showers And Patchy Blowing Snow', true);
    for (const one of hours(place)) expect(one).toBe('Light snow');
    expect(place.values['day[0].icon']?.short).toBe('Light snow');
  });
  it('patchy blowing snow alone at 23 mph: the hours and the day say the sky, never a blizzard and never snow', () => {
    const place = denver(23, 'Patchy Blowing Snow', false);
    const said = [...hours(place), place.values['day[0].icon']?.short ?? ''];
    expect(said.length).toBe(6);
    for (const one of said) {
      expect(one).not.toBe('');
      expect(one).not.toMatch(/blizzard|snow/i);
    }
  });
  it('the same words at 38 mph: a blizzard', () => {
    const place = denver(38, 'Snow Showers And Areas Of Blowing Snow', true);
    for (const one of hours(place)) expect(one).toBe('Blizzard');
    expect(place.values['day[0].icon']?.short).toBe('Blizzard');
  });
});

describe('through the values: a station that reports blowing snow now', () => {
  const INSTANT = Date.parse('2026-12-05T06:39:00Z');
  const STATIONS = ['KBJC', 'KBKF', 'KAPA', 'KEIK'];
  /** Denver's stations reporting `words` under NWS's blizzard icon, at `mphSaid`, ten minutes before the instant. */
  const denver = async (mphSaid: number, words: string): Promise<PlaceValues> => {
    const raw = await diskSet(RECORDED);
    const files = structuredClone(raw.files) as Files;
    for (const id of STATIONS) {
      const p = files[`obs/${id}.json`]!.properties as { timestamp: string; icon: string; textDescription: string; windSpeed: { value: number | null } };
      p.timestamp = new Date(INSTANT - 600000).toISOString();
      p.icon = 'https://api.weather.gov/icons/land/night/blizzard?size=medium';
      p.textDescription = words;
      p.windSpeed.value = mphSaid * KMH_PER_MPH;
    }
    return setValues({ manifest: raw.manifest, files }, 'live', { instantMs: INSTANT, currentPlace: 'denver-co' }).places.find((one) => one.id === 'denver-co')!;
  };
  it('blowing snow at 25 mph is not a blizzard: the kind is not `blizzard` and the word is not Blizzard', async () => {
    const place = await denver(25, 'Blowing Snow');
    expect(place.kind).not.toBeNull();
    expect(place.kind).not.toBe('blizzard');
    expect(place.kind).not.toBe('snow');
    expect(place.values['now.condition']?.text ?? '').not.toMatch(/blizzard|snow/i);
  });
  it('light snow and blowing snow at 25 mph is light snow', async () => {
    const place = await denver(25, 'Light Snow and Blowing Snow');
    expect(place.kind).toBe('snow');
    expect(place.values['now.condition']?.text).toBe('Light snow');
  });
  it('the same report at 40 mph is a blizzard', async () => {
    const place = await denver(40, 'Light Snow and Blowing Snow');
    expect(place.kind).toBe('blizzard');
    expect(place.values['now.condition']?.text).toBe('Blizzard');
  });
});

describe('the made blizzard stays a blizzard', () => {
  it('its kind, its condition, its hours and its day', async () => {
    const made = await diskSet(join(__dirname, '..', 'data', 'showcase', 'kinds', 'blizzard'));
    const place = setValues(made, 'showcase').places[0]!;
    expect(place.kind).toBe('blizzard');
    expect(place.values['now.condition']?.text).toBe('Blizzard');
    for (const k of [2, 3, 4, 5]) expect(place.values[`hour[${k}].icon`]?.short).toBe('Blizzard');
    expect(place.values['day[0].icon']?.short).toBe('Blizzard');
  });
});
