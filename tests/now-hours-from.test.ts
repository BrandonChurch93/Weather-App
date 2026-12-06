// The first hour Now shows (kit/spec/SCREENS.md 4: "The hours start at the next whole hour after now"; Equal 28:
// "the first hour label on Now is the first whole hour after `place.time`"; the lead's order of 5:59 AM MT, Dec 6,
// 2026). `hour[1]` is the whole hour NEAREST the instant, which through the first half of an hour is one that has
// passed: at 7:10 PM of the showcase day it is 7 PM. The hours list of Desktop, the ring of iPad and iPhone, the row
// of the Short layout and the hour icons of Desktop all start at 8 PM there, as they do at 7:42 PM.
import { beforeAll, describe, expect, it } from 'vitest';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { screenValues, setValues, type RawSet } from '../src/data/load';
import { frameLayout } from '../src/ui/layout/layout';
import type { FrameLayout, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { screenIcons } from '../src/ui/screens/icons';
import now from '../src/ui/screens/now';
import { firstHourShown, hoursShown } from '../src/ui/screens/now/hoursFrom';
import { diskSet, SHOWCASE } from './dataSet';

const FRAMES: Record<string, FrameLayout> = {
  desktop: frameLayout(1408, 792),
  ipad: frameLayout(1194, 834),
  iphone: frameLayout(393, 852, { top: 54, right: 0, bottom: 22, left: 0 }),
  short: frameLayout(704, 396),
};

let set: RawSet;
/** The showcase day in Denver (Mountain Daylight Time) at a time of the evening of June 18: 'HH:MM' in UTC of June 19. */
const at = (utc: string): Values =>
  screenValues(setValues({ ...set, manifest: { ...(set.manifest as Record<string, unknown>), instant: `2026-06-19T${utc}:00Z` } } as RawSet, 'showcase'), 'denver-co') as unknown as Values;
beforeAll(async () => {
  set = await diskSet(SHOWCASE);
});

const props = (layout: string, values: Values): ScreenProps =>
  ({
    frame: FRAMES[layout]!,
    address: { route: 'now', mode: 'capture', data: 'showcase', state: null, place: 'denver-co' },
    nav: { go: () => {}, set: () => {}, back: () => {}, openSearch: () => {}, closeSearch: () => {} },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  }) as unknown as ScreenProps;
const pieces = (part: ScreenPart): string[] => renderToStaticMarkup(createElement(Fragment, null, part.content)).replace(/<[^>]+>/g, '\u0001').split('\u0001').map((t) => t.trim()).filter((t) => t !== '');
/** The hour parts of Now on a layout: [name, the hour's label as drawn]. */
const hours = (layout: string, values: Values): [string, string][] => now.parts(props(layout, values)).filter((part) => part.name.startsWith('hour:')).map((part) => [part.name, pieces(part)[0]!]);

describe('the first hour Now shows is the first whole hour after the instant', () => {
  it('7:10 PM of the showcase day: `hour[1]` is 7 PM, an hour that has passed, and the first hour shown is `hour[2]`, 8 PM', () => {
    const values = at('01:10');
    expect(values.get('place.time')?.text).toBe('7:10 PM');
    expect(values.get('hour[1].label')?.text).toBe('7 PM');
    expect(firstHourShown(values)).toBe(2);
    expect(values.get('hour[2].label')?.text).toBe('8 PM');
    expect(hoursShown(values, 6, 2)).toEqual([2, 4, 6, 8, 10, 12]);
  });

  it('7:10 PM: the ring of iPad carries 8 PM to 7 AM, twelve hours in a row', () => {
    const ring = hours('ipad', at('01:10'));
    expect(ring.map(([, label]) => label)).toEqual(['8 PM', '9 PM', '10 PM', '11 PM', '12 AM', '1 AM', '2 AM', '3 AM', '4 AM', '5 AM', '6 AM', '7 AM']);
    expect(ring.map(([name]) => name)).toEqual(Array.from({ length: 12 }, (_, i) => `hour:${i + 2}`));
  });

  it('7:10 PM: the ring of iPhone carries every second hour from 8 PM', () => {
    expect(hours('iphone', at('01:10')).map(([, label]) => label)).toEqual(['8 PM', '10 PM', '12 AM', '2 AM', '4 AM', '6 AM']);
  });

  it('7:10 PM: the hours list of Desktop and its six icons start at 8 PM, and the Short row does', () => {
    const values = at('01:10');
    expect(hours('desktop', values)).toEqual([['hour:2', '8 PM'], ['hour:3', '9 PM'], ['hour:4', '10 PM'], ['hour:5', '11 PM'], ['hour:6', '12 AM'], ['hour:7', '1 AM']]);
    expect(screenIcons(props('desktop', values)).filter((icon) => icon.id.startsWith('hour:')).map((icon) => icon.id)).toEqual(['hour:2:icon', 'hour:3:icon', 'hour:4:icon', 'hour:5:icon', 'hour:6:icon', 'hour:7:icon']);
    expect(hours('short', values).map(([, label]) => label)).toEqual(['8 PM', '9 PM', '10 PM', '11 PM', '12 AM', '1 AM']);
  });

  it('on the hour itself (7:00 PM) the first hour shown is the next, 8 PM; a minute before (6:59 PM) it is 7 PM', () => {
    expect(hours('ipad', at('01:00'))[0]).toEqual(['hour:2', '8 PM']);
    expect(hours('ipad', at('00:59'))[0]![1]).toBe('7 PM');
  });

  it('7:42 PM, the showcase instant: nothing moves, the first hour shown is `hour[1]`, 8 PM, on every layout', () => {
    const values = at('01:42');
    expect(values.get('place.time')?.text).toBe('7:42 PM');
    expect(firstHourShown(values)).toBe(1);
    for (const layout of ['desktop', 'ipad', 'iphone', 'short']) expect(hours(layout, values)[0], layout).toEqual(['hour:1', '8 PM']);
  });

  it('one rule in two places does not part: the first hour shown is the data\'s `listFrom` at the six instants the stage pins for its ring', () => {
    // 7:10, 7:30, 7:42 PM of the showcase day; 10:00, 10:20, 10:40 PM, the hour of the kind `clear_night`
    // (config kinds.clear_night.testTime is 10:00:00 PM in Denver, the instant exactly on the hour).
    const read = (utc: string): [number, number, string | undefined] => {
      const whole = setValues({ ...set, manifest: { ...(set.manifest as Record<string, unknown>), instant: `2026-06-19T${utc}:00Z` } } as RawSet, 'showcase');
      const values = screenValues(whole, 'denver-co') as unknown as Values;
      const first = firstHourShown(values);
      return [first, whole.places.find((place) => place.id === 'denver-co')!.listFrom, values.get(`hour[${first}].label`)?.text];
    };
    expect(['01:10', '01:30', '01:42', '04:00', '04:20', '04:40'].map(read)).toEqual([
      [2, 2, '8 PM'],
      [1, 1, '8 PM'],
      [1, 1, '8 PM'],
      // Exactly on the hour the hour itself is NOW's (`hour[1]`, h0) and the first shown is the next: 11 PM.
      [2, 2, '11 PM'],
      [2, 2, '11 PM'],
      [1, 1, '11 PM'],
    ]);
    // And round the turns of an hour (its start, its half, its end), with the seconds a set may carry, the two are one number.
    for (const minute of [0, 1, 29, 30, 31, 59]) {
      for (const second of ['00', '30']) {
        const whole = setValues({ ...set, manifest: { ...(set.manifest as Record<string, unknown>), instant: `2026-06-19T02:${String(minute).padStart(2, '0')}:${second}Z` } } as RawSet, 'showcase');
        expect(firstHourShown(screenValues(whole, 'denver-co') as unknown as Values), `8:${minute}:${second} PM`).toBe(whole.places.find((place) => place.id === 'denver-co')!.listFrom);
      }
    }
  });

  it('with no time or no hours the first is 1, and nothing is thrown', () => {
    const empty = { get: () => undefined, count: () => 0, ids: () => [], mode: 'showcase', state: null } as unknown as Values;
    expect(firstHourShown(empty)).toBe(1);
    expect(hoursShown(empty, 3)).toEqual([1, 2, 3]);
  });
});
