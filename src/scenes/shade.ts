// The stage's word on the soft shade (kit/spec/SCREENS.md 8, the second of the three means; the lead's ruling of 4:20 AM MT,
// Dec 6, 2026): `WorldFrame.shade` of a staged frame. The field itself is `src/world/shared/shade.ts`; this file says only where
// the blocks and the keep-out are, how wide the fall-off is, and how deep the shade is at this frame's kind and hour.
//
// Deep where a kind is bright behind type (`look.shade.kinds`) and the sun is up, and where a kind is bright behind type by night
// (`look.shade.nightKinds`: the northern lights' curtains; the lead's ruling of 7:44 AM MT, Dec 8, 2026) and the sun is down; 0 in
// every other kind and hour. Type wins
// over the ring and the plates: neither is a keep-out. The sculpture wins over type: its seen box is the one keep-out.

import type { FrameRect, WorldCamera, WorldFormat, WorldObject, WorldShade, WorldShadeBlock } from '../core/frame';
import { sunPosition } from '../data/astro';
import { DAY_SUN_ALTITUDE_DEG } from '../data/astro/settings';
import type { SceneInput } from './contract';
import { corners, seenBy } from './closeup';
import { SCULPTURE_ID } from './plates';
import { SHADE_CROSS_FROM } from '../world/shared/shade';
import { SHADE_LONE_FROM } from '../world/sky/constants';

/** The rows of `look.shade` in the config. */
interface ShadeRows {
  /** The fall-off's width, a share of the frame's short side. */
  fallShare: number;
  /** The kinds that are bright behind type (SCREENS 8 names the seven). */
  kinds: readonly string[];
  /** The kinds that are bright behind type by night: they carry the day's depth where the sun is down. */
  nightKinds: readonly string[];
  /** The field inside a block at full day in one of those kinds, 0 to 1. */
  depthMost: number;
  /** How many degrees over the day's line the sun's centre stands where the shade is whole. */
  wholeSunDeg: number;
}

/** The rows, read once per frame and refused by name where one is missing or of the wrong sort. */
function shadeRows(config: SceneInput['config']): ShadeRows {
  const rows = (config.look as { shade?: Partial<ShadeRows> }).shade;
  const share = rows?.fallShare, kinds = rows?.kinds, most = rows?.depthMost, whole = rows?.wholeSunDeg;
  if (typeof share !== 'number' || !(share >= 0)) throw new Error('config: look.shade.fallShare must be a number, 0 or more (a share of the short side of the frame).');
  if (!Array.isArray(kinds) || kinds.some((kind) => typeof kind !== 'string')) throw new Error('config: look.shade.kinds must be a list of kind names.');
  if (typeof most !== 'number' || !(most >= 0 && most <= 1)) throw new Error('config: look.shade.depthMost must be a number from 0 to 1.');
  if (typeof whole !== 'number' || !(whole > 0)) throw new Error('config: look.shade.wholeSunDeg must be a number over 0 (degrees over the day\'s line).');
  return { fallShare: share, kinds, nightKinds: rows?.nightKinds ?? [], depthMost: most, wholeSunDeg: whole };
}

/**
 * How much of the day the hour is, 0 to 1, by the sun's height at the place: 0 by night (the sun's centre not over the day's line,
 * `DAY_SUN_ALTITUDE_DEG` of kit/spec/DATA.md 4.2), 1 from `wholeSunDeg` degrees over that line (`look.shade.wholeSunDeg`), and level
 * at both ends between, so the shade comes with the morning and does not start at one frame.
 */
export function shadeDayShare(worldMs: number, place: SceneInput['place'], wholeSunDeg: number): number {
  const over = sunPosition(worldMs, place).altitudeTrueDeg - DAY_SUN_ALTITUDE_DEG;
  const t = Math.min(Math.max(over / wholeSunDeg, 0), 1);
  return t * t * (3 - 2 * t);
}

