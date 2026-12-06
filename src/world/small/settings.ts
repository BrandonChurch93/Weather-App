// Named settings of the small things: the icon boxes of the interface (`WorldFrame.icons`) and the hour sculptures of
// the hour ring (part `hour-ring`). Sources: kit/spec/MOTION.md 4.1, 4.2, 4.4, 4.5 and 5; kit/spec/SCREENS.md 4;
// the cut-free pictures in references/approved/icons/free/. Shares are of the icon's own square (its span).

// No look round has judged these shapes yet; that is a score, not a stand-in (the lead's D235: a stand-in is an unlit
// placeholder or a code path standing for a seam not made), so no flag says it. The flags below name code paths.
// Struck Dec 5, 2026: the bead of glass that stood for a light inside a body (every gleam, sliding light and swelling
// core is now a light of the glass's own, `GLEAM`), and a draw a piece on the hour ring (every hour sculpture is 2 draws
// or fewer, METHOD part 15's figure for Medium; tests/small-shapes.test.ts holds it).
// Struck Dec 5, 2026: the reduced-motion constant. The frame's own word (`WorldFrame.reducedMotion`, the stage's) is read:
// with it the NOW point swells once per loop and every icon keeps its reduced form (`REDUCED`; MOTION 7.1, 4.4, 4.5).
/**
 * STAND-IN, flagged, the icon boxes only (part `icon-boxes`, unit `icons`; the lead's ruling of Dec 5, 2026, 1:24 PM MT):
 * METHOD part 15 gives a small thing 1 draw. At 1 draw: I01, I06, I07, `clear-night`, `wind`, I25, `drop`. Over it, at 2
 * draws: I03 (sun and cloud), I09 (moon and cloud), I12 (cloud and drops), I17 (cloud and bolt), I27 (cloud and bars),
 * `gauge` (dial and needle), `sunset` and `sunrise` (frame with arrow, and dome). Their pieces are two bodies of different glass (two
 * milk bodies, or a fire); one draw needs one shared body look, a fit against the pictures (Phase 4, unit `icons`).
 */
export const STAND_IN_ICON_BOX_DRAWS = true;
/**
 * STAND-IN, flagged (part `icon-codes-not-made`, unit `icons`; the lead's order of Dec 6, 2026, 12:44 AM MT): an hour
 * whose icon code this folder does not make showed nothing, in the hours' list and on the hour ring (sunny by day gave
 * six suns and gaps; fog's, the blizzard's and a cloudy night's lists stood empty). The kit's rule is that a thing not
 * yet built shows a named stand-in, never nothing. So every icon code (`ICON_CODE`: I01 to I39, the codes of
 * src/data/codes.ts) that is not in `DRAWN_CODES` draws ONE body, the same for all of them: a plain bead of this
 * folder's pale glass (`NOT_MADE`), still, with no light of its own, in one draw. It says nothing of the weather; each
 * drawer's info() lists the codes it stood for (`standIns`). Struck code by code as each is made.
 */
export const STAND_IN_CODES_NOT_MADE = true;
/** What an icon code looks like (kit/spec/SCREENS.md: icons are named by icon code, I01 to I39, glyphs by a name). */
export const ICON_CODE = /^I\d\d$/;
/** The stand-in bead: its radius as a share of the span, and its faces round and up. */
export const NOT_MADE = { radius: 0.28, round: 16, up: 8 } as const;
/** The reduced forms of MOTION 4.4, 4.5 and 7.1 (M10), where the tables give a number: the bars slide half the distance, the moon's gleam is half as bright, the ribbons' light makes 1 pass a loop, and the still needle's tip and the still half sun show a light once per loop. */
export const REDUCED = { barsShare: 0.5, gleamShare: 0.5, ribbonPasses: 1, tip: { amount: 0.8, radius: 0.03 }, dome: { amount: 0.5, radius: 0.12 } } as const;

/** The part names this folder registers. `icon-boxes` has no staged object: it draws `WorldFrame.icons`. */
export const ICON_BOX_PART = 'icon-boxes';
export const RING_PART_NAME = 'hour-ring';

/** How far in front of the camera an icon box stands, metres: nearer than every staged thing, so the interface's icons lie over the scene. */
export const BOX_DISTANCE_M = 1;
/** The share of its box a thing's span takes. MEASURED on the approved Desktop 01 Now: the list's crescent is 22 to 24 CSS px high in its 30 px box where Free clear-night fills 0.86 of its square; the `wind` glyph is 26.6 px wide in its 30 px box. */
export const BOX_FILL = { icon: 0.85, glyph: 0.95 } as const;
/** Law M9: at this width or less a thing is small; nothing finer than `finestPx` moves. CSS px. */
export const SMALL_PX = 48;
export const FINEST_PX = 1.5;
/** A thing that is kept from frame to frame (a recipe, a dress) is made with its width in px stepped to this, and the stepped width stands in its key: what is kept is then the same whatever frame made it first. MEASURED: without it frame 500 after frame 0 differed from frame 500 fresh by one pixel on iPhone (a ring glyph 32.17717 px wide at frame 0, 32.17598 at 500). CSS px. */
export const KEPT_PX_STEP = 0.5;
/** MOTION 5: a glyph's moving part travels no more than this share of its width. */
export const GLYPH_TRAVEL_MOST = 0.08;
/** MOTION 4.2: the square stands for 0.80 m; a thing falls 0.23 m under the cloud and fades over the last fifth. */
export const FALL_SHARE = 0.23 / 0.8;

/** The view asked for with `diag=small-lab` in capture: the drawer gives itself the ten boxes of Desktop Now, for a lab still. */
export const LAB_VIEW = 'small-lab';
/** The view asked for with `diag=small-off` in capture: both drawers of this folder draw nothing, for measuring what they add to a frame. */
export const OFF_VIEW = 'small-off';
/** MEASURED on the approved Desktop 01 Now at 2 px to a CSS px, with SCREENS 4 (hours list: icon 30 px at x 1120, rows 36 px apart, first row's middle at y 167; readings two by two at x 1058 and 1208, y 394 and 460, a 30 px glyph each). */
/** The ids and places are those the screens' builder gives (its mail of Dec 5, 2026, 7:16 AM MT, by D133): `hour:<k>:icon` at x 1120, y 153 + 36 i, and `reading:<name>:glyph` at (1058 or 1208, 395 or 461), each box 30 px. */
export const LAB_BOXES: readonly { id: string; code: string; x: number; y: number; size: number }[] = [
  { id: 'hour:1:icon', code: 'I12', x: 1120, y: 153, size: 30 },
  { id: 'hour:2:icon', code: 'I09', x: 1120, y: 189, size: 30 },
  { id: 'hour:3:icon', code: 'I06', x: 1120, y: 225, size: 30 },
  { id: 'hour:4:icon', code: 'I06', x: 1120, y: 261, size: 30 },
  { id: 'hour:5:icon', code: 'I07', x: 1120, y: 297, size: 30 },
  { id: 'hour:6:icon', code: 'I07', x: 1120, y: 333, size: 30 },
  { id: 'reading:wind:glyph', code: 'wind', x: 1058, y: 395, size: 30 },
  { id: 'reading:humidity:glyph', code: 'drop', x: 1208, y: 395, size: 30 },
  { id: 'reading:pressure:glyph', code: 'gauge', x: 1058, y: 461, size: 30 },
  { id: 'reading:sun:glyph', code: 'sunset', x: 1208, y: 461, size: 30 },
];

/** The codes and glyph names this piece draws. Any other is left undrawn and named in the readout. */
/** The state the screens' builder gives Moon's glyph (its mail of Dec 5, 2026, 7:16 AM MT): the thing is drawn as in a mirror. */
export const MIRRORED = 'mirrored';
export const DRAWN_CODES = ['I01', 'I03', 'I06', 'I07', 'I09', 'I12', 'I17', 'I27', 'wind', 'I25', 'drop', 'gauge', 'sunset', 'sunrise', 'clear-night'] as const;

/** At the small scale a falling drop is the family's plain tear (`dropMesh`): its height as a share of the span (MEASURED by eye on Desktop 01's 8 PM icon: about 6 px of 26). */
export const TEAR = {
  height: 0.31,
  /** MOTION 4.4 `drops` at the small size: `Drops fall and fade. No bead, no ring.` So a lane's drop does not hang as the family's does at platform size: it comes in over the first `appear` of its cycle just under the cloud (`gap` of the span under its foot) and falls for the rest. The three lanes let go `apart` of a cycle after one another, so the three stand at three heights as the picture's do and no more than one is ever fading or coming in. */
  appear: 0.1, apart: 1 / 3, gap: 0,
  /** The list's drops' own pale glass (Dec 6, 2026, 12:20 AM MT order: flat pink where the picture's are glass): a thin grey mass, so the glass's own line draws the drop's outline round a darker inside (`rim`, `rimThin`, and `tint` for the line's blue, the glass's `rimTint`), and `height` 0.27 to 0.31 (the picture's drop stands about 7 by 10.5 device px, ours stood 5 by 9). MEASURED as `LIST_CLOUD` is (box 2245, 343 to 2290, 362), mean, count, spread, 95th percentile: the picture (96, 101, 117), 201, 37.4, 180; tree 31 (175, 163, 175), 149, 44.3, 206; this (94, 93, 115), 195, 30.5, 172. The outline is stepped at this size and there is no bright point inside. */
  frost: { massTimes: 3, depthAcross: 1.2, bright: 0.4, cover: 0.2, sun: 0.8, fill: [10, 7, 0], rim: 17, rimThin: 1, tint: [0.88, 0.95, 0.7] },
  /** Second look (Dec 5, 2026, 10:40 PM MT): on iPad 01 the 8 PM cloud's drops are filled pale bodies; at the ring's larger size the family's drop came a clear outline. There the drops take this folder's frost, as a body this share of the icon across. A starting number. */
  ringAcross: 0.07,
} as const;
/** The clear small solid: what the one glass is told (the small bodies' glass, D80). */
/** Over how many pixels at its outline a body of this folder fades into what is behind it (piece 6, D174 item 2). The family's 1.5 is fitted to bodies of 96 px; on a 30 px body with coarse faces the fade's measure (the face's turn to the eye) reaches the outline unevenly, so this folder's bodies fade over more. Piece 9 (D206 item 1), MEASURED Dec 5, 2026, 11:00 AM MT: the picture's 8 PM cloud goes from 10% to 90% of its contrast in 1.65 px; with 3 px and the rim's line at 10 ours was 1.32 px and stepped (the line, several times white, clips where the fade has left a few percent of the body); with the line lowered and 2.25 px it is 1.46 px. */
export const EDGE_PX = 2.25;
/** The same for this folder's thin bodies (the wind's ribbons, the gauge's arc, the sunset's frame and arrow): a body 2 or 3 px wide is all outline, and a wider fade takes its rim. */
export const THIN_EDGE_PX = 1;
/** The pale bodies' own fill (D185 item 1; the glass's `milk.fill`: shares of the zenith's, the horizon's and the sea's light of light()). The vapour's own fill is nearly all zenith, which is blue at dusk, and the sun is orange; the horizon's light is the near-neutral one (at the showcase moment about 0.27, 0.22, 0.30 against the zenith's 0.01, 0.016, 0.049), so a silver body is lit mostly by it. `cloud`: with a little zenith for the list cloud's cooler silver. Starting numbers. */
/** `tube`, `star` and `sparkle` are piece 8's (D194): the ring's tube took the zenith's blue with a little of the horizon (60, 3, 0) until the first look (fault 68), and is now lit mostly by the horizon as the silver bodies are; the list's star and the ring's sparkle are fitted to the means of the pictures' stars (Desktop 01: 120, 127, 141; iPad 01: 127, 131, 148; iPhone 01: 165, 160, 175). */
export const SILVER = { cloud: [8, 20, 0], listCloud: [85, 0, 0], thin: [0, 13, 0], moon: [0, 6, 0], tube: [85, 3, 0], core: [26, 22, 0], star: [24, 20, 0], sparkle: [0, 6, 0], gem: [20, 8, 0] } as const;
/** The Moon page's title glyph (the mirrored `clear-night`, Desktop 08 Moon). MEASURED Dec 5, 2026, 10:55 AM MT on the picture: its ink is 24 by 34 device px, mean (112, 118, 127), a silver white, 99 to 129 across where its box (`src/ui`'s, 40 px) runs 100 to 140, 15 px clear of the "M"; the list's moon of the same box came 28 by 36 at the box's right, 2 px from the "M". So it is drawn at the share `share` of its box, moved left inside the box by the share `left` of it, with the stars' silver fill, this share of the sun and this cover (a clear glass, not a pearl). */
/**
 * How an arriving or leaving small thing is drawn (MOTION 9.1 `form`, `unform`; 9.2 the fade): the grades the frame hands
 * (glass, vapour, opacity) in `levels` steps, since a dress takes its look when it is made. `clouded`: the body of vapour
 * that stands through a thing whose glass is all clouded over (the pale frost's look, a mass `massTimes` the thing's
 * width). `thinSpans`: how far in from its outline, in widths of the thing, a body half here is mixed into what is behind it.
 */
