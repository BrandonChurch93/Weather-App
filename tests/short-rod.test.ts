// The marks of the measuring rod on the Short layout of Storm (a phone on its side, a wide low window): the cloud
// top and every 10,000 ft under it (kit/spec/SCREENS.md 4, screen 13; R28). Before this file the rod stood bare
// there. Held here: with room at the right of the rod as the stage's framing of the frame draws it, Storm carries
// all its marks, the type at its own size; where the top mark as written has no room and its number alone has, it
// is the number alone; with no room for one of them it carries none. Warning on Short, whose panel stands at the left
// (src/ui/frame/sheet.ts, `shortPanel`), carries the same marks at the same places where they stand clear of the panel.
import { readFileSync } from 'node:fs';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { screenValues, setValues } from '../src/data/load';
import { controlPlaces } from '../src/ui/controls/places';
import { placeStyle } from '../src/ui/frame/PartView';
import { labelWide, roleHigh } from '../src/ui/frame/typeBox';
import { shortPanel } from '../src/ui/frame/sheet';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { SHORT_ROD, SHORT_ROD_CLEAR } from '../src/ui/screens/group3/places';
import { rodBox, rodMarks, rodY } from '../src/ui/screens/group3/storm';
import { SCREENS } from '../src/ui/screens/registry';
import { stagedOn } from '../src/ui/screens/shared/staged';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const never = () => undefined;
/** Large phones on their side and two wide low windows: room for the top mark as written. */
const WRITTEN = [[896, 414], [915, 412], [926, 428], [932, 430], [1180, 600], [1200, 500]] as const;
/** Phones on their side with less room at the right of the rod: the top mark is its number alone. */
const NUMBER = [[800, 360], [812, 375], [844, 390], [852, 393]] as const;
/** The rod stands at the frame's right edge: no marks. */
const NONE = [[560, 340], [620, 430], [667, 375], [704, 396], [740, 360], [1024, 600]] as const;
const NAMES = ['own:rod-top', 'own:rod-40000', 'own:rod-30000', 'own:rod-20000', 'own:rod-10000'];

