// Row 527: Now's date line and feels line at text size 1 stand where they stood before the raised sizes were held.
// FOUND on live stills at 393 x 852, Dec 12, 2026: the wrappers that carry the raised sizes' shift were inline
// blocks, which sit on their parent line's baseline; the date line stood 5 px lower and the feels line 6 px lower at
// f 1, the feels line's ink half a px over a warning's label. A block adds nothing at f 1.
import { readFileSync } from 'node:fs';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { screenValues, setValues } from '../src/data/load';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenProps, Values } from '../src/ui/screens/contract';
import { placePart } from '../src/ui/screens/now/desktop';
import { SCREENS } from '../src/ui/screens/registry';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const never = (): void => undefined;
const SIZES = [[1440, 900], [1024, 768], [393, 852], [320, 640], [667, 375], [560, 320]] as const;
/** A wrapper that carries a shift by the text size: its own style, as written. */
const SHIFTED = /<span style="([^"]*top:calc\([\d.]+px \* \(clamp\(1, var\(--f, 1\), 1\.3\) - 1\)\)[^"]*)"/g;

describe('Now at text size 1: the lines that follow at a raised size stand where they stood (row 527)', () => {
  let values: Values;
  beforeAll(async () => {
    values = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });
  const propsOf = (size: readonly [number, number]): ScreenProps =>
    ({
      frame: frameLayout(size[0], size[1]),
      address: { ...parseAddress('#/now', CONFIG), mode: 'live', place: 'denver-co' },
      nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, savePlace: never, href: () => '' },
      values,
      state: { name: null, words: [], slot: null, note: null, bare: false },
      time: { motionBars: 0, worldMinutes: 0 },
      reducedMotion: false,
    }) as unknown as ScreenProps;
  const wrappers = (html: string): string[] => [...html.matchAll(SHIFTED)].map((found) => found[1]!);

  it('the date line\'s wrapper is a block in every layout', () => {
    for (const size of SIZES) {
      const found = wrappers(renderToStaticMarkup(placePart(propsOf(size))[0]!.content as ReactElement));
      expect(found.length, size.join('x')).toBe(1);
      expect(found[0], size.join('x')).toContain('display:block');
      expect(found[0], size.join('x')).not.toContain('inline');
    }
  });

  it('the feels line\'s wrapper is a block where the line follows, and there is none on iPad and Desktop', () => {
    for (const size of SIZES) {
      const hero = SCREENS.now.parts(propsOf(size)).find((part) => part.name === 'hero')!;
      const found = wrappers(renderToStaticMarkup(hero.content as ReactElement));
      const phone = size[0] < 1024;
      expect(found.length, size.join('x')).toBe(phone ? 1 : 0);
      if (phone) {
        expect(found[0], size.join('x')).toContain('display:block');
        expect(found[0], size.join('x')).not.toContain('inline');
      }
    }
  });
});
