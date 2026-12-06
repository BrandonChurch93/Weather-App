// THE MAP'S LAND (kit/03-METHOD.md part 13; kit/sheets/map.md): the slab of the lower 48, one body of cast glass.
// The drawer of the part `map-slab`: it reads the baked land (public/land/, made by scripts/land/) the first time it is
// handed an object to draw, never before (the Map's opening, not the app's first load), builds the body once for a
// laying of the stage, and hands it to the world's glass with a `solid` dress, as the family's bodies are handed.
import { Matrix4 } from 'three';
import type { WorldFrame, WorldObject } from '../../core/frame';
import type { FieldGrid } from '../../data/fields';
import { dressGlass, GLASS_PASSES, type GlassDress, type GlassDressOptions } from '../glass/dress';
import type { PartFactory } from '../index';
import { loadLand, type LandBaked } from './baked';
import { buildLandMesh, landExtent, type LandLay, type LandMesh, type LandMeshOptions, type LandPictures } from './mesh';
import type { GridRectangle } from './projection';
import { FOOT_UNDER_M, LAND_GLASS } from './settings';

export { loadLand, landSamplers, parseLandSheet, type LandBaked, type LandReading, type LandSheet } from './baked';
export { buildLandMesh, landExtent, type LandLay, type LandMesh, type LandMeshOptions, type LandPictures } from './mesh';
export { gridOfTexel, landGrid, landPlace, planeOfGrid, rectangleOf, texelOf, type GridPoint, type GridRectangle } from './projection';

/** What the land is given by who registers it (the stage). Nothing here is a number of the land's own. */
export interface LandGiven {
  /** Reads a file of the app's own address, by its path under the app's folder (`land/land.json`). */
  read(path: string): Promise<Uint8Array>;
  /** The fields' grid and the rectangle the map's pictures cover on it, from the data's meta.json; null until the data is in. */
  fields(frame: WorldFrame): { grid: FieldGrid; rectangle: GridRectangle } | null;
  /**
   * The stage's laying for this frame: `lay` puts a point of the grid's plane (cells) on the stage (metres, x and z), and `key`
   * names it, a new name wherever the laying differs (a layout). The body is built once for a key.
   */
  laying(frame: WorldFrame, object: WorldObject): { key: string; lay: LandLay };
  /** A look's own: glass options laid over the land's (`LAND_GLASS`), to try a dress without a build. Never given by the app. */
  dress?: Partial<GlassDressOptions>;
  /**
   * A look's own, until the glass reads the picture on the top itself (asked of the glass as `slabTop`): handed the top's
   * pictures and the body's middle on the stage when the body is built, so a lab can try them. Never given by the app.
   */
  top?: (pictures: LandPictures, middle: readonly [number, number]) => void;
  /** A look's own: the whole closed body drawn in every pass, to measure what drawing its two sides apart costs. Never given by the app. */
  whole?: boolean;
  /** A look's own: another reading of the ground and other lines on the top, to try them without a build. Never given by the app. */
  trial?: Pick<LandMeshOptions, 'reading' | 'lines'>;
}

/** The glass's pass an eye sees a body's near faces by (the last of the glass's three). */
const FRONT_PASS = GLASS_PASSES[GLASS_PASSES.length - 1];

/** A body as built: its two sides dressed apart (the mesh's `front` and `under`), and where its middle stands. */
interface Built { land: LandMesh; front: GlassDress; under: GlassDress; middle: readonly [number, number] }

/** The drawer of the Map's land. */
export function landPart(given: LandGiven): PartFactory {
  return (context) => {
    let asked = false, failed: string | null = null, reading: Promise<void> | null = null;
    let baked: LandBaked | null = null;
    const built = new Map<string, Built>();
    const model = new Matrix4();
    let draws = 0;
    return {
      passes: GLASS_PASSES,
      draw(pass) {
        if (pass.objects.length === 0) return;
        if (pass.name === GLASS_PASSES[0]) draws = 0;
        if (!asked) {
          asked = true;
          reading = loadLand(given.read).then((land) => { baked = land; }, (error: unknown) => { failed = String(error); });
        }
        const fields = given.fields(pass.frame);
        if (!baked || !fields) return;
        for (const object of pass.objects) {
          const { key, lay } = given.laying(pass.frame, object);
          // The top of the coast: the top face of the stage's own slab. Level 0 is the stage's (the resting water's).
          const wallM = object.at.position[1] + (object.box[1] * object.at.scale[1]) / 2;
          let one = built.get(key);
          if (!one) {
            for (const old of built.values()) { old.front.dispose(); old.under.dispose(); }
            built.clear();
            // The body is made in the stage's own metres through the stage's laying, about the land's middle (the glass reads a
            // slab's edge from the body's own origin): its place in the world is a shift to that middle and nothing else.
            const box = landExtent(baked, fields.rectangle);
            const middle = lay((box.west + box.east) / 2, (box.south + box.north) / 2);
            const about: LandLay = (gridX, gridY) => { const at = lay(gridX, gridY); return [at[0] - middle[0], at[1] - middle[1]]; };
            const land = buildLandMesh(baked, fields.rectangle, about, { cellMetres: fields.grid.cellMetres, wallM, ...given.trial });
            const dress: GlassDressOptions = { ...LAND_GLASS, slabM: wallM + FOOT_UNDER_M, ...given.dress };
            given.top?.(land.pictures(), middle);
            one = { land, front: dressGlass(context.renderer, given.whole ? land.mesh : land.front, dress), under: dressGlass(context.renderer, given.whole ? land.mesh : land.under, dress), middle };
            built.set(key, one);
          }
          model.makeTranslation(one.middle[0], 0, one.middle[1]);
          // The eye's own pass takes the top and the wall; the pass of what faces away and the water's mirror take the foot and the wall.
          if ((pass.name === FRONT_PASS ? one.front : one.under).draw(pass, model)) draws += 1;
        }
      },
      settled: () => reading, // the world's seam (src/world/index.ts, `PartDrawer.settled`): the one read, come or failed
      info() {
        const one = [...built.values()][0];
        return { asked, failed, read: baked !== null, draws, triangles: one?.land.triangles ?? 0, vertices: one?.land.vertices ?? 0 };
      },
      dispose() { for (const one of built.values()) { one.front.dispose(); one.under.dispose(); } built.clear(); },
    };
  };
}
