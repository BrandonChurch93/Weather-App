// The pans of ice on the water (kit/spec/MOTION.md 3.18: "pans of ice", which "ride the swell, turn up to 1° and
// back, and nudge each other"; the part `cold-ice-pans` of the unit `cold`; the lead's fault 145, Dec 6, 2026).
// Each pan is a low heap of clear lumps afloat, drawn by the sea's own pass (./shaders.ts, backgroundFrag) as the
// plate of ice is (./ice.ts): no pass, no target and no body of its own. THE SECOND LOOK (the lead's eye of Dec 6,
// 2026, 7:05 PM MT: "wafers with a clean wall where the picture has low heaps of clear lumps with beads of light;
// no image in the water; nine of one kind evenly spread"): the water shows through a pan and keeps half its waves,
// pale crumbs lie ragged along its broken edge, beads of light stand on its lumps, a short broken image lies in
// the water before it, and the sea close round it is darker (the water line). There is no wall and no lip. The pipeline hands the field's place by
// one uniform, uPans (the x and z of the sculpture's place and how far the sculpture is here, 0 to 1); with 0
// there nothing of this is read, so every other kind's sea is what it was, to the bit.
//
// THE PLAIN LEVEL. What it lacks: the pans' push against each other (they may pass through one another), their
// ride on the sea's own height (each rides a cycle of its own), the ice seen through the water under its edge, the
// lumps as raised bodies with a shade and a height of their own (they are drawn on the water's face), cracks and
// trapped air.
//
// THE COST (the lead's debt of Dec 6, 2026, 8:55 PM MT: `cold` at 3 % or under). The first look read two outlines
// a pan (its top and its base, an arc tangent and three sines each) for nine pans; this one reads ONE outline a pan
// for six, with no arc tangent and no sine: the outline's waves are whole doublings of the angle, worked from the
// point's own cosine and sine by products, and each pan's phases are written into the list as cosines and sines.

export const PANS = {
  // How many pans lie in the field (READ on approved Cold: six that can be told apart, and loose bits).
  pans: 6,
  // The field, m from the sculpture's place: the pans lie this far either side of it across the view, and from
  // `behindM[0]` to `behindM[1]` behind it, away from the eye (the close view of this kind stands 0.55 m from a
  // sculpture 0.318 m wide and 0.26 m over the sea, so the nearest water it shows is 1.1 m behind the sculpture).
  // READ on approved Cold: pans from column 480 to column 2580 of 2816, 155 to 265 rows under the horizon.
  acrossM: 1.15, behindM: [1.55, 3.3] as [number, number],
  // A pan: half its width, m, and its depth along the view as a share of its width. They are NOT of one kind
  // (READ on approved Cold: one pan 320 px wide, the rest 60 to 140 px): the pan of the strip `large` is of the
  // largest size, the others lie between the least and `smallMost` of the way to it, most of them small (the
  // size's share is to the power `sizeFew`). And they are not evenly spread: each lies anywhere in `stripShare` of
  // its own strip across the field (1: strips that touch).
  halfM: [0.035, 0.2] as [number, number], sizeFew: 1.6, smallMost: 0.42, large: 1, stripShare: 0.9, deep: 1.0,
  // The edge is not round: the radius wanders by `wander` of itself, as the sum of three waves round the pan, each
  // of twice the turns of the one before from `lobes[0]` (so they are worked by doubling the angle, with no sine),
  // with these shares, each from a phase that is the pan's own.
  wander: 0.3, lobes: [2, 4, 8] as [number, number, number], shares: [0.5, 0.32, 0.18] as [number, number, number], phaseK: [1, 2.3, 4.1] as [number, number, number],
  // The edge is soft over this, m, and never less than a pixel's footprint.
  softM: 0.001,
  // The share of the waves' slope put out on a pan (1: a flat mirror; the first look's 0.9 made a wafer).
  rigid: 0.5,
  // The ice's own colour: the frame's light as the plate of ice takes it (the sky's two fills times `fill`, and the
  // sun on a level face) times `albedo`.
  fill: 1.4, albedo: [0.82, 0.88, 0.95] as [number, number, number],
  // The crumbs: they lie in a band inside the edge, `rimShare` of the radius wide, its inner line broken by the
  // world's noise at `patchM` metres to a tile by `crustLump` (read on the pan itself, so it travels and turns
  // with it), from `crustFrom[0]` to `crustFrom[1]`; they cover `rim` of the face there, and the clear lumps inside
  // `face` of it times `patch[0]` to `patch[1]` by the same noise (the rest is the water seen through the ice).
  rimShare: 0.5, patchM: 0.09, patchSlice: 0.29, crustLump: 1.3, crustFrom: [0.35, 0.65] as [number, number], rim: 0.9, face: 0.3, patch: [0.0, 2.0] as [number, number],
  // The eye is low, so a pan's face is seen about a tenth as deep as it is wide: the noise is read this much
  // slower along the line from the eye to the pan's middle than across it, and the lumps and grains come out about as tall as wide in the view.
  lumpDeep: 0.12,
  // The broken edge: over the outer `biteShare` of the radius the same noise bites the pan away where it is under
  // `bite` (soft over `biteSoft`), so the outline is ragged and bits stand off it; the crumbs are thin where
  // their grain is low (`crustThin` of the cover, whole from `crustWhole[0]` to `crustWhole[1]` of the grain).
  bite: 0.47, biteShare: 0.45, biteSoft: 0.08, crustThin: 0.12, crustWhole: [0.38, 0.6] as [number, number],
  // The grain: the crumbs' colour is times `grain[0]` to `grain[1]` by the world's noise at `grainM` metres to a
  // tile. THE BEADS OF LIGHT: where that noise's second channel is high (from `glintFrom`) a lump gives the light
  // back as a point, `bead` times the ice's colour, on the clear lumps as on the crumbs.
  // The grain is read sheared (`grainShear` of the way along the view is added across it), so where the image is
  // longer than a tile its rows do not stand one under another.
  grainM: 0.035, grainSlice: 0.67, grainShear: 0.37, grain: [0.2, 1.25] as [number, number], glintFrom: [0.54, 0.62] as [number, number], bead: 4.0,
  // The water line: the sea round a pan is darker by this share at the edge, falling over this, m, and not read
  // farther than `lineReach` times that from the pan.
  lineDark: 0.45, lineM: 0.03, lineReach: 3,
  // Its image in the water: before a pan, toward the eye, the sea holds `image` of the ice's colour at the pan's
  // edge, falling over `imageM` metres, and only where the grain's noise is high (from `imageBreak[0]` to
  // `imageBreak[1]`: the same read as the crumbs', so it costs nothing more): short broken flecks, not a smear.
  // The eye is low, so a short image lies long on the water: not read farther than `imageReach` times `imageM`.
  // And it lies under the pan alone: whole within `imageSide[0]` of the pan's half width to either side of its
  // middle, gone at `imageSide[1]`.
  image: 0.4, imageM: 0.14, imageReach: 2.5, imageBreak: [0.5, 0.72] as [number, number], imageSide: [0.6, 1.0] as [number, number],
  // The ride: each pan goes round a circle of `nudgeM` metres and turns `rockDeg` degrees and back, `turns` whole
  // turns in the loop, from a phase of its own.
  nudgeM: 0.01, rockDeg: 1, turns: 1,
  // The field's bound: no pan is read farther than this from the field's own box, m.
  boundM: 0.12,
  // The pans' own numbers come from this whole number (a hash, the same on every machine: no clock, no random number).
  seed: 8540,
} as const;

