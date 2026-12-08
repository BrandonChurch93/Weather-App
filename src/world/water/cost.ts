// The cost of the crowns and the rings on the sea, on a live page (the lead, Dec 7, 2026: fault 163's shares, the
// water's 13% of the cell's triangles and 9% of its calls: on iPhone 19,500 and 8 at `low`, 45,500 and 12 at `high`;
// on iPad at `low` 32,500 and 10). MEASURED before it at the draw calls themselves (`rain`, a live page, one late
// frame, the row `water` of lab/glass/owners.mjs): iPhone `low` 83,712 triangles in 19 calls, `medium` 150,496 in 17,
// `high` 150,176 in 17; iPad `low` 88,976 in 17.
// A capture draws the sea's crowns and rings whole at every layout: no judged still changes.
import type { InstancedBufferGeometry } from 'three';

type Level = 'high' | 'medium' | 'low';
/** The levels, from the one that draws least. */
const LEVELS: readonly Level[] = ['low', 'medium', 'high'];

export const SEA_COST = {
  // The crowns a level draws, of the drops that raise one, in the list's order: a round of six, each named by the
  // lowest level that still draws it. So `low` draws a third, `medium` half, `high` all, and the ones a lower level
  // draws are among a higher level's (a step of level takes crowns away or gives them back; none changes place).
  // The lead's ruling of Dec 7, 2:45 AM MT by the sheet at 1:1 on iPhone ("a third at `low`, half at `medium`: I see
  // no loss at 1:1 either"); MEASURED there: 139 px of the frame at `low` and 157 px at `medium` differ by over 12 levels.
  crownFrom: ['low', 'high', 'low', 'high', 'medium', 'high'] as readonly Level[],
  // Where the crowns and the rings are drawn at their least: a live page of these layouts. Desktop and every capture
  // keep the crown's ring of faces, the stamp's flat ring and the rain's own count of runs.
  light: ['ipad', 'iphone'] as readonly string[],
  // The crowns' runs there (the lead, Dec 7, 2026, 4:07 AM MT): one. A run in flight is a call in the mirror and a
  // call in front, and once a crown is a card a run holds a handful of cards; a crown not alive is a card of no area.
  // A pool's further lists keep a run of their own (../weather/flight.ts cuts them apart).
  crownRuns: 1,
  // The crown's card there: the pipeline's unit plane made this wide, tall and deep. CROWN_VERT lays the ring of
  // faces flat on one card that faces the eye, x from -1 to 1 and y from -0.5 to 0.5; the plane is that card itself,
  // two triangles for the ring's sixty-four.
  crownCard: [2, 1, 1] as readonly [number, number, number],
} as const;

/** Whether the crowns and the rings are drawn at their least: a live page of a layout `SEA_COST.light` names. */
export const seaLight = (layout: string, capture: boolean): boolean => !capture && SEA_COST.light.includes(layout);

/** The lowest level that still draws the `n`th of the drops that raise a crown (in the list's order, from 0). */
export function crownFrom(n: number): Level {
  return SEA_COST.crownFrom[n % SEA_COST.crownFrom.length];
}

/**
 * The crowns' runs of a live page, each put in the order of the level that draws it (the ones `low` draws first),
 * with the count each level draws noted on the run (`userData.crowns`, by LEVELS). No buffer is made: a level draws
 * the first of a run's own. A capture's runs are left as they are: it draws every crown.
 */
export function crownsByLevel(runs: InstancedBufferGeometry[], capture: boolean): InstancedBufferGeometry[] {
  if (capture) return runs;
  let n = 0;
  for (const run of runs) {
    const rank = Array.from({ length: run.instanceCount }, () => LEVELS.indexOf(crownFrom(n++)));
    const order = rank.map((_, i) => i).sort((a, b) => rank[a] - rank[b] || a - b);
    for (const held of Object.values(run.attributes)) {
      if (!('isInstancedBufferAttribute' in held)) continue; // the card's own corners stay
      const to = held.array as Float32Array, from = to.slice(), size = held.itemSize;
      order.forEach((i, at) => to.set(from.subarray(i * size, (i + 1) * size), at * size));
    }
    run.userData.crowns = LEVELS.map((_, level) => rank.filter((r) => r <= level).length);
  }
  return runs;
}

/** Sets each run of the crowns' scene to the count its level draws (the runs of a capture carry none and stay whole). */
export function crownsAt(scene: { children: object[] }, level: Level): void {
  for (const mesh of scene.children) {
    const run = (mesh as { geometry?: InstancedBufferGeometry }).geometry, counts = run?.userData.crowns as number[] | undefined;
    if (run && counts) run.instanceCount = counts[LEVELS.indexOf(level)];
  }
}
