// The `haze` unit's staging: Now in that weather (kit/spec/MOTION.md 3.13, picture Haze).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera, reads the
// air from `config.kinds` and places the sky, the water, the hour ring and the
// row of platforms; this folder says what stands on the axis and in the sky.
// Every part is a stand-in until its look sample builds it.

import { defineScene } from '../contract';
import { KIND_MOON, kindMoon } from '../kind-moon';
import { farAway, inSculpture } from '../now/boxes';
import { SHARED_PARTS, stageNow } from '../now/stage';
import { SCULPTURE_HEIGHT_SHARE, SCULPTURE_WIDTH_M, SCULPTURE, ORB, BAND } from './settings';

const UNIT = 'haze';

export default defineScene({
  unit: UNIT,
  parts: [...SHARED_PARTS, 'moon-ball', 'haze-rays', 'haze-orb', 'haze-band'],
  stage(input) {
    return stageNow(input, {
      unit: UNIT,
      sculptureHeightShare: SCULPTURE_HEIGHT_SHARE,
      sculptureWidthM: SCULPTURE_WIDTH_M,
      own(ctx) {
        // D687: by night the Moon ball stands at the sun ball's seat while the place's moon is up (../kind-moon.ts).
        const moon = kindMoon(ctx.input);
        return [
          ...(moon ? [inSculpture(ctx, 'now.moon', 'moon-ball', { ...ORB, w: ORB.w * KIND_MOON.widthShare, h: ORB.h * KIND_MOON.widthShare, d: ORB.d * KIND_MOON.widthShare }, { phase: 0, show: moon.show, lit: moon.lit, waxing: moon.waxing })] : []),
          inSculpture(ctx, 'now.sculpture', 'haze-rays', SCULPTURE, { phase: 0 }),
          inSculpture(ctx, 'now.orb', 'haze-orb', ORB, { phase: 0 }),
          farAway(ctx, 'world.band', 'haze-band', BAND, {}),
        ];
      },
    });
  },
});
