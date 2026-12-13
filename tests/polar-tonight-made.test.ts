// ROW 505, A MADE SET (lab). Tonight was seen with a title, the sky, the sea and nothing else on a machine whose date was
// stepped to June while the replies were December's. The hours are built from the reply's period that holds the clock's
// hour (src/data/values.ts, "THE CLOCK SHOWN"), so a clock half a year from its replies has no hour to show. That is the
// stepped date, not the polar day: here the recorded replies have every time in them moved 169 whole days back, to June,
// and are read at Utqiagvik, Alaska, on the June clock, where the sun does not set. The page is whole.
// The weather is Seattle's recorded weather (as in tests/polar-sun.test.ts); the sun is the sky's own at the place.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import type { WorldFormat } from '../src/core/frame';
import { liveSet, screenValues, setValues, type RawSet } from '../src/data/load';
import { stageFrame } from '../src/scenes';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenPart } from '../src/ui/screens/contract';
import tonight from '../src/ui/screens/tonight';
import { RECORDED, diskSet } from './dataSet';

const config = loadConfig();
const UTQIAGVIK = { id: 'utqiagvik-ak', name: 'Utqiagvik', state: 'AK', latitude: 71.2906, longitude: -156.7886 };
const SEATTLE_POINT = 'https://api.weather.gov/points/47.6062,-122.3321';
const DAY = 86_400_000, BACK = 169 * DAY;
const WINTER = Date.parse('2026-12-05T06:39:00Z');
const ISO = /\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:\d\d)/g;
let moved = 0;
const shiftText = (text: string, by: number): string => text.replace(ISO, (one) => {
  const ms = Date.parse(one); if (!Number.isFinite(ms)) return one;
  moved += 1;
  const zone = /Z$/.test(one) ? 'Z' : one.slice(-6);
  const off = zone === 'Z' ? 0 : (zone[0] === '-' ? -1 : 1) * (Number(zone.slice(1, 3)) * 60 + Number(zone.slice(4, 6)));
  const local = new Date(ms - by + off * 60_000).toISOString().slice(0, 19);
  return `${local}${zone === 'Z' ? 'Z' : zone}`;
});
const shift = (value: unknown, by: number): unknown => typeof value === 'string' ? shiftText(value, by) : Array.isArray(value) ? value.map((v) => shift(v, by)) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shift(v, by)])) : value;
let byAddress: Map<string, string>;
beforeAll(async () => {
  const recorded: RawSet = await diskSet(RECORDED);
  byAddress = new Map((recorded.manifest as { files: { path: string; address: string }[] }).files.map((f) => [f.address, f.path]));
});
const askBy = (by: number) => async (address: string): Promise<unknown | null> => {
  const file = byAddress.get(address.includes('/points/') ? SEATTLE_POINT : address);
  return file ? shift(JSON.parse(readFileSync(join(RECORDED, file), 'utf8')), by) : null;
};
const valuesAt = async (instantMs: number, by: number) => screenValues(setValues(await liveSet([UTQIAGVIK], askBy(by), async () => undefined), 'live', { instantMs, currentPlace: UTQIAGVIK.id }), UTQIAGVIK.id);
const SIZES = { desktop: [1408, 792], iphone: [393, 852] } as const;
const textOf = (part: ScreenPart): string => renderToStaticMarkup(part.content as ReactElement).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const partsAt = (layout: keyof typeof SIZES, values: unknown): string[] => {
  const frame = frameLayout(SIZES[layout][0], SIZES[layout][1]);
  const never = () => undefined;
  const parts = tonight.parts({ frame, address: { route: 'tonight', place: UTQIAGVIK.id }, nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, href: () => '' }, values, state: { name: null, words: [], slot: null, note: null, bare: false }, time: { motionBars: 0, worldMinutes: 0 }, reducedMotion: false } as never);
  return parts.map((one) => `${one.name}=${textOf(one).slice(0, 60)}`);
};
const stagedParts = (values: unknown, worldMs: number): string => {
  const at = config.sizes.desktop;
  const format: WorldFormat = { layout: 'desktop', width: at.width, height: at.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  const frame = stageFrame({ address: parseAddress('/tonight?size=desktop', config), format, motionBars: 0, worldMs, place: { id: UTQIAGVIK.id, latDeg: UTQIAGVIK.latitude, lonDeg: UTQIAGVIK.longitude, heightM: 3, utcOffsetMinutes: -480 }, values: values as never, config });
  const count = new Map<string, number>();
  for (const one of frame.objects) count.set(String(one.part), (count.get(String(one.part)) ?? 0) + 1);
  return [...count].map(([k, n]) => `${k}x${n}`).join(' ');
};
const hoursOf = (values: { get(name: string): unknown }): number => { let n = 0; while (values.get(`hour[${n + 1}].label`)) n += 1; return n; };
const namesOf = (parts: string[]): string[] => parts.map((one) => one.split('=')[0]!);
const JUNE = WINTER - BACK;

describe('Tonight at Utqiagvik in the polar day, on a made set (row 505)', () => {
  it('the stepped date: December replies on a June clock give no hour, and the page is its title over sky and sea', async () => {
    const values = await valuesAt(JUNE, 0);
    expect(hoursOf(values)).toBe(0);
    expect(values.get('now.temp')).toBeUndefined();
    for (const layout of ['desktop', 'iphone'] as const) expect(namesOf(partsAt(layout, values)), layout).toEqual(['title']);
    expect(stagedParts(values, JUNE).split(' ').map((one) => one.replace(/x\d+$/, '')).sort()).toEqual(['sky', 'water']);
  });

  it('the made set: June replies on the June clock give the hours, the tube and its sculptures, under a sun that does not set', async () => {
    moved = 0;
    const values = await valuesAt(JUNE, BACK);
    expect(moved).toBeGreaterThan(1000);
    expect(values.get('sun.next')?.raw).toBe('sunset');
    expect(values.get('sun.next_time')).toBeUndefined();
    expect(values.get('now.temp')?.text).toMatch(/^-?\d+\u00b0$/);
    expect(hoursOf(values)).toBeGreaterThanOrEqual(12);
    for (const layout of ['desktop', 'iphone'] as const) {
      const names = namesOf(partsAt(layout, values));
      expect(names, layout).toContain('title');
      expect(names, layout).toContain('hour:0');
      expect(names, layout).toContain('own:picture');
      expect(names.filter((one) => one.startsWith('hour:')).length, layout).toBeGreaterThanOrEqual(5);
    }
    const stage = stagedParts(values, JUNE).split(' ').map((one) => one.replace(/x\d+$/, ''));
    for (const part of ['sky', 'water', 'ribbon', 'hour-sculptures']) expect(stage, part).toContain(part);
  });

  it('the same replies on their own December clock give the same count of hours: moving the set changed its dates only', async () => {
    expect(hoursOf(await valuesAt(JUNE, BACK))).toBe(hoursOf(await valuesAt(WINTER, 0)));
  });
});
