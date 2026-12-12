// The frosted stage round the pane that changes size (kit/spec/MOTION.md, 10, The pane that changes size): "The
// frosted stage shows a soft blurred echo of the app's colours, moving as the app moves. A line of light runs round
// the pane's edge once per loop. Slow drifts of light across the frost." Each is a function of the frame's bars and
// of the app's own picture of that frame; nothing is kept between frames.
//
// Dec 12, 2026, the second form (the lead's rows of 2:13 PM MT: "frost, not a stretch: blur both ways and add the
// grain, until no level band can be followed out of the pane's horizon"). The first form laid the app's picture over
// the whole frame and blurred it, so the picture's level bands (sky, horizon, sea) ran out of the pane to both sides.
// Now the app's picture is read as a few cells of colour, each cell is a wide soft pool, and the pools stand on a
// wheel round the pane: a row of the picture is a spoke of the wheel, not a level line, the spokes are bent (the
// further out, the further turned) and the wheel turns slowly. Over it lies a grain that stands still, as a frosted
// pane's own.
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
 * The echo's picture: `cells` is the app's picture as `STAGE.echo.cells` cells of colour (red, green, blue, alpha a
 * cell, row by row), `bars` the film's bars. Each cell is a pool of its colour; a point of the stage takes the mix of
 * the pools by how near each stands (a bell `soft` of the frame's height wide). The pools stand on a wheel about the
 * frame's middle: a row of the picture is a spoke (the rows go once round, the first after the last), a cell's place
 * along its row is how far out it stands (`near` to `far` of the frame's height), a spoke is turned by `turnDeg` and
 * by `twistDeg` more for each frame's height out, and the wheel goes once round in `turnBars` bars. The mix (made as
 * light mixes, by `gamma`) is then
 * given `saturate` of its colour and `light` of its brightness. Red, green, blue, alpha a point, row by row,
 * `echoSize()` in size, opaque.
 */
export function frostField(cells: ArrayLike<number>, bars: number): Uint8ClampedArray {
  const { cells: grid, soft, near, far, turnDeg, twistDeg, turnBars, light, saturate, gamma } = STAGE.echo;
  const { width, height } = echoSize();
  const aspect = FILM_PAGE.width / FILM_PAGE.height;
  const count = grid.columns * grid.rows;
  const at = new Float64Array(count * 2);
  for (let j = 0; j < grid.rows; j += 1) {
    for (let i = 0; i < grid.columns; i += 1) {
      const reach = near + ((far - near) * (i + 0.5)) / grid.columns;
      const angle = ((turnDeg + twistDeg * reach) * Math.PI) / 180 + 2 * Math.PI * ((j + 0.5) / grid.rows + turnOf(bars, turnBars));
      const k = j * grid.columns + i;
      at[2 * k] = aspect / 2 + reach * Math.cos(angle);
      at[2 * k + 1] = 0.5 + reach * Math.sin(angle);
    }
  }
  // The pools are mixed as light is mixed (each byte to the power `gamma` first, the mix back): a bright band of
  // the picture is not lost among its dark neighbours.
  const lit = new Float64Array(count * 3);
  for (let k = 0; k < count; k += 1) for (let c = 0; c < 3; c += 1) lit[3 * k + c] = ((cells[4 * k + c] ?? 0) / 255) ** gamma;
  const out = new Uint8ClampedArray(width * height * 4);
  const fall = 1 / (2 * soft * soft);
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
        const w = Math.exp(-(dx * dx + dy * dy) * fall);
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
