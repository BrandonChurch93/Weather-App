// The layout of the frame, for the runtime. There is one rule: the frame's
// own (src/ui/layout/, SCREENS section 2, "Which layout a frame gets": R03,
// and R04 for a frame that had a layout before). The runtime asks it here and
// nowhere else, so the stage and the interface can never name two layouts for
// one frame. A short or a very small frame has no staging of its own: it is
// staged by the nearest of the three (src/scenes/index.ts, `stagingOf`).

import type { AppConfig, Layout } from '../core/config';
import { stagingOf } from '../scenes';
import { pickLayout, type LayoutName } from '../ui/layout/layout';

/** The frame's layout by its own rule. `before` is the layout the frame had (R04); null: none. */
export function frameLayoutOf(width: number, height: number, before: LayoutName | null = null): LayoutName {
  return pickLayout(width, height, before);
}

/** The staging of a frame: its layout where that is one of the three, else the nearest of the three. */
export function stagingFor(width: number, height: number, config: AppConfig, before: LayoutName | null = null): Layout {
  return stagingOf(frameLayoutOf(width, height, before), width, height, config);
}

/**
 * The frame's own layout where it has no staging of its own (a short or a very small frame), else null. The stage
 * of such a frame is the nearest of the three's (`stagingFor`); its face (the glass and the icons on the canvas) is
 * laid in the frame's own layout, as the page's type is, so the two never name two layouts for one frame.
 */
export function unstagedLayoutOf(width: number, height: number, before: LayoutName | null = null): 'short' | 'glance' | null {
  const own = frameLayoutOf(width, height, before);
  return own === 'short' || own === 'glance' ? own : null;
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
