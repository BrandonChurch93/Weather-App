// The `map` unit's staging (kit/spec/MOTION.md 8.1, 8.2 and 12.7): one rigid
// glass slab in the shape of the lower 48 states standing in the sea, the
// glass cloud over Denver, and the one camera that looks down. The slab's
// object is the box that holds the land's rim: the land's drawer
// (src/world/land/, hung by ./land.ts) takes its top face's height from it and
// lays the body by the stage's one function; the stand-in drawer alone draws
// it as a plain box. The cloud and the cells are stand-in boxes. The origin is
// on the resting water under the cloud over Denver; one staging serves the
// four layers.

import { defineScene, type SceneInput, type WorldCamera, type WorldObject } from '../contract';
import { cameraConfig, frameScale } from '../camera';
import { fallByCloud, fallUnderCloud, mapFallHeard } from './fall';
import { mapCamera, mapGround, mapRaised, mapSeenBox, mapSlabBox, mapStagingOf } from './chips';
import { CAMERA_FAR_M, CAMERA_NEAR_M } from '../settings';
import { airOf, box, kindOf, worldOf } from '../shared';
import { CELL_DEPTH_SHARE, CELL_HEIGHT_SHARE, CELL_LAYERS, CELL_LEFT_M, CLOUD_LAYERS, CELL_OVER_CLOUD_SHARE, CELL_WIDTH_SHARE, CLOUD_DEPTH_SHARE, CLOUD_HEIGHT_SHARE, CLOUD_OVER_SLAB_M, SLAB_BOX_DEG, SLAB_BOX_ORDER, SLAB_PART, SLAB_THICK_M, SLAB_TURN_DEG, STORM_PLACE_VALUES } from './settings';

const UNIT = 'map';

/** Denver's cloud's point: over the spot the rest camera looks at, raised on its line of sight to `sightM` from the camera. */
const cloudPoint = (input: SceneInput): [number, number, number] => mapRaised(input.config, mapStagingOf(input.format, input.config), [0, SLAB_THICK_M, 0]);
/** The Map's own staging of a falling part of the world: the rain in its own box under Denver's cloud (./fall.ts). */
const fallOf = (input: SceneInput, object: WorldObject): WorldObject => fallUnderCloud(object, cloudPoint(input), input.config.world.sculptureWidthM);

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', SLAB_PART, 'map-clouds', 'storm-cells'],
  fallOf,
  stage(input) {
    const { address, format, config } = input;
    const layout = format.layout;
    const camera = cameraConfig(config);
    const k = frameScale(config, format);
    const slab = mapSlabBox(config, mapStagingOf(format, config));
    const cloudWidth = config.world.sculptureWidthM;
    // How high a sculpture's middle stands over its point on the line of sight (`mapRaised`): the cloud's, and a cell's.
    const cloudOver = CLOUD_OVER_SLAB_M + (cloudWidth * CLOUD_HEIGHT_SHARE) / 2;
    const staging = mapStagingOf(format, config);
    const cloudAt = cloudPoint(input);

    // The world's own, and what falls of it by Denver's cloud (./fall.ts): held back where the land is late until that cloud's
    // weather is born. A whole land and every capture page: as staged.
    const heard = mapFallHeard();
    // The rain stands in its own box under that cloud (`fallUnderCloud`), not in Now's.
    const objects: WorldObject[] = worldOf(input).map((object) => fallByCloud(fallOf(input, object), heard, input.motionBars, !format.capture));
    objects.push(box(UNIT, 'map.slab', SLAB_PART, [slab.x, SLAB_THICK_M / 2, slab.z], [slab.widthM, SLAB_THICK_M, slab.depthM], { layer: address.layer, box: SLAB_BOX_ORDER.map((edge) => SLAB_BOX_DEG[edge]), seen: mapSeenBox(config, format, address.view) }, [0, SLAB_TURN_DEG, 0]));
    // Denver's glass cloud is the Rain layer's (`CLOUD_LAYERS`).
    if (CLOUD_LAYERS.includes(address.layer)) objects.push(box(UNIT, 'map.cloud.denver', 'map-clouds', [cloudAt[0], cloudAt[1] + cloudOver, cloudAt[2]], [cloudWidth, cloudWidth * CLOUD_HEIGHT_SHARE, cloudWidth * CLOUD_DEPTH_SHARE], { place: address.place, phase: 0 }));

    // The storm cells, named stand-ins, on the Rain layer alone: one for each warned storm of the values whose place they tell, over
    // that place on the slab; a storm with no place told has no cell, and with no values there is no storm (settings.ts says why).
    const storms: readonly string[] = input.values ? input.values.ids('storm') : [];
    const cellWidth = cloudWidth * CELL_WIDTH_SHARE;
    // By the cell's own height share, the one its fit was made with (settings.ts): the cloud's own moved to the picture's since.
    const cellOver = CLOUD_OVER_SLAB_M + (cloudWidth * CELL_HEIGHT_SHARE) / 2 + cloudWidth * CELL_OVER_CLOUD_SHARE;
    if (CELL_LAYERS.includes(address.layer)) {
      storms.forEach((storm, index) => {
        // The storm's own place from the values (the lead's ruling B, Dec 5, 2026, 5:58 PM MT).
        const lat = input.values?.get(`storm[${storm}].${STORM_PLACE_VALUES.lat}`)?.raw;
        const lon = input.values?.get(`storm[${storm}].${STORM_PLACE_VALUES.lon}`)?.raw;
        const point = typeof lat === 'number' && Number.isFinite(lat) && typeof lon === 'number' && Number.isFinite(lon) ? { lat, lon } : null;
        // Over its point of the land, raised on the rest camera's line of sight as the cloud is; the body hangs `CELL_LEFT_M` toward the
        // stage's left of it and is the pictures' size (settings.ts says how each was read).
        const ground = point ? mapRaised(config, staging, mapGround(config, staging, point.lat, point.lon)) : null;
        // A storm with no point is not staged: a cell stands over the slab or nowhere (the lead's find, Dec 5, 2026, 5:26 PM MT).
        if (!ground) return;
        objects.push(box(UNIT, `map.cell.${index}`, 'storm-cells', [ground[0] - CELL_LEFT_M, ground[1] + cellOver, ground[2]], [cellWidth, cellWidth * CELL_HEIGHT_SHARE, cellWidth * CELL_DEPTH_SHARE], { index, of: storms.length, storm, placed: true, told: true, phase: index / storms.length }));
      });
    }

    // The camera looks down at Denver's spot on the slab's top face along its line of sight, `sightM` from Denver's cloud and
    // `sightM` over the layout's share from the land (the iPhone picture has Denver's dot 12 px under the frame's middle row).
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
