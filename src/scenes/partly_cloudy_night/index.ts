// The `partly_cloudy_night` unit's staging: Now in that weather (kit/spec/MOTION.md 3.23, picture Partly Cloudy Night).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera, reads the
// air from `config.kinds` and places the sky, the water, the hour ring and the
// row of platforms; this folder says what stands on the axis and in the sky.
// Every part is a stand-in until its look sample builds it.

import { defineScene } from '../contract';
import { farAway, inSculpture } from '../now/boxes';
import { SHARED_PARTS, stageNow } from '../now/stage';
import { HOVER_QUARTER, starHoverStart } from '../settings';
import { SCULPTURE_HEIGHT_SHARE, SCULPTURE_WIDTH_M, SCULPTURE, CLOUD, NIGHT_CLOUD, SMALL_STARS } from './settings';

const UNIT = 'partly_cloudy_night';

export default defineScene({
  unit: UNIT,
  parts: [...SHARED_PARTS, 'partly-cloudy-night-crescent', 'glass', 'glass-cloud', 'partly-cloudy-night-small-stars', 'partly-cloudy-night-sky-cloud'],
  stage(input) {
    return stageNow(input, {
      unit: UNIT,
      sculptureHeightShare: SCULPTURE_HEIGHT_SHARE,
      sculptureWidthM: SCULPTURE_WIDTH_M,
      own(ctx) {
        return [
          inSculpture(ctx, 'now.sculpture', 'partly-cloudy-night-crescent', SCULPTURE, { phase: HOVER_QUARTER }),
          inSculpture(ctx, 'now.cloud', 'glass', CLOUD, { phase: 0 }),
          farAway(ctx, 'world.night-cloud', 'partly-cloudy-night-sky-cloud', NIGHT_CLOUD, {}),
          ...SMALL_STARS.map((star, index) => inSculpture(ctx, `now.star.${index}`, 'partly-cloudy-night-small-stars', star, { index, phase: starHoverStart(index, SMALL_STARS.length) })),
        ];
      },
    });
  },
});
