// Row 524: Now on a phone on its side at a raised text size (R44). The date line under the name and the feels line
// go down and grow; the numeral and the readings stayed, so at text size 1.3 the date line stood 10.5 px over the
// numeral (22 at text size 1) and the feels line 4.2 px over the readings' boxes (16). The hero and the readings
// now go down after them, inside the room under the readings; at text size 1 every part stands where it stood.
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { screenValues, setValues } from '../src/data/load';
import { placeStyle } from '../src/ui/frame/PartView';
import { frameLayout } from '../src/ui/layout/layout';
import type { FrameLayout, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import now from '../src/ui/screens/now';
import { SHORT_ROWS, shortColumnDown } from '../src/ui/screens/now/small';
import { TEXT_SIZE_VARIABLE } from '../src/ui/type/settings';
import { diskSet, SHOWCASE } from './dataSet';

const SIZES: [number, number][] = [[560, 320], [640, 360], [667, 375], [740, 360], [852, 393], [932, 430]];
let day: Values;
beforeAll(async () => {
  day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
});
function give(frame: FrameLayout): ScreenPart[] {
  return now.parts({
    frame,
    address: { mode: 'capture', data: 'showcase', state: null, route: 'now', place: 'denver-co', kind: null } as unknown as ScreenProps['address'],
    nav: { go: () => {}, set: () => {}, back: () => {}, openSearch: () => {}, closeSearch: () => {} } as unknown as ScreenProps['nav'],
    values: day,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  });
}
const topOf = (part: ScreenPart, frame: FrameLayout): number => placeStyle(part.at, frame).top as number;
const raise = (f: number): void => {
  (globalThis as { document?: unknown }).document = { documentElement: { style: { getPropertyValue: (name: string) => (name === TEXT_SIZE_VARIABLE ? String(f) : '') } } };
};
afterEach(() => {
  delete (globalThis as { document?: unknown }).document;
});
const named = (parts: ScreenPart[], name: string): ScreenPart => parts.find((part) => part.name === name)!;

describe('row 524: the left column of Now on a phone on its side at a raised text size', () => {
  it('the rule: nothing at text size 1 or with no room; else whole px, the hero after the date line, the readings after both, never more than the room', () => {
    expect(shortColumnDown(1, 29)).toEqual({ hero: 0, readings: 0 });
    expect(shortColumnDown(1.3, 0)).toEqual({ hero: 0, readings: 0 });
    // Text size 1.3: the date line's foot goes 12.5 px down, the feels line's 11.8 px more (MEASURED live, Dec 13, 2026).
    expect(shortColumnDown(1.3, 29)).toEqual({ hero: 12, readings: 24 });
    expect(shortColumnDown(1.3, 11)).toEqual({ hero: 5, readings: 11 });
    expect(shortColumnDown(1.3, 12)).toEqual({ hero: 6, readings: 12 });
    for (const f of [1.05, 1.15, 1.3]) for (const room of [1, 5, 11, 12, 29, 80]) {
      const down = shortColumnDown(f, room);
      expect(Number.isInteger(down.hero) && Number.isInteger(down.readings), `${f} ${room}`).toBe(true);
      expect(down.readings, `${f} ${room}`).toBeLessThanOrEqual(room);
      expect(down.hero, `${f} ${room}`).toBeLessThanOrEqual(down.readings);
    }
  });

  it('at text size 1 the hero and the readings stand where they stood', () => {
    for (const [w, h] of SIZES) {
      const frame = frameLayout(w, h);
      expect(frame.layout, `${w}x${h}`).toBe('short');
      const parts = give(frame);
      expect(topOf(named(parts, 'hero'), frame), `${w}x${h}`).toBeCloseTo(frame.top + SHORT_ROWS.hero * frame.s, 6);
      expect(topOf(named(parts, 'reading:wind'), frame), `${w}x${h}`).toBeCloseTo(frame.top + SHORT_ROWS.readings * frame.s, 6);
    }
  });

  it('at a raised text size both go down, the readings end 8 px over the week row or inside the frame, and no other part moves', () => {
    for (const [w, h] of SIZES) {
      const frame = frameLayout(w, h);
      const s = frame.s;
      const rest = give(frame);
      for (const f of [1.15, 1.3]) {
        raise(f);
        const parts = give(frame);
        const say = `${w}x${h} f ${f}`;
        const hero = topOf(named(parts, 'hero'), frame) - topOf(named(rest, 'hero'), frame);
        const readings = topOf(named(parts, 'reading:wind'), frame) - topOf(named(rest, 'reading:wind'), frame);
        expect(hero, say).toBeGreaterThan(0);
        expect(readings, say).toBeGreaterThan(hero);
        const foot = Math.max(...parts.filter((part) => part.name.startsWith('reading:')).map((part) => { const style = placeStyle(part.at, frame); return (style.top as number) + (style.height as number); }));
        const days = parts.filter((part) => part.name.startsWith('day:'));
        const weekTop = Math.min(...days.map((part) => topOf(part, frame)));
        const alongFoot = days.every((part) => topOf(part, frame) === weekTop) && weekTop > frame.top + SHORT_ROWS.readingsFoot * s;
        if (alongFoot) expect(foot, say).toBeLessThanOrEqual(weekTop - 8 * s + 1e-6);
        expect(foot, say).toBeLessThanOrEqual(frame.H - frame.margin + 1e-6);
        // Every reading goes down by the same; hours, days and the name stand.
        for (const part of parts) {
          const was = named(rest, part.name);
          const moved = topOf(part, frame) - topOf(was, frame);
          if (part.name.startsWith('reading:')) expect(moved, `${say} ${part.name}`).toBeCloseTo(readings, 6);
          else if (/^(hour|day):|^place$/.test(part.name)) expect(moved, `${say} ${part.name}`).toBe(0);
        }
        delete (globalThis as { document?: unknown }).document;
      }
    }
  });

  it('667 x 375 at text size 1.3, 9 px of room under the readings: the hero 4 px lower, the readings 9 px lower, ending 8 px over the week row', () => {
    const frame = frameLayout(667, 375);
    const rest = give(frame);
    raise(1.3);
    const parts = give(frame);
    expect(topOf(named(parts, 'hero'), frame) - topOf(named(rest, 'hero'), frame)).toBeCloseTo(4, 6);
    expect(topOf(named(parts, 'reading:wind'), frame) - topOf(named(rest, 'reading:wind'), frame)).toBeCloseTo(9, 6);
  });
});
