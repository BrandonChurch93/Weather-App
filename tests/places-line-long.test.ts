// Places at the text size 1 with a long place name in the line under the headline. FOUND Dec 15, 2026 on live
// stills with the name "Rancho Santa Margarita": "Rain ends in Rancho Santa Margarita by 10 PM. Quiet elsewhere."
// ran 24.9 px under the tab pill at 1194 x 834, and its first sentence 3.9 px under the search button at
// 393 x 852. Held here: on Desktop and iPad a line wider than its room before the pill stands a sentence to a
// line, as on a phone; a sentence still wider than its room is broken in two at a space. With the showcase's own
// line nothing changes on any size.
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { controlPlaces } from '../src/ui/controls/places';
import { roleHigh, roleWide } from '../src/ui/frame/typeBox';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { EDIT_CLEAR, linesInRoom, pillRoom } from '../src/ui/screens/places';
import { SCREENS } from '../src/ui/screens/registry';
import { config } from './camera-shared';
import { diskSet, SHOWCASE } from './dataSet';

const LINE = 'Rain ends in Denver by 10 PM. Quiet elsewhere.';
const FIRST = 'Rain ends in Rancho Santa Margarita by 10 PM.';
const LAST = 'Quiet elsewhere.';
const LONG = `${FIRST} ${LAST}`;
const wide = (line: string, layout: 'iphone' | 'ipad' | 'desktop'): number => roleWide(line, 'body', layout);

describe('a line in its room', () => {
  it('a line that has its room stands whole, and so does a line with no space', () => {
    expect(linesInRoom([LINE], 400, 400, 'ipad')).toEqual([LINE]);
    expect(linesInRoom(['Llanfairpwllgwyngyll'], 40, 40, 'iphone')).toEqual(['Llanfairpwllgwyngyll']);
    expect(linesInRoom([], 40, 40, 'iphone')).toEqual([]);
  });

  it('a line wider than its room is broken in two at a space: nothing lost, the first part in the room', () => {
    for (const room of [120, 160, 200, 240, 280]) {
      const out = linesInRoom([FIRST], room, room, 'iphone');
      expect(out.length, `room ${room}`).toBe(2);
      expect(out.join(' ')).toBe(FIRST);
      expect(wide(out[0]!, 'iphone')).toBeLessThanOrEqual(room);
    }
  });

  it('the two parts are as near in width as the room leaves: no word alone at the end', () => {
    const out = linesInRoom([FIRST], 280, 280, 'iphone');
    expect(out[1]!.split(' ').length).toBeGreaterThan(2);
    expect(Math.abs(wide(out[0]!, 'iphone') - wide(out[1]!, 'iphone'))).toBeLessThan(wide('Margarita ', 'iphone'));
  });

  it('the first line takes the first room, the lines after it the other', () => {
    expect(linesInRoom([LAST, FIRST], 60, 1000, 'iphone')).toEqual([...linesInRoom([LAST], 60, 60, 'iphone'), FIRST]);
    expect(linesInRoom([LAST, FIRST], 1000, 200, 'iphone')).toEqual([LAST, ...linesInRoom([FIRST], 200, 200, 'iphone')]);
  });
});

