// THE STORM'S PIECE OF THE LAND (src/world/land/piece.ts, src/world/land/storm.ts; kit/spec/MOTION.md 8.3, 12.8): the
// ground under a box of the stage, made by the Map's own machine. Its outline is the box, the ground at the stage's
// origin lies level with the slab's top, its heights are the ground's own at the laying's scale, no texel of the
// country's picture shows as an edge, and the same land gives the same body.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildLandMeshOf, landGrid, landSamplers, whole, type LandLay } from '../src/world/land/index';
import { flatOf, grownLay, layStretch, pieceSteps, type PieceBox } from '../src/world/land/piece';
import { RELIEF_TIMES, STORM_CLEAR, STORM_SLAB } from '../src/world/land/settings';
import { clearOfType, lightOnFrame } from '../src/world/land/valleys';
import { baked, CITIES, fields, rectangle, testLay } from './land-shared';

/** The rod's measure (config `camera.heroes.rod.heightM` to the storm's top, 50,000 ft): the test's own scale for the piece. */
const ROD_SCALE = 0.48 / (50000 * 0.3048);
/** A box like the Storm stage's: wider than any frame, 3.4 m deep, turned a little, its middle behind the origin. The test's own numbers. */
const BOX: PieceBox = { centre: [0, -0.9], widthM: 7.2, depthM: 3.4, turnDeg: -3.6 };
const WALL_M = 0.03;

