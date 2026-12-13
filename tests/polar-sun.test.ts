// THE SUN WHERE IT DOES NOT RISE OR DOES NOT SET (kit/spec/SCREENS.md, screen 7: "If there is no sunset or sunrise in
// the next 24 hours (far northern Alaska), the reading is hidden and the line reads 'No sunset today.' or 'No sunrise
// today.'"). SEEN on a Live page, Utqiagvik, Dec 12, 2026, 2:44 AM there: the page stood with "SUNSET", no reading,
// no line, and a bright sun at the top of the arch, in the polar night. The values did not say which event is waited
// for when it has no time. They now do, and at such a night no sun is staged, as at any night.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { liveSet, screenValues, setValues, type RawSet } from '../src/data/load';
import { stageFrame } from '../src/scenes';
import { copy } from '../src/ui/copy';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenPart, ScreenProps } from '../src/ui/screens/contract';
import { READING_PLACES } from '../src/ui/screens/reading/places';
import sun from '../src/ui/screens/sun';
import { RECORDED, diskSet } from './dataSet';

const config = loadConfig();
// Utqiagvik, Alaska, with the recorded replies of Seattle for its weather: the sun is the sky's own at the place.
const UTQIAGVIK = { id: 'utqiagvik-ak', name: 'Utqiagvik', state: 'AK', latitude: 71.2906, longitude: -156.7886 };
const SEATTLE_POINT = 'https://api.weather.gov/points/47.6062,-122.3321';
const WINTER = Date.parse('2026-12-05T06:39:00Z');
const SUMMER = Date.parse('2026-06-19T01:42:00Z');
let byAddress: Map<string, string>;

