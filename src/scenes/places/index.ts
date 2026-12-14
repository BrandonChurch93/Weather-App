// The `places` unit's staging (kit/spec/MOTION.md 7.5 and 12.6): one glass
// bell jar a saved place, each on a glass plate in the sea. Behind the
// Sources page stand the sky and the water alone, with no domes
// (kit/spec/SCREENS.md 4, the Sources page). Stand-in boxes.

import { defineScene, type WorldObject } from '../contract';
import type { WorldFormat, WorldPlaces } from '../../core/frame';
import { cameraConfig, fitFraming, footFraming, restCamera, screenRest, type Framing } from '../camera';
import { KIND_VALUE } from '../settings';
import { airOf, box, kindOf, worldOf } from '../shared';
import { JAR_PARTS, stageJarInside } from '../../world/land/dome-inside';
import { BASE_OVER_CELL_PX, COLUMNS, DOME_FALL_DEPTH_SHARE, DOME_FALL_WIDTH_SHARE, DOME_HEIGHT_SHARE, DOME_WEATHER_DEPTH_SHARE, DOME_WEATHER_HEIGHT_SHARE, DOME_WEATHER_MIDDLE_SHARE, PITCH_M, PLATE_THICK_M, ROWS, SHORT_PLACES_TOP_PX } from './settings';

const UNIT = 'places';

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'domes', 'dome-plates', 'dome-weather', ...JAR_PARTS],
  stage(input) {
    const { address, format, config } = input;
    const layout = format.layout;
    const domes = cameraConfig(config).heroes.domes;
    const rest = screenRest(config, UNIT, layout);
    const objects: WorldObject[] = worldOf(input);
    // The framing the picture is laid by where it is not the fitted: a short phone's (`footFraming`), a Short frame's (`shortPlacesFraming`).
    let own: Framing | null = footFraming(config, format);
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
      // On a short phone the picture lies with its foot on the frame's foot, as the cells do (`footFraming`): the jars keep their size.
      const focalPx = cameraConfig(config).focalPx[layout];
      own = shortPlacesFraming(format, fitFraming(config, format), config.sizes[layout].width, rest, cells, focalPx, domes.plateWidthM, PLATE_THICK_M + height) ?? own;
      const fit = own ?? fitFraming(config, format);
      const topRow = cells ? (Math.min(...cells.map((cell) => cell.y)) - fit.shiftY) / fit.scale - BASE_OVER_CELL_PX : null;
      const z = topRow !== null && topRow > rest.horizonY ? Math.min(0, rest.distanceM - domes.plateWidthM / 2 - (focalPx * rest.heightM) / (topRow - rest.horizonY)) : 0;
      for (let row = 0; row < ROWS[layout]; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          const index = row * columns + column;
          const slot = (address.page - 1) * columns * ROWS[layout] + index;
          // SCREENS 5, `no-places`: the current place alone is one dome. So where the values give a list that fits one page, a
          // slot past its last place stands no jar (SEEN Dec 11, 2026, 10:05 PM MT under a kind, whose set holds one place: one
          // jar filled and four empty, with no name under them). A list of more pages keeps every page's row whole, so the glass
          // does not move from page to page (D79), and with no list given yet the row stands whole, as it did.
          // DATA's lines (Dec 12, 2026; told to the stage, not asked): SCREENS 5, `no-places` with location off is "one empty glass
          // dome". SEEN on a Live page with nothing saved, 1:58 AM MT: "No places yet." over five empty jars. The values are there
          // and their list is empty (the saved list is known at once, before any weather), so the first slot alone stands a jar, the
          // slot the current place takes when location answers. With no values at all the row stands whole, as it did.
          if (input.values && saved.length === 0 && slot !== 0) continue;
          if (saved.length > 0 && saved.length <= columns * ROWS[layout] && !saved[slot]) continue;
          // The kind of the slot's own place, by its id, whichever place is in view; null with no place there or no values.
          const held = saved[slot] ? input.values?.get(`place[${saved[slot]}].${KIND_VALUE}`)?.raw : null;
          const kind = typeof held === 'string' ? held : null;
          const cell = cells && saved[slot] ? cells.find((one) => one.id === saved[slot]) : undefined;
          const x = cell ? (((cell.x + cell.width / 2 - fit.shiftX) / fit.scale - rest.axisX) * (rest.distanceM - z)) / focalPx : (column - (columns - 1) / 2) * PITCH_M[layout];
          objects.push(box(UNIT, `places.plate.${index}`, 'dome-plates', [x, PLATE_THICK_M / 2, z], [domes.plateWidthM, PLATE_THICK_M, domes.plateWidthM], { index, row, slot }));
          objects.push(box(UNIT, `places.dome.${index}`, 'domes', [x, PLATE_THICK_M + height / 2, z], [domes.widthM, height, domes.widthM], { index, row, slot, place: saved[slot] ?? null, kind }));
          // The weather inside the dome, a named stand-in in two boxes (settings.ts says what their `kind` is): the body in
          // the upper middle of the glass, the showcase's own width, and the fall under it, from the body's base to the plate's top.
          const inside = config.world.sculptureWidthM;
          const tall = height * DOME_WEATHER_HEIGHT_SHARE;
          const middle = PLATE_THICK_M + height * DOME_WEATHER_MIDDLE_SHARE;
          const phase = index / (columns * ROWS[layout]);
          objects.push(box(UNIT, `places.dome.${index}.weather`, 'dome-weather', [x, middle, z], [inside, tall, inside * DOME_WEATHER_DEPTH_SHARE], { index, row, slot, kind, phase, piece: 'body' }));
          const drop = middle - tall / 2 - PLATE_THICK_M;
          objects.push(box(UNIT, `places.dome.${index}.fall`, 'dome-weather', [x, PLATE_THICK_M + drop / 2, z], [inside * DOME_FALL_WIDTH_SHARE, drop, inside * DOME_WEATHER_DEPTH_SHARE * DOME_FALL_DEPTH_SHARE], { index, row, slot, kind, phase, piece: 'fall', gapM: drop }));
          // What the jar holds (the land's, src/world/land/dome-inside.ts): the icon of the place's code, a cloud of vapour, the rain under a wet body.
          const icon = saved[slot] ? input.values?.get(`place[${saved[slot]}].now.icon`)?.raw : null;
          stageJarInside(objects, icon, domes.widthM, config.kinds, [0, rest.heightM, rest.distanceM]);
        }
      }
    }
    return { camera: restCamera(config, format, rest, kindOf(address, config).kind.headingDeg, own), air: airOf(address, config), objects };
  },
});

