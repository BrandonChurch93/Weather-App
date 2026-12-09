// The `cloudy` unit's staging: Now in that weather (kit/spec/MOTION.md 3.3, picture Cloudy).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera, reads the
// air from `config.kinds` and places the sky, the water, the hour ring and the
// row of platforms; this folder says what stands on the axis and in the sky.
// Every part is a stand-in until its look sample builds it.

import { defineScene } from '../contract';
import { behindSculpture, farAway, inSculpture } from '../now/boxes';
import { SHARED_PARTS, stageNow } from '../now/stage';
import { HOVER_BACK_CLOUD } from '../settings';
import { SCULPTURE_HEIGHT_SHARE, SCULPTURE, BACK_CLOUD, OVERCAST } from './settings';

const UNIT = 'cloudy';

export default defineScene({
  unit: UNIT,
  parts: [...SHARED_PARTS, 'glass', 'glass-cloud', 'cloudy-back-cloud', 'overcast'],
  stage(input) {
    return stageNow(input, {
      unit: UNIT,
      sculptureHeightShare: SCULPTURE_HEIGHT_SHARE,
      own(ctx) {
        return [
          inSculpture(ctx, 'now.sculpture', 'glass', SCULPTURE, { phase: 0 }),
          behindSculpture(ctx, 'now.back-cloud', 'cloudy-back-cloud', BACK_CLOUD, { ...HOVER_BACK_CLOUD }),
          farAway(ctx, 'world.overcast', 'overcast', OVERCAST, {}),
        ];
      },
    });
  },
});
