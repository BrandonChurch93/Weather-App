// The fit of the hours' type on iPhone (the lead's ruling of Dec 6, 2026, 7:09 AM MT). The first hour is always named
// (kit/spec/SCREENS.md, the row "Hours, iPhone": every second one of the twelve is named, from the first), so with an odd
// first hour the six names stand at the odd clock positions, where the approved picture set none by hand. There the type
// is seated by rule (`ringSeat` of src/ui/screens/now/ring.tsx). At each of the 24 first hours, on the reference phone and
// on short phones: no hour's type outside the side margins, none over its own hour sculpture's box, the ring's drawn
// tube, the word NOW or another part's box; and the picture's own six stay where the picture set them.
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { screenValues, setValues, type RawSet } from '../src/data/load';
import { RING_HOUR_BOX } from '../src/scenes/now/settings';
import { partBlockRect } from '../src/ui/frame/shade';
import { frameLayout } from '../src/ui/layout/layout';
import type { FrameLayout, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import now from '../src/ui/screens/now';
import { firstHourShown } from '../src/ui/screens/now/hoursFrom';
import { PHONE_HOUR_BOX, PHONE_HOUR_THREE, PHONE_HOUR_TWO } from '../src/ui/screens/now/phone';
import { ringSeen } from '../src/ui/screens/now/ringSeen';
import { diskSet, SHOWCASE } from './dataSet';

const INSETS = { top: 54, right: 0, bottom: 22, left: 0 };
/** The reference phone, and phones shorter and narrower than it: [name, the frame]. */
const PHONES: [string, FrameLayout][] = [
  ['393 x 852', frameLayout(393, 852, INSETS)],
  ['393 x 760', frameLayout(393, 760, INSETS)],
  ['393 x 700', frameLayout(393, 700, INSETS)],
  ['375 x 667', frameLayout(375, 667, { top: 20, right: 0, bottom: 0, left: 0 })],
];
const TUBE = 10;
const TURN = Math.PI / 6;

const RAIN_FROM = '2026-06-18T19:00:00Z';
/** A set at each of 24 instants an hour apart from `from` (ISO, UTC): [the first hour's label, the values]. */
function dayOf(raw: RawSet, from: string): [string, Values][] {
  const out: [string, Values][] = [];
  for (let n = 0; n < 24; n += 1) {
    const instant = new Date(Date.parse(from) + n * 3600000).toISOString().replace('.000Z', 'Z');
    const values = screenValues(setValues({ ...raw, manifest: { ...(raw.manifest as Record<string, unknown>), instant } } as RawSet, 'showcase'), 'denver-co') as unknown as Values;
    out.push([values.get(`hour[${firstHourShown(values)}].label`)?.text ?? `none at ${instant}`, values]);
  }
  return out;
}
/** The showcase day from 6:42 PM of June 18 in Denver (first hour 7 PM), and the rain day, a chance of rain on every hour, from its own instant. */
let day: [string, Values][] = [];
let rain: [string, Values][] = [];
beforeAll(async () => {
  day = dayOf(await diskSet(SHOWCASE), '2026-06-19T00:42:00Z');
  rain = dayOf(await diskSet(join(SHOWCASE, '..', 'kinds', 'rain')), RAIN_FROM);
});

const props = (frame: FrameLayout, values: Values): ScreenProps =>
  ({
    frame,
    address: { route: 'now', mode: 'capture', data: 'showcase', state: null, place: 'denver-co' },
    nav: { go: () => {}, set: () => {}, back: () => {}, openSearch: () => {}, closeSearch: () => {} },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  }) as unknown as ScreenProps;

interface Rect { x: number; y: number; width: number; height: number }
const over = (a: Rect, b: Rect): boolean => a.x < b.x + b.width - 1e-6 && a.x + a.width > b.x + 1e-6 && a.y < b.y + b.height - 1e-6 && a.y + a.height > b.y + 1e-6;
const faceOf = (label: string): number => Number(/^(\d{1,2})/.exec(label)![1]) % 12;

/** One hour's type on a frame: its clock position, and the box of its type as set (its width as the part states it, its lines' own height). */
// Three lines where the part states the box of three (60 px): where the ring's band is short the top and the lowest hours set their chance of rain beside the degrees, two lines (tests/top-hour-phone.test.ts, tests/low-hour-phone.test.ts).
interface Seat { name: string; face: number; type: Rect; pop: boolean }
function seats(frame: FrameLayout, values: Values, parts: readonly ScreenPart[]): Seat[] {
  return parts.filter((part) => part.name.startsWith('hour:')).map((part) => {
    const k = Number(part.name.slice(5));
    const stated = partBlockRect(part, frame)!;
    const pop = values.get(`hour[${k}].pop`) != null;
    return { name: part.name, face: faceOf(values.get(`hour[${k}].label`)!.text), pop, type: { x: stated.x, y: stated.y + 2 * frame.s, width: stated.width, height: (pop && stated.height > 50 * frame.s ? PHONE_HOUR_THREE : PHONE_HOUR_TWO) * frame.s } };
  });
}

/** What stands wrong on a frame at an instant: one line each, none where the fit holds. */
function wrongs(frame: FrameLayout, values: Values): string[] {
  const parts = now.parts(props(frame, values));
  const ring = ringSeen(frame)!;
  const out: string[] = [];
  const hours = seats(frame, values, parts);
  if (hours.length !== 6) out.push(`${hours.length} hours named`);
  const others = parts.filter((part) => !part.name.startsWith('hour:') && part.name !== 'own:ring' && part.name !== 'own:swipe' && part.name !== 'own:readings' && part.name !== 'tab-pill')
    .flatMap((part) => {
      const rect = partBlockRect(part, frame);
      return rect && rect.width > 0 && rect.height > 0 ? [{ name: part.name as string, rect: rect as Rect }] : [];
    });
  for (const hour of hours) {
    const { type } = hour;
    if (type.x < frame.margin - 1e-6) out.push(`${hour.name} at ${hour.face}: ${(frame.margin - type.x).toFixed(1)} px into the left margin`);
    if (type.x + type.width > frame.W - frame.margin + 1e-6) out.push(`${hour.name} at ${hour.face}: ${(type.x + type.width - frame.W + frame.margin).toFixed(1)} px into the right margin`);
    const half = (RING_HOUR_BOX[0] / 2) * ring.radiusPx;
    const bx = ring.x + Math.sin(hour.face * TURN) * ring.radiusPx, by = ring.y - Math.cos(hour.face * TURN) * ring.radiusPx;
    if (over(type, { x: bx - half, y: by - half, width: 2 * half, height: 2 * half })) out.push(`${hour.name} at ${hour.face}: over its own sculpture's box`);
    const nx = Math.min(Math.max(ring.x, type.x), type.x + type.width) - ring.x, ny = Math.min(Math.max(ring.y, type.y), type.y + type.height) - ring.y;
    if (Math.hypot(nx, ny) < ring.radiusPx + (TUBE * frame.s) / 2 - 1e-6) out.push(`${hour.name} at ${hour.face}: over the ring's tube (${Math.hypot(nx, ny).toFixed(1)} px from the centre)`);
    for (const other of others) {
      if (!over(type, other.rect)) continue;
      const deep = other.name === 'hero' && hour.face === 0 ? ` by ${(other.rect.y + other.rect.height - type.y).toFixed(2)} px` : '';
      out.push(`${hour.name} at ${hour.face}: over ${other.name}${deep}`);
    }
    for (const next of hours) if (next.name > hour.name && over(type, next.type)) out.push(`${hour.name} at ${hour.face}: over ${next.name}`);
  }
  return out;
}

/**
 * AS IT STANDS, and it may not grow. Three lines at twelve o'clock on the short phones: between the hero's box and the
 * hour sculpture's box there is less room than the 45 px three lines take, so the type's box enters the hero's box (by
 * under half a px; the hero's box is wider than its ink). The word NOW was the other thing pinned as it stood; it is
 * seated by rule now and its own pin is tests/now-word-seat.test.ts.
 *
 * RESTATED, Dec 13, 2026 (was 6 on the two short phones): five first hours, 2, 4, 6, 8 and 10 PM. The sixth was 12 AM,
 * where this file moves the clock ten hours past a report of 61 degrees and the hero wore the forecast's "Feels like
 * 56" beside it. By fault row 606 the forecast's feels like is shown only beside a reading the forecast agrees with,
 * so at 12 AM the hero has no second line, its box is 141 px wide and not 228.4, and it ends left of the type at
 * twelve. Nothing moved: the type at twelve and the hero's foot stand where they stood (MEASURED on both trees).
 * RESTATED, Dec 14, 2026 (was 5 on the two short phones): on a phone whose ring band is shorter than the picture's
 * the top hour's chance of rain stands beside its temperature (row 529), two lines, so its first line stands lower
 * by the third line's height and no first hour is tight at twelve.
 */
const TIGHT_AT_TWELVE: Readonly<Record<string, number>> = { '393 x 852': 0, '393 x 760': 0, '393 x 700': 0, '375 x 667': 0 };
const TIGHT_MOST = 0.5;

describe('the hours named on iPhone stand clear and inside the margins at every first hour', () => {
  it('the sculpture box the fit reads is the stage\'s own', () => {
    expect(PHONE_HOUR_BOX).toBe(RING_HOUR_BOX[0]);
    expect(RING_HOUR_BOX[1]).toBe(RING_HOUR_BOX[0]);
  });

  it.each(PHONES)('%s: each of the 24 first hours', (_name, frame) => {
    const found: string[] = [];
    day.forEach(([label, values], i) => {
      expect(label).toMatch(new RegExp(`^${(19 + i) % 12 === 0 ? 12 : (19 + i) % 12} [AP]M$`));
      for (const wrong of wrongs(frame, values)) found.push(`first hour ${label}: ${wrong}`);
    });
    expect(day.length).toBe(24);
    expect(found).toEqual([]);
  });

  it.each(PHONES)('%s: the same with three lines, a chance of rain under every hour (the rain day)', (_name, frame) => {
    const found: string[] = [];
    const firsts = new Set<string>();
    let three = 0;
    for (const [label, values] of rain) {
      firsts.add(label);
      three += seats(frame, values, now.parts(props(frame, values))).filter((seat) => seat.pop).length;
      for (const wrong of wrongs(frame, values)) found.push(`first hour ${label}: ${wrong}`);
    }
    expect(firsts.size).toBe(24);
    expect(three).toBeGreaterThan(60);
    const tight = found.filter((line) => / at 0: over hero by /.test(line));
    expect(found.filter((line) => !tight.includes(line))).toEqual([]);
    expect(tight.length).toBe(TIGHT_AT_TWELVE[_name]);
    for (const line of tight) expect(Number(/ by ([\d.]+) px$/.exec(line)![1])).toBeLessThan(TIGHT_MOST);
    if (tight.length > 0) console.log(_name, tight[0]);
  });
});
