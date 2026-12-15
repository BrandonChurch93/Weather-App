// The lowest hour of iPad's ring with a chance of rain (fault 449): its three lines reached the week row's icons, so
// its chance of rain stands beside its temperature, on its line. The other hours and iPhone's ring keep the stack of
// three; inside a move between two layouts the chance goes between the two forms and is never drawn twice.
import { readFileSync } from 'node:fs';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { frameLayout, type LayoutName } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { CHANCE_BESIDE, chanceBeside, onFace } from '../src/ui/screens/now/hourWords';
import { SCREENS } from '../src/ui/screens/registry';
import type { Reflow } from '../src/ui/screens/shared/reflow';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
type Layout = 'desktop' | 'ipad' | 'iphone';
const never = () => undefined;
function partsOf(values: Values, W: number, H: number, layout: LayoutName, move?: Reflow): ScreenPart[] {
  const address = parseAddress('#/now', CONFIG);
  const reflow: Reflow | undefined = move ? { ...move, rests: [frameLayout(W, H, undefined, null, move.from).s, frameLayout(W, H, undefined, null, layout).s] } : undefined;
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
const at = (arrange: number, size = arrange): ((from: Layout) => Reflow) => (from) => ({ from, size, arrange: () => arrange });
/** The same day with rain all day: every hour has a chance of rain, as a page under rain has. */
const wet = (values: Values): Values =>
  Object.assign(Object.create(values as object), {
    get: (name: string) => (/^hour\[\d+\]\.pop$/.test(name) ? { text: '80%', spoken: '80 percent', raw: 80 } : values.get(name as never)),
  }) as Values;
/** The hours of a ring by the face they stand at. */
function byFace(values: Values, parts: ScreenPart[]): Map<number, ScreenPart> {
  const out = new Map<number, ScreenPart>();
  for (const part of parts) {
    const found = /^hour:(\d+)$/.exec(part.name);
    const label = found ? values.get(`hour[${found[1]}].label` as never) : undefined;
    const face = label ? onFace((label as { text: string }).text) : null;
    if (face !== null) out.set(face, part);
  }
  return out;
}
const beside = (markup: string): { share: number; left: string; top: number } | null => {
  const found = /data-beside="([\d.]+)" style="position:absolute;left:([^;]+);top:(-?[\d.]+)px/.exec(markup);
  return found ? { share: Number(found[1]), left: found[2]!, top: Number(found[3]) } : null;
};
const boxOf = (part: ScreenPart): { width: number; height: number } => part.block as unknown as { width: number; height: number };
const count = (markup: string, text: string): number => markup.split(`>${text}<`).length - 1;

describe("the lowest hour's chance of rain on iPad's ring (fault 449)", () => {
  let rain: Values;
  let day: Values;
  beforeAll(async () => {
    const set = setValues(await diskSet(SHOWCASE), 'showcase');
    day = screenValues(set, 'denver-co') as unknown as Values;
    rain = wet(day);
  });

  it('only the face at the foot of iPad is named, and a time is read to its face', () => {
    expect(CHANCE_BESIDE).toEqual({ ipad: [6], iphone: [] });
    expect([onFace('6 PM'), onFace('12 AM'), onFace('7:30 PM'), onFace('Now')]).toEqual([6, 0, 7.5, null]);
    expect([chanceBeside('ipad', '6 PM'), chanceBeside('ipad', '6 AM'), chanceBeside('ipad', '5 PM'), chanceBeside('iphone', '6 PM'), chanceBeside('desktop', '6 PM'), chanceBeside('short', '6 PM')]).toEqual([true, true, false, false, false, false]);
  });

  it('at rest on iPad the hour at 6 is two lines high with the percent right of the degrees, on their baseline; every other hour is a stack of three', () => {
    const hours = byFace(rain, partsOf(rain, 1194, 834, 'ipad'));
    expect(hours.size).toBe(12);
    const scale = frameLayout(1194, 834, undefined, null, 'ipad').s;
    for (const [face, part] of hours) {
      const markup = html(part);
      expect(count(markup, '80%'), `face ${face}`).toBe(1);
      const seat = beside(markup);
      if (face === 6) {
        expect(boxOf(part).height).toBeCloseTo(41 * scale, 6);
        // 17 px of degrees and 13 px of percent: 6 px right of the degrees' end, 3.46 px down so the two baselines are one.
        expect(seat).toEqual({ share: 1, left: `calc(100% + ${Math.floor(0.35 * 17 * scale * 1000 + 0.5) / 1000}px)`, top: Math.floor(4 * 0.864 * scale * 1000 + 0.5) / 1000 });
        expect(markup).not.toMatch(/translateX/);
        // The box under the words reaches to the percent's far end on both sides of the hang point.
        expect(boxOf(part).width).toBeGreaterThan(2 * (17 * scale * 0.35 + 20 * scale));
      } else {
        expect(seat, `face ${face}`).toBeNull();
        expect(boxOf(part).height, `face ${face}`).toBeCloseTo(60 * scale, 6);
      }
    }
  });

  it('with no chance of rain the hour at 6 is as the approved picture has it: no seat beside, two lines', () => {
    const hours = byFace(day, partsOf(day, 1194, 834, 'ipad'));
    const foot = hours.get(6)!;
    expect(html(foot)).not.toMatch(/data-beside/);
    expect(html(foot)).toBe(html(byFace(day, partsOf(day, 1194, 834, 'ipad', undefined)).get(6)!));
  });

  it('iPhone keeps the stack of three at every face', () => {
    for (const [face, part] of byFace(rain, partsOf(rain, 393, 852, 'iphone'))) expect(html(part), `face ${face}`).not.toMatch(/data-beside/);
  });

  it('from an iPhone whose ring\'s band has the picture\'s room to iPad the percent goes from under the degrees to beside them, and the last frame is the layout at rest', () => {
    // 852 high: the phone's band on this frame is the picture's 396 px. (At 839 high, as this line had it, the phone
    // had the percent beside the degrees already: the line under this.)
    const W = 957;
    const H = 852;
    const rest = html(byFace(rain, partsOf(rain, W, H, 'ipad')).get(6)!);
    const shares = [0, 0.25, 0.5, 0.75, 1].map((share) => {
      const markup = html(byFace(rain, partsOf(rain, W, H, 'ipad', at(share)('iphone'))).get(6)!);
      expect(count(markup, '80%'), `share ${share}`).toBe(1);
      return beside(markup)!;
    });
    expect(shares.map((seat) => seat.share)).toEqual([0, 0.25, 0.5, 0.75, 1]);
    // Under the middle at the start: half way along the degrees, lower than the degrees are tall.
    expect(shares[0]!.left).toBe('calc(50% + 0px)');
    for (let i = 1; i < shares.length; i++) expect(shares[i]!.top, `step ${i}`).toBeLessThan(shares[i - 1]!.top);
    expect(beside(rest)).toEqual(shares[4]);
  });

  it('from a shorter iPhone to iPad it stays beside the degrees from the first frame to the last', () => {
    const W = 957;
    const H = 839;
    for (const share of [0, 0.25, 0.5, 0.75, 1]) {
      const markup = html(byFace(rain, partsOf(rain, W, H, 'ipad', at(share)('iphone'))).get(6)!);
      expect(beside(markup)?.share, `share ${share}`).toBe(1);
      expect(count(markup, '80%'), `share ${share}`).toBe(1);
    }
  });

  it('from iPad to an iPhone whose ring\'s band has the picture\'s room it goes back under, and the end is the stack of three', () => {
    // 852 high: the band is the picture's 396 px. (At 840 high, as this line had it, the band is 384 px and the phone
    // sets the lowest hour's percent beside the degrees itself: tests/low-hour-phone.test.ts, and the line under this.)
    const W = 907;
    const H = 852;
    const start = beside(html(byFace(rain, partsOf(rain, W, H, 'iphone', at(0)('ipad'))).get(6)!))!;
    const late = beside(html(byFace(rain, partsOf(rain, W, H, 'iphone', at(0.9)('ipad'))).get(6)!))!;
    expect([start.share, late.share]).toEqual([1, 0.1]);
    expect(late.top).toBeGreaterThan(start.top);
    // The move's end is iPhone at rest: the stack of three, the percent in the column.
    const end = html(byFace(rain, partsOf(rain, W, H, 'iphone', at(1)('ipad'))).get(6)!);
    expect(end).not.toMatch(/data-beside/);
    expect(count(end, '80%')).toBe(1);
  });

  it('from iPad to a shorter iPhone it stays beside the degrees from the first frame to the last', () => {
    const W = 907;
    const H = 840;
    for (const share of [0, 0.5, 0.9, 1]) {
      const markup = html(byFace(rain, partsOf(rain, W, H, 'iphone', at(share)('ipad'))).get(6)!);
      expect(beside(markup)?.share ?? (/data-beside="1"/.test(markup) ? 1 : null), `share ${share}`).toBe(1);
      expect(count(markup, '80%'), `share ${share}`).toBe(1);
    }
  });

  it('from Desktop to iPad the percent stands at the row while the row is open and comes in beside the degrees at the end', () => {
    const W = 1276;
    const H = 818;
    const open = html(byFace(rain, partsOf(rain, W, H, 'ipad', at(0.2)('desktop'))).get(6)!);
    // An hour that was a row of the list has its percent at the row's seat, going out; one the list did not have is the ring's stack alone.
    if (/data-goes/.test(open)) expect(open).not.toMatch(/data-beside/);
    else expect(beside(open)?.share).toBe(1);
    expect(count(open, '80%')).toBe(1);
    const late = html(byFace(rain, partsOf(rain, W, H, 'ipad', at(0.95)('desktop'))).get(6)!);
    expect(beside(late)?.share).toBe(1);
    expect(count(late, '80%')).toBe(1);
  });

  it('from iPad to Desktop the percent goes out where the ring had it: right of the stack\'s middle, higher than the third line', () => {
    const W = 1324;
    const H = 808;
    const rows = byFace(rain, partsOf(rain, W, H, 'desktop', at(0.02)('ipad')));
    const foot = rows.get(6);
    const side = rows.get(5) ?? rows.get(7);
    if (!foot || !side) return;
    const seat = (markup: string): { left: number; top: number } => {
      const found = /data-goes="" style="position:absolute;left:(-?[\d.e-]+)px;top:(-?[\d.e-]+)px[^"]*"><span[^>]*>80%/.exec(markup)!;
      return { left: Number(found[1]), top: Number(found[2]) };
    };
    expect(seat(html(foot)).left).toBeGreaterThan(seat(html(side)).left);
    expect(seat(html(foot)).top).toBeLessThan(seat(html(side)).top);
  });
});
