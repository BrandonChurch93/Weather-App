// The `places` unit's staging (kit/spec/MOTION.md 7.5 and 12.6): one glass
// bell jar a saved place, each on a glass plate in the sea. Behind the
// Sources page stand the sky and the water alone, with no domes
// (kit/spec/SCREENS.md 4, the Sources page). Stand-in boxes.

import { defineScene, type WorldObject } from '../contract';
import { cameraConfig, restCamera, screenRest } from '../camera';
import { airOf, box, kindOf, worldOf } from '../shared';
import { COLUMNS, DOME_HEIGHT_SHARE, FAR_ROW_TIMES, PITCH_M, PLATE_THICK_M, ROWS } from './settings';

const UNIT = 'places';

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'domes', 'dome-plates'],
  stage(input) {
    const { address, format, config } = input;
    const layout = format.layout;
    const domes = cameraConfig(config).heroes.domes;
    const rest = screenRest(config, UNIT, layout);
    const objects: WorldObject[] = worldOf(input);
    if (address.route !== 'sources') {
      const columns = COLUMNS[layout];
      const height = domes.widthM * DOME_HEIGHT_SHARE;
      for (let row = 0; row < ROWS[layout]; row += 1) {
        // The near row stands under the axis; a farther row is the same glass that many times as far from the camera.
        const z = -rest.distanceM * (FAR_ROW_TIMES ** row - 1);
        for (let column = 0; column < columns; column += 1) {
          const index = row * columns + column;
          const x = (column - (columns - 1) / 2) * PITCH_M[layout];
          objects.push(box(UNIT, `places.plate.${index}`, 'dome-plates', [x, PLATE_THICK_M / 2, z], [domes.plateWidthM, PLATE_THICK_M, domes.plateWidthM], { index, row }));
          objects.push(box(UNIT, `places.dome.${index}`, 'domes', [x, PLATE_THICK_M + height / 2, z], [domes.widthM, height, domes.widthM], { index, row, kind: null }));
        }
      }
    }
    return { camera: restCamera(config, format, rest, kindOf(address, config).kind.headingDeg), air: airOf(address, config), objects };
  },
});
