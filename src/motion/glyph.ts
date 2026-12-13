// The reading's glyph carried from Now to its instrument (kit/spec/MOTION.md, 9.4, "Now to Wind, Humidity, Pressure or
// Sun": "The reading's glyph (`wind`, `drop`, `gauge`, `sunset`) travels to the centre and the instrument arrives round
// it by `form`"; the lead's ruling D256 i 3, Dec 5, 2026). The glyph is an icon box of the interface's face on Now
// (`WorldIcon`, drawn by the canvas where the interface says); in the move it is one object of the move. The moves' table
// gives it beats 1 and 2 to go and beats 3 and 4 to cloud into the instrument (moves.ts). Inside those spans it keeps out
// of the way of what leaves and what arrives (fault row 25, D807 2: it lay over the leaving showcase from beat 1 and over
// the instrument's needle to beat 3): it waits at home while the showcase is still thick, goes to the middle of the
// instrument's hero by `swell` over the last part of beat 2, growing as it arrives, and stands there whole at the half of
// the move, when the showcase is gone and nothing of the instrument has come; then it clouds away by `swell` over the first
// quarter of beat 3, while the instrument's vapour is still thin, so that no glyph stands on the instrument. Going back is the
// same run the other way (9.4): it comes out of the instrument at the end of beat 2 and goes home at the start of beat 3.
// An icon box has one number for how much of it stands (`WorldIcon.phase`): the clouding is that number.
//
// Pure: the runtime (src/capture/drawn.ts) hands in the glyph as Now's face holds it at rest and the point of the frame
// where the instrument's middle is seen, and puts what comes back among the frame's icons.

import type { Vec3, WorldIcon, WorldObject } from '../core/frame';
import type { Share } from './clock';
import { swell } from './ease';
import type { MoveSpec, MoveState } from './moves';

const mix = (a: number, b: number, way: number): number => a + (b - a) * way;

/** The start of the traveller's name in the moves (moves.ts): `glyph:<the glyph's code>`. */
export const GLYPH_TRAVELLER_START = 'glyph:';
/** The traveller by which the glyph clouds into the instrument's vapour (moves.ts). */
export const GLYPH_CLOUDS = 'glyph-clouds';
/** The screen the glyph stands on. */
export const GLYPH_HOME = 'now';
/** The start of the id of an icon of the other side of a move, where the page hands both sides' (src/app/main.tsx). */
export const OTHER_SIDE_START = 'other:';
/** The id the interface gives the reading's glyph on Now (src/ui/, read on the face: `reading:wind:glyph`). */
export const readingGlyphId = (instrument: string): string => `reading:${instrument}:glyph`;

/**
 * How many times its size at home the carried glyph stands at the instrument's middle (fault row 25, D801: at the half of the
 * move the glyph is all that stands, and at its size on Now it was a speck in an empty frame; D807 1: at 4 it stood small and
 * thin). START: no page gives it.
 */
export const GLYPH_GROWS = 8;
/**
 * A home that holds no glyph at rest (iPad's and iPhone's Now: the reading is words alone; the face hands the box with nothing
 * of it standing): the glyph comes out of the words over this share of its way and goes back into them over the same share.
 */
export const GLYPH_COMES_BY = 0.25;
/**
 * The share of its travelling span (the moves' table: beats 1 and 2) the glyph waits at home, so that it reaches the middle only
 * as the last of the showcase leaves (D807 2). 0.75: it goes in the last half beat.
 */
export const GLYPH_WAITS = 0.75;
/**
 * The share of its clouding span (the moves' table: beats 3 and 4) by which the glyph has clouded away whole, so that it is gone
 * while the instrument's vapour is still thin (D807 2). 0.125: a quarter of a beat (at 0.1875 a ghost of it lay over the needle
 * at beat 2.25, seen on the lab's strips of all three layouts).
 */
export const GLYPH_CLOUDED_BY = 0.125;

export interface GlyphCarry {
  /** The instrument's route: `wind`, `humidity`, `pressure`, `sun`. */
  instrument: string;
  /** The glyph's code, as the traveller names it. */
  code: string;
  /** Which end of the move Now is. */
  home: 'from' | 'to';
  /** How far it has gone from its place on Now (0) to the instrument's middle (1). */
  way: Share;
  /** How much of it stands: 1 whole, 0 gone into the instrument's vapour. */
  phase: Share;
}

