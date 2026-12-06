// The `tonight` unit's staging (kit/spec/MOTION.md 7.3 and 12.6): a long
// glass tube across the sea, cut by both side edges, with an hour sculpture
// over each hour. Stand-in boxes; each hour object stands under its label as
// the approved pictures set them, and the tube runs one drop under their feet,
// not yet on the night's temperatures.

import { defineScene, type WorldObject } from '../contract';
import { cameraConfig, metresPerPx, restCamera, screenRest } from '../camera';
import { airOf, box, kindOf, worldOf } from '../shared';
import { END_SLOPE_SHARE, HOUR_POINTS, HOURS, HOURS_AHEAD, HOURS_HELD_IN_RULED_BOX, HOURS_HELD_UNDER_TOP_PX, OVERRUN_SHARE, SEGMENTS, SUNRISE_GLOW_SHARE, SUNRISE_NO_VALUE_HOUR_SHARE, TOP_UNDER_LABEL_PX } from './settings';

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
    // A column and a row of the reference frame, in metres at the ribbon's distance: the lowest row of the seen box is the hover.
    const xOf = (column: number) => (column - rest.axisX) * mPerPx;
    const yOf = (row: number) => hover + (rest.box.y1 - row) * mPerPx;
    // Each hour object stands on its label's column, its top a set drop under the label's top (fault 10).
    const points = HOUR_POINTS[layout];
    const count = HOURS[layout];
    // `stands` is where each stands under its label; `centres` is where it is drawn, the same unless the hold lowers it.
    const stands = Array.from({ length: count }, (_, index) => {
      const [column, labelTop] = points[Math.min(index, points.length - 1)];
      return { x: xOf(column), top: labelTop + TOP_UNDER_LABEL_PX[layout] };
    });
    // Held no higher than the ruled box's top while `HOURS_HELD_IN_RULED_BOX` stands (see the setting); the tube keeps the labels' line.
    const held = (top: number) => (HOURS_HELD_IN_RULED_BOX ? Math.max(top, rest.box.y0 + HOURS_HELD_UNDER_TOP_PX[layout]) : top);
    const drawn = stands.map((stand) => ({ x: stand.x, y: yOf(held(stand.top)) - hour / 2 }));
    const centres = stands.map((stand) => ({ x: stand.x, y: yOf(stand.top) - hour / 2 }));
    // The line the hour objects' feet make, straight between two neighbours. Past the first and the last it levels off: it is carried
    // on at `END_SLOPE_SHARE` of the end's slope as far as the frame's side edges and is level beyond them (the tube is cut by both
    // edges, MOTION 12.6).
    const edge = frameWidthM / 2;
    const between = (x: number): number => {
      let at = 0;
      while (at < count - 2 && x > centres[at + 1].x) at += 1;
      const from = centres[at];
      const to = centres[Math.min(at + 1, count - 1)];
      const share = to.x === from.x ? 0 : (x - from.x) / (to.x - from.x);
      return from.y + (to.y - from.y) * share - hour / 2;
    };
    const first = centres[0];
    const last = centres[count - 1];
    const feet = (across: number): number => {
      const x = Math.min(edge, Math.max(-edge, across));
      if (x < first.x) return first.y - hour / 2 + (between(x) - (first.y - hour / 2)) * END_SLOPE_SHARE;
      if (x > last.x) return last.y - hour / 2 + (between(x) - (last.y - hour / 2)) * END_SLOPE_SHARE;
      return between(x);
    };
    // The tube runs under that line by one drop, the same all the way: the drop that puts the tube's lowest point at the hover
    // (MOTION 12.6), and never less than the tube's own thickness, so no hour object stands in the glass.
    const runHalf = (frameWidthM * OVERRUN_SHARE) / 2;
    const lowest = Math.min(feet(-runHalf), feet(runHalf), ...centres.map((centre) => centre.y - hour / 2));
    const drop = Math.max(tube, lowest - hover);
    const foot = (x: number) => feet(x) - drop;

    const objects: WorldObject[] = worldOf(input);
    const length = (frameWidthM * OVERRUN_SHARE) / SEGMENTS;
    for (let index = 0; index < SEGMENTS; index += 1) {
      const x = (index + 0.5 - SEGMENTS / 2) * length;
      objects.push(box(UNIT, `tonight.ribbon.${index}`, 'ribbon', [x, foot(x) + tube / 2, 0], [length, tube, tube], { index, of: SEGMENTS }));
    }
    for (let index = 0; index < count; index += 1) {
      const { x, y } = drawn[index];
      objects.push(box(UNIT, `tonight.hour.${index}`, 'hour-sculptures', [x, y, 0], [hour, hour, hour], { index, of: count, phase: index / count, code: null }));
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
    // The sunrise stands between the two labelled points its time falls between, by the hours each shows.
    const ahead = HOURS_AHEAD[layout];
    const columnAt = (hoursAhead: number): number => {
      let at = 0;
      while (at < count - 2 && hoursAhead > ahead[at + 1]) at += 1;
      const share = (hoursAhead - ahead[at]) / (ahead[at + 1] - ahead[at]);
      return centres[at].x + (centres[at + 1].x - centres[at].x) * share;
    };
    const wanted = hours === null ? centres[Math.round((count - 1) * SUNRISE_NO_VALUE_HOUR_SHARE)].x : columnAt(hours);
    const glowX = Math.min(end, Math.max(-end, wanted));
    objects.push(box(UNIT, 'tonight.sunrise', 'sunrise-glow', [glowX, foot(glowX) + tube + glow / 2, 0], [glow, glow, glow], { hoursAhead: hours, held: glowX !== wanted, phase: 0 }));
    return { camera: restCamera(config, format, rest, kindOf(address, config).kind.headingDeg), air: airOf(address, config), objects };
  },
});
