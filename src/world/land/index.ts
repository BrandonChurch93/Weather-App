// THE MAP'S LAND (kit/03-METHOD.md part 13; kit/sheets/map.md): the slab of the lower 48, one body of cast glass.
// The drawer of the part `map-slab`: it reads the baked land (public/land/, made by scripts/land/) the first time it is
// handed an object to draw, never before (the Map's opening, not the app's first load), builds the body once for a
// laying of the stage, and hands it to the world's glass with a `solid` dress, as the family's bodies are handed.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, Matrix3, Matrix4, RGBAFormat, Vector2 } from 'three';
import type { WorldFrame, WorldObject } from '../../core/frame';
import type { SubsolarPoint } from '../../data/astro';
import type { FieldGrid } from '../../data/fields';
import { dressGlass, GLASS_PASSES, type GlassDress, type GlassDressOptions } from '../glass/dress';
import type { PartFactory } from '../index';
import { loadLand, type LandBaked } from './baked';
import { buildLandMesh, landExtent, type LandLay, type LandMesh, type LandMeshOptions, type LandPictures } from './mesh';
import { nightPicture, type NightPicture } from './night';
import type { GridRectangle } from './projection';
import { FOOT_UNDER_M, LAND_GLASS, NIGHT, TOP_PICTURE } from './settings';

export { loadLand, landSamplers, parseLandSheet, type LandBaked, type LandReading, type LandSheet } from './baked';
export { buildLandMesh, landExtent, type LandLay, type LandMesh, type LandMeshOptions, type LandPictures } from './mesh';
export { nightLight, nightPicture, type NightPicture } from './night';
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
  /**
   * THE EDGE OF NIGHT (./night.ts): the place on Earth directly under the sun at the instant the frame shows, from the data's
   * sun module (`subsolarPoint`). Given, each place of the land takes the light of its own sun's height; null for a frame:
   * the whole land in the day's light. Not given: no such light at all, and the land is lit alike as before.
   */
  underSun?(frame: WorldFrame, object: WorldObject): SubsolarPoint | null;
  /** A look's own: other numbers for the edge of night (`NIGHT`), to try them without a build. Never given by the app. */
  night?: Partial<typeof NIGHT>;
  /** A look's own: glass options laid over the land's (`LAND_GLASS`), to try a dress without a build. Never given by the app. */
  dress?: Partial<GlassDressOptions>;
  /** A look's own: the top with no picture on it (the mesh's own normal, no lines), to compare. Never given by the app. */
  plain?: boolean;
  /** A look's own: another light and width for the lines (colour, share, the two widths of `TOP_PICTURE`), to try them without a build. Never given by the app. */
  line?: readonly number[];
  /** A look's own: the whole closed body drawn in every pass, to measure what drawing its two sides apart costs. Never given by the app. */
  whole?: boolean;
  /** A look's own: another reading of the ground and other lines on the top, to try them without a build. Never given by the app. */
  trial?: Pick<LandMeshOptions, 'reading' | 'lines'>;
}

/** The glass's pass an eye sees a body's near faces by (the last of the glass's three). */
const FRONT_PASS = GLASS_PASSES[GLASS_PASSES.length - 1];

/** A body as built: its two sides dressed apart (the mesh's `front` and `under`), and where its middle stands. */
interface Built { land: LandMesh; front: GlassDress; under: GlassDress; middle: readonly [number, number]; top: DataTexture[]; night: { picture: NightPicture; shown: DataTexture } | null }

/**
 * A picture of the top for the glass (its `slabTop`). The normal is read the soft way, with smaller copies; the lines are
 * read between their texels with none (`fine`), so a line a texel wide keeps its bell where the Map shows a texel on about
 * a device pixel (Desktop, iPad) or on more (iPhone).
 */
function topPicture(bytes: Uint8Array, width: number, height: number, fine: boolean): DataTexture {
  const made = new DataTexture(bytes, width, height, RGBAFormat);
  made.minFilter = fine ? LinearFilter : LinearMipmapLinearFilter; made.magFilter = LinearFilter; made.generateMipmaps = !fine; made.anisotropy = fine ? 1 : TOP_PICTURE.normalSpread; made.needsUpdate = true;
  return made;
}

