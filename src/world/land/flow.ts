// THE WIND'S FLOW MARKS (kit/spec/MOTION.md 8.2, the row Wind layer; 8.1's fallback: "streaks become still glass marks with a
// band of light running along each, a whole number of passes per loop stepping with wind speed, as `ribbons` in 4.4"). A mark
// is a standing path through the hour's wind from a seeded point of the land (half of it behind the point, half ahead), laid
// once, thin and faint. Along it runs a band of light with a tail: `FLOW.passes` times a loop by the wind at the mark's seed
// (2 up to 7 mph, 4 from 8 to 18, 8 from 19; 1 under reduced motion). With `FLOW.gapMiles` 0 one band runs the whole mark a
// pass; with a gap the bands follow each other that far apart and a pass is one gap. No number of a mark changes from frame
// to frame, the same beat is the same picture, and the loop closes since the passes are whole.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Mesh, Scene, ShaderMaterial, Vector2, Vector3, Vector4, type Camera, type Matrix4, type WebGLRenderer } from 'three';
import type { Picture } from '../../data/fields';
import type { LandSamplers } from './baked';
import type { LandLay } from './mesh';
import { drawnSize, warmScene } from './door';
import { texelOf, type GridPoint, type GridRectangle } from './projection';
import { FLOW } from './settings';
import { shareOf } from './towns';

/** The paths as one body of ribbons: four numbers a point's two corners (`mark`: side, beats of travel from the path's start, on the land, the path's beats), four a path (`streak`: where its band stands at the loop's start as a share of a gap, share of the brightest, passes a loop, the gap between bands in the mark's beats or 0 for the whole mark). */
export interface FlowPaths { position: Float32Array; along: Float32Array; mark: Float32Array; streak: Float32Array; index: Uint32Array; /** The corners of the paths: all of them. */ calm: number }

/**
 * The streaks' ways through one hour's wind. `wind`: the Wind layer's picture over `rectangle` (east and north, true, and the
 * gust, in mph by `FLOW.bytes`); `pole`: the grid position true north points to; `extent`: the land's box on the grid, its
 * width the slab's; `lay`, `topAt`, `read`: the body's own, as the towns take them.
 */
