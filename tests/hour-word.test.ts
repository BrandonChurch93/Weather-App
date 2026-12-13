// THE WORD BY THE HOUR'S OWN PICTURES (src/data/hourWord.ts; kit/FAULTS.md rows 555 and 579). A lab form.
import { describe, expect, it } from 'vitest';
import { wordByPictures } from '../src/data/hourWord';
import { CLEAR_UNDER_SHARE, RAIN_LINE_MM_HR, rainsAt } from '../src/data/rainLine';
import { FIELD } from '../src/world/land/settings';
import { CLOUD_BY_HOUR } from '../src/scenes/map/settings';

describe('the rain line: one number', () => {
  it('is the land\'s own least rate and the stage\'s clear sky is the same share', () => {
    expect(FIELD.rain.least).toBe(RAIN_LINE_MM_HR);
    expect(CLOUD_BY_HOUR.clearUnder).toBe(CLEAR_UNDER_SHARE);
  });
  it('a rate under it is no rain', () => {
    expect(rainsAt(RAIN_LINE_MM_HR)).toBe(true);
    expect(rainsAt(RAIN_LINE_MM_HR - 0.001)).toBe(false);
    expect(rainsAt(null)).toBe(false);
  });
});

describe('the chip\'s words by the hour\'s pictures', () => {
  const dry = { rateMmHr: 0, tempF: 60 };
  it('words that agree with the pictures stand', () => {
    expect(wordByPictures('Light rain', { rateMmHr: 0.8, cloudShare: 1, tempF: 50 })).toBeNull();
    expect(wordByPictures('Light snow', { rateMmHr: 0.34, cloudShare: 1, tempF: 34.5 })).toBeNull();
    expect(wordByPictures('Thunderstorms', { rateMmHr: 12, cloudShare: 1, tempF: 70 })).toBeNull();
    expect(wordByPictures('Clear', { ...dry, cloudShare: 0.05 })).toBeNull();
    expect(wordByPictures('Sunny', { ...dry, cloudShare: 0 })).toBeNull();
    expect(wordByPictures('Partly cloudy', { ...dry, cloudShare: 0.5 })).toBeNull();
    expect(wordByPictures('Mostly cloudy', { ...dry, cloudShare: 0.2 })).toBeNull();
  });
  it('the picture rains and the words hold none: the picture\'s words, by rate and by temperature', () => {
    expect(wordByPictures('Clear', { rateMmHr: 0.5, cloudShare: 0.4, tempF: 60 })).toBe('Light rain');
    expect(wordByPictures('Partly cloudy', { rateMmHr: 3, cloudShare: 0.9, tempF: 60 })).toBe('Rain');
    expect(wordByPictures('Cloudy', { rateMmHr: 9, cloudShare: 1, tempF: 60 })).toBe('Heavy rain');
    expect(wordByPictures('Cloudy', { rateMmHr: 0.5, cloudShare: 1, tempF: 30 })).toBe('Light snow');
    expect(wordByPictures('Cloudy', { rateMmHr: 3, cloudShare: 1, tempF: 34 })).toBe('Snow');
    expect(wordByPictures('Cloudy', { rateMmHr: 9, cloudShare: 1, tempF: 20 })).toBe('Heavy snow');
    expect(wordByPictures('Cloudy', { rateMmHr: 0.5, cloudShare: 1, tempF: null })).toBe('Light rain');
  });
  it('the picture holds no rain and the words do: the sky\'s words by the share of cloud', () => {
    expect(wordByPictures('Light rain', { ...dry, cloudShare: 0.5 })).toBe('Partly cloudy');
    expect(wordByPictures('Showers', { ...dry, cloudShare: 0 })).toBe('Clear');
    expect(wordByPictures('Snow', { rateMmHr: 0.05, cloudShare: 0.95, tempF: 20 })).toBe('Overcast');
  });
  it('neither rains: a clear word over a staged cloud, and a cloud\'s word over a clear sky, give way', () => {
    expect(wordByPictures('Clear', { ...dry, cloudShare: 0.5 })).toBe('Partly cloudy');
    expect(wordByPictures('Sunny', { ...dry, cloudShare: 0.7 })).toBe('Mostly cloudy');
    expect(wordByPictures('Partly cloudy', { ...dry, cloudShare: 0.02 })).toBe('Clear');
  });
  it('words of neither rain nor sky stand', () => {
    expect(wordByPictures('Fog', { ...dry, cloudShare: 0 })).toBeNull();
    expect(wordByPictures('Windy', { ...dry, cloudShare: 0.9 })).toBeNull();
    expect(wordByPictures('Haze', { ...dry, cloudShare: 0.02 })).toBeNull();
  });
});