export const ARRIVAL = { levels: 8, clouded: { massTimes: 3, depthAcross: 1.2, bright: 0.68, cover: 0.9, sun: 3, fill: SILVER.thin }, thinSpans: 0.5 } as const;
/**
 * A small thing's own light against the hour (./ownlight.ts): `fitSunDeg` the sun's height of the picture its light was
 * fit on (MEASURED Dec 5, 2026: 7.54 degrees at the app's default Now, the instant of Desktop 01 Now), `levels` the
 * steps it is drawn in under that height.
 */
/** `codes` (the lead's order of Dec 6, 2026, 2:46 AM MT: on Clear Night at 11 PM the hour ring's five suns burned white with a wide orange glow): every code that holds a fire, the whole suns with the half ones; tests/small-ownlight.test.ts holds the list to the makes. */
export const OWN_LIGHT = { fitSunDeg: 7.5, levels: 32, codes: ['I01', 'I03', 'sunset', 'sunrise'] } as const;
export const TITLE_GLYPH = { share: 0.9, left: 0.3 } as const;
/** The small things' lit rim all round (D215 items 1 and 2). The glass's own lines stand only on the side that looks to the sun or the sky, and at the outline, where the dress's fade ends; the picture's small glass has a pale rim all round and a clear, darker middle. So the rim is the body's own milk: small soft masses standing in a row just inside the outline, each lit from its own middle (so evenly, whatever side the sun stands on), and none in the middle. `inset`: how far inside the outline the row stands; `mass`: a mass's soft radius; on the moon both are shares of the crescent's half width at its middle and `outer`, `inner` count the masses along the two outlines; on a body read from its mesh (`bins` masses round it) they are shares of its width. The cloud is a filled body instead (D232: a dark middle read as a face): `body` sets its masses in an even field `step` of the width apart, none nearer the outline than `inset`, lit evenly (`sunEven`) and the brighter where the body is thin (`thinBright`), so the middle is pale and the rim brighter; `lean` is the direction the masses grow smaller toward and by how much across the width (paler upper left, a soft darker band low). */
export const RIM_LIGHT = {
  moon: { inset: 0.72, mass: 0.2, outer: 72, inner: 54, depthAcross: 1, bright: 0.3, cover: 0.9, sun: 6, fill: [4, 16, 0], blur: 0.3, rim: 0.3, rimThin: 1 },
  /** Fault 82 (Dec 5, 2026, 11:08 PM MT), a moon in an icon box: the picture's list moon is a full crescent of dark glass with a lit rim, its pale pixels' mean (101, 100, 113) where ours stood (125, 115, 127), a thin pale hoop. With the fuller shape (`MOON_SHAPES.box`) the rim's masses are smaller and nearer the outline (`mass` 0.2 to 0.11 of the half width, `inset` 0.72 to 0.82), so the middle stays dark, and carry a little less light. */
  /** Dec 6, 2026, 12:20 AM MT order (lines where the picture's are thick clear crescents with the bright rim on the left): the lit rim stands on the outer outline only (`inner` 54 to 0; the inner outline keeps the glass's own thin line, `rim` 0.3 to 2), wider and brighter and less orange (`mass` 0.11 to 0.13, `bright` 0.26 to 0.6, `sun` 6 to 5, the fill 4, 16 to 4, 12), on a fuller shape (`MOON_SHAPES.box`). By eye on Desktop 01's hours column at 1.7 and 2 times beside the picture, three rounds of stills. */
  /** Dec 6, 2026, 1:31 AM MT order, item 2 (ours fell from a cream band a third of the body's width to navy; the picture's is one glass with a hair of warm light on its edge): the masses are half the size and nearer the outline (`mass` 0.13 to 0.07, `inset` 0.8 to 0.9, 90 of them so they stand a line and no beads), so the outer line is about one device px; the inner outline has its row again (`inner` 0 to 60), `innerTimes` 1.5 the size (the picture's inner line is the wider and brighter); a little less light and less of the sun's orange (`bright` 0.6 to 0.45, `sun` 5 to 3.5), the glass's own sky line lower (`rim` 2 to 0.6). MEASURED on Desktop 01, frame 600, numpy, the moon of 10 PM, pixels more than 25 over the ground (count; mean): the picture 663; 110, 104, 116; before 770; 112, 104, 122; this 614; 122, 108, 119. More than 80 over: the picture 277; 163, 148, 148; before 317; 188, 168, 170; this 329; 170, 147, 148. The yellow patch on its left at frame 600 is the gleam of MOTION 4.4 (`GLEAM.moon`), which the cream band hid. */
  /** Dec 6, 2026, 10:10 AM MT (the list's moons): the lit lines a little finer (`mass` 0.07 to 0.06 of the half thickness). MEASURED, Desktop 01 Now, row 480, the outer line: the picture 68, 157, 114, 70; before 70, 216, 170, 116, 69; now 105, 198, 145, 98, 52. At 0.035 the lines stood nearer the picture's by that row (103, 186, 139, 98, 52 and an inner line two px wide) and the whole moon too dark at the list's own size: its pixels over the ground by 80 counted 237 at a mean of 142, 127, 131 where the picture's count 274 at 163, 148, 148; at 0.06 they count 343 at 154, 137, 141 (before, 324 at 167, 148, 152). */
  list: { inset: 0.9, mass: 0.06, outer: 90, inner: 60, innerTimes: 1.5, depthAcross: 1, bright: 0.45, cover: 0.9, sun: 3.5, fill: [4, 12, 0], blur: 0.3, rim: 0.6, rimThin: 1 },
  title: { inset: 0.6, mass: 0.34, outer: 48, inner: 36, depthAcross: 1.1, bright: 0.17, cover: 0.9, sun: 1.5, fill: [6, 17, 0], blur: 0.3, rim: 0.3, rimThin: 1 },
  /** First look (10:02 PM MT): cream, not the horizon's pink (fill 16 to 8, sun 6 to 8), with a bright line (rim 0.3 to 2). By eye on iPad 01 beside the picture. */
  /** The moon as a glass body (the lead's order, Dec 5, 2026, 11:33 PM MT; by eye on iPad 01's 10 PM moon at 4 times beside the picture, three rounds of stills): the picture's is a full cream body (MEASURED on iPad 01 across its middle: 210, 195, 188) inside a bright thin rim with a darker line between. So the masses lie on the crescent's middle line and end short of the outline (`inset` 0.7 to 0, `mass` 0.3 to 0.45, denser: `depthAcross` 1.1 to 6), the glass's own bright line is strong and thin (`rim` 2 to 40, `rimThin` 1 to 0.5), the body is whiter (the zenith's fill 1 to 3, `sun` 8 to 5) and the side turned from the sun of light() is shaded a little (`facet` 0.25). */
  /** The lead's order of Dec 6, 2026, 12:20 AM MT (the moon too white and blue with a halo; a dark line inside the rim). MEASURED on iPad 01 Now, frame 600, the 10 PM moon, numpy: the mean of the pixels with r + g + b over 450 in a 140 px box (the picture's at 940, 330; ours at 925, 340): the picture (200, 183, 177), the last head (191, 178, 187), this (199, 178, 173). The glass's own line was the blue white and its bloom the halo (`rim` 40 to 5); the body takes more of the sun and less of the zenith (`sun` 5 to 6.5, the fill 3, 8 to 1.8, 7.5; `bright` 0.3 to 0.38); the masses are smaller and denser (`mass` 0.45 to 0.28, `depthAcross` 6 to 14), so the body ends short of the outline and a darker line of clear glass stands inside the rim. Two rounds of four stills. */
  /** The ring's moons, after the list's (the lead's order of Dec 6, 2026, 2:22 AM MT), by eye and by cut on iPad 01's 11 PM moon at 4 times beside the picture, six rounds of stills: the picture's is a full silver cream crescent, thickest at its back, where ours was slim, thickest low, and peach. The shape is `MOON_SHAPES.ringMedium`; the body takes less of the sun and more of the zenith (`sun` 6.5 to 4, the fill 1.8, 7.5 to 7, 6, `bright` 0.38 to 0.47) and its bright line is cream (`rim` 5 to 7, `tint`, the glass's `rimTint`). MEASURED, numpy and scipy, the largest bright body (r + g + b over 420, opened by 5 px) in a 110 px box: the picture 2313 px, 71 by 85, 29 px across at mid height, mean 203, 183, 173; before 2048 px, 77 by 83, 16 px, 206, 178, 164; now 2591 px, 74 by 84, 22 px, 198, 172, 163. The lead's ruling of 3:00 AM MT (silver, not peach, and the horn tips fine): less of the sun again (`sun` 4 to 2.5, the fill 7, 6 to 10, 5, `bright` 0.47 to 0.56) and finer horns (`MOON_SHAPES.ringMedium.sharp`). Smooth where the picture's is grained, no dark line inside the rim. */
  /** The lead's order of Dec 6, 2026, 4:06 AM MT (the ring moons' horns blunter than the picture's). MEASURED by one tool on the picture and ours (iPad 01 Now, frame 600, front view, numpy and scipy over the PNG: the largest pale body, r + g + b over 420, opened by 3 px, of the 11 PM moon; a circle through its hull; its thickness along the ray from that circle's middle every 10 degrees). The picture is two discs' crescent: outer radius 42.5 px, 30 px thick at its back, falling evenly to points at 118 and 113 degrees from its middle (5 px at 110), its horns' line 33 degrees from upright and 75 px long. Ours at `8bd42ccb` was one width swept along a circle: 20 to 24 px thick from 80 degrees one side to 90 the other, then cut off inside 30 degrees (the blunt horns), 25 degrees from upright, 65 px. So the shape is `MOON_SHAPES.ringMedium.lune`, and the body takes most of its sun evenly (`sunEven`; before, the side turned from the sun stood dark blue, 114, 120, 153 beside 248, 228, 201 across one moon, where the picture's goes 205, 186, 180 to 226, 204, 190), with less of the zenith's blue (the fill 10, 5 to 3.4, 6.8; `sun` 2.5 to 2.2; `bright` 0.56 to 0.5), smaller masses (`mass` 0.28 to 0.26: a line of clear glass inside the rim) and no facet shade. The lead's order of 4:47 AM MT (one head: the horns as begun): the two moons of iPad 01 differ in the picture (the 11 PM moon radius 42.5 px and 33 degrees, the 10 PM moon 38.2 px and 18 degrees) where ours are one shape, so the shape is their mean, and the bright line a little stronger (`rim` 7 to 9, `bright` 0.5 to 0.46). Now, the 11 PM moon: radius 40.3 px, 22 to 23 px of pale body at the back (the clear line inside the rim is not counted), 26 degrees, 73 px, horns at 113 and 113; the 10 PM moon 27 degrees, 73 px; mean 203, 179, 172 beside the picture's 203, 183, 173, the spread of its grey 14.4 beside the picture's 22.6. Not the picture's: smooth where it is grained, no bright line all round (the side from the sun takes the sky's blue), pinker to the eye. Sixteen rounds of one still. */
  pearl: { inset: 0, mass: 0.26, outer: 44, inner: 32, depthAcross: 14, bright: 0.46, cover: 0.9, sun: 2.2, fill: [3.4, 6.8, 0], blur: 0.4, rim: 9, rimThin: 0.6, facet: 0, sunEven: 0.6, tint: [1, 0.86, 0.66] as const },
} as const;
/**
 * The grown ring (fault 97, way B; the lead's order of Dec 6, 2026, 2:53 AM MT; the glass's `edgeRingPx`): how many
 * pixels outside its outline a body's own edge colour falls to nothing, for the list's moon, the list's cloud and
 * the ring's moons, whose outlines stood in stair-steps beside the pictures' soft ones. 0: none.
 */
