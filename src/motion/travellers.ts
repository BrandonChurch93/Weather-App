// What travels from the old screen to the new (kit/spec/MOTION.md, 9.4, "Something always travels from the old screen to
// the new"), by the names the stage gives its objects (src/scenes/). The moves of moves.ts name each traveller; this is
// which objects each one is. A `#` in a name stands for the object's number (the day, the hour).
//
// - A pair carried: one thing with two names, one on each screen. It is one object through the move, whole, never
//   unformed and formed again: its pose goes from its place on the old screen to its place on the new by the traveller.
// - A thing of the sea: it rises out of the sea or sinks under it as a rigid whole. Where it is said to stand beneath
//   another thing, it leaves the sea (or goes back to it) at that thing's place on the other screen.
//
// Going back runs the same table the other way (9.4, "Going back: the same move run the other way").

export interface CarriedPair { traveller: string; one: string; other: string }
export interface SeaThing { traveller: string; id: string; beneath: string | null }

/** 9.4, Now to This week: "The seven icons of the platforms row rise". */
export const CARRIED: readonly CarriedPair[] = [
  { traveller: 'platform-icons-rise', one: 'now.plate.#.icon', other: 'week.pillar.#.icon' },
];
/** 9.4, Now to This week: "their pillars rise out of the sea beneath them as rigid wholes. The plates sink under the water." */
export const OF_THE_SEA: readonly SeaThing[] = [
  { traveller: 'pillars-rise', id: 'week.pillar.#', beneath: 'now.plate.#' },
  { traveller: 'plates-sink', id: 'now.plate.#', beneath: null },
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
