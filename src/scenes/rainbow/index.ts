// The `rainbow` unit's staging: Now at the moment (kit/sheets/rainbow.md).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera and places
// the sky, the water, the hour ring and the row of platforms; this folder
// says what stands on the axis: the sculpture's box and the rain under it.
// Every part is a stand-in until the look sample builds it; the stage itself is real.

import { defineScene } from '../contract';
import { SHOWCASE_KIND } from '../settings';
import { stageNow } from '../now/stage';
import { RAIN_DEPTH_SHARE, RAIN_WIDTH_SHARE, SCULPTURE_HEIGHT_SHARE } from './settings';
import { BORN, BORN_FULL } from '../now/settings';

const UNIT = 'rainbow';

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'glass', 'glass-cloud', 'rain', 'rainbow', 'hour-ring', 'platforms', 'small-icons'],
  stage(input) {
    return stageNow(input, {
      unit: UNIT,
      sculptureHeightShare: SCULPTURE_HEIGHT_SHARE,
      // Until a kind has a scene of its own this scene stages it, and its air is that kind's.
      kindOf: ({ address }) => address.kind ?? SHOWCASE_KIND,
      own({ sculpture, air, place }) {
        const { widthM, lowM, heightM, depthM } = sculpture;
        return [
          place('now.sculpture', 'glass', [0, lowM + heightM / 2, 0], [widthM, heightM, depthM], { phase: 0 }),
          place('world.rain', 'rain', [0, lowM / 2, 0], [widthM * RAIN_WIDTH_SHARE, lowM, widthM * RAIN_DEPTH_SHARE], { rateMmH: air.rateMmH, [BORN]: BORN_FULL }),
        ];
      },
    });
  },
});