/** Where the carried glyph stands on this frame of the move; null when the move carries none or does not run. */
export function glyphCarry(move: MoveSpec, state: MoveState): GlyphCarry | null {
  if (!state.running) return null;
  const travel = state.travels.find((one) => one.name.startsWith(GLYPH_TRAVELLER_START));
  const clouds = state.travels.find((one) => one.name === GLYPH_CLOUDS);
  if (!travel || !clouds) return null;
  const forward = move.from === GLYPH_HOME;
  // The plain shares of the two spans, as the run from Now to the instrument counts them.
  const gone = forward ? travel.share : 1 - travel.share;
  const clouded = forward ? clouds.share : 1 - clouds.share;
  return {
    instrument: forward ? move.to : move.from,
    code: travel.name.slice(GLYPH_TRAVELLER_START.length),
    home: forward ? 'from' : 'to',
    way: swell((gone - GLYPH_WAITS) / (1 - GLYPH_WAITS)),
    phase: 1 - swell(clouded / GLYPH_CLOUDED_BY),
  };
}

/**
 * The frame's icons with the carried glyph among them. `home` is the glyph as Now's face holds it at rest; `middle` the
 * point of the frame, CSS px, where the instrument's middle is seen on this frame (null: not in view, the glyph stays
 * home). The glyph keeps its id and grows about its own middle: where the face of the frame holds that id it stands in its place in
 * the list, so the move's first frame is Now's own face, icon for icon; else it is added last.
 */
export function withGlyphCarried(icons: readonly WorldIcon[], home: WorldIcon, middle: { xPx: number; yPx: number } | null, carry: GlyphCarry): WorldIcon[] {
  const HALF = 0.5;
  const centre = { x: home.rect.x + home.rect.width * HALF, y: home.rect.y + home.rect.height * HALF };
  const at = middle ? { x: mix(centre.x, middle.xPx, carry.way), y: mix(centre.y, middle.yPx, carry.way) } : centre;
  // It grows as it arrives, by the square of its way: small while it is near what leaves, at its full size at the middle.
  const grown = middle ? mix(1, GLYPH_GROWS, carry.way * carry.way) : 1;
  const stands = home.phase + (1 - home.phase) * Math.min(1, carry.way / GLYPH_COMES_BY);
  const carried: WorldIcon = { ...home, rect: { x: at.x - home.rect.width * grown * HALF, y: at.y - home.rect.height * grown * HALF, width: home.rect.width * grown, height: home.rect.height * grown }, phase: carry.phase * stands };
  // The page may hand the leaving side's icons beside the arriving side's, their ids begun `other:` (the frame's builder, Dec 5, 2026): the glyph is the move's, so that copy is left out.
  const rest = icons.filter((one) => one.id !== `${OTHER_SIDE_START}${home.id}`);
  return rest.some((one) => one.id === home.id) ? rest.map((one) => (one.id === home.id ? carried : one)) : [...rest, carried];
}

/**
 * The middle of the instrument's hero, in stage space: the middle of the box that holds the instrument screen's own
 * objects (ids that begin with the route's name and a dot, as the stage names them). Null where the staging holds none.
 * Taken in stage space and seen through the camera of each frame, so the glyph stays inside the instrument while the
 * camera goes on to its rest.
 */
export function heroMiddle(objects: readonly WorldObject[], instrument: string): Vec3 | null {
  const HALF = 0.5;
  const own = objects.filter((one) => one.id.startsWith(`${instrument}.`));
  if (own.length === 0) return null;
  const low = [0, 1, 2].map((axis) => Math.min(...own.map((one) => one.at.position[axis] - one.box[axis] * one.at.scale[axis] * HALF)));
  const high = [0, 1, 2].map((axis) => Math.max(...own.map((one) => one.at.position[axis] + one.box[axis] * one.at.scale[axis] * HALF)));
  return [(low[0] + high[0]) * HALF, (low[1] + high[1]) * HALF, (low[2] + high[2]) * HALF];
}
