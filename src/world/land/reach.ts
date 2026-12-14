/**
 * HOW FAR THE TOP'S LINES CAN TELL, IN THE FRAME BEING DRAWN (fault 177's tail a second time, Dec 12, 2026).
 *
 * The lines' picture is a bell about each line in 255 steps (./settings.ts, TOP_PICTURE.bellTexels), and the glass reads
 * the distance to the line's middle back from it in pixels of the frame (src/world/glass/shaders.ts, SLAB_TOP_NORMAL). The
 * farthest the picture can say is the bell times the root of ln 255 texels. Where a pixel of the frame holds more texels
 * than that reach over the line's outer width, a point far from every line reads as inside a line and the whole top is lit
 * as one line: the land a white slab. SEEN live on the Map through the first third of a move between two sizes (Desktop to
 * iPhone: the first frames draw the view left in the frame arrived at, the country about 170 px wide, 12 texels to a pixel).
 *
 * The mend is the drawer's own, with no line of the glass changed: each frame it works out here how many texels a pixel
 * holds where the top is seen most finely packed, and draws both of the line's widths in by one share so the outer one
 * stays inside what the picture can tell. A line is then finer than a pixel and reads as a thin, broken line while the
 * land is that small; where the picture can tell (every view at rest) the widths are as they were, to the bit.
 * Nothing here draws and nothing reads a clock.
 */
import { MAP_CLOUDS, type GlowSmall } from './settings';

/** The root of ln 255: the bell's widths the picture's 255 steps reach to. */
const STEPS_REACH = Math.sqrt(Math.log(255));

/** The share of the picture's reach the line's outer width may take: under 1, so the picture's floor is always beyond the line. */
export const REACH_KEPT = 0.9;

/** The points of the top's picture the frame is asked at, to a side: the corners, the edges' middles and the middle among them. */
const ASKED = 5;

/**
 * The texels of the top's picture one pixel of the frame holds at the stage's point `x`, `y`, `z`: the root of the area of
 * the picture a pixel covers there, as the glass works it out from the frame's own slopes. `uv`: the matrix from the
 * stage's x and z to the picture (nine numbers, column-major, as three's `Matrix3.elements`); `size`: the picture's
 * texels; `viewProjection`: the frame's (sixteen numbers, column-major); `px`: the frame's pixels. Null where the point
 * is not before the eye or not in the frame.
 */
export function texelsToAPixel(uv: ArrayLike<number>, size: readonly [number, number], viewProjection: ArrayLike<number>, px: readonly [number, number], x: number, y: number, z: number): number | null {
  const m = viewProjection;
  const seen = (ax: number, az: number): [number, number] | null => {
    const w = m[3]! * ax + m[7]! * y + m[11]! * az + m[15]!;
    if (!(w > 1e-6)) return null;
    const sx = (m[0]! * ax + m[4]! * y + m[8]! * az + m[12]!) / w, sy = (m[1]! * ax + m[5]! * y + m[9]! * az + m[13]!) / w;
    return [(sx * 0.5 + 0.5) * px[0], (sy * 0.5 + 0.5) * px[1]];
  };
  const here = seen(x, z);
  if (!here || here[0] < 0 || here[0] > px[0] || here[1] < 0 || here[1] > px[1]) return null;
  // A step of the stage small beside the land (the slab is about a metre wide): the slopes are the frame's at the point.
  const step = 1e-3, alongX = seen(x + step, z), alongZ = seen(x, z + step);
  if (!alongX || !alongZ) return null;
  const pixels = Math.abs((alongX[0] - here[0]) * (alongZ[1] - here[1]) - (alongX[1] - here[1]) * (alongZ[0] - here[0])) / (step * step);
  const texels = Math.abs(uv[0]! * uv[4]! - uv[3]! * uv[1]!) * size[0] * size[1];
  if (!(pixels > 0) || !Number.isFinite(pixels)) return null;
  return Math.sqrt(texels / pixels);
}

