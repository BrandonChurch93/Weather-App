// The bow on its upright plane behind the glass (kit/03-METHOD.md part 8, kit/spec/MOTION.md 3.6).
import type { WorldEvent } from '../../core/frame';
import { GUARD } from '../shared/glsl';
import { BOW } from './settings';

/**
 * What the bow shows in a frame (MOTION 3.6): `lit`, the share of its arc that is lit, from the edge of the glass;
 * `head`, the white-gold head's share; `bright`, its brightness in times of its resting brightness.
 */
export interface BowRun { lit: number; head: number; bright: number }
/** The bow at rest: whole, no head. */
export const BOW_WHOLE: BowRun = { lit: 1, head: 0, bright: 1 };
/** No bow: before the launch nothing of it is lit. */
export const BOW_DARK: BowRun = { lit: 0, head: 0, bright: 0 };
const settle = (x: number) => 1 - (1 - x) * (1 - x);

/**
 * The bow of a frame, from the frame's events (the runtime's, `frame.events`). An event `bow.shoot` gives the lit
 * share, the head and the landing's brightness from its own share; a waiting one (a cue of the film that holds it
 * off) gives no bow; `fade` (reduced motion) gives the bow whole from the first frame with only its brightness
 * rising over the event's length; a `leaving` one (a move that takes the bow away, MOTION 9.4) thins the lit length
 * from the bow's end back to the cloud by its share, the run's own way turned round, with no head, and leaves no
 * bow from there. With no such event the bow stands whole at rest, unless the kind is still `arriving` (a move or
 * an opening that brings it, before the launch): then there is no bow yet.
 */
export function bowRun(events: readonly WorldEvent[] | undefined, arriving: boolean): BowRun {
  const shoot = events?.find((one) => one.name === 'bow.shoot');
  if (!shoot) return arriving ? BOW_DARK : BOW_WHOLE;
  if (shoot.waiting) return BOW_DARK;
  const share = Math.min(Math.max(shoot.share, 0), 1);
  if (shoot.leaving) return share < 1 ? { lit: settle(1 - share), head: 0, bright: 1 } : BOW_DARK;
  if (shoot.fade) return { lit: 1, head: 0, bright: share };
  const land = BOW.shoot.landShare;
  if (share < land) return { lit: settle(share / land), head: 1, bright: 1 };
  const after = (share - land) / (1 - land);
  return { lit: 1, head: Math.max(0, 1 - after / BOW.shoot.headGoneShare), bright: 1 + BOW.landBoost * (1 - settle(after)) };
}

/**
 * The test clip's own bow (MOTION 3.6, Loop: the unit's clip opens with `bow.shoot` and is followed by one loop):
 * for a caller that hands motion time and no frame. Before bar 0 there is no bow; the event runs over its written
 * length from bar 0; after it the bow is at rest.
 */
export function bowRunOfClip(beats: number, lengthBeats: number): BowRun {
  if (beats < 0) return BOW_DARK;
  if (beats >= lengthBeats) return BOW_WHOLE;
  return bowRun([{ name: 'bow.shoot', share: beats / lengthBeats, startBars: 0, strength: 1, by: 'cue', fade: false }], false);
}

/**
 * Where the bow's circle passes behind the edge of the glass (MOTION 3.6, the launch's place), as an angle from the
 * circle's top: walking back from the bow's end, the first angle at which `covered` says the glass stands before the
 * circle's middle line, halved down to the edge itself. An end that is covered gives the end; a circle the glass
 * covers nowhere gives `BOW.edgeAngleRad`.
 */
export function bowEdge(covered: (angleRad: number) => boolean, endRad: number): number {
  if (covered(endRad)) return endRad;
  let free = endRad;
  for (let n = 1; n <= BOW.edge.steps; n++) {
    const angle = endRad * (1 - n / BOW.edge.steps);
    if (!covered(angle)) { free = angle; continue; }
    let under = angle;
    for (let h = 0; h < BOW.edge.halvings; h++) { const mid = (under + free) / 2; if (covered(mid)) under = mid; else free = mid; }
    return free;
  }
  return Math.min(BOW.edgeAngleRad, endRad);
}

