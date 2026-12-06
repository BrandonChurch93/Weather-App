// The mirror's grid held on the scene (see WATER.mirrorGridShare in ./settings). No drawing here: the row the
// mirror's horizon is drawn on, how far the water's reads are moved for it, and the smallest copy the column reads.
import { WATER } from './settings';

export interface MirrorGrid {
  /** The row of the frame the mirror's horizon is drawn on, px from the top; never lower than the frame's own. */
  mirrorRow: number;
  /** How much higher the mirror is read than the frame's own place, a share of the frame's height; 0 or more. */
  readUp: number;
  /** The smallest of the mirror's copies whose texels are held on the scene: the column reads none smaller. */
  level: number;
  /** One texel of that copy in the frame's px (down the rows). */
  blockPx: number;
}

/**
 * `row` is the frame's horizon row and `restRow` the layout's rest row, px from the top of a frame `heightPx` high;
 * the mirror is `mirrorWide` by `mirrorHigh` texels. With a share of 0 the mirror stands at the frame's own place.
 */
export function mirrorGrid(row: number, restRow: number, heightPx: number, mirrorWide: number, mirrorHigh: number, share: number = WATER.mirrorGridShare): MirrorGrid {
  const top = Math.log2(Math.max(mirrorWide, mirrorHigh, 1));
  if (!(share > 0) || !(mirrorHigh > 0) || !(heightPx > 0)) return { mirrorRow: row, readUp: 0, level: top, blockPx: 0 };
  const level = Math.max(0, Math.floor(Math.log2(Math.max(share * mirrorHigh, 1))));
  const blockPx = (2 ** level * heightPx) / mirrorHigh;
  const mirrorRow = restRow + Math.floor((row - restRow) / blockPx + WATER.mirrorGridEps) * blockPx;
  return { mirrorRow, readUp: (row - mirrorRow) / heightPx, level, blockPx };
}
