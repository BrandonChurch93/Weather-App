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
  // seamBehindCloud: the share of that measure the large cloud takes (0: none). MEASURED by trial on the close-up,
  // Dec 5, 2026: with the joins round (smoothK 0.045) the measure cut hard pieces at the dome's foot, at the left
  // join and round the mass's right side; with it off they are gone. The small bodies keep the measure whole.
  // Dec 12, 2026, 4:07 AM MT: 1 again. With the joins tight (smoothK 0.014) the front left lobe's edge at the notch
  // under the dome counted as the free outline, and its wall stood as a hard dark piece of bare sky before the
  // mass (MEASURED on Desktop Now, Rainbow, frame 240: about 45 by 35 px at 1087 to 1132, 493 to 528, the same with
  // the mesh twice as fine and with the vapour off). With the measure on, the edge is a seam there and shows the
  // mass behind it.
  seamBehindCloud: 1,
  // seamBehindSoft: a lobe behind counts from its own round outline inward, whole this share of the roundness of a
  // join (smoothK) in, so the measure cuts no hard piece where the ray first meets it (the pieces of Dec 5: MEASURED
  // on the same still, teeth along the lower left rim with a hard start, none with 0.5). A starting number, by eye.
  seamBehindSoft: 0.5,
  // seamOut: a crease between two lobes side by side is a seam too. The test steps outward across the view ray by
  // `past` times the pixel's distance inside its face's own outline plus `moreM`; if the body still stands there, the
  // place is a seam and not the outline. Asked within `walls` walls of that outline (full to the first, none by the second).
  seamOut: { past: 1.5, moreM: 0.004, walls: [1.3, 1.6], softPx: 2.0 }, // softPx: the test's answer fades over this many pixels (the large cloud asks its lobes; a dressed mesh takes four reads this far apart)
  seamLine: 1.0, // starting number: the first line's share at a seam, where the band and the second line are not drawn
  rimSplit: 0.006 / 0.52, // index spread 0.006 either side of 1.52, as a share of the bend; same
  absorbPerM: [1.2, 0.6, 0.4], // starting number: a faint tint on a longer path in glass; clear glass takes a few percent over its two walls, not more
  reachM: 2.5, // starting number: how far behind the glass the leaving ray is landed on the picture
  edgeHold: [0.3, 0.6] as readonly [number, number], // a sight bent past the frame's side reads the picture turned over at that side up to the first share of the frame outside it, and the sky's formula from the second on (between: a mix); before, the formula from the side on (a plain band in the outermost pillars of This Week)
  wideJoin: 0.15, // a ball's wide sight (the dress's seenWide) reads the picture from this share of the frame inside its side and the sky's and the sea's own rule at the side and past it (by eye, Moon, Desktop, frame 0)
  wideFrame: 1.77, // a ball's wide sight is read whole in a frame this wide for its height or wider (Desktop is 1.778) and squeezed about the ball's middle by the share a frame is narrower (by eye, Moon, iPhone and iPad, frame 0)
  wideSea: 0.3, // a ball's wide sight reads the picture's sea only just under the level sight: from this fall of the sight down (its y) it reads the sea of the sky's soft copy alone (by eye, Moon, iPhone, 1 PM by day)
  wideSoft: 3, // the level of the sky's soft copy a ball's wide sight reads past the picture (0: the copy as it is, where the low light's glow stood in the Moon screen's ball as a pale patch with its image in the sea; by eye)
  farHold: 0.3, // a read of the picture through the glass is not taken where it would land further from its pixel than this share of the frame: the wall's bent read past it keeps the sky (row 318)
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
  // places (fault 64, set against the close-up's profile at the dome's top, lab note of 11:25 PM: the picture's
  // lines stand at 8, 20 and 44 px from the outline where a wall is about 43 px): the band rises over 0.38 to 0.45,
  // keeps half its peak to 0.6 and falls by 0.74 (so the dark line before the second is as narrow as the picture's,
  // about 5 px of Desktop 01), the second line stands at 1.05, the first line is gone by 0.13; a wall is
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
  sunLine: { gain: 5, tight: 12, turn: 1.0, sharp: 8.0, first: 0.35, wall: 6.5, second: 0.8, floor: 0, far: 0.6, farTight: 3.0, farShoulder: 0.8, farFill: 0.02, farReach: 0.4, farFillTight: 12.0, band: 0.8, bandTo: 0.72, bandSoft: 0.12 },
  // inside 0.012 to 0 (Dec 6, 2026; the lead's order of 5:59 AM MT): over the hollow the sky is read by the wall's bent
  // look, which there crosses the horizon's bright band at one height, so the share stood as one pale level band low
  // across the front body, over the vapour (MEASURED on iPad 01 at frame 600, the lines drawn alone, rows 730 to 760:
  // 14,20,26 of 255 with it, 5,3,2 without, level from end to end). The picture's clear inside is not lighter than its sky.
  skyLine: { gain: 30, lodThere: 4.0, lod: 5.0, lift: 0.05, domeLift: 0.6, wall: 0.7, second: 1.0, inside: 0, side: 0.5, under: 0.1, underFloor: 0.7 },
  lineFirst: { from: 0.05, soft: 0.08, shoulder: 0.05, to: 0.45, toSoft: 0.3, floor: 0.03 },
  lineWall: [0.38, 0.45, 0.6, 0.74],
  // wallBy: the large cloud's own wall by layout, where the approved pictures differ (the small bodies keep the
  // shared numbers above). A layout that names nothing draws the shared wall to the bit. What may be named: the first
  // line's place (lineWall), its peak (linePeak), the sky's line's two gains (sky), the lines' dimming where the face
  // turns from light()'s sun (facing: the share, the least; as a dress's rimFacing), and how far the wall's look is
  // bent across it (lookBend, in place of wallLens.bend).
  // MEASURED Dec 6, 2026, on iPad 01's dome top at frame 600: the first line's share is a level band from the outline
  // to about 0.45 of the wall; its 4 px bright peak is the sky's COLOUR, not the share: the wall looks down at its
  // outline, straight through at its middle and up at its inner edge (wallLens.bend 0.8), and crosses the horizon's
  // bright band at about 0.4 of the wall. With lookBend 0.08 the band is level.
  // A filled pale band on iPad and iPhone (lineWall [0, 0.08, 0.75, 0.95], lookBend 0.08) was tried and struck by the
  // lead (5:46 AM MT): the picture's 16 px pale band is several thin bright curves with sky between them, and a
  // filled band reads as a matt ribbon. The layered lines are the order; until then iPad and iPhone keep the shared wall.
  // layers (the lead's eye of Dec 11, 2026, 4:04 PM MT: the wall between the two rim lines is dark; the order of Dec 6:
  // the picture's pale band is several thin bright curves with sky between them, never a filled band). span: the part of the wall
  // they lie in (from, to; the dark gap between the first line's band and the second line); count: how many; share: their part of the sky's line;
  // sharp: how thin (the power of the wave); sun: their part of the sun's line. A layout that names none draws none.
  // carve (the lead's eye of Dec 11, 2026, 5:09 PM MT: "the wall is still one grey band"): the first line's own band
  // (lineWall) is cut into `count` thin curves by `depth` of itself, `sharp` the power of the wave; 0 deep: a filled band.
  // floor: the wall's own floor of sky light for this layout (GLASS.lineFirst.floor where none): the sky between the
  // curves is not a dark band (the lead's order of 4:41 PM MT, the dark band).
  // Dec 11, 2026, 5:35 PM MT (the lead's order of 4:41 PM MT, then iPad and iPhone): iPad and iPhone take Desktop's
  // wall whole (sky, lineWall, layers, carve, floor) and keep their own facing. Starting numbers, one still each.
  // Dec 11, 2026, 5:50 PM MT (the lead's order of 5:28 PM MT, the dark band): between the outline's line and the
  // second line the wall is DARK, as the picture's is, with one thin sheen in it: carve count 1, depth 1.0, sharp 6;
  // floor 0; the layers at share 0.2, sharp 4. Before: carve count 2, depth 0.75, sharp 1.5; floor 0.12; layers share
  // 0.6, sharp 2 (a pale grey ribbon, the lead's eye: "the right wall is one grey band").
  wallBy: {
    // Dec 11, 2026, 7:05 PM MT (the lead's order of 6:41 PM MT: "the outline line thinner and the band wider").
    // MEASURED on approved Desktop 01 across the wall at the dome's top and the shoulder: thin bright curves of 2
    // to 3 px with dark between, then a broad pale inner line 15 to 20 px wide that begins about 29 px in; mine had
    // one crisp line, a grey band, one sheen and a second line 8 px wide at 25 px. second: the large cloud's own
    // second line (at, width, in walls; GLASS.lineSecond where none). Desktop: two thin curves (carve count 2) over
    // a longer span, the second line further in and broader. Before: lineWall [0.3, 0.42, 0.62, 0.8], carve count 1,
    // sky wall 1.4, layers span [0.8, 1.05], second the shared (1.05, 0.07).
    // iPad and iPhone take Desktop's numbers whole and keep their own facing (untuned on their own pictures).
    // first: the large cloud's own crisp first line (from, soft, in walls; GLASS.lineFirst's where none): the
    // picture's outline line is 3 to 8 px of full light, mine was 2 px and then grey.
    // Dec 11, 2026, 9:00 PM MT (wall 10): the second line's share of the sky's line 2.0 to 0.9. MEASURED on Desktop 01
    // down the dome's top: the picture's broad inner line stands at about 105 of 255, mine stood at 150 and reads in
    // the film's close shots as a thick white arc; at 0.9 it stands at 113. The first line (143) is the picture's (137 to 149).
    // Dec 11, 2026, 10:25 PM MT (wall 13): sun: the large cloud's own sun line (gain, tight, first, wall; GLASS.sunLine's
    // where none). DRAWN with the sun's line off: the thick cream stroke along the whole left arc of the dome is the
    // sun's line (its share 6.5 in the wall's band), and under it the sky's thin cool lines stand, too dim alone
    // (54,39,54 where the picture's line is 231,215,226). So the sun's line stays, thin: less of it in the band (wall
    // 6.5 to 1.5), more in the crisp first line (first 0.35 to 1.5). MEASURED across the dome's left at y 340, pixels
    // over 150 of 255: picture 13, before 25, now 13. A lobe power of 40 took the line away whole (drawn); it stays 12.
    // LEFT: the line is still creamier than the picture's (215,190,173 against 243,224,221).
    desktop: { facing: [0.3, 0.6], sky: { wall: 1.3, second: 0.9 }, lineWall: [0.2, 0.3, 0.75, 0.9], layers: { span: [0.95, 1.25], count: 2, share: 0.2, sharp: 4, sun: 0.3 }, carve: { count: 2, depth: 1.0, sharp: 6 }, floor: 0, second: { at: 1.3, width: 0.13 }, first: { from: 0.12, soft: 0.08 }, sun: { gain: 5, tight: 12, first: 1.5, wall: 1.5 } },
    ipad: { facing: [0.6, 0.25], sky: { wall: 1.3, second: 0.9 }, lineWall: [0.2, 0.3, 0.75, 0.9], layers: { span: [0.95, 1.25], count: 2, share: 0.2, sharp: 4, sun: 0.3 }, carve: { count: 2, depth: 1.0, sharp: 6 }, floor: 0, second: { at: 1.3, width: 0.13 }, first: { from: 0.12, soft: 0.08 }, sun: { gain: 5, tight: 12, first: 1.5, wall: 1.5 } },
    iphone: { facing: [0.6, 0.25], sky: { wall: 1.3, second: 0.9 }, lineWall: [0.2, 0.3, 0.75, 0.9], layers: { span: [0.95, 1.25], count: 2, share: 0.2, sharp: 4, sun: 0.3 }, carve: { count: 2, depth: 1.0, sharp: 6 }, floor: 0, second: { at: 1.3, width: 0.13 }, first: { from: 0.12, soft: 0.08 }, sun: { gain: 5, tight: 12, first: 1.5, wall: 1.5 } },
  } as Record<'desktop' | 'ipad' | 'iphone', { lineWall?: [number, number, number, number]; floor?: number; carve?: { count: number; depth: number; sharp: number }; second?: { at: number; width: number }; first?: { from: number; soft: number }; layers?: { span: [number, number]; count: number; share: number; sharp: number; sun: number }; linePeak?: { to: number; soft: number; plateau: number }; sky?: { wall: number; second: number }; facing?: [number, number]; lookBend?: number; sun?: { gain: number; tight: number; first: number; wall: number } }>,
  linePeak: { to: 0.5, soft: 0.12, plateau: 0.5 },
  lineSecond: { at: 1.05, width: 0.07 },
  // sunCore: the sun's heart on the rim (the two flares), a soft spot inside the wall: gain is the sun's light at its
  // middle (many times white, so it clips pale and the glow stands round it), halfDeg the half angle of outline it
  // takes, at the place in the wall its middle stands (in walls), reach how far to either side of that place it
  // stands (in walls), tight how fast it falls (the light at squared
  // distance q, 1 at the bound, is 1 / (1 + tight * q)^2 of the middle's: a long tail), end the last share of its radius over which what is left goes to nothing, lift
  // how far it is raised toward the top of the outline from the sun's own side (a share of the up direction; FITTED
  // to where the picture's two flares stand).
  // The First look's fault 75 (Dec 5, 2026: two small orange points with white cores read as lamps; the approved
  // rim carries a broad soft flare): before, gain 25000, halfDeg 3.5, tight 410, end 0.3, a point that clipped white.
  // Now a low wide spot that does not clip: a warm length of rim, the glow round it. Starting numbers, by eye.
  // The rim on iPad and iPhone (Dec 6, 2026: the picture's rim is brightest at the upper left with a white core;
  // mine stood as a thin warm line 6 to 11 px wide, raised toward the dome's top, cut where the dome meets the left
  // lobe): before, halfDeg 12, at 0.45, reach 0.5, lift 0.45, and nothing at a seam. Now the spot stands on the
  // sun's own side (lift 0), shorter along the outline for its width and wider than the wall (at + reach over 1: its
  // tail runs past the second line into the hollow, as the picture's glare does), and `seam` is the share of it a
  // seam takes off (0: the heart crosses the join of two lobes whole, where the picture's flare stands).
  // Dec 11, 2026, 6:17 PM MT (the lead's eye, 5:09 and 6:10 PM MT: "no flare at the sun side", "no red flare at the
  // left"): a shorter, brighter heart, gain 18 to 60 and halfDeg 13 to 8, so it clips to a small pale core and the
  // glow stands round it in the sun's own colour. Not the lamps of fault 75 (gain 25000, halfDeg 3.5). A first form.
  // Dec 11, 2026, 6:40 PM MT (the lead, 6:10 PM MT: "no red flare at the left"): hue is what the heart takes of the
  // sun's light, channel by channel (1, 1, 1: the sun's own gold). Less green and blue: the core still clips pale,
  // the glow round it stands red-orange as the picture's. lift 0 to 0.3: the picture's flare stands higher on the dome.
  // white (Dec 11, 2026, 11:30 PM MT; wall 15): the heart's middle stood cream (255, 222, 194 on Desktop rainbow) where
  // the picture's is white (246, 252, 240). From white[0] to white[1] of the gain the heart goes from its hue to the
  // sun's light whole, so the middle clips white and the glow round it keeps the hue.
  // at (Dec 12, 2026, 2:00 AM MT): 0.6 to 0.4 (0.35 drawn too; 0.4 keeps the tail past the second line). MEASURED on approved Desktop 01, the two near flares' cores touch the
  // outline and their haze lies outside the glass; ours stood some 20 px inside the outline, as lamps within the wall.
  sunCore: { gain: 60, halfDeg: 14, at: 0.4, reach: 0.7, tight: 6, end: 0.5, lift: 0.3, seam: 0.0, hue: [1.0, 0.24, 0.1], white: [0.3, 0.8] }, // hue before, 7:17 PM MT (the lead: "the flare toward the picture's red"): [1.0, 0.35, 0.18]
  sunGlint: { gain: 30, tight: 400.0 },
  // farHeart (Dec 12, 2026, 1:20 AM MT): the sun's heart on the large cloud's FAR rim. Approved Desktop 01 carries a
  // third flare low on the right front lobe's rim, straight across the body from the low sun: white at its middle
  // (251, 254, 248 at 1770, 670) and pale cream some 30 px round it; ours had a thin warm line there and no heart.
  // sunCore's form on the side turned from the sun: gain, halfDeg and tight as sunCore's, lift the share of the up
  // direction its place is moved by (under 0: below the lobe's middle, where the picture's stands). It takes
  // its own hue of the sun's light (the picture's is pale cream where the near flares are red: 251, 230, 218 beside
  // the core), and stands on the large cloud's wall alone (the pipeline's cloudWallU). A first form.
  // Dec 12, 2026, 1:58 AM MT: MEASURED on approved Desktop 01, the far flare's white (every channel over 200) is 825 px
  // and reaches the outline; the first form's was 80 px and stood 18 px inside the outline. at: its own place in the
  // wall (in walls; sunCore's is 0.6), nearer the outline; a wider heart (gain 35 to 50, tight 14 to 10).
  farHeart: { gain: 50, halfDeg: 14, lift: -0.45, tight: 10, at: 0.35, hue: [1.0, 0.8, 0.65] },
  // cloudFar (Dec 12, 2026, 2:25 AM MT): the large cloud's own keeping of sunLine.far (the warm first line on the
  // side of the outline turned from the sun). MEASURED on approved Desktop 01, blue over red of the outline along the
  // right front lobe, from its top down: 1.71, 1.46, 1.32, 1.21, 1.12, 1.08, 0.99, 0.93, 0.84, 0.81 (rows 490 to 670,
  // every 20): the sky's azure above, warm only low on the rim by the far flare. Ours with the shared farTight 3 stood
  // 0.87, 1.19, 0.92, 0.94, 0.99, 0.96, 0.86, 0.78, 0.73, 0.73: warm all the way up. tight: the power the large cloud
  // takes in place of farTight; lift: the share of the up direction the line's middle is moved by (under 0: lower,
  // as farHeart's). The small bodies keep the shared numbers. A first form. MEASURED on Desktop Now, the same rows:
  // tight 9, lift 0: 0.87, 1.59, 1.34, 1.13, 1.06, 0.99, 0.86, 0.78, 0.73, 0.74 (too dim and blue under row 700);
  // tight 9, lift -0.3: 0.99, 1.59, 1.47, 1.36, 1.23, 1.13, 0.95, 0.80, 0.72, 0.75; tight 7, lift -0.3 (taken): 0.95,
  // 1.59, 1.46, 1.32, 1.19, 1.10, 0.93, 0.80, 0.72, 0.75. The first row lies at the notch above the lobe, not on it.
  cloudFar: { tight: 7, lift: -0.3 },
  // touchRing: the ring of light of a press (MOTION 9.6), starting numbers. gain: its strength as it leaves the point
  // touched, falling to nothing as it reaches its end. reach: its last radius as a share of the body's width. wide:
  // the ring's own half width as a share of that radius.
  touchRing: { gain: 0.3, reach: 0.6, wide: 0.035 },
  // arrival: the clouding of the glass into vapour and back (MOTION 9.1, 9.3). spread: how far the outline runs ahead
  // of the body's middle, in shares of the arrival's own way (0: the whole body clouds at once; 1: the outline is
  // gone when the way is half done and the middle starts then). A starting number, not yet fitted to a picture.
  arrival: { spread: 1 },
  // smallArrival: a small body's forming (MOTION 9.1 at the small bodies' size; the lead's ruling of Dec 6, 2026: a
  // cover of light()'s own colours inside the outline, not the vapour's march). spread: how soft the gathering's and
  // the clearing's fronts are (as arrival.spread); cover: the most the gathered vapour hides of what is behind; sun:
  // the sun's share in its colour on the side that looks to it, sunFloor its share of that on the side that does not
  // (the sky's fill is a share, `fill`, of the milk's, milkFill); mirrorPx: the edge cover, pixels, the sea's image of a forming body is
  // drawn with where its dress asked none (next to nothing: the image needs an alpha, not a softer outline).
  // Starting numbers, by eye on one plate; the family's builder fits them on its own bodies.
  // grain, edgeFloor, disc (./dress.ts, `arrival`): the cover's lumps are OFF here and the outline's fade has no
  // floor, so a dress that names neither is drawn as it was; each seat names its own numbers on its own bodies.
  // disc: the share of a body left inside a ball behind it, and the share of the ball's radius it comes back from.
  // night (LAB, Dec 13, 2026, the lead's D1351 item 3; joined onto the gather light lab Dec 14, 2026, the lead's D1911): a forming body with no fire by night: the gain of its vapour's light and the share it is paled
  // toward its own brightness, both whole from the small bodies' night line down (../small/ownlight.ts byNight) and nought by day. Starting numbers, the eye's on one iPhone sheet.
  // nightMost (LAB, Dec 14, 2026, the lead's D1970 B items 2 and 3): the one night light. By night no forming body's vapour takes more of light() than these shares, whatever its dress names (the sky's
  // fill by zenith, horizon and sea, and the sun's share): a dress that names more (a gathering hour lit as the large cloud's vapour is by day) is brought down to them by how far it is night, the same
  // share the gain and the paling run by, so there is no step from day into night; a dress at or under them is as it was, to the bit. The numbers are the forming hour's own (the ring's), read off its dress.
  // grain's fourth number (LAB, Dec 15, 2026, the mist lab; the lead's D1970 B item 4, the one law covers the edge too): 1 here, so every forming small body whose dress names no grain wears
  // its vapour as a mist on its own face: the cover falls to nothing toward the outline of each rounded part (by the square of the face's turn to the eye), with no lumps. It was 0: a cover
  // whole to the outline, a flat cut-out with about 2 px of edge on the week row where the ring's mist lump has 7 to 10 (MEASURED, iPhone 393 wide at 1 to 1).
  // Over 1 the fall reaches further in than a part's middle; the cover is then counted against its own most (./shaders.ts), so a part facing the eye stays whole. At 1 and under: as it was, to the bit.
  // nightDeg (LAB, Dec 15, 2026, the lead's D1970 B item 3: no step from day into night): the sun's heights the night light runs between, nought from the first up and whole from the second down
  // (vapourNightBy below). It was the small bodies' night line (0 to -6 degrees): walked every 10 minutes through the dusk a ring hour's lift over its ground then stepped by more than 5 levels, and by 4.1 at 0 to -9.
  smallArrival: { night: [3, 0.6] as readonly [number, number], nightDeg: [0, -12] as readonly [number, number], nightMost: { fill: [12, 0.2, 0] as readonly [number, number, number], sun: 0.5 }, spread: 1, cover: 0.7, fill: 0.5, sun: 0.35, sunFloor: 0.35, mirrorPx: 0.001, grain: [0, 0, 0, 1.4], edgeFloor: 0, disc: [0.5, 0.7] },
  sheen: 1.0,
  // milkFill: the sky's fill that lights a small body's vapour by formula (the milk of the SOLID branch): the gain,
  // and the zenith's, the horizon's and the sea's shares of light(). The glass's own numbers (the lead's D167): they
  // were read from the large cloud's vapour's settings, so each new fit of that vapour moved every small body. They
  // stand at that vapour's numbers of the fifteenth join (its 76258e8), the ones the lead's eye last took.
  milkFill: { gain: 0.42, zenith: 300, horizon: 0.05, sea: 0.4 },
  innerMirror: 1.0, // starting number: the share of the inner wall's mirror that is drawn (1 is the plain Fresnel figure)
  // faceSky: the sky's soft mirror over a lobe's whole face. lod is the soft copy's level, gain its strength at the
  // rim, middle the share of it left in the middle of a face, tight how fast it falls from the rim inward.
  // fog (Dec 13, 2026, the lead's D1357 of 3:17 PM MT): the share of the gain left in fog (by the air's share of fog's drops, written in ../pipeline.ts beside the clear body's
  // blue). MEASURED on Desktop Now, Fog at 7:42 PM, frame 240, with the blue already off: the dome's clear patch (x 578-598, y 160-185) over the sky beside it (x 420-470, y 150-220)
  // 1.60 with the gain whole, 1.43 at a half, 1.34 at 0.3, 1.14 at 0. A starting number.
  faceSky: { lod: 4.0, gain: 2.0, middle: 0.1, tight: 3.5, fog: 0 },
  // Where a face looks for it: forward is the lean toward the view ray, low the share of the face's up or down kept
  // (less than 1 holds the look toward the low sky), rise the walls over which it comes in past the second line, wall its share over the wall itself, under its share on a face that looks straight down (it is turned to the sea, darker than the sky; a crease under the body stays one thin line, not a band of sheen), seam its share at a seam between lobes where the face does not look up (the sky lights a shoulder; a crease at the side is one thin line).
  // faceSun: the sun's own share in it, on the faces that look toward the sun: its gain and how tight its lobe is;
  // wall its share over the wall itself; rim how fast it falls from the rim inward (it has no share in the middle of
  // a face: the picture's lobes are clear deep blue in their middles, 26, 51, 84 high in the top lobe).
  faceSun: { gain: 1.7, tight: 12, wall: 1.6, rim: 5 },
  // faceBand: the pale band just inside the second line: its share, where it ends (in walls) and how softly; `side`
  // is the share of it left on a rim that faces sideways or down (the picture's band is pale on top of a lobe).
  faceBand: { gain: 1.2, to: 1.5, soft: 0.4, side: 0.4 },
  // faceClear: the large cloud's band where its body is clear, between the second line and the vapour: its gain, where
  // it starts to end (in walls) and over how many walls it fades; it takes faceBand's `side` and is taken off by the
  // vapour's cover, so it lies on no vapour. MEASURED Dec 6, 2026 on the column through the dome's top at frame 600,
  // luma 21 to 30 px inside the outline: iPad 01 the picture 99 to 116, without it 40 to 44, with it 81 to 86;
  // iPhone 01 the picture 109 to 174, without 41 to 54, with 82 to 88; Desktop 01 the picture 106 to 122 falling to
  // 50 to 73, without 46, with 80 to 83 (gain 2.0 gave 70 to 75 on iPad). The lead's fault 89 (c), the navy band.
  faceClear: { gain: 2.0, to: 2.0, soft: 2.0 },
  // wallBehind: the clear wall is never darker than this share of the sky straight behind it (the sky alone, read
  // along the sight: the picture behind holds the rain and the bow, which stood sharp in the lower wall, fault 98). On
  // Desktop 01 the sky behind the cloud is far darker than the wall's own light and little moves (the gaps 44 and 20 to 50 and 32); on iPad 01 and
  // iPhone 01 the wall's gap between its lines stood at 26 to 39 against a sky of 42 to 54 behind it, a navy band all
  // round inside the outline where the picture's rim is pale (111 to 136); with 1.6 it stands at 75 to 86.
  wallBehind: 1.3,
  // wallUnder (Dec 12, 2026, 3:06 AM MT): under the large cloud the floor of wallBehind is a lower one. The floor
  // (1.3 times the sky straight behind) stood under the body as a steel-blue band lighter than the sky below it, where
  // the picture's underside is dark. MEASURED on Desktop Now down column 1470, rows 750, 754, 758: the picture
  // 50,58,75, 40,48,68, 41,44,63; before 54,73,111, 59,75,111, 63,75,108; with wallBehind 0.5 everywhere 32,47,75,
  // 38,50,76, 44,53,76 (a trial: that moved the wall all round the body, 28,412 px over 12). floor: the share of the
  // sky under the body; facing: the downward part of the face's direction it comes in from and is whole by. On the
  // large cloud's wall alone (the pipeline's cloudWallU); the sides and the top keep wallBehind. A first form.
  wallUnder: { floor: 0.5, facing: [0.15, 0.6] },
  // nearFill (Dec 12, 2026, 4:58 AM MT): the wall of the large cloud on the side of the outline turned to the sun is
  // no clear glass between its lines; it holds a pale fill. The lines stood there as thin bright stripes with the bare
  // sky between them, a dark striped band along the top of the left lobe, where the rim of the picture is a filled band.
  // MEASURED on Desktop Now under Rainbow: the picture down column 990 from the outline in: 206,189,209 (the line),
  // 153,142,159, 152,146,165, 155,152,175 (the outer band), 47,47,70 (a thin dark line), 105,112,136, 111,134,171,
  // 97,110,145 (the inner band); ours down column 1030 before: 131,115,116, 63,58,77, 178,162,158, 43,44,72, 32,38,70,
  // 78,71,87, 40,43,73 (the sky between the lines is 27,32,62); with the fill: 144,131,135, 131,125,140, 207,199,203,
  // 122,119,135, 41,48,79, 102,109,132, 81,97,126, 81,98,128.
  // outer, inner: the shares of the two bands, of the sky line. facing: the part of the direction of the face across
  // the sight that points to the sun, where the fill comes in and where it is whole (the side turned from the sun has
  // none; the far rim has its own light). at: by the place in the wall, where the outer band falls off (from, to: a
  // thin dark line stands at to) and where the inner band falls off (from, to). outerHue, innerHue: the hue of each
  // band, at the brightness of the sky line: black when light() is dark (no floor in the glass). The fill is added
  // after the lines near the sun take the hue of the sun. None at a seam, none under the body. On the wall of the
  // large cloud alone (cloudWallU in the pipeline); every other body reads 0 and is unchanged. A first form.
  nearFill: { outer: 0.55, inner: 0.6, facing: [-0.6, 0.2], at: [0.42, 0.55, 0.95, 1.4], outerHue: [1.11, 0.95, 1.21], innerHue: [0.67, 1.02, 1.74] },
  // hollowEdge: the switch from hollow to wall (the ray inside the wall can no longer leave into the hollow) is
  // decided whole for each pixel and stood as one-pixel stairs in runs of 4 to 12 px under a hard dark dashed line
  // along the vapour's lower edge (fault 97's last part; proved the shell's by a debug colour, Dec 6, 2026). px: over
  // how many pixels before the switch the hollow's pixels run into the wall's look (0: the switch as it was, no pixel
  // moves). most: the ramp's greatest width in the angle's own measure (1 minus the squared sine of the leaving
  // angle), so a jump of that measure between two lobes is not taken for an edge; nor is a seam.
  hollowEdge: { px: 1.5, most: 0.1 },
  // back: the share of the face's sky that is the far wall's mirror (the side of the look turned over): FITTED on the
  // far side's body and the sun's side's of Desktop 01 (0.6 stood too pale on the far side).
  faceLook: { forward: 0.5, low: 0.3, rise: 0.1, wall: 0, under: 0.2, seam: 1.0, back: 0.3 },
  // The wall as a lens: bend is how far (as a share of the view ray) it looks aside at its two edges, own the share of
  // the looked-at sky's own colour in the lines (the rest is the dome's colour at that brightness).
  wallLens: { bend: 0.8, own: 0.3 },
  // rimTint: the lit rim's tint where a dress names none (GlassDressOptions.rimTint): none.
  // lineHue: the colour of the sky's line on the cloud's wall (the First look, the lead's eye Dec 5, 2026, 11:53 PM MT:
  // "the lines white going pink toward the sun, by light(), where they are lavender blue"). share: how far the line
  // leaves the sky's own colour for white; sun: how far that white goes to the hue of light()'s sun where the face
  // turns toward it; toward: the facing (the face's normal on the sun's direction) from which and by which; dark:
  // under that much of light() the line keeps the sky's colour (no white line stands when light() is dark). The
  // line's brightness is not moved. MEASURED Dec 6, 2026 on Desktop 01 at frame 600, the brightest 2 % of two boxes of
  // the wall (lab/glass: x 1180 to 1360, y 225 to 290 over the dome's top; x 1420 to 1560, y 300 to 380 over the
  // shoulder), blue over red: the picture 1.12 and 0.94, without it 1.48 and 1.34, share 0.6 gave 1.19 and 1.16, 0.7
  // gives 1.13 and 1.12 (0.85 with sun 0.8 gave 1.04 and 1.04: past the picture on the dome's top).
  lineHue: { share: 0.7, sun: 0.5, toward: [-0.2, 0.9], dark: 0.05 },
  rimTint: [1, 1, 1],
  // rimFacing: how far the lit rim dims where the face turns from light()'s sun, where a dress names none
  // (GlassDressOptions.rimFacing): share 0 (not at all); the floor is the least it keeps on the far side.
  rimFacing: [0, 0],
  // rimLit: the lit rim SWELLS on the side turned to light()'s sun, by a dress's one share (GlassDressOptions.rimLit;
  // `share` here is what a dress that names none has: 0, the lines as they were). On a face whose outer normal's part
  // toward the sun passes `from` the lines grow, whole at `to`: their power falls by `wide` of itself (a broader
  // band from the same lobe) and their light is times 1 + `gain`. MEASURED on Clear Night's crescent (Desktop, frame
  // 240, share 1, Dec 6, 2026, 8:37 PM MT): the left limb's line 19 px wide over 170 of 255 where it was 1 px (the
  // picture's 35 px is 22 px at our size); the lead's ruling of 8:55 PM MT. Where light() is dark it adds nothing.
  rimLit: { share: 0, from: 0.45, to: 0.95, wide: 0.8, gain: 12 },
  // rimFar: the sky's line on the side turned from light()'s sun leaves the sky's own colour, by `share`, for `rgb`
  // at the line's own brightness (request Q56 and the big cloud's pale frame). A dress may name its own.
  // A FIRST LOOK, not fitted (Dec 6, 2026): the big cloud's far side goes azure where it stood lavender. MEASURED over
  // the dome's top at frame 600, the wall's brightest: Desktop the picture 111,138,173, before 115,126,152, this
  // 106,127,147; iPad the picture 148,173,196, before 178,182,200, this 166,184,200. With it in this look faceClear's
  // gain 3 to 2 (the clear dome: Desktop the picture 42,72,111, before 56,81,134, this 46,71,122) and wallBehind 1.6
  // to 1.3 (the wall's darkest: Desktop the picture 6,23,49, before 16,33,68, this 11,29,61).
  rimFar: { rgb: [0.7, 1.04, 1.45], share: 1 },
  // lineWarm: the large cloud's lines near the sun on the picture go to the hue of light()'s sun (the lead's eye, Dec
  // 11, 2026, 4:41 PM MT: "the lines are white-blue, not warm"; approved Desktop 01's lines by the sun are warm white).
  // MEASURED Dec 11 (a red rimFar): the outline's pale bands are the sky's line in rimFar's azure, and the facing in
  // lineHue does not reach them: the sun stands behind the cloud, so a face turned to the eye is turned from it. This
  // goes by the view ray instead: share of the hue where the ray's part along the sun's direction reaches span[1],
  // none under span[0]; gain: how much brighter the line is there. Off where light() is dark. On Desktop Now (rain
  // with a rainbow, heading 332, the sun 35 degrees left of the view and 7.5 up, RECKONED from config/showcase.json)
  // that part is about 0.92 at the cloud's left end and 0.68 at its right.
  // BY NUMBER (the lead's order of 5:28 PM MT), the brightest 2 % of lineHue's two boxes on Desktop Now, blue over
  // red: the picture 1.12 and 0.94; span 0.66 to 0.9 with the fold's own gain 2.0 gave 0.99 and 0.84; span 0.75 to
  // 0.9 with gain 0.7 gives 1.11 and 0.91 (MEASURED Dec 11, 5:32 PM MT; the notch's glint lies in the second box).
  lineWarm: { share: 0.6, span: [0.75, 0.9], gain: 0.6 },
  // Lightning on the large cloud's glass (the lead's order of Dec 6, 2026, 6:33 AM MT; MOTION 3.8: the rims flash and
  // are dark between). The light is light()'s nearby lights, entered by the pipeline while a flash runs
  // (../light/lightning.ts); `lines` is the share of it the wall's bright lines show, where the wall's inner
  // face is turned to it; `hoop` the share the rims seen through the body show (innerRim), from either side. Read only while a flash gives light. The light's own level is low so that nothing far from the cloud shows it (LIGHTNING.rgb, D11), and these shares are large for it. Starting numbers, by eye on `thunderstorm`.
  // `night`: "Long dark, then the cloud lights from within" (MOTION 3.8): the sky's line on the wall and on the hoops
  // keeps this share of itself once the sun stands `sunDeg[0]` under the horizon, and all of itself from `sunDeg[1]`
  // up (every frame with the sun over the horizon is as it was).
  nearLine: { lines: 1.8, hoop: 0.9, night: { share: 0.3, sunDeg: [-6, -1] } },
  // The blown wall: its thickness at the low point and at the top of the body, as shares of wallM, the swell's share
  // and its two waves (turns per metre along three axes, and the second wave's phase); leanPerM: how much thicker it
  // is per metre across the body (the picture's wall is about a fifth thicker on its far side than on the sun's).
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
  // fitStartShare: the height the fit starts from, as a share of the sculpture's width. It is the share the scene of
  // `rainbow` stages its sculpture's box by (src/scenes/rainbow/settings.ts, SCULPTURE_HEIGHT_SHARE; a test holds the
  // two equal), written here so the pipeline is made the same whatever a frame hands (Q39): a frame's own box
  // reaches the cloud's place each frame, never what the pipeline is made for.
  fitStartShare: 0.618,
  // smoothK: how round a join between lobes is, metres before fitting. The First look's fault 65 (the lead's order
  // of Dec 5, 2026, 8:04 PM MT: the approved outline is ONE broad cloud of four or five soft lobes, ours read as five
  // or six separate round lobes): 0.012 before, a crease at every join; at 0.045 the three front lobes and the back
  // row are one body, the outline has four bumps (left, dome, shoulder, right) and a level underside. The lobes'
  // places and radii are not moved: laid on the approved picture they already stand on its outline. By eye and by
  // lab/glass/outline-overlap.py against the approved close-up.
  // Dec 6, 2026 (the lead's order of 11:53 PM MT: the navy notch where the dome meets the shoulder, the creases at
  // the silhouette shallow, "a pillow where the picture has five clear bulges"): 0.03. The dome's and the shoulder's
  // walls then meet in a V at the crease, where at 0.045 a navy wedge of clear glass lay between them; the front
  // body stays one. By eye on Desktop 01, frame 600, against 0.045 and 0.022.
  // Dec 11, 2026 (the lead's eye of 4:04 PM MT on Desktop Now beside Desktop 01: the outline is one smooth line where
  // the picture has creased lobes): 0.02. Drawn at three sizes; the notches at the dome's feet are sharper and the
  // underside is scalloped. A starting number, by eye.
  // Dec 11, 2026, 5:25 PM MT (the lead's eye of 4:41 PM MT: still one smooth outline with shallow saddles): 0.014. The
  // notch where the dome meets the shoulder is a V. By eye on Desktop Now, one still, against 0.02.
  smoothK: 0.014,
  // crease: metres. The large cloud is at a seam from and to this much further in from the whole body's outline than
  // from its own lobe's (see insideLobes). 0.004 to 0.03 until Dec 6, 2026: with the joins at 0.03 a lobe's wall
  // (line, navy gap, line) then ran on under its neighbour's foot before the seam took it, and stood as a dark stroke
  // crossed by a light one at the dome's left foot (fault 89). BY EYE on Desktop 01 and iPad 01 at frame 600 against
  // 0.003 to 0.02 and 0.002 to 0.012: at 0.001 to 0.008 the wall's lines draw together into the neck and no stroke is left.
  crease: [0.001, 0.008],
  // lens: the world far behind the large cloud is bent by the whole body as one lens, so the bow does not jump at a
  // seam: roundM the wide roundness the lobes are joined over for it, share how much of this reading is taken (1 all),
  // from and to the wall's places over which it comes in (the wall's own lines keep each lobe's bend). Starting numbers.
  // hold: the lens's face is held from turning past the place where a ray can no longer enter the hollow (see
  // lensHeld): most the share of that limit the turn is held under, knee the share of it the hold comes in over.
  // Starting numbers, Dec 6, 2026.
  lens: { roundM: 0.15, share: 1, from: 1.0, to: 1.6, hold: { most: 0.85, knee: 0.3 } },
  // The share of the bow's light the glass shows of the bow behind it (the picture's bow stands below and behind the
  // cloud and is not drawn through its body). A starting number, by eye against the approved picture.
  // Dec 12, 2026, 3:04 AM MT: 0.25 to 0.08. The bow of main is richer and stands where the picture's does; a quarter
  // of it read as a pink band across the lower right lobes (1620,700 on Desktop Now: 101,100,114, with this 91,90,113;
  // the picture's body there shows none of it: 35,61,90).
  bowThrough: 0.08,
  // A body of the glass pass counts as standing behind the sculpture when every object of it stands this share of
  // the frame's glass's width, or more, behind the glass's own middle (toward the far side). Such a body is drawn
  // before the cloud and the scene is copied into the picture behind, so the clear glass shows it (the lead's ruling
  // of Dec 6, 2026, 6:06 PM MT: the sun of partly cloudy and showers behind the cloud's shoulder).
  behindShare: 0.1,
  // The vapour's half-size route keeps each start's distance from the eye less (the middle's distance less this share
  // of the sculpture's width), so a start reads about this share of the width and a place with no start, 0, reads far.
  vapourKey: { backShare: 1 },
  // fold: the join between two lobes. reach: over how many of the join's roundness (smoothK) beside a fold the lines'
  // width is still the lobe's own radius's and not the face's bend's; sky, sun: the one soft line of light along the
  // fold's middle, as shares of the sky's and the sun's line. Starting numbers, by eye against the approved picture.
  // lineM: the fold's line is that narrow (how much further off the next lobe's face may be, metres): one crisp short
  // line, not a pale band as wide as the join. lineTo: it stands only near the outline, whole to the first number of
  // walls in and gone by the second (the picture's fold where the dome meets the shoulder is bright for about 30 px
  // of Desktop 01 from the outline; a line along the whole crease read as a strut across the body).
  // third: the line stands only where TWO lobes meet. Where a third lobe's face is no further off than the first
  // number (metres, beyond the nearest's) it is gone, whole from the second: three creases meeting drew a Y of
  // strokes at the right join and a light stroke across the dome's left foot (fault 89, Dec 6, 2026).
  // own: the fold's own warm light, the sun's carried through the body (the lead's ruling of Dec 6, 2026, 2:02 AM
  // MT). MEASURED by a debug colour: at the notch where the dome meets the shoulder the fold's mask was whole, and
  // the line stood dark because its light was the sun's line's by the face's lobe, and that face looks away from the
  // sun. gain: a share of the sun's line; lineM: its width, as lineM above; toM: metres in from the whole body's
  // outline, brightest at the first and gone by the second (0.035 m is about 47 px of Desktop 01); up: it stands on
  // the upper side and the flanks, from and to this much of the outline's upward lean (under the body the front
  // lobes' creases drew warm ticks along the lower outline). Starting numbers, by eye against the picture's notch.
  // Dec 11, 2026 (the lead's order of 4:41 PM MT, warm light in the notch): the fold's own light is back, gain 0.7,
  // as the ruling below asked, on the wall's own lines only, 0.03 m wide and no deeper than 0.018 m: a glint in a
  // notch, not a stick. Before that:
  // own.gain was 0 by the lead's ruling of Dec 6, 2026, 2:26 AM MT: at 2.0 the fold's own light drew a straight pale
  // stick with a flare at its head in the notch (a lit match), not the picture's warm curl along the outline. The
  // code stays; the fold comes back as a curl along the outline, never a straight stick. At 0 no pixel moves.
  fold: { reach: 2.5, sky: 0.4, sun: 1.0, lineM: 0.014, lineTo: [0.3, 1.2], third: [0.015, 0.05], own: { gain: 0.7, lineM: 0.03, toM: [0.004, 0.018], up: [-0.1, 0.3] } },
  // ring: the grown ring of a dress that asks one (way B of fault 97; ./shaders.ts above GLASS_VERT). shifts: the
  // copies' moves, shares of the asked width (six, turned 60 degrees apart, long and short by turns, so the copies
  // that reach a pixel outside the outline fall 3, 2, 1, 0 with the distance); share: what one copy lays over what is
  // under it; white: the most the ring's colour is after the exposure (1: the display's white); back: how far behind
  // the first draw a copy stands, in the depth's own slope and unit steps (one covers a move of a pixel).
  ring: { shifts: [[0.966, 0.259], [0.129, 0.483], [-0.707, 0.707], [-0.483, -0.129], [-0.259, -0.966], [0.354, -0.354]], share: 0.25, white: 1.0, back: 2.0 },
  // THE NIGHT SHARE (uNight, the frame's; ../pipeline.ts writes it, a drawer reads it by glassOfFrame): a light of a fixed
  // level was fit on a picture of the showcase's dusk (the sun 7.5 degrees up), and the exposure rises as the sun goes
  // down (12 times by -18 degrees), so the same light came out blown white after dark. The share is the exposure at the
  // fit's height over the exposure now, at most one, to the power `fall`: over one so a thing with no light of its own
  // dims with the night instead of standing at its dusk brightness on a black sky. Starting numbers.
  // wisp (Dec 11, 2026, 9:40 PM MT; FAMILY's word of 9:20 PM MT, the wisps in the seven pillars on Northern lights This
  // Week much dimmer after the night share landed): the pillar's wisp falls by its own power (uNightWisp). MEASURED on
  // that page, the brightest 200 px of Tuesday's wisp: no share 245,250,255 (blown); fall 1.5 118,137,159; 0.75
  // 199,213,235. Windy's vapour at 22:00 keeps fall (at 0.75 it stood as a white slab again).
  night: { fitSunDeg: 7.5, fall: 1.5, wisp: 0.75 },
  // melt: a crease inside the body (the lead's ruling of Dec 5, 2026, 5:15 PM MT: the approved front body is ONE
  // body with a scalloped outline and no upright line inside it; the outline's roundness, smoothK, was not moved by that ruling; see smoothK).
  // Where two lobes' faces meet and both are turned to the eye, the shading reads the face of a rounder join:
  // roundM that join's roundness; reach how many of it away a lobe's face still counts as standing at the point;
  // open the turn to the eye (0 across the sight, 1 toward it) of the least turned of those faces from and to which
  // the round face comes in, so a front lobe's edge before a back lobe and the outline keep their own face; share
  // how much of the round face is taken; lines how much of the fold's own line of light is dropped there.
  // row, openOneRow (the lead's ruling of Dec 5, 2026, 5:51 PM MT: the creases between lobes of the front body
  // that face the eye are shading, melted until the line is gone; the creases between different bodies hold): two
  // lobes whose centres stand less than row[0] of the nearest's radius apart in depth are of one row, more than
  // row[1] of two (the front three stand 0.26 at most apart, the nearest of the back 0.36); between lobes of one
  // row the round face comes in from and to the turn openOneRow, where a lobe of another row stands, from open.
  // Starting numbers, by eye against the approved close-up.
  melt: { roundM: 0.05, reach: 1.5, open: [0.3, 0.6], openOneRow: [0, 0.3], row: [0.27, 0.34], share: 1, lines: 1 },
  // innerRim (the lead's ruling of Dec 5, 2026, 8:44 PM MT: with the joins round and no seam the body read as one
  // smooth pillow; the approved reads as clear bubbles pressed together, each lobe's own rim seen through the clear
  // body as a thin bright line, no dark band beside it, no step in the vapour where it crosses). The line comes from
  // the lobes' own shapes where the view ray grazes them, not from the joined surface, so smoothK keeps the outline
  // and the lines keep the bubbles. front: the lobes of the front row, joined as the body is, so their rim is ONE
  // long arc and no disc cuts another; back: the lobes behind whose own rim shows (the dome's foot), each alone.
  // widthM: the line's whole width inward from the graze, peak the share of it where it is brightest (a crisp outer
  // edge, a soft tail inward); sky, sun: its shares of the sky's and the sun's line; backShare: a back lobe's line
  // against the front's; overMass: the share of a back lobe's line the vapour before it takes off; in: the line
  // comes in from and to this many walls inside the whole body's outline (at the outline the wall's own lines stand).
  // behindFront: the share of a back lobe's line left where the front row stands before it. Starting numbers, by
  // eye against the approved close-up.
  // backBeside: the lobes of the back row beside those: inside their discs a back lobe's rim is not drawn (the row is
  // one body, as the front row is; the dome's right foot lies inside the shoulder).
  // second: the lobe's wall has two faces, as the outline's has (the lead's ruling of Dec 11, 2026, 3:12 PM MT: one
  // thin rim line where the picture has thick clear lobes with bright lines). A second line atM further in from the
  // graze, widthM wide, share of the first; between the two the body stays clear (no filled band). gain: both lines'
  // light against the numbers before. Starting numbers, by eye against Desktop 01 (the front lobe's wall there is
  // about 16 px, 0.012 m).
  // frontJoin (Dec 11, 2026, 6:50 PM MT; the lead's order of 6:41 PM MT: "the hero's wall reads as one outline round
  // one body, where approved Desktop 01 is a nest of separate thick clear lobes"): the share of smoothK the front
  // row's lobes are joined by for their rim (1: one long round arc; less: each lobe's own arc, meeting its
  // neighbour's in a crease). The walls broader with it: before, widthM 0.0045, second { atM 0.012, widthM 0.006,
  // share 0.8 }, and the front joined by smoothK whole. A first form, by eye.
  // back, creaseM (same order): every lobe of the back row shows its own rim, each alone; where it enters a neighbour
  // of its row it runs creaseM further and is gone (the picture's short creases at the joins). Before: back [0] only,
  // cut at once inside backBeside [1] (fault 76, the dome's foot as a pale upright bar: now a crease creaseM long).
  // band (Dec 11, 2026, 7:15 PM MT; the lead's order of 7:03 PM MT: "the two crisp front lines to one broad soft
  // band"): the front row's wall is ONE band widthM wide inward from the graze, rising over its first `rise` share
  // and falling from its `fall` share, `gain` its light. MEASURED on approved Desktop 01 across the front lobe's
  // wall under the dome (x 1230 and 1270, y 340 to 420): one pale band 20 to 28 px wide, soft at its outer edge, about
  // 40 brighter than the vapour beside it. Before: two crisp lines (widthM 0.009; second { atM 0.016, widthM 0.01,
  // share 1.0 }). A back lobe keeps the one thin line (widthM, peak, gain).
  // clear, edge, hue (Dec 11, 2026, 9:20 PM MT; wall 11): over the clear body, where no vapour stands behind, the band
  // stood as a flat pale ribbon. MEASURED on approved Desktop 01 across the right front lobe's rim over the clear body
  // (y 559, x 1560 to 1670): body 22,62,102; a lift of about 20 over 24 px with thin lines to 101,128,153 in it. Ours
  // (y 559, x 1590 to 1700): body 60,85,133; a flat ribbon 36 px wide to 169,176,198. clear: the band's share left
  // there; edge: the thin line's share standing at its outer edge there; hue: what both take of the light there (the
  // picture's lines are blue over the clear body). Over the vapour the band stands as before. Starting numbers.
  // edgeMass (Dec 11, 2026, 11:10 PM MT; wall 14): over the vapour the band stood as a broad cream ring round the left
  // front lobe (the sun's light, 15 px and more wide), where the picture shows the lobe's rim as a thin bright edge.
  // The band's gain 0.7 to 0.3 (clear 0.1 to 0.233, so the clear body's share is the same 0.07) and the thin line
  // stands at its outer edge over the vapour too, at edgeMass of itself. A brighter, wider band (gain 1.0, drawn) read
  // as a thicker cream ring. Starting numbers.
  innerRim: { front: [4, 5, 6], back: [0, 1, 2, 3], backBeside: [1], creaseM: 0.035, widthM: 0.009, peak: 0.25, sky: 0.9, sun: 1.0, backShare: 0.8, overMass: 0.7, behindFront: 0, in: [1.2, 2.4], gain: 1.4, frontJoin: 0.25, band: { widthM: 0.024, rise: 0.35, fall: 0.7, gain: 0.3, clear: 0.233, edge: 0.25, edgeMass: 1.0, hue: [0.7, 0.88, 1.0] } },
  // clearBlue (Dec 11, 2026, 10:00 PM MT; wall 12): the large cloud's clear body holds the blue of the sky above.
  // MEASURED on approved Desktop 01: the sky beside the cloud 3,22,50; the darkest place inside it (the clear body
  // between the right front lobe and the shoulder) 28,65,102; ours stood at the sky's own 6,23,57 there, a black hole
  // in the glass. gain: the share of the zenith's soft light added where no vapour stands behind, hue what it takes of it (the picture's is a greener blue than our zenith's); depthM: it comes in
  // from and to this far inside the outline. day, sunDeg: by day the sky behind is as bright as the zenith and the
  // whole gain stood as a pale milk in the glass (iPad partly cloudy, drawn): with the sun over sunDeg[1] the share
  // `day` of it is left, all of it under sunDeg[0]. Starting numbers.
  // fog (Dec 13, 2026, the lead's ruling of 2:36 PM MT): the share of the blue left in fog (by the air's share of fog's drops, written in ../pipeline.ts). MEASURED on main
  // 4b7d0fe1, Desktop Now, Fog at 7:42 PM, frame 240: the dome's clear patch (x 578-598, y 160-185) 165,170,171 with the sky behind it 89,89,94; 143,143,148 with the blue off.
  // A starting number.
  clearBlue: { gain: 2.5, hue: [0.9, 1.2, 1.0], depthM: [0.0, 0.04], day: 0.15, sunDeg: [10, 25], fog: 0 },
  // seeds: seed bubbles cast in the large cloud's glass (kit/spec/MOTION.md: "Seed bubbles and flecks cast in the glass
  // are fixed in it. They only glint as the sculpture turns"; approved Desktop 01 has some dozens of white specks in the
  // dome and one bubble about 12 px across; ours had none). A first form, Dec 11, 2026. Each is a point of the body's
  // own frame, so it turns with the body. in: lobe and how many in it; the first of the list is the one large bubble.
  // sizeR: a speck's radius, shares of its lobe's radius (the least, the most); bigR: the large one's. depth: how far
  // out from the lobe's centre, shares of its radius, on the half turned to the eye. gain: against the sky's line;
  // fill: a bubble's middle against its rim; overMass: the share the vapour's cover takes off. Starting numbers.
  // Dec 11, 2026, 6:10 PM MT (the lead's eye, 5:09 PM MT: "the seeds are few, cold and even (the picture's are warm,
  // thick toward the sun side, of many sizes)"): 90 of them in seven lobes; lean: a share of each lobe's seeds stands
  // in a fan about turnDeg (0 the picture's right, 90 up; 185 is the sun's side on Desktop Now) of spreadDeg to each
  // side, reach shares of the lobe's radius from its middle; bigR: the first few are bubbles, largest first; sun: the
  // sun's own light on a seed where the sight runs toward the sun (GLASS.lineWarm's span), against the sky's.
  // Before: count 48, in [[0, 26], [7, 8], [6, 8], [4, 6]], sizeR [0.004, 0.01], bigR 0.02, no lean, no sun.
  seeds: { count: 96, in: [[0, 30], [7, 14], [2, 10], [4, 12], [6, 10], [1, 8], [5, 6]], sizeR: [0.003, 0.01], bigR: [0.02, 0.014, 0.011], depth: [0.86, 0.96], lean: { share: 0.6, turnDeg: 185, spreadDeg: 50, reach: [0.55, 0.98] }, gain: 3.0, sun: 2.0, fill: 0.12, overMass: 0.5,
    // dust (Dec 11, 2026, 6:45 PM MT; the lead, 6:10 PM MT: "few seeds"): the fine seeds, too many for a list. Flat
    // layers in the dome (lobe 0), fixed in the body's frame: one speck to a cell where a hash keeps it, kept thickest
    // about a middle `at` radii from the dome's middle toward seeds.lean.turnDeg and thinning over `spread` radii.
    // layers: how many; depth: the first layer's place before the dome's middle and the step to the next (radii);
    // cell: a cell's side; sizeR: the least radius and the span above it (all in radii of the dome); keep: the share
    // of cells kept at the middle; inside: the share of the dome's radius the dust stays within; gain: its light
    // against a listed seed's. A first form, by eye.
    // Dec 11, 2026, 7:17 PM MT (the lead's order of 7:03 PM MT: "the dust finer and fewer, toward the picture's
    // haze"): sizeR [0.0015, 0.004] to [0.001, 0.002], keep 0.7 to 0.45, gain 0.6 to 0.5.
    dust: { layers: 4, depth: [0.15, 0.2], cell: 0.05, sizeR: [0.001, 0.002], at: 0.55, spread: 0.5, keep: 0.45, inside: 0.93, gain: 0.5 } },
  seamFace: 0.6, // the share by which a seam's wall takes the face's light as the face just past the second line does (0: the wall stays clear, a dark sliver)
  seamThrough: 1, // the share of a seam's wall that shows straight through to what is behind and is not thrown back (1 all)
  // seamMass: a seam of the large cloud that stands before the mass. wall: the share of the mass's cover the seam's
  // wall shows on the straight ray; floor: the share of the wall's floor of sky light that the mass's cover takes off;
  // inner: the share of the inner wall's mirror that it takes off. Starting numbers (1: all). innerFull: the seam's
  // share from which the inner wall's mirror is taken off whole (by trial on the Rainbow close-up, frame 240, the
  // saddle at the cloud's upper left: at 1 a dotted dark outline of 98 px stood there, at 0.25 a few px, at 0.125 none).
  seamMass: { wall: 1, floor: 1, inner: 1, innerFull: 0.125 },
  radiusBlendM: 0.03, // over what distance a face's radius turns from one lobe's to the next through a seam
  meshDetail: 44, // starting number
  // The cloud's meshes on a page (fault 163). `meshRungs`: shares of `meshDetail` (44 makes 40,500 triangles, 31 makes
  // 20,480, 21 makes 9,680, 16 makes 5,780). `meshBy`: for a layout and a level, three rungs: of the glass's own draw, which sets the
  // outline; of the mirror in the sea; of the three other draws (the vapour's half-size pair and the back wall), whose
  // edges the outline's draw covers. By look (the live page beside the tree's at 1:1, the outline at 2x, Dec 7): on
  // iPhone at `low` (393 px wide) the outline stands on the third rung, at `high` on the first with the four on the
  // second; on iPad at `low` the four on the third. THE MIRROR on iPhone at `low` keeps the second rung: on the third
  // the left third of the cloud's warm pool on the sea went out (its few steps of vapour there read the mesh's own
  // faces). THE THREE OTHERS on iPhone at `low` take the fourth rung (fault 185: 11,700 triangles fewer on the page;
  // by look on the live page at 1:1 nothing of the outline, the rim or the body moves, and in capture a faint strip
  // at the cloud's lower left edge alone). A capture keeps one mesh for all.
  // THE THREE OTHERS on Desktop at `low` take the third rung (row 314: Now on Desktop at `low` stood over the 350,000
  // triangles of a frame, 354,082 at most by the tools' measure, and stands at 321,666 at most with it; by look at the
  // pair of the big cloud at 1:1 no facet changes). Desktop at `high` and `medium` is as it was.
  // THE THREE OTHERS on iPhone at `medium` take the third rung (fault 144: 32,400 triangles fewer in a frame of Storm's opening; by look nothing of the outline or the rim moves).
  meshRungs: [1, 0.7, 0.48, 0.36],
  meshBy: {
    desktop: { high: [0, 0, 0], medium: [0, 0, 0], low: [1, 1, 2] },
    ipad: { high: [0, 0, 0], medium: [0, 0, 0], low: [1, 2, 2] },
    iphone: { high: [0, 1, 1], medium: [0, 1, 2], low: [2, 1, 3] },
  } as Record<'desktop' | 'ipad' | 'iphone', Record<'high' | 'medium' | 'low', readonly [number, number, number]>>,
  ontoShape: 4, // starting number: the steps that move a drawn point of the large cloud from its mesh onto the lobes' smooth shape
  routes: ['full', 'single', 'light'],
  // The most pieces one dressed mesh may name (GlassMesh.piece): the length of the vertex shader's list of places.
  piecesMost: 8,
  // The most a dress may name as its own count (GlassDressOptions.piecesMost): a piece takes five vectors of the
  // vertex text's uniforms (a matrix and a pair), and a WebGL2 device must give 256 of them: 32 pieces take 160.
  piecesCap: 32,
  // The most lights of its own one dressed body may be given for a draw (GlassDress.inner): the length of the
  // fragment shader's list of them.
  innerMost: 8,
  // The large cloud's cover at its outline, device pixels: the width its face fades into the picture behind by
  // (outlineCover in shaders.ts). MEASURED on a Desktop still, Dec 5, 2026: the outline's crossings that are partial
  // (lab/glass/outline-partial.py) 4.4 % with none, 30.6 % at 1, the approved picture 43.5 %; the frame's time the same.
  outlineCoverPx: 1,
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

