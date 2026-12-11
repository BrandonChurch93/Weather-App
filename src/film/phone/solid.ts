// The phone as a solid (Q2, round R4, Dec 5, 2026): the numbers of its body in metres and of the camera that sees it,
// worked from the pane's place in the film frame. Pure numbers, no chance, nothing read from a clock; `./draw` makes
// the picture from them.
//
// The glass stands square to the camera, so the pane on it keeps the rectangle the shots give it and the app's
// pixels are laid as they are. The body is behind the glass plane: where the phone is off the lens's axis the
// camera sees a side of it, as it would.

import { APP_FRAMES, FILM_GATE_HEIGHT_MM, FILM_PAGE, PHONE_BODY_MARGIN, PHONE_PANE_HEIGHT_M, STAGE } from '../settings';

/** A stand-in for the phone's own measures, in metres and in the drawer's colours. */
export const PHONE_SOLID = {
  /** Front glass to back glass. */
  thicknessM: 0.0083,
  /**
   * The body's corner, seen from the front: the pane's own corner (the app's 47 CSS px on the phone) and the margin
   * round the pane, so the two curves share one centre.
   */
  cornerM: (STAGE.corner.iphone / APP_FRAMES.iphone.height + PHONE_BODY_MARGIN) * PHONE_PANE_HEIGHT_M,
  /** The rounding where the sides meet the front and the back. */
  edgeM: 0.0011,
  /** The band round the body and the glass of the front. */
  band: { colour: 0x7b818d, metalness: 0.55, roughness: 0.32 },
  glass: { colour: 0x050608, metalness: 0, roughness: 0.18 },
  /** The buttons on the two sides: x side (-1 left, 1 right), the centre's height above the body's middle, the length. */
  buttons: [
    { side: 1, upM: 0.022, lengthM: 0.02 },
    { side: -1, upM: 0.045, lengthM: 0.007 },
    { side: -1, upM: 0.03, lengthM: 0.012 },
    { side: -1, upM: 0.014, lengthM: 0.012 },
  ],
  button: { outM: 0.0006, deepM: 0.0032 },
  /**
   * The light, when no plate is behind the phone: the sky's fill, a warm key from the upper left, a cool edge from
   * the right. On the street the light is the plate's own (see `plateLights`).
   */
  lights: {
    fill: { colour: 0x8f9bb5, strength: 0.9 },
    key: { colour: 0xffd9b0, strength: 2.6, from: { x: -0.7, y: 0.8, z: 0.9 } },
    edge: { colour: 0x9fbcff, strength: 2.2, from: { x: 1, y: 0.15, z: 0.25 } },
  },
  /**
   * The shine on the front glass (Order 277, Dec 11: the glass showed no light of the room). Three parts laid over the
   * pane, inside its corner: a soft streak slanting across the upper glass, the sky's light fading down from the top
   * edge, and a thin lit rim. `at` and `width` are shares of the pane's diagonal run; the streak slides by `slide`
   * of the pane's width as the phone crosses the frame, so it moves when the phone does. Strengths are opacities in
   * the named light; on the street they are scaled by the plate's sky (its luminance times `plateGain`, held between
   * `least` and 1) and take the sky's hue.
   */
  shine: {
    colour: { r: 255, g: 244, b: 232 },
    streak: { angleDeg: 118, at: 0.24, width: 0.26, strength: 0.17, slide: 0.35 },
    sky: { reach: 0.32, strength: 0.13 },
    rim: { px: 1.2, strength: 0.16 },
    plateGain: 4,
    least: 0.7,
  },
  /**
   * The street plate's light on the body (the fallback's "in the same light"): the mean of the plate's pixels the
   * frame shows left of the phone lights it from the left, the mean right of it from the right, the mean of the
   * top third (the sky) from above, the mean of the whole frame all round. Each light's colour is its mean's own
   * hue; its strength is the mean's luminance times `gain`.
   */
  plate: {
    skyShare: 1 / 3,
    left: { gain: 9, from: { x: -1, y: 0.1, z: 0.3 } },
    right: { gain: 9, from: { x: 1, y: 0.1, z: 0.3 } },
    above: { gain: 9, from: { x: 0, y: 1, z: 0.3 } },
    around: { gain: 3 },
  },
} as const;

