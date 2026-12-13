// The frosted stage round the pane that changes size (kit/spec/MOTION.md, 10, The pane that changes size): "The
// frosted stage shows a soft blurred echo of the app's colours, moving as the app moves. A line of light runs round
// the pane's edge once per loop. Slow drifts of light across the frost." Each is a function of the frame's bars and
// of the app's own picture of that frame; nothing is kept between frames.
//
// Dec 12, 2026, the third form. The first laid the app's picture over the whole frame and blurred it: the picture's
// level bands (sky, horizon, sea) ran out of the pane to both sides as hard lines. The second stood the picture's
// colours on a wheel round the pane: no band, and no picture either; the frost was nearly one blue and the app's dusk
// rose did not reach the stage (the lead, 5:38 PM MT). Now the app's picture is read as a few cells of colour and
// each cell is a wide soft pool at its own place over the frame, so the stage is rose where the app is rose and navy
// where it is navy; a pool is much wider than it is high and still several rows high, so a band of the picture is a
// glow with no edge; and each row of pools is bent by a slow wave that travels, so no glow lies level and each rises
// and falls. Over it lies a grain that stands still, as a frosted pane's own.
import { FILM_PAGE, STAGE } from './settings';

const px = (n: number) => `${Math.round(n * 1000) / 1000}px`;
/** The share of a loop of `per` bars that `bars` has run, 0 to 1. */
const turnOf = (bars: number, per: number) => (((bars / per) % 1) + 1) % 1;

/** The size of the small picture the echo is drawn as: `STAGE.echo.width` px wide, in the film frame's shape. */
export function echoSize(): { width: number; height: number } {
  const width = STAGE.echo.width;
  return { width, height: Math.max(1, Math.round((width * FILM_PAGE.height) / FILM_PAGE.width)) };
}

/**
 * The app's picture as the echo's cells of colour: `picture` is the picture taken small (`width` by `height`, red,
 * green, blue, alpha a point, row by row). Each of `STAGE.echo.cells` cells is the mean of its part of the picture,
 * and a point counts in that mean by its colour (the gap between its strongest and weakest of red, green, blue, to
 * the power `weigh.colour`) and by its light (its strongest, to the power `weigh.light`): a thin band of dusk rose
 * among much dark sea is still the cell's colour, and a grey or a black point hardly counts (Dec 12, 2026: by the
 * plain mean the stage beside the phone was nearly all navy). Red, green, blue, alpha a cell, row by row.
 */
export function frostCells(picture: ArrayLike<number>, width: number, height: number): Uint8ClampedArray {
  const { cells: grid, weigh } = STAGE.echo;
  const out = new Uint8ClampedArray(grid.columns * grid.rows * 4);
  for (let j = 0; j < grid.rows; j += 1) {
    const top = Math.floor((j * height) / grid.rows);
    const bottom = Math.max(top + 1, Math.floor(((j + 1) * height) / grid.rows));
    for (let i = 0; i < grid.columns; i += 1) {
      const left = Math.floor((i * width) / grid.columns);
      const right = Math.max(left + 1, Math.floor(((i + 1) * width) / grid.columns));
      let red = 0;
      let green = 0;
      let blue = 0;
      let sum = 0;
      for (let y = top; y < bottom && y < height; y += 1) {
        for (let x = left; x < right && x < width; x += 1) {
          const o = (y * width + x) * 4;
          const r = picture[o] ?? 0;
          const g = picture[o + 1] ?? 0;
          const b = picture[o + 2] ?? 0;
          const most = Math.max(r, g, b);
          const w = ((most - Math.min(r, g, b)) / 255) ** weigh.colour * (most / 255) ** weigh.light + 1e-4;
          red += w * r;
          green += w * g;
          blue += w * b;
          sum += w;
        }
      }
      const k = (j * grid.columns + i) * 4;
      out[k] = sum > 0 ? Math.round(red / sum) : 0;
      out[k + 1] = sum > 0 ? Math.round(green / sum) : 0;
      out[k + 2] = sum > 0 ? Math.round(blue / sum) : 0;
      out[k + 3] = 255;
    }
  }
  return out;
}

/**
 * The echo's picture: `cells` is the app's picture as `STAGE.echo.cells` cells of colour (red, green, blue, alpha a
 * cell, row by row), `bars` the film's bars. Each cell is a pool of its colour at its own place over the frame (the
 * picture's left at the frame's left, its top at the frame's top); a point of the stage takes the mix of the pools by
 * how near each stands (a bell `softAcross` of the frame's height wide and `softDown` high). A row of pools does not
 * lie level: each pool is higher or lower by `rowBend` of the frame's height on a wave of `bendWaves` to the frame's width,
 * each row `rowLag` of a wave behind the row above, and the wave travels once in `bendBars` bars. The mix (made as
 * light mixes, by `gamma`) is then given `saturate` of its colour and `light` of its brightness. Red, green, blue,
 * alpha a point, row by row, `echoSize()` in size, opaque.
 */
