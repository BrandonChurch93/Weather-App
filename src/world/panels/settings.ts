// Named settings of the interface's glass panels as the canvas draws them (kit/03-METHOD.md part 15;
// kit/04-LOOK.md, Glass panels; kit/spec/SCREENS.md section 8). Lengths are CSS px of the layout's own reference
// frame (config.sizes); a frame of another width scales them with it. Light is in the units of the finished
// picture before its tone curve (the scene's light times the frame's exposure), so a panel's lift reads the same
// on the screen at every hour.

/** The part's name in parts/PARTS.json and in the registry. */
export const PANEL_PART = 'interface-panels';
/** The pass the panels are drawn in: over the finished scene, before the glow and the last pass. */
export const PANEL_PASS = 'over';

/** The soft copy of the scene a panel shows. */
export const SOFT = {
  /** The copies are a half, a quarter and an eighth of the frame's CSS size; the last is the one blurred and read. */
  levels: 3,
  /** The bell's width (its sigma), CSS px: the page's own fallback blurs by 18 px (src/ui/screens, Search's list). */
  sigmaPx: 18,
  /** Reads to each side of the middle in one pass of the bell. */
  reach: 4,
  /** The brightest a texel may be in a copy, in the scene's own light: one burning texel does not flood a panel. */
  ceiling: 64,
} as const;

/** How a glass panel looks in one state. Colours are red, green, blue. */
export interface PanelLook {
  /** The share of the soft scene kept under the tint. */
  keep: number;
  /** The blue grey lift over the whole panel. */
  tint: readonly [number, number, number];
  /** The sheen under the upper edge, added to the tint: its colour at the edge. */
  sheen: readonly [number, number, number];
  /** The way down, CSS px, over which the sheen falls to 1/e, and its shape: 1 falls evenly, 2 holds near the edge and then drops as a bell. */
  sheenFallPx: number;
  sheenShape: number;
  /** A fainter glow of the sheen's colour inside the whole rim: its share of the sheen at the very edge, and the way in, CSS px, it falls to 1/e over. */
  inner: number;
  innerFallPx: number;
  /** The lit rim: its brightness on the upper arc, and the share of that on the sides and the lower edge (over 1 where the lower line is the brighter). */
  rim: number;
  rimLeast: number;
  /** The share of the shadow (SHADOW.dark) this state lays: none under a panel that lies in another. */
  shadow: number;
  /**
   * The rim's bend, as shares of RIM.bendPx and RIM.reachPx: `bend` 1 reads the picture behind outward at the very
   * edge, as a rounded edge of glass shows it; a negative `bend` reads it from inside the panel's own outline, so
   * nothing bright that stands beside the panel shows through its edge; `reach` is how far inside the bend falls to none.
   */
  bend: number;
  reach: number;
}

/**
 * The looks, by the interface's state names (D24). MEASURED on the approved Desktop 01 Now (2816 x 1584, device px):
 * down the search field at x 2600 from its upper edge, 190, 193, 200 for two rows (the line), 119, 124, 138, then
 * 56, 63, 85 at 4 px, 43, 50, 74 at 16, 29, 38, 63 at 28, 20, 29, 56 from 44 to 56, 28, 40, 69 at 84 and a lower
 * line of 90, 98, 121; round its ends the line holds about 190 over the upper arc and about 80 to 90 on the sides
 * and the lower edge; inside its ends the body is 32, 42, 74 at 6 px and 24, 33, 65 at 34. The lit tab: a line of
 * 230, 231, 234 at its brightest row, 109, 116, 138 under it, 83, 93, 117 at 20 px, 60, 72, 103 at its foot, a lower
 * line of 119, 127, 150. The ground is about 2, 14, 37. The numbers below are fitted to those through the last
 * pass's curve on the build's own Desktop Now; hover and pressed are START numbers: a control is a small thing and
 * brightens only, no rise and no sink (MOTION 9.6, D24); under the pointer its rim brightens 15% (MOTION's start
 * number, the lead's ruling of Dec 5, 2026); the tint's lift and the pressed numbers are first numbers of this folder.
 * The ring of light of a press (MOTION 9.6) is `RING`, below.
 */
