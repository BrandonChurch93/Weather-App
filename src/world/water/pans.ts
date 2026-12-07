// The pans of ice on the water (kit/spec/MOTION.md 3.18: "pans of ice", which "ride the swell, turn up to 1° and
// back, and nudge each other"; the part `cold-ice-pans` of the unit `cold`; the lead's fault 145, Dec 6, 2026).
// Each pan is a thin flat sheet of ice afloat, drawn by the sea's own pass (./shaders.ts, backgroundFrag) as the
// plate of ice is (./ice.ts): no pass, no target and no body of its own. Under a pan the waves' slope is all but put
// out (a flat wet face that gives the sky back sharp), a crust of frost lies ragged along its edge, its near wall
// is a bright lip, and the sea close round it is darker (the water line). The pipeline hands the field's place by
// one uniform, uPans (the x and z of the sculpture's place and how far the sculpture is here, 0 to 1); with 0
// there nothing of this is read, so every other kind's sea is what it was, to the bit.
//
// THE PLAIN LEVEL. What it lacks: the pans' push against each other (they may pass through one another), their
// ride on the sea's own height (each rides a cycle of its own), the ice seen through the water under its edge, the
// crust as raised lumps with a shade of their own (it is a flat face), cracks and trapped air, and the crust's
// image in the water under the near lip.

export const PANS = {
  // How many pans lie in the field (READ on approved Cold: six that can be told apart, and loose bits).
  pans: 9,
  // The field, m from the sculpture's place: the pans lie this far either side of it across the view, and from
  // `behindM[0]` to `behindM[1]` behind it, away from the eye (the close view of this kind stands 0.55 m from a
  // sculpture 0.318 m wide and 0.26 m over the sea, so the nearest water it shows is 1.1 m behind the sculpture).
  // READ on approved Cold: pans from column 480 to column 2580 of 2816, 155 to 265 rows under the horizon.
  acrossM: 1.15, behindM: [1.55, 3.3] as [number, number],
  // A pan: half its width, m (most are small: the size's share is to the power `sizeFew`), and its depth along the
  // view as a share of its width. READ on approved Cold: pans 60 to 320 px wide.
  halfM: [0.04, 0.17] as [number, number], sizeFew: 1.7, deep: 1.0,
  // The edge is not round: the radius wanders by `wander` of itself, as the sum of three waves round the pan
  // (`lobes` turns each, with these shares, each from a phase that is the pan's own).
  wander: 0.26, lobes: [2, 5, 9] as [number, number, number], shares: [0.5, 0.32, 0.18] as [number, number, number], phaseK: [1, 2.3, 4.1] as [number, number, number],
  // The edge is soft over this, m, and never less than a pixel's footprint.
  softM: 0.001,
  // The pan's thickness over the water, m: the eye's ray meets its top that much higher than the sea, so the near
  // edge shows a wall (the bright lip).
  thickM: 0.01,
  // The share of the waves' slope put out on a pan (1: a flat mirror).
  rigid: 0.9,
  // The ice's own colour: the frame's light as the plate of ice takes it (the sky's two fills times `fill`, and the
  // sun on a level face) times `albedo`.
  fill: 1.4, albedo: [0.82, 0.88, 0.95] as [number, number, number],
  // The crust: the frost lies in a band inside the edge, `rimShare` of the radius wide, its inner line broken by
  // the world's noise at `patchM` metres to a tile by `crustLump` (read on the pan itself, so it travels and turns
  // with it), from `crustFrom[0]` to `crustFrom[1]`; it covers `rim` of the face there, and the clear face inside
  // `face` of it times `patch[0]` to `patch[1]` by the same noise (the rest is the wet face's mirror).
  rimShare: 0.5, patchM: 0.09, patchSlice: 0.29, crustLump: 1.1, crustFrom: [0.35, 0.6] as [number, number], rim: 0.92, face: 0.16, patch: [0.2, 1.8] as [number, number],
  // The eye is low, so a pan's face is seen about a tenth as deep as it is wide: the noise is read this much
  // slower along the line from the eye to the pan's middle than across it, and the crust's lumps and grains come out about as tall as wide in the view.
  lumpDeep: 0.12,
  // The broken edge: over the outer `biteShare` of the radius the same noise bites the pan away where it is under
  // `bite` (soft over `biteSoft`), so the outline is ragged and bits stand off it; the frost itself is thin where
  // its grain is low (`crustThin` of the cover, whole from `crustWhole[0]` to `crustWhole[1]` of the grain).
  bite: 0.5, biteShare: 0.4, biteSoft: 0.08, crustThin: 0.35, crustWhole: [0.3, 0.6] as [number, number],
  // The frost's grain: the colour is times `grain[0]` to `grain[1]` by the world's noise at `grainM` metres to a
  // tile, and where it is high the frost glints (`glint` times more, from `glintFrom`).
  grainM: 0.07, grainSlice: 0.67, grain: [0.4, 1.15] as [number, number], glintFrom: [0.6, 0.76] as [number, number], glint: 3.5,
  // The near wall: the lip, `lip` times the ice's colour, covering `wall` of the sea behind it, bitten `wallBite`
  // as deep as the edge is.
  lip: 1.2, wall: 0.95, wallBite: 0.5,
  // The water line: the sea round a pan is darker by this share at the edge, falling over this, m, and not read
  // farther than `lineReach` times that from the pan.
  lineDark: 0.6, lineM: 0.03, lineReach: 3,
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
    const x = PANS.acrossM * (2 * ((i + 0.15 + 0.7 * h(1)) / PANS.pans) - 1);
    const z = -(PANS.behindM[0] + (PANS.behindM[1] - PANS.behindM[0]) * h(2));
    const half = PANS.halfM[0] + (PANS.halfM[1] - PANS.halfM[0]) * Math.pow(h(3), PANS.sizeFew);
    out.push([x, z, half, h(4)]);
  }
  return out;
}

