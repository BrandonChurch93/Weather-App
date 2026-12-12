// Now on the Short layout (a phone on its side): the date line and the data note after it (kit/spec/SCREENS.md, R49).
// The line stands in the top row, left of the tab pill. Before this file a note made it longer than the room there:
// "Thursday, June 18 · Showcase · No connection" ran under the pill at 852 x 393. Held here: with a note the line ends
// before the pill on every Short frame, the words giving way from the left (the date, then the day's mode), the note
// last down to its first phrase; on the other layouts the line is as it was. With no note the line gives way before the
// pill too (Dec 12, 2026: tests/short-date-line.test.ts).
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
import type { PartBlock, ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { lineBesidePill, SHORT_LINE_CLEAR } from '../src/ui/screens/now/desktop';
import { SHORT_PILL_HALF } from '../src/ui/screens/reading/marks';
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
const roomOf = (props: ScreenProps): number => controlPlaces(props.frame, 'now', false).tabPill!.x - SHORT_PILL_HALF - SHORT_LINE_CLEAR - props.frame.margin;

describe('Short: the date line of Now ends before the tab pill', () => {
  let showcase: Values;
  beforeAll(async () => {
    showcase = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });

  it('the words give way from the left: the date, then the day\'s mode, then the note down to its first phrase', () => {
    const size = roleSize('body', 'short');
    const whole = 'Thursday, June 18 · Showcase';
    // RESTATED Dec 12, 2026 (was: `lineBesidePill(whole, null, 10, size)` gives the whole line): with no note the line gives way
    // before the pill too, down to its last words (tests/short-date-line.test.ts); with room it is whole.
    expect(lineBesidePill(whole, null, 10, size)).toEqual({ line: 'Showcase', note: null });
    expect(lineBesidePill(whole, null, 1000, size)).toEqual({ line: whole, note: null });
    expect(lineBesidePill(whole, 'No connection', 1000, size)).toEqual({ line: whole, note: 'No connection' });
    const one = lineWide('Showcase · No connection', size);
    expect(lineBesidePill(whole, 'No connection', one, size)).toEqual({ line: 'Showcase', note: 'No connection' });
    expect(lineBesidePill(whole, 'No connection', one - 1, size)).toEqual({ line: '', note: 'No connection' });
    expect(lineBesidePill(whole, OFFLINE, lineWide(OFFLINE, size) - 1, size)).toEqual({ line: '', note: 'No connection' });
    // Even the first phrase too wide: it stands, since a visitor must be told.
    expect(lineBesidePill(whole, OFFLINE, 10, size)).toEqual({ line: '', note: 'No connection' });
  });

  it('on every Short frame a line with a note ends before the pill, and the note is always written', () => {
    let shortened = 0;
    for (const note of ['No connection', OFFLINE, 'Forecast unavailable', 'Updated 12:12 PM']) {
      for (let W = 560; W <= 1290; W += 10) {
        for (const H of [320, 360, 393, 430, 600]) {
          const props = propsOf([W, H], showcase, note);
          if (props.frame.layout !== 'short') continue;
          const part = placeOf(props);
          const words = wordsOf(part);
          expect(words, `${note} ${W}x${H}`).toContain(note.split(' · ')[0]);
          const first = lineWide(note.split(' · ')[0], roleSize('body', 'short'));
          const line = words.split('|').filter((word) => word !== '' && word !== 'Denver' && word !== 'Add').join('');
          expect(lineWide(line, roleSize('body', 'short')), `${line} ${W}x${H}`).toBeLessThanOrEqual(Math.max(roomOf(props), first) + 0.001);
          if (!words.includes('Thursday, June 18')) shortened += 1;
        }
      }
    }
    expect(shortened).toBeGreaterThan(0);
    // The fault as it was MEASURED at 852 x 393: the date gives way, the mode and the note stand.
    expect(wordsOf(placeOf(propsOf([852, 393], showcase, 'No connection')))).toContain('Showcase · |No connection');
    expect(wordsOf(placeOf(propsOf([852, 393], showcase, 'No connection')))).not.toContain('Thursday');
  });

  it('the block of the part\'s type is the shortened line\'s', () => {
    const props = propsOf([852, 393], showcase, 'No connection');
    const block = placeOf(props).block as PartBlock;
    expect(block.width).toBeLessThanOrEqual(roomOf(props));
  });

  // RESTATED Dec 12, 2026 (was: no note keeps the whole line on Short, read at 667 x 375): MEASURED on a live still, the whole
  // line ended 1.5 px from the pill there and ran 52 px under it at 560 x 320. No note keeps the whole line where it fits (852 x 393).
  // Restated the same day: Desktop, iPad and iPhone were held here to the whole line with a note. SEEN live with the
  // connection cut: at 393x852 that line ran under the search button and past the page's edge, at 1194x834 under the
  // tab pill. With a note their lines give way as Short's does and the note stands whole (tests/frame-phone-note-fits.test.ts).
  it('nothing else changes: no note keeps the whole line on Short where it fits, and on Desktop, iPad and iPhone; with a note those three keep the note whole', () => {
    expect(wordsOf(placeOf(propsOf([852, 393], showcase, null)))).toContain('Thursday, June 18 · Showcase');
    expect(wordsOf(placeOf(propsOf([667, 375], showcase, null)))).toContain('|June 18 · Showcase');
    for (const size of [[1408, 792], [1194, 834], [393, 852]] as const) {
      const bare = wordsOf(placeOf(propsOf(size, showcase, null)));
      expect(bare, size.join('x')).toContain('Thursday, June 18');
      expect(bare, size.join('x')).toContain('Showcase');
      expect(wordsOf(placeOf(propsOf(size, showcase, OFFLINE))), size.join('x')).toContain(OFFLINE);
    }
  });
});
