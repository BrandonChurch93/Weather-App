// THE MAP'S CLOUD BANKS (picture Desktop 12 Map Cloud: white banks over the land where the sky is covered). A first
// making, Dec 11, 2026, where nothing stood: on the Cloud layer, sheets of white lie one over another a little over the
// slab's top, across the whole rectangle of the day's cloud field, laid as the land is laid (src/scenes/map/land.ts,
// `mapLandLay`). WHERE a bank stands is the data's: the field's cover at the hour the Map shows (data/, `cloud.png`,
// percent of the sky), read as the Map's words read it (`readLayerNow`). Its broken edge is a grain of this file's own
// that drifts and closes with the loop. A higher sheet is drawn only where the bank is thicker, so a bank heaps toward
// its middle. No cover, no bank: a clear sky draws nothing, and no field draws nothing.
// What it lacks is said in its row of parts/PARTS.json.
import { BufferAttribute, BufferGeometry, Camera, ClampToEdgeWrapping, DataTexture, DoubleSide, Euler, LinearFilter, Matrix4, Mesh, NormalBlending, Quaternion, RedFormat, Scene, ShaderMaterial, UnsignedByteType, Vector3, type WebGLRenderer } from 'three';
import type { Layout } from '../../core/config';
import type { WorldFrame } from '../../core/frame';
import { subsolarPoint, sunAltitudeFromSubsolar, type SubsolarPoint } from '../../data/astro';
import { decodePng, type FieldGrid, type FieldLayer, type Picture } from '../../data/fields';
import { readLayerAtStep } from '../../data/fieldDoor';
import { stepHourMs } from '../../data/fields';
import { SHOWCASE_DAY, shippedPictureAddress, shippedReader } from '../../data/shipped';
import { mapStagingOf } from '../../scenes/map/chips';
import { mapLandLay, mapNumber, mapShownMs, slabTopOf } from '../../scenes/map/land';
import { SLAB_PART } from '../../scenes/map/settings';
import type { PartContext, PartDrawer, PartFactory, PartPass } from '../index';
import { crossOf } from '../land/cross';
import { exposureOf } from '../sky/air';
import { LAND_FILES } from '../land/settings';
import { MOTION } from '../shared/motion';
import { BANKS } from './settings';

const RAD = Math.PI / 180, HOUR_MS = 3_600_000, MINUTE_MS = 60_000;
const f = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : String(n));
const clamp01 = (n: number): number => Math.min(Math.max(n, 0), 1);
const smooth = (a: number, b: number, x: number): number => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const fract = (n: number): number => n - Math.floor(n);

/** The grid's point (cells east and north of its first point) under a place of the picture: `u` across from its west edge, `v` down from its north edge, 0 to 1. */
export function gridAt(layer: Pick<FieldLayer, 'columns' | 'rows' | 'stride' | 'centreOfFirstCell'>, u: number, v: number): [number, number] {
  return [layer.centreOfFirstCell + layer.stride * (u * layer.columns - 0.5), layer.centreOfFirstCell + layer.stride * ((1 - v) * layer.rows - 0.5)];
}

/** The picture's bytes as shares of the sky covered, 0 to 255 for none to whole; a cell with no data covers nothing. */
export function coverBytes(picture: Pick<Picture, 'data' | 'channels'>, layer: Pick<FieldLayer, 'offset' | 'step' | 'noData'>): Uint8Array {
  const cells = picture.data.length / picture.channels, out = new Uint8Array(cells);
  for (let i = 0; i < cells; i += 1) {
    const byte = picture.data[i * picture.channels]!;
    out[i] = byte === layer.noData ? 0 : Math.round(255 * clamp01((layer.offset + layer.step * byte) / 100));
  }
  return out;
}

/**
 * A picture of one byte a cell spread over `cells` cells each way (twice the mean of a square: a soft hill), its edge cells
 * standing for what lies past them. The banks' soft edge and the land's inland reading are both made by it.
 */
