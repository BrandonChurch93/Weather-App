// THE TOWNS' LIGHTS (kit/spec/MOTION.md 8.2, the edge of night: "dark with city lights beyond"; kit/sheets/map.md 4.6):
// the night side's towns as small warm specks of light lying on the land's top. The towns are the land's sheet's own
// (scripts/land/towns.mjs, Natural Earth's populated places); where each stands is the fields' projection and the
// stage's laying, as for every point of the land. Whether a speck is lit is the light's picture's word (./night.ts): the
// sun's share of its place, so the specks fade up where the edge of night has passed and nowhere else, and no clock is
// read here. A town takes its turn to brighten by an event `twinkle` of the frame's; which town is the event's own start,
// so the same frame is the same picture.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Matrix3, Mesh, Scene, ShaderMaterial, Vector2, Vector3, Vector4, type Camera, type Matrix4, type Texture, type WebGLRenderer } from 'three';
import type { WorldEvent } from '../../core/frame';
import { hashToUnit } from '../../core/random';
import type { FieldGrid } from '../../data/fields';
import type { LandSamplers } from './baked';
import type { LandLay } from './mesh';
import { drawnSize, warmScene } from './door';
import { landGrid, texelOf, type GridPoint, type GridRectangle } from './projection';
import { GRAIN_RIDE, TOWNS } from './settings';

