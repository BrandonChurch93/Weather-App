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
  /** The light: the sky's fill, a warm key from the upper left (the street's lamps), a cool edge from the right. */
  lights: {
    fill: { colour: 0x8f9bb5, strength: 0.9 },
    key: { colour: 0xffd9b0, strength: 2.6, from: { x: -0.7, y: 0.8, z: 0.9 } },
    edge: { colour: 0x9fbcff, strength: 2.2, from: { x: 1, y: 0.15, z: 0.25 } },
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
