// THE TOWER of the Storm page (settings.ts, TOWER): the sculpture's three pieces of bubbles, each written as lobes, fitted
// and meshed by the world's own shape (src/world/glass/shape.ts, by import) and dressed by the glass's own dress (by
// import). The cloud inside is the dress's own body of vapour by formula; the lightning is the world's bolt, by import; its
// light in the cloud is the dress's own inner light. A first version: what it lacks is said in its row (parts/PARTS.json).
import { Matrix4, Vector2 } from 'three';
import type { AppConfig, Layout, Level } from '../../core/config';
import { LAYOUTS, LEVELS } from '../../core/config/validate';
import type { WorldObject } from '../../core/frame';
import { stormSculpture } from '../../scenes/storm/sculpture';
import { dressGlass, GLASS_PASSES, type GlassDress, type GlassDressOptions, type GlassInnerLight, type GlassMesh } from '../glass/dress';
import { buildCloudGeometry, fitLobes, stretchLobes, type Lobe } from '../glass/shape';
import type { PartContext, PartDrawer, PartPass } from '../index';
import { boltGrown, boltShare, createBolt } from '../light/bolt';
import { flashesOf, lightningShare, LIGHTNING } from '../light/lightning';
import { MOTION } from '../shared/motion';
import { exposureOf } from '../sky';
import { BODY_PASSES, createVapourBody, type VapourBody } from '../vapour/body';
import { turned, type ProfilePoint } from './geometry';
import { laidOnGround } from './ride';
import { TOWER } from './settings';

const TURN = 2 * Math.PI;
const RAD = Math.PI / 180;

export type TowerPieceName = 'top' | 'tower' | 'base';
/** A piece's staged box: its width, height and depth, and the height of its under side over the water, metres. */
export interface TowerPiece { name: TowerPieceName; wideM: number; tallM: number; deepM: number; lowM: number; arrival?: WorldObject['arrival'] }

/**
 * THE STRIKE'S TWO ENDS (a seam the world asked through the lead, Dec 6, 2026, 8:27 PM MT, so its lights and the drawn
 * channel stand in one place): the heights over the resting water of the top and the foot of the channel this drawer draws,
 * on the sculpture's axis (the objects' own x and z). The top is `TOWER.bolt.topShare` up the anvil; the foot
 * `TOWER.bolt.footShare` of the way from the dish's floor up to the anvil's under side. Null where the anvil or the dish is
 * not staged: no channel is drawn then.
 */
export function towerStrikeEnds(pieces: readonly TowerPiece[]): { topY: number; footY: number } | null {
  const over = pieces.find((piece) => piece.name === 'top'), under = pieces.find((piece) => piece.name === 'base');
  if (!over || !under) return null;
  const floorY = under.lowM + under.tallM * (1 - TOWER.base.sunkShare);
  return { topY: over.lowM + over.tallM * TOWER.bolt.topShare, footY: floorY + (over.lowM - floorY) * TOWER.bolt.footShare };
}

/**
 * The pieces a frame's objects of the part name, by their boxes. An object that names no piece of the tower is left out, and
 * so is one that names a piece already taken: ONE make a frame, the first handed (the scene names the two makes apart, so a
 * step of size hands the one leaving, then the one arriving).
 */
export function towerPieces(objects: readonly WorldObject[]): TowerPiece[] {
  const pieces: TowerPiece[] = [];
  for (const object of objects) {
    const name = object.values[TOWER.pieceValue];
    if (name !== 'top' && name !== 'tower' && name !== 'base' || pieces.some((piece) => piece.name === name)) continue;
    // The dish alone stands taller than its staged box, upward from the box's under side (TOWER.base.tallShare).
    pieces.push({ name, wideM: object.box[0], tallM: object.box[1] * (name === 'base' ? TOWER.base.tallShare : 1), deepM: object.box[2], lowM: object.at.position[1] - object.box[1] / 2, ...(object.arrival ? { arrival: object.arrival } : {}) });
  }
  return pieces;
}

/** Points evenly along an oval's line (half axes `a`, `b`), the first on the long axis at +x: `count` of them, and the distance between two. */
function alongOval(a: number, b: number, count: number): { points: [number, number][]; stepM: number } {
  const fine = TOWER_OVAL_STEPS, at: [number, number][] = [], run: number[] = [0];
  for (let k = 0; k <= fine; k += 1) at.push([a * Math.cos((TURN * k) / fine), b * Math.sin((TURN * k) / fine)]);
  for (let k = 1; k <= fine; k += 1) run.push(run[k - 1]! + Math.hypot(at[k]![0] - at[k - 1]![0], at[k]![1] - at[k - 1]![1]));
  const whole = run[fine]!, points: [number, number][] = [];
  for (let n = 0, k = 0; n < count; n += 1) {
    const want = (whole * n) / count;
    while (k < fine && run[k + 1]! < want) k += 1;
    const share = run[k + 1]! > run[k]! ? (want - run[k]!) / (run[k + 1]! - run[k]!) : 0;
    points.push([at[k]![0] + (at[k + 1]![0] - at[k]![0]) * share, at[k]![1] + (at[k + 1]![1] - at[k]![1]) * share]);
  }
  return { points, stepM: whole / count };
}
/** How finely an oval's line is measured. */
const TOWER_OVAL_STEPS = 720;

