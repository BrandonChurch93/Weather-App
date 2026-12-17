// The numbers of the haze's band (kit/spec/MOTION.md 3.13; picture Haze). Starting numbers, read by eye on the
// approved picture; none is exact.

/** One layer of the band. Lengths across are in widths of the frame at the band's distance; heights in heights of the stage's box. */
export interface HazeLayer {
  /** The share of the light behind it that the layer takes where it is thickest (0 to 1). */
  cover: number;
  /** How far the layer creeps a beat at 3 mph, in widths of the frame (MOTION 3.13: 1% and 0.5%). */
  creep: number;
  /** The middle line: its height, and two waves about it [reach, waves a frame's width, turn]. */
  middle: number;
  sway: readonly (readonly [number, number, number])[];
  /** Half its thickness, and two waves that swell and pinch it [share, waves a frame's width, turn]. */
  half: number;
  swell: readonly (readonly [number, number, number])[];
  /**
   * The foot's own lumps [share of the half thickness, waves a frame's width, turn]. Lab, Dec 14, 2026 (cell F1): they
   * stood on the top edge; the approved picture's band has a firm, level head and a ragged, lighter foot (MEASURED on it:
   * the head at the orb's middle right across, the foot 210 to 300 px under at half). Cell H1 (6:15 AM MT): the lumps
   * act on the head as on the foot, so the head rolls gently as the picture's does; ruled dead level it read as drawn.
   */
  lumps: readonly (readonly [number, number, number])[];
  /** The fall of the cover from the middle line, upward and downward: two to the power of minus this, times the distance in half thicknesses, squared. */
  fallUp: number; fallDown: number;
  /** The thinner stretches along it [share, waves a frame's width, turn]: the cover is less there. */
  thin: readonly [number, number, number];
}

