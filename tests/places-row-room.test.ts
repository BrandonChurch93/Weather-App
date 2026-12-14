// Places: the two pieces of type that share a row of a cell keep their room at every text size (kit/spec/SCREENS.md
// R44, large text; R33, the cells). FOUND Dec 13, 2026, on a still of iPhone 393 x 852 under Partly cloudy: the
// condition and the high and low stood 21 px apart at the text size 1, touched at 1.15 and lay over one another at
// 1.3. Each row of the page's cells is set at one factor, the largest at which every cell's row holds both pieces
// (`cellGrow`); a left piece that has no room at the factor 1 either is cut with the mark of a cut line (`cellCut`).
import { describe, expect, it } from 'vitest';
import { copy } from '../src/ui/copy';
import { CELL_ROW_CLEAR, CELL_ROW_LEAST, cellCut, cellGrow, cellRows, highLowWide, type CellWords } from '../src/ui/screens/places';
import { TEXT_SIZE_FACTOR } from '../src/ui/type/settings';

const PHONE = 166;
const denver: CellWords = { name: 'Denver', temp: '64°', condition: copy.conditionWord.lightRain, high: '84°', low: '57°' };
const partly: CellWords = { name: 'Denver', temp: '80°', condition: copy.conditionWord.partlyCloudy, high: '82°', low: '57°' };
const FACTORS = [1, 1.05, 1.1, 1.15, 1.2, 1.25, 1.3];

