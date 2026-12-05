// The `tonight` unit's staging (kit/spec/MOTION.md 7.3 and 12.6): a long
// glass tube across the sea, cut by both side edges, with an hour sculpture
// over each hour. Stand-in boxes; the tube's line is a plain sag whose rise
// fills the box seen on the picture, not the night's temperatures.

import { defineScene, type WorldObject } from '../contract';
import { cameraConfig, metresPerPx, restCamera, screenRest } from '../camera';
import { airOf, box, kindOf, worldOf } from '../shared';
import { HOURS, LOWEST_X, OVERRUN_SHARE, SEGMENTS } from './settings';

const UNIT = 'tonight';

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'ribbon', 'hour-sculptures'],
  stage(input) {
    const { address, format, config } = input;
    const layout = format.layout;
    const heroes = cameraConfig(config).heroes;
    const rest = screenRest(config, UNIT, layout);
    const mPerPx = metresPerPx(config, layout, rest.distanceM);
    const tube = heroes.ribbon.tubeM;
    const hour = heroes.hourSculpture.widthM;
    const hover = heroes.ribbon.hoverM[layout];
    const frameWidthM = config.sizes[layout].width * mPerPx;
    const lowestX = (LOWEST_X[layout] - rest.axisX) * mPerPx;
    const reach = frameWidthM / 2 + Math.abs(lowestX);
    // The tube rises from its lowest point by what the seen box leaves over the tube and a sculpture.
    // It reaches that rise under the highest hour, not at the frame's far edge, so that hour's top meets the box's top.
    const count = HOURS[layout];
    const pitch = frameWidthM / count;
    const hourX = (index: number) => (index + 0.5 - count / 2) * pitch;
    const farthest = Math.max(...Array.from({ length: count }, (_, index) => Math.abs(hourX(index) - lowestX) / reach));
    const rise = Math.max(0, (rest.box.y1 - rest.box.y0) * mPerPx - tube - hour) / farthest ** 2;
    const foot = (x: number) => hover + rise * ((x - lowestX) / reach) ** 2;

    const objects: WorldObject[] = worldOf(input);
    const length = (frameWidthM * OVERRUN_SHARE) / SEGMENTS;
    for (let index = 0; index < SEGMENTS; index += 1) {
      const x = (index + 0.5 - SEGMENTS / 2) * length;
      objects.push(box(UNIT, `tonight.ribbon.${index}`, 'ribbon', [x, foot(x) + tube / 2, 0], [length, tube, tube], { index, of: SEGMENTS }));
    }
    for (let index = 0; index < count; index += 1) {
      const x = hourX(index);
      objects.push(box(UNIT, `tonight.hour.${index}`, 'hour-sculptures', [x, foot(x) + tube + hour / 2, 0], [hour, hour, hour], { index, of: count, phase: index / count, code: null }));
    }
    return { camera: restCamera(config, format, rest, kindOf(address, config).kind.headingDeg), air: airOf(address, config), objects };
  },
});
