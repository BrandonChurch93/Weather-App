// The arithmetic of a step's ground (src/app/ground.ts, `stopsOfFrame` and `groundOfStops`; the lead's rulings of
// Dec 8, 2026, 11:50 AM, 1:11 PM and 8:18 PM MT), on a made picture of known numbers and with no browser. The check
// on the built app (tests/layout-step.mjs) reads the canvas the page's own way, so it writes this arithmetic a second
// time; this file is the one that does not copy it: every number here is worked by hand from the made picture.
//   - The frame is asked for once, down to the foot given, into 9 places by 8 rows. A place is then the browser's own
//     reduction of its ninth by eighth of the frame; that reduction is the browser's and is not made here.
//   - A stop is the middle value of its row's nine places, and then of the three rows about it.
//   - So a shape that crosses fewer than half the places of a row is not in the ground, and a shape that crosses ONE
//     row whole is not in it either. A shape that crosses two rows whole is.
//   - A stop within one stop's reach of a block of type is brought down to the block's limit, in its own colour, at
//     the limit or just under and never over; a stop no block stands by is the frame's own; the last stop answers for
//     every block under it.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { STEP_PLACES, STEP_ROWS, groundOfStops, stopsOfFrame, type GroundStop } from '../src/app/ground';

/** The made picture: a row's own colour, row by row, rising down the frame. Row r is (10 r + 10, 10 r + 20, 10 r + 30). */
const ROW = (row: number): Rgb => [10 * row + 10, 10 * row + 20, 10 * row + 30];
type Rgb = [number, number, number];
type Picture = Rgb[][];
/** A shape's colour, far from every row's own. */
const SHAPE: Rgb = [250, 240, 230];
const picture = (): Picture => Array.from({ length: STEP_ROWS }, (_, row) => Array.from({ length: STEP_PLACES }, () => ROW(row)));

/** A page that hands the made picture as the small copy of whatever is drawn into it, and writes down what it was asked. */
function page(made: Picture | null) {
  const asked: unknown[][] = [];
  const data = new Uint8ClampedArray(4 * STEP_PLACES * STEP_ROWS);
  made?.forEach((row, r) => row.forEach((rgb, place) => data.set([...rgb, 255], 4 * (r * STEP_PLACES + place))));
  const small = {
    width: 0,
    height: 0,
    getContext: (kind: string) => (made === null ? null : {
      drawImage: (...args: unknown[]) => { asked.push(['drawImage', kind, small.width, small.height, ...args.slice(1)]); },
      getImageData: (...args: unknown[]) => { asked.push(['getImageData', ...args]); return { data }; },
    }),
  };
  vi.stubGlobal('document', { createElement: (name: string) => { asked.push(['createElement', name]); return small; } });
  return asked;
}
const CANVAS = { width: 1800, height: 1600 } as HTMLCanvasElement;
const stopsOn = (made: Picture, foot = 1): GroundStop[] => { page(made); return stopsOfFrame(CANVAS, foot)!; };

afterEach(() => vi.unstubAllGlobals());

