// THE STORM'S PIECE OF THE MAP'S SLAB, GIVEN (the lead's ruling c of Dec 6, 2026, 3:46 PM MT; kit/spec/SCREENS.md, the
// Storm page: "standing on a piece of the map slab"; kit/spec/MOTION.md 8.3 and 12.8): what the stage gives the land's
// drawer of the part `storm-slab` (`stormSlabPart` of src/world/land/storm.ts) so that the ground under the storm's own
// place lies under the sculpture. Nothing here draws, and no place is new:
//
//   - the storm's place is the values' own (`mapStormDeg`, the Map's), written on the slab's box by the stage
//     (./index.ts, `latDeg` and `lonDeg`); where the values tell none it is the spot the Map's camera looks at (Denver),
//     as the close view reads it (src/scenes/closeup.ts);
//   - the laying is THE MAP'S OWN (`mapLandLay`), grown about that place (`grownLay` of src/world/land/piece.ts) until
//     the rod's top mark stands as tall as the rod, so the ground and the sculpture are in one measure, and moved so the
//     place lies on the stage's origin, under the sculpture's axis;
//   - the files, the grid and its mark are read as the Map's land reads them (`mapLandGiven`).
import type { AppConfig, Layout } from '../../core/config';
import type { WorldFrame, WorldObject } from '../../core/frame';
import { BEATS_PER_BAR } from '../../core/settings';
import { LATE_OBJECTS_BEATS } from '../../motion/settings';
import { landGrid } from '../../world/land/index';
import { grownLay, layStretch } from '../../world/land/piece';
import type { LandLay } from '../../world/land/mesh';
import type { PieceBox } from '../../world/land/piece';
import { pieceBoxOf, type StormSlabGiven } from '../../world/land/storm';
import { cameraConfig } from '../camera';
import { mapStagingOf } from '../map/chips';
import { mapLandGiven, mapLandLay, slabTopOf, type LandFields, type MapLandReaders } from '../map/land';
import { LAND_COME_BARS_REDUCED } from '../map/settings';
import { stormSlab } from './index';
import { stormPlaceSeen } from './place';
import { ROD_TOP_FT } from './settings';

const METRES_A_FOOT = 0.3048;

/**
 * THE LAND'S LINE BEHIND THE PRELOADER (the land's ask of Dec 6, 2026, 10:24 PM MT, the lead's order of 10:23 PM MT,
 * point 5 i): what a frame of a layout would hand the slab's drawer, with no frame at hand. `key` and `lay` are what
 * `laying(frame, object)` gives for a frame of that layout whose slab stands about the storm's place last seen
 * (./index.ts, `stormPlaceSeen`: the values' at the last staging of any screen, Denver's before one); `fields` what
 * `fields(frame)` gives; `box` and `wallM` read from the one slab the scene stages (`stormSlab`). `null` while the
 * fields are not in.
 */
export interface StormSlabGivenAhead extends StormSlabGiven {
  layingOf(layout: Layout): { key: string; lay: LandLay; fields: LandFields; box: PieceBox; wallM: number } | null;
}

/** The stage's metres to a metre of the ground on the Storm page: the rod as tall as its top mark is high. */
const groundScale = (config: AppConfig): number => cameraConfig(config).heroes.rod.heightM / (ROD_TOP_FT * METRES_A_FOOT);

/** How many times the Map's own laying is grown for the Storm's piece (see the head of this file). */
const grownTimes = (config: AppConfig, base: LandLay, fields: LandFields): number => groundScale(config) / (layStretch(base, fields.rectangle) / fields.grid.cellMetres);

/**
 * THE TWO LAYINGS AS ONE GROUND (kit/spec/MOTION.md 9.4, Map to Storm: "The slab under the cell becomes the Storm page's
 * slab"; the carry's door, src/world/stage/ride.ts): the Storm's laying is the Map's own grown `times` about the storm's
 * place and that place put on the stage's origin. `map`: where that place lies on the Map's laying, stage metres (x, z);
 * `storm`: where it lies on the Storm's, the origin.
 */
export function groundCarry(config: AppConfig, layout: Layout, fields: LandFields, lat: number, lon: number): { times: number; map: readonly [number, number]; storm: readonly [number, number] } {
  const base = mapLandLay(config, layout, fields.grid), cell = landGrid(fields.grid, lat, lon), at = base(cell.x, cell.y);
  return { times: grownTimes(config, base, fields), map: [at[0], at[1]], storm: [0, 0] };
}

/** What the stage gives the drawer of the storm's slab (see the head of this file). One for a world: it holds the grid once read. */
export function stormSlabGiven(config: AppConfig, readers: MapLandReaders): StormSlabGivenAhead {
  const map = mapLandGiven(config, readers);
  let held: { key: string; lay: ReturnType<typeof grownLay> } | null = null;
  // The laying last worked out for the work ahead (`layingOf`): its own slot, so a frame's laying is never thrown out by it.
  let ahead: { key: string; lay: ReturnType<typeof grownLay> } | null = null;
  let reduced = false;
  // The one way to a laying, a frame's and the work ahead's: the Map's own, grown about the place.
  const layOf = (layout: Layout, lat: number, lon: number, fields: LandFields): { key: string; lay: ReturnType<typeof grownLay> } => {
    const key = `${layout} ${lat} ${lon}`;
    if (held?.key === key) return held;
    if (ahead?.key === key) return ahead;
    const base = mapLandLay(config, layout, fields.grid);
    return { key, lay: grownLay(base, landGrid(fields.grid, lat, lon), grownTimes(config, base, fields)) };
  };
  return {
    read: map.read,
    clock: map.clock, // the app's one live clock for the piece's budget of slices (src/world/land/budget.ts), the Map's own line
    fields: (frame) => map.fields(frame),
    laying(frame: WorldFrame, object: WorldObject) {
      reduced = frame.reducedMotion;
      const fields = map.fields(frame);
      const lat = object.values.latDeg, lon = object.values.lonDeg;
      if (!fields || typeof lat !== 'number' || typeof lon !== 'number') return null;
      held = layOf(mapStagingOf(frame.format, config), lat, lon, fields);
      return held;
    },
    layingOf(layout: Layout) {
      const fields = map.layingOf(layout)?.fields ?? null;
      if (!fields) return null;
      const place = stormPlaceSeen();
      const object = stormSlab(config, layout, place);
      ahead = layOf(layout, place.lat, place.lon, fields);
      return { key: ahead.key, lay: ahead.lay, fields, box: pieceBoxOf(object), wallM: slabTopOf(object) };
    },
    // A getter: the drawer reads it in each frame it draws. Under reduced motion nothing rises (law M10).
    get comeBars() { return reduced ? LAND_COME_BARS_REDUCED : LATE_OBJECTS_BEATS / BEATS_PER_BAR; },
  };
}
