// The `northern_lights` unit's staging: Now in that weather (kit/spec/MOTION.md 3.25, picture Northern Lights).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera, reads the
// air from `config.kinds` and places the sky, the water, the hour ring and the
// row of platforms; this folder says what stands on the axis and in the sky.
// Every part is a stand-in until its look sample builds it.

import { defineScene } from '../contract';
import { farAway, inSculpture } from '../now/boxes';
import { SHARED_PARTS, stageNow } from '../now/stage';
import { SCULPTURE_HEIGHT_SHARE, SCULPTURE_WIDTH_M, SCULPTURE, ICE_CRYSTALS, CURTAINS, SHORELINE } from './settings';

const UNIT = 'northern_lights';

export default defineScene({
  unit: UNIT,
  parts: [...SHARED_PARTS, 'northern-lights-crescent', 'northern-lights-ice-crystals', 'northern-lights-curtains', 'northern-lights-shoreline'],
  stage(input) {
    return stageNow(input, {
      unit: UNIT,
      sculptureHeightShare: SCULPTURE_HEIGHT_SHARE,
      sculptureWidthM: SCULPTURE_WIDTH_M,
      own(ctx) {
        return [
          inSculpture(ctx, 'now.sculpture', 'northern-lights-crescent', SCULPTURE, { phase: 0 }),
          inSculpture(ctx, 'now.ice-crystals', 'northern-lights-ice-crystals', ICE_CRYSTALS, { phase: 0 }),
          farAway(ctx, 'world.curtains', 'northern-lights-curtains', CURTAINS, {}),
          farAway(ctx, 'world.shoreline', 'northern-lights-shoreline', SHORELINE, {}),
        ];
      },
    });
  },
});
