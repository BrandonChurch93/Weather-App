// The `snow` unit's staging: Now in that weather (kit/spec/MOTION.md 3.9, picture Snow).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera, reads the
// air from `config.kinds` and places the sky, the water, the hour ring and the
// row of platforms; this folder says what stands on the axis and in the sky.
// Every part is a stand-in until its look sample builds it.

import { defineScene } from '../contract';
import { inSculpture, underSculpture } from '../now/boxes';
import { SHARED_PARTS, stageNow } from '../now/stage';
import { SCULPTURE_HEIGHT_SHARE, SCULPTURE, CAP, SNOW } from './settings';
import { BORN, BORN_FULL } from '../now/settings';

const UNIT = 'snow';

export default defineScene({
  unit: UNIT,
  parts: [...SHARED_PARTS, 'glass', 'glass-cloud', 'snow-cap', 'snow'],
  stage(input) {
    return stageNow(input, {
      unit: UNIT,
      sculptureHeightShare: SCULPTURE_HEIGHT_SHARE,
      own(ctx) {
        return [
          inSculpture(ctx, 'now.sculpture', 'glass', SCULPTURE, { phase: 0 }),
          inSculpture(ctx, 'now.cap', 'snow-cap', CAP, { phase: 0 }),
          underSculpture(ctx, 'world.snow', 'snow', SNOW, { snowWord: ctx.air.snowWord, [BORN]: BORN_FULL }),
        ];
      },
    });
  },
});
