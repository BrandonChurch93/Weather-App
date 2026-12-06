// The `places` unit's staging (kit/spec/MOTION.md 7.5 and 12.6): one glass
// bell jar a saved place, each on a glass plate in the sea. Behind the
// Sources page stand the sky and the water alone, with no domes
// (kit/spec/SCREENS.md 4, the Sources page). Stand-in boxes.

import { defineScene, type WorldObject } from '../contract';
import type { WorldFormat, WorldPlaces } from '../../core/frame';
import { cameraConfig, frameScale, restCamera, screenRest } from '../camera';
import { airOf, box, kindOf, worldOf } from '../shared';
import { BASE_OVER_CELL_PX, COLUMNS, DOME_HEIGHT_SHARE, DOME_WEATHER_HEIGHT_SHARE, DOME_WEATHER_MIDDLE_SHARE, DOME_WEATHER_WIDTH_SHARE, PITCH_M, PLATE_THICK_M, ROWS } from './settings';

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
      // Where the frame names the cells of type (`format.places`), the row stands back until every base's near edge is seen clear
      // above its cells' top row, and each jar stands on its cell's middle column. The glass keeps its metres. With no such word
      // the row is the config's, to the bit.
      const cells = cellsOnFrame(format);
      const k = frameScale(config, format);
      const focalPx = cameraConfig(config).focalPx[layout];
      const topRow = cells ? Math.min(...cells.map((cell) => cell.y)) / k - BASE_OVER_CELL_PX : null;
      const z = topRow !== null && topRow > rest.horizonY ? Math.min(0, rest.distanceM - domes.plateWidthM / 2 - (focalPx * rest.heightM) / (topRow - rest.horizonY)) : 0;
      for (let row = 0; row < ROWS[layout]; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          const index = row * columns + column;
          const slot = (address.page - 1) * columns * ROWS[layout] + index;
          const cell = cells && saved[slot] ? cells.find((one) => one.id === saved[slot]) : undefined;
          const x = cell ? (((cell.x + cell.width / 2) / k - rest.axisX) * (rest.distanceM - z)) / focalPx : (column - (columns - 1) / 2) * PITCH_M[layout];
          objects.push(box(UNIT, `places.plate.${index}`, 'dome-plates', [x, PLATE_THICK_M / 2, z], [domes.plateWidthM, PLATE_THICK_M, domes.plateWidthM], { index, row, slot }));
          objects.push(box(UNIT, `places.dome.${index}`, 'domes', [x, PLATE_THICK_M + height / 2, z], [domes.widthM, height, domes.widthM], { index, row, slot, place: saved[slot] ?? null, kind: null }));
          // The weather inside the dome, a named stand-in in the upper middle of the glass (settings.ts says what its `kind` waits on).
          const inside = domes.widthM * DOME_WEATHER_WIDTH_SHARE;
          const tall = height * DOME_WEATHER_HEIGHT_SHARE;
          objects.push(box(UNIT, `places.dome.${index}.weather`, 'dome-weather', [x, PLATE_THICK_M + height * DOME_WEATHER_MIDDLE_SHARE, z], [inside, tall, inside], { index, row, slot, kind: null, phase: index / (columns * ROWS[layout]) }));
        }
      }
    }
    return { camera: restCamera(config, format, rest, kindOf(address, config).kind.headingDeg), air: airOf(address, config), objects };
  },
});

/** The cells of type the frame names, or null where it names none or a figure that is no number. */
function cellsOnFrame(format: WorldFormat): WorldPlaces['cells'] | null {
  const cells = format.places?.cells;
  if (!Array.isArray(cells) || cells.length === 0) return null;
  return cells.every((cell) => [cell.x, cell.y, cell.width, cell.height].every((n) => Number.isFinite(n))) ? cells : null;
}