describe('the storm\'s piece of the land', () => {
  it('a laying grown about a place keeps the place where it is put and is that many times as large', () => {
    const map: LandLay = testLay(3 / 1540.7, -8, 0.73, 5, [-1.4, 0.9]);
    const at = landGrid(fields.grid, CITIES.atlanta.latitude, CITIES.atlanta.longitude);
    const times = ROD_SCALE / (layStretch(map, rectangle) / fields.grid.cellMetres);
    const lay = grownLay(map, at, times, [0.2, -0.1]);
    expect(lay(at.x, at.y)[0]).toBeCloseTo(0.2, 9);
    expect(lay(at.x, at.y)[1]).toBeCloseTo(-0.1, 9);
    expect(layStretch(lay, rectangle) / fields.grid.cellMetres).toBeCloseTo(ROD_SCALE, 12);
    const flat = flatOf(lay, rectangle);
    const [x, z] = lay(at.x + 7, at.y - 3);
    expect(flat.o[0] + flat.east[0] * (at.x + 7) + flat.north[0] * (at.y - 3)).toBeCloseTo(x, 9);
    expect(flat.o[1] + flat.east[1] * (at.x + 7) + flat.north[1] * (at.y - 3)).toBeCloseTo(z, 9);
  });

  it('the piece under the box: its outline the box, the origin level with the top, the ground\'s own heights, smooth, the same twice', async () => {
    const land = await baked();
    const read = landSamplers(land);
    const map: LandLay = testLay(3 / 1540.7, -8, 0.73, 5, [-1.4, 0.9]);
    const at = landGrid(fields.grid, CITIES.atlanta.latitude, CITIES.atlanta.longitude);
    const lay = grownLay(map, at, ROD_SCALE / (layStretch(map, rectangle) / fields.grid.cellMetres));
    const piece = whole(pieceSteps(read, land.sheet.country, rectangle, fields.grid.cellMetres, lay, BOX));
    expect(piece.scale).toBeCloseTo(ROD_SCALE, 12);
    expect(piece.width % 2).toBe(0);
    expect((piece.width - 2 * STORM_SLAB.rimTexels) * piece.texelM).toBeGreaterThanOrEqual(BOX.widthM);
    expect((piece.width - 2 * STORM_SLAB.rimTexels - 2) * piece.texelM).toBeLessThan(BOX.widthM);
    const mesh = buildLandMeshOf({ width: piece.width, height: piece.height }, piece.rectangle, piece.lay, { cellMetres: piece.cellMetres, wallM: WALL_M, samplers: piece.samplers, box: [0, 0, piece.width, piece.height], stepTexels: STORM_SLAB.stepTexels, reliefTimes: STORM_SLAB.reliefTimes, lines: { bellTexels: 1.2, shoreAtTexels: STORM_SLAB.shoreAtTexels } });
    expect(mesh.scale).toBeCloseTo(ROD_SCALE, 9);
    expect(mesh.triangles).toBeLessThanOrEqual(120000);
    // The outline is the box: every vertex inside it, and the body reaches each of its four sides within half a fine node of
    // the lattice (a fine node is a quarter of `stepTexels`: a texel at 8, a texel and a half at 12).
    const turn = (BOX.turnDeg * Math.PI) / 180, c = Math.cos(turn), s = Math.sin(turn);
    const p = mesh.mesh.positions;
    let west = Infinity, east = -Infinity, far = Infinity, near = -Infinity, low = Infinity, high = -Infinity;
    for (let i = 0; i < p.length; i += 3) {
      // Back from the stage to the box's own lines (the turn undone).
      const x = c * p[i]! - s * p[i + 2]!, z = s * p[i]! + c * p[i + 2]!;
      west = Math.min(west, x); east = Math.max(east, x); far = Math.min(far, z); near = Math.max(near, z);
      low = Math.min(low, p[i + 1]!); high = Math.max(high, p[i + 1]!);
    }
    const t = piece.texelM;
    for (const [side, want] of [[west, -BOX.widthM / 2], [east, BOX.widthM / 2], [far, -BOX.depthM / 2], [near, BOX.depthM / 2]] as const) expect(Math.abs(side - want)).toBeLessThanOrEqual((t * STORM_SLAB.stepTexels) / 8);
    // The ground at the stage's origin lies level with the slab's top (a bevel away from the edge: the origin is inside).
    const origin = { u: piece.width / 2 + (c * (0 - BOX.centre[0]) - s * (0 - BOX.centre[1])) / t, v: piece.height / 2 + (s * (0 - BOX.centre[0]) + c * (0 - BOX.centre[1])) / t };
    expect(piece.samplers.meshM(origin.u, origin.v)).toBeCloseTo(0, 0);
    expect(Math.abs(mesh.topAt(origin.u, piece.height - origin.v) - WALL_M)).toBeLessThan(0.0005);
    // The ground's own heights at the laying's scale: the highest top is the highest ground of the piece and no more.
    const most = piece.samplers.at.meshTops.reduce((a, b) => Math.max(a, b), -Infinity);
    expect(most).toBeGreaterThan(100);       // north Georgia's hills stand over Atlanta
    expect(most).toBeLessThan(1700);         // and under the Appalachians' highest
    expect(mesh.highest.y - WALL_M).toBeLessThanOrEqual(most * ROD_SCALE * STORM_SLAB.reliefTimes + 1e-6);
    expect(mesh.highest.y - WALL_M).toBeGreaterThan(0.5 * most * ROD_SCALE * STORM_SLAB.reliefTimes);
    // Raised by the Map's own factor, and still under the rod's height (0.48 m).
    expect(STORM_SLAB.reliefTimes).toBe(RELIEF_TIMES);
    expect(mesh.highest.y - WALL_M).toBeLessThan(0.48);
    expect(low).toBeLessThan(0);             // the foot stands in the water
    // Smooth: along a row of the piece, the slope never steps by more than a small share of the row's whole rise (a
    // texel of the country's picture is many of the piece's; drawn out straight it would crease at each).
    const W = piece.width, row = Math.floor(piece.height / 2) * W, field = piece.samplers.at.meshTops;
    let bend = 0, lowest = Infinity, highest = -Infinity;
    for (let i = STORM_SLAB.rimTexels + 1; i < W - STORM_SLAB.rimTexels - 1; i++) {
      bend = Math.max(bend, Math.abs(field[row + i - 1]! - 2 * field[row + i]! + field[row + i + 1]!));
      lowest = Math.min(lowest, field[row + i]!); highest = Math.max(highest, field[row + i]!);
    }
    expect(bend).toBeLessThan(0.01 * (highest - lowest));
    const again = whole(pieceSteps(read, land.sheet.country, rectangle, fields.grid.cellMetres, lay, BOX));
    expect(Buffer.from(again.samplers.at.meshTops.buffer).equals(Buffer.from(piece.samplers.at.meshTops.buffer))).toBe(true);
    // THE FOOT AS A FAN (`footFan`): a flat foot under the water carries none of the lattice's vertices. The top and the
    // wall are the same triangles, the foot is one triangle a piece of the outline, every one of them faces down at the
    // foot's own depth, and the body is closed still (each edge of the foot met by one of the wall's).
    const options = { cellMetres: piece.cellMetres, wallM: WALL_M, samplers: piece.samplers, box: [0, 0, piece.width, piece.height] as [number, number, number, number], stepTexels: STORM_SLAB.stepTexels, reliefTimes: STORM_SLAB.reliefTimes, lines: { bellTexels: 1.2, shoreAtTexels: STORM_SLAB.shoreAtTexels } };
    const fan = buildLandMeshOf({ width: piece.width, height: piece.height }, piece.rectangle, piece.lay, { ...options, footFan: true });
    const lattice = buildLandMeshOf({ width: piece.width, height: piece.height }, piece.rectangle, piece.lay, { ...options, footFan: false });
    expect(fan.count.top).toBe(lattice.count.top);
    expect(fan.count.wall).toBe(lattice.count.wall);
    expect(fan.count.foot).toBe(fan.count.pieces);
    expect(fan.count.foot).toBeLessThan(lattice.count.foot / 2);
    {
      const q = fan.under.positions, ix = fan.under.indices;
      let down = 0, deepest = Infinity, fanDeepest = -Infinity;
      for (let i = 0; i < q.length; i += 3) deepest = Math.min(deepest, q[i + 1]!);
      for (let i = 0; i < ix.length; i += 3) {
        const a = ix[i]! * 3, b = ix[i + 1]! * 3, d = ix[i + 2]! * 3;
        const flat = Math.abs(q[a + 1]! - deepest) < 1e-6 && Math.abs(q[b + 1]! - deepest) < 1e-6 && Math.abs(q[d + 1]! - deepest) < 1e-6;
        if (!flat) continue;
        const ny = (q[b + 2]! - q[a + 2]!) * (q[d]! - q[a]!) - (q[b]! - q[a]!) * (q[d + 2]! - q[a + 2]!);
        if (ny < 0) down++;
        fanDeepest = Math.max(fanDeepest, q[a + 1]!);
      }
      expect(down).toBe(fan.count.foot);
      expect(fanDeepest).toBeCloseTo(deepest, 6);
      // CLOSED (the pin of "met by one of the wall's"): an edge is named by its two ends' places. Of the fan's edges each
      // spoke is shared by two of the fan's triangles, each edge on the outline belongs to one, there is one such a
      // triangle, and that edge is an edge of exactly one triangle of the wall.
      const at = (v: number): string => `${q[v * 3]!.toFixed(6)} ${q[v * 3 + 1]!.toFixed(6)} ${q[v * 3 + 2]!.toFixed(6)}`;
      const edge = (a: number, b: number): string => { const one = at(a), two = at(b); return one < two ? `${one}|${two}` : `${two}|${one}`; };
      const ofFan = new Map<string, number>(), ofWall = new Map<string, number>();
      for (let i = 0; i < ix.length; i += 3) {
        const a = ix[i]!, b = ix[i + 1]!, d = ix[i + 2]!;
        const flat = Math.abs(q[a * 3 + 1]! - deepest) < 1e-6 && Math.abs(q[b * 3 + 1]! - deepest) < 1e-6 && Math.abs(q[d * 3 + 1]! - deepest) < 1e-6;
        const into = flat ? ofFan : ofWall;
        for (const key of [edge(a, b), edge(b, d), edge(d, a)]) into.set(key, (into.get(key) ?? 0) + 1);
      }
      let rim = 0, spokes = 0, unmet = 0;
      for (const [key, count] of ofFan) {
        if (count === 2) { spokes++; continue; }
        expect(count, key).toBe(1);
        rim++;
        if (ofWall.get(key) !== 1) unmet++;
      }
      expect(rim).toBe(fan.count.foot);
      expect(spokes).toBe(fan.count.foot);
      expect(unmet).toBe(0);
    }
    console.log(`STORM PIECE foot: lattice ${lattice.count.foot} triangles, fan ${fan.count.foot}; whole ${lattice.triangles} to ${fan.triangles}`);
    // The fine lines of the face: the ground's own valleys under the box, some of them, each drawn on the face.
    expect(piece.valleys).toBeGreaterThan(10);
    let onALine = 0;
    for (let k = 0; k < piece.samplers.at.states.length; k++) if (piece.samplers.at.states[k]! < 1) onALine++;
    expect(onALine).toBeGreaterThan(piece.valleys);
    console.log(`STORM PIECE valleys: ${piece.valleys} pieces of line; ${onALine} texels of ${piece.samplers.at.states.length} within a texel of one`);
    console.log(`STORM PIECE picture ${piece.width} x ${piece.height}; triangles ${mesh.triangles} (top ${mesh.count.top}, foot ${mesh.count.foot}, wall ${mesh.count.wall}); level ${piece.levelM.toFixed(0)} m; ground ${lowest.toFixed(0)} to ${most.toFixed(0)} m over it; top ${(1000 * (high - WALL_M)).toFixed(1)} mm over the slab's; the country's texel ${(1 / (piece.texelM / (layStretch(lay, rectangle) * (rectangle.east - rectangle.west) / land.sheet.country.width))).toFixed(1)} of the piece's; bend ${bend.toFixed(3)} m of ${(highest - lowest).toFixed(0)} m`);
  });

  it('the shore\'s line: none about a place inland, and about a place on the coast pieces that lie on the face, as far in from the coast as the set says', async () => {
    const land = await baked();
    const read = landSamplers(land);
    const map: LandLay = testLay(3 / 1540.7, -8, 0.73, 5, [-1.4, 0.9]);
    const pieceAbout = (latitude: number, longitude: number) => {
      const at = landGrid(fields.grid, latitude, longitude);
      return whole(pieceSteps(read, land.sheet.country, rectangle, fields.grid.cellMetres, grownLay(map, at, ROD_SCALE / (layStretch(map, rectangle) / fields.grid.cellMetres)), BOX));
    };
    expect(pieceAbout(CITIES.atlanta.latitude, CITIES.atlanta.longitude).shoreLines).toEqual([]);
    // Miami (the test's own numbers): Florida's east coast runs through the box.
    const piece = pieceAbout(25.86, -80.28), lines = piece.shoreLines, S = STORM_SLAB.shore;
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.length % 4).toBe(0);
    let longest = 0;
    for (let k = 0; k < lines.length; k += 2) {
      const [u, y] = piece.gridOf(lines[k]!, lines[k + 1]!);
      // On the face, clear of the box's cut sides.
      expect(u).toBeGreaterThan(STORM_SLAB.rimTexels + 2);
      expect(u).toBeLessThan(piece.width - STORM_SLAB.rimTexels - 2);
      expect(y).toBeGreaterThan(STORM_SLAB.rimTexels + 2);
      expect(y).toBeLessThan(piece.height - STORM_SLAB.rimTexels - 2);
      // The piece's own outline there is the coast: the body's edge stands about `insetTexels` off (the piece's field is read at a texel's middle).
      const cut = Math.min(u - STORM_SLAB.rimTexels, piece.width - STORM_SLAB.rimTexels - u, y - STORM_SLAB.rimTexels, piece.height - STORM_SLAB.rimTexels - y);
      expect(Math.abs(piece.samplers.coast(u, piece.height - y) - Math.min(cut, S.insetTexels))).toBeLessThan(1.5);
      if (k % 4 === 0) longest = Math.max(longest, Math.hypot(lines[k + 2]! - lines[k]!, lines[k + 3]! - lines[k + 1]!));
    }
    // A piece crosses one square of the trace at most.
    expect(longest).toBeLessThanOrEqual(S.everyTexels * Math.SQRT2 * piece.texelM + 1e-9);
    expect(S.insetTexels).toBeGreaterThan(0);
  });

  it('by the size: iPhone\'s swells are the gentlest, iPad\'s between it and the Desktop\'s, and right of the tower the Desktop\'s far edge is not darkened', () => {
    const desktop = { ...STORM_SLAB.swell, ...(STORM_SLAB.swellBy.desktop ?? {}) }, iphone = { ...STORM_SLAB.swell, ...(STORM_SLAB.swellBy.iphone ?? {}) };
    expect(desktop.slope).toBeLessThan(STORM_SLAB.swell.slope);
    expect(iphone.slope).toBeLessThan(desktop.slope);
    expect(STORM_SLAB.swellBy.ipad!.slope).toBeLessThan(desktop.slope);
    expect(STORM_SLAB.swellBy.ipad!.slope).toBeGreaterThan(iphone.slope);
    expect(iphone.wavesM).toEqual(desktop.wavesM);
    const by = STORM_SLAB.lightBy.desktop!;
    expect(by.far).toBeLessThan(0.5);
    expect(by.farRight ?? by.far).toBeGreaterThan(1);
    // iPad and iPhone name no share of their own right of the tower: the far edge's one share.
    expect(STORM_SLAB.lightBy.ipad!.farRight).toBeUndefined();
    expect(STORM_SLAB.lightBy.iphone!.farRight).toBeUndefined();
    // A Short frame (row 617): staged by the Desktop's stage, with less light than it and none more to the left.
    const short = STORM_SLAB.lightBy.short!;
    expect(short.stagedBy).toBe('desktop');
    expect(short.times).toBeLessThan(by.times);
    expect(short.lean).toBe(0);
    // Its picture holds its own greatest: the light's least there is over ten steps of 255 at the far edge (no rings of colour).
    expect((Math.min(...STORM_SLAB.light.least) * short.times * short.far * 255) / short.most).toBeGreaterThan(10);
    // By day (row 617): the iPhone alone has a day's light, its own row with less of it; Desktop and iPad name none.
    const day = STORM_SLAB.lightBy.day!;
    expect(Object.keys(day)).toEqual(['iphone']);
    expect(day.iphone!.times).toBeLessThan(STORM_SLAB.lightBy.iphone!.times);
    expect({ ...day.iphone!, times: 0, most: 0 }).toEqual({ ...STORM_SLAB.lightBy.iphone!, times: 0, most: 0 });
  });

  it('gives the cracks their whole warm light on the approved sizes and as much less on a short frame', () => {
    const full = STORM_SLAB.valleyGlint.fullAtPx;
    for (const height of [1584, 1668, 2556]) expect(lightOnFrame(full, height)).toBe(1); // the three approved sizes' pictures (config/showcase.json, sizes)
    expect(lightOnFrame(full, 375)).toBeCloseTo(375 / 1584, 6);
    expect(lightOnFrame(full, 360)).toBeLessThan(0.25);
    expect(lightOnFrame(undefined, 375)).toBe(1);
    // The dark crack and the other lines name no height: they are as they were on every frame.
    for (const set of [STORM_SLAB.valley, STORM_SLAB.edgeLine, STORM_SLAB.shore, STORM_SLAB.faceGlints]) expect('fullAtPx' in set).toBe(false);
  });

  it('every light on the slab gives way to type: a tenth of it or less on a text block, the whole a short way off', () => {
    // The lead's row of 4:38 PM MT, Dec 12, 2026 (thin white lines through the facts row on Short phones) and TYPE's find of 3:17 PM.
    for (const set of [STORM_SLAB.valleyGlint, STORM_SLAB.faceGlints, STORM_SLAB.edgeLine, STORM_SLAB.shore]) expect(set.clear).toBe(STORM_CLEAR);
    // The dark crack takes light and names none.
    expect('clear' in STORM_SLAB.valley).toBe(false);
    expect(clearOfType(0, 1, STORM_CLEAR)).toBeCloseTo(STORM_CLEAR.keep, 9);
    expect(STORM_CLEAR.keep).toBeLessThanOrEqual(0.1);
    expect(clearOfType(STORM_CLEAR.fallPx, 1, STORM_CLEAR)).toBe(1);
    expect(clearOfType(STORM_CLEAR.fallPx * 4, 1, STORM_CLEAR)).toBe(1);
    // Level between, and never a step: half the way off, half the light given back.
    expect(clearOfType(STORM_CLEAR.fallPx / 2, 1, STORM_CLEAR)).toBeCloseTo((1 + STORM_CLEAR.keep) / 2, 9);
    // A block that stands in part takes as much less; one not yet there takes nothing.
    expect(clearOfType(0, 0.5, STORM_CLEAR)).toBeCloseTo(1 - (1 - STORM_CLEAR.keep) / 2, 9);
    expect(clearOfType(0, 0, STORM_CLEAR)).toBe(1);
    // The fall is short beside the type's own size, so the lines stand whole a line of type away.
    expect(STORM_CLEAR.fallPx).toBeLessThanOrEqual(24);
  });

  it('a line comes back over its own run: no end beside the words, and no more dimmed beside a block than before', () => {
    // The lead's D686 of Dec 12, 2026: at 667 x 375 a pale line started again close after "ft" (a flat 18 px fall ends it there).
    expect(STORM_CLEAR.runPx).toBeGreaterThanOrEqual(STORM_CLEAR.fallPx * 2);
    expect(STORM_CLEAR.runPx).toBeLessThanOrEqual(96);
    // Straight out from under a block: the fall is the run's, level, whole at its end and not before.
    for (const far of [0, 9, 18, 28, 42]) expect(clearOfType(far, 1, STORM_CLEAR, far)).toBeLessThan(1);
    expect(clearOfType(STORM_CLEAR.fallPx, 1, STORM_CLEAR, STORM_CLEAR.fallPx)).toBeLessThan(0.4);
    expect(clearOfType(STORM_CLEAR.runPx / 2, 1, STORM_CLEAR, STORM_CLEAR.runPx / 2)).toBeCloseTo((1 + STORM_CLEAR.keep) / 2, 9);
    expect(clearOfType(STORM_CLEAR.runPx, 1, STORM_CLEAR, STORM_CLEAR.runPx)).toBe(1);
    // Never a step along the run: no two places 1 px apart differ by more than a twentieth.
    for (let far = 0; far < STORM_CLEAR.runPx; far++) expect(Math.abs(clearOfType(far + 1, 1, STORM_CLEAR, far + 1) - clearOfType(far, 1, STORM_CLEAR, far))).toBeLessThan(0.05);
    // Passing beside a block (its way across the offset): the flat fall as it was, to the last digit; its sign is nothing.
    for (const far of [0, 5, 9, 18, 40]) expect(clearOfType(far, 1, STORM_CLEAR, 0)).toBe(clearOfType(far, 1, STORM_CLEAR));
    expect(clearOfType(20, 1, STORM_CLEAR, -20)).toBe(clearOfType(20, 1, STORM_CLEAR, 20));
    // A slant lies between the two, and more along the way than the whole distance counts as the whole distance.
    const slant = clearOfType(16, 1, STORM_CLEAR, 16 * Math.SQRT1_2);
    expect(slant).toBeGreaterThan(clearOfType(16, 1, STORM_CLEAR, 16));
    expect(slant).toBeLessThan(clearOfType(16, 1, STORM_CLEAR, 0));
    expect(clearOfType(16, 1, STORM_CLEAR, 99)).toBe(clearOfType(16, 1, STORM_CLEAR, 16));
    // No run named: the flat fall every way.
    expect(clearOfType(9, 1, { fallPx: 18, keep: 0 }, 9)).toBe(clearOfType(9, 1, { fallPx: 18, keep: 0 }));
    // The fragment's text reads the corner's way and the two falls as squares.
    const text = readFileSync(resolve(process.cwd(), 'src/world/land/valleys.ts'), 'utf8');
    expect(text).toMatch(/varying vec2 vWay;/);
    expect(text).toMatch(/along2 \/ \$\{/);
  });
});
