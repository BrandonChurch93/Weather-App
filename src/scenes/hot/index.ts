// The `hot` unit's staging: Now in that weather (kit/spec/MOTION.md 3.17, picture Hot).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera, reads the
// air from `config.kinds` and places the sky, the water, the hour ring and the
// row of platforms; this folder says what stands on the axis and in the sky.
// Every part is a stand-in until its look sample builds it.

import { defineScene } from '../contract';
import { farAway, inSculpture } from '../now/boxes';
import { SHARED_PARTS, stageNow } from '../now/stage';
import { HOVER_THERMOMETER } from '../settings';
import { SCULPTURE_HEIGHT_SHARE, SCULPTURE_WIDTH_M, SCULPTURE, ORB, THERMOMETER, HAZE, LEVEL_SHARE } from './settings';

const UNIT = 'hot';

export default defineScene({
  unit: UNIT,
  parts: [...SHARED_PARTS, 'hot-rays', 'hot-orb', 'hot-thermometer', 'hot-haze'],
  stage(input) {
    return stageNow(input, {
      unit: UNIT,
      sculptureHeightShare: SCULPTURE_HEIGHT_SHARE,
      sculptureWidthM: SCULPTURE_WIDTH_M,
      own(ctx) {
        return [
          inSculpture(ctx, 'now.sculpture', 'hot-rays', SCULPTURE, { phase: 0 }),
          inSculpture(ctx, 'now.orb', 'hot-orb', ORB, { phase: 0 }),
          inSculpture(ctx, 'now.thermometer', 'hot-thermometer', THERMOMETER, { levelShare: LEVEL_SHARE, phase: HOVER_THERMOMETER }),
          farAway(ctx, 'world.haze', 'hot-haze', HAZE, {}),
        ];
      },
    });
  },
});
