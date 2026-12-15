// Now: a place's name longer than its room is cut before the control at its right, and the "Add" pill stands clear.
// FOUND on a live still at 667 x 375, Dec 12, 2026: "Rancho Santa Margarita" ran under the tab pill. The widths are
// the type's own (src/ui/type/width.ts), as the page and the canvas read them.
import { readFileSync } from 'node:fs';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { screenValues, setValues } from '../src/data/load';
import { copy } from '../src/ui/copy';
import { controlPlaces } from '../src/ui/controls/places';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenProps, Values } from '../src/ui/screens/contract';
import { addPanelBox, nameEnd, nameRoomAt, pillBox, placeOn, placePart, SHORT_LINE_CLEAR, TAB_PILL_HALF } from '../src/ui/screens/now/desktop';
import { SHORT_PILL_HALF } from '../src/ui/screens/reading/marks';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const NAMES: readonly (readonly [string, string])[] = [['Denver', 'Colorado'], ['Colorado Springs', 'Colorado'], ['Winston-Salem', 'North Carolina'], ['Rancho Santa Margarita', 'California'], ['Truth or Consequences', 'New Mexico'], ['Village of Grosse Pointe Shores', 'Michigan']];
const SIZES: readonly (readonly [number, number])[] = [[320, 640], [360, 640], [375, 667], [390, 844], [393, 852], [430, 932], [560, 320], [568, 320], [667, 375], [740, 360], [844, 390], [932, 430], [768, 1024], [820, 1180], [1024, 768], [1194, 834], [1024, 1366], [1280, 720], [1366, 768], [1440, 900], [1920, 1080], [2560, 1440]];

const never = (): void => undefined;

