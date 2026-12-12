// The five instrument pages on a phone lower than the reference frame (the keeper's line of Dec 12, 2026, from FRAME's stills of
// 1:42 AM MT: at 393 x 660 Humidity's drop lay on the fact VISIBILITY and on four of the hour chart's numbers, the Pressure dial's
// hub on the facts and on the numbers).
//
// SCREENS R03 (line 53): "Each block stays fixed to the corner or edge it is nearest in the reference ... The 3D objects stay centred
// in the room left between the blocks". On an iPhone frame lower than 852 px times s the facts keep their distance from the top and
// the hour chart its distance from the foot. Held here (src/scenes/instruments.ts, `instrumentFraming`): the band of rows the
// figures and their marks take stands inside the room between them on every such frame, the picture smaller where the room is
// lower than the band; nothing changes on the reference frame or on a taller one; the framing changes with the height without a
// step; and the page's marks stand where that framing lays their measured places (src/ui/screens/reading/marks.tsx).
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { screenValues, setValues } from '../src/data/load';
import { fitFraming } from '../src/scenes/camera';
import { instrumentCamera, instrumentFraming } from '../src/scenes/instruments';
import { INSTRUMENT_PHONE_ROOM } from '../src/scenes/instruments.settings';
import { placeStyle } from '../src/ui/frame/PartView';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { instrumentBox, markPoint, phoneStaged } from '../src/ui/screens/reading/marks';
import { PRESSURE_MARKS, SUN_MARKS, WIND_MARKS } from '../src/ui/screens/reading/places';
import { SCREENS } from '../src/ui/screens/registry';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const ROOM = INSTRUMENT_PHONE_ROOM;
const REFERENCE = CONFIG.sizes.iphone;
/** Short phones a visitor holds: Android 360 by 640, a narrow 320, iPhone SE, the reference phone with the browser's bars shown and folded. */
const SHORT = [[320, 640], [360, 640], [375, 667], [393, 660], [393, 745], [393, 800]] as const;
const format = (width: number, height: number) => ({ layout: 'iphone' as const, width, height });
const never = () => undefined;
const MARKED = { wind: ['north', 'east', 'south', 'west'], pressure: ['low', 'high'], sun: ['rise', 'set'] } as const;
const TABLES = { wind: WIND_MARKS, pressure: PRESSURE_MARKS, sun: SUN_MARKS } as const;

