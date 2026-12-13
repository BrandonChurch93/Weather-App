// The frosted stage round the pane that changes size (kit/spec/MOTION.md, 10): an echo of the app's colours that
// moves as the app moves, a line of light round the pane's edge once per loop, slow drifts of light across the frost.
// Dec 12, 2026, SEEN in Preview 12: the stage was one still dark picture for about 12 s of the film. The second form
// (the lead's rows of 2:13 PM MT, Dec 12): frost and not the picture stretched, a grain, a line seen in a still.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as settings from '../src/film/settings';
import { driftCss, echoCss, echoSize, frostCells, frostField, grainCss, grainField, grainSize, lineCss } from '../src/film/stage';

const main = readFileSync('src/film/main.ts', 'utf8');
const layer = readFileSync('src/film/layer.ts', 'utf8');
const { columns, rows } = settings.STAGE.echo.cells;

/** A picture of level bands, as the app's is: each row of cells one colour. */
const banded = (): number[] => {
  const tones = [[10, 20, 60], [20, 40, 110], [60, 70, 150], [230, 120, 130], [250, 170, 120], [40, 50, 100], [14, 24, 70], [8, 16, 50], [4, 10, 36]];
  const out: number[] = [];
  for (let j = 0; j < rows; j += 1) for (let i = 0; i < columns; i += 1) out.push(...tones[j % tones.length]!, 255);
  return out;
};
const flat = (red: number, green: number, blue: number): number[] => Array.from({ length: columns * rows }, () => [red, green, blue, 255]).flat();
const pixel = (field: Uint8ClampedArray, x: number, y: number) => {
  const o = (y * echoSize().width + x) * 4;
  return [field[o]!, field[o + 1]!, field[o + 2]!];
};

