// The Storm page on a phone too narrow to grow its facts: the value figures alone grow as far as the one row still
// closes (the lead's ruling of Dec 14, 2026, item 2: at 320 wide the labels and the third lines stay at 1).
// FOUND Dec 14, 2026, on 320 x 640 at 1.15 and 1.3: nothing of a fact grew.
import { describe, expect, it } from 'vitest';
import { FACT_CLEAR, factFigure, factLine, factRest, figuresAt, type StormFact } from '../src/ui/screens/group3/storm';

const FACTS: StormFact[] = [
  { id: 'moving', label: 'MOVING', texts: ['NE', '25 mph'], third: 'Toward Athens' },
  { id: 'gust', label: 'GUST', texts: ['70 mph'], third: undefined },
  { id: 'hail', label: 'HAIL', texts: ['1.00 in'], third: 'Quarter size' },
  { id: 'top', label: 'CLOUD TOP', texts: ['50,000 ft'], third: undefined },
];
/** The row as the phone 320 wide writes it: the reference places closed up to the width it has. */
const FIT = (320 - 40) / (393 - 40);
const LEFTS = [20, 134, 206, 304].map((x) => 20 + (x - 20) * FIT);
const REST = FACTS.map((fact) => factRest(fact, 'iphone'));
const FIGURE = FACTS.map((fact) => factFigure(fact, 'iphone'));
const END = Math.max(300, LEFTS[3]! + factLine(FACTS[3]!, 'iphone'));
const wideAt = (v: number): number[] => REST.map((r, i) => Math.max(r, FIGURE[i]! * v));
/** As far apart as the nearest two facts stand at 1, 8 px at most. */
const CLEAR = Math.min(FACT_CLEAR, ...LEFTS.slice(1).map((x, i) => x - LEFTS[i]! - wideAt(1)[i]!));

describe('the value figures alone, where one row holds the facts under the text size', () => {
  it('the row as 320 wide writes it: the facts do not meet, and the nearest two stand under 8 px apart or at it', () => {
    expect(CLEAR).toBeGreaterThanOrEqual(0);
    expect(CLEAR).toBeLessThanOrEqual(FACT_CLEAR);
    console.log(`320 wide at 1: lefts ${LEFTS.map((x) => x.toFixed(1)).join(' ')}; rest ${REST.map((x) => x.toFixed(1)).join(' ')}; figures ${FIGURE.map((x) => x.toFixed(1)).join(' ')}; end ${END.toFixed(1)}; clear ${CLEAR.toFixed(1)}; figures at 1.15 ${figuresAt({ lefts: LEFTS, rest: REST, figure: FIGURE, end: END, g: 1, f: 1.15 }).grow.toFixed(3)}, at 1.3 ${figuresAt({ lefts: LEFTS, rest: REST, figure: FIGURE, end: END, g: 1, f: 1.3 }).grow.toFixed(3)}`);
  });

  it('a fact is as wide as its widest line: the value, or the label or third line', () => {
    for (const fact of FACTS) expect(factLine(fact, 'iphone')).toBe(Math.max(factRest(fact, 'iphone'), factFigure(fact, 'iphone')));
    expect(factFigure(FACTS[1]!, 'iphone')).toBeGreaterThan(factRest(FACTS[1]!, 'iphone'));
    expect(factRest(FACTS[0]!, 'iphone')).toBeGreaterThan(factFigure(FACTS[0]!, 'iphone'));
  });

  for (const f of [1.15, 1.3]) {
    it(`at ${f} on 320 wide the figures grow, over 1 and never over ${f}, and the row closes`, () => {
      const laid = figuresAt({ lefts: LEFTS, rest: REST, figure: FIGURE, end: END, g: 1, f });
      expect(laid.grow).toBeGreaterThan(1);
      expect(laid.grow).toBeLessThanOrEqual(f);
      const wide = wideAt(laid.grow);
      expect(laid.lefts[0]).toBeGreaterThanOrEqual(LEFTS[0]! - 1e-6);
      for (let i = 0; i < 4; i += 1) {
        expect(laid.lefts[i]).toBeLessThanOrEqual(LEFTS[i]! + 1e-9);
        const next = i < 3 ? laid.lefts[i + 1]! - CLEAR : END;
        expect(laid.lefts[i]! + wide[i]!).toBeLessThanOrEqual(next + 1e-6);
      }
    });
  }

  it('they grow to the size the row closes at and no further: a step more does not close', () => {
    const laid = figuresAt({ lefts: LEFTS, rest: REST, figure: FIGURE, end: END, g: 1, f: 1.3 });
    if (laid.grow < 1.3) {
      const more = wideAt(laid.grow + 0.01).reduce((sum, w) => sum + w, 0) + 3 * CLEAR;
      expect(LEFTS[0]! + more).toBeGreaterThan(END);
    }
  });

  it('room enough: the figures stand at f and no fact leaves its place', () => {
    const laid = figuresAt({ lefts: [20, 134, 206, 304], rest: REST, figure: FIGURE, end: 500, g: 1, f: 1.3 });
    expect(laid.grow).toBe(1.3);
    expect(laid.lefts).toEqual([20, 134, 206, 304]);
  });

  it('at the text size 1, or a row that does not close as written, nothing moves and nothing grows', () => {
    expect(figuresAt({ lefts: LEFTS, rest: REST, figure: FIGURE, end: END, g: 1, f: 1 })).toEqual({ grow: 1, lefts: LEFTS });
    expect(figuresAt({ lefts: LEFTS, rest: REST, figure: FIGURE, end: 200, g: 1, f: 1.3 })).toEqual({ grow: 1, lefts: LEFTS });
    expect(figuresAt({ lefts: [], rest: [], figure: [], end: 300, g: 1, f: 1.3 })).toEqual({ grow: 1, lefts: [] });
    // Facts that meet at the held size: left as they are.
    expect(figuresAt({ lefts: [20, 60, 206, 304], rest: REST, figure: FIGURE, end: 500, g: 1, f: 1.3 })).toEqual({ grow: 1, lefts: [20, 60, 206, 304] });
  });

  it('a row held over 1 starts from its held size', () => {
    const laid = figuresAt({ lefts: [20, 134, 206, 304], rest: REST.map((r) => r * 1.1), figure: FIGURE, end: 393 - 20, g: 1.1, f: 1.3 });
    expect(laid.grow).toBeGreaterThanOrEqual(1.1);
    expect(laid.grow).toBeLessThanOrEqual(1.3);
  });
});
