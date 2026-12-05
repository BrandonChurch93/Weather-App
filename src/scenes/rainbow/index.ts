// The `rainbow` unit's staging: Now at the moment (kit/sheets/rainbow.md).
// It places the sculpture's box, the rain under it, the hour ring of iPad and
// iPhone and the row of platforms with the icons over them, and sets the
// camera at its rest value (kit/spec/MOTION.md 12.2 and 12.3). Every part is
// a stand-in until the look sample builds it; the stage itself is real.

import { defineScene, type WorldAir, type WorldObject, type Vec3 } from '../contract';
import { cameraConfig, restCamera } from '../camera';
import { SHOWCASE_KIND } from '../settings';
import { ICON_GAP_SHARE, ICON_SIDE_SHARE, PLATE_COUNT, PLATE_THICK_SHARE, RAIN_DEPTH_SHARE, RAIN_WIDTH_SHARE, RING_HOURS, RING_HOUR_BOX, SCULPTURE_DEPTH_SHARE } from './settings';

const UNIT = 'rainbow';
const NO_TURN: Vec3 = [0, 0, 0];
const TRUE_SIZE: Vec3 = [1, 1, 1];
const WHOLE_TURN_DEG = 360;
const RAD = Math.PI / 180;

const at = (position: Vec3, rotation: Vec3 = NO_TURN) => ({ position, rotation, scale: TRUE_SIZE });

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'glass', 'glass-cloud', 'rain', 'rainbow', 'hour-ring', 'platforms', 'small-icons'],
  stage({ address, format, config }) {
    const layout = format.layout;
    const camera = cameraConfig(config);
    const rest = camera.now[layout];
    const kindName = address.kind ?? SHOWCASE_KIND;
    const kind = config.kinds[kindName] ?? config.kinds[SHOWCASE_KIND];

    const air: WorldAir = {
      kind: kindName,
      windFromDeg: kind.windFromDeg,
      windMph: kind.windMph,
      gustMph: kind.gustMph,
      rateMmH: kind.rateMmH ?? null,
      snowWord: null,
      cloudCoverPct: null,
      visibilityM: null,
      temperatureF: null,
      humidityPct: null,
    };

    const objects: WorldObject[] = [
      { id: 'now.sky', part: 'sky', unit: UNIT, at: at([0, 0, 0]), box: [0, 0, 0], values: {} },
      { id: 'now.water', part: 'water', unit: UNIT, at: at([0, 0, 0]), box: [0, 0, 0], values: {} },
    ];

    // The sculpture: 0.60 m wide, its lowest point 0.23 m over the resting water (MOTION 2.1); its height from the box seen on this layout's picture.
    const width = config.world.sculptureWidthM;
    const low = config.world.sculptureLowM;
    const height = (width * (rest.box.y1 - rest.box.y0)) / (rest.box.x1 - rest.box.x0);
    const depth = width * SCULPTURE_DEPTH_SHARE;
    objects.push({ id: 'now.sculpture', part: 'glass', unit: UNIT, at: at([0, low + height / 2, 0]), box: [width, height, depth], values: { phase: 0 } });
    objects.push({ id: 'now.rain', part: 'rain', unit: UNIT, at: at([0, low / 2, 0]), box: [width * RAIN_WIDTH_SHARE, low, width * RAIN_DEPTH_SHARE], values: { rateMmH: air.rateMmH } });

    // The hour ring (iPad and iPhone): an upright circle facing the camera, in front of the sculpture, solved from where it is seen (MOTION 12.3).
    const seen = camera.ring[layout].seen;
    if (seen) {
      const radius = camera.ring.radiusM;
      const mPerPx = radius / seen.radiusPx;
      const centre: Vec3 = [(seen.x - rest.axisX) * mPerPx, rest.heightM + (rest.horizonY - seen.y) * mPerPx, rest.distanceM - camera.focalPx[layout] * mPerPx];
      const box: Vec3 = [radius * RING_HOUR_BOX[0], radius * RING_HOUR_BOX[1], radius * RING_HOUR_BOX[2]];
      for (let hour = 0; hour < RING_HOURS; hour += 1) {
        const turnDeg = (WHOLE_TURN_DEG * hour) / RING_HOURS;
        const position: Vec3 = [centre[0] + radius * Math.sin(turnDeg * RAD), centre[1] + radius * Math.cos(turnDeg * RAD), centre[2]];
        objects.push({ id: `now.ring.hour.${hour}`, part: 'hour-ring', unit: UNIT, at: at(position, [0, 0, -turnDeg]), box, values: { hour, of: RING_HOURS } });
      }
    }

    // The row of platforms: they lie on the water in front of the sculpture, centred on the axis, with an icon over each (MOTION 12.3).
    const plates = camera.plates[layout];
    const count = PLATE_COUNT[layout];
    const thick = plates.widthM * PLATE_THICK_SHARE;
    const side = plates.widthM * ICON_SIDE_SHARE;
    const z = rest.distanceM - plates.distanceM;
    for (let index = 0; index < count; index += 1) {
      const x = (index - (count - 1) / 2) * plates.pitchM;
      const phase = index / count;
      objects.push({ id: `now.plate.${index}`, part: 'platforms', unit: UNIT, at: at([x, thick / 2, z]), box: [plates.widthM, thick, plates.widthM], values: { index, phase } });
      objects.push({ id: `now.plate.${index}.icon`, part: 'small-icons', unit: UNIT, at: at([x, thick + plates.widthM * ICON_GAP_SHARE + side / 2, z]), box: [side, side, side], values: { index, phase, code: null } });
    }

    return { camera: restCamera(config, format, rest, kind.headingDeg), air, objects };
  },
});
