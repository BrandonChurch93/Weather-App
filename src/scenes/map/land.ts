// THE MAP'S LAND, HUNG (the lead's orders of Dec 6, 2026, 9:35 and 9:44 AM MT): what the stage gives the land's drawer
// (`landPart` of src/world/land/, the land's builder's) so that the body lies where the dots, the cells and the fields
// lie. Nothing here draws. Three things are given:
//
//   - `laying`: a point of the fields' grid (cells) to the grid's plane (`planeOfGrid`, the data's numbers), then THE ONE
//     FUNCTION `mapGroundOfPlane` (./chips.ts). No number of the stage is copied and no fit is made here;
//   - `fields`: the fields' grid and the rectangle the land's pictures cover on it. The grid is the one the land was cut
//     by: `land.json` names its meta file (`cutBy.meta`, a shipped file) and carries the mark of its grid
//     (`cutBy.gridSha256`). The stage reads that meta once, and takes it only where its grid hashes to the mark
//     (`landGridMark`); no dated path is written in `src/` and nothing new rides on the frame;
//   - `read`: the reader the world hands in for the land's files, wrapped: the land's sheet is answered only when the
//     grid is in too, so the drawer's one read covers both and a frame never holds a land without its grid.
//
// A read that fails, or a grid that does not carry the mark, throws inside the read: the land's drawer keeps the words
// (`failed` in its `info()`) and draws nothing.
import type { AppConfig, Layout } from '../../core/config';
import type { WorldFrame } from '../../core/frame';
import { parseFieldsMeta, type FieldGrid } from '../../data/fields';
import type { LandGiven } from '../../world/land/index';
import type { LandLay } from '../../world/land/mesh';
import { planeOfGrid, rectangleOf, type GridRectangle } from '../../world/land/projection';
import { LAND_FILES } from '../../world/land/settings';
import { mapGroundOfPlane, mapStagingOf } from './chips';
import { LAND_PICTURES_LAYER } from './settings';

/** The stage's laying of a layout: a point of the grid (cells), east and north of its first point, to the stage's ground (metres, x and z). */
export function mapLandLay(config: AppConfig, layout: Layout, grid: FieldGrid): LandLay {
  return (gridX, gridY) => {
    const plane = planeOfGrid(grid, gridX, gridY);
    const at = mapGroundOfPlane(config, layout, plane.east, plane.north);
    return [at[0], at[2]];
  };
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

/** What `land.json` says of the grid it was cut by: the shipped meta file's path from the repo's root, and the grid's mark. */
export function landCutBy(sheet: unknown): { meta: string; gridSha256: string } {
  const cut = isObject(sheet) ? sheet.cutBy : null;
  if (!isObject(cut) || typeof cut.meta !== 'string' || typeof cut.gridSha256 !== 'string') throw new Error('land.json: no grid named');
  return { meta: cut.meta, gridSha256: cut.gridSha256 };
}

/**
 * The mark of a meta file's grid, as the land's bake writes it (scripts/land/bake.py, `json.dumps(grid, sort_keys=True)`): the
 * sha256, in hex, of the `grid` object written as JSON with its keys in order at every depth, `, ` between items and `: ` after a key.
 */
export async function landGridMark(meta: unknown): Promise<string> {
  const written = (value: unknown): string => (Array.isArray(value) ? `[${value.map(written).join(', ')}]`
    : isObject(value) ? `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}: ${written(value[key])}`).join(', ')}}` : JSON.stringify(value));
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(written(isObject(meta) ? meta.grid : null)));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export interface MapLandReaders {
  /** Reads a file of the app's own address by its path under the app's folder (`land/land.json`). */
  file(path: string): Promise<Uint8Array>;
  /** Reads a shipped file by its path from the repo's root (`shippedReader` of src/data/shipped.ts); null where it is not shipped. */
  shipped(path: string): Promise<unknown>;
}

/** What the stage gives the land's drawer (see the head of this file). One for a world: it holds the grid once read. */
export function mapLandGiven(config: AppConfig, readers: MapLandReaders): Pick<LandGiven, 'read' | 'fields' | 'laying'> {
  let fields: { grid: FieldGrid; rectangle: GridRectangle } | null = null;
  const lays = new Map<Layout, LandLay>();

  async function gridOf(sheetBytes: Uint8Array): Promise<void> {
    const cut = landCutBy(JSON.parse(new TextDecoder().decode(sheetBytes)));
    const raw = await readers.shipped(cut.meta);
    if (raw === null || raw === undefined) throw new Error(`the land's grid is not shipped: ${cut.meta}`);
    const mark = await landGridMark(raw);
    if (mark !== cut.gridSha256) throw new Error(`the grid of ${cut.meta} is not the one the land was cut by (${mark.slice(0, 8)} for ${cut.gridSha256.slice(0, 8)})`);
    const meta = parseFieldsMeta(raw);
    const layer = meta.layers[LAND_PICTURES_LAYER];
    if (!layer) throw new Error(`the land's grid has no layer ${LAND_PICTURES_LAYER}`);
    fields = { grid: meta.grid, rectangle: rectangleOf(layer) };
  }

  return {
    async read(path) {
      const bytes = await readers.file(path);
      if (path === LAND_FILES.sheet) await gridOf(bytes);
      return bytes;
    },
    fields: () => fields,
    laying(frame: WorldFrame) {
      const layout = mapStagingOf(frame.format, config);
      let lay = lays.get(layout);
      // `fields` is in before the drawer asks for a laying (it draws nothing until both are read).
      if (!lay) { lay = mapLandLay(config, layout, fields!.grid); lays.set(layout, lay); }
      return { key: layout, lay };
    },
  };
}
