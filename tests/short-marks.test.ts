// The marks on the instruments of the Short layout (a phone on its side, a wide low window): "N", "E", "S", "W"
// round the Wind ring, "LOW" and "HIGH" on the Pressure dial, the two times at the feet of the Sun arch
// (kit/spec/SCREENS.md 4, "Marks"). Before this file Short had none of them. Held here: on a Short frame with room
// each instrument carries all its marks, at the places the stage's framing of the frame gives the measured places
// of the reference picture, pushed out a little, inside the frame, right of the text column, clear of the tab pill
// and the search button and of each other; a frame with no room for one of them carries none. The reading pages share
// one camera, framed on Short by the Wind ring's box (src/scenes/instruments.ts), so that one framing lays them all.
import { readFileSync } from 'node:fs';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { SHARED_CAMERA_SCREEN } from '../src/scenes/instruments';
import { screenValues, setValues } from '../src/data/load';
import type { AppConfig } from '../src/core/config';
import { controlPlaces } from '../src/ui/controls/places';
import { placeStyle } from '../src/ui/frame/PartView';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { SHORT_MARK_CLEAR, SHORT_MARK_OUT, SHORT_PILL_HALF, instrumentBox, markLayoutOf, markPoint } from '../src/ui/screens/reading/marks';
import { PRESSURE_MARKS, SHORT_COLUMN, SUN_MARKS, WIND_MARKS } from '../src/ui/screens/reading/places';
import { SCREENS } from '../src/ui/screens/registry';
import { stagedOn } from '../src/ui/screens/shared/staged';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const never = () => undefined;
/** A phone on its side (three) and two wider low windows: room for every instrument's marks. */
const ROOM = [[852, 393], [844, 390], [932, 430], [900, 400], [1024, 600]] as const;
/** Desktop at 200% zoom and a small phone on its side: room round the ring and the dial, none at the arch's left foot. */
const RING_ONLY = [[704, 396], [667, 375]] as const;
/** The least Short frame, one a little over it and one nearer iPad's shape: no room for the marks. */
const NONE = [[560, 320], [560, 340], [620, 430]] as const;
const MARKED = { wind: ['north', 'east', 'south', 'west'], pressure: ['low', 'high'], sun: ['rise', 'set'] } as const;
type Marked = keyof typeof MARKED;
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
const partsOf = (route: string, props: ScreenProps): ScreenPart[] => (SCREENS as unknown as Record<string, ScreenDefinition>)[route]!.parts(props);
const marksOf = (route: string, props: ScreenProps): ScreenPart[] => partsOf(route, props).filter((part) => part.name.startsWith('own:mark-'));
/** A mark's box in px of the frame, as the frame places it (hung by the edge named, at the middle of its height). */
function boxOf(part: ScreenPart, props: ScreenProps): { x: number; y: number; width: number; height: number } {
  const style = placeStyle(part.at, props.frame);
  const block = part.block ? part.block : null;
  const width = block?.width ?? 0;
  const height = block?.height ?? 0;
  const across = part.at.hang?.[0];
  return { x: (style.left as number) - (across === 'centre' ? width / 2 : across === 'right' ? width : 0), y: (style.top as number) - height / 2, width, height };
}

