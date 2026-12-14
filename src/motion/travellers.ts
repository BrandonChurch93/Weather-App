// What travels from the old screen to the new (kit/spec/MOTION.md, 9.4, "Something always travels from the old screen to
// the new"), by the names the stage gives its objects (src/scenes/). The moves of moves.ts name each traveller; this is
// which objects each one is. A `#` in a name stands for the object's number (the day, the hour).
//
// - A pair carried: one thing with two names, one on each screen. It is one object through the move, whole, never
//   unformed and formed again: its pose goes from its place on the old screen to its place on the new by the traveller.
// - A thing of the sea: it rises out of the sea or sinks under it as a rigid whole. Where it is said to stand beneath
//   another thing, it leaves the sea (or goes back to it) at that thing's place on the other screen.
//
// - A pair carried of the place chosen: the same, for the one object of the old screen that stands for the place the new
//   screen is of. Its number is that of the object named `holder` whose value `key` is that place's id.
// - A thing lifted: glass that lifts off what it stands on and clears away, of the place chosen, as above.
//
// Going back runs the same table the other way (9.4, "Going back: the same move run the other way").

import { CROWN_SEEN_OF_PLATE, PLATE_FACE_UNDER_WIDE, PLATE_TOP_UNDER_BOX } from './settings';

export interface CarriedPair { traveller: string; one: string; other: string }
export interface ChosenPair extends CarriedPair { holder: string; key: string }
export interface LiftedThing { traveller: string; id: string; key: string }
export interface SeaThing { traveller: string; id: string; beneath: string | null; /** The share of its own height its drawn top stands under its box's top. With one named it is seen whole while that top stands over the sea and is not drawn from the frame it is under, and it sinks until that top is as far under the sea as it stood over it at rest (none: its box's top, seen all its way, to `underM`). */ topUnder?: number; /** The share of its own width its dished face lies under its drawn top's rim (none: 0): with one named, the top that counts is that face, the last of it seen whole. */ faceUnderWide?: number; /** For a thing that rises beneath another: the least share of that other's width the sea must cut its crown before it is drawn (none: drawn from the frame it is through). */ seenOfBeneath?: number; }
export interface MakePair { one: string; other: string }

/**
 * 9.4, Now to This week: "The seven icons of the platforms row rise".
 * 9.4, Now to Map: "The showcase sculpture is seen smaller and smaller and becomes the map's cloud over the place now on
 * screen." Its two ends are two parts (the kind's sculpture and the Map's cloud), both glass clouds of one width: it goes
 * whole all the way with its glass on, and its part changes where the move's words change hands (stageMove.ts, the pair
 * carried; the lead's ruling of Dec 7, 2026, 12:08 AM MT, on a strip of both hand-overs). Where the Map stages no cloud (a
 * layer that is not the rain's) there is no pair and the sculpture leaves with the old screen's rest.
 */
export const CARRIED: readonly CarriedPair[] = [
  { traveller: 'platform-icons-rise', one: 'now.plate.#.icon', other: 'week.pillar.#.icon' },
  { traveller: 'showcase-to-map-cloud', one: 'now.sculpture', other: 'map.cloud.denver' },
];
/**
 * 9.4, Now to This week: "their pillars rise out of the sea beneath them as rigid wholes. The plates sink under the water."
 * 9.4, Now to Map: "The slab rises out of the sea as a rigid whole."
 */
export const OF_THE_SEA: readonly SeaThing[] = [
  { traveller: 'pillars-rise', id: 'week.pillar.#', beneath: 'now.plate.#', seenOfBeneath: CROWN_SEEN_OF_PLATE }, // LAB ONLY (D1797): never a speck (settings.ts, `CROWN_SEEN_OF_PLATE`)
  { traveller: 'plates-sink', id: 'now.plate.#', beneath: null, topUnder: PLATE_TOP_UNDER_BOX, faceUnderWide: PLATE_FACE_UNDER_WIDE }, // LAB ONLY (D1722): whole and rigid, by place alone (settings.ts, `PLATE_TOP_UNDER_BOX`; moves.ts, `WEEK_PLATES_UNDER_BEAT`)
  { traveller: 'slab-rises', id: 'map.slab', beneath: null },
];
/**
 * WHAT IS HELD OVER THE THING IT LEAVES (kit/FAULTS.md row 580; the lead's D1141, Dec 13, 2026). MEASURED on the frame's own
 * numbers, Now to This Week on iPhone and iPad: the icon and the pillar under it went across from their plate from the lift's
 * first frame, so by the frame the pillar's crown broke the sea (frame 80 of 240) the icon stood three plate radii behind its
 * plate, over bare water. A carried thing named here goes up and down by its traveller as before, but ACROSS (east and toward
 * the eye) it stands at its end named `held` until the thing that rises beneath has its crown at the sea, and goes across in the
 * rest of the traveller's time by the traveller's own word. A thing of the sea that rises beneath another is held the same way
 * with no row here (it stands beneath that thing until its crown is at the sea). Going back is the mirror.
 * Its HEIGHT (LAB ONLY, the lead's D1722 of Dec 14, 2026): up on a line of its own from the lift's first frame, a share of its whole
 * rise (settings.ts, `HELD_OWN_RISE`), until the crown that comes up under it takes it; then the crown's line to rest. It never rides
 * what sinks under it down. `on`: the thing of the sea it stands on at its held end (the stage tells how far over that thing's ride
 * its foot stands, stageMove.ts, `HELD_LIFT`).
 */