export interface FilmRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PhoneSolid {
  /** Film px to a metre on the plane of the glass. */
  pxPerM: number;
  /** The lens in film px, and how far the camera is from the glass. */
  focalPx: number;
  distanceM: number;
  /** The whole angle the frame's height takes, degrees. */
  fovDeg: number;
  /** The middle of the glass in metres from the lens's axis, x right and y up. */
  centreM: { x: number; y: number };
  widthM: number;
  heightM: number;
  thicknessM: number;
  cornerM: number;
}

/** The solid whose glass carries `pane`, seen through a lens of `lensMm`. */
export function phoneSolid(pane: FilmRect, lensMm: number): PhoneSolid {
  if (!(pane.height > 0) || !(lensMm > 0)) throw new Error(`The phone's solid needs a pane with a height and a lens: ${pane.height}, ${lensMm}.`);
  const pxPerM = pane.height / PHONE_PANE_HEIGHT_M;
  const focalPx = (FILM_PAGE.height * lensMm) / FILM_GATE_HEIGHT_MM;
  const margin = pane.height * PHONE_BODY_MARGIN;
  return {
    pxPerM,
    focalPx,
    distanceM: focalPx / pxPerM,
    fovDeg: (2 * Math.atan(FILM_PAGE.height / 2 / focalPx) * 180) / Math.PI,
    centreM: { x: (pane.x + pane.width / 2 - FILM_PAGE.width / 2) / pxPerM, y: -(pane.y + pane.height / 2 - FILM_PAGE.height / 2) / pxPerM },
    widthM: (pane.width + 2 * margin) / pxPerM,
    heightM: (pane.height + 2 * margin) / pxPerM,
    thicknessM: PHONE_SOLID.thicknessM,
    cornerM: PHONE_SOLID.cornerM,
  };
}

/** Where the camera sees a point of the solid's own space (metres from the middle of the glass; z toward the camera), in film px. */
export function seenAt(solid: PhoneSolid, point: { x: number; y: number; z: number }): { x: number; y: number } {
  const depth = solid.distanceM - point.z;
  const k = solid.focalPx / depth;
  return { x: FILM_PAGE.width / 2 + (solid.centreM.x + point.x) * k, y: FILM_PAGE.height / 2 - (solid.centreM.y + point.y) * k };
}

/** The corner of the phone's pane in film px: the app's own corner on the phone, at the pane's scale. */
export const paneCorner = (pane: FilmRect): number => (STAGE.corner.iphone * pane.height) / APP_FRAMES.iphone.height;

/** A mean of the plate's pixels, linear light, 0 to 1 a channel. */
export interface Mean { r: number; g: number; b: number }
/** The plate's means a frame shows round the phone. */
export interface PlateMeans { left: Mean; right: Mean; above: Mean; around: Mean }
/** One light of the body: its hue (greatest channel 1), its strength, and for a lamp where it shines from. */
export interface BodyLight { r: number; g: number; b: number; strength: number; from: { x: number; y: number; z: number } | null }

const luminance = (mean: Mean): number => 0.2126 * mean.r + 0.7152 * mean.g + 0.0722 * mean.b;
function lightOf(mean: Mean, gain: number, from: BodyLight['from']): BodyLight {
  const top = Math.max(mean.r, mean.g, mean.b);
  if (!(top > 0)) return { r: 1, g: 1, b: 1, strength: 0, from };
  return { r: mean.r / top, g: mean.g / top, b: mean.b / top, strength: luminance(mean) * gain, from };
}

/** The body's four lights from the plate's means: left, right, above (the sky), and all round. */
export function plateLights(means: PlateMeans): { left: BodyLight; right: BodyLight; above: BodyLight; around: BodyLight } {
  const { left, right, above, around } = PHONE_SOLID.plate;
  return {
    left: lightOf(means.left, left.gain, left.from),
    right: lightOf(means.right, right.gain, right.from),
    above: lightOf(means.above, above.gain, above.from),
    around: lightOf(means.around, around.gain, null),
  };
}