/** A place's own number, 0 to 1: a whole-number hash (the same on every machine). */
export function panHash(n: number): number {
  let x = n >>> 0;
  x ^= x >>> 16; x = Math.imul(x, 0x7feb352d) >>> 0; x ^= x >>> 15; x = Math.imul(x, 0x846ca68b) >>> 0; x ^= x >>> 16;
  return (x >>> 0) / 4294967295;
}

/** The pans: for each, its place across and toward the eye (m from the sculpture's place), half its width, m, and its phase (0 to 1). */
export function panList(): [number, number, number, number][] {
  const out: [number, number, number, number][] = [];
  for (let i = 0; i < PANS.pans; i++) {
    const h = (k: number) => panHash(PANS.seed + i * 7 + k);
    // One pan to each strip across the field, so no two lie on one another's line of sight by chance alone.
    const x = PANS.acrossM * (2 * ((i + 0.5 + PANS.stripShare * (h(1) - 0.5)) / PANS.pans) - 1);
    const z = -(PANS.behindM[0] + (PANS.behindM[1] - PANS.behindM[0]) * h(2));
    const share = i === PANS.large ? 1 : PANS.smallMost * Math.pow(h(3), PANS.sizeFew);
    const half = PANS.halfM[0] + (PANS.halfM[1] - PANS.halfM[0]) * share;
    out.push([x, z, half, h(4)]);
  }
  return out;
}

const f = (v: number, d = 4) => v.toFixed(d);
const ROCK = (PANS.rockDeg * Math.PI) / 180;
const REACH = 1 + PANS.wander;
const TAU = 2 * Math.PI;
const turn = (a: number) => `vec2(${f(Math.cos(a), 5)}, ${f(Math.sin(a), 5)})`;

