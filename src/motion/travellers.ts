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

export interface CarriedPair { traveller: string; one: string; other: string }
export interface ChosenPair extends CarriedPair { holder: string; key: string }
export interface LiftedThing { traveller: string; id: string; key: string }
export interface SeaThing { traveller: string; id: string; beneath: string | null }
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
  // LAB (the stage seat's cell, Dec 14, 2026; lands nowhere without the keeper's yes). 9.4, Now to Tonight: "The showcase sculpture
  // draws back and becomes the first hour sculpture."
  { traveller: 'showcase-to-first-hour', one: 'now.sculpture', other: 'tonight.hour.0' },
];
/**
 * LAB (the stage seat's cell, Dec 14, 2026; lands nowhere without the keeper's yes). 9.4, Now to Tonight: "The hour sculptures
 * (from the ring on iPad and iPhone ...) travel to their places above the ribbon". A pair carried whose two ends are told by a
 * value and not by their number: the ring's hour and Tonight's hour that read the same hour of the list (`key`) are one.
 * A ring hour Tonight does not show leaves with the old screen's rest; an hour of Tonight past the ring's last arrives by `form`.
 * MEASURED on main 4ea4271f6, a phone 320 wide, every frame drawn: with no pair the stage is empty at frame 120 of 240.
 * On its way the thing wears the part and the values of `other` (so the ring's tube goes by the hours that stay the ring's), its
 * name the old screen's until the words change hands. `spanOne`: the share of its own box `other`'s part draws it by where `one`'s
 * part draws it by the whole (a copy of the small things' TONIGHT_HOURS_SHARE, held equal by tests/stage-tonight-edge.test.ts), so
 * its drawn width eases from the one rest to the other.
 */
/**
 * LAB (the stage seat's cell). The pairs of `CARRIED`, by their traveller, whose two ends are two parts that are not alike (a large
 * sculpture and a small icon): 9.4, "The showcase sculpture draws back and becomes the first hour sculpture." It goes most of its
 * way as the old part, whole glass, drawing back to the new one's size; late on its way, small, it changes hands under vapour with
 * BOTH bodies in the one travelling box (as a seen pair of kinds does, `KIND_BODIES`): the old glass clouds over, the old vapour
 * thins while the new one gathers, the new glass clears. `at`: the middle of the change, a share of the way; `over`: from the
 * first clouding to the middle, and from the middle to whole glass; `cross`: the share of `over`, each side of the middle, in
 * which the two vapours stand together. `spanOther`: the share of its own box `other`'s part draws it by where `one`'s draws it
 * by the whole (the small things' TONIGHT_HOURS_SHARE), so the drawn width eases from the one rest to the other.
 * MEASURED on d042aeafb, a phone 320 wide: changed where the words change hands, the showcase was cut to the first hour's icon in
 * one frame; on 9e6308aae, changed under vapour at the half of its way while still large, a tan cloud was cut to a dark icon between
 * frames 119 and 120 (842 px changed by more than 24 of 255 in the stage's rows, beside about 300 on the frames round it).
 * START values, by no picture.
 * `riseOne`: `one`'s body ends its way this share of `other`'s box height above `other`'s place. The large sculpture's vapour
 * stands low in its glass and the small icon's cloud stands high in its box, over its drops; with no rise the two vapours stood
 * as two things, one under the other (MEASURED on 4e94678a0, a phone 320 wide, frames 86 to 96: the old tan vapour's middle about
 * 12 px under the new cloud's; at 0.25, on aab572f16, about 5 px under still). The body goes whole and rigid to that place; it is not
 * seen at its way's end. Tried at 0.25 and 0.4 (aab572f16, f8ac9b176), the vapours stood in one place,
 * but where the large body lies over the small cloud the small cloud is not drawn through it: a sky-coloured hollow in the cloud on
 * frames 94 to 98, closing whole at 100. That hollow is the world seat's to cure (the leaving body's depth write, its lab
 * agent/world-leaving-depth-lab 8b49247b, by the lead's word of 6:44 PM and 7:06 PM); a trial that set the old body behind the new
 * one (`behindOne`, bf1e3bf3a) was a dodge and is taken out. The rise stands at 0.4 only beside the world's lab.
 * `risesFor`: the parts of `one` that take the rise: the family's cloud alone. A crescent, a sun, a moon or a star stands in the middle
 * of its box at both ends, so it ends on `other`'s own seat and the hand is one body in one place (asked by the small things' seat
 * with the lead's word D1898, Dec 14, 2026: on clear night the showcase's crescent ended one rise above the first hour's crescent).
 * `endsFor`: the parts of `one` that end their way at a size and a place of their own, so that the body stands on `other`'s drawn middle
 * at `other`'s drawn size where the two change hands. `span`: in place of `spanOther` for the old body's end; `rise` and `aside`: shares
 * of `other`'s box height and width, up and to the right, in place of `riseOne`. The showcase's crescent is drawn larger in its box
 * and lower left of its middle than the first hour's crescent: MEASURED on d0e855932, a phone 320 wide, clear night, both bodies whole
 * (a scratch build that handed over on one frame), the old one stood 35 px tall and 33 wide at frame 90 with its middle at x 81.0,
 * y 385.9, the hour's 31 tall and 29 wide at frame 91 at x 83.9, y 382.0. Tried at span 0.55, rise 0.12, aside 0.07: 30 tall, 27 wide
 * at x 84.8, y 380.9 (the body drifts 0.9 px left and 0.4 px down a frame). START values 0.57, 0.1 and 0.07 by those measures and no
 * picture. Asked by the small things' seat (Dec 14, 2026, 10:12 PM: the hour's size is held at rest, so the showcase ends on it). The
 * tilt (131 against 119 degrees) and the colour are the parts' own drawing and are not set here.
 * `glassUntil`: where `one`'s glass is wholly clouded over, in shares of `over` from the middle; its clouding begins at the first
 * clouding (-1) and runs straight to here. At `-cross` the glass is gone before its vapour begins to thin, the letter of the
 * kit's `unform` (kit/spec/MOTION.md 9.1: "Beat 1: the glass clouds over into vapour. Beat 2: the vapour thins away."): MEASURED
 * on 2665ed904, a phone 320 wide, the glass was whole at frame 76 and gone from 84 while the vapour stood until 100, and the eye
 * read a bare lump of vapour at 84. At `cross` (the lead's ruling D1897, Dec 14, 2026: one joined schedule, the body thins as one
 * thing) the glass begins to cloud first and is gone on the frame its vapour is, so no frame shows the vapour without its glass.
 * That joined form was built and drawn at 0.5 (8a12fe4ca, a phone 320 wide: glass 0.82, 0.63, 0.45, 0.28, 0.13 at frames 80 to 96 beside
 * vapour 1, 0.94, 0.67, 0.42, 0.19). It stands here at `-cross` again, the kit's letter: D1897 itself says that where a line of the kit
 * sets the leaving body's schedule otherwise the kit rules, and both 9.1 and the kind to kind row ("Beat 1: ... the old glass clouds
 * over into vapour. Beat 2: the same vapour moves into the new outline.") set the glass before the vapour. The joined form is this one
 * number at `cross`, for the lead's ruling.
 */
