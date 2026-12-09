// The `moon` unit's staging (kit/spec/MOTION.md 6.5 and 12.6): the glass
// ball, floating over the sea, under the camera the five instrument pages
// share. Stand-in box.

import { defineScene } from '../contract';
import { cameraConfig } from '../camera';
import { at, instrumentCamera, instrumentPlace } from '../instruments';
import { MOON_LIT_WHOLE, MOON_STARS, MOON_STARS_NEARER_SHARE, MOON_STARS_PHONE } from '../instruments.settings';
import { airOf, box, kindOf, worldOf } from '../shared';

const UNIT = 'moon';

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'moon-ball', 'moon-stars'],
  stage(input) {
    const { address, format, config } = input;
    const ball = cameraConfig(config).heroes.ball;
    const place = instrumentPlace(config, format.layout, UNIT);
    // The ball's seat is its own on each layout (the lead's ruling of Dec 8, 2026, 1:11 PM MT): the outline's centre row on the picture box's.
    const hover = ball.hoverM[format.layout];
    const objects = worldOf(input);
    // The moon's lit share (0 dark to 1 full) and whether it is growing, from the place's values (`moon.lit`, a percent, and
    // `moon.phase`, whose raw is the growing): what the ball's drawer cuts its lit side by. Null with no value.
    const lit = input.values?.get('moon.lit')?.raw, waxing = input.values?.get('moon.phase')?.raw;
    objects.push(box(UNIT, 'moon.ball', 'moon-ball', at(place, hover + ball.widthM / 2), [ball.widthM, ball.widthM, ball.widthM], { phase: 0, lit: typeof lit === 'number' ? lit / MOON_LIT_WHOLE : null, waxing: typeof waxing === 'boolean' ? waxing : null }));
    // The glass stars inside the ball (SCREENS section 4; built by the stage's rods' drawer, src/world/stage/, `STAR`): where `MOON_STARS` puts each, nearer the camera than the ball's middle.
    // Each is first put in the ball's own plane, then drawn along the camera's line to it, so it is seen where the plane's point is.
    const camera = instrumentCamera(config, format, kindOf(address, config).kind.headingDeg);
    const [eyeX, eyeY, eyeZ] = camera.position;
    const middleY = hover + ball.widthM / 2;
    const share = (eyeZ - (place.z + MOON_STARS_NEARER_SHARE * ball.widthM)) / (eyeZ - place.z);
    // iPhone has its own table (`MOON_STARS_PHONE`): the three in the places of its picture at their one real size, and a fourth, turned.
    (format.layout === 'iphone' ? MOON_STARS_PHONE : MOON_STARS).forEach((star, index, all) => {
      // One real size on every layout (SP35): the width is not drawn in with the place.
      const side = ball.widthM * star.width;
      const x = eyeX + (place.x + star.across * ball.widthM - eyeX) * share;
      const y = eyeY + (middleY + star.up * ball.widthM - eyeY) * share;
      objects.push(box(UNIT, `moon.star.${index}`, 'moon-stars', [x, y, eyeZ + (place.z - eyeZ) * share], [side, side, side], { index, of: all.length, phase: index / all.length }, star.turn));
    });
    return { camera, air: airOf(address, config), objects };
  },
});
