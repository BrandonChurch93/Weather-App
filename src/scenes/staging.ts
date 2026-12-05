// The staging of a frame, in a file of its own so a unit's folder can read it without loading every scene (`./index.ts` hands it on).

import type { AppConfig, Layout } from '../core/config';
import { STAGINGS } from './settings';

/**
 * The staging of a frame: the layout the interface names when it is one of
 * the three, else the reference frame whose shape is nearest (a short or
 * very small window still gets a whole picture).
 */
export function stagingOf(layoutName: string, width: number, height: number, config: AppConfig): Layout {
  const named = STAGINGS.find((layout) => layout === layoutName);
  if (named) return named;
  let best = STAGINGS[0];
  let least = Infinity;
  for (const layout of STAGINGS) {
    const size = config.sizes[layout];
    const off = Math.abs(Math.log(width / height / (size.width / size.height)));
    if (off < least) {
      least = off;
      best = layout;
    }
  }
  return best;
}
