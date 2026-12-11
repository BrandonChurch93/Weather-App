// The glass arch of Sun (MOTION 6.4; the row `arch`): a round tube of clear glass along a half ellipse, standing in the
// sea with a foot at sunrise and a foot at sunset, ONE closed mesh and one draw a pass. The stage hands the arch as
// straight pieces along that half ellipse (src/scenes/sun/index.ts); `archForm` reads the ellipse back from them, so
// the arch stands where the stage says and is as wide, as tall and as thick as it says. Each foot ends flat on the
// water line (the glass is drawn over the sea, so nothing of it may go under). The arch stands in the sea and does not
// hover (MOTION 6.4).
// First make (the order of Dec 11, 2026: a part that is missing is built first): the tube alone. It lacks the tick
// marks along its inside and the points of light that run along them, the rings at its two feet (the sea's), the
// bubbles in the glass; the sun on it is still the stand-in ball (the row `arch-sun`).
import type { GlassDressOptions, GlassMesh } from './dress';
import { tube } from '../small/geometry';

export const ARCH = {
  // The steps along the half ellipse and the tube's sides, at high, medium and low.
  cut: { high: [96, 28], medium: [64, 20], low: [40, 12] },
  // The dress: clear solid glass that takes next to nothing of the light on its way through, what is behind it read
  // close behind it, a broad light on the side turned to the sun, its forming named (the wind sculpture's own).
  dress: { body: 'solid', grade: 'full', absorbPerM: [0.12, 0.06, 0.04], reachM: 0.3, rimLit: 0.6, arrival: {} } as GlassDressOptions,
} as const;

/** A straight piece of the arch as the stage hands it: its middle, its box (length, thickness, depth), its scale and its turn about the eye's line, degrees. */
export interface ArchPiece { position: readonly number[]; box: readonly number[]; scale: readonly number[]; turnDeg: number }
/** The half ellipse the pieces lie along: its middle on the water (x, z), half its width, its height (both to the tube's middle line) and the tube's radius. */
export interface ArchForm { x: number; z: number; acrossM: number; upM: number; tubeM: number }

/** The half ellipse read back from the stage's pieces: the two feet are the lowest ends, the crown the highest. */
export function archForm(pieces: readonly ArchPiece[]): ArchForm {
  let left = Infinity, right = -Infinity, high = -Infinity, thick = 0;
  for (const piece of pieces) {
    const half = (piece.box[0] * piece.scale[0]) / 2, a = (piece.turnDeg * Math.PI) / 180;
    for (const way of [-1, 1]) {
      const x = piece.position[0] + way * half * Math.cos(a), y = piece.position[1] + way * half * Math.sin(a);
      left = Math.min(left, x); right = Math.max(right, x); high = Math.max(high, y);
    }
    thick = Math.max(thick, piece.box[1] * piece.scale[1]);
  }
  return { x: (left + right) / 2, z: pieces[0].position[2], acrossM: (right - left) / 2, upM: high, tubeM: thick / 2 };
}

/** The arch as one closed mesh: its middle on the water is the origin, the half ellipse in the plane that faces the eye, cut for a level. */
export function archMesh(acrossM: number, upM: number, tubeM: number, level: keyof typeof ARCH.cut): GlassMesh {
  const [run, sides] = ARCH.cut[level], path: [number, number][] = [];
  for (let k = 0; k <= run; k++) { const a = (Math.PI * k) / run; path.push([acrossM * Math.cos(a), upM * Math.sin(a)]); }
  const mesh = tube(path, tubeM, sides);
  // The tube's two ends are points a radius under the water line: each is brought up to it, so the foot ends in a flat face on the water.
  for (let v = 1; v < mesh.positions.length; v += 3) if (mesh.positions[v] < 0) mesh.positions[v] = 0;
  return mesh;
}
