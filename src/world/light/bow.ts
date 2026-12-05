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
 * rising over the event's length. With no such event the bow stands whole at rest, unless the kind is still
 * `arriving` (a move or an opening that brings it, before the launch): then there is no bow yet.
 */
export function bowRun(events: readonly WorldEvent[] | undefined, arriving: boolean): BowRun {
  const shoot = events?.find((one) => one.name === 'bow.shoot');
  if (!shoot) return arriving ? BOW_DARK : BOW_WHOLE;
  if (shoot.waiting) return BOW_DARK;
  const share = Math.min(Math.max(shoot.share, 0), 1);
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
  float u = (ang - uBowArc.x) / (uBowArc.y - uBowArc.x);
  float band = step(0.0, s) * step(s, 1.0) * safePow(sin(3.14159265 * clamp(s, 0.0, 1.0)), 0.6);
  float lit = uBowState.x;
  float body = smoothstep(0.03, 0.3, ang) * step(ang, uBowArc.y) * (u < 0.0 ? step(0.001, lit) : step(u, lit));
  float endFade = 1.0 - uBowArc.w * smoothstep(0.8, 1.0, u);
  float head = uBowState.z * exp(-80.0 * (u - lit) * (u - lit)) * step(ang, uBowArc.y);
  float open = lit < 1.0 ? smoothstep(0.0, 0.25, lit - u) : 1.0;
  vec3 col = mix(vec3(1.0, 0.9, 0.6), spectrum(s), open) * band * body * endFade * uBowState.y
    + vec3(1.0, 0.85, 0.5) * head * step(-0.3, s) * step(s, 1.3) * 1.5;
  col *= step(0.0, vWp.y);
  gl_FragColor = vec4(col, 0.0);
}`;
