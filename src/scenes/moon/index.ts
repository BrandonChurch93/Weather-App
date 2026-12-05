// The `moon` unit's staging (kit/spec/MOTION.md 6.5 and 12.6): the glass
// ball, floating over the sea, under the camera the five instrument pages
// share. Stand-in box.

import { defineScene } from '../contract';
import { cameraConfig } from '../camera';
import { at, instrumentCamera, instrumentPlace } from '../instruments';
import { airOf, box, kindOf, worldOf } from '../shared';

const UNIT = 'moon';

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'moon-ball'],
  stage(input) {
    const { address, format, config } = input;
    const ball = cameraConfig(config).heroes.ball;
    const place = instrumentPlace(config, format.layout, UNIT);
    const objects = worldOf(input);
    objects.push(box(UNIT, 'moon.ball', 'moon-ball', at(place, ball.hoverM + ball.widthM / 2), [ball.widthM, ball.widthM, ball.widthM], { phase: 0 }));
    return { camera: instrumentCamera(config, format, kindOf(address, config).kind.headingDeg), air: airOf(address, config), objects };
  },
});
