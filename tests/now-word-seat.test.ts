// The seat of the word NOW (the lead's ruling of Dec 6, 2026, 7:27 AM MT; kit/spec/SCREENS.md lines 215 and 239: "NOW
// beside a point of light", inside the ring's band). The frame seats the word: the picture's own step from the point
// of light at 7:42, read as so far inward along the radius and so far round the ring, held at every time, so the seat
// turns with the hand; then further inward until the word's box is clear of every hour sculpture's box and of the
// tube; never outward (`nowSeat` of src/ui/screens/now/ring.tsx). Here, at every minute of twelve hours on four phone
// sizes and on two iPad sizes: the word clear of every hour sculpture's box, of the tube and of every hour's type; and at the
// pictures' own instant the word stands where the pictures set it.
import { beforeAll, describe, expect, it } from 'vitest';
import { screenValues, setValues, type RawSet } from '../src/data/load';
import { RING_HOUR_BOX } from '../src/scenes/now/settings';
import { partBlockRect } from '../src/ui/frame/shade';
import { frameLayout } from '../src/ui/layout/layout';
import type { FrameLayout, ScreenPart, ScreenProps, Value, ValueName, Values } from '../src/ui/screens/contract';
import now from '../src/ui/screens/now';
import { PHONE_HOUR_THREE, PHONE_HOUR_TWO } from '../src/ui/screens/now/phone';
import { HOUR_BOX, MARK_READ_AT, NOW_HIGH } from '../src/ui/screens/now/ring';
import { ringSeen } from '../src/ui/screens/now/ringSeen';
import { diskSet, SHOWCASE } from './dataSet';

const INSETS = { top: 54, right: 0, bottom: 22, left: 0 };
/** [name, the frame, how thick the tube is drawn in px of the reference frame]. */
const FRAMES: [string, FrameLayout, number][] = [
  ['iPhone 393 x 852', frameLayout(393, 852, INSETS), 10],
  ['iPhone 393 x 760', frameLayout(393, 760, INSETS), 10],
  ['iPhone 393 x 700', frameLayout(393, 700, INSETS), 10],
  ['iPhone 375 x 667', frameLayout(375, 667, { top: 20, right: 0, bottom: 0, left: 0 }), 10],
  ['iPad 1194 x 834', frameLayout(1194, 834), 12],
  // The least iPad the lead asked for (Dec 13, 2026, 4:52 PM MT): the word's box against the sculptures' boxes at 1024 x 768 too.
  ['iPad 1024 x 768', frameLayout(1024, 768), 12],
  // The least iPad the layout rules name (LAYOUT_RULES: ipad from 931 x 651), asked for by SCREENS (D1412): the word's box against the
  // sculpture boxes at the layout's own edge.
  ['iPad 931 x 651', frameLayout(931, 651), 12],
];
const TURN = Math.PI / 6;

/** The showcase day's values at twelve hours an hour apart, from 7:42 PM of June 18 in Denver. */
let hours: Values[] = [];
beforeAll(async () => {
  const raw: RawSet = await diskSet(SHOWCASE);
  for (let n = 0; n < 12; n += 1) {
    const instant = new Date(Date.parse('2026-06-19T01:42:00Z') + n * 3600000).toISOString().replace('.000Z', 'Z');
    hours.push(screenValues(setValues({ ...raw, manifest: { ...(raw.manifest as Record<string, unknown>), instant } } as RawSet, 'showcase'), 'denver-co') as unknown as Values);
  }
});

/** The same values with the place's clock at another minute of its hour: the hours named stay that hour's own. */
function atMinute(values: Values, minute: number): Values {
  const time = values.get('place.time')!;
  const text = time.text.replace(/:\d\d/, `:${String(minute).padStart(2, '0')}`);
  const moved: Value = { ...time, text };
  return { ...values, get: (name: ValueName) => (name === 'place.time' ? moved : values.get(name)), count: (of) => values.count(of), ids: (of) => values.ids(of), of: (place) => values.of?.(place) } as Values;
}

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
const named = (parts: readonly ScreenPart[], name: string): ScreenPart => parts.find((part) => part.name === name)!;

/** The word's box as set: as wide as its part states, its line of type high, its middle on the part's own. */
function wordBox(parts: readonly ScreenPart[], frame: FrameLayout): Rect {
  const stated = partBlockRect(named(parts, 'own:now-mark'), frame)!;
  const high = NOW_HIGH * frame.s;
  return { x: stated.x, y: stated.y + stated.height / 2 - high / 2, width: stated.width, height: high };
}

/** An hour's type as set: on iPhone its lines' own height from its hang point (tests/now-phone-fit.test.ts), on iPad the box its part states. */
function hourBoxes(parts: readonly ScreenPart[], frame: FrameLayout, values: Values): Rect[] {
  return parts.filter((part) => part.name.startsWith('hour:')).map((part) => {
    const stated = partBlockRect(part, frame)!;
    if (frame.layout !== 'iphone') return stated;
    const pop = values.get(`hour[${part.name.slice(5)}].pop` as ValueName) != null;
    return { x: stated.x, y: stated.y + 2 * frame.s, width: stated.width, height: (pop ? PHONE_HOUR_THREE : PHONE_HOUR_TWO) * frame.s };
  });
}

