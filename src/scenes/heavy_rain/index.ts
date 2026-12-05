// The `heavy_rain` unit's staging: Now in that weather (kit/spec/MOTION.md 3.7, picture Heavy Rain).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera, reads the
// air from `config.kinds` and places the sky, the water, the hour ring and the
// row of platforms; this folder says what stands on the axis and in the sky.
// Every part is a stand-in until its look sample builds it.

import { defineScene } from '../contract';
import { farAway, inSculpture, underSculpture } from '../now/boxes';
import { SHARED_PARTS, stageNow } from '../now/stage';
import { SCULPTURE_HEIGHT_SHARE, SCULPTURE, RAIN, DARK_SKY } from './settings';
import { BORN, BORN_FULL } from '../now/settings';

const UNIT = 'heavy_rain';

export default defineScene({
  unit: UNIT,
  parts: [...SHARED_PARTS, 'heavy-rain-cloud', 'rain', 'heavy-rain-dark-sky'],
  stage(input) {
    return stageNow(input, {
      unit: UNIT,
      sculptureHeightShare: SCULPTURE_HEIGHT_SHARE,
      own(ctx) {
        return [
          inSculpture(ctx, 'now.sculpture', 'heavy-rain-cloud', SCULPTURE, { phase: 0 }),
          underSculpture(ctx, 'world.rain', 'rain', RAIN, { rateMmH: ctx.air.rateMmH, [BORN]: BORN_FULL }),
          farAway(ctx, 'world.dark-sky', 'heavy-rain-dark-sky', DARK_SKY, {}),
        ];
      },
    });
  },
});
