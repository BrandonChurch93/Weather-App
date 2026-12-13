/**
 * THE RAIN'S LIGHT ON A PICTURE OF ITS OWN (lab; the lead's ruling D860 of Dec 12, 2026: toward approved 09's torn shape
 * and wide milky core). The land's light picture is 320 by 188 texels over the whole country, too coarse for the torn
 * light under a Map cloud: here the light has its own picture, a few hundred texels over its own patch of ground, and its
 * own body, a sheet draped on the land's top under the cloud. The picture is the same numbers in every call: no clock, no
 * chance. What it still lacks is said in the lab's mail (it is a first form).
 */
import { BufferAttribute, BufferGeometry, CustomBlending, DataTexture, LinearFilter, Mesh, OneFactor, OneMinusSrcAlphaFactor, RepeatWrapping, RGBAFormat, Scene, ShaderMaterial, Vector2, Vector3, type Camera, type Matrix4, type WebGLRenderer } from 'three';
import { hashToUnit } from '../../core/random';
import { warmScene } from './door';
import type { RainOwn } from './settings';

const SEED = 0x7a11d3;
/** A smooth lump of noise at a place, 0 to 1 (the hash of the four whole places round it, eased between); `k`: which noise. */
function lump(x: number, y: number, k: number): number {
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = hashToUnit(SEED + k, x0, y0), b = hashToUnit(SEED + k, x0 + 1, y0), c = hashToUnit(SEED + k, x0, y0 + 1), d = hashToUnit(SEED + k, x0 + 1, y0 + 1);
  return a + (b - a) * sx + (c + (d - c) * sx - a - (b - a) * sx) * sy;
}
/** Three sizes of lumps together, 0 to 1. */
const lumps = (x: number, y: number, k: number): number => 0.55 * lump(x, y, k) + 0.3 * lump(2.1 * x + 13, 2.1 * y + 7, k) + 0.15 * lump(4.3 * x + 5, 4.3 * y + 31, k);
const smooth = (from: number, to: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t); };

/**
 * The light at a point (x, y) from its middle, in the light's radii (x along its width, east; y south): how much of it
 * stands there and how much of that is the milk of its core, each 0 to 1. The point is first carried off its place by wide
 * lumps (so nothing lies level and the shape curls); the body is a bell torn at its edge, longer to the east and the
 * south; thin wisps, the ridges of a noise drawn out along the width, run further out than the body.
 */
