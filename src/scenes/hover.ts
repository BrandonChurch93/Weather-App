// `hover`, carried ONCE, at the stage's seat (kit/spec/MOTION.md 2.4, line 261: "The whole sculpture rises and sinks 1% of its
// height", one cycle a loop; the lead's ruling of Dec 8, 2026, 4:18 PM MT, point 1). The stage moves the PLACE of a kind's own hero
// parts on Now, so every reader of `at.position` rides the rise and no drawer writes it again. What it does not move:
//   - the world's own parts (`WORLD_ID_START`), the hour ring, the plates and their icons (`HOVER_NOT_PARTS`: the icons' wave is
//     the family's own, MOTION 7.2);
//   - a part that keeps its own lines for it (`HOVER_OWN_PARTS`: the world's cloud, src/world/pipeline.ts): nothing is moved twice.
//     What the world draws in that cloud's own frame (the snow cap, the spiral, the bolt's heart) does not read its place;
//   - a part that is still a stand-in: it bobs in its own drawer until it is built.
// ONE PIECE, ONE RISE (MOTION 2.4, line 257: glass is rigid and moves only as a whole): the hero parts of one start in the loop
// (the value `phase` each kind writes on its parts, in loops) are one piece and rise as one: by 1% of the sculpture's own height
// where the sculpture is of the piece, else by 1% of the piece's tallest part. Sunny's rays, ball and core are one sun.
// A piece the kit sets apart (line 264; `HOVER_QUARTER` and its neighbours, ./settings.ts) has its own start,
// and may take a share of the rise (the value `riseShare`).
// The TURN is not written here (the same ruling, (g)): three drawers read `at.rotation` today and would turn unasked.

import type { WorldObject } from '../core/frame';
import { loopPhase } from '../motion/clock';
import { MOTION } from '../world/shared/motion';
import { PART_COLOURS } from '../world/standin/settings';
import { SCULPTURE_ID } from './plates';
import { HOVER_ID_START, HOVER_NOT_PARTS, HOVER_OWN_PARTS, HOVER_START } from './settings';

export { HOVER_OWN_PARTS, HOVER_START };

const TURN = 2 * Math.PI;

/** A kind's own hero part on Now: staged under Now's ids, and not the ring, a plate or an icon. */
const hero = (object: WorldObject): boolean => object.id.startsWith(HOVER_ID_START) && !HOVER_NOT_PARTS.includes(object.part);

/**
 * True for an object the stage's rise moves. A part that is still a stand-in gets none until it is built (the lead's ruling of
 * Dec 8, 2026, 4:53 PM MT: it bobs already, in its own drawer): a stand-in is a part named in that drawer's table of colours, which
 * a part leaves when it is built.
 */
export const hovers = (object: WorldObject): boolean => hero(object) && !HOVER_OWN_PARTS.includes(object.part) && !(object.part in PART_COLOURS);

/** Where in the loop a part's rise starts, in loops: the kind's own word on the part. */
const startOf = (object: WorldObject): number => (typeof object.values.phase === 'number' ? object.values.phase : 0);

/** The rise of each object the stage moves, in metres, by the object's id, at a share of the loop. */
function rises(objects: readonly WorldObject[], loop: number): Map<string, number> {
  const heroes = objects.filter(hero);
  const out = new Map<string, number>();
  const tall = (one: WorldObject): number => one.box[1] * one.at.scale[1];
  for (const one of heroes) {
    if (!hovers(one)) continue;
    const start = startOf(one);
    const piece = heroes.filter((other) => startOf(other) === start);
    const sculpture = piece.find((other) => other.id === SCULPTURE_ID);
    const share = typeof one.values.riseShare === 'number' ? one.values.riseShare : 1;
    out.set(one.id, MOTION.hoverShare * share * (sculpture ? tall(sculpture) : Math.max(...piece.map(tall))) * Math.sin(TURN * (loop + HOVER_START + start)));
  }
  return out;
}

const lifted = (objects: readonly WorldObject[], by: Map<string, number>, sign: number): WorldObject[] =>
  objects.map((one) => {
    const rise = by.get(one.id);
    if (rise === undefined) return one;
    const [x, y, z] = one.at.position;
    return { ...one, at: { ...one.at, position: [x, y + sign * rise, z] } };
  });

/** The staged objects with the heroes' rise at this instant of the motion. */
export function withHover(objects: readonly WorldObject[], motionBars: number): WorldObject[] {
  return lifted(objects, rises(objects, loopPhase(motionBars)), 1);
}

/**
 * THE REST SEAT: a frame's objects with the rise taken off, for a reader that measures a box (the same ruling, (f)). The rise is
 * read from the boxes and the starts, which the rise does not change, so it comes off to the last figure.
 */
export function hoverRest(objects: readonly WorldObject[], motionBars: number): WorldObject[] {
  return lifted(objects, rises(objects, loopPhase(motionBars)), -1);
}
