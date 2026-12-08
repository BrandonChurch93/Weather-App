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
  { traveller: 'pillars-rise', id: 'week.pillar.#', beneath: 'now.plate.#' },
  { traveller: 'plates-sink', id: 'now.plate.#', beneath: null },
  { traveller: 'slab-rises', id: 'map.slab', beneath: null },
];

/** 9.4, Places to Now: "The weather that was inside it is the showcase." The chosen dome's weather and Now's sculpture are one thing. */
export const CHOSEN: readonly ChosenPair[] = [
  { traveller: 'dome-glass-lifts', one: 'places.dome.#.weather', other: 'now.sculpture', holder: 'places.dome.#', key: 'place' },
];
/** 9.4, Places to Now: "The chosen dome's glass lifts off its plate and clears away". */
export const LIFTED: readonly LiftedThing[] = [
  { traveller: 'dome-glass-lifts', id: 'places.dome.#', key: 'place' },
];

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