describe('film stage: the echo of the app in the frost', () => {
  it('is the film frame in shape and small', () => {
    const { width, height } = echoSize();
    expect(width).toBe(settings.STAGE.echo.width);
    expect(width / height).toBeCloseTo(settings.FILM_PAGE.width / settings.FILM_PAGE.height, 1);
    expect(width).toBeLessThanOrEqual(128);
    expect(frostField(banded(), 0)).toHaveLength(width * height * 4);
  });

  it('is the same picture for the same cells and bars, and opaque', () => {
    const one = frostField(banded(), 3.5);
    expect(Array.from(frostField(banded(), 3.5))).toEqual(Array.from(one));
    for (let o = 3; o < one.length; o += 4) expect(one[o]).toBe(255);
  });

  it('carries the app\u2019s colours: one colour in, that colour out at the echo\u2019s own light, everywhere', () => {
    const { light } = settings.STAGE.echo;
    const field = frostField(flat(100, 100, 100), 1);
    const { width, height } = echoSize();
    for (const [x, y] of [[0, 0], [width - 1, 0], [0, height - 1], [width - 1, height - 1], [width >> 1, height >> 1]] as const) {
      expect(pixel(field, x, y)).toEqual([Math.round(100 * light), Math.round(100 * light), Math.round(100 * light)]);
    }
    expect(pixel(frostField(flat(20, 40, 200), 1), 3, 3)[2]).toBeGreaterThan(pixel(frostField(flat(20, 40, 200), 1), 3, 3)[0]);
  });

  it('moves as the app moves: other cells, another picture', () => {
    const other = banded();
    other[4 * columns] = 255;
    expect(Array.from(frostField(other, 2))).not.toEqual(Array.from(frostField(banded(), 2)));
  });

  it('follows the app\u2019s colours by height: rose where the picture is rose, navy above it', () => {
    // The picture's rows 3 and 4 of 9 are rose; its top rows are navy. So is the stage, at both sides of the frame.
    const { width, height } = echoSize();
    const field = frostField(banded(), 0);
    for (const x of [2, width - 3]) {
      let rosiest = 0;
      for (let y = 0; y < height; y += 1) if (pixel(field, x, y)[0] - pixel(field, x, y)[2] > pixel(field, x, rosiest)[0] - pixel(field, x, rosiest)[2]) rosiest = y;
      expect(rosiest / height).toBeGreaterThan(0.25);
      expect(rosiest / height).toBeLessThan(0.7);
      expect(pixel(field, x, rosiest)[0]).toBeGreaterThan(pixel(field, x, rosiest)[2]);
      const top = pixel(field, x, 1);
      expect(top[2]).toBeGreaterThan(top[0] * 1.5);
      const foot = pixel(field, x, height - 2);
      expect(foot[2]).toBeGreaterThan(foot[0] * 1.5);
    }
  });

  it('reads the picture as cells by colour and light: a thin band of rose among dark sea is its cell\u2019s colour', () => {
    const { width, height } = settings.STAGE.echo.take;
    expect(height % rows).toBe(0);
    expect(width % columns).toBe(0);
    const high = height / rows;
    // Every row of the picture dark navy, but one row of rose in the fifth cell down; a white point and a black one beside it.
    const picture: number[] = [];
    const roseRow = 4 * high + 1;
    for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) picture.push(...(y === roseRow ? [230, 120, 130] : [8, 16, 50]), 255);
    const cells = frostCells(picture, width, height);
    expect(cells.length).toBe(columns * rows * 4);
    for (let i = 0; i < columns; i += 1) {
      const k = (4 * columns + i) * 4;
      // One row in `high` is rose: a plain mean would leave the cell navy (blue over red); here the rose holds it.
      expect(cells[k]!).toBeGreaterThan(cells[k + 2]! * 1.3);
      expect(cells[k]!).toBeGreaterThan(180);
      const above = (3 * columns + i) * 4;
      expect([cells[above]!, cells[above + 1]!, cells[above + 2]!, cells[above + 3]!]).toEqual([8, 16, 50, 255]);
    }
    // A grey or a white point hardly counts beside a point of colour: white type on the sky does not pale the stage.
    const typed = picture.slice();
    for (let x = 0; x < width / columns; x += 2) { typed[4 * x] = 255; typed[4 * x + 1] = 255; typed[4 * x + 2] = 255; }
    const withType = frostCells(typed, width, height);
    expect(withType[2]!).toBeGreaterThan(withType[0]! * 2);
    // A flat picture is its own colour in every cell, and a picture of no light at all is black, not a fault.
    const flatPicture = Array.from({ length: width * height }, () => [20, 40, 110, 255]).flat();
    expect(Array.from(frostCells(flatPicture, width, height))).toEqual(flat(20, 40, 110));
    expect(Array.from(frostCells(new Array(width * height * 4).fill(0), width, height))).toEqual(flat(0, 0, 0));
    expect(settings.STAGE.echo.weigh.light).toBeGreaterThanOrEqual(1);
    expect(settings.STAGE.echo.weigh.colour).toBeGreaterThanOrEqual(1);
  });

  it('is frost and not the picture stretched: no glow lies level, and none has an edge', () => {
    const { width, height } = echoSize();
    const field = frostField(banded(), 0);
    const light = (x: number, y: number) => pixel(field, x, y).reduce((sum, one) => sum + one, 0);
    let low = Infinity;
    let high = -Infinity;
    for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) { low = Math.min(low, light(x, y)); high = Math.max(high, light(x, y)); }
    expect(high - low).toBeGreaterThan(150);
    // The brightest height of each column: across the frame it rises and falls by a twentieth of the height or more.
    const brightest: number[] = [];
    for (let x = 0; x < width; x += 1) {
      let best = 0;
      for (let y = 0; y < height; y += 1) if (light(x, y) > light(x, best)) best = y;
      brightest.push(best / height);
    }
    expect(Math.max(...brightest) - Math.min(...brightest)).toBeGreaterThanOrEqual(0.05);
    // No edge: from one row of the small picture to the next the light changes by under a sixth of all the change there is.
    for (let y = 1; y < height; y += 1) for (let x = 0; x < width; x += 1) expect(Math.abs(light(x, y) - light(x, y - 1))).toBeLessThan((high - low) / 6);
    expect(settings.STAGE.echo.softDown).toBeGreaterThanOrEqual(0.1);
    expect(settings.STAGE.echo.softAcross).toBeGreaterThan(settings.STAGE.echo.softDown);
  });

  it('drifts slowly: the wave travels once in its bars, the same one wave later, and a glow rises or falls in 4 s', () => {
    const { bendBars, rowBend } = settings.STAGE.echo;
    const { width, height } = echoSize();
    expect(bendBars).toBeGreaterThanOrEqual(4);
    expect(Array.from(frostField(banded(), 2.25 + bendBars))).toEqual(Array.from(frostField(banded(), 2.25)));
    const brightestAt = (bars: number, x: number) => {
      const field = frostField(banded(), bars);
      let best = 0;
      const light = (y: number) => pixel(field, x, y).reduce((sum, one) => sum + one, 0);
      for (let y = 0; y < height; y += 1) if (light(y) > light(best)) best = y;
      return best / height;
    };
    // 4 s are 240 frames, 240 / 137 bars. At the frame's left edge the glow's height changes by a 20th of the frame or more.
    const barsIn4s = 240 / 137;
    let moved = 0;
    for (const from of [0, 1, 2, 3]) moved = Math.max(moved, Math.abs(brightestAt(from + barsIn4s, 2) - brightestAt(from, 2)));
    expect(moved).toBeGreaterThanOrEqual(0.05);
    expect(rowBend).toBeGreaterThanOrEqual(0.05);
    expect(rowBend).toBeLessThanOrEqual(0.15);
    expect(width).toBeGreaterThan(0);
  });

  it('lies over the whole frame with no blur of the page\u2019s, by the share the frost has', () => {
    const css = echoCss(1);
    expect(css).toContain(`left:0;top:0;width:${settings.FILM_PAGE.width}px;height:${settings.FILM_PAGE.height}px;`);
    expect(css).not.toContain('blur(');
    expect(css).toContain(`opacity:${settings.STAGE.echo.strength.toFixed(4)};`);
    expect(echoCss(0.5)).toContain(`opacity:${(settings.STAGE.echo.strength * 0.5).toFixed(4)};`);
    expect(echoCss(0)).toContain('opacity:0.0000;');
    expect(echoCss(9)).toContain('opacity:1.0000;');
  });

  it('is read from the app\u2019s own picture of the frame, after the app is drawn and before the layer', () => {
    expect(main).toContain('smallPen.drawImage(from, 0, 0, take.width, take.height);');
    expect(main).toContain('field.data.set(frostField(frostCells(smallPen.getImageData(0, 0, take.width, take.height).data, take.width, take.height), bars));');
    const shown = main.indexOf('await showApp(state, n);');
    const drawn = main.indexOf('layer.draw(state, pictures, frosted ? { echo: takeEcho(motionBars(n)), grain: takeGrain(), bars: motionBars(n), pane: paneShown } : undefined);');
    expect(shown).toBeGreaterThan(0);
    expect(drawn).toBeGreaterThan(shown);
    // Under the phone and everything else of the layer: laid right after the frost.
    expect(layer.indexOf("'stage-echo'")).toBeGreaterThan(layer.indexOf("'frost-over-street'"));
    expect(layer.indexOf("'stage-echo'")).toBeLessThan(layer.indexOf("'violet-glow'"));
  });
});