function propsOf(size: readonly [number, number], route: string, values: Values, bare = false): ScreenProps {
  return {
    frame: frameLayout(size[0], size[1]),
    address: { ...parseAddress(`#/${route}`, CONFIG), mode: 'capture' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}
const partsOf = (route: string, props: ScreenProps): ScreenPart[] => (SCREENS as unknown as Record<string, ScreenDefinition>)[route]!.parts(props);
const rodOf = (route: string, props: ScreenProps): ScreenPart[] => partsOf(route, props).filter((part) => part.name.startsWith('own:rod-'));
/** A mark's words as written: the number and its unit are two pieces of the type, a space between them. */
const textOf = (part: ScreenPart): string => renderToStaticMarkup(part.content as ReactElement).replace(/<[^>]+>/g, '').replace(/(\d)(ft)$/, '$1 $2');

describe('Short: the rod of Storm carries its marks', () => {
  let showcase: Values;
  beforeAll(async () => {
    showcase = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });

  it('every size here is the Short layout and the showcase storm tops out at 50,000 ft', () => {
    for (const size of [...WRITTEN, ...NUMBER, ...NONE]) expect(frameLayout(size[0], size[1]).layout, size.join('x')).toBe('short');
    expect(rodMarks(showcase.get('storm.top')).map((mark) => mark.text)).toEqual(['50,000 ft', '40,000', '30,000', '20,000', '10,000']);
  });

  it('with room, the five marks as on the reference layouts: the top as written, the rest by number', () => {
    for (const size of WRITTEN) {
      const marks = rodOf('storm', propsOf(size, 'storm', showcase));
      expect(marks.map((part) => part.name), size.join('x')).toEqual(NAMES);
      expect(marks.map(textOf), size.join('x')).toEqual(['50,000 ft', '40,000', '30,000', '20,000', '10,000']);
    }
  });

  it('with less room the top mark is its number alone, as the marks under it are', () => {
    for (const size of NUMBER) {
      const marks = rodOf('storm', propsOf(size, 'storm', showcase));
      expect(marks.map((part) => part.name), size.join('x')).toEqual(NAMES);
      expect(marks.map(textOf), size.join('x')).toEqual(['50,000', '40,000', '30,000', '20,000', '10,000']);
    }
  });

  it('each mark stands at the right of the rod as the stage frames it, at its height, inside the frame and clear of the search button', () => {
    for (const size of [...WRITTEN, ...NUMBER]) {
      const props = propsOf(size, 'storm', showcase);
      const staged = stagedOn(props.frame, 'storm');
      const box = rodBox(staged.as)!;
      const button = controlPlaces(props.frame, 'storm', true).searchButton!;
      const half = roleHigh('label', 'short') / 2;
      const topFt = rodMarks(showcase.get('storm.top'))[0]!.ft;
      let over = -Infinity;
      for (const part of rodOf('storm', props)) {
        const tag = `${part.name} ${size.join('x')}`;
        const style = placeStyle(part.at, props.frame);
        const x = style.left as number;
        const y = style.top as number;
        const ft = part.name === 'own:rod-top' ? topFt : Number(part.name.replace('own:rod-', ''));
        expect(x, `${tag} x`).toBeCloseTo(staged.x(box.x1) + SHORT_ROD.out, 6);
        expect(y, `${tag} y`).toBeCloseTo(staged.y(rodY(box, staged.as, topFt, ft)), 6);
        expect(part.at.hang, tag).toEqual(['left', 'middle']);
        const right = x + SHORT_ROD.rule + SHORT_ROD.ruleGap + labelWide(textOf(part), 'short');
        expect(right, `${tag} right`).toBeLessThanOrEqual(size[0] - SHORT_ROD_CLEAR);
        expect(y - half, `${tag} top`).toBeGreaterThanOrEqual(SHORT_ROD_CLEAR);
        expect(y + half, `${tag} foot`).toBeLessThanOrEqual(size[1] - SHORT_ROD_CLEAR);
        expect(y - over, `${tag} apart`).toBeGreaterThanOrEqual(2 * half);
        over = y;
        const clear = right + SHORT_ROD_CLEAR <= button.x || x - SHORT_ROD_CLEAR >= button.x + (button.width ?? 0) || y - half - SHORT_ROD_CLEAR >= button.y + button.height || y + half + SHORT_ROD_CLEAR <= button.y;
        expect(clear, `${tag} search button`).toBe(true);
      }
    }
  });

  it('a frame with no room carries none: the rod never has four of five', () => {
    for (const size of NONE) expect(rodOf('storm', propsOf(size, 'storm', showcase)), size.join('x')).toEqual([]);
    for (let W = 560; W <= 1290; W += 10) {
      for (let H = 320; H <= 630; H += 10) {
        if (frameLayout(W, H).layout !== 'short') continue;
        expect([0, 5], `${W}x${H}`).toContain(rodOf('storm', propsOf([W, H], 'storm', showcase)).length);
      }
    }
  });

  it('Warning on Short carries Storm\'s marks at Storm\'s places, clear of its panel', () => {
    let written = 0;
    for (let W = 560; W <= 1290; W += 10) {
      for (let H = 320; H <= 630; H += 10) {
        const frame = frameLayout(W, H);
        if (frame.layout !== 'short') continue;
        const storm = rodOf('storm', propsOf([W, H], 'storm', showcase));
        const warning = rodOf('warning', propsOf([W, H], 'warning', showcase));
        const panel = shortPanel(frame);
        if (warning.length === 0) {
          // None only where Storm has none or one would stand over the panel.
          expect(storm.length === 0 || storm.some((mark) => mark.at.x < panel.x + panel.width + SHORT_ROD_CLEAR), `${W}x${H}`).toBe(true);
          continue;
        }
        written += 1;
        expect(warning.map((part) => [part.name, part.at.x, part.at.y]), `${W}x${H}`).toEqual(storm.map((part) => [part.name, part.at.x, part.at.y]));
        for (const mark of warning) expect(mark.at.x, `${W}x${H}`).toBeGreaterThanOrEqual(panel.x + panel.width + SHORT_ROD_CLEAR);
      }
    }
    expect(written).toBeGreaterThan(0);
    expect(rodOf('warning', propsOf([852, 393], 'warning', showcase)).map((part) => part.name)).toEqual(NAMES);
    expect(rodOf('warning', propsOf([932, 430], 'warning', showcase, true))).toEqual([]);
  });

  it('nothing else changes: the reference layouts keep their marks, Glance and a bare page have none', () => {
    for (const size of [[1408, 792], [1194, 834], [393, 852]] as const) expect(rodOf('storm', propsOf(size, 'storm', showcase)).map((part) => part.name), size.join('x')).toEqual(NAMES);
    expect(rodOf('storm', propsOf([320, 240], 'storm', showcase))).toEqual([]);
    expect(rodOf('storm', propsOf([932, 430], 'storm', showcase, true))).toEqual([]);
    expect(rodOf('warning', propsOf([1408, 792], 'warning', showcase)).map((part) => part.name)).toEqual(NAMES);
  });
});