/** The pans' list, each pan's phases as cosines and sines, and one pan's edge (functions of the sea's fragment). */
export const PANS_LIST_GLSL = /* glsl */ `
const vec4 PANS_LIST[${PANS.pans}] = vec4[${PANS.pans}](${panList().map((p) => `vec4(${f(p[0], 5)}, ${f(p[1], 5)}, ${f(p[2], 5)}, ${f(p[3], 5)})`).join(', ')});
// Each pan's own phase of the ride, and the phases of its edge's three waves: the cosine and the sine of each.
const vec2 PANS_RIDE[${PANS.pans}] = vec2[${PANS.pans}](${panList().map((p) => turn(TAU * p[3])).join(', ')});
const vec2 PANS_EDGE[${PANS.pans * 3}] = vec2[${PANS.pans * 3}](${panList().map((p) => PANS.phaseK.map((k) => turn(TAU * p[3] * k)).join(', ')).join(', ')});
// How far 'q' (m from a pan's middle) lies from that middle in the pan's own measure, and the pan's edge that way, m.
// 'rock' is the pan's small turn, radians (its cosine is taken as 1 less half its square). No arc tangent and no
// sine: the point's own cosine and sine, doubled three times.
float panReach(vec2 q, int i, float wide, float rock, out float edge){
  vec2 e = vec2(q.x, q.y / ${f(PANS.deep)}); float r = length(e);
  vec2 a1 = e / max(r, 1e-6); a1 = vec2(a1.x * (1.0 - 0.5 * rock * rock) - a1.y * rock, a1.y * (1.0 - 0.5 * rock * rock) + a1.x * rock);
  vec2 a2 = vec2(a1.x * a1.x - a1.y * a1.y, 2.0 * a1.x * a1.y);
  vec2 a4 = vec2(a2.x * a2.x - a2.y * a2.y, 2.0 * a2.x * a2.y);
  vec2 a8 = vec2(a4.x * a4.x - a4.y * a4.y, 2.0 * a4.x * a4.y);
  vec2 p0 = PANS_EDGE[3 * i]; vec2 p1 = PANS_EDGE[3 * i + 1]; vec2 p2 = PANS_EDGE[3 * i + 2];
  edge = wide * (1.0 + ${f(PANS.wander)} * (${f(PANS.shares[0], 3)} * (a2.y * p0.x + a2.x * p0.y) + ${f(PANS.shares[1], 3)} * (a4.y * p1.x + a4.x * p1.y) + ${f(PANS.shares[2], 3)} * (a8.y * p2.x + a8.x * p2.y)));
  return r;
}
`;

/** A pan's place in the sea's fragment: `pan` (0 to 1, on a pan), `panRim` (how far out to its edge), `panImage` (its image in the water before it) and `panLine` (the water line), and the slopes held. Laid after the slopes are read. */
export const PANS_SLOPE_GLSL = /* glsl */ `
    float pan = 0.0; float panRim = 0.0; float panImage = 0.0; float panLine = 0.0; float panOwn = 0.0; vec2 panQ = vec2(0.0); vec2 panDir = vec2(0.0, -1.0);
    vec2 nRel = p.xz - uPans.xy;
    if(uPans.z > 0.0 && abs(nRel.x) < ${f(PANS.acrossM + PANS.halfM[1] * REACH + PANS.boundM)} && nRel.y > -${f(PANS.behindM[1] + PANS.halfM[1] * REACH + PANS.boundM)} && nRel.y < -${f(PANS.behindM[0] - PANS.halfM[1] * REACH - PANS.boundM - PANS.imageM * PANS.imageReach)}){
      float nSoft = max(${f(PANS.softM, 5)}, foot);
      float nTop = 0.0; float nOut = 1e9; float nRock = 0.0; float nBefore = 0.0;
      vec2 nLoop = vec2(cos(6.2831853 * ${f(PANS.turns, 1)} * uLoop), sin(6.2831853 * ${f(PANS.turns, 1)} * uLoop));
      for(int i = 0; i < ${PANS.pans}; i++){
        vec4 pn = PANS_LIST[i]; vec2 own = PANS_RIDE[i];
        vec2 ride = vec2(own.x * nLoop.x - own.y * nLoop.y, own.y * nLoop.x + own.x * nLoop.y); // the cosine and sine of the pan's phase now
        vec2 q0 = p.xz - (uPans.xy + pn.xy + ${f(PANS.nudgeM, 5)} * ride);
        // Across the view and along it (away from the eye): the pan with its water line fills a box, and its image a strip before it.
        float qa = q0.x * along.y - q0.y * along.x; float qt = dot(q0, along); float far = pn.z * ${f(REACH)} + ${f(PANS.lineM * PANS.lineReach, 5)};
        if(abs(qa) <= far && qt <= far && qt >= -(pn.z * ${f(REACH)} + ${f(PANS.imageM * PANS.imageReach, 5)})){ // clear of this pan: nothing of it is read
          float rock = ${f(ROCK, 5)} * ride.y;
          float e0; float r0 = panReach(q0, i, pn.z, rock, e0);
          float top = 1.0 - smoothstep(e0 - nSoft, e0 + nSoft, r0);
          if(top > nTop){ panRim = clamp(1.0 - (e0 - r0) / max(e0 * ${f(PANS.rimShare)}, 1e-6), 0.0, 1.0); panOwn = pn.w; panQ = q0; panDir = safeNormalize2(p.xz - q0 - uCamPos.xz); nRock = rock; }
          nTop = max(nTop, top);
          if(r0 - e0 < nOut){
            nOut = max(r0 - e0, 0.0);
            nBefore = step(0.0, -qt) * (1.0 - smoothstep(${f(PANS.imageSide[0])} * pn.z, ${f(PANS.imageSide[1])} * pn.z, abs(qa)));
            // Off every pan the grain is read on the nearest one, so its image breaks as its crumbs do.
            if(nTop <= 0.0){ panOwn = pn.w; panQ = q0; panDir = safeNormalize2(p.xz - q0 - uCamPos.xz); nRock = rock; }
          }
        }
      }
      pan = nTop * uPans.z;
      // Both fall to nothing at their reach (not to a small share that never ends), so the colour's piece is not read beyond it.
      panLine = (1.0 - nTop) * uPans.z * max(exp(-nOut / ${f(PANS.lineM, 5)}) - ${f(Math.exp(-PANS.lineReach), 5)}, 0.0) * ${f(1 / (1 - Math.exp(-PANS.lineReach)), 5)};
      // Its image: before the pan (broken into flecks where the colour is laid).
      panImage = (1.0 - nTop) * uPans.z * nBefore * max(exp(-nOut / ${f(PANS.imageM, 5)}) - ${f(Math.exp(-PANS.imageReach), 5)}, 0.0) * ${f(1 / (1 - Math.exp(-PANS.imageReach)), 5)};
      panQ = vec2(panQ.x - nRock * panQ.y, panQ.y + nRock * panQ.x);
      float nHeld = 1.0 - ${f(PANS.rigid)} * pan;
      sl *= nHeld; slow *= nHeld;
    }
`;

