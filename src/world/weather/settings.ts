// Named settings of the rain.

// kit/spec/MOTION.md 2.2, row 1.5 mm/h (the rate of `rainbow`, config kinds.rainbow.rateMmH): born per second on
// screen at S 0.5, with the planner's density gain of 3 (a starting number) already in it.
const BORN_AT_GAIN_3 = 98;
// The density gain, tuned (MOTION 2.2, Count: "a density gain of 3, a starting number"). It is held here as the gain
// over the table's 3. Tuned against approved Desktop 01 with tests/rain-measure.mjs: at 1 the still held 64 marks in
// the three windows where the picture holds 289.
// Piece 4 (D96): 26, with the long streaks leading; the measure's count in the three windows is 308 against 289.
// Piece 6 (D117, item 4): tried at 30 for the count; the new slots drew another fall (left window 79 marks where 26
// gave 106, long streaks half as long again), so one frame's count moves more with the seeds than with the gain.
// 26 is kept.
const GAIN_OVER_TABLE = 26;

export const RAIN = {
  bornPerShownSecond: BORN_AT_GAIN_3 * GAIN_OVER_TABLE, crownShare: 0.12, tallShare: 0.008,
  areaM: [0.42, 0.2], // the oval under the cloud; same
  // Where the oval's middle stands against the sculpture's middle, in metres. The wind carries the fall to screen
  // right (MOTION 2.3), so the oval stands a little upwind for the fall to stand under the cloud. Fitted with
  // tests/rain-measure.mjs to Desktop 01's count in the left and the right window.
  areaMidM: [-0.05, 0],
  hangShownS: 0.6, // starting number: a bead swells before it lets go
  // The lean (kit/spec/MOTION.md 2.3, Lean of rain; 3.6; 3.0): it comes from the frame's wind and the camera's
  // heading by the law in ./lean.ts, never fitted to a picture. The wind at the sculpture as a share of the reading's
  // wind (3.6: 9 mph is 2.7 m/s at the sculpture), the terminal speed of a drop of D mm in still air as
  // a - b * exp(-c * D) m/s (2.2), the wind under which nothing leans (3.0), and the cap in degrees (2.3).
  windAtSculpture: 2.7 / (9 * 0.44704), terminal: [9.65, 10.3, 0.6], calmMph: 3, leanMostDeg: 60,
  // MOTION 2.1, iPhone: the kit leaves the phone's count open (Q11 of the rainbow sheet: UNKNOWN, starting at half
  // of Desktop's, set by what the phone can hold) and the picture shows a curtain, so the count is set by the
  // picture as far as cost allows (the lead's order, piece 7): this share of Desktop's marks. Only the drops in
  // flight are drawn (./flight.ts), so the phone's rain draws cost no more than Desktop's.
  // The iPad's picture holds more marks to the square pixel than Desktop's (MEASURED with tests/rain-measure.mjs:
  // 77 / 79 / 49 in windows of 120 by 130 px against Desktop's 122 / 122 / 45 in 200 by 180), so its count is over
  // Desktop's by this share (the lead's order, piece 7, item 5).
  // Piece 9: with the threads broken into parts that read as marks of their own, 1.8 drew 100 / 92 / 84 marks in
  // the iPad's windows against the picture's 77 / 79 / 49 (MEASURED the same way, frame 600): 1.4 now.
  layoutCount: { desktop: 1.0, ipad: 1.4, iphone: 1.0 },
  // The floor in device px (the lead's ruling D96): the floor is 1 CSS px (`camera.minDrawPx`), but never more than
  // this many device px of the layout. On the phone a CSS px is 3 device px and the picture's marks are 2 px wide:
  // a mark may be 1.5 device px wide there.
  floorDevicePx: { desktop: 2, ipad: 2, iphone: 1.5 },
  edgeShare: 0.8, // the seen width as a share of the drawn card (its soft edge is half gone there)
  // The sun's light on a mark, MOTION 3.6 (every drop rim-lit from the sun's side): the share of light().sun a
  // bead's sun side takes, and the share a hair or a speck takes (narrower than a pixel, it shows the mean of its rim).
  sunRim: [0.3, 0.03],
  // The whole mark's light against the ground behind it (the picture's marks stand 1.13 to 1.17 times their ground
  // at the median), and the share of the sky's fill (light().zenith and light().horizon) a hair or a speck shows:
  // the picture's threads are pale and cool, the colour of the sky above them. Tuned by the measure.
  gain: 0.5, skyShare: 0.15,
  // `hide`: the share of its cover with which a mark hides what stands behind it. A drop is a lens, not a screen: it
  // adds the light it gathers. MEASURED on Desktop 01 (tests/rain-measure.mjs, its own light's red over blue): the
  // picture's marks add the same cream on the pink sky of the left window and on the blue of the right (1.14, 1.15,
  // 1.12); a mark that hides its ground reads cool on a warm ground and warm on a cool one (ours 0.82, 0.86, 1.14).
  hide: 0.0,
  // The marks' light and the cool fill in their colour on each layout (D117, items 2 and 4): a multiple
  // of `gain`, and a share of light().zenith added to `streak.zenith`. One law would not do, and the reason is
  // not the rain's: under the cloud our iPad and iPhone frames stand darker than their pictures (MEASURED, the
  // ground behind the long streaks: 0.28 against 0.40 on iPad, 0.14 against 0.25 on iPhone, 0.32 against 0.44 on
  // Desktop), and a mark adds its light: the same light lifts a dark ground further on the screen, and its red
  // further than its blue on a dark blue ground. With the grounds at the pictures' these go back to 1 and to 0.
  layoutLight: { desktop: 1.0, ipad: 0.7, iphone: 0.4 }, layoutZenith: { desktop: 0.0, ipad: -0.6, iphone: -0.8 },
  // The cloud's shadow on its own rain, from the one sun of light(): the cloud's footprint as a multiple of the
  // rain's oval, the soft edge of the shadow in metres, and the share of the sun's rim a shaded drop keeps.
  shade: [1.3, 0.012, 0.75],
  // Rain is drawn only where nothing nearer than this share of the far plane stands: never over the front of glass.
  // The limit, in the words of PARTS: a drop nearer to the eye than a glass body would be hidden behind it.
  behindAll: 1e-5,
  // Two kinds of mark, as the approved pictures have them (the lead's ruling, Dec 5).
  // The hair: the thread of water a drop draws out of its bead on the belly. It hangs from the belly down to the drop
  // until the drop has fallen the hair's own length, then lets go of the belly and falls behind the drop, thinning away.
  // Its width as a share of the 1 CSS px floor (the picture's hairs are about 1 px of 2816, half a CSS px). Its
  // length as a share of the fall goes by the drop's size, from the first number at 0.5 mm to the second at
  // `lenFullMm` and over (a heavier drop draws a longer thread, and by MOTION 2.3 it leans less, so the long hairs
  // hang nearly straight and end in beads, as the picture's do), times a seeded share between `lenVary` and 1.
  // Then the shown seconds it takes to thin away once it has let go; the share of its light left at its lower end and the power of the
  // fade downward; its light against a bead's; and the share of that light the tail keeps that the open shutter
  // draws behind a falling drop once its hair is gone, with the share of the shutter's way that tail is drawn over
  // (its far end is too faint to see; the picture's falling marks are 6 to 12 px long).
  hair: { widthShare: 1.0, lenShare: [0.04, 0.42], lenFullMm: 1.6, lenVary: 0.45, backS: 0.2, low: 0.15, fade: 0.8, light: 1.0, tail: 0.9, hang: 0.45, share: 0.22 },
  // The streak: the picture's main mark is a short bright streak with a bead at its lower end, about 7 px long and
  // 2.2 px wide at 2816. Every drop is one: its round end down, drawn out upward by this share of the way it goes
  // while the shutter is open. Its light against the light the floor's law leaves it (a drop at the floor is a lens
  // that gathers the sky; fitted to the picture's lift by the measure), and the shares of light().zenith and of
  // light().horizon in its colour (`zenith`, `horizon`). MEASURED on stills with one of them alone: the zenith's
  // fill is deep blue (its own red over blue 0.3), the horizon's near neutral (0.9 to 1.0), and the cream comes from
  // the sun's share (`sunRim`, `lead.sun`). The picture's marks are cream (1.14, 1.15, 1.12): mostly the horizon's.
  // Then its seen width against the floor (the picture's streaks are 2.2 px of 2816 wide, a tenth over 1 CSS px).
  // The streak's length goes by the drop's size: `shutterShare` is the share at the median drop of `atMm`, it grows
  // by e to the `grow` for each mm over that, to at most `most` times the share. MEASURED on Desktop 01 with
  // tests/rain-measure.mjs: the marks' median length is 7 px, a quarter are over 12 px and a sixth over 20 px.
  // A leading streak's own length in metres at a drop of `atMm` (`lenM`): the water a heavy drop draws behind it is
  // as long at the rim as at the sea (the picture's long streaks stand all the way down the fall), it grows by e to
  // the `grow` for each mm over that, to at most `most` times, and it is never shorter than the open shutter draws
  // it. A speck has only what the shutter draws: a dot. Then the share of its light a speck keeps beside the long
  // streaks (D96: the specks are the quieter second voice).
  // Piece 8: `speckShutter`: the share of the open shutter's way a speck shows (a small drop falls slower);
  // `speckRound`: a speck closes as a ball, with at most this many of its widths above the ball; `speckTail`: the
  // share of its tail's light a falling speck keeps (none: a round dot, as the picture's specks are); `speck`: a
  // speck's light beside a streak's (under the streak's own lens and cover, `lead.sky` times `lead.cover`).
  // D193 (the specks: few, small, bright points of uneven size, some with a dark side): `speckSize`: a speck's
  // width as a share of the floor's, from the smallest to the largest by its seed; `speckLight`: its light, from
  // the faintest to the brightest by the same seed (the larger the brighter); `speckSkew`: how far the seed leans
  // to the small and faint (1: even; higher: few large bright ones); `speckDark`: the share of the specks that
  // show a dark side, away from the sun, and the share of its light that side keeps.
  streak: { speckSize: [0.55, 0.9], speckLight: [1.0, 6.6], speckSkew: 2.4, speckDark: { share: 0.35, keep: 0.35 },
    speckShutter: 0.35, speckRound: 0.5, speckTail: 0.0, shutterShare: 0.21, atMm: 1.25, grow: 1.6, most: 3.2, lenM: 0.019, speck: 3.0, light: 1.0, zenith: 2.0, horizon: 1.35, wide: 1.6,
    // The long streak's length on each layout, as a multiple of `lenM` (D107, item 7). MEASURED: the approved iPad's
    // long streaks are 41 px long and the iPhone's 51 to 61 px, where the same streak in metres draws 32 and 34 px:
    // each picture was painted with streaks of its own screen's length, and the smaller worlds are fewer px a metre.
    // D228, item 3: fewer long marks on iPad and iPhone (the ruler counts a mark over 20 px as long). MEASURED at frame
    // 600: at 1.5 and 2.4 ours stood at 18 / 13 / 11 and 19 / 17 / 12 against the pictures' 9 / 13 / 4 and 9 / 10 / 9;
    // at these, 11 / 10 / 7 and 12 / 10 / 6. The streaks that stay long are shorter than the pictures' for it.
    layoutLen: { desktop: 1.0, ipad: 0.85, iphone: 1.55 },
    // A speck's light on each layout, as a multiple of `speck` (the lead's piece 7). MEASURED at Desktop's count of
    // slots, frame 600: the approved iPhone holds 19 / 16 / 14 specks under 6 px in its three windows, ours 5 / 5 / 2
    // while the long streaks stood at the picture's count (12 / 11 / 8 against 9 / 10 / 9): the phone's floor is three
    // quarters of the others' in device px, and a speck at it fell under the reader's eye and the viewer's.
    // D228, item 3: iPhone's specks no brighter than its picture's. MEASURED: brightest tenth 127 / 127 / 118 against
    // 128 / 129 / 105 at 0.28 here and `layoutLight.iphone` 0.4 (186 / 187 / 172 at 0.4 and 0.8).
    layoutSpeck: { desktop: 1.0, ipad: 0.4, iphone: 0.28 } },
  // The leading mark (the lead's ruling D96): the long bright streak that ends in a bead, 40 to 90 px long and 2 to
  // 3 px wide at 2816. A drop is one from `fromMm`, wholly from `fullMm`. Its width at the bead against the floor;
  // the share of light().sun it takes (a rod of water lit from the side by the low sun; more than a speck's
  // `sunRim[1]`); and the share of its width and of its light left at its upper end, where it thins to a point.
  // `parts`: the streak is a string of drops (a thread of water parts as it falls; the picture's streaks are
  // strings of two to four bright dashes of uneven length and width, D117). `cellFloors`: the length of a cell of
  // the string, in floors (CSS px on Desktop); `most`: the most cells a streak has; `share`: the share of its cell
  // a part stands in, least and most (the rest is the gap above it); `wide`: a part's width against the streak's,
  // least and most; `gapLight`: the share of its light the gap keeps (dimmed, never cut: at 1408 wide the gap is
  // a px or two and the string reads as one line); `softFloors`: the soft end of a part, in floors.
    // `sky`: how many times a speck's share of the sky it gathers; `cover`: how much of what is behind it it covers,
  // against a speck (a rod of water as wide as the floor hides its ground; a speck is a fraction of the floor).
  // `foot`: the share of the long streaks that end in a round bead of the streak's own light, and the bead's half
  // width as a multiple of the line's, least and most by the streak's seed (the lead's order, piece 8: the foot a
  // bead for a share of them, uneven, never a ball on every one).
  // The mirror on the sea draws a share of the list (D193 item 2 e, the world's builder's line): only the drops of
  // `fromMm` and over, about two in five, the ones that draw a streak one can find in the rippled sea. The time of
  // a rain draw is in the list's length.
  mirror: { fromMm: 0.8 },
  // D193: `core`: the streak is a hair-thin bright core inside a soft pale line: `soft` is the share of the light at
  // its axis that the soft line has (the rest is the core's), `narrow` how many times narrower the core is, squared.
  // `foot.rim`: the share of the ground the dark rim about the foot's bead hides. `foot.swell` (D217): the thread
  // widens into its drop over this last share of its length, so the drop is no separate dot on the line's end.
  // `foot.light` (D228: no bright dot at a streak's end at 3x): the round end of the thread has this share of the
  // thread's own light, and it is little wider than the thread, so the streak ends in a soft drop, not a dot.
  lead: { fromMm: 0.5, fullMm: 1.05, wide: 1.05, sun: 0.36, sky: 3.6, cover: 2.6, top: [0.8, 0.5], core: { soft: 0.3, narrow: 7.0 }, foot: { share: 0.55, wide: [1.15, 1.6], rim: 0.25, swell: 0.333, light: 0.6 },
    // `lightBy`: a streak has its full light from this share of the way to a full long streak, so the marks of
    // middle length read as streaks and not as specks (the picture holds 54 / 59 / 19 of them on Desktop).
    lightBy: 0.2,
    // The long streak's width on each layout, as a multiple of `wide` (D117, item 4). MEASURED with
    // tests/rain-measure.mjs: the approved iPhone's long streaks are 4.2 to 5.5 px wide and soft, the iPad's 3.2 to
    // 3.5, where one width in floors drew 2.6 to 2.8 and 3.0 to 3.1: each picture was painted at its own screen's
    // size. The floor's law holds: a wider line is dimmer by the same ratio. `card`: the card of a long streak is at
    // least this many of its line's widths wide, so the line's soft edge is not cut.
    layoutWide: { desktop: 1.0, ipad: 0.85, iphone: 1.4 }, card: 3.0,
    parts: { cellFloors: 5.0, most: 4, share: [0.52, 0.9], wide: [0.6, 1.25], gapLight: 0.15, softFloors: 0.8,
      // `shape` (D198): a part is a drop of the thread: `round` is the share of its length over which its low end
      // rounds, `tip` the share of its width left at its top, `light` the least share of its light by its seed.
      shape: { round: 0.2, tip: 0.55, light: 0.6 },
      // `bend`: the power the way up the string is raised to, least and most by the streak's seed: under one the
      // parts are long at the foot and short at the top, over one the other way (D155: uneven dashes).
      bend: [0.55, 1.8] } },
  // A bead on the belly is seen from this share of its hang on: it swells into sight just before it lets go, so few
  // hang there at once (the picture shows 0 to 2 in the middle window, and streaks leaving the rim).
  hangSeen: 0.6,
  // Under the belly the cloud hides the sky from a drop: the share of the sky's fill a drop has as it lets go, and
  // the metres of fall over which the whole sky opens to it. So the fall does not crowd under the belly: the
  // picture holds as many marks in the lower half of each window as in the upper.
  skyOpen: [0.7, 0.1],
  // The bead: a drop of this many mm and over (the drops that raise a crown, MOTION 2.2) is drawn as a fat teardrop,
  // round end down, this many times its own width (the picture's beads are 3 to 7 mm, MOTION 2.1). Its dark side
  // keeps this share of its light, and it covers this share of what is behind it.
  // The shutter draws a bead's body out by this share of the way it goes (a fat drop holds its shape; a full share
  // reads as a cone, not a teardrop); the rest of the way is its hair-thin tail.
  // `round`: the bead at a long streak's foot is a round ball; its taper above the ball is at most this many of
  // its widths (the picture's beads are round blobs; a longer taper reads as a cone, D117).
  // `apart`: the share of these drops that fall as beads (the lead's ruling D155: a bead is its own mark, fewer
  // than the streaks; no streak carries a ball at its foot). The rest draw the long streak.
  // D217 (the lead's eye: a fat drop is a teardrop, bright cream over most of its body, brightest low on the sun's
  // side, round below and drawn out thin above into its thread; its dark is a thin ragged mark at one edge, never a
  // round dot in its middle and never a ring). `light`: the fat drop's light as a multiple of a speck's lens;
  // `point`: the power its outline above the ball is raised to (0.5: an egg; higher: drawn out to a point);
  // `low`: how much of the gradient across it goes to its low end against its sun's side; `sun`: the share of
  // light().sun its body takes where that gradient is full (the low sun on a ball of water: its cream).
  // D228 (form before fit): `long`: the fat drop's taper above its ball, in its own widths, so the drop is about
  // two and a half widths long by the eye; `round` is the same cap in widths of its card; `thread`: the length of
  // the thread that runs out of its top, in its widths from its middle (no gap between drop and thread: the thread
  // takes the drop's own light). `threadWide`: the thread's half width where it leaves the drop, as a share of the
  // drop's card; it thins upward to a hair. `threadLight`: its light at the drop, as a share of the drop's.
  // `fromPx` is in the screen's own pixels.
  // `layoutFromMm`: the pictures of iPad and iPhone show thin broken streaks and next to no fat drops, so there only
  // the heaviest drops fall as fat drops (times `fromMm`); the rest of that share are specks. The crowns are not
  // touched: they read `CROWN.fromMm`.
  // `fleck`: the dark mark, a thin streak along the drop's own axis between two bright sides, as the picture's.
  // `hide`: the share of the ground it hides (it adds no light); `side`: how far off the axis it stands, toward the
  // side away from the sun; `wide`: its half width; `from`, `to`: where it begins and ends along the axis from the
  // ball's middle upward; all as shares of the ball's half width. `rag`: how far its width wanders along it by the
  // drop's seed. `fromPx`: a drop narrower than this many pixels carries no dark at all (a dash of two pixels
  // beside a small drop reads as a dot).
  bead: { fromMm: 1.0, draw: 2.6, dark: 0.5, cover: 2.0, white: 0.75, round: 1.95, apart: 0.3, light: 2.6, point: 0.8, low: 0.5, sun: 0.4, long: 2.4, thread: 4.5, threadWide: 0.22, threadLight: 1.0, layoutFromMm: { desktop: 1.0, ipad: 1.5, iphone: 1.5 },
    fleck: { hide: 0.75, side: 0.12, wide: 0.22, from: -0.1, to: 3.4, rag: 0.2, fromPx: 5.0 } },
  // The teardrop: the head tapers upward over at least this many of its widths (the lead's ruling D57), and over the
  // way it goes while the shutter is open.
  head: 1.4,
  levelCount: { high: 1, medium: 1, low: 0.75 }, // starting numbers
  // The drops in flight (./flight.ts): the slot list is cut by birth into `parts` runs, and a draw takes only the
  // runs that hold a drop the frame can show (about one slot in eight; the picture is the same to the pixel).
  // `marginShare`: the share of the loop a run is taken early and kept late, against the rounding of the shader's
  // own clock.
  flight: { parts: 64, marginShare: 0.0005 },
  // The veil (the lead's rulings D78, D107): the air under the cloud is full of drops too small to draw, and it dims
  // what stands behind it by the frame's visibility. Through `path` metres of the rain's oval the share that comes
  // through is exp(-3.912 * path * scale / visibility) (Koschmieder: 2 percent of contrast is left at the
  // visibility's distance). `scale`: the metres of a real shower one metre of the sculpture's rain stands for;
  // `clearM`: the visibility taken when the frame names none; `topM`: the height of the belly over the sea; `sky`:
  // the share of the sky's fills (light().zenith and light().horizon) the veil shows where it covers; `most`: the
  // most it ever covers; `zenith`: the share of that light taken from the zenith's fill, the rest from the
  // horizon's (small drops under the open sky show the sky above them). The veil is drawn before the streaks, so the
  // marks stand on it at their full light.
  // Piece 8: Desktop 01's column stands 1.215 of the sky beside it (the column's median light a row over the
  // sky's left of it, 1.217 over the sky's right of it); `scale` and `sky` are fitted so the veil lifts the column
  // to 1.23 of the same still with the veil off (tests: read by the median, which the marks do not move).
  // `layoutSky`: the veil's light by layout, as a share of Desktop's: on the iPad and the phone the column stands
  // before a darker ground, and at Desktop's light it read as a pale haze over the marks.
  veil: { scale: 4000, clearM: 16000, topM: 0.22, sky: 4.0, most: 0.5, zenith: 0.8, layoutSky: { desktop: 1.0, ipad: 0.6, iphone: 0.55 },
    // The column has no edge (D193). `side`: the power by which the rain thins from the column's axis to the oval's
    // rim (0: a column of one density, whose rim shows as an edge); `foot`: the share of the column's height, from
    // the sea up, over which it comes to its full density; `top`: the share of its height from which it thins away
    // toward the belly.
    // `hide`: the share of what stands behind it the veil hides (none: it only adds light, as the marks do).
    soft: { side: 2.0, foot: 0.6, top: 0.45 }, hide: 0.0 },
};
