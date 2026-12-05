// The parsers read the recorded day's files unchanged (kit/spec/DATA.md 10.2, 10.12, 12).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AuthoredError, ShapeError, isAuthored, parseAlerts, parseForecast, parseGrid, parseHourly, parseObs, parseObsList, parsePoint, parseStations, layerAt } from '../src/data/parse';
import { RECORDED } from './dataSet';

interface Listed {
  path: string;
  bytes: number;
  sha256: string;
}
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { recorded: boolean; files: Listed[] };
const raw = (file: string): unknown => JSON.parse(readFileSync(join(RECORDED, file), 'utf8'));
const parserOf = (file: string): ((reply: unknown) => unknown) => {
  const shape = file.split('/')[0]!;
  if (shape === 'points') return parsePoint;
  if (shape === 'stations') return parseStations;
  if (shape === 'obs') return parseObs;
  if (shape === 'obslist') return parseObsList;
  if (shape === 'hourly') return parseHourly;
  if (shape === 'forecast') return parseForecast;
  if (shape === 'grid') return parseGrid;
  return parseAlerts;
};

describe('the recorded day, read unchanged', () => {
  it('is a recorded day and holds every one of the eight shapes', () => {
    expect(manifest.recorded).toBe(true);
    const shapes = new Set(manifest.files.map((f) => f.path.split('/')[0]));
    for (const shape of ['points', 'stations', 'obs', 'obslist', 'hourly', 'forecast', 'grid', 'alerts.json']) expect(shapes.has(shape), shape).toBe(true);
  });
  it.each(manifest.files.map((f) => [f.path, f] as const))('%s has its bytes and parses', (file, listed) => {
    const bytes = readFileSync(join(RECORDED, file));
    expect(bytes.length).toBe(listed.bytes);
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(listed.sha256);
    expect(isAuthored(JSON.parse(bytes.toString('utf8')))).toBe(false);
    expect(() => parserOf(file)(JSON.parse(bytes.toString('utf8')))).not.toThrow();
  });
  it('POINT gives the office, the grid cell, the zone and the place', () => {
    const point = parsePoint(raw('points/denver-co.json'));
    expect(point).toMatchObject({ office: 'BOU', gridX: 63, gridY: 62, zone: 'America/Denver', state: 'CO' });
  });
  it('STATIONS keeps the order of the list', () => {
    expect(parseStations(raw('stations/denver-co.json')).slice(0, 4).map((s) => s.id)).toEqual(['KBJC', 'KBKF', 'KAPA', 'KEIK']);
  });
  it('OBS keeps full precision, the source unit and its nulls', () => {
    const obs = parseObs(raw('obs/KBJC.json'));
    expect(obs.time).toBe(Date.parse('2026-12-05T05:35:00Z'));
    expect(obs.temperature).toEqual({ value: 2, unit: 'wmoUnit:degC' });
    expect(obs.windGust).toBeNull();
    expect(obs.heatIndex).toBeNull();
  });
  it('HOURLY has 156 periods and FORECAST 14, in time order', () => {
    const hourly = parseHourly(raw('hourly/denver-co.json'));
    expect(hourly.periods).toHaveLength(156);
    expect(hourly.periods[0]!.start).toBe(Date.parse('2026-12-04T23:00:00-07:00'));
    expect(hourly.periods.every((p, i, all) => i === 0 || p.start > all[i - 1]!.start)).toBe(true);
    expect(parseForecast(raw('forecast/denver-co.json')).periods).toHaveLength(14);
  });
  it('GRID gives a layer value at an instant with its unit', () => {
    const grid = parseGrid(raw('grid/denver-co.json'));
    const value = layerAt(grid, 'temperature', Date.parse('2026-12-05T07:00:00Z'));
    expect(value?.unit).toBe('wmoUnit:degC');
    expect(typeof value?.value).toBe('number');
    expect(layerAt(grid, 'noSuchLayer', 0)).toBeNull();
  });
  it('ALERTS with no feature gives no warning', () => {
    expect(parseAlerts(raw('alerts.json')).warnings).toEqual([]);
  });
});

describe('missing, null and wrong shapes (section 12)', () => {
  it('a reply of the wrong shape is a shape error, not a value', () => {
    for (const parse of [parsePoint, parseStations, parseObs, parseObsList, parseHourly, parseForecast, parseGrid, parseAlerts]) {
      expect(() => parse(null)).toThrow(ShapeError);
      expect(() => parse('text')).toThrow(ShapeError);
      expect(() => parse({})).toThrow(ShapeError);
    }
  });
  it('a null value stays null and never becomes 0', () => {
    const obs = parseObs({ properties: { timestamp: '2026-12-05T05:35:00Z', temperature: { unitCode: 'wmoUnit:degC', value: null }, windSpeed: null } });
    expect(obs.temperature).toBeNull();
    expect(obs.windSpeed).toBeNull();
    expect(obs.relativeHumidity).toBeNull();
  });
  it('knows an authored file by its mark', () => {
    expect(isAuthored({ authored: true })).toBe(true);
    expect(isAuthored({ authored: 'true' })).toBe(false);
    expect(isAuthored({})).toBe(false);
    expect(new AuthoredError('alerts.json').file).toBe('alerts.json');
  });
});
