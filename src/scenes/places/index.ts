// The `places` unit's staging (kit/spec/MOTION.md 7.5 and 12.6): one glass
// bell jar a saved place, each on a glass plate in the sea. Behind the
// Sources page stand the sky and the water alone, with no domes
// (kit/spec/SCREENS.md 4, the Sources page). Stand-in boxes.

import { defineScene, type WorldObject } from '../contract';
import { cameraConfig, restCamera, screenRest } from '../camera';
import { airOf, box, kindOf, worldOf } from '../shared';
import { COLUMNS, DOME_HEIGHT_SHARE, DOME_WEATHER_HEIGHT_SHARE, DOME_WEATHER_MIDDLE_SHARE, DOME_WEATHER_WIDTH_SHARE, PITCH_M, PLATE_THICK_M, ROWS } from './settings';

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
      const height = domes.widthM * DOME_HEIGHT_SHARE;
      // One row under the axis on every layout (D79). A page holds `columns` places; `slot` counts the saved places from the first
      // page's first, and `place` is that place's id when the values give the list (the same list on every layout).
      const saved = input.values ? input.values.ids('place') : [];
      for (let row = 0; row < ROWS[layout]; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          const index = row * columns + column;
          const slot = (address.page - 1) * columns * ROWS[layout] + index;
          const x = (column - (columns - 1) / 2) * PITCH_M[layout];
          objects.push(box(UNIT, `places.plate.${index}`, 'dome-plates', [x, PLATE_THICK_M / 2, 0], [domes.plateWidthM, PLATE_THICK_M, domes.plateWidthM], { index, row, slot }));
          objects.push(box(UNIT, `places.dome.${index}`, 'domes', [x, PLATE_THICK_M + height / 2, 0], [domes.widthM, height, domes.widthM], { index, row, slot, place: saved[slot] ?? null, kind: null }));
          // The weather inside the dome, a named stand-in in the upper middle of the glass (settings.ts says what its `kind` waits on).
          const inside = domes.widthM * DOME_WEATHER_WIDTH_SHARE;
          const tall = height * DOME_WEATHER_HEIGHT_SHARE;
          objects.push(box(UNIT, `places.dome.${index}.weather`, 'dome-weather', [x, PLATE_THICK_M + height * DOME_WEATHER_MIDDLE_SHARE, 0], [inside, tall, inside], { index, row, slot, kind: null, phase: index / (columns * ROWS[layout]) }));
        }
      }
    }
    return { camera: restCamera(config, format, rest, kindOf(address, config).kind.headingDeg), air: airOf(address, config), objects };
  },
});
