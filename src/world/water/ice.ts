// The plate of ice on the water (kit/spec/MOTION.md 3.11; the part `ice-plate` of the unit `ice`; the lead's D300).
// A round rigid sheet lying in the sea, drawn by the sea's own pass (./shaders.ts, backgroundFrag): no pass, no
// target and no body of its own. Where the water lies under the plate the waves' slope is all but put out (a flat
// wet face that gives the sky back sharp), the ice's own pale scatter of the frame's light covers a share of it,
// most at the frosted rim, and the sea close round it is darker (the water line). The pipeline hands the plate's
// place by one uniform, uIcePlate (x, z, the radius in metres, and how far the plate is here, 0 to 1); with 0
// there nothing of this is read, so every other kind's sea is what it was, to the bit.
//
// THE PLAIN LEVEL. What it lacks: the plate seen through the water under its edge, the
// beads and pellets that lie on it and the stars of the drips (the rain's `ice-fall`), cracks and trapped air in
// the ice, its ride on the swell as one piece (it lies still), and the image of the icicles in its wet face read
// tighter than the sea's.

import { f } from './num';

export const ICE_PLATE = {
  // The edge is not a circle: the radius wanders by `wander` of itself, as the sum of three waves round the plate
  // (`lobes` turns each, with these shares and these phases, radians), so the plate is one irregular sheet.
  wander: 0.035, lobes: [3, 7, 13] as [number, number, number], shares: [0.55, 0.3, 0.15] as [number, number, number], phases: [0.6, 2.1, 4.4] as [number, number, number],
  // The edge is soft over this, m, and never less than a pixel's footprint.
  softM: 0.0006,
  // The plate's thickness over the water, a share of its radius: the eye's ray meets the plate's top that much
  // higher than the sea, so the near edge shows a wall (the frosted rim's height). READ on the approved Freezing
  // Rain and Sleet: the plate about 2470 px wide, its near wall about 22 px high.
  thick: 0.018,
  // The share of the waves' slope put out on the plate (1: a flat mirror; the rest is the wet face's own unevenness).
  rigid: 0.93,
  // The ice's own colour: the frame's light (the sky's two fills, times `fill`, as the crowns' broken water takes
  // them, and the sun: on a level face for the top, and for the wall by how far it faces the sun, times `key`)
  // times `albedo`. A fit by eye on the one approved picture.
  fill: 4.0, key: 1.5, albedo: [0.5, 0.56, 0.62] as [number, number, number],
  // Frost is white. It keeps only this share of the colour of the light on it (the rest is that light's grey), and
  // it is never darker than `over` times what the wet face gives back at the same place (the sea's own read of the
  // sky there, held to the same share of its colour): under a sky that is deep blue overhead and pale at the line
  // the plate was one saturated blue disc, darker than the sea round it (KINDS, Dec 12, 2026, the film's close-up).
  hue: 0.35, over: 1.7,
  // How much of the face that colour covers (the rest is the wet face's mirror), how much of the rim and of the wall.
  // The face's share is times `patch[0]` to `patch[1]` by the world's noise at `patchM` metres to a tile (a still
  // slice): frost lies on the wet face in patches.
  face: 0.5, rim: 0.55, wall: 0.97, patchM: 0.31, patchSlice: 0.71, patch: [0.3, 1.7] as [number, number],
  // The patches are told apart: the noise is spread from `patchFrom[0]` (no frost) to `patchFrom[1]` (the most) before
  // it is used, and the clear ice between them is darker than the wet sea, `clear` of it (one looks into the plate).
  patchFrom: [0.38, 0.62] as [number, number], clear: 0.72,
  // The rim: the frosted band inside the edge, this share of the radius wide.
  rimShare: 0.02,
  // The frost's grain: the rim's and the wall's colour is times `grain[0]` to `grain[1]` by the world's noise read
  // on the plate at two sizes (`grainM` metres to a tile each, the second turned by `grainTurn` radians, two still
  // slices: no tile's repeat shows; the face's by `faceGrain`), and where both are high the frost glints (`glint`
  // times, from `glintFrom`).
  grainM: [0.047, 0.0313] as [number, number], grainTurn: 0.61, grainSlice: [0.37, 0.83] as [number, number], grain: [0.45, 1.5] as [number, number], faceGrain: [0.6, 1.4] as [number, number], glintFrom: [0.36, 0.46] as [number, number], glint: 1.5,
  // The wall from the water line up to its lip: it faces the side, so it takes `wallFill` of the fills; this share
  // of the frost's colour at its foot and at its lip, the rise between them over `wallRise` of its height (the
  // lower part is the dark foot), and the lip itself (the top `lipFrom` of the wall) brighter by `lip`.
  wallFill: 0.6, wallFoot: 0.1, wallLip: 1.3, wallRise: [0.35, 0.9] as [number, number], lipFrom: 0.85, lip: 2.0,
  // The water line: the sea round the plate is darker by this share at the edge, falling over this, m.
  lineDark: 0.85, lineM: 0.008,
  // The lip's points: round points of light on the lip, `points` places round the plate, one in each at a place and
  // of a size and a light that are the place's own (a hash of its number: no clock, no random number). Each is a
  // round disc in the frame, `pointPx[0]` to `pointPx[1]` px in radius (most are small: the size's share is
  // squared), soft over the outer `pointSoft` of it, set in from the edge by up to `pointInset` of the radius, of
  // the wall's light times `point`, times a share that is the place's own to the power `pointFew` (a few bright,
  // most faint). The lip that faces away from the eye keeps `pointFar` of them (the picture's far rim holds few),
  // rising to all over `pointFace` of how far the lip faces the eye.
  points: 180, pointJitter: 0.8, pointPx: [1.6, 5.0] as [number, number], pointSoft: 0.45, pointInset: 0.012, point: 9.0, pointFew: 3.0, pointFar: 0.15, pointFace: [-0.3, 0.5] as [number, number],
  // Their images in the water under them: each point again where the sea gives its place back (the same formula,
  // mirrored in the water; the plate is the sea's own drawing, so the mirror target holds nothing of it to read),
  // drawn out `imageTall` times along the view, at `image` of the point's light. Tried and dropped (trial i5): the
  // image moved by the waves' slope, which drew wiggling threads, not points.
  imageTall: 5.0, image: 0.4,
  // The ripples at its edge: rings of slope `rippleSlope` that leave the edge, `rippleM` metres long, gone over
  // `rippleReachM`, `rippleTurns` whole turns in the loop.
  rippleSlope: 0.06, rippleM: 0.012, rippleReachM: 0.05, rippleTurns: 12,
} as const;

