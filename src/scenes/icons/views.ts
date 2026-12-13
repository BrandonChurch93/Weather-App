// Which of the icon family's views a frame asks for, and the boxes of the 39 cut free. Read by the stage's `stageFrame` (../index.ts).
import type { WorldFormat, WorldIcon } from '../../core/frame';
import { ICON_CODES, ICON_FREE, ICONS_FREE_VIEW, ICONS_PLATFORMS_VIEW } from './settings';

export { ICONS_UNIT } from './settings';

/** True in capture under one of the family's two view words (`diag=icons-platforms`, `diag=icons-free`); never on a visitor's frame. */
export const isIconsView = (format: WorldFormat): boolean => format.capture && (format.diagnostic === ICONS_PLATFORMS_VIEW || format.diagnostic === ICONS_FREE_VIEW);

/** How the 39 cut free stand in a frame: the columns, the rows and the grid's box, CSS px. */
export function freeGrid(width: number, height: number): { columns: number; rows: number; x: number; y: number; width: number; height: number } {
  const F = ICON_FREE, columns = Math.max(1, Math.min(F.columns, Math.floor((width * F.widthShare) / F.acrossPx))), rows = Math.ceil(ICON_CODES.length / columns);
  const w = columns * F.acrossPx, h = rows * F.downPx;
  return { columns, rows, x: (width - w) / 2, y: (height - h) / 2, width: w, height: h };
}

/** The 39 icon boxes of `diag=icons-free` in capture, at the list's own size; null on every other frame (the interface's boxes stand). */
export function freeBoxes(format: WorldFormat): WorldIcon[] | null {
  if (!format.capture || format.diagnostic !== ICONS_FREE_VIEW) return null;
  const F = ICON_FREE, grid = freeGrid(format.width, format.height);
  return ICON_CODES.map((code, n) => {
    const row = Math.floor(n / grid.columns), column = n % grid.columns, inRow = Math.min(grid.columns, ICON_CODES.length - row * grid.columns);
    // A row that is not full stands about the middle.
    const x = grid.x + (column + (grid.columns - inRow) / 2 + 0.5) * F.acrossPx - F.boxPx / 2, y = grid.y + (row + 0.5) * F.downPx - F.boxPx / 2;
    return { id: `icons.free.${n}`, rect: { x, y, width: F.boxPx, height: F.boxPx }, code, state: 'rest', phase: 1 };
  });
}
