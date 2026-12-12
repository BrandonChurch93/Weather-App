// The cat's paw of a gust (MOTION 3.15, dust: "`gust`, x 1.5 for 3 beats, the plume lengthens and a dark cat's paw
// crosses the water"; MOTION 3.6, rainbow: "the veil streams and a cat's paw crosses the water"; FILM `hand:gust`).
// KINDS, Dec 11, 2026, 5:19 PM MT: the cat's paw in a gust is the water's; the event is `gust` in the frame's events.
// A first form. A cat's paw is a patch of fine wind ripple: darker and rougher than the water round it, sliding
// with the wind. The wind is from screen left (MOTION 3.0), so the patch enters at the left edge and leaves at the
// right over the gust's own length. It is placed in the frame, not on the sea's floor: across by the frame's
// width, in depth by the sea's own height on the screen (0 at the line, 1 at the foot), so it stands the same on
// the three sizes. MEASURED on Desktop Now under dust, frame 930, by difference with the build before it: at half
// depth 0.13 round depth 0.3, taking 0.22, it stood behind the week's icons and took 8.9 of 102 of 255: not seen.
// So it reaches from near the line to the foot, round the plates, and takes more. Inside it the sea's colour is taken down by `dark`, and by
// `rough` more on the level dashes of the long set read in the camera's own frame (the night streaks' read), which
// travel with the patch. Its edge is broken by the same read (`ragged`).
// Nothing is read with no gust: the block stands behind the share. Under reduced motion there is no gust (3.15).
// Under a steep camera (the Map) there is none: the same gate as the night streaks (WATER.nightSwell.flat).
// Pure: the frame's running events in, two numbers out.
import { f } from './num';
import { WATER } from './settings';

export const PAW = {
  name: 'gust',
  /** The kinds whose gust the kit says brings a cat's paw, and how strong it stands there. */
  kinds: { dust: 1, rainbow: 0.7 } as Readonly<Record<string, number>>,
  /** Where the patch's middle stands across the frame (shares of its width) as the gust begins and as it ends: off either edge. */
  from: -0.3, to: 1.3,
  /** The share of the gust's length it rises over and falls over. */
  ease: 0.2,
  /** Its half width across the frame (a share of the width) and its half depth (a share of the sea's height on the screen), and the depth its middle stands at. */
  half: [0.2, 0.32] as [number, number], depth: 0.6,
  /** Where in its own ellipse the edge begins to fall (1 is its rim), and how far the read breaks the edge. */
  edge: 0.35, ragged: 2.5,
  /** The share of the sea's colour it takes all over, and the share more on the dashes. */
  dark: 0.38, rough: 0.3,
  /** The read: turns of the long set across the view, rows down it, the level it is read at, and the two values of it between which a dash stands. */
  across: 3, down: 24, level: 1.5, dash: [-0.01, 0.02] as [number, number],
};

type Running = { name: string; share: number; strength?: number; waiting?: boolean };
const unit = (x: number): number => Math.min(Math.max(Number.isFinite(x) ? x : 0, 0), 1);
const smooth = (x: number): number => { const u = unit(x); return u * u * (3 - 2 * u); };

/** The share of a kind's gust that stands as a cat's paw: 0 for a kind the kit names none for. */
export function pawShare(kind: string): number { return PAW.kinds[kind] ?? 0; }

/** Where the patch's middle stands across the frame and how strongly it stands, by the frame's running events: [0, 0] with no gust running, or under reduced motion. */
export function pawNow(events: readonly Running[] | undefined, reducedMotion: boolean): [number, number] {
  let at = 0, strength = 0;
  if (reducedMotion) return [at, strength];
  for (const event of events ?? []) {
    if (event.waiting || event.name !== PAW.name) continue;
    const share = unit(event.share), stands = smooth(share / PAW.ease) * smooth((1 - share) / PAW.ease) * (event.strength ?? 1);
    if (stands > strength) { strength = stands; at = PAW.from + (PAW.to - PAW.from) * share; }
  }
  return [at, strength];
}

// The colour: read after the sea's own colour is whole and the night streaks are on it. uPaw is (the middle across the frame, the share).
export const PAW_GLSL = /* glsl */ `
    if(uPaw.y > 0.0){ // the cat's paw of a gust (./paw.ts): a darker, rougher patch that crosses the frame with the wind
      vec2 fwdP = safeNormalize2(-uCamWorld[2].xz); float aheadP = dot(d.xz, fwdP);
      float downP = -d.y / max(aheadP, 1e-4) * uCam.x / uRes.y; float depthP = downP / max(downP + vUv.y, 1e-4); // 0 at the line, 1 at the foot
      float seaP = textureLod(uSea, vec2((vUv.x - uPaw.x) * uRes.x / uCam.x * ${f(PAW.across / (2 * Math.PI), 5)}, -d.y / max(aheadP, 1e-4) * ${f(PAW.down, 2)}), ${f(PAW.level, 1)}).r - 0.5; // the dashes travel with the patch
      vec2 atP = vec2((vUv.x - uPaw.x) / ${f(PAW.half[0], 3)}, (depthP - ${f(PAW.depth, 3)}) / ${f(PAW.half[1], 3)});
      float inP = 1.0 - smoothstep(${f(PAW.edge, 3)}, 1.0, dot(atP, atP) + ${f(PAW.ragged, 3)} * seaP);
      col *= 1.0 - uPaw.y * inP * smoothstep(${f(WATER.nightSwell.flat[0])}, ${f(WATER.nightSwell.flat[1])}, length(uCamWorld[2].xz)) * smoothstep(${f(WATER.nightSwell.ahead[0])}, ${f(WATER.nightSwell.ahead[1])}, aheadP) * (${f(PAW.dark, 3)} + ${f(PAW.rough, 3)} * smoothstep(${f(PAW.dash[0], 3)}, ${f(PAW.dash[1], 3)}, seaP));
    }
`;
