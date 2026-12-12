// THE BLAZE under the Moon screen's ball. A FIRST FORM, Dec 12, 2026 (the lead, 3:50 PM MT: approved Desktop 08 Moon
// has a bright broken blaze on the water under the ball; ours has none). Found on FAMILY's 3bf2976b beside the
// picture: the ball's image in the water was a thin pale line of its rim. The lit part's image is in the mirror the
// sea reads, but that near the eye the sea gives back a few hundredths of what it mirrors (Fresnel's share), so a
// cream crescent comes out near black. The picture's water holds the lit part's light whole, broken by the waves.
// So, on a frame that stands the part named here, the sea keeps what is BRIGHT in the image it mirrors at a share of
// its own light, over what Fresnel gave: the image is read where the waves already carry it, so the blaze is broken
// by them as the rim's line is. from: the image's brightest channel where the keeping begins and is whole (the lit
// part alone: the ball's dark glass and the sky in it stay as they were). gain: the share kept.
// On every frame without that part the uniform is 0, nothing is read and the sea is as it was to the bit.
export const BLAZE = { part: 'moon-ball', gain: 0.8, from: [0.45, 0.8] } as const;

/** The share the sea keeps of the bright image, for a frame's objects: the gain where the named part stands, 0 without it. */
export function blazeOf(objects: readonly { part: string }[]): number {
  return objects.some((object) => object.part === BLAZE.part) ? BLAZE.gain : 0;
}

/** GLSL, after the sea's colour is made from the mirror m and the mirror's share F. */
export const BLAZE_GLSL = /* glsl */ `
    if(uBlaze > 0.0) col += m.rgb * (smoothstep(${BLAZE.from[0].toFixed(3)}, ${BLAZE.from[1].toFixed(3)}, max(m.r, max(m.g, m.b))) * uBlaze * (1.0 - F));
`;
