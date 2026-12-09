// Now's blocks of type inside a move between two layouts (fault 340; src/ui/screens/shared/reflow.tsx): what a block
// draws for the two numbers the frame hands it. With no move, and at the end of one, the markup is the layout's own
// at rest; at the start every piece both layouts have stands, in px of the frame, where the layout left had it.
import { readFileSync } from 'node:fs';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { frameLayout, type LayoutName } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { DAY_ON_NOW } from '../src/ui/screens/now/desktop';
import { SCREENS } from '../src/ui/screens/registry';
import type { Reflow } from '../src/ui/screens/shared/reflow';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
type Layout = 'desktop' | 'ipad' | 'iphone';
/** The four steps of layout, each on the frame it flips on (src/ui/layout/layout.ts; the frame's sweep). */
const STEPS: readonly { name: string; from: Layout; to: Layout; W: number; H: number }[] = [
  { name: 'iPhone to iPad', from: 'iphone', to: 'ipad', W: 957, H: 839 },
  { name: 'iPad to Desktop', from: 'ipad', to: 'desktop', W: 1324, H: 808 },
  { name: 'Desktop to iPad', from: 'desktop', to: 'ipad', W: 1276, H: 818 },
  { name: 'iPad to iPhone', from: 'ipad', to: 'iphone', W: 907, H: 840 },
];
const never = () => undefined;

function partsOf(values: Values, W: number, H: number, layout: LayoutName, reflow?: Reflow): ScreenPart[] {
  const address = parseAddress('#/now', CONFIG);
  const props = {
    frame: frameLayout(W, H, undefined, null, layout),
    address: { ...address, place: 'denver-co', mode: 'capture' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '', savePlace: never },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
    reflow,
  } as unknown as ScreenProps;
  return (SCREENS as unknown as Record<string, ScreenDefinition>).now!.parts(props);
}
const html = (part: ScreenPart): string => renderToStaticMarkup(createElement(Fragment, null, part.content));
const named = (parts: ScreenPart[], name: string): ScreenPart => parts.find((part) => part.name === name)!;
const at = (arrange: number, size = arrange): ((from: Layout) => Reflow) => (from) => ({ from, size, arrange: () => arrange });

/** The pieces put in a part, in order: left and top in px, the share of its width it hangs by, and how much of it is seen. */
function pieces(markup: string): { left: number; top: number; hung: number; shown: number; text: string }[] {
  const out: { left: number; top: number; hung: number; shown: number; text: string }[] = [];
  const tag = /<span (?:data-(?:comes|goes)="" )?style="position:absolute;left:(-?[\d.e-]+)(?:px)?;top:(-?[\d.e-]+)(?:px)?(?:;transform:translateX\((-?[\d.e-]+)%\))?(?:;opacity:([\d.e-]+))?">/g;
  for (let found = tag.exec(markup); found; found = tag.exec(markup)) {
    const rest = markup.slice(found.index + found[0].length);
    out.push({ left: Number(found[1]), top: Number(found[2]), hung: found[3] ? -Number(found[3]) / 100 : 0, shown: found[4] ? Number(found[4]) : 1, text: rest.slice(0, rest.indexOf('</span></span>') + 1).replace(/<[^>]*>/g, '') });
  }
  return out;
}

