// The arithmetic of the legibility rule (kit/spec/SCREENS.md, section 8,
// Legibility over any sky): the contrast formula of the Web Content
// Accessibility Guidelines 2.1, worked for type that is a share of white
// over a grey ground. Pure numbers, no screen.

import { CONTRAST_FLOOR } from './settings';

/** One sRGB channel, 0 to 1, to linear light. */
export function toLinear(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

/** Linear light, 0 to 1, to one sRGB channel. */
export function fromLinear(light: number): number {
  return light <= 0.0031308 ? light * 12.92 : 1.055 * light ** (1 / 2.4) - 0.055;
}

/** Relative luminance of an sRGB colour, channels 0 to 1. */
export function luminance(red: number, green: number, blue: number): number {
  return 0.2126 * toLinear(red) + 0.7152 * toLinear(green) + 0.0722 * toLinear(blue);
}

/** Contrast of two relative luminances, 1 to 21. */
export function contrast(a: number, b: number): number {
  const [light, dark] = a >= b ? [a, b] : [b, a];
  return (light + 0.05) / (dark + 0.05);
}

/** Contrast of white type at a share of white (its opacity) over a grey ground of the given relative luminance. */
export function contrastOfWhiteShare(share: number, groundLuminance: number): number {
  const ground = fromLinear(groundLuminance);
  const drawn = share + (1 - share) * ground;
  return contrast(toLinear(drawn), groundLuminance);
}

/** Contrast of solid type of the given colour (`#rrggbb`) over a ground of the given relative luminance. */
export function contrastOfColour(hex: string, groundLuminance: number): number {
  const value = Number.parseInt(hex.slice(1), 16);
  return contrast(luminance(((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255), groundLuminance);
}

/** The brightest grey ground, as relative luminance, on which the type still has the floor contrast. */
export function groundLimit(contrastOver: (groundLuminance: number) => number, floor: number = CONTRAST_FLOOR): number {
  let low = 0;
  let high = 1;
  for (let step = 0; step < 40; step += 1) {
    const middle = (low + high) / 2;
    if (contrastOver(middle) >= floor) low = middle;
    else high = middle;
  }
  return low;
}
