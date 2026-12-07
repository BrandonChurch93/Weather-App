/**
 * THE LAND'S TOP AT A POINT OF THE STAGE (a seam the stage asked for: the foot of what stands on the land, such as the
 * box of the Map's fall). It is a read of the land's own built body by the body's own function (./mesh.ts, `topOver`):
 * no copy of the ground's field, and nothing of the stage's.
 *
 * The land's drawer says here, in the first pass of each frame that holds the slab, which body the frame shows for its
 * layout and how far under its place that body stands while it comes. So the answer is the frame's own once the land's
 * first pass (`mirror`) is drawn, and the last frame's before it: ask at draw time (the stage's `riding`), never keep it.
 */
import type { Layout } from '../../core/config';

/** A body as it stands in a frame: its top at a point of the stage where it has land, and its drop while it comes (0 or less). */
export interface LandStanding { top(x: number, z: number): number | null; dropM: number }

const standing = new Map<Layout, LandStanding>();

/** The land's drawer: the body this layout's frame shows, or none. */
export function landStands(layout: Layout, body: LandStanding | null): void {
  if (body) standing.set(layout, body); else standing.delete(layout);
}

/**
 * The height of the land's top at the stage's point `x`, `z` (metres over the stage's level 0, as the body is drawn in the
 * frame: its drop while it rises is in it). Null where the body has no land (the sea) and while no body stands for the
 * layout (before the land is built, or in a frame without it).
 */
export function landTopM(layout: Layout, x: number, z: number): number | null {
  const body = standing.get(layout);
  if (!body) return null;
  const top = body.top(x, z);
  return top === null ? null : top + body.dropM;
}