/** The anvil's balls as written: balls evenly round a level oval, a whole ball at each end of the long axis, and a spine of balls inside, lifted to a low dome. */
function anvilWritten(piece: TowerPiece): Lobe[] {
  const set = TOWER.anvil, mid = TOWER.writtenMidM, r = piece.tallM * set.ballTallShare, spacing = r * set.spacingOverBall;
  const a = Math.max(piece.wideM / 2 - r * set.endShare, r), b = Math.max((piece.deepM / 2) * set.deepShare - r, r / 2);
  // An even count, so a ball stands at each end of the long axis and the far row stands behind the near one.
  const rough = alongOval(a, b, 2).stepM * 2, count = Math.max(6, 2 * Math.round(rough / spacing / 2));
  const { points } = alongOval(a, b, count);
  const lobes: Lobe[] = [];
  points.forEach(([x, z], k) => {
    const end = k === 0 || 2 * k === count, mirror = Math.min(k, count - k);
    lobes.push([x, mid + (end ? 0 : r * set.rise[mirror % set.rise.length]!), z, end ? r * set.endShare : r * set.swell[mirror % set.swell.length]!]);
  });
  const reach = a * set.spineReach, spine = Math.max(1, 2 * Math.round(reach / spacing) + 1);
  for (let k = 0; k < spine; k += 1) {
    const share = spine > 1 ? (2 * k) / (spine - 1) - 1 : 0;
    // The middle of the spine is lifted most: the low dome over the column. No ball of it hangs under the rim's balls.
    lobes.push([reach * share, mid + r * set.spineLift * (1 - share * share), 0, r * set.spineShare]);
  }
  return lobes;
}

/** The column's balls as written: rings of small balls, one ring over the other, each turned on from the one under it. */
function columnWritten(piece: TowerPiece): Lobe[] {
  const set = TOWER.column, wide = piece.wideM, r = wide * set.ballWideShare, out = wide / 2 - r;
  const low = TOWER.writtenMidM - piece.tallM / 2 + r, step = set.levels > 1 ? (piece.tallM - 2 * r) / (set.levels - 1) : 0;
  const lobes: Lobe[] = [];
  for (let level = 0; level < set.levels; level += 1) {
    const fromTop = set.levels - 1 - level;
    const size = level < set.foot.length ? set.foot[level]! : fromTop < set.head.length ? set.head[fromTop]! : 1;
    for (let k = 0; k < set.around; k += 1) {
      const t = (TURN * k) / set.around + level * set.turnDeg * RAD;
      // Uneven, as bubbles are: each ball its own size and a little up or down, by its place in the tables. A smaller ball
      // stands further out by what it lacks, so the column's side stays straight.
      const place = level * set.swellStride + k, own = r * size * set.swell[place % set.swell.length]!, far = out * size + (r * size - own) * set.sideStraight;
      const lift = level > 0 && fromTop > 0 ? step * set.lift[place % set.lift.length]! : 0;
      lobes.push([far * Math.cos(t), low + step * level + lift, far * Math.sin(t), own]);
    }
  }
  return lobes;
}

/** The base disc's outline about the axis, heights over the water: a dish as wide and as tall as its box, its wall and lip rounded, its floor sunk inside the lip. */
export function discProfile(piece: TowerPiece): ProfilePoint[] {
  const set = TOWER.base, top = piece.lowM + piece.tallM, wide = piece.wideM / 2;
  const points: ProfilePoint[] = [[0, piece.lowM]];
  // The wall: from the under pole out and up to the lip, widest at the lip, so the wall's face looks down and stands dark.
  for (let k = 1; k <= set.steps; k += 1) {
    const t = (-Math.PI / 2) * (1 - k / set.steps);
    points.push([wide * Math.cos(t) ** set.square, top + piece.tallM * Math.sin(t)]);
  }
  // Over the lip the outline turns in and down to the floor.
  const floor = piece.lowM + piece.tallM * (1 - set.sunkShare);
  points.push([wide * set.lipShare, top]);
  points.push([wide * set.floorShare, floor]);
  points.push([0, floor]);
  return points;
}

/**
 * The world's fit, asked of the balls that reach a body's two sides and its under side alone, and its move and scale then
 * given to every ball: the fit's cost grows with the count, and only those balls decide it.
 */
