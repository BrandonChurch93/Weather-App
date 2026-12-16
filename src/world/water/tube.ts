// Tonight's tube on the water (kit/spec/MOTION.md 7.3: "the tube's colours on the water: pink at the left, blue
// in the middle, gold at the right toward sunrise", and "the colours on the water move with the water"; approved
// Desktop 02 Tonight: a pink streak at the left, a blue one under the tube's lowest reach, a gold one at the right,
// each broken by the ripples). Drawn by the sea's own pass (./shaders.ts, backgroundFrag) as the storm sea is
// (./storm.ts): no pass, no target and no body of its own. It is the tube's own image in the sea: each sea pixel's
// mirrored ray, by the sea's own slope, is met with the upright face the tube lies in, and takes the tube's colour
// where it lands on the tube's line. The line is read from the frame's own pieces of the part `ribbon` (the
// stage's, src/scenes/tonight/index.ts), so it follows the tube wherever the stage lays it. With no piece the
// share is 0 and nothing of this is read: every other page's sea is what it was, to the bit.
//
// A FIRST MAKING (the lead's order of Dec 11, 2026, 1:13 PM MT: missing parts first, the look after). What it
// lacks: the bead's light walking through the tube is not on the water, the gold does not rise and fall by 5%
// with the sunrise glow.
//
// ITS ARRIVAL (the lead's ruling D1905, Dec 14, 2026): the image follows the tube's own. `on` is the tube's own glass share (./stand.ts,
// glassHere: the stage's `opacity` times its `glass`), the least over its pieces, so the image is never ahead of the tube and never
// whole in one frame, forming and unforming alike, on every layout. At rest the share is 1 and the sea is what it was, to the bit.

import { f } from './num';
import { glassHere, type StoodObject } from './stand';

export const TUBE = {
  part: 'ribbon', // the stage's pieces of the tube
  goldPart: 'sunrise-glow', // where sunrise falls on the line: gold begins there (MOTION 7.3, Numbers and data)
  knots: 16, // heights handed to the sea, evenly along the tube's run
  // The colours, linear, before the sea's own exposure.
  pink: [1.0, 0.25, 0.3] as [number, number, number],
  blue: [0.12, 0.45, 1.0] as [number, number, number],
  gold: [1.0, 0.55, 0.18] as [number, number, number],
  pinkEnds: [0.2, 0.42] as [number, number], // pink gives way to blue between these shares of the run
  goldLead: [0.14, 0.04] as [number, number], // blue gives way to gold from this far before sunrise's place to this far after, in shares of the run
  goldNone: 0.72, // sunrise's place with no glow on the tube, a share of the run
  halfM: 0.6, // the image's half width across the tube, in tube radii: the tube's own (row 582: main's 1.4 was a slab of added light, 70455a2c's 0.25 a thin ribbon of it; as a tint it is the width of the mirror's image of the tube)
  spreadPerM: 0.012, // and what it widens by with each metre the mirrored ray runs (the sea's fine roughness)
  slope: 0.6, // LAB (row 530's follow-on): the share of the sea's slope the mirrored ray takes. At 1 the image smears from the tube's foot to the picture's foot as one sheet; approved Desktop 02 has short streaks along the tube's mirrored arc
  gain: 0.9, // LAB, row 582: the share of the sea's own light at the image's middle that takes the tube's colour (a tint; main adds light at 0.6, 70455a2c at 3.0; added light at 0.8, 0.35, 0.2 and 0.12 stood over the tube in some cell)
  lift: 1.0, // row 582 (D1169): the share of the way from the sea's dimmed image to the mirror's whole read of the tube that the image is lifted by at its middle; at 1 the image is the tube as a whole mirror shows it, never more
  warm: [0.1, 0.4] as [number, number], // LAB, row 582: the tint leaves the sea's light alone as its red stands over its blue by this share of its strongest channel
  graze: [0.3, 1.0] as [number, number], // the share mirrored looking straight down, and along the water
  mirrorEdge: [1.2, 1.8] as readonly [number, number], // the mirror's own read of the tube: whole the tube's within this many radii of its middle, none of it past the second (its soft rim)
  mirrorPower: 2, // the mirror's own read comes by the glass share to this power: at half its glass the tube is still white with vapour, and its
  // image by the plain share stood pale white on the sea and grey in the tab pill (MEASURED, 320 wide, cloudy, frame 195: the pill
  // 105,118,138 where the sea's blue is 95,121,150). 1: the plain share.
  endFade: 0.04, // the image fades over this share of the run at each end
} as const;

