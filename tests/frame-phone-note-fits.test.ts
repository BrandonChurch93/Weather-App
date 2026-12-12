// Now on a phone held upright: the date line and the data note after it (kit/spec/SCREENS.md, R49). The line stands
// under the place's name, and the search button stands at its height on the right. SEEN on a live page, Dec 12, 2026,
// 393x852, the connection cut after the weather came: "Saturday, December 12 · No connection · Updated 8:58 AM" ran
// under the button and past the page's edge. Held here: with a note the line ends before the button on every phone
// frame, the words giving way from the left as on Short (`lineBesidePill`), the note whole at 393 wide; with no note
// the line is as it was.
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { screenValues, setValues } from '../src/data/load';
import { controlPlaces } from '../src/ui/controls/places';
import { lineWide, roleSize } from '../src/ui/frame/typeBox';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { SHORT_LINE_CLEAR } from '../src/ui/screens/now/desktop';
import { SCREENS } from '../src/ui/screens/registry';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const never = () => undefined;
const OFFLINE = 'No connection · Updated 6:12 PM';

function propsOf(size: readonly [number, number], values: Values, note: string | null): ScreenProps {
  return {
    frame: frameLayout(size[0], size[1]),
    address: { ...parseAddress('#/', CONFIG), mode: 'live' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, savePlace: never, href: () => '' },
    values,
    state: { name: note === null ? null : 'offline', words: [], slot: null, note, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}
const placeOf = (props: ScreenProps): ScreenPart => (SCREENS as unknown as Record<string, ScreenDefinition>).now!.parts(props).find((part) => part.name === 'place')!;
/** The words a visitor reads in the part, tags out. */
const wordsOf = (part: ScreenPart): string => renderToStaticMarkup(createElement('div', null, part.content)).replace(/<[^>]+>/g, '|').replace(/&#x27;/g, "'");
/** From the line's start (the frame's margin) to the search button, less the room the line keeps from a control, reference px. */
const roomOf = (props: ScreenProps): number => (controlPlaces(props.frame, 'now', false).searchButton!.x - props.frame.margin) / props.frame.s - SHORT_LINE_CLEAR;
const SIZE = roleSize('body', 'iphone');
/** The date line as written, the name and its pill out. */
const lineOf = (props: ScreenProps): string => wordsOf(placeOf(props)).split('|').filter((word) => word !== '' && word !== 'Denver' && word !== 'Add').join('');
const PHONES = [[393, 852], [360, 780], [375, 812], [390, 844], [430, 932]] as const;

describe('iPhone: the date line of Now ends before the search button', () => {
  let showcase: Values;
  beforeAll(async () => {
    showcase = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });

  it('the fault as it was SEEN: the whole line with the note is wider than the room at 393 wide', () => {
    const props = propsOf([393, 852], showcase, null);
    expect(props.frame.layout).toBe('iphone');
    expect(lineWide(`${lineOf(props)} · ${OFFLINE}`, SIZE)).toBeGreaterThan(roomOf(props));
  });

  it('with a note the line ends before the button on every phone frame, and the note is always written', () => {
    for (const note of ['No connection', OFFLINE, 'Forecast unavailable', 'Updated 12:12 PM']) {
      for (const size of PHONES) {
        const props = propsOf(size, showcase, note);
        if (props.frame.layout !== 'iphone') continue;
        const line = lineOf(props);
        const first = note.split(' · ')[0]!;
        expect(line, `${note} ${size.join('x')}`).toContain(first);
        expect(lineWide(line, SIZE), `${line} ${size.join('x')}`).toBeLessThanOrEqual(Math.max(roomOf(props), lineWide(first, SIZE)) + 0.001);
      }
    }
  });

  it('at 393 wide the note stands whole, the time with it, and the date gives way', () => {
    const line = lineOf(propsOf([393, 852], showcase, OFFLINE));
    expect(line).toContain(OFFLINE);
    expect(line).not.toContain('Thursday');
  });

  it('the block of the part\'s type is the shortened line\'s', () => {
    const props = propsOf([393, 852], showcase, OFFLINE);
    const block = placeOf(props).block as { width: number };
    expect(block.width / props.frame.s).toBeLessThanOrEqual(roomOf(props) + 0.001);
  });

  it('with no note the line is as it was', () => {
    for (const size of PHONES) expect(lineOf(propsOf(size, showcase, null)), size.join('x')).toBe('Thursday, June 18 · Showcase');
  });
});
