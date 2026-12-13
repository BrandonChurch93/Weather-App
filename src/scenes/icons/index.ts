// The `icons` unit's staging (kit/02-SUBJECT.md: "All 39 on platforms in one frame"): the 39 weather icons, I01 to I39, each over
// its own platform on the sea, in rows, under one long lens. Asked for in capture alone (`diag=icons-platforms`, ./settings.ts); the
// plates and the icons are the family's own drawers' (`platforms`, `small-icons`), staged as Now stages its row.

import { defineScene } from '../contract';
import type { WorldCamera, WorldObject } from '../contract';
import { cameraConfig } from '../camera';
import { CAMERA_FAR_M, CAMERA_NEAR_M, WORLD_SKY_ID, WORLD_WATER_ID } from '../settings';
import { ICON_SIDE_SHARES, PLATE_PART, PLATE_SHEAR_SHARE, PLATE_THICK_SHARES, iconGapShare } from '../now/settings';
import { airOf, box, kindOf } from '../shared';
import { ICON_CLOSE, ICON_CODES, ICON_COLUMNS, ICON_GRID, ICONS_FREE_VIEW, ICONS_UNIT } from './settings';

/** Where the grid stands in a frame: the lens, and each cell's place on the sea (metres) and on the frame (CSS px). */
export function iconGrid(config: Parameters<typeof cameraConfig>[0], layout: keyof typeof ICON_COLUMNS, width: number, height: number) {
  const camera = cameraConfig(config), now = camera.now[layout], plates = camera.plates[layout];
  const columns = ICON_COLUMNS[layout], rows = Math.ceil(ICON_CODES.length / columns);
  // Now's own size of a plate on this layout, px a metre at its row, made smaller only where the columns would not fit the width.
  const nowPxPerM = camera.focalPx[layout] / plates.distanceM;
  const pxPerM = Math.min(nowPxPerM, (width * (1 - 2 * ICON_GRID.marginX)) / (columns * plates.pitchM));
  const pitchPx = plates.pitchM * pxPerM;
  const rowPx = Math.min((height * (1 - ICON_GRID.marginTop - ICON_GRID.marginBottom)) / rows, pitchPx * ICON_GRID.rowMostPitch);
  // A point of the sea at distance d stands H f / d px under the horizon and is drawn at f / d px a metre: its row under the horizon is
  // H times its size. So the rows' spread on the frame, front to back, is H (1 - backShare) times the front row's size.
  const heightM = ((rows - 1) * rowPx) / ((1 - ICON_GRID.backShare) * pxPerM);
  // Seen from the height over the distance Now sees its row from.
  const frontM = (heightM * plates.distanceM) / now.heightM, focalPx = pxPerM * frontM;
  const frontUnderPx = heightM * pxPerM;
  // The rows stand about the frame's middle row; the front row's water line at the foot of the lowest band.
  const top = (height - rows * rowPx) / 2 + (ICON_GRID.marginTop - ICON_GRID.marginBottom) * height * 0.5;
  const frontY = top + (rows - 1 + ICON_GRID.footShare) * rowPx, horizonY = frontY - frontUnderPx;
  const cells = ICON_CODES.map((code, n) => {
    const row = Math.floor(n / columns), column = n % columns, inRow = Math.min(columns, ICON_CODES.length - row * columns);
    // The top row is the back row. A row that is not full stands about the middle.
    const underPx = frontUnderPx - (rows - 1 - row) * rowPx, distanceM = (focalPx * heightM) / underPx, xPx = (column - (inRow - 1) / 2) * pitchPx;
    return { code, n, row, column, x: (xPx * distanceM) / focalPx, z: frontM - distanceM, distanceM, px: { x: width / 2 + xPx, y: horizonY + underPx, perM: focalPx / distanceM } };
  });
  return { columns, rows, pitchPx, rowPx, heightM, frontM, focalPx, horizonY, widthM: plates.widthM, cells };
}

/**
 * One icon close (settings: ICON_CLOSE): a lens set low and near, so the one plate is `plateShare` of the frame across with its
 * middle at `footShare` of the height, seen `flat`, and the horizon stands in the frame `horizonUp` of the plate above it.
 */