/** The plate's place in the sea's fragment: `ice` (0 to 1, on the plate's top), `iceRim` (on its rim), `iceWall` (on its near wall, `iceUp` from the water line, 0, to its lip, 1) and `iceLine` (the water line), and the slopes held. Laid after the slopes are read. */
export const ICE_PLATE_SLOPE_GLSL = /* glsl */ `
    float ice = 0.0; float iceRim = 0.0; float iceWall = 0.0; float iceLine = 0.0; float iceUp = 0.0; float iceSea = 0.0; vec2 iceAt = p.xz; vec2 iceImg = p.xz;
    if(uIcePlate.w > 0.0){ // a plain if: a loop of one turn was tried here and bought nothing (see out/looks/water/RECIPE.md)
      // Where the eye's ray meets the plate's top, the plate's thickness over the sea.
      float iShift = uIcePlate.z * ${f(ICE_PLATE.thick)} * length(d.xz) / max(-d.y, 1e-4);
      iceAt = p.xz - along * iShift;
      float iSoft = max(${f(ICE_PLATE.softM, 5)}, foot);
      vec2 iq = iceAt - uIcePlate.xy; float ir = length(iq); float iEdge = icePlateEdge(iq);
      vec2 iq0 = p.xz - uIcePlate.xy; float ir0 = length(iq0); float iEdge0 = icePlateEdge(iq0);
      float iTop = 1.0 - smoothstep(iEdge - iSoft, iEdge + iSoft, ir);
      float iBase = 1.0 - smoothstep(iEdge0 - iSoft, iEdge0 + iSoft, ir0);
      ice = iTop * uIcePlate.w;
      iceRim = ice * smoothstep(iEdge * ${f(1 - ICE_PLATE.rimShare)}, iEdge, ir);
      iceWall = (1.0 - iTop) * iBase * uIcePlate.w;
      iceUp = 1.0 - clamp((ir - iEdge) / max(iShift, 1e-6), 0.0, 1.0);
      float iOut = max(ir0 - iEdge0, 0.0); float iSea = (1.0 - iTop) * (1.0 - iBase) * uIcePlate.w; iceSea = iSea;
      iceLine = iSea * exp(-iOut / ${f(ICE_PLATE.lineM, 5)});
      float iHeld = 1.0 - ${f(ICE_PLATE.rigid)} * max(ice, iceWall);
      sl *= iHeld; slow *= iHeld;
      sl += iq0 / max(ir0, 1e-6) * (iSea * ${f(ICE_PLATE.rippleSlope)} * exp(-iOut / ${f(ICE_PLATE.rippleReachM)}) * sin(6.2831853 * (iOut / ${f(ICE_PLATE.rippleM)} - ${f(ICE_PLATE.rippleTurns, 1)} * uLoop)));
      iceImg = p.xz + along * iShift;
    }
`;