/**
 * Whether a shape stands between an eye and a point: the ray from the eye is followed through the shape's distance
 * field (`distance`, metres, never more than the true distance) up to the point.
 */
export function standsBefore(distance: (x: number, y: number, z: number) => number, eye: readonly [number, number, number], point: readonly [number, number, number]): boolean {
  const dx = point[0] - eye[0], dy = point[1] - eye[1], dz = point[2] - eye[2];
  const length = Math.hypot(dx, dy, dz);
  let along = 0;
  for (let n = 0; n < BOW.edge.traceSteps && along < length; n++) {
    const d = distance(eye[0] + (dx * along) / length, eye[1] + (dy * along) / length, eye[2] + (dz * along) / length);
    if (d < BOW.edge.hitM) return true;
    along += d;
  }
  return false;
}

/**
 * Where the bow's band meets the water (y 0), for the water's tight image of its foot: the middle of the crossing
 * along x and its width, metres, on the side the bow stands (`side`, 1 or -1). `centreY` is the circle's centre over
 * the water. Width 0 where the band does not cross the water whole (the inner circle stays above it or under it).
 */
export function bowFootOf(centreY: number, radiusM: number, bandShare: number, side: number): { x: number; widthM: number } {
  const inner = radiusM * (1 - bandShare);
  if (Math.abs(centreY) >= inner) return { x: 0, widthM: 0 };
  const xIn = Math.sqrt(inner * inner - centreY * centreY), xOut = Math.sqrt(radiusM * radiusM - centreY * centreY);
  return { x: (side * (xIn + xOut)) / 2, widthM: xOut - xIn };
}

export const BOW_VERT = /* glsl */ `
uniform vec4 uBow; // centre x, centre y, radius, plane z
varying vec3 vWp;
void main(){
  vWp = vec3(uBow.x + position.x * 2.3 * uBow.z, uBow.y + position.y * 2.3 * uBow.z, uBow.w);
  gl_Position = projectionMatrix * viewMatrix * vec4(vWp, 1.0);
}`;