/**
 * The lead's ruling 1 of Dec 6, 2026, 3:33 AM MT: at `1` the moon's outline stood thicker and stepped at 2x (the count
 * of partly covered pixels outside it moved 0.30 to 0.31 against the picture's 0.61; the eye moved away), so the moons'
 * ring is smooth or it is off; the cloud may keep its own. `moon`: the list's and the ring's moons; `listCloud`: the
 * list's cloud. Tried at 0.5 on the moons (Desktop 01 at 2x and 4x, iPad's ring at 3x; the count 0.35): still stepped, so 0.
 */
export const EDGE_RING_PX: { moon: number; listCloud: number } = { moon: 0, listCloud: 1 };
export const CLEAR = { blur: 0.3, rim: 8, rimThin: 1.2 } as const;
/** The pale body a clear small solid carries, so it reads as bright glass on the dark of the frame as the cut-free pictures do (MEASURED on a lab still, Dec 5, 2026: with no body the light glass reads near black on the dusk sky). A starting number. */
export const FROST = { massTimes: 3, depthAcross: 1.2, bright: 0.68, cover: 0.8, sun: 3, fill: SILVER.thin } as const;
/** The drop's warm inner light (D164, item 3): one soft mass low in the body, where (shares of the span) and its look. */
export const DROP_LIGHT = { at: [0.12, -0.28] as const, massTimes: 0.3, depthAcross: 4, noise: 0, bright: 0.8, cover: 0.5, sun: 12, fill: SILVER.thin, blur: 0.15, rim: 38, rimThin: 1.6 } as const;
/** The pearl body of a moon and a star: one soft white mass through the whole body. Dec 6, 2026, 12:20 AM MT order (the list's stars): MEASURED as `LIST_CLOUD` is, the 11 PM stars (box 2240, 595 to 2300, 665): the picture (103, 113, 131), tree 31 (110, 113, 140), this (102, 107, 136) with `rim` 0.7 to 2 and `SILVER.star` 25, 17 to 24, 20. */
export const PEARL = { massTimes: 1, depthAcross: 4, noise: 0, bright: 0.4, cover: 0.85, sun: 0.4, fill: SILVER.star, facet: 0.6, blur: 0.6, rim: 2, rimThin: 1.5 } as const;
/** How the moon leans and how full it is, by where it is drawn. MEASURED on the pictures, the line from horn to horn against upright: Desktop 01's list 16 degrees, iPad 01's ring 26, iPhone 01's ring 28. `skew` over 1 puts the thickest place below the middle and draws the upper horn longer and thinner (iPad 01); `size` is the moon's share of its span (iPad 01's moon is 92 px tall where a whole span drew 101: MEASURED). */
export const MOON_SHAPES = { /** Fault 82 (Dec 5, 2026, 11:08 PM MT): MEASURED on Desktop 01's hours column, the pale pixels' box of a moon: the picture's 44 by 52 device px, ours 37 by 49 (a thin hoop where the picture's is a full crescent); so fuller (`thick` 0.1 to 0.15) and a little larger (`size` 1.08 to 1.1). Dec 6, 2026, 12:20 AM MT order (thick clear crescents): `thick` 0.15 to 0.17 and the horns a little shorter (`halfDeg` 96 to 90); at 0.19 its pale pixels counted 820 in a 60 px box where the picture's count 663 and this 745. */ /** `flat` 1 (Dec 6, 2026, 1:40 AM MT, the lead's ruling on fault 97, stair-stepped outlines): a round section in place of the moon's own 0.6, so its side turns from the eye more slowly and the glass's edge fade has more of a pixel to work in. MEASURED, same picture and tool, the share of the pixels just outside the outline that stand 6 or more over the ground: the picture 0.61, at 0.6 flat 0.28, at 1 flat 0.31 (not the picture's: the pass has one sample a pixel). The round body's middle also stands darker, nearer the picture's. */ /** Dec 6, 2026, 10:10 AM MT (the lead's 8:35 order, item 3 (d): the list's moons). MEASURED by one cut on the picture and ours (Desktop 01 Now, frame 600, front view `/`, numpy over the PNG, the pixels over their box's median ground by 25; absolute coordinates, the picture needs no shift here): the picture's 10 PM moon stands at x 2248 to 2291, y 454 to 505 (44 by 52, its middle on x 2269.5 as the clouds' are); ours stood at 2237 to 2277, 456 to 507 (41 by 52): 12.5 px to the left, the crescent drawn about its circle's middle and not its own box's. `at` is the list's moon's own place, the box's middle on the column's (0.02, 0 to 0.2, 0.04; the ring's and the title's moons keep `MOON.at`). Its hollow was shallow: from the horns' line to the inner outline at mid height the picture's is 18 px, ours 13, both 20 to 21 px thick there; so the sweep is longer (`halfDeg` 90 to 105) and the whole a little smaller (`size` 1.1 to 1.06). Now 2248 to 2291, 453 to 505 (44 by 53). `behind`, `behindAt`: the moon behind the list's cloud (I09) takes this shape, so its own share and place stand here (its box with the cloud: the picture 2244 to 2295, 384 to 431; before 2242 to 2292, 383 to 431; now 2242 to 2295, 384 to 431); the ring's keeps `MOON.behindShare` and `NIGHT_CLOUD.moonAt`. Eleven rounds of one Desktop still. */ box: { tiltDeg: 16, thick: 0.17, skew: 1, size: 1.06, halfDeg: 105, flat: 1, at: [0.2, 0.04, 0] as const, behind: 0.68, behindAt: [0.31, 0.13, 0.12] as const }, /** The Moon page's title glyph: a fuller crescent than the list's (MEASURED Dec 5, 2026 on Desktop 08 Moon: 14 px across its middle of 36 high, 0.39; the list's shape drew 9, 0.25). */ title: { tiltDeg: 16, thick: 0.172, skew: 1, size: 1.08, halfDeg: 96 }, /** First look (10:02 PM MT): slimmer (0.2 to 0.17) and a little more leant, by eye on iPad 01 beside the picture; at 0.13 it stood a hollow wire. */ /** Dec 5, 2026, 11:45 PM MT: filled, it stood wider across its middle than the picture's; slimmer by eye at 4 times (0.17 to 0.145). */ /** Dec 6, 2026, 2:55 AM MT, a size from a cut (see `RIM_LIGHT.pearl`): fuller and thickest at its back (`thick` 0.145 to 0.2, `skew` 1.3 to 1.15), more upright (`tiltDeg` 30 to 20), a longer sweep (`halfDeg` 112 to 120), smaller (`size` 0.92 to 0.83), finer horn tips (`sharp`, the moon's own 0.7, here 1.1). */ /** Dec 6, 2026, 4:40 AM MT, the horns from a cut (see `RIM_LIGHT.pearl`): two discs' crescent in place of the swept body (`lune`: the outer disc 0.5 of the span, the inner 0.93 of it standing 0.64 of it toward the horns, as the picture's 42.5, 39.6 and 27.1 px), leant as the picture's 11 PM moon (`tiltDeg` 20 to 33) and its size (`size` 0.83 to 0.87). `thick` is the discs' own half thickness at the back. */ /** 4:50 AM MT: the mean of the picture's two iPad moons (33 and 18 degrees; 42.5 and 38.2 px): `tiltDeg` 33 to 26, `size` 0.87 to 0.82. iPhone 01's moon takes the same two discs at its own lean (28) and size. */ ringMedium: { tiltDeg: 26, thick: 0.1775, size: 0.82, lune: { outer: 0.5, inner: 0.465, offset: 0.32 } }, /** First look (10:05 PM MT): MEASURED soft on iPhone 01 at the 11 PM moon (the bright body's box over three thresholds): the picture's about 48 to 64 px wide and 60 to 68 high, ours 85 and 96; so 0.72 of what it was. */ ringSmall: { tiltDeg: 28, thick: 0.1775, size: 0.72, lune: { outer: 0.5, inner: 0.465, offset: 0.32 } } } as const;
/**
 * The lights inside the bodies (the glass's own `inner` lights, given anew for each draw; no bead of glass). `amount`:
 * in times of the body's sun of light() (so a gleam is the scene's light, dim in a dim scene); `radius`: the light's soft
 * radius and `half`: half a band's length, shares of the span. `moon` (MOTION 4.4; the lead's D206): a soft band that
 * slides along the crescent's outer rim line, `rim` of the way from its middle line to its outline, never a round dot.
 * `star`: the core at a star's heart, which rises and falls. `cloud`: the light that crosses the cloud. `bolt`: the
 * bolt's own glow (the kit says it glows: `own`, its colour in linear light, not the sun's). `wind`, `drop`: the light
 * that runs along a ribbon and down the drop's flank. Starting numbers, by eye on Desktop 01 at frame 600.
 */
