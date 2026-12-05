// From forecast codes to kinds (kit/spec/DATA.md section 4).
import { describe, expect, it } from 'vitest';
import { ALL_CODES, AURORA_FROM, COLD_TEMP_MOST_F, HOT_FROM_F, WINDY_GUST_FROM_MPH, WINDY_SPEED_FROM_MPH, chosenPart, hourLookOf, kindOf, lookOf, moonRule, parseIconAddress, type KindInputs } from '../src/data/codes';

const quiet: KindInputs = { code: 'skc', day: true, intensity: 'moderate', moon: null, sunAltitudeDeg: 50, inTornadoWarning: false, inThunderstormWarning: false, skyCoverPercent: 10, auroraA: null, windMph: 5, gustMph: null, tempF: 64, feelsF: 62 };

describe('the code table (4.3)', () => {
  it('holds 34 codes', () => {
    expect(ALL_CODES).toHaveLength(34);
    expect(new Set(ALL_CODES).size).toBe(34);
  });
  it.each(ALL_CODES)('%s has an icon, a kind and words by day and by night', (code) => {
    for (const day of [true, false]) {
      const look = lookOf(code, day, 'moderate', null);
      expect(look, code).not.toBeNull();
      expect(look!.icon).toMatch(/^I\d\d$/);
      expect(look!.words.length).toBeGreaterThan(0);
      expect(look!.words).not.toMatch(/[!\u2014]/);
    }
  });
  it('an unknown code has no look', () => {
    expect(lookOf('no_such_code', true, 'moderate', null)).toBeNull();
  });
});

describe('the icon address (4.2)', () => {
  it('reads day or night, the code and its chance', () => {
    const icon = parseIconAddress('https://api.weather.gov/icons/land/night/rain_showers,40?size=small');
    expect(icon?.word).toBe('night');
    expect(chosenPart(icon!, 'hour')).toMatchObject({ code: 'rain_showers', percent: 40 });
  });
  it('reads an address with two parts and one with none', () => {
    const icon = parseIconAddress('https://api.weather.gov/icons/land/day/tsra_hi,20/rain_showers,60?size=medium');
    expect(icon?.parts.map((p) => p.code)).toEqual(['tsra_hi', 'rain_showers']);
    expect(parseIconAddress(null)).toBeNull();
    expect(parseIconAddress('')).toBeNull();
  });
});

describe('the computed kinds, in order (4.5)', () => {
  it('1: a tornado warning wins over everything', () => {
    expect(kindOf({ ...quiet, inTornadoWarning: true, inThunderstormWarning: true })).toMatchObject({ icon: 'I33', kind: 'tornado' });
  });
  it('2: a severe thunderstorm warning', () => {
    expect(kindOf({ ...quiet, inThunderstormWarning: true })).toMatchObject({ icon: 'I17', kind: 'thunderstorm' });
  });
  it('3: a rainbow needs rain, a low sun and a broken sky', () => {
    const rain = { ...quiet, code: 'rain_showers', intensity: 'light' as const };
    expect(kindOf({ ...rain, sunAltitudeDeg: 12, skyCoverPercent: 75 })?.kind).toBe('rainbow');
    expect(kindOf({ ...rain, sunAltitudeDeg: 12, skyCoverPercent: 76 })?.kind).not.toBe('rainbow');
    expect(kindOf({ ...rain, sunAltitudeDeg: 40.1, skyCoverPercent: 50 })?.kind).not.toBe('rainbow');
    expect(kindOf({ ...rain, sunAltitudeDeg: 0, skyCoverPercent: 50 })?.kind).not.toBe('rainbow');
    expect(kindOf({ ...rain, sunAltitudeDeg: null, skyCoverPercent: 50 })?.kind).not.toBe('rainbow');
  });
  it('4: northern lights need a dark sky, a clear code and A of 30', () => {
    const night = { ...quiet, day: false, sunAltitudeDeg: -12 };
    expect(kindOf({ ...night, auroraA: AURORA_FROM })).toMatchObject({ icon: 'I36', kind: 'northern_lights' });
    expect(kindOf({ ...night, auroraA: AURORA_FROM - 1 })?.kind).not.toBe('northern_lights');
    expect(kindOf({ ...night, sunAltitudeDeg: -11.9, auroraA: 80 })?.kind).not.toBe('northern_lights');
    expect(kindOf({ ...night, code: 'bkn', auroraA: 80 })?.kind).not.toBe('northern_lights');
  });
  it('5: windy from 20 mph, or a gust of 30', () => {
    expect(kindOf({ ...quiet, windMph: WINDY_SPEED_FROM_MPH })).toMatchObject({ icon: 'I25', kind: 'windy' });
    expect(kindOf({ ...quiet, code: 'bkn', gustMph: WINDY_GUST_FROM_MPH })).toMatchObject({ icon: 'I26', kind: 'windy' });
    expect(kindOf({ ...quiet, windMph: 19.9, gustMph: 29.9 })?.kind).not.toBe('windy');
    expect(kindOf({ ...quiet, code: 'rain', windMph: 40 })?.kind).not.toBe('windy');
  });
  it('6 and 7: hot by day from 100, cold at 10 or a feels of 0', () => {
    expect(kindOf({ ...quiet, tempF: HOT_FROM_F })).toMatchObject({ icon: 'I31', kind: 'hot' });
    expect(kindOf({ ...quiet, day: false, sunAltitudeDeg: -30, tempF: HOT_FROM_F })?.kind).not.toBe('hot');
    expect(kindOf({ ...quiet, tempF: COLD_TEMP_MOST_F })).toMatchObject({ icon: 'I32', kind: 'cold' });
    expect(kindOf({ ...quiet, tempF: 20, feelsF: 0 })?.kind).toBe('cold');
    expect(hourLookOf({ code: 'ovc', day: false, intensity: 'moderate', moon: null, tempF: 5, feelsF: null })?.kind).toBe('cold');
  });
  it('an hour icon never takes rules 1 to 5', () => {
    expect(hourLookOf({ code: 'skc', day: true, intensity: 'moderate', moon: null, tempF: 64, feelsF: 62 })?.kind).not.toBe('windy');
  });
  it('8: the moon rule (4.7)', () => {
    expect(moonRule({ altitudeDeg: -5, litPercent: 60 })).toEqual({ icon: 'I07', kind: 'stars' });
    expect(moonRule({ altitudeDeg: 20, litPercent: 1.9 })).toEqual({ icon: 'I07', kind: 'stars' });
    expect(moonRule({ altitudeDeg: 20, litPercent: 21 })).toEqual({ icon: 'I06', kind: 'clear_night' });
    expect(moonRule({ altitudeDeg: 20, litPercent: 35 })).toEqual({ icon: 'I37', kind: 'clear_night' });
    expect(moonRule({ altitudeDeg: 20, litPercent: 65 })).toEqual({ icon: 'I38', kind: 'clear_night' });
    expect(moonRule({ altitudeDeg: 20, litPercent: 97 })).toEqual({ icon: 'I39', kind: 'full_moon' });
    expect(kindOf({ ...quiet, day: false, sunAltitudeDeg: -30, moon: { altitudeDeg: 30, litPercent: 99 } })?.kind).toBe('full_moon');
  });
});
