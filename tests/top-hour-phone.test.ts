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
import { LINES_CLEAR, labelClosesUp } from '../src/ui/screens/now/phone';
import { SCREENS } from '../src/ui/screens/registry';
import { lettersHigh } from '../src/ui/type/font';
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
      const { all } = parts(W, H, rain);
      const label = all.find((one) => one.name === 'own:warning')!;
      expect(label, `${W} x ${H}`).toBeDefined();
      // The label's capitals, 8 px high at the text size 1 (11 px type), from its line's top.
      expect(top(label) + 11, `${W} x ${H}`).toBeLessThanOrEqual(top(topHour(all, rain)));
    }
  });

  it('an hour with no chance of rain is as it was', () => {
    for (const [W, H] of [...SHORT, [393, 852]] as [number, number][]) {
      const { all } = parts(W, H, dry);
      expect(html(topHour(all, dry)), `${W} x ${H}`).not.toContain('data-beside');
    }
  });
});

// Row 529, the lead's ruling of 9:16 PM MT, Dec 14, 2026: the top hour's name is drawn at every size, and what met
// it closes up. Inks as MEASURED on stills at the text size 1: a label's capitals stand 1 px under its line's top
// and are 8 px high; the feels line's ink ends 2 px or more over its letters' foot.
describe('on a short ring band the warning\'s label and the feels line close up over the top hour\'s name', () => {
  let rain: Values, dry: Values;
  beforeAll(async () => {
    const of = async (kind: string): Promise<Values> => screenValues(setValues(await diskSet(join(SHOWCASE, '..', 'kinds', kind)), 'showcase'), 'denver-co') as unknown as Values;
    rain = await of('tornado');
    dry = await of('hot');
  });
  const PHONES: [number, number][] = [[320, 640], [360, 740], [375, 667]];
  const SIZES = [1, 1.15, 1.3];
  const hero = (all: ScreenPart[]): string => html(all.find((one) => one.name === 'hero')!);
  /** How far the feels line is drawn higher, px: 0 where the hero says nothing. */
  const up = (markup: string): number => Number(/ - 1\) - ([\d.]+)px\)/.exec(markup)?.[1] ?? 0);

  it('the label\'s capitals end 2 px or more over the name\'s ink at every size, and the name is drawn', () => {
    for (const [W, H] of PHONES) for (const f of SIZES) {
      atTextSize(f === 1 ? null : f);
      const { all } = parts(W, H, rain);
      const label = all.find((one) => one.name === 'own:warning')!, hour = topHour(all, rain);
      expect(top(hour) + 1 - (top(label) + 34 + 1 + 8), `${W} x ${H} at ${f}`).toBeGreaterThanOrEqual(LINES_CLEAR - 1e-6);
      expect(html(hour), `${W} x ${H} at ${f}`).toContain('12 AM');
      expect(html(hour), `${W} x ${H} at ${f}`).not.toContain('opacity');
    }
  });

  it('the feels line stands higher only where the label had no room: 320 x 640 and 375 x 667 at 1.15 and 1.3, 360 x 740 at 1.3', () => {
    const moved: string[] = [];
    for (const [W, H] of PHONES) for (const f of SIZES) {
      atTextSize(f === 1 ? null : f);
      if (up(hero(parts(W, H, rain).all)) > 0) moved.push(`${W} x ${H} at ${f}`);
    }
    expect(moved).toEqual(['320 x 640 at 1.15', '320 x 640 at 1.3', '360 x 740 at 1.3', '375 x 667 at 1.15', '375 x 667 at 1.3']);
  });

  it('with no warning, and on the reference phone, the feels line is where it was', () => {
    for (const f of SIZES) {
      atTextSize(f === 1 ? null : f);
      for (const [W, H] of PHONES) expect(up(hero(parts(W, H, dry).all)), `${W} x ${H} at ${f}`).toBe(0);
      expect(up(hero(parts(393, 852, rain).all)), `393 x 852 at ${f}`).toBe(0);
    }
  });

  it('closed up, the feels line\'s letters still begin under the condition\'s on every short phone', () => {
    let read = 0;
    for (let W = 320; W <= 430; W += 10) for (let H = 560; H <= 850; H += 10) for (const f of [1.15, 1.3]) {
      atTextSize(f);
      const { all, frame } = parts(W, H, rain);
      const label = all.find((one) => one.name === 'own:warning');
      if (frame.layout !== 'iphone' || !frame.bands || !label) continue;
      read += 1;
      // The condition's line begins 102 px (by the numeral's fit) under the hero's top; the feels line 29.67 px under it, and by f lower.
      const condition = frame.bands.heroTop + (102 * frame.bands.heroNumeral / 112);
      const feels = condition + 29.67 * frame.s * f - up(hero(all));
      expect(feels, `${W} x ${H} at ${f}`).toBeGreaterThanOrEqual(condition + lettersHigh(16 * frame.s * f) - 1);
    }
    expect(read).toBeGreaterThan(100);
  });

  it('the rule alone: nothing moves where both lines already hold; else the label stands 10 px over the hour and the feels line comes up to it', () => {
    // base 228, the feels line 29.67 px under the condition: its letters' foot at the text size 1 is 228 - 48 + 29.67 + 16 = 225.67.
    expect(labelClosesUp(230, 1, 1, 228, 29.67, 246)).toEqual({ y: 230, up: 0 });
    const closed = labelClosesUp(240, 1, 1, 228, 29.67, 232);
    expect(closed.y).toBe(222);
    expect(closed.up).toBeCloseTo(225.67 - 1 - 222, 6);
  });
});