/** A share from two whole numbers, 0 to under 1: the same numbers, the same share. */
export function shareOf(a: number, b: number): number {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

export interface TownSpecks {
  /** The towns that stand on the land, the largest first: the sheet's index of each. */
  towns: number[];
  /** Five numbers a speck: x, y, z of its middle in the body's own metres, its half side (metres), its share of the town's brightest. */
  specks: Float32Array;
  /** A field's own (LAB, GRAIN_RIDE.heart): its middle in the body's own metres, east and south, and its reach from there; none: every speck rides its whole stretch. */
  heart?: readonly [number, number, number];
  /** The town (its place in `towns`) of each speck. */
  townOf: Uint16Array;
}

/** How many specks a town of so many thousand people is. */
export function specksOfTown(thousands: number, set: typeof TOWNS = TOWNS): number {
  return Math.min(set.most, Math.max(1, Math.round(Math.sqrt(thousands / set.perSpeckThousands))));
}

/**
 * The specks of the sheet's towns on a body: `lay` is the body's own laying (about its middle), `topAt` its top at a grid
 * position, `read` the ground's reading (a speck off the land, or in a lake, is left out; a town whose middle is off the
 * land is no town of the slab).
 */
export function townSpecks(places: readonly number[], grid: FieldGrid, rectangle: GridRectangle, country: { width: number; height: number }, lay: LandLay, topAt: (gridX: number, gridY: number) => number, read: LandSamplers, set: typeof TOWNS = TOWNS): TownSpecks {
  const onLand = (x: number, y: number): boolean => { const { u, v } = texelOf(rectangle, country.width, country.height, x, y); return u >= 0 && v >= 0 && u < country.width && v < country.height && read.coast(u, v) > 1 && read.lake(u, v) < 0; };
  // A town of the shore may stand a little off the slab's softened outline (New York does): it is moved to the nearest
  // point of the land within `shoreTexels` texels of the country's picture, and is no town of the slab beyond that.
  const perTexel = (rectangle.east - rectangle.west) / country.width;
  const nearestLand = (at: GridPoint): GridPoint | null => {
    if (onLand(at.x, at.y)) return at;
    let best: GridPoint | null = null, least = Infinity;
    for (let dy = -set.shoreTexels; dy <= set.shoreTexels; dy++) for (let dx = -set.shoreTexels; dx <= set.shoreTexels; dx++) {
      const far = Math.hypot(dx, dy);
      if (far > set.shoreTexels || far >= least) continue;
      const x = at.x + dx * perTexel, y = at.y + dy * perTexel;
      if (onLand(x, y)) { best = { x, y }; least = far; }
    }
    return best;
  };
  const towns: number[] = [], specks: number[] = [], townOf: number[] = [];
  for (let town = 0; town * 3 < places.length; town++) {
    const latitude = places[town * 3]!, longitude = places[town * 3 + 1]!, thousands = places[town * 3 + 2]!;
    const middle = nearestLand(landGrid(grid, latitude, longitude));
    if (!middle) continue;
    const at = towns.length;
    towns.push(town);
    const count = specksOfTown(thousands, set), reachCells = ((set.spreadKm[0] + set.spreadKm[1] * Math.sqrt(thousands / 100)) * 1000) / grid.cellMetres;
    // A small town is dimmer; a city has its glow: one wide soft speck at its middle, as wide as its laying makes its reach.
    const share = set.smallShare + (1 - set.smallShare) * Math.min(1, Math.sqrt(thousands / set.wholeThousands));
    if (thousands >= set.glowThousands) {
      const [mx, mz] = lay(middle.x, middle.y), [ex, ez] = lay(middle.x + reachCells, middle.y);
      specks.push(mx, topAt(middle.x, middle.y) + set.liftM, mz, Math.hypot(ex - mx, ez - mz) * set.glowReach, set.glowShare * share);
      townOf.push(at);
    }
    for (let k = 0; k < count; k++) {
      // The first speck is the town's middle and its brightest; the rest lie round it, thicker near it.
      const turn = shareOf(town, k * 3 + 1) * Math.PI * 2, far = k === 0 ? 0 : reachCells * shareOf(town, k * 3 + 2) ** 1.5;
      const x = middle.x + Math.cos(turn) * far, y = middle.y + Math.sin(turn) * far;
      if (k > 0 && !onLand(x, y)) continue;
      const [sx, sz] = lay(x, y), size = k === 0 ? set.sizeM[1] : set.sizeM[0] + (set.sizeM[1] - set.sizeM[0]) * 0.6 * shareOf(town, k * 3 + 3);
      specks.push(sx, topAt(x, y) + set.liftM, sz, size, share * (k === 0 ? 1 : 0.35 + 0.5 * shareOf(town, k * 3 + 4)));
      townOf.push(at);
    }
  }
  return { towns, specks: new Float32Array(specks), townOf: new Uint16Array(townOf) };
}

/** The towns whose turn it is in a frame, and how much brighter each stands: one for each running `twinkle`, by the event's own start. */
export function townsTurns(events: readonly WorldEvent[] | undefined, towns: number, set: typeof TOWNS = TOWNS): [number, number][] {
  const among = Math.min(towns, set.among), turns: [number, number][] = [];
  if (among === 0) return turns;
  for (const event of events ?? []) {
    if (event.name !== 'twinkle' || event.waiting || turns.length >= set.turns) continue;
    const town = Math.floor(shareOf(Math.round(event.startBars * 4096), 7) * among);
    turns.push([town, set.twinkle * Math.sin(Math.PI * Math.min(1, Math.max(0, event.share))) * event.strength]);
  }
  return turns;
}

/**
 * THE HOLD AT THE WATER: a speck gives no light while the ground it lies on is under the level the land is cut at (the
 * resting water), so while the land that comes late rises no town stands lit on bare sea. `speckOverCut` is the same
 * rule in numbers (the shader's `step`): the speck's height on the stage against the cut's level.
 */
export const TOWNS_HOLD = 'step(uShow.y, world.y)';
export function speckOverCut(worldYM: number, cutM: number): boolean { return worldYM >= cutM; }
/**
 * The level the specks are cut at while the land has come `share` of its rise: a speck lies `liftM` over its ground, so
 * while the land rises the cut is raised by that much, and a speck is lit only once its ground is over the water. At
 * rest (share 1) the cut is the land's own.
 */
export function townsCutM(share: number, cutM: number, liftM: number = TOWNS.liftM): number { return share < 1 ? cutM + liftM : cutM; }

/**
 * A FIELD ON A SMALL FRAME, in plain numbers (the vertex program's own rule, TOWNS_VERT): the share of its light a speck
 * keeps. `halfPx`: its own half side on the frame, pixels; `leastPx`: the least half side it is drawn at; `pxPerM`: the
 * frame's pixels to a metre of the stage where it lies; `fullPxPerM`: the set scale (0: none, the towns: always whole).
 * Whole where the speck is not held, and where the frame stands at or over the set scale; under it, as much fainter as
 * the held speck's drawn area is larger than it was at the set scale (never fainter than its own area's share).
 */
export function fieldLight(halfPx: number, leastPx: number, pxPerM: number, fullPxPerM: number): number {
  if (!(fullPxPerM > 0)) return 1;
  const held = Math.max(halfPx / leastPx, pxPerM / fullPxPerM);
  return Math.min(1, held * held);
}

/**
 * A TORN ORDER OF A FIELD'S GRAINS (LAB; kit/FAULTS.md row 569, the lead's D1367): which of the first `count` specks are
 * drawn first where only a share of them is. Not the first laid (an even sprinkle in an oval) but those that lie where a
 * lumpy noise over the field stands highest, `across` lumps to the field's own half width and half depth: the share drawn
 * is then gathered in clumps with torn ends. The same specks, the same order: no clock, no chance.
 * `heart` (LAB, row 569's heart): how much higher a grain at the field's middle stands than one at its rim (0: none), so
 * the share drawn is thickest at the middle and the field has a bright heart made of its own grains, not of a wash.
 */
export function tornOrder(specks: ArrayLike<number>, count: number, across: number, heart = 0): Uint32Array {
  let mx = 0, mz = 0, rx = 0, rz = 0;
  for (let i = 0; i < count; i++) { mx += specks[i * 5]!; mz += specks[i * 5 + 2]!; }
  if (count > 0) { mx /= count; mz /= count; }
  for (let i = 0; i < count; i++) { rx = Math.max(rx, Math.abs(specks[i * 5]! - mx)); rz = Math.max(rz, Math.abs(specks[i * 5 + 2]! - mz)); }
  const lump = (x: number, y: number, k: number): number => {
    const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = hashToUnit(TORN_SEED + k, x0, y0), b = hashToUnit(TORN_SEED + k, x0 + 1, y0), c = hashToUnit(TORN_SEED + k, x0, y0 + 1), d = hashToUnit(TORN_SEED + k, x0 + 1, y0 + 1);
    return a + (b - a) * sx + (c + (d - c) * sx - a - (b - a) * sx) * sy;
  };
  const rank = new Float32Array(count), order = new Uint32Array(count);
  for (let i = 0; i < count; i++) {
    const u = rx > 0 ? ((specks[i * 5]! - mx) / rx) * across : 0, v = rz > 0 ? ((specks[i * 5 + 2]! - mz) / rz) * across : 0;
    const out = across > 0 ? Math.min(1, Math.hypot(u, v) / across) : 1, fall = 1 - out * out * (3 - 2 * out);
    rank[i] = 0.65 * lump(u + 40, v + 40, 0) + 0.35 * lump(2.3 * u + 57, 2.3 * v + 91, 1) + heart * fall;
    order[i] = i;
  }
  // The highest first; equal ranks by their laying, so the order is one order.
  return order.sort((a, b) => rank[b]! - rank[a]! || a - b);
}
const TORN_SEED = 0x70a2e5;

/**
 * THE RIDE OF A FIELD'S GRAINS (LAB; settings.ts, GRAIN_RIDE; the lead's D1416): what the drawer is told at a place in the
 * loop. The lives are whole a loop, so the loop closes; under reduced motion the ride goes at half its speed (kit/spec/MOTION.md
 * 8.2, the rain layer: "Reduced: lane period doubles; fog at half speed"), a grain's stretch as it was.
 */
export function grainRide(motionBars: number, reducedMotion: boolean, set: { toward: readonly [number, number]; lengthM: number; lives: number; reducedLives: number; fade: number; loopBars: number } = GRAIN_RIDE): readonly [number, number, number, number] {
  const long = Math.hypot(set.toward[0], set.toward[1]) || 1, lives = reducedMotion ? set.reducedLives : set.lives;
  return [(set.lengthM * set.toward[0]) / long, (set.lengthM * set.toward[1]) / long, (((motionBars / set.loopBars) % 1) * lives) % lives, set.fade];
}

/**
 * THE BANDS OF A FIELD'S RIDE (LAB; settings.ts, GRAIN_RIDE.bandM and bandLoose): the way of the ride over a band's length,
 * east and south, and how loose a start is about its band's. `by` (0 to 1): how much the frame is a small one (./reach.ts,
 * `smallBy`): at 1 the bands as set; between, longer and looser; at 0, and with no length, none (a full frame's grains are
 * seen to ride each on its own, and banded they march as lumps).
 */
export function grainBand(by = 1, set: { toward: readonly [number, number]; bandM: number; bandLoose: number } = GRAIN_RIDE): readonly [number, number, number] {
  const long = Math.hypot(set.toward[0], set.toward[1]) || 1, share = Math.min(1, Math.max(0, by));
  return set.bandM > 0 && share > 0 ? [(share * set.toward[0]) / (long * set.bandM), (share * set.toward[1]) / (long * set.bandM), 1 - share + share * set.bandLoose] : [0, 0, 0];
}

export const TOWNS_VERT = `
attribute vec2 corner;
attribute vec3 speck; // half side (metres), share of the town's brightest, the town
uniform mat3 uUv; uniform sampler2D uLight; uniform vec2 uLit; uniform vec2 uLeast; uniform float uFull; uniform vec3 uShow; uniform vec2 uTurn[${TOWNS.turns}]; uniform vec4 uDrift; uniform vec3 uHeart; uniform vec3 uBand;
varying vec2 vCorner; varying float vLight;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  float sun = texture2D(uLight, (uUv * vec3(world.x, world.z, 1.0)).xy).a; // the sun's share of the place
  // A FIELD'S RIDE (LAB; kit/spec/MOTION.md 8.2, the rain layer: a moving patch of light; the lead's D1416). uDrift: the
  // stretch a grain rides, east and south in metres; its lives gone by since the loop began; the share of a life over
  // which it comes up from nothing, and goes out to nothing. Each grain rides the stretch through the place it was laid
  // at, from its own start, windward end to lee end, and begins again windward while it is nothing: so the field is as
  // gathered at every instant, and the loop closes inside each grain's own fade. Its light is as much more at the middle
  // of its ride as the ends take, so the field sums as it was laid. All 0: none. uHeart: the field's middle and the
  // distance from it at which a grain rides its whole stretch; nearer the middle it rides as much less, and at the middle
  // stands, so the heart stays a heart (every grain riding the whole stretch drew it as one white streak, SEEN Dec 13, 2026).
  // uBand (LAB, the bands): the ride's way over the length of a band, and how loose a grain's start is about its band's.
  // A grain's start is set by how far along the way it was laid, so grains abreast come up together and a band of light
  // goes down the way, a band's length each life; at the field's middle the starts stay each grain's own. None: all 0.
  float lot = fract(speck.y * 53.0 + speck.x * 9973.0);
  float rides = uHeart.z > 0.0 ? smoothstep(0.0, uHeart.z, distance(position.xz, uHeart.xy)) : 1.0;
  float own = uBand.x != 0.0 || uBand.y != 0.0 ? fract(mix(lot, uBand.z * lot - dot(world.xz, uBand.xy), rides)) : lot;
  float life = fract(own + uDrift.z);
  world.xz += uDrift.xy * (life - 0.5) * rides;
  float breath = uDrift.w > 0.0 ? smoothstep(0.0, uDrift.w, life) * (1.0 - smoothstep(1.0 - uDrift.w, 1.0, life)) / (1.0 - uDrift.w) : 1.0;
  float turn = 0.0;
  for (int i = 0; i < ${TOWNS.turns}; i++) if (abs(speck.z - uTurn[i].x) < 0.5) turn += uTurn[i].y;
  // Out where the day is, under the water while the land rises, and before the country's own lines have grown in.
  vLight = speck.y * (1.0 - smoothstep(uLit.y, uLit.x, sun)) * uShow.x * (1.0 + turn) * uShow.z * breath * ${TOWNS_HOLD};
  vec4 view = viewMatrix * world;
  vec4 clip = projectionMatrix * view;
  vec4 side = projectionMatrix * (view + vec4(speck.x, 0.0, 0.0, 0.0));
  float wide = abs(side.x / side.w - clip.x / clip.w);
  // A FIELD ON A SMALL FRAME (fullPxPerM of the set; 0: none, the towns). A speck held at its least size is drawn wider
  // than it is. Down to the set scale of the frame (pixels a metre of the stage) a field keeps its light as it was
  // judged; on a smaller frame a held speck is as much fainter as its drawn area is larger than it was there, so the
  // thousands of a field do not sum to a white patch (seen at 667x375: the rain's grain under Denver, one white oval).
  // uFull: half the frame's width in pixels over fullPxPerM, so wide * uFull / speck.x is the frame's scale over the set one.
  float held = max(wide / uLeast.x, wide * uFull / max(speck.x, 0.000001));
  if (uFull > 0.0) vLight *= min(1.0, held * held);
  clip.xy += corner * max(vec2(wide, wide * uLeast.y / uLeast.x), uLeast) * clip.w;
  gl_Position = vLight > 0.0 ? clip : vec4(2.0, 2.0, 2.0, 1.0);
  vCorner = corner;
}`;
const FRAG = `
uniform vec3 uColour; uniform vec3 uSoft;
varying vec2 vCorner; varying float vLight;
void main() {
  float far = length(vCorner);
  float soft = 1.0 - smoothstep(uSoft.x, 1.0, far); // round and soft inside its square
  gl_FragColor = vec4(mix(uColour, uColour * uSoft.z, 1.0 - smoothstep(0.0, uSoft.y, far)) * (vLight * soft * soft), 1.0);
}`;

export interface TownsDrawn {
  specks: number; towns: number; triangles: number;
  /** Draws the specks into the pass's frame. `share`: 0 to 1, how far they have come (the lines' own share); `cutM`: the level under which nothing shows. */
  draw(camera: Camera, model: Matrix4, show: { share: number; cutM: number; /** How many of the specks are drawn, a share of their number (none said: all), each at `share`; the last `keep` of the setting are all drawn, their light times this. */ number?: number; /** Which of them where a share is drawn: over 0, a torn order of so many lumps across the field (`tornOrder`); none said or 0: the first laid. */ torn?: number; /** How much higher the torn order holds a grain at the field's middle (`tornOrder`; none said: 0). */ heart?: number; /** What the last `keep` keep of their light (none said: all). */ cores?: number; /** The least half side a speck is drawn at, times this (none said: 1). */ leastTimes?: number; /** A field's drift (LAB; `grainRide`): the stretch a grain rides, east and south in metres, its lives gone by since the loop began, the share of a life it fades over at each end; none said: none. */ drift?: readonly [number, number, number, number]; /** The bands of the ride (`grainBand`; LAB): none said: none. */ band?: readonly [number, number, number]; events?: readonly WorldEvent[]; reducedMotion: boolean; motionBars: number }): void;
  /** The door behind the preloader (./door.ts): the body's buffers and its program made now, where nothing is seen; true where they were made by this call. */
  warm(): boolean;
  /** Other specks laid into the same body (a burst that goes with its cell): the numbers alone, no buffer made; `room` specks at most. */
  fill(of: TownSpecks): void;
  dispose(): void;
}

/**
 * The specks as one body of two triangles a speck, lit by the light's picture through the same matrix the top's pictures
 * go by. `room`: the specks the body's buffers hold (the given ones' count where none is said); `fill` lays others in.
 */
export function drawTowns(renderer: WebGLRenderer | null, of: TownSpecks, light: Texture, uv: Matrix3, set: typeof TOWNS = TOWNS, room: number = of.townOf.length): TownsDrawn {
  let count = 0;
  const position = new Float32Array(room * 12), corner = new Float32Array(room * 8), speck = new Float32Array(room * 12), index = new Uint32Array(room * 6);
  const corners = [-1, -1, 1, -1, 1, 1, -1, 1];
  for (let i = 0; i < room; i++) {
    for (let c = 0; c < 4; c++) corner.set([corners[c * 2]!, corners[c * 2 + 1]!], (i * 4 + c) * 2);
    index.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
  }
  const geometry = new BufferGeometry(), heart = new Vector3();
  /** The specks' own numbers (where each lies, its half side, its share, its town), and how many of the body are drawn. */
  const lay = (next: TownSpecks): void => {
    of = next;
    count = Math.min(room, of.townOf.length);
    if (of.heart) heart.set(of.heart[0], of.heart[1], of.heart[2] * GRAIN_RIDE.heart); else heart.set(0, 0, 0);
    // Written number by number into the body's own storage (no list made for a corner: a field's lay is 6,000 specks or more, D870).
    for (let i = 0; i < count; i++) {
      const x = of.specks[i * 5]!, y = of.specks[i * 5 + 1]!, z = of.specks[i * 5 + 2]!, half = of.specks[i * 5 + 3]!, share = of.specks[i * 5 + 4]!, town = of.townOf[i]!;
      for (let c = 0, at = i * 12; c < 4; c++, at += 3) { position[at] = x; position[at + 1] = y; position[at + 2] = z; speck[at] = half; speck[at + 1] = share; speck[at + 2] = town; }
    }
    geometry.setDrawRange(0, count * 6);
  };
  lay(of);
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('corner', new BufferAttribute(corner, 2));
  geometry.setAttribute('speck', new BufferAttribute(speck, 3));
  geometry.setIndex(new BufferAttribute(index, 1));
  const turns = Array.from({ length: set.turns }, () => new Vector2(-1, 0));
  const least = new Vector2(), show = new Vector3(), size = new Vector2(), drift = new Vector4(), band = new Vector3();
  const material = new ShaderMaterial({
    vertexShader: TOWNS_VERT, fragmentShader: FRAG, transparent: true, blending: AdditiveBlending, depthWrite: false, depthTest: true,
    uniforms: { uUv: { value: uv }, uLight: { value: light }, uLit: { value: new Vector2(set.lit[0], set.lit[1]) }, uLeast: { value: least }, uFull: { value: 0 }, uShow: { value: show }, uTurn: { value: turns }, uDrift: { value: drift }, uHeart: { value: heart }, uBand: { value: band }, uSoft: { value: new Vector3(set.soft, set.core[0], set.core[1]) }, uColour: { value: new Vector3(set.light[0] * set.gain, set.light[1] * set.gain, set.light[2] * set.gain) } },
  });
  const body = new Mesh(geometry, material);
  body.frustumCulled = false; body.matrixAutoUpdate = false;
  // The torn order's own body (LAB): the same corners, places and specks under another list of triangles, made when first asked for.
  let tornBody: Mesh | null = null, tornOf: TownSpecks | null = null, tornAcross = 0, tornHeart = 0;
  const tornFor = (across: number, grains: number, heart: number): Mesh => {
    if (!tornBody) {
      const other = new BufferGeometry();
      other.setAttribute('position', geometry.getAttribute('position')); other.setAttribute('corner', geometry.getAttribute('corner')); other.setAttribute('speck', geometry.getAttribute('speck'));
      other.setIndex(new BufferAttribute(new Uint32Array(room * 6), 1));
      tornBody = new Mesh(other, material); tornBody.frustumCulled = false; tornBody.matrixAutoUpdate = false; tornBody.visible = false;
      scene.add(tornBody);
    }
    if (tornOf !== of || tornAcross !== across || tornHeart !== heart) {
      const order = tornOrder(of.specks, grains, across, heart), list = tornBody.geometry.getIndex()!, into = list.array as Uint32Array;
      for (let j = 0; j < grains; j++) { const i = order[j]!; into.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], j * 6); }
      list.needsUpdate = true; tornOf = of; tornAcross = across; tornHeart = heart;
    }
    return tornBody;
  };
  const scene = new Scene();
  scene.matrixAutoUpdate = false;
  scene.add(body);
  let warmed = false;
  return {
    get specks() { return count; }, get towns() { return of.towns.length; }, get triangles() { return count * 2; },
    fill(next) { lay(next); geometry.getAttribute('position').needsUpdate = true; geometry.getAttribute('speck').needsUpdate = true; },
    draw(camera, model, at) {
      if (!renderer || count === 0 || at.share <= 0) return;
      drawnSize(renderer, size);
      const leastPx = set.leastPx * (at.leastTimes ?? 1);
      least.set((2 * leastPx) / size.x, (2 * leastPx) / size.y);
      material.uniforms.uFull!.value = set.fullPxPerM > 0 ? size.x / (2 * set.fullPxPerM) : 0;
      // Under reduced motion no town takes a turn: every speck swells once a loop.
      const swell = at.reducedMotion ? 1 + set.swell * (0.5 - 0.5 * Math.cos((2 * Math.PI * at.motionBars) / set.loopBars)) : 1;
      show.set(at.share, at.cutM, swell);
      if (at.drift) drift.set(at.drift[0], at.drift[1], at.drift[2], at.drift[3]); else drift.set(0, 0, 0, 0);
      if (at.drift && at.band) band.set(at.band[0], at.band[1], at.band[2]); else band.set(0, 0, 0);
      const now = at.reducedMotion ? [] : townsTurns(at.events, of.towns.length, set);
      turns.forEach((turn, i) => { const one = now[i]; if (one) turn.set(one[0], one[1]); else turn.set(-1, 0); });
      body.matrix.copy(model); body.matrixWorld.copy(model);
      warmed = true;
      // A field that goes with its cloud thins by its grains' number, so a few grains stand before none do (fault 376).
      // And its last `keep`, the wide soft ones at its middle, keep `cores` of their light (none said: all), drawn apart then.
      const keep = (set as { keep?: number }).keep ?? 0, thin = (at.number ?? 1) < 1, cores = at.cores ?? 1, apart = keep > 0 && (thin || cores < 1);
      const torn = thin && (at.torn ?? 0) > 0 ? tornFor(at.torn!, count - keep, at.heart ?? 0) : null;
      if (torn) {
        // The share drawn in the torn order: the other body alone, then the first again for what follows.
        torn.matrix.copy(model); torn.matrixWorld.copy(model);
        torn.geometry.setDrawRange(0, Math.ceil((count - keep) * at.number!) * 6);
        body.visible = false; torn.visible = true;
        renderer.render(scene, camera);
        body.visible = true; torn.visible = false;
      } else {
        geometry.setDrawRange(0, (thin ? Math.ceil((count - keep) * at.number!) : apart ? count - keep : count) * 6);
        renderer.render(scene, camera);
      }
      if (apart && cores > 0) { show.x = at.share * (at.number ?? 1) * cores; geometry.setDrawRange((count - keep) * 6, keep * 6); renderer.render(scene, camera); }
    },
    warm() {
      if (!renderer || room === 0 || warmed) return false;
      warmed = true;
      warmScene(renderer, scene);
      return true;
    },
    dispose() { geometry.dispose(); tornBody?.geometry.dispose(); material.dispose(); },
  };
}