beforeAll(async () => {
  const recorded: RawSet = await diskSet(RECORDED);
  byAddress = new Map((recorded.manifest as { files: { path: string; address: string }[] }).files.map((f) => [f.address, f.path]));
});
const ask = async (address: string): Promise<unknown | null> => {
  const file = byAddress.get(address.includes('/points/') ? SEATTLE_POINT : address);
  return file ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
};
const valuesAt = async (instantMs: number) => screenValues(setValues(await liveSet([UTQIAGVIK], ask, async () => undefined), 'live', { instantMs, currentPlace: UTQIAGVIK.id }), UTQIAGVIK.id);
const staged = (values: unknown, worldMs: number): WorldFrame => {
  const at = config.sizes.desktop;
  const format: WorldFormat = { layout: 'desktop', width: at.width, height: at.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return stageFrame({ address: parseAddress('/sun?size=desktop', config), format, motionBars: 0, worldMs, place: { id: UTQIAGVIK.id, latDeg: UTQIAGVIK.latitude, lonDeg: UTQIAGVIK.longitude, heightM: 3, utcOffsetMinutes: -540 }, values: values as never, config });
};
/** The line the Sun page writes (src/ui/screens/sun.tsx), by its own rule. */
const lineOf = (values: { get(name: string): { raw: unknown } | undefined }): string | undefined =>
  values.get('sun.next_time') !== undefined ? undefined : values.get('sun.next') === undefined ? undefined : values.get('sun.next')!.raw === 'sunrise' ? copy.noSunrise : copy.noSunset;

describe('the sun at Utqiagvik', () => {
  it('in the polar night the event waited for is the sunrise, with no time: the page reads "No sunrise today." and no sun is staged', async () => {
    const values = await valuesAt(WINTER);
    expect(values.get('sun.next')?.raw).toBe('sunrise');
    for (const name of ['sun.next_time', 'sun.until', 'sun.rise', 'sun.set', 'sun.daylight']) expect(values.get(name), name).toBeUndefined();
    expect(lineOf(values)).toBe('No sunrise today.');
    const frame = staged(values, WINTER);
    expect(frame.objects.some((one) => one.part === 'arch-sun')).toBe(false);
    expect(frame.objects.some((one) => one.part === 'arch')).toBe(true);
  });

  it('in the polar day the event waited for is the sunset, with no time: the page reads "No sunset today." and the sun stands on the arch', async () => {
    const values = await valuesAt(SUMMER);
    expect(values.get('sun.next')?.raw).toBe('sunset');
    for (const name of ['sun.next_time', 'sun.until']) expect(values.get(name), name).toBeUndefined();
    expect(lineOf(values)).toBe('No sunset today.');
    expect(staged(values, SUMMER).objects.some((one) => one.part === 'arch-sun')).toBe(true);
  });

  it('where the sun rises and sets, as before: a name and its time', async () => {
    const SEATTLE = { id: 'seattle-wa', name: 'Seattle', state: 'WA', latitude: 47.6062, longitude: -122.3321 };
    const values = screenValues(setValues(await liveSet([SEATTLE], ask, async () => undefined), 'live', { instantMs: WINTER, currentPlace: SEATTLE.id }), SEATTLE.id);
    expect(values.get('sun.next')?.raw).toBe('sunrise');
    expect(values.get('sun.next_time')?.text).toMatch(/^\d{1,2}:\d\d AM$/);
    expect(lineOf(values)).toBeUndefined();
  });
  // Fault row 506 (Dec 12, 2026): in the polar night the title stood over an empty line where the large time stands on other
  // days, then "No sunrise today.": it read as a missing number. The line stands in the reading's place and what follows closes up.
  it('with no time to show, night or day, the line stands in the large time\'s place on every size, Glance too, and with a time nothing moves', async () => {
    const SIZES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852], short: [740, 360], glance: [300, 300] } as const;
    const partsAt = (layout: keyof typeof SIZES, values: unknown): ScreenPart[] => {
      const frame = frameLayout(SIZES[layout][0], SIZES[layout][1]);
      expect(frame.layout).toBe(layout);
      const never = () => undefined;
      return sun.parts({ frame, address: { route: 'sun', place: UTQIAGVIK.id }, nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, href: () => '' }, values, state: { name: null, words: [], slot: null, note: null, bare: false }, time: { motionBars: 0, worldMinutes: 0 }, reducedMotion: false } as unknown as ScreenProps);
    };
    const textOf = (part: ScreenPart | undefined): string => (part ? renderToStaticMarkup(part.content as ReactElement).replace(/<[^>]+>/g, '') : '');
    const downOf = (parts: ScreenPart[], name: string): number | undefined => (parts.find((one) => one.name === name)?.at as { y: number } | undefined)?.y;
    const SEATTLE = { id: 'seattle-wa', name: 'Seattle', state: 'WA', latitude: 47.6062, longitude: -122.3321 };
    // The polar night and the polar day (D875 b: the day by a June date, "No sunset today."), each beside Seattle at the same instant.
    for (const [instantMs, line] of [[WINTER, copy.noSunrise], [SUMMER, copy.noSunset]] as const) {
      const none = await valuesAt(instantMs);
      const usual = screenValues(setValues(await liveSet([SEATTLE], ask, async () => undefined), 'live', { instantMs, currentPlace: SEATTLE.id }), SEATTLE.id);
      for (const layout of ['desktop', 'ipad', 'iphone', 'short'] as const) {
        const places = READING_PLACES[layout];
        const closed = places.line - places.reading;
        expect(closed, layout).toBeGreaterThan(0);
        const polar = partsAt(layout, none);
        const before = partsAt(layout, usual);
        expect(polar.some((one) => one.name === 'own:reading'), layout).toBe(false);
        expect(textOf(polar.find((one) => one.name === 'own:line')), `${layout} ${line}`).toContain(line);
        expect(downOf(polar, 'own:line'), layout).toBe(downOf(before, 'own:reading'));
        expect(downOf(before, 'own:line')! - downOf(before, 'own:reading')!, layout).toBe(closed);
        // What follows the line closes up by as much; the title stays.
        for (const name of ['own:sentence', 'fact:0', 'fact:1', 'fact:2']) {
          const there = downOf(polar, name);
          if (there !== undefined && downOf(before, name) !== undefined) expect(downOf(before, name)! - there, `${layout} ${name}`).toBe(closed);
        }
        expect(downOf(polar, 'title'), layout).toBe(downOf(before, 'title'));
      }
      // Fault row 528: Glance holds the title and the reading alone; with no time it holds the line in the reading's place, and
      // nothing else, so the title does not stand alone.
      const glance = partsAt('glance', none);
      const glanceUsual = partsAt('glance', usual);
      expect(glanceUsual.map((one) => one.name), 'glance, a time').toEqual(['title', 'own:reading']);
      expect(glance.map((one) => one.name), `glance ${line}`).toEqual(['title', 'own:line']);
      expect(textOf(glance[1]), `glance ${line}`).toBe(line);
      expect(downOf(glance, 'own:line'), 'glance').toBe(downOf(glanceUsual, 'own:reading'));
      expect(downOf(glance, 'title'), 'glance').toBe(downOf(glanceUsual, 'title'));
    }
  });
});
