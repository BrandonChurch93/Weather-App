// The `humidity` unit's staging (kit/spec/MOTION.md 6.2 and 12.6): the glass
// drop, floating over the sea, under the camera the five instrument pages
// share. Its glass is the world's (src/world/glass/drop.ts), a first make.

import { defineScene } from '../contract';
import { cameraConfig } from '../camera';
import { at, instrumentCamera, instrumentPlace } from '../instruments';
import { airOf, box, kindOf, worldOf } from '../shared';

const UNIT = 'humidity';

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'drop'],
  stage(input) {
    const { address, format, config } = input;
    const layout = format.layout;
    const drop = cameraConfig(config).heroes.drop;
    const place = instrumentPlace(config, layout, UNIT);
    const objects = worldOf(input);
    objects.push(box(UNIT, 'humidity.drop', 'drop', at(place, drop.hoverM[layout] + drop.heightM / 2), [drop.widthM, drop.heightM, drop.widthM], { phase: 0 }));
    return { camera: instrumentCamera(config, format, kindOf(address, config).kind.headingDeg), air: airOf(address, config), objects };
  },
});