describe('the frame drawn last, read as the stops of a ground', () => {
  it('the frame is asked for once, whole across and down to the foot, into 9 places by 8 rows', () => {
    const asked = page(picture());
    stopsOfFrame(CANVAS, 0.5);
    expect(asked).toEqual([
      ['createElement', 'canvas'],
      ['drawImage', '2d', 9, 8, 0, 0, 1800, 800, 0, 0, 9, 8],
      ['getImageData', 0, 0, 9, 8],
    ]);
  });

  it('on a frame whose rows are each one colour, every stop is its row\'s own colour, at the middle of its row', () => {
    const stops = stopsOn(picture());
    expect(stops.map((stop) => stop.rgb)).toEqual(Array.from({ length: 8 }, (_, row) => ROW(row)));
    expect(stops.map((stop) => stop.at)).toEqual([0.0625, 0.1875, 0.3125, 0.4375, 0.5625, 0.6875, 0.8125, 0.9375]);
  });

  it('the rows stand at their shares of the height read: down to a foot at half the frame, half as far', () => {
    expect(stopsOn(picture(), 0.5).map((stop) => stop.at)).toEqual([0.03125, 0.09375, 0.15625, 0.21875, 0.28125, 0.34375, 0.40625, 0.46875]);
  });

  it('a shape on four of a row\'s nine places is not in the ground; the row keeps its own colour', () => {
    const made = picture();
    for (const place of [2, 3, 4, 5]) made[3]![place] = SHAPE;
    expect(stopsOn(made).map((stop) => stop.rgb)).toEqual(Array.from({ length: 8 }, (_, row) => ROW(row)));
  });

  it('a shape that crosses ONE row whole is not in the ground: the stop takes the middle of the three rows about it', () => {
    const made = picture();
    made[3] = made[3]!.map(() => SHAPE);
    const stops = stopsOn(made).map((stop) => stop.rgb);
    // Rows 2, 3, 4 hold (30 40 50), (250 240 230), (50 60 70). Row 2's three are 20, 30, 250: its own. Row 3's are 30, 250, 50: the row under it. Row 4's are 250, 50, 60: the row under it.
    expect(stops).toEqual([ROW(0), ROW(1), ROW(2), ROW(4), ROW(5), ROW(5), ROW(6), ROW(7)]);
    expect(stops.flat()).not.toContain(250);
  });

  it('a shape that crosses two rows whole is in the ground, on both', () => {
    const made = picture();
    made[3] = made[3]!.map(() => SHAPE);
    made[4] = made[4]!.map(() => SHAPE);
    const stops = stopsOn(made).map((stop) => stop.rgb);
    // Rows 2 to 6 hold 30, 250, 250, 60, 70 in red. Row 3's three are 30, 250, 250 and row 4's 250, 250, 60: the shape. Row 2's are 20, 30, 250: its own. Row 5's are 250, 60, 70: the row under it.
    expect(stops).toEqual([ROW(0), ROW(1), ROW(2), SHAPE, SHAPE, ROW(6), ROW(6), ROW(7)]);
  });

  it('the middle is taken a channel at a time: five places of one colour and four of another give the five\'s', () => {
    const made = picture();
    const five: Rgb = [200, 10, 90], four: Rgb = [10, 200, 90];
    made[0] = made[0]!.map((_, place) => (place < 5 ? five : four));
    made[1] = [...made[0]!];
    expect(stopsOn(made)[0]!.rgb).toEqual([200, 10, 90]);
  });

  it('the top row and the foot row count themselves twice, having one neighbour', () => {
    const made = picture();
    const black: Rgb = [0, 0, 0];
    made[0] = made[0]!.map(() => SHAPE);
    made[7] = made[7]!.map(() => black);
    const stops = stopsOn(made).map((stop) => stop.rgb);
    // Row 0's three are 250, 250, 20: itself. Row 7's are 70, 0, 0: itself.
    expect(stops[0]).toEqual([250, 240, 230]);
    expect(stops[7]).toEqual([0, 0, 0]);
  });

  it('where the canvas cannot be read there are no stops', () => {
    page(null);
    expect(stopsOfFrame(CANVAS, 1)).toBeNull();
    vi.stubGlobal('document', { createElement: () => { throw new Error('no canvas'); } });
    expect(stopsOfFrame(CANVAS, 1)).toBeNull();
  });
});