/**
 * The most texels a pixel of the frame holds anywhere the top's picture is seen: asked at ASKED by ASKED points of the
 * picture, each taken to the stage by the matrix's own inverse, at the height `y`. 0 where none of them is in the frame
 * (nothing of the top is seen, or the matrix lies flat).
 */
export function mostTexelsToAPixel(uv: ArrayLike<number>, size: readonly [number, number], viewProjection: ArrayLike<number>, px: readonly [number, number], y: number): number {
  const a = uv[0]!, b = uv[3]!, c = uv[1]!, d = uv[4]!, det = a * d - b * c;
  if (!(Math.abs(det) > 0)) return 0;
  let most = 0;
  for (let i = 0; i < ASKED; i++) for (let j = 0; j < ASKED; j++) {
    const u = i / (ASKED - 1) - uv[6]!, v = j / (ASKED - 1) - uv[7]!;
    const one = texelsToAPixel(uv, size, viewProjection, px, (d * u - b * v) / det, y, (a * v - c * u) / det);
    if (one !== null && one > most) most = one;
  }
  return most;
}

/**
 * The share both of the line's widths keep in a frame whose pixel holds `texels` of the picture: 1 while the outer width
 * `outerPx` is within REACH_KEPT of what the picture can tell (the bell `bellTexels` times the root of ln 255, over the
 * texels to a pixel), and beyond it the share that brings the outer width back to that. 1 with nothing seen (`texels` 0).
 */
export function linesKept(texels: number, bellTexels: number, outerPx: number): number {
  if (!(texels > 0) || !(outerPx > 0)) return 1;
  const tellsPx = (bellTexels * STEPS_REACH) / texels;
  return Math.min(1, (REACH_KEPT * tellsPx) / outerPx);
}

/**
 * The pixels of the frame being drawn: the target bound for the pass where the renderer names one, else the frame's own
 * size by its ratio (the glass's slopes are per pixel of what is drawn into).
 */
export function framePx(renderer: { getRenderTarget?: () => { width: number; height: number } | null }, format: { width: number; height: number; pixelRatio: number }): [number, number] {
  const target = typeof renderer.getRenderTarget === 'function' ? renderer.getRenderTarget() : null;
  return target && target.width > 0 && target.height > 0 ? [target.width, target.height] : [format.width * format.pixelRatio, format.height * format.pixelRatio];
}

/** The projection times the view of the pass being asked of: one store, written and read within the one call. */
const seen = new Array<number>(16).fill(0);

/** What of a frame's camera is read here: three's two matrices, each sixteen numbers, column-major. */
interface EyeOfFrame { projectionMatrix?: { elements: ArrayLike<number> } | null; matrixWorldInverse?: { elements: ArrayLike<number> } | null }

/**
 * THE DRAWER'S ONE CALL: the share both widths keep in the pass being drawn, for a top read by `uv` from pictures of `size`
 * texels standing `y` metres up, the line's outer width `outerPx` pixels of the frame. 1 where a thing it needs is not
 * handed (a body with no picture, a pass with no camera): the widths are then as they were.
 */
export function linesKeptInFrame(uv: { elements?: ArrayLike<number> } | null | undefined, size: readonly [number, number] | null | undefined, camera: EyeOfFrame | null | undefined, renderer: Parameters<typeof framePx>[0] | null | undefined, format: Parameters<typeof framePx>[1], y: number, bellTexels: number, outerPx: number): number {
  const p = camera?.projectionMatrix?.elements, v = camera?.matrixWorldInverse?.elements, top = uv?.elements;
  if (!p || !v || !top || !size) return 1;
  // The projection times the view, column-major.
  for (let column = 0; column < 4; column++) for (let row = 0; row < 4; row++) {
    let sum = 0;
    for (let k = 0; k < 4; k++) sum += p[k * 4 + row]! * v[column * 4 + k]!;
    seen[column * 4 + row] = sum;
  }
  return linesKept(mostTexelsToAPixel(top, size, seen, framePx(renderer ?? {}, format), y), bellTexels, outerPx);
}

