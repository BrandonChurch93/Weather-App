// LAB (the lead's D1343 of Dec 13, 2026, third): THE ONE VAPOUR BETWEEN TWO HOURS OF A SEAT, as the level line of two soft fields (kit/spec/MOTION.md line 1129,
// "the same vapour moves into the new outline"). The fields are made here once an hour; the quad that draws them is lit by light() of the weather's speck text, taken
// BY IMPORT (its head alone: the guard and the frame's light), as ./specks.ts takes it. Lab only: tried by globalThis.__labField with __labSwap.pillow.
import { DataTexture, LinearFilter, Mesh, PlaneGeometry, Scene, ShaderMaterial, Vector4 } from 'three';
import { VAPOUR_NIGHT_UNIFORM, vapourNight } from '../glass/shaders';
import { GUARD } from '../shared/glsl';
import { BUBBLE_VERT } from '../weather/shaders';

const SPECK_OWN = 'attribute vec3 aAt;';
/** A field's texture: the bytes as they are, read smoothly between cells. */
export function fieldTexture(data: Uint8Array): DataTexture { const one = new DataTexture(data, LAB_FIELD.cells, LAB_FIELD.cells); one.magFilter = LinearFilter; one.minFilter = LinearFilter; one.needsUpdate = true; return one; }
export type FieldQuad = { material: ShaderMaterial; mesh: Mesh; scene: Scene; held: object | null };

/**
 * LAB (the lead's D1343 of Dec 13, 2026, third): the one vapour between two hours of a seat as the level line of two soft fields. Each hour's
 * bodies are filled once into a mask of `cells` a side about their own middle, `box` times their reach (`least` of a span at least), and the mask is made a field of the distance to its outline (`reach`
 * cells either way, the outline at a half). The vapour is where the mix of the two fields by the move's share stands over the level, which
 * sinks by `swell` half way (no frame holds neither body: a far part is reached before the near one is let go); `edge`: the outline's soft
 * width in the field's measure; `dome`: the depth over which it rounds up from its edge; `shade`: its unlit side's share; `level`: its light against the family's vapour's numbers (fit by day to the forming sun's own vapour beside it, 173 against 201); `lift`: toward the eye, of a span.
 */
