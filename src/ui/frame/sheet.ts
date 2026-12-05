// The iPhone Warning sheet's drag (kit/spec/SCREENS.md R30; D20). Pure: the
// Warning screen hands it the frame and the finger's travel and draws what
// comes back; it keeps no timer and reads no clock.
//
// R30: "On iPhone it rests at top 371 and can be dragged up to top 104;
// dragging it down past top 500 closes it." The three are tops in the iPhone
// reference frame, scaled by s like every position (D20: MOTION 8.4's 30% is
// the round form of 500).

import type { FrameLayout } from '../layout/layout';

/** The sheet's tops in the iPhone reference frame, px. MEASURED: the kit's own figures (R30). */
export const SHEET_TOPS = { rest: 371, raised: 104, close: 500 } as const;

/** A top of R30 in CSS px of this frame. */
export function sheetTop(frame: FrameLayout, of: keyof typeof SHEET_TOPS): number {
  return frame.y(SHEET_TOPS[of], 'top');
}

export interface SheetDrag {
  /** Where the sheet's top stands, CSS px of the frame: it follows the finger one for one and never rises above the raised top. */
  top: number;
  /** True while the top is past the closing line: let go here and the sheet closes. */
  closes: boolean;
}

/** The sheet while a finger drags it: `fromTop` is where its top stood when the finger came down, `downPx` how far the finger has gone down since (up is negative). */
export function sheetDrag(frame: FrameLayout, fromTop: number, downPx: number): SheetDrag {
  const top = Math.max(sheetTop(frame, 'raised'), fromTop + downPx);
  return { top, closes: top > sheetTop(frame, 'close') };
}

/** Where the sheet goes when the finger lifts with its top at `top`: closed past the closing line, else to the nearer of its two rests. */
export function sheetLetGo(frame: FrameLayout, top: number): 'closed' | 'rest' | 'raised' {
  if (top > sheetTop(frame, 'close')) return 'closed';
  const rest = sheetTop(frame, 'rest');
  const raised = sheetTop(frame, 'raised');
  return Math.abs(top - raised) < Math.abs(top - rest) ? 'raised' : 'rest';
}