export const GLEAM = {
  moon: { amount: 0.5, radius: 0.03, half: 0.16, rim: 0.8 },
  /** The list's moon (Dec 6, 2026, 2:20 AM MT): with its lit line one device px wide (`RIM_LIGHT.list`), the gleam of MOTION 4.4 at the moon's own size and place stood a yellow smear three to four px wide inside the line, where the picture has none. Here it rides the line (`rim` 0.8 to 0.9, as the line's `inset`) at half the radius: about two px wide, by eye at 5.7 times on Desktop 01. At a radius of 0.008 it drew the same (the glint's floor in pixels), so 0.015 stands. Its colour was the sun's of light(), orange at dusk: an orange patch on the outer edge where the picture has none. The lead's ruling 5 of Dec 6, 2026, 2:22 AM MT (the gleam stays; its colour at dusk is this folder's, by a named setting): `own`, the gleam's own colour, linear and before the exposure, a cream in the ratio of the picture's bright line (MEASURED on Desktop 01 Now, the list's moon, numpy, the pixels over the ground by 130: 206, 185, 176), held to the hour by ./ownlight.ts. MEASURED on Desktop 01 Now, frame 600, the box 2232, 450 to 2312, 512, the pixels whose red is over their blue by more than 40 / by more than 60: the picture 27 / 0, before 38 / 5, now 1 / 0. Two rounds of stills ([2, 1.8, 1.5] stood blue white). */
  listMoon: { amount: 0.5, radius: 0.015, half: 0.16, rim: 0.9, own: [1.6, 1.26, 1.13] as const },
  /** Dec 6, 2026, 10:10 AM MT (the list's moons, the lead's 8:35 order, item 3 (d)). The picture's list moon is lit glass: inside its inner line, under the upper horn, a warm soft light (Desktop 01 Now, row 480: 92, 149, 103, 87, 85, 75 over a ground of 29, then the line at 212; its colour over the ground about 150, 107, 81), and its lower horn is lit all through (60 to 117). Ours was dark navy between two lines (29 to 68 and 17 to 36 on those rows, under its own ground in the horn). The body's masses cannot give it: one body has one density, so a mass wide enough for a soft light stands saturated white (tried: a row of larger masses drew a pale band at 200, a row of small ones a third line or a row of dots; four rounds). So the two lights are still lights of the gleam's own path (the glass's `inner` lights, as the gleam of MOTION 4.4), in the gleam's own colour (`listMoon.own`, the lead's ruling 5 of 2:22 AM MT) and held to the hour with it; they do not move. `along`: where on the crescent's middle line (0 the upper horn); `rim`: how far toward the inner outline (-1) or the outer (1), in half thicknesses; `amount`, `radius`, `half` as the gleam's. Now row 480: 80, 104, 111, 107, 136 into the line at 195; row 500: 59 to 114. The whole moon's pixels over the ground by 25: the picture 655 at a mean of 111, 105, 116; before 595 at 119, 109, 123; now 680 at 111, 101, 114. Not the picture's: an even soft roll where the picture's light has a bright core, grain and a second fine line; a choice of this folder that the lead rules on. Three rounds of stills. */
  /** The lead's ruling of Dec 6, 2026, 10:14 AM MT, 2 (b) (the lower horn's glow stood a pale block with hard ends at 4 times): it is one round soft light near the tip, wide and with no length (`radius` 0.05 to 0.1, `half` 0.05 to 0, `along` 0.86 to 0.9, `amount` 0.2 to 0.16), so it rises along the horn to the tip and the outline ends it. MEASURED (Desktop 01 Now, frame 600, view /, numpy, row 500, the horn from its inner end to the tip): the picture 49, 53, 62, 82, 115, 117, 101, 109, 111, 97, 86, 77, 81, 102, 117, 138, 173, 203; before 29, 41, 59, 82, 100, 111, 112, 112, 113, 114, 114, 113, 110, 98, 76, 56 (a flat top nine px long); now 22, 24, 27, 31, 36, 45, 54, 64, 73, 81, 91, 98, 103, 104, 105, 103, 97, 91 into the line. 2 (c): the upper glow reads lilac at 4 times because it is added onto a navy body (its pixel 113, 106, 116 over 9, 23, 56: the light gives 104, 83, 60, the gleam's cream); the light's own colour is warm and is not changed. These are drawn lights standing for the light the picture's glass gathers; they light nothing but their own body. */
  listMoonGlow: [{ along: 0.34, rim: -0.7, amount: 0.3, radius: 0.03, half: 0.12 }, { along: 0.9, rim: 0, amount: 0.16, radius: 0.1, half: 0 }] as const,
  /** The list's cloud (the lead's ruling of Dec 6, 2026, 10:14 AM MT, 4: the small warm lights low in the cloud, by the same reading as the moon's glows). The picture's list cloud holds small lights low in its glass (Desktop 01 Now, the 8 PM cloud, numpy, the mean of the channels: one about 8 px wide peaking 205 to 209 at 2277, 333 (215, 203, 197), a small one of 208 at 2259, 335, the right rim 224 to 238 at 2292, 332 to 335, and the whole band of rows 333 to 339 at 130 to 200 over a middle of 95 to 125; the 9 PM cloud the same at 2271 to 2273, 423 to 425 and 2256, 425). Ours had none. They are still lights of the gleam's own path (the glass's `inner` lights) in the gleam's own colour (`listMoon.own`), held to the hour with it (./ownlight.ts); they do not move and light nothing but the cloud's own body: drawn lights standing for the light the picture's glass gathers. `at`: from the middle of the cloud's own box, in shares of its width; `radius` and `half` in shares of its width too; `up`: the light's length stands upright (the right rim's). The last is the low band. The cloud's sliding light (MOTION 4.4) is one of the same body's lights, so in the list it takes the same colour and the hour's share. */
  listCloudGlow: { lights: [{ at: [0.144, -0.125], amount: 1.7, radius: 0.045 }, { at: [-0.22, -0.165], amount: 0.9, radius: 0.03 }, { at: [0.43, -0.13], amount: 1.4, radius: 0.03, half: 0.06, up: true }, { at: [0, -0.19], amount: 0.22, radius: 0.06, half: 0.33 }] } as const,
  /** The still glint of the ring's moon on iPad (the lead's order, Dec 5, 2026, 11:33 PM MT): a short band on the outer rim line at the crescent's middle (`along`, with `step` the share of the line its way is read over), the side the sun of light() stands on at Now. By eye; it reads as a soft brighter limb, not the picture's small flare. */
  ringMoon: { amount: 5, radius: 0.03, half: 0.2, rim: 0.7, along: 0.5, step: 0.02 },
  /** The bead at the heart of a ring star (the same order): smaller and stronger than the list's. */
  /** Dec 6, 12:20 AM MT order (the bead orange and wide): a light inside a body is the sun's colour, orange at dusk, so the bead is small and faint (10 to 1.2, 0.015 to 0.008) and the white point is the heart's own bright line (`STARS.ring.heart`). */
  ringStar: { amount: 1.2, radius: 0.008 },
  star: { amount: 0.2, radius: 0.02 },
  cloud: { amount: 0.5, radius: 0.1, half: 0.05 },
  bolt: { amount: 1, radius: 0.12, own: [1.6, 1.6, 2.0] as const },
  wind: { amount: 1, radius: 0.045, half: 0.07 },
  drop: { amount: 0.6, radius: 0.035, half: 0.04 },
} as const;
/** The list-size cloud (D164 item 1): three soft masses in the family's cloud body, where each stands as a share of the body's width, and their pale glass. */
/** Fault 82 (Dec 5, 2026, 11:08 PM MT): MEASURED on Desktop 01's hours column, the pale pixels' mean of a cloud: the picture's (115, 119, 133), a grey glass with a crisp bright rim, ours (140, 135, 157), a milky mauve: less light and less of the sun and the horizon in the body (`bright` 0.26 to 0.2, `sun` 3.5 to 2.5, `cover` 0.45 to 0.32, the fill `SILVER.listCloud`), a stronger line (`rim` 5 to 7). */
/** Dec 6, 2026, 12:20 AM MT order (a milky blue lump with a hard blue white line where the picture's is clear grey glass with a lit top). Seen at 6 times on Desktop 01's hours column: the picture's cloud is one even silver grey body with a pale outline all round; ours was three pink masses with dark gaps between and a blue white line under it. So the masses are wide and low and the body even (`massTimes` 0.13 to 0.28, `depthAcross` 3 to 2.5), dimmer and thinner (`bright` 0.2 to 0.15, `cover` 0.32 to 0.34, `sun` 2.5 to 2), with less of the zenith's blue (`SILVER.listCloud` 11, 12 to 3, 11); the outline is the glass's own line (`rim` 7 to 10) with its blue taken down by `tint` (the glass's `rimTint`, in the lead's tree 31 with the world's head). MEASURED, frame 600, numpy, the pixels more than 25 over the box's median, as mean, count, spread, 95th and 10th percentile of the grey, the 8 PM cloud (box 2235, 305 to 2300, 345): the picture (116, 119, 133), 1170, 31.7, 185, 92; tree 31 (110, 111, 141), 1137, 35.6, 181, 74; this (119, 116, 135), 1173, 32.0, 187, 96. The 9 PM cloud's means: (116, 119, 134), (117, 114, 141), (125, 119, 135). It is still frosted where the picture's is clear glass with small glints inside. */
/** Dec 6, 2026, 5:25 AM MT (the list's cloud, after the head of 5:16; the lead's 4:06 order, the cloud after the world's edge). The mean above stood at the picture's while the look did not: ours was a pink brown body inside a bright pale line, the two averaging to the picture's grey. MEASURED by one tool on the picture and ours (Desktop 01 Now, frame 600, numpy over the PNG, the median of the body's middle, a box 38 by 16 px inside the 8 PM cloud): the picture 113, 116, 133; before 105, 94, 111; now 105, 99, 130. What each light of light() gives this body at dusk, MEASURED the same way with the others at 0 (`bright` 0.2): none 28, 38, 68; the sun at 2 adds 70, 35, 4 (orange); the zenith's fill at 20 adds 5, 10, 16 (blue); the sea's at 30 adds nothing seen. So a grey needs much of the zenith beside the sun (`SILVER.listCloud` 3, 11 to 125, 0; the horizon's pink out; `bright` 0.15 to 0.2), and the picture's green is in none of the lights: with the red and the blue at the picture's the green stands 17 under it, a lilac grey where the picture's is silver. The whole box's mean is now 116, 118, 146 beside the picture's 116, 119, 133. Not the picture's: lilac, frosted, a stepped outline. Six rounds of one still. */
/** Dec 6, 2026, 10:36 AM MT (the lead's ruling of 10:14 AM MT, 4: a flat lilac body inside a grey green toothed line where the picture's is clear silver glass with soft lumps and small warm lights low in it). One tool for the picture and ours (Desktop 01 Now, frame 600, view /, numpy over the PNG, the 8 PM cloud, medians): the upper box (x 2256 to 2286, y 318 to 328) and the low box (x 2252 to 2288, y 331 to 338). The picture 92, 100, 117 and 131, 132, 147; before (the head of 10:12) 98, 95, 125 above; now 89, 98, 122 and 129, 126, 139. The pale pixels' mean (over the ground by 25): the picture 113, 116, 130; before 115, 115, 130; now 113, 112, 126 (the 9 PM cloud: 114, 116, 130 and 117, 114, 128). What changed: the masses are four smaller ones along the low band and none in the upper hump (`at`, `massTimes` 0.28 to 0.19, `depthAcross` 2.5 to 3.2), so the top is clearer and darker and the band paler, as the picture's; less of the sun's orange and more light (`sun` 2 to 1, `SILVER.listCloud` 125 to 85, `bright` 0.2 to 0.3, `cover` 0.34 to 0.42); silver's green, which is in none of the lights of light() (the note above), is the glass's own colour: `absorb`, what the glass takes of red, green and blue across the cloud's own width (the glass's `absorbPerM`; the red and the blue a little, the green none, as plain glass is faintly green), which took the green from 5 under the red to 9 over it in the upper box (the picture's 8 over). The line: with `rim` at 10 every channel stood at the line's ceiling, a grey green 149, 152, 151 whatever its tint (with `rim` 0 the top line read 73, 71, 102: the line is the glass's own rim, not its grown ring), so it is weaker (`rim` 10 to 4) and the sky's part of it leaves the sky's cyan (MEASURED over the body: 55, 60, 33 after the old tint, so about 0.66, 1, 0.95 before it) for a pale named colour (`far`, the glass's `rimFar`), the sun's part less orange (`tint` 0.95, 0.55 to 0.88, 0.92): the top line now 117, 115, 118 against the picture's 121, 117, 128. Not the picture's: the lumps are not modelled (one even body with a darker top), the line is stepped and wider and the left rim is an orange patch where the picture's rims are cream white on both sides, the lights are softer and larger, the blue stands 5 to 8 off. Seventeen rounds of one still. */
export const LIST_CLOUD = { at: [[-0.3, -0.14], [-0.1, -0.14], [0.1, -0.14], [0.3, -0.14]] as const, massTimes: 0.19, depthAcross: 3.2, noise: 0, bright: 0.3, cover: 0.42, sun: 1, fill: SILVER.listCloud, blur: 0.3, rim: 4, rimThin: 0.5, tint: [1, 0.88, 0.92] as const, far: { rgb: [1.15, 1, 1.28] as const, share: 1 }, absorb: [0.45, 0, 0.9] as const } as const;

/** The crescent (I06, `clear-night`; behind the cloud of I09). MEASURED by eye on Free clear-night: the outer disc about 0.86 of the square, horns to the upper right. */
export const MOON = { outer: 0.43, inner: 0.37, offset: 0.2, tiltDeg: 38, depthShare: 0.2, bevel: 1.2, arcSteps: 20,
  /** The swept body (piece 2): its middle line's radius and half its sweep, its half thickness at the middle, the power that draws it to the horns, a horn's least half thickness, how flat its section is, and its steps. */
  arc: 0.42, halfDeg: 112, thick: 0.17, sharp: 0.7, hornShare: 0.012, flat: 0.6, sides: 16, sweepSteps: 16,
  behindShare: 0.72, at: [0.02, 0, 0] as const, passes: 1 } as const;
