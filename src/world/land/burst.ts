// THE BURST UNDER A CELL (kit/spec/MOTION.md 8.2, storm cells: "the light shows on the slab under it"; approved 09: a
// bright violet burst of fine points on the land under the storm's cell, white at its middle). The soft light is the
// land's picture of its light (./night.ts, `cloudGlows`); this is the grain on it: specks of light lying on the top, by
// the towns' own drawer (./towns.ts, by import: the same body of two triangles a speck, the same text, no new one), in
// the cell's colour. Which speck lies where is a share of two whole numbers (`shareOf`), so every frame is the same
// picture; nothing here reads a clock.
import type { Matrix3, Texture, WebGLRenderer } from 'three';
import type { WorldObject } from '../../core/frame';
import { exposureOf } from '../sky/air';
import { FIELD_FULL_PX_PER_M, MAP_CLOUDS, TOWNS } from './settings';
import { drawTowns, shareOf, type TownSpecks, type TownsDrawn } from './towns';

const TAU = 2 * Math.PI;

/** Where a burst lies on a body: its middle (the body's own x and z, metres) and the body's top at a point of its own, or null where there is no land. */
export interface BurstGround { x: number; z: number; top(x: number, z: number): number | null; /** The share of the specks kept at a point of the body's own, 0 to 1 (the rain's dust on its light's streaks, ./night.ts `sprayDust`); all where none is given. */ there?(x: number, z: number): number; /** With `there`: how many times the count of specks may be tried until the count is kept (none: 1). */ tries?: number }

/**
 * A burst's numbers, as wide as any burst's may be: the cell's own (`MAP_CLOUDS.cell.burst`), and the rain's field that
 * lies through the same maker (`GRAIN` of src/world/weather/settings.ts, its grain and its band).
 */
export interface BurstSet { readonly specks: number; readonly reachShare: number; readonly deepShare: number; readonly gather: number; readonly sizeM: readonly [number, number]; readonly least: number; readonly fall: number; readonly cores: readonly (readonly [number, number])[]; readonly light: readonly [number, number, number]; readonly gain: number; readonly soft: number; readonly core: readonly [number, number]; readonly leastPx: number; readonly liftM: number; readonly sideShare: number; readonly nearShare: number; /** 1: a speck held to the least size gives only the light of its own size (./towns.ts). */ readonly fade?: number }

/**
 * The specks of a burst under a body `widthM` wide: thick at the middle and thinning to the reach, each a little square,
 * the brightest at the middle; then the few wide soft ones at the middle that make it white. Five numbers a speck, as
 * the towns' (x, y, z, half side, share of the brightest). With no ground: about its own middle on the flat (y 0). On a
 * ground: about the ground's middle, each speck on the top at its own point and `liftM` over it, and none where there
 * is no land (a storm's light lies on the land, not on the sea beside it).
 */
export function burstSpecks(widthM: number, set: BurstSet = MAP_CLOUDS.cell.burst, ground: BurstGround | null = null): TownSpecks {
  const specks: number[] = [], reachM = set.reachShare * widthM;
  const lay = (dx: number, dz: number, half: number, share: number): void => {
    if (!ground) { specks.push(dx, 0, dz, half, share); return; }
    const top = ground.top(ground.x + dx, ground.z + dz);
    if (top !== null) specks.push(ground.x + dx, top + set.liftM, ground.z + dz, half, share);
  };
  // On a ground that keeps a share (`there`) the count is still the set's: more are tried (`tries` times the count at the most) until that many are kept.
  const tried = ground?.there ? Math.round(set.specks * Math.max(1, ground.tries ?? 1)) : set.specks;
  for (let i = 0, kept = 0; i < tried && kept < set.specks; i++) {
    const turn = shareOf(i, 11) * TAU, far = Math.pow(shareOf(i, 23), set.gather);
    const half = set.sizeM[0] + (set.sizeM[1] - set.sizeM[0]) * Math.pow(shareOf(i, 37), 2);
    const dx = Math.cos(turn) * far * reachM, dz = Math.sin(turn) * far * reachM * set.deepShare;
    if (ground?.there && shareOf(i, 53) >= ground.there(ground.x + dx, ground.z + dz)) continue;
    kept += 1;
    lay(dx, dz, half, (set.least + (1 - set.least) * shareOf(i, 41)) * (1 - set.fall * far));
  }
  for (const core of set.cores) lay(0, 0, core[0] * widthM, core[1]);
  return { towns: [0], specks: new Float32Array(specks), townOf: new Uint16Array(specks.length / 5) };
}

/**
 * Where a cell's burst lies on the stage's ground and how wide the cell is: its place moved by the setting's shares of
 * its width, to the side and toward the eye (the picture's burst lies by the cell's town, not under its middle).
 */