export function flowPaths(wind: Picture, rectangle: GridRectangle, extent: GridRectangle, pole: GridPoint, country: { width: number; height: number }, lay: LandLay, topAt: (gridX: number, gridY: number) => number, read: LandSamplers, set: typeof FLOW = FLOW): FlowPaths {
  const onLand = (x: number, y: number): boolean => { const { u, v } = texelOf(rectangle, country.width, country.height, x, y); return u >= 0 && v >= 0 && u < country.width && v < country.height && read.coast(u, v) > 4 && read.lake(u, v) < 0; };
  /** How far in from the shore a point of a way lies, 0 at `shore[0]` texels from it to 1 at `shore[0] + shore[1]`: a streak's light there. */
  const inShore = (x: number, y: number): number => { const { u, v } = texelOf(rectangle, country.width, country.height, x, y); return u >= 0 && v >= 0 && u < country.width && v < country.height && read.lake(u, v) < 0 ? Math.min(1, Math.max(0, (read.coast(u, v) - 4) / 12)) : 0; };
  const byte = (column: number, row: number, part: number): number => wind.data[(Math.min(wind.height - 1, Math.max(0, row)) * wind.width + Math.min(wind.width - 1, Math.max(0, column))) * wind.channels + part]!;
  /** East, north (along the grid) and gust at a grid position, mph, read between the picture's four cells. */
  const windAt = (x: number, y: number): [number, number, number] => {
    const { u, v } = texelOf(rectangle, wind.width, wind.height, x, y), c = Math.floor(u - 0.5), r = Math.floor(v - 0.5), fc = u - 0.5 - c, fr = v - 0.5 - r;
    const part = (k: number): number => (byte(c, r, k) * (1 - fc) + byte(c + 1, r, k) * fc) * (1 - fr) + (byte(c, r + 1, k) * (1 - fc) + byte(c + 1, r + 1, k) * fc) * fr + set.bytes[k]!;
    const east = part(0), north = part(1), far = Math.hypot(pole.x - x, pole.y - y), nx = (pole.x - x) / far, ny = (pole.y - y) / far;
    const gx = east * ny + north * nx, gy = north * ny - east * nx;
    return [gx, gy, part(2)]; // the field as it is served: no turn is added to it
  };
  const perMph = (extent.east - extent.west) / set.milesWide, [wx, wz] = lay(extent.west, extent.south), [ex, ez] = lay(extent.east, extent.south), widthM = Math.hypot(ex - wx, ez - wz);
  const points = set.steps + 1, back = set.steps >> 1;
  const position: number[] = [], along: number[] = [], mark: number[] = [], streak: number[] = [], index: number[] = [];
  for (let i = 0; i < set.streaks; i++) {
    // The seed: the first of the path's seeded points that lies on the land in a wind it can show.
    let born: GridPoint | null = null, bornMph = 0;
    for (let t = 0; t < set.tries && !born; t++) {
      const x = extent.west + shareOf(i, 10 + t * 3) * (extent.east - extent.west), y = extent.south + shareOf(i, 11 + t * 3) * (extent.north - extent.south);
      if (!onLand(x, y)) continue;
      const [e, n] = windAt(x, y), mph = Math.hypot(e, n);
      if (mph >= set.leastMph) { born = { x, y }; bornMph = mph; }
    }
    if (!born) continue;
    const start: GridPoint = born;
    const beats = set.pathBeats * (0.6 + 0.8 * shareOf(i, 4)), each = beats / set.steps;
    // The way: from the seed back by half the path and on by the other half, each step by the wind at its middle.
    const way = new Float32Array(points * 3);
    const walk = (to: number): void => {
      let { x, y } = start;
      for (let k = back, turn = Math.sign(to - back); k !== to; ) {
        const whole = perMph * each * turn, first = windAt(x, y), mid = windAt(x + first[0] * whole / 2, y + first[1] * whole / 2);
        x += mid[0] * whole; y += mid[1] * whole; k += turn;
        way.set([x, y, k * each], k * 3);
      }
    };
    way.set([start.x, start.y, back * each], back * 3);
    walk(0);
    walk(set.steps);
    let high = -Infinity;
    for (let k = 0; k < points; k++) if (onLand(way[k * 3]!, way[k * 3 + 1]!)) high = Math.max(high, topAt(way[k * 3]!, way[k * 3 + 1]!));
    const y = high + set.heights[i % set.heights.length]! * widthM, base = position.length / 3;
    const share = (set.share + (1 - set.share) * shareOf(i, 3)) * Math.min(1.3, Math.max(0.5, bornMph / 15));
    const whole = Math.round(bornMph), passes = whole <= set.passMph[0] ? set.passes[0] : whole <= set.passMph[1] ? set.passes[1] : set.passes[2];
    for (let k = 0; k < points; k++) {
      const [x, z] = lay(way[k * 3]!, way[k * 3 + 1]!), other = k + 1 < points ? k + 1 : k - 1, [ox, oz] = lay(way[other * 3]!, way[other * 3 + 1]!), turn = other > k ? 1 : -1;
      for (const side of [-1, 1]) {
        position.push(x, y, z); along.push((ox - x) * turn, 0, (oz - z) * turn);
        mark.push(side, way[k * 3 + 2]!, inShore(way[k * 3]!, way[k * 3 + 1]!), beats);
        streak.push(shareOf(i, 1), share, passes, set.gapMiles > 0 ? set.gapMiles / bornMph : 0);
      }
      if (k + 1 < points) index.push(base + k * 2, base + k * 2 + 2, base + k * 2 + 1, base + k * 2 + 1, base + k * 2 + 2, base + k * 2 + 3);
    }
  }
  const calm = index.length;
  return { position: new Float32Array(position), along: new Float32Array(along), mark: new Float32Array(mark), streak: new Float32Array(streak), index: new Uint32Array(index), calm };
}