/** The plate's edge, m from its middle, in the direction of `q`; a place's own number, 0 to 1 (a whole-number hash: the same on every machine); and the lip's points at `at` (functions of the sea's fragment). */
export const ICE_PLATE_EDGE_GLSL = /* glsl */ `
float icePlateEdge(vec2 q){
  float a = safeAtan(q.y, q.x);
  return uIcePlate.z * (1.0 + ${f(ICE_PLATE.wander)} * (${f(ICE_PLATE.shares[0], 3)} * sin(a * ${f(ICE_PLATE.lobes[0], 1)} + ${f(ICE_PLATE.phases[0], 3)}) + ${f(ICE_PLATE.shares[1], 3)} * sin(a * ${f(ICE_PLATE.lobes[1], 1)} + ${f(ICE_PLATE.phases[1], 3)}) + ${f(ICE_PLATE.shares[2], 3)} * sin(a * ${f(ICE_PLATE.lobes[2], 1)} + ${f(ICE_PLATE.phases[2], 3)})));
}
float iceHash(float n){ uint x = uint(n); x ^= x >> 16; x *= 0x7feb352du; x ^= x >> 15; x *= 0x846ca68bu; x ^= x >> 16; return float(x) / 4294967295.0; }
// The lip's points seen at the place 'at' of the plate's top: 'across' and 'down' are a pixel's size there, m, across the view and along it.
float icePoints(vec2 at, vec2 alongV, float across, float down){
  vec2 q = at - uIcePlate.xy; float n = ${f(ICE_PLATE.points, 1)};
  float k0 = floor((safeAtan(q.y, q.x) / 6.2831853 + 0.5) * n); float sum = 0.0;
  for(int i = -1; i <= 1; i++){
    float ku = k0 + float(i); float kw = mod(ku + n, n) * 3.0;
    float h1 = iceHash(kw + 1.0); float h2 = iceHash(kw + 2.0); float h3 = iceHash(kw + 3.0);
    float ak = ((ku + 0.5 + (h1 - 0.5) * ${f(ICE_PLATE.pointJitter, 3)}) / n - 0.5) * 6.2831853;
    vec2 dir = vec2(cos(ak), sin(ak));
    vec2 off = at - (uIcePlate.xy + dir * icePlateEdge(dir) * (1.0 - ${f(ICE_PLATE.pointInset)} * h3));
    float px = length(vec2(dot(off, vec2(-alongV.y, alongV.x)) / max(across, 1e-7), dot(off, alongV) / max(down, 1e-7)));
    float rad = mix(${f(ICE_PLATE.pointPx[0], 3)}, ${f(ICE_PLATE.pointPx[1], 3)}, h2 * h2);
    sum += safePow(h3, ${f(ICE_PLATE.pointFew, 3)}) * mix(${f(ICE_PLATE.pointFar, 3)}, 1.0, smoothstep(${f(ICE_PLATE.pointFace[0], 3)}, ${f(ICE_PLATE.pointFace[1], 3)}, -dot(dir, alongV))) * (1.0 - smoothstep(rad * ${f(1 - ICE_PLATE.pointSoft)}, rad, px));
  }
  return sum;
}
`;

const TURN = [Math.cos(ICE_PLATE.grainTurn), Math.sin(ICE_PLATE.grainTurn)];