export function frostField(cells: ArrayLike<number>, bars: number): Uint8ClampedArray {
  const { cells: grid, softAcross, softDown, rowBend, bendWaves, rowLag, bendBars, light, saturate, gamma } = STAGE.echo;
  const { width, height } = echoSize();
  const aspect = FILM_PAGE.width / FILM_PAGE.height;
  const count = grid.columns * grid.rows;
  const at = new Float64Array(count * 2);
  for (let j = 0; j < grid.rows; j += 1) {
    for (let i = 0; i < grid.columns; i += 1) {
      const across = (i + 0.5) / grid.columns;
      const k = j * grid.columns + i;
      at[2 * k] = across * aspect;
      at[2 * k + 1] = (j + 0.5) / grid.rows + rowBend * Math.sin(2 * Math.PI * (across * bendWaves + turnOf(bars, bendBars) + j * rowLag));
    }
  }
  // The pools are mixed as light is mixed (each byte to the power `gamma` first, the mix back): a bright band of
  // the picture is not lost among its dark neighbours.
  const lit = new Float64Array(count * 3);
  for (let k = 0; k < count; k += 1) for (let c = 0; c < 3; c += 1) lit[3 * k + c] = ((cells[4 * k + c] ?? 0) / 255) ** gamma;
  const out = new Uint8ClampedArray(width * height * 4);
  const fallAcross = 1 / (2 * softAcross * softAcross);
  const fallDown = 1 / (2 * softDown * softDown);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const u = ((x + 0.5) / width) * aspect;
      const v = (y + 0.5) / height;
      let red = 0;
      let green = 0;
      let blue = 0;
      let sum = 0;
      for (let k = 0; k < count; k += 1) {
        const dx = u - at[2 * k]!;
        const dy = v - at[2 * k + 1]!;
        const w = Math.exp(-(dx * dx * fallAcross + dy * dy * fallDown));
        red += w * lit[3 * k]!;
        green += w * lit[3 * k + 1]!;
        blue += w * lit[3 * k + 2]!;
        sum += w;
      }
      const share = sum > 0 ? 1 / sum : 0;
      red = 255 * (red * share) ** (1 / gamma);
      green = 255 * (green * share) ** (1 / gamma);
      blue = 255 * (blue * share) ** (1 / gamma);
      const grey = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
      const o = (y * width + x) * 4;
      out[o] = Math.round((grey + (red - grey) * saturate) * light);
      out[o + 1] = Math.round((grey + (green - grey) * saturate) * light);
      out[o + 2] = Math.round((grey + (blue - grey) * saturate) * light);
      out[o + 3] = 255;
    }
  }
  return out;
}

/**
 * The echo's style: the small picture laid over the whole frame, made smooth by the page as it is made large, shown at
 * `share` of its strength (1 on the stage; the frost's own share where the frost comes over the street). No blur of the
 * page's: the pools are soft as they are drawn.
 */
export function echoCss(share: number): string {
  const shown = Math.max(0, Math.min(1, STAGE.echo.strength * share));
  return `position:absolute;left:0;top:0;width:${px(FILM_PAGE.width)};height:${px(FILM_PAGE.height)};opacity:${shown.toFixed(4)};`;
}

/** A whole number from two whole numbers, the same on every machine: the grain's dice. 0 to 1, 1 not reached. */
function dice(x: number, y: number): number {
  let h = Math.imul(x + 1, 0x9e3779b1) ^ Math.imul(y + 1, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

/** The size of the grain's picture: one grain to `STAGE.grain.size` film px. */
export function grainSize(): { width: number; height: number } {
  return { width: Math.round(FILM_PAGE.width / STAGE.grain.size), height: Math.round(FILM_PAGE.height / STAGE.grain.size) };
}

/**
 * The grain of the frosted pane: each grain lighter or darker than the frost under it by the throw of its own dice,
 * at most `STAGE.grain.strength` of the way to white or to black. It is the pane's own, so it is the same on every
 * frame. Red, green, blue, alpha a grain, row by row, `grainSize()` in size.
 */
export function grainField(): Uint8ClampedArray {
  const { width, height } = grainSize();
  const out = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const throwOf = dice(x, y) * 2 - 1;
      const o = (y * width + x) * 4;
      const tone = throwOf > 0 ? 255 : 0;
      out[o] = tone;
      out[o + 1] = tone;
      out[o + 2] = tone;
      out[o + 3] = Math.round(Math.abs(throwOf) * STAGE.grain.strength * 255);
    }
  }
  return out;
}

/** The grain's style: over the whole frame, shown by the share the frost has. */
export function grainCss(share: number): string {
  return `position:absolute;left:0;top:0;width:${px(FILM_PAGE.width)};height:${px(FILM_PAGE.height)};opacity:${Math.max(0, Math.min(1, share)).toFixed(4)};`;
}

/**
 * The drift: one wide soft band of light crossing the frost from left to right once in `STAGE.drift.bars` bars, off
 * the frame at both ends of its way, so the loop has no jump.
 */
export function driftCss(bars: number): string {
  const { colour, strength, width, bars: per } = STAGE.drift;
  const at = (-width + turnOf(bars, per) * (1 + 2 * width)) * 100;
  const stop = (alpha: number, percent: number) => `rgba(${colour},${alpha}) ${percent.toFixed(3)}%`;
  return `background:linear-gradient(100deg,${stop(0, at - width * 100)},${stop(strength, at)},${stop(0, at + width * 100)});`;
}

/**
 * The line of light on the pane's edge: a ring as wide as `width` round the pane, its corner the pane's, and on it one
 * run of light, `STAGE.line.share` of the way round, that goes round once in `STAGE.line.bars` bars. `width` and
 * `strength` are the line's own unless given (its glow is the same run, wider and fainter, under a blur).
 */
export function lineCss(corner: number, bars: number, width: number = STAGE.line.width, strength: number = STAGE.line.strength): string {
  const { colour, share, bars: per } = STAGE.line;
  const from = 360 * turnOf(bars, per);
  const half = (360 * share) / 2;
  const run = `conic-gradient(from ${from.toFixed(3)}deg at 50% 50%,rgba(${colour},${strength}) 0deg,rgba(${colour},0) ${half}deg,rgba(${colour},0) ${360 - half}deg,rgba(${colour},${strength}) 360deg)`;
  const ring = 'linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0)';
  return `border-radius:${px(corner)};padding:${px(width)};background:${run};-webkit-mask:${ring};-webkit-mask-composite:xor;mask:${ring};mask-composite:exclude;`;
}