function fitByEnds(lobes: Lobe[], smoothM: number, wideM: number, lowM: number): Lobe[] {
  let left = 0, right = 0, under = 0;
  lobes.forEach((lobe, k) => {
    if (lobe[0] - lobe[3] < lobes[left]![0] - lobes[left]![3]) left = k;
    if (lobe[0] + lobe[3] > lobes[right]![0] + lobes[right]![3]) right = k;
    if (lobe[1] - lobe[3] < lobes[under]![1] - lobes[under]![3]) under = k;
  });
  const ends = [...new Set([left, right, under])].map((k) => lobes[k]!);
  const fit = fitLobes(ends, smoothM, wideM, lowM), was = ends[0]!, now = fit[0]!;
  const scale = now[3] / was[3], middleX = was[0] - now[0] / scale, lowY = was[1] - (now[1] - lowM) / scale;
  return lobes.map((lobe): Lobe => [(lobe[0] - middleX) * scale, (lobe[1] - lowY) * scale + lowM, lobe[2] * scale, lobe[3] * scale]);
}

/**
 * A piece's lobes in the sculpture's own frame (the axis upright through the origin, heights over the water, metres): written,
 * then fitted by the world's `fitLobes` to the piece's width and under side, then stood to its height by the world's
 * `stretchLobes`. `pieces`: the sculpture's pieces, by which the column knows its neighbours.
 */
export function towerLobes(piece: TowerPiece, pieces: readonly TowerPiece[] = [piece]): { lobes: Lobe[]; smoothM: number } {
  const smoothM = TOWER.smoothShare[piece.name === 'tower' ? 'tower' : 'top'] * piece.wideM;
  if (piece.name === 'tower') {
    // The column stands on the dish's floor and runs a little into the anvil over it and into the anvil over it (where the frame stages them), and is wider than its box by its bulges.
    const under = pieces.find((one) => one.name === 'base'), over = pieces.find((one) => one.name === 'top');
    const lowM = under ? under.lowM + under.tallM * (1 - TOWER.base.sunkShare) : piece.lowM, highM = over ? over.lowM + over.tallM * TOWER.column.intoTop : piece.lowM + piece.tallM;
    const grown = { ...piece, wideM: piece.wideM * TOWER.column.wideShare, tallM: highM - lowM, lowM };
    return { lobes: stretchLobes(fitByEnds(columnWritten(grown), smoothM, grown.wideM, grown.lowM), grown.tallM), smoothM };
  }
  // The anvil stands on its box's under side; its balls' heights are the box's by the spacing's share.
  return { lobes: fitByEnds(anvilWritten(piece), smoothM, piece.wideM, piece.lowM), smoothM };
}

/** How many times fewer a piece's balls are divided: the anvil's, the column's; and whether the sculpture and the rod are drawn in the sea's image. */
export type TowerLess = { readonly top: number; readonly tower: number; readonly mirror: boolean };
/**
 * A size's and a level's fewer divisions (fault 144: the Storm frame's triangles): none in capture and at `high`; at
 * `medium` and `low` the size's own row of `TOWER.less`.
 */
export function towerLess(format: { layout: string; tier: string }): TowerLess {
  if (format.tier !== 'medium' && format.tier !== 'low') return TOWER.less.none;
  const size = format.layout === 'ipad' ? TOWER.less.ipad : format.layout === 'iphone' ? TOWER.less.iphone : TOWER.less.desktop;
  return size[format.tier];
}

/**
 * A piece's mesh of balls in the making (the door's slices, kit/03-METHOD.md part 16, line 303: at most 50 ms a slice):
 * the piece's balls as written, the three lists the whole mesh will hand the glass, and how many balls stand in them.
 */
export interface TowerMaking { readonly lobes: Lobe[]; readonly smoothM: number; readonly detail: number; readonly corners: number; readonly positions: Float32Array; readonly normals: Float32Array; readonly radius: Float32Array; done: number }

/** One more ball of a making, by the world's builder, into its place in the lists. */
function ballInto(making: Pick<TowerMaking, 'lobes' | 'smoothM' | 'detail'>, k: number, into: (geometry: ReturnType<typeof buildCloudGeometry>['geometry']) => void): void {
  const { geometry } = buildCloudGeometry([making.lobes[k]!], making.smoothM, making.detail);
  into(geometry);
  geometry.dispose();
}

