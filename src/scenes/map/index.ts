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
import { cameraConfig, fitScale, onLayout } from '../camera';
import { fallByCloud, fallUnderCloud, mapAir, mapFallHeard } from './fall';
import { cloudSizeAt, fallsAt, mapHourTold } from './hour';
import { mapCamera, mapGround, mapSeenBox, mapSlabStaged, mapStagingOf, mapViewAsked } from './chips';
import { CAMERA_FAR_M, CAMERA_NEAR_M, SHOWCASE_KIND } from '../settings';
import { airOf, box, worldOf } from '../shared';
import { CELL_HANDED } from '../../motion/travellers';
import { LAND_HIGH_SHARE } from '../../world/land/settings';
import { STORM_BODY } from '../../world/stage/settings';
import { CELL_DEPTH_SHARE, CELL_HEIGHT_SHARE, CELL_LAYERS, CELL_LEFT_M, CELL_MID_OVER_LAND_M, CELL_WIDTH_SHARE, CLOUD_DEPTH_SHARE, CLOUD_HEIGHT_SHARE, CLOUD_LAYERS, CLOUD_MID_OVER_LAND_M, CLOUD_TOWARD_EYE_M, HURRICANE, MAP_HEADING_DEG, MAP_SHOWCASE, SHOWCASE_DEPTH_SHARE, SHOWCASE_HEIGHT_SHARE, SLAB_BOX_DEG, SLAB_BOX_ORDER, SLAB_PART, SLAB_THICK_M, STORM_PLACE_VALUES } from './settings';

const UNIT = 'map';

/**
 * Denver's cloud's seat on a layout's stage (`CLOUD_MID_OVER_LAND_M` of ./settings.ts says the rule and its source): its middle,
 * its box's width (the showcase's own on every layout: one real size), and the middle of its under face, where its rain begins.
 */