export function rainLightAt(x: number, y: number, set: RainOwn): { light: number; milk: number; knot: number; dust: number } {
  const ax = x + set.warp * (2 * lumps(0.55 * x + 3, 0.55 * y + 11, 1) - 1), ay = y + 0.6 * set.warp * (2 * lumps(0.55 * x + 23, 0.55 * y + 5, 2) - 1);
  // The second carry, smaller and closer: the curl in the streaks.
  const wx = ax + set.swirl * (2 * lumps(1.7 * ax + 41, 1.7 * ay + 3, 5) - 1), wy = ay + set.swirl * (2 * lumps(1.7 * ax + 9, 1.7 * ay + 47, 6) - 1);
  const ex = wx > 0 ? wx / set.east : wx, ey = wy > 0 ? wy / set.south : wy, far = ex * ex + ey * ey;
  // The streaks: the ridges of a noise drawn out along the width; the body is thinner between them.
  const ridge = 1 - Math.abs(2 * lumps(1.3 * wx + 31, 3.4 * wy + 17, 4) - 1), streak = 1 - set.streak + set.streak * ridge * ridge;
  const body = 1 - Math.exp(-set.full * Math.exp(-far * set.fall) * (1 - set.tear + 2 * set.tear * lumps(1.5 * wx + 7, 1.5 * wy + 19, 3)) * streak); // never flat at its most
  // The wisps: threads of their own, drawn out long along the width, whole in the west and `wispEast` of that in the east
  // (approved 09's thin tails run west from the core toward the mountains; its east is dust alone).
  const thread = 1 - Math.abs(2 * lumps(set.wispLong[0] * wx + 53, set.wispLong[1] * wy + 71, 8) - 1);
  const wisps = smooth(1 - set.wispThin, 1, thread) * Math.exp(-far * set.fall * set.wispReach) * (set.wispEast + (1 - set.wispEast) * smooth(0.4, -0.6, wx));
  // The milk and the knots stand on a calmer body (the streaks taken out of it by the share calm): a wide core, not bands.
  const still = 1 - Math.exp(-set.full * Math.exp(-far * set.fall) * (1 - set.tear + 2 * set.tear * lumps(1.5 * wx + 7, 1.5 * wy + 19, 3)) * (streak + (1 - streak) * set.calm));
  // The haze: a wide soft bell under all of it, lumpy, so the body has no outline (approved 09's light fades into a blue haze, D870).
  const haze = set.haze[0] * Math.exp(-far * set.fall * set.haze[1]) * (0.55 + 0.9 * lumps(0.9 * wx + 61, 0.9 * wy + 29, 7));
  const lit = 1.25 * body * smooth(0.03, 0.35, body);
  // THE ARMS (D1114, step 1): a few broad curling arms out of the heart that carry most of the light, each a spine that
  // turns as it runs out, a bell across it that narrows, and an end torn by lumps. The point is carried only a share
  // `armCarry` of the body's carry, so an arm stays an arm. `ends`: the scatter about each arm's end and past it (the dust's).
  // The arms' own space: the light's radii times `armSpace` (east, south), which is about how the patch lies in a frame (as
  // wide as the light is wide, and seen at a slant), so a turn drawn here reads as that turn in the picture.
  const qx = x + set.armCarry * (wx - x), qy = y + set.armCarry * (wy - y), sx = qx * set.armSpace[0], sy = qy * set.armSpace[1];
  const r = Math.sqrt(sx * sx + sy * sy), turn = Math.atan2(sy, sx);
  // THE HEART (D1114, step 4): the knots' light is a bell about the middle and a thread along each arm's spine: a glow that
  // falls away with no line of its own, not a plate cut where the body is whole.
  const glow = Math.exp(-(r * r) / (set.heart[0] * set.heart[0]));
  let dark = 1, plain = 1, ends = 0, spine = 0;
  for (let k = 0; k < set.arms.length; k++) {
    const arm = set.arms[k]!, t = r / arm.long;
    if (t > 1.5) continue;
    let off = turn - (arm.at + arm.curl * t) * (Math.PI / 180);
    off -= 2 * Math.PI * Math.round(off / (2 * Math.PI));
    // Behind the spine's root the distance is to the root itself, so nothing steps.
    const across = Math.abs(off) > Math.PI / 2 ? r : r * Math.abs(Math.sin(off)), wide = arm.wide * Math.max(0.25, 1 - set.armTaper * t), bell = Math.exp(-(across * across) / (wide * wide));
    const torn = smooth(0, set.armTorn[0], 1 - t + set.armTorn[1] * (2 * lumps(2.4 * sx + 17 * k + 3, 2.4 * sy + 29 * k + 7, 9) - 1));
    // Its fibres: the ridges of a noise laid along the arm (across it by its own width, along it by its length).
    const fibreAt = 1 - Math.abs(2 * lumps(set.armFibre[1] * (r * Math.sin(off)) / wide + 11 * k + 5, set.armFibre[2] * r + 7 * k + 3, 10) - 1), fibre = 1 - set.armFibre[0] + set.armFibre[0] * fibreAt * fibreAt;
    dark *= 1 - Math.min(1, arm.gain * bell * torn * fibre);
    plain *= 1 - Math.min(1, arm.gain * bell * torn * fibre) * set.armMilk[0] * (1 - smooth(0, set.armMilk[1], t)); // its milk: whole at its root, none from that share of its length
    spine = Math.max(spine, set.armSpine[0] * Math.exp(-(across * across) / (set.armSpine[1] * set.armSpine[1] * wide * wide)) * torn * fibreAt * fibreAt * fibreAt * fibreAt * (1 - smooth(0.4 * set.armSpine[2], set.armSpine[2], t)));
    ends = Math.max(ends, Math.exp(-(across * across) / (4 * wide * wide + 0.02)) * smooth(0.45, 0.85, t) * (1 - smooth(1.05, 1.5, t)));
  }
  const arms = 1 - dark, base = 1 - (1 - lit) * dark, stands = 1 - (1 - still) * plain;
  return { light: Math.min(1, base + (set.wisps * wisps + haze) * (1 - base)), milk: smooth(set.milk[0], set.milk[1], stands), knot: Math.max(glow, spine, set.arms.length ? 0 : smooth(set.knotAt[0], set.knotAt[1], stands)), dust: Math.min(1, Math.max(arms, lit * set.dustBody) + set.armEnds * ends) * (1 - set.heart[1] * glow) };
}

/**
 * The picture: `size` texels over the light's patch, row by row from the north-west; red: the light, green: its milk, blue: the bright knots of its middle.
 * The patch is `reach` radii from its own middle to its side and lies `shift` of that to the east and the south of the
 * light's middle (the light is longer that way); toward its edge all is taken to none.
 */
