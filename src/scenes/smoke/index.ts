// The `smoke` unit's staging: Now in that weather (kit/spec/MOTION.md 3.14, picture Smoke).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera, reads the
// air from `config.kinds` and places the sky, the water, the hour ring and the
// row of platforms; this folder says what stands on the axis and in the sky.
// Every part is a stand-in until its look sample builds it.

import { defineScene } from '../contract';
import { farAway, inAir, inSculpture } from '../now/boxes';
import { SHARED_PARTS, stageNow } from '../now/stage';
import { SCULPTURE_HEIGHT_SHARE, SCULPTURE_WIDTH_M, SCULPTURE, ORB, BILLOWS, EMBERS } from './settings';

const UNIT = 'smoke';

export default defineScene({
  unit: UNIT,
  parts: [...SHARED_PARTS, 'smoke-rays', 'smoke-orb', 'smoke-billows', 'smoke-embers'],
  stage(input) {
    return stageNow(input, {
      unit: UNIT,
      sculptureHeightShare: SCULPTURE_HEIGHT_SHARE,
      sculptureWidthM: SCULPTURE_WIDTH_M,
      own(ctx) {
        return [
          inSculpture(ctx, 'now.sculpture', 'smoke-rays', SCULPTURE, { phase: 0 }),
          inSculpture(ctx, 'now.orb', 'smoke-orb', ORB, { phase: 0 }),
          farAway(ctx, 'world.billows', 'smoke-billows', BILLOWS, {}),
          inAir(ctx, 'world.embers', 'smoke-embers', EMBERS, {}),
        ];
      },
    });
  },
});