describe('Places: a cell\'s rows hold their two pieces at every text size', () => {
  it('the high and low as the still has it: about 70 px on iPhone at the text size 1', () => {
    expect(highLowWide('82°', '57°', 'iphone')).toBeGreaterThan(64);
    expect(highLowWide('82°', '57°', 'iphone')).toBeLessThan(76);
  });

  it('the case as found: Partly cloudy on iPhone fits at 1 and not at 1.15 or 1.3, and its row is held under them', () => {
    const [left, right] = cellRows(partly, 'iphone').third;
    expect(left + right + CELL_ROW_CLEAR).toBeLessThanOrEqual(PHONE);
    for (const f of [1.15, 1.3]) {
      expect((left + right) * f + CELL_ROW_CLEAR, `at ${f}`).toBeGreaterThan(PHONE);
      const grow = cellGrow([{ words: partly, width: PHONE }], 'iphone', f).third;
      expect(grow).toBeLessThan(f);
      expect(grow).toBeGreaterThan(1);
      expect((left + right) * grow + CELL_ROW_CLEAR).toBeLessThanOrEqual(PHONE + 1e-9);
    }
  });

  it('a row held to its room is never cut: the factor fills the room, and its rounding is not a reason to cut (SEEN Dec 13, 2026)', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      for (const condition of Object.values(copy.conditionWord)) {
        for (const f of FACTORS) {
          for (const width of [140, 153.5, PHONE, 183.1, 192]) {
            const words: CellWords = { name: 'Denver', temp: '64°', condition, high: '82°', low: '57°' };
            const grow = cellGrow([{ words, width }], layout, f).third;
            const [left, right] = cellRows(words, layout).third;
            if (grow > 1 || (left + right) + CELL_ROW_LEAST <= width) expect(cellCut(left, right, width, grow), `${layout} ${condition} ${width} at ${f}`).toBeUndefined();
          }
        }
      }
    }
    expect(CELL_ROW_LEAST).toBeGreaterThan(0);
    expect(CELL_ROW_LEAST).toBeLessThan(CELL_ROW_CLEAR);
  });

  it('narrow phones at the text size 1: 360 px wide keeps Partly cloudy whole as main does, 320 px wide cuts it where it lay over the high and low', () => {
    const [left, right] = cellRows(partly, 'iphone').third;
    const at360 = (360 - 40 - 21) / 2;
    const at320 = (320 - 40 - 21) / 2;
    expect(left + right).toBeLessThan(at360);
    expect(cellCut(left, right, at360, 1)).toBeUndefined();
    expect(cellGrow([{ words: partly, width: at360 }], 'iphone', 1.3).third).toBe(1);
    expect(cellCut(left, right, at360, cellGrow([{ words: partly, width: at360 }], 'iphone', 1.3).third)).toBeUndefined();
    expect(left + right).toBeGreaterThan(at320);
    expect(cellCut(left, right, at320, 1)).toBeCloseTo(at320 - CELL_ROW_CLEAR - right, 9);
  });

  it('at the text size 1 no row is held, and a row that fits at f keeps f', () => {
    expect(cellGrow([{ words: partly, width: PHONE }, { words: denver, width: PHONE }], 'iphone', 1)).toEqual({ name: 1, third: 1 });
    expect(cellGrow([{ words: denver, width: PHONE }], 'iphone', 1.3).name).toBe(1.3);
    expect(cellGrow([{ words: denver, width: 187 }], 'desktop', 1.3)).toEqual({ name: 1.3, third: 1.3 });
  });

  it('one factor to a row for the whole page: the cell beside the long one is set alike', () => {
    const alone = cellGrow([{ words: denver, width: PHONE }], 'iphone', 1.3).third;
    const beside = cellGrow([{ words: denver, width: PHONE }, { words: partly, width: PHONE }], 'iphone', 1.3).third;
    expect(beside).toBe(cellGrow([{ words: partly, width: PHONE }], 'iphone', 1.3).third);
    expect(beside).toBeLessThanOrEqual(alone);
  });

  it('every condition word of the closed list, at every text size and on every layout\'s narrowest cell: both pieces stand, the clear room between them, or the left one is cut to it', () => {
    const cells = { desktop: 183.1, ipad: 153.5, iphone: PHONE } as const;
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      for (const condition of Object.values(copy.conditionWord)) {
        for (const [high, low] of [['84°', '57°'], ['102°', '-12°'], ['9°', '-3°']] as const) {
          for (const f of FACTORS) {
            const words: CellWords = { name: 'Denver', temp: '64°', condition, high, low };
            const grow = cellGrow([{ words, width: cells[layout] }], layout, f).third;
            const [left, right] = cellRows(words, layout).third;
            const cut = cellCut(left, right, cells[layout], grow);
            const taken = (cut ?? left * grow) + right * grow + (cut === undefined ? CELL_ROW_LEAST : CELL_ROW_CLEAR);
            expect(taken, `${layout} ${condition} ${high} ${low} at ${f}`).toBeLessThanOrEqual(cells[layout] + 1e-9);
            if (grow > 1) expect((left + right) * grow + CELL_ROW_CLEAR, `${layout} ${condition} held at ${f}`).toBeLessThanOrEqual(cells[layout] + 1e-9);
            expect(grow).toBeGreaterThanOrEqual(TEXT_SIZE_FACTOR.min);
            expect(grow).toBeLessThanOrEqual(f);
          }
        }
      }
    }
  });

  it('a long name beside its temperature: held under f first, and cut only where the factor 1 has no room for it', () => {
    const long: CellWords = { name: 'San Francisco', temp: '102°' };
    const [left, right] = cellRows(long, 'iphone').name;
    const grow = cellGrow([{ words: long, width: PHONE }], 'iphone', 1.3).name;
    const cut = cellCut(left, right, PHONE, grow);
    expect((cut ?? left * grow) + right * grow + CELL_ROW_CLEAR).toBeLessThanOrEqual(PHONE + 1e-9);
    const short: CellWords = { name: 'Nampa', temp: '83°' };
    const [a, b] = cellRows(short, 'iphone').name;
    expect(cellCut(a, b, PHONE, 1.3)).toBeUndefined();
    expect(cellGrow([{ words: short, width: PHONE }], 'iphone', 1.3).name).toBe(1.3);
  });

  it('a row with one piece alone is never held and never cut', () => {
    expect(cellGrow([{ words: { name: 'A place with a long name and no reading' }, width: PHONE }], 'iphone', 1.3)).toEqual({ name: 1.3, third: 1.3 });
    expect(cellCut(200, 0, PHONE, 1.3)).toBeUndefined();
  });
});
