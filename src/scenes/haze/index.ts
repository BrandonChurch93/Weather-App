// The `haze` unit's staging: Now in that weather (kit/spec/MOTION.md 3.13, picture Haze).
// The shared Now staging (src/scenes/now/stage.ts) sets the camera, reads the
// air from `config.kinds` and places the sky, the water, the hour ring and the
// row of platforms; this folder says what stands on the axis and in the sky.
// Every part is a stand-in until its look sample builds it.

import { defineScene } from '../contract';
import { KIND_MOON, kindMoon } from '../kind-moon';
import { farAway, inSculpture, type FarBox } from '../now/boxes';
import { SHARED_PARTS, stageNow, type NowContext } from '../now/stage';
import { SCULPTURE_HEIGHT_SHARE, SCULPTURE_WIDTH_M, SCULPTURE, ORB, BAND } from './settings';

const UNIT = 'haze';
const RAD = Math.PI / 180;

/** Where the hour ring is seen on the frame: not on a Glance or a Short frame, which hold no ring, nor on a layout that shows none. */
function ringSeen(ctx: NowContext) {
  const { format } = ctx.input;
  return format.glance !== true && format.short !== true ? ctx.camera.ring[ctx.layout].seen : null;
}

/** The band by the orb (./settings.ts, BAND): its middle's height over the rest camera's level and half its height, metres, where the sculpture stands. */
function bandSpan(ctx: NowContext): [number, number] {
  const { lowM, heightM, widthM } = ctx.sculpture;
  return [lowM + heightM * (0.5 - BAND.under) - ctx.rest.heightM, (BAND.tall * widthM) / 2];
}

/** The band's box: the degrees over the rest camera's level at which its foot and head are seen. */
export function bandBox(ctx: NowContext): FarBox {
  const [at, half] = bandSpan(ctx), far = ctx.rest.distanceM;
  return { ...BAND, lowDeg: Math.atan2(at - half, far) / RAD, highDeg: Math.atan2(at + half, far) / RAD };
}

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
        const seen = ringSeen(ctx), [reach, share, disc] = BAND.ring;
        // The ring's two side seats on the band's card (../../world/haze/index.ts, `gap`): the ring is seen `radiusPx` wide about a middle
        // `seen.y` on the rest picture, a px of which is `m` metres where the sculpture stands; the card is `widthDeg` wide and the band's own
        // height tall; the clearing reaches `reach` of the ring's radius about each seat.
        let ring = {};
        if (seen) {
          const [at, half] = bandSpan(ctx), focal = ctx.camera.focalPx[ctx.layout], m = ctx.rest.distanceM / focal;
          const side = seen.radiusPx / (2 * focal * Math.tan((BAND.widthDeg / 2) * RAD)), tall = (2 * half) / (reach * seen.radiusPx * m);
          ring = { gap: [side, ((ctx.rest.horizonY - seen.y) * m - at) / (2 * half), 1 / (reach * side), tall], share, disc };
        }
        return [
          ...(moon ? [inSculpture(ctx, 'now.moon', 'moon-ball', { ...ORB, w: ORB.w * KIND_MOON.widthShare, h: ORB.h * KIND_MOON.widthShare, d: ORB.d * KIND_MOON.widthShare }, { phase: 0, show: moon.show, lit: moon.lit, waxing: moon.waxing })] : []),
          inSculpture(ctx, 'now.sculpture', 'haze-rays', SCULPTURE, { phase: 0 }),
          inSculpture(ctx, 'now.orb', 'haze-orb', ORB, { phase: 0 }),
          farAway(ctx, 'world.band', 'haze-band', bandBox(ctx), ring),
        ];
      },
    });
  },
});
