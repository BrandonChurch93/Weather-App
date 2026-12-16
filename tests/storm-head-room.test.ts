// The Storm page's top block and its facts keep their room at every text size (kit/spec/SCREENS.md, R44: every role
// but the hero numeral and the reading is multiplied by f, held between 1.0 and 1.3). FOUND Dec 13, 2026, on stills
// at the text size 1.3: the heading's lines and each fact's lines met on every layout, and on iPhone 393 wide the
// four facts in one row left 4 px between the first and the second and the last ended on the frame's edge.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { roleHigh } from '../src/ui/frame/typeBox';
import { STORM_PLACES, type Group3Layout } from '../src/ui/screens/group3/places';
import { FACT_CLEAR, FACT_COLUMN_GAP, FACT_ROW_GAP, factLine, factsAt, factWide, type StormFact } from '../src/ui/screens/group3/storm';

const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
const FACTORS = [1.05, 1.1, 1.15, 1.2, 1.25, 1.3];

/** The made storm's four facts, as the pages write them (the phone's labels are the short ones). */
function facts(phone: boolean): StormFact[] {
  return [
    { id: 'moving', label: 'MOVING', texts: ['NE', '25 mph'], third: 'Toward Athens' },
    { id: 'gust', label: phone ? 'GUST' : 'TOP GUST', texts: ['70 mph'], third: undefined },
    { id: 'hail', label: phone ? 'HAIL' : 'LARGEST HAIL', texts: ['1.00 in'], third: 'Quarter size' },
    { id: 'top', label: 'CLOUD TOP', texts: ['50,000 ft'], third: undefined },
  ];
}

/** What the page hands `factsAt` on a reference layout: the written places, the room, and how the facts hang. */
function given(layout: Group3Layout, f: number, count = 4, room?: number) {
  const at = STORM_PLACES[layout];
  const phone = layout === 'iphone';
  return {
    layout,
    f,
    xs: at.facts.slice(0, count).map(([x]) => x),
    ys: at.facts.slice(0, count).map(([, y]) => y),
    wide: facts(phone).slice(0, count).map((fact) => factWide(fact, layout)),
    room: room ?? (phone ? 393 - at.left : (layout === 'desktop' ? 1440 : 1194) * 0.38),
    tops: !phone,
    drop: 10 * (f - 1),
  };
}

