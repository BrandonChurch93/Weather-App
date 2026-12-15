// Now at a raised text size (R44): the place's name keeps clear of the tab pill as it stands at that size. The
// pill's three words grow with the text and its padding does not, so each half of it is wider by
// `TAB_PILL_HALF_GROWS` for 1 of text size. MEASURED on live pages, Dec 15, 2026: the pill 243.8 px wide at the
// text size 1, 259.6 at 1.15, 275.2 at 1.3 (1408 x 792, 1194 x 834); on Short 261.5 at 1.3, its left end at 153.3
// at 568 x 320. Until then the name's room ended 8 px before the pill as it stands at 1: a name cut to its room
// ("Rancho Santa Margarita" at 568 x 320) ended under the pill at 1.3. The date line's room is left as it was.
import { readFileSync } from 'node:fs';
import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { screenValues, setValues } from '../src/data/load';
import { controlPlaces } from '../src/ui/controls/places';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenProps, Values } from '../src/ui/screens/contract';
import { nameEnd, nameRoomAt, placeOn, placePart, SHORT_LINE_CLEAR, TAB_PILL_HALF, TAB_PILL_HALF_GROWS } from '../src/ui/screens/now/desktop';
import { SHORT_PILL_HALF } from '../src/ui/screens/reading/marks';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const NAMES: readonly (readonly [string, string])[] = [['Denver', 'Colorado'], ['Colorado Springs', 'Colorado'], ['Winston-Salem', 'North Carolina'], ['Rancho Santa Margarita', 'California'], ['Truth or Consequences', 'New Mexico'], ['Village of Grosse Pointe Shores', 'Michigan']];
const SIZES: readonly (readonly [number, number])[] = [[560, 320], [568, 320], [667, 375], [740, 360], [844, 390], [932, 430], [768, 1024], [820, 1180], [1024, 768], [1194, 834], [1024, 1366], [1280, 720], [1366, 768], [1408, 792], [1440, 900], [1920, 1080], [2560, 1440]];
const FACTORS = [1, 1.15, 1.3] as const;
const never = (): void => undefined;

/** The text size the root holds, as a screen reads it while it places its parts. */
const textSize = (f: number): void => {
  (globalThis as { document?: unknown }).document = { documentElement: { style: { getPropertyValue: () => String(f) } } };
};

