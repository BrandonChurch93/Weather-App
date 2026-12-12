// The street on the film page: the plate (and the bow over it) on one canvas
// under the app, and what lies on the phone's glass (the screen's light, the
// drops, the light sliding on the wet glass) over it. Drawn whole from
// `streetFrame`'s answer; nothing is kept between frames but the loaded plate.

import { FILM_PAGE } from '../settings';
import { plateMeans, type PlateMeans } from '../phone/solid';
import { airAt } from './air';
import type { StreetFrame, StreetPoolRing, StreetRect } from './index';
import { BOW, DROPS, GROUND_RINGS, POOLS, SCREEN_LIGHT, SHEEN, SKY, STREET, STREET_AIR, SUNBREAK } from './settings';

const found = import.meta.glob('../../../assets-src/street/*.png', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

let plate: HTMLImageElement | null = null;
let plateFile: string | null = null;
/** The size the plate is read at for its light: the frame's shape, 96 by 54. */
const PLATE_READ = { width: 96, height: 54 } as const;
let platePixels: Uint8ClampedArray | null = null;

/** The plate's sky as a picture of its own size: white where the sky is, clear elsewhere. The bow is laid through it. */
let plateSky: HTMLCanvasElement | null = null;
/** The plate's own pixels where its ground is wet, at the plate's own size: alpha is the wetness (GROUND_RINGS.wet). The splashes are made of it. */
let plateWet: HTMLCanvasElement | null = null;
/** The plate's standing water at the plate's own size (POOLS): `soft` 0 to 255 with a faded edge, `list` every pool pixel's number in rows. */
let platePools: { soft: Uint8Array; list: Uint32Array } | null = null;
/** How wet the plate's ground is, 0 to 255 a plate pixel (wetOf): a drop is seen to land only on the brightest wet stone. */
let plateWetness: Uint8Array | null = null;

/** The plate's own pixels, small (STREET_AIR.lightRead of its size): the light behind a streak of rain. */
let plateSmall: { data: Uint8ClampedArray; width: number; height: number } | null = null;

/**
 * One streak's light, summed into a picture's pixels (three numbers a pixel: red, green, blue, in steps of 255):
 * what a stroke of that colour at that `alpha` adds to every pixel it covers, by the share of the pixel it covers
 * (butt ends, its width across), to the nearest whole step, as the canvas adds a stroke. Light added is light
 * added in any order and the canvas cuts the whole at white pixel by pixel, so the sum laid once is the strokes
 * laid one by one. A piece that falls off the picture is lost, as a stroke off the canvas is.
 */
export const sumStreak = (
  sum: Float32Array,
  wide: number,
  high: number,
  margin: number,
  streak: { x: number; y: number; tailX: number; tailY: number; width: number },
  colour: readonly [number, number, number],
  alpha: number,
): void => {
  const dx = streak.x - streak.tailX;
  const dy = streak.y - streak.tailY;
  const long = Math.hypot(dx, dy);
  if (long <= 0 || streak.width <= 0) return;
  // Along its longer side, line by line (rows for a steep streak, columns for a flat one); across, by its cover.
  const steep = Math.abs(dy) >= Math.abs(dx);
  const run = steep ? dy : dx;
  const from = (steep ? streak.tailY : streak.tailX) + margin;
  const to = from + run;
  const low = Math.min(from, to);
  const top = Math.max(from, to);
  const crossAt = (steep ? streak.tailX : streak.tailY) + margin;
  const slope = (steep ? dx : dy) / run;
  const across = (streak.width * long) / Math.abs(run);
  const lines = steep ? high : wide;
  const places = steep ? wide : high;
  const red = colour[0] * alpha;
  const green = colour[1] * alpha;
  const blue = colour[2] * alpha;
  for (let line = Math.max(0, Math.floor(low)); line < Math.min(lines, Math.ceil(top)); line += 1) {
    const share = Math.min(top, line + 1) - Math.max(low, line);
    if (share <= 0) continue;
    const middle = (Math.max(low, line) + Math.min(top, line + 1)) / 2;
    const centre = crossAt + (middle - from) * slope;
    const left = centre - across / 2;
    const right = centre + across / 2;
    for (let place = Math.max(0, Math.floor(left)); place < Math.min(places, Math.ceil(right)); place += 1) {
      const cover = (Math.min(right, place + 1) - Math.max(left, place)) * share;
      if (cover <= 0) continue;
      const o = 3 * (steep ? line * wide + place : place * wide + line);
      sum[o] += Math.round(red * cover);
      sum[o + 1] += Math.round(green * cover);
      sum[o + 2] += Math.round(blue * cover);
    }
  }
};

/** The summed air's numbers and its picture, kept from frame to frame and emptied before each use. */
let airSum: Float32Array | null = null;
let airPicture: HTMLCanvasElement | null = null;

/** The mean over a box of `box` px round every pixel, cut off at the picture's edges. */
function boxMean(values: Float32Array, width: number, height: number, box: number): Float32Array {
  const sums = new Float64Array((width + 1) * (height + 1));
  for (let y = 0; y < height; y += 1) {
    let row = 0;
    for (let x = 0; x < width; x += 1) {
      row += values[y * width + x]!;
      sums[(y + 1) * (width + 1) + x + 1] = sums[y * (width + 1) + x + 1]! + row;
    }
  }
  const out = new Float32Array(width * height);
  const half = Math.floor(box / 2);
  for (let y = 0; y < height; y += 1) {
    const y0 = Math.max(0, y - half);
    const y1 = Math.min(height, y + half + 1);
    for (let x = 0; x < width; x += 1) {
      const x0 = Math.max(0, x - half);
      const x1 = Math.min(width, x + half + 1);
      const sum = sums[y1 * (width + 1) + x1]! - sums[y0 * (width + 1) + x1]! - sums[y1 * (width + 1) + x0]! + sums[y0 * (width + 1) + x0]!;
      out[y * width + x] = sum / ((x1 - x0) * (y1 - y0));
    }
  }
  return out;
}

/**
 * The standing water of a picture's ground, by its own smooth mirror (POOLS): 255 inside a pool, fading to 0 over
 * `edgePx` at its edge, 0 elsewhere. A pool is smooth (among the smoothest `smoothShare` of the ground) and cool (at
 * or over the coolness `coolShare` of the ground lies under), in one piece of `minPx` px or more that is bluer than
 * it is red by `pieceCool` over the whole of it, its narrow gaps closed (`fillPx`). Not by brightness.
 */
export function poolsOf(
  pixels: ArrayLike<number>,
  width: number,
  height: number,
  ground: { left: number; right: number; top: number; bottom: number } = GROUND_RINGS.ground,
  by: { smoothShare: number; coolShare: number; boxPx: number; minPx: number; pieceCool: number; fillPx: number; edgePx: number } = POOLS,
): Uint8Array {
  const count = width * height;
  const lum = new Float32Array(count);
  const red = new Float32Array(count);
  const blue = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    red[i] = pixels[4 * i]!;
    blue[i] = pixels[4 * i + 2]!;
    lum[i] = 0.2126 * pixels[4 * i]! + 0.7152 * pixels[4 * i + 1]! + 0.0722 * pixels[4 * i + 2]!;
  }
  const around = boxMean(lum, width, height, 3);
  const apart = new Float32Array(count);
  for (let i = 0; i < count; i += 1) apart[i] = Math.abs(lum[i]! - around[i]!);
  const rough = boxMean(apart, width, height, by.boxPx);
  const redMean = boxMean(red, width, height, by.boxPx);
  const blueMean = boxMean(blue, width, height, by.boxPx);
  const x0 = Math.floor(ground.left * width);
  const x1 = Math.ceil(ground.right * width);
  const y0 = Math.floor(ground.top * height);
  const y1 = Math.ceil(ground.bottom * height);
  const cool = (i: number) => blueMean[i]! / Math.max(redMean[i]!, 1);
  const all = Math.max(0, x1 - x0) * Math.max(0, y1 - y0);
  const roughs = new Float32Array(all);
  const cools = new Float32Array(all);
  let n = 0;
  for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) { roughs[n] = rough[y * width + x]!; cools[n] = cool(y * width + x); n += 1; }
  roughs.sort();
  cools.sort();
  const at = (sorted: Float32Array, share: number) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor(share * sorted.length)))] ?? 0;
  const smoothUnder = at(roughs, by.smoothShare);
  const coolOver = at(cools, by.coolShare);
  // 1: smooth and cool, not yet counted. 2: in a piece big enough. 0: not water.
  const mark = new Uint8Array(count);
  for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) { const i = y * width + x; if (rough[i]! < smoothUnder && cool(i) > coolOver) mark[i] = 1; }
  const stack = new Int32Array(count);
  const piece = new Int32Array(count);
  for (let start = 0; start < count; start += 1) {
    if (mark[start] !== 1) continue;
    let top = 0;
    let size = 0;
    let coolSum = 0;
    stack[top++] = start;
    mark[start] = 3;
    while (top > 0) {
      const i = stack[--top]!;
      piece[size++] = i;
      coolSum += cool(i);
      const x = i % width;
      if (x > 0 && mark[i - 1] === 1) { mark[i - 1] = 3; stack[top++] = i - 1; }
      if (x < width - 1 && mark[i + 1] === 1) { mark[i + 1] = 3; stack[top++] = i + 1; }
      if (i >= width && mark[i - width] === 1) { mark[i - width] = 3; stack[top++] = i - width; }
      if (i + width < count && mark[i + width] === 1) { mark[i + width] = 3; stack[top++] = i + width; }
    }
    const keep = size >= by.minPx && coolSum / size >= by.pieceCool ? 2 : 0;
    for (let j = 0; j < size; j += 1) mark[piece[j]!] = keep;
  }
  let hard = new Float32Array(count);
  for (let i = 0; i < count; i += 1) hard[i] = mark[i] === 2 ? 255 : 0;
  if (by.fillPx > 1) {
    // Closed over `fillPx`: grown by the box, then shrunk by it, so narrow gaps inside the water are water.
    const grown = boxMean(hard, width, height, by.fillPx);
    for (let i = 0; i < count; i += 1) grown[i] = grown[i]! > 0 ? 255 : 0;
    const shrunk = boxMean(grown, width, height, by.fillPx);
    hard = new Float32Array(count);
    for (let i = 0; i < count; i += 1) hard[i] = shrunk[i]! >= 254.99 ? 255 : 0;
  }
  const soft = boxMean(hard, width, height, by.edgePx);
  const pools = new Uint8Array(count);
  // The fade lies inside the pool: nothing of a ring passes the water's edge.
  for (let i = 0; i < count; i += 1) pools[i] = hard[i] === 255 ? Math.round(Math.min(Math.max((soft[i]! - 127.5) * 2, 0), 255)) : 0;
  return pools;
}