export function spread(bytes: Uint8Array, width: number, height: number, cells: number): Uint8Array {
  const r = Math.max(0, Math.round(cells / 2));
  if (r === 0 || width < 2 || height < 2) return bytes;
  let from = Float32Array.from(bytes), to = new Float32Array(bytes.length);
  const line = (count: number, stride: number, start: number): void => {
    let sum = 0;
    for (let k = -r; k <= r; k += 1) sum += from[start + Math.min(Math.max(k, 0), count - 1) * stride]!;
    for (let i = 0; i < count; i += 1) {
      to[start + i * stride] = sum / (2 * r + 1);
      sum += from[start + Math.min(i + r + 1, count - 1) * stride]! - from[start + Math.max(i - r, 0) * stride]!;
    }
  };
  for (let pass = 0; pass < 2; pass += 1) {
    for (let y = 0; y < height; y += 1) line(width, 1, y * width);
    [from, to] = [to, from];
    for (let x = 0; x < width; x += 1) line(height, width, x);
    [from, to] = [to, from];
  }
  const out = new Uint8Array(bytes.length);
  for (let i = 0; i < out.length; i += 1) out[i] = Math.round(from[i]!);
  return out;
}

/** Where the land is, for the banks: one byte a cell, 255 well inside the outline, about 128 at a straight coast, 0 out at sea; and the share of the field's picture one of its cells is, across and down. */
export interface BanksLand { data: Uint8Array; width: number; height: number; across: number; down: number }

/** The land's first file's sheet and picture read as the banks' land: inside the outline or not, spread over `BANKS.inland.reach` of the width. Null where the sheet names no first file. */
export function banksLandOf(sheet: unknown, picture: Pick<Picture, 'data' | 'channels' | 'width' | 'height'>): BanksLand | null {
  const first = typeof sheet === 'object' && sheet !== null ? (sheet as { first?: { per?: unknown; coast?: { channel?: unknown; middle?: unknown } }; country?: { width?: unknown; height?: unknown } }) : null;
  const channel = first?.first?.coast?.channel, middle = first?.first?.coast?.middle, per = first?.first?.per, wide = first?.country?.width, tall = first?.country?.height;
  if (typeof channel !== 'number' || typeof middle !== 'number' || typeof per !== 'number' || typeof wide !== 'number' || typeof tall !== 'number' || channel >= picture.channels) return null;
  const cells = picture.width * picture.height, inside = new Uint8Array(cells);
  for (let i = 0; i < cells; i += 1) inside[i] = picture.data[i * picture.channels + channel]! > middle ? 255 : 0;
  return { data: spread(inside, picture.width, picture.height, 2 * BANKS.inland.reach * picture.width), width: picture.width, height: picture.height, across: wide / (picture.width * per), down: tall / (picture.height * per) };
}

/** How much of a sheet the land lets stand (0 to 1) where the land's reading is `inland` (0 to 1): `height` 0 the lowest sheet, 1 the highest. */
export const inlandOf = (inland: number, height: number): number => smooth(BANKS.inland.from[0] + (BANKS.inland.from[1] - BANKS.inland.from[0]) * height, BANKS.inland.to[0] + (BANKS.inland.to[1] - BANKS.inland.to[0]) * height, inland);

/** The share of its colour a bank keeps (red, green, blue) with the sun `sunDeg` over the horizon: whole by day, `BANKS.night.keeps` in the night. */
export function bankLight(sunDeg: number): [number, number, number] {
  const day = smooth(BANKS.night.sunDeg[0], BANKS.night.sunDeg[1], sunDeg), keeps = BANKS.night.keeps;
  return [keeps[0] + (1 - keeps[0]) * day, keeps[1] + (1 - keeps[1]) * day, keeps[2] + (1 - keeps[2]) * day];
}

/** The height a sheet takes its colour from (0 the lowest sheet's, 1 the highest's) with the sun `sunDeg` up: its own by day, `BANKS.night.lift` of the way further up in the night. */
export const bankColourHeight = (height: number, sunDeg: number): number => height + (1 - height) * BANKS.night.lift * (1 - smooth(BANKS.night.sunDeg[0], BANKS.night.sunDeg[1], sunDeg));

/** The share of its fitted colour a bank is given where the frame's sun stands `sunDeg` up, so that colour times exposure is what it was fit at (`BANKS.exposure`). No height told: 1. */
export function bankExposure(sunDeg: unknown): number {
  if (typeof sunDeg !== 'number' || !Number.isFinite(sunDeg)) return 1;
  return Math.min(BANKS.exposure.most, exposureOf(BANKS.exposure.fitSunDeg) / exposureOf(sunDeg));
}

