// The top hour of a phone's ring under the hero's type (FAULTS row 529). FOUND Dec 12 and 14, 2026 on live stills:
// at 320 x 640 the warning's label lay on the top hour's first line at every text size, and at 1.3 the feels line
// did too; at 360 x 740 at 1.3 the label ended 1.1 px before it, on its line. The hour's three lines stand up from
// the ring; where the ring's band is shorter than the picture's the chance of rain stands beside the temperature
// (src/ui/screens/now/ring.tsx), two lines, and the hour's first line stands lower by the third line's height.
// No pixel is read: the parts' numbers and markup.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { frameLayout } from '../src/ui/layout/layout';
import type { FrameLayout, ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { onFace } from '../src/ui/screens/now/hourWords';
import { SCREENS } from '../src/ui/screens/registry';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const never = () => undefined;
const INSETS = { top: 20, right: 0, bottom: 0, left: 0 };

function parts(W: number, H: number, values: Values): { frame: FrameLayout; all: ScreenPart[] } {
  const frame = frameLayout(W, H, INSETS);
  const address = parseAddress('#/now', CONFIG);
  const props = {
    frame,
    address: { ...address, place: 'denver-co', mode: 'capture' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '', savePlace: never },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
  return { frame, all: (SCREENS as unknown as Record<string, ScreenDefinition>).now!.parts(props) };
}
/** The hour at the top of the clock face. */
function topHour(all: ScreenPart[], values: Values): ScreenPart {
  return all.find((one) => {
    const k = /^hour:(\d+)$/.exec(one.name)?.[1];
    return k !== undefined && onFace(values.get(`hour[${k}].label` as never)?.text ?? '') === 0;
  })!;
}
const atTextSize = (f: number | null): void => {
  if (f === null) { delete (globalThis as { document?: unknown }).document; return; }
  (globalThis as { document?: unknown }).document = { documentElement: { style: { getPropertyValue: () => String(f) } } };
};
afterEach(() => atTextSize(null));
const html = (part: ScreenPart): string => renderToStaticMarkup(createElement(Fragment, null, part.content));
const top = (part: ScreenPart): number => (part.at as { y: number }).y;

describe('the top hour of a phone\'s ring under the hero\'s type', () => {
  let rain: Values, dry: Values;
  beforeAll(async () => {
    const of = async (kind: string): Promise<Values> => screenValues(setValues(await diskSet(join(SHOWCASE, '..', 'kinds', kind)), 'showcase'), 'denver-co') as unknown as Values;
    rain = await of('tornado');
    dry = await of('hot');
  });
  const SHORT: [number, number][] = [[320, 640], [360, 740], [360, 780], [375, 667], [375, 812], [390, 844]];

  it('on the reference phone the top hour is the stack of three it was', () => {
    const { all } = parts(393, 852, rain);
    expect(html(topHour(all, rain))).not.toContain('data-beside');
  });

  it('where the ring\'s band is shorter the chance of rain stands beside the temperature: two lines', () => {
    for (const [W, H] of SHORT) {
      const { all } = parts(W, H, rain);
      expect(html(topHour(all, rain)), `${W} x ${H}`).toContain('data-beside="1"');
    }
  });

  it('with its chance of rain the top hour stands where an hour of two lines stands: no higher than under a dry sky', () => {
    for (const [W, H] of SHORT) {
      const wet = parts(W, H, rain), fair = parts(W, H, dry);
      expect(top(topHour(wet.all, rain)), `${W} x ${H}`).toBeGreaterThanOrEqual(top(topHour(fair.all, dry)) - 1e-6);
    }
  });

  it('at 320 x 640 and 360 x 740 the warning\'s label ends over the top hour\'s first line', () => {
    for (const [W, H] of [[320, 640], [360, 740]] as const) {
      const { all, frame } = parts(W, H, rain);
      const label = all.find((one) => one.name === 'own:warning')!;
      expect(label, `${W} x ${H}`).toBeDefined();
      // The label's line begins 34 px under the part's top (its 44 px target); its capitals, 8 px high at the text size 1 (11 px type), end 11 px under the line's top.
      expect(top(label) + (34 + 11) * frame.s, `${W} x ${H}`).toBeLessThanOrEqual(top(topHour(all, rain)));
    }
  });

  it('at 320 x 640 at a raised text size the label goes down on the top hour\'s first line: the name gives its line, in place and not drawn', () => {
    for (const f of [1.15, 1.3]) {
      atTextSize(f);
      const { all } = parts(320, 640, rain);
      const label = all.find((one) => one.name === 'own:warning')!;
      const hour = topHour(all, rain);
      expect(top(label) + 34 + 11, `at ${f}`).toBeGreaterThan(top(hour) + 1); // 320 wide: s is 1
      expect(html(hour), `at ${f}`).toContain('opacity:0');
      expect(html(hour), `at ${f}`).toContain('12 AM');
    }
  });

  it('the name is drawn wherever the label ends over it: at the text size 1 on every short phone, and on the reference phone at every size', () => {
    for (const [W, H] of SHORT) expect(html(topHour(parts(W, H, rain).all, rain)), `${W} x ${H}`).not.toContain('opacity:0');
    for (const f of [1.15, 1.3]) {
      atTextSize(f);
      expect(html(topHour(parts(393, 852, rain).all, rain)), `at ${f}`).not.toContain('opacity:0');
    }
  });

  it('with no warning the name is drawn at every size', () => {
    for (const f of [1.15, 1.3]) {
      atTextSize(f);
      for (const [W, H] of SHORT) expect(html(topHour(parts(W, H, dry).all, dry)), `${W} x ${H} at ${f}`).not.toContain('opacity:0');
    }
  });

  it('an hour with no chance of rain is as it was', () => {
    for (const [W, H] of [...SHORT, [393, 852]] as [number, number][]) {
      const { all } = parts(W, H, dry);
      expect(html(topHour(all, dry)), `${W} x ${H}`).not.toContain('data-beside');
    }
  });
});
