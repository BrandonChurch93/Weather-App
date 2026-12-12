// A BODY THAT RIDES THE SEA BY ITS ARRIVAL (the stage's rule; the lead's order of Dec 11, 2026, 2:25 PM MT: every move that
// still cuts in one frame). FOUND, MEASURED on main, Map to Places at the film's rate: frame 67 to 68 changes 23.12 of 255
// where its neighbours change about 3.5. The mover says the land leaves (`arrival.way` `unform`, share 0.99 at frame 67)
// and the jars arrive (`form`, share 0.01 at frame 68), but the land's and the jars' drawers draw no forming: the land
// stood whole until the half and was gone, the jars were whole from the half's first frame.
// THE RULE: such a body goes under the sea and comes out of it as a rigid whole, by the share the mover gives it (9.4's
// own word for the slab and the pillars: "rises out of the sea as a rigid whole"). It is laid here on the pass's objects
// (src/world/index.ts, where a pass's objects are handed to their drawers), so no drawer is touched and no shader text is new.
//   - the Map's slab, alone: its own top and `SEA_RIDE.underM` more, times `slabDeepShare`;
//   - everything of the Places unit, as one group: the group's highest top and `underM` more, times `groupDeepShare`,
//     so jar, plate and what stands inside keep their places to each other.
//   - everything of the Storm unit the same way (a first form of Map to Storm and back, Dec 11, 2026, 5:45 PM MT): the
//     Map's land sinks and the Storm's slab with its tower comes up out of the same sea. MEASURED before it: frame 67 to 68
//     changes 38.09 of 255 on main (the land whole, then the Storm's slab whole). It is NOT 9.4's move (the camera falling
//     toward the cell, the slab under the cell becoming the Storm page's slab): that is owed.
// NOT ridden: a body with no arrival (at rest, and the slab of Now to Map, which the mover already poses under the sea);
// a body the mover fades or lifts (opacity under 1: the reduced fade, the chosen jar's lift); the slab in a frame that
// holds the Storm's slab (9.4, Map to Storm: "The slab under the cell becomes the Storm page's slab").
import type { WorldFrame, WorldObject } from '../../core/frame';
import { SEA_RIDE } from './settings';

const unit = (x: number): number => Math.min(1, Math.max(0, x));
const top = (object: WorldObject): number => object.at.position[1] + (object.box[1] * object.at.scale[1]) / 2;

/** Whether the rule holds an object in a frame (see the head of this file). */
export function ridesTheSea(object: WorldObject, frame: Pick<WorldFrame, 'objects'>): boolean {
  const arrival = object.arrival;
  if (!arrival || arrival.opacity < 1 || (arrival.way !== 'form' && arrival.way !== 'unform')) return false;
  if (SEA_RIDE.groupUnits.includes(object.unit)) return true;
  return object.part === SEA_RIDE.slabPart && !frame.objects.some((one) => one.part === SEA_RIDE.notWithPart);
}

/** How much of a riding body is out of the sea, 0 to 1: the mover's share, eased at both ends. 1 where the rule does not hold it. */
export function seaShare(object: WorldObject, frame: Pick<WorldFrame, 'objects'>): number {
  if (!ridesTheSea(object, frame)) return 1;
  const share = unit(object.arrival!.way === 'form' ? object.arrival!.share : 1 - object.arrival!.share);
  return share * share * (3 - 2 * share);
}

/**
 * How far down a riding body starts, metres: its group's highest top and `underM`, times the group's `deepShare`. The
 * share is over 1 because a box's top is not the body's: the land's peaks stand over the slab's box (read on the frames:
 * at 1 the Rockies' tops still stood out of the sea at the half), and a jar under the sea is still seen through the
 * water, so the group starts under the frame's foot.
 */
export function seaDepthM(object: WorldObject, frame: Pick<WorldFrame, 'objects'>): number {
  const grouped = SEA_RIDE.groupUnits.includes(object.unit);
  const group = grouped ? frame.objects.filter((one) => one.unit === object.unit) : [object];
  return (Math.max(...group.map(top), 0) + SEA_RIDE.underM) * (grouped ? SEA_RIDE.groupDeepShare : SEA_RIDE.slabDeepShare);
}

/** How far under its place a riding body stands, metres (0 or less): its group's highest top and `underM`, by what is not yet out. */
export function seaRideM(object: WorldObject, frame: Pick<WorldFrame, 'objects'>): number {
  const out = seaShare(object, frame);
  if (out >= 1) return 0;
  return -(1 - out) * seaDepthM(object, frame);
}

/** The object as it stands in the frame: lowered by its ride, or itself where it does not ride. */
export function seaRidden(object: WorldObject, frame: Pick<WorldFrame, 'objects'>): WorldObject {
  const down = seaRideM(object, frame);
  if (down === 0) return object;
  return { ...object, at: { ...object.at, position: [object.at.position[0], object.at.position[1] + down, object.at.position[2]] } };
}