export function iconClose(config: Parameters<typeof cameraConfig>[0], layout: keyof typeof ICON_COLUMNS, width: number, height: number) {
  const widthM = cameraConfig(config).plates[layout].widthM, C = ICON_CLOSE;
  const platePx = Math.min(width * C.plateShare, height * C.plateMostHeight), pxPerM = platePx / widthM;
  const underPx = platePx * C.horizonUp, horizonY = height * C.footShare - underPx;
  // A point of the sea at distance d stands H f / d px under the horizon at f / d px a metre, and a flat round there is seen H / d
  // as high as wide (to the sine of a small angle): so the lens is the px under the horizon over `flat`'s tangent.
  const focalPx = underPx / Math.tan(Math.asin(C.flat)), frontM = focalPx / pxPerM, heightM = underPx / pxPerM;
  return { widthM, pxPerM, platePx, focalPx, frontM, heightM, horizonY, footY: horizonY + underPx };
}

export default defineScene({
  unit: ICONS_UNIT,
  parts: ['sky', 'water', PLATE_PART, 'small-icons'],
  stage(input) {
    const { address, format, config } = input, layout = format.layout;
    const grid = iconGrid(config, layout, format.width, format.height);
    const thick = grid.widthM * PLATE_THICK_SHARES[layout], side = grid.widthM * ICON_SIDE_SHARES[layout];
    const objects: WorldObject[] = [box(ICONS_UNIT, WORLD_SKY_ID, 'sky', [0, 0, 0], [0, 0, 0]), box(ICONS_UNIT, WORLD_WATER_ID, 'water', [0, 0, 0], [0, 0, 0])];
    const lens = (heightM: number, frontM: number, focalPx: number, horizonY: number): WorldCamera => ({ position: [0, heightM, frontM], yawDeg: 0, pitchDeg: 0, headingDeg: kindOf(address, config).kind.headingDeg, focalPx, axisX: format.width / 2, horizonY, near: CAMERA_NEAR_M, far: CAMERA_FAR_M, farSoftPx: cameraConfig(config).farSoftPx[layout] });
    // ONE ICON CLOSE (`icon=<code>`): the one plate and its icon at the stage's middle, under the low lens.
    const one = format.diagnostic !== ICONS_FREE_VIEW && address.icon !== undefined ? ICON_CODES.indexOf(address.icon) : -1;
    if (one >= 0) {
      const close = iconClose(config, layout, format.width, format.height), values = { index: one, phase: one / ICON_CODES.length, shear: 0 };
      objects.push(box(ICONS_UNIT, `icons.plate.${one}`, PLATE_PART, [0, thick / 2, 0], [grid.widthM, thick, grid.widthM], values));
      objects.push(box(ICONS_UNIT, `icons.plate.${one}.icon`, 'small-icons', [0, thick + grid.widthM * iconGapShare(layout) + side / 2, 0], [side, side, side], { ...values, code: ICON_CODES[one]! }));
      return { camera: lens(close.heightM, close.frontM, close.focalPx, close.horizonY), air: airOf(address, config), objects };
    }
    // THE 39 CUT FREE (`diag=icons-free`): the sea alone under the grid's lens; the 39 are icon boxes, given with the frame (./views.ts).
    if (format.diagnostic === ICONS_FREE_VIEW) return { camera: lens(grid.heightM, grid.frontM, grid.focalPx, grid.horizonY), air: airOf(address, config), objects };
    for (const cell of grid.cells) {
      // As Now's row (src/scenes/now/stage.ts): the plate on the sea, the icon over its top face; the lens's lean taken back.
      const values = { index: cell.n, phase: cell.n / ICON_CODES.length, shear: (PLATE_SHEAR_SHARE * cell.x) / cell.distanceM };
      objects.push(box(ICONS_UNIT, `icons.plate.${cell.n}`, PLATE_PART, [cell.x, thick / 2, cell.z], [grid.widthM, thick, grid.widthM], values));
      objects.push(box(ICONS_UNIT, `icons.plate.${cell.n}.icon`, 'small-icons', [cell.x, thick + grid.widthM * iconGapShare(layout) + side / 2, cell.z], [side, side, side], { ...values, code: cell.code }));
    }
    const camera = lens(grid.heightM, grid.frontM, grid.focalPx, grid.horizonY);
    return { camera, air: airOf(address, config), objects };
  },
});
