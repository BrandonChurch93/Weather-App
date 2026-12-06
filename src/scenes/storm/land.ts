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
import type { AppConfig } from '../../core/config';
import type { WorldFrame, WorldObject } from '../../core/frame';
import { BEATS_PER_BAR } from '../../core/settings';
import { LATE_OBJECTS_BEATS } from '../../motion/settings';
import { landGrid } from '../../world/land/index';
import { grownLay, layStretch } from '../../world/land/piece';
import type { StormSlabGiven } from '../../world/land/storm';
import { cameraConfig } from '../camera';
import { mapStagingOf } from '../map/chips';
import { mapLandGiven, mapLandLay, type MapLandReaders } from '../map/land';
import { LAND_COME_BARS_REDUCED } from '../map/settings';
import { ROD_TOP_FT } from './settings';

const METRES_A_FOOT = 0.3048;

/** What the stage gives the drawer of the storm's slab (see the head of this file). One for a world: it holds the grid once read. */
export function stormSlabGiven(config: AppConfig, readers: MapLandReaders): StormSlabGiven {
  const map = mapLandGiven(config, readers);
  // The stage's metres to a metre of the ground: the rod as tall as its top mark is high.
  const scale = cameraConfig(config).heroes.rod.heightM / (ROD_TOP_FT * METRES_A_FOOT);
  let held: { key: string; lay: ReturnType<typeof grownLay> } | null = null;
  let reduced = false;
  return {
    read: map.read,
    clock: map.clock, // the app's one live clock for the piece's budget of slices (src/world/land/budget.ts), the Map's own line
    fields: (frame) => map.fields(frame),
    laying(frame: WorldFrame, object: WorldObject) {
      reduced = frame.reducedMotion;
      const fields = map.fields(frame);
      const lat = object.values.latDeg, lon = object.values.lonDeg;
      if (!fields || typeof lat !== 'number' || typeof lon !== 'number') return null;
      const layout = mapStagingOf(frame.format, config);
      const key = `${layout} ${lat} ${lon}`;
      if (held?.key !== key) {
        const base = mapLandLay(config, layout, fields.grid);
        const times = scale / (layStretch(base, fields.rectangle) / fields.grid.cellMetres);
        held = { key, lay: grownLay(base, landGrid(fields.grid, lat, lon), times) };
      }
      return held;
    },
    // A getter: the drawer reads it in each frame it draws. Under reduced motion nothing rises (law M10).
    get comeBars() { return reduced ? LAND_COME_BARS_REDUCED : LATE_OBJECTS_BEATS / BEATS_PER_BAR; },
  };
}