/** The sun's height, degrees, at the field's west end and at its east end, with the sun over the place `under`. */
export const bankSuns = (under: SubsolarPoint): [number, number] => [
  sunAltitudeFromSubsolar(under, BANKS.night.ends[0]![0], BANKS.night.ends[0]![1]),
  sunAltitudeFromSubsolar(under, BANKS.night.ends[1]![0], BANKS.night.ends[1]![1]),
];

/**
 * The banks' light `across` the field (0 its west end, 1 its east): the SUN'S HEIGHT is run between the two ends and the
 * light is read from it there, line for line with the text. (The first form ran the two ends' LIGHTS between them:
 * MEASURED Dec 11, 2026 at the showcase's dusk, the west end in day and the east in night, every bank between stood
 * half grey, the Great Lakes' among them with the sun 1 degree under its horizon.)
 */
export const bankLightAt = (suns: readonly [number, number], across: number): [number, number, number] => bankLight(suns[0] + (suns[1] - suns[0]) * clamp01(across));

/** The banks' light at the field's west end and at its east end, with the sun over the place `under`. */
export const bankLights = (under: SubsolarPoint): [[number, number, number], [number, number, number]] => { const suns = bankSuns(under); return [bankLightAt(suns, 0), bankLightAt(suns, 1)]; };

// The grain, in plain numbers, line for line with the text.
const hash = (x: number, y: number): number => { let a = fract(x * 0.1031), b = fract(y * 0.103); const d = a * (b + 33.33) + b * (a + 33.33); a += d; b += d; return fract((a + b) * b); };
const cell = (x: number, y: number): number => {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const low = hash(ix, iy) + (hash(ix + 1, iy) - hash(ix, iy)) * sx, high = hash(ix, iy + 1) + (hash(ix + 1, iy + 1) - hash(ix, iy + 1)) * sx;
  return low + (high - low) * sy;
};
/** The grain at a place of the field (widths of the field east and south), 0 to 1, about one half. */
export const grainAt = (x: number, y: number): number => BANKS.grain.sizes.reduce((sum, [cells, share], i) => sum + share * cell(x * cells + 7.3 * i, y * cells + 3.1 * i), 0);

/** How far the grain has drifted at a share of the loop, widths of the field: east, south. */
export const driftOf = (loop: number): [number, number] => [BANKS.drift[0] * MOTION.loopBars * MOTION.beatsPerBar * loop, BANKS.drift[1] * MOTION.loopBars * MOTION.beatsPerBar * loop];

/**
 * The grain as it is drawn at a share of the loop: read at its place this loop and one loop on, the two mixed by the
 * loop's share (so the loop's end is its start) and spread again about one half by what the mixing took (so the banks
 * are as broken in the loop's middle as at its ends).
 */
export function grainNow(x: number, y: number, loop: number): number {
  const here = driftOf(loop), on = driftOf(loop - 1);
  const a = grainAt(x - here[0], y - here[1]), b = grainAt(x - on[0], y - on[1]);
  return 0.5 + (a + (b - a) * loop - 0.5) / Math.sqrt((1 - loop) * (1 - loop) + loop * loop);
}

/** How much of a bank stands (0 to 1) where the sky is covered by `cover` (0 to 1) and the grain reads `grain`. */
export const bankOf = (cover: number, grain: number): number => smooth(BANKS.cover.from, BANKS.cover.to, cover + BANKS.grain.reach * (grain - 0.5)) * smooth(0, BANKS.cover.from, cover);

/**
 * How much of a sheet is drawn (0 to 1) where the bank stands by `bank` and the grain reads `grain`: `height` 0 the
 * lowest sheet, 1 the highest. The grain takes a share of the bank's height away where it is low, so a bank's top is lumps.
 */
export const sheetOf = (bank: number, height: number, grain = 1): number => smooth(height * BANKS.heap, height * BANKS.heap + BANKS.soft, bank * (1 - BANKS.lumps.share * (1 - smooth(BANKS.lumps.from, BANKS.lumps.to, grain))));

/** The sheets a frame draws: all of them on a capture page, the level's own count on a visitor's. */
export const shellsOf = (format: { capture: boolean; tier: 'final' | 'low' | 'medium' | 'high' }): number => (format.capture ? BANKS.shells : BANKS.shellsAt[format.tier]);

