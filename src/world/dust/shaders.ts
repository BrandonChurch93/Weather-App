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