describe('Short: the instruments carry their marks', () => {
  let showcase: Values;
  beforeAll(async () => {
    showcase = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });

  it('every size here is the Short layout and takes the marks of a reference frame; Glance takes none', () => {
    for (const size of [...ROOM, ...RING_ONLY, ...NONE]) {
      const frame = frameLayout(size[0], size[1]);
      expect(frame.layout, size.join('x')).toBe('short');
      expect(['desktop', 'ipad', 'iphone'], size.join('x')).toContain(markLayoutOf(frame));
    }
    expect(markLayoutOf(frameLayout(320, 240))).toBeUndefined();
    for (const [W, H, layout] of [[1408, 792, 'desktop'], [1194, 834, 'ipad'], [393, 852, 'iphone']] as const) expect(markLayoutOf(frameLayout(W, H))).toBe(layout);
  });

  it('with room, Wind has its four sides, Pressure its two ends, Sun its two times', () => {
    for (const size of ROOM) {
      for (const route of Object.keys(MARKED) as Marked[]) {
        const names = marksOf(route, propsOf(size, route, showcase)).map((part) => part.name);
        expect(names, `${route} ${size.join('x')}`).toEqual(MARKED[route].map((id) => `own:mark-${id}`));
      }
    }
    for (const size of RING_ONLY) {
      for (const route of ['wind', 'pressure'] as const) {
        expect(marksOf(route, propsOf(size, route, showcase)).map((part) => part.name), `${route} ${size.join('x')}`).toEqual(MARKED[route].map((id) => `own:mark-${id}`));
      }
      // The arch's left foot stands over the text column there: both times are left out.
      expect(marksOf('sun', propsOf(size, 'sun', showcase)), `sun ${size.join('x')}`).toEqual([]);
    }
  });

  it('each mark stands where the stage\'s framing puts its measured place, pushed out from the instrument\'s middle', () => {
    for (const size of ROOM) {
      for (const route of Object.keys(MARKED) as Marked[]) {
        const props = propsOf(size, route, showcase);
        const staged = stagedOn(props.frame, SHARED_CAMERA_SCREEN);
        const box = instrumentBox(route, staged.as)!;
        const places = (TABLES[route] as Record<string, Record<string, Parameters<typeof markPoint>[1]>>)[staged.as]!;
        for (const part of marksOf(route, props)) {
          const id = part.name.replace('own:mark-', '');
          const point = markPoint(box, places[id]!);
          const style = placeStyle(part.at, props.frame);
          const dx = (style.left as number) - staged.x(point.x);
          const dy = (style.top as number) - staged.y(point.y);
          expect(Math.abs(dx) + Math.abs(dy), `${route} ${id} ${size.join('x')}`).toBeCloseTo(SHORT_MARK_OUT, 6);
          // Outward: further from the middle of the box, never nearer.
          const middle = { x: staged.x((box.x0 + box.x1) / 2), y: staged.y((box.y0 + box.y1) / 2) };
          const before = Math.hypot(staged.x(point.x) - middle.x, staged.y(point.y) - middle.y);
          const after = Math.hypot((style.left as number) - middle.x, (style.top as number) - middle.y);
          expect(after, `${route} ${id} ${size.join('x')} outward`).toBeGreaterThan(before);
        }
      }
    }
  });

  it('the marks stand inside the frame, right of the text column, clear of the tab pill and the search button, apart', () => {
    for (const size of ROOM) {
      for (const route of Object.keys(MARKED) as Marked[]) {
        const props = propsOf(size, route, showcase);
        const controls = controlPlaces(props.frame, route as never, true);
        const pill = controls.tabPill!;
        const button = controls.searchButton!;
        const boxes = marksOf(route, props).map((part) => ({ name: part.name, ...boxOf(part, props) }));
        for (const box of boxes) {
          const tag = `${route} ${box.name} ${size.join('x')}`;
          expect(box.x, `${tag} column`).toBeGreaterThanOrEqual(props.frame.margin + SHORT_COLUMN + SHORT_MARK_CLEAR);
          expect(box.x + box.width, `${tag} right`).toBeLessThanOrEqual(size[0] - SHORT_MARK_CLEAR);
          expect(box.y, `${tag} top`).toBeGreaterThanOrEqual(SHORT_MARK_CLEAR);
          expect(box.y + box.height, `${tag} foot`).toBeLessThanOrEqual(size[1] - SHORT_MARK_CLEAR);
          const clearOf = (x0: number, x1: number, y0: number, y1: number) =>
            box.x + box.width + SHORT_MARK_CLEAR <= x0 || box.x - SHORT_MARK_CLEAR >= x1 || box.y + box.height + SHORT_MARK_CLEAR <= y0 || box.y - SHORT_MARK_CLEAR >= y1;
          expect(clearOf(pill.x - SHORT_PILL_HALF, pill.x + SHORT_PILL_HALF, pill.y, pill.y + pill.height), `${tag} tab pill`).toBe(true);
          expect(clearOf(button.x, button.x + (button.width ?? 0), button.y, button.y + button.height), `${tag} search button`).toBe(true);
        }
        for (let a = 0; a < boxes.length; a += 1) {
          for (let b = a + 1; b < boxes.length; b += 1) {
            const [one, two] = [boxes[a]!, boxes[b]!];
            const apart = one.x + one.width <= two.x || two.x + two.width <= one.x || one.y + one.height <= two.y || two.y + two.height <= one.y;
            expect(apart, `${route} ${one.name} ${two.name} ${size.join('x')}`).toBe(true);
          }
        }
      }
    }
  });

  it('a frame with no room for one mark carries none: an instrument never has three of four', () => {
    for (const size of NONE) for (const route of Object.keys(MARKED) as Marked[]) expect(marksOf(route, propsOf(size, route, showcase)), `${route} ${size.join('x')}`).toEqual([]);
    for (let W = 560; W <= 1290; W += 10) {
      for (let H = 320; H <= 630; H += 10) {
        const frame = frameLayout(W, H);
        if (frame.layout !== 'short') continue;
        for (const route of Object.keys(MARKED) as Marked[]) {
          const count = marksOf(route, propsOf([W, H], route, showcase)).length;
          expect([0, MARKED[route].length], `${route} ${W}x${H}`).toContain(count);
        }
      }
    }
  });

  it('Wind lights the side the wind comes from, as on the reference layouts', () => {
    const lit = (size: readonly [number, number]) => marksOf('wind', propsOf(size, 'wind', showcase)).filter((part) => renderToStaticMarkup(part.content as ReactElement).includes('data-lit')).map((part) => part.name);
    const names = (size: readonly [number, number]) => marksOf('wind', propsOf(size, 'wind', showcase)).map((part) => part.name);
    expect(names([704, 396])).toEqual(names([1408, 792]));
    expect(lit([704, 396])).toEqual(lit([1408, 792]));
    expect(lit([704, 396]).length).toBeGreaterThan(0);
  });
});
