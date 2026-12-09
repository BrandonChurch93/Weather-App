// The `stars` unit's staging: Now in that weather (kit/spec/MOTION.md 3.22, picture Clear Night Moon Down).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera, reads the
// air from `config.kinds` and places the sky, the water, the hour ring and the
// row of platforms; this folder says what stands on the axis and in the sky.
// Every part is a stand-in until its look sample builds it.

import { defineScene } from '../contract';
import { farAway, inSculpture } from '../now/boxes';
import { SHARED_PARTS, stageNow } from '../now/stage';
import { starHoverStart } from '../settings';
import { SCULPTURE_HEIGHT_SHARE, SCULPTURE_WIDTH_M, SCULPTURE, MILKY_WAY, SMALL_STARS } from './settings';

const UNIT = 'stars';

export default defineScene({
  unit: UNIT,
  parts: [...SHARED_PARTS, 'stars-star', 'stars-small-stars', 'milky-way'],
  stage(input) {
    return stageNow(input, {
      unit: UNIT,
      sculptureHeightShare: SCULPTURE_HEIGHT_SHARE,
      sculptureWidthM: SCULPTURE_WIDTH_M,
      own(ctx) {
        return [
          inSculpture(ctx, 'now.sculpture', 'stars-star', SCULPTURE, { phase: 0 }),
          farAway(ctx, 'world.milky-way', 'milky-way', MILKY_WAY, {}),
          ...SMALL_STARS.map((star, index) => inSculpture(ctx, `now.star.${index}`, 'stars-small-stars', star, { index, phase: starHoverStart(index, SMALL_STARS.length) })),
        ];
      },
    });
  },
});
