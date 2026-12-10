// The `week` unit's staging (kit/spec/MOTION.md 7.4 and 12.6): seven glass
// pillars standing in the sea, one a day, an icon over each. Stand-in boxes.

import { defineScene, iconCodeOf, type WorldObject } from '../contract';
import { cameraConfig, restCamera, screenRest } from '../camera';
import { airOf, box, kindOf, worldOf } from '../shared';
import { weekPillars } from './pillars';
import { ICON_GAP_SHARE, ICON_SIDE_SHARE, PITCH_M } from './settings';

const UNIT = 'week';

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'pillars', 'small-icons'],
  stage(input) {
    const { address, format, config } = input;
    const layout = format.layout;
    const pillars = cameraConfig(config).heroes.pillars;
    const rest = screenRest(config, UNIT, layout);
    const bodies = weekPillars(config), count = bodies.length;
    const side = pillars.widthM * ICON_SIDE_SHARE;
    const objects: WorldObject[] = worldOf(input);
    bodies.forEach((body, day) => {
      const x = (day - (count - 1) / 2) * PITCH_M[layout];
      const height = body.box[1];
      objects.push(box(UNIT, `week.pillar.${day}`, 'pillars', [x, height / 2, 0], body.box, { day, of: count, round: body.round }));
      // The icon is handed the top it stands over (the lead's ruling of Dec 7, 2026, 7:11 PM MT): what falls from it ends on the
      // dome under its lane. `overTopM`: the top's highest point, metres over the pillar's foot at y 0; `overDomeM`: the dome's
      // radius, its middle on the icon's x and z at `overTopM - overDomeM`. Both in the world's metres (this scene scales nothing).
      const over = { overTopM: height, overDomeM: (pillars.widthM / 2) * body.round };
      objects.push(box(UNIT, `week.pillar.${day}.icon`, 'small-icons', [x, height + pillars.widthM * ICON_GAP_SHARE + side / 2, 0], [side, side, side], { day, phase: day / count, code: iconCodeOf(input.values, `day[${day}].icon`), ...over }));
    });
    return { camera: restCamera(config, format, rest, kindOf(address, config).kind.headingDeg), air: airOf(address, config), objects };
  },
});