/** The stars (I07). MEASURED by eye on Free stars: five stars of eight points, four long and four short. */
export const STARS = {
  at: [[-0.23, 0.28], [0.27, 0.27], [0.02, 0.0], [-0.28, -0.23], [0.34, -0.22]] as const,
  /** The list's star (Desktop 01's hours list): eight points, four long and four a little shorter, cut like a gem. */
  /** Dec 6, 2026, 12:20 AM MT order (the stars' shape: stubby): longer, slimmer points and a smaller waist (0.167, 0.135, 0.055, 0.06 before). By eye on Desktop 01's hours column at 1.7 and 2 times beside the picture, three rounds of stills. */
  list: { points: 8, long: 0.19, short: 0.16, waist: 0.045, depth: 0.07, taper: { at: 0.4, wide: 0.05, power: 0.6, sides: 4, steps: 4 } },
  /** The ring's sparkle (iPad 01 and iPhone 01): a gem of eight points (the lead's eye, D154): the upright pair the longest, the level pair about two thirds of them (MEASURED by eye about 1.5 to 1), four short ones between, and a round bead at the heart; five to an hour, spread wider than the list's. */
  /** First look (10:02 PM MT): the arms 0.72 of what they were and the waist fuller, by eye on iPad 01 at 2 times beside the picture (ours stood about 62 px high against the picture's 45; soft, read off a crop). */
  /** The lead's order of Dec 6, 2026, 4:47 AM MT (the stars fainter than the picture's). MEASURED by one tool on the picture, tree `28f2d41e` and ours (iPad 01 Now, frame 600, front view, numpy and scipy over the PNG, one star's body: the pixels with r + g + b over the ground's + 90): the picture 688 px, 50 by 56, mean 132, 132, 147; the tree 382 px, 35 by 44, 115, 110, 133; now 537 px, 44 by 57, 144, 137, 158. So the arms are longer (`reach` 0.245, 0.122, 0.2 to 0.28, 0.15, 0.215) and slimmer at the root (`waist` 0.07 to 0.05), and the body brighter (`RING.sparkle`). With fuller arms (`taper.wide` 0.05, the side arms 0.245) the count stood at the picture's (683 px, 50 by 57) but at the pairs' size the stars read as heavy lilac crosses where the picture's are fine: the eye ruled over the count. Not the picture's: a flat lilac body where it is cut glass with a white heart; the bead is the sun's orange. Five rounds of one still. */
  ring: { points: 8, long: 0.245, short: 0.18, waist: 0.05, depth: 0.07, reach: [0.28, 0.15, 0.215, 0.15, 0.28, 0.15, 0.215, 0.15] as const, heart: 0.035, taper: { at: 0.33, wide: 0.04, power: 0.9, sides: 6, steps: 8 } },
  ringAt: [[-0.3, 0.22], [0.12, 0.34], [0.36, 0.02], [-0.1, -0.08], [0.16, -0.36]] as const,
  long: 0.15, short: 0.115, waist: 0.05, depthShare: 0.5, bevel: 1.2,
  /** MOTION 4.4 `stars`: each core rises and falls by 15% (start), a fifth of a loop apart. */
  /** Over how many pixels a star's outline fades into what is behind it (the round star, D206 item 1: the picture's ring star goes from 10% to 90% in 1.5 px). */
  edgePx: 1.5,
  swell: 0.15, apart: 1 / 5,
  /** The bead at a star's heart (the picture's: a bright white point, no sun's cream): its own light, none of the sun's. */
  core: { depthAcross: 6, bright: 0.75, cover: 0.9, sun: 0, fill: SILVER.sparkle, blur: 1, rim: 2 },
} as const;
/** The cloud with the moon behind (I09): the cloud low and left in front, the crescent high and right behind. */
export const NIGHT_CLOUD = { cloudAt: [-0.1, -0.2, 0.08] as const, moonAt: [0.31, 0.16, 0.12] as const, cloudSpan: 1.09, slide: 0.3, passes: 1 } as const;

/** Fog (I27). MEASURED by eye on Free fog (512 px): the cloud above (0.82 of the square wide, its middle 0.16 over the square's), three round-ended bars under it: where each one's middle stands, half its length, and a bar's radius, shares of the span; `slide`: how far a bar slides each way (MOTION 4.4 `bars`: 0.03 m of the metre-wide showcase), each opposite to its neighbour. */
export const FOG = { cloudSpan: 0.95, cloudAt: [0, 0.17, 0.08] as const, bars: [{ x: -0.057, y: -0.164, half: 0.268 }, { x: -0.025, y: -0.27, half: 0.378 }, { x: -0.062, y: -0.354, half: 0.135 }] as const, tube: 0.037, sides: 6, slide: 0.03 } as const;

/** The thunder cloud's bolt at list size (I17): its glow swells and falls once per 2 beats, no strike (MOTION 4.4 `bolt`). The bead's share of the span, its least size and how much it swells. */
export const BOLT_GLOW = { rest: 0.6, swell: 0.4, beatsPerSwell: 2 } as const;

/** The wind ribbons (`wind`, I25). MEASURED by eye on Free wind: three ribbons, the upper two curl up, the lowest curls down. Each: its tail, where its straight ends, the curl's middle and radii, and the way it turns. */
export const WIND = {
  tube: 0.048, sides: 6, curlSteps: 18, curlTurn: 0.85,
  ribbons: [
    { tail: [-0.44, 0.2], end: [0.03, 0.2], r0: 0.11, r1: 0.075, up: true },
    { tail: [-0.44, 0.065], end: [0.29, 0.065], r0: 0.125, r1: 0.08, up: true },
    { tail: [-0.44, -0.07], end: [0.04, -0.07], r0: 0.14, r1: 0.09, up: false },
  ] as const,
  /** MOTION 4.4 `ribbons`: passes a loop by the wind: 2 up to 7 mph, 4 from 8 to 18, 8 from 19. */
  passes: [{ upToMph: 7, passes: 2 }, { upToMph: 18, passes: 4 }, { upToMph: Infinity, passes: 8 }] as const,
  /** With no wind given: the showcase moment's 9 mph. */
  noWindPasses: 4, lag: 0.17,
} as const;
/** The drop (`drop`). Desktop 01's drop is the one thing that reaches past its box: its ink is 25.5 by 35 px on a 30 px box (MEASURED by the screens' builder, Dec 5, 2026, 7:39 AM MT), so it stands 1.17 of the square high. The gleam slides down its right flank from shoulder to tip (the picture's highlight is low right). */
export const DROP = { height: 1.17, widest: 0.4, /** The power that draws the tip: under 1 keeps the tip thick enough to read at 30 px. */ tip: 1, rings: 10, steps: 12, from: [0.14, 0.16] as const, to: [0.2, -0.34] as const, passes: 1 } as const;
/** The gauge (`gauge`). MEASURED by eye on Free gauge: a horseshoe open below, the hub low and right of the middle, an amber needle up and to the right. */
export const GAUGE = {
  ring: 0.36, tube: 0.06, fromDeg: -35, toDeg: 215, steps: 22, sides: 6, at: [0, -0.02] as const,
  /** The dial's band of ticks inside the horseshoe (the picture's banded dial): where each stands, from and to as shares of the span, and its thickness (1.9 px at 48 CSS px). */
  ticksDeg: [0, 45, 90, 135, 180] as const, tickFrom: 0.19, tickTo: 0.27, tickTube: 0.02,
  hub: [0.06, -0.28] as const, hubR: 0.075, needle: 0.36, needleFoot: 0.045, restDeg: -28,
  /** MOTION 5: ±2 degrees (start), once per 2 beats. Tuned: the tip must travel the 1.5 CSS px of the glyph rules, so the swing is the larger of the two (logged in the report of Dec 5, 2026). */
  quiverDeg: 2, beatsPerQuiver: 2,
  amberAcross: [0.1, 0.95, 4.0] as const,
} as const;
/** The sunset (`sunset`). MEASURED by eye on Free sunset: a half sun on a bar, seven rays, an arrow over it that points down. */
export const SUNSET = {
  dome: 0.2, baseY: -0.2, bar: 0.4, barTube: 0.028, dashFrom: 0.3, rays: [20, 45, 70, 110, 135, 160] as const, rayFrom: 0.27, rayTo: 0.37, rayTube: 0.024, sides: 6,
  arrowAt: [0, 0.34] as const, arrowLen: 0.24, arrowShaft: 0.028, arrowHead: 0.075, arrowHeadLen: 0.1,
  /** MOTION 5: 1.5 px down and back, once per 4 beats. */
  sinkPx: 1.5, beatsPerSink: 4,
  amberAcross: [0.1, 0.95, 4.0] as const, glow: 1.4,
  /** The half sun's inner light: the family's sun keeps it low in its ball, under the middle, where this dome is cut away; here it stands this share of the radius over the foot, and is this many times as bright. */
  lightLow: -0.35, lightTimes: [2, 2.4, 2.4] as const,
  /** What the dome keeps of the family sun's own colour per channel: less green taken, so the half sun reads amber and not red at 30 px. MEASURED by eye on Desktop 01. */
  absorbTimes: [1, 0.75, 0.9] as const,
} as const;