/**
 * How wet the ground is, 0 to 255, for every pixel of a picture: 0 outside `ground` (shares of the picture), and
 * inside it from 0 at the luminance `fromShare` of the ground's pixels lie under to 255 at the one `toShare` lie under.
 */
export function wetOf(
  pixels: ArrayLike<number>,
  width: number,
  height: number,
  ground: { left: number; right: number; top: number; bottom: number } = GROUND_RINGS.ground,
  fromShare: number = GROUND_RINGS.wet.fromShare,
  toShare: number = GROUND_RINGS.wet.toShare,
): Uint8Array {
  const wet = new Uint8Array(width * height);
  const x0 = Math.floor(ground.left * width);
  const x1 = Math.ceil(ground.right * width);
  const y0 = Math.floor(ground.top * height);
  const y1 = Math.ceil(ground.bottom * height);
  const lum = (i: number) => Math.round(0.2126 * pixels[4 * i]! + 0.7152 * pixels[4 * i + 1]! + 0.0722 * pixels[4 * i + 2]!);
  const counts = new Uint32Array(256);
  let all = 0;
  for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) { counts[lum(y * width + x)]! += 1; all += 1; }
  const under = (share: number) => {
    let seen = 0;
    for (let v = 0; v < 256; v += 1) { seen += counts[v]!; if (seen >= share * all) return v; }
    return 255;
  };
  const from = under(fromShare);
  const to = Math.max(under(toShare), from + 1);
  for (let y = y0; y < y1; y += 1) {
    for (let x = x0; x < x1; x += 1) {
      const i = y * width + x;
      wet[i] = Math.round(255 * Math.min(Math.max((lum(i) - from) / (to - from), 0), 1));
    }
  }
  return wet;
}