const REST: PanelLook = { keep: 0.9, tint: [0.0085, 0.0068, 0.0168], sheen: [0.025, 0.029, 0.04], sheenFallPx: 11.5, sheenShape: 2, inner: 0.3, innerFallPx: 11, rim: 0.76, rimLeast: 0.12, shadow: 1, bend: 1, reach: 1 };
export const LOOKS: Readonly<Record<string, PanelLook>> = {
  rest: REST,
  hover: { ...REST, tint: [REST.tint[0] * 1.5, REST.tint[1] * 1.5, REST.tint[2] * 1.5], rim: REST.rim * 1.15 },
  pressed: { ...REST, tint: [REST.tint[0] * 2.2, REST.tint[1] * 2.2, REST.tint[2] * 2.2], rim: REST.rim * 1.2 },
  // iPhone Search's field on the dimmed scene (the interface's `PHONE_SEARCH_STATE`; approved iPhone 15: dark glass
  // (36, 41, 64) under its upper rim to (20, 25, 50) at 0.45 of its height, a rim of (222, 222, 226) along the top and
  // (133, 136, 149) at the sides). START numbers: the scene kept a little under the ground's 0.58, a small blue lift, the rim of a control.
  // The rim (Dec 12, 2026, D728): the field in use on Desktop read (183, 188, 208) along its top against the approved
  // picture's (212, 212, 217), and (150, 155, 175) at its sides against (115, 118, 132): the top goes to the line's
  // ceiling and the least falls, so the upper arc is the lit one and the rest stands back.
  dark: { ...REST, keep: 0.5, tint: [0.011, 0.0103, 0.021], sheen: [0.0085, 0.0103, 0.0163], rim: 0.92, rimLeast: 0.24 },
  chosen: { keep: 0.9, tint: [0.04, 0.045, 0.088], sheen: [0.115, 0.119, 0.134], sheenFallPx: 12, sheenShape: 1, inner: 0, innerFallPx: 11, rim: 0.92, rimLeast: 0.25, shadow: 0, bend: 1, reach: 1 },
};
/**
 * The ring of light of a press (MOTION 9.6: "a ring of light spreads over the glass from the point touched, taking
 * 1 beat"). A FIRST FORM (Dec 11, 2026), start numbers: drawn on the pressed panel's own glass, inside its outline,
 * from the touch's `ringOfLight` and `atPx` (src/ui/frame/face.ts, `pressedPanels`); the whole glass takes
 * `LOOKS.pressed` beside it as before. `gain`: the light the ring adds as it leaves the point, in the units of the
 * looks above; it fades to nothing by the beat's end. `reach`: how far it has gone by then, as a share of the panel's
 * longer side. `wide`: the band's half width as a share of that reach, never under `leastPx` (CSS px of the
 * layout's reference frame). `colour`: its light, red, green, blue.
 */
export const RING = { gain: 0.25, reach: 1, wide: 0.08, leastPx: 6, colour: [0.8, 0.88, 1] } as const;
/** The look of a state this table does not name. */
export const LOOK_DEFAULT = 'rest';

/**
 * The quiet glass reads the picture behind from inside its own outline: 28 CSS px in at the very edge (RIM.bendPx
 * times this), falling to none 28 px inside (RIM.reachPx times that), so no point of it reads nearer its edge than
 * 21 px. MEASURED on Desktop 15 at frame 600, the list's foot over the under screen's humidity drop, device x 2426
 * to 2446: with the outward bend of a control the drop's blur stood in the foot as a glow of 71, 61, 83 at 2 CSS px
 * above the edge and 30, 34, 63 at 8, against 6, 20, 52 from 20 px in and the approved picture's flat 8, 20, 46.
 */
const QUIET_BEND = -4, QUIET_REACH = 28 / 9;

/**
 * Search's list and its lit row (kit/spec/SCREENS.md, screen 15) are quieter glass than a control, and the interface
 * names them by id with the states `rest` and `chosen`: these two looks stand for those ids. MEASURED on the approved
 * Desktop 15 Search (2816 x 1584, device px) at x 2444: the list's body is the dimmed ground itself, 5, 13, 38
 * against 5, 17, 41 beside it, under a line of 83, 87, 103 on its upper edge and 43, 53, 75 on its sides and foot,
 * with no sheen; the lit row is a flat plate of 26, 32, 53 from its upper edge to its foot, with no upper line and a
 * lower line of 42, 48, 67. The soft scene a panel reads is the scene before the dim, so `keep` carries the dim's
 * share (0.72) as well.
 */
export const LOOKS_BY_PANEL: Readonly<Record<string, PanelLook>> = {
  'search-list': { keep: 0.65, tint: [0.001, 0.0015, 0.004], sheen: [0, 0, 0], sheenFallPx: 11.5, sheenShape: 2, inner: 0, innerFallPx: 11, rim: 0.081, rimLeast: 0.45, shadow: 1, bend: QUIET_BEND, reach: QUIET_REACH },
  // The ground under Search's rows off Desktop and iPad (the world's builder's first form, Dec 11, 2026): the soft scene
  // alone, kept at the share approved iPhone 15 has of the build's own scene (MEASURED at 8 places: about 0.57), with
  // no lift, no line, no shadow and no bend; its edges stand outside the frame.
  'search-ground': { keep: 0.58, tint: [0, 0, 0], sheen: [0, 0, 0], sheenFallPx: 11.5, sheenShape: 2, inner: 0, innerFallPx: 11, rim: 0, rimLeast: 0, shadow: 0, bend: 0, reach: 1 },
  'search-row-lit': { keep: 0.65, tint: [0.0141, 0.0139, 0.0185], sheen: [0, 0, 0], sheenFallPx: 12, sheenShape: 1, inner: 0, innerFallPx: 11, rim: 0.02, rimLeast: 2, shadow: 0, bend: QUIET_BEND, reach: QUIET_REACH },
};

