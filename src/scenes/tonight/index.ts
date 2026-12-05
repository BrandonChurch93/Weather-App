// The `tonight` unit's staging (kit/spec/MOTION.md 7.3 and 12.6): a long
// glass tube across the sea, cut by both side edges, with an hour sculpture
// over each hour. Stand-in boxes; the tube's line is a plain sag whose rise
// fills the box seen on the picture, not the night's temperatures.

import { defineScene, type WorldObject } from '../contract';
import { cameraConfig, metresPerPx, restCamera, screenRest } from '../camera';
import { airOf, box, kindOf, worldOf } from '../shared';
import { HOURS, LOWEST_X, OVERRUN_SHARE, SEGMENTS, SUNRISE_GLOW_SHARE, SUNRISE_NO_VALUE_HOUR_SHARE } from './settings';

const UNIT = 'tonight';

const MS_PER_HOUR = 3600000;
const HOURS_PER_DAY = 24;

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'ribbon', 'hour-sculptures', 'sunrise-glow'],
  stage(input) {
    const { address, format, config } = input;
    const layout = format.layout;
    const heroes = cameraConfig(config).heroes;
    const rest = screenRest(config, UNIT, layout);
    const mPerPx = metresPerPx(config, layout, rest.distanceM);
    const tube = heroes.ribbon.tubeM;
    const hour = heroes.hourSculpture.widthM;
    const hover = heroes.ribbon.hoverM[layout];
    const frameWidthM = config.sizes[layout].width * mPerPx;
    const lowestX = (LOWEST_X[layout] - rest.axisX) * mPerPx;
    const reach = frameWidthM / 2 + Math.abs(lowestX);
    // The tube rises from its lowest point by what the seen box leaves over the tube and a sculpture.
    // It reaches that rise under the highest hour, not at the frame's far edge, so that hour's top meets the box's top.
    const count = HOURS[layout];
    const pitch = frameWidthM / count;
    const hourX = (index: number) => (index + 0.5 - count / 2) * pitch;
    const farthest = Math.max(...Array.from({ length: count }, (_, index) => Math.abs(hourX(index) - lowestX) / reach));
    const rise = Math.max(0, (rest.box.y1 - rest.box.y0) * mPerPx - tube - hour) / farthest ** 2;
    const foot = (x: number) => hover + rise * ((x - lowestX) / reach) ** 2;

    const objects: WorldObject[] = worldOf(input);
    const length = (frameWidthM * OVERRUN_SHARE) / SEGMENTS;
    for (let index = 0; index < SEGMENTS; index += 1) {
      const x = (index + 0.5 - SEGMENTS / 2) * length;
      objects.push(box(UNIT, `tonight.ribbon.${index}`, 'ribbon', [x, foot(x) + tube / 2, 0], [length, tube, tube], { index, of: SEGMENTS }));
    }
    for (let index = 0; index < count; index += 1) {
      const x = hourX(index);
      objects.push(box(UNIT, `tonight.hour.${index}`, 'hour-sculptures', [x, foot(x) + tube + hour / 2, 0], [hour, hour, hour], { index, of: count, phase: index / count, code: null }));
    }
    // The warm glow at the time of sunrise, a named stand-in on the tube. The first hour shown is the whole hour nearest the instant
    // (`hour[1]`, src/data/README.md); the sunrise is the value's (`sun.rise`), moved on by whole days until it is ahead (a stand-in for the
    // next sunrise's own time). A sunrise later than the ribbon's run is held at the run's end with `held` true; with no value it stands at
    // the last hour shown with `hoursAhead` null.
    const riseRaw = input.values?.get('sun.rise')?.raw;
    const nearest = Math.floor((input.worldMs + MS_PER_HOUR / 2) / MS_PER_HOUR) * MS_PER_HOUR;
    let hours: number | null = null;
    if (typeof riseRaw === 'number') {
      hours = (riseRaw - nearest) / MS_PER_HOUR;
      hours -= Math.floor(hours / HOURS_PER_DAY) * HOURS_PER_DAY;
    }
    const glow = hour * SUNRISE_GLOW_SHARE;
    const end = (frameWidthM * OVERRUN_SHARE) / 2 - glow / 2;
    const wanted = hourX(hours === null ? (count - 1) * SUNRISE_NO_VALUE_HOUR_SHARE : hours);
    const glowX = Math.min(end, Math.max(-end, wanted));
    objects.push(box(UNIT, 'tonight.sunrise', 'sunrise-glow', [glowX, foot(glowX) + tube + glow / 2, 0], [glow, glow, glow], { hoursAhead: hours, held: glowX !== wanted, phase: 0 }));
    return { camera: restCamera(config, format, rest, kindOf(address, config).kind.headingDeg), air: airOf(address, config), objects };
  },
});
