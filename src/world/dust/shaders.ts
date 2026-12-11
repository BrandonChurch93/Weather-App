// The heap's two texts: a lit, grainy matter under the frame's one light (src/world/light/env.ts, by the panorama).
import { GUARD } from '../shared/glsl';
import { ENV_PANO } from '../light/env';

export const HEAP_VERT = /* glsl */ `
attribute vec2 aHeap; // along the heap (0 upwind to 1), the height here as a share of the greatest
uniform vec4 uHeapMove; // the creep's place in its cycle, the slide's share of the height, the swells on the heap, the heap's greatest height in metres
uniform float uHeapWide; // the box's width in metres
varying vec3 vN, vP, vL;
varying vec2 vHeap;
void main(){
  float swell = uHeapMove.y * sin(6.28318530718 * (uHeapMove.x - aHeap.x * uHeapMove.z));
  vec3 at = position + normal * (uHeapMove.w * aHeap.y * swell);
  vec4 world = modelMatrix * vec4(at, 1.0);
  vP = world.xyz;
  vN = mat3(modelMatrix) * normal;
  vL = at / uHeapWide;
  vHeap = aHeap;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

export const HEAP_FRAG = /* glsl */ `${GUARD}${ENV_PANO}
uniform vec4 uHeapMove;
uniform vec4 uHeapLook; // grains across the box's width, the darkest grain's share, the fills' share, the sun's share
uniform vec4 uHeapMatter; // the dust's colour, and how far the heap is here (0 to 1)
varying vec3 vN, vP, vL;
varying vec2 vHeap;
uniform float uHeapCreep; // the pattern's own period down the face, in grains: it creeps one period a cycle
float heapHash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
// A value noise that comes round again every period steps of y, so a creep of one period is the pattern it began with.
float heapNoise(vec3 x, float period){
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  float y0 = mod(i.y, period), y1 = mod(i.y + 1.0, period);
  vec3 a = vec3(i.x, y0, i.z), b = vec3(i.x, y1, i.z);
  return mix(mix(mix(heapHash(a), heapHash(a + vec3(1.0, 0.0, 0.0)), f.x), mix(heapHash(b), heapHash(b + vec3(1.0, 0.0, 0.0)), f.x), f.y),
             mix(mix(heapHash(a + vec3(0.0, 0.0, 1.0)), heapHash(a + vec3(1.0, 0.0, 1.0)), f.x), mix(heapHash(b + vec3(0.0, 0.0, 1.0)), heapHash(b + vec3(1.0, 0.0, 1.0)), f.x), f.y), f.z);
}
void main(){
  vec3 n = safeNormalize(vN);
  // The grains: two sizes of one pattern, creeping down the face one period of the pattern a cycle (the coarse one a quarter as fast, a whole period of its own).
  vec3 q = vL * uHeapLook.x + vec3(0.0, uHeapMove.x * uHeapCreep, 0.0);
  float grain = 0.65 * heapNoise(q, uHeapCreep) + 0.35 * heapNoise(q * 0.25 + 7.0, uHeapCreep * 0.25);
  Light L = light(vP, n);
  vec3 lit = lightFill(n) * uHeapLook.z + L.sun * (uHeapLook.w * max(dot(n, L.sunDir), 0.0)) + L.nearby;
  vec3 c = uHeapMatter.rgb * mix(uHeapLook.y, 1.0, grain) * lit;
  gl_FragColor = vec4(c * uHeapMatter.a, uHeapMatter.a);
}`;

// The run's two texts: a veil of lit dust whose streaks travel along the glass, a whole number of patterns a cycle.
export const RUN_VERT = /* glsl */ `
attribute vec4 aRun; // the way gone from the tail in widths, across the veil (-1 to 1), how much dust is here, the veil's row
attribute vec2 aPlume; // a plume's point: how far it lies from where the plume leaves the curl (metres); nothing on a veil
uniform float uRunGust; // how much longer the plume stands in a gust, as a share of its length
varying vec4 vRun;
varying vec3 vP;
void main(){
  vec4 world = modelMatrix * vec4(position + vec3(aPlume * uRunGust, 0.0), 1.0);
  vP = world.xyz;
  vRun = aRun;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

export const RUN_FRAG = /* glsl */ `${GUARD}${ENV_PANO}
uniform vec4 uRunMove; // the place in the cycle, the whole patterns a cycle, the pattern's length in widths, how far the part is here (0 to 1)
uniform vec4 uRunLook; // the cells along a pattern, the cells across, the fine pattern's times, the thickest place's cover
uniform vec4 uRunMatter; // the dust's colour, and the least share of the cover a thin place keeps
uniform vec4 uRunLight; // the fills' share, the sun's share, the darkest streak's share
varying vec4 vRun;
varying vec3 vP;
float runHash(vec2 p){ p = fract(p * vec2(0.3183099, 0.3678794) + 0.1); p *= 17.0; return fract(p.x * p.y * (p.x + p.y)); }
// A value noise that comes round again every period cells along, so a travel of whole patterns is the pattern it began with.
float runNoise(vec2 x, float period){
  vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  float x0 = mod(i.x, period), x1 = mod(i.x + 1.0, period);
  return mix(mix(runHash(vec2(x0, i.y)), runHash(vec2(x1, i.y)), f.x), mix(runHash(vec2(x0, i.y + 1.0)), runHash(vec2(x1, i.y + 1.0)), f.x), f.y);
}
void main(){
  // The streaks: along the way in patterns, travelling toward the curl; across in cells, each veil on rows of its own.
  float along = vRun.x / uRunMove.z - uRunMove.x * uRunMove.y;
  vec2 q = vec2(along * uRunLook.x, (vRun.y * 0.5 + 0.5) * uRunLook.y + vRun.w * 13.0);
  float coarse = runNoise(q, uRunLook.x), fine = runNoise(vec2(q.x * uRunLook.z, q.y * 2.0 + 5.0), uRunLook.x * uRunLook.z);
  float streak = 0.6 * coarse + 0.4 * fine;
  float edge = 1.0 - vRun.y * vRun.y;
  float cover = uRunLook.w * vRun.z * edge * sqrt(edge) * mix(uRunMatter.a, 1.0, smoothstep(0.25, 0.65, streak)) * uRunMove.w;
  cover = clamp(cover, 0.0, 1.0);
  vec3 n = safeNormalize(vec3(0.0, 0.5, 1.0));
  // The fills and the sun alone: the scene's small lights are not read here (behind the glass they are not this part's to read).
  vec3 lit = lightFill(n) * uRunLight.x + uSunCol * uSunShare * (uRunLight.y * max(dot(n, uSunDir), 0.0));
  gl_FragColor = vec4(uRunMatter.rgb * mix(uRunLight.z, 1.0, fine) * lit * cover, cover);
}`;

// The grains' two texts: each a round speck of the dust's own matter under the fills and the sun.
export const GRAIN_VERT = /* glsl */ `
attribute vec4 aGrain; // its place in its square (-1 to 1, twice), how much of it is here, its shade
varying vec4 vGrain;
void main(){
  vGrain = aGrain;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}`;

export const GRAIN_FRAG = /* glsl */ `${GUARD}${ENV_PANO}
uniform vec4 uGrainMatter; // the dust's colour, and how far the part is here (0 to 1)
uniform vec4 uGrainLight; // the fills' share, the sun's share
varying vec4 vGrain;
void main(){
  float cover = (1.0 - smoothstep(0.55, 1.0, length(vGrain.xy))) * vGrain.z * uGrainMatter.a;
  vec3 n = safeNormalize(vec3(0.0, 0.7, 0.7));
  vec3 lit = lightFill(n) * uGrainLight.x + uSunCol * uSunShare * (uGrainLight.y * max(dot(n, uSunDir), 0.0));
  gl_FragColor = vec4(uGrainMatter.rgb * vGrain.w * lit * cover, cover);
}`;
