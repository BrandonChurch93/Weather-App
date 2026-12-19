// ONE FIELD OF ONE REPLY OF THE WEATHER SERVICE WRONG AT A TIME: nothing is thrown, and nothing is shown that is not
// a value. kit/spec/SCREENS.md 5: an absent value hides its slot; "a screen never draws a dash, a zero or an empty
// box in its place". MEASURED Dec 18, 2026, 6:48 to 6:54 PM MT, by stand-in through `createSource` (no browser, no
// call), the recorded day's replies for one place (POINT, STATIONS, the hours, the days, the grid, three stations'
// latest reading and their last 12, the warnings): every node of every reply (1,212 kinds of node), each made wrong
// in 14 ways (taken out, null, a text, an empty text, 1e9, -1e9, 0, an empty object, an empty list, true; in every
// row of a list, in the first alone, the last row taken out), 16,115 visits. None threw. None showed a text with
// NaN, undefined, null, Infinity or an object in it, an empty text, or a number of 5 digits or more. And 365 more
// with 9999, -9999 and another unit code: a value moved with its unit code (the code is read, never assumed).
// Held here, a part of that, so that a later change to a reader of replies is seen:
//   1. every node of the replies of one station and the place, made a text: nothing thrown, nothing shown wrong;
//   2. every node no deeper than 3 taken out, and every node no deeper than 2 made null: the same;
//   3. the day read whole shows more than 100 values, so the above is not held over an empty page.
// MEASURED that day, 6:59 PM MT, that it sees a break: with the reader of numbers of src/data/parse.ts made to take
// a text for a number, 1 went red ("wind.deg shows NaN").
// What this does not hold: that a wrong number inside its range is seen as wrong (a wind from 9999 degrees is
// shown as 279: READ, the direction is taken around the circle), and what a browser does.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { RECORDED } from './dataSet';

