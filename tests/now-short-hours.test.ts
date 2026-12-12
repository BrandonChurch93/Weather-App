// Now on the Short layout (a phone on its side, a wide low window): the hours row under the tab pill.
// kit/spec/SCREENS.md 2, Short layout: "sets six hours in one row under the tab pill (label, 24 px icon, temperature)".
// The label and the temperature are the page's words; the icon is the canvas's, from the box `screenIcons` gives it.
// Held here: one box to each hour shown, by the hour's own code, 24 px, on the hour's middle, inside the hour's part,
// under the label and over the temperature.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { placeStyle } from '../src/ui/frame/PartView';
import { frameLayout } from '../src/ui/layout/layout';
import type { OpeningView, ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { screenIcons } from '../src/ui/screens/icons';
import { SHORT_HOUR } from '../src/ui/screens/now/small';
import { SCREENS } from '../src/ui/screens/registry';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const never = () => undefined;
/** A phone on its side, the two short wide windows of the frame's short face, and a narrow one that holds fewer hours. */
const SIZES = [[667, 375], [704, 396], [852, 393], [560, 340]] as const;

function propsOf(size: readonly [number, number], values: Values, more: Partial<ScreenProps> = {}): ScreenProps {
  return {
    frame: frameLayout(size[0], size[1]),
    address: { ...parseAddress('#/', CONFIG), place: 'denver-co', mode: 'capture' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
    ...more,
  } as unknown as ScreenProps;
}
const hourParts = (props: ScreenProps): ScreenPart[] => (SCREENS as unknown as Record<string, ScreenDefinition>).now!.parts(props).filter((part) => part.name.startsWith('hour:'));
/** A part's box in px of the frame, as the frame places it (a part hung by its centre has its left edge half its width back). */
function boxOf(part: ScreenPart, props: ScreenProps): { x: number; y: number; width: number; height: number } {
  const style = placeStyle(part.at, props.frame);
  const width = (style.width as number | undefined) ?? 0;
  const left = (style.left as number) - (part.at.hang?.[0] === 'centre' ? width / 2 : 0);
  return { x: left, y: style.top as number, width, height: (style.height as number | undefined) ?? 0 };
}

describe('Short Now: the hours row carries a 24 px icon to each hour', () => {
  let showcase: Values;
  beforeAll(async () => {
    showcase = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });

  it('every size here is the Short layout', () => {
    for (const size of SIZES) expect(propsOf(size, showcase).frame.layout, size.join('x')).toBe('short');
  });

  it('one box to each hour shown, named after it, by the hour\'s own code, and nothing else', () => {
    for (const size of SIZES) {
      const props = propsOf(size, showcase);
      const parts = hourParts(props);
      const icons = screenIcons(props);
      expect(parts.length, size.join('x')).toBeGreaterThan(0);
      expect(icons.map((icon) => icon.id), size.join('x')).toEqual(parts.map((part) => `${part.name}:icon`));
      for (const icon of icons) {
        const k = Number(icon.id.split(':')[1]);
        expect(icon.code).toBe(showcase.get(`hour[${k}].icon` as never)?.raw);
        expect(icon).toMatchObject({ state: 'rest', phase: 1 });
      }
    }
    // SCREENS 4, the hours of the showcase day, as Desktop's list has them.
    expect(screenIcons(propsOf([852, 393], showcase)).map((icon) => icon.code)).toEqual(['I12', 'I09', 'I06', 'I06', 'I07', 'I07']);
  });

  it('each is 24 px, on its hour\'s middle, inside the hour\'s part, under the label and over the temperature', () => {
    for (const size of SIZES) {
      const props = propsOf(size, showcase);
      const s = props.frame.s;
      const parts = new Map<string, ScreenPart>(hourParts(props).map((part) => [part.name, part]));
      for (const icon of screenIcons(props)) {
        const box = boxOf(parts.get(icon.id.replace(/:icon$/, ''))!, props);
        expect([icon.rect.width, icon.rect.height]).toEqual([24 * s, 24 * s]);
        expect(icon.rect.x + icon.rect.width / 2).toBeCloseTo(box.x + box.width / 2, 6);
        expect(icon.rect.y).toBeCloseTo(box.y + SHORT_HOUR.icon * s, 6);
        expect(icon.rect.x).toBeGreaterThanOrEqual(box.x - 1e-9);
        expect(icon.rect.x + icon.rect.width).toBeLessThanOrEqual(box.x + box.width + 1e-9);
        expect(icon.rect.y + icon.rect.height).toBeLessThanOrEqual(box.y + box.height + 1e-9);
      }
    }
    // The label's line (11 px) ends before the icon begins, and the icon before the temperature's line.
    expect(SHORT_HOUR.label + 11).toBeLessThanOrEqual(SHORT_HOUR.icon);
    expect(SHORT_HOUR.icon + SHORT_HOUR.iconSize).toBeLessThanOrEqual(SHORT_HOUR.temp);
    expect(SHORT_HOUR.temp + 15).toBeLessThanOrEqual(SHORT_HOUR.height);
    expect(SHORT_HOUR.iconSize).toBe(24);
  });

  it('two hours keep 8 px between their boxes, and the row stays under the tab pill and inside the frame', () => {
    for (const size of SIZES) {
      const props = propsOf(size, showcase);
      const boxes = hourParts(props).map((part) => boxOf(part, props));
      boxes.forEach((box, i) => {
        if (i > 0) expect(box.x - (boxes[i - 1]!.x + boxes[i - 1]!.width), size.join('x')).toBeGreaterThanOrEqual(8 * props.frame.s - 1e-9);
        // The tab pill: 12 px from the top, 44 px high.
        expect(box.y, size.join('x')).toBeGreaterThanOrEqual((12 + 44) * props.frame.s);
        expect(box.x + box.width, size.join('x')).toBeLessThanOrEqual(props.frame.W + 1e-9);
      });
    }
  });

  it('an hour with no icon code has no box; a bare state has none; in the opening the icons arrive with the hours', () => {
    const fewer: Values = { ...showcase, get: ((name: string) => (name === 'hour[2].icon' ? undefined : showcase.get(name as never))) as Values['get'] };
    expect(screenIcons(propsOf([852, 393], fewer)).map((icon) => icon.id)).toEqual(['hour:1:icon', 'hour:3:icon', 'hour:4:icon', 'hour:5:icon', 'hour:6:icon']);
    const bare = { name: 'offline-none', words: ['x'], slot: 'condition', note: null, bare: true } as unknown as ScreenProps['state'];
    expect(screenIcons(propsOf([852, 393], showcase, { state: bare }))).toEqual([]);
    const opening = { parts: { hours: 0.25, readings: 0.75 } } as unknown as OpeningView;
    for (const icon of screenIcons(propsOf([852, 393], showcase, { opening }))) expect(icon.phase).toBe(0.25);
  });
});