/**
 * The frame's CSS pixels to a metre of the stage at a place: how far apart on the frame two points a metre apart, east
 * and west of the place, stand. `widthPx`, `heightPx`: the frame in CSS pixels. No camera, or the place behind the eye: 0
 * (not known; the reader keeps its light whole).
 */
export function framePxPerM(camera: EyeOfFrame | null | undefined, x: number, y: number, z: number, widthPx: number, heightPx: number): number {
  const p = camera?.projectionMatrix?.elements, v = camera?.matrixWorldInverse?.elements;
  if (!p || !v) return 0;
  for (let column = 0; column < 4; column++) for (let row = 0; row < 4; row++) {
    let sum = 0;
    for (let k = 0; k < 4; k++) sum += p[k * 4 + row]! * v[column * 4 + k]!;
    seen[column * 4 + row] = sum;
  }
  const clip = (row: number, px: number): number => seen[row]! * px + seen[4 + row]! * y + seen[8 + row]! * z + seen[12 + row]!;
  const westW = clip(3, x - 0.5), eastW = clip(3, x + 0.5);
  if (westW <= 0 || eastW <= 0) return 0;
  return Math.hypot(((clip(0, x + 0.5) / eastW - clip(0, x - 0.5) / westW) * widthPx) / 2, ((clip(1, x + 0.5) / eastW - clip(1, x - 0.5) / westW) * heightPx) / 2);
}

/** A glow kept whole: one object, not one a frame. */
export const WHOLE_GLOW = { share: 1, to: 1, field: 1, cores: 1, number: 1, torn: 0, heart: 0, least: 1 } as const;

/** HOW MUCH A FRAME IS A SMALL ONE (LAB, the grains' bands): 1 at the small rule's first scale and under, 0 at its full scale and over, with no rule and with no scale known. */
export function smallBy(pxPerM: number, set: GlowSmall | null | undefined = MAP_CLOUDS.cloud.glow.small): number {
  if (!set || !(pxPerM > 0)) return 0;
  return 1 - Math.min(1, Math.max(0, (pxPerM - set.fromPxPerM) / (set.fullPxPerM - set.fromPxPerM)));
}

/**
 * THE GLOW ON A SMALL FRAME (GlowSmall, ./settings.ts; kit/FAULTS.md row 569; LAB): what of its share and of its light a
 * Map cloud's glow keeps where the frame holds `pxPerM` CSS pixels to a metre, and what the field of grains under it keeps
 * of its light (`field`: every grain; `cores`: the wide soft ones at its middle, of what `field` left them). Whole with no
 * rule, with no scale known (0) and at the full scale and over. `number` (LAB, D1355 point 4): the share of the grains drawn,
 * the first laid; fewer grains, each with more of its light (`field` over 1), stand as dust where all of them sum to a wash.
 */
export function glowOnSmall(pxPerM: number, set: GlowSmall | null | undefined = MAP_CLOUDS.cloud.glow.small): { share: number; to: number; field: number; cores: number; number: number; torn: number; heart: number; least: number } {
  if (!set || !(pxPerM > 0)) return WHOLE_GLOW;
  const k = Math.min(1, Math.max(0, (pxPerM - set.fromPxPerM) / (set.fullPxPerM - set.fromPxPerM)));
  return k >= 1 ? WHOLE_GLOW : { share: set.share + (1 - set.share) * k, to: set.to + (1 - set.to) * k, field: set.field + (1 - set.field) * k, cores: set.cores + (1 - set.cores) * k, number: (set.number ?? 1) + (1 - (set.number ?? 1)) * k, torn: set.torn ?? 0, heart: set.heart ?? 0, least: (set.least ?? 1) + (1 - (set.least ?? 1)) * k };
}
