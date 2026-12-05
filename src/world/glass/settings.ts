// Named settings of the glass and the vapour inside it. A number the kit names by a config key is read from the config, never from here.

export const GLASS = {
  ior: 1.52, // kit/03-METHOD.md, 1. Glass, numbers
  waterIor: 1.333, // same
  // The wall. A look setting, set from the approved picture (lead's ruling, Dec 5, 2026), not from METHOD's 4%.
  // Source: references/approved/screens/desktop, Desktop 01 Now, at full size (2 px to a CSS px). From the outline inward
  // the rim is a bright line, a dark line and then the inner wall's bright line. The first two together are 26, 28 and
  // 26 px wide on the left, top and right lobes, whose radii are about 110, 175 and 120 px (0.24, 0.16 and 0.22 of the
  // radius). The width is the same on a small lobe and a large one, so the wall is one thickness, as blown glass has:
  // 27 px, 13.5 CSS px, 18 mm at the picture's 0.74 CSS px to a mm. wallShare is its upper bound on a small lobe.
  wallM: 0.0145,
  wallShare: 0.24,
  // A front lobe's edge where it crosses the body behind it (lead's ruling D51: one cast body). Source: the same picture,
  // four inner edges read at full size: a bright line 2 to 4 px and a dark line 4 to 7 px, 6 to 10 px together, 3 to 5
  // CSS px, about 5 mm. seamBehindM: how much of the body must stand behind a lobe, on the view ray, for its edge to
  // count as a seam and not as the outline (from, to; starting numbers).
  seamM: 0.004, seamBehindM: [0.0, 0.06],
  // seamOut: a crease between two lobes side by side is a seam too. The test steps outward across the view ray by
  // `past` times the pixel's distance inside its face's own outline plus `moreM`; if the body still stands there, the
  // place is a seam and not the outline. Asked within `walls` walls of that outline (full to the first, none by the second).
  seamOut: { past: 1.5, moreM: 0.004, walls: [1.3, 1.6], softPx: 2.0 }, // softPx: the test's answer fades over this many pixels (the large cloud asks its lobes; a dressed mesh takes four reads this far apart)
  seamLine: 1.0, // starting number: the first line's share at a seam, where the band and the second line are not drawn
  rimSplit: 0.006 / 0.52, // index spread 0.006 either side of 1.52, as a share of the bend; same
  absorbPerM: [1.2, 0.6, 0.4], // starting number: a faint tint on a longer path in glass; clear glass takes a few percent over its two walls, not more
  reachM: 2.5, // starting number: how far behind the glass the leaving ray is landed on the picture
  // The small bodies' glass (lead's ruling D80; kept by the family's builder, src/world/family). Each is a default that
  // leaves every large body as it was: floorM, the least radius a face is bent by (a dress may name a smaller one, so a
  // ray, a drop or a small ball bends by its true radius); slabReachM, how far behind a slab's far face the picture is
  // read (what lies right under a plate is seen, shifted a little); smallReachM, the same for a small solid's ball.
  floorM: 0.02, slabReachM: 0.0, smallReachM: 2.5,
  // bodyLod: the level of the sky's soft copy a small solid with a body reads where its read is blurred (dress: blur).
  bodyLod: 6.0,
  // slabMirror: the least share of the sky's mirror on a slab's flat face; 0 leaves Fresnel's own.
  slabMirror: 0.0,
  // slabDew: the share of the sky's dome a slab's flat face scatters to the eye; 0 leaves it bare glass.
  slabDew: 0.0,
  singleReachM: 0.6, // starting number, single-surface route
  // The glass's bright lines (lead's ruling D63). Every one is the ONE body of light() (the sun, or the moon): its
  // direction, its colour and its strength of the instant, dimmed by the sky's cover over it; each is exactly zero when
  // that light is zero. Three named terms of one part, starting numbers set against approved Desktop 01:
  // sunLine: the light the wall carries round and lets out at the outline, in closed form (not traced): by the wall's
  //   path along the ray, times a forward lobe about the sun's direction. gain; tight, the lobe's power; turn, how far
  //   the wall turns the ray outward for that lobe (a share of the face's own direction beside the view ray's), so
  //   the side of the body toward the sun is the bright side; sharp, how fast the first line falls inward from the outline.
  // sunLineSecond: the same light where the path just reaches the hollow, the second line one wall inside the first:
  //   its share of the first, and its width as a share of the wall.
  // sunGlint: the sun's own mirror image on the outer face, sharp: gain, and the power that sets its size on the face.
  // sheen: the sky's mirror image, at the true Fresnel share times this (1 is the plain figure).
  // The wall reads as thick clear glass (lead's mail of 2:51 AM, a to d), so the lines stand by the wall's place under
  // the pixel (0 at the outline, 1 where the hollow begins) with soft edges, set against five profiles of Desktop 01
  // (lab/glass/wall-profiles.py): lineFirst, the first line: full to `from`, down to `floor` by `to`; lineWall, the
  // wall's own band, lighter than the sky outside: up over [0], [1], down over [2], [3]; lineSecond, the second line:
  // its place and half width. Between the band and the second line the wall is left dark.
  // sunLine's first, wall, second: the sun's shares in the three shapes; floor: its share all across the wall, so the
  // side toward the sun has no dark line (the picture's has none: 127 at its lowest between 221 and 241).
  // skyLine (an addition to D63): the sky's whole dome, cool, all round the outline, read from the panorama's soft
  //   copy at level `lod` (a few texels for the whole dome) on the side the face looks to, lifted toward the zenith by
  //   `lift` (a share of straight up, so the read is of the dome and not of the horizon's band); exactly zero when the sky is black.
  //   gain; wall, second, inside: its shares in the band, in the second line and over the hollow (the clear inside
  //   stands a little lighter than the sky behind it).
  // The shapes by the picture's top profile, in walls from the outline (a wall is about 27 px of the desktop picture):
  // the first line full to 0.07 with a shoulder to 0.28, a dip at the sky's own value, the band rising at 0.44 to its
  // peak, a lower plateau to 0.7, a dark line to 1.05 where nothing is added, the second line at 1.15.
  // Since the lead's D93 (the wall as clear glass between thin bright lines) the numbers below are no longer those
  // places: the band rises over 0.5 to 0.6 and falls over 0.76 to 0.88, the second line stands at 1.22, a wall is
  // about 20 px of the desktop picture, and the sun's light takes only the thin parts of the three shapes (the first
  // line's crisp part, the band's leading peak, the second line), so nothing between the lines clips to a pale band.
  // lineFirst: full to `from`, gone `soft` further in; its `shoulder` share stays to `to`, falling over `toSoft`.
  // linePeak: the band's bright leading part ends at `to`, falling over `soft` to the `plateau` share.
  // Piece 11 (D118: one thick clear rim, wide soft bands): each band keeps a sharp outer edge two pixels wide and a
  // soft inward tail, as the picture's do.
  // sunLine.far: the sun behind the body, come through the glass, in the first line on the side of the outline that
  // faces away from it; farTight: how closely that keeps to the side straight across from the sun; farShoulder: how
  // much of the first line's shoulder it keeps (0 is the crisp part alone). farFill: with that line a faint warm fill
  // of the whole wall on that side (a share of `far`), kept by farFillTight to the point straight across from the
  // sun and gone over the wall's last farReach share (the picture's far rim glows warm through its wall low on that
  // side). band: how much of the sun's light takes its own wide band in place of the band's leading peak alone;
  // bandTo, bandSoft: where that wide band ends (the picture's band on the sun's side is pale and wide, 9 to 17 px
  // of a wall of 17 px, where the top's has fallen to its plateau).
  // skyLine.domeLift: how far above the face's own direction the dome's colour is read (its hue alone: the high sky's
  // blue, where the low sky's pinks made the lines lilac; the brightness stays that of the sky the wall looks to).
  // Piece 15 (the lead's D195: a thin wall, a bright line, a narrow darker band, a second line). MEASURED on
  // Desktop 01 across the right lobe's side (row 520): the first line 150 over 6 px, the band between at 118 (the
  // sky beside it 51), the second line 148 at 21 px, then the clear dark body; and on the sun's side the dips at 127
  // and 155 and the second line at 220. So: the wall is thinner (wallM 0.0145 to 0.011, thickest on top), the sky's
  // band between the lines is all but left out (skyLine.wall 0.7 to 0.1; the sun's keeps its own), the band's shape
  // is its leading peak alone (no plateau), the wall's floor of sky light stands higher (lineFirst.floor 0.03 to
  // 0.16: the band between is darker, not dark), the second line stands full (skyLine.second 1 to 3, sunLine.second
  // 0.8 to 3), the sun's light keeps a floor through the wall on its own side (sunLine.floor 0 to 0.3), and the
  // far side's wall is warm with the sun come through the body (far 0.6 to 1, farTight 3 to 2, farFill 0.02 to
  // 0.08, farFillTight 12 to 4). The sun's colour is light()'s; nothing here has a colour of its own.
  sunLine: { gain: 5, tight: 12, turn: 1.0, sharp: 8.0, first: 0.35, wall: 6.5, second: 0.8, floor: 0, far: 0.6, farTight: 3.0, farShoulder: 0.8, farFill: 0.02, farReach: 0.4, farFillTight: 12.0, band: 0.8, bandTo: 0.86, bandSoft: 0.12 },
  skyLine: { gain: 30, lodThere: 4.0, lod: 5.0, lift: 0.05, domeLift: 0.6, wall: 0.7, second: 1.0, inside: 0.012, side: 0.5, under: 0.1, underFloor: 0.7 },
  lineFirst: { from: 0.07, soft: 0.12, shoulder: 0.05, to: 0.45, toSoft: 0.3, floor: 0.03 },
  lineWall: [0.49, 0.63, 0.76, 0.88],
  linePeak: { to: 0.64, soft: 0.16, plateau: 0.2 },
  lineSecond: { at: 1.22, width: 0.07 },
  // sunCore: the sun's heart on the rim (the two flares), a soft spot inside the wall: gain is the sun's light at its
  // middle (many times white, so it clips pale and the glow stands round it), halfDeg the half angle of outline it
  // takes, at the place in the wall its middle stands (in walls), reach how far to either side of that place it
  // stands (in walls; at + reach under 1, it stays in the wall), tight how fast it falls (the light at squared
  // distance q, 1 at the bound, is 1 / (1 + tight * q)^2 of the middle's: a long tail), end the last share of its radius over which what is left goes to nothing, lift
  // how far it is raised toward the top of the outline from the sun's own side (a share of the up direction; FITTED
  // to where the picture's two flares stand).
  sunCore: { gain: 25000, halfDeg: 3.5, at: 0.45, reach: 0.5, tight: 410, end: 0.3, lift: 0.45 },
  sunGlint: { gain: 30, tight: 400.0 },
  // touchRing: the ring of light of a press (MOTION 9.6), starting numbers. gain: its strength as it leaves the point
  // touched, falling to nothing as it reaches its end. reach: its last radius as a share of the body's width. wide:
  // the ring's own half width as a share of that radius.
  touchRing: { gain: 0.3, reach: 0.6, wide: 0.035 },
  sheen: 1.0,
  // milkFill: the sky's fill that lights a small body's vapour by formula (the milk of the SOLID branch): the gain,
  // and the zenith's, the horizon's and the sea's shares of light(). The glass's own numbers (the lead's D167): they
  // were read from the large cloud's vapour's settings, so each new fit of that vapour moved every small body. They
  // stand at that vapour's numbers of the fifteenth join (its 76258e8), the ones the lead's eye last took.
  milkFill: { gain: 0.42, zenith: 300, horizon: 0.05, sea: 0.4 },
  innerMirror: 1.0, // starting number: the share of the inner wall's mirror that is drawn (1 is the plain Fresnel figure)
  // faceSky: the sky's soft mirror over a lobe's whole face. lod is the soft copy's level, gain its strength at the
  // rim, middle the share of it left in the middle of a face, tight how fast it falls from the rim inward.
  faceSky: { lod: 4.0, gain: 3.5, middle: 0.15, tight: 2.5 },
  // Where a face looks for it: forward is the lean toward the view ray, low the share of the face's up or down kept
  // (less than 1 holds the look toward the low sky), rise the walls over which it comes in past the second line, wall its share over the wall itself, under its share on a face that looks straight down (it is turned to the sea, darker than the sky; a crease under the body stays one thin line, not a band of sheen), seam its share at a seam between lobes where the face does not look up (the sky lights a shoulder; a crease at the side is one thin line).
  // faceSun: the sun's own share in it, on the faces that look toward the sun: its gain and how tight its lobe is;
  // wall its share over the wall itself; rim how fast it falls from the rim inward (it has no share in the middle of
  // a face: the picture's lobes are clear deep blue in their middles, 26, 51, 84 high in the top lobe).
  faceSun: { gain: 1.7, tight: 12, wall: 1.6, rim: 5 },
  // faceBand: the pale band just inside the second line: its share, where it ends (in walls) and how softly; `side`
  // is the share of it left on a rim that faces sideways or down (the picture's band is pale on top of a lobe).
  faceBand: { gain: 3.5, to: 1.7, soft: 0.8, side: 0.4 },
  // back: the share of the face's sky that is the far wall's mirror (the side of the look turned over): FITTED on the
  // far side's body and the sun's side's of Desktop 01 (0.6 stood too pale on the far side).
  faceLook: { forward: 0.5, low: 0.3, rise: 0.1, wall: 0, under: 0.2, seam: 1.0, back: 0.3 },
  // The wall as a lens: bend is how far (as a share of the view ray) it looks aside at its two edges, own the share of
  // the looked-at sky's own colour in the lines (the rest is the dome's colour at that brightness).
  wallLens: { bend: 0.8, own: 0.3 },
  // The blown wall: its thickness at the low point and at the top of the body, as shares of wallM, the swell's share
  // and its two waves (turns per metre along three axes, and the second wave's phase); leanPerM: how much thicker it
  // is per metre across the body (the picture's wall is about a fifth thicker on its far side than on the sun's).
  // Piece 15: thickest at the top, as the picture's is (its second line 31 px in on the top lobe, 21 to 22 px at the
  // two sides), and no thicker on the far side than on the sun's (leanPerM 0.5 to -0.1: MEASURED 21 px against 22).
  wallPool: { low: 1.1, top: 0.88, swell: 0.45, leanPerM: 0.5 }, wallWave: [17.0, 11.0, 23.0, 1.3],
  // lineBreak: the inner lines (the wall's own and the second) are broken, as the picture's are: `share` is what is
  // left of them where they break off, `scale` the breaking waves' count against the wall's own waves, `from` and `to`
  // the part of those waves' product (0 to 1, a half where either wave is at rest) over which they come back to full.
  lineBreak: { share: 0.45, scale: 1.5, from: 0.42, to: 0.58 },
  // How far the lines' width follows the face's turn: 0 keeps one width all round, 1 gives the width of a face of
  // radius refM everywhere (so a tighter face draws them thinner and a slower one wider).
  wallTurn: { refM: 0.1, share: 0.5 },
  curveStepM: 0.003, curveShare: [0.2, 1.5], // starting numbers: the step the face's bend is read over, and the least and most of the lobe's own radius it may come to
  normalStepM: 0.0006, // starting number: the step the surface's slope is read over, well under a seam's width
  fitToleranceM: 0.0004, fitPasses: 3, // starting numbers: the mesh is fitted to the seen box again while it misses by more than this
  // ONE SHELL (the lead's piece 15): the large cloud's wall is placed by the whole body's outline on the view ray and
  // not by each lobe's own turn (shellFace in shaders.ts). wall: the share of that reading (1: all; 0: lobe by lobe,
  // as before). sheen: the share of the lobe's OWN normal the mirror image of the sky and the sun's glint keep, which
  // is what still tells one lobe from the next (a thin bright line where a lobe turns away before another).
  // side: the first share of the shell's turn over which a face takes its side (up, level, down) for the lines that
  // read one; under it the face looks at the eye and has none.
  // calm: between two lobes' middles their ways outward cancel; the shell is flat to the eye where the mean way is
  // shorter than this (as a share of a lobe's radius), so nothing spins about that point.
  // rimWhole: the share by which a nearer lobe's rim keeps its whole wall over the lobes behind it (1: no seam there).
  rimWhole: 1,
  // rimCover: a lobe passes behind its neighbour, and its rim ends at the meeting, where the neighbour's centre
  // stands nearer the eye than its own by nearM metres (none below the first, wholly from the second) and the point
  // stands within closeM metres of the neighbour's round face (rimBehind in shaders.ts). line: the share of its
  // first line the lobe behind keeps at the meeting (0: no thin wire beside the nearer lobe's rim).
  rimCover: { nearM: [0.027, 0.034], closeM: 0.03, line: 0 },
  oneShell: { wall: 0, sheen: 1, side: 0.5, calm: 0.25 },
  // smoothK: how round a crease between lobes is (the mesh, the shader and the vapour's hollow read the one number).
  // MEASURED on the approved Desktop picture's outline (lab/glass/fillet.py): its creases take a disc of 18 px and
  // none of 22 px (0.012 to 0.015 m at this size); at 0.012 ours took none over 9 px, at 0.02 the right crease takes 18.
  smoothK: 0.02,
  crease: [0.004, 0.03], // starting numbers, metres: the large cloud is at a seam from and to this much further in from the whole body's outline than from its own lobe's (see insideLobes)
  // lens: the world far behind the large cloud is bent by the whole body as one lens, so the bow does not jump at a
  // seam: roundM the wide roundness the lobes are joined over for it, share how much of this reading is taken (1 all),
  // from and to the wall's places over which it comes in (the wall's own lines keep each lobe's bend). Starting numbers.
  lens: { roundM: 0.15, share: 1, from: 1.0, to: 1.6 },
  // The share of the bow's light the glass shows of the bow behind it (the picture's bow stands below and behind the
  // cloud and is not drawn through its body). A starting number, by eye against the approved picture.
  bowThrough: 0.25,
  // The vapour's half-size route keeps each start's distance from the eye less (the middle's distance less this share
  // of the sculpture's width), so a start reads about this share of the width and a place with no start, 0, reads far.
  vapourKey: { backShare: 1 },
  // fold: the join between two lobes. reach: over how many of the join's roundness (smoothK) beside a fold the lines'
  // width is still the lobe's own radius's and not the face's bend's; sky, sun: the one soft line of light along the
  // fold's middle, as shares of the sky's and the sun's line. Starting numbers, by eye against the approved picture.
  // thin: the crease's line stands where the two nearest lobes' faces are equally far, over this share of smoothK.
  // Piece 15: wider and fainter (thin 0.21 to 0.4, sky 0.8 to 0.5, sun 0.6 to 0.5): at 0.21 the line read as a drawn wire.
  fold: { reach: 2.5, sky: 0, sun: 0, thin: 0.4 },
  seamFace: 0.6, // the share by which a seam's wall takes the face's light as the face just past the second line does (0: the wall stays clear, a dark sliver)
  seamThrough: 1, // the share of a seam's wall that shows straight through to what is behind and is not thrown back (1 all)
  radiusBlendM: 0.03, // over what distance a face's radius turns from one lobe's to the next through a seam
  meshDetail: 44, // starting number
  ontoShape: 4, // starting number: the steps that move a drawn point of the large cloud from its mesh onto the lobes' smooth shape
  routes: ['full', 'single', 'light', 'three-transmission'],
  // The most pieces one dressed mesh may name (GlassMesh.piece): the length of the vertex shader's list of places.
  piecesMost: 8,
  // The large cloud's cover at its outline, device pixels: the width its face fades into the picture behind by
  // (outlineCover in shaders.ts). MEASURED on a Desktop still, Dec 5, 2026: the outline's crossings that are partial
  // (lab/glass/outline-partial.py) 4.4 % with none, 30.6 % at 1, the approved picture 43.5 %; the frame's time the same.
  // With the one shell (piece 15) the cover reads the surface's own turn (the shell's face gave 17.2 %): 28.4 % at 1.
  outlineCoverPx: 1,
  // The cover is kept from a point whose sight still passes through the body further on (a join's round before another
  // lobe showed the picture behind as dark dashes, seen at 4x, Dec 5, 2026): steps of stepM metres along the sight,
  // the body counted as there once the lobes' shape is softM inside, where the sight has left the body before or
  // the step is further than chordM. chordM is longer than the chord of a sight half a pixel inside the body's own
  // outline (about 0.028 m on the flattest lobe at Desktop), so the true outline keeps its cover.
  outlineBeyond: { steps: 15, stepM: 0.0125, chordM: 0.04, softM: 0.002 },
  chosen: 'full',
};

// Lobes of the test cloud, read by eye off references/approved/showcases (Rain With a Rainbow):
// x, y, z of the centre and the radius, in metres before fitting to world.sculptureWidthM.
export const CLOUD_LOBES = [
  // a back row and a front row, so the front lobes stand out of the body and the seams between lobes face the eye
  [-0.05, 0.47, -0.035, 0.126],
  [0.11, 0.435, -0.035, 0.098],
  [-0.215, 0.35, -0.01, 0.085],
  [0.218, 0.345, -0.01, 0.082],
  [-0.115, 0.335, 0.03, 0.1],
  [0.115, 0.335, 0.025, 0.098],
  [0.0, 0.36, 0.05, 0.118],
  [-0.03, 0.4, -0.02, 0.11],
];
