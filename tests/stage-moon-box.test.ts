// The Moon's ball stands on the kit's box AS THE CAMERA SEES IT (the lead's ruling of Dec 8, 2026, 10:37 AM MT, as the instrument
// ring's of Dec 7, 10:47 PM). kit/spec/MOTION.md lines 1364, 1381 and 1398 give the picture's box on the three layouts; line 1437
// (SP27) rules the ball a true circle, so its sides stand on the box's sides and its top and foot stand inside the picture's, which
// is drawn taller than wide on Desktop and iPad. `camera.heroes.ball.widthM` was reckoned flat, at the ball's middle (line 1428:
// 0.66 m for 487 px); a ball's outline from 1.42 m is 2.6 percent wider than that, 12.9 px on Desktop, so the number is the one
// whose OUTLINE is the box's width. The outline is the tools' own (`ballBox`, tools/lib/framing-box.mjs): no second finder.
import { describe, expect, it } from 'vitest';
// @ts-expect-error a plain Node module of the helper commands
import { ballBox } from '../tools/lib/framing-box.mjs';
import { LAYOUTS, SCREENS, config, ruled, staged } from './camera-shared';
import type { Box } from './camera-shared';

/** How far a side of the ball's outline may stand from the side of the kit's box, CSS px: the ruling's own measure (1.9 px at the worst, Desktop's right). */
const SIDE_WITHIN_PX = 2;

const moon = SCREENS.find((screen) => screen.key === 'moon')!;

describe("the Moon's ball as the camera sees it", () => {
  it("its outline's sides stand on the sides of the kit's box, on the three layouts", () => {
    for (const layout of LAYOUTS) {
      const frame = staged('/moon', layout);
      const ball = frame.objects.find((object) => moon.hero.test(object.id))!;
      const seen = ballBox(frame.camera, ball, config.sizes[layout]) as Box;
      const box = ruled(moon, layout).box!;
      expect(Math.abs(seen.x0 - box.x0), `${layout} left: the outline ${seen.x0.toFixed(1)}, the box ${box.x0}`).toBeLessThanOrEqual(SIDE_WITHIN_PX);
      expect(Math.abs(seen.x1 - box.x1), `${layout} right: the outline ${seen.x1.toFixed(1)}, the box ${box.x1}`).toBeLessThanOrEqual(SIDE_WITHIN_PX);
    }
  });

  it("a true circle: its top and its foot stand inside the picture's box, never over it (SP27)", () => {
    for (const layout of LAYOUTS) {
      const frame = staged('/moon', layout);
      const ball = frame.objects.find((object) => moon.hero.test(object.id))!;
      const seen = ballBox(frame.camera, ball, config.sizes[layout]) as Box;
      const box = ruled(moon, layout).box!;
      expect(seen.y0, `${layout} top: the outline ${seen.y0.toFixed(1)}, the box ${box.y0}`).toBeGreaterThanOrEqual(box.y0);
      expect(seen.y1, `${layout} foot: the outline ${seen.y1.toFixed(1)}, the box ${box.y1}`).toBeLessThanOrEqual(box.y1);
      expect(ball.box[0]).toBe(ball.box[1]);
      expect(ball.box[1]).toBe(ball.box[2]);
    }
  });
});