export const HELD_ACROSS: readonly { traveller: string; held: string; on: string }[] = [
  { traveller: 'platform-icons-rise', held: 'now.plate.#.icon', on: 'now.plate.#' },
];

/**
 * 9.4, Map to Storm: "The slab under the cell becomes the Storm page's slab." THE CARRY'S DOOR, a first form (the lead's
 * rulings of Dec 11, 2026, 6:00 and 6:41 PM MT; agreed with the land's builder, 6:44 to 6:55 PM MT): the two slabs are one
 * ground in two sizes, so neither unforms or forms. The Map's slab stands with no arrival from the start of the way to
 * `bothTo` of it, the Storm's from `bothFrom` to the end (going back: the mirror), by the traveller `traveller`; outside those
 * shares a slab is not in the frame. Each carries `shareKey` (0 at the Map's rest, 1 at the Storm's) and the storm's place as
 * the Storm's slab says it (`placeKeys` read there, written under `latKey` and `lonKey`). The stage's ride
 * (src/world/stage/ride.ts) turns them into the similarity the land's drawers lay their bodies by.
 * Dec 11, 2026, 10:24 PM MT (the stage's builder's yes to the land's): `bothFrom` 0 and `bothTo` 1, both slabs in the frame
 * all the way; what stands of each is the land's drawers' by the share (src/world/land/cross.ts, `CARRY`). At 0.75 the way,
 * eased, took the country out at bars 0.62 of the move and the Storm's piece stood alone on a dark sea to bars 0.76.
 */
export const GROUND_CARRIED = { traveller: 'slab', map: 'map.slab', storm: 'storm.slab', bothFrom: 0, bothTo: 1, shareKey: 'carryShare', latKey: 'carryLatDeg', lonKey: 'carryLonDeg', placeKeys: ['latDeg', 'lonDeg'] } as const;

/**
 * 9.4, Map to Storm: "the cell grows in the frame; on beat 3 its glass clears into the Storm sculpture's detail." THE CELL
 * HANDED ON, a first form (the stage's builder, Dec 12, 2026, on the lead's order of Dec 11, 2:25 PM MT, and the land's
 * builder's find of Dec 11, 10:55 PM MT; MEASURED on main 23dad846, Desktop: the cell left with the Map's rest by the half
 * and the tower gathered from the half, so frames 104 to 152 of 240 showed the country with neither). The Map's cell of the
 * storm the Storm page is of (part `part`, its place under `placeKeys` the same as the Storm's slab `slab` says) does not
 * leave with the Map's rest: its glass clouds over as the rest's does and its vapour stands whole until the traveller
 * `traveller`, then thins by that traveller's way while the tower's vapour gathers in the same beat; no frame holds neither.
 * Going back the mirror: the cell's vapour gathers by that traveller as the tower's thins. A cell of another storm, and
 * every cell where the Storm's slab tells no such place, leaves and arrives with the rest as before.
 */
export const CELL_HANDED = { traveller: 'cell-glass-clears', part: 'storm-cells', slab: GROUND_CARRIED.storm, placeKeys: GROUND_CARRIED.placeKeys } as const;

/** 9.4, Places to Now: "The weather that was inside it is the showcase." The chosen dome's weather and Now's sculpture are one thing. */
/**
 * 12.8 SP33, two makes of one thing: "In a move that crosses between iPhone and the other two layouts the sculpture clouds
 * over and clears into the other make, as in a change of kind (9.3)." The two words are what the pieces of each make are
 * named by, before a dot and the piece's own name (src/scenes/storm/settings.ts, `SCULPTURE_ID`). The old make stands whole
 * in its own boxes until the move's words change hands and the new make whole in its own from then, under whole vapour, the
 * glass clouding over to that frame and clearing after it, never under `MAKES_GLASS_LEAST`; no box glides from the one make to
 * the other (stageMove.ts, the pair of makes; the lead's ruling of Dec 8, 2026, 2:48 AM MT).
 */