/** The loop's share of a frame (0 to 1); none where motion is reduced. */
export const loopOf = (frame: Pick<WorldFrame, 'motionBars' | 'reducedMotion'>): number => (frame.reducedMotion ? 0 : ((((frame.motionBars as number) / MOTION.loopBars) % 1) + 1) % 1);

export const BANKS_VERT = /* glsl */ `varying vec2 vUv; varying vec3 vSlab; uniform float uY; uniform mat4 uSlab;
void main(){ vUv = uv; vec4 world = vec4(position.x, uY, position.z, 1.0); vSlab = (uSlab * world).xyz; gl_Position = projectionMatrix * viewMatrix * world; }`;

/**
 * uNow: the loop's share, the sheet's height (0 lowest, 1 highest), how far the part has come, the field's height over its width.
 * uBefore and uCross: the field shown before this one and how far this one has come over it (1: this one alone).
 */
export const BANKS_FRAG = /* glsl */ `precision highp float;
varying vec2 vUv; varying vec3 vSlab; uniform sampler2D uCover; uniform sampler2D uBefore; uniform sampler2D uLand; uniform vec2 uLandUv; uniform float uCross; uniform vec4 uNow; uniform vec3 uSun;
float hash(vec2 p){ p = fract(p * vec2(0.1031, 0.103)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.y); }
float cell(vec2 p){ vec2 i = floor(p), g = fract(p); g = g * g * (3.0 - 2.0 * g);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), g.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), g.x), g.y); }
float grain(vec2 p){ return ${BANKS.grain.sizes.map(([cells, share], i) => `${f(share)} * cell(p * ${f(cells)} + vec2(${f(7.3 * i)}, ${f(3.1 * i)}))`).join(' + ')}; }
void main(){
  float loop = uNow.x, height = uNow.y;
  vec2 p = vec2(vUv.x, vUv.y * uNow.w), drift = vec2(${f(BANKS.drift[0] * MOTION.loopBars * MOTION.beatsPerBar)}, ${f(BANKS.drift[1] * MOTION.loopBars * MOTION.beatsPerBar)});
  float g = 0.5 + (mix(grain(p - drift * loop), grain(p - drift * (loop - 1.0)), loop) - 0.5) * inversesqrt((1.0 - loop) * (1.0 - loop) + loop * loop);
  float cover = mix(texture2D(uBefore, vUv).r, texture2D(uCover, vUv).r, uCross);
  float bank = smoothstep(${f(BANKS.cover.from)}, ${f(BANKS.cover.to)}, cover + ${f(BANKS.grain.reach)} * (g - 0.5)) * smoothstep(0.0, ${f(BANKS.cover.from)}, cover);
  float sheet = smoothstep(height * ${f(BANKS.heap)}, height * ${f(BANKS.heap)} + ${f(BANKS.soft)}, bank * (1.0 - ${f(BANKS.lumps.share)} * (1.0 - smoothstep(${f(BANKS.lumps.from)}, ${f(BANKS.lumps.to)}, g))));
  vec2 edge = min(vUv, 1.0 - vUv), slab = ${f(0.5 + BANKS.beyond)} - abs(vSlab.xz);
  float fade = smoothstep(0.0, ${f(BANKS.edgeFade)}, min(edge.x, edge.y)) * smoothstep(0.0, ${f(BANKS.edgeFade)}, min(slab.x, slab.y));
  float inland = min(texture2D(uLand, vUv * uLandUv).r, texture2D(uLand, vec2(vUv.x, vUv.y - ${f(BANKS.lean)} * height) * uLandUv).r);
  fade *= smoothstep(mix(${f(BANKS.inland.from[0])}, ${f(BANKS.inland.from[1])}, height), mix(${f(BANKS.inland.to[0])}, ${f(BANKS.inland.to[1])}, height), inland);
  float a = ${f(BANKS.opacity)} * sheet * fade * uNow.z;
  if (a <= 0.002) discard;
  float day = smoothstep(${f(BANKS.night.sunDeg[0])}, ${f(BANKS.night.sunDeg[1])}, mix(uSun.x, uSun.y, vUv.x));
  gl_FragColor = vec4(mix(vec3(${BANKS.low.map(f).join(', ')}), vec3(${BANKS.high.map(f).join(', ')}), mix(height, 1.0, ${f(BANKS.night.lift)} * (1.0 - day))) * mix(vec3(${BANKS.night.keeps.map(f).join(', ')}), vec3(1.0), day) * uSun.z, a);
}`;