/** The rim: the lit line and the bend of the picture behind. */
export const RIM = {
  /** The lit line's width, CSS px, at any device scale. */
  linePx: 1,
  /** The picture behind is read this far outward at the very edge, CSS px, falling to none `reachPx` inside it. */
  bendPx: 7,
  reachPx: 9,
  /** How far the rim's facing leans to the eye: 0 lies in the frame's plane, 1 looks at the camera. */
  toEye: 0.35,
  /** The share of the light's own colour in the line; the rest is white. */
  ownColour: 0.1,
  /** The colour of the line off the upper arc, where it is faint and the glass's own blue grey shows in it. MEASURED on the approved field's sides and lower edge: about 80, 87, 112 and 90, 98, 121. */
  faint: [0.86, 0.95, 1.22],
  /** The upper arc: the line is at its least where the rim faces up by less than `arcFrom` (0 a side, 1 the upper edge) and whole from `arcTo`. MEASURED on the approved field's ends: whole at 30 degrees over the side, least at 15. */
  arcFrom: 0.26,
  arcTo: 0.5,
  /** How much of the line's brightness follows the light along the rim (0: none, 1: wholly light() on that facing against the upper edge's). START. */
  byLight: 0.25,
  /** The line is never brighter than this, under the glow's threshold (config look.bloom.threshold), so it throws no glow of its own. */
  ceiling: 0.92,
} as const;

/** The soft shadow a panel lays on the scene under it. */
export const SHADOW = {
  /** Dropped this far down, CSS px. */
  dropPx: 6,
  /** Its softness, CSS px: the way out over which it falls to nothing. */
  softPx: 14,
  /** The share of the scene's light it takes at the panel's edge. */
  dark: 0.13,
} as const;

/**
 * THE GLASS HOLDS A BRIGHT GROUND DOWN (kit/spec/SCREENS.md 8, Legibility over any sky; built Dec 12, 2026). A panel
 * keeps a share of the soft scene behind it, so over a pale sky the glass was as pale as the sky and the white type on
 * it did not read: under Fog the search field's glass stood at 0.359 on a sky of 0.353 and its hint read 2.12 to 1
 * (MEASURED Dec 12, 2026, CAPTURE, Desktop 1408 and iPad 1194, ratio 1; the type's seat MEASURED the same), where the
 * sky's own shade gives Fog nothing. The scene kept under a panel, as light after the exposure and before the tone
 * curve, is as it comes up to `from`, bends there and never passes `most`: with the look's own tint over it the glass
 * then stands near 0.18 on the screen, white's row of the one table (src/ui/frame/ink.ts). MEASURED on the raw view
 * (same day, same road): a body of 0.171 reads 0.183 on the screen. No scene whose kept light is under `from` is
 * touched: at night, at dusk and under a blue sky the glass is what it was.
 */
export const HOLD = { from: 0.09, most: 0.15 } as const;
/**
 * LOOK ONLY (kit/FAULTS.md row 165; the lead's D3413 of Dec 17, 2026). THE SWITCH'S LIT FILL GIVES WAY ON A BRIGHT GROUND. The lit
 * look adds its tint and its sheen over the kept scene, so under Hot at 9:00 AM the fill behind the lit word stood at 0.224 on the
 * screen and white read 3.84 to 1 on it (MEASURED on kept stills of main c09a6d0a3, CAPTURE, Desktop 1408 and iPad 1194, scale 1).
 * The light a look adds is cut where the kept scene and it would pass `LIT_MOST`, as light after the exposure and before the tone
 * curve: 0.171 reads 0.183 on the screen (HOLD's note, above); 0.165 is that less a margin, RECKONED, not fitted. The lit line is
 * laid after the body and is not cut. A panel that is not the switch's lit fill is handed `NO_MOST` and is what it was.
 */
export const LIT_MOST = 0.165, NO_MOST = 9;
/** The shader's own line (shaders.ts, PANEL_FRAG), for a test: the kept light `x` as the glass shows it. */
export function holdOf(x: number): number {
  return x > HOLD.from ? HOLD.from + (HOLD.most - HOLD.from) * (1 - Math.exp((HOLD.from - x) / (HOLD.most - HOLD.from))) : x;
}