/** A piece of balls begun: its first ball is made (it says how many corners a ball has). The dish is no ball: null. */
export function towerMaking(piece: TowerPiece, pieces: readonly TowerPiece[] = [piece], less: TowerLess = TOWER.less.none, written?: ReturnType<typeof towerLobes>): TowerMaking | null {
  if (piece.name === 'base') return null;
  // `written`: the piece's balls where the caller holds them already (they are one list at every level's divisions).
  const { lobes, smoothM } = written ?? towerLobes(piece, pieces);
  // Each ball its own closed body by the world's builder (which looks out from a body's middle, so a ball is whole to it):
  // the balls stand through one another and the nearest wall is the one seen, so a neck is as deep as two balls cross.
  const detail = Math.max(1, TOWER.detail[piece.name] - less[piece.name]);
  let making: TowerMaking | null = null;
  ballInto({ lobes, smoothM, detail }, 0, (geometry) => {
    const corners = geometry.getAttribute('position').count;
    making = { lobes, smoothM, detail, corners, positions: new Float32Array(lobes.length * corners * 3), normals: new Float32Array(lobes.length * corners * 3), radius: new Float32Array(lobes.length * corners), done: 0 };
    ballPlaced(making, 0, geometry);
  });
  return making;
}

function ballPlaced(making: TowerMaking, k: number, geometry: ReturnType<typeof buildCloudGeometry>['geometry']): void {
  making.positions.set(geometry.getAttribute('position').array, k * making.corners * 3);
  making.normals.set(geometry.getAttribute('normal').array, k * making.corners * 3);
  making.radius.set(geometry.getAttribute('aRadius').array, k * making.corners);
  making.done = k + 1;
}

/** At most `balls` more balls of a making; says whether the piece is whole. */
export function towerMakingMore(making: TowerMaking, balls: number): boolean {
  for (let n = 0; n < balls && making.done < making.lobes.length; n += 1) { const k = making.done; ballInto(making, k, (geometry) => ballPlaced(making, k, geometry)); }
  return making.done >= making.lobes.length;
}

/** A whole making as the mesh handed to the one glass: each corner its own vertex, as the builder gives them. */
export function towerMade(making: TowerMaking): GlassMesh {
  if (making.done < making.lobes.length) throw new Error(`towerMade: ${making.done} of ${making.lobes.length} balls are made`);
  const indices = new Uint32Array(making.radius.length);
  for (let k = 0; k < indices.length; k += 1) indices[k] = k;
  return { positions: making.positions, normals: making.normals, indices, radius: making.radius };
}

/** A piece's mesh by the world's builder, handed to the one glass: the dish turned, a piece of balls made whole at once. */
export function towerMesh(piece: TowerPiece, pieces: readonly TowerPiece[] = [piece], less: TowerLess = TOWER.less.none): GlassMesh {
  const making = towerMaking(piece, pieces, less);
  if (!making) return turned(discProfile(piece), TOWER.base.sides, piece.tallM / 2);
  towerMakingMore(making, making.lobes.length);
  return towerMade(making);
}

/**
 * The cloud inside a piece, as soft masses for the glass's own body of vapour by formula (the dress's `milk`; the vapour's
 * builder's word of Dec 6, 2026, 4:54 PM MT: this way first, its march when the world grants a second box): a short row of
 * large masses inside the glass, never the glass's own balls. The anvil's along its length, the column's up its axis.
 */
export function towerFill(piece: TowerPiece, pieces: readonly TowerPiece[] = [piece]): [number, number, number, number][] {
  const set = TOWER.inside;
  if (piece.name === 'top') {
    const r = piece.tallM * set.anvil.radiusTallShare, reach = (piece.wideM / 2) * set.anvil.reachShare, y = piece.lowM + piece.tallM / 2;
    return Array.from({ length: set.anvil.count }, (_, k): [number, number, number, number] => [set.anvil.count > 1 ? reach * ((2 * k) / (set.anvil.count - 1) - 1) : 0, y, 0, r]);
  }
  if (piece.name === 'tower') return columnFill(piece, pieces, set.column.count);
  return [];
}
/** The column's masses up its axis, `count` of them, from its foot to under the anvil. */
function columnFill(piece: TowerPiece, pieces: readonly TowerPiece[], count: number): [number, number, number, number][] {
  const set = TOWER.inside, over = pieces.find((one) => one.name === 'top');
  const r = piece.wideM * set.column.radiusWideShare, low = piece.lowM + r * set.column.endShare, high = (over ? over.lowM : piece.lowM + piece.tallM) - r * set.column.endShare;
  return Array.from({ length: count }, (_, k): [number, number, number, number] => [0, count > 1 ? low + ((high - low) * k) / (count - 1) : (low + high) / 2, 0, r]);
}

/**
 * THE WHOLE TOWER'S CLOUD AS ONE BODY, handed to the vapour's drawer in one call (the vapour's ask of Dec 6, 2026, 7:05 PM
 * MT; the lead's word of 7:08 PM MT; the form sent to the vapour at 7:50 PM MT). The tower's drawer hands it to the
 * vapour's body where `TOWER.body.hung` says so; else the cloud is the dress's own `milk`, piece by piece (`towerFill`).
 */