/**
 * The plate's means for a frame, from the plate's own pixels: `pixels` is the plate as the frame's shape covers it
 * at no push (rows of `width` RGBA bytes, sRGB), `scale` the plate's push on the frame (the frame shows the middle
 * 1 / scale of it), `phoneX` the middle of the phone as a share of the frame's width.
 */
export function plateMeans(pixels: Uint8ClampedArray | readonly number[], width: number, height: number, scale: number, phoneX: number): PlateMeans {
  const linear = (v: number) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const shown = 1 / Math.max(1, scale);
  const x0 = Math.round((width * (1 - shown)) / 2);
  const x1 = Math.max(x0 + 2, Math.round(width - (width * (1 - shown)) / 2));
  const y0 = Math.round((height * (1 - shown)) / 2);
  const y1 = Math.max(y0 + 2, Math.round(height - (height * (1 - shown)) / 2));
  const split = Math.min(x1 - 1, Math.max(x0 + 1, Math.round(x0 + (x1 - x0) * phoneX)));
  const skyTo = Math.max(y0 + 1, Math.round(y0 + (y1 - y0) * PHONE_SOLID.plate.skyShare));
  const mean = (fromX: number, toX: number, fromY: number, toY: number): Mean => {
    let r = 0; let g = 0; let b = 0; let n = 0;
    for (let y = fromY; y < toY; y += 1) for (let x = fromX; x < toX; x += 1) {
      const i = 4 * (y * width + x);
      r += linear(pixels[i]); g += linear(pixels[i + 1]); b += linear(pixels[i + 2]); n += 1;
    }
    const round = (v: number) => Math.round((v / Math.max(1, n)) * 1000) / 1000;
    return { r: round(r), g: round(g), b: round(b) };
  };
  return { left: mean(x0, split, y0, y1), right: mean(split, x1, y0, y1), above: mean(x0, x1, y0, skyTo), around: mean(x0, x1, y0, y1) };
}

/** The shine on the glass for a frame: the three backgrounds' numbers, worked from the pane's place and the plate's sky. */
export interface GlassShine {
  /** The light's colour, 0 to 255 a channel. */
  colour: { r: number; g: number; b: number };
  /** The streak: where its middle lies along the slanted run (a share), its half width (a share), its opacity. */
  streak: { angleDeg: number; at: number; half: number; strength: number };
  /** The sky's light from the top edge: how far down it reaches (a share of the height) and its opacity at the edge. */
  sky: { reach: number; strength: number };
  /** The rim: its width in film px and its opacity. */
  rim: { px: number; strength: number };
}

export function glassShine(pane: FilmRect, plate: PlateMeans | null = null): GlassShine {
  const { colour, streak, sky, rim, plateGain, least } = PHONE_SOLID.shine;
  let tint: { r: number; g: number; b: number } = colour;
  let scale = 1;
  if (plate) {
    const top = Math.max(plate.above.r, plate.above.g, plate.above.b);
    if (top > 0) {
      // The sky's own hue, half way to white: a reflection on glass keeps the lamp's colour but not all of it.
      const half = (v: number) => Math.round(255 * (0.5 + (0.5 * v) / top));
      tint = { r: half(plate.above.r), g: half(plate.above.g), b: half(plate.above.b) };
    }
    scale = Math.min(1, Math.max(least, luminance(plate.above) * plateGain));
  }
  const across = (pane.x + pane.width / 2) / FILM_PAGE.width - 0.5;
  const round = (v: number) => Math.round(v * 10000) / 10000;
  return {
    colour: tint,
    streak: { angleDeg: streak.angleDeg, at: round(streak.at - across * streak.slide), half: streak.width / 2, strength: round(streak.strength * scale) },
    sky: { reach: sky.reach, strength: round(sky.strength * scale) },
    rim: { px: Math.max(1, (rim.px * pane.height) / APP_FRAMES.iphone.height), strength: round(rim.strength * scale) },
  };
}