/**
 * The shade's depth for a kind at an instant: `look.shade.depthMost` by day in a kind bright by day and by night in a kind bright
 * by night, 0 in every other kind and hour. The night's share is what the day's leaves. A kind is the day's or the night's, not
 * both: the build's validator refuses a kind named in both lists, so this reader does not ask again.
 */
export function shadeDepth(input: Pick<SceneInput, 'config' | 'worldMs' | 'place'>, kind: string | null): number {
  const rows = shadeRows(input.config);
  const night = rows.nightKinds.includes(kind!);
  if (!night && !rows.kinds.includes(kind!)) return 0;
  const share = shadeDayShare(input.worldMs, input.place, rows.wholeSunDeg);
  return rows.depthMost * (night ? 1 - share : share);
}

/** The sculpture's seen box on the frame, CSS px, or none where the frame stages none or a corner of it stands behind the camera. */
export function shadeKeep(camera: WorldCamera, format: WorldFormat, objects: readonly WorldObject[]): FrameRect[] {
  const sculpture = objects.find((object) => object.id === SCULPTURE_ID);
  if (!sculpture) return [];
  const seen = corners(sculpture.at, sculpture.box).map((point) => seenBy(camera, format, point));
  if (seen.some((point) => !(point.depth > 0))) return [];
  const x0 = Math.min(...seen.map((p) => p.x)), x1 = Math.max(...seen.map((p) => p.x));
  const y0 = Math.min(...seen.map((p) => p.y)), y1 = Math.max(...seen.map((p) => p.y));
  return [{ x: x0, y: y0, width: x1 - x0, height: y1 - y0 }];
}

/**
 * How much of the sculpture is here, 0 to 1 (`WorldShade.keepShare`): its arrival's share where it forms, one less it where it
 * unforms, its opacity in a fade; 1 where it stands whole, changes under vapour (one object, kind to kind) or the frame stages
 * none. A leaving sculpture is off the frame's list from the instant its way is done, and its box with it: by this share the
 * field has already crossed to its form with no box (kit/FAULTS.md rows 538 and 539: the box went at one frame, Now to This
 * Week, frames 119 to 120).
 * `lone` says the sculpture stands at one end of the move only (kit/FAULTS.md row 610). Then a sculpture under vapour is one of
 * two makes of one thing (src/motion/stageMove.ts, `makes`: Now's sculpture and the weather in a dome of Places) and leaves the
 * list where the move's words change hands, at its half, or joins it there: it is here by how far the move is from its half, as
 * an unforming one is by its way. MEASURED on b24ac9ba at iPad, Now to Places under rain, frames 120 to 121: 252,902 px moved
 * over 8 levels in that one frame, 15,627 with this line as a lab (the way back, frames 119 to 120: 252,305 and 15,475).
 * There the cross begins later (SHADE_LONE_FROM for the shared SHADE_CROSS_FROM): the share is laid out so that the field,
 * which begins its cross at SHADE_CROSS_FROM gone, begins it when the sculpture is SHADE_LONE_FROM gone.
 * A lone sculpture that changes hands under thinning vapour (src/motion/stageMove.ts, a carried pair: its vapour falls from 1 to 0
 * and it is off the list the frame it is 0) may leave the list before the move's half, with the cross only begun, and its box would
 * go whole in one frame (the world seat's line and measures, the lead's ruling D1887 (a), Dec 14, 2026). Where its vapour is under
 * 1 the share is no more than the cross's own span times that vapour: the field crosses as the vapour thins (`shadeGone` is then
 * the smooth step of one less the vapour) and is whole by the frame the body is gone. A vapour of 1 reads as it did.
 */
