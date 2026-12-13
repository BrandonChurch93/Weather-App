// The sea's road of light under a kind's warm sky light (the sky's SUN_GLOW, ../sky/constants.ts). A FIRST FORM,
// Dec 12, 2026. Found on 21a19310 (the sky's light of agent/sky-hot-glow 274f1d48) beside the approved Showcase
// Hot: the picture's sea holds a blown gold road from the line to the frame's foot under the sculpture, a quarter of
// the frame wide; ours was an unlit brown sea under a gold sky. The sky's light is painted in the seen sky alone
// (the panorama the sea gives back is not handed it), so the sea reads the same two bells itself, along the ray
// each wave mirrors: on a level sea that is the light's own image, and each wave's tilt carries the read up and
// down the light, which is what draws a road out of a lamp (a glitter path: every facet that mirrors the lamp to
// the eye is lit, and they lie along the line under it; https://en.wikipedia.org/wiki/Sun_glitter).
// `gain`: the share of the sky's light the sea gives back in that read, before its own mirror share (Fresnel's and
// the fall toward the frame's foot, as for the sky it gives back): at rest, and with the camera close (the sea's own
// nearness, uClose). MEASURED by eye on the live Desktop page at Hot's own hour (7:15 PM): at 1 a faint warm haze
// behind the plates; at 6 a clear gold road, but the day icon standing in it was washed to a pale disc, its rays
// lost on the bright sea; so 3 at rest, where the week's row stands in the road. Close, 6 drowned the sea's own
// sparkle trail under the sun (the sunny sea's glitter, ./sunny.ts, which main already drew there) in an even cream
// wash, further from the picture than main was; so 1.5 close: a warm bed under the trail, the trail left to stand.
// The uniforms are the sky's own (uSunGlow 0, 0, 0 in every kind but the named one, and on a layout whose share is
// 0): nothing is read there and the sea is as it was to the bit.
export const GLOW_ROAD = { gain: [3, 1.5] } as const;

/** GLSL, after the sky the sea gives back is read into sky from the ray rSky; close is the sea's nearness, 0 to 1. */
export const GLOW_ROAD_GLSL = /* glsl */ `
    if(uSunGlow.x > 0.0) sky += skySunGlow(rSky) * mix(${GLOW_ROAD.gain[0].toFixed(3)}, ${GLOW_ROAD.gain[1].toFixed(3)}, close);
`;
