// The `showers` unit's staging: Now in that weather (kit/spec/MOTION.md 3.5, picture Showers).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera, reads the
// air from `config.kinds` and places the sky, the water, the hour ring and the
// row of platforms; this folder says what stands on the axis and in the sky.
// Every part is a stand-in until its look sample builds it.

import { defineScene } from '../contract';
import { inSculpture, underSculpture } from '../now/boxes';
import { SHARED_PARTS, stageNow } from '../now/stage';
import { SCULPTURE_HEIGHT_SHARE, SCULPTURE, SUN, RAIN } from './settings';

const UNIT = 'showers';

export default defineScene({
  unit: UNIT,
  parts: [...SHARED_PARTS, 'showers-cloud', 'showers-sun', 'showers-fall'],
  stage(input) {
    return stageNow(input, {
      unit: UNIT,
      sculptureHeightShare: SCULPTURE_HEIGHT_SHARE,
      own(ctx) {
        return [
          inSculpture(ctx, 'now.sculpture', 'showers-cloud', SCULPTURE, { phase: 0 }),
          inSculpture(ctx, 'now.sun', 'showers-sun', SUN, { phase: 0 }),
          underSculpture(ctx, 'now.rain', 'showers-fall', RAIN, { rateMmH: ctx.air.rateMmH }),
        ];
      },
    });
  },
});
