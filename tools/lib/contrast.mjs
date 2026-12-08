// The contrast of an ink over its ground as a browser draws it (kit/spec/SCREENS.md section 8: the contrast formula of
// the Web Content Accessibility Guidelines 2.1, "worked for a grey ground"). An ink that is a share of white, or a colour
// shown at a share, is MIXED WITH ITS GROUND IN sRGB, as a browser composes it, and the luminance of the mix is read
// after; the ground is a grey of the luminance given. The kit's five limits (0.183 under white, 0.141 under 85% white,
// 0.115 under 76%, 0.109 under 74%, 0.099 under #9ad6ff) are this arithmetic at 4.5 to 1, to three places
// (tests/tools-contrast.test.mjs). Mixing the two luminances instead (in linear light) is not what is drawn and is too
// kind to every ink under white: 0.155 for 85% white where the kit has 0.141.

/** A channel of sRGB, 0 to 1, as linear light; and back. */
const toLinear = (channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
const toSrgb = (light) => (light <= 0.0031308 ? 12.92 * light : 1.055 * light ** (1 / 2.4) - 0.055);

/** The three channels of an ink: a share of white (a number), or a colour as `#rrggbb`. */
function channelsOf(ink) {
  if (typeof ink === 'number') return { channels: [1, 1, 1], share: ink };
  const hex = /^#([0-9a-f]{6})$/i.exec(ink);
  if (!hex) throw new Error(`An ink is a share of white or a colour as #rrggbb: ${ink}`);
  return { channels: [0, 2, 4].map((at) => parseInt(hex[1].slice(at, at + 2), 16) / 255), share: 1 };
}

/**
 * The contrast, 1 to 21, of `ink` over a grey ground of relative luminance `ground`. `shown` is the share the ink is
 * shown at over its own (an opacity above it), 1 when none.
 */
export function contrastOf(ink, ground, shown = 1) {
  const { channels, share } = channelsOf(ink);
  const alpha = Math.min(1, Math.max(0, share * shown));
  const grey = toSrgb(ground);
  const [r, g, b] = channels.map((channel) => toLinear(alpha * channel + (1 - alpha) * grey));
  const mixed = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const [light, dark] = mixed >= ground ? [mixed, ground] : [ground, mixed];
  return (light + 0.05) / (dark + 0.05);
}

/** The largest luminance of a grey ground at which `ink` still stands at `ratio` to 1 (by halving; the contrast falls as the ground rises to the ink's own). */
export function groundLimitOf(ink, ratio = 4.5, shown = 1) {
  let low = 0; let high = 1;
  for (let step = 0; step < 60; step += 1) {
    const middle = (low + high) / 2;
    if (contrastOf(ink, middle, shown) >= ratio) low = middle; else high = middle;
  }
  return low;
}