export function shadeKeepShare(objects: readonly WorldObject[], lone = false): number {
  const arrival = objects.find((object) => object.id === SCULPTURE_ID)?.arrival;
  if (!arrival) return 1;
  const here = arrival.way === 'form' ? arrival.share : arrival.way === 'unform' ? 1 - arrival.share : arrival.way === 'fade' ? arrival.opacity : arrival.way === 'cloud' && lone ? Math.min(loneShare(Math.abs(2 * arrival.share - 1)), arrival.vapour < 1 ? (1 - SHADE_CROSS_FROM) * arrival.vapour : 1) : 1;
  return Math.min(Math.max(here, 0), 1);
}
/** A lone sculpture's share as the field reads it: 1 less SHADE_CROSS_FROM when it is SHADE_LONE_FROM gone, straight to both ends. */
function loneShare(here: number): number {
  const gone = 1 - here;
  return 1 - (gone <= SHADE_LONE_FROM ? (gone * SHADE_CROSS_FROM) / SHADE_LONE_FROM : SHADE_CROSS_FROM + ((gone - SHADE_LONE_FROM) / (1 - SHADE_LONE_FROM)) * (1 - SHADE_CROSS_FROM));
}
/** The share as a shade carries it: left out where the sculpture is whole, so a frame at rest is the object it was. */
const kept = (objects: readonly WorldObject[]): { keepShare?: number } => { const share = shadeKeepShare(objects); return share < 1 ? { keepShare: share } : {}; };

/** The shade of a staged frame: the interface's blocks as given, the sculpture's box kept, the fall-off by the frame's short side. */
export function shadeOf(input: SceneInput, kind: string | null, staged: { camera: WorldCamera; objects: readonly WorldObject[] }): WorldShade {
  const rows = shadeRows(input.config);
  return {
    blocks: input.shadeBlocks ?? [],
    keep: shadeKeep(staged.camera, input.format, staged.objects),
    fallPx: rows.fallShare * Math.min(input.format.width, input.format.height),
    depth: shadeDepth(input, kind),
    ...kept(staged.objects),
  };
}

/**
 * The shade of a frame in a move (kit/spec/MOTION.md, D58, R04 and law M11: the start of a move is the left address drawn alone,
 * its end the arrived one, and nothing steps between). `shade` is the arrived state's as staged: its fall-off is the frame's own
 * and its blocks are laid on after (`shadeWithBlocks`). `staged` is the mover's fold of this frame: the keep-out is the sculpture's
 * seen box as it stands at this instant under this instant's camera, so it is the left's on the first frame, the arrived's on the
 * last and goes with the glass between. `depth` is the two ends' depths carried by the mover as any number of a state is.
 * `lone` is true where a state of the move keeps a box and another keeps none (`shadeKeepShare`).
 */
export function shadeInMove(shade: WorldShade | null | undefined, format: WorldFormat, staged: { camera: WorldCamera; objects: readonly WorldObject[] }, depth: number, lone = false): WorldShade | null | undefined {
  if (!shade) return shade;
  const next: WorldShade = { ...shade, keep: shadeKeep(staged.camera, format, staged.objects), depth };
  const share = shadeKeepShare(staged.objects, lone);
  if (share < 1) next.keepShare = share; else delete next.keepShare;
  return next;
}

/**
 * A staged frame's shade with the interface's text blocks laid on it (the lead's order of 5:49 AM MT, Dec 6, 2026). The runtime
 * stages a frame before it asks the interface for its face, so the staged shade carries no block; the face's own list
 * (`Face.shadeBlocks` of src/capture/drawn.ts) is laid on here, where the panels and the icons are laid on the frame. Nothing else of
 * the shade changes: the keep-out, the fall-off and the depth stay the stage's, by the frame's kind and hour. A face that names no
 * list leaves the shade as staged (the same object), and a frame with no shade keeps none.
 */
export function shadeWithBlocks(shade: WorldShade | null | undefined, blocks: readonly WorldShadeBlock[] | null | undefined): WorldShade | null | undefined {
  if (!shade || !blocks) return shade;
  return { ...shade, blocks };
}
