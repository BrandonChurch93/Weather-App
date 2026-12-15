// The lowest hour of a phone's ring over the week row. FOUND Dec 14, 2026 on live stills of main 4ea4271f (the
// frame seat's walk): at 360 x 740 the 6 PM hour's chance of rain lay on a day's icon at the text sizes 1, 1.15 and
// 1.3, and at 320 x 640 at 1.3 on the day's name. On a phone whose ring's band is shorter than the picture's the chance of
// rain stands beside the temperature, as iPad's lowest hour has it, and the two lines grow only as far as they end
// over the week row (src/ui/screens/now/ring.tsx, `lowHourGrow`; phone.tsx, `LOW_HOUR_OVER`). No pixel is read: the
// parts' numbers and markup.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { frameLayout } from '../src/ui/layout/layout';
import type { FrameLayout, ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { onFace } from '../src/ui/screens/now/hourWords';
import { LOW_HOUR_OVER } from '../src/ui/screens/now/phone';
import { LOW_HOUR, RING_BAND_ROOM, lowHourGrow, phoneBandShort } from '../src/ui/screens/now/ring';
import { SCREENS } from '../src/ui/screens/registry';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const never = () => undefined;
const INSETS = { top: 20, right: 0, bottom: 0, left: 0 };

/** The lowest hour's part on Now, its markup, and the frame. */
function lowest(W: number, H: number, values: Values): { frame: FrameLayout; part: ScreenPart; html: string } {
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
  const parts = (SCREENS as unknown as Record<string, ScreenDefinition>).now!.parts(props);
  const part = parts.find((one: ScreenPart) => {
    const k = /^hour:(\d+)$/.exec(one.name)?.[1];
    return k !== undefined && onFace(values.get(`hour[${k}].label` as never)?.text ?? '') === 6;
  })!;
  return { frame, part, html: renderToStaticMarkup(createElement(Fragment, null, part.content)) };
}
/** The height the part reserves, px of the window. */
const high = (part: ScreenPart): number | undefined => (part.block ? part.block.height : undefined);
/** The line the lowest hour ends over, px of the window, as the screen names it. */
function line(frame: FrameLayout): number {
  const bands = frame.bands!;
  return bands.weekIcons ? bands.weekTop - LOW_HOUR_OVER.icons * frame.s : bands.weekTop + bands.weekHeight - (59 + LOW_HOUR_OVER.words) * frame.s;
}
/** Where the temperature's ink ends at the growth `g`, px of the window. */
const foot = (part: ScreenPart, frame: FrameLayout, g: number): number => (part.at as { y: number }).y + (LOW_HOUR.foot + LOW_HOUR.grows * (g - 1)) * frame.s;

describe('the lowest hour of a phone\'s ring over the week row', () => {
  let rain: Values, dry: Values;
  beforeAll(async () => {
    const of = async (kind: string): Promise<Values> => screenValues(setValues(await diskSet(join(SHOWCASE, '..', 'kinds', kind)), 'showcase'), 'denver-co') as unknown as Values;
    rain = await of('tornado');
    dry = await of('hot');
  });
  // 375 x 812 and 390 x 844: the ring is at its most and its band is still without the room.
  const SMALL: [number, number][] = [[320, 640], [360, 740], [360, 780], [375, 667], [375, 812], [390, 844]];

  it('the rule names what it keeps: 16 px over the week band where the row has icons, 4 px over the day words where it has none', () => {
    expect(LOW_HOUR_OVER).toEqual({ icons: 16, words: 4 });
  });

  it('on the reference phone the ring\'s band has the room and the hour is the stack of three it was', () => {
    const { frame, part, html } = lowest(393, 852, rain);
    // Under this frame's 20 px status bar the band is 390 px; the picture's own, with none, is 396.
    expect(frame.bands!.ringHeight).toBe(RING_BAND_ROOM);
    expect(frameLayout(393, 852).bands!.ringHeight).toBe(396);
    expect(html).not.toContain('data-beside');
    expect(html).not.toContain('data-held-f');
    expect(high(part)).toBe(60);
  });

  it('on a phone whose ring\'s band is shorter the chance of rain stands beside the temperature: two lines', () => {
    for (const [W, H] of SMALL) {
      const { frame, part, html } = lowest(W, H, rain);
      expect(frame.bands!.ringHeight, `${W} x ${H}`).toBeLessThan(RING_BAND_ROOM * frame.s);
      expect(html, `${W} x ${H}`).toContain('data-beside="1"');
      expect(high(part), `${W} x ${H}`).toBe(41 * frame.s);
    }
  });

  it('at the text size 1 the two lines end over the line, and nothing is held', () => {
    for (const [W, H] of SMALL) {
      const { frame, part, html } = lowest(W, H, rain);
      expect(foot(part, frame, 1), `${W} x ${H}`).toBeLessThanOrEqual(line(frame));
      expect(html, `${W} x ${H}`).not.toContain('data-held-f');
    }
  });

  it('at 360 x 740 at 1.3, where it was found, the two lines are held under 1.3, never under 1, and end over the icons', () => {
    const { frame, part } = lowest(360, 740, rain);
    const room = (line(frame) - (part.at as { y: number }).y) / frame.s;
    const grow = lowHourGrow(1.3, room);
    expect(grow).toBeGreaterThanOrEqual(1);
    expect(grow).toBeLessThan(1.3);
    expect(foot(part, frame, grow)).toBeLessThanOrEqual(line(frame) + 1e-6);
    // FOUND: the stack of three at 1.3 ended under the week band's top.
    expect((part.at as { y: number }).y + 53 * frame.s).toBeGreaterThan(frame.bands!.weekTop);
  });

  it('at 320 x 640 at 1.3, where the row has no icons, the two lines grow by the whole factor and end over the day words', () => {
    const { frame, part } = lowest(320, 640, rain);
    expect(frame.bands!.weekIcons).toBe(false);
    const grow = lowHourGrow(1.3, (line(frame) - (part.at as { y: number }).y) / frame.s);
    expect(grow).toBe(1.3);
    expect(foot(part, frame, grow)).toBeLessThanOrEqual(line(frame));
  });

  it('never under 1 and never over the factor asked, whatever the room', () => {
    for (const room of [-40, 0, 20, 27, 30, 60, 400]) for (const f of [1, 1.15, 1.3]) {
      const grow = lowHourGrow(f, room);
      expect(grow).toBeGreaterThanOrEqual(1);
      expect(grow).toBeLessThanOrEqual(f);
    }
    expect(lowHourGrow(1, 5)).toBe(1);
  });

  it('the phone\'s form is read on any frame: short at 957 x 839 and 360 x 740, with the room at 957 x 852 and 393 x 852', () => {
    const on = (W: number, H: number, as: 'ipad' | 'iphone'): boolean => phoneBandShort(frameLayout(W, H, { top: 0, right: 0, bottom: 0, left: 0 }, null, as));
    expect([on(957, 839, 'ipad'), on(360, 740, 'iphone'), on(957, 852, 'ipad'), on(393, 852, 'iphone')]).toEqual([true, true, false, false]);
  });

  it('an hour with no chance of rain is as it was, on every phone', () => {
    for (const [W, H] of [...SMALL, [393, 852]] as [number, number][]) {
      const { part, html, frame } = lowest(W, H, dry);
      expect(html, `${W} x ${H}`).not.toContain('data-beside');
      expect(high(part), `${W} x ${H}`).toBe(41 * frame.s);
    }
  });
});