/**
 * Where a picture is sky (SKY): 255 where a pixel is blue enough and joined to the top edge through such pixels, 0
 * elsewhere, then softened over `edgePx`. From the picture's own numbers alone; `pixels` is RGBA, row by row.
 */
export function skyOf(pixels: ArrayLike<number>, width: number, height: number, blueOverRed: number = SKY.blueOverRed, edgePx: number = SKY.edgePx): Uint8Array {
  const blue = (i: number) => pixels[4 * i + 2]! > pixels[4 * i]! * blueOverRed && pixels[4 * i + 2]! >= pixels[4 * i + 1]!;
  const sky = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;
  for (let x = 0; x < width; x += 1) if (blue(x)) { sky[x] = 255; queue[tail++] = x; }
  while (head < tail) {
    const i = queue[head++]!;
    const x = i % width;
    for (const j of [i - width, i + width, x > 0 ? i - 1 : -1, x < width - 1 ? i + 1 : -1]) {
      if (j >= 0 && j < sky.length && sky[j] === 0 && blue(j)) { sky[j] = 255; queue[tail++] = j; }
    }
  }
  // The edge softened: the mean over `edgePx` to each side, along the rows and then down the columns.
  const r = Math.max(Math.round(edgePx), 0);
  if (r === 0) return sky;
  const pass = (from: Uint8Array, step: number, count: number, lines: number, lineStep: number): Uint8Array => {
    const to = new Uint8Array(from.length);
    for (let line = 0; line < lines; line += 1) {
      for (let k = 0; k < count; k += 1) {
        let sum = 0;
        for (let d = -r; d <= r; d += 1) sum += from[line * lineStep + Math.min(Math.max(k + d, 0), count - 1) * step]!;
        to[line * lineStep + k * step] = Math.round(sum / (2 * r + 1));
      }
    }
    return to;
  };
  return pass(pass(sky, 1, width, height, width), width, height, width, 1);
}

/** The plate's light on this frame round a phone whose middle is `phoneX` film px across: its own pixels' means. */
export function plateLight(street: StreetFrame, phoneX: number): PlateMeans {
  if (!platePixels) throw new Error('The street\'s light was asked for before its plate was loaded.');
  return plateMeans(platePixels, PLATE_READ.width, PLATE_READ.height, street.plate.scale, phoneX / FILM_PAGE.width);
}

/** Loads the plate once, before the first frame. If the kept plate is not in the clone yet, the plate of the walk stands in and is named. */
export async function loadStreet(): Promise<{ file: string; standsInForThePlate: boolean }> {
  const urlOf = (file: string) => Object.entries(found).find(([path]) => path.endsWith(file.slice(file.lastIndexOf('/') + 1)))?.[1] ?? null;
  const file = urlOf(STREET.plate) ? STREET.plate : STREET.plateUntilMerged;
  const url = urlOf(file);
  if (!url) throw new Error(`The street has no plate: neither ${STREET.plate} nor ${STREET.plateUntilMerged} is in the clone.`);
  const image = new Image();
  image.src = url;
  await image.decode();
  plate = image;
  plateFile = file;
  // The plate's own pixels, small, as the frame's shape covers it at no push: the light the phone's body stands in.
  const small = document.createElement('canvas');
  small.width = PLATE_READ.width;
  small.height = PLATE_READ.height;
  const k = Math.max(small.width / image.naturalWidth, small.height / image.naturalHeight);
  const read = small.getContext('2d', { willReadFrequently: true })!;
  read.drawImage(image, (small.width - image.naturalWidth * k) / 2, (small.height - image.naturalHeight * k) / 2, image.naturalWidth * k, image.naturalHeight * k);
  platePixels = read.getImageData(0, 0, small.width, small.height).data;
  // The plate's sky, once, at the plate's own size: the bow is light in it and nowhere else.
  const whole = document.createElement('canvas');
  whole.width = image.naturalWidth;
  whole.height = image.naturalHeight;
  const wholeCtx = whole.getContext('2d', { willReadFrequently: true })!;
  wholeCtx.drawImage(image, 0, 0);
  const seen = wholeCtx.getImageData(0, 0, whole.width, whole.height);
  // The plate's wet ground, once: the plate's own pixels with their wetness as alpha.
  const wetCanvas = document.createElement('canvas');
  wetCanvas.width = whole.width;
  wetCanvas.height = whole.height;
  const wetPixels = new ImageData(new Uint8ClampedArray(seen.data), whole.width, whole.height);
  const wet = wetOf(seen.data, whole.width, whole.height);
  for (let i = 0; i < wet.length; i += 1) wetPixels.data[4 * i + 3] = wet[i]!;
  plateWetness = wet;
  wetCanvas.getContext('2d')!.putImageData(wetPixels, 0, 0);
  plateWet = wetCanvas;
  // The plate's light behind the rain in the air, once, small.
  const lit = document.createElement('canvas');
  lit.width = Math.max(1, Math.round(image.naturalWidth * STREET_AIR.lightRead));
  lit.height = Math.max(1, Math.round(image.naturalHeight * STREET_AIR.lightRead));
  const litCtx = lit.getContext('2d', { willReadFrequently: true })!;
  litCtx.drawImage(image, 0, 0, lit.width, lit.height);
  plateSmall = { data: litCtx.getImageData(0, 0, lit.width, lit.height).data, width: lit.width, height: lit.height };
  // The plate's standing water, once: where the rings are.
  const soft = poolsOf(seen.data, whole.width, whole.height);
  // The traced water joined to the found: the mirrored lamp is in the pool.
  // The traced water is a matte on one plate: on a plate that stands in for it, none is laid.
  if (file === POOLS.traced.plate) {
    const traced = tracedPools(whole.width, whole.height);
    for (let i = 0; i < soft.length; i += 1) if (traced[i]! > soft[i]!) soft[i] = traced[i]!;
  }
  platePools = { soft, list: poolPlaces(seen.data, whole.width, whole.height, soft) };
  const sky = skyOf(seen.data, whole.width, whole.height);
  for (let i = 0; i < sky.length; i += 1) {
    seen.data[4 * i] = 255;
    seen.data[4 * i + 1] = 255;
    seen.data[4 * i + 2] = 255;
    seen.data[4 * i + 3] = sky[i]!;
  }
  wholeCtx.putImageData(seen, 0, 0);
  plateSky = whole;
  return { file, standsInForThePlate: file !== STREET.plate };
}

