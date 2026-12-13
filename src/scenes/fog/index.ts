// The `fog` unit's staging: Now in that weather (kit/spec/MOTION.md 3.12, picture Fog).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera, reads the
// air from `config.kinds` and places the sky, the water, the hour ring and the
// row of platforms; this folder says what stands on the axis and in the sky.
// Every part is a stand-in until its look sample builds it.

import { defineScene } from '../contract';
import { inAir, inSculpture } from '../now/boxes';
import { SHARED_PARTS, stageNow } from '../now/stage';
import { SCULPTURE_HEIGHT_SHARE, SCULPTURE, FOG } from './settings';

const UNIT = 'fog';

export default defineScene({
  unit: UNIT,
  parts: [...SHARED_PARTS, 'glass', 'glass-cloud', 'fog-bank', 'fog-heart'],
  stage(input) {
    return stageNow(input, {
      unit: UNIT,
      sculptureHeightShare: SCULPTURE_HEIGHT_SHARE,
      own(ctx) {
        return [
          inSculpture(ctx, 'now.sculpture', 'glass', SCULPTURE, { phase: 0 }),
          inAir(ctx, 'world.fog', 'fog-bank', FOG, { windFromDeg: ctx.air.windFromDeg, windMph: ctx.air.windMph }),
          inSculpture(ctx, 'now.fog', 'fog-heart', { x: 0.03, y: -0.4, z: 0.65, w: 1.15, h: 0.5, d: 0.3 }, { windFromDeg: ctx.air.windFromDeg, windMph: ctx.air.windMph }),
        ];
      },
    });
  },
});
