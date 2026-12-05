// The `hurricane` unit's staging: Now in that weather (kit/spec/MOTION.md 3.20, picture Hurricane).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera, reads the
// air from `config.kinds` and places the sky, the water, the hour ring and the
// row of platforms; this folder says what stands on the axis and in the sky.
// Every part is a stand-in until its look sample builds it.

import { defineScene } from '../contract';
import { inSculpture, underSculpture } from '../now/boxes';
import { SHARED_PARTS, stageNow } from '../now/stage';
import { SCULPTURE_HEIGHT_SHARE, SCULPTURE_WIDTH_M, SCULPTURE, EYE, RAIN } from './settings';
import { BORN, BORN_FULL } from '../now/settings';

const UNIT = 'hurricane';

export default defineScene({
  unit: UNIT,
  parts: [...SHARED_PARTS, 'hurricane-spiral', 'hurricane-eye', 'rain'],
  stage(input) {
    return stageNow(input, {
      unit: UNIT,
      sculptureHeightShare: SCULPTURE_HEIGHT_SHARE,
      sculptureWidthM: SCULPTURE_WIDTH_M,
      own(ctx) {
        return [
          inSculpture(ctx, 'now.sculpture', 'hurricane-spiral', SCULPTURE, { phase: 0 }),
          inSculpture(ctx, 'now.eye', 'hurricane-eye', EYE, { phase: 0 }),
          underSculpture(ctx, 'world.rain', 'rain', RAIN, { rateMmH: ctx.air.rateMmH, [BORN]: BORN_FULL }),
        ];
      },
    });
  },
});
