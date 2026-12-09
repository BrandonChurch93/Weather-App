// The `showers` unit's staging: Now in that weather (kit/spec/MOTION.md 3.5, picture Showers).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera, reads the
// air from `config.kinds` and places the sky, the water, the hour ring and the
// row of platforms; this folder says what stands on the axis and in the sky.
// Every part is a stand-in until its look sample builds it.

import { defineScene } from '../contract';
import { behindSculpture, inSculpture, underSculpture } from '../now/boxes';
import { loopPhase } from '../../motion/clock';
import { SHARED_PARTS, stageNow } from '../now/stage';
import { HOVER_QUARTER } from '../settings';
import { SCULPTURE_HEIGHT_SHARE, SCULPTURE_WIDTH_M, SCULPTURE, SUN, RAIN, RATE_HIGH_MMH } from './settings';
import { BORN, BORN_FULL } from '../now/settings';

const UNIT = 'showers';
const WHOLE_TURN_RAD = 2 * Math.PI;

export default defineScene({
  unit: UNIT,
  parts: [...SHARED_PARTS, 'glass', 'glass-cloud', 'showers-sun', 'rain'],
  stage(input) {
    return stageNow(input, {
      unit: UNIT,
      sculptureHeightShare: SCULPTURE_HEIGHT_SHARE,
      sculptureWidthM: SCULPTURE_WIDTH_M,
      air({ input, kind }) {
        // MOTION 3.5: the rate moves between `kinds.showers.rateMmH` and RATE_HIGH_MMH over the loop, one cycle; at the loop's start it is the config's figure.
        const low = kind.rateMmH;
        if (low === null || low === undefined) return {};
        const swing = (1 - Math.cos(WHOLE_TURN_RAD * loopPhase(input.motionBars))) / 2;
        return { rateMmH: low + (RATE_HIGH_MMH - low) * swing };
      },
      own(ctx) {
        return [
          inSculpture(ctx, 'now.sculpture', 'glass', SCULPTURE, { phase: 0 }),
          behindSculpture(ctx, 'now.sun', 'showers-sun', SUN, { phase: HOVER_QUARTER }),
          underSculpture(ctx, 'world.rain', 'rain', RAIN, { rateMmH: ctx.air.rateMmH, [BORN]: BORN_FULL }),
        ];
      },
    });
  },
});
