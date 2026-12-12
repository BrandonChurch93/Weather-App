// The ring of light of Cold (MOTION 3.18): "a ring of light with a bright spot at its left and right (the sculpture's
// own ring, in the shape of a halo with two sundogs)". A first form, Dec 11, 2026, in place of the flat ring of the
// stand-in drawer: light only, on an upright plane behind the crystal, drawn in the pass `behind` as the bow is.
// The ring is a soft band, warm on its inner edge; each spot is a round light with a level streak, warm on the side
// nearest the middle; ice dust glitters over both, thickest where the light is, each crystal flashing a whole number
// of times a loop. Nothing here reads a clock or a random number: the dust is placed by a hash of its cell.
import { GUARD } from '../shared/glsl';
import { exposureOf } from '../sky/air';

export const COLD_HALO = {
  /** The ring's radius as a share of its box's width (read on approved Cold: the box is 1.68 crystals wide and the ring's middle line stands just inside it). */
  radiusShare: 0.48,
  /** The quad's half side in radii: room for the spots' streaks and the dust outside the ring. */
  reach: 1.7,
  /** The band's fall, in radii: inward (sharp, as a halo's inner edge is) and outward (soft). */
  fallIn: 0.035, fallOut: 0.11,
  /** A spot's radius and its streak's length, in radii. */
  spot: 0.085, streak: 0.42,
  /** The light of the ring, of a spot, of the dust; the shimmer's share (MOTION 3.18: plus and minus 6 %). */
  ring: 0.2, spots: 0.85, dust: 0.9, shimmer: 0.06,
  /**
   * After dark (SEEN Dec 11, 2026, 8:37 PM MT, on Now with kind cold at 10 PM: the ring a blown-out white band with white
   * bars through its spots). The lights above are fixed, and the night's exposure is 12 times the day's (`exposureOf`,
   * the sky's), so the same ring came out 12 times as bright. Under the sun height `fitSunDeg` the whole light falls as
   * the exposure rises, by the power `nightFall` (over 1, so the ring is never brighter on the screen in the low sun and
   * the dusk than at its fit, and at night is dimmer than by day: the Moon's ring, not the Sun's); at and over that
   * height it is the light as written, to the bit. The fit is the height where the exposure curve's day ends (7.5
   * degrees; over it the exposure is never greater), not the horizon: at the horizon the exposure is already near twice
   * the day's, and the ring at 5:15 PM and 7:00 AM stood as a heavy white band (SEEN 8:52 PM MT). By eye.
   */
  fitSunDeg: 7.5, nightFall: 1.2,
  /** Dust: cells across one radius, a crystal's size in cells, the share of cells that hold one off the light and on it. */
  cells: 78, grain: 0.17, off: 0.05, on: 0.6,
  /** Under reduced motion a quarter of the dust flashes and the ring is steady (MOTION 3.18). */
  reducedDust: 0.25,
  /** The light ends at the sea: the height over which it comes up, in radii. */
  seaFade: 0.16,
} as const;

/** The share of its written light the ring keeps at a sun height: 1 at and over `fitSunDeg` (and where the height is not known); under it, the exposure at that height over the exposure now, to the power `nightFall`. */
export function haloNight(sunDeg: unknown): number {
  if (typeof sunDeg !== 'number' || !Number.isFinite(sunDeg)) return 1;
  return Math.min(1, exposureOf(COLD_HALO.fitSunDeg) / exposureOf(sunDeg)) ** COLD_HALO.nightFall;
}

export const HALO_VERT = /* glsl */ `
uniform vec4 uHalo; // centre x, centre y, radius, plane z
uniform float uHaloReach;
varying vec3 vWp;
void main(){
  vWp = vec3(uHalo.x + position.x * 2.0 * uHaloReach * uHalo.z, uHalo.y + position.y * 2.0 * uHaloReach * uHalo.z, uHalo.w);
  gl_Position = projectionMatrix * viewMatrix * vec4(vWp, 1.0);
}`;

export const HALO_FRAG = /* glsl */ `
${GUARD}
uniform vec4 uHalo;
uniform vec4 uHaloLight; // the ring, a spot, the dust, the shimmer share
uniform vec4 uHaloForm; // the band fall inward and outward, a spot radius, its streak length (radii)
uniform vec4 uHaloDust; // cells across a radius, a crystal size in cells, the share of cells held off the light and on it
uniform vec2 uHaloState; // the whole light share (the arrival), the share of the dust that flashes
uniform float uHaloReach; // the quad half side, radii: the light is brought to nothing at its edge
uniform float uHaloSea; // the height over the sea over which the light comes up, radii
uniform float uLoop;
varying vec3 vWp;
float haloHash(vec2 p){ vec3 a = fract(vec3(p.xyx) * 0.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
void main(){
  vec2 q = (vWp.xy - uHalo.xy) / uHalo.z;
  float r = length(q), d = r - 1.0;
  float fall = d < 0.0 ? uHaloForm.x : uHaloForm.y;
  float ring = exp(-d * d / (fall * fall));
  vec3 ringCol = mix(vec3(1.0, 0.8, 0.64), vec3(0.88, 0.94, 1.0), smoothstep(-uHaloForm.x, 0.5 * uHaloForm.x, d));
  vec2 s = vec2(abs(q.x) - 1.0, q.y);
  float away = dot(s, s) / (uHaloForm.z * uHaloForm.z);
  float spot = exp(-away), core = exp(-9.0 * away);
  float streak = exp(-s.y * s.y / (0.05 * uHaloForm.z * uHaloForm.z)) * exp(-abs(s.x) / (s.x < 0.0 ? 0.35 * uHaloForm.w : uHaloForm.w));
  vec3 spotCol = mix(vec3(1.0, 0.72, 0.48), vec3(0.92, 0.96, 1.0), smoothstep(-uHaloForm.z, 0.4 * uHaloForm.z, s.x));
  float shimmer = 1.0 + uHaloLight.w * sin(6.2831853 * (3.0 * uLoop + 0.37 * q.x + 0.21 * q.y));
  // The dust: one crystal in a cell at most, held where the light is far more often than off it.
  vec2 g = q * uHaloDust.x, cell = floor(g);
  float h = haloHash(cell), h2 = haloHash(cell + 17.0), h3 = haloHash(cell + 41.0);
  vec2 f = fract(g) - 0.5 - (vec2(h2, h3) - 0.5) * 0.6;
  float lightHere = clamp(max(ring, spot + 0.6 * streak), 0.0, 1.0);
  float held = step(h, mix(uHaloDust.z, uHaloDust.w, lightHere));
  float t = fract(h3 * 7.0 + uLoop * (2.0 + floor(h2 * 4.0)));
  float flash = smoothstep(0.0, 0.02, t) * (1.0 - smoothstep(0.03, 0.09, t)) * step(haloHash(cell + 73.0), uHaloState.y);
  float grain = exp(-dot(f, f) / (uHaloDust.y * uHaloDust.y));
  float dust = held * grain * (0.22 + flash) * (0.35 + 0.65 * lightHere);
  vec3 col = ringCol * ring * uHaloLight.x * shimmer
    + (spotCol * 0.55 * spot + vec3(1.0, 0.98, 0.94) * core + spotCol * 0.3 * streak) * uHaloLight.y * shimmer
    + vec3(0.94, 0.97, 1.0) * dust * uHaloLight.z;
  col *= smoothstep(0.0, uHaloSea * uHalo.z, vWp.y) * (1.0 - smoothstep(0.85, 1.0, max(abs(q.x), abs(q.y)) / uHaloReach)) * uHaloState.x;
  gl_FragColor = vec4(col, 0.0);
}`;