/** What stands wrong with the word on a frame at an instant: one line each. */
function wrongs(frame: FrameLayout, values: Values, tube: number): string[] {
  const parts = now.parts(props(frame, values));
  const ring = ringSeen(frame)!;
  const word = wordBox(parts, frame);
  const out: string[] = [];
  const half = (RING_HOUR_BOX[0] / 2) * ring.radiusPx;
  for (let hour = 0; hour < 12; hour += 1) {
    const x = ring.x + Math.sin(hour * TURN) * ring.radiusPx, y = ring.y - Math.cos(hour * TURN) * ring.radiusPx;
    if (over(word, { x: x - half, y: y - half, width: 2 * half, height: 2 * half })) out.push(`over the sculpture's box at ${hour}`);
  }
  const corners = [[word.x, word.y], [word.x + word.width, word.y], [word.x, word.y + word.height], [word.x + word.width, word.y + word.height]] as const;
  const far = Math.max(...corners.map(([x, y]) => Math.hypot(x - ring.x, y - ring.y)));
  if (far > ring.radiusPx - (tube * frame.s) / 2 + 1e-6) out.push(`${(far - ring.radiusPx + (tube * frame.s) / 2).toFixed(1)} px into the tube or past it`);
  hourBoxes(parts, frame, values).forEach((hour, i) => { if (over(word, hour)) out.push(`over an hour's type (${i})`); });
  return out;
}

describe('the word NOW is seated by rule and turns with the hand', () => {
  it('reads the stage\'s own sculpture box', () => {
    expect(HOUR_BOX).toBe(RING_HOUR_BOX[0]);
    expect(RING_HOUR_BOX[1]).toBe(RING_HOUR_BOX[0]);
  });

  it.each(FRAMES)('%s: at every minute of twelve hours the word is inside the ring, clear of every sculpture, the tube and every hour\'s type', (_name, frame, tube) => {
    const found: string[] = [];
    let seen = 0;
    hours.forEach((values) => {
      for (let minute = 0; minute < 60; minute += 1) {
        const at = atMinute(values, minute);
        for (const wrong of wrongs(frame, at, tube)) found.push(`${at.get('place.time')!.text}: ${wrong}`);
        seen += 1;
      }
    });
    expect(seen).toBe(720);
    expect(found.slice(0, 12)).toEqual([]);
  });

  it('at the pictures\' own instant the word stands where the pictures set it, on iPhone and on iPad', () => {
    const turn = MARK_READ_AT * TURN;
    const picture = hours[0]!;
    expect(picture.get('place.time')!.text).toMatch(/^7:42/);
    // iPhone 01: 17 px right of and 20.5 px over the point the labels' centre line gives; iPad 01: 22 and 11.5 px.
    const phone = FRAMES[0]![1], pad = FRAMES[4]![1];
    const phoneRing = ringSeen(phone)!, padRing = ringSeen(pad)!;
    const phoneAt = named(now.parts(props(phone, picture)), 'own:now-mark').at;
    expect(phoneAt.x).toBeCloseTo(phoneRing.x + Math.sin(turn) * phoneRing.radiusPx + 17, 6);
    expect(phoneAt.y).toBeCloseTo(phone.bands!.ringTop + phone.bands!.ringHeight / 2 - Math.cos(turn) * phoneRing.radiusPx - 20.5, 6);
    const padAt = named(now.parts(props(pad, picture)), 'own:now-mark').at;
    expect(padAt.x).toBeCloseTo(padRing.x + Math.sin(turn) * padRing.radiusPx + pad.px(22), 6);
    expect(padAt.y).toBeCloseTo(pad.y(366.5) - Math.cos(turn) * padRing.radiusPx - pad.px(11.5), 6);
  });

  it.each(FRAMES)('%s: the seat turns with the hand: the word keeps its distance from the point of light round the dial, within what the fit adds', (_name, frame) => {
    const ring = ringSeen(frame)!;
    const reach: number[] = [];
    hours.forEach((values) => {
      for (const minute of [0, 15, 30, 45]) {
        const at = atMinute(values, minute);
        const text = at.get('place.time')!.text;
        const found = /^(\d{1,2}):(\d\d)/.exec(text)!;
        const turn = ((Number(found[1]) % 12) + Number(found[2]) / 60) * TURN;
        const word = wordBox(now.parts(props(frame, at)), frame);
        const middle = Math.hypot(word.x + word.width / 2 - ring.x, word.y + word.height / 2 - ring.y);
        // Inward of the point of light: nearer the ring's centre than the ring's centre line, at every time.
        expect(middle, text).toBeLessThan(ring.radiusPx);
        const light = [ring.x + Math.sin(turn) * ring.radiusPx, ring.y - Math.cos(turn) * ring.radiusPx] as const;
        reach.push(Math.hypot(word.x + word.width / 2 - light[0], word.y + word.height / 2 - light[1]));
      }
    });
    console.log(_name, 'the word\'s middle from the point of light, px: least', Math.min(...reach).toFixed(1), 'most', Math.max(...reach).toFixed(1));
    expect(Math.max(...reach) - Math.min(...reach)).toBeLessThan(0.4 * ring.radiusPx);
  });
});