/** The drawer of the Map's land. */
export function landPart(given: LandGiven): PartFactory {
  return (context) => {
    let asked = false, failed: string | null = null, reading: Promise<void> | null = null;
    let baked: LandBaked | null = null;
    const built = new Map<string, Built>();
    const model = new Matrix4();
    const line = given.line ?? [...TOP_PICTURE.lineColour, TOP_PICTURE.lineShare, ...TOP_PICTURE.linePx];
    const linePx = new Vector2(line[4], line[5]);
    const nightSet: typeof NIGHT = { ...NIGHT, ...given.night };
    const scrap = (one: Built): void => { one.front.dispose(); one.under.dispose(); for (const picture of one.top) picture.dispose(); };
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
            for (const old of built.values()) scrap(old);
            built.clear();
            // The body is made in the stage's own metres through the stage's laying, about the land's middle (the glass reads a
            // slab's edge from the body's own origin): its place in the world is a shift to that middle and nothing else.
            const box = landExtent(baked, fields.rectangle);
            const middle = lay((box.west + box.east) / 2, (box.south + box.north) / 2);
            const about: LandLay = (gridX, gridY) => { const at = lay(gridX, gridY); return [at[0] - middle[0], at[1] - middle[1]]; };
            const land = buildLandMesh(baked, fields.rectangle, about, { cellMetres: fields.grid.cellMetres, wallM, ...given.trial });
            const dress: GlassDressOptions = { ...LAND_GLASS, slabM: wallM + FOOT_UNDER_M, ...given.dress };
            // The picture on the top goes to the glass with the side the eye sees (its `slabTop`). The pictures' matrix takes the
            // body's own point; the body stands at its middle, so the stage's point less the middle.
            const top: DataTexture[] = [];
            let slabTop: GlassDressOptions['slabTop'];
            let night: Built['night'] = null;
            if (!given.plain && given.underSun) {
              // The light of each place: a small picture, laid again wherever the place under the sun is another.
              const picture = nightPicture(fields.grid, fields.rectangle, nightSet);
              const shown = new DataTexture(picture.bytes, picture.width, picture.height, RGBAFormat);
              shown.minFilter = LinearFilter; shown.magFilter = LinearFilter; shown.generateMipmaps = false;
              night = { picture, shown };
            }
            if (!given.plain) {
              const pictures: LandPictures = land.pictures(), m = pictures.uvOfModel;
              top.push(topPicture(pictures.normal, pictures.width, pictures.height, false), topPicture(pictures.lines, pictures.width, pictures.height, true));
              slabTop = {
                normal: top[0]!, lines: top[1]!, size: [pictures.width, pictures.height],
                uv: new Matrix3().set(m[0]!, m[1]!, m[2]! - m[0]! * middle[0] - m[1]! * middle[1], m[3]!, m[4]!, m[5]! - m[3]! * middle[0] - m[4]! * middle[1], 0, 0, 1),
                tilt: TOP_PICTURE.tilt, bellTexels: given.trial?.lines?.bellTexels ?? TOP_PICTURE.bellTexels, linePx, line: [line[0]!, line[1]!, line[2]!, line[3]!],
                ...(night ? { light: { picture: night.shown, most: night.picture.most, lineLeast: nightSet.lineLeast } } : {}),
              };
              if (night) top.push(night.shown);
            }
            one = { land, front: dressGlass(context.renderer, given.whole ? land.mesh : land.front, slabTop ? { ...dress, slabTop } : dress), under: dressGlass(context.renderer, given.whole ? land.mesh : land.under, dress), middle, top, night };
            built.set(key, one);
          }
          if (one.night && given.underSun && one.night.picture.lay(given.underSun(pass.frame, object))) one.night.shown.needsUpdate = true;
          model.makeTranslation(one.middle[0], 0, one.middle[1]);
          // A line's width is the screen's (device pixels). A live frame may be drawn coarser than the screen (the level's cap):
          // the width is then told in the frame's own pixels. A capture is drawn at the screen's own ratio.
          const format = pass.frame.format, perDevice = format.capture || typeof window === 'undefined' ? 1 : Math.min(1, format.pixelRatio / window.devicePixelRatio);
          linePx.set(line[4]! * perDevice, line[5]! * perDevice);
          // The eye's own pass takes the top and the wall; the pass of what faces away and the water's mirror take the foot and the wall.
          if ((pass.name === FRONT_PASS ? one.front : one.under).draw(pass, model)) draws += 1;
        }
      },
      settled: () => reading, // the world's seam (src/world/index.ts, `PartDrawer.settled`): the one read, come or failed
      info() {
        const one = [...built.values()][0];
        return { asked, failed, read: baked !== null, draws, triangles: one?.land.triangles ?? 0, vertices: one?.land.vertices ?? 0 };
      },
      dispose() { for (const one of built.values()) scrap(one); built.clear(); },
    };
  };
}
