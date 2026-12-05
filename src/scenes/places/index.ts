// The `places` unit's staging (kit/spec/MOTION.md 7.5 and 12.6): one glass
// bell jar a saved place, each on a glass plate in the sea. Behind the
// Sources page stand the sky and the water alone, with no domes
// (kit/spec/SCREENS.md 4, the Sources page). Stand-in boxes.

import { defineScene, type WorldObject } from '../contract';
import { cameraConfig, restCamera, screenRest } from '../camera';
import { airOf, box, kindOf, worldOf } from '../shared';
import { COLUMNS, DOME_HEIGHT_SHARE, DOME_WEATHER_HEIGHT_SHARE, DOME_WEATHER_WIDTH_SHARE, FAR_ROW_AS_PICTURED, FAR_ROW_SEEN, FAR_ROW_TIMES, PITCH_M, PLATE_THICK_M, ROWS } from './settings';

const UNIT = 'places';

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'domes', 'dome-plates', 'dome-weather'],
  stage(input) {
    const { address, format, config } = input;
    const layout = format.layout;
    const domes = cameraConfig(config).heroes.domes;
    const rest = screenRest(config, UNIT, layout);
    const objects: WorldObject[] = worldOf(input);
    if (address.route !== 'sources') {
      const columns = COLUMNS[layout];
      const focalPx = cameraConfig(config).focalPx[layout];
      const height = domes.widthM * DOME_HEIGHT_SHARE;
      for (let row = 0; row < ROWS[layout]; row += 1) {
        // The near row stands under the axis; a farther row is the same glass that many times as far from the camera,
        // or (SP32, not ruled) the row as the picture has it: on the water at the picture's row, larger glass farther off.
        const pictured = row > 0 && FAR_ROW_AS_PICTURED;
        // Metres to the camera for a point on the water seen on the picture's row, and metres a px at that distance.
        const away = pictured ? (focalPx * rest.heightM) / (FAR_ROW_SEEN.plateMiddleY - rest.horizonY) : rest.distanceM * FAR_ROW_TIMES ** row;
        const mPerPxThere = away / focalPx;
        const grown = pictured ? (FAR_ROW_SEEN.plateWidthPx * mPerPxThere) / domes.plateWidthM : 1;
        const pitch = pictured ? FAR_ROW_SEEN.pitchPx * mPerPxThere : PITCH_M[layout];
        const middle = pictured ? (FAR_ROW_SEEN.middleX - rest.axisX) * mPerPxThere : 0;
        const z = rest.distanceM - away;
        for (let column = 0; column < columns; column += 1) {
          const index = row * columns + column;
          const x = middle + (column - (columns - 1) / 2) * pitch;
          const thick = PLATE_THICK_M * grown;
          objects.push(box(UNIT, `places.plate.${index}`, 'dome-plates', [x, thick / 2, z], [domes.plateWidthM * grown, thick, domes.plateWidthM * grown], { index, row }));
          objects.push(box(UNIT, `places.dome.${index}`, 'domes', [x, thick + (height * grown) / 2, z], [domes.widthM * grown, height * grown, domes.widthM * grown], { index, row, kind: null }));
          // The weather inside the dome, a named stand-in standing on the plate (settings.ts says what its `kind` waits on).
          const inside = domes.widthM * grown * DOME_WEATHER_WIDTH_SHARE;
          const tall = height * grown * DOME_WEATHER_HEIGHT_SHARE;
          objects.push(box(UNIT, `places.dome.${index}.weather`, 'dome-weather', [x, thick + tall / 2, z], [inside, tall, inside], { index, row, kind: null, phase: index / (columns * ROWS[layout]) }));
        }
      }
    }
    return { camera: restCamera(config, format, rest, kindOf(address, config).kind.headingDeg), air: airOf(address, config), objects };
  },
});
