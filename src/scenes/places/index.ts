// The `places` unit's staging (kit/spec/MOTION.md 7.5 and 12.6): one glass
// bell jar a saved place, each on a glass plate in the sea. Behind the
// Sources page stand the sky and the water alone, with no domes
// (kit/spec/SCREENS.md 4, the Sources page). Stand-in boxes.

import { defineScene, type WorldObject } from '../contract';
import type { WorldFormat, WorldPlaces } from '../../core/frame';
import { cameraConfig, fitFraming, restCamera, screenRest } from '../camera';
import { KIND_VALUE } from '../settings';
import { airOf, box, kindOf, worldOf } from '../shared';
import { BASE_OVER_CELL_PX, COLUMNS, DOME_FALL_DEPTH_SHARE, DOME_FALL_WIDTH_SHARE, DOME_HEIGHT_SHARE, DOME_WEATHER_DEPTH_SHARE, DOME_WEATHER_HEIGHT_SHARE, DOME_WEATHER_MIDDLE_SHARE, PITCH_M, PLATE_THICK_M, ROWS } from './settings';

const UNIT = 'places';
const FAMILY_HAS = ['I01', 'I03', 'I12', 'I17', 'I09', 'I19', 'I37', 'I38', 'I39', 'I02', 'I04', 'I05', 'I08', 'I10', 'I11', 'I13', 'I14', 'I15', 'I18', 'I06'];

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'domes', 'dome-plates', 'dome-weather', 'dome-weather-small', 'rain', 'jar-puff', 'jar-thunder', 'dome-inside', 'jar-fog'],
  stage(input) {
    const { address, format, config } = input;
    const layout = format.layout;
    const domes = cameraConfig(config).heroes.domes;
    const rest = screenRest(config, UNIT, layout);
    const objects: WorldObject[] = worldOf(input);
    if (address.route !== 'sources') {
      const columns = COLUMNS[layout];
      const height = domes.widthM * DOME_HEIGHT_SHARE[layout];
      // One row under the axis on every layout (D79). A page holds `columns` places; `slot` counts the saved places from the first
      // page's first, and `place` is that place's id when the values give the list (the same list on every layout).
      const saved = input.values ? input.values.ids('place') : [];
      // Where the frame names the cells of type (`format.places`), the row stands back until every base's near edge is seen clear
      // above its cells' top row, and each jar stands on its cell's middle column. The glass keeps its metres. With no such word
      // the row is the config's, to the bit.
      const cells = cellsOnFrame(format);
      // A px of the frame is taken back to the reference frame's through the fitted framing, as the camera lays it (MOTION 12.11).
      const fit = fitFraming(config, format);
      const focalPx = cameraConfig(config).focalPx[layout];
      const topRow = cells ? (Math.min(...cells.map((cell) => cell.y)) - fit.shiftY) / fit.scale - BASE_OVER_CELL_PX : null;
      const z = topRow !== null && topRow > rest.horizonY ? Math.min(0, rest.distanceM - domes.plateWidthM / 2 - (focalPx * rest.heightM) / (topRow - rest.horizonY)) : 0;
      for (let row = 0; row < ROWS[layout]; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          const index = row * columns + column;
          const slot = (address.page - 1) * columns * ROWS[layout] + index;
          // The kind of the slot's own place, by its id, whichever place is in view; null with no place there or no values.
          const held = saved[slot] ? input.values?.get(`place[${saved[slot]}].${KIND_VALUE}`)?.raw : null;
          const kind = typeof held === 'string' ? held : null;
          const icon = saved[slot] ? input.values?.get(`place[${saved[slot]}].now.icon`)?.raw : null;
          const code = typeof icon === 'string' ? icon : null;
          const cell = cells && saved[slot] ? cells.find((one) => one.id === saved[slot]) : undefined;
          const x = cell ? (((cell.x + cell.width / 2 - fit.shiftX) / fit.scale - rest.axisX) * (rest.distanceM - z)) / focalPx : (column - (columns - 1) / 2) * PITCH_M[layout];
          objects.push(box(UNIT, `places.plate.${index}`, 'dome-plates', [x, PLATE_THICK_M / 2, z], [domes.plateWidthM, PLATE_THICK_M, domes.plateWidthM], { index, row, slot }));
          objects.push(box(UNIT, `places.dome.${index}`, 'domes', [x, PLATE_THICK_M + height / 2, z], [domes.widthM, height, domes.widthM], { index, row, slot, place: saved[slot] ?? null, kind }));
          // The weather inside the dome, a named stand-in in two boxes (settings.ts says what their `kind` is): the body in
          // the upper middle of the glass, the showcase's own width, and the fall under it, from the body's base to the plate's top.
          const inside = config.world.sculptureWidthM;
          const tall = height * DOME_WEATHER_HEIGHT_SHARE;
          const middle = PLATE_THICK_M + height * (layout === 'iphone' ? 0.555 : DOME_WEATHER_MIDDLE_SHARE);
          const phase = index / (columns * ROWS[layout]);
          // LAB (the 2:56 PM ruling, a): the fog's and the storm's jars hold a vapour cloud, no icon: the vapour's free body (the Map clouds' body stood as glass in j10).
          const VAPOUR: Record<string, readonly [string, number, number]> = { fog: ['jar-puff', 0.85, 0.44], thunderstorm: ['jar-thunder', 1.0, 0.5] };
          const vapour = kind !== null ? VAPOUR[kind] : undefined;
          if (vapour) objects.push(box(UNIT, `places.dome.${index}.weather`, vapour[0], [x, middle, z], [domes.widthM * vapour[1], domes.widthM * vapour[2], inside * DOME_WEATHER_DEPTH_SHARE], { index, row, slot, kind, windMph: 3 }));
          else objects.push(box(UNIT, `places.dome.${index}.weather`, code !== null && !FAMILY_HAS.includes(code) ? 'dome-weather-small' : 'dome-weather', [x, middle, z], [inside * (code !== null && !FAMILY_HAS.includes(code) ? 1.3 : 1.1), tall, inside * DOME_WEATHER_DEPTH_SHARE], { index, row, slot, kind, code, phase, piece: 'body' }));
          const drop = middle - tall / 2 - PLATE_THICK_M;
          // LAB, scratch: the weather down to the floor. The rain's own boxed fall under a wet body (one a frame: the rain's), the
          // vapour's fog bank pooled on the plate, and the land's lab part for the bolt and the light inside.
          const LAB = { rainKinds: ['rain', 'showers', 'rainbow', 'heavy_rain'], rainWide: 0.6, rainDeep: 0.3, fogHighShare: 0.3, fogWideShare: 0.95 };
          if (kind !== null && LAB.rainKinds.includes(kind) && !objects.some((one) => one.part === 'rain')) objects.push(box(UNIT, `places.dome.${index}.rain`, 'rain', [x, PLATE_THICK_M + drop / 2, z], [inside * LAB.rainWide, drop, inside * LAB.rainDeep], { gapM: drop, rateMmH: config.kinds[kind]?.rateMmH ?? null }));
          const POOL: Record<string, readonly [string, number]> = { fog: ['jar-fog', 0.5] }; // the 2:56 PM ruling, b: the fog's pool alone
          const pool = kind !== null ? POOL[kind] : undefined;
          if (pool) objects.push(box(UNIT, `places.dome.${index}.pool`, pool[0], [x, PLATE_THICK_M + (height * pool[1]) / 2, z], [domes.widthM * LAB.fogWideShare, height * pool[1], domes.widthM * LAB.fogWideShare], { windMph: 3 }));
          if (kind !== null) objects.push(box(UNIT, `places.dome.${index}.inside`, 'dome-inside', [x, PLATE_THICK_M + drop / 2, z], [inside, drop, inside * DOME_WEATHER_DEPTH_SHARE], { index, kind }));
          if (code === null) objects.push(box(UNIT, `places.dome.${index}.fall`, 'dome-weather', [x, PLATE_THICK_M + drop / 2, z], [inside * DOME_FALL_WIDTH_SHARE, drop, inside * DOME_WEATHER_DEPTH_SHARE * DOME_FALL_DEPTH_SHARE], { index, row, slot, kind, phase, piece: 'fall', gapM: drop }));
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
