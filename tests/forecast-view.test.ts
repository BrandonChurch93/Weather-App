import { describe, expect, it } from 'vitest';
import { forecastView } from '../src/data/forecastView';
import { parseForecast, parseHourly } from '../src/data/parse';

const zone = 'America/Boise';
const hour = 3600000;
const start = Date.parse('2026-12-22T06:00:00Z'); // Monday 11 PM in Boise
const iso = (ms: number) => new Date(ms).toISOString();
const row = (ms: number, duration = 1) => ({ startTime: iso(ms), endTime: iso(ms + duration * hour) });
const feed = (periods: unknown[], updateTime = iso(start)) => ({ properties: { periods, updateTime } });
const hours = (ms: number, count: number) => parseHourly(feed(Array.from({ length: count }, (_, i) => row(ms + hour * i))));
const percent = (value: number | null) => ({ value, unitCode: 'wmoUnit:percent' });

describe('Forecast by selected place and provider period', () => {
  it('uses local midnight and caps at 48 upcoming hours, excluding the observation hour in progress', () => {
    const view = forecastView(hours(start - hour, 60), null, zone, start - 1);
    expect(view.hours).toHaveLength(48);
    expect(view.hours[0]).toMatchObject({ label: '11 PM', dateLabel: 'Mon, Dec 21', date: '2026-12-21' });
    expect(view.hours[1]).toMatchObject({ label: '12 AM', date: '2026-12-22' });
    expect(view.hours.at(-1)?.startMs).toBe(start + 47 * hour);
    expect(view.days).toEqual([]);
  });

  it('keeps zero precipitation, source wind ranges and valid conversions apart from unknown values', () => {
    const reply = parseHourly(feed([
      { ...row(start + 3 * hour), probabilityOfPrecipitation: percent(null), temperature: 999, temperatureUnit: 'F' },
      { ...row(start), probabilityOfPrecipitation: percent(0), temperature: 0, temperatureUnit: 'C',
        relativeHumidity: percent(101), dewpoint: { unitCode: 'wmoUnit:degC', value: -5 },
        windDirection: 'NW', windSpeed: '5 to 10 mph', shortForecast: 'Cloudy' },
      row(start), row(start + 48 * hour), row(start + hour, -1),
    ]));
    const { hours: list, hourlyUpdatedMs, dailyUpdatedMs } = forecastView(reply, null, zone, start);
    expect(list).toHaveLength(2);
    expect(list[0]).toMatchObject({ pop: 0, humidity: null, tempF: 32, dewpointF: 23, wind: 'NW 5 to 10 mph', summary: 'Cloudy' });
    expect(list[1]).toMatchObject({ pop: null, tempF: null, summary: null, wind: null, startMs: start + 3 * hour });
    expect(hourlyUpdatedMs).toBe(start);
    expect(dailyUpdatedMs).toBeNull();
  });

  it('retains ongoing overnight detail after midnight without using it as the following night low', () => {
    const morning = start + 7 * hour;
    const daily = parseForecast(feed([
      { ...row(start - 5 * hour, 12), name: 'Tonight', isDaytime: false, temperature: 12, temperatureUnit: 'F' },
      { ...row(morning, 12), isDaytime: true, temperature: 42, temperatureUnit: 'F', detailedForecast: 'Sunny after noon.' },
      { ...row(morning + 12 * hour, 12), isDaytime: false, temperature: 21, temperatureUnit: 'F' },
      { ...row(morning + 48 * hour, 12), temperature: 40, temperatureUnit: 'F' },
    ]));
    const view = forecastView(null, daily, zone, start + 2 * hour);
    expect(view.hours).toEqual([]);
    expect(view.days.map(d => d.date)).toEqual(['2026-12-22', '2026-12-24']);
    expect(view.days[0]).toMatchObject({ highF: 42, lowF: 21 });
    expect(view.days[0].periods[0]).toMatchObject({ label: 'Overnight', tempF: 12 });
    expect(view.days[0].periods[1].detail).toBe('Sunny after noon.');
    expect(view.days[1]).toMatchObject({ highF: null, lowF: null });
    expect(view.dailyUpdatedMs).toBe(start);
    expect(forecastView(null, daily, zone, morning).days[0].periods).toHaveLength(2);
  });

  it('fills only the local current day’s missing high from the grid after the daytime period rolls off', () => {
    const zone = 'America/Denver';
    const now = Date.parse('2026-12-05T06:39:00Z');
    const tonight = Date.parse('2026-12-05T05:00:00Z');
    const saturday = tonight + 8 * hour;
    const periods = [
      { ...row(tonight, 8), name: 'Tonight', isDaytime: false, temperature: 29, temperatureUnit: 'F' },
      { ...row(saturday, 12), name: 'Saturday', isDaytime: true, temperature: 41, temperatureUnit: 'F' },
      { ...row(saturday + 12 * hour, 12), name: 'Saturday Night', isDaytime: false, temperature: 25, temperatureUnit: 'F' },
    ];
    const daily = parseForecast(feed(periods, iso(tonight)));
    const days = forecastView(null, daily, zone, now, 50).days;
    expect(days.map(d => [d.date, d.highF, d.lowF, d.periods.length])).toEqual([
      ['2026-12-04', 50, 29, 1],
      ['2026-12-05', 41, 25, 2],
    ]);
    expect(forecastView(null, daily, zone, now, null).days[0].highF).toBeNull();
    expect(forecastView(null, daily, zone, now, 0).days[0].highF).toBe(0);
    const tomorrowOnly = parseForecast(feed(periods.slice(1), iso(tonight)));
    expect(forecastView(null, tomorrowOnly, zone, now, 50).days).toEqual(days.slice(1));
    expect(forecastView(null, null, zone, now, 50).days).toEqual([]);
  });

  it('keeps a published daytime high in preference to the grid high', () => {
    const friday = Date.parse('2026-12-04T13:00:00Z');
    const daily = parseForecast(feed([
      { ...row(friday, 12), name: 'Friday', isDaytime: true, temperature: 48, temperatureUnit: 'F' },
    ], iso(friday)));
    const days = forecastView(null, daily, 'America/Denver', friday + hour, 50).days;
    expect(days[0].highF).toBe(48);
    expect(days[0].periods).toHaveLength(1);
  });

  it('skips the nonexistent spring hour and distinguishes both fall hours by instant and local time zone', () => {
    const spring = Date.parse('2026-03-08T08:00:00Z');
    const fall = Date.parse('2026-11-01T07:00:00Z');
    expect(forecastView(hours(spring, 2), null, zone, spring).hours.map(h => h.label)).toEqual(['1 AM', '3 AM']);
    const repeated = forecastView(hours(fall, 2), null, zone, fall).hours;
    expect(repeated[0].id).not.toBe(repeated[1].id);
    expect(repeated.map(h => h.label)).toEqual(['1 AM MDT', '1 AM MST']);
  });

  it.each([['2026-03-08T07:00:00Z', 167], ['2026-11-01T06:00:00Z', 169]] as const)(
    'ends at the seventh local midnight after %s', (date, length) => {
      const midnight = Date.parse(date);
      const daily = parseForecast(feed([...Array.from({ length: 6 }, (_, i) => row(midnight + (i * 24 + 12) * hour)),
        row(midnight + (length - 1) * hour), row(midnight + length * hour)]));
      const view = forecastView(null, daily, zone, midnight);
      expect(view.days).toHaveLength(7);
      expect(view.days.at(-1)?.periods[0].endMs).toBe(midnight + length * hour);
    });

  it('does not use device-local time when the place zone is invalid or invent missing products', () => {
    expect(forecastView(hours(start, 1), null, 'Invalid/Zone', start).hours).toEqual([]);
    expect(forecastView(null, null, zone, start)).toMatchObject({ hours: [], days: [] });
  });
});
