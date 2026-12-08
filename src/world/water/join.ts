// The join under the horizon (see WATER.horizonSoft, WATER.horizonCurve): the sea's share of the colour by the
// row, and the row where that share rises most. The water's shader works the same curve
// (src/world/water/shaders.ts, `joinAt`); this is its numbers alone, for the test.

/** The sea's share at `t` of the way down the join (0 the line, 1 the join's foot), with the power `curve`. */
export function joinShare(t: number, curve: number): number {
  const u = Math.pow(Math.min(1, Math.max(0, t)), curve);
  return u * u * (3 - 2 * u);
}

/**
 * The join by rows of the picture. `horizonRow`: the camera's row, px from the top; `heightPx`: the frame's
 * height; `soft`: the join's depth, a share of that height; `curve`: its power. A row's share is read at the
 * row's middle. Gives the row whose share rises most over the row above it, and that rise (a share of the whole
 * fall from the sky's lowest row to the sea).
 */
export function joinSteepest(horizonRow: number, heightPx: number, soft: number, curve: number): { row: number; rise: number } {
  const depth = Math.max(soft * heightPx, Number.EPSILON);
  const at = (row: number): number => joinShare((row + 0.5 - horizonRow) / depth, curve);
  const first = Math.floor(horizonRow), last = Math.ceil(horizonRow + depth);
  let row = first, rise = 0;
  for (let r = first; r <= last; r++) { const d = at(r) - at(r - 1); if (d > rise) { rise = d; row = r; } }
  return { row, rise };
}
