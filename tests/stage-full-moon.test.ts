// THE FULL MOON'S SMALL STARS ARE THREE (the lead's ruling of Dec 8, 2026, 10:04 PM MT: the picture `Showcase Full Moon`
// shows three, so three are drawn; kit/spec/MOTION.md lines 671 and 675 say two, and the difference is put to Brandon
// as an open item: if he says two, the third row and this file's third place come out again). Held here: three stars
// are staged on every layout, each one object of the part `full-moon-small-stars` with its own index, and the third
// stands at (0.65, -0.39) of the ball's box from the ball's middle, as measured on the picture at 1 to 1
// (src/scenes/full_moon/settings.ts). The stars' size, form and motion are the small things' (src/world/small/).
import { describe, expect, it } from 'vitest';
import { SMALL_STARS } from '../src/scenes/full_moon/settings';
import { hoverRest } from '../src/scenes/hover';
import { staged } from './camera-shared';

/** The third star's middle, shares of the ball's box from the ball's middle, by the picture. */
const THIRD = { x: 0.65, y: -0.39 };

describe('the full moon\'s small stars', () => {
  it('three rows, the third at its measured place', () => {
    expect(SMALL_STARS).toHaveLength(3);
    expect(SMALL_STARS[2]).toMatchObject(THIRD);
    // One box size a star: the picture's sizes are the small things' (`sizes` of the part's row).
    for (const star of SMALL_STARS) expect([star.w, star.h, star.d]).toEqual([SMALL_STARS[0]!.w, SMALL_STARS[0]!.h, SMALL_STARS[0]!.d]);
  });

  it('three stars staged on every layout, the third beside the ball as the picture has it', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      // The places are read at the rest seat: the ball and each star rise on their own starts in the loop (src/scenes/hover.ts).
      const frame = staged('/now?kind=full_moon', layout), objects = hoverRest(frame.objects, frame.motionBars);
      const ball = objects.find((object) => object.id === 'now.sculpture')!;
      const stars = objects.filter((object) => object.part === 'full-moon-small-stars');
      expect(ball.part, layout).toBe('full-moon-sphere');
      // The names are not the seats' order: each star carries the name of partly cloudy night's star nearest its seat (`SMALL_STAR_NAMES`), so a move between the two kinds pairs near seats.
      expect(stars.map((object) => object.id), layout).toEqual(['now.star.1', 'now.star.0', 'now.star.2']);
      expect(stars.map((object) => object.values.index), layout).toEqual([0, 1, 2]);
      const third = stars[2]!;
      expect((third.at.position[0] - ball.at.position[0]) / ball.box[0], `${layout} x`).toBeCloseTo(THIRD.x, 6);
      expect((third.at.position[1] - ball.at.position[1]) / ball.box[1], `${layout} y`).toBeCloseTo(THIRD.y, 6);
      expect(third.at.position[2], `${layout} z`).toBeCloseTo(ball.at.position[2], 6);
    }
  });
});
