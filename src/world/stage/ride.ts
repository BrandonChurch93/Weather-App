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
// THE CARRY'S DOOR, a first form (the lead's rulings of Dec 11, 2026, 6:00 and 6:41 PM MT; agreed with the land's builder):
// in Map to Storm and back the mover keeps both slabs in the frame with no arrival and says how far the way is
// (`GROUND_CARRIED` of src/motion/travellers.ts). Here that word becomes five numbers on each slab (`GROUND_CARRY`): the
// body drawn `carryGrow` times its rest size about its rest point under the storm's place (`carryFromX`, `carryFromZ`), that
// point put at (`carryX`, `carryZ`). The Storm's laying is the Map's grown `times` about that place, so the Map's slab grows
// by `times` to the power of the way and the Storm's by `times` to the power of the way less 1: their ratio is `times` in
// every frame and the two lie on each other; the point goes straight from its place on the Map to the origin. Where the
// layings are not in yet no number is written and the land draws its bodies at rest.
import { carriedBy, carryInto, type Carried } from '../land/cross';
import type { WorldFrame, WorldObject } from '../../core/frame';
import { OVER_BOX_KEY } from '../../motion/settings';
import { GROUND_CARRIED } from '../../motion/travellers';
import { GROUND_CARRY, SEA_RIDE, STORM_BODY } from './settings';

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

/** The two layings as one ground, for a storm's place (src/scenes/storm/land.ts, `groundCarry`); null while the land's grid is not in. */
export type GroundOf = (latDeg: number, lonDeg: number) => { times: number; map: readonly [number, number]; storm: readonly [number, number] } | null;

/** The slab as the carry hands it to the land's drawer: the five numbers of `GROUND_CARRY` on its values, or itself where the mover says no way (or the ground is not in). */
export function groundCarried(object: WorldObject, ground: GroundOf): WorldObject {
  const way = object.values[GROUND_CARRIED.shareKey], lat = object.values[GROUND_CARRIED.latKey], lon = object.values[GROUND_CARRIED.lonKey];
  if (typeof way !== 'number' || typeof lat !== 'number' || typeof lon !== 'number') return object;
  const one = ground(lat, lon);
  if (!one || !(one.times > 0)) return object;
  const s = unit(way), storm = object.part === GROUND_CARRY.stormPart, from = storm ? one.storm : one.map;
  return {
    ...object,
    values: {
      ...object.values,
      [GROUND_CARRY.growKey]: Math.pow(one.times, storm ? s - 1 : s),
      [GROUND_CARRY.xKey]: one.map[0] + (one.storm[0] - one.map[0]) * s,
      [GROUND_CARRY.zKey]: one.map[1] + (one.storm[1] - one.map[1]) * s,
      [GROUND_CARRY.fromXKey]: from[0],
      [GROUND_CARRY.fromZKey]: from[1],
    },
  };
}

/**
 * The storm's own body on its carried slab (`STORM_BODY`, ./settings.ts): the size it stands at, as a share of its rest's,
 * in place of its slab's growth; null for a body that grows with its slab. The Storm's bodies: `grow`. The Map's cell of
 * the carried storm (its place is the slab's carried place): from 1 toward the width it says, by the way.
 */
export function stormBodyGrow(object: WorldObject, slab: WorldObject): number | null {
  if (slab.part === GROUND_CARRY.stormPart) return STORM_BODY.grow;
  if (object.part !== STORM_BODY.cellPart) return null;
  const [latKey, lonKey] = GROUND_CARRIED.placeKeys;
  if (typeof object.values[latKey] !== 'number' || object.values[latKey] !== slab.values[GROUND_CARRIED.latKey] || object.values[lonKey] !== slab.values[GROUND_CARRIED.lonKey]) return null;
  const wide = object.values[STORM_BODY.wideKey], way = unit(Number(slab.values[GROUND_CARRIED.shareKey]));
  return typeof wide === 'number' && wide > 0 && object.box[0] > 0 ? Math.pow((wide * STORM_BODY.grow) / object.box[0], way) : 1;
}

/**
 * WHAT STANDS ON A CARRIED SLAB RIDES IT. A slab's own page stands its bodies on the slab's ground (the Storm's tower and
 * rod at the cell's point; the Map's clouds over their places), so each object of a carried slab's unit is handed the
 * slab's five numbers as the slab has them in this frame: its drawer lays its body by them and it stays on its ground.
 * READ on the first frames of this door (Dec 11, 2026): the tower stood whole at the stage's origin on a country still
 * falling toward it. One working out a pass: the frame's carried slabs are laid once, then each object is looked up by unit.
 */
export function groundRiders(frame: Pick<WorldFrame, 'objects'>, ground: GroundOf): (object: WorldObject) => WorldObject {
  const keys = [GROUND_CARRY.growKey, GROUND_CARRY.xKey, GROUND_CARRY.zKey, GROUND_CARRY.fromXKey, GROUND_CARRY.fromZKey];
  const slabs = frame.objects.filter((one) => typeof one.values[GROUND_CARRIED.shareKey] === 'number').map((one) => groundCarried(one, ground)).filter((one) => typeof one.values[GROUND_CARRY.growKey] === 'number');
  if (slabs.length === 0) return (object) => object;
  return (object) => {
    if (typeof object.values[GROUND_CARRIED.shareKey] === 'number') return groundCarried(object, ground);
    const slab = slabs.find((one) => one.unit === object.unit);
    if (!slab) return object;
    const own = stormBodyGrow(object, slab);
    return { ...object, values: { ...object.values, ...Object.fromEntries(keys.map((key) => [key, slab.values[key]])), ...(own === null ? {} : { [GROUND_CARRY.growKey]: own }) } };
  };
}

/** A body's sixteen numbers (column-major, as three's `Matrix4.elements`) laid by the five numbers an object rides by; untouched where it rides none. The land's own laying (../land/cross.ts), so the slab and what stands on it go by one sum. */
export function laidOnGround(elements: number[], object: WorldObject | undefined): Carried | null {
  const carried = object ? carriedBy(object) : null;
  if (carried) carryInto(elements, carried);
  return carried;
}