export const MAKES: readonly MakePair[] = [
  { one: 'storm.sculpture', other: 'storm.sculpture.iphone' },
];
/**
 * The least glass a make holds while it clouds over and clears into the other (the lead's ruling of Dec 8, 2026, 9:12 AM MT, on
 * the lab's sheet of four looks at shares 0.40, 0.50 and 0.60): with the glass gone whole the two makes met as flat vapour with
 * no form; held at this least the tower keeps a body with a lit side through the hand-over. An assumption by his eye: no
 * approved picture shows a step of size. IT DEPARTS FROM THE KIT, and is entered among the assumptions (his word of 9:46 AM MT):
 * kit/spec/MOTION.md 12.8 (SP33) says the sculpture "clouds over and clears into the other make, as in a change of kind
 * (9.3)", and 9.3's glass clouds over whole. The tower keeps half its glass through a change of make because its vapour body is
 * not built and the whole clouding read as flat paper; the least falls when the tower's body is built.
 */
export const MAKES_GLASS_LEAST = 0.5;
/**
 * A CHANGE OF KIND WHOSE HERO IS ANOTHER PART (9.3, beat 2: "the vapour moves between the two outlines"; the lead's ruling of Dec 9,
 * 2026, 3:31 AM MT, on the sheet of the mover's cell V7). Where the move names that beat (`beats`), both bodies stand in the one
 * travelling box through it, as vapour: the old body's share runs down to nothing over the first `wasGone` of the beat and the new
 * body's rises to whole over its first `willRest` (frames 60 to 84 and 60 to 112 of a beat of 60 to 120), each by the beat's own
 * time. Before it the tree stood still through the beat and swapped the whole hero in its last frame. `was`, `will`: what the id of
 * the body whose turn it is not ends with. WHAT IT DOES NOT DO is fault 313: the old body does not cloud and thin inside the new
 * one's outline, since the small drawer draws the arriving body over the leaving one.
 * `pairs` (the lead's ruling of Dec 9, 2026, 4:13 AM MT): ONLY a pair of parts whose strip has been seen goes this way, the old part
 * first: the crescent of partly cloudy night to the full moon's ball. Every other change of part keeps the tree's form (the old body
 * holds through the beat and the whole hero is swapped in its last frame) until its own strip is seen: a sun arriving in a cloud's
 * box stood larger than its rest and shrank, and a cloud arriving bit the leaving sun.
 * `turn` (a first form, Dec 11, 2026; src/motion/stageMove.ts): every other change of part goes by turns through that beat, the old body
 * thinning to `least` of itself up to this share of it and the new one gathering from `least` after it, each in its own box, so no frame is empty.
 * `thin`: the share of itself the old body is thinned to by the time its glass has clouded over, and the new one stands at when its glass begins to clear.
 * `stays` (kit/spec/MOTION.md 9.3, Kind to kind: "If both kinds use the same sculpture, the glass stays"): two parts that are one form under two
 * names, the old part first. The glass does not cloud over: it goes whole from its old seat to its new one through the vapour's own beat.
 */
export const KIND_BODIES = { beats: ['vapour-moves', 'new-sculpture-gathers'], pairs: [['partly-cloudy-night-crescent', 'full-moon-sphere']], stays: [['partly-cloudy-night-small-stars', 'full-moon-small-stars']], wasGone: 24 / 60, willRest: 52 / 60, was: '.was', will: '.will', turn: 0.5, least: 0.2, thin: 0.5 } as const;
export const CHOSEN: readonly ChosenPair[] = [
  { traveller: 'dome-glass-lifts', one: 'places.dome.#.weather', other: 'now.sculpture', holder: 'places.dome.#', key: 'place' },
];
/** 9.4, Places to Now: "The chosen dome's glass lifts off its plate and clears away". */
export const LIFTED: readonly LiftedThing[] = [
  { traveller: 'dome-glass-lifts', id: 'places.dome.#', key: 'place' },
];

const PIECE_MARK = '.';
/** The piece's own name where the id is a piece of the make of that word (`MAKES`); null when it is not. */
export function pieceIn(make: string, id: string): string | null {
  const head = make + PIECE_MARK;
  if (!id.startsWith(head)) return null;
  const piece = id.slice(head.length);
  return piece.length > 0 && !piece.includes(PIECE_MARK) ? piece : null;
}
/** The id of that piece in the make of that word. */
export function pieceOf(make: string, piece: string): string {
  return make + PIECE_MARK + piece;
}

const NUMBER_MARK = '#';
/** The number an id carries where the name has its mark; null when the id is not of that name. */
export function numberIn(name: string, id: string): string | null {
  const at = name.indexOf(NUMBER_MARK);
  if (at < 0) return name === id ? '' : null;
  const head = name.slice(0, at);
  const tail = name.slice(at + NUMBER_MARK.length);
  if (!id.startsWith(head) || !id.endsWith(tail) || id.length <= head.length + tail.length) return null;
  const number = id.slice(head.length, id.length - tail.length);
  return /^\d+$/.test(number) ? number : null;
}
/** The id of that name with that number. */
export function idOf(name: string, number: string): string {
  return name.replace(NUMBER_MARK, number);
}
