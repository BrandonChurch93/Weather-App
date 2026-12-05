// The `windy` unit's staging: Now in that weather (kit/spec/MOTION.md 3.16, picture Windy).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera, reads the
// air from `config.kinds` and places the sky, the water, the hour ring and the
// row of platforms; this folder says what stands on the axis and in the sky.
// Every part is a stand-in until its look sample builds it.

import { defineScene } from '../contract';
import { farAway, inSculpture } from '../now/boxes';
import { SHARED_PARTS, stageNow } from '../now/stage';
import { SCULPTURE_HEIGHT_SHARE, SCULPTURE, VAPOUR, HIGH_CLOUD } from './settings';

const UNIT = 'windy';

export default defineScene({
  unit: UNIT,
  parts: [...SHARED_PARTS, 'windy-streams', 'windy-vapour', 'windy-high-cloud'],
  stage(input) {
    return stageNow(input, {
      unit: UNIT,
      sculptureHeightShare: SCULPTURE_HEIGHT_SHARE,
      own(ctx) {
        return [
          inSculpture(ctx, 'now.sculpture', 'windy-streams', SCULPTURE, { phase: 0 }),
          inSculpture(ctx, 'now.vapour', 'windy-vapour', VAPOUR, { windFromDeg: ctx.air.windFromDeg, windMph: ctx.air.windMph }),
          farAway(ctx, 'world.high-cloud', 'windy-high-cloud', HIGH_CLOUD, {}),
        ];
      },
    });
  },
});
