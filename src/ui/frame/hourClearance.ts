/** Bounds in the moving pane, not in either of the two settled layouts. */
type Bounds = Readonly<{ x: number; y: number; width: number; height: number }>;

/** Fade just the crossing stack. No clock, frame numbers, or direction: a
 * reversal at the same positions must give the same opacity. */
export function hourClearance(hour: Bounds, line: Bounds): number {
  const dx = Math.max(line.x - hour.x - hour.width, hour.x - line.x - line.width, 0);
  const dy = Math.max(line.y - hour.y - hour.height, hour.y - line.y - line.height, 0);
  const em = Math.max(1, line.height);
  // Leave room for the near shadows, feather over the next line height.
  const t = Math.min(1, Math.max(0, Math.hypot(dx, dy) / em - 0.1));
  return t * t * (3 - 2 * t);
}
