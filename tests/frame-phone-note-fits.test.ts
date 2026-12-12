// Now on a phone held upright: the date line and the data note after it (kit/spec/SCREENS.md, R49). The line stands
// under the place's name, and the search button stands at its height on the right. SEEN on a live page, Dec 12, 2026,
// 393x852, the connection cut after the weather came: "Saturday, December 12 · No connection · Updated 8:58 AM" ran
// under the button and past the page's edge. Held here: with a note the line ends before the button on every phone
// frame, the words giving way from the left as on Short (`lineBesidePill`), the note whole at 393 wide; with no note
// the line is as it was. Desktop and iPad the same, before the tab pill: SEEN live at 1194x834 and 1024x768, "Saturday,
// December 12 · 10:38 AM · No connection · Updated 9:59 AM" ran under the pill, "Now" printed over the time.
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
import { BODY_OF_TABLE, placeOn, SHORT_LINE_CLEAR, TAB_PILL_HALF } from '../src/ui/screens/now/desktop';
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
/** The line as drawn: the table's width at the body's share of it (`BODY_OF_TABLE`). */
const drawn = (text: string, size: number): number => lineWide(text, size) * BODY_OF_TABLE;
/** The date line as written, the name and its pill out. */
const lineOf = (props: ScreenProps): string => wordsOf(placeOf(props)).split('|').filter((word) => word !== '' && word !== 'Denver' && word !== 'Denver, Colorado' && word !== 'Add').join('');
const PHONES = [[393, 852], [360, 780], [375, 812], [390, 844], [430, 932]] as const;

describe('iPhone: the date line of Now ends before the search button', () => {
  let showcase: Values;
  beforeAll(async () => {
    showcase = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });

  it('the fault as it was SEEN: the whole line with the note is wider than the room at 393 wide', () => {
    const props = propsOf([393, 852], showcase, null);
    expect(props.frame.layout).toBe('iphone');
    expect(drawn(`${lineOf(props)} · ${OFFLINE}`, SIZE)).toBeGreaterThan(roomOf(props));
  });

  it('with a note the line ends before the button on every phone frame, and the note is always written', () => {
    for (const note of ['No connection', OFFLINE, 'Forecast unavailable', 'Updated 12:12 PM']) {
      for (const size of PHONES) {
        const props = propsOf(size, showcase, note);
        if (props.frame.layout !== 'iphone') continue;
        const line = lineOf(props);
        const first = note.split(' · ')[0]!;
        expect(line, `${note} ${size.join('x')}`).toContain(first);
        expect(drawn(line, SIZE), `${line} ${size.join('x')}`).toBeLessThanOrEqual(Math.max(roomOf(props), drawn(first, SIZE)) + 0.001);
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

/** Desktop and iPad: from the line's start to the tab pill's near edge, less the room the line keeps from a control, reference px. */
const roomWide = (props: ScreenProps): number => controlPlaces(props.frame, 'now', false).tabPill!.x / props.frame.s - placeOn(props.frame).at.x - TAB_PILL_HALF - SHORT_LINE_CLEAR;
const WIDE = [[1408, 792], [1194, 834], [1024, 768], [1280, 720], [1920, 1080], [1366, 1024]] as const;

describe('Desktop and iPad: the date line of Now with a note ends before the tab pill', () => {
  let showcase: Values;
  beforeAll(async () => {
    showcase = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });

  it('the fault as it was SEEN: on iPad the whole line with the note is wider than the room', () => {
    const props = propsOf([1194, 834], showcase, null);
    expect(props.frame.layout).toBe('ipad');
    expect(drawn(`${lineOf(props)} · ${OFFLINE}`, roleSize('body', 'ipad'))).toBeGreaterThan(roomWide(props));
  });

  it('with a note the line ends before the pill at every size, and the note is always written', () => {
    let seen = 0;
    for (const note of ['No connection', OFFLINE, 'Forecast unavailable', 'Updated 12:12 PM']) {
      for (const size of WIDE) {
        const props = propsOf(size, showcase, note);
        const layout = props.frame.layout;
        if (layout !== 'desktop' && layout !== 'ipad') continue;
        seen += 1;
        const line = lineOf(props);
        expect(line, `${note} ${size.join('x')}`).toContain(note);
        expect(drawn(line, roleSize('body', layout)), `${line} ${size.join('x')}`).toBeLessThanOrEqual(roomWide(props) + 0.001);
      }
    }
    expect(seen).toBeGreaterThan(8);
  });

  it('Desktop keeps the whole line where it stands clear of the pill: SEEN live, 500 px drawn in a room of 524', () => {
    const props = propsOf([1408, 792], showcase, 'No connection');
    expect(lineOf(props)).toBe('Thursday, June 18 · 7:42 PM · Showcase · No connection');
    // The live line of that morning, by the table 527 px: it stands whole.
    expect(drawn('Saturday, December 12 · 10:14 AM · No connection · Updated 8:45 AM', roleSize('body', 'desktop'))).toBeLessThanOrEqual(roomWide(props));
  });

  it('with no note the line is as it was', () => {
    for (const size of WIDE) {
      const props = propsOf(size, showcase, null);
      if (props.frame.layout !== 'desktop' && props.frame.layout !== 'ipad') continue;
      expect(lineOf(props), size.join('x')).toBe('Thursday, June 18 · 7:42 PM · Showcase');
    }
  });
});
