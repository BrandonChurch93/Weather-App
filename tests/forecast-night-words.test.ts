// AN HOUR OF THE NIGHT DOES NOT READ "SUNNY" (the lead's review of Dec 28, 2026: the Forecast said 44° "Sunny" at
// 5 PM in Denver, after sunset). The weather service calls 6 AM to 6 PM day whatever the sun does; the page writes
// the service's own night words for an hour whose middle the sun is down at (src/data/forecastView.ts, `nightWords`).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { forecastView, nightWords } from '../src/data/forecastView';
import { parseHourly } from '../src/data/parse';
import { sky } from '../src/data/sky';

const zone = 'America/Denver';
const hour = 3600000;
const denver = { latitude: 39.7392, longitude: -104.9903 };
const iso = (ms: number) => new Date(ms).toISOString();
// Dec 28, 2026 in Denver (UTC-7): 3 PM is 22:00Z. The sun sets at about 4:43 PM and rises at about 7:20 AM.
const threePm = Date.parse('2026-12-28T22:00:00Z');
const feed = (words: string[], from: number) => parseHourly({ properties: { updateTime: iso(from), periods: words.map((shortForecast, i) => ({ startTime: iso(from + i * hour), endTime: iso(from + (i + 1) * hour), shortForecast, isDaytime: true })) } });
const isDay = (ms: number) => sky.isDay(ms, denver);

describe('the hours of the Forecast are named by the sun', () => {
  it('writes the night words for the service day words', () => {
    expect(nightWords('Sunny')).toBe('Clear');
    expect(nightWords('Mostly Sunny')).toBe('Mostly Clear');
    expect(nightWords('Partly Sunny')).toBe('Partly Cloudy');
    expect(nightWords('Partly Sunny then Slight Chance Rain Showers')).toBe('Partly Cloudy then Slight Chance Rain Showers');
    for (const word of ['Clear', 'Mostly Clear', 'Partly Cloudy', 'Mostly Cloudy', 'Cloudy', 'Light Snow', 'Rain Showers']) expect(nightWords(word)).toBe(word);
  });
  it('Denver, Dec 28: 3 and 4 PM stay Sunny, 5 PM (after the 4:43 PM sunset) reads Clear', () => {
    const view = forecastView(feed(['Sunny', 'Sunny', 'Sunny', 'Mostly Sunny', 'Partly Sunny'], threePm), null, zone, threePm - 1, null, isDay);
    expect(view.hours.map((one) => `${one.label} ${one.summary}`)).toEqual(['3 PM Sunny', '4 PM Sunny', '5 PM Clear', '6 PM Mostly Clear', '7 PM Partly Cloudy']);
  });
  it('the morning: 6 AM, still dark, reads Clear; 8 AM reads Sunny', () => {
    const sixAm = Date.parse('2026-12-29T13:00:00Z');
    const view = forecastView(feed(['Sunny', 'Sunny', 'Sunny'], sixAm), null, zone, sixAm - 1, null, isDay);
    expect(view.hours.map((one) => `${one.label} ${one.summary}`)).toEqual(['6 AM Clear', '7 AM Sunny', '8 AM Sunny']);
  });
  it('with no sun given the words stand as the service wrote them', () => {
    const view = forecastView(feed(['Sunny', 'Sunny', 'Sunny'], threePm), null, zone, threePm - 1);
    expect(view.hours.map((one) => one.summary)).toEqual(['Sunny', 'Sunny', 'Sunny']);
  });
  it('the page hands the sun of the place to the hours', () => {
    const source = readFileSync(new URL('../src/data/source.ts', import.meta.url), 'utf8');
    expect(source).toContain('forecastView(data.hourly, data.daily, place.zone, place.instantMs, data.todayGridHighF, sun)');
  });
});