describe('film stage: the grain of the frosted pane', () => {
  it('is one grain to its size in film px, the same every time it is made', () => {
    const { width, height } = grainSize();
    expect(width).toBe(settings.FILM_PAGE.width / settings.STAGE.grain.size);
    expect(height).toBe(settings.FILM_PAGE.height / settings.STAGE.grain.size);
    const one = grainField();
    expect(one).toHaveLength(width * height * 4);
    expect(Array.from(grainField().subarray(0, 4000))).toEqual(Array.from(one.subarray(0, 4000)));
  });

  it('is light and dark grains in near equal number, none over its strength, and no row or column the same as the next', () => {
    const { width, height } = grainSize();
    const one = grainField();
    let lighter = 0;
    let most = 0;
    let sum = 0;
    for (let o = 0; o < one.length; o += 4) {
      expect(one[o] === 0 || one[o] === 255).toBe(true);
      if (one[o] === 255) lighter += 1;
      most = Math.max(most, one[o + 3]!);
      sum += one[o + 3]!;
    }
    const count = width * height;
    expect(lighter / count).toBeGreaterThan(0.49);
    expect(lighter / count).toBeLessThan(0.51);
    expect(most).toBeLessThanOrEqual(Math.round(settings.STAGE.grain.strength * 255));
    expect(sum / count / 255).toBeCloseTo(settings.STAGE.grain.strength / 2, 2);
    const row = (y: number) => Array.from(one.subarray(y * width * 4, (y + 1) * width * 4)).join(',');
    expect(row(0)).not.toBe(row(1));
    expect(row(10)).not.toBe(row(11));
  });

  it('stands still over the echo and the band, by the share the frost has', () => {
    expect(grainCss(1)).toContain('opacity:1.0000;');
    expect(grainCss(0.25)).toContain('opacity:0.2500;');
    expect(main).toContain('if (grain) return grain;');
    expect(layer.indexOf("'stage-grain'")).toBeGreaterThan(layer.indexOf("'stage-drift'"));
    expect(layer.indexOf("'stage-grain'")).toBeLessThan(layer.indexOf("'violet-glow'"));
  });
});