export const streetPlate = () => (plateFile === null ? null : { file: plateFile, standsInForThePlate: plateFile !== STREET.plate });

/** A colour written `#rrggbb` as `rgba(r,g,b,alpha)`. */
function withAlpha(hex: string, alpha: number): string {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

/**
 * The bow as light, on a canvas of the frame's own size: the whole half circle, with no head and no end that travels
 * (kit/spec/FILM.md line 215: the real bow does not shoot; it comes up). Its colours run into each other across its
 * width and its two edges fade over `BOW.soft` px, so it has no drawn line in it at any size. `light` (0 to 1) is
 * the brightness of the whole of it. The sky inside it is a little lighter (`BOW.inside`) and its top a little weaker
 * than its low parts (`BOW.top`), as in a real bow.
 */
function bowPicture(light: number): HTMLCanvasElement {
  const picture = document.createElement('canvas');
  picture.width = FILM_PAGE.width;
  picture.height = FILM_PAGE.height;
  const ctx = picture.getContext('2d')!;
  const cx = BOW.centre.x * FILM_PAGE.width;
  const cy = BOW.centre.y * FILM_PAGE.height;
  const bands = BOW.colours.length;
  const radius = BOW.radius * FILM_PAGE.width;
  // The first colour's band is centred on the radius, as it was drawn before; the others lie inside it.
  const outer = radius + BOW.bandPx / 2 + BOW.soft;
  const inner = outer - bands * BOW.bandPx - 2 * BOW.soft;
  const first = radius;
  const last = radius - (bands - 1) * BOW.bandPx;
  // Each edge fades by a curve with no corner in it (a straight fade shows a line where it starts and where it ends).
  const fade = (t: number) => t * t * (3 - 2 * t);
  // The lighter sky inside the bow, under the band: at its most under the innermost colour, gone `inside.reach`
  // inward, and gone outward by the band's outer edge with no edge of its own (an edge there reads as a second arc).
  const gone = Math.max(last - BOW.inside.reach * radius, 0);
  const within = ctx.createRadialGradient(cx, cy, gone, cx, cy, outer);
  const share = (r: number) => (r - gone) / (outer - gone);
  for (let step = 0; step < 8; step += 1) {
    const t = step / 8;
    within.addColorStop(share(gone + t * (last - gone)), withAlpha(BOW.inside.colour, BOW.inside.strength * light * t * t));
  }
  for (let step = 0; step <= 4; step += 1) {
    const t = step / 4;
    within.addColorStop(share(last + t * (outer - last)), withAlpha(BOW.inside.colour, BOW.inside.strength * light * fade(1 - t)));
  }
  ctx.fillStyle = within;
  ctx.beginPath();
  ctx.arc(cx, cy, outer, Math.PI, 2 * Math.PI);
  ctx.fill();
  const across = ctx.createRadialGradient(cx, cy, inner, cx, cy, outer);
  const at = (r: number) => (r - inner) / (outer - inner);
  const alpha = (i: number) => BOW.strength * light * BOW.shares[i]!;
  for (let step = 0; step < 4; step += 1) {
    const t = step / 4;
    across.addColorStop(at(inner + t * (last - inner)), withAlpha(BOW.colours[bands - 1]!, alpha(bands - 1) * fade(t)));
  }
  for (let i = bands - 1; i >= 0; i -= 1) across.addColorStop(at(radius - i * BOW.bandPx), withAlpha(BOW.colours[i]!, alpha(i)));
  for (let step = 1; step <= 4; step += 1) {
    const t = step / 4;
    across.addColorStop(at(first + t * (outer - first)), withAlpha(BOW.colours[0]!, alpha(0) * fade(1 - t)));
  }
  ctx.strokeStyle = across;
  ctx.lineWidth = outer - inner;
  ctx.beginPath();
  ctx.arc(cx, cy, (outer + inner) / 2, Math.PI, 2 * Math.PI);
  ctx.stroke();
  // Not one brightness all the way round: the top of the arc has `top.least` of the light, the low parts all of it.
  const down = ctx.createLinearGradient(0, cy - outer, 0, cy - outer + BOW.top.reach * radius);
  for (let step = 0; step <= 4; step += 1) {
    const t = step / 4;
    down.addColorStop(t, `rgba(0,0,0,${BOW.top.least + (1 - BOW.top.least) * fade(t)})`);
  }
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = down;
  ctx.fillRect(0, 0, picture.width, picture.height);
  ctx.globalCompositeOperation = 'source-over';
  return picture;
}

/**
 * The traced water (POOLS.traced): 0 to 255 for every pixel of a picture `width` by `height`, whole inside an
 * outline and fading to nothing over `edgePx` at its edge, inside it, as the found pools do. The outlines' points
 * are in the pixels of a plate `platePx` wide and high, and are laid on the picture by its own size.
 */
export function tracedPools(
  width: number,
  height: number,
  outlines: readonly (readonly (readonly [number, number])[])[] = POOLS.traced.outlines,
  edgePx: number = POOLS.edgePx,
  platePx: readonly [number, number] = POOLS.traced.platePx,
): Uint8Array {
  const count = width * height;
  const hard = new Float32Array(count);
  for (const outline of outlines) {
    const xs = outline.map((point) => (point[0] / platePx[0]) * width);
    const ys = outline.map((point) => (point[1] / platePx[1]) * height);
    const y0 = Math.max(0, Math.floor(Math.min(...ys)));
    const y1 = Math.min(height, Math.ceil(Math.max(...ys)));
    const x0 = Math.max(0, Math.floor(Math.min(...xs)));
    const x1 = Math.min(width, Math.ceil(Math.max(...xs)));
    for (let y = y0; y < y1; y += 1) {
      for (let x = x0; x < x1; x += 1) {
        // Inside by the even-odd rule, at the pixel's middle.
        let inside = false;
        for (let i = 0, j = xs.length - 1; i < xs.length; j = i, i += 1) {
          if (ys[i]! > y + 0.5 !== ys[j]! > y + 0.5 && x + 0.5 < ((xs[j]! - xs[i]!) * (y + 0.5 - ys[i]!)) / (ys[j]! - ys[i]!) + xs[i]!) inside = !inside;
        }
        if (inside) hard[y * width + x] = 255;
      }
    }
  }
  const soft = boxMean(hard, width, height, edgePx);
  const pools = new Uint8Array(count);
  for (let i = 0; i < count; i += 1) pools[i] = hard[i] === 255 ? Math.round(Math.min(Math.max((soft[i]! - 127.5) * 2, 0), 255)) : 0;
  return pools;
}

/**
 * Where in the pools a ring may land: a ring is read where the water mirrors a light, because only there do the
 * moved pixels differ from the ones they cover. For every pool pixel the mirror's contrast is read (the widest
 * difference of luminance among the water's own of 25 pixels within `POOLS.lightReachPx` of it, flattened as the ground lies); the
 * places are the pool pixels at or over the contrast that `POOLS.lightShare` of the pool lies under.
 */
export function poolPlaces(pixels: Uint8ClampedArray, width: number, height: number, soft: Uint8Array): Uint32Array {
  const pool: number[] = [];
  for (let i = 0; i < soft.length; i += 1) if (soft[i]! >= 128) pool.push(i);
  if (pool.length === 0) return new Uint32Array(0);
  const reach = POOLS.lightReachPx;
  const lie = GROUND_RINGS.flat[1];
  const contrast = new Float32Array(pool.length);
  for (let n = 0; n < pool.length; n += 1) {
    const at = pool[n]!;
    const x = at % width;
    const y = (at - x) / width;
    let low = 255;
    let high = 0;
    for (let j = -2; j <= 2; j += 1) {
      const sy = Math.min(height - 1, Math.max(0, Math.round(y + (j / 2) * reach * lie)));
      for (let i = -2; i <= 2; i += 1) {
        const sx = Math.min(width - 1, Math.max(0, Math.round(x + (i / 2) * reach)));
        // The shore is not a mirrored light: only the water's own pixels are read.
        if (soft[sy * width + sx]! < 128) continue;
        const o = 4 * (sy * width + sx);
        const light = 0.2126 * pixels[o]! + 0.7152 * pixels[o + 1]! + 0.0722 * pixels[o + 2]!;
        if (light < low) low = light;
        if (light > high) high = light;
      }
    }
    contrast[n] = high - low;
  }
  const sorted = Float32Array.from(contrast).sort();
  const least = sorted[Math.min(sorted.length - 1, Math.floor(POOLS.lightShare * sorted.length))]!;
  const places: number[] = [];
  for (let n = 0; n < pool.length; n += 1) if (contrast[n]! >= least && contrast[n]! > 0) places.push(pool[n]!);
  // A pool that mirrors nothing at all: a ring cannot be read in it wherever it lands, so every pixel is a place.
  return Uint32Array.from(places.length > 0 ? places : pool);
}

/** Whether a splash is seen at a place (shares of the plate): on the brightest wet stone only, `GROUND_RINGS.splashWet` of whole wetness and over. */
export const splashSeen = (wetness: number): boolean => wetness >= GROUND_RINGS.splashWet * 255;

function onBrightStone(x: number, y: number): boolean {
  if (!plate || !plateWetness) return false;
  const px = Math.min(plate.naturalWidth - 1, Math.max(0, Math.floor(x * plate.naturalWidth)));
  const py = Math.min(plate.naturalHeight - 1, Math.max(0, Math.floor(y * plate.naturalHeight)));
  return splashSeen(plateWetness[py * plate.naturalWidth + px]!);
}

/** Whether a place on the plate (shares of its width and height) is standing water. */
function inPool(x: number, y: number): boolean {
  if (!plate || !platePools) return false;
  const px = Math.min(plate.naturalWidth - 1, Math.max(0, Math.floor(x * plate.naturalWidth)));
  const py = Math.min(plate.naturalHeight - 1, Math.max(0, Math.floor(y * plate.naturalHeight)));
  return platePools.soft[py * plate.naturalWidth + px]! >= 128;
}

/**
 * How far a ring moves a pixel outward, px: `u` is how far behind the front the pixel lies, 0 at the front to 1 at
 * the end of the train of crests; `bend` is the most at the front. One sign only (outward), `crests` crests, each
 * weaker than the one before it. Outside the train nothing moves.
 */
export function ringMove(u: number, bend: number, crests: number = POOLS.crests): number {
  if (!(u > 0) || !(u < 1)) return 0;
  const wave = Math.sin(Math.PI * u * crests);
  return bend * (1 - u) * wave * wave;
}

/**
 * One ring in the standing water, on the plate as it is drawn at `left`, `top`, `k` film px to a plate px. The
 * pixels of the ring's box are read, and each pixel inside the train takes the pixel that lies `ringMove` nearer the
 * drop along its radius (the ellipse's, so the ring lies flat on the ground), as far as the place is water. Nothing
 * is added: every number written is a mix of four numbers that were there.
 */
function bendPool(ctx: CanvasRenderingContext2D, ring: StreetPoolRing, left: number, top: number, k: number): void {
  if (!plate || !platePools || platePools.list.length === 0) return;
  const plateWidth = plate.naturalWidth;
  const plateHeight = plate.naturalHeight;
  const g = GROUND_RINGS.ground;
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const at = platePools.list[Math.min(platePools.list.length - 1, Math.floor(ring.pick * platePools.list.length))]!;
  const px = at % plateWidth;
  const py = (at - px) / plateWidth;
  const near = Math.min(Math.max((py / plateHeight - g.top) / (g.bottom - g.top), 0), 1);
  const width = plateWidth * k;
  const flat = lerp(GROUND_RINGS.flat[0], GROUND_RINGS.flat[1], near);
  const radius = lerp(POOLS.radius[0], POOLS.radius[1], near) * width * ring.size * (0.25 + 0.75 * ring.spread);
  const train = POOLS.trainShare * radius;
  const bend = lerp(POOLS.bend[0], POOLS.bend[1], near) * width * (1 - ring.spread);
  const cx = left + (px + 0.5) * k;
  const cy = top + (py + 0.5) * k;
  const x0 = Math.max(0, Math.floor(cx - radius - 1));
  const x1 = Math.min(ctx.canvas.width, Math.ceil(cx + radius + 1));
  const y0 = Math.max(0, Math.floor(cy - radius * flat - 1));
  const y1 = Math.min(ctx.canvas.height, Math.ceil(cy + radius * flat + 1));
  const w = x1 - x0;
  const h = y1 - y0;
  if (w < 2 || h < 2 || !(train > 0)) return;
  const box = ctx.getImageData(x0, y0, w, h);
  const from = new Uint8ClampedArray(box.data);
  const to = box.data;
  let moved = false;
  for (let y = 0; y < h; y += 1) {
    const dy = (y0 + y + 0.5 - cy) / flat;
    const my = Math.floor((y0 + y + 0.5 - top) / k);
    if (my < 0 || my >= plateHeight) continue;
    for (let x = 0; x < w; x += 1) {
      const dx = x0 + x + 0.5 - cx;
      const rho = Math.hypot(dx, dy);
      const u = (radius - rho) / train;
      if (!(u > 0) || !(u < 1) || rho < 1e-3) continue;
      const mx = Math.floor((x0 + x + 0.5 - left) / k);
      if (mx < 0 || mx >= plateWidth) continue;
      const water = platePools.soft[my * plateWidth + mx]! / 255;
      if (water <= 0) continue;
      const move = Math.min(ringMove(u, bend) * water, rho * POOLS.bendMostOfRadius);
      if (move < 0.05) continue;
      const sx = Math.min(Math.max(x - (move * dx) / rho, 0), w - 1);
      const sy = Math.min(Math.max(y - ((move * dy) / rho) * flat, 0), h - 1);
      const ix = Math.min(Math.floor(sx), w - 2);
      const iy = Math.min(Math.floor(sy), h - 2);
      const fx = sx - ix;
      const fy = sy - iy;
      const a = 4 * (iy * w + ix);
      const b = a + 4 * w;
      const o = 4 * (y * w + x);
      for (let c = 0; c < 3; c += 1) {
        to[o + c] = (from[a + c]! * (1 - fx) + from[a + 4 + c]! * fx) * (1 - fy) + (from[b + c]! * (1 - fx) + from[b + 4 + c]! * fx) * fy;
      }
      moved = true;
    }
  }
  if (moved) ctx.putImageData(box, x0, y0);
}

/** The plate, covering the frame, pushed in by `scale`; then the bow over it, as light. */
export function drawPlate(parent: HTMLElement, street: StreetFrame): void {
  if (!plate) throw new Error('The street was asked for before its plate was loaded.');
  const canvas = document.createElement('canvas');
  canvas.dataset.film = 'street';
  canvas.width = FILM_PAGE.width;
  canvas.height = FILM_PAGE.height;
  canvas.style.cssText = 'position:absolute;left:0;top:0;';
  let ctx = canvas.getContext('2d')!;
  // A soft plate is drawn a little over the frame so the blur never shows the frame's edge.
  // How soft is a number (0 to 1): the blur, the dimming and the over-draw all go with it, so the street comes sharp by degrees.
  const blurPx = STREET.softBlurPx * street.plate.softness;
  const over = street.plate.soft ? 1 + (4 * blurPx) / FILM_PAGE.height : 1;
  const k = Math.max(FILM_PAGE.width / plate.naturalWidth, FILM_PAGE.height / plate.naturalHeight) * street.plate.scale * over;
  const width = plate.naturalWidth * k;
  const height = plate.naturalHeight * k;
  // A soft plate and its rings are drawn sharp on a canvas of their own, a margin wider than the frame, and laid
  // on the frame through the blur once. (A filter on the frame's own context blurs every ring's stroke as a
  // whole-frame picture of its own: measured Dec 5, 2026, about 5 s a frame in software drawing.)
  const margin = street.plate.soft ? Math.ceil(2 * blurPx) : 0;
  const sharp = street.plate.soft ? document.createElement('canvas') : null;
  if (sharp) {
    sharp.width = FILM_PAGE.width + 2 * margin;
    sharp.height = FILM_PAGE.height + 2 * margin;
  }
  const frameCtx = ctx;
  ctx = sharp ? sharp.getContext('2d')! : frameCtx;
  const left = (FILM_PAGE.width - width) / 2 + margin;
  const top = (FILM_PAGE.height - height) / 2 + margin;
  ctx.drawImage(plate, left, top, width, height);
  if (street.sun > 0) {
    // The sunbreak: the plate's own numbers again, added at `SUNBREAK.gain` of themselves. No colour of ours.
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = SUNBREAK.gain * street.sun;
    ctx.drawImage(plate, left, top, width, height);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  // The rings in the standing water: no line, the plate's own pixels moved outward from the drop (bendPool).
  for (const ring of street.poolRings) bendPool(ctx, ring, left, top, k);
  // The drops on wet stone lie in the plate's own space, so they ride its push and take its softness. No ring: a
  // small short splash, a dot as a mask, and through it the plate's own wet pixels laid again, moved and brighter.
  // Not everywhere: only where the stone is among the brightest wet of the plate, under the lamps (onBrightStone).
  const splashes = street.rings.filter((ring) => ring.spread < GROUND_RINGS.splashShare && !inPool(ring.x, ring.y) && onBrightStone(ring.x, ring.y));
  if (splashes.length > 0) {
    const bent = document.createElement('canvas');
    bent.width = ctx.canvas.width;
    bent.height = ctx.canvas.height;
    const bentCtx = bent.getContext('2d')!;
    for (const ring of street.rings) {
      if (!splashes.includes(ring)) continue;
      const cx = left + ring.x * width;
      const cy = top + ring.y * height;
      const dot = ring.r * width * 0.22;
      bentCtx.fillStyle = `rgba(255,255,255,${1 - ring.spread / GROUND_RINGS.splashShare})`;
      bentCtx.beginPath();
      bentCtx.ellipse(cx, cy, dot, dot * ring.flat, 0, 0, 2 * Math.PI);
      bentCtx.fill();
    }
    // Through the dots: the wet of the plate, moved down the frame by the bend.
    bentCtx.globalCompositeOperation = 'source-in';
    bentCtx.drawImage(plateWet!, left, top + GROUND_RINGS.bendPx, width, height);
    ctx.drawImage(bent, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = GROUND_RINGS.gain;
    ctx.drawImage(bent, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  // The rain in the air (./air.ts), on the plate's own canvas before its one blur pass, so it takes the plate's
  // softness behind the phone. A streak has no colour of ours: the plate's own colour behind it, added by how
  // bright the plate is there, and by the sunbreak with the plate. Under the phone: none wholly inside its glass.
  if (street.air.share > 0 && plateSmall) {
    const lit = plateSmall;
    const sunK = 1 + SUNBREAK.gain * street.sun;
    // At whole blur a streak is far thinner than the blur is wide (STREET.softBlurPx), and 50,000 strokes cost more
    // than all the rest of the street. So the streaks are not stroked there: their light is summed pixel by pixel
    // in numbers (sumStreak) and laid on the plate once, before the same blur pass. The same streaks, the same
    // light, cut at white by the canvas as the strokes are; no stroke.
    const summed = street.plate.softness >= 1;
    const sumWide = ctx.canvas.width;
    const sumHigh = ctx.canvas.height;
    let sum: Float32Array | null = null;
    if (summed) {
      if (!airSum || airSum.length !== sumWide * sumHigh * 3) airSum = new Float32Array(sumWide * sumHigh * 3);
      else airSum.fill(0);
      sum = airSum;
    }
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'butt';
    for (const streak of airAt(street.air.frame, street.phone ? street.phone.pane : null)) {
      // Off the film frame on either side: not drawn.
      if (Math.max(streak.x, streak.tailX) < -streak.width || Math.min(streak.x, streak.tailX) > FILM_PAGE.width + streak.width || streak.y < 0) continue;
      const midX = (streak.x + streak.tailX) / 2 + margin;
      const midY = (streak.y + streak.tailY) / 2 + margin;
      const px = Math.min(lit.width - 1, Math.max(0, Math.floor(((midX - left) / width) * lit.width)));
      const py = Math.min(lit.height - 1, Math.max(0, Math.floor(((midY - top) / height) * lit.height)));
      const at = 4 * (py * lit.width + px);
      const r = lit.data[at]!;
      const g = lit.data[at + 1]!;
      const b = lit.data[at + 2]!;
      const light = STREET_AIR.gain * streak.light * ((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255) * sunK;
      // Less than half a step of any colour: it would change no pixel, so it is not drawn.
      if (light * Math.max(r, g, b) < 0.5) continue;
      if (sum) {
        sumStreak(sum, sumWide, sumHigh, margin, streak, [r, g, b], Math.min(light, 1));
        continue;
      }
      ctx.globalAlpha = Math.min(light, 1);
      ctx.strokeStyle = `rgb(${r},${g},${b})`;
      ctx.lineWidth = streak.width;
      ctx.beginPath();
      ctx.moveTo(streak.tailX + margin, streak.tailY + margin);
      ctx.lineTo(streak.x + margin, streak.y + margin);
      ctx.stroke();
    }
    if (sum) {
      if (!airPicture) airPicture = document.createElement('canvas');
      if (airPicture.width !== sumWide || airPicture.height !== sumHigh) {
        airPicture.width = sumWide;
        airPicture.height = sumHigh;
      }
      const airCtx = airPicture.getContext('2d')!;
      const picture = airCtx.createImageData(sumWide, sumHigh);
      const data = picture.data;
      for (let i = 0, n = 0; i < sum.length; i += 3, n += 4) {
        data[n] = sum[i]!;
        data[n + 1] = sum[i + 1]!;
        data[n + 2] = sum[i + 2]!;
        data[n + 3] = 255;
      }
      airCtx.putImageData(picture, 0, 0);
      ctx.globalAlpha = 1;
      ctx.drawImage(airPicture, 0, 0);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  // The bow is light in the plate's sky, and only there (SKY): roofs, walls, trees and the lamp stand in front of it.
  // It lies in the plate's own softness while the plate is soft, so it is never sharper than the street behind it
  // (Preview 03, frame 6180: its first piece stood sharp on the blurred street and read as a sticker). The whole arc
  // comes up together, with the light: nothing travels along it. The bow keeps its place on the frame (it is at the sky's distance,
  // so the slow push does not enlarge it); the sky it shows through rides the plate.
  if (street.bow && street.bow.light > 0) {
    const light = document.createElement('canvas');
    light.width = ctx.canvas.width;
    light.height = ctx.canvas.height;
    const lightCtx = light.getContext('2d')!;
    lightCtx.imageSmoothingEnabled = true;
    lightCtx.drawImage(bowPicture(street.bow.light), margin, margin, FILM_PAGE.width, FILM_PAGE.height);
    lightCtx.globalCompositeOperation = 'destination-in';
    lightCtx.drawImage(plateSky!, left, top, width, height);
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(light, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
  }
  if (sharp) {
    frameCtx.filter = `blur(${blurPx}px) brightness(${1 - (1 - STREET.softBrightness) * street.plate.softness})`;
    frameCtx.drawImage(sharp, -margin, -margin);
    frameCtx.filter = 'none';
  }
  parent.appendChild(canvas);
}

/** What lies on the phone's glass: the screen's light through bar 5, the drops, the plate's light on the wet glass. */
/** A hue of the plate (greatest channel 1, linear) as the three numbers of a CSS colour. */
function cssHue(mean: { r: number; g: number; b: number }): string {
  const top = Math.max(mean.r, mean.g, mean.b) || 1;
  const out = (v: number) => { const c = v / top; return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)); };
  return `${out(mean.r)},${out(mean.g)},${out(mean.b)}`;
}

/**
 * The paint of one bead and of its ring, from the plate's means: no colour of its own. The glint sits on the side
 * the plate is brighter, in that side's hue; the crescent on the far rim and the ring are in the hue round the phone.
 */
export function dropPaint(plate: PlateMeans, r: number): { bead: string; ring: string } {
  const sum = (m: { r: number; g: number; b: number }) => m.r + m.g + m.b;
  const fromRight = sum(plate.right) >= sum(plate.left);
  const lamp = cssHue(fromRight ? plate.right : plate.left);
  const around = cssHue(plate.around);
  const look = DROPS.look;
  const gx = (fromRight ? 1 - look.glintAcross : look.glintAcross) * 100;
  const gy = look.glintDown * 100;
  const reach = r * (1 + Math.hypot(2 * look.glintAcross - 1, 2 * look.glintDown - 1));
  return {
    bead:
      `radial-gradient(circle ${2 * r * look.glintSize}px at ${gx}% ${gy}%,rgba(${lamp},${look.glint}) 45%,rgba(${lamp},0) 100%),` +
      `radial-gradient(circle ${reach}px at ${gx}% ${gy}%,rgba(${around},0) ${look.crescentFrom * 100}%,rgba(${around},${look.crescent}) 100%),` +
      `rgba(${around},${look.body})`,
    ring: around,
  };
}

export function drawGlass(parent: HTMLElement, street: StreetFrame, pane: StreetRect, corner = 0, plate: PlateMeans | null = null): void {
  const lit = street.screenLight > 0 && street.screenLight < 1;
  if (!lit && street.drops.length === 0 && street.sheen === null) return;
  const glass = document.createElement('div');
  glass.dataset.film = 'street-glass';
  glass.style.cssText = `position:absolute;left:${pane.x}px;top:${pane.y}px;width:${pane.width}px;height:${pane.height}px;overflow:hidden;border-radius:${corner}px;`;
  if (lit) {
    const light = document.createElement('div');
    light.dataset.film = 'screen-light';
    light.style.cssText = `position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,${SCREEN_LIGHT.colour},transparent 85%);opacity:${street.screenLight};`;
    glass.appendChild(light);
  }
  if (street.sheen !== null) {
    const band = document.createElement('div');
    band.dataset.film = 'sheen';
    const at = street.sheen * 100;
    band.style.cssText = `position:absolute;inset:0;background:linear-gradient(100deg,transparent ${at - SHEEN.width * 50}%,rgba(255,214,150,${SHEEN.strength}) ${at}%,transparent ${at + SHEEN.width * 50}%);`;
    glass.appendChild(band);
  }
  for (const drop of street.drops) {
    const r = drop.r * pane.width;
    const bead = document.createElement('div');
    bead.dataset.film = 'drop';
    const paint = dropPaint(plate ?? plateLight(street, pane.x + pane.width / 2), r);
    bead.style.cssText = `position:absolute;left:${drop.x * pane.width - r}px;top:${drop.y * pane.height - r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:${paint.bead};`;
    glass.appendChild(bead);
    if (drop.ring < 1) {
      const ringR = r * (1 + 2.5 * drop.ring);
      const ring = document.createElement('div');
      ring.dataset.film = 'drop-ring';
      ring.style.cssText = `position:absolute;left:${drop.x * pane.width - ringR}px;top:${drop.y * pane.height - ringR}px;width:${2 * ringR}px;height:${2 * ringR}px;border-radius:50%;border:1.5px solid rgba(${paint.ring},${DROPS.look.ring * (1 - drop.ring)});box-sizing:border-box;`;
      glass.appendChild(ring);
    }
  }
  parent.appendChild(glass);
}
