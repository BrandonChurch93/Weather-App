// The `week` unit's staging (kit/spec/MOTION.md 7.4 and 12.6): seven glass
// pillars standing in the sea, one a day, an icon over each. Stand-in boxes.

import { defineScene, iconCodeOf, type WorldObject } from '../contract';
import { cameraConfig, footFraming, narrowFraming, restCamera, screenRest } from '../camera';
import { airOf, box, kindOf, worldOf } from '../shared';
import { pillarShares } from '../../data/weekHeights';
import { HEIGHT_SHARES, ICON_GAP_SHARE, ICON_SIDE_SHARE, PILLAR_ACROSS_OF_PHONE_PITCH, PILLAR_TOP_ROUND_SHARE, PITCH_M } from './settings';

const UNIT = 'week';

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'pillars', 'small-icons'],
  stage(input) {
    const { address, format, config } = input;
    const layout = format.layout;
    const pillars = cameraConfig(config).heroes.pillars;
    const rest = screenRest(config, UNIT, layout);
    const count = HEIGHT_SHARES.length;
    // DATA's lines (Dec 12, 2026; told to the stage, not asked): the heights follow the highs (SCREENS.md, This week), read from
    // the values' own `day[k].high`; with no high at all the picture's measured shares stand, as before.
    const shares = pillarShares(HEIGHT_SHARES.map((_, day) => { const high = input.values?.get(`day[${day}].high`)?.raw; return typeof high === 'number' ? high : null; })) ?? HEIGHT_SHARES;
    // LAB CELL (the lead's D1453 item e; lands nowhere): the pillar's across is the picture's share of the iPhone pitch, one real size
    // on every layout. The icon and the gap under it keep the real size they have on main (they are counted off the kit's width).
    const wide = PITCH_M.iphone * PILLAR_ACROSS_OF_PHONE_PITCH;
    const side = pillars.widthM * ICON_SIDE_SHARE;
    const objects: WorldObject[] = worldOf(input);
    shares.forEach((share, day) => {
      const x = (day - (count - 1) / 2) * PITCH_M[layout];
      const height = pillars.tallestM * share;
      objects.push(box(UNIT, `week.pillar.${day}`, 'pillars', [x, height / 2, 0], [wide, height, wide], { day, of: count, round: PILLAR_TOP_ROUND_SHARE }));
      // The icon is handed the top it stands over (the lead's ruling of Dec 7, 2026, 7:11 PM MT): what falls from it ends on the
      // dome under its lane. `overTopM`: the top's highest point, metres over the pillar's foot at y 0; `overDomeM`: the dome's
      // radius, its middle on the icon's x and z at `overTopM - overDomeM`. Both in the world's metres (this scene scales nothing).
      const over = { overTopM: height, overDomeM: (wide / 2) * PILLAR_TOP_ROUND_SHARE };
      objects.push(box(UNIT, `week.pillar.${day}.icon`, 'small-icons', [x, height + pillars.widthM * ICON_GAP_SHARE + side / 2, 0], [side, side, side], { day, phase: day / count, code: iconCodeOf(input.values, `day[${day}].icon`), ...over }));
    });
    // On a short phone the pillars keep their place over the days' words, which keep theirs over the frame's foot (`footFraming`).
    // On a narrow phone the whole row is laid smaller about the row the pillars stand on, so the first and the last pillar stand
    // inside the frame (`narrowFraming`); the days' words close up by the same share (src/ui/screens/week.tsx).
    const contact = rest.seen.contactY, footY = Array.isArray(contact) ? Math.max(...contact) : contact ?? rest.box.y1;
    return { camera: restCamera(config, format, rest, kindOf(address, config).kind.headingDeg, narrowFraming(config, format, rest.box, footY) ?? footFraming(config, format)), air: airOf(address, config), objects };
  },
});