export function rainLightPicture(set: RainOwn): { width: number; height: number; bytes: Uint8Array } {
  const [width, height] = set.size, bytes = new Uint8Array(width * height * 4);
  for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) {
    const px = ((i + 0.5) / width) * 2 - 1, py = ((j + 0.5) / height) * 2 - 1;
    const at = rainLightAt((px + set.shift[0]) * set.reach, (py + set.shift[1]) * set.reach, set), edge = 1 - smooth(0.78, 1, Math.max(Math.abs(px), Math.abs(py)));
    bytes[(j * width + i) * 4] = Math.round(255 * at.light * edge); bytes[(j * width + i) * 4 + 1] = Math.round(255 * at.milk); bytes[(j * width + i) * 4 + 2] = Math.round(255 * at.knot); bytes[(j * width + i) * 4 + 3] = 255;
  }
  return { width, height, bytes };
}

/** The grain's picture: `GRAIN_SIDE` texels a side, the same at both ends of each side (it is laid again and again), 0 to 255: fine grains over soft lumps. */
export const GRAIN_SIDE = 64;
export function rainLightGrain(): Uint8Array {
  const bytes = new Uint8Array(GRAIN_SIDE * GRAIN_SIDE * 4), wrap = (n: number, of: number): number => ((n % of) + of) % of;
  // A soft lump of a grid that closes on itself (`cells` a side).
  const soft = (x: number, y: number, cells: number, k: number): number => {
    const gx = (x / GRAIN_SIDE) * cells, gy = (y / GRAIN_SIDE) * cells, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const at = (i: number, j: number): number => hashToUnit(SEED + k, wrap(i, cells), wrap(j, cells));
    const a = at(x0, y0), b = at(x0 + 1, y0), c = at(x0, y0 + 1), d = at(x0 + 1, y0 + 1);
    return a + (b - a) * sx + (c + (d - c) * sx - a - (b - a) * sx) * sy;
  };
  for (let j = 0; j < GRAIN_SIDE; j++) for (let i = 0; i < GRAIN_SIDE; i++) {
    const value = 0.5 * hashToUnit(SEED + 21, i, j) + 0.3 * soft(i, j, 16, 22) + 0.2 * soft(i, j, 5, 23);
    bytes.fill(Math.round(255 * value), (j * GRAIN_SIDE + i) * 4, (j * GRAIN_SIDE + i) * 4 + 4);
  }
  return bytes;
}

/** Where the light's patch lies on the stage's ground for a light at (x, z) of radius `radiusM`, `wide` times as wide: its middle and its half sides, metres. */
export function rainLightPatch(x: number, z: number, radiusM: number, wide: number, set: RainOwn): { x: number; z: number; halfX: number; halfZ: number } {
  const halfX = set.reach * radiusM * wide, halfZ = set.reach * radiusM;
  return { x: x + set.shift[0] * halfX, z: z + set.shift[1] * halfZ, halfX, halfZ };
}

const VERT = `
attribute float on;
uniform vec2 uShow;
varying vec2 vUv; varying float vOn;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vUv = uv;
  vOn = on * step(uShow.y, world.y); // none on the sea, none under the level the land is cut at
  gl_Position = projectionMatrix * viewMatrix * world;
}`;
const FRAG = `
uniform sampler2D uPicture; uniform vec2 uShow; uniform vec3 uWash; uniform vec3 uMilk; uniform vec3 uKnot; uniform float uMost; uniform float uGain; uniform vec2 uCover; uniform sampler2D uGrain; uniform vec2 uGrainSet;
varying vec2 vUv; varying float vOn;
void main() {
  vec4 picture = texture2D(uPicture, vUv);
  // A light rain's light is thin, not grey: what stands there rises fast with the light and never passes the whole.
  // The grain: the light is thinner at the grain's dark points (the picture is twice as many times across as down, as the patch is).
  float grain = 1.0 - uGrainSet.x * (1.0 - texture2D(uGrain, vUv * vec2(uGrainSet.y, 0.5 * uGrainSet.y)).r);
  float there = (1.0 - exp(-uMost * picture.r * grain * uShow.x)) * vOn;
  // What is under it is hidden only by the share uCover (less at the wash, more at the milk): the land's relief stands in the light.
  // uGain: the hour's measure (the frame's exposure), on the light alone: the shape and what it hides are the same at every hour.
  gl_FragColor = vec4(mix(mix(uWash, uMilk, picture.g), uKnot, picture.b) * there * uGain, there * mix(uCover.x, uCover.y, picture.g));
}`;

/**
 * The light's measure at an hour: `hour` is the frame's exposure against the fit's (./burst.ts, `burstHour`: 1 at the fit's
 * sun, less in the night, whose exposure is many times the dusk's), so the light reads as bright at every hour; and
 * `nightGain` of that where the hour's measure is nothing, whole at the fit and over it.
 */