export interface TubeLine { on: number; x0: number; x1: number; z: number; radiusM: number; gold: number; ys: number[] }

/**
 * The tube's line for the sea: `knots` heights of its middle, evenly from its west end to its east end, by the
 * frame's pieces of the part `ribbon`. With fewer than two pieces `on` is 0 and the rest is nothing;
 * with a tube `on` is the least of its pieces' glass shares (1 at rest; D1905).
 */
export function tubeLine(objects: readonly (StoodObject & { arrival?: { opacity: number; glass: number } })[], knots: number = TUBE.knots): TubeLine {
  const pieces = objects.filter((o) => o.part === TUBE.part).map((o) => o.at.position).sort((a, b) => a[0] - b[0]);
  const ys = new Array<number>(knots).fill(0);
  if (pieces.length < 2 || pieces[pieces.length - 1][0] - pieces[0][0] <= 0) return { on: 0, x0: 0, x1: 1, z: 0, radiusM: 0, gold: TUBE.goldNone, ys };
  const x0 = pieces[0][0], x1 = pieces[pieces.length - 1][0];
  let at = 0;
  for (let k = 0; k < knots; k += 1) {
    const x = x0 + ((x1 - x0) * k) / (knots - 1);
    while (at < pieces.length - 2 && x > pieces[at + 1][0]) at += 1;
    const [ax, ay] = pieces[at], [bx, by] = pieces[at + 1];
    ys[k] = bx > ax ? ay + ((by - ay) * Math.min(1, Math.max(0, (x - ax) / (bx - ax)))) : ay;
  }
  const z = pieces.reduce((sum, p) => sum + p[2], 0) / pieces.length;
  const piece = objects.find((o) => o.part === TUBE.part);
  const glow = objects.find((o) => o.part === TUBE.goldPart);
  const gold = glow ? Math.min(1, Math.max(0, (glow.at.position[0] - x0) / (x1 - x0))) : TUBE.goldNone;
  const on = Math.min(1, Math.max(0, Math.min(...objects.filter((o) => o.part === TUBE.part).map(glassHere))));
  return { on, x0, x1, z, radiusM: (piece?.box?.[1] ?? 0) / 2, gold, ys };
}

export const TUBE_UNIFORMS_GLSL = /* glsl */ `
uniform vec4 uTube;        // Tonight's tube on the water (see ./tube.ts): its west end's x, 1 / its run, its z, the share of the tube that is here as glass, 1 at rest and 0 with none (0: nothing read; D1905: the image comes and goes by it; no dial by the frame's exposure, D1169: a tint carries the sea's own light at every hour)
uniform vec2 uTubeLook;    // its radius in m, and the share of the run where gold begins
uniform float uTubeY[${TUBE.knots}]; // its middle's height over the water, evenly along the run
`;

// The colour: read after the sea's own colour is whole, before the horizon's row. `d` is the eye's ray, `n` the
// sea's face, `p` the place on the water, `under` the share under a plate.
/**
 * The mirror's own read of the tube comes onto the sea with the tube's glass, by the same share (the lead's rulings D1952 (a) and
 * D1981, Dec 15, 2026). The tint below followed that share already; the mirror did not: while the tube stood as vapour the mirror
 * held it whole and white, and the sea showed white patches under a tube that had no glass yet (MEASURED on main a9d053c3 and on the
 * lab, 320 wide, cloudy, Now into Tonight, frame 180: 16,686 and 15,882 px of the sea far brighter than their own row). Read at the
 * mirror's own sample, wherever the waves moved it: the sample's ray from the eye meets the tube's plane in the mirrored world, and a
 * sample within the tube's radius of the tube's middle there is the tube's. At rest (share 1) and with no tube nothing is read.
 */
export const TUBE_MIRROR_GLSL = /* glsl */ `
    if(uTubeLook.x > 0.0 && uTube.w < 1.0){
      vec4 eyeM = uInvProj * vec4(muv * 2.0 - 1.0, 0.0, 1.0); // the frame's own place: the mirror's grid (mo) moves the read, not the ray
      vec3 dM = safeNormalize(mat3(uCamWorld) * (eyeM.xyz / eyeM.w));
      float runM = (uTube.z - uCamPos.z) / (abs(dM.z) > 1e-5 ? dM.z : 1e-5);
      float sM = (uCamPos.x + dM.x * runM - uTube.x) * uTube.y;
      if(runM > 0.0 && sM > 0.0 && sM < 1.0){
        float kM = sM * ${f(TUBE.knots - 1, 1)};
        int iM = int(min(kM, ${f(TUBE.knots - 2, 1)}));
        float offM = abs(uCamPos.y + dM.y * runM + mix(uTubeY[iM], uTubeY[iM + 1], kM - float(iM))) / uTubeLook.x;
        m *= 1.0 - (1.0 - safePow(uTube.w, ${f(TUBE.mirrorPower, 1)})) * (1.0 - smoothstep(${f(TUBE.mirrorEdge[0], 3)}, ${f(TUBE.mirrorEdge[1], 3)}, offM));
      }
    }
`;