const f = (v: number, d = 4) => v.toFixed(d);
const ROCK = (PANS.rockDeg * Math.PI) / 180;
const REACH = 1 + PANS.wander;

/** The pans' list and one pan's edge (functions of the sea's fragment). */
export const PANS_LIST_GLSL = /* glsl */ `
const vec4 PANS_LIST[${PANS.pans}] = vec4[${PANS.pans}](${panList().map((p) => `vec4(${f(p[0], 5)}, ${f(p[1], 5)}, ${f(p[2], 5)}, ${f(p[3], 5)})`).join(', ')});
// How far 'q' (m from a pan's middle) lies from that middle in the pan's own measure, and the pan's edge that way, m.
float panReach(vec2 q, vec4 pn, float rock, out float edge){
  vec2 e = vec2(q.x, q.y / ${f(PANS.deep)});
  float a = safeAtan(e.y, e.x) + rock; float own = 6.2831853 * pn.w;
  edge = pn.z * (1.0 + ${f(PANS.wander)} * (${f(PANS.shares[0], 3)} * sin(a * ${f(PANS.lobes[0], 1)} + own * ${f(PANS.phaseK[0], 2)}) + ${f(PANS.shares[1], 3)} * sin(a * ${f(PANS.lobes[1], 1)} + own * ${f(PANS.phaseK[1], 2)}) + ${f(PANS.shares[2], 3)} * sin(a * ${f(PANS.lobes[2], 1)} + own * ${f(PANS.phaseK[2], 2)})));
  return length(e);
}
`;

/** A pan's place in the sea's fragment: `pan` (0 to 1, on a pan's top), `panRim` (how far out to its edge), `panWall` (on its near wall) and `panLine` (the water line), and the slopes held. Laid after the slopes are read. */
export const PANS_SLOPE_GLSL = /* glsl */ `
    float pan = 0.0; float panRim = 0.0; float panWall = 0.0; float panLine = 0.0; float panOwn = 0.0; vec2 panQ = vec2(0.0); vec2 panDir = vec2(0.0, -1.0);
    vec2 nRel = p.xz - uPans.xy;
    for(int nOnce = 0; nOnce < 1 && uPans.z > 0.0 && abs(nRel.x) < ${f(PANS.acrossM + PANS.halfM[1] * REACH + PANS.boundM)} && nRel.y > -${f(PANS.behindM[1] + PANS.halfM[1] * REACH + PANS.boundM)} && nRel.y < -${f(PANS.behindM[0] - PANS.halfM[1] * REACH - PANS.boundM)}; nOnce++){ // a loop of one turn: the picture's bytes are the same as with an if; that it saves time is NOT shown (MEASURED: a screen with no pans stayed about 1 % slower than its base; the software renderer seems to run the body once under a mask)
      // Where the eye's ray meets a pan's top, the pan's thickness over the sea.
      float nShift = ${f(PANS.thickM, 5)} * length(d.xz) / max(-d.y, 1e-4);
      vec2 nAt = p.xz - along * nShift;
      float nSoft = max(${f(PANS.softM, 5)}, foot);
      float nTop = 0.0; float nBase = 0.0; float nOut = 1e9; float nRock = 0.0;
      for(int i = 0; i < ${PANS.pans}; i++){
        vec4 pn = PANS_LIST[i]; float ph = 6.2831853 * (pn.w + ${f(PANS.turns, 1)} * uLoop);
        vec2 c = uPans.xy + pn.xy + ${f(PANS.nudgeM, 5)} * vec2(cos(ph), sin(ph));
        vec2 q0 = p.xz - c; float far = pn.z * ${f(REACH)} + nShift + ${f(PANS.lineM * PANS.lineReach, 5)};
        for(int nNear = 0; nNear < 1 && dot(q0, q0) <= far * far; nNear++){ // clear of this pan: nothing of it is read (a loop of one turn)
          float rock = ${f(ROCK, 5)} * sin(ph);
          float e0; float r0 = panReach(q0, pn, rock, e0);
          float eT; float rT = panReach(nAt - c, pn, rock, eT);
          float top = 1.0 - smoothstep(eT - nSoft, eT + nSoft, rT);
          float base = 1.0 - smoothstep(e0 - nSoft, e0 + nSoft, r0);
          if(max(top, base) > max(nTop, nBase)){ panRim = clamp(1.0 - (eT - rT) / max(eT * ${f(PANS.rimShare)}, 1e-6), 0.0, 1.0); panOwn = pn.w; panQ = nAt - c; panDir = safeNormalize2(c - uCamPos.xz); nRock = rock; }
          nTop = max(nTop, top); nBase = max(nBase, base);
          nOut = min(nOut, max(r0 - e0, 0.0));
        }
      }
      pan = nTop * uPans.z; panWall = (1.0 - nTop) * nBase * uPans.z;
      panLine = (1.0 - nTop) * (1.0 - nBase) * uPans.z * exp(-nOut / ${f(PANS.lineM, 5)});
      panQ = vec2(cos(nRock) * panQ.x + sin(nRock) * panQ.y, cos(nRock) * panQ.y - sin(nRock) * panQ.x);
      float nHeld = 1.0 - ${f(PANS.rigid)} * max(pan, panWall);
      sl *= nHeld; slow *= nHeld;
    }
`;