export function rainLightGain(hour: number, set: { nightGain: number }): number {
  const day = Math.min(1, Math.max(0, hour));
  return hour * (set.nightGain + (1 - set.nightGain) * day);
}

export interface RainLightDrawn {
  /** Lays the sheet on the ground about a patch (the body's own points; `top`: the land's top there, null on the sea). The same patch is not laid twice. */
  lay(patch: { x: number; z: number; halfX: number; halfZ: number }, top: (x: number, z: number) => number | null): void;
  /** Draws it; `share`: how much of the light is there, 0 to 1; `cutM`: the level under which nothing shows; `gain`: its light times this (the hour's measure; 1 where none is given). */
  draw(camera: Camera, model: Matrix4, show: { share: number; cutM: number; gain?: number }): void;
  /** The door behind the cover: its picture, buffers and program made now; true where they were made by this call. */
  warm(): boolean;
  dispose(): void;
}

/** The light's body: a sheet of `grid` squares draped on the land's top, drawn over it by the picture, never under the cut. */
export function drawRainLight(renderer: WebGLRenderer | null, set: RainOwn): RainLightDrawn {
  const [across, down] = set.grid, points = (across + 1) * (down + 1);
  const position = new Float32Array(points * 3), uv = new Float32Array(points * 2), on = new Float32Array(points), index = new Uint16Array(across * down * 6);
  for (let j = 0; j <= down; j++) for (let i = 0; i <= across; i++) uv.set([i / across, j / down], (j * (across + 1) + i) * 2);
  for (let j = 0; j < down; j++) for (let i = 0; i < across; i++) { const a = j * (across + 1) + i, b = a + across + 1; index.set([a, b, a + 1, a + 1, b, b + 1], (j * across + i) * 6); }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('uv', new BufferAttribute(uv, 2));
  geometry.setAttribute('on', new BufferAttribute(on, 1));
  geometry.setIndex(new BufferAttribute(index, 1));
  const made = rainLightPicture(set), picture = new DataTexture(made.bytes, made.width, made.height, RGBAFormat);
  picture.magFilter = LinearFilter; picture.minFilter = LinearFilter; picture.flipY = false; picture.needsUpdate = true;
  const grain = new DataTexture(rainLightGrain(), GRAIN_SIDE, GRAIN_SIDE, RGBAFormat);
  grain.magFilter = LinearFilter; grain.minFilter = LinearFilter; grain.wrapS = RepeatWrapping; grain.wrapT = RepeatWrapping; grain.flipY = false; grain.needsUpdate = true;
  const show = new Vector2();
  const material = new ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, depthTest: false,
    blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
    uniforms: { uPicture: { value: picture }, uShow: { value: show }, uWash: { value: new Vector3(...set.wash) }, uMilk: { value: new Vector3(...set.core) }, uKnot: { value: new Vector3(...set.knot) }, uMost: { value: set.most }, uGain: { value: 1 }, uCover: { value: new Vector2(set.cover[0], set.cover[1]) }, uGrain: { value: grain }, uGrainSet: { value: new Vector2(set.grain[0], set.grain[1]) } },
  });
  const body = new Mesh(geometry, material);
  body.frustumCulled = false; body.matrixAutoUpdate = false;
  const scene = new Scene();
  scene.matrixAutoUpdate = false;
  scene.add(body);
  let laid = '', warmed = false;
  return {
    lay(patch, top) {
      const at = [patch.x, patch.z, patch.halfX, patch.halfZ].map((one) => Math.round(one * 1e5)).join(' ');
      if (at === laid) return;
      laid = at;
      for (let j = 0; j <= down; j++) for (let i = 0; i <= across; i++) {
        const n = j * (across + 1) + i, x = patch.x + ((2 * i) / across - 1) * patch.halfX, z = patch.z + ((2 * j) / down - 1) * patch.halfZ, y = top(x, z);
        position.set([x, (y ?? 0) + set.liftM, z], n * 3); on[n] = y === null ? 0 : 1;
      }
      geometry.getAttribute('position').needsUpdate = true; geometry.getAttribute('on').needsUpdate = true;
    },
    draw(camera, model, at) {
      if (!renderer || laid === '' || at.share <= 0) return;
      show.set(Math.min(1, at.share), at.cutM); material.uniforms.uGain!.value = at.gain ?? 1;
      body.matrix.copy(model); body.matrixWorld.copy(model);
      warmed = true;
      renderer.render(scene, camera);
    },
    warm() {
      if (!renderer || warmed) return false;
      warmed = true;
      warmScene(renderer, scene);
      return true;
    },
    dispose() { geometry.dispose(); material.dispose(); picture.dispose(); grain.dispose(); },
  };
}