/** The ring's own tube and mark (stand-ins): the tube's radius as a share of the ring's, and the mark's bead as a share of its box. */
export const RING = {
  /** MEASURED Dec 5, 2026, 9:38 PM MT by radial cuts at 312 and 318 degrees on iPad 01, bright line to bright line: the picture's tube 26 to 27 px, ours at 7 / 183 27 px. (A head of 9:32 PM took it to three quarters by eye; the cuts said 20 px, and it came back.) */
  tubeShare: 7 / 183, steps: 64, sides: 8,
  /**
   * FIFTH LOOK (the lead's ruling 2 of Dec 6, 2026, 7:54 AM MT: "the two edge lines are the picture's strongest marks"), NOT GATED.
   * One tool for the picture and ours: numpy over the PNG, iPad 01 Now, frame 600, front view, plain address, the mean of a
   * pixel's channels, a cut across the left arc (ours row 640, the picture's row 645). THE PICTURE: sky 92 to 97, a haze of
   * 107 to 109 over 4 px, the outer line 141 212 227 168 126, the middle 104 to 121, the band to 239, then 221 189 and the
   * inner line 206 238 226 165. OURS BEFORE (9ba79b49): sky 78 to 83, the outer line 203 127 (one pixel), the middle 104 to
   * 108, the band to 240, then 191 174 and an inner line of 193 (grey green). The wall's own line is the glass's, one pixel
   * at the outline; the dress cannot broaden it (`rimThin` 0.55 and `rim` 12 with `rimThin` 0.75 gave one pixel of 214 to
   * 217 with a long tail inward and brightened the top arc's lines to (162, 165, 155): NOT KEPT). So the two lines are two
   * ribbons in the core's draw and dress (./geometry.ts `bandRingMesh`; lit through light() as the band is, no light of
   * their own): `edge` on the tube's edge toward the light, on both arcs that run across the light (iPad's left arc outer
   * edge, right arc inner edge); `edgeFar` on the other edge, on the arc toward the light only (iPad's left arc inner
   * edge: the picture's right arc has no line outside its band). Each is a few strips counted from
   * the tube's middle outward (./geometry.ts `edgeRingMesh`; `widths` in tube radii, 0.0685 is one pixel on iPad): a
   * shoulder, the line, a shoulder (`covers`), and on `edge` a haze outside the outer line (`haze`: its first strip).
   * THE LEAD'S ORDER of Dec 6, 2026, 8:35 AM MT, item 3 (a) and (b): the lines run on round the ring and fade BY COVER,
   * NOT BY WIDTH, from about 45 degrees (`whole`) toward the top and the bottom; their edges are shoulders of cover; a
   * haze stands outside the outer line. What the glass allows, MEASURED (iPad 01 Now, frame 600, the front view at `/`,
   * numpy over the PNG, the mean of the channels; the picture's rows are ours + 5, its columns ours - 1):
   * 1. Under a ribbon the ring's wall is not seen (the picture behind a body lacks the wall). A ribbon that only faded
   *    would take the wall's own line with it. So as it fades it moves outward (`inside` within the tube's edge where it
   *    is whole, `beyond` outside it from `clear` on) and from there it is a glow beside the wall's own line, gone at
   *    `gone` (the lead's word of 9:10 AM MT: accepted as a trial; a double line at 4 times size is shown and stopped).
   * 2. Within a strip the cover falls outward by a fixed law (the strip's width over twice the fade: 0.0017 a pixel), and
   *    a strip cannot hide less than that law leaves: the haze is 4 px that rise toward the line (row 640: sky 86 to 88,
   *    haze 94 97 110 121, where the picture's is flat, sky 94 to 97 and haze 107 109 108 107). The haze's strips narrow
   *    to nothing between `whole` and `clear`: left at its width it stood as a lilac band with a hard edge up the arc.
   * 3. The facing only falls outward (no ridge inside the ribbon), and the line's own strips never fall under 0.3 where
   *    they are faint (`floors`): on the top arc a face turned further toward the light mirrors the sun, an orange row
   *    of crumbs (column 1090: 31 to 57 over the sky with the facing at 0.21 to 0.26; none at 0.39, where the line's
   *    last trace is 3 to 6 over the sky).
   * OURS NOW (row 640, the left arc): sky 86 to 88, haze 94 97 110 121, the outer line 197 229 228 157 159 (the
   * picture's 141 212 227 168 126), the middle 103 to 106, the band to 240, then 192 201 and the inner line 235 234
   * 168 164; right arc row 830 the inner line 196 227 228 156 159 (the picture's row 835: 193 241 224 151).
   * WHAT IS NOT THE PICTURE'S: the picture's left line is a soft bright roll with a glow; ours is strips with stepped
   * edges at 4 times size (a ribbon's cover is one law per strip and its edge is not smoothed), a pixel wider than the
   * picture's on its inner side, and its haze thickens toward the line. Under a ribbon
   * the wall is not seen, so on these arcs the ribbon stands for the wall's own line; the ruling of 6:29 AM MT (the band
   * never covers the wall's outer line) was for the band, and the lead ruled on Dec 6, 2026, 8:35 AM MT that the ribbons
   * stand as a named choice. THEY STAND FOR THE GLASS'S OWN LINES AND COME OUT when the dress can draw the tube's two
   * edges itself (the three asks of the world: the lit line under white before the cover's mix, a value per vertex into
   * the cover, a dress's own `lineHue.toward`). The wall's steps 96 to 64 pay for them: the ring is at most 5,994
   * triangles of 6,000 whatever way the light stands (5,972 in the light the Now scene has), two draws.
   */
  edge: { widths: [0.1, 0.137, 0.0685, 0.274], covers: [0.03, 0.28, 0.1, 0.001], coversOut: [0.1, 0.05, 0.02, 0.001], floors: [0.008, 0.008, 0.008, 0.001], haze: 3, low: 0.05, inside: 0.24, beyond: 0.035, whole: 0.707, clear: 0.5, gone: 0.2, fall: 2 },
  edgeFar: { widths: [0.0685, 0.137, 0.103], covers: [0.1, 0.4, 0.04], coversOut: [0.1, 0.04, 0.01], floors: [0.008, 0.008, 0.008], haze: 3, low: 0.05, inside: 0.137, beyond: 0.035, whole: 0.707, clear: 0.6, gone: 0.5, fall: 2 },
  /** The NOW mark's ball as a share of its box (the picture's bright ball, MEASURED by eye about 16 px on iPad). */
  markShare: 0.9,
  /** The ticks inside the ring (METHOD part 11, the hour ring; iPad 01): sixty, every fifth the longer, from and to as shares of the ring's radius, and their thickness. */
  /** `leanDeg` (Dec 6, 2026, 12:20 AM MT order, the hairline under 12 AM and the ticks' colour): a tick is a roof of two flat faces (./geometry.ts `roofTick`), each leaning this far from facing the eye. As a round rod 3 px wide a tick drew only its two edge lines, broken hairlines on every slant and one solid white line where it stands upright: the hairline under 12 AM was the ring's own hour tick at 12 o'clock (MEASURED by a run on iPad Now, frame 600, numpy, the tallest pale run under the tube in columns 1184 to 1204: 42 px as it was, 30 px with `hourTo` set to `to`, the 12 px an hour tick is longer). The lean is fitted to the picture's ticks: MEASURED on iPad 01 under the top arc (a 100 by 30 px box left of 12 o'clock, the mean of the pixels more than 25 over the box's median): the picture (99, 112, 137), the round rods (125, 133, 166), the roof at 50 degrees (103, 111, 147), at 55 (119, 125, 161), at 60 (136, 142, 175). */
  /** The glints at the ticks' ends (the lead's order of Dec 6, 2026, 5:27 AM MT, and ruling 4 of 5:59 AM MT: white points): a ball this share of the ring's radius at each tick's inner end, merged into the WALL's draw (no draw added; the wall, the ticks, the points and the band together are pinned under the medium 6,000 in tests/small-ring.test.ts). Every face of a point is turned one way, toward the sun in the ring's plane and by `toEye` toward the eye (./geometry.ts `ringGlintsMesh`, `face`), so the wall's own bright line, which is light()'s sun on a face that looks to it, covers the whole point; and it is turned from the sun where the tube runs along the light, so the points fall there with the tube's band (no light of their own). MEASURED (iPad 01 Now, frame 600, front view, numpy over the PNG, row 640, the mean of the channels): a point 114 over a ground of 83. NOT THE PICTURE'S: the picture's points carry a small bloom; these are 2 to 3 px, without bloom. */
  glint: { size: 0.005, steps: 6, rings: 3, toEye: 0.3 },
  ticks: { count: 60, every: 5, from: 0.975, to: 0.905, hourTo: 0.87, tube: 0.0045, leanDeg: 50 },
  /**
   * The tube's lit core (first look, fault 68, Dec 5, 2026, 9:55 PM MT). MEASURED by radial cuts on iPad 01 and iPhone
   * 01 (316 to 323 degrees and 45, from the middle outward): a bright line (199 to 222 of 255), a bright half (110 to
   * 125), a darker half (78 to 100) with a dark line (51 to 79), a second line (150 to 182); the bright side is the one
   * turned from the low sun, at 315 degrees the inner and at 45 the outer, as a rod of glass gathers its light on its
   * far side. Our glass draws the two lines and an even body, not that gathered light. So the tube is two bodies in
   * two draws: the clear wall, and inside it a thinner ring of the same glass with a dense pale body, set `off` of the
   * tube's radius to the side away from the sun of light() and drawn `frontTubes` nearer the eye so the wall does not
   * hide it. It has no light of its own: its colour is light()'s, through the milk. The ticks are of its mesh (cream,
   * not the wall's grey), held in their own places against the core's shift. `turns`: the steps of a turn the side is
   * held to. `sunWhenNone`: the side where a pass hands no light (the picture's: the sun low on the left).
   */
  /**
   * Second look (Dec 5, 2026, 10:40 PM MT), by one tool on the picture, the tree and ours: radial cuts about the
   * ring's own middle (iPad 01: 1195, 745, radius 364 device px; ours 1196, 740, 366), every 30 degrees from 15.
   * MEASURED on the picture: the bright band lies against the tube's inner line from 255 over 315 to 15 degrees and
   * against its outer line from 75 to 195, so the side is the lower right, about 40 degrees under the way from the low
   * sun (ours stood to the right: inner from 225 to 345, outer from 15 to 165); and it keeps to that side all round
   * (at 345 and at 285 alike), where a ring shifted whole fades to the middle of the tube. At 315 degrees the band is
   * 5 px of the tube's 26, its middle 5 px from the line, (149, 149, 166), a blue silver; the body beside it is the sky
   * and 20 to 28 more, (55, 78, 110). So: the core is a ring that leans (`sharp`: how fast it turns over where the tube
   * runs along the light), `off` and `radius` to those places, `turnDeg` the turn of its side from the sun's (the
   * picture's light stands upper left), its body cooler (`SILVER.core`) with less of the sun.
   */
  /**
   * Third look (Dec 5, 2026, 11:05 PM MT), the lead's order "the tube takes the sun by where it faces": MEASURED on
   * iPad 01 by radial cuts (`cut.py`, rays at the angle and 1 degree each side), the mean between the tube's two lines:
   * 285 degrees (149, 135, 144), 255 (135, 126, 136), 315 (96, 100, 122), 75 (93, 98, 120), 345 (47, 76, 107), 165
   * (38, 59, 86). The low sun stands at about 282 degrees: the tube is cream where it runs across the light on the
   * sun's side, half as full on the far side and at 33 degrees from the sun, and the sky where it runs along the light.
   * So the core's body is two soft masses (`at`, `back`: their middles toward the sun and away from it, in ring radii;
   * `massTimes`: their soft radius in ring radii), not one even mass; the wall's is one toward the sun
   * (`RING.tubeBody`). The core a little wider and nearer the tube's middle (0.24 to 0.3, 0.74 to 0.66), so it grades
   * into the wall and is no drawn stripe.
   */
  /** Dec 6, 2026, 1:31 AM MT order, item 5 (one bright thread): thinner and nearer the tube's inner line (`radius` 0.3 to 0.2, `off` 0.66 to 0.72), and with `body.evenTimes` (a mass about the ring's middle, as the wall's) it runs all the way round and not only on the sun's arc and the far one; a little of the zenith in its fill (`SILVER.core` 4, 12 to 20, 10). Measures under `tube` below. */
  /** Dec 6, 2026, 4:47 AM MT order (the top thread rose where the picture's is blue). MEASURED, same tool and stills as `tube` below, the thread on the top arc at column 1090: the picture 77, 110, 146; tree `28f2d41e` 127, 113, 131; now 97, 94, 123. Less of the sun and more of the zenith (`body.sun` 1.2 to 0.5, `SILVER.core` 20, 10 to 30, 6); the left arc's lines did not move (row 700: 240, 222, 219 before and after). Not the picture's yet: darker and less blue. One round. */
  /** THE TUBE AS CLEAR GLASS (the lead's order of Dec 6, 2026, 5:27 AM MT), FIRST LOOK, NOT GATED. What the picture has, by cut (one tool, numpy over the PNG; iPad 01 Now, frame 600, front view; rows 610 to 660 of the left arc, the right arc at rows 760 to 900): a THIN bright line on the tube's edge TOWARD the sun and ONE BROAD cream band (about 12 px of a tube 44 to 52 px wide, 171 / 196 / 228 / 217 / 207 / 221, running to the edge) on the side AWAY from the sun, a grey clear body between (108 to 124 over a ground of 82), and a dark top arc with a thread. So the band is on the wall turned from the sun, not to it: the order's line and my own earlier line had the side wrong, and the picture wins. The band is this core, made broad and soft: `radius` 0.13 to 0.4 of the tube, `off` 0.72 to 0.59 (the two still sum under 1: every place of it inside the wall), `edgeCoverPx` 2.25 to 4, `body.bright` 0.34 to 0.75, `body.sun` 0.5 to 3.2, `body.cover` 0.8 to 0.9, `SILVER.core` 30, 6 to 60, 0, and it FALLS WITH THE ANGLE between the wall and the sun's place twice over: its light by the two masses toward the sun and away from it (`body.massTimes` 0.6 to 0.5, `body.evenTimes` 0.7 to 0.47), and its width by `thin`, the share of the width left where the tube runs along the light (the sun's place is read from `light()`'s sun through `sunWay`, never typed). MEASURED, mine: left arc row 640 outer line 212 (picture about 211), body 105 (picture 108 to 124), band 201 / 209 / 209 / 200 over about 8 px, then a dip to 154 before the inner line 195 (the picture's band is wider, runs to the edge without a dip and peaks at 228); top arc, column 1090, mean of the three channels at each line: outer 100, thread 104, inner 148 (picture 86 / 111 / 147: each within 15; tree `0ca043be` 147 / 104 / 200), but the thread is 120, 94, 101, ROSE again, where the picture's is 77, 110, 146 and the tree's 97, 94, 123: the cream of the band and the blue of the thread are one light in one draw (with `body.sun` 2.4 and `SILVER.core` 130 the thread is 110, 97, 122 and the band turns from cream 229, 204, 196 to lilac white 220, 205, 216; the picture's band peaks at 251, 243, 220). The cream band was kept, as the order names it; the thread's colour is a fault this look adds over the tree and is said so. NOT THE PICTURE'S: the band is flat where the picture's is graded and grained, 4 px narrower, with the dip; the top thread's colour; no dark outline (no tool of this folder draws one); no bloom about the lines. A broad core was not taken at 4:06 AM MT as "a flat cream bar 6 px wide with hard edges": this one is soft-edged (`edgeCoverPx` 4) and on the picture's side, and is offered as a look for the lead's eye, not as passed. No blur or refraction read is added and no draw: the core's draw only grew (frame time not measured: STATED). */
  // FOURTH LOOK (the lead's rulings of Dec 6, 2026, 6:56 AM MT), NOT GATED. Ruling 1 asked a cover value at the strips' borders, run across each strip.
  // The glass gives a body no value at a vertex: its edge cover (src/world/glass/shaders.ts, `cover = clamp(eq / (fwidth(eq) * uEdgeCover))`) runs at ONE slope across
  // a flat face, so a profile that is not straight stays stepped strip by strip. The glass's soft rim (`tube` with `milk.rimSoft`) was tried in its place: it rises
  // smoothly, but with the edge cover off the ribbon's clear part shows the glass's behind read, which is the picture WITHOUT the ring's wall (MEASURED, iPad 01 Now,
  // frame 600, numpy: 73 to 75 where the wall's body is 100 to 107), a dark foot. NOT KEPT. So the rungs are made FINER, NOT GONE: 21 strips round 64 steps (2,688
  // triangles as before, 14 by 96), and the glints have their 6 by 3 back. MEASURED with the same tool over tree 33 at `03f5c4b3`: left arc worst 18 of 255 over the
  // 14 pixels, right arc worst 14. What is not the picture's: the rungs still show at 4 times; the left rise is 15 and 18 too bright two pixels under the peak.
  /** THIRD LOOK (the lead's rulings 1 to 5 of Dec 6, 2026, 6:29 AM MT), NOT GATED. One tool for the picture and ours: numpy over the PNG, iPad 01 Now, frame 600, front view, the mean of the channels of each pixel. THE SPLIT OF THE ONE LIGHT (ruling 2 of 5:59 AM MT, kept): the glass gives a milk the sun of light() on the side of its masses the sun stands on, and the sky's fill everywhere. So the core takes none of the sun evenly (no `sunEven`, no mass about the ring's middle) and each mass stands off the arc it lights: `at` and `back` (shares of the ring's radius) set one mass inside the arc toward the sun and one past the far arc, each `massTimes` from its arc; `along` sets one mass by each arc that runs along the light, toward the sun from it, so that arc lies on its mass's far side, where the body's own shade (`shade`, the glass's) takes the sun away. THE BAND'S RISE (ruling 1): the band is a flat ribbon of `covers.length` strips (./geometry.ts `bandRingMesh`), each about one device pixel wide on iPad, counted from the tube's middle to its edge; `covers` names how much each strip hides of the tube behind it, `fade` (in tube diameters) is the width the glass's own edge fade is given so that a strip's cover is its facing's change across it, `facing` the least and the most a face looks to the eye, `eyeSteps` the step (shares of the ring's radius) in which the eye's place before the ring is held, one mesh a step. The covers were fitted to the picture's row through the tone curve, which is not straight: a cover of 0.01 lifts the tube's body (about 110) by some 10 levels, 0.06 by 40, 0.2 by 100, 1 to the peak. MEASURED, the 14 pixels that end on the band's peak. Left arc, our row 640 (the picture's 645): the picture 104 108 113 121 126 131 137 153 168 185 199 212 229 239, ours 110 110 107 113 124 131 141 160 180 198 209 217 230 240, the worst pixel 13 apart. Right arc, our row 830 (the picture's 835): the picture 107 118 128 132 136 144 159 181 195 198 203 221 238 244, ours 108 107 118 128 135 142 153 166 188 206 216 221 234 242, the worst pixel 15 apart. THE PEAK (ruling 2): `sun` 12 and the fill's horizon share (`SILVER.core`) are shares of light()'s own sun and sky, no lamp of the ring's: the peak is (249, 239, 234) on the left arc and (251, 241, 236) on the right, where the picture's are (252, 244, 222) and (254, 245, 235); with the sun alone (`sun` 16, no horizon share) the band stood orange (208, 172, 144) where the picture's is (183, 158, 164), now (200, 173, 167). BOTH EDGES (ruling 3): `off` + `radius` is under 1, so the band ends inside the tube's outline and the wall's line stays outside it on both arcs (the right arc: the band's peak 242, a gap of 149, the wall's line 188; over tree 33 at 15535296). THE TOP THREAD (ruling 5), column 1090: the picture (77, 110, 146), ours (64, 98, 154). NOT THE PICTURE'S: every strip has one cover, so where the tube slants the strips' borders step by whole pixels and the band shows fine rungs at 5 times size (10 to 17 levels a rung); the band is a broad glow of some 12 px where the picture's is a narrower white line with a haze about it; the wall's line beside the band is 193 where the picture's is 238 (and 173 with the wall's own edge fade at 2 px, tried and not kept: the outline's steps stood as they were), and on the right arc the picture has no gap between the band and its edge (234, 181 after the peak) where ours has one (196, 149, then the line 188); the tube's middle is a flat lilac where the picture's is a darker grey blue with grain; iPhone 01 Now, row 1265 (the picture's 1280): the band rises over 12 px to 241 where the picture's rises over 9 px to 243, on a tube 27 px wide (the picture's 28), and the tube's middle is 101 to 120 where the picture's is 134 to 142. */
  core: { off: 0.377, radius: 0.48, thin: 0.25, covers: [0.003, 0.0042, 0.0064, 0.0084, 0.01, 0.013, 0.017, 0.024, 0.04, 0.064, 0.094, 0.12, 0.14, 0.16, 0.2, 0.3, 0.42, 1, 0.51, 0.19, 0.08], steps: 64, fade: 10, facing: { low: 0.05, high: 0.9 }, eyeSteps: 32, sharp: 4, turnDeg: -40, frontTubes: 2, turns: 64, blur: 0.5, rim: 0, sunWhenNone: [-1, 0, 0], body: { at: 0.45, back: 1.55, massTimes: 0.55, along: { at: 0.7, up: 1, times: 0.6 }, shade: 18, depthAcross: 3, bright: 1, cover: 1, sun: 12, fill: SILVER.core } },
  /** The ring's sparkle (iPad 01: a bright core, the arms running out to clear points): one soft mass about the star's waist, thick at the middle and gone by the tips. */
  /** First look, fault 68 (10:02 PM MT): the stars stood lavender with a dark line along every arm (the `facet` shade on the side from the sun) and longer than the picture's. Now no facet shade, the sun's warmth in the body (`sun` 0 to 2, the horizon's fill 19 to 6) and a stronger bright line (`rim` 0.25 to 3). Chosen by eye on iPad 01 beside the picture. */
  /** The stars as crisp faceted glass (the lead's order, Dec 5, 2026, 11:33 PM MT; by eye on iPad 01 at full size beside the picture, one round of four stills): the picture's are silver grey with white edges, one flank of each arm darker, and a bright bead at the heart; ours stood flat cream. So the facet shade is back (`facet` 0 to 0.85; the dark line of fault 68 is now a flank beside a bright line: `rim` 3 to 16, `rimThin` 1.5 to 0.5), the body is thinner and takes the sky (`depthAcross` 5 to 3, `bright` 0.5 to 0.3, the fill `SILVER.gem`), sharper (`blur` 0.8 to 0.3). */
  /** Dec 6, 2026, 12:20 AM MT order (the bodies pink): silver. The sun of light() is orange at dusk and the horizon pink, the zenith blue: less sun and more zenith (`sun` 6 to 1.5, the fill `SILVER.gem` 8, 6 to 20, 8), the line a little lower (16 to 12). By eye on iPad 01 at 2.7 times beside the picture, two rounds of four stills. */
  /** Dec 6, 2026, 4:47 AM MT order (the stars fainter than the picture's; measures at `STARS.ring`): a denser, brighter body with more of the facet's shade (`depthAcross` 3 to 6, `bright` 0.3 to 0.36, `facet` 0.85 to 0.6). At `bright` 0.45 its mean stood over the picture's (160, 153, 175 beside 132, 132, 147). */
  sparkle: { massTimes: 2, depthAcross: 6, noise: 0, bright: 0.36, cover: 0.9, sun: 1.5, fill: SILVER.gem, facet: 0.6, blur: 0.3, rim: 12, rimThin: 0.5 },
  /** The tube's own glass: mostly the sky's soft light and little image, with a strong bright line, as iPad 01's pale tube. */
  /** Piece 8 (D194), MEASURED Dec 5, 2026, 10:20 AM MT on the top arc of iPad 01 and iPhone 01: the picture's tube is 1.81 and 1.62 times the sky just outside it, its outer line 2.02 and 1.69 times, its core 1.65 and 1.48, its inner line 3.40 and 3.38. The rim and the body below are fitted to those shares of our own sky (18 to 20 of 255 there, the picture's 43 and 61), not to the picture's own light. */
  /**
   * First look, fault 68 (Dec 5, 2026, 8:55 PM MT): the fit above was made when our sky stood at 18 to 20 of 255 by the
   * tube; it stands near 50 now, and a tube that shows the sky's soft copy (`blur` 0.85) with a faint line stood darker
   * than the sky at both edges (MEASURED on iPad: 0.76 of the sky just outside it; the picture's tube is never under its
   * sky), a navy matte tube with dark ticks. Now the tube is clear (`blur` as this folder's clear solids), its bright
   * line strong, its outline crisp (`edgeCoverPx`, as the thin bodies': the ticks are 4 px wide), and the ticks start
   * inside the tube's inner edge so none hangs free of it. Chosen by eye on iPad 01 beside the picture, then measured.
   */
  /** First look, head 2 (9:32 PM MT): `rim` 12 drew an electric blue-white line along the tube and round every tick on iPad's lower left; 5 keeps a soft line (MEASURED by the cuts of `core` below: 199 and 166 of 255 on iPad where the picture has 199 and 150). The body under it: less of the even mass (`cover` 0.35 to 0.19), more of the sun's warmth in it (`sun` 0.35 to 1.5) and less zenith blue in its fill, toward the picture's warm silver. Chosen by eye on iPad 01, top left and lower left, beside the picture. */
  /** Dec 6, 2026, 1:31 AM MT order, item 5 (ours has a dark underside; the picture's is clear with one bright thread). MEASURED by one tool on the picture and ours (iPad 01 Now, frame 600, numpy, a cut straight down the top arc at column 1090, 5 px wide, the mean of red, green and blue): the picture: sky 45, outer line 82, body 68 to 87, a thread 104 to 112 three px wide, inner line 148; ours stood: sky 35, outer line 154, body 43 to 47 (the dark), a band 76 to 93 six px wide, inner line 206. Now: outer line 123, body 69 to 73, thread 99 to 138, inner line 175. The lines take the sun by where the face looks (`rimFacing`, the glass's own option): at its builder's start (share 1, floor 0.15) the top arc's lines stood 92 and 135 but the left arc, whose lines are bright in the picture, lost them too (by eye at full size), so share 0.7 and floor 0.3; and they are tinted warm (`rimTint`), the picture's being cream where the sky's line is blue white. */
  /**
   * The lead's ruling 2 of Dec 6, 2026, 3:00 AM MT (keep the clear wall, the lines on the left arcs back to the
   * picture's bright cream). MEASURED by one tool on the picture and ours (iPad 01 Now, frame 600, numpy, 5 px wide:
   * a cut along row 640 across the left arc and one down column 1090 across the top arc). The picture, left arc: an
   * outer line (240, 219, 212), a mauve body, then a cream band that climbs over 8 px to (250, 243, 220) at the inner
   * line; top arc: outer line 86, a blue band 109, inner line 147 over a sky of 44. Ours stood, left: outer line (238,
   * 224, 228), a lavender thread 3 px wide (172, 157, 169), a cool white inner line (235, 233, 244); top: 152, 123,
   * 204 over a sky of 34. The inner line's colour is the sky's on the side turned from the sun and no tint of the rim
   * moves it (two rounds). A head of 3:47 AM MT (`c3c665dc`) carried the cream by the core instead (wider, warmer:
   * `core.radius` 0.26, `core.body.sun` 3, `bright` 0.65, `SILVER.core` 8, 10): a flat cream bar 6 px wide with hard
   * edges, a drawn stripe at full size though its counts stood nearer. NOT TAKEN (the lead's ruling of 4:06 AM MT,
   * rule 42): the core is back as it was at `9b0e7320`, and the cream of the inner line is the glass's to give (Q56: a
   * rim colour on the far side that does not take the sky's). What stays from that head: the wall's lines fall
   * further where the face turns from the sun (`rimFacing` 0.35 / 0.5 to 0.9 / 0.22, `rimTint` 0.74, 0.48 to 0.72,
   * 0.36), which brought the top arc's lines down toward the picture's.
   * The lead's order of 4:47 AM MT (the left arc at least as bright as the tree's): `rimFacing.floor` 0.22 to 0.75.
   * MEASURED, same tool, the outer line: left arc, row 700: the picture 228, 210, 199 (18 px over 180), tree
   * `28f2d41e` 240, 225, 227 (7 px), `8bd42ccb` 223, 198, 193 (6 px), now 240, 222, 219 (17 px); row 640: the tree
   * 237, 223, 227, now 237, 220, 218. The price, said plainly: the top arc's lines stand up again (column 1090,
   * outer / thread / inner: the picture 86 / 111 / 147, the tree 155 / 123 / 207, `8bd42ccb` 112 / 123 / 163, now
   * 147 / 104 / 200), so the top arc is the tree's again and not nearer the picture.
   */
  /** Dec 6, 2026, 5:27 AM MT order: `rimFacing.floor` 0.75 to 0.12, the floor brought down until the top arc at column 1090 reads the picture's within 15 (see `core`: 100 / 104 / 148 against 86 / 111 / 147; at 0.75 it read 147 / 104 / 200), while the left arc keeps its line: row 640 outer 212, row 700 outer 220, 196, 191 with 17 px over 180 (the picture 18, the tree 17; that row crosses a moon on mine and the tree, so the count is not clean). */
  // `rimFar` is NOT named here: the far edge's line is the glass's own azure (`GLASS.rimFar`). A neutral near white of the ring's own was tried (the lead's
  // ruling 3 of Dec 6, 2026, 6:56 AM MT, rgb 1.5, 1.45, 1.45) and RULED OUT at 7:19 AM MT. MEASURED with it (iPad 01 Now, frame 600, numpy): the left arc's inner line
  // (221,207,191) where it is (196,196,189) without and the picture's is (253,240,223); but through `rimTint` the top arc's two lines went warm, column 1090 row 375
  // (117,105,104) and row 402 (176,158,139) where the picture's are (65,84,110) and (127,146,170). The warm white on the sun's side has to come by `light()`.
  tube: { blur: 0.3, rim: 9, rimThin: 1, edgeCoverPx: 1, rimFacing: { share: 0.9, floor: 0.12 }, rimTint: [1, 0.72, 0.36] as const },
  /** The tube's and the ticks' body (D154: a thick clear tube with solid ticks): one even pale mass through the whole ring, `massTimes` of the ring's radius wide so it is the same all the way round, thin enough (`depthAcross` of that mass) that the tube is fuller along its middle than at its edges and the thin ticks are paler than the tube, and `cover` the most it hides of what is behind. */
  /** First look, fault 68: paler and a little warm (the horizon's fill and a share of the sun of light(), taken evenly so the ring does not swing from one side to the other), so the tube stands lighter than the sky and the ticks are pale strokes. The mass is even through the ring: tube and ticks take the same share of it. */
  /** Second look (10:40 PM MT): clear, the sky seen through its middle. MEASURED at 315 degrees on iPad 01: the picture's body is its sky and (28, 22, 17) more; ours was the sky and (54, 31, 15), a mauve band: less of the sun, more of the zenith. */
  /** Third look (11:05 PM MT): the wall takes the sun by where it faces: one soft mass `at` ring radii toward the sun of light(), `massTimes` ring radii its soft radius, so the wall is cream on the arc that looks to the sun and clear glass a third of a turn from it (the cuts under `core`). The ticks are of this body: thin, so dim hairlines. */
  /** The same order: `evenTimes`, a second mass about the ring's own middle, its soft radius this many ring radii, so the wall is a pale glass all the way round and not only on the sun's arc (at 0.98 the tube stood a flat pink band, body 105; at 0.72 the body is the picture's share over its sky). Its colour: the picture's body on the top arc is (47, 77, 107) over a sky of (10, 44, 81); ours with the horizon's fill and the sun stood (69, 64, 89) over (9, 29, 66), mauve; with the zenith's fill (`SILVER.tube` 6, 12 to 100, 3) and less sun (2.2 to 1.2) it is (61, 62, 94). The green is not reached: no light of light() has more green than red and blue. What it costs: the arc toward the sun (iPad's left) is less cream than it was, and the picture's is cream there. */
  /** The lead's order of Dec 6, 2026, 2:22 AM MT (a pale lilac veil between the lines, no see-through, the lines blue white): the wall is thinner and takes less of the sun (`cover` 0.5 to 0.3, `sun` 1.2 to 0.55, `bright` 0.15 to 0.22), the lines warmer (`rimTint` 1, 0.88, 0.7 to 1, 0.74, 0.48) and, by the lead's ruling of 3:00 AM MT (the ring read fainter than the tree's at the pairs' size; the lines on the left arcs back to the picture's bright cream), brighter and less by where the face looks (`RING.tube.rim` 5 to 9, `rimFacing` 0.7, 0.3 to 0.35, 0.5), the thread thinner and less warm (`RING.core.radius` 0.2 to 0.13, its `sun` 1.8 to 1.2). MEASURED on iPad 01 Now, frame 600, numpy, a cut down column 1090 through the top arc, the wall over the sky behind it: the picture +37, +33, +26; before +52, +33, +28; at `sun` 0.4 +34, +25, +26; at 0.8 +42, +28, +26. The green is short: no light of light() carries it. Three rounds of stills. */
  /** THE MIDDLE'S TONE (the lead's ruling 2 of Dec 6, 2026, 7:54 AM MT: "the middle goes darker and clearer, toward the sky's own tone behind it, not a paler lilac"). The same tool and cut as under `edge`. With the sun taken evenly (`sunEven` 1) any more of it warmed the top arc as much as the left; so the wall takes the sun by side with its own shade across the sight (the glass's `shade`; `sunEven` 0) and the sun's mass stands inside the ring (`at` 0.5), which keeps the sun off the top and far arcs; the zenith's fill less (`SILVER.tube` 100 to 85) and the cover less (0.3 to 0.25). MEASURED: the left arc's middle (99, 98, 130) to (107, 94, 115), luma 108 to 111 before and 104 to 108 after (the picture (117, 105, 121), 104 to 121); the right arc's middle (107, 91, 107), 100 to 103 over a sky inside it of 98 to 102 (the picture 95 to 107 over 99 to 104); the top arc's body (45, 55, 91) to (40, 49, 85). WHAT IS NOT THE PICTURE'S: the top arc's body (the picture (36, 74, 108): our green and blue are short, no light of light() has more green than red), and our middle is one flat tone where the picture's shows the sky's own marks through it. */
  /** The lead's order of Dec 6, 2026, 8:35 AM MT, item 3 (c) ("the middle's lift over its own sky from 16 to about 8, so the sky's marks show through"): `sun` 2.4 to 0.7. MEASURED (the same tool and cut as under `edge`, row 640, the left arc): the middle 111 to 115 before and 103 to 106 after, over a sky of 86 to 88 outside the ring and 104 inside it (the mean of the two 95.5: a lift of about 17 before, about 9 after); at `sun` 1.2 it stood 105 to 109. The top arc's body (34, 46, 83) to (31, 46, 85); the picture's (36, 74, 108). */
  tubeBody: { at: 0.5, evenTimes: 0.72, massTimes: 0.5, depthAcross: 1.2, bright: 0.22, cover: 0.25, sun: 0.7, sunEven: 0, fill: SILVER.tube, shade: 6 },
  /**
   * The NOW mark, a light of the scene (LOOK line 41: the point of light labelled NOW glows and is entered in light();
   * METHOD line 73 lets what the kit says glows name a fire): a clear ball with the glass's own inner light at its
   * middle. `glow`: that light, linear, at rest; `bodyShare`, `skinShare`: the lit body's share of the ball and its skin;
   * `reach`: the light's bell up the ball, in radii (wide: even from foot to top); `coreReach`, `coreLeast`: brightest at
   * the middle, this share of it at the body's edge (a point, not a disc); `rim`, `rimThin`, `mirror`: the ball's own
   * bright line and the sky's mirror on it; `near`: its colour at its surface where light() reads it (the ring's tube and
   * what stands by it receive it); `swell`: its light swells by this on beat 1 of every bar (MOTION 7.1; 15%, start);
   * `levels`: the steps the swell's light is drawn in (the dress takes its light when it is made).
   */
  mark: { glow: 10, bodyShare: 0.94, skinShare: 0.06, reach: 4, coreReach: 0.8, coreLeast: 0.45, blur: 1, rim: 0.3, rimThin: 1, mirror: 0.15, near: 2.5, swell: 0.15, levels: 12 },
  /** The light that runs once round the ring's tick marks per loop (MOTION 7.1, Ambient): a small light of light() on the ticks' own circle, no body. `at`: its place as a share of the ring's radius; `radius`: its radius as tube radii; `near`: its colour at its surface. */
  runner: { at: 0.93, radius: 0.5, near: 1.2 },
  /** The NOW mark's ball as tube radii (iPad 01: the ball is wider than the tube and sits on it), where the ring's tube is drawn. */
  markTubes: 0.95,
  /** How far in front of the ring's middle plane the hour sculptures stand, in tube radii, so they sit on the tube as iPad 01 shows them and are not cut by it. */
  frontTubes: 2.5,
  /**
   * How far outside the tube's line a clear night's body stands (the moon alone, the stars), in tube radii, by its
   * hour of the clock face (0 the top): a table FITTED TO THE PICTURES, no rule of the kit's (the lead's order of
   * 10:57 PM MT). MEASURED Dec 5, 2026, 11:17 PM MT on iPad 01 and iPhone 01, each body against ITS OWN tube: the
   * picture's ring is no true circle (by `cut.py` its tube's middle stands 10 to 16 px outside the fitted circle from
   * 323 to 9 degrees on iPad and 13 to 15 on iPhone, 8 and 4 at 21 to 39), so a body's place is its pale pixels'
   * reach along the radius (`moon.py`, the 2nd and 98th hundredth) less the tube's middle beside it. The middle of
   * that reach, device px, iPad and iPhone: 11 PM the moon +18 and +5, 12 AM the stars +12 and +9, 1 AM the stars +16
   * and +18, where ours stood on the line (-5 to +7). A soft measure still: the tube's lines and the ticks are pale
   * too. The stage's sheet says the same of them ("the star clusters and the moons sit 4 to 14 px outside").
   * `medium` the iPad's ring, `small` the iPhone's (a tube radius is 12.75 and 12.5 device px there). Only the codes
   * named here are moved: a cloud at 11 PM stays on the line.
   */
  nightOut: { codes: ['I06', 'clear-night', 'I07'], medium: { 11: 1.4, 0: 0.9, 1: 0.45 }, small: { 11: 0.3, 0: 0.1, 1: 0.4 } } as { readonly codes: readonly string[]; readonly medium: Readonly<Record<number, number>>; readonly small: Readonly<Record<number, number>> },
} as const;