export const HAZE = {
  /** The part's name (parts/PARTS.json). */
  part: 'haze-band',
  /** The card: as wide as the stage's box and this many of its heights tall, so the soft edges have room. */
  tall: 3.2,
  /** The share of the card's half width and half height over which the cover goes to none at the card's own edges. */
  endFade: 0.7, edgeFade: 0.3,
  /**
   * Where the hour ring stands, the share of `disc.most` the ball's glass about the body keeps in the draw across the disc (the lead's D1788:
   * the lower half is a haze band seen through the disc, not the ball's glass darkened like a shadow). SEEN on iPhone at 1 PM with the whole
   * of it: the glass under the line stood darker than the band beside the ball, a dark bowl.
   * Cell Y3 (10:20 AM MT, the lead's D1806, 4): the band is no longer drawn outside the ball where the ring stands, so the glass under the
   * line has no band beside it to match; 0.7 to 0.5 (MEASURED iPad 1 PM at 0.7: the glass under the line 92, the sky beside the ball 125).
   */
  ringGlass: 0.5,
  /**
   * The low sun (the lead's D1736, 4: at 7:40 PM the frame's left stood near black under the band, 0.44 of the sky
   * above it where the day's is 0.50): the sun's height, in degrees, from which the band gives up some of its
   * thickness, the height at and under which it has given up its whole share, and that share.
   */
  low: [25, 10, 0.3] as readonly [number, number, number],
  /**
   * What the thickest haze leaves of the light behind it, red, green and blue: a slightly warm grey (the picture's
   * band is the sky's olive taken down and greyed, a little warmer than the sky). READ off the approved picture (Dec 11,
   * 2026): its band at its darkest is a little over half the sky's light beside it, so both layers at their thickest
   * leave 0.52 here. It was [0.13, 0.12, 0.1], which left under a fifth: one dark bar across the frame (KINDS' sweep).
   */
  /**
   * LAB (D1675, Dec 14, 2026, 4:54 AM MT). MEASURED on Desktop at 1 PM against the approved picture, on the screen's own
   * levels: main's band at its darkest stood at 0.75 to 0.79 of the sky above it, the picture's at 0.44 to 0.71. The
   * 0.52 above was read as a share of the screen's levels; the band takes its share of the LIGHT, before the screen's
   * curve, where a half comes out near three quarters. The picture's band in light: 0.18 to 0.27 of the sky, the same
   * in red, green and blue. At a tenth here the band stood at 0.37 to 0.50 on the screen and near black at 7:40 PM
   * (two stills); at 0.16 both layers at their thickest leave near a quarter. By eye beside the picture.
   */
  left: [0.16, 0.155, 0.145],
  /**
   * FIRM HEAD, RAGGED FOOT, DARKER TO THE LEFT (lab cells F1 to F5, Dec 14, 2026, 5:40 to 5:53 AM MT). SEEN on the
   * approved picture: the band's head is one firm level line and its foot is soft, lumpy and lighter; ours had a soft
   * head with the lumps on it and a firmer foot. So the falls are turned about (near layer 1.5 up, 2.6 down to 6 and
   * 1.2; far layer 1.1 and 1.6 to 3 and 1.4), the lumps stand on the foot, and the near layer's are greater (0.2 and
   * 0.11 to 0.36 and 0.2). MEASURED on the picture: the band at its darkest is 0.44 of the sky at the left and 0.71
   * at the right; ours was even. The near layer's `thin` wave is turned so its thick stretch lies left of the frame's
   * middle and across the body, its thin one to the right (0.5, 0.37, 0.7 to 0.6, 0.8, 0.87); the layer creeps 0.08 of
   * a width in a loop, so the lean holds the loop through.
   * Cell H1 (6:15 AM MT): the head softer and not ruled (near layer `fallUp` 6 to 3.5, far 3 to 2; near lumps 0.36 and
   * 0.2 to 0.3 and 0.16, now on both sides). MEASURED on Desktop at 1 PM: the band 0.50, 0.50, 0.68, 0.73 of the sky.
   * Cell K3 (6:48 AM MT, the lead's D1736, 3: "its upper edge reads as a ruled line"). MEASURED on the picture: its
   * head is not softer than ours was, it rolls; ours ran level under the big number. So the near layer's head falls
   * slower still (3.5 to 2.2), its short lumps are greater (0.16 to 0.24) and its middle a little lower (-0.05 to
   * -0.1) to keep the cut across the disc near the picture's (MEASURED: ours 0.13 of the ball under its middle, the
   * picture's 0.11). The far layer keeps one lump wave of its two (bytes, D1736, 1). The band's depth is as before:
   * 0.50, 0.51, 0.69, 0.73 of the sky.
   */
  /** The two layers (MOTION 3.13: \"creeps sideways in two layers\"): the near, dark body and the far, wide veil. */
  layers: [
    { cover: 0.9, creep: 0.01, middle: -0.1, sway: [[0.3, 0.43, 0.13], [0.14, 1.27, 0.61]], half: 0.5, swell: [[0.34, 0.61, 0.37], [0.2, 1.73, 0.82]], lumps: [[0.3, 2.3, 0.21], [0.24, 5.3, 0.57]], fallUp: 2.2, fallDown: 1.2, thin: [0.6, 0.8, 0.87] },
    { cover: 0.42, creep: 0.005, middle: 0.12, sway: [[0.3, 0.31, 0.52], [0.12, 0.93, 0.08]], half: 0.85, swell: [[0.2, 0.47, 0.91], [0.1, 1.31, 0.33]], lumps: [[0.16, 2.1, 0.74]], fallUp: 2, fallDown: 1.4, thin: [0.5, 0.53, 0.25] },
  ] as readonly HazeLayer[],
  /** The wind: the creep is for this many mph and under, times the wind over it, to `windMost` times at most (MOTION 3.13: wind sets the creep, x 1 to x 2). */
  windMph: 3, windMost: 2,
  /** The visibility: the cover is whole at this many metres and under, and `clearShare` of it at `clearM` and over (MOTION 3.13: visibility sets the band's density). */
  thickM: 4000, clearM: 16000, clearShare: 0.6,
  /**
   * By night (SEEN Dec 12, 2026, 4:05 PM MT on Now under Haze at 10 PM: a black sky with nothing of the haze in it, since
   * the band only takes light away and the night has none to take): the band is drawn a second time and ADDS a little
   * of the night's own light, a pale blue grey, where it is thickest. None with the sun at `wholeDeg` and over, whole at
   * `goneDeg` and under (the twilight of the kinds' suns, src/world/family/settings.ts KIND_SUN_NIGHT). Starting numbers,
   * read by eye; a first form.
   */
  /**
   * Graded, and dimmer (the lead's term of 5:37 PM MT, Dec 12, 2026: at 10 PM the band read as one flat grey stripe
   * across the frame): the night's light is none where the band covers `band[0]` and under and whole where it covers
   * `band[1]`, eased between, so it is brightest along the band's middle and falls away up and down, and the thin
   * stretches along it show; `glow` 0.008, 0.009, 0.012 to 0.0056, 0.0063, 0.0084. By eye.
   * By the band's THICKNESS, not its cover (6:31 PM MT the same day; SEEN at 1 to 1 on Desktop: eased by the cover, 0.3 to 1, the
   * band still had a flat middle about 100 px tall and a hard lower edge, since the cover is near whole right across the
   * middle): `band` is now the thickness (the natural logarithm of what the band lets through, turned over) at which the
   * light is none and at which it is whole; the two layers at their thickest come to 2.85, under `band[1]`, so there is no
   * flat top. `least`: the least the band is taken to let through, so the logarithm is of a number over nothing.
   * `thin` (the lead's D741, 7:45 PM MT the same day: on iPhone the lit ribbon lay across the hour ring and faded inside
   * the frame): the share of the layers' thinner stretches the night's draw keeps. The day's draw keeps them whole.
   * `lumps` and `head` (lab, Dec 14, 2026) kept the night's ribbon level and soft-headed while it lay across the Moon;
   * with the ribbon under the Moon's foot (`drop`) they went for the bytes (the lead's D1736, 1).
   * `drop` (the same lab, 5:58 AM MT): how far under the day's place the band lies by night, in heights of the
   * stage's box, the dark band and the lit ribbon alike; `dropDeg`: the sun's heights at which it begins and is whole,
   * eased between, so it is down before the Moon begins to show at 3 degrees under (MEASURED at 8:50 PM with the dark
   * band left at the Moon's middle: the crescent at its middle 37 where main's is 56). MEASURED at 10 PM with the ribbon where the day's band is, across the Moon's middle: the glass gathered
   * it into one level line across the unlit side again (the brightest row 3.1 levels over its neighbours on iPhone, 2.3
   * on iPad, 1.7 on Desktop; main's was 5). Dropped, it lies under the Moon's foot on every size, where main's lay on
   * Desktop alone.
   */
  night: { wholeDeg: 0, goneDeg: -6, glow: [0.0056, 0.0063, 0.0084], band: [0.05, 3], least: 0.02, thin: 0.25, drop: 0.65, dropDeg: [0, -3] as readonly [number, number] },
  /**
   * THE BAND ACROSS THE DISC (LAB, D1675, Dec 14, 2026, 4:56 AM MT). SEEN on the approved picture: the band lies across
   * the peach disc's lower half and takes from it as it takes from the sky (MEASURED there: the disc's lower half at
   * 0.26 to 0.36 of its upper half's light), so the body reads as standing IN the haze; ours stood whole and bright
   * before a band that passed behind it. After the glass the band's card is drawn once more by day, across the body's
   * disc alone. `row`: the stage's row of the body. `share`: the disc's radius as a share of that row's box width
   * (MEASURED on Desktop: the disc 103 px, the box 277 px wide). `edge`: the share of the radius over which it ends.
   * `most`: the share of the band's own cover it takes there. `firm`: the band's cover at which the disc's cut begins
   * and at which it is whole, so the band's soft head is one line across so small a disc, as the picture's is.
   * THE WHOLE BALL (cell G1, 5:17 AM MT the same day). SEEN at 1 to 1: with the band behind it the ball's clear glass
   * stood dark all round the disc (MEASURED 75 where the sky beside it is 101: a glass ball turns what stands behind it
   * over, so the band filled it), where the picture's glass is clear over the band's head and dark under it, the band's
   * line straight across glass and disc alike. So in the pass behind the glass (the second of `passes`) the band is left out of the ball's disc by day,
   * and after the glass it is drawn across the whole ball: `share` is now the ball's radius (MEASURED 164 px).
   * GLASS AND BODY APART (cell G4, 5:37 AM MT the same day). MEASURED on G3, Desktop 1 PM: the glass under the band
   * stood at 47 where the band beside it is 59 (the picture's two are one: 93 81 68 and 90 83 72), and the disc's
   * lower half at 153 105 54 where the picture's is 140 97 73, more orange. So `most` is now the clear glass's share
   * (0.95 to 0.79, then 0.83: at 0.79 the glass under stood at 66 where the band beside it is 59; reckoned from those two levels in light) and `body` is the peach body's own disc: its radius as a
   * share of the row's box (0.384, as S8 had it), its edge as a share of the ball's radius, its own share of the
   * cover, and what the band leaves of its light, red, green and blue (reckoned from the two lower halves in light).
   * THE MOON'S SEAT (the lead's D1706, 5:39 AM MT the same day). SEEN at 8:50 PM: the Moon stands at the body's seat
   * while the body is still going, and the draw across the ball took from the crescent's low part. The disc
   * gave way to the Moon's row by that row's share shown (`yields`, `yieldBy`) until the whole band went down with
   * the night (`night.drop`, below): with the band under the Moon's foot nothing of it stands across the ball, and the
   * two names went for the bytes (the lead's D1736, 1).
   * THE SOFT LINE (LAB, the lead's D1796, 9:33 AM MT the same day). SEEN at 1 to 1: ours was a crisp line through a
   * small disc and its lower half rose brown, the picture's a soft change into a darker peach. MEASURED on iPad at
   * 1 PM: the line's fall 0.20 of the ball's radius where the picture's is 0.27, the lower half 141 104 78 where the
   * picture's is 130 94 71. `firm` 0.6, 0.8 to 0.48, 0.81 (fall 0.29) and `left` 0.13, 0.13, 0.28 to 0.08, 0.1, 0.26
   * (lower half 125 95 74).
   * THE SLOW FALL (LAB, the lead's D1806, 10:07 AM MT the same day). MEASURED from the body's own middle: the
   * picture's line lies 0.23 of the body's radius under it and its lower half falls slowly, 0.72 of the upper half's
   * light just under the line to 0.55 at the foot; ours lay at 0.12 and stood flat at 0.53. `firm` to 0.6, 0.87 (the
   * band's cover across the disc ends near 0.82, so the cut is never whole and the foot is the darkest) and `left`
   * to 0.05, 0.055, 0.25: 0.76 just under the line to 0.55 at the foot, the lower half 137 97 72 for the picture's
   * 144 100 75. Cell Y3 (10:20 AM MT): the line had come to 0.30 under the middle; `firm` to 0.585, 0.86 and `left` to
   * 0.06, 0.065, 0.26. Cell Z5 (10:33 AM MT): the family row's amber took more blue (`tint`, there), which took the
   * lower half's blue down; `left` to 0.06, 0.1, 0.55. MEASURED on iPad at 1 PM: the upper half 224 180 128 (the
   * picture's 224 180 129), the lower half 132 97 76 (144 100 75), the fall 0.99, 0.96, 0.83, 0.65, 0.56 down the
   * body for the picture's 1.00, 0.98, 0.82, 0.67, 0.59.
   * THE WISP (LAB, the lead's D1806, 4, 10:48 AM MT the same day: the creep "must read at real speed in a clip").
   * The cut reads the band at the disc's own middle, so nothing slid sideways across the disc: MEASURED over one loop
   * on iPad, the line rode 0.09 of the body's radius and the sky beside the ring changed 1.1 levels. `wisp`: a
   * leaning stretch of thicker and thinner haze slides across the cut at the near layer's own creep times the wind
   * (MOTION 3.13's 1% of the width a beat; 3.13: "the peach disc dims and clears ... as thicker haze passes it"),
   * one a loop. It changes the cut by `share` of the cut times what the cut leaves, so nothing over the line (the
   * line stays level) and less at the deep foot; `lean` is its lean down the disc, in turns of the sine a radius of
   * the ball. Tries, each SEEN on one loop's frames on iPad or on stills of three sizes: waves to the frame's width
   * under the cut's firming (15, 26, 24 to a width): the line tilted, and on iPhone upright dark bars stood in the
   * lower half; a share of the cut alone (0.07): a dark blue smudge at the foot. Then this.
   * Cell G (11:43 AM MT): `share` 0.12 to 0.16 and the wisp is weighed by `over` less the cut (1 before), so it
   * still tells at the deep foot. MEASURED on 121 frames of one loop at real speed on iPad: the lower half's
   * middle 111 to 125 (near 6 parts in 100 either way; 3.13's word is 5), its left less its right -5 to +7 levels
   * (-1 to +4 before): the thicker stretch is seen to come in from one side and leave by the other, slowly.
   * THE LIMB (the same cell). SEEN at 4 to 1: a blue line on the body's lower limb, the cut's blue on the pale limb.
   * `body.share` 0.384 to 0.378: the limb's last px takes the glass's cut, a pale line as round the upper half.
   */
  disc: { row: 'haze-orb', share: 0.6, edge: 0.03, most: 0.83, firm: [0.585, 0.86], wisp: { share: 0.16, over: 1.12, lean: 2 }, body: { share: 0.378, edge: 0.012, most: 0.95, left: [0.06, 0.1, 0.55] } },
  /** The passes it is drawn in: the sea's image and what lies behind the glass; after the glass, the veil before the Moon alone (D687, ./veil.ts). */
  passes: ['mirror', 'behind', 'front'],
} as const;
