// The `tornado` unit's staging: Now in that weather (kit/spec/MOTION.md 3.19, picture Tornado).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera, reads the
// air from `config.kinds` and places the sky, the water, the hour ring and the
// row of platforms; this folder says what stands on the axis and in the sky.
// Every part is a stand-in until its look sample builds it.

import { defineScene } from '../contract';
import { inAir, inSculpture, underSculpture } from '../now/boxes';
import { SHARED_PARTS, stageNow } from '../now/stage';
import { SCULPTURE_HEIGHT_SHARE, SCULPTURE, SPIRAL, FUNNEL, SPRAY, RAIN } from './settings';
import { BORN, BORN_FULL } from '../now/settings';
import { FALL_SPANNED, FALL_SPANNED_VALUE } from '../map/settings';

const UNIT = 'tornado';

export default defineScene({
  unit: UNIT,
  parts: [...SHARED_PARTS, 'glass', 'glass-cloud', 'tornado-spiral', 'tornado-funnel', 'tornado-spray', 'rain'],
  stage(input) {
    return stageNow(input, {
      unit: UNIT,
      sculptureHeightShare: SCULPTURE_HEIGHT_SHARE,
      own(ctx) {
        return [
          inSculpture(ctx, 'now.sculpture', 'glass', SCULPTURE, { phase: 0 }),
          inSculpture(ctx, 'now.spiral', 'tornado-spiral', SPIRAL, { phase: 0 }),
          underSculpture(ctx, 'world.funnel', 'tornado-funnel', FUNNEL, {}),
          inAir(ctx, 'world.spray', 'tornado-spray', SPRAY, {}),
          // The fall stays open, so it lands on the sea, and says it is kept across its box (`FALL_SPANNED_VALUE`, ../map/settings.ts):
          // the rain's drawer draws no drop born outside the box's width and depth.
          underSculpture(ctx, 'world.rain', 'rain', RAIN, { rateMmH: ctx.air.rateMmH, [BORN]: BORN_FULL, [FALL_SPANNED_VALUE]: FALL_SPANNED }),
        ];
      },
    });
  },
});
