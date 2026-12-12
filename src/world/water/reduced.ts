// The sea under reduced motion (kit/spec/MOTION.md, 2.2, and law M10): the swell at half height. One number, read
// once a frame by the world's pipeline and handed to the sea's tile and to the sea's own read of what the tile lost.
import { WATER } from './settings';

/** What the long set's slope is times in this frame: 1 at full motion, WATER.reduced.swell where the device asks for reduced motion. */
export function seaCalm(reducedMotion: boolean): number {
  return reducedMotion ? WATER.reduced.swell : 1;
}
