// The iPhone Warning sheet's drag (kit/spec/SCREENS.md R30; D20). Pure: the
// Warning screen hands it the frame and the finger's travel and draws what
// comes back; it keeps no timer and reads no clock.
//
// R30: "On iPhone it rests at top 371 and can be dragged up to top 104;
// dragging it down past top 500 closes it." The three are tops in the iPhone
// reference frame, scaled by s like every position (D20: MOTION 8.4's 30% is
// the round form of 500).

import type { Address } from '../../app/address';
import { settle, type MoveNow } from '../../motion';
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

// THE SHEET ARRIVES (kit/spec/MOTION.md 8.4; built Dec 11, 2026). "Arrives: In 2 beats, fast at first and slow to stop:
// from the left edge on desktop and iPad, from the bottom on iPhone. ... The sheet's text fades up over the second
// beat. Leaves: ... the reverse of arriving." The move carries a traveller of that name and word (src/motion/moves.ts,
// `warning-sheet`, `settle`), and until this day no file read it for the sheet's place: the page turned from Storm's
// side to the Warning's at the move's half (D120), so for the first beat nothing changed, then Storm's heading, its
// facts and the tab pill were gone in one frame, and the sheet faded up where it rests (MEASURED Dec 11, 2026,
// CAPTURE, iPhone 393, eighth beats: 6.6% of the frame in one step, its neighbours 0.3%). A first form: the sheet is
// drawn through the whole move, on whichever side the page stands, and travels by the traveller's own place; what only
// Storm's side has goes over the first beat (SCREENS R05) and comes back over the second when the sheet leaves.

/** The Warning screen's part that is the sheet (src/ui/screens/warning.tsx). */
export const SHEET_PART = 'own:sheet';
/** The move's traveller that carries the sheet (src/motion/moves.ts). */
export const SHEET_TRAVELLER = 'warning-sheet';
/** How far past its own box the sheet's shadow reaches, CSS px (group3/sheet.tsx: 0 24px 60px): off the frame the sheet stands that much further, so no shadow lies on the frame's edge. */
export const SHEET_SHADOW_REACH = 84;

export interface SheetMove {
  /** The move's two ends. */
  warning: Readonly<Address>;
  storm: Readonly<Address>;
  /** How much of its way the sheet has come: 0 off the frame, 1 at its rest. */
  way: number;
  /** How much of what only Storm's side has is there: 1 to 0 over the first beat as the sheet arrives, 0 to 1 over the second as it leaves. */
  goes: number;
  /** True where the sheet leaves (Warning to Storm). */
  leaves: boolean;
}

// WHERE THE FINGER LEFT IT (8.4, Leaves: "On iPhone the sheet also follows a downward drag one for one; let go past
// 30% of its height it leaves"). The sheet that leaves is drawn anew over Storm's side, so the place a finger left it
// (or its raised place, R30) is kept here between the two: the sheet writes it as it is drawn, the one drawn anew
// begins there, and its way off the frame is measured from there. Never written in a capture, where nothing is dragged.
let held = 0;
/** The sheet says where it stands: px below its resting top, under 0 raised. */
export function holdSheet(px: number): void {
  held = Number.isFinite(px) ? px : 0;
}
/** Where the sheet last stood, px below its resting top. */
export function sheetHeld(): number {
  return held;
}
/** Where a sheet in this move begins: where it last stood if it leaves, its rest if it arrives. */
export function sheetHeldIn(sheet: Pick<SheetMove, 'leaves'> | null): number {
  return sheet !== null && sheet.leaves ? held : 0;
}

/**
 * The sheet's move at this instant, or null: no move, one over or not begun, the reduced fade (8.4: "The sheet
 * arrives and leaves by a 1-beat fade"), or a move that carries no sheet. Leaving is arriving run the other way:
 * the way at share s is the arrival's at 1 - s (the runtime's own `forward` state where it hands one).
 */
