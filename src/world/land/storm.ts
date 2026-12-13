// THE STORM'S SLAB (kit/spec/MOTION.md 8.3: the storm stands over "a wet glass map slab"; 12.8: "The slab under the
// sculpture is a piece of the map and is not square to the frame"): the drawer of the part `storm-slab`. The same land,
// read from the same files and made by the same machine as the Map's (./mesh.ts), under the stage's box: the ground the
// box covers by the stage's laying, its outline the box, its top the ground's own relief, its glass the land's.
// It reads the land's files the first time it is handed the slab and holds nothing that depends on when they came: a
// capture's frame is drawn again once they are in (`settled`); a live frame makes the body a few slices a frame and the
// body then rises out of the water as a rigid whole over the stage's length (`comeBars`), as the Map's late land does.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, Matrix3, Matrix4, RGBAFormat, Vector2 } from 'three';
import type { Layout } from '../../core/config';
import type { WorldFrame, WorldObject } from '../../core/frame';
import type { InjectedClock } from '../../core/time';
import type { FieldGrid } from '../../data/fields';
import { drawValleys, lot, valleyRibbons, type ValleysDrawn } from './valleys';
import { dressGlass, GLASS_PASSES, type GlassDress, type GlassDressOptions } from '../glass/dress';
import type { PartDrawer, PartFactory, WarmStep } from '../index';
import { landReadSteps, loadLandWhole, whole, type LandBaked, type Steps } from './baked';
import { sliceBudget } from './budget';
import { doorPiece, emptyPicture, fillPicture, HOLDER, oneDoor, warmPicture } from './door';
import { cameShare, comeDropM } from './index';
import { carriedBy, carryInto, carryTop, linesBy, pieceIn, slowThroughLowM, standsBy } from './cross';
import { linesKeptInFrame } from './reach';
import { buildLandMeshSteps, type LandLay, type LandMesh } from './mesh';
import { pieceSteps, type Piece, type PieceBox } from './piece';
import { swellSteps } from './swell';
import { shoreComes, shoreStands } from '../water/shore'; // the water's line (Dec 12, 2026): the sea's surf at the coast (src/world/water/shore.ts)
import type { GridRectangle } from './projection';
import { COME, FOOT_UNDER_M, LAND_GLASS, STORM_GLASS, STORM_SLAB, TOP_PICTURE, WARM, WATER_CUT } from './settings';

/** What the storm's slab is given by who registers it (the stage). Nothing here is a number of the land's own. */
export interface StormSlabGiven {
  /** Reads a file of the app's own address, by its path under the app's folder (`land/land.json`). */
  read(path: string): Promise<Uint8Array>;
  /** The fields' grid and the rectangle the land's pictures cover on it; null until the data is in. */
  fields(frame: WorldFrame): { grid: FieldGrid; rectangle: GridRectangle } | null;
  /**
   * The stage's laying of the ground for this frame: `lay` puts a point of the grid (cells) on the stage (metres, x and
   * z), and `key` names it, a new name wherever the laying differs (a layout, another storm). The ground the box covers by
   * this laying is the piece; null: no storm's place is known and nothing is drawn.
   */
  laying(frame: WorldFrame, object: WorldObject): { key: string; lay: LandLay } | null;
  /**
   * THE LAYING BY THE LAYOUT ALONE, with no frame (the door behind the preloader, `warmBuffers`): the same key and laying
   * `laying` gives a frame of that layout, the fields, the stage's box as the piece reads it (`pieceBoxOf` of the stage's
   * own slab) and how high over the stage's level 0 its top stands, metres. Null: not known yet (the data is not in, or
   * no storm's place is told). Not given: the door asks the files and makes no body.
   */
  layingOf?(layout: Layout): { key: string; lay: LandLay; fields: { grid: FieldGrid; rectangle: GridRectangle }; box: PieceBox; wallM: number } | null;
  /** The stage's point (x, z) whose ground lies level with the slab's top; the stage's origin where none is given. */
  levelAt?: readonly [number, number];
  /** How long a body that came after a frame without it takes to rise, in the frame's bars; 0 or not given: whole at once. */
  comeBars?: number;
  /** The app's one live clock, for the slices' budget of time (./budget.ts); read in live frames alone. None: the slices go by count. */
  clock?: InjectedClock;
  /** A look's own: glass options laid over the land's, and other numbers of `STORM_SLAB`. Never given by the app. */
  dress?: Partial<GlassDressOptions>;
  set?: Partial<typeof STORM_SLAB>;
}