/** The sheet's lattice for a laying: every node's place on the stage's ground (x, 0, z) and its place of the picture. */
export function sheetLattice(layer: FieldLayer, lay: (gridX: number, gridY: number) => readonly [number, number]): { positions: Float32Array; uvs: Float32Array; indices: Uint16Array } {
  const { across, down } = BANKS.mesh, positions = new Float32Array((across + 1) * (down + 1) * 3), uvs = new Float32Array((across + 1) * (down + 1) * 2), indices = new Uint16Array(across * down * 6);
  for (let j = 0; j <= down; j += 1) for (let i = 0; i <= across; i += 1) {
    const n = j * (across + 1) + i, u = i / across, v = j / down, [x, z] = lay(...gridAt(layer, u, v));
    positions.set([x, 0, z], n * 3); uvs.set([u, v], n * 2);
  }
  for (let j = 0, at = 0; j < down; j += 1) for (let i = 0; i < across; i += 1, at += 6) {
    const a = j * (across + 1) + i, b = a + 1, c = a + across + 1, d = c + 1;
    indices.set([a, c, b, b, c, d], at);
  }
  return { positions, uvs, indices };
}

/** What the drawer reads by: a shipped file as JSON and a shipped picture's bytes, each by its path from the repo's root; null where it is not shipped. */
export interface BanksReaders {
  json(path: string): Promise<unknown>;
  picture(path: string): Promise<Uint8Array | null>;
  /** Where the land is (`banksLandOf`); null or none where it is not to be had, and the banks then stand wherever the field has them. */
  land?(): Promise<BanksLand | null>;
}

const ownReaders: BanksReaders = {
  json: (path) => shippedReader(path),
  picture: async (path) => {
    const at = await shippedPictureAddress(path);
    if (at === null) return null;
    const answer = await fetch(new URL(at, document.baseURI).href);
    return answer.ok ? new Uint8Array(await answer.arrayBuffer()) : null;
  },
  // The land's own files, as the land reads them (public/land/): the sheet, then the small first picture it names.
  land: async () => {
    const folder = new URL(LAND_FILES.folder, document.baseURI).href, sheet = await fetch(new URL(LAND_FILES.sheet, document.baseURI).href);
    if (!sheet.ok) return null;
    const said = (await sheet.json()) as { first?: { file?: unknown } }, file = said.first?.file;
    if (typeof file !== 'string') return null;
    const answer = await fetch(new URL(file, folder).href);
    return answer.ok ? banksLandOf(said, await decodePng(new Uint8Array(await answer.arrayBuffer()))) : null;
  },
};

interface Held { hour: number; read: Promise<void>; texture: DataTexture | null; layer: FieldLayer | null; grid: FieldGrid | null; again: number | null }

