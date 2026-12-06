// The `storm` unit's staging (kit/spec/MOTION.md 8.3 and 12.8): the glass
// thundercloud hanging over a wet piece of the map's slab, its curtain of
// rain and hail, and the measuring rod beside it. The Warning sheet lies
// over this same world and moves nothing. Stand-in boxes. The origin is on
// the resting water under the sculpture's axis.

import { defineScene, type WorldObject } from '../contract';
import { cameraConfig, metresPerPx, onLayout, restCamera, screenRest } from '../camera';
import { airOf, box, kindOf, worldOf } from '../shared';
import { CURTAIN_DEPTH_SHARE, CURTAIN_WIDTH_SHARE, ROD_WIDTH_M, SCULPTURE_DEPTH_SHARE, SLAB_DEPTH_M, SLAB_LAYOUTS, SLAB_OVERRUN, SLAB_TOP_M, SLAB_TURN_DEG } from './settings';

const UNIT = 'storm';

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'storm-sculpture', 'rain', 'rod', 'map-slab'],
  stage(input) {
    const { address, format, config } = input;
    const layout = format.layout;
    const heroes = cameraConfig(config).heroes;
    const seen = screenRest(config, UNIT, layout);
    // The config gives the camera's height over the slab's top face; the stage counts from the resting water.
    const rest = { ...seen, heightM: seen.heightM + SLAB_TOP_M };
    const mPerPx = metresPerPx(config, layout, rest.distanceM);
    const width = onLayout(heroes.storm.widthM, layout);
    const hover = heroes.storm.hoverM;
    const rodBox = seen.seen.rodBox;

    const objects: WorldObject[] = worldOf(input);
    // Rigid glass (SP35): the slab is one size on the three layouts, the widest of their frames at the sculpture times `SLAB_OVERRUN`,
    // so both side edges cut it on every layout. It was each layout's own frame times the overrun (4.28, 4.10 and 1.93 m).
    const slabWidth = Math.max(...SLAB_LAYOUTS.map((one) => config.sizes[one].width * metresPerPx(config, one, screenRest(config, UNIT, one).distanceM))) * SLAB_OVERRUN;
    objects.push(box(UNIT, 'storm.slab', 'map-slab', [0, SLAB_TOP_M / 2, 0], [slabWidth, SLAB_TOP_M, SLAB_DEPTH_M], {}, [0, SLAB_TURN_DEG, 0]));
    objects.push(box(UNIT, 'storm.sculpture', 'storm-sculpture', [0, SLAB_TOP_M + hover + heroes.storm.heightM / 2, 0], [width, heroes.storm.heightM, width * SCULPTURE_DEPTH_SHARE], { phase: 0 }));
    objects.push(box(UNIT, 'storm.curtain', 'rain', [0, SLAB_TOP_M + hover / 2, 0], [width * CURTAIN_WIDTH_SHARE, hover, width * CURTAIN_DEPTH_SHARE], { gapM: hover }));
    if (rodBox) {
      const x = ((rodBox.x0 + rodBox.x1) / 2 - rest.axisX) * mPerPx;
      objects.push(box(UNIT, 'storm.rod', 'rod', [x, SLAB_TOP_M + heroes.rod.heightM / 2, 0], [ROD_WIDTH_M, heroes.rod.heightM, ROD_WIDTH_M], {}));
    }
    return { camera: restCamera(config, format, rest, kindOf(address, config).kind.headingDeg), air: airOf(address, config), objects };
  },
});