describe('the page as drawn', () => {
  let base: Values;
  beforeAll(async () => {
    base = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });
  const never = () => undefined;
  /** The showcase's values with another line under the headline. */
  const saying = (line: string): Values => {
    const get: Values['get'] = (key) => (key === 'places.line' ? { ...base.get(key)!, text: line } : base.get(key));
    return { mode: base.mode, get, count: ((of) => base.count(of)) as Values['count'], ids: ((of) => base.ids(of)) as Values['ids'] } as unknown as Values;
  };
  const propsOf = (size: readonly [number, number], line: string): ScreenProps =>
    ({
      frame: frameLayout(size[0], size[1]),
      address: { ...parseAddress('#/places', config), mode: 'live' },
      nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, savePlace: never, setEditing: never, href: () => '' },
      values: saying(line),
      state: { name: null, words: [], slot: null, note: null, bare: false },
      time: { motionBars: 0, worldMinutes: 0 },
      reducedMotion: false,
    }) as unknown as ScreenProps;
  const headOf = (size: readonly [number, number], line: string): ScreenPart => {
    const part = (SCREENS as unknown as Record<string, ScreenDefinition>).places!.parts(propsOf(size, line)).find((one) => one.name === 'headline');
    expect(part).toBeDefined();
    return part!;
  };
  /** The lines of body type in the headline's part, in the order written. */
  const linesOf = (part: ScreenPart): string[] => [...renderToStaticMarkup(part.content as ReactElement).matchAll(/>([^<>]+)</g)].map((one) => one[1]!).slice(1);
  const blockHigh = (part: ScreenPart): number => (part.block ? part.block.height ?? 0 : 0);

  it('the showcase reads the line this file measures', () => {
    expect(base.get('places.line')?.text).toBe(LINE);
  });

  it('with the showcase\'s own line nothing changes: one line on Desktop and iPad, a sentence to a line on a phone', () => {
    for (const size of [[1408, 792], [1920, 1080], [1194, 834], [1024, 768]] as const) expect(linesOf(headOf(size, LINE)), `${size[0]} x ${size[1]}`).toEqual([LINE]);
    for (const size of [[393, 852], [320, 640], [360, 640], [375, 667], [430, 932]] as const) expect(linesOf(headOf(size, LINE)), `${size[0]} x ${size[1]}`).toEqual(['Rain ends in Denver by 10 PM.', LAST]);
  });

  it('iPad with the long name: the line is wider than its room before the pill, so it stands a sentence to a line, each in the room', () => {
    for (const size of [[1194, 834], [1024, 768]] as const) {
      const props = propsOf(size, LONG);
      const pill = controlPlaces(props.frame, 'places', false).tabPill!;
      const room = pillRoom((pill.x - props.frame.area.x) / props.frame.s - 44, 1);
      expect(wide(LONG, 'ipad'), `${size[0]} x ${size[1]}`).toBeGreaterThan(room);
      expect(linesOf(headOf(size, LONG))).toEqual([FIRST, LAST]);
      expect(wide(FIRST, 'ipad')).toBeLessThanOrEqual(room);
    }
  });

  it('Desktop 1408 x 792 with the long name: the pill stands further off and the line stays whole', () => {
    expect(linesOf(headOf([1408, 792], LONG))).toEqual([LONG]);
  });

  it('a phone with the long name: the first sentence is broken in two, and its first part ends the clear before the search button', () => {
    for (const size of [[393, 852], [320, 640], [360, 640], [375, 667], [390, 844], [430, 932]] as const) {
      const props = propsOf(size, LONG);
      const button = controlPlaces(props.frame, 'places', false).searchButton!;
      const room = (button.x - props.frame.area.x) / props.frame.s - 20 - EDIT_CLEAR;
      const lines = linesOf(headOf(size, LONG));
      expect(lines.length, `${size[0]} x ${size[1]}`).toBe(3);
      expect(lines.slice(0, 2).join(' ')).toBe(FIRST);
      expect(lines[2]).toBe(LAST);
      expect(wide(lines[0]!, 'iphone')).toBeLessThanOrEqual(room);
      expect(lines[1]!.split(' ').length).toBeGreaterThan(1);
    }
  });

  it('the block for the scene\'s shade follows the lines: a step higher for each line more', () => {
    expect(blockHigh(headOf([1194, 834], LONG)) - blockHigh(headOf([1194, 834], LINE))).toBeCloseTo(20, 9);
    expect(blockHigh(headOf([393, 852], LONG)) - blockHigh(headOf([393, 852], LINE))).toBeCloseTo(19.3, 9);
    expect(blockHigh(headOf([1194, 834], LINE))).toBeCloseTo(3 + 29 + roleHigh('body', 'ipad'), 9);
  });
});
