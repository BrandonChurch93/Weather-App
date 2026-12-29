import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { frameLayout } from '../src/ui/layout/layout';
import { LightScene } from '../src/ui/lightScene';
import { pillarRows, ringData } from '../src/ui/lightScene/forecast';
import { needleAngle } from '../src/ui/lightScene/instruments';
import { Relief } from '../src/ui/lightScene/glass';
import type { Navigation, Route, ScreenProps, Values } from '../src/ui/screens/contract';

function scene(route: Route, width = 393, height = 852): ScreenProps {
  const weather: Record<string, string | number | boolean> = {
    'place.time': 100,
    'now.temp': 0,
    'now.condition': 'I16',
    'hum.value': 0,
    'wind.deg': 0,
    'wind.speed': 4,
    'pres.value': 29.92,
    'moon.lit': 0,
    'moon.phase': false,
    'sun.rise': 60,
    'sun.set': 160,
    'hour[1].label': 90,
    'hour[1].icon': 'I01',
    'hour[1].temp': 8,
    'hour[2].label': 120,
    'hour[2].icon': 'I06',
    'hour[2].temp': 0,
    'hour[3].label': 180,
    'hour[3].icon': 'I08',
    'day[0].name': 'Today',
    'day[0].high': 0,
    'day[0].icon': 'I20',
    'day[1].name': 'Tue',
    'day[1].high': -10,
    'day[1].icon': 'I21',
    'day[2].name': 'Wed',
  };
  const labels: Record<string, string> = { 'place.time': '11:40 PM', 'hour[1].label': '11 PM', 'hour[2].label': '12 AM', 'hour[3].label': '1 AM' };
  const values: Values = {
    mode: 'live',
    state: null,
    ids: () => [],
    count: (of) => (of === 'hour' ? 4 : of === 'day' ? 3 : 0),
    get: (name) => {
      const raw = weather[name];
      return raw === undefined ? undefined : { raw, text: labels[name] ?? String(raw), spoken: String(raw) };
    },
  };
  return {
    values,
    frame: frameLayout(width, height),
    nav: {} as Navigation,
    address: { ...parseAddress('http://app.invalid/index.html#/', loadConfig()), route },
    state: { name: null, words: [], slot: null, note: null, bare: false },
    reducedMotion: false,
    time: { motionBars: 0, worldMinutes: 0 },
  };
}

describe('weather on the lightweight visitor surface', () => {
  it('puts midnight at the top; skips past or missing hours but not zero degrees', () => {
    const props = scene('now');
    expect(ringData(props.values)?.seats).toEqual([{ k: 2, i: 0, face: 0, raw: 'I06' }]);
    const svg = renderToStaticMarkup(createElement(LightScene, props));
    expect(svg).toContain('data-ring="iphone"');
    expect(svg).toContain('data-weather-icon="I16"');
    expect(svg).toContain('data-weather-icon="I06"');
    expect(svg).not.toContain('data-weather-icon="I01"');
    expect(svg).toContain('hour:2');
  });
  it('suppresses foreground when the feed is unavailable or the Forecast stands over another page\'s picture', () => {
    const props = scene('now');
    for (const view of [
      { ...props, forecast: true },
      { ...props, state: { ...props.state, bare: true } },
    ]) {
      const svg = renderToStaticMarkup(createElement(LightScene, view));
      expect(svg).toContain('ls-lake');
      expect(svg).not.toContain('data-weather-icon');
      expect(svg).not.toContain('data-ring');
    }
  });
  it('the Forecast has its own simple picture: the hours\' icons on Hourly, the days\' pillars on Daily', () => {
    const week = renderToStaticMarkup(createElement(LightScene, { ...scene('week'), forecast: true }));
    expect(week).toContain('data-light-route="forecast"');
    expect(week).toContain('data-weather-icon="I20"');
    expect(week).not.toContain('data-ring');
    const source = readFileSync('src/ui/lightScene/index.tsx', 'utf8');
    expect(source).toContain("const visible = !state.bare && (!forecast || route === 'tonight' || route === 'week');");
  });
  it('keeps missing highs absent, including when all known highs are below freezing', () => {
    expect(pillarRows(scene('week')).map((row) => row.ratio)).toEqual([1, 0, null]);
  });
  it('agrees with the instrument pressure reference and stops', () => {
    expect([20, 29.92, 40].map(needleAngle)).toEqual([-75, 0, 75]);
  });
  it('has artwork for every icon and a finite static frame on each layout', () => {
    for (let code = 1; code <= 39; code++) expect(renderToStaticMarkup(createElement(Relief, { code }))).toBeTruthy();
    for (const route of ['now', 'week', 'tonight', 'moon', 'sun', 'wind', 'humidity', 'pressure', 'places', 'storm', 'search'] as const) {
      for (const [w, h] of [
        [393, 852],
        [1194, 834],
        [1408, 792],
        [667, 375],
      ]) {
        const svg = renderToStaticMarkup(createElement(LightScene, { ...scene(route, w, h), reducedMotion: true }));
        expect(svg).not.toMatch(/NaN|Infinity|<canvas|<button|<text|<foreignObject/);
        expect(svg).toContain('aria-hidden="true"');
      }
    }
  });
});