describe('film stage: the drift of light across the frost', () => {
  const middle = (css: string) => Number(/rgba\([^)]*,0\.\d+\) (-?[\d.]+)%/.exec(css)![1]);

  it('crosses from left to right once in its bars and is off the frame at both ends', () => {
    const { bars, width } = settings.STAGE.drift;
    expect(middle(driftCss(0))).toBeCloseTo(-width * 100, 3);
    expect(middle(driftCss(bars / 2))).toBeCloseTo(50, 3);
    expect(middle(driftCss(bars * 0.999999))).toBeCloseTo((1 + width) * 100, 1);
    expect(middle(driftCss(bars / 4))).toBeLessThan(middle(driftCss(bars / 2)));
  });

  it('is the same one loop later', () => {
    expect(driftCss(3.25)).toBe(driftCss(3.25 + settings.STAGE.drift.bars));
  });

  it('is seen to move in 2 s and stays soft: a tenth of the frame or more in 2 s, never over a fifth of white', () => {
    const { bars, width, strength } = settings.STAGE.drift;
    const barsIn2s = (2 * 60) / 137;
    expect((middle(driftCss(1 + barsIn2s)) - middle(driftCss(1))) / 100).toBeGreaterThanOrEqual(0.1);
    expect((1 + 2 * width) * (barsIn2s / bars)).toBeGreaterThanOrEqual(0.1);
    expect(strength).toBeLessThanOrEqual(0.2);
    expect(strength).toBeGreaterThanOrEqual(0.1);
  });
});

describe('film stage: the line of light round the pane', () => {
  const from = (css: string) => Number(/from ([\d.]+)deg/.exec(css)![1]);

  it('goes once round in its bars', () => {
    const { bars } = settings.STAGE.line;
    expect(from(lineCss(20, 0))).toBe(0);
    expect(from(lineCss(20, bars / 4))).toBeCloseTo(90, 6);
    expect(from(lineCss(20, bars / 2))).toBeCloseTo(180, 6);
    expect(from(lineCss(20, bars + bars / 4))).toBeCloseTo(90, 6);
  });

  it('is a ring with the pane\u2019s corner, as wide as the line and no wider', () => {
    const css = lineCss(23.5, 1);
    expect(css).toContain('border-radius:23.5px;');
    expect(css).toContain(`padding:${settings.STAGE.line.width}px;`);
    expect(css).toContain('mask-composite:exclude;');
  });

  it('is two px or more in a picture 960 wide, with a glow of the same run under it, wider and fainter', () => {
    const { width, glow, strength } = settings.STAGE.line;
    expect(width * (960 / settings.FILM_PAGE.width)).toBeGreaterThanOrEqual(2);
    expect(glow.width).toBeGreaterThan(width);
    expect(glow.strength).toBeLessThan(strength);
    const css = lineCss(30, 2, glow.width, glow.strength);
    expect(css).toContain(`padding:${glow.width}px;`);
    expect(from(css)).toBe(from(lineCss(30, 2)));
    expect(layer.indexOf("'stage-line-glow'")).toBeLessThan(layer.indexOf("lineCss(layer.stage.corner, stage.bars), 'stage-line')"));
  });

  it('is drawn only on the stage, over the pane', () => {
    expect(layer).toContain("box(over, stage.pane, lineCss(layer.stage.corner, stage.bars), 'stage-line');");
    expect(layer).toContain('if (layer.stage && stage && stage.pane) {');
  });
});
