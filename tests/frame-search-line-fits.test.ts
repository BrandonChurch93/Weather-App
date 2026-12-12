// Search, a state's words in the list. SEEN on a live Desktop page, Dec 12, 2026, 9:23 AM MT (1408x792, state=outside-us):
// "No forecast for where you are. Search a city instead." ran past the right edge of the list's glass and off the window.
// The list is the search field's width (300 px) and each of the state's strings was set as one line. Held here: on
// Desktop and iPad a line that would pass the glass's far edge is broken, after a sentence or at a space, and the glass grows by the line;
// a line that fits stays one line; the phone's lines are as they were.
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { screenValues, setValues } from '../src/data/load';
import { copy } from '../src/ui/copy';
import { controlPlaces } from '../src/ui/controls/places';
import { roleWide } from '../src/ui/frame/typeBox';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { SCREENS } from '../src/ui/screens/registry';
import { listBoxes, saidLines } from '../src/ui/screens/search';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const never = () => undefined;
const WIDE = [[1408, 792], [1194, 834]] as const;

function propsOf(size: readonly [number, number], values: Values, words: readonly string[], name: string): ScreenProps {
  return {
    frame: frameLayout(size[0], size[1]),
    address: { ...parseAddress('#/search', CONFIG), mode: 'live' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, savePlace: never, href: () => '' },
    values,
    state: { name, words, slot: words.length > 0 ? 'list' : null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}
const partsOf = (props: ScreenProps): ScreenPart[] => (SCREENS as unknown as Record<string, ScreenDefinition>).search!.parts(props);
const textOf = (props: ScreenProps): string => partsOf(props).map((part) => renderToStaticMarkup(createElement('div', null, part.content))).join(' ').replace(/<[^>]+>/g, '|');
const roomOf = (props: ScreenProps): number => controlPlaces(props.frame, 'search', false).searchField!.width! / props.frame.s - 18;

describe('Search: a state\'s words stay inside the list\'s glass', () => {
  let day: Values;
  beforeAll(async () => {
    day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });

  it('Desktop and iPad, outside-us: the one string is two lines, each no wider than the glass less its sides, no word lost', () => {
    for (const size of WIDE) {
      const props = propsOf(size, day, [copy.state.outsideUs], 'outside-us');
      const lines = saidLines(props);
      expect(roleWide(copy.state.outsideUs, 'body', props.frame.layout), String(size)).toBeGreaterThan(roomOf(props));
      expect(lines.length, String(size)).toBe(2);
      expect(lines.join(' '), String(size)).toBe(copy.state.outsideUs);
      for (const line of lines) expect(roleWide(line, 'body', props.frame.layout), line).toBeLessThanOrEqual(roomOf(props));
      // The page holds both lines, and the glass is one line (22 px) taller than with a line that fits.
      for (const line of lines) expect(textOf(props)).toContain(`|${line}|`);
      const one = listBoxes(propsOf(size, day, copy.state.offline.slice(0, 1), 'offline'))!.list.height;
      expect(listBoxes(props)!.list.height - one, String(size)).toBeCloseTo(22 * props.frame.s, 5);
    }
  });

  it('where each sentence fits the break is after a sentence', () => {
    expect(saidLines(propsOf(WIDE[0], day, [copy.state.outsideUs], 'outside-us'))).toEqual(['No forecast for where you are.', 'Search a city instead.']);
    // iPad, whose list is the narrower (236 px): location-off is broken too. SEEN live at 1194x834 before this line: it
    // stood as one line there, past the glass.
    expect(saidLines(propsOf(WIDE[1], day, [copy.state.locationOff], 'location-off'))).toEqual(['Location is off.', 'Search a city instead.']);
  });

  it('a line that fits stays one line: location-off on Desktop; no-match and no connection on both', () => {
    expect(saidLines(propsOf(WIDE[0], day, [copy.state.locationOff], 'location-off'))).toEqual([copy.state.locationOff]);
    for (const size of WIDE) {
      for (const [name, words] of [['no-match', copy.state.noMatch], ['offline', copy.state.offline.slice(0, 1)]] as const) {
        expect(saidLines(propsOf(size, day, words, name)), `${name} ${String(size)}`).toEqual(words);
      }
    }
  });

  it('the phone and Short: the lines are the state\'s own, unbroken', () => {
    for (const size of [[393, 852], [852, 393]] as const) {
      const props = propsOf(size, day, [copy.state.outsideUs], 'outside-us');
      expect(saidLines(props), String(size)).toEqual([copy.state.outsideUs]);
    }
  });

  it('no words: none', () => {
    expect(saidLines(propsOf([1408, 792], day, [], 'none'))).toEqual([]);
  });
});