describe('Now: a long place name keeps to its room', () => {
  let base: Values;
  beforeAll(async () => {
    base = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });
  /** The showcase's values under another name, as a place found by Search: not saved, not the current place. */
  const named = (name: string, region: string, saved: boolean): Values => {
    const get: Values['get'] = (key) => (key === 'place.name' ? { ...base.get(key)!, text: name } : key === 'place.state' ? { ...base.get(key)!, text: region } : key === 'place.is_current' ? undefined : base.get(key));
    const count: Values['count'] = (of) => base.count(of);
    const ids: Values['ids'] = (of) => (of === 'place' ? (saved ? ['x-y'] : []) : base.ids(of));
    return { mode: base.mode, get, count, ids } as unknown as Values;
  };
  const propsOf = (size: readonly [number, number], values: Values): ScreenProps =>
    ({
      frame: frameLayout(size[0], size[1]),
      address: { ...parseAddress('#/now', CONFIG), mode: 'live', place: 'x-y' },
      nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, savePlace: never, href: () => '' },
      values,
      state: { name: null, words: [], slot: null, note: null, bare: false },
      time: { motionBars: 0, worldMinutes: 0 },
      reducedMotion: false,
    }) as unknown as ScreenProps;
  /** The left edge of the nearest control at the name's height on its right, px of the frame; null where none stands there. */
  const controlAfter = (props: ScreenProps, high: number): number | null => {
    const { frame } = props;
    const on = placeOn(frame);
    const x0 = on.at.space === 'frame' ? on.at.x : frame.x(on.at.x);
    const y0 = on.at.space === 'frame' ? on.at.y : frame.y(on.at.y);
    const c = controlPlaces(frame, 'now', false);
    const half = (frame.layout === 'short' ? SHORT_PILL_HALF : TAB_PILL_HALF) * frame.s;
    const lefts = [c.tabPill ? { x: c.tabPill.x - half, y: c.tabPill.y, height: c.tabPill.height } : null, c.searchButton, c.searchField]
      .filter((box): box is { x: number; y: number; height: number } => box !== null && y0 < box.y + box.height && y0 + high > box.y && box.x > x0)
      .map((box) => box.x);
    return lefts.length > 0 ? Math.min(...lefts) : null;
  };

  it('the name ends 8 px before the control at its right, with the pill beside it or with none', () => {
    for (const [name, region] of NAMES) {
      for (const size of SIZES) {
        for (const saved of [false, true]) {
          const props = propsOf(size, named(name, region, saved));
          const { frame } = props;
          const on = placeOn(frame);
          const seat = nameEnd(props, on.form)!;
          const x0 = on.at.space === 'frame' ? on.at.x : frame.x(on.at.x);
          const tag = `${size.join('x')} ${frame.layout} "${name}"${saved ? ' saved' : ''}`;
          const after = controlAfter(props, seat.high);
          if (after !== null) expect(x0 + seat.end, `${tag} name`).toBeLessThanOrEqual(after - SHORT_LINE_CLEAR * frame.s + 1e-6);
          expect(x0 + seat.end, `${tag} frame`).toBeLessThanOrEqual(size[0] - frame.margin + 1e-6);
          const pill = addPanelBox(props);
          expect(pill === null, `${tag} pill offered`).toBe(saved);
          if (pill === null) continue;
          expect(pill.x + pill.width, `${tag} pill in frame`).toBeLessThanOrEqual(size[0]);
          const c = controlPlaces(frame, 'now', false);
          const half = (frame.layout === 'short' ? SHORT_PILL_HALF : TAB_PILL_HALF) * frame.s;
          const boxes = [c.tabPill ? { x: c.tabPill.x - half, y: c.tabPill.y, width: 2 * half, height: c.tabPill.height } : null, c.searchButton, c.searchField].filter((box) => box !== null);
          for (const box of boxes) {
            const apart = pill.x + pill.width <= box.x || pill.x >= box.x + (box.width ?? 0) || pill.y + pill.height <= box.y || pill.y >= box.y + box.height;
            expect(apart, `${tag} pill off a control`).toBe(true);
          }
        }
      }
    }
  });

  it('a name that fits is written as it was; a cut one keeps its words whole and ends in an ellipsis', () => {
    const drawn = (size: readonly [number, number], name: string, region: string): string => {
      const part = placePart(propsOf(size, named(name, region, false)))[0]!;
      return renderToStaticMarkup(part.content as ReactElement);
    };
    for (const size of SIZES) {
      const html = drawn(size, 'Denver', 'Colorado');
      const seat = nameEnd(propsOf(size, named('Denver', 'Colorado', false)), placeOn(frameLayout(size[0], size[1])).form)!;
      expect(seat.whole, size.join('x')).toBeUndefined();
      // Held to a room only where the name can reach it at the largest text size (R44); written as it was elsewhere.
      expect(html.includes('text-overflow'), size.join('x')).toBe(seat.room !== undefined);
    }
    const cut = drawn([667, 375], 'Rancho Santa Margarita', 'California');
    expect(cut).toContain('text-overflow:ellipsis');
    expect(cut).toContain('Rancho Santa Margarita</h1>');
    const seat = nameEnd(propsOf([667, 375], named('Rancho Santa Margarita', 'California', false)), 'short')!;
    expect(seat.whole).toBeGreaterThan(seat.end);
    // The page holds the name to its room; the pill stands after the Short tab pill here, so the room takes nothing
    // for it. The tab pill at the name's right is wider at a larger text size, and the room is less by that
    // (`TAB_PILL_HALF_GROWS`, tests/now-pill-raised.test.ts): a length by f, the room as it was at f 1.
    expect(seat.room).toBeDefined();
    expect(nameRoomAt(seat.room!, 1)).toBeCloseTo(seat.end, 6);
    expect(cut).toContain(`max-width:max(0px, ${seat.room!.clear + seat.room!.grows!}px - ${seat.room!.grows!}px * clamp(1, var(--f, 1), 1.3))`);
    // On a wide frame the same name stands whole at f 1, and a short one is written as it was at any text size.
    expect(nameEnd(propsOf([1440, 900], named('Rancho Santa Margarita', 'California', false)), 'canonical')!.whole).toBeUndefined();
    expect(drawn([1440, 900], 'Denver', 'Colorado')).not.toContain('text-overflow');
  });

  it('with the text size raised (R44) a name that fits at 1 is held to its room, the pill after it', () => {
    // 393 x 852: "Rancho Santa Margarita" and its pill fit at f 1 and not at 1.3.
    const props = propsOf([393, 852], named('Rancho Santa Margarita', 'California', false));
    const seat = nameEnd(props, 'short')!;
    expect(seat.whole).toBeUndefined();
    expect(seat.room).toBeDefined();
    expect(seat.end * 1.3).toBeGreaterThan(nameRoomAt(seat.room!, 1.3));
    const html = renderToStaticMarkup(placePart(props)[0]!.content as ReactElement);
    expect(html).toContain('text-overflow:ellipsis');
    expect(html).toMatch(/max-width:max\(0px, [\d.]+px - [\d.]+px \* clamp\(1, var\(--f, 1\), 1\.3\)\)/);
    // The pill's left: the name's end by f, and no further than the room.
    expect(html).toMatch(/left:calc\(min\([\d.]+px \* clamp\(1, var\(--f, 1\), 1\.3\), max\(0px, /);
    // At every size and name, at f 1, 1.15 and 1.3: the name as held and the pill after it end before the control.
    for (const [name, region] of NAMES) {
      for (const size of SIZES) {
        const at = propsOf(size, named(name, region, false));
        const { frame } = at;
        const on = placeOn(frame);
        const end = nameEnd(at, on.form)!;
        const x0 = on.at.space === 'frame' ? on.at.x : frame.x(on.at.x);
        const after = controlAfter(at, end.high);
        const natural = end.whole ?? end.end;
        for (const f of [1, 1.15, 1.3]) {
          const tag = `${size.join('x')} "${name}" f ${f}`;
          if (end.room === undefined) {
            // Never reached: the name at the largest size, and its pill where it stands beside, end before the control.
            if (after !== null && !end.away) expect(x0 + natural * f, tag).toBeLessThanOrEqual(after - SHORT_LINE_CLEAR * frame.s + 1e-6);
            continue;
          }
          const drawnEnd = Math.min(natural * f, nameRoomAt(end.room, f));
          const pill = end.away ? 0 : end.room.fixed + end.room.word * f;
          expect(after, tag).not.toBeNull();
          expect(x0 + drawnEnd + pill, tag).toBeLessThanOrEqual(after! - SHORT_LINE_CLEAR * frame.s + 1e-6);
          // The canvas's glass stands where the page's pill does: after the name as held, as wide as its word at f.
          if (!end.away) {
            const glass = pillBox(end, copy.action.added, frame.s, f);
            expect(glass.x, tag).toBeCloseTo(drawnEnd + 12 * frame.s, 6);
            expect(x0 + glass.x + glass.width, tag).toBeLessThanOrEqual(after! - SHORT_LINE_CLEAR * frame.s + 1e-6);
            expect(glass.y + glass.height / 2, tag).toBeCloseTo((end.high * f) / 2, 6);
          }
        }
      }
    }
  });
});
