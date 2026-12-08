// The `ice` unit's staging: Now in that weather (kit/spec/MOTION.md 3.11, picture Freezing Rain and Sleet).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera, reads the
// air from `config.kinds` and places the sky, the water, the hour ring and the
// row of platforms; this folder says what stands on the axis and in the sky.
// Every part is a stand-in until its look sample builds it.

import { defineScene } from '../contract';
import { inAir, inSculpture, underSculpture } from '../now/boxes';
import { SHARED_PARTS, stageNow } from '../now/stage';
import { SCULPTURE_HEIGHT_SHARE, SCULPTURE, ICICLES, SLEET, PLATE } from './settings';
import { BORN, BORN_FULL } from '../now/settings';

const UNIT = 'ice';

export default defineScene({
  unit: UNIT,
  parts: [...SHARED_PARTS, 'glass', 'glass-cloud', 'ice-icicles', 'ice-fall', 'ice-plate'],
  stage(input) {
    return stageNow(input, {
      unit: UNIT,
      sculptureHeightShare: SCULPTURE_HEIGHT_SHARE,
      own(ctx) {
        return [
          inSculpture(ctx, 'now.sculpture', 'glass', SCULPTURE, { phase: 0 }),
          inSculpture(ctx, 'now.icicles', 'ice-icicles', ICICLES, { phase: 0 }),
          underSculpture(ctx, 'world.sleet', 'ice-fall', SLEET, { rateMmH: ctx.air.rateMmH, [BORN]: BORN_FULL }),
          inAir(ctx, 'world.ice-plate', 'ice-plate', PLATE, {}),
        ];
      },
    });
  },
});