/** The drawer: the sheets of one object of the part, on the Cloud layer. */
export function createBanksDrawer(context: PartContext, readers: BanksReaders = ownReaders): PartDrawer {
  const { renderer, config } = context;
  const material = new ShaderMaterial({ vertexShader: BANKS_VERT, fragmentShader: BANKS_FRAG, transparent: true, depthWrite: false, depthTest: true, side: DoubleSide, blending: NormalBlending,
    uniforms: { uCover: { value: null }, uBefore: { value: null }, uLand: { value: null }, uLandUv: { value: [1, 1] }, uCross: { value: 1 }, uNow: { value: [0, 0, 1, 1] }, uSun: { value: [90, 90, 1] }, uY: { value: 0 }, uSlab: { value: new Matrix4() } } });
  const geometry = new BufferGeometry(), mesh = new Mesh(geometry, material); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
  const scene = new Scene(); scene.add(mesh);
  const held: Held[] = [], door = new Camera(), slab = new Matrix4();
  // NOTHING OF THE BANKS CHANGES HANDS IN ONE FRAME on a visitor's page (../land/cross.ts): one hour's field gives way to the
  // next's over `BANKS.cross.bars`, and a first field that lands after the part has come fades up as long. A capture page's
  // one frame is whole. LACK: a second step inside a cross starts from the field the first was going to.
  const hourCross = crossOf(BANKS.cross.bars), firstCross = crossOf(BANKS.cross.bars);
  let was: Held | null = null;
  let sun: { minute: number; suns: [number, number] } | null = null;
  const sunNow = [90, 90, 1];
  let laid: string | null = null, made = false, lastRead: Promise<void> | null = null, shown: Held | null = null, last = { banks: 0, draws: 0, hour: null as number | null };

  // WHERE THE LAND IS: read once, with the first field. Until it is known no bank is drawn (a bank that stood over the sea
  // for a frame and then went would be a jump); where it is not to be had the banks stand wherever the field has them.
  const byte = (data: Uint8Array, width: number, height: number): DataTexture => {
    const texture = new DataTexture(data, width, height, RedFormat, UnsignedByteType);
    texture.minFilter = LinearFilter; texture.magFilter = LinearFilter; texture.wrapS = ClampToEdgeWrapping; texture.wrapT = ClampToEdgeWrapping; texture.unpackAlignment = 1; texture.needsUpdate = true;
    return texture;
  };
  let land: DataTexture | null = null, landRead: Promise<void> | null = null;
  const readLand = (): Promise<void> => (landRead ??= (readers.land ? readers.land().catch(() => null) : Promise.resolve(null)).then((got) => {
    land = got ? byte(got.data, got.width, got.height) : byte(new Uint8Array([255]), 1, 1);
    (material.uniforms.uLandUv!.value as number[]) = got ? [got.across, got.down] : [1, 1];
    material.uniforms.uLand!.value = land;
  }));

  const fields = `${SHOWCASE_DAY}/fields/`;
  // The field of the hour shown, read once an hour; the newest few are held.
  // THE TIME BAR: at a step it is the forecast's field of the step's hour (kit/spec/DATA.md 7.3), as the chips' values are.
  const fieldOf = (ms: number, step = 0): Held => {
    const hour = step > 0 ? stepHourMs(ms, step) / HOUR_MS + 0.5 : Math.floor(ms / HOUR_MS);
    let one = held.find((h) => h.hour === hour);
    // A read that gave no field (Live: the data repository late, refused or resting) is asked again after `BANKS.againMs`.
    if (one && one.again !== null && ms >= one.again) { const gone = one; held.splice(held.findIndex((h) => h === gone), 1); one = undefined; }
    if (one) return one;
    one = { hour, read: Promise.resolve(), texture: null, layer: null, grid: null, again: null };
    const mine = one;
    mine.read = readLayerAtStep('cloud', ms, step, (path) => readers.json(fields + path).catch(() => null), (path) => readers.picture(fields + path))
      .then((got) => {
        const layer = got?.meta.layers.cloud;
        if (!got || !layer) { mine.again = ms + BANKS.againMs; return; }
        if (!held.some((h) => h === mine)) return;
        mine.texture = byte(spread(coverBytes(got.picture, layer), got.picture.width, got.picture.height, 2 * BANKS.spread * got.picture.width), got.picture.width, got.picture.height);
        mine.layer = layer; mine.grid = got.meta.grid;
      })
      .catch(() => { mine.again = ms + BANKS.againMs; });
    const both = Promise.all([mine.read, readLand()]).then(() => undefined);
    held.push(mine); lastRead = both;
    while (held.length > BANKS.held) held.shift()?.texture?.dispose();
    return mine;
  };

  const layFor = (layout: Layout, one: Held): void => {
    const key = `${layout}:${one.layer!.columns}x${one.layer!.rows}`;
    if (laid === key) return;
    const lattice = sheetLattice(one.layer!, mapLandLay(config, layout, one.grid!));
    geometry.setAttribute('position', new BufferAttribute(lattice.positions, 3)); geometry.setAttribute('uv', new BufferAttribute(lattice.uvs, 2)); geometry.setIndex(new BufferAttribute(lattice.indices, 1));
    laid = key;
  };

  return {
    passes: BANKS.passes,
    draw(pass: PartPass) {
      if (pass.name === BANKS.passes[0]) last = { banks: pass.objects.length, draws: 0, hour: null };
      for (const object of pass.objects) {
        if (object.values.layer !== BANKS.layer) continue;
        // The hour of the time bar: the stage writes it on the slab (`mapNumber(slab, 'hours')`), not on the banks; they ride the slab.
        const onSlab = pass.frame.objects.find((other) => other.part === SLAB_PART), hours = onSlab ? mapNumber(onSlab, 'hours') : 0;
        const one = fieldOf(mapShownMs(pass.frame, object), Math.max(0, Math.round(hours)));
        // The hour's own field once it is in; until then the one last drawn, so a step of the time bar never blinks.
        const bars = pass.frame.motionBars as number, atOnce = pass.frame.format.capture;
        if (one.texture && one !== shown) {
          const same = shown?.layer && one.layer && shown.layer.columns === one.layer.columns && shown.layer.rows === one.layer.rows;
          was = same && !atOnce ? shown : null; shown = one; hourCross(false, bars, true);
        }
        const drawn = shown, first = firstCross(Boolean(drawn?.texture) && land !== null, bars, atOnce);
        if (!drawn?.texture || land === null || !held.some((h) => h === drawn)) continue;
        if (was && !(was.texture && held.some((h) => h === was))) was = null;
        const far = was ? hourCross(true, bars, atOnce) : 1;
        if (!(far < 1)) was = null;
        const come = (object.arrival ? clamp01(object.arrival.vapour * object.arrival.opacity) : 1) * first;
        if (!(come > 0)) continue;
        layFor(mapStagingOf(pass.frame.format, config), drawn);
        const [rx, ry, rz] = object.at.rotation;
        slab.compose(new Vector3(...object.at.position), new Quaternion().setFromEuler(new Euler(rx * RAD, ry * RAD, rz * RAD, 'XYZ')), new Vector3(object.box[0] * object.at.scale[0], object.box[1] * object.at.scale[1], object.box[2] * object.at.scale[2])).invert();
        (material.uniforms.uSlab!.value as Matrix4).copy(slab);
        // The light of the hour shown (the slab carries the time bar's hours): the sun's place is read once a minute shown.
        const minute = Math.floor(mapShownMs(pass.frame, onSlab ?? object) / MINUTE_MS);
        if (!sun || sun.minute !== minute) sun = { minute, suns: bankSuns(subsolarPoint(minute * MINUTE_MS)) };
        // The picture's exposure of this frame is taken back out of the colour (`bankExposure`): a bank is never a light of its own.
        sunNow[0] = sun.suns[0]; sunNow[1] = sun.suns[1]; sunNow[2] = bankExposure(pass.shared.light?.sunAltitudeDeg);
        material.uniforms.uSun!.value = sunNow;
        material.uniforms.uCover!.value = drawn.texture; material.uniforms.uBefore!.value = was?.texture ?? drawn.texture; material.uniforms.uCross!.value = was ? far : 1;
        const top = slabTopOf(object), loop = loopOf(pass.frame), tall = drawn.layer!.rows / drawn.layer!.columns;
        const shells = shellsOf(pass.frame.format);
        for (let s = 0; s < shells; s += 1) {
          const height = shells > 1 ? s / (shells - 1) : 0;
          material.uniforms.uY!.value = top + BANKS.liftM[0] + (BANKS.liftM[1] - BANKS.liftM[0]) * height;
          material.uniforms.uNow!.value = [loop, height, come, tall];
          material.uniformsNeedUpdate = true;
          renderer.render(scene, pass.camera); made = true; last.draws += 1;
        }
        last.hour = drawn.hour;
      }
    },
    settled: () => lastRead,
    // THE DOOR BEHIND THE PRELOADER (../index.ts, `warmBuffers`): the program is made here on a sheet of no size, so no
    // pixel is drawn. The sheet's own buffers are made at the Map, when the field is in.
    warmBuffers(_renderer: WebGLRenderer, _layout, _frame, step) {
      if (step === 'fill' || made) return false;
      if (!geometry.getAttribute('position')) { geometry.setAttribute('position', new BufferAttribute(new Float32Array(9), 3)); geometry.setAttribute('uv', new BufferAttribute(new Float32Array(6), 2)); }
      const auto = renderer.autoClear;
      renderer.autoClear = false;
      try { renderer.render(scene, door); made = true; } finally { renderer.autoClear = auto; }
      return false;
    },
    info: () => ({ part: BANKS.part, ...last, held: held.length }),
    dispose() { material.dispose(); geometry.dispose(); land?.dispose(); for (const one of held) one.texture?.dispose(); },
  };
}

/** Gives the banks' built part its drawer. */
export function registerBankParts(register: (name: string, factory: PartFactory) => void): void {
  register(BANKS.part, (context) => createBanksDrawer(context));
}