/**
 * The swirl inside a body of fire (the family's sheets 47 to 49, its numbers as they ran; the lead's order of Dec 7,
 * 2026, 3:38 AM MT: the world builds the seam, the look's numbers by dress are the family's: `fire.swirl`, ./dress.ts).
 * Light added inside the body alone: fine threads along two layers of spirals about the fire's core, a knot at the
 * core, sparks. These are the numbers no dress names. Lengths are shares of the body's radius.
 * `bend`, `waves`: the place is bent before its angle is taken, by slow waves of the other coordinate (their amount and
 * how many stand across a radius), each layer by its own, so the layers cross. `twist`: a layer's turn per e-fold of
 * the radius. `second`: the second layer's share of the first's light. `width`, `cell`: a thread's width and the most
 * of its own cell it may take. A thread is never finer in drawn pixels than its twist (finer than a pixel it
 * dims to its mean and does not flicker). `along`: steps of a thread's strength per e-fold. `broad`: a broad soft arm
 * under the first layer. `fade`: the bell under which the threads fade to the rim. `knot`: the bell at the core and
 * its light, times the amount. `arms`: the threads' strength is gathered into this many broad arms along the first layer's own turn (a
 * squared cosine), and the least share of it between them; `broad` is the soft light of those arms.
 * `sparks` (along the threads, no grid): cells per thread spacing along a thread, the share of cells with none, a dot's
 * least size as a share of the spacing and in drawn pixels, and its light, times the amount; a dot held wider than its
 * least size by the pixels dims as it widens, the threads' own law (the family's mend of Dec 7, 2026, 4:25 AM MT: at
 * Now's size the floored dots were fat white grains). The threads' own floor in pixels is their twist alone
 * (a term `pixel` beside it went out: by the family's measure of the same hour frames 600 and 601 differ no more with
 * 0 than with 0.16, and the lead's word of 4:29 AM MT took the term out with it).
 * `flow` (kit/spec/MOTION.md 3.1, a starting number; the lead's order D1165 of Dec 13, 2026): how many spacings of the first layer's `arms` the threads' strengths and the sparks run out along
 * their threads in a loop (./shaders.ts, uFireSwirlFlow). One spacing along the layer's own turn is 1 / (arms * twist) e-folds of the radius: 1.333, which is 4 of the strengths' steps (`along`), a
 * whole count, so the run closes. 0: no flow, and the swirl turns with its body as it did.
 */
export const FIRE_SWIRL = { flow: 1, bend: 0.05, waves: 6, twist: [0.25, 0.35], second: 0.6, width: 0.006, cell: 0.22, along: 3, broad: 0.1, arms: [3, 0.15], fade: 0.75, knot: [0.06, 2.5], sparks: { along: 0.3, none: 0.97, size: 0.03, pixel: 0.25, light: 14 } } as const;
/** The ball's wall by dress (./shaders.ts, uFireWall; the family's measures of the approved Sunny, Dec 7, 2026, 5:42 AM MT: the band is whole below 105 degrees from the top and the outer line alone within 75). `top`: the height round the outline, as a share of the radius, the band thins over. */
export const FIRE_WALL = { top: [-0.3, 0.6] } as const;

/** How far it is night for a forming small body's vapour at a height of the sun (GLASS.smallArrival.nightDeg): 0 from the first height up and where no height is handed, 1 from the second down, even between. The one figure every small arrival reads (the frame's uVapourNight). */
export const vapourNightBy = (sunDeg: unknown): number => { const [from, full] = GLASS.smallArrival.nightDeg; return Math.min(1, Math.max(0, ((sunDeg as number) - from) / (full - from))) || 0; };