/** The rows of the sheen's picture made in one slice of the build (a row is 1,024 texels of a few sums each). */
const LIGHT_ROWS_A_SLICE = 32;

type Level = keyof typeof STORM_SLAB.byLevel;
const LEVELS: readonly Level[] = ['high', 'medium', 'low'];

/**
 * A body as built, ONE FOR EVERY LEVEL (kit/03-METHOD.md part 16: a change of level makes nothing new; kit/FAULTS.md
 * 149): the valleys' lines are ONE body and their light side another, each holding every level's cuts as a run of its
 * index (./valleys.ts, valleyRibbons, `all`), and a frame draws its level's run (`runs`): no buffer waits for a level's
 * first draw, whoever made the body. What a level sheds is not drawn at it.
 */
interface Built { /** The top the body was built to, metres (its plain's level: ./cross.ts, `slowThroughLowM`). */ wallM: number; /** The sheen's numbers, laid into the storage kept for them when the body stands (`stand`). */ light: Uint8Array; /** The same for a Short frame (settings, `lightBy.short`), where the layout has one; else null. */ lightShort: Uint8Array | null; piece: Piece; land: LandMesh; front: GlassDress; /** The eye's dress on a Short frame, where the body holds its light. */ frontShort: GlassDress | null; /** The same for a frame whose sun is up, where the size has a day's light. */ lightDay: Uint8Array | null; frontDay: GlassDress | null; under: GlassDress; /** The matrix the glass reads the top's pictures by (./cross.ts, `carryTop`). */ topUv: Matrix3; /** The texels of the top's pictures (./reach.ts). */ topSize: readonly [number, number]; box: PieceBox; top: DataTexture[]; valleys: ValleysDrawn; glints: ValleysDrawn; runs: Map<number, readonly [number, number]>; edgeLine: ValleysDrawn; /** The shore's line (./piece.ts, `shoreLines`). */ shore: ValleysDrawn; sparks: ValleysDrawn }

function topPicture(bytes: Uint8Array | null, width: number, height: number, mips: boolean): DataTexture {
  const picture = new DataTexture(bytes, width, height, RGBAFormat);
  picture.magFilter = LinearFilter; picture.minFilter = mips ? LinearMipmapLinearFilter : LinearFilter; picture.generateMipmaps = mips;
  picture.needsUpdate = true;
  return picture;
}

/** The stage's box of an object as the piece reads it. */
export function pieceBoxOf(object: WorldObject): PieceBox {
  return { centre: [object.at.position[0], object.at.position[2]], widthM: object.box[0] * object.at.scale[0], depthM: object.box[2] * object.at.scale[2], turnDeg: object.at.rotation[1] };
}

