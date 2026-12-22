import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { forecastView } from '../src/data/forecastView';
import { parseForecast, parseHourly } from '../src/data/parse';
import { Forecast } from '../src/ui/forecast';
import { firstHour, hourColumns } from '../src/ui/forecast/hourRail';
import { hourName, nextIndex, selected } from '../src/ui/forecast/selection';

const local = 'America/Boise';
const hour = 3600000;
const start = Date.parse('2026-11-01T05:00Z'); // Saturday 11 PM before fall-back
const rows = (count: number, duration: number) => ({ properties: {
  periods: Array.from({ length: count }, (_, index) => ({
    startTime: new Date(start + index * hour * duration).toISOString(),
    endTime: new Date(start + (index + 1) * hour * duration).toISOString(),
    isDaytime: index % 2 === 1, shortForecast: 'Mostly clear', detailedForecast: 'Light winds.',
    temperature: 0, temperatureUnit: 'F', windDirection: 'SW', windSpeed: '3 mph',
    probabilityOfPrecipitation: { value: 0, unitCode: 'wmoUnit:percent' },
  })),
} });
const hourly = parseHourly(rows(48, 1)), daily = parseForecast(rows(14, 12));
const view = forecastView(hourly, daily, local, start);

describe('visitor forecast controls', () => {
  it('starts at the first future hour and renders the same local forecast without a canvas', () => {
    const html = renderToStaticMarkup(createElement(Forecast, { data: view, onNow() {}, place: 'Meridian, Idaho' }));
    expect(html).toContain('Meridian, Idaho');
    expect(html).toContain('Sat, Oct 31 · 11 PM MDT');
    expect(html).toContain('SW 3 mph');
    expect(html).toContain('0%');
    expect(html).toContain('Forecast details');
    expect(html).toContain('max="47"');
    expect(html).toContain('‹ Now');
  });

  it('distinguishes both 1 AMs exactly once and holds a selected instant through a feed refresh', () => {
    expect(hourName(view.hours[2], local)).toBe('Sun, Nov 1 · 1 AM MDT');
    expect(hourName(view.hours[3], local)).toBe('Sun, Nov 1 · 1 AM MST');
    const refresh = forecastView(hourly, daily, local, start + hour);
    expect(selected(refresh, { mode: 'hourly', hour: view.hours[3].id }).index).toBe(2);
    expect(selected(refresh, { mode: 'hourly', hour: view.hours[0].id }).index).toBe(0);
  });

  it('supports keyboard endpoints, single periods and unrelated keys', () => {
    expect(nextIndex('End', 0, 48)).toBe(47);
    expect(nextIndex('Home', 47, 48)).toBe(0);
    expect(nextIndex('ArrowRight', 0, 1)).toBe(0);
    expect(nextIndex('ArrowLeft', 0, 7)).toBe(0);
    expect(nextIndex('Tab', 0, 7)).toBeNull();
  });

  it('exposes daily-only data and drops stale period IDs when changing days', () => {
    const data = forecastView(null, daily, local, start);
    expect(selected(data, { mode: 'hourly' }).mode).toBe('daily');
    const day = data.days[1], night = day.periods[1];
    const choice = { mode: 'daily' as const, date: day.date, period: night.id };
    expect(selected(data, choice).period).toEqual(night);
    expect(selected(data, { ...choice, date: data.days[6].date }).period).toEqual(data.days[6].periods[0]);
    const html = renderToStaticMarkup(createElement(Forecast, { data, onNow() {} }));
    expect(html).toContain('Forecast days');
    expect(html).not.toContain('type="range"');
  });

  it('fits whole hourly cards, including the last gap and a short forecast', () => {
    expect(hourColumns(332, 61.6, 6, 24)).toBe(5);
    expect(hourColumns(331, 61.6, 6, 24)).toBe(4);
    expect(hourColumns(384, 72, 6, 24)).toBe(5);
    expect(hourColumns(960, 76.8, 6, 3)).toBe(3);
    expect(hourColumns(40, 72, 6, 24)).toBe(1);
  });

  it('centres a selected hour without leaving empty space at either end', () => {
    expect(firstHour(0, 5, 24)).toBe(0);
    expect(firstHour(11, 5, 24)).toBe(9);
    expect(firstHour(23, 5, 24)).toBe(19);
    expect(firstHour(2, 3, 3)).toBe(0);
  });

  it('announces loading rather than an unavailable forecast before periods arrive', () => {
    const html = renderToStaticMarkup(createElement(Forecast, { data: null, status: 'Loading forecast', onNow() {} }));
    expect(html).toContain('role="status"');
    expect(html).toContain('Loading forecast');
    expect(html).not.toMatch(/unavailable/i);
  });

  it('does not invent unavailable data', () => {
    const html = renderToStaticMarkup(createElement(Forecast, { data: null, onNow() {} }));
    expect(html).toContain('Forecast unavailable');
    expect(html).not.toContain('0%');
  });

  it('preserves the daily deep link before and after loading', () => {
    for (const data of [null, { ...view, hours: [], days: [] }, view]) {
      const html = renderToStaticMarkup(createElement(Forecast, { data, onNow() {}, initialMode: 'daily' }));
      expect(html).toContain('data-forecast="daily"');
    }
  });
});
