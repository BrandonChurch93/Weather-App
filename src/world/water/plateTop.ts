// Each plate's top over the water, for the mark of its tight image (see WATER.plateTopShare; fault 107, way one;
// the lead's ruling (a) of Dec 6, 6:19 AM MT). The family's own `plateAt` and `here` are read, never changed: a
// plate's lift with the loop is in the first, and whether it has arrived is the second. tests/water-plate-top.test.ts holds the two equal for every plate on the three sizes.
import type { WorldFrame } from '../../core/frame';
import { here, plateAt } from '../family';
import { STAND } from './stand';

/** The part whose plates the family builds; any other plate part is drawn as its box (the stand-in). */
export const FAMILY_PLATE_PART = 'platforms';

/**
 * The height over the resting water of each plate's top, m: `most` of them, in the order of `plateDiscs`
 * (./stand.ts); 0 for an unused place and for a plate that has not arrived (it has no image in the water).
 */
export function plateTops(frame: WorldFrame, most: number): number[] {
  const built = frame.objects.filter((object) => object.part === FAMILY_PLATE_PART).length;
  const tops = frame.objects.filter((object) => STAND.plateParts.includes(object.part)).slice(0, most).map((object) => {
    if (!here(object)) return 0; // the family's own word for a body that is seen
    if (object.part === FAMILY_PLATE_PART) { const at = plateAt(object, frame, built); return Math.max(at.y + at.thickM / 2, 0); }
    return Math.max(object.at.position[1] + (object.box[1] * object.at.scale[1]) / 2, 0);
  });
  while (tops.length < most) tops.push(0);
  return tops;
}
