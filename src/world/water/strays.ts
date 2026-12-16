// The single fine rings far out round the rain (the approved showcases Rain, Heavy Rain and Showers: away from the
// place where the rain lands, lone drops raise small sets of fine rings on the water; ours showed none).
// A FIRST FORM: a few sites round the rain's box, each drawn by the sea's own text (./shaders.ts, uStrayRings) as one
// packet of fine crests that leaves its landing at the rings' own speed and dies away. No drop is drawn falling
// into them and no bead stands at their middle yet.
// No state and no clock: the same field and share of the loop give the same rings. Each site lives a whole number
// of lives in the loop and takes a new place at each birth, where its strength is nothing, so the loop closes and
// no ring cuts in or out.
import { RINGS, WATER } from './settings';

export const STRAY_RINGS = {
  // The sites, and how far from the rim of the rain's box their landings lie, m.
  most: 16, nearM: 0.25, farM: 2.0,
  // A site's lives in one loop, by turns (whole numbers, so the loop closes).
  lives: [2, 3],
  // The packet: its front stands startM from the landing at its birth; crests crests lie behind it, gapM apart.
  startM: 0.1, gapM: 0.07, crests: 3,
  // The steepest slope of the packet's waves at its birth. It falls as the front widens (halved at wideM), rises
  // over the first share (rise) of the life and falls over the last (fade).
  slope: 0.5, wideM: 0.2, rise: 0.12, fade: 0.5,
  // Where a crest's gap, measured along the ring's own radius, is under this many pixels the rings thin to nothing
  // (from the second number to the first), so far rings do not flicker.
  finePx: [1.2, 2.5],
  // The rings die away toward a plate: none at its rim, whole clearM out from it (as the field's rings do).
  clearM: 0.25,
  // The rings die away where type stands on the scene too, by this share of the type's own nearness (the blocks of the scene's one
  // field, ../shared/shade.ts): 1, none of a ring inside a block of type. One fine crest of a far ring mirrors the
  // lit sky as a bright line a pixel or two thin, and a day word of Now's week row stood on it (the stage's knock-out, Dec 15,
  // 2026; MEASURED by tests/type-ground.mjs on main b29e9fff, Now under showers, a free window 393x852, frame 600: "SAT" on a
  // ground of 0.447 where its ink's limit is 0.141). 0: the rings as they were.
  typeClear: 1,
  // The width of that dying away outside a block of type, CSS px: the rings' own, not the shade's (the shade's fall is a
  // share of the frame's shorter side, so wide that with it the phone's whole low sea lost its one near ring, also beside
  // the tabs where no type stands; SEEN on the judge's ground still, Dec 16, 2026).
  typeFallPx: 16,
};

const fract = (v: number) => v - Math.floor(v);
/** A fixed number from 0 to 1 for the site i, its life k and the use s. */
export const strayHash = (i: number, k: number, s: number): number => fract(Math.sin(i * 127.1 + k * 311.7 + s * 74.7 + 1.3) * 43758.5453);

/** How many lives the site i lives in one loop. */
export const strayLives = (i: number): number => STRAY_RINGS.lives[i % STRAY_RINGS.lives.length];

/**
 * The far rings at the loop's share loop (0 to 1), four numbers a site: where its landing lies from the rain's place
 * on the water (x, z, m), the packet's age in real seconds, and its strength (0 to 1; 0: none). field is the rain's
 * field ([half width, half depth, strength, turn], ./field.ts): no rain, no rings; they gather and thin with it.
 * S is the shown speed (real seconds a shown second).
 */