/** The pans' colour over the sea's. Laid after the sea's colour is whole, before the pads of slush, the plate of ice and the far join. */
export const PANS_COLOUR_GLSL = /* glsl */ `
    if(uPans.z > 0.0 && pan + panImage + panLine > 0.0){
      Light nL = light(p, vec3(0.0, 1.0, 0.0));
      vec3 nBody = (0.5 * (nL.zenith + nL.horizon) * ${f(PANS.fill, 3)} + nL.sun * max(nL.sunDir.y, 0.0)) * vec3(${PANS.albedo.map((v) => f(v, 3)).join(', ')});
      vec2 nQ = vec2(panQ.x * panDir.y - panQ.y * panDir.x, (panQ.x * panDir.x + panQ.y * panDir.y) * ${f(PANS.lumpDeep)});
      float nPatch = textureLod(uNoise, vec3(nQ / ${f(PANS.patchM, 5)} + panOwn * 7.0, ${f(PANS.patchSlice)}), 0.0).r;
      vec2 nGrain2 = textureLod(uNoise, vec3(vec2(nQ.x + ${f(PANS.grainShear)} * nQ.y, nQ.y) / ${f(PANS.grainM, 5)} + panOwn * 3.0, ${f(PANS.grainSlice)}), 0.0).rg;
      float nGrain = nGrain2.x; float nBead = smoothstep(${f(PANS.glintFrom[0])}, ${f(PANS.glintFrom[1])}, nGrain2.y);
      float nCrust = smoothstep(${f(PANS.crustFrom[0])}, ${f(PANS.crustFrom[1])}, panRim + ${f(PANS.crustLump)} * (nPatch - 0.5));
      float nBite = smoothstep(0.0, ${f(PANS.biteSoft)}, nPatch - ${f(PANS.bite)} * smoothstep(${f(1 - PANS.biteShare)}, 1.0, panRim));
      nCrust *= mix(${f(PANS.crustThin)}, 1.0, smoothstep(${f(PANS.crustWhole[0])}, ${f(PANS.crustWhole[1])}, nGrain));
      float nCover = nBite * pan * mix(clamp(${f(PANS.face)} * mix(${f(PANS.patch[0])}, ${f(PANS.patch[1])}, nPatch), 0.0, 1.0), ${f(PANS.rim)}, nCrust);
      col *= 1.0 - ${f(PANS.lineDark)} * panLine;
      col = mix(col, nBody * mix(${f(PANS.grain[0])}, ${f(PANS.grain[1])}, nGrain), nCover);
      col += nBody * (${f(PANS.bead)} * nBead * nBite * pan + ${f(PANS.image)} * panImage * smoothstep(${f(PANS.imageBreak[0])}, ${f(PANS.imageBreak[1])}, nGrain));
    }
`;