/**
 * PLACES ON A SHORT FRAME (a phone on its side, a wide low window). The page's cells keep the type's own size and stand over the
 * frame's foot, so their top row is higher on the picture than on the staging's reference frame, and the fitted picture's bases
 * stood in them (MEASURED on main 85379150 at 852 x 393: the plates on rows 305 to 330, the places' names on row 323, the hours
 * over them inside the glass; SCREENS 8: "Type never touches a bright edge of an object"). The picture is laid so that the row of
 * the bases' near edge, as the config stands the jars, lies `BASE_OVER_CELL_PX` px of the frame over the cells' top row, and it is no larger than
 * leaves the jars' tops under the page's title block (`SHORT_PLACES_TOP_PX`), and never larger than fitted. The
 * jars keep their columns: each stands on its cell's middle. Null on every other frame and where the frame names no cells.
 */
export function shortPlacesFraming(
  format: Pick<WorldFormat, 'short' | 'width'>,
  fit: Framing,
  referenceWidth: number,
  rest: { horizonY: number | null; distanceM: number | null; heightM: number | null },
  cells: WorldPlaces['cells'] | null,
  focalPx: number,
  plateWidthM: number,
  topM: number,
): Framing | null {
  if (format.short !== true || !cells || rest.horizonY === null || rest.distanceM === null || rest.heightM === null) return null;
  const cellTop = Math.min(...cells.map((cell) => cell.y));
  // The row of the bases' near edge on the reference frame where the row stands as the config has it, and the cells' top row under it.
  const near = rest.horizonY + (focalPx * rest.heightM) / (rest.distanceM - plateWidthM / 2);
  const foot = cellTop - BASE_OVER_CELL_PX;
  // The row of the jars' tops there (`topM`: a jar's top over the resting water, metres), at the jars' own depth.
  const top = rest.horizonY - (focalPx * (topM - rest.heightM)) / rest.distanceM;
  const scale = Math.min(fit.scale, (foot - SHORT_PLACES_TOP_PX) / (near - top));
  if (!(scale > 0)) return null;
  return { scale, shiftX: (format.width - referenceWidth * scale) / 2, shiftY: foot - near * scale };
}

/** The cells of type the frame names, or null where it names none or a figure that is no number. */
function cellsOnFrame(format: WorldFormat): WorldPlaces['cells'] | null {
  const cells = format.places?.cells;
  if (!Array.isArray(cells) || cells.length === 0) return null;
  return cells.every((cell) => [cell.x, cell.y, cell.width, cell.height].every((n) => Number.isFinite(n))) ? cells : null;
}