export function strayRingsNow(field: readonly [number, number, number, number], loop: number, loopSec: number, S: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < STRAY_RINGS.most; i += 1) {
    if (!(field[2] > 0)) { out.push(0, 0, 0, 0); continue; }
    const lives = strayLives(i), t = fract(loop) * lives + strayHash(i, 0, 0), life = Math.floor(t) % lives, share = fract(t);
    const turn = strayHash(i, life, 1) * 2 * Math.PI, dx = Math.cos(turn), dz = Math.sin(turn);
    const rim = Math.min(field[0] / Math.max(Math.abs(dx), 1e-6), field[1] / Math.max(Math.abs(dz), 1e-6));
    const far = rim + STRAY_RINGS.nearM + strayHash(i, life, 2) * (STRAY_RINGS.farM - STRAY_RINGS.nearM);
    const up = Math.min(share / STRAY_RINGS.rise, 1), down = Math.min((1 - share) / STRAY_RINGS.fade, 1);
    const ease = (v: number) => v * v * (3 - 2 * v);
    out.push(dx * far, dz * far, share * (loopSec / lives) * S, field[2] * ease(up) * ease(down));
  }
  return out;
}

const f = (v: number) => v.toFixed(4);

export const STRAY_RINGS_UNIFORMS_GLSL = /* glsl */ `uniform vec4 uStrayRings[${STRAY_RINGS.most}]; // the single fine rings far out round the rain (./strays.ts): each landing from the rain's place (x, z, m), the packet's age in real seconds, its strength (0: none)`;

/** The sea's text for the far rings: their slope added to the waves' (sl) and to the slow part (slow) at the place p. None with no rain (uRainField.z) and on a storm's sea (uStorm); they die away toward each plate as the field's rings do. */
export const STRAY_RINGS_GLSL = /* glsl */ `
    if(uRainField.z > 0.0){
      float gClear = 1.0 - uStorm;
      for(int i = 0; i < ${WATER.platesMost}; i++){
        if(uPlates[i].z > 1e-5) gClear = min(gClear, smoothstep(0.0, ${f(STRAY_RINGS.clearM)}, length(p.xz - uPlates[i].xy) - uPlates[i].z));
      }
      // Where type stands on the scene (see settings, typeClear, typeFallPx): the blocks' own nearness over the rings' own fall.
      vec2 gAt = vec2(gl_FragCoord.x, uSoftShadeFrame.x - gl_FragCoord.y) / max(uSoftShadeFrame.y, 1e-4); float gType = 0.0;
      for(int i = 0; i < SHADE_BLOCKS_MOST; i++){ if(i >= uSoftShadeBlockCount) break; gType = max(gType, uSoftShadeBlockShares[i] * softShadeNear(softShadeOff(gAt, uSoftShadeBlocks[i]), ${f(STRAY_RINGS.typeFallPx)})); }
      gClear *= 1.0 - ${f(STRAY_RINGS.typeClear)} * gType;
      vec2 gPx = dFdx(p.xz), gPy = dFdy(p.xz); // the water a pixel covers, taken once here (not inside the loop)
      for(int i = 0; i < ${STRAY_RINGS.most}; i++){
        if(uStrayRings[i].w > 0.0){
          vec2 gq = p.xz - uRingRect.xy - uStrayRings[i].xy; float gr = max(length(gq), 1e-4);
          float gFront = ${f(STRAY_RINGS.startM)} + ${f(RINGS.speedMS)} * uStrayRings[i].z;
          float gBack = (gFront - gr) / ${f(STRAY_RINGS.gapM)};
          if(gBack > 0.0 && gBack < ${f(STRAY_RINGS.crests)}){
            vec2 gDir = gq / gr;
            // Fine enough to draw: how far along the ring's own radius one pixel reaches. A ring seen flat keeps its two sides and loses its near and far crests.
            float gFine = 1.0 - smoothstep(${f(STRAY_RINGS.gapM / STRAY_RINGS.finePx[1])}, ${f(STRAY_RINGS.gapM / STRAY_RINGS.finePx[0])}, abs(dot(gDir, gPx)) + abs(dot(gDir, gPy)));
            float gIn = smoothstep(0.0, 0.5, gBack) * (1.0 - smoothstep(${f(STRAY_RINGS.crests - 0.5)}, ${f(STRAY_RINGS.crests)}, gBack));
            vec2 stray = gDir * (uStrayRings[i].w * gFine * gClear * ${f(STRAY_RINGS.slope)} * ${f(STRAY_RINGS.wideM)} / (${f(STRAY_RINGS.wideM)} + gFront) * gIn * sin(6.2831853 * gBack));
            sl += stray; slow += stray;
          }
        }
      }
    }
`;