export const BOW_FRAG = /* glsl */ `
${GUARD}
uniform vec4 uBow; uniform vec4 uBowArc; // a0 (edge of glass), a1 (end), band share, end fade share
uniform vec4 uBowState; // lit share, strength, head, side
uniform vec4 uBowHead; // the head: half its reach across the circle when grown (m), the point's share of it, the lit share by which it is grown, how fast its gold bell falls over the reach (the exponent at the reach)
uniform float uBowHeadCore; // the same for its white core
uniform vec4 uBowHeadLight; // the head's light: of its white core, of its gold glow; its length along the circle as a share of its width across; the share of its reach (in 1 - distance squared) over which it is brought to nothing
uniform float uBowEdge; // where the circle passes behind the edge of the glass: the launch's angle
uniform float uBowMark; // the mark's draw alone (depth only, into the mirror): light under this writes nothing; 0 in every other draw
uniform float uLoop;
varying vec3 vWp;
vec3 spectrum(float s){ // STAND-IN: six blended colours, violet inside to red outside
  vec3 c0 = vec3(0.35, 0.1, 0.9), c1 = vec3(0.08, 0.3, 1.0), c2 = vec3(0.08, 0.85, 0.3);
  vec3 c3 = vec3(1.0, 0.85, 0.08), c4 = vec3(1.0, 0.45, 0.04), c5 = vec3(1.0, 0.07, 0.05);
  float x = clamp(s, 0.0, 1.0) * 5.0;
  vec3 c = mix(c0, c1, clamp(x, 0.0, 1.0));
  c = mix(c, c2, clamp(x - 1.0, 0.0, 1.0)); c = mix(c, c3, clamp(x - 2.0, 0.0, 1.0));
  c = mix(c, c4, clamp(x - 3.0, 0.0, 1.0)); c = mix(c, c5, clamp(x - 4.0, 0.0, 1.0));
  return c;
}
void main(){
  vec2 q = vWp.xy - uBow.xy; q.x *= uBowState.w;
  float r = length(q);
  float s = (r - uBow.z * (1.0 - uBowArc.z)) / (uBow.z * uBowArc.z);
  float ang = safeAtan(q.x, q.y);
  float u = (ang - uBowEdge) / (uBowArc.y - uBowEdge); // the run's share: 0 at the edge of the glass, 1 at the end
  float limb = (ang - uBowArc.x) / (min(uBowArc.y, 1.5707964) - uBowArc.x); // the fade ends at the centre's level: through a move between two sizes the band runs on to the water under it
  float lit = uBowState.x;
  // The run widens with its head: on the launch beat the band behind the point is as thin as the point, and it has
  // its width when the head has its size. At rest (lit 1) the band is whole.
  float mid = uBow.z * (1.0 - 0.5 * uBowArc.z);
  float grown = mix(uBowHead.y, 1.0, smoothstep(0.0, uBowHead.z, lit));
  float band = step(0.0, s) * step(s, 1.0) * safePow(sin(3.14159265 * clamp(s, 0.0, 1.0)), 0.6) * step(abs(r - mid), 0.5 * uBow.z * uBowArc.z * grown);
  // The lit length ends under the head: over the head's own reach along the circle behind the front the band comes up, so the head
  // covers its end and no straight cut shows. At rest the band is whole to its end.
  float behind = (mix(uBowEdge, uBowArc.y, lit) - ang) * mid;
  float run = lit < 1.0 ? step(0.001, lit) * smoothstep(0.0, uBowHead.x * uBowHeadLight.z * grown, behind) : 1.0;
  float body = smoothstep(0.03, 0.3, ang) * step(ang, uBowArc.y) * run;
  float endFade = 1.0 - uBowArc.w * smoothstep(0.8, 1.0, limb);
  // The head (MOTION 3.6): a round light on the band's middle line at the lit end. With nothing lit it is a point
  // where the circle passes behind the edge of the glass; it grows to its size over the first lit shares, and it
  // never passes the bow's end.
  float headR = uBowHead.x * grown;
  vec2 fromHead = vec2((ang - mix(uBowEdge, uBowArc.y, lit)) * mid / uBowHeadLight.z, r - mid); // shorter along the circle than across it: it leads the band, it does not sit on it as a disc
  float away = dot(fromHead, fromHead) / (headR * headR); // the square of the distance, in the head's reach
  float near = max(0.0, 1.0 - away);
  float rim = smoothstep(0.0, uBowHeadLight.w, near); // under a fiftieth of the peak is left here: it is taken to nothing, nothing seen is cut
  float glow = exp(-uBowHead.w * away) * rim, core = exp(-uBowHeadCore * away) * rim; // a soft light: a wide gold bell over the reach and a narrow white one at its heart
  float head = uBowState.z * step(ang, uBowArc.y);
  float open = lit < 1.0 && uBowState.z > 0.0 ? smoothstep(0.0, 0.25, lit - u) : 1.0; // the band opens into its colours behind the HEAD: a bow that thins has none and keeps its colours to its end
  float share = mix(${BOW.bands.cool.toFixed(3)}, ${BOW.bands.warm.toFixed(3)}, smoothstep(${BOW.bands.from.toFixed(3)}, ${BOW.bands.to.toFixed(3)}, s)); // BOW.bands: the cool side dimmer, the warm side brighter
  vec3 col = mix(vec3(1.0, 0.9, 0.6), spectrum(min(s / ${BOW.bands.redAt.toFixed(3)}, 1.0)) * share, open) * band * body * endFade * uBowState.y
    + head * (vec3(1.0, 0.8, 0.42) * glow * uBowHeadLight.y + mix(vec3(1.0, 0.8, 0.42), vec3(1.0, 0.96, 0.86), core) * core * uBowHeadLight.x); // gold glow; the core white, its fall-off gold
  col *= step(0.0, vWp.y);
  if(uBowMark > 0.0 && max(col.r, max(col.g, col.b)) < uBowMark) discard;
  gl_FragColor = vec4(col, 0.0);
}`;
