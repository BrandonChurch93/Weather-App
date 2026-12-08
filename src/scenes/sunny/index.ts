// The `sunny` unit's staging: Now in that weather (kit/spec/MOTION.md 3.1, picture Sunny).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera, reads the
// air from `config.kinds` and places the sky, the water, the hour ring and the
// row of platforms; this folder says what stands on the axis; the far banks on the horizon are the sky's own (src/world/sky/parts.ts).
// Every part is a stand-in until its look sample builds it.

import { defineScene } from '../contract';
import { inSculpture } from '../now/boxes';
import { SHARED_PARTS, stageNow } from '../now/stage';
import { SCULPTURE_HEIGHT_SHARE, SCULPTURE_WIDTH_M, SCULPTURE, ORB, CORE } from './settings';

const UNIT = 'sunny';

export default defineScene({
  unit: UNIT,
  parts: [...SHARED_PARTS, 'sunny-rays', 'sunny-orb', 'sunny-core'],
  stage(input) {
    return stageNow(input, {
      unit: UNIT,
      sculptureHeightShare: SCULPTURE_HEIGHT_SHARE,
      sculptureWidthM: SCULPTURE_WIDTH_M,
      own(ctx) {
        return [
          inSculpture(ctx, 'now.sculpture', 'sunny-rays', SCULPTURE, { phase: 0 }),
          inSculpture(ctx, 'now.orb', 'sunny-orb', ORB, { phase: 0 }),
          inSculpture(ctx, 'now.core', 'sunny-core', CORE, { phase: 0 }),
        ];
      },
    });
  },
});