/** The plate's colour over the sea's. Laid after the sea's colour is whole and before the far join. */
export const ICE_PLATE_COLOUR_GLSL = /* glsl */ `
    if(uIcePlate.w > 0.0 && ice + iceWall + iceSea > 0.0){
      Light iceL = light(p, vec3(0.0, 1.0, 0.0));
      vec3 iceFill = 0.5 * (iceL.zenith + iceL.horizon) * ${f(ICE_PLATE.fill, 3)};
      iceFill = mix(vec3(dot(iceFill, vec3(0.2126, 0.7152, 0.0722))), iceFill, ${f(ICE_PLATE.hue, 3)}); // frost is white
      vec3 iceLeast = mix(vec3(dot(sky, vec3(0.2126, 0.7152, 0.0722))), sky, ${f(ICE_PLATE.hue, 3)}) * ${f(ICE_PLATE.over, 3)}; // never darker than the wet face beside it
      vec3 iceTint = vec3(${ICE_PLATE.albedo.map((v) => f(v, 3)).join(', ')});
      vec2 iceOut = safeNormalize2(iceAt - uIcePlate.xy);
      vec3 iceBody = max((iceFill + iceL.sun * max(iceL.sunDir.y, 0.0)) * iceTint, iceLeast);
      vec3 iceSide = max((iceFill * ${f(ICE_PLATE.wallFill, 3)} + iceL.sun * (${f(ICE_PLATE.key, 3)} * max(dot(iceOut, iceL.sunDir.xz), 0.0))) * iceTint, iceLeast);
      vec3 icePoint = (iceFill + iceL.sun * ${f(ICE_PLATE.key, 3)}) * iceTint * ${f(ICE_PLATE.point, 3)};
      float iceG1 = textureLod(uNoise, vec3(iceAt / ${f(ICE_PLATE.grainM[0])}, ${f(ICE_PLATE.grainSlice[0])}), 0.0).r;
      float iceG2 = textureLod(uNoise, vec3(vec2(${f(TURN[0], 5)} * iceAt.x - ${f(TURN[1], 5)} * iceAt.y, ${f(TURN[1], 5)} * iceAt.x + ${f(TURN[0], 5)} * iceAt.y) / ${f(ICE_PLATE.grainM[1])}, ${f(ICE_PLATE.grainSlice[1])}), 0.0).r;
      float icePatch = smoothstep(${f(ICE_PLATE.patchFrom[0], 3)}, ${f(ICE_PLATE.patchFrom[1], 3)}, textureLod(uNoise, vec3(iceAt / ${f(ICE_PLATE.patchM)}, ${f(ICE_PLATE.patchSlice)}), 0.0).r);
      float iceFrostK = mix(${f(ICE_PLATE.grain[0], 3)}, ${f(ICE_PLATE.grain[1], 3)}, 0.5 * (iceG1 + iceG2)) + ${f(ICE_PLATE.glint, 3)} * smoothstep(${f(ICE_PLATE.glintFrom[0], 3)}, ${f(ICE_PLATE.glintFrom[1], 3)}, iceG1 * iceG2);
      float iceWallK = mix(${f(ICE_PLATE.wallFoot, 3)}, ${f(ICE_PLATE.wallLip, 3)}, smoothstep(${f(ICE_PLATE.wallRise[0], 3)}, ${f(ICE_PLATE.wallRise[1], 3)}, iceUp)) + ${f(ICE_PLATE.lip, 3)} * smoothstep(${f(ICE_PLATE.lipFrom, 3)}, 1.0, iceUp);
      vec3 iceTop = iceBody * mix(mix(${f(ICE_PLATE.faceGrain[0], 3)}, ${f(ICE_PLATE.faceGrain[1], 3)}, 0.5 * (iceG1 + iceG2)), iceFrostK, iceRim);
      vec3 iceFace = iceSide * (iceFrostK * iceWallK);
      float iceCover = ice * mix(clamp(${f(ICE_PLATE.face)} * mix(${f(ICE_PLATE.patch[0], 3)}, ${f(ICE_PLATE.patch[1], 3)}, icePatch), 0.0, 1.0), ${f(ICE_PLATE.rim)}, iceRim);
      col *= 1.0 - ${f(ICE_PLATE.lineDark)} * iceLine;
      col *= 1.0 - ${f(1 - ICE_PLATE.clear, 3)} * ice; // clear ice: darker than the wet sea
      col = mix(col, iceTop, iceCover);
      col = mix(col, iceFace, iceWall * ${f(ICE_PLATE.wall)});
      // The lip's points, on the plate and its wall, and their images drawn out in the water under them.
      float iceAcross = t * uPix;
      col += icePoint * (max(ice, iceWall) * icePoints(iceAt, along, iceAcross, foot) + iceSea * ${f(ICE_PLATE.image, 3)} * icePoints(iceImg, along, iceAcross, foot * ${f(ICE_PLATE.imageTall, 3)}));
    }
`;
