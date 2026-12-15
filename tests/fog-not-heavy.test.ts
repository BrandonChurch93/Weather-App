// DENSE FOG IS NOT HEAVY RAIN (DECIDED BY DATA, Dec 15, 2026).
// SEEN on Live that day at Portland, Maine, 4:15 PM its time: the grid said "slight chance, rain, light" together with
// "areas, fog, heavy" (dense fog) from 6 PM on, and the Hourly rows stood as heavy rain for five hours; the list said
// "6 PM, heavy rain". The strength of an hour is now read from what falls alone. Held here on the function and on the
// replies of the recorded day 20261205T0639Z read as Live, with Denver's hours given the words Portland had.
import { beforeAll, describe, expect, it } from 'vitest';
import { intensityOfGrid } from '../src/data/codes';
import { setValues, type RawSet, type SetValues } from '../src/data/load';
import { diskSet, RECORDED } from './dataSet';

const word = (weather: string | null, intensity: string | null, coverage: string | null = 'chance') => ({ coverage, weather, intensity });

describe('the strength of an hour is the strength of what falls', () => {
  it('light rain with dense fog is light', () => {
    expect(intensityOfGrid([word('rain', 'light', 'slight_chance'), word('fog', 'heavy', 'areas')])).toBe('light');
  });
  it('fog alone, or snow blown about, gives no strength', () => {
    expect(intensityOfGrid([word('fog', 'heavy', 'areas')])).toBeNull();
    expect(intensityOfGrid([word('freezing_fog', 'heavy')])).toBeNull();
    expect(intensityOfGrid([word('blowing_snow', 'heavy')])).toBeNull();
  });
  it('what falls keeps its word, the strongest first', () => {
    expect(intensityOfGrid([word('rain', 'heavy')])).toBe('heavy');
    expect(intensityOfGrid([word('rain_showers', 'moderate'), word('fog', 'heavy')])).toBe('moderate');
    expect(intensityOfGrid([word('snow', 'very_light')])).toBe('light');
    expect(intensityOfGrid([word('thunderstorms', 'heavy'), word('rain', 'light')])).toBe('heavy');
    expect(intensityOfGrid([word('freezing_rain', 'light'), word('sleet', 'heavy')])).toBe('heavy');
  });
  it('a word with no weather named counts as before', () => {
    expect(intensityOfGrid([{ intensity: 'heavy' }])).toBe('heavy');
    expect(intensityOfGrid([word(null, null, null)])).toBeNull();
  });
});

describe('through the values: hours of light rain in dense fog', () => {
  const INSTANT = Date.parse('2026-12-05T06:39:00Z');
  let foggy: SetValues;
  let heavy: SetValues;
  const told = (raw: RawSet, fall: string): RawSet => {
    const files = structuredClone(raw.files) as Record<string, { properties: { weather: { values: { value: unknown }[] }; periods: { icon: string }[] } }>;
    const grid = Object.keys(files).find((name) => /grid\/denver-co/.test(name))!;
    const hourly = Object.keys(files).find((name) => /hourly\/denver-co/.test(name))!;
    for (const span of files[grid]!.properties.weather.values) span.value = [word('rain', fall, 'slight_chance'), word('fog', 'heavy', 'areas')];
    for (const period of files[hourly]!.properties.periods) period.icon = 'https://api.weather.gov/icons/land/night/rain,30?size=small';
    return { manifest: raw.manifest, files };
  };
  beforeAll(async () => {
    const raw = await diskSet(RECORDED);
    foggy = setValues(told(raw, 'light'), 'live', { instantMs: INSTANT, currentPlace: 'denver-co' });
    heavy = setValues(told(raw, 'heavy'), 'live', { instantMs: INSTANT, currentPlace: 'denver-co' });
  });
  const hours = (set: SetValues): string[] => {
    const place = set.places.find((one) => one.id === 'denver-co')!;
    return [2, 3, 4, 5, 6].map((k) => place.values[`hour[${k}].icon`]?.short ?? '');
  };
  it('the rows say light rain, not heavy rain', () => {
    const said = hours(foggy);
    expect(said.length).toBe(5);
    for (const one of said) expect(one).toMatch(/light rain/i);
  });
  it('rain the grid calls heavy still stands as heavy rain beside the fog', () => {
    for (const one of hours(heavy)) expect(one).toMatch(/heavy rain/i);
  });
});
