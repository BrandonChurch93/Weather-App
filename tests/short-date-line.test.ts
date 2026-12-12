// Now on the Short layout (a phone on its side): the date line with no note ends before the tab pill too.
// FOUND, MEASURED on live stills of main 761a8e00 (Dec 12, 2026): at 560 x 320 "Thursday, June 18 · Showcase" ran
// 52 px under the tab pill and "Now" was printed over "Showcase"; at 667 x 375 the line ended 1.5 px from the pill.
// Held here: on every Short frame the line ends 8 px or more before the pill; the weekday gives way first, then the
// date, and the day's mode ("Showcase") is always written.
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

function propsOf(size: readonly [number, number], values: Values): ScreenProps {
  return {
    frame: frameLayout(size[0], size[1]),
    address: { ...parseAddress('#/', CONFIG), mode: 'live' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, savePlace: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}
const placeOf = (props: ScreenProps): ScreenPart => (SCREENS as unknown as Record<string, ScreenDefinition>).now!.parts(props).find((part) => part.name === 'place')!;
const wordsOf = (part: ScreenPart): string => renderToStaticMarkup(createElement('div', null, part.content)).replace(/<[^>]+>/g, '|').replace(/&#x27;/g, "'");
const lineOf = (part: ScreenPart): string => wordsOf(part).split('|').filter((word) => word !== '' && word !== 'Denver' && word !== 'Add').join('');
const roomOf = (props: ScreenProps): number => controlPlaces(props.frame, 'now', false).tabPill!.x - SHORT_PILL_HALF - SHORT_LINE_CLEAR - props.frame.margin;

describe('Short: the date line of Now with no note ends before the tab pill', () => {
  const size = roleSize('body', 'short');
  let showcase: Values;
  beforeAll(async () => {
    showcase = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });

  it('the words give way from the left: the weekday, then the date; the last words always stand', () => {
    const whole = 'Thursday, June 18 · Showcase';
    expect(lineBesidePill(whole, null, 1000, size)).toEqual({ line: whole, note: null });
    expect(lineBesidePill(whole, null, lineWide(whole, size), size).line).toBe(whole);
    expect(lineBesidePill(whole, null, lineWide(whole, size) - 1, size).line).toBe('June 18 · Showcase');
    expect(lineBesidePill(whole, null, lineWide('June 18 · Showcase', size) - 1, size).line).toBe('Showcase');
    expect(lineBesidePill(whole, null, 10, size).line).toBe('Showcase');
    // A live day has no mode after it: the date alone, never emptied.
    expect(lineBesidePill('Wednesday, September 30', null, lineWide('Wednesday, September 30', size) - 1, size).line).toBe('September 30');
    expect(lineBesidePill('Wednesday, September 30', null, 10, size).line).toBe('September 30');
    // A day named by its weekday alone (the hours turned past midnight) has nothing to give way.
    expect(lineBesidePill('Friday', null, 10, size).line).toBe('Friday');
    // With a note the weekday gives way first too, and the date stays where it fits.
    expect(lineBesidePill(whole, 'No connection', lineWide('June 18 · Showcase · No connection', size), size)).toEqual({ line: 'June 18 · Showcase', note: 'No connection' });
  });

  it('on every Short frame the line ends 8 px or more before the pill and names the day\'s mode', () => {
    let whole = 0, shortened = 0;
    for (let W = 560; W <= 1290; W += 2) {
      for (const H of [320, 360, 375, 393, 430, 600]) {
        const props = propsOf([W, H], showcase);
        if (props.frame.layout !== 'short') continue;
        const part = placeOf(props);
        const line = lineOf(part);
        expect(line, `${W}x${H}`).toContain('Showcase');
        expect(lineWide(line, size), `${line} ${W}x${H}`).toBeLessThanOrEqual(roomOf(props) + 0.001);
        expect((part.block as PartBlock).width, `${W}x${H}`).toBeLessThanOrEqual(Math.max(roomOf(props), lineWide('Denver', roleSize('title', 'short'))) + 0.001);
        if (line.includes('Thursday')) whole += 1; else shortened += 1;
      }
    }
    expect(whole).toBeGreaterThan(0);
    expect(shortened).toBeGreaterThan(0);
  });

  it('the frames MEASURED: 560 x 320 and 667 x 375 drop the weekday, 852 x 393 keeps the whole line', () => {
    expect(lineOf(placeOf(propsOf([560, 320], showcase)))).toBe('June 18 · Showcase');
    expect(lineOf(placeOf(propsOf([667, 375], showcase)))).toBe('June 18 · Showcase');
    expect(lineOf(placeOf(propsOf([852, 393], showcase)))).toBe('Thursday, June 18 · Showcase');
    expect(lineOf(placeOf(propsOf([932, 430], showcase)))).toBe('Thursday, June 18 · Showcase');
  });

  it('Desktop, iPad and iPhone keep the whole line', () => {
    for (const frame of [[1408, 792], [1194, 834], [393, 852]] as const) expect(wordsOf(placeOf(propsOf(frame, showcase))), frame.join('x')).toContain('Thursday, June 18');
  });
});