/** The relative luminance of a colour in bytes, by the standard's own sum (written here from the standard, not from the file read). */
const lightOf = (rgb: number[]): number => {
  const [r, g, b] = rgb.map((byte) => { const c = byte / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const stopsIn = (ground: string): { rgb: number[]; share: number }[] =>
  [...ground.matchAll(/rgb\((\d+), (\d+), (\d+)\) ([\d.]+)%/g)].map((found) => ({ rgb: [Number(found[1]), Number(found[2]), Number(found[3])], share: Number(found[4]) }));

describe('the stops as a ground under the type of the layout arrived at', () => {
  // A pale frame: every row (200, 210, 220), relative luminance 0.63, over every limit of the type's ink.
  const PALE: GroundStop[] = Array.from({ length: 8 }, (_, row) => ({ rgb: [200, 210, 220], at: (row + 0.5) / 8 }));
  const HIGH = 800;

  it('with no block of type the ground is the frame\'s own colours, one stop a row, down the frame', () => {
    const made = picture();
    page(made);
    const ground = groundOfStops(stopsOfFrame(CANVAS, 1)!, [], HIGH);
    expect(ground.startsWith('linear-gradient(rgb(10, 20, 30) 6.25%, rgb(20, 30, 40) 18.75%, ')).toBe(true);
    expect(ground.endsWith('rgb(80, 90, 100) 93.75%)')).toBe(true);
    expect(stopsIn(ground).map((stop) => stop.rgb)).toEqual(Array.from({ length: 8 }, (_, row) => ROW(row)));
  });

  it('a stop within one stop\'s reach of a block is brought down to the block\'s limit, at it or just under, in its own colour; the others are the frame\'s', () => {
    // A block on rows 300 to 340 of 800 px: shares 0.375 to 0.425. One stop's reach is 0.125, so the stops from 0.25 to 0.55 are by it: rows 2 (0.3125) and 3 (0.4375).
    const stops = stopsIn(groundOfStops(PALE, [{ rect: { y: 300, height: 40 }, limit: 0.183 }], HIGH));
    expect(stops).toHaveLength(8);
    stops.forEach((stop, row) => {
      if (row !== 2 && row !== 3) {
        expect(stop.rgb, `row ${row}`).toEqual([200, 210, 220]);
      } else {
        expect(lightOf(stop.rgb), `row ${row}`).toBeLessThanOrEqual(0.183);
        expect(lightOf(stop.rgb), `row ${row}`).toBeGreaterThan(0.183 * 0.96);
        // Its own colour: red under green under blue, as on the frame.
        expect(stop.rgb[0]!).toBeLessThan(stop.rgb[1]!);
        expect(stop.rgb[1]!).toBeLessThan(stop.rgb[2]!);
      }
    });
  });

  it('of two blocks by one stop the lower limit holds', () => {
    const stops = stopsIn(groundOfStops(PALE, [{ rect: { y: 300, height: 40 }, limit: 0.183 }, { rect: { y: 320, height: 20 }, limit: 0.099 }], HIGH));
    expect(lightOf(stops[3]!.rgb)).toBeLessThanOrEqual(0.099);
    expect(lightOf(stops[3]!.rgb)).toBeGreaterThan(0.099 * 0.96);
  });

  it('the last stop answers for every block under it, however far', () => {
    // The stops end at the horizon, half way down; a block stands at the frame's foot, far past one stop's reach.
    const half: GroundStop[] = PALE.map((stop) => ({ ...stop, at: stop.at / 2 }));
    const stops = stopsIn(groundOfStops(half, [{ rect: { y: 760, height: 20 }, limit: 0.183 }], HIGH));
    expect(lightOf(stops[7]!.rgb)).toBeLessThanOrEqual(0.183);
    expect(lightOf(stops[7]!.rgb)).toBeGreaterThan(0.183 * 0.96);
    expect(stops.slice(0, 7).map((stop) => stop.rgb)).toEqual(Array.from({ length: 7 }, () => [200, 210, 220]));
  });

  it('a stop already under the limit is not touched: down, never up', () => {
    const dark: GroundStop[] = PALE.map((stop) => ({ ...stop, rgb: [20, 30, 60] }));
    expect(stopsIn(groundOfStops(dark, [{ rect: { y: 0, height: 800 }, limit: 0.183 }], HIGH)).map((stop) => stop.rgb)).toEqual(Array.from({ length: 8 }, () => [20, 30, 60]));
  });
});
