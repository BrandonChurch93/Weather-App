// Search, the location row (kit/spec/SCREENS.md R31: "the `pin` glyph and Use my location"). The world's `pin` is held
// out of the app, and before this file the row stood with an empty 24 px before its words on every layout. Held
// here: the page draws a flat pin in the row, in the box `screenIcons` names for the glyph, on Desktop, iPad, iPhone
// and Short; with location on there is no row and no pin.
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { screenValues, setValues } from '../src/data/load';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { screenIcons } from '../src/ui/screens/icons';
import { SCREENS } from '../src/ui/screens/registry';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const never = () => undefined;
const SIZES = [[1408, 792], [1194, 834], [393, 852], [852, 393], [667, 375]] as const;

function propsOf(size: readonly [number, number], values: Values): ScreenProps {
  return {
    frame: frameLayout(size[0], size[1]),
    address: { ...parseAddress('#/search', CONFIG), mode: 'live' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, savePlace: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}
const partsOf = (props: ScreenProps): ScreenPart[] => (SCREENS as unknown as Record<string, ScreenDefinition>).search!.parts(props);
const markupOf = (part: ScreenPart): string => renderToStaticMarkup(createElement('div', null, part.content));

describe('Search: the location row has its pin', () => {
  let on: Values;
  let off: Values;
  beforeAll(async () => {
    const day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
    const given = (location: boolean): Values => new Proxy(day, { get: (target, key) => (key === 'locationOn' ? location : Reflect.get(target, key)) });
    on = given(true);
    off = given(false);
  });

  it('with location off the row draws a pin in the box the glyph is named in', () => {
    for (const size of SIZES) {
      const props = propsOf(size, off);
      const row = partsOf(props).find((part) => part.name === 'own:location');
      expect(row, size.join('x')).toBeDefined();
      const icon = screenIcons(props).find((one) => one.id === 'own:location:glyph')!;
      expect(icon, size.join('x')).toBeDefined();
      const html = markupOf(row!);
      const pin = /<svg[^>]*data-pin=""[^>]*>/.exec(html)?.[0] ?? '';
      expect(pin, size.join('x')).not.toBe('');
      expect(html.match(/data-pin=""/g)!.length, size.join('x')).toBe(1);
      const px = (name: string): number => Number(new RegExp(`${name}:(-?[0-9.]+)px`).exec(pin)?.[1] ?? (new RegExp(`${name}:0[;"]`).test(pin) ? 0 : NaN));
      // The row's part stands at its box's corner: the pin's place in it is the glyph's box less that corner.
      expect(row!.at.x + px('left'), size.join('x')).toBeCloseTo(icon.rect.x, 6);
      expect(row!.at.y + px('top'), size.join('x')).toBeCloseTo(icon.rect.y, 6);
      expect(Number(/width="([0-9.]+)"/.exec(pin)![1]), size.join('x')).toBeCloseTo(icon.rect.width, 6);
      // The words stand after it.
      expect(html.indexOf('data-pin')).toBeLessThan(html.indexOf('Use my location'));
    }
  });

  it('with location on there is no row and no pin', () => {
    for (const size of SIZES) {
      const parts = partsOf(propsOf(size, on));
      expect(parts.some((part) => part.name === 'own:location'), size.join('x')).toBe(false);
      expect(parts.map(markupOf).join('').includes('data-pin'), size.join('x')).toBe(false);
    }
  });
});