export interface VapourPair { traveller: string; at: number; over: number; cross: number; spanOther: number; riseOne: number; risesFor: readonly string[]; endsFor: Readonly<Record<string, { span: number; rise: number; aside: number }>>; glassUntil: number; /** LAB cell (the vapour carries the size): the way by which `one`'s glass is wholly clouded over, clouding from the way's start with its box held at its own size; from there its vapour alone draws back to `other`'s drawn size, so no glass changes size on either end (kit/spec/MOTION.md 2.3, line 257). Null: the glass clouds late, by `glassUntil`. */ glassBy: number | null }
export const CARRIED_UNDER_VAPOUR: readonly VapourPair[] = [
  { traveller: 'showcase-to-first-hour', at: 0.85, over: 0.15, cross: 0.5, spanOther: 0.65, riseOne: 0.4, risesFor: ['glass'], endsFor: { 'clear-night-crescent': { span: 0.57, rise: 0.1, aside: 0.07 } }, glassUntil: -0.5, glassBy: 0.15 },
];
/**
 * LAB: the way of a traveller of `CARRIED_UNDER_VAPOUR` at which its old body's vapour begins to thin (`at - over * cross`; with
 * `glassUntil` at `-cross` the glass is clouded over there). Null: the traveller changes no hands under vapour. Read by the bow's leaving
 * (src/motion/events.ts, `bowShootAt`), so that no bow stands once its cloud is vapour.
 */
export function cloudedOverWay(traveller: string): number | null {
  const law = CARRIED_UNDER_VAPOUR.find((one) => one.traveller === traveller);
  return law ? law.at - law.over * law.cross : null;
}
/**
 * `placeGiver` (LAB, the first frame's step, MEASURED Dec 14, 2026 on 320x640: 2,794 px changed from frame 0 to 1 where main changes 453): the
 * `one` end's part may read its place from all its things together (the ring's middle is the mean of its hours' places, the small things'
 * drawer). So while a pair travels in the other's part, the `one` end stays staged in its own part at its rest place with nothing of it
 * standing (glass 0, vapour 0, opacity 0), under its own id behind this word. Nothing of it is drawn; it only gives its place.
 */
export interface ValuePair extends CarriedPair { key: string; spanOne: number; placeGiver?: string; /** The value each traveller of the pair bears on its way, for its drawer: 1 at the `one` end, 0 at the other, by the traveller's own ease (asked by the small things' seat, Dec 14, 2026, 4:36 PM MT). */ shareKey?: string }
export const CARRIED_BY_VALUE: readonly ValuePair[] = [
  { traveller: 'hour-sculptures', one: 'now.ring.hour.#', other: 'tonight.hour.#', key: 'k', spanOne: 0.65, placeGiver: 'place.', shareKey: 'ring' },
];
/**
 * 9.4, Now to This week: "their pillars rise out of the sea beneath them as rigid wholes. The plates sink under the water."
 * 9.4, Now to Map: "The slab rises out of the sea as a rigid whole."
 */
export const OF_THE_SEA: readonly SeaThing[] = [
  { traveller: 'pillars-rise', id: 'week.pillar.#', beneath: 'now.plate.#' },
  { traveller: 'plates-sink', id: 'now.plate.#', beneath: null },
  { traveller: 'slab-rises', id: 'map.slab', beneath: null },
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