/** The pans' colour over the sea's. Laid after the sea's colour is whole, before the pads of slush, the plate of ice and the far join. */
export const PANS_COLOUR_GLSL = /* glsl */ `
    for(int nOnce = 0; nOnce < 1 && uPans.z > 0.0 && pan + panWall + panLine > 0.0; nOnce++){
      Light nL = light(p, vec3(0.0, 1.0, 0.0));
      vec3 nBody = (0.5 * (nL.zenith + nL.horizon) * ${f(PANS.fill, 3)} + nL.sun * max(nL.sunDir.y, 0.0)) * vec3(${PANS.albedo.map((v) => f(v, 3)).join(', ')});
      vec2 nQ = vec2(panQ.x * panDir.y - panQ.y * panDir.x, (panQ.x * panDir.x + panQ.y * panDir.y) * ${f(PANS.lumpDeep)});
      float nPatch = textureLod(uNoise, vec3(nQ / ${f(PANS.patchM, 5)} + panOwn * 7.0, ${f(PANS.patchSlice)}), 0.0).r;
      vec2 nGrain2 = textureLod(uNoise, vec3(nQ / ${f(PANS.grainM, 5)} + panOwn * 3.0, ${f(PANS.grainSlice)}), 0.0).rg;
      float nGrain = nGrain2.x; float nBead = nGrain2.y;
      float nCrust = smoothstep(${f(PANS.crustFrom[0])}, ${f(PANS.crustFrom[1])}, panRim + ${f(PANS.crustLump)} * (nPatch - 0.5));
      float nFrost = mix(${f(PANS.grain[0])}, ${f(PANS.grain[1])}, nGrain) + ${f(PANS.glint)} * smoothstep(${f(PANS.glintFrom[0])}, ${f(PANS.glintFrom[1])}, nBead);
      float nBite = smoothstep(0.0, ${f(PANS.biteSoft)}, nPatch - ${f(PANS.bite)} * smoothstep(${f(1 - PANS.biteShare)}, 1.0, panRim));
      nCrust *= mix(${f(PANS.crustThin)}, 1.0, smoothstep(${f(PANS.crustWhole[0])}, ${f(PANS.crustWhole[1])}, nGrain));
      float nCover = nBite * pan * mix(clamp(${f(PANS.face)} * mix(${f(PANS.patch[0])}, ${f(PANS.patch[1])}, nPatch), 0.0, 1.0), ${f(PANS.rim)}, nCrust);
      col *= 1.0 - ${f(PANS.lineDark)} * panLine;
      col = mix(col, nBody * nFrost, nCover);
      col = mix(col, nBody * (nFrost * ${f(PANS.lip)}), smoothstep(0.0, ${f(PANS.biteSoft)}, nPatch - ${f(PANS.bite * PANS.wallBite)}) * panWall * ${f(PANS.wall)});
    }
`;