function propsOf(size: readonly [number, number], route: string, values: Values): ScreenProps {
  return {
    frame: frameLayout(size[0], size[1]),
    address: { ...parseAddress(`#/${route}`, CONFIG), place: 'denver-co', mode: 'capture' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}
const marksOf = (route: string, props: ScreenProps): ScreenPart[] =>
  (SCREENS as unknown as Record<string, ScreenDefinition>)[route]!.parts(props).filter((part) => part.name.startsWith('own:mark-'));

describe('the instruments on a phone lower than the reference frame: the stage', () => {
  it('on the reference frame, on a taller phone and on the other layouts there is no framing of its own', () => {
    expect(instrumentFraming(CONFIG, format(393, 852))).toBeNull();
    expect(instrumentFraming(CONFIG, format(393, 900))).toBeNull();
    expect(instrumentFraming(CONFIG, format(600, 1100))).toBeNull();
    expect(instrumentFraming(CONFIG, { layout: 'desktop', width: 1408, height: 792 })).toBeNull();
    expect(instrumentFraming(CONFIG, { layout: 'ipad', width: 1194, height: 700 })).toBeNull();
  });

  for (const [width, height] of SHORT) {
    it(`${width} x ${height}: the figures' band stands in the room between the facts and the hour chart, about the middle column`, () => {
      const framing = instrumentFraming(CONFIG, format(width, height))!;
      expect(framing).not.toBeNull();
      const s = fitFraming(CONFIG, format(width, height)).scale;
      const lack = height - REFERENCE.height * s;
      expect(lack).toBeLessThan(0);
      const row = (reference: number) => reference * framing.scale + framing.shiftY;
      // A hundredth of a px for the arithmetic.
      expect(row(ROOM.bandTopPx)).toBeGreaterThanOrEqual(ROOM.topPx * s - 0.01);
      expect(row(ROOM.bandFootPx)).toBeLessThanOrEqual(ROOM.footPx * s + lack + 0.01);
      expect(framing.scale).toBeLessThanOrEqual(s);
      expect(framing.scale).toBeGreaterThanOrEqual(s * ROOM.leastShare);
      // The reference frame's middle column on the frame's.
      expect((REFERENCE.width / 2) * framing.scale + framing.shiftX).toBeCloseTo(width / 2, 9);
      // The camera takes it: its lens is the reference's times the framing's scale.
      const camera = instrumentCamera(CONFIG, { ...format(width, height), pixelRatio: 2, tier: 'final', capture: true, diagnostic: null }, 0);
      const whole = instrumentCamera(CONFIG, { ...format(REFERENCE.width, REFERENCE.height), pixelRatio: 2, tier: 'final', capture: true, diagnostic: null }, 0);
      expect(camera.focalPx).toBeCloseTo(whole.focalPx * framing.scale, 9);
    });
  }

  it('where the room holds the band whole the picture keeps its size and the fitted framing\'s place', () => {
    // 10 px lower than the reference: the band (313 px) stands in the room (340 - 10 px) where the fitted framing has it.
    const framing = instrumentFraming(CONFIG, format(393, 842))!;
    const fit = fitFraming(CONFIG, format(393, 842));
    expect(framing.scale).toBe(fit.scale);
    expect(framing.shiftY).toBeCloseTo(fit.shiftY, 9);
    expect(framing.shiftX).toBeCloseTo(fit.shiftX, 9);
  });

  it('the framing follows the height without a step: a px of height moves no row of the picture by more than a px and a half', () => {
    for (let height = 640; height < 852; height += 1) {
      const a = instrumentFraming(CONFIG, format(393, height))!, b = instrumentFraming(CONFIG, format(393, height + 1)) ?? fitFraming(CONFIG, format(393, height + 1));
      for (const reference of [ROOM.bandTopPx, ROOM.bandFootPx]) {
        expect(Math.abs(reference * a.scale + a.shiftY - (reference * b.scale + b.shiftY)), `${height} row ${reference}`).toBeLessThan(1.5);
      }
    }
  });
});

describe('the instruments on a phone lower than the reference frame: the page\'s marks', () => {
  let showcase: Values;
  beforeAll(async () => {
    showcase = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });

  it('the reference frame has no framing of the stage\'s for its marks', () => {
    expect(phoneStaged(frameLayout(393, 852))).toBeNull();
    expect(phoneStaged(frameLayout(1408, 792))).toBeNull();
  });

  for (const size of SHORT) {
    it(`${size[0]} x ${size[1]}: Wind has its four sides, Pressure its two ends, Sun its two times, each where the stage's framing lays its measured place`, () => {
      for (const route of ['wind', 'pressure', 'sun'] as const) {
        const props = propsOf(size, route, showcase);
        const staged = phoneStaged(props.frame)!;
        const marks = marksOf(route, props);
        expect(marks.map((part) => part.name), route).toEqual(MARKED[route].map((id) => `own:mark-${id}`));
        const box = instrumentBox(route, 'iphone')!;
        for (const part of marks) {
          const id = part.name.slice('own:mark-'.length) as never;
          const place = (TABLES[route].iphone as Record<string, (typeof WIND_MARKS)['iphone']['north']>)[id]!;
          const point = markPoint(box, place);
          const style = placeStyle(part.at, props.frame);
          // Within the push of 4 px times the share the picture is smaller.
          expect(Math.abs((style.left as number) - staged.x(point.x)), `${route} ${part.name} x`).toBeLessThanOrEqual(4);
          expect(Math.abs((style.top as number) - staged.y(point.y)), `${route} ${part.name} y`).toBeLessThanOrEqual(4);
          // Inside the frame, over the hour chart's numbers and under the facts' room.
          expect(style.top as number).toBeGreaterThan(ROOM.topPx * props.frame.s - 8);
          expect(style.top as number).toBeLessThan(size[1] - (REFERENCE.height - ROOM.footPx) * props.frame.s + 8);
        }
      }
    });
  }
});