export function sheetMove(move: MoveNow | null | undefined): SheetMove | null {
  if (!move || move.state.done || !move.state.running || move.move.name === 'reduced-fade') return null;
  if (!move.move.travels.some((one) => one.name === SHEET_TRAVELLER)) return null;
  const arrives = move.to.route === 'warning' && move.from.route === 'storm';
  if (!arrives && !(move.from.route === 'warning' && move.to.route === 'storm')) return null;
  const share = Math.min(1, Math.max(0, move.state.share));
  const placeOf = (state: MoveNow['state'] | null): number | null => state?.travels.find((one) => one.name === SHEET_TRAVELLER)?.place ?? null;
  // Fast at first and slow to stop, by the traveller's own word; where no arrival's state is handed, the same word by the share.
  // LET GO LOW (Dec 12, 2026). A sheet a finger dragged down and let go was run the same way as one closed where it
  // rests: the arrival backwards, a quarter of its way in the first beat. Under the finger it had been going down as
  // fast as the hand; let go, it all but stopped for a beat and then fell (MEASURED Dec 11, 2026, LIVE WINDOW, iPhone
  // 393). A first form: let go below its rest it goes on down fast at first and slow to stop, the traveller's own word
  // run forward, three quarters of what is left in the first beat. Never in a capture, where nothing is held.
  const letGo = !arrives && held > 0;
  const way = arrives ? placeOf(move.state) ?? settle(share) : letGo ? 1 - settle(share) : placeOf(move.state.forward) ?? settle(1 - share);
  return {
    warning: arrives ? move.to : move.from,
    storm: arrives ? move.from : move.to,
    way: Math.min(1, Math.max(0, way)),
    goes: arrives ? Math.max(0, 1 - 2 * share) : Math.max(0, 2 * share - 1),
    leaves: !arrives,
  };
}

/**
 * True where the sheet is a panel at the frame's left that comes from the left edge: Desktop, iPad, and Short, which
 * "uses the iPad panel" (kit/spec/SCREENS.md, the Short layout). Elsewhere it is a phone's sheet and comes from the foot.
 */
export function sheetFromLeft(layout: FrameLayout['layout']): boolean {
  return layout === 'desktop' || layout === 'ipad' || layout === 'short';
}

/**
 * The Short layout's panel, CSS px of the frame: at the margin, under the top row of controls, to the margin over the
 * foot; `share` of the frame wide and never narrower than the facts' two columns need nor wider than iPad's panel, so
 * that the storm at the right stays in sight (a first form, Dec 12, 2026; before it the sheet covered the whole frame
 * under the controls and rose from the foot: MEASURED on stills, CAPTURE, 852 x 393 and 704 x 396).
 */
export const SHORT_PANEL = { top: 60, share: 0.42, least: 320, most: 430 } as const;
export function shortPanel(frame: Pick<FrameLayout, 'W' | 'H' | 'margin' | 'foot'>): { x: number; y: number; width: number; height: number } {
  const width = Math.min(SHORT_PANEL.most, Math.max(SHORT_PANEL.least, Math.round(frame.W * SHORT_PANEL.share)), Math.max(0, frame.W - 2 * frame.margin));
  return { x: frame.margin, y: SHORT_PANEL.top, width, height: Math.max(0, frame.H - SHORT_PANEL.top - frame.foot) };
}

/**
 * How far from where it stands the sheet is carried, CSS px, with `way` of its way come: down on a phone, where it
 * comes from the frame's foot; left on Desktop and iPad, where it comes from the left edge. `box` is the sheet's box
 * at rest, CSS px of the frame; `heldPx` is how far below that rest a phone's sheet already stands (a finger left it
 * there). At way 0 the box and its shadow are off the frame; at 1 it is where it stands.
 */
export function sheetShift(frame: Pick<FrameLayout, 'layout' | 'H'>, box: { x: number; y: number; width: number; height: number }, way: number, heldPx = 0): { x: number; y: number } {
  const left = 1 - Math.min(1, Math.max(0, way));
  if (sheetFromLeft(frame.layout)) return { x: 0 - left * (box.x + box.width + SHEET_SHADOW_REACH), y: 0 };
  return { x: 0, y: left * (Math.max(0, frame.H - box.y - heldPx) + SHEET_SHADOW_REACH) };
}

/** How far from its rest the sheet is seen: the carry of `sheetShift`, and on a phone where it already stood. */
export function sheetPlace(frame: Pick<FrameLayout, 'layout' | 'H'>, box: { x: number; y: number; width: number; height: number }, way: number, heldPx = 0): { x: number; y: number } {
  const carried = sheetShift(frame, box, way, heldPx);
  return sheetFromLeft(frame.layout) ? carried : { x: carried.x, y: carried.y + heldPx };
}