/** The drawer of the Storm page's slab. */
export function stormSlabPart(given: StormSlabGiven): (...context: Parameters<PartFactory>) => PartDrawer {
  return (context) => {
    const set = { ...STORM_SLAB, ...given.set } as typeof STORM_SLAB;
    // The numbers of cuts the levels draw the valleys' lines at, each once: the runs of the lines' one body, in this order.
    const everyCuts = [...new Set(LEVELS.map((level) => set.byLevel[level].lineCuts))];
    let asked = false, failed: string | null = null, reading: Promise<void> | null = null;
    let baked: LandBaked | null = null;
    let built: { key: string; body: Built } | null = null;
    let making: { key: string; steps: Steps<Built> } | null = null;
    // The door's own making, apart from the frames' (./index.ts, THE DOOR'S OWN MAKING): a frame whose slab is in a move
    // wants another box than the door's, and each began the other's body again. A frame that wants the door's takes it up.
    let doorMaking: { key: string; steps: Steps<Built> } | null = null;
    let late = false, cameAt: number | null = null, share = 0, draws = 0;
    // A STEP OF SIZE (the lead's ruling of Dec 8, 2026, 2:34 AM MT: the rise, not the cross; kit/spec/MOTION.md 12.12,
    // "Rigid glass keeps its size"). `seat`: the frame's own box, where a body is drawn. `gone`: the body of the layout
    // before, kept while the arriving one rises: it stands whole at its height until that one stands whole, and is let go
    // then (the lead's rule B of Dec 8, 2026, 4:32 AM MT, on the live strip: with the kept one sinking the land left the
    // tower in the middle of the rise). Its lines go as the arriving one's come.
    let seat: PieceBox | null = null, gone: Built | null = null;
    // The level of the frame last drawn (a capture is drawn as `high`).
    let levelNow: Level = 'high';
    const model = new Matrix4();
    const budget = sliceBudget(given.clock ?? null);
    const line = [...TOP_PICTURE.lineColour, TOP_PICTURE.lineShare, ...TOP_PICTURE.linePx];
    const linePx = new Vector2(line[4], line[5]);
    const scrap = (one: Built): void => { one.front.dispose(); one.frontShort?.dispose(); one.frontDay?.dispose(); one.under.dispose(); one.valleys.dispose(); one.glints.dispose(); one.edgeLine.dispose(); one.shore.dispose(); one.sparks.dispose(); for (const picture of one.top) picture.dispose(); };
    /** A body made stands in the last one's place: a making of it is over, whoever held it. */
    const stand = (key: string, body: Built, keep = false): void => {
      if (making?.key === key) making = null;
      if (doorMaking?.key === key) doorMaking = null;
      if (gone) scrap(gone);
      gone = keep && built ? built.body : null;
      // The arriving body comes as a late one does (`cameShare`): from under the water, from the frame it first draws in.
      if (gone) { late = true; cameAt = null; }
      else if (built) scrap(built.body);
      built = { key, body };
      shoreStands(body.piece.shoreLines, body.box.turnDeg, gone !== null); // the water's line (Dec 12, 2026): the coast's line handed to the sea, the one before kept as the land keeps it
      fillPicture(sheen, body.light);
      sheenOf = 0;
    };
    /** Which light lies in the sheen's picture: 0 the size's own, 1 the Short frame's, 2 the day's; laid again where the frame's class changes. */
    let sheenOf = 0;
    // THE SHEEN'S PICTURE, kept for the drawer's life (./door.ts, emptyPicture): its storage is made behind the cover with
    // no file in, and a body lays its numbers into it when it stands.
    const sheen = emptyPicture(topPicture(null, set.light.size[0], set.light.size[1], false));
    /** A side's dress, and the top's picture for the glass: a body's and its holder's by the same words, so by the same programs. */
    const dressOf = (wallM: number): GlassDressOptions => ({ ...LAND_GLASS, ...STORM_GLASS, slabM: wallM + FOOT_UNDER_M, waterCut: WATER_CUT, ...given.dress });
    const topOf = (normal: DataTexture, lines: DataTexture, size: readonly [number, number], uv: Matrix3): NonNullable<GlassDressOptions['slabTop']> => ({
      normal, lines, size, uv, tilt: TOP_PICTURE.tilt, bellTexels: TOP_PICTURE.bellTexels, linePx, line: [line[0]!, line[1]!, line[2]!, line[3]!], light: { picture: sheen, most: set.light.most },
    });
    // THE HOLDERS (./door.ts, HOLDER): a dress of each side, and a body of one ribbon for each kind of line, kept for the drawer's life.
    // `held`: their doors still to be met (./door.ts, oneDoor).
    let holders: { dispose(): void }[] | null = null;
    const held: (() => boolean)[] = [];
    /** One piece of the holders: made at the first call, then one program a call. True while one is left. */
    const hold = (): boolean => {
      if (!holders) {
        const front = dressGlass(context.renderer, HOLDER, { ...dressOf(0), slabTop: topOf(sheen, sheen, [1, 1], new Matrix3()) }), under = dressGlass(context.renderer, HOLDER, dressOf(0));
        const lines = [set.valley, set.valleyGlint, set.edgeLine, set.shore, set.faceGlints].map((of) => drawValleys(context.renderer, valleyRibbons([0, 0, 1, 0], () => 0, of), of));
        holders = [front, under, ...lines];
        held.push(...lines.map((one) => () => one.warm()), () => front.warmBuffers(), () => under.warmBuffers());
      }
      return oneDoor(held);
    };
    const ask = (): void => {
      if (asked) return;
      asked = true;
      reading = loadLandWhole(given.read).then((land) => { baked = land; }, (error: unknown) => { failed = String(error); });
    };
    /** The body for a laying and a box, in slices: the country's reading, the piece under the box, its mesh, its pictures, its glass. */
    const make = function* (land: LandBaked, fields: { grid: FieldGrid; rectangle: GridRectangle }, lay: LandLay, box: PieceBox, wallM: number, layout: 'desktop' | 'ipad' | 'iphone'): Steps<Built> {
      const glintSet = set.valleyGlint, anyGlints = LEVELS.some((level) => set.byLevel[level].glints);
      const read = yield* landReadSteps(land);
      const piece = yield* pieceSteps(read, land.sheet.country, fields.rectangle, fields.grid.cellMetres, lay, box, given.levelAt, set, set.nearEdgeBy[layout] ?? null);
      const mesh = yield* buildLandMeshSteps({ width: piece.width, height: piece.height }, piece.rectangle, piece.lay, { cellMetres: piece.cellMetres, wallM, samplers: piece.samplers, box: [0, 0, piece.width, piece.height], stepTexels: set.stepTexels, reliefTimes: set.reliefTimes, footFan: set.footFan, lines: { bellTexels: TOP_PICTURE.bellTexels, shoreAtTexels: set.shoreAtTexels }, unlined: true });
      const pictures = yield* mesh.picturesSteps(), m = pictures.uvOfModel;
      // The face's small swells, laid over the top's own normals (./swell.ts).
      yield* swellSteps(pictures.normal, pictures.width, pictures.height, m, { ...set.swell, ...(set.swellBy[layout] ?? {}) });
      yield;
      const top = [topPicture(pictures.normal, pictures.width, pictures.height, false), topPicture(pictures.lines, pictures.width, pictures.height, true)];
      // The pictures' matrix takes the body's own point; the body stands at the box's middle, so the stage's point less it.
      const slabTop = topOf(top[0]!, top[1]!, [pictures.width, pictures.height], new Matrix3().set(m[0]!, m[1]!, m[2]! - m[0]! * box.centre[0] - m[1]! * box.centre[1], m[3]!, m[4]!, m[5]! - m[3]! * box.centre[0] - m[4]! * box.centre[1], 0, 0, 1));
      // The sheen: a light of the piece's own over its face and its near edge (settings, STORM_SLAB.light).
      const lit = set.light, lw = lit.size[0], lh = lit.size[1];
      const lightAt = (of: { least: readonly number[]; lobes: readonly { at: number; reach: number; more: readonly number[] }[] }, u: number, c: number): number => of.lobes.reduce((sum, lobe) => sum + lobe.more[c]! * Math.exp(-(((u - lobe.at) / lobe.reach) ** 2)), of.least[c]!);
      // The light by the size (settings, `lightBy`): about the foot of what stands on the slab (the place the piece is levelled at).
      const foot = [(given.levelAt?.[0] ?? 0) - box.centre[0], (given.levelAt?.[1] ?? 0) - box.centre[1]];
      const footU = m[0]! * foot[0] + m[1]! * foot[1] + m[2]!, footV = m[3]! * foot[0] + m[4]! * foot[1] + m[5]!;
      const ease = (t: number): number => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
      const lightSteps = function* (by: { times: number; far: number; farRight?: number; farReach: number; near: number; lean: number; leanReach: number } | undefined, most: number): Steps<Uint8Array> {
      const light = new Uint8Array(lw * lh * 4);
      for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) {
        // The sheen's rows give way as the reading's slices do (the door behind the preloader: a short piece a call).
        if (x === 0 && y % LIGHT_ROWS_A_SLICE === 0 && y > 0) yield;
        const edge = y >= lh - lit.edge.rows, of = edge ? lit.edge : lit, u = Math.max(lit.from, (x + 0.5) / lw), i = (y * lw + x) * 4;
        let times = 1;
        if (by && !edge) {
          const v = (y + 0.5) / lh;
          // Right of the foot the far edge has its own share (`farRight`; absent: the same as `far`), reached over the lean's reach.
          const right = Math.min(1, Math.max(0, ((x + 0.5) / lw - footU) / by.leanReach)), far = by.far + ((by.farRight ?? by.far) - by.far) * right;
          const deep = v < footV ? far + (1 - far) * ease((v - (footV - by.farReach)) / by.farReach) : 1 + (by.near - 1) * ease((v - footV) / Math.max(1e-6, 1 - footV));
          times = by.times * deep * (1 + by.lean * Math.min(1, Math.max(-1, (footU - (x + 0.5) / lw) / by.leanReach)));
        }
        for (let c = 0; c < 3; c++) light[i + c] = Math.round(Math.min(1, (lightAt(of, u, c) * times) / most) * 255);
        light[i + 3] = 255;
      }
      return light;
      };
      // The light by the size, and the Short frame's own beside it where the layout is the one Short is staged by (settings, `lightBy.short`).
      const shortBy = set.lightBy.short && layout === set.lightBy.short.stagedBy ? set.lightBy.short : null, dayBy = set.lightBy.day?.[layout] ?? null;
      const light = yield* lightSteps(set.lightBy[layout], lit.most), lightShort = shortBy ? yield* lightSteps(shortBy, shortBy.most) : null, lightDay = dayBy ? yield* lightSteps(dayBy, dayBy.most) : null;
      yield;
      const dress = dressOf(wallM);
      // The fine lines of the face: the valleys' lines as ribbons on the top (./valleys.ts), and their light side, each
      // ONE body that holds every number of cuts a level asks for (`everyCuts`), a run of its index each.
      const topAt = (x: number, z: number): number => mesh.topAt(...piece.gridOf(x, z));
      const valleys = drawValleys(context.renderer, valleyRibbons(piece.valleyLines, topAt, set.valley, everyCuts), set.valley);
      yield;
      const glints = drawValleys(context.renderer, valleyRibbons(anyGlints ? piece.valleyLines : [], topAt, glintSet, everyCuts), glintSet);
      yield;
      // A number of cuts' run: where it starts in the index and how long it is (./valleys.ts, valleyRibbons, `all`).
      const runs = new Map(everyCuts.map((cuts, at) => [cuts, [everyCuts.slice(0, at).reduce((sum, n) => sum + n, 0) * piece.valleys * 6, cuts * piece.valleys * 6] as const]));
      // The bright line on the near edge's top: one ribbon along the box's near side, just in from the outline. It lies on
      // the land alone: where the sea cuts the near side (a storm at the coast: the piece ends at the shore, not at the
      // box's far end) the line stops at the shore. SEEN Dec 12, 2026, Warning under hurricane, Desktop: it ran on past
      // the slab's corner over the open sea to the frame's edge.
      const along: number[] = [], rim = set.rimTexels + set.edgeLine.insetTexels;
      const onLand = (u: number): boolean => piece.samplers.coast(u, piece.height - (rim + piece.nearIn(u))) > set.edgeLine.insetTexels * set.edgeLine.landShare;
      for (let u = Math.max(rim, set.edgeLine.fromShare * piece.width); u < piece.width - rim; u += set.edgeLine.everyTexels) {
        let from = u, to = Math.min(piece.width - rim, u + set.edgeLine.everyTexels);
        if (!onLand(from) && !onLand(to)) continue;
        // One end over the sea: the piece is cut where the land ends, found by halving.
        if (!onLand(from) || !onLand(to)) {
          let land = onLand(from) ? from : to, sea = onLand(from) ? to : from;
          for (let k = 0; k < 6; k++) { const mid = (land + sea) / 2; if (onLand(mid)) land = mid; else sea = mid; }
          if (onLand(from)) to = land; else from = land;
        }
        const a = piece.lay(from, rim + piece.nearIn(from)), b = piece.lay(to, rim + piece.nearIn(to));
        along.push(a[0], a[1], b[0], b[1]);
      }
      const edgeLine = drawValleys(context.renderer, valleyRibbons(along, (x, z) => mesh.topAt(...piece.gridOf(x, z)), set.edgeLine), set.edgeLine);
      // The shore's line: the country's coast where it runs over the face (./piece.ts, `shoreLines`); none about a place inland.
      const shore = drawValleys(context.renderer, valleyRibbons(piece.shoreLines, (x, z) => mesh.topAt(...piece.gridOf(x, z)), set.shore), set.shore);
      // THE FACE'S GLINTS: short dashes in rows from the near edge, closer together there.
      const dashes: number[] = [], fg = set.faceGlints, t = piece.texelM;
      if (anyGlints) {
        let row = 0;
        for (let d = fg.everyM; d < (piece.height - 2 * rim) * t; row++) {
          const every = fg.everyM * (1 + d / fg.growM);
          for (let k = 0, x = every; x < (piece.width - 2 * rim) * t - every; k++, x += every) {
            if (lot(row * 3 + 1, k * 7 + 2) < fg.share) {
              const u = rim + (x + (lot(row + 11, k + 5) - 0.5) * every) / t, v = rim + (d + (lot(row + 23, k + 41) - 0.5) * every) / t;
              if (v > rim + piece.nearIn(u) + 2) { const a = piece.lay(u - (0.5 * fg.longM) / t, v), b = piece.lay(u + (0.5 * fg.longM) / t, v); dashes.push(a[0], a[1], b[0], b[1]); }
            }
          }
          d += every;
        }
      }
      const sparks = drawValleys(context.renderer, valleyRibbons(dashes, (x, z) => mesh.topAt(...piece.gridOf(x, z)), fg), fg);
      return { wallM, light, lightShort, lightDay, piece, land: mesh, front: dressGlass(context.renderer, mesh.front, { ...dress, slabTop }),
        // The Short frame's dress: the same words and so the same program, its light's picture read by the Short light's own greatest (settings, `lightBy.short.most`).
        frontShort: shortBy ? dressGlass(context.renderer, mesh.front, { ...dress, slabTop: { ...slabTop, light: { ...slabTop.light!, most: shortBy.most } } }) : null,
        // The day's dress, by the same road (settings, `lightBy.day`).
        frontDay: dayBy ? dressGlass(context.renderer, mesh.front, { ...dress, slabTop: { ...slabTop, light: { ...slabTop.light!, most: dayBy.most } } }) : null,
        under: dressGlass(context.renderer, mesh.under, dress), topUv: slabTop.uv, topSize: slabTop.size, box, top, valleys, glints, runs, edgeLine, shore, sparks };
    };
    return {
      passes: GLASS_PASSES,
      draw(pass) {
        const object = pass.objects[0];
        const first = pass.name === GLASS_PASSES[0], live = !pass.frame.format.capture;
        // Every live frame begins the slices' budget, with the slab or without: the last frame's time is this clock's.
        if (first && live) budget.begin();
        if (!object) return;
        if (first) {
          draws = 0;
          ask();
          const fields = given.fields(pass.frame), laying = given.laying(pass.frame, object);
          seat = pieceBoxOf(object);
          if (baked && fields && laying) {
            const layout = pass.frame.format.layout;
            // THE BODY IS MADE FOR THE LAYOUT'S BOX AT REST where the stage tells it (`layingOf`), as the door's is: a slab
            // in a move is another box in every frame, and a body begun for each was never ended. Where it tells none, the frame's own box.
            const rest = given.layingOf?.(layout) ?? null, told = rest?.key === laying.key ? rest : null, box = told?.box ?? seat;
            const key = [laying.key, layout, box.centre[0], box.centre[1], box.widthM, box.depthM, box.turnDeg].join(' ');
            if (built?.key !== key) {
              let mine = doorMaking?.key === key ? doorMaking : making;
              if (mine?.key !== key) {
                // The top of the slab: the top face of the stage's own box. Level 0 is the stage's (the resting water's).
                const wallM = told?.wallM ?? object.at.position[1] + (object.box[1] * object.at.scale[1]) / 2;
                mine = making = { key, steps: make(baked, fields, laying.lay, box, wallM, layout) };
              }
              let made = null as Built | null;
              if (live) { const steps = mine.steps; budget.allow(WARM.shownSlices); budget.press(WARM.shownShare); budget.spend(() => { const step = steps.next(); if (step.done) made = step.value; return step.done === true; }); }
              else made = whole(mine.steps);
              if (made) stand(key, made, live);
            }
          }
          const bars = pass.frame.motionBars;
          if (!built) { if (live) { late = true; cameAt = null; } share = 0; }
          else { if (live && late && cameAt === null) cameAt = bars; share = live ? cameShare(bars, cameAt, given.comeBars ?? 0) : 1; }
          shoreComes(share); // the water's line (Dec 12, 2026): the sea's surf comes as the body does
          if (gone && share >= 1) { scrap(gone); gone = null; }
        }
        if (!built || !seat) return;
        // THE SHEEN BY THE FRAME (row 617): a Short frame (wider than high and under `underPx` CSS px high) has its own light, where the body holds one.
        const shortNow = built.body.lightShort !== null && set.lightBy.short !== undefined && pass.frame.format.width > pass.frame.format.height && pass.frame.format.height < set.lightBy.short.underPx;
        // THE SHEEN BY THE HOUR (row 617): where the body holds a day's light (settings, `lightBy.day`), a frame whose sun is up has it; a Short frame keeps its own.
        const sunUp = pass.shared?.light?.sunDirection[1], dayNow = !shortNow && built.body.lightDay !== null && sunUp !== undefined && sunUp > 0;
        const sheenNow = shortNow ? 1 : dayNow ? 2 : 0;
        if (sheenOf !== sheenNow) { fillPicture(sheen, sheenNow === 1 ? built.body.lightShort! : sheenNow === 2 ? built.body.lightDay! : built.body.light); sheenOf = sheenNow; }
        const tier = pass.frame.format.tier;
        levelNow = tier === 'final' || !(tier in set.byLevel) ? 'high' : tier;
        const shedNow = set.byLevel[levelNow];
        const at = seat, format = pass.frame.format, perDevice = format.capture || typeof window === 'undefined' ? 1 : Math.min(1, format.pixelRatio / window.devicePixelRatio);
        linePx.set(line[4]! * perDevice, line[5]! * perDevice);
        const eye = pass.name === GLASS_PASSES[GLASS_PASSES.length - 1];
        /** A body in the frame, `by` of it over the water and its lines come as far as `lines`: carried with the frame's slab as a rigid whole (kit/spec/MOTION.md 2.4: glass moves only as a whole), its place and its turn, its own size. */
        const carry = (one: Built, by: number, lines = by): void => {
          const come = lines * lines * (3 - 2 * lines);
          model.makeRotationY(((at.turnDeg - one.box.turnDeg) * Math.PI) / 180).setPosition(at.centre[0], slowThroughLowM(comeDropM(by, one.land.highest.y), one.land.highest.y + COME.underM, one.wallM), at.centre[1]);
          // Carried by the stage's ride (./cross.ts, THE CARRY): the body grown about the point the ride names.
          if (carried) carryInto(model.elements, carried);
          carryTop(one.topUv, carried);
          // The lines no wider than the picture can tell in this frame (./reach.ts), as the country's are.
          const reach = linesKeptInFrame(one.topUv, one.topSize, pass.camera, context.renderer, format, one.wallM, TOP_PICTURE.bellTexels, line[5]! * perDevice);
          linePx.set(line[4]! * perDevice * reach, line[5]! * perDevice * reach);
          if ((eye ? (shortNow && one.frontShort ? one.frontShort : dayNow && one.frontDay ? one.frontDay : one.front) : one.under).draw(pass, model)) draws += 1;
          // The valleys' lines lie on the top: in the eye's pass, after the body, come as far as it has.
          if (eye) {
            // The frame's level's own lines (a capture is drawn as `high`); what the level sheds is not drawn.
            const run = one.runs.get(shedNow.lineCuts);
            one.valleys.draw(pass.camera, model, come, run);
            if (shedNow.glints) one.glints.draw(pass.camera, model, come, run);
            one.edgeLine.draw(pass.camera, model, come);
            one.shore.draw(pass.camera, model, come);
            if (shedNow.glints) one.sparks.draw(pass.camera, model, come);
          }
        };
        // By the stage's word of the slab (./cross.ts, `standsBy`): one that leaves sinks, one that arrives rises, never in one frame.
        // Its lines are not cut at the water: they are drawn only while the top is over it (`linesBy`).
        const by = standsBy(object.arrival), lines = linesBy(by), carried = carriedBy(object);
        // In a carry the piece is drawn only from the share it is more than a speck in the country (./cross.ts, `pieceIn`).
        if (!pieceIn(object)) return;
        if (gone) carry(gone, by, (1 - share) * lines);
        carry(built.body, share * by, share * lines);
      },
      // THE DOOR BEHIND THE PRELOADER (kit/FAULTS.md 149; D312; kit/03-METHOD.md part 16; the world's seam,
      // `PartDrawer.warmBuffers`). One call does one counted piece and answers true, "more", while a piece is left: the
      // files asked (`'wait'` until they are in: a call does no work then); where the stage tells the layout's laying (`layingOf`), the one body of
      // every level, a few slices a call (./door.ts, doorPiece); each of its pictures stored, one a call; then each body of lines
      // (the valleys' and their light side's, each every level's in one; the edge's; the sparks'), its buffers and its
      // program, one a call. A step of level makes nothing, here or where a frame made the body (`runs`). Last, each dress's buffers and programs by the dress's own door, one program a call.
      warmBuffers(renderer, layout, _frame?: unknown, step?: WarmStep) {
        // Behind the cover on a page whose frame at rest holds no slab (`'empty'`): what needs no file, and no file asked.
        if (step === 'empty') return warmPicture(renderer ?? null, sheen) || hold();
        ask();
        if (failed !== null) return false;
        // The files on their way: nothing is made by this call and more is left, the seam's `'wait'` (the caller yields a frame).
        if (!baked) return 'wait';
        const of = given.layingOf?.(layout) ?? null;
        if (!of) return false;
        const key = [of.key, layout, of.box.centre[0], of.box.centre[1], of.box.widthM, of.box.depthM, of.box.turnDeg].join(' ');
        if (built?.key !== key) {
          if (doorMaking?.key !== key) doorMaking = making?.key === key ? making : { key, steps: make(baked, of.fields, of.lay, of.box, of.wallM, layout) };
          const steps = doorMaking.steps;
          doorPiece(() => {
            const step = steps.next();
            if (!step.done) return false;
            stand(key, step.value);
            return true;
          });
          return true;
        }
        const one = built.body;
        for (const picture of one.top) if (warmPicture(renderer ?? null, picture)) return true;
        // The sheen's numbers laid in.
        if (warmPicture(renderer ?? null, sheen)) return true;
        if (one.valleys.warm() || one.glints.warm()) return true;
        if (one.edgeLine.warm() || one.shore.warm() || one.sparks.warm()) return true;
        // Last, the glass's own (the dress's door): each dress's buffers and programs, one program a call. With no
        // pipeline on the renderer yet a dress does nothing and says more (the world's `warmReady` tells that case).
        // Before the body's, the holders' where no call met them behind the cover: theirs are the programs that stay.
        return hold() || one.front.warmBuffers() || (one.frontShort?.warmBuffers() ?? false) || (one.frontDay?.warmBuffers() ?? false) || one.under.warmBuffers();
      },
      settled: () => reading,
      info() {
        const one = built?.body, shed = set.byLevel[levelNow], lines = (one?.runs.get(shed.lineCuts)?.[1] ?? 0) / 3;
        return { slices: budget.info(), asked, failed, read: baked !== null, share, draws, triangles: one?.land.triangles ?? 0, vertices: one?.land.vertices ?? 0, picture: one ? [one.piece.width, one.piece.height] : null, scale: one?.piece.scale ?? null, levelM: one?.piece.levelM ?? null, level: levelNow, drawn: one ? one.land.front.indices.length / 3 + (GLASS_PASSES.length - 1) * (one.land.under.indices.length / 3) : 0, valleys: one?.valleys.pieces ?? 0, valleyTriangles: one ? lines + (shed.glints ? lines + one.sparks.triangles : 0) + one.edgeLine.triangles : 0 };
      },
      dispose() { if (built) scrap(built.body); if (gone) scrap(gone); built = gone = null; sheen.dispose(); holders?.forEach((one) => one.dispose()); },
    };
  };
}