export interface TowerBody {
  /** Width, height, depth, metres: the anvil's width; from the dish's floor to the anvil's top; the anvil's depth. */
  boxM: readonly [number, number, number];
  /** The box's under side over the water, metres: the dish's floor, where the column stands. */
  lowM: number;
  /** At most 8 soft masses [x, y, z, radius], metres, in the sculpture's own frame (x along the anvil, y over the water, the axis at x 0, z 0): the anvil's from left to right, then the column's from the foot up. */
  masses: readonly (readonly [number, number, number, number])[];
  /** The column's arrival as the frame gives it; null: whole. */
  arrival: { glass: number; vapour: number; opacity: number } | null;
}
/** The tower's one body of cloud by its pieces; null where the anvil or the column is not staged. */
export function towerBody(pieces: readonly TowerPiece[]): TowerBody | null {
  const over = pieces.find((one) => one.name === 'top'), column = pieces.find((one) => one.name === 'tower'), under = pieces.find((one) => one.name === 'base');
  if (!over || !column) return null;
  const lowM = under ? under.lowM + under.tallM * (1 - TOWER.base.sunkShare) : column.lowM;
  const came = column.arrival;
  return {
    boxM: [over.wideM, over.lowM + over.tallM - lowM, over.deepM],
    lowM,
    masses: [...towerFill(over, pieces), ...columnFill(column, pieces, TOWER.body.columnCount)],
    arrival: came ? { glass: came.glass, vapour: came.vapour, opacity: came.opacity } : null,
  };
}

/** How a piece is dressed: the bubbles solid clear glass at the full grade with the cloud inside as the dress's own body of vapour; the disc clear solid glass, as the rod is. */
export function towerDress(piece: TowerPiece, pieces: readonly TowerPiece[] = [piece]): GlassDressOptions {
  const rimTint = [TOWER.linesLevel, TOWER.linesLevel, TOWER.linesLevel] as const;
  if (piece.name === 'base') return { body: 'solid', grade: 'full', floorM: piece.tallM / 2, rimTint, absorbPerM: TOWER.base.absorbPerM, rimFar: TOWER.glass.rimFar, arrival: {} };
  // The cloud hung as the vapour's one body: a ball is a shell of clear glass, with no cloud and no light of its own.
  if (TOWER.body.hung) return { body: 'shell', grade: 'full', rimTint, absorbPerM: TOWER.glass.absorbPerM, rimFar: TOWER.glass.rimFar, arrival: {} };
  const set = TOWER.inside, lobes = towerFill(piece, pieces), most = Math.max(...lobes.map((lobe) => lobe[3]));
  const ballM = piece.name === 'top' ? piece.tallM * TOWER.anvil.ballTallShare : piece.wideM * TOWER.column.ballWideShare;
  return {
    body: 'solid', grade: 'full', floorM: ballM, rimTint, absorbPerM: TOWER.glass.absorbPerM, rimFar: TOWER.glass.rimFar, inner: { own: TOWER.core.rgb }, arrival: {},
    milk: { lobes, sigmaPerM: set.depthAcross / (Math.sqrt(Math.PI) * most), tileM: piece.wideM * set.tileShare, noise: set.noise, bright: set.bright, cover: set.cover, sun: set.sun, fill: set.fill, rimSoft: set.rimSoft, facet: set.facet, billow: set.billow, shade: set.shade, wisp: set.flow.wisp, flow: piece.name === 'top' ? 'out' : 'up' },
  };
}

/** The key one made piece is kept under: its name and its box. */
export const towerKey = (pieces: readonly TowerPiece[]): string => pieces.map((piece) => `${piece.name}|${piece.wideM}|${piece.tallM}|${piece.deepM}|${piece.lowM}`).join(';');

/** The tower's key at a level's divisions: what its kept meshes are named by. */
export const towerAll = (pieces: readonly TowerPiece[], less: TowerLess): string => `${towerKey(pieces)}/${less.top}${less.tower}`;