export const TUBE_COLOUR_GLSL = /* glsl */ `
    if(uTube.w > 0.0){
      vec3 nT = safeNormalize(mix(vec3(0.0, 1.0, 0.0), n, ${f(TUBE.slope, 3)})); // the sea's face, at the share of its slope the image takes
      vec3 rT = d - 2.0 * dot(d, nT) * nT; // the mirrored ray
      float runT = (uTube.z - p.z) / (abs(rT.z) > 1e-5 ? rT.z : 1e-5);
      vec3 hitT = p + rT * runT;
      float sT = (hitT.x - uTube.x) * uTube.y;
      if(runT > 0.0 && rT.y > 0.0 && sT > 0.0 && sT < 1.0){
        float kT = sT * ${f(TUBE.knots - 1, 1)};
        int iT = int(min(kT, ${f(TUBE.knots - 2, 1)}));
        float offT = (hitT.y - mix(uTubeY[iT], uTubeY[iT + 1], kT - float(iT))) / (uTubeLook.x * ${f(TUBE.halfM, 3)} + runT * ${f(TUBE.spreadPerM, 4)});
        float seenT = exp(-offT * offT) * smoothstep(0.0, ${f(TUBE.endFade, 3)}, sT) * smoothstep(0.0, ${f(TUBE.endFade, 3)}, 1.0 - sT);
        vec3 hueT = mix(vec3(${f(TUBE.pink[0], 3)}, ${f(TUBE.pink[1], 3)}, ${f(TUBE.pink[2], 3)}), vec3(${f(TUBE.blue[0], 3)}, ${f(TUBE.blue[1], 3)}, ${f(TUBE.blue[2], 3)}), smoothstep(${f(TUBE.pinkEnds[0], 3)}, ${f(TUBE.pinkEnds[1], 3)}, sT));
        hueT = mix(hueT, vec3(${f(TUBE.gold[0], 3)}, ${f(TUBE.gold[1], 3)}, ${f(TUBE.gold[2], 3)}), smoothstep(uTubeLook.y - ${f(TUBE.goldLead[0], 3)}, uTubeLook.y + ${f(TUBE.goldLead[1], 3)}, sT));
        float grazeT = 1.0 - max(dot(-d, n), 0.0);
        // ROW 582 (rulings D1143, D1169): a tint of the light the sea already shows there (the mirror's own read of the tube), at that light's own luma, never light of its own: the image cannot stand over the tube it mirrors.
        float tintT = min(${f(TUBE.gain, 3)} * seenT * (1.0 - under) * mix(${f(TUBE.graze[0], 3)}, ${f(TUBE.graze[1], 3)}, grazeT * grazeT), 1.0) * uTube.w;
        col += max(m.rgb - col * m.a, 0.0) * (${f(TUBE.lift, 3)} * tintT * (1.0 - smoothstep(${f(TUBE.warm[0], 3)}, ${f(TUBE.warm[1], 3)}, (m.r - m.b) / max(max(m.r, max(m.g, m.b)), 1e-4)))); // the lift (D1169): toward the mirror's own read of the tube, whole; a mirror at full strength shows the tube and no more. Warm mirror light (the bead's gold) is not lifted: lifted, its smear on the waves stood wider than the gold above it (Denver 11 PM, iPad)
        float lumT = dot(col, vec3(0.2126, 0.7152, 0.0722));
        tintT *= 1.0 - smoothstep(${f(TUBE.warm[0], 3)}, ${f(TUBE.warm[1], 3)}, (col.r - col.b) / max(max(col.r, max(col.g, col.b)), 1e-4)); // warm light there keeps its own colour: the bead's gold, the sunrise glow in the tube, the dusk
        col = mix(col, hueT * (lumT / max(dot(hueT, vec3(0.2126, 0.7152, 0.0722)), 1e-4)), tintT);
      }
    }
`;
