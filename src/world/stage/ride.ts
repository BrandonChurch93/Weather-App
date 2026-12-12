// A BODY THAT RIDES THE SEA BY ITS ARRIVAL (the stage's rule; the lead's order of Dec 11, 2026, 2:25 PM MT: every move that
// still cuts in one frame). FOUND, MEASURED on main, Map to Places at the film's rate: frame 67 to 68 changes 23.12 of 255
// where its neighbours change about 3.5. The mover says the land leaves (`arrival.way` `unform`) and the jars arrive
// (`form`), but the land's drawer draws no forming: the land stood whole until the half and was gone.
// THE RULE: the Map's slab goes under the sea and comes out of it as a rigid whole, by the share the mover gives it (9.4's
// own word for the slab: "rises out of the sea as a rigid whole"). It is laid here on the pass's objects (src/world/index.ts,
// where a pass's objects are handed to their drawers), so the land's drawer is not touched and no shader text is new.
// THE SECOND FORM (the lead's fault rows of 5:48 PM MT): the slab starts down by its own top and its highest ground
// (the land's own word on the slab, `OVER_BOX_KEY`) and no more, slow to leave and quick at the end (`SEA_RIDE.ease`; read on
// the frames: by the kit's `settle` only tips stood from frame 60 of 67), so its last peaks go under in the last frames. The
// jars ride no more: they form at their seats by the glass's own forming (src/world/land/domes.ts).
// NOT ridden: a body with no arrival (at rest, and the slab of Now to Map, which the mover already poses under the sea);
// a body the mover fades (opacity under 1: the reduced fade); the slab in a frame that holds the Storm's slab (9.4, Map
// to Storm: "The slab under the cell becomes the Storm page's slab").
import type { WorldFrame, WorldObject } from '../../core/frame';
import { OVER_BOX_KEY } from '../../motion/settings';
import { SEA_RIDE } from './settings';

const unit = (x: number): number => Math.min(1, Math.max(0, x));

/** Whether the rule holds an object in a frame (see the head of this file). */
export function ridesTheSea(object: WorldObject, frame: Pick<WorldFrame, 'objects'>): boolean {
  const arrival = object.arrival;
  if (!arrival || arrival.opacity < 1 || (arrival.way !== 'form' && arrival.way !== 'unform')) return false;
  return object.part === SEA_RIDE.slabPart && !frame.objects.some((one) => one.part === SEA_RIDE.notWithPart);
}

/** How much of a riding body is out of the sea, 0 to 1: the mover's share to the power `SEA_RIDE.ease` (quick out of the sea, slow to its place; leaving, the other way). 1 where the rule does not hold it. */
export function seaShare(object: WorldObject, frame: Pick<WorldFrame, 'objects'>): number {
  if (!ridesTheSea(object, frame)) return 1;
  const share = unit(object.arrival!.way === 'form' ? object.arrival!.share : 1 - object.arrival!.share);
  return Math.pow(share, SEA_RIDE.ease);
}

/** How far down a riding body starts, metres: its box's top, its highest ground over that top (the land's word on it) and `underM`. */
export function seaDepthM(object: WorldObject): number {
  return object.at.position[1] + (object.box[1] * object.at.scale[1]) / 2 + (Number(object.values[OVER_BOX_KEY]) || 0) + SEA_RIDE.underM;
}

/** How far under its place a riding body stands, metres (0 or less). */
export function seaRideM(object: WorldObject, frame: Pick<WorldFrame, 'objects'>): number {
  const out = seaShare(object, frame);
  return out >= 1 ? 0 : -(1 - out) * seaDepthM(object);
}

/** The object as it stands in the frame: lowered by its ride, or itself where it does not ride. */
export function seaRidden(object: WorldObject, frame: Pick<WorldFrame, 'objects'>): WorldObject {
  const down = seaRideM(object, frame);
  if (down === 0) return object;
  return { ...object, at: { ...object.at, position: [object.at.position[0], object.at.position[1] + down, object.at.position[2]] } };
}