describe('the Storm page: the facts keep their room at every text size', () => {
  it.each(LAYOUTS)('%s: at the text size 1 every place is the layout\'s own, as the picture has it', (layout) => {
    const at = STORM_PLACES[layout];
    const laid = factsAt(given(layout, 1));
    expect(laid.places).toEqual(at.facts.map(([x, y]) => [x, y]));
    expect(laid.value).toBe(at.value);
    expect(laid.third).toBe(at.third);
    expect(laid.grow).toBe(1);
  });

  it.each(LAYOUTS)('%s: over 1 no two facts share ground, each row ends inside the room, and a fact\'s lines stand apart as its type grows', (layout) => {
    const at = STORM_PLACES[layout];
    const high = at.third + roleHigh('secondLine', layout);
    for (const f of FACTORS) {
      const g = given(layout, f);
      const laid = factsAt(g);
      expect(laid.value, `value at ${f}`).toBeCloseTo(at.value * laid.grow, 9);
      expect(laid.third, `third at ${f}`).toBeCloseTo(at.third * laid.grow, 9);
      laid.places.forEach(([x, y], i) => {
        expect(x + g.wide[i]! * laid.grow, `fact ${i} ends inside the room at ${f}`).toBeLessThanOrEqual(g.room + 1e-9);
        laid.places.forEach(([ox, oy], j) => {
          if (j <= i) return;
          const beside = oy === y;
          if (beside) expect(Math.abs(ox - x) - g.wide[ox > x ? i : j]! * laid.grow, `facts ${i} and ${j} side by side at ${f}`).toBeGreaterThanOrEqual(FACT_CLEAR - 1e-9);
          else expect(Math.abs(oy - y), `facts ${i} and ${j} one over the other at ${f}`).toBeGreaterThanOrEqual(high * laid.grow - 1e-9);
        });
      });
    }
  });

  it('by the safe widths and with no ceiling over them, iPhone 393 wide at 1.3 has no room for four in a row even closed up, so they stand two by two and the lower row keeps its foot', () => {
    const at = STORM_PLACES.iphone;
    const high = at.third + roleHigh('secondLine', 'iphone');
    for (const f of [1.3]) {
      const g = given('iphone', f);
      const laid = factsAt(g);
      expect(laid.rows).toBe(2);
      expect(laid.grow).toBe(f);
      expect(laid.places[0]![0]).toBe(at.left);
      expect(laid.places[2]![0]).toBe(at.left);
      expect(laid.places[1]![0]).toBeCloseTo(at.left + Math.max(g.wide[0]!, g.wide[2]!) * f + FACT_COLUMN_GAP, 9);
      expect(laid.places[3]![0]).toBe(laid.places[1]![0]);
      expect(laid.places[2]![1] + high * f, 'the foot of the lower row').toBeCloseTo(at.facts[0]![1] + high, 9);
      expect(laid.places[2]![1] - laid.places[0]![1]).toBeCloseTo((high + FACT_ROW_GAP) * f, 9);
    }
  });

  /** What the page hands on a phone `W` wide: the row closed up to its width, the lines' own widths, the picture's room over the facts. */
  const phone = (W: number, f: number) => {
    const at = STORM_PLACES.iphone;
    const fit = Math.min(1, (W - 2 * at.left) / (393 - 2 * at.left));
    return { layout: 'iphone' as const, f, xs: at.facts.map(([x]) => at.left + (x - at.left) * fit), ys: at.facts.map(([, y]) => y), wide: facts(true).map((fact) => factLine(fact, 'iphone')), room: W - at.left, tops: false, drop: 0, ceiling: 701 };
  };

  it('a line as it is set is no wider than its safe box', () => {
    for (const layout of LAYOUTS) for (const fact of facts(layout === 'iphone')) expect(factLine(fact, layout)).toBeLessThanOrEqual(factWide(fact, layout));
  });

  it('iPhone 393 wide at 1.15, as the page hands it: one row holds the four, closed up, 8 px apart or more, the last ending inside the room', () => {
    const g = phone(393, 1.15);
    const laid = factsAt(g);
    expect(laid.rows).toBe(1);
    expect(laid.grow).toBe(1.15);
    expect(laid.places[0]![0]).toBe(20);
    expect(new Set(laid.places.map(([, y]) => y)).size).toBe(1);
    laid.places.forEach(([x], i) => {
      expect(x).toBeLessThanOrEqual(g.xs[i]!);
      if (i < 3) expect(laid.places[i + 1]![0] - x - g.wide[i]! * 1.15).toBeGreaterThanOrEqual(FACT_CLEAR - 1e-6);
    });
    expect(laid.places[3]![0] + g.wide[3]! * 1.15).toBeLessThanOrEqual(g.room + 1e-6);
  });

  it('iPhone 393 wide at 1.3: one row has no room at 1.3 and two rows would stand on the picture, so the one row is drawn at the largest size that holds it, its top under the picture\'s room', () => {
    const at = STORM_PLACES.iphone;
    const high = at.third + roleHigh('secondLine', 'iphone');
    const g = phone(393, 1.3);
    const laid = factsAt(g);
    expect(laid.rows).toBe(1);
    expect(laid.grow).toBeGreaterThan(1.15);
    expect(laid.grow).toBeLessThan(1.3);
    expect(laid.places[0]![0]).toBeCloseTo(20, 5);
    expect(laid.places[3]![0] + g.wide[3]! * laid.grow).toBeLessThanOrEqual(g.room + 1e-6);
    for (let i = 0; i < 3; i += 1) expect(laid.places[i + 1]![0] - laid.places[i]![0] - g.wide[i]! * laid.grow).toBeGreaterThanOrEqual(FACT_CLEAR - 1e-6);
    expect(laid.places[0]![1]).toBeGreaterThanOrEqual(701);
    expect(laid.places[0]![1] + high * laid.grow, 'the row keeps its foot').toBeCloseTo(at.facts[0]![1] + high, 9);
  });

  it('a phone 320 wide over 1: neither one row at a larger size nor two rows under the picture have room, so the facts stand as at 1', () => {
    for (const f of [1.15, 1.3]) {
      const g = phone(320, f);
      const laid = factsAt(g);
      expect(laid.grow).toBe(1);
      expect(laid.rows).toBe(1);
      expect(laid.places).toEqual(g.xs.map((x, i) => [x, g.ys[i]]));
    }
  });

  it('Desktop and iPad: the facts go down by the heading\'s growth, and a row that holds them keeps its places from left to right', () => {
    for (const layout of ['desktop', 'ipad'] as const) {
      const at = STORM_PLACES[layout];
      const g = given(layout, 1.1);
      const laid = factsAt(g);
      expect(laid.places[0]![1]).toBeCloseTo(at.facts[0]![1] + g.drop, 9);
      expect(laid.places.map(([x]) => x)).toEqual(at.facts.map(([x]) => x));
    }
    const ipad = factsAt(given('ipad', 1.1));
    expect(ipad.places[2]![1] - ipad.places[0]![1]).toBeCloseTo((STORM_PLACES.ipad.facts[2]![1] - STORM_PLACES.ipad.facts[0]![1]) * 1.1, 9);
  });

  it('fewer facts: one or two stand in one row, three have the third under the first', () => {
    const two = factsAt(given('iphone', 1.3, 2));
    expect(two.places[0]![1]).toBe(two.places[1]![1]);
    const three = factsAt(given('iphone', 1.3, 3));
    expect(three.places[2]![0]).toBe(three.places[0]![0]);
    expect(three.places[2]![1]).toBeGreaterThan(three.places[0]![1]);
    expect(factsAt(given('iphone', 1.3, 0)).places).toEqual([]);
  });

  it('a room too narrow for two columns at f holds the facts under f, never under 1', () => {
    const g = given('iphone', 1.3, 4, 200);
    const laid = factsAt(g);
    expect(laid.grow).toBeLessThan(1.3);
    expect(laid.grow).toBeGreaterThanOrEqual(1);
    const narrow = factsAt(given('iphone', 1.3, 4, 60));
    expect(narrow.grow).toBe(1);
  });

  it('Short 320 high: facts that would pass the frame\'s foot at 1.3 are drawn smaller and end over it; at 375 high they keep 1.3', () => {
    const at = STORM_PLACES.iphone;
    const high = at.third + roleHigh('secondLine', 'iphone');
    const short = (H: number) => ({ layout: 'iphone' as const, f: 1.3, xs: [20, 170, 20, 170], ys: [150, 150, 212, 212], wide: facts(true).map((fact) => factWide(fact, 'iphone')), room: 320, tops: true, drop: 19.5, floor: H - 20 });
    const low = factsAt(short(320));
    expect(low.grow).toBeLessThan(1.3);
    expect(low.grow).toBeGreaterThan(1);
    expect(Math.max(...low.places.map(([, y]) => y)) + high * low.grow).toBeLessThanOrEqual(300 + 1e-9);
    expect(low.places[0]![1]).toBeCloseTo(169.5, 9);
    const tall = factsAt(short(375));
    expect(tall.grow).toBe(1.3);
    expect(Math.max(...tall.places.map(([, y]) => y)) + high * 1.3).toBeLessThanOrEqual(355);
  });

  it('the page hands the heading the text size and lays the facts by this rule', () => {
    const page = readFileSync(new URL('../src/ui/screens/storm.tsx', import.meta.url), 'utf8');
    expect(page).toMatch(/<Heading words=\{words\} layout=\{layout\} px=\{px\} grow=\{f\} \/>/);
    expect(page).toMatch(/const laid = factsAt\(/);
    expect(page).toMatch(/wide: facts\.map\(\(fact\) => factLine\(fact, layout\)\)/);
    expect(page).toMatch(/\.\.\.\(phone \? \{ ceiling: STORM_PHONE_ROOM\.footPx \} : \{\}\)/);
    expect(page).toMatch(/value=\{px\(laid\.value\)\} third=\{px\(laid\.third\)\}/);
  });
});
