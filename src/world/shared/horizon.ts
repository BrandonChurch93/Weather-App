// The horizon's row in a frame, from the camera's own matrices and nothing else: the image of the level directions
// (those with no rise) is one straight line across the frame.

/**
 * viewProj: the 16 numbers of projection times view, column-major as three.js holds them.
 * Returns the horizon's row at the frame's left edge, middle column and right edge, each as a share of the frame's
 * height from the top (0 at the top, 1 at the bottom); null where the horizon is off the frame there.
 */
export function horizonRowShare(viewProj: ArrayLike<number>): { left: number | null; middle: number | null; right: number | null } {
  const e = viewProj; // a level direction (x, 0, z, 0) lands at x * column 0 + z * column 2
  const a = [e[0], e[1], e[3]], b = [e[8], e[9], e[11]];
  const l = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const at = (x: number) => {
    if (Math.abs(l[1]) < 1e-12) return null;
    const y = -(l[0] * x + l[2]) / l[1];
    return Math.abs(y) <= 1 ? (1 - y) / 2 : null;
  };
  return { left: at(-1), middle: at(0), right: at(1) };
}