/** How far the page's `lightning.glow` has climbed (0 to 1 of its own length), or null where none runs in the frame. */
export function crawlShare(events: readonly { name: string; share: number; waiting?: boolean }[] | undefined): number | null {
  const one = (events ?? []).find((event) => event.name === LIGHTNING.glow && !event.waiting);
  return one ? Math.min(1, Math.max(0, one.share)) : null;
}
/** How far the cloud inside has moved at a motion time, in tiles of its noise (MOTION 8.3: it climbs the tower and spreads under the flat top; TOWER.inside.flow): a whole count a loop, so it closes; half as fast under reduced motion. The world's builder's line. */
export const towerClimb = (motionBars: number, still: boolean): number => (motionBars / MOTION.loopBars) * (still ? TOWER.inside.flow.stillPerLoop : TOWER.inside.flow.perLoop);
/** Reduced motion's glow (TOWER.core.slow): how much the core's rest is swollen at a motion time, 0 to `amount`, one rise and fall every `bars`. */
export function slowGlow(motionBars: number): number {
  const { bars, amount } = TOWER.core.slow;
  return amount * 0.5 * (1 - Math.cos((2 * Math.PI * motionBars) / bars));
}
/**
 * THE TOWER'S OWN LIGHTS of a frame (TOWER.core), in the pieces' frame (the axis at x 0, z 0): the core's band from the
 * channel's foot to its top, at the strike's amount `lit` or the rest's, whichever is more; and, while a glow climbs
 * (`crawl`, 0 to 1), a short band at that share of the channel, brightest at the middle of its climb.
 */
export function towerCore(ends: { topY: number; footY: number }, wideM: number, lit: number, crawl: number | null, slow = 0): GlassInnerLight[] {
  const long = ends.topY - ends.footY, radiusM = wideM * TOWER.bolt.glowWideShare;
  const lights: GlassInnerLight[] = [];
  // `slow`: reduced motion's swell over the rest's (`slowGlow`), 0 otherwise.
  const amount = Math.max(lit, TOWER.core.restAmount + slow);
  if (amount > 0) lights.push({ at: [0, (ends.topY + ends.footY) / 2, 0], radiusM, amount, along: [0, long / 2, 0] });
  const rise = crawl === null || crawl <= 0 || crawl >= 1 ? 0 : TOWER.core.crawl.amount * Math.sin(Math.PI * crawl);
  if (crawl !== null && rise > 0) lights.push({ at: [0, ends.footY + long * crawl, 0], radiusM, amount: rise, along: [0, (long * TOWER.core.crawl.longShare) / 2, 0] });
  return lights;
}
/**
 * Every tower the door makes: each layout's pieces (the scene's own boxes) at each level's divisions, one entry a key;
 * `only`: the layout in hand's alone (the world's door hands it, part 16: the warm-up list of the size in hand).
 * Desktop and iPad share a make and every layout's `high` is the whole shape, so the list is shorter than layouts times levels.
 */
export function towerWarmed(config: AppConfig, only?: Layout): { layout: Layout; tier: Level; pieces: readonly TowerPiece[]; less: TowerLess; all: string }[] {
  const list: { layout: Layout; tier: Level; pieces: readonly TowerPiece[]; less: TowerLess; all: string }[] = [];
  const seen = new Set<string>();
  for (const layout of only ? [only] : LAYOUTS) {
    const pieces = towerPieces(stormSculpture(config, layout));
    for (const tier of LEVELS) {
      const less = towerLess({ layout, tier }), all = towerAll(pieces, less);
      if (seen.has(all)) continue;
      seen.add(all);
      list.push({ layout, tier, pieces, less, all });
    }
  }
  return list;
}