export const LAB_FIELD = { cells: 64, box: 1.5, least: 0.5, reach: 16, swell: 0.05, edge: 0.04, dome: 0.22, shade: 0.55, level: 0.72, lift: 0.5 } as const;
/** The hour's field: its triangles (x, y of three corners each, metres from the seat) filled into the mask, then each cell's distance to the outline, in bytes (the red one read). */
export function fieldOf(tris: number[], boxM: number, ox: number, oy: number): Uint8Array {
  const N = LAB_FIELD.cells, inside = new Uint8Array(N * N), cell = boxM / N, half = boxM / 2, data = new Uint8Array(N * N * 4);
  for (let t = 0; t < tris.length; t += 6) {
    const ax = (tris[t]! - ox + half) / cell, ay = (tris[t + 1]! - oy + half) / cell, bx = (tris[t + 2]! - ox + half) / cell, by = (tris[t + 3]! - oy + half) / cell, cx = (tris[t + 4]! - ox + half) / cell, cy = (tris[t + 5]! - oy + half) / cell;
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(area) < 1e-9) continue;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx) - 0.5)), x1 = Math.min(N - 1, Math.ceil(Math.max(ax, bx, cx) - 0.5)), y0 = Math.max(0, Math.floor(Math.min(ay, by, cy) - 0.5)), y1 = Math.min(N - 1, Math.ceil(Math.max(ay, by, cy) - 0.5));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5, w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area, w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area; if (w0 >= 0 && w1 >= 0 && 1 - w0 - w1 >= 0) inside[y * N + x] = 1; }
  }
  const rimIn: number[] = [], rimOut: number[] = [], is = (x: number, y: number): number => (x < 0 || y < 0 || x >= N || y >= N ? 0 : inside[y * N + x]!);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const here = is(x, y), other = is(x - 1, y) !== here || is(x + 1, y) !== here || is(x, y - 1) !== here || is(x, y + 1) !== here; if (other) (here ? rimIn : rimOut).push(x, y); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const here = is(x, y), rim = here ? rimOut : rimIn; let least = Infinity;
    for (let k = 0; k < rim.length; k += 2) { const dx = rim[k]! - x, dy = rim[k + 1]! - y, d = dx * dx + dy * dy; if (d < least) least = d; }
    const d = least === Infinity ? LAB_FIELD.reach : Math.sqrt(least) - 0.5, v = Math.min(1, Math.max(0, 0.5 + ((here ? d : -d) / LAB_FIELD.reach) * 0.5)), o = (y * N + x) * 4;
    data[o] = data[o + 1] = data[o + 2] = Math.round(v * 255); data[o + 3] = 255;
  }
  return data;
}
/** The field's quad: one draw in the frame's own light (the glass's uniforms, read and never written: light() of the weather's speck text). */
export function labFieldQuad(): { material: ShaderMaterial; mesh: Mesh; scene: Scene; held: object | null } {
  const parts = BUBBLE_VERT.split(SPECK_OWN);
  if (parts.length !== 2) throw new Error("field: the pillars' speck text has changed; its light cannot be read");
  const head = parts[0]!;
  const material = new ShaderMaterial({
    uniforms: { uA: { value: null }, uB: { value: null }, uMix: { value: new Vector4() }, uBox: { value: new Vector4() }, uOff: { value: new Vector4() }, uVap: { value: new Vector4() } },
    vertexShader: `${head}${VAPOUR_NIGHT_UNIFORM}uniform vec4 uVap; varying vec2 vP; varying vec3 vLit; varying vec3 vDim; varying vec2 vSun;
void main(){
  vec4 w = modelMatrix * vec4(position.xy * uVap.w, 0.0, 1.0);
  gl_Position = projectionMatrix * viewMatrix * w;
  Light L = light(modelMatrix[3].xyz, vec3(0.0, 0.0, 1.0));
  vLit = L.zenith * uVap.x + L.sun * uVap.y;
  ${vapourNight('vLit')}
  vDim = vLit * uVap.z; vSun = L.sunDir.xy; vP = position.xy * uVap.w;
}`,
    fragmentShader: `${GUARD}uniform sampler2D uA; uniform sampler2D uB; uniform vec4 uMix; uniform vec4 uBox; uniform vec4 uOff; varying vec2 vP; varying vec3 vLit; varying vec3 vDim; varying vec2 vSun;
float field(vec2 p){ return mix(texture2D(uA, (p - uOff.xy) * uBox.x + 0.5).r, texture2D(uB, (p - uOff.zw) * uBox.y + 0.5).r, uMix.x); }
void main(){
  float f = field(vP), a = smoothstep(uMix.y - uMix.z, uMix.y + uMix.z, f) * uMix.w;
  if (a <= 0.0) discard;
  float h = uBox.z; vec2 g = vec2(field(vP + vec2(h, 0.0)) - field(vP - vec2(h, 0.0)), field(vP + vec2(0.0, h)) - field(vP - vec2(0.0, h)));
  float t = clamp((f - uMix.y) / uBox.w, 0.0, 1.0), up = sqrt(max(1.0 - (1.0 - t) * (1.0 - t), 0.0)), gl = length(g);
  vec3 n = safeNormalize(vec3((gl > 1e-5 ? -g / gl : vec2(0.0)) * (1.0 - t), up + 0.15));
  float lam = clamp(dot(n, safeNormalize(vec3(vSun, 0.6))) * 0.5 + 0.5, 0.0, 1.0);
  gl_FragColor = vec4(mix(vDim, vLit, lam) * a, a);
}`,
    transparent: true, depthWrite: false, depthTest: false, premultipliedAlpha: true,
  });
  const mesh = new Mesh(new PlaneGeometry(1, 1), material), scene = new Scene(); mesh.frustumCulled = false; scene.add(mesh);
  return { material, mesh, scene, held: null };
}
