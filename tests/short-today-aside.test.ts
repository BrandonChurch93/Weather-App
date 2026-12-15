// TODAY ON SHORT AT A RAISED TEXT SIZE: THE SENTENCE BESIDE THE TITLE (kit/spec/SCREENS.md 4 and 8, R44).
// FOUND Dec 14, 2026 by the frame seat on a live window 667 x 375 at the text size 1.3: the place line ran into the
// sentence beside it and the two read as one line. The sentence began after the title block's width at the text size 1.
// Held here: it begins after the block's lines as they stand at the text size, with the same room between, and stands
// beside the title only where it then ends inside the frame. At the text size 1 nothing changes.
import { readFileSync } from 'node:fs';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { screenValues, setValues } from '../src/data/load';
import { frameLayout } from '../src/ui/layout/layout';
import type { PartBlock, ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { SCREENS } from '../src/ui/screens/registry';
import { TITLE_ROWS } from '../src/ui/screens/shared/TitleBlock';
import { SHORT_ASIDE_GAP } from '../src/ui/screens/tonight';
import { TEXT_SIZE_FACTOR, TEXT_SIZE_VARIABLE } from '../src/ui/type/settings';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const never = () => undefined;
const PHONES = [[568, 320], [667, 375], [704, 396], [740, 360], [812, 375], [844, 390], [852, 393], [932, 430]] as const;
const SIZES = [1.05, 1.15, 1.2, TEXT_SIZE_FACTOR.max];

function propsOf(size: readonly [number, number], values: Values): ScreenProps {
  return {
    frame: frameLayout(size[0], size[1]),
    address: { ...parseAddress('#/tonight', CONFIG), mode: 'capture' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}
const partsOf = (props: ScreenProps): ScreenPart[] => (SCREENS as unknown as Record<string, ScreenDefinition>)['tonight']!.parts(props);
const named = (parts: ScreenPart[], name: string): ScreenPart => parts.find((part) => part.name === name)!;
const wide = (part: ScreenPart): number => (part.block as PartBlock).width ?? 0;
/** The page as the root holds the text size f. */
const atSize = (f: number): void => {
  vi.stubGlobal('document', { documentElement: { style: { getPropertyValue: (name: string) => (name === TEXT_SIZE_VARIABLE ? String(f) : '') } } });
};

describe('Short: Today\'s sentence stands clear of the title block at a raised text size', () => {
  let showcase: Values;
  beforeAll(async () => {
    showcase = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });
  afterEach(() => vi.unstubAllGlobals());

  it('at the text size 1 the sentence begins where it did: the block\'s width and the aside\'s room after the title', () => {
    for (const size of PHONES) {
      const plain = partsOf(propsOf(size, showcase));
      atSize(1);
      const held = partsOf(propsOf(size, showcase));
      vi.unstubAllGlobals();
      expect(named(held, 'headline').at, size.join('x')).toEqual(named(plain, 'headline').at);
    }
  });

  it('at a raised size a sentence beside the title begins after the title block\'s lines as they stand, the aside\'s room between', () => {
    for (const size of PHONES) for (const f of SIZES) {
      atSize(f);
      const props = propsOf(size, showcase);
      const parts = partsOf(props);
      const [title, headline] = [named(parts, 'title'), named(parts, 'headline')];
      const where = `${size.join('x')} at ${f}`;
      if (headline.at.y >= title.at.y + TITLE_ROWS.iphone.sentence * props.frame.s - 1e-6) continue; // under the title, as on a narrow frame
      expect(headline.at.x, where).toBeCloseTo(title.at.x + wide(title) * f + SHORT_ASIDE_GAP * props.frame.s, 6);
      expect(headline.at.x + wide(headline) * f, where).toBeLessThanOrEqual(size[0] - props.frame.margin + 1e-6);
    }
  });

  it('on a phone on its side 667 wide at 1.3, where it was found, the sentence still stands beside the title', () => {
    atSize(TEXT_SIZE_FACTOR.max);
    const props = propsOf([667, 375], showcase);
    const parts = partsOf(props);
    const [title, headline] = [named(parts, 'title'), named(parts, 'headline')];
    expect(headline.at.y).toBeLessThan(title.at.y + TITLE_ROWS.iphone.sentence * props.frame.s);
    expect(headline.at.x - (title.at.x + wide(title) * TEXT_SIZE_FACTOR.max)).toBeCloseTo(SHORT_ASIDE_GAP * props.frame.s, 6);
  });
});
