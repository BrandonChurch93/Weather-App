// TONIGHT'S HOURS STAND WHOLE IN THE WINDOW (LAB, Dec 14, 2026; the lead's order of 11:59 AM MT on the screens seat's find).
// The iPhone layout's scale is held at 1.00 and over (kit/spec/SCREENS.md R03, line 48), so on a window narrower than the pictures'
// (the layout goes down to 320 px) the fitted picture is cut by both side edges: the tube is made to be cut there (MOTION 12.6), an
// hour's sculpture is not. MEASURED on main f21aa1e8a at 320 x 640: the last hour's sun cut by the right edge, the first hour's cloud
// by the left. The outer sculptures move in along the tube by the least that keeps them whole and the hours between close up with
// them in one pitch (./index.ts; D1821 (2)); the tube and every frame as wide as the pictures stay as they were, to the bit. Pure: the stage (./index.ts) reads it.

/**
 * `seenShare`: the share of an hour sculpture's box its drawn body takes across at the most. MEASURED on main f21aa1e8a, iPhone
 * 393 x 852 at 3 to 1: the sun with its rays 51 px of a box 70.8 px wide (the cloud 45.7 px, the stars under that).
 * `edgePx`: the least room a sculpture keeps from the window's side, px of the frame; the same room the page keeps for an hour's
 * words (src/ui/screens/tonight.tsx on the screens seat's lab, 4 px), so the words and the sculpture of an outer hour end together.
 */
export const HOUR_IN_WINDOW = { seenShare: 0.72, edgePx: 4 } as const;

/**
 * How far an hour's sculpture moves in from its column so its drawn body stands whole in the window with the edge's room, px of
 * the frame; 0 where it has its room. `at`: its centre's column in the frame; `wide`: its box's width in the frame; `frameWide`:
 * the window's width. A window narrower than one sculpture and its room keeps the sculpture on its middle.
 */
export function hourIn(at: number, wide: number, frameWide: number): number {
  const half = (wide * HOUR_IN_WINDOW.seenShare) / 2 + HOUR_IN_WINDOW.edgePx;
  if (2 * half > frameWide) return frameWide / 2 - at;
  return Math.max(half - at, 0) + Math.min(frameWide - half - at, 0);
}
