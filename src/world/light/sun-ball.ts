// The sun's glass ball beside a cloud (Partly Cloudy, Showers), as one frame stands it: where its middle is and how
// wide its ball. Handed to the vapour's builder in the pipeline's `vapourFrame.sunBall` (the lead's ruling of
// Dec 12, 2026, 2:37 and 3:13 PM MT), so the lamp in the cloud's vapour can fall off by its distance from the sun and
// go with it. A value only: nothing in this house draws by it.

/** What is read of an object of the frame: its part, its place and scale, and its box at scale 1. */
export interface Placed { part?: string | null; at: { position: readonly number[]; scale: readonly number[] }; box: readonly number[] }

/** A kind's sun as the family's builder shapes it (its KIND_SUNS entry): the rows it claims, its width over its box's, its shift in boxes, and its ball's radius over its width. */
export interface SunBallShape { rows: readonly string[]; widthShare: number; at: readonly number[]; ballShare: number }

export interface SunBall {
  /** The part of the frame's object the ball is read from. */
  part: string;
  /** The ball's middle, metres, in the world: where the sun's own drawer stands it this frame. */
  centreM: [number, number, number];
  /** The glass ball's radius, metres (without the rays). */
  radiusM: number;
  /**
   * The same in the sculpture's box as it stands this frame (`stood`: risen by its own hover and turned by its own
   * turn about its upright): the middle from the sculpture's middle, x over half its width, y over half its height and
   * z over half its depth; then the radius over half its height. Null in a frame with no sculpture.
   */
  inBox: [number, number, number, number] | null;
}

/** How the sculpture stands off its staged place this frame: its own rise, metres, and its own turn about its upright, radians (the pipeline's cloud keeps both: MOTION 2.4). */
export interface Stood { liftM: number; turnRad: number }

/** The sun's ball of a frame: the first of `shapes` whose row an object of the frame carries; null where none does. */
export function sunBallOf(objects: readonly Placed[], shapes: readonly SunBallShape[], sculpture?: Placed, stood: Stood = { liftM: 0, turnRad: 0 }): SunBall | null {
  for (const shape of shapes) {
    const ball = objects.find((object) => shape.rows.includes(object.part ?? ''));
    if (!ball) continue;
    const box = ball.box[0] * ball.at.scale[0], [x, y, z] = ball.at.position;
    const centreM: [number, number, number] = [x + shape.at[0] * box, y + shape.at[1] * box, z + shape.at[2] * box];
    const radiusM = box * shape.widthShare * shape.ballShare;
    const half = sculpture ? [0, 1, 2].map((axis) => (sculpture.box[axis] * sculpture.at.scale[axis]) / 2) : null;
    let inBox: SunBall['inBox'] = null;
    if (sculpture && half && half.every((side) => side > 0)) {
      // From the sculpture's middle as it stands (risen), then turned back by its turn: the place in the sculpture's own frame.
      const dx = centreM[0] - sculpture.at.position[0], dy = centreM[1] - (sculpture.at.position[1] + stood.liftM), dz = centreM[2] - sculpture.at.position[2];
      const c = Math.cos(stood.turnRad), s = Math.sin(stood.turnRad);
      inBox = [(dx * c - dz * s) / half[0], dy / half[1], (dx * s + dz * c) / half[2], radiusM / half[1]];
    }
    return { part: ball.part ?? '', centreM, radiusM, inBox };
  }
  return null;
}