export function burstPlace(cell: WorldObject, set: BurstSet = MAP_CLOUDS.cell.burst): { x: number; z: number; widthM: number } {
  const widthM = cell.box[0] * cell.at.scale[0];
  return { x: cell.at.position[0] + set.sideShare * widthM, z: cell.at.position[2] + set.nearShare * widthM, widthM };
}

/**
 * THE FIELD'S SEAT (fault row 495, Dec 12, 2026: the film's pin on the Map's hour step differed from a fresh page, since the
 * rain's field lay as it had lain on the frames drawn before). A field is too many specks to be laid anew in every frame
 * of a move, so it is LAID at a seat: its width on a ladder of `widthStep` and its place on a lattice of `placeShare` of that
 * width; and it is DRAWN at its own place and width by a matrix (`seatLay`). Which seat is a function of the place and
 * width alone: the same frame is the same picture whatever was drawn before it, and a move lays the field again a few
 * times and not every frame. `scale`: the body's width over the seat's.
 * THE STEP (the lead's ruling D870 of Dec 12, 2026): at 5 percent an hour's step laid the field 16 times in its 34 frames, a
 * lay about a frame's time on a slowed phone layout; at 10 percent it was laid 5 times, and the dust stands at most a
 * twentieth of the seat's width, each way, from the ground it was laid on.
 */
export const FIELD_SEAT = { widthStep: 1.1, placeShare: 0.1 } as const;
export function fieldSeat(x: number, z: number, widthM: number, set: { widthStep: number; placeShare: number } = FIELD_SEAT): { x: number; z: number; widthM: number; scale: number } {
  if (!(widthM > 0) || !(set.widthStep > 1) || !(set.placeShare > 0)) return { x, z, widthM, scale: 1 };
  const wide = Math.pow(set.widthStep, Math.round(Math.log(widthM) / Math.log(set.widthStep))), cell = wide * set.placeShare;
  return { x: Math.round(x / cell) * cell, z: Math.round(z / cell) * cell, widthM: wide, scale: widthM / wide };
}

/**
 * The matrix that carries a field laid about (`fromX`, `fromZ`) to (`toX`, `toZ`), `scale` times as wide and as deep about
 * its middle, its heights as laid; 16 numbers by columns, as a Matrix4 holds them. The specks' own size is the drawer's, in
 * the eye's space, and is not scaled.
 */
export function seatLay(fromX: number, fromZ: number, toX: number, toZ: number, scale: number): number[] {
  return [scale, 0, 0, 0, 0, 1, 0, 0, 0, 0, scale, 0, toX - scale * fromX, 0, toZ - scale * fromZ, 1];
}

/**
 * How far a burst's light shows under a sun `sunDeg` high. Its light is fitted where the sun stands `fitSunDeg` high
 * (the Map's own hour), and the exposure rises as the sun goes down (the sky's `exposureOf`), so the share falls by as
 * much: after the exposure the grain reads as it was fitted, by night as by day, `most` times at the most. No sun
 * handed: 1.
 */
export function burstHour(sunDeg: number | undefined, set: typeof MAP_CLOUDS.hour = MAP_CLOUDS.hour): number {
  return sunDeg === undefined ? 1 : Math.min(set.most, exposureOf(set.fitSunDeg) / exposureOf(sunDeg));
}

/** The towns' drawer's numbers for a burst: the towns' own, in the cell's light, lit by day as by night (a storm's light is its own, METHOD line 73); `keep`: its cores, the last specks laid, which a thinned field keeps (./towns.ts). */
export function burstLook(set: BurstSet = MAP_CLOUDS.cell.burst): typeof TOWNS {
  return { ...TOWNS, light: set.light, gain: set.gain, soft: set.soft, core: set.core, lit: [3, 2], leastPx: set.leastPx, fullPxPerM: FIELD_FULL_PX_PER_M, keep: set.cores.length, fade: set.fade ?? 0 } as unknown as typeof TOWNS;
}

/**
 * A burst's drawer for a body `widthM` wide, on a ground where one is given: the towns' own, over the same picture of
 * the light and the same matrix. Its buffers hold every speck a burst can have, so a cell that moves or changes its
 * width has its own burst laid again (`fill` with `burstSpecks`) and none made.
 */
export function drawBurst(renderer: WebGLRenderer | null, widthM: number, light: Texture, uv: Matrix3, ground: BurstGround | null = null, set: BurstSet = MAP_CLOUDS.cell.burst): TownsDrawn {
  return drawTowns(renderer, burstSpecks(widthM, set, ground), light, uv, burstLook(set), set.specks + set.cores.length);
}