const VERT = `
attribute vec3 along; attribute vec4 mark; attribute vec4 streak;
uniform vec4 uFlow; // the loop's phase 0 to 1, nothing, the half width in the frame's pixels, 1 under reduced motion
uniform vec2 uSize;
varying vec4 vMark;
varying vec2 vHead;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vec4 clip = projectionMatrix * viewMatrix * world;
  vec4 next = projectionMatrix * viewMatrix * (world + vec4(along, 0.0));
  vec2 wayRaw = (next.xy / next.w - clip.xy / clip.w) * uSize + vec2(1e-7, 0.0);
  vec2 way = wayRaw * inversesqrt(max(dot(wayRaw, wayRaw), 1e-14));
  float at = mark.y / mark.w, ends = smoothstep(0.0, ${FLOW.ends.toFixed(2)}, at) * (1.0 - smoothstep(${(1 - FLOW.ends).toFixed(2)}, 1.0, at));
  float gap = streak.w > 0.0 ? streak.w : mark.w;
  vHead = vec2((streak.x + (uFlow.w > 0.5 ? 1.0 : streak.z) * uFlow.x) * gap, gap); // where the band's front stands along the mark, and the gap
  // A stream is widest at its head and narrows down its tail to the thin line the way keeps between two bands.
  float behind = min(1.0, mod(vHead.x - mark.y, vHead.y) / (${FLOW.tail.toFixed(2)} * vHead.y)), wide = ${FLOW.thin.toFixed(2)} + ${(1 - FLOW.thin).toFixed(2)} * (1.0 - behind);
  clip.xy += vec2(-way.y, way.x) * (2.0 * mark.x * uFlow.z * wide * (0.45 + 0.55 * ends)) / uSize * clip.w;
  gl_Position = clip;
  vMark = vec4(mark.x, mark.y, mark.z * ends, streak.y); // across, beats of travel from the path's start, on the land and soft at the path's ends, light
}`;
const FRAG = `
uniform vec3 uColour;
varying vec4 vMark;
varying vec2 vHead;
void main() {
  float soft = 1.0 - vMark.x * vMark.x, behind = mod(vHead.x - vMark.y, vHead.y) / (${FLOW.tail.toFixed(2)} * vHead.y);
  float head = smoothstep(0.0, ${FLOW.head.toFixed(2)}, behind) * exp(${FLOW.taper.toFixed(1)} * log(max(1e-6, 1.0 - behind)));
  float core = max(0.0, 1.0 - ${FLOW.core[0].toFixed(1)} * vMark.x * vMark.x);
  gl_FragColor = vec4((uColour * (soft * soft * (${FLOW.rest.toFixed(2)} + ${FLOW.headTimes.toFixed(1)} * head)) + vec3(${FLOW.core[1].toFixed(2)}) * (core * core * head)) * (vMark.w * vMark.z), 1.0);
}`;

export interface FlowDrawn {
  triangles: number;
  /** Draws the streaks into the pass's frame. `share`: how far the land has come; `beats`: the frame's motion time in beats; `perPixel`: the frame's pixels to one of the page's. */
  draw(camera: Camera, model: Matrix4, show: { share: number; beats: number; reducedMotion: boolean; perPixel: number }): void;
  warm(): boolean;
  dispose(): void;
}

/** The streaks' body and its program: additive light, read against the land's depth and writing none. */
export function drawFlow(renderer: WebGLRenderer | null, of: FlowPaths, set: typeof FLOW = FLOW): FlowDrawn {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(of.position, 3));
  geometry.setAttribute('along', new BufferAttribute(of.along, 3));
  geometry.setAttribute('mark', new BufferAttribute(of.mark, 4));
  geometry.setAttribute('streak', new BufferAttribute(of.streak, 4));
  geometry.setIndex(new BufferAttribute(of.index, 1));
  const flow = new Vector4(), size = new Vector2(), colour = new Vector3();
  const material = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, blending: AdditiveBlending, depthWrite: false, depthTest: true, uniforms: { uFlow: { value: flow }, uSize: { value: size }, uColour: { value: colour } } });
  const body = new Mesh(geometry, material);
  body.frustumCulled = false; body.matrixAutoUpdate = false;
  const scene = new Scene();
  scene.matrixAutoUpdate = false;
  scene.add(body);
  let warmed = false;
  return {
    triangles: of.index.length / 3,
    draw(camera, model, at) {
      if (!renderer || of.index.length === 0 || at.share <= 0) return;
      drawnSize(renderer, size);
      flow.set((((at.beats % set.loopBeats) + set.loopBeats) % set.loopBeats) / set.loopBeats, 0, set.halfPx * at.perPixel, at.reducedMotion ? 1 : 0);
      colour.set(set.light[0], set.light[1], set.light[2]).multiplyScalar(set.gain * at.share);
      body.matrix.copy(model); body.matrixWorld.copy(model);
      warmed = true;
      renderer.render(scene, camera);
    },
    warm() {
      if (!renderer || of.index.length === 0 || warmed) return false;
      warmed = true;
      warmScene(renderer, scene);
      return true;
    },
    dispose() { geometry.dispose(); material.dispose(); },
  };
}
