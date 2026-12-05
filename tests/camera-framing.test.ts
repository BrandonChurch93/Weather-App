// `framing` (kit/spec/MOTION.md 12.15): on each of the 48 screens the hero's
// box is within `framing.boxPx` or `framing.boxShare` of the hero's width,
// whichever is more, of the box of 12.2, 12.6 to 12.8 (the config's, which is
// the ruled box where SP27 to SP34 depart from a picture). On the blockout the
// hero's box is the staged stand-in boxes seen by the staged camera.
//
// A case that is over the tolerance today is named in OVER with its reason and
// run with `it.fails`, so it turns red the day the staging comes inside and
// the name is taken off the list. kit/sheets/camera.md holds the figures.
import { describe, expect, it } from 'vitest';
import { LAYOUTS, SCREENS, framing, heroBox, ruled, staged } from './camera-shared';

/** `<screen number> <layout>` to why it is over, Dec 5, 2026. */
const OVER: Record<string, string> = {
  '2 iphone': "Tonight: the hour sculptures' tops stand 8.9 px under the box's top (the tolerance on a hero cut by both side edges is 8 px on iPhone)",
  '4 iphone': "Wind's ring: its top is 8.01 px over the box's (one height of 0.70 m does not serve the iPhone and iPad pictures)",
  '6 iphone': "Pressure's ring: as Wind",
  '5 desktop': "Humidity's drop: the stand-in's top is 10 px over the box (the hero's size or hover, not the camera)",
  '5 ipad': "Humidity's drop: the stand-in's top is 9 px over the box (the hero's size or hover, not the camera)",
  '8 desktop': "Moon's ball: a true circle 487 px across in a box 506 tall (SP27); the stand-in's top is 21 px inside",
  '8 ipad': "Moon's ball: a true circle in a box 515 tall (SP27); the stand-in's top is 23 px inside",
  '16 ipad': "Places: the domes' tops stand 34 px under the box's top (the dome's height, not the camera)",
  '16 iphone': 'Places: the far row is ruled in true perspective (SP32), so the group is 105 px short of the pictured box; the ruled far row is UNKNOWN until measured',
};

describe('framing', () => {
  for (const screen of SCREENS) {
    for (const layout of LAYOUTS) {
      const name = `${screen.n} ${screen.label}, ${layout}`;
      const want = ruled(screen, layout);
      if (screen.key === 'map') {
        it.todo(`${name}: the Map's slab under a camera that looks down 45 degrees (12.7): this test projects level cameras only`);
        continue;
      }
      const run = OVER[`${screen.n} ${layout}`] ? it.fails : it;
      run(`${name}: the hero's box is the ruled box within the tolerance${OVER[`${screen.n} ${layout}`] ? ` (OVER: ${OVER[`${screen.n} ${layout}`]})` : ''}`, () => {
        const box = heroBox(staged(screen.route, layout), screen, layout);
        expect(box).not.toBeNull();
        expect(want.box).not.toBeNull();
        const tolerance = Math.max(framing.boxPx, framing.boxShare * (want.box!.x1 - want.box!.x0));
        for (const side of ['x0', 'x1', 'y0', 'y1'] as const) expect(Math.abs(box![side] - want.box![side]), `${side}: ${box![side]} against ${want.box![side]}`).toBeLessThanOrEqual(tolerance);
      });
    }
  }
});
