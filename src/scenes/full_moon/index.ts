// The `full_moon` unit's staging: Now in that weather (kit/spec/MOTION.md 3.24, picture Full Moon).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera, reads the
// air from `config.kinds` and places the sky, the water, the hour ring and the
// row of platforms; this folder says what stands on the axis and in the sky.
// Every part is a stand-in until its look sample builds it.

import { defineScene } from '../contract';
import { inSculpture } from '../now/boxes';
import { SHARED_PARTS, stageNow } from '../now/stage';
import { starHoverStart } from '../settings';
import { SCULPTURE_HEIGHT_SHARE, SCULPTURE_WIDTH_M, SCULPTURE, SMALL_STARS, SMALL_STAR_NAMES } from './settings';

const UNIT = 'full_moon';

export default defineScene({
  unit: UNIT,
  parts: [...SHARED_PARTS, 'full-moon-sphere', 'full-moon-small-stars'],
  stage(input) {
    return stageNow(input, {
      unit: UNIT,
      sculptureHeightShare: SCULPTURE_HEIGHT_SHARE,
      sculptureWidthM: SCULPTURE_WIDTH_M,
      own(ctx) {
        return [
          inSculpture(ctx, 'now.sculpture', 'full-moon-sphere', SCULPTURE, { phase: 0 }),
          ...SMALL_STARS.map((star, index) => inSculpture(ctx, `now.star.${SMALL_STAR_NAMES[index]}`, 'full-moon-small-stars', star, { index, phase: starHoverStart(index, SMALL_STARS.length) })),
        ];
      },
    });
  },
});
