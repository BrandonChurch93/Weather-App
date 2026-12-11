// The layout of the frame, for the runtime. There is one rule: the frame's
// own (src/ui/layout/, SCREENS section 2, "Which layout a frame gets": R03,
// and R04 for a frame that had a layout before). The runtime asks it here and
// nowhere else, so the stage and the interface can never name two layouts for
// one frame. A short or a very small frame has no staging of its own: it is
// staged by the nearest of the three (src/scenes/index.ts, `stagingOf`).

import type { AppConfig, Layout } from '../core/config';
import { stagingOf } from '../scenes';
import { pickLayout, scaleOf, type LayoutName } from '../ui/layout/layout';

/** The frame's layout by its own rule. `before` is the layout the frame had (R04); null: none. */
export function frameLayoutOf(width: number, height: number, before: LayoutName | null = null): LayoutName {
  return pickLayout(width, height, before);
}

/** The staging of a frame: its layout where that is one of the three, else the nearest of the three. */
export function stagingFor(width: number, height: number, config: AppConfig, before: LayoutName | null = null): Layout {
  return stagingOf(frameLayoutOf(width, height, before), width, height, config);
}

/**
 * The layout of a frame inside a move between two sizes (D58; MOTION 9.3, size
 * to size; SCREENS R04): the layout of the pane's width of the instant, with
 * the frame keeping the layout it left until it is past the boundary's give.
 * A function of the size left and the instant's size alone.
 */
export function layoutOfInstant(left: { width: number; height: number }, width: number, height: number): LayoutName {
  return frameLayoutOf(width, height, frameLayoutOf(left.width, left.height));
}

/**
 * LAB (the seam cell; the lead's D442 item 3): whether a change of layout in a window W by H is the frame's cut
 * (src/ui/frame/slide.ts, `fits`, on its `SCALE_FLOOR` of 0.78, written here a second time for the lab alone): the layout left
 * would begin under the floor of the scale drawn or over its inverse, so the frame lets nothing travel.
 */
export function cutOfJump(from: LayoutName, to: LayoutName, W: number, H: number): boolean {
  const begins = scaleOf(from, W, H) / scaleOf(to, W, H);
  return begins < 0.78 || begins > 1 / 0.78;
}
