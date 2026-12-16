// THUNDER ONLY WHERE THE FORECAST SAYS THUNDER (src/data/values.ts, `codeAt`).
// SEEN from the sources, Dec 15, 2026, 9:35 PM MT: Boston, Providence, Hartford, Worcester, Newport and Plymouth each
// had a forecast hour whose picture address read `tsra` while the forecast's own words for that hour read "Rain", and
// the forecast grid gave thunderstorms a slight chance beside likely rain. New York's night read `tsra` with the words
// "Areas Of Fog". The app drew its thunderstorm icon for those hours and for the day. The forecast's own words decide:
// a `tsra` picture whose period names no thunder is rain; with thunder in the words, or with no words, it stays.
import { beforeAll, describe, expect, it } from 'vitest';
import { setValues, type RawSet } from '../src/data/load';
import type { PlaceValues } from '../src/data/values';
import { RECORDED, diskSet } from './dataSet';

let raw: RawSet;
beforeAll(async () => {
  raw = await diskSet(RECORDED);
});

type Reply = { properties: { periods: { icon: string | null; shortForecast?: string | null }[] } };
const copyOf = <T>(x: unknown): T => JSON.parse(JSON.stringify(x)) as T;
/** Denver on the recorded day, every forecast period drawn with `code` and worded `words` (null: no words sent). */
const denver = (code: string, words: string | null): PlaceValues => {
  const files = { ...raw.files };
  for (const name of ['hourly/denver-co.json', 'forecast/denver-co.json']) {
    const reply = copyOf<Reply>(files[name]);
    for (const p of reply.properties.periods) {
      p.icon = `https://api.weather.gov/icons/land/night/${code}?size=small`;
      if (words === null) delete p.shortForecast;
      else p.shortForecast = words;
    }
    files[name] = reply;
  }
  return setValues({ manifest: raw.manifest, files }, 'recorded').places[0]!;
};
const RAIN = /^I1[123]$/;
const THUNDER = /^I1[789]$/;

describe('thunder only where the forecast says thunder', () => {
  it('a tsra picture worded "Rain" is a rain hour and a rain day', () => {
    const d = denver('tsra,50', 'Rain');
    expect(d.values['hour[1].icon']?.text).toMatch(RAIN);
    expect(d.values['hour[2].icon']?.text).toMatch(RAIN);
    expect(d.values['day[0].icon']?.text).toMatch(RAIN);
  });
  it('the same for the scattered picture and for words that name fog only', () => {
    expect(denver('tsra_sct,30', 'Rain Showers Likely').values['hour[1].icon']?.text).toMatch(RAIN);
    expect(denver('tsra_hi,100', 'Areas Of Fog').values['day[0].icon']?.text).toMatch(RAIN);
  });
  it('words that name thunder keep the thunderstorm', () => {
    const d = denver('tsra,50', 'Showers And Thunderstorms Likely');
    expect(d.values['hour[1].icon']?.text).toMatch(THUNDER);
    expect(d.values['day[0].icon']?.text).toMatch(THUNDER);
    expect(denver('tsra_hi,20', 'Slight Chance Thunderstorms').values['hour[1].icon']?.text).toMatch(THUNDER);
  });
  it('a period that sends no words stays as its picture draws it', () => {
    expect(denver('tsra,50', null).values['hour[1].icon']?.text).toMatch(THUNDER);
  });
  it('a rain picture is untouched by the words', () => {
    expect(denver('rain,50', 'Showers And Thunderstorms').values['hour[1].icon']?.text).toMatch(RAIN);
  });
});
