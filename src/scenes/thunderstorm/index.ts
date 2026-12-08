// The `thunderstorm` unit's staging: Now in that weather (kit/spec/MOTION.md 3.8, picture Thunderstorm).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera, reads the
// air from `config.kinds` and places the sky, the water, the hour ring and the
// row of platforms; this folder says what stands on the axis and in the sky.
// The vessel is the built part `glass` with `glass-cloud` inside it (settings.ts); the lightning's panel and the bolt's bar are
// stand-ins until their look sample builds them. The unit is not built.

import { defineScene } from '../contract';
import { inSculpture, underSculpture } from '../now/boxes';
import { SHARED_PARTS, stageNow } from '../now/stage';
import { SCULPTURE_HEIGHT_SHARE, SCULPTURE, LIGHTNING, BOLT, RAIN } from './settings';
import { BORN, BORN_FULL } from '../now/settings';

const UNIT = 'thunderstorm';

export default defineScene({
  unit: UNIT,
  parts: [...SHARED_PARTS, 'glass', 'glass-cloud', 'thunderstorm-lightning', 'thunderstorm-bolt', 'rain'],
  stage(input) {
    return stageNow(input, {
      unit: UNIT,
      sculptureHeightShare: SCULPTURE_HEIGHT_SHARE,
      own(ctx) {
        return [
          inSculpture(ctx, 'now.sculpture', 'glass', SCULPTURE, { phase: 0 }),
          inSculpture(ctx, 'now.lightning', 'thunderstorm-lightning', LIGHTNING, { phase: 0 }),
          underSculpture(ctx, 'world.bolt', 'thunderstorm-bolt', BOLT, {}),
          underSculpture(ctx, 'world.rain', 'rain', RAIN, { rateMmH: ctx.air.rateMmH, [BORN]: BORN_FULL }),
        ];
      },
    });
  },
});
