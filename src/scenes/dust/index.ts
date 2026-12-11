// The `dust` unit's staging: Now in that weather (kit/spec/MOTION.md 3.15, picture Dust).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera, reads the
// air from `config.kinds` and places the sky, the water, the hour ring and the
// row of platforms; this folder says what stands on the axis and in the sky.
// Every part is a stand-in until its look sample builds it.

import { defineScene } from '../contract';
import { inSculpture } from '../now/boxes';
import { SHARED_PARTS, stageNow } from '../now/stage';
import { SCULPTURE_HEIGHT_SHARE, SCULPTURE, HEAP } from './settings';

const UNIT = 'dust';

export default defineScene({
  unit: UNIT,
  parts: [...SHARED_PARTS, 'dust-streams', 'dust-heap', 'dust-run', 'dust-grains'],
  stage(input) {
    return stageNow(input, {
      unit: UNIT,
      sculptureHeightShare: SCULPTURE_HEIGHT_SHARE,
      own(ctx) {
        return [
          inSculpture(ctx, 'now.sculpture', 'dust-streams', SCULPTURE, { phase: 0 }),
          inSculpture(ctx, 'now.heap', 'dust-heap', HEAP, { phase: 0 }),
          inSculpture(ctx, 'now.run', 'dust-run', SCULPTURE, { windFromDeg: ctx.air.windFromDeg, windMph: ctx.air.windMph }),
          inSculpture(ctx, 'now.grains', 'dust-grains', SCULPTURE, { windFromDeg: ctx.air.windFromDeg, windMph: ctx.air.windMph }),
        ];
      },
    });
  },
});