const config = loadConfig();
const NOW = Date.parse('2026-12-05T06:39:00Z');
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
const read = new Map<string, unknown>();
const whole = (address: string): unknown | null => {
  if (!read.has(address)) {
    const file = byAddress.get(address);
    read.set(address, file ? (JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) as unknown) : null);
  }
  return read.get(address)!;
};
const denver = manifest.places.filter((p) => p.id === 'denver-co');
/** The replies made wrong: the place's own and its first station's. */
const ADDRESSES = [...byAddress.keys()].filter((a) => a.includes('39.7392,-104.9903') || a.includes('/BOU/63,62') || a.includes('/alerts/') || a.includes('/stations/KBJC/'));
type Path = string[];
/** Every kind of node of a reply: a path of keys, `*` for the rows of a list (the first 40 rows are looked at). */
const nodes = (value: unknown, path: Path, into: Map<string, Path>): void => {
  if (path.length > 0) into.set(path.join('\u0001'), path);
  if (Array.isArray(value)) for (const item of value.slice(0, 40)) nodes(item, [...path, '*'], into);
  else if (value !== null && typeof value === 'object') for (const [key, item] of Object.entries(value)) nodes(item, [...path, key], into);
};
type Way = 'text' | 'null' | 'out';
/** A copy of `value` with every node at `path` made wrong; null where there was none. */
const wrong = (value: unknown, path: Path, way: Way): unknown | null => {
  const copy = structuredClone(value) as unknown;
  const put = way === 'text' ? 'x' : null;
  let changed = 0;
  const walk = (node: unknown, at: number): void => {
    if (node === null || typeof node !== 'object') return;
    const key = path[at]!;
    const last = at === path.length - 1;
    if (key === '*') {
      if (!Array.isArray(node)) return;
      if (!last) for (const item of node) walk(item, at + 1);
      else if (way === 'out') {
        changed += node.length;
        node.length = 0;
      } else
        for (let i = 0; i < node.length; i += 1) {
          node[i] = put;
          changed += 1;
        }
      return;
    }
    if (Array.isArray(node)) return;
    const held = node as Record<string, unknown>;
    if (!(key in held)) return;
    if (!last) return walk(held[key], at + 1);
    if (way === 'out') delete held[key];
    else held[key] = put;
    changed += 1;
  };
  walk(copy, 0);
  return changed > 0 ? copy : null;
};
const FIELDS: Record<string, string[]> = {
  place: ['id', 'name', 'state', 'date', 'time', 'is_current', 'warning', 'warning_until', 'warning_storm'],
  now: ['temp', 'condition', 'condition_short', 'feels', 'note'],
  wind: ['speed', 'dir', 'deg', 'gust', 'scale', 'outlook'],
  hum: ['value', 'dew', 'comfort', 'visibility', 'low_tonight', 'outlook'],
  pres: ['value', 'trend', 'next6', 'past3', 'outlook'],
  sun: ['next', 'next_time', 'until', 'rise', 'set', 'daylight', 'last_light', 'first_light', 'outlook'],
  moon: ['lit', 'phase', 'set', 'rise', 'next_full', 'outlook'],
  storm: ['event', 'place', 'state', 'until', 'untilTime', 'dir', 'speed', 'toward', 'gust', 'hail', 'hail_name', 'top', 'wind'],
  warning: ['text', 'hazard', 'source', 'impact', 'action', 'path', 'office', 'issued'],
};
const NOT_A_VALUE = /NaN|undefined|Infinity|\[object|\bnull\b/;
/** A Live visit to the place with `reply` in the stead of the reply at `address`: the values it shows, and what is wrong with them. */
const visit = async (address: string | null, reply: unknown): Promise<{ shown: number; wrongs: string[] }> => {
  const asks = parseAddress('/', config);
  const wrongs: string[] = [];
  let shown = 0;
  try {
    const source = createSource(config, asks, { outside: async (a: string) => (a === address ? reply : whole(a)), wait: async () => undefined, livePlaces: denver });
    await source.load(asks, NOW);
    const values = source.values(asks, NOW);
    const names: string[] = ['tonight.summary', 'week.summary', 'map.headline', 'map.line', 'places.headline', 'places.line'];
    for (const [group, fields] of Object.entries(FIELDS)) for (const field of fields) names.push(`${group}.${field}`);
    for (let i = 0; i < values.count('hour'); i += 1) for (const field of ['label', 'icon', 'temp', 'pop', 'wind', 'hum', 'pres']) names.push(`hour[${i}].${field}`);
    for (let i = 0; i < values.count('day'); i += 1) for (const field of ['name', 'icon', 'high', 'low', 'pop']) names.push(`day[${i}].${field}`);
    for (const name of names) {
      const value = values.get(name as never);
      if (value === undefined) continue;
      shown += 1;
      const texts: unknown[] = [value.text, value.spoken, value.short ?? 'none'];
      if (texts.some((t) => typeof t !== 'string' || t.trim() === '' || NOT_A_VALUE.test(t)) || (typeof value.raw === 'number' && !Number.isFinite(value.raw))) wrongs.push(`${name} shows ${JSON.stringify(value.text)}, says ${JSON.stringify(value.spoken)}`);
    }
  } catch (error) {
    wrongs.push(`thrown: ${String(error)}`);
  }
  return { shown, wrongs };
};
/** Every node of the replies at most `deepest` deep, made wrong in each of `ways`: what went wrong, one line each. */
const sweep = async (ways: Way[], deepest: number): Promise<{ visits: number; finds: string[] }> => {
  const finds: string[] = [];
  let visits = 0;
  for (const address of ADDRESSES) {
    const into = new Map<string, Path>();
    nodes(whole(address), [], into);
    for (const path of into.values()) {
      if (path.length > deepest) continue;
      for (const way of ways) {
        const reply = wrong(whole(address), path, way);
        if (reply === null) continue;
        visits += 1;
        const got = await visit(address, reply);
        for (const line of got.wrongs) finds.push(`${address.replace('https://api.weather.gov', '')} ${path.join('.')} ${way}: ${line}`);
      }
    }
  }
  return { visits, finds };
};

describe('one field of one reply of the weather service wrong at a time', () => {
  it('the day read whole shows more than 100 values, none of them wrong', async () => {
    expect(ADDRESSES.length).toBe(8);
    const got = await visit(null, null);
    expect(got.wrongs).toEqual([]);
    expect(got.shown).toBeGreaterThan(100);
  });

  it('every node made a text: nothing is thrown and nothing is shown that is not a value', async () => {
    const got = await sweep(['text'], 99);
    expect(got.finds.slice(0, 20)).toEqual([]);
    expect(got.visits).toBeGreaterThan(500);
  }, 60000);

  it('every node no deeper than 3 taken out, and every node no deeper than 2 made null: the same', async () => {
    const out = await sweep(['out'], 3);
    const none = await sweep(['null'], 2);
    expect([...out.finds, ...none.finds].slice(0, 20)).toEqual([]);
    expect(out.visits).toBeGreaterThan(100);
    expect(none.visits).toBeGreaterThan(50);
  }, 60000);
});
