// The `partly_cloudy` unit's staging: Now in that weather (kit/spec/MOTION.md 3.2, picture Partly Cloudy).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera, reads the
// air from `config.kinds` and places the sky, the water, the hour ring and the
// row of platforms; this folder says what stands on the axis and in the sky.
// Every part is a stand-in until its look sample builds it.

import { defineScene } from '../contract';
import { behindSculpture, inSculpture } from '../now/boxes';
import { SHARED_PARTS, stageNow } from '../now/stage';
import { HOVER_QUARTER } from '../settings';
import { SCULPTURE_HEIGHT_SHARE, SCULPTURE_WIDTH_M, SCULPTURE, SUN } from './settings';

const UNIT = 'partly_cloudy';

export default defineScene({
  unit: UNIT,
  parts: [...SHARED_PARTS, 'glass', 'glass-cloud', 'partly-cloudy-sun'],
  stage(input) {
    return stageNow(input, {
      unit: UNIT,
      sculptureHeightShare: SCULPTURE_HEIGHT_SHARE,
      sculptureWidthM: SCULPTURE_WIDTH_M,
      own(ctx) {
        return [
          inSculpture(ctx, 'now.sculpture', 'glass', SCULPTURE, { phase: 0 }),
          behindSculpture(ctx, 'now.sun', 'partly-cloudy-sun', SUN, { phase: HOVER_QUARTER }),
        ];
      },
    });
  },
});