function cloudSeat(input: SceneInput): { middle: [number, number, number]; widthM: number; under: [number, number, number] } {
  const widthM = input.config.world.sculptureWidthM;
  // The hurricane's own seat (a first form, Dec 11, 2026): over its own place on the land, lower than Denver's cloud.
  if (input.address.kind === HURRICANE.kind) {
    const ground = mapGround(input.config, mapStagingOf(input.format, input.config), HURRICANE.over.lat, HURRICANE.over.lon);
    const over: [number, number, number] = [ground[0], ground[1] + HURRICANE.midOverLandM, ground[2]];
    return { middle: over, widthM: widthM * HURRICANE.widthShare, under: [over[0], over[1] - HURRICANE.thickM / 2, over[2]] };
  }
  // By the hour (./hour.ts): the cloud is as large as the share of sky the values tell, about the same middle; with no word, whole.
  // LAB, LOOK ONLY (D2081 item 2; `MAP_SHOWCASE`): the showcase itself is whole at its one real size, and its under face is its own box's.
  const whole = showcaseStays(input);
  const size = whole ? 1 : cloudSizeAt(mapHourTold(input.values)) ?? 1;
  const half = (widthM * size * (whole ? SHOWCASE_HEIGHT_SHARE : CLOUD_HEIGHT_SHARE)) / 2;
  const middle: [number, number, number] = [0, SLAB_THICK_M + (whole ? MAP_SHOWCASE.underOverLandM[mapStagingOf(input.format, input.config)] + half : CLOUD_MID_OVER_LAND_M), CLOUD_TOWARD_EYE_M];
  // LAB, LOOK ONLY (D2146 item 4): where the showcase stays the fall's box may stand to the side of the cloud's middle, by the layout (`fallAsideM`).
  return { middle, widthM: widthM * size, under: [whole ? MAP_SHOWCASE.fallAsideM[input.format.layout] : 0, middle[1] - half, middle[2]] };
}
/** LAB, LOOK ONLY (D2081 item 2; `MAP_SHOWCASE`): whether the showcase itself stays as Denver's cloud on this address. */
const showcaseStays = (input: SceneInput): boolean => (input.address.kind ?? SHOWCASE_KIND) === SHOWCASE_KIND;
/** The Map's own staging of a falling part of the world: the rain in its own box under Denver's cloud (./fall.ts). */
const fallOf = (input: SceneInput, object: WorldObject): WorldObject => { const seat = cloudSeat(input); return fallUnderCloud(object, seat.under, seat.widthM, input.format.layout, showcaseStays(input) ? MAP_SHOWCASE.fallShare[input.format.layout] : undefined); };

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', SLAB_PART, 'map-cloud-banks', 'map-clouds', 'storm-cells', 'hurricane-spiral', ...MAP_SHOWCASE.parts],
  fallOf,
  stage(input) {
    const { address, format, config } = input;
    // The view the camera has: the address's own, or with none written the opening view's seat by the place in view (`mapViewAsked`).
    const view = mapViewAsked(address, input.values, format, config);
    const layout = format.layout;
    const camera = cameraConfig(config);
    const k = fitScale(config, format);
    const slab = mapSlabStaged(config, mapStagingOf(format, config));
    const staging = mapStagingOf(format, config);
    const seat = cloudSeat(input);
    const cloudWidth = seat.widthM;

    // The world's own, and what falls of it by Denver's cloud (./fall.ts): held back where the land is late until that cloud's
    // weather is born. A whole land and every capture page: as staged.
    const heard = mapFallHeard();
    // The rain stands in its own box under that cloud (`fallUnderCloud`), not in Now's.
    // BY THE HOUR (./hour.ts; D577): a hurricane keeps its own; else the place's cloud and what falls under it follow the values' two words.
    const hurricane = address.kind === HURRICANE.kind;
    const hour = mapHourTold(input.values);
    const clouded = hurricane || cloudSizeAt(hour) !== null;
    const objects: WorldObject[] = (hurricane ? worldOf(input) : fallsAt(worldOf(input), hour, clouded)).map((object) => fallByCloud(fallOf(input, object), heard, input.motionBars, !format.capture));
    objects.push(box(UNIT, 'map.slab', SLAB_PART, slab.position, slab.box, { layer: address.layer, hours: address.step, temperature: address.layer === 'temperature' ? 1 : 0, wind: address.layer === 'wind' ? 1 : 0, box: SLAB_BOX_ORDER.map((edge) => SLAB_BOX_DEG[edge]), seen: mapSeenBox(config, format, view), landHighM: LAND_HIGH_SHARE * camera.map.slabWidthM }, slab.rotation));
    // The cloud banks, on the Cloud layer alone (src/world/cloud-banks/): one object the size of the slab, where the slab is; they ride it (`RIDES_THE_SLAB`).
    if (address.layer === 'cloud') objects.push(box(UNIT, 'map.banks', 'map-cloud-banks', slab.position, slab.box, { layer: address.layer }, slab.rotation));
    // Denver's glass cloud is the Rain layer's (`CLOUD_LAYERS`).
    // A hurricane is its own body over its own place (a first form, Dec 11, 2026): the glass spiral of Now's hurricane laid flat over
    // the land, turning, with the kind's rain under it; Denver's cloud and the warned storms' cells are not staged beside it.
    if (hurricane && CLOUD_LAYERS.includes(address.layer)) objects.push(box(UNIT, 'map.hurricane', 'hurricane-spiral', seat.middle, [cloudWidth, cloudWidth * HURRICANE.heightShare, HURRICANE.thickM], { place: HURRICANE.place, phase: 0 }, HURRICANE.turnDeg));
    else if (clouded && CLOUD_LAYERS.includes(address.layer) && showcaseStays(input)) objects.push(box(UNIT, MAP_SHOWCASE.id, MAP_SHOWCASE.part, seat.middle, [cloudWidth, cloudWidth * SHOWCASE_HEIGHT_SHARE, cloudWidth * SHOWCASE_DEPTH_SHARE], { place: address.place, phase: 0 }));
    else if (clouded && CLOUD_LAYERS.includes(address.layer)) objects.push(box(UNIT, 'map.cloud.denver', 'map-clouds', seat.middle, [cloudWidth, cloudWidth * CLOUD_HEIGHT_SHARE, cloudWidth * CLOUD_DEPTH_SHARE], { place: address.place, phase: 0 }));

    // The storm cells, named stand-ins, on the Rain layer alone: one for each warned storm of the values whose place they tell, over
    // that place on the slab; a storm with no place told has no cell, and with no values there is no storm (settings.ts says why).
    const storms: readonly string[] = input.values ? input.values.ids('storm') : [];
    const cellWidth = config.world.sculptureWidthM * CELL_WIDTH_SHARE;
    if (CELL_LAYERS.includes(address.layer) && !hurricane) {
      storms.forEach((storm, index) => {
        // The storm's own place from the values (the lead's ruling B, Dec 5, 2026, 5:58 PM MT).
        const lat = input.values?.get(`storm[${storm}].${STORM_PLACE_VALUES.lat}`)?.raw;
        const lon = input.values?.get(`storm[${storm}].${STORM_PLACE_VALUES.lon}`)?.raw;
        const point = typeof lat === 'number' && Number.isFinite(lat) && typeof lon === 'number' && Number.isFinite(lon) ? { lat, lon } : null;
        // On the land, over its point: the body hangs `CELL_LEFT_M` toward the stage's left of it, `CELL_MID_OVER_LAND_M` high, and
        // is the pictures' size (settings.ts says how each was read).
        const ground = point ? mapGround(config, staging, point.lat, point.lon) : null;
        // A storm with no point is not staged: a cell stands over the slab or nowhere (the lead's find, Dec 5, 2026, 5:26 PM MT).
        if (!ground) return;
        objects.push(box(UNIT, `map.cell.${index}`, 'storm-cells', [ground[0] - CELL_LEFT_M, ground[1] + CELL_MID_OVER_LAND_M, ground[2]], [cellWidth, cellWidth * CELL_HEIGHT_SHARE, cellWidth * CELL_DEPTH_SHARE], {
          index, of: storms.length, storm, placed: true, told: true, phase: index / storms.length,
          // Map to Storm (MOTION 9.4): the cell says its storm's place, by which the mover knows the one the Storm page is of
          // (`CELL_HANDED`), and the width of the sculpture it clears into, toward which it goes on the way (`STORM_BODY`).
          [CELL_HANDED.placeKeys[0]]: point!.lat, [CELL_HANDED.placeKeys[1]]: point!.lon, [STORM_BODY.wideKey]: onLayout(cameraConfig(config).heroes.storm.widthM, format.layout),
        }));
      });
    }

    // The camera looks down at Denver's spot on the slab's top face along its line of sight, `sightM` over the layout's share
    // from the land (the iPhone picture has Denver's dot 12 px under the frame's middle row).
    // It is `mapCamera` of `./chips.ts`, the one the cities' points are projected by, and it follows the address's view.
    const seenBy = mapCamera(config, format, view);
    const worldCamera: WorldCamera = {
      position: seenBy.position,
      yawDeg: 0,
      pitchDeg: seenBy.pitchDeg,
      headingDeg: MAP_HEADING_DEG,
      focalPx: seenBy.focalPx,
      axisX: seenBy.axisX,
      horizonY: null,
      // The axis row of `mapCamera`: the frame's middle row, and on a short phone the scaled reference's own (./chips.ts, `rest`).
      midRowY: seenBy.axisY,
      near: CAMERA_NEAR_M,
      far: CAMERA_FAR_M,
      farSoftPx: camera.farSoftPx[layout] * k,
    };
    // The Map's air is still, so what falls under its cloud is plumb (`mapAir`, ./fall.ts).
    return { camera: worldCamera, air: mapAir(airOf(address, config), objects), objects };
  },
});