export function createTowerDrawer(context: PartContext): PartDrawer {
  const kept = new Map<string, { dress: GlassDress; triangles: number; lit: boolean }>();
  const model = new Matrix4();
  let glow: GlassInnerLight[] = [];
  // The lightning inside the tower (MOTION 8.3): the world's own channel, by import, from under the anvil to the dish's floor.
  const bolt = createBolt(), size = new Vector2();
  let last = { pieces: 0, triangles: 0, draws: 0, bolt: 0, cloud: 0 };
  // A piece of balls the door has begun and not ended, by its key; and a piece's balls as written, kept by the door for the
  // piece's other levels (the writing fits the row to its box and is the longest part of a piece's first call).
  const making = new Map<string, TowerMaking>();
  const written = new Map<string, ReturnType<typeof towerLobes>>();
  const writtenOf = (piece: TowerPiece, pieces: readonly TowerPiece[]) => {
    const key = `${piece.name}@${towerKey(pieces)}`;
    let one = written.get(key);
    if (!one) { one = towerLobes(piece, pieces); written.set(key, one); }
    return one;
  };
  const dressed = (key: string, piece: TowerPiece, pieces: readonly TowerPiece[], mesh: GlassMesh) => {
    const one = { dress: dressGlass(context.renderer, mesh, towerDress(piece, pieces)), triangles: mesh.indices.length / 3, lit: piece.name !== 'base' && !TOWER.body.hung };
    kept.set(key, one);
    making.delete(key);
    return one;
  };
  /** One piece's dressed mesh at a level's divisions, made once and kept under its key; a piece the door began is ended here, not begun again. */
  const made = (piece: TowerPiece, pieces: readonly TowerPiece[], less: TowerLess, all: string) => {
    const key = `${piece.name}@${all}`;
    const one = kept.get(key);
    if (one) return one;
    const begun = making.get(key);
    if (!begun) return dressed(key, piece, pieces, towerMesh(piece, pieces, less));
    towerMakingMore(begun, begun.lobes.length);
    return dressed(key, piece, pieces, towerMade(begun));
  };
  // The whole tower's cloud, the vapour's own body (made at its first draw), where it is hung.
  let cloud: VapourBody | null = null;
  // THROUGH A STEP OF SIZE (the lead's ruling of Dec 7, 2026, 11:29 PM MT; MEASURED on live Storm, Dec 8, 2026: 12 buffers
  // and 3 kept meshes more in every frame of the step). `hand`: the size in hand's own make, from the config alone. `drawn`:
  // the key each make was last drawn under on its own size. A frame that hands another size's make (the one leaving) draws it
  // under that key, so the size in hand's divisions make no mesh of it; and it is the frame that makes the size in hand's
  // own make and sends it through its dress's door, so the frames in which that make arrives make nothing.
  let hand: { layout: Layout; pieces: TowerPiece[]; key: string } | null = null;
  const drawn = new Map<string, string>();
  return {
    passes: TOWER.body.hung ? [...new Set<string>([...GLASS_PASSES, ...BODY_PASSES])] as PartDrawer['passes'] : GLASS_PASSES,
    // THE DOOR BEHIND THE PRELOADER (kit/FAULTS.md 149; D312; kit/03-METHOD.md part 16, line 303: slices of at most 50 ms).
    // ONE call makes ONE SLICE of the next piece of `towerWarmed` that is not made yet, from the config alone (the scene's
    // own boxes, src/scenes/storm/sculpture.ts): the dish whole; a piece of balls begun (its balls written, the first made);
    // or `TOWER.door.balls` more balls of it, with its dress in the call that ends it. It answers true, "more", while a piece is left. `layout`: the size in hand, where the
    // world hands it; with none, every layout's. So a change of level makes no mesh in its frame. What is made is the mesh
    // and its dress. When no mesh of the list is left, a call is handed on to THE DRESS'S OWN DOOR (the lead's order of
    // Dec 6, 2026, 10:30 PM MT; src/world/glass/dress.ts, `warmBuffers`): the list's dresses in order, the first that says
    // "more" ends the call, so the GPU's buffers and programs of every dress are made behind the preloader too. A dress
    // says "more" while no pipeline stands on the renderer, and so does this door (the world reads `warmReady`).
    warmBuffers(_renderer?: unknown, layout?: Layout): boolean {
      let left = 0, done = false;
      const dresses: GlassDress[] = [];
      for (const one of towerWarmed(context.config, layout)) for (const piece of one.pieces) {
        const key = `${piece.name}@${one.all}`;
        const met = kept.get(key);
        if (met) { dresses.push(met.dress); continue; }
        if (done) { left += 1; continue; }
        done = true;
        if (piece.name === 'base') { made(piece, one.pieces, one.less, one.all); continue; }
        // The call that begins a piece writes its balls (or takes them as written for another level) and makes the first.
        const begun = making.get(key);
        if (!begun) { making.set(key, towerMaking(piece, one.pieces, one.less, writtenOf(piece, one.pieces))!); left += 1; continue; }
        if (towerMakingMore(begun, TOWER.door.balls[piece.name])) dressed(key, piece, one.pieces, towerMade(begun)); else left += 1;
      }
      // A call that made a slice of a mesh is spent: the dresses wait for the next.
      if (done) return true;
      for (const dress of dresses) if (dress.warmBuffers()) return true;
      return false;
    },
    draw(pass: PartPass) {
      if (pass.name === GLASS_PASSES[0]) last = { pieces: 0, triangles: 0, draws: 0, bolt: 0, cloud: 0 };
      const at = pass.objects[0]?.at.position;
      if (!at) return;
      // The sculpture's axis is its objects' own; the pieces' heights are over the water already.
      model.makeTranslation(at[0], 0, at[2]);
      // On a carried slab (./ride.ts, the carry of Map to Storm) the sculpture is laid as its slab is: it stays on the cell's point and grows with the ground.
      const ridden = laidOnGround(model.elements, pass.objects[0]);
      const laid = (x: number, y: number, z: number): [number, number, number] => ridden ? [ridden.to[0] + ridden.grow * (x - ridden.from[0]), ridden.grow * y, ridden.to[1] + ridden.grow * (z - ridden.from[1])] : [x, y, z];
      const pieces = towerPieces(pass.objects), less = towerLess(pass.frame.format), key = towerKey(pieces), layout = pass.frame.format.layout as Layout;
      if (hand?.layout !== layout) { const mine = towerPieces(stormSculpture(context.config, layout)); hand = { layout, pieces: mine, key: towerKey(mine) }; }
      const own = towerAll(hand.pieces, less), all = key === hand.key ? own : drawn.get(key) ?? towerAll(pieces, less);
      if (key === hand.key) drawn.set(key, all);
      else for (const piece of hand.pieces) if (!kept.has(`${piece.name}@${own}`)) made(piece, hand.pieces, less, own).dress.warmBuffers();
      // The strike of the frame, if one runs: set once a frame (in the first pass), drawn over the glass and in the sea's image.
      const over = pieces.find((piece) => piece.name === 'top'), under = pieces.find((piece) => piece.name === 'base');
      if (pass.name === GLASS_PASSES[0]) {
        // The page's glow has no stroke (MOTION 8.3), so it does not stand in a strike's way: the guard is asked of the strikes alone.
        const strikes = { ...pass.frame, events: (pass.frame.events ?? []).filter((event) => event.name === LIGHTNING.strike) };
        const strike = over && under ? flashesOf(strikes, context.seed, MOTION.beatsPerBar, context.config.motion.liveBeatSeconds).find((flash) => flash.name === LIGHTNING.strike) : undefined;
        const sunDeg = (pass.shared.light as { sunAltitudeDeg?: number } | null)?.sunAltitudeDeg;
        glow = [];
        let lit = 0;
        if (strike && over && under && typeof sunDeg === 'number') {
          const target = context.renderer.getRenderTarget();
          if (target) size.set(target.width, target.height); else context.renderer.getDrawingBufferSize(size);
          const fit = exposureOf(LIGHTNING.fitSunDeg), share = boltShare(strike.strokes, strike.sinceS) * lightningShare(fit, exposureOf(sunDeg));
          const { topY, footY } = towerStrikeEnds(pieces)!;
          bolt.set({ seed: context.seed, startBars: strike.startBars, top: laid(at[0], topY, at[2]), foot: laid(at[0], footY, at[2]), share: share * TOWER.bolt.lineShare, grown: boltGrown(strike.sinceS), exposure: fit, widthPx: size.x, heightPx: size.y });
          // The channel's light in the cloud round it: one band up the tower's axis, in the pieces' own frame (the axis at x 0, z 0).
          lit = share * TOWER.bolt.glowAmount;
        } else bolt.set(null);
        // THE LIT CORE (TOWER.core): the band stands up the axis in every frame, as bright as the strike makes it or as it rests;
        // the page's `lightning.glow` is a second, short band that climbs the channel and has no stroke.
        const ends = over && under ? towerStrikeEnds(pieces) : null;
        // Under reduced motion the page hands no strike and no glow; the core swells and eases over 2 bars instead (`slowGlow`).
        if (ends && over) glow = towerCore(ends, over.wideM, lit, crawlShare(pass.frame.events), pass.frame.reducedMotion ? slowGlow(pass.frame.motionBars) : 0);
      }
      // Out of the sea's image at the levels the row says (fault 144, item 1): the cloud, the glass and the bolt alike.
      // The meshes are made and counted as ever; nothing of the sculpture is drawn there.
      const shown = pass.name !== 'mirror' || less.mirror;
      // The cloud inside, hung: the vapour's body in its own two passes, before the glass of the same pass.
      if (shown && TOWER.body.hung && (BODY_PASSES as readonly string[]).includes(pass.name)) {
        const given = towerBody(pieces);
        if (given) { cloud ??= createVapourBody(context, TOWER.body.row); if (cloud.draw(pass, model, given)) last.cloud += 1; }
      }
      if (!(GLASS_PASSES as readonly string[]).includes(pass.name)) return;
      for (const piece of pieces) {
        const one = made(piece, pieces, less, all);
        if (one.lit) one.dress.inner(glow);
        one.dress.milkClimb?.(towerClimb(pass.frame.motionBars, pass.frame.reducedMotion)); // a dress stood in by a test has none
        // The piece's forming in a move, told anew for each draw: its own arrival, or whole.
        one.dress.arrival(piece.arrival ? piece.arrival.glass : 1, piece.arrival ? piece.arrival.vapour : 1, piece.arrival ? piece.arrival.opacity : 1);
        if (shown && one.dress.draw(pass, model)) last.draws += 1;
        if (pass.name === GLASS_PASSES[0]) { last.pieces += 1; last.triangles += one.triangles; }
      }
      if (shown && bolt.lit && (pass.name === 'mirror' || pass.name === 'glass')) { bolt.mirrored(pass.name === 'mirror'); context.renderer.render(bolt.scene, pass.camera); last.bolt += 1; }
    },
    info: () => ({ stage: 'tower', ...last }),
    dispose() { for (const one of kept.values()) one.dress.dispose(); kept.clear(); making.clear(); written.clear(); drawn.clear(); bolt.dispose(); cloud?.dispose(); cloud = null; },
  };
}