describe('Now at a raised text size: the name ends before the tab pill as it then stands', () => {
  let base: Values;
  beforeAll(async () => {
    base = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });
  afterEach(() => {
    delete (globalThis as { document?: unknown }).document;
  });
  const named = (name: string, region: string, saved: boolean): Values => {
    const get: Values['get'] = (key) => (key === 'place.name' ? { ...base.get(key)!, text: name } : key === 'place.state' ? { ...base.get(key)!, text: region } : key === 'place.is_current' ? undefined : base.get(key));
    const count: Values['count'] = (of) => base.count(of);
    const ids: Values['ids'] = (of) => (of === 'place' ? (saved ? ['x-y'] : []) : base.ids(of));
    return { mode: base.mode, get, count, ids } as unknown as Values;
  };
  const propsOf = (size: readonly [number, number], values: Values, note: string | null = null): ScreenProps =>
    ({
      frame: frameLayout(size[0], size[1]),
      address: { ...parseAddress('#/now', CONFIG), mode: 'live', place: 'x-y' },
      nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, savePlace: never, href: () => '' },
      values,
      state: { name: note === null ? null : 'offline', words: [], slot: null, note, bare: false },
      time: { motionBars: 0, worldMinutes: 0 },
      reducedMotion: false,
    }) as unknown as ScreenProps;
  /** The tab pill's left end at the text size f where it stands at the name's height on its right, px of the frame; null where it does not. */
  const pillLeft = (props: ScreenProps, high: number, f: number): number | null => {
    const { frame } = props;
    const on = placeOn(frame);
    const x0 = on.at.space === 'frame' ? on.at.x : frame.x(on.at.x);
    const y0 = on.at.space === 'frame' ? on.at.y : frame.y(on.at.y);
    const pill = controlPlaces(frame, 'now', false).tabPill;
    if (!pill || !(y0 < pill.y + pill.height && y0 + high > pill.y)) return null;
    const left = pill.x - ((frame.layout === 'short' ? SHORT_PILL_HALF : TAB_PILL_HALF) + TAB_PILL_HALF_GROWS * (f - 1)) * frame.s;
    return left > x0 ? left : null;
  };

  it('the pill as counted is no narrower than the pill as MEASURED, and no more than 3 px wider a half', () => {
    for (const [f, wide] of [[1, 243.8], [1.15, 259.6], [1.3, 275.2]] as const) {
      const half = TAB_PILL_HALF + TAB_PILL_HALF_GROWS * (f - 1);
      expect(half, `Desktop f ${f}`).toBeGreaterThanOrEqual(wide / 2);
      expect(half - wide / 2, `Desktop f ${f}`).toBeLessThan(3);
    }
    const short = SHORT_PILL_HALF + TAB_PILL_HALF_GROWS * 0.3;
    expect(short).toBeGreaterThanOrEqual(261.5 / 2);
    expect(short - 261.5 / 2).toBeLessThan(3);
  });

  it('the fault as it was, by the type\'s widths: a name cut to its room at 568 x 320 ended under the pill at 1.3', () => {
    const props = propsOf([568, 320], named('Rancho Santa Margarita', 'California', true));
    const seat = nameEnd(props, placeOn(props.frame).form)!;
    const on = placeOn(props.frame);
    const x0 = on.at.space === 'frame' ? on.at.x : props.frame.x(on.at.x);
    expect(seat.room).toBeDefined();
    // The room at 1, where the name stood at any text size: past the pill's left end as MEASURED at 1.3 (153.3).
    expect(x0 + nameRoomAt(seat.room!, 1)).toBeGreaterThan(153.3);
    // Held now: 8 px before it.
    expect(x0 + nameRoomAt(seat.room!, 1.3)).toBeLessThanOrEqual(153.3 - SHORT_LINE_CLEAR);
    expect(seat.room!.grows).toBe(TAB_PILL_HALF_GROWS * props.frame.s);
  });

  it('at every size, name and text size the name as held, and the pill beside it, end 8 px before the tab pill', () => {
    let held = 0;
    for (const [name, region] of NAMES) {
      for (const size of SIZES) {
        for (const saved of [false, true]) {
          const props = propsOf(size, named(name, region, saved));
          const { frame } = props;
          const on = placeOn(frame);
          const seat = nameEnd(props, on.form)!;
          const x0 = on.at.space === 'frame' ? on.at.x : frame.x(on.at.x);
          const natural = seat.whole ?? seat.end;
          for (const f of FACTORS) {
            const left = pillLeft(props, seat.high, f);
            if (left === null) continue;
            const tag = `${size.join('x')} ${frame.layout} "${name}"${saved ? ' saved' : ''} f ${f}`;
            const drawnEnd = seat.room !== undefined ? Math.min(natural * f, nameRoomAt(seat.room, f)) : natural * f;
            const beside = seat.room !== undefined && !seat.away ? seat.room.fixed + seat.room.word * f : 0;
            if (seat.room !== undefined && natural * f > nameRoomAt(seat.room, f)) held += 1;
            expect(x0 + drawnEnd + beside, tag).toBeLessThanOrEqual(left - SHORT_LINE_CLEAR * frame.s + 1e-6);
          }
        }
      }
    }
    expect(held).toBeGreaterThan(20);
  });

  it('at the text size 1 the room is what it was, and the page reads the pill\'s growth in the name\'s width', () => {
    const props = propsOf([667, 375], named('Rancho Santa Margarita', 'California', false));
    const seat = nameEnd(props, 'short')!;
    expect(seat.room).toBeDefined();
    expect(seat.whole).toBeGreaterThan(seat.end);
    expect(nameRoomAt(seat.room!, 1)).toBeCloseTo(seat.end, 6);
    expect(nameRoomAt(seat.room!, 1)).toBeCloseTo(seat.room!.clear - seat.room!.fixed - seat.room!.word, 9);
    expect(nameRoomAt(seat.room!, 1.3)).toBeCloseTo(nameRoomAt(seat.room!, 1) - seat.room!.word * 0.3 - seat.room!.grows! * 0.3, 9);
    const html = renderToStaticMarkup(placePart(props)[0]!.content as ReactElement);
    const { clear, fixed, word, grows } = seat.room!;
    expect(html).toContain(`max-width:max(0px, ${clear - fixed + grows!}px - ${word + grows!}px * clamp(1, var(--f, 1), 1.3))`);
    // An upright phone: the search button stands at the name's right and does not grow; no growth is counted.
    const phone = nameEnd(propsOf([393, 852], named('Rancho Santa Margarita', 'California', false)), 'short')!;
    expect(phone.room).toBeDefined();
    expect(phone.room!.grows).toBeUndefined();
  });

  /** The date line as written, the name and its pill out. */
  const lineOf = (props: ScreenProps): string => {
    const words = renderToStaticMarkup(createElement('div', null, placePart(props)[0]!.content as ReactElement)).replace(/<[^>]+>/g, '|').replace(/&#x27;/g, "'").split('|');
    return words.filter((word) => word !== '' && word !== 'Denver' && word !== 'Denver, Colorado' && word !== 'Add' && word !== 'Added').join('');
  };

  it('the date line with a note is as it was at 1.3: its room is not made less by the pill\'s growth', () => {
    // MEASURED on live pages at 1.3, Dec 15, 2026: this line ended 16.4 px before the pill at 1194 x 834 (443 | 459.4)
    // and 10.7 px at 1024 x 768 (382.8 | 393.5). The table's widths run wide of the drawn line by about as much as
    // the pill grows; with the growth counted in the line's room the time went out of both lines.
    for (const size of [[1194, 834], [1024, 768]] as const) {
      textSize(1.3);
      const props = propsOf(size, base, 'No connection · Updated 6:53 PM');
      // As the pages were read: in capture, where the line does not name the day's mode.
      const line = lineOf({ ...props, address: { ...props.address, mode: 'capture' } } as ScreenProps);
      expect(line, size.join('x')).toContain('7:42 PM');
      expect(line, size.join('x')).toContain('No connection · Updated 6:53 PM');
    }
  });
});
