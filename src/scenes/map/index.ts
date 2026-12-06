// The `map` unit's staging (kit/spec/MOTION.md 8.1, 8.2 and 12.7): one rigid
// glass slab in the shape of the lower 48 states standing in the sea, the
// glass cloud over Denver, and the one camera that looks down. Stand-in
// boxes: the slab is a plain box, not the states' outline. The origin is on
// the resting water under the cloud over Denver; one staging serves the four
// layers.

import { defineScene, type WorldCamera, type WorldObject } from '../contract';
import { cameraConfig, frameScale } from '../camera';
import { mapCamera, mapGround, mapSeenBox, mapStagingOf } from './chips';
import { CAMERA_FAR_M, CAMERA_NEAR_M } from '../settings';
import { airOf, box, kindOf, worldOf } from '../shared';
import { CELL_HEIGHT_SHARE, CELL_LAYERS, CLOUD_LAYERS, CELL_OVER_CLOUD_SHARE, CELL_WIDTH_SHARE, CELLS_WITH_NO_VALUES, CLOUD_DEPTH_SHARE, CLOUD_HEIGHT_SHARE, CLOUD_OVER_SLAB_M, DENVER_ON_SLAB, SLAB_BOX_DEG, SLAB_BOX_ORDER, SLAB_DEPTH_SHARE, SLAB_THICK_M, SLAB_TURN_DEG, STORM_PLACE_VALUES, STORM_POINTS_DEG } from './settings';

const UNIT = 'map';
const HALF = 0.5;

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'map-slab', 'map-clouds', 'storm-cells'],
  stage(input) {
    const { address, format, config } = input;
    const layout = format.layout;
    const camera = cameraConfig(config);
    const k = frameScale(config, format);
    const width = camera.map.slabWidthM;
    const depth = width * SLAB_DEPTH_SHARE;
    const cloudWidth = config.world.sculptureWidthM;
    const cloudY = SLAB_THICK_M + CLOUD_OVER_SLAB_M + (cloudWidth * CLOUD_HEIGHT_SHARE) / 2;

    const objects: WorldObject[] = worldOf(input);
    objects.push(box(UNIT, 'map.slab', 'map-slab', [(HALF - DENVER_ON_SLAB.east) * width, SLAB_THICK_M / 2, (HALF - DENVER_ON_SLAB.south) * depth], [width, SLAB_THICK_M, depth], { layer: address.layer, box: SLAB_BOX_ORDER.map((edge) => SLAB_BOX_DEG[edge]), seen: mapSeenBox(config, format, address.view) }, [0, SLAB_TURN_DEG, 0]));
    // Denver's glass cloud is the Rain layer's (`CLOUD_LAYERS`).
    if (CLOUD_LAYERS.includes(address.layer)) objects.push(box(UNIT, 'map.cloud.denver', 'map-clouds', [0, cloudY, 0], [cloudWidth, cloudWidth * CLOUD_HEIGHT_SHARE, cloudWidth * CLOUD_DEPTH_SHARE], { place: address.place, phase: 0 }));

    // The storm cells, named stand-ins, on the Rain layer alone: one for each warned storm of the values, each over its storm's point on
    // the slab where the table has one; a storm past the table's end has no point yet and no cell (settings.ts says why).
    const storms: readonly (string | null)[] = input.values ? input.values.ids('storm') : Array.from({ length: CELLS_WITH_NO_VALUES }, () => null);
    const points = Object.values(STORM_POINTS_DEG);
    const staging = mapStagingOf(format, config);
    const cellWidth = cloudWidth * CELL_WIDTH_SHARE;
    const cellY = cloudY + cloudWidth * CELL_OVER_CLOUD_SHARE;
    if (CELL_LAYERS.includes(address.layer)) {
      storms.forEach((storm, index) => {
        // The storm's own place from the values (the lead's ruling B, Dec 5, 2026, 5:58 PM MT); until they give it, the table's.
        const lat = storm ? input.values?.get(`storm[${storm}].${STORM_PLACE_VALUES.lat}`)?.raw : undefined;
        const lon = storm ? input.values?.get(`storm[${storm}].${STORM_PLACE_VALUES.lon}`)?.raw : undefined;
        const told = typeof lat === 'number' && Number.isFinite(lat) && typeof lon === 'number' && Number.isFinite(lon) ? { lat, lon } : null;
        const point = told ?? points[index];
        const ground = point ? mapGround(config, staging, point.lat, point.lon) : null;
        // A storm with no point is not staged: a cell stands over the slab or nowhere (the lead's find, Dec 5, 2026, 5:26 PM MT).
        if (!ground) return;
        objects.push(box(UNIT, `map.cell.${index}`, 'storm-cells', [ground[0], cellY, ground[2]], [cellWidth, cellWidth * CELL_HEIGHT_SHARE, cellWidth], { index, of: storms.length, storm, placed: true, told: told !== null, phase: index / storms.length }));
      });
    }

    // The camera looks down at Denver's spot on the slab's top face from `sightM` along its line of sight (the
    // iPhone picture has Denver's dot 12 px under the frame's middle row); the cloud stands over it on the axis.
    // It is `mapCamera` of `./chips.ts`, the one the cities' points are projected by, and it follows the address's view.
    const seenBy = mapCamera(config, format, address.view);
    const worldCamera: WorldCamera = {
      position: seenBy.position,
      yawDeg: 0,
      pitchDeg: seenBy.pitchDeg,
      headingDeg: kindOf(address, config).kind.headingDeg,
      focalPx: seenBy.focalPx,
      axisX: seenBy.axisX,
      horizonY: null,
      near: CAMERA_NEAR_M,
      far: CAMERA_FAR_M,
      farSoftPx: camera.farSoftPx[layout] * k,
    };
    return { camera: worldCamera, air: airOf(address, config), objects };
  },
});