describe('Now inside a move between two layouts', () => {
  let day: Values;
  beforeAll(async () => {
    day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });

  for (const step of STEPS) {
    it(`${step.name}: at the end of the move every part is the layout at rest, to the byte`, () => {
      const rest = partsOf(day, step.W, step.H, step.to);
      const ended = partsOf(day, step.W, step.H, step.to, at(1)(step.from));
      expect(ended.map((part) => part.name)).toEqual(rest.map((part) => part.name));
      for (const part of rest) expect(html(named(ended, part.name)), part.name).toBe(html(part));
    });

    it(`${step.name}: a reading's label and value begin where the layout left had them and end where this one has them`, () => {
      const old = partsOf(day, step.W, step.H, step.from);
      const rest = partsOf(day, step.W, step.H, step.to);
      const begun = partsOf(day, step.W, step.H, step.to, at(0)(step.from));
      const nearly = partsOf(day, step.W, step.H, step.to, at(0.999)(step.from));
      for (const name of ['reading:wind', 'reading:humidity', 'reading:pressure', 'reading:sun']) {
        const was = pieces(html(named(old, name)));
        const now = pieces(html(named(begun, name)));
        const last = pieces(html(named(nearly, name)));
        const here = pieces(html(named(rest, name)));
        expect(was.length, name).toBeGreaterThanOrEqual(2);
        for (const i of [0, 1]) {
          expect(now[i]!.text).toBe(was[i]!.text);
          expect(now[i]!.left, `${name} piece ${i} left`).toBeCloseTo(was[i]!.left, 6);
          expect(now[i]!.top, `${name} piece ${i} top`).toBeCloseTo(was[i]!.top, 6);
          expect(now[i]!.hung).toBeCloseTo(was[i]!.hung, 6);
          expect(Math.abs(last[i]!.left - here[i]!.left)).toBeLessThan(0.2);
          expect(Math.abs(last[i]!.top - here[i]!.top)).toBeLessThan(0.2);
          expect(now[i]!.shown).toBe(1);
        }
      }
    });

    it(`${step.name}: a day's name, high and low are never drawn twice and end at rest`, () => {
      const rest = partsOf(day, step.W, step.H, step.to);
      for (const share of [0, 0.25, 0.5, 0.75, 0.999]) {
        const moved = partsOf(day, step.W, step.H, step.to, at(share)(step.from));
        for (const name of ['day:0', 'day:3', 'day:6']) {
          const text = html(named(moved, name)).replace(/<[^>]*>/g, '|').split('|').filter(Boolean);
          expect(text, `${name} at ${share}`).toEqual(html(named(rest, name)).replace(/<[^>]*>/g, '|').split('|').filter(Boolean));
        }
      }
      // At the very end the shifts of the pair are nothing and the seats are the rest's.
      const nearly = html(named(partsOf(day, step.W, step.H, step.to, at(0.9999)(step.from)), 'day:3'));
      for (const shift of nearly.matchAll(/translate\((-?[\d.e-]+)px, (-?[\d.e-]+)px\)/g)) {
        expect(Math.abs(Number(shift[1]))).toBeLessThan(0.05);
        expect(Math.abs(Number(shift[2]))).toBeLessThan(0.05);
      }
    });
  }

  it('iPad to Desktop: the third line is not there in the first half and comes in over the second; back, it goes over the first half', () => {
    const [, wider, narrower] = STEPS;
    const third = (parts: ScreenPart[]) => pieces(html(named(parts, 'reading:wind')))[2];
    expect(third(partsOf(day, wider!.W, wider!.H, 'desktop'))!.text).toMatch(/^Gusts/);
    expect(third(partsOf(day, wider!.W, wider!.H, 'desktop', at(0.5)('ipad')))).toBeUndefined();
    expect(third(partsOf(day, wider!.W, wider!.H, 'desktop', at(0.75)('ipad')))!.shown).toBeCloseTo(0.5, 6);
    expect(third(partsOf(day, narrower!.W, narrower!.H, 'ipad', at(0.25)('desktop')))!.shown).toBeCloseTo(0.5, 6);
    expect(third(partsOf(day, narrower!.W, narrower!.H, 'ipad', at(0.5)('desktop')))).toBeUndefined();
  });

  it('a day of the week row: the three layouts hand weekRow the arrangement the move reads', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const [W, H] = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] }[layout];
      const markup = html(named(partsOf(day, W!, H!, layout), 'day:1'));
      expect(markup.includes('display:flex'), layout).toBe(DAY_ON_NOW[layout].form === 'line');
      expect(pieces(markup)[0]!.top / frameLayout(W!, H!).s).toBeCloseTo(DAY_ON_NOW[layout].rows[0], 6);
    }
  });

  it('inside a move the block wears its eased sizes, and none at the end', () => {
    const step = STEPS[0]!;
    const half = html(named(partsOf(day, step.W, step.H, 'ipad', at(0.5)('iphone')), 'reading:wind'));
    expect(half).toMatch(/data-sized="0\.500" style="display:contents;--type-hero-numeral:/);
    expect(html(named(partsOf(day, step.W, step.H, 'ipad', at(1)('iphone')), 'reading:wind'))).not.toContain('data-sized');
  });
});
