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

/** The band's box by the orb (./settings.ts, BAND): the degrees over the rest camera's level at which its foot and head are seen. */
/** The band's row where the hour ring stands on the frame (not on a Glance or a Short frame, which hold no ring), and where the ring is seen. */
function ringRow(ctx: NowContext) {
  const { format } = ctx.input, seen = ctx.camera.ring[ctx.layout].seen;
  return seen && format.glance !== true && format.short !== true ? { row: BAND.ring[ctx.layout], seen } : undefined;
}

export function bandBox(ctx: NowContext): FarBox {
  const { lowM, heightM, widthM } = ctx.sculpture, { heightM: eyeM, distanceM } = ctx.rest;
  const [under, tall] = ringRow(ctx)?.row ?? [BAND.under, BAND.tall];
  const at = lowM + heightM * (0.5 - under) - eyeM, half = (tall * widthM) / 2;
  return { ...BAND, lowDeg: Math.atan2(at - half, distanceM) / RAD, highDeg: Math.atan2(at + half, distanceM) / RAD };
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
        const on = ringRow(ctx), ring = on?.row, box = bandBox(ctx);
        // The ring's two side seats on the band's card (../../world/haze/index.ts, `gap`): the ring is seen `radiusPx` wide about a middle
        // `seen.y` on the rest picture, the card stands `distanceM` off; the clearing reaches `ring[2]` of the ring's radius about each seat.
        let gap: number[] | undefined;
        if (on && ring) {
          const focal = ctx.camera.focalPx[ctx.layout], far = BAND.distanceM, wide = 2 * far * Math.tan((BAND.widthDeg / 2) * RAD);
          const low = far * Math.tan(box.lowDeg * RAD), high = far * Math.tan(box.highDeg * RAD), reach = (ring[2] * on.seen.radiusPx * far) / focal;
          gap = [(on.seen.radiusPx * far) / focal / wide, (((ctx.rest.horizonY - on.seen.y) * far) / focal - (low + high) / 2) / (high - low), wide / reach, (high - low) / reach];
        }
        return [
          ...(moon ? [inSculpture(ctx, 'now.moon', 'moon-ball', { ...ORB, w: ORB.w * KIND_MOON.widthShare, h: ORB.h * KIND_MOON.widthShare, d: ORB.d * KIND_MOON.widthShare }, { phase: 0, show: moon.show, lit: moon.lit, waxing: moon.waxing })] : []),
          inSculpture(ctx, 'now.sculpture', 'haze-rays', SCULPTURE, { phase: 0 }),
          inSculpture(ctx, 'now.orb', 'haze-orb', ORB, { phase: 0 }),
          farAway(ctx, 'world.band', 'haze-band', box, ring && gap ? { gap, share: ring[3], disc: ring[4] } : {}),
        ];
      },
    });
  },
});
