// The `blizzard` unit's staging: Now in that weather (kit/spec/MOTION.md 3.10, picture Blizzard).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera, reads the
// air from `config.kinds` and places the sky, the water, the hour ring and the
// row of platforms; this folder says what stands on the axis and in the sky.
// Every part is a stand-in until its look sample builds it.

import { defineScene } from '../contract';
import { inAir, inSculpture } from '../now/boxes';
import { SHARED_PARTS, stageNow } from '../now/stage';
import { SCULPTURE_HEIGHT_SHARE, SCULPTURE, PLUME, SNOW } from './settings';
import { BORN, BORN_FULL } from '../now/settings';

const UNIT = 'blizzard';

export default defineScene({
  unit: UNIT,
  parts: [...SHARED_PARTS, 'blizzard-cloud', 'blizzard-plume', 'snow'],
  stage(input) {
    return stageNow(input, {
      unit: UNIT,
      sculptureHeightShare: SCULPTURE_HEIGHT_SHARE,
      own(ctx) {
        return [
          inSculpture(ctx, 'now.sculpture', 'blizzard-cloud', SCULPTURE, { phase: 0 }),
          inSculpture(ctx, 'now.plume', 'blizzard-plume', PLUME, { phase: 0 }),
          inAir(ctx, 'world.snow', 'snow', SNOW, { snowWord: ctx.air.snowWord, windFromDeg: ctx.air.windFromDeg, windMph: ctx.air.windMph, [BORN]: BORN_FULL }),
        ];
      },
    });
  },
});
