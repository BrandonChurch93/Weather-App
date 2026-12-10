# The water's recipe

Kept by the water's builder (the lead's D301 i). Written Dec 6, 2026, 4:05 PM MT, on the head that carries
`ice-plate`; brought up to date Dec 6, 2026, 5:08 PM MT, on the head that carries `snow-slush`, and 6:13 PM MT, on the head that carries `cold-ice-pans`, and 10:00 PM MT, on the head that carries the pads' and the pans' second look. Every number here is labelled MEASURED, STATED or UNKNOWN. Where this file and the code differ,
the code wins: the settings carry their own histories in comments.

## What makes the look

One full-frame pass draws the sea with the sky over it: `backgroundFrag` in `src/world/water/shaders.ts`.
There is no mesh of the sea. A pixel's ray meets the level water, the waves' slope there turns the mirrored
ray, and the colour is the sky that ray sees, the light that comes up from the deep, and what stands over the
water read from the mirror target.

1. THE WAVES. `waveTrains` in `trains.ts` makes the wind's wave trains from the seed (`WATER.trains`,
   `tileM`, `longestM`, `shortestM`, `slopeRms`, `spreadDeg`, `chop`, `crestAcross`). They are summed once
   into a tiling slope texture at two scales (`seaTileFrag`), every train a whole number of turns in the
   loop, so the sea loops with no seam. The pass reads the texture at the level of the pixel's footprint,
   softened along the view alone (`footTaps`, `footSoft`): short crests keep their ends. Under the camera
   come close the softening and the chop change (`closeSoft`, `closeChop`, `closeSwell`).
2. THE FAR READ. Where the waves are too small to draw, `farRead` and `FAR_GLSL` in `far.ts` return the mean
   of the faces seen for the slope that was lost (`lostByLevel`). Its two numbers of the water near the
   horizon are the sky's (`FAR_WATER` in `src/world/sky/constants.ts`). `farLift.ts`, `farPatch.ts` (the
   swell patches, gain 0.12, not fitted further by the lead's word) and `join.ts` (the row where the sea
   joins the horizon; the line after it is the sky's `shadeSceneLine`) finish the far sea.
3. THE DEEP. `deepLight.ts` and `WATER.deep`: the colour that comes up from the water, by the sun's height.
   `steepCam`: the relief and the light of the sea under a steep camera (the Map).
4. WHAT STANDS OVER THE WATER HAS NO COPY IN IT (D88). The mirror target (`mirrorScale`, half size on
   Desktop and iPad, a third on iPhone) is read three ways, all in the one pass:
   - the column: `columnTaps` blurred reads along the up-and-down line, dimmed by `columnDim`, so a body is a
     soft drawn-out light, never a shape (`lightColumn` in `trains.ts` is the same sum in plain numbers);
   - a plate's own glass keeps a tight image, marked from the plate's own disc and height with no read of the
     mirror's depth (`plateDiscs` in `stand.ts`, `plateTops` in `plateTop.ts`, `plateMark.ts`,
     `plateTopShare`, `plateEdge`); the water under a plate is darker (`underDark`) and calmer (`nearCalm`);
   - a light's foot: the bow's foot (`bowFoot`, one read of the mirror's depth in a box round the foot) and
     the bolt's foot (`boltFoot`, one tight read only while a strike is lit, only the mirror's brightest
     light). Each is skipped whole when its uniform's fourth number is 0.
5. THE RINGS AND THE CROWNS. The rain's own landings (`landings`, `sinceLandS`) are stamped into a slope
   texture (`ringStamps` in `rings.ts`, `RING_VERT`, `RING_FRAG`, `RINGS`, `HOLLOW`) and the sea reads it
   with its waves. No second mechanism. A crown is one band per landing (`CROWN_VERT`, `CROWN_FRAG`,
   `CROWN`), lit by the frame's light, and by the bolt's foot where a strike is lit (`CROWN.nearFoot`).
   The crowns' light follows the rain's (the lead's ruling of Dec 8, 6:05 AM MT): `CROWN_FRAG` multiplies its
   colour and cover by `uLand`, the rain's own share of its light (`rainOwn.uLand`, the same object the marks
   are multiplied by; the water sets nothing). It is 1 where a rain keeps its light, so a crown is never brighter
   than the fall that raised it; the rain dims its fall and its crowns in one place.
   THE RINGS AT THE FEET (`feet.ts`, `FEET`; the lead's ruling of Dec 7, 9:24 PM MT and Dec 8, 12:22 AM MT).
   What stands in the sea (the parts named in `FEET.parts`, today the week's seven pillars) sends rings from
   its foot by one more stamp of the same ring maker: its material, its shape, the same slope texture, drawn
   in the stamp pass by a flag read once a frame (`feetHere`, beside `rainHere`; the seam is the world's).
   Two packets a beat at each foot (`perLoop` 16 a loop), each of 2 broad soft crests `crestGapM` 0.07 m
   apart; `heightM` 0.0055, 0.013, 0.009 and `reachM` 0.2, 0.2, 0.12 m on Desktop, iPad and iPhone, fitted to
   approved 03; a hollow about the rim that never fills (`dark`: 0.06 m, depth 0.6). The feet's places are read
   off the frame's objects, never kept; the stamps close on the loop and use no clock. A frame with no feet
   draws nothing more. To make it again: put a part's name in `FEET.parts`; its box gives the foot's place and
   rim. Carried as differences: the picture's three or four rings for our two; the bright lip where the water
   climbs the glass; the dark shelf under the row is the week's, not the rings'.
6. THE PLATE OF ICE (`ice.ts`, `ICE_PLATE`). A body that lies in the sea is drawn by the sea itself: masks
   worked where the ray meets the plate's top (`thick` over the water), the waves' slope held (`rigid`), the
   ice's own colour from the frame's light (`fill`, `key`, `albedo`), frost by the world's noise at two sizes
   (`grainM`, so no tile's repeat shows), a wall with a dark foot and a bright lip (`wallFoot`, `wallRise`,
   `lip`), round points on the lip from a whole-number hash (`points`, `pointPx`, `point`) with their images
   mirrored by formula (`imageTall`, `image`), a water line (`lineDark`) and ripples (`rippleTurns`).
7. THE PADS OF SLUSH (`slush.ts`, `SLUSH`; the unit `snow`). A small body that floats is drawn by the sea
   itself too, with height: each pad is a low half ball (`halfM`, `deep`, `tall`) that the pixel's own ray
   meets by formula (`slushMeet`), its outline broken by the world's noise at two sizes on the pad itself
   (`lump`, `lumpM`, `lumpFine`, `lumpFineM`), so the crest is a crust of grains. The pads are a fixed list
   made once from a whole-number hash (`slushPads`, `seed`, `pads`, `across`, `gather`, `depth`) and written
   into the shader as constants; each rides a cycle of its own, whole turns in the loop (`nudgeM`, `bobM`,
   `turns`). The snow's colour is the frame's light as the ice takes it, a share of it taken to its own luma
   (`fill`, `key`, `albedo`, `pale`), a lit top over a shaded foot (`shade`, `shadeRise`), grain and glints
   (`grainM`, `grain`, `glint`). Its image is the same pad met by the mirrored ray from the water, drawn out
   (`imageTall`, `image`) and broken into flecks by the world's noise read on the water (`imageM`,
   `imageDeep`, `imageBreak`), and the sea round it is darker (`lineDark`, `lineM`).
8. THE PANS OF ICE (`pans.ts`, `PANS`; the unit `cold`). A low heap of clear lumps afloat: a fixed list from
   a hash (`panList`, `seed`, `pans`, `acrossM`, `behindM`, `halfM`), one of them large and the rest small
   (`large`, `smallMost`, `sizeFew`), each a wandering outline (`wander`, `lobes`) met ONCE by the eye's ray,
   at the sea. There is no wall and no lip (the first look had both: wafers). The water shows through a pan
   and keeps half its waves (`rigid`). The crumbs are the world's noise read ON the pan, in a frame turned to
   the line from the eye to the pan's middle and read slower along it (`lumpDeep`): the eye is low, a face is
   seen a tenth as deep as wide, and noise read square on the water comes out as flat streaks. The low puffs
   (the noise's red) make the lumps and bite the edge ragged (`patchM`, `bite`, `biteShare`); the cell noise
   (its green) makes the beads of light (`grainM`, `glintFrom`, `bead`). The image lies before the pan, toward
   the eye, under the pan alone (`image`, `imageM`, `imageSide`), broken into flecks by the same grain read
   (`imageBreak`), sheared so its rows do not repeat (`grainShear`). The sea round a pan is darker
   (`lineDark`, `lineM`). The field
   lies BEHIND the sculpture (`behindM`), because the close view of `cold` stands 0.55 m from a narrow
   sculpture and 0.26 m over the sea, and the nearest water it shows is 1.1 m behind the sculpture
   (MEASURED by a ruled grid drawn in the sea's pass, not kept).

The settings that matter most to the eye: `slopeRms` and `chop` (how rough), `footSoft` and `footTaps` (how
the sea goes smooth with distance), `columnDim` and `columnTallRad` (how much of a body the water gives back),
`plateTopShare` (where a plate's image ends), `deep` (the near sea's colour), `mirrorGridShare` (the mirror's
texels held still on the scene).

## What was tried and failed

- A second swell laid over the trains (trial v1): out by the lead's word; `trains.ts` stays as it reads.
- Glints as a scatter of drawn dabs (trials k3 and k8): refused, a second mechanism beside the mirror.
- A wider tight image of bodies (trial t3): ended with no head and no wider column.
- The bolt's image pushed wider by the waves (trial c2 of b5): thin slivers, not bars. `pushGain` 3 stands
  as a fit by eye.
- Solid jets on the crowns (trial r8): refused; the picture's crowns are thrown beads over a low dark
  splash. The ridges of r8 stand for a later head.
- The plate's mark from the mirror's depth: stairs at the image's edge (fault 107); replaced by the plate's
  own disc and height.
- Many sharp reads for the column (24): a body read as a shape; replaced by a few blurred reads.
- On the plate of ice: grain and glints from one noise tile (a grid of dots, trial i2); the points' images
  moved by the waves' slope (wiggling threads, trial i5); the ice with no gain on the sky's fills (not seen
  against the sea, trial i1).
- On the pads of slush: the snow at the ice's own gain on the fills (`fill` 5.5, trial s1): grey blue lumps,
  not seen as snow beside the flakes; one size of lump alone (trial s2): smooth domes, no crust; the lumps
  read finer than a pixel (`lumpM` 0.013): a clean outline, even ovals; the image broken by the sea's slope
  along the view: the swell is too broad under a pad, the smear stood whole (it is broken by the noise read
  on the water, `imageM`, `imageDeep`, `imageBreak`).
- On the pans of ice: the field laid round the sculpture's foot as the pads of slush are (trial p1): under
  the frame in `cold`'s close view, nothing seen; the crust's noise read square on the water (trials p3 to
  p5): flat streaks a few px tall; read slower along the world's depth (trial p6): streaks that lean toward
  the vanishing point off the axis; the wall bitten as deep as the edge (trial p7): teeth hanging under the
  pan; the frost at the ice plate's gain on the fills (`fill` 3.0, trials p2 to p5): white ovals, fried eggs;
  a top and a base met apart with a wall between (the first look): wafers with a clean wall, and the dearest
  piece of the kind's frame; the image's grain read on no pan (the nearest pan's frame was not kept off the
  pan): all or nothing, a flat smear; the image as wide as its reach all round: a halo, not an image.
- Fitting the water to a colour of the sky (the left's cream, D106; the `ice` kind's blue): not done. The
  water takes the frame's light.

## Cost

- One frame of Desktop Now at 2816x1584 on the build machine (a software renderer), frames 600 to 607, mean
  of the last 6: 11.6 to 12.4 s across this day's runs (MEASURED, alternated pairs).
- The bolt's foot read and the crowns' fall (head `dc4bbb53`): 0.8 percent over its base on Desktop Now,
  inside the base's own 3 percent spread (MEASURED, four pairs; level, not a proven zero).
- The plate of ice on a screen with no plate (head `a4ca1213`): 1.7 percent over its base on Desktop Now by
  five pairs, 0.3 percent without the one pair fouled by the builder's own work on the machine (MEASURED;
  level, not a proven zero).
- The pads of slush: on a screen with no fall of snow, and on the kind `snow` itself: see the head's report
  (MEASURED there by pairs).
- The pans of ice: on a screen with no `cold` sculpture, and on the kind `cold` itself: see the head's report
  (MEASURED there by pairs).
- Sunny's glitter (one draw of cards) on Desktop Now, `sunny`: 5.398 s with it, 5.438 s without, nine alternated
  pairs on tree `8daed3b5` (MEASURED Dec 7; not told apart from none; level, not a proven zero).
- The water's own share of a frame: UNKNOWN (there is no `pass-times` script).

## How a number is written into a shader's text (bytes)

- Every number goes into a text by the one helper `f(v)` of `src/world/water/num.ts` (four places after the point;
  `f(v, n)` for another count), never `.toFixed(n)` said in place: 235 of them cost about 200 B of the program
  (MEASURED Dec 7: 603,332 B to 603,127 B, every text the same to the letter by hash).
- The whole-number hash for a place's own number is `placeHash` of the same file; do not copy it into a new file.
- Tried and not kept: the mirror's depth in metres as a function said once. The text is shorter and the program
  9 B LARGER (MEASURED): the packer already folds a formula said twice. Measure a give-back, never reckon it.

## How another unit takes it

- The sea of any kind is the same pass: a unit adds nothing to have water. What changes by kind is the
  frame's light (the sky's) and the kind's settings read through uniforms.
- A body that LIES IN the sea (a plate of ice, a wake, foam) follows `ice.ts`: a file in
  `src/world/water/` that exports its named settings and its GLSL pieces, joined into `backgroundFrag`
  behind one uniform whose fourth number is 0 where the body is absent, so every other kind's bytes do not
  move; one seam in `src/world/pipeline.ts` (the uniform, its one set line from the frame's object, and the
  part's entry in `BUILT_PARTS` with no pass), granted by the lead; a test that pins the join and the seam.
- A small body that FLOATS (pads of slush, foam, a leaf) follows `slush.ts`: a fixed list from a hash, met
  by the ray by formula inside one bounded box of the sea, with its image by the mirrored ray; the same one
  uniform and one set line (the background material's own, so no seam is asked), read from an object the
  scene already stages.
- A thin flat body AFLOAT, many of them (pans of ice, floes, leaves lying flat) follows `pans.ts`: the list,
  ONE meeting of the ray with the outline, and the crumbs read in the pan's own frame turned to the eye.
  THE CHEAP OUTLINE: a wandering edge whose waves are whole doublings of the angle (`lobes` 2, 4, 8) needs no
  arc tangent and no sine in the fragment: the point's own cosine and sine are doubled by products, and each
  body's phases are written into the list as cosines and sines. Two traps of the shading language met here:
  `half` is a reserved word (a parameter of that name stops the whole program, and the sea draws BLACK: a
  black sea means the program did not compile), and a backtick inside a GLSL template string ends the string. Before placing
  any field, find where the unit's close view shows water: draw a ruled grid in the sea's pass once.
- The guarded pieces of the bodies in the sea (pans, pads, plate) are plain `if`s. TRIED: loops of one turn
  (`for(int once = 0; once < 1 && <the body is here>; once++){ ... }`). The picture's bytes were the same and
  the time was the same (MEASURED on `cold`, four alternated pairs: loops 4.739 s, `if` 4.713 s a frame), so
  the `if` is back. On the software renderer a guard does not make a body free where it is absent; pair every
  new body on a screen WITHOUT it before the gate, and make the body itself cheap.
- A rain that does NOT land on the sea (a boxed rain: the rain's births say `atSea` false, as on the Storm page)
  has no ring and no crown: the pipeline hides both scenes for that frame by one line of the water's, so
  their triangles are not drawn at all. No copy of the rain's rule: the births are read.
- A body that STANDS OVER the sea needs nothing: drawn into the mirror by the world, it is read as the
  column. It gets no copy. A light with a foot on the water asks for a bounded read like `bowFoot` or
  `boltFoot`, fed by one uniform.
- Rain on the sea goes through the rain's `landings`: the rings and the crowns follow with no new code.
- Import for plain numbers (tests, other seats): `farRead` from `far.ts`, `lightColumn` and `slopeAt` from
  `trains.ts`, `WATER`, `RINGS`, `CROWN`, `HOLLOW` from `settings.ts`, `ICE_PLATE` from `ice.ts`, `SLUSH` and `slushPads`
  from `slush.ts`, `PANS` and `panList` from `pans.ts`.

## An image of the sky's own bodies on the sea (the curtains of `northern_lights`)

- The sea gives the sky back, so a body that is IN the sky's panorama (the curtains, the stars' glow) needs no
  copy and no seam: find first why the sea does not show it. Draw the close-up with the sea's numbers turned one
  at a time in a scratch tree. For the curtains two numbers hid the image with the camera close: the sky was
  read at 0.35 of the mirrored ray's height (the dark under the curtains' feet), and the fall toward the
  frame's foot put the sky's share out a third of the way down.
- The mend is by KIND and by the camera's NEARNESS, set from the pipeline's own line into the sea's existing
  uniforms (`curtainsRead` and `closeOf` in `src/world/water/curtains.ts`, `WATER.curtainsImage`): the sea's
  program is not edited, so every other kind and every screen is equal by bytes without a proof for each, and
  the cost is none. The kind's name is the sky's own (`AURORA.kind`), held by a test.
- Left for the second look: the image is flat green crossed by thin dark lines where the picture has broad
  pale flecks, brightest at the foot; the bright line on the horizon is the far sea's, not the image's.


## A straight step in the sea, and a fan of rays (fault 166, the fan)

- A straight upright edge through wavy water is never the waves' and never the sky's (a mirrored ray would bend
  it): it is a term of the sea's program that changes sign with the pixel's own bearing. Find the column with a
  count (the step across it larger than both neighbours', by rows), then ask what moves it: here it moved by
  KIND with the same camera (the kind's heading turns the sun), and stood only on the layouts whose
  `crestAcross` is not 0.
- The first cause was a side picked by a flip of the sun's bearing (`x < 0.0 ? -1.0 : 1.0`), mended by a turn
  through nothing over 2 degrees. That hid the step and left the true fault: THE FAN, rays from the dial toward
  the eye over half the sea (all of it under fog at noon). The short crests' turn has a right side and a wrong
  one, and it is the WAVES' (the side on which a face's turn across the view adds to its turn along it); on the
  other side the two cancel and the crests smear into rays. The sun stood on the right side under rainbow alone.
- So: a side is never taken from the sun, or from any sign that moves with the kind or the pixel. It is one sign
  made once from the wave list's own heading (`crestSide` in `src/world/pipeline.ts`), carried by the two
  shares' uniforms, the same over the whole screen. No sign changes on the screen, so no seam can stand.
- The wave list is made ONCE, from rainbow's wind and heading (`src/world/pipeline.ts`, `windTo`): the waves run
  the same way across the screen under every kind. A kind's own wind turns nothing in the sea.
- Prove a cause by a trial that can tell. Leaving the sun's line out was equal by hash under fog and read as
  "not the cause": without the line the turn is to the right, where fog's sun already put it. The trials that
  told: fog with the turn forced left (the fan gone), rainbow with it forced right (the fan there).
- What to look at after such a mend: every kind whose sun stood on the other side moves (iPhone fog 37% of px,
  cloudy, rain and sunny 20%); rainbow's judged stills stay equal by hash, but for one pixel by one level in the
  iPhone Map's foot row, where the steep camera's lowest rows reach past the sun's bearing.
- On this machine (software) the code under an `if` is run for every pixel and thrown away: an `if`, a box or a
  shorter list saves no time here. Measure with the text out of the program, not with a uniform switched off.

## A sea's colour by kind (the blue of `sunny`)

- Measure before fitting: the same boxes on the approved picture and on our still at the same size (mean RGB and
  the 99th share of the brightest channel). For `sunny` at 2816x1584 the near sea read 18, 60, 93 against the
  picture's 40, 85, 121, and the frame's foot on Desktop Now 6, 13, 27, near black.
- Two things colour the near sea: the deep colour, and how far down the frame the sky's share reaches
  (`WATER.steepFall`). With the eye low most of the near sea is the sky given back, so the fall moves the near
  boxes and the deep colour moves the foot. Fit the fall to the close view's boxes first, then the deep colour to
  the foot on Now.
- A kind's own numbers go on the sea's OWN uniforms. The deep colour is shared with the sky's panorama and the
  bodies' light: give the sea's material its own `uDeep` object, set from the shared one times the kind's numbers
  (`SUNNY_SEA.deepTimes`), and never write the shared one. The fall goes through the one write of `uSteep.y`
  (`curtainsRead`), so the pipeline keeps one line for it.
- Every other kind must read times 1: say so in a test over every kind the set names, and the gate's determinism
  proves no byte of theirs moved.
- The mean of a flat sea can match the picture and still look wrong: the picture's sea has light and dark faces
  (99th share 186 against our 151). The colour does not mend that; the short crests do, as their own look.

## A sun's glitter on the sea (the road under the ball of `sunny`)

- What failed first: lighting the sea's own faces from the ball in the sea's shader. With waves this low the lit
  faces are a pixel or two: salt, and it crawls. A scatter of drawn dabs was refused too (no second picture of
  the body, no second mechanism beside the mirror).
- What holds: stamps at hashed places in the ball's road (`SUNNY_GLITTER`, `glitterSpots`: a seed, no clock). Each
  is one soft disc of added light, lit by ONE rule: the face at its place, by the LONG waves alone (the sea's slope
  texture at a coarse level), sends the eye's ray into the ball's disc or it does not. The places never move; only
  the light of a spot changes, so nothing crawls and the loop closes with the sea's own.
- Read the slope ALONG THE VIEW alone. A swell that runs aslant leans the whole road when both parts are read.
- The long set is far too low to reach the ball (slope about 0.015, needed 0.07 to 0.15): `gain` takes it steeper.
- Each spot carries its own share: its brightness, how large its bloom is and how soon it lights. A few blaze, most
  are dimmer, some half clear. Flat discs of one brightness read as confetti.
- The disc's profile is a white heart (a bell) in a body that falls soft to a warm edge.
- The warmth is the heart's, not the body's. Tried first: a body of deep gold that hid most of the sea under it
  (`cover` 0.8), since pale light added to a blue sea reads grey. Its soft rim, half over blue, read as a tan ring.
  What holds: hide little (`cover` 0.1) and make the heart's light a deep warm colour that `strength` takes to
  white at the middle; it falls through cream to peach, as the picture's discs do (they are light added to the sea).
  Also failed: a hard edge with a richer body (flat khaki discs); the small cover with a cream heart (grey-blue).
- The world's tone curve (AgX) washes a bright warm light to white and leaves a dim one brown. `rich` deepens the
  colour before the curve; past about 3 the dim discs' edges read copper, toward orange.
- On the line the waves are too far to tell apart: there the ball's disc is wider along the view (`band`), every
  disc blazes and they run into one bright band; the ends fade by the rule's own fall across the view.
- Now is not the close view. Its focus is deep and the ball far: small discs down a road read as salt in a box.
  Draw the band on the line alone there, by one rule for every layout: a share of the ball's width as the eye sees
  it, a fixed shape (over 4 wide to 1 tall), a disc under a quarter of its height. A rule tied to the ball's angle
  and rise gave a band on Desktop and a lump on iPad and iPhone, where the ball stands far and low.
- Cost: one draw of 2,000 cards (4,000 triangles) in the front pass; a spot with no light is no card. It is not
  in the mirror and reads nothing of the scene.

## The crowns' and the rings' cost on a small screen (a live iPad or iPhone)

- Where the cost was: not in the pixels. A crown was a ring of sixty-four faces round its hit, and the crowns were
  cut into the rain's own count of runs (64), each run a call in the mirror and a call in front. On iPhone at `low`
  the water's row was 83,712 triangles in 19 calls of a table of 150,000 and 90.
- What holds, three parts, all in `src/world/water/cost.ts` (`SEA_COST`):
  1. A cut by level. The drops that raise a crown are taken in a round of six, each named by the lowest level that
     still draws it: `low` draws a third, `medium` half, `high` all, and what a lower level draws is among a higher
     level's, so a step of level takes crowns away or gives them back and none changes place. The runs are put in
     that order once at the making; a level draws the first of a run's own (`instanceCount`), so no buffer is made
     at a step and no draw range is set.
  2. A card. The crown's vertex text already lays its ring of faces flat on one card that faces the eye; the ring
     was sixty-four triangles for a card's two. The stamp of a ring on the sea is a square round the front's circle
     in place of a flat ring of faces.
  3. One run. Once a crown is a card a run holds a handful of cards, so the crowns ride in one run: one call in
     the mirror and one in front. A crown not alive is a card of no area. The count of runs is the fourth word of
     the pipeline's `inst` (the rain's count is its default, so the rain's own lists are as they were).
- A capture and Desktop keep the ring of faces, the flat ring and the 64 runs: no judged still moves (MEASURED:
  `rain` and `thunderstorm`, Desktop and iPhone, frame 240, the same bytes before and after).
- What it looks like: by the lead's eye at 1:1 on iPhone, no loss at a third or at half.
- Do not: thin the crowns by a hash of the frame (they flicker), or drop the mirror's crowns (the image under the
  line is the crown's light on the sea).
- Cost, MEASURED on tree a1c92632 at the draw calls (`rain`, a live page, one late frame, the row `water` of
  lab/glass/owners.mjs), before to after: iPhone `low` 96,496 triangles in 13 calls to 11,150 in 5; iPad `low`
  107,616 in 11 to 13,206 in 5; iPhone `high` 166,512 in 19 to 50,452 in 5. In the program: 494 B.

## The crown of splashes with the camera close (rainbow's close-up)

- What the picture has: a line of fine broken water with thin fingers and specks flung over it, not heaps of round
  beads. What reaches it by the crown's own numbers (`CROWN.close`, `CROWN.burst`): with the camera close the
  burst's parts stand far apart and high about the hit and are larger; the two jets are thin, tall, uneven, apart
  and hardly rise; the beads are small.
- The fine spray is every rain's and every screen's. Dense enough to read as a fling on the close-up, it runs the
  bursts of Desktop Now into one even belt of specks. Hold it where the bursts stay apart there and take the
  close-up's loss.
- Not reached by numbers: one unbroken line (the count of landings at a moment is the rain's) and the dark ridge
  under the line (the picture's is one wave's dark face that every burst stands on; ours land apart in depth. The
  hollow under a landing made twice as wide and deeper hardly showed).

## A plate's image is the plate's alone (the tick beside a plate at night)

- The plate's tight image is marked by sums from the plate's disc and top, not read from the mirror's depth, so its
  edge has no stairs. The price: the mark reaches a few pixels past the plate's own outline (the disc's soft edge,
  the rounded shoulder under the top), and there the mirror holds whatever stands BEHIND the plate. At night a
  piece of the hour ring behind a plate stood in the water as a light tick beside the plate's image.
- What holds (`WATER.plateBehind`): one read of the mirror's depth under a plate's width. Where a thing is DRAWN
  there farther than the plate's far side, the place is read as the column, as every standing thing is. Where
  nothing is drawn behind, the mark is untouched, so the worked edge stays.
- A thing is what stands on the eye's side of the bow's plane. Do NOT test the depth against the cleared 1 alone:
  the world draws the bow's depth-only mark into the mirror (no colour), and with it counted every plate's edge
  in `rainbow` was cut to the mirror's texels (243 to 2,504 pixels a still, MEASURED). Check `rainbow` by hash
  after any change here.
- Tried first and failed: taking only a glint's light out (the tick is not a glint: it is a dimmed piece of glass,
  about 90 of 255 on a sea of 25); a test of every light behind the plate (the sky behind would cut the image's
  edge to the mirror's texels in every kind).
- Cost, MEASURED: 112 B in the program.
- The pale row (iPhone `rainbow`, under the first plate): the depth is read at its nearest texel and the colour
  smooth, so a bright thing's colour reaches half a texel of the mirror past its depth on each side, and its top
  row stayed in the image. The depth is read twice, half a texel above and below (`plateBehind.half`), and
  the thing is taken where either read sees it. Do NOT move the one read a whole texel instead: it trades the row
  at the thing's top for a dimmer one at its foot (MEASURED, a trial).
- On iPad two small cream dabs stay under the first plate in `rainbow`: they are the plate's own glints in its
  own image (`plateImageGlint`), by design (the lead, Dec 7, 2:05 PM MT). No number moves for them.

## A small bright thing's image in the sea with the camera close (the flecks under a crown)

- What the picture has: under each burst a long bright image, broken into flecks by the swell.
- Why it was missing: a thing that stands in the mirror is read as a soft dim column (four taps over a wide angle),
  right for a tower of cloud and far too soft for a crown a few pixels wide; the tight image is a plate's alone.
- What makes it (`WATER.streak`): with the camera close the sea reads the mirror a few times more above the pixel,
  each read moved up by the wave's own slope, keeps the brightest of what is bright there and adds it. A face
  tilted toward the eye gives the crown back and a face tilted away does not, so the image is cut by the waves
  themselves. Nothing is drawn and nothing but the mirror is read.
- Hold it three ways or it does harm: to a frame with a rain (the pipeline's `uStreak` is 0 without one), to the
  camera's nearness, and to the rain's own square. Without the hold every bright body over the sea on Desktop Now
  got a broken copy of itself at the frame's foot (MEASURED: 134,496 pixels moved; with the hold, none).
- Do not: lengthen the reach to close the gap under a crown's foot (the flecks smear into bars), or lower `from`
  (the sky's own light on the sea starts to double).
- Still unlike the picture: the flecks are wider than its thin columns and stand a little clear of the crown's
  foot; cream where the picture is peach (the crown's colour is the rain's light).
- Cost, MEASURED: 156 B in the program; on Now no read is made.

## A sea under a steep camera by day (the Map's words on a bright sea)

- What was wrong: the sea under the Map's camera was fitted at dusk (approved Desktop 09) and takes the stage's own
  light, so by day it stood three times brighter and the white words on it fell under 3 to 1.
- What makes it (`WATER.steepCam.knee`): the steep light is bent by its own strength. A weak light (dusk) passes
  nearly whole, a strong one (noon) is held near the knee. No hour and no kind is in it, so it follows any stage.
- Measure the bend by the light a LEVEL sea would take at that place, not by the pixel's own light. Bent each by
  its own light, the brightest facets lose the most and the waves stand as a flat grey card (MEASURED, a trial).
- How to set the knee: draw the Map at dusk and at an overcast noon, read the upper left box (median relative
  luminance), and lower the knee until the noon's words hold 3 to 1 while the dusk's box stays where it was.
  A fourth power under the root gives a sharper turn than a square: the square bent the dusk before it held the day.
- Do not: lower the gains instead (the dusk fit goes with them), or key it on the hour or the sun's height (it does
  nothing for a low sun on a hot evening).
- The hue by day (`WATER.steepCam.hue`): what the knee keeps is tinted by the sea's own deep colour (`uDeep`), by as
  much as the knee folded away, so a noon's sea is a slate blue and a dusk's keeps its rose. Scale the deep colour
  by its green to a share under 1 of the grey it replaces: the ground is then never lighter and no ratio falls.
  MEASURED: two tints scaled lighter than the grey (the first two trials) cost up to 0.13 of the lowest ratio.
- Do not: fit a blue of your own, or read Now's sea colour off a picture: the deep colour already follows the hour.
- The hue's share is by layout (`WATER.steepCam.hueBy`, baked in each layout's text, no uniform): a layout whose
  steep light is the dimmer (iPhone's `light`) has less of it bent by the knee, so the same share leaves its sea
  grey beside the others. Fit the share, not the light: MEASURED on iPhone's Map under cloudy, blue over red in
  the sea's box 1.30 at 2.4, 1.39 at 3.2, 1.46 at 4 (Desktop's and iPad's 1.46), lightness 0.1613 to 0.1605, and
  no run of words under 3 to 1 at any. The far third of iPhone's sea stays grey at every share (the light there
  is too weak for the knee to bend, and the hue goes by what the knee bends): a carried difference.
- On the way to the Map (`WATER.steepCam.fromDeg`, `byDeg`: 16 and 30; the lead's ruling of Dec 8, 2:10 AM MT):
  the steep light comes in with the camera's own pitch, and it came in late (20 and 45), so the sea stood near
  black while the camera had tilted over it. The camera's pitch on the way from Now to the Map is 12.96, 21.12 and
  30.00 deg at shares 0.3, 0.4 and 0.5 on every size. MEASURED on Desktop, the open sea's box at share 0.4, luma
  of 255 before and with it: cloudy 14.7 and 62.5, the showcase day's dusk 13.8 and 20.8. 16 is the least a level
  camera leaves (tests/water-steep-camera.test.ts); the Map at rest, at 60, is past both ends and does not move.
  Carried: at share 0.3 the gate is shut and the sea is near black (12.9 under cloudy). A floor on the sky's fall
  reaches it only under a bright sky and moves the Map at rest: tried in the lab, not taken.
- Still unlike a picture: the Map's sea by day is Now's hue at the Map's lightness, not Now's sea, and the light
  falls evenly where the approved dusk falls from the upper left to the lower right. No approved Map by day exists
  to fit either to.
- Cost, MEASURED: see the head's report (under 100 B in the program).

## A lattice of dots on a calm sea (fault 153: `fog` at noon on iPhone)

- What was wrong: in the mid sea of iPhone a regular grid of dots (the band's highest peak has a period
  of about 12 px, MEASURED), most plain on a grey calm sea.
- What it is, as far as the trials go (the cause is not proven): the grid of the level the fine set is read at. The
  reads lie along the view, so the waves left near that level's limit are softened along the view and stand whole
  across it. What it is NOT (each MEASURED, a trial): the base texture's texels (`tilePx` 512 left it as it was), or
  the fine set crossing the swell's rows (said by the water before the trials, and wrong).
- What mends it (`WATER.footAcross`): with four reads the inner two and the outer two are moved to either side of
  the line, 1.5 texels of the level read apart. No read is added.
- The order of the sides matters: inner against outer (+ - - +) leaves the mean on the line. Side by side in turn
  (- + - +) leans the mean to a diagonal, and with two reads it combs the sea into slanted streaks (MEASURED on
  iPad, a trial). With two reads the form written gives 0 for both, and the shader keeps the old read there
  (`#if FOOTB > 2`): Desktop and iPad do not move and compile the old text, so they pay nothing by construction.
  A frame's time does not settle a cost this small: two alternated pairs at 2816x1584 stood 1.0 percent apart
  without the switch (12.27 s tree, 12.39 s) and 1.2 percent apart with it (12.46 s, 12.60 s), on text that is the
  same. Do not read a difference under about 1.5 percent out of four runs.
- How to set it: draw `kind=fog&time=12:00` on iPhone, frame 240, and read the band of 4 to 12 px in a window of
  the mid sea with no icon in it (x 480 to 880, y 1780 to 1880): the highest peak over the band's median. 15 before;
  4 at 1 texel, 2 at 1.5, 4 at 2, 15 again at 3 (which fits a lattice about 3 texels of the level across; that
  is read from where the peak comes back, not measured).
- Do not: lengthen `shortestM` of the fine set instead (the dots go and the sea turns to combed streaks), or
  move the long set's reads too (nothing gained, MEASURED).
- Still unlike a picture: faint level ripples stay in the mid sea; they are the waves, not the grid.
- Cost, MEASURED: see the head's report (under 100 B in the program; the same count of reads).

## What lies in the sea across a change of kind (the glitter, the pans, the pads of slush)

Written Dec 8, 2026, 12:58 AM MT, on the head that carries it (the lead's rulings of Dec 7, 11:29 PM, and Dec 8, 12:22 AM MT).

- The kit's row (kit/spec/MOTION.md, "Kind to kind"), by the lead's reading: the sea state crosses over the whole
  bar; the glitter is the image of its light's source and goes and comes with it; the pads lie under a fall and the
  pans about a crystal, the kind's weather: the old lands in beats 1 and 2, the new begins on beat 3.
- The stage's `opacity` alone is NOT how far a thing is there: it stays 1 while a thing forms, unforms or clouds
  over. What the sea holds of a sculpture goes by `glassHere` (`src/world/water/stand.ts`): the fade times the
  glass, 1 at rest. Read so, the glitter goes over the orb's own half beat and the pans as the crystal clouds over.
- A fall says its own going and coming in two words (`bornStoppedBeats`, `bornStartedBeats`, the stage's): the
  pads lie by them (`slushLies`, `STAND.fallBeats`, held equal to the stage's hold of a stopped fall by the test),
  at nothing on the frame the stage lets the held fall go. The Map's live stop and start of the fall write the
  same two words, so the pads follow them with no change of kind; on the way to the Map that share is times the
  share by the land's rise (`afloat`, the world's), each going to nothing without a step.
- MEASURED on the mover's frames, 60 a second, 240 a move (`tests/water-kind-cross.test.ts`): no share of the
  three moves by more than 0.05 in a frame. Before: the glitter stepped at frames 60 and 121, the pans at 120, the
  pads at 75 and 120. At rest every share is 1: no still at rest moves (proved by hash on the head).
- THE SEA STATE BY KIND (the deep colour's times and the cosine the sky's share falls over, for `sunny`; the low
  sky's read for `northern_lights`) moved whole on the one frame the word changes hands (frame 120 of 240; the near
  sea on Desktop by 29.5 to 37.1 levels in that frame, MEASURED; the lead's fault of Dec 8, 1:03 AM MT). It is now
  crossed by the air's own share between the two kinds (`acrossKinds` in `curtains.ts`, the motion's `kindFrom`,
  `kindTo`, `kindShare`), in the two set lines of the pipeline; no shader text. A new number of the sea by kind goes
  through `acrossKinds` the same way, never straight from `frame.air.kind`.
- What is left on the picture, MEASURED Dec 8 on the head (Desktop Now, the two near-sea boxes, luma of 255 moved
  on frame 120): sunny to cloudy 11.9 and 8.9, sunny to rain 4.2 and 0.6, cloudy to sunny 11.9 and 8.9; 1.0 or
  less on every other frame read. It is not the sea's: the sky and the frame's light change whole on that frame
  (the sky's box by 16.0, 13.2 and 14.8 there, 0.04 or less elsewhere) and the sea is their image. From cloudy to
  northern_lights the boxes read the same with the cross and without it; the sky's box moves 83.7 and then 40.6.
  The sea leads the sky by half a bar until the sky crosses: it is not chased here (D88: no second read of a sky).
- NOT yet so: the deep's share by the kind's own air (`deepShare`, set with the frame's state) is held until the
  sky's crossing is built, so that the deep is not built twice.

## The pads of slush keep off the type (Dec 8, 2026)

- The fault (the lead, 8:05 AM MT; the tools' judge): iPhone Now under snow, frame 600, the ring's label 80% at
  hour 10 stood on a pad, 0.176 over its ink's 0.099. MEASURED on the tree: three pads stood on or against a
  label's block on iPhone (pads 4, 10, 12), two on iPad (4, 12), none within 65 px on Desktop.
- The way: a pad gives up its SIZE, one number for the whole pad (never by pixel: no pad is cut by an edge), where
  type stands at its own middle on the frame. `slushSizes` (`slush.ts`) puts each pad's mean middle through the
  frame's camera once a frame and reads the stage's one reader, `shadeStandsAt` of `src/world/shared/shade.ts`, with
  the pad's own reach on the frame plus `SLUSH.clearPx` as the fall. So the size is 0 with the middle on a block,
  1 from the pad's reach and `clearPx` off it, level at both ends between, and it goes by the block's own share:
  a label that arrives takes the pad down as it comes. The sea's text multiplies a pad's three half sizes and its
  water line by `uPadSize[i]` and passes over a pad under `SLUSH.sizeLeast`.
- Nothing is held from frame to frame (frames are drawn in any order). At a size step the whole frame is laid
  again in one frame and a pad's size changes with its place on the frame.
- To see it: `node tests/type-ground.mjs --layouts=iphone,ipad,desktop --route=now --kinds=snow --frame=600`, and
  the two stills it leaves in `out/work/type-ground/`. The case: `tests/water-slush-type.test.ts`.
- The import line: the slush's line in `src/world/pipeline.ts` stays AFTER `./water/shaders`. Before it, the file
  came 68 kB earlier into the page and 4,754 pieces took new short names: the pair read 789 B as sent, 490 B with
  the line where it is (MEASURED, one worktree, tree e7133835). Pinned in `tests/water-slush-type.test.ts`.
- Bytes, MEASURED on tree e7133835 (take 118): as sent 591,761 to 592,251 (490 B: the stage's reader's body 203 B,
  paid once in the page, and the slush's own lines 289 B by lab pairs); as written 1,817,960 to 1,819,006.
- Proofs, MEASURED on the head 838c7ecb against that tree: the judge's line for iPhone Now under snow exit 0 (hour
  10's 80% on 0.048 of 0.099); the judge whole under snow on three sizes at frames 0, 240, 480 and 600 shows no
  fault whose ground is a pad; 36 of 36 stills of other kinds equal by hash, and Desktop's snow at frame 600 equal;
  iPhone's snow differs by 2,454 px of 3,013,524 and iPad's by 1,290 of 3,983,184 (the pads under type only).
  Sizes at frame 600: iPhone 20 pads whole of 24, one at 0.81, one at 0.02, two gone; iPad 22 whole, one at 0.33,
  one gone; Desktop 24 whole.
- The opening (`/now?kind=snow&opening=4.5` to `6.5`, the hours arrived by 0, 0.25, 0.5, 0.75, 1): the pale pad
  under hour 10 reads 105, 58, 23, 4, 0 px on the head (105, 100, 97, 91, 90 on the tree): it goes with the label,
  no step in one frame.
- The sheets (not in this folder, which holds its eight): the lead's sheet of iPhone at frames 600 and 0, tree
  beside head, with hours 2 and 10 at four times; the opening at five shares; unit snow beside the approved Snow.
  Drawn by `node tests/type-ground.mjs` stills of the tree and the head, cut by rows 400 to 700 of the frame.
- The whole gate, MEASURED on 838c7ecb with tree e7133835: `npm run test` exit 0 (417 files, 4,474 passed, 1,051 s),
  `npm run determinism` exit 0 (790 s), `npm run compile -- --whole` exit 0 (16 pages, 2,174 programs linked, 0
  failed, 1,746 s). The frame on iPhone at `level=low` under snow: tree 7.915 and 8.121 s, head 7.878 and 7.747 s.

## A near sea darker and greyer than its picture, the foot already right (the sea of `rainbow`, Dec 8, 2026)

- The fault (the lead, 11:46 AM and 12:19 PM MT, on the lab sheet beside approved Desktop 01): among the plates
  the look sample's sea stood dark and grey, 21, 24, 42 (level 25.3 of 255) where the picture has 22, 37, 63
  (35.2); under the week row it stood at the picture's own level (13.7 against 13.8). So a lift of the whole deep
  colour is wrong: it mends the plates' row and spoils the foot (17.5).
- The way, two numbers of the kind's own by layout, `RAINBOW_SEA` in `src/world/water/sunny.ts`:
  `fallOverTimes` (the sky's share falls toward the foot over 1.4 times the layout's own cosine, so the near sea
  gives back the low sky's band) and `deepFarTimes` (a lift of the deep colour, -0.35, 0.7, 1.0 of the sea's own
  by channel, ADDED by the sky's own share `steep` in the sea's one sum: `(uDeep + uDeepFar * steep)`). The share
  is whole where the sea gives the sky back and nothing at the foot (`steepLeast` 0), so the lift is gone there.
  One uniform, `uDeepFar`, set on the same frame line as `uDeep` and crossed between two kinds with it
  (`acrossKinds`). Every other kind's lift is 0, 0, 0: the sum is `uDeep + 0`, the same bits.
- Desktop and iPhone. iPad takes none (two of its three measures went away from its picture in the lab).
- To see it: `node tests/type-ground.mjs --layouts=desktop,ipad,iphone --route=now --kinds=rainbow --frame=240`
  and the stills it leaves in `out/work/type-ground/`, beside
  `references/approved/screens/desktop/Weather App - Desktop 01 Now - 2816x1584.png`. Boxes at 2816x1584: the gaps
  of the plates' row (rows 1240 to 1290, 60 px about x 586, 915, 1244, 1572, 1901, 2229); under the week row (x
  300 to 2500, rows 1500 to 1584); right of the plates (x 2580 to 2800, rows 1100 to 1300). The case:
  `tests/water-sunny.test.ts`.
- MEASURED on the head 6dec09fe against tree 7fead79c, frame 240, picture / tree / head. Desktop: among the plates
  35.2 / 25.3 / 35.0 (26, 35, 58); under the week row 13.8 / 13.7 / 14.6; left of the plates 53.5 / 51.2 / 58.9;
  right of the plates 18.1 / 17.2 / 20.9. iPhone: before the plates (x 60 to 1120, rows 1905 to 1985) 29.7 / 24.1
  / 29.2; left strip 47.7 / 29.6 / 33.1; right strip 22.5 / 24.9 / 27.8. The type judge exit 0 on three sizes.
- Every kind at rest by hash: 73 of 75 stills equal (25 kinds, three sizes, Now at frame 240); the two that move
  are Desktop's and iPhone's rainbow.
- Bytes, MEASURED on tree 7fead79c (take 138), one worktree, one run: as sent 594,708 to 594,892 (184 B); as
  written 1,824,750 to 1,825,149. The lab's bare word in one line read 25 B; the same pick named by kind and by
  layout with no shader line read 111 B: a price is a pair, never a guess from a hack.
- Still wrong beside the picture: no fine dense ripple to the line; the plates' images soft where the picture's
  are sharp; no rings round the plates; Desktop's left of the plates 5.4 over; iPhone's picture falls from 47.7 at
  the left strip to 22.5 at the right and ours from 33.1 to 27.8.

## A flat strip of green and rose under the line (northern lights K, fault 4; Dec 8, 2026)

- What was wrong: under the curtains a flat strip about 25 rows deep lay under the horizon, with a hard top and
  foot: "one row of the sky stretched across the frame". Rose on Desktop and iPhone, dim on iPad.
- What it is: the night's dark band under the line (`WATER.farLift`). The band reads the sky higher than the
  mirrored ray. Under a clear night that is dark sky and the band is dark, as it should be. Under the curtains it is
  one bright row of them.
- What mends it: the band's rise falls to nothing under the curtains, by kind (`WATER.curtainsImage.farLift`, 0;
  `curtainsRead` in `curtains.ts` gives 1 for every other kind). The pipeline's one line of `curtainsRead` takes it
  after the frame's state has set the rise by the sun's height, and crosses it between two kinds with the air's own
  share (`acrossKinds`), so no frame steps. No shader text moves and no line of the world's.
- To see it: `node tests/type-ground.mjs --layouts=desktop,ipad,iphone --route=now --kinds=northern_lights
  --frame=240`, the stills in `out/work/type-ground/`, the 25 rows under the line (Desktop row 984, iPad 982,
  iPhone 1497) against the sea 60 to 300 rows under it. The case: `tests/water-curtains.test.ts` and the two pairs
  `clear_night` and `northern_lights` in `tests/water-kind-cross.test.ts`.
- MEASURED, frame 240, mean of the band (x 5 to 95 percent) before / after, and the sea under it: Desktop 67, 82,
  77 / 15, 50, 42 over a sea of 42, 67, 58; iPhone 71, 61, 79 / 56, 109, 70 over 58, 99, 74; iPad 11, 30, 43 / 10,
  28, 43 over 16, 38, 43 (its strip was dim and hardly moves). Before is the sea of tree 709f7946.
- Across a change (clear night into northern lights, Desktop, shares 0.25, 0.46, 0.54, 0.75, 0.96, 0.999 of the
  bar): the band's green reads 59, 94, 96, 79, 51, 50. No step between two stills (at most 1.4 levels for each 0.01
  of the bar). Still wrong: in the middle of the change the strip stands, at part strength, and is gone by the end;
  both kinds' numbers are right at rest and the cross between them is a straight line.
- Do not: take the kind inside `farLiftRise` and hand it in from the frame's state. It works, but it turns two
  lines of the world's for nothing.
- Still unlike the picture: Desktop's band is now darker than the sea under it (50 against 67 in green); iPhone's
  sea is a bright green field edge to edge where the picture's is dim; iPad's cut shows little green.
- Bytes: see the head's report (a pair of one worktree).


## A navy sea under a brown sky (fault 285: the sea of `dust` and of `smoke`; Dec 8, 2026)

The sign: the sky of a kind is tan or brown and the near sea stands the deep navy of every kind, so the frame's
foot reads as another scene. MEASURED at 2816x1584, Now, frame 240, near sea at the frame's left edge (75 to 95 %
of the sea's depth, x 0.5 to 8 %): Showcase Dust 84, 54, 24 and ours 8, 14, 28; Showcase Smoke 63, 41, 28 and ours
8, 14, 28.

1. Do not tint the sky's image and do not add a uniform. The sea has two numbers by kind already, both in
   `src/world/water/sunny.ts`: the deep colour (`seaDeepTimes`, times the sea's own by channel, on the sea's own
   `uDeep`) and the reach of the sky's share toward the frame's foot (`seaFallOverTimes`, through `curtainsRead`).
   A kind takes a row of its own (`DUST_SEA`, `SMOKE_SEA`) and one more link in each chain. No shader text.
2. Fit three things TOGETHER, never the colour box alone: the near left against the picture, no line of type on a
   lighter ground than the tree's past its ink (`node tests/type-ground.mjs --layouts=desktop,ipad,iphone
   --route=now --kinds=dust,smoke --frame=240`, the lines "stands on" of tree and head set side by side), and
   ripples still seen (the relief of the box).
3. The deep colour: red most, then green; the blue falls a little under 1 (the navy's blue stands over the
   pictures'). The reach: at 1 the near sea is an even floor with no ripple (Dust's relief 0.7 of 255); a long
   reach gives the pale wall back, so the sea goes grey-blue and the day labels go over their ink (Dust at 2.4 read
   92, 70, 50; Smoke at 8 read 87, 69, 53 and put "SAT" and "WED" at 0.145 and 0.149 of 0.141). As set: Dust
   [12, 5, 0.8] at reach 1.5 reads 89, 62, 28; Smoke [7, 3.2, 0.9] at reach 1.5 reads 63, 44, 27.
4. A brown FAR sea lifts the ground under the readings' labels (Smoke on Desktop: "Steady" 0.112 to 0.117 of
   0.109). Hold the far sea at the sea's own colour with the lift by the sky's share (`seaDeepFarTimes`, the two
   rows sum to 1, 1, 1): the brown then comes in only as the sea steepens toward the eye. Smoke has it; Dust's
   picture is brown to the line, so Dust has none. The far and the middle sea otherwise follow the wall and are
   not the water's to mend; the red glitter under Smoke's sun is fault 212.
5. A change into and out of the kind must take no step: add the pairs to `tests/water-kind-cross.test.ts`.

Still wrong after it: Dust is a smooth brown floor with faint long ripples where the picture is heavy chop with
pale crests and glints; on iPhone the near sea of both kinds is an even floor (relief 1.0 and 0.7); Smoke has no
ember sparks and its right half is not pale to the foot as the picture's is. The type judge does not gate these
two kinds: 28 lines stand over their ink on the tree by the wall's light.

## A row of white dots along the line in a flash, and a bright sea under the curtains on a phone (fault 298 and the sky's lift by kind; Dec 9, 2026)

Two small mends by numbers, gated as one head on take 186 (5a95d67d).

The crowns in a flash (fault 298):

- The sign: at a stroke of `thunderstorm` (Desktop Now, frame 1321) a level row of white dots stands along the sea
  from x 992 to 1,682 of 2,816, a quarter of the frame, where MOTION has "a long broken column under the bolt".
- What it is: the crowns of the rain, whitened by the flash. `CROWN.nearFoot` gave the flash's share whole within
  2 of the glare's reaches of the bolt's foot, fell to 0.4 of it by 8 reaches, and kept 0.4 with no strike.
- What mends it: `CROWN.nearFoot` is `{ reach: [0.8, 1.6], far: 0 }`: the column's own width and nothing past it.
  A flash with no strike on the water whitens no crown. Numbers in the crowns' text alone, no new line.
- To see it: `node tests/type-ground.mjs --layouts=desktop,iphone --route=now --kinds=thunderstorm --frame=1321`
  and the same at 1290 (the frame before the stroke); the stroke's rise is the mean of the still at 1321 over the
  mean at 1290.
- MEASURED: the rise 13.30 to 12.48 in 100 on Desktop, 13.63 to 12.72 on iPhone. This is 6 in 100 of the rise:
  it does not bring the stroke under the kit's 10 in 100 (law M10).
- Still wrong after it: a pale level slab stands behind the foot (rows 1,095 to 1,125, x 1,030 to 1,680; luma 76.0
  to 67.9 by this head, 31.2 before the stroke); our column is a broad soft block where the picture's is thin
  broken bars.

The sky's lift under the curtains (`northern_lights` on iPhone):

- The sign: iPhone's far sea under the curtains reads 62, 109, 76 where the picture's reads 36, 85, 65, a bright
  green field. The cause is iPhone's `WATER.skyLift` (0.08: the mirrored ray reads the sky higher), fitted by day.
- What mends it: the lift goes by kind, as the fall's reach and the far band already do. `WATER.curtainsImage`
  carries `skyLift: { desktop: 0, ipad: 0, iphone: 0.03 }`; `curtainsRead` gives it as a fourth number (every other
  kind: `WATER.skyLift` of the layout); the pipeline's one line of `acrossKinds` crosses it between two kinds and
  sets `uSkyLift`. No shader text moves.
- The same line takes the night's strip out of the change of kind: the far band's rise is held at zero or more
  (`Math.max(farLift, 0)`) and `curtainsImage.farLift` is -3, so across a change into the curtains the band is gone
  by a quarter of the bar and not at its end (MEASURED in the lab at 0.25 of clear night into northern lights: the
  bar 18, 57, 41 to 13, 50, 36 on a sea of 3, 19, 30; gone at 0.46, 0.54 and 0.75).
- MEASURED, Now, frame 240: iPhone's far sea 62, 109, 76 to 47, 91, 65; Desktop's and iPad's stills equal to the
  tree's by hash. The type judge on iPhone: 8 lines over before and after; "5 AM" 0.307 to 0.249 of 0.141, "14°"
  0.289 to 0.205 of 0.183.
- Do not: take iPad's lift to 0.06 for its dark under the line. It puts four lines of type over their ink.
- Still unlike the picture: iPhone's far sea is still over the picture's (91 for 85 in green, 47 for 36 in red);
  Desktop's far sea is dark (50 for 85); iPad is dark under the line; the curtains' image has hard upright edges.
- Bytes: see the head's report (a pair of one worktree).

## A pale slab along the line beside the bolt's foot in a flash (fault 298, the slab; Dec 9, 2026)

- What it was: on the lit frames of a strike a flat pale band, about 650 px wide and 30 px tall, lay along the line
  on both sides of the bolt's foot and ended at the plates' row. The picture has no band there: its sea beside
  the foot stays dark and only the foot itself is bright.
- The cause: the block that puts the column of light out round the bolt's own image (`uBoltFoot`'s box) held only
  between the eye and the foot (`bfAlong < bfFar` stood in the box's test). The water just behind the foot was
  outside the box, so it read the mirrored channel through the column's tall soft taps, and the blurred level
  spread the bolt across the line. It ended at the plates' row because the column is stripped there.
- The mend: the box's test is the side reach alone (`bfOff < bfReach * boxReach`), so the block holds before AND
  behind the foot; the tight image itself still stands before the foot alone (`* step(bfAlong, bfFar)` on the
  image's own line). No new uniform, no new read. Settings: `WATER.boltFoot` (`boxReach` 12, `share` 1).
- MEASURED in the lab on 923c16ba, Desktop Now, frame 1321 (the stroke's brightest): the slab's box (luma, rows
  1095 to 1125, x 1030 to 1680) 67.9 to 48.9 (31.2 on frame 1290, before the stroke). The frame's rise in the
  flash (plain mean of the three channels, 1321 over 1290): Desktop 12.48 to 11.13 in 100, iPhone 12.72 to 8.75.
  The gate on tree ee0b603d (which had not the row of dots' mend), tree to head cc5151c3: the slab's box 75.8 to
  48.5 (30.7 before the stroke); the rise on Desktop 13.32 to 11.13, iPad 5.94 to 4.94, iPhone 13.76 to 8.80, the
  Desktop close view 26.46 to 21.10. Frame 1290 is equal to the tree's by hash on all three sizes.
- Do not: put `bfAlong < bfFar` back in the box's test (the slab returns); cut the column everywhere in a flash
  (lab cell k2: Desktop 10.58, iPhone 7.24, but the sea loses the cloud's glow it should keep).
- Still unlike the picture: no burst of spray at the foot (the picture's is a tall white burst with thrown drops);
  the image is a few thin bars where the picture has a long bright ladder of broad broken ripples; the sea round
  the foot is flat and dark where the picture's has lit swells; Desktop's rise is 11.13 for the kit's 10.
- No dark hole: round the foot the sea in a flash reads as the unlit sea does at the same rows (blocks of 40 px,
  frame 1321 less 1290; what moves there is the waves' own drift, equal far from the foot). It takes NO light from
  the flash either, which is the wrong named above.
- Bytes: see the head's report (a pair of one worktree).

## Sunny's sea with the camera close: a pale grey slab for deep blue swells (Dec 9, 2026)

- What it was: on the close view (`kind=sunny&diag=closeup&ui=0`) the sea under the line was a pale flat slab, the
  sky's haze mirrored from the line to the foot. The picture's is deep blue from the line down, with broad dark
  swells and light shoulders.
- The cause: three things, each right for Now's far camera and wrong for the close one. The fall of the sky's
  share on the wave's own cosine (`uSteep`) was already spent on the close view, so the whole sea read the sky;
  the sky was read low, in the haze (the layout's `uSkyLow` 0.35); the close swell stood at a gain made for the
  storm's sea.
- The mend, by the camera's nearness alone, JS only, no shader text: `SUNNY_SEA.close` in `sunny.ts`
  (`fallFrom` 0 with `fallOver` 5: no fall, Fresnel alone; `skyLow` 2.5: the sky read 2.5 times higher, in the
  blue over the haze; `swellGain` 12 and `swellLonger` 2: the close swell's slope and length, times
  `WATER.closeSwell`). `seaCloseTimes(kind, close)` and the sunny branch of `curtainsRead` cross them by `close`;
  `pipeline.ts` sets `uSteep.x`, `uSwell.x`, `uSwell.y` in one block before the `uStreak` line. At nearness 0
  every one of them is the layout's, so Now does not move.
- MEASURED, Desktop close view, frame 1 (box 10 to 39 rows under the line at x 60 to 500 and 2316 to 2756; foot
  rows 1540 to 1575; relief = luma 90th less 10th in 100, rows 10 to 39 and 40 to 139): the picture 50, 99, 137
  (92), foot 21, 68, 106 (61), relief 37 and 77. The tree 132, 159, 179 (155), foot 126, relief 5 and 14. The head
  58, 101, 140 (95), foot 19, 66, 106 (59), relief 22 and 51. Blue over red at the line 47 to 82 (the picture 87).
  Now's sunny stills at frame 240 are equal to the tree's by hash on all three sizes.
- The row that led here: no fall alone 155 and 133 (not moved: the fall was spent); with the sky read 2.5 times
  higher 99 and 65, relief 5 and 28 (a flat blue slab); with the swell at 12, 98 and 62, relief 13 and 59.
- Do not: begin the fall at the line and double the deep colour (92 and 63, but flat with pale streaks, relief 7
  and 22); raise the deep colour for the level (x 1.3 moves the foot by 3 and nothing else).
- Still unlike the picture: a band of fine level lines under the line where the picture's swells run up to it;
  the crests are thin light lines, in places broken into dashes, where the picture has soft broad shoulders; no
  blur of depth near the eye; the road is a quarter of the picture's width and its sparks are faint; the swell is
  a slope read on a flat sea, so no crest rises.
- Bytes: see the head's report (a pair of one worktree).

## The thin hard crest line on Sunny's close sea: it is the fold of the mirrored ray (lab only, Dec 9, 2026)

Nothing in this section is in the tree. It is the record of the lab cells drawn on head 5c7b0bcb, so that a next
clock begins where this one stopped. View: `kind=sunny&diag=closeup&ui=0`, Desktop, frame 1, x 60 to 650.

- What it is: the hairline along each crest is the place where the mirrored ray meets the horizon,
  `r.y = abs(r.y) + 1e-3` in `backgroundFrag`. At the close swell's gain most near faces lie past that fold, and
  `abs` turns the ray back up at a point, so the sky's brightest row is read on a line one pixel tall.
- The ruler: light = the brightest tenth of the crop, its height by area, rows 40 to 139 and 140 to 259 under
  the line. The picture 5.2 and 16.1 px. The head 2.0 and 7.8 px.
- Cell as24 (the last, not carried, not a head): the far side of the fold read lower,
  `r.y = mix(abs(r.y), max(r.y, -r.y * 0.4), close) + 1e-3`, and `SUNNY_SEA.close.swellLonger` 3.5 for 2.
  MEASURED: line 92, foot 67, relief 30 and 59, light 6.7 and 12.2 px; as sent +17 B on the head (two runs of one
  worktree). Still wrong: the crest line stays as the one hard edge (dark to full light in about 6 rows, the fade
  below it about 20), both edges hard on the two bands nearest the line; the swells are long level bands for the
  picture's short crossed ones. Its frame time and its hashes on the other views were not drawn.
- Cell as1 (0.25, the swell as in the head): 97, 73, relief 23 and 64, light 2.3 and 7.1 px. The fold alone does
  not make the light taller; the longer swell does, and it lengthens the bands with it.
- Do not: clamp the ray at the horizon (flat pale plates, foot 99); a knee `length(vec2(r.y, 0.02))` by `close`
  (the hairline softens and the relief falls to 16, with a softer read to 5); a second shorter set of swells under
  the first (each one adds its own hairlines, the light thins to 2.0 to 3.9 px, about +100 B as sent); the far
  side below 0.25 with the longer swell (foot 87 to 100, over the picture's 61); the sky read higher to darken the
  foot (`skyLow` 4: the relief falls to 17).
- as24 over the 12 s (frames 1, 180, 360, 540), MEASURED: foot 67, 70, 87, 76; light 6.7, 3.2, 5.5, 2.5 px;
  relief 30, 30, 29, 28. Frame 1 was its best frame: the hairline is back at frames 180 and 540 and the foot goes
  pale at 360. Its hashes on Desktop Now (rainbow, sunny, thunderstorm, hot, northern_lights, frame 240) equal
  the head's; a frame costs no more (Desktop close view 4.46 and 4.38 s for the head's 4.86 and 4.51; Desktop Now
  5.55 and 5.26 for 5.57 and 5.44; iPhone Now 4.25 and 4.17 for 4.24 and 4.25); +17 B as sent in one run. It is
  not a head.
- The close swell runs at the eye too fast, in the head too: the swell is the sea's tile read stretched, and the
  stretch multiplies its speed. Frames 180 against 186 (0.1 s), rows a band moves down the screen: rows 40 to 139
  about 4 (head) and 5 (as24); rows 140 to 239, 8 to 11 (head) and 20 to 25 (as24). A longer swell is a faster
  one until the tile's time is slowed by the stretch on the close view.
- The first step that removes the hairline, cell fw1 (drawn at frame 1 alone): the fold soft over a width of the
  ray's own change in a pixel, by `close`,
  `float fw = fwidth(r.y) * 3.0 * close; r.y = (abs(r.y) < fw ? (r.y * r.y + fw * fw) / (2.0 * fw) : abs(r.y)) + 1e-3;`
  (the mean of the turned height over 6 px). MEASURED: line 91, foot 58, relief 22 and 33, light 3.9 and 11.0 px,
  steepest row to row step 17 (the picture 25, the head 45, as24 37), about +37 B as sent. No hairline anywhere.
  Still wrong: the mid sea is flatter (33 for the head's 51 and the picture's 77), it is softer than the picture,
  which keeps a few crisp crests, and the bands are long and level. Over 12 px (fw2), at gain 20 (fw3), or over
  4 px at gain 16 and 2.5 times longer (fw4) the mid relief is 26 to 33: more gain does not buy it back.

## Rainbow's long level lines for short broad ripples (lab only, Dec 9, 2026)

Nothing in this section is in the tree. View: `kind=rainbow`, iPad Now, frame 240, the left sea.

- The ruler (`ripmeas`): run length of the ripples near the line to the foot, the swing, and down to along. The
  picture 60 to 10, 13.2, 3.5. The base e4b0a6ca 62 to 8, 13.6, 5.4.
- Cell rr9 (does not stand, not carried): the close view's crossed read let in on iPad's Now at 60 degrees and
  the same length (`cx = max(close, crossNow)` in the swell's block, `uSwell` (1, 2.8, 60 degrees) on iPad).
  60 to 8, 14.5, 5.2; as sent +43 B; a frame on iPad 12.818 to 13.305 s, on iPhone 11.213 to 11.330 s; Desktop
  Now and the close view equal by hash. By eye the lines stay long and level.
- Cells rr7 (40 to 8, 16.7, 4.1) and rr10 (18 to 4, 24.8, 3.3) shorten the far lines below the picture's and do
  not stand.
- What would mend it, not drawn (STATED): the picture's ripples are short near the eye and long far off, so the
  read's length must grow with distance: one or two more reads of `uSea` at octaves chosen by the ray's `t`,
  blended. Reckoned from rr9's one read: about 150 B as sent and about 1 s a frame on iPad for two. It is a new
  mechanism and needs the lead's word (D88).

## Rain's rings at the film's size (lab, Dec 9, row 342)

Brandon's note (row 342): the rain's drops hit the water and the water does not react. Lab only, on tree 35
(3407463b); nothing below is a head.

- Views: the close view `kind=rain&diag=closeup&ui=0` and Desktop Now `kind=rain` (route `now`), both on Desktop
  at scale 0.6818 (959 by 539, the film's size), frames 240 to 388 by 2 of the 8 s loop.
- As it stands (MEASURED, frame 300, rings on against `heightAtM` 0): the close view moves 10,783 px by more than
  4 of 255 and 5,225 by more than 12, all in the lowest rows, fine arcs and speckle; Desktop Now 221 px and 16.
  No ring reads on either. The cause (STATED): crests 0.04 m apart are about 3 px at 960 wide, and `seenRad`
  rightly fades a crest finer than the frame keeps.
- The cells are numbers of `RINGS` alone (`src/world/water/settings.ts`), about 0 B as sent (611,497 to 611,499
  against 611,499, one worktree, one run each):
  - r1: `crestGapM` 0.10, `crests` [2, 2.5, 3], `reachM` [0.12, 0.3, 0.6], `heightAtM` 0.003, `heightPow` 2,
    `heightMostM` 0.010, `fadeS` 1.2. Close view 27,033 px by more than 4 and 16,465 by more than 12; Now 7,199
    and 3,641.
  - r2: r1 with `heightAtM` 0.008 and `heightMostM` 0.025. Close view 34,243 and 25,036; Now 11,621 and 6,868.
    Blotchy under the landings.
  - r3: `crestGapM` 0.09, `crests` [2, 3, 4], `reachM` [0.15, 0.45, 0.9], `lifeS` [1.2, 2.4, 3.8], `heightAtM`
    0.005, `heightPow` 2, `heightMostM` 0.016, `fadeS` 1.8. More and finer rings, the nearest to the pictures.
  - r4: r3 with `crestGapM` 0.12 and `crests` [2, 2.5, 3.5]. Fewer, broader rings.
- The pictures (counted by eye): Desktop 01 shows 5 to 6 broad rings about the whole landing ground, the widest
  about 1,100 px at 2816; Showcase Rain 5 to 6 and four small single rings of stray drops; Rain With a Rainbow 3
  to 4 arcs on each side.
- Where the landings stand in the close view (MEASURED at 960 by 540): the pictures 0.89 to 0.915 of the frame's
  height, ours 0.946 to 0.989, cut by the lower edge. The box is the stage's; the two numbers were mailed to it.
- The clip: `tools/seq.mjs --name <cell>-close --from 240 --to 388 --step 2 --size desktop --scale 0.6818 --query
  "kind=rain&diag=closeup&ui=0" --minutes 2.4` under the lock until it owes nothing, then the tools seat's
  `clip.mjs` with the tree's folder as the first pane.
- A correction (MEASURED, rough): the PICTURE's crest gap is about 2 to 4.5 cm, not 6 to 8. Showcase Rain rows
  1400 to 1440: 30 to 43 px between crests, 68 at most; Desktop 01 rows 1120 to 1150: 30 to 33 px, 56 at most.
  So r1 to r5 are too broad; the tree's 4 cm is near the picture and lacks height and reach, not width.
- The second round of cells (stills at 959 by 539 and at 2816 under approved Rain, frame 300):
  - r5: r3 with `heightAtM` 0.0025 and `heightMostM` 0.008. A marbled web at 1 to 1.
  - r5b: r3 with a narrow ridge. The ridge is one new setting, `RINGS.ridge` (2.5), and one factor on the slope
    line of `RING_FRAG`: `sin(ph) * exp(ridge * (cos(ph) - 1.0))`, a thin crest on a broad low foot. Thin ridges
    at 1 to 1, faint at 960, nearly lost on Desktop Now. +23 B as sent, +48 as written (one worktree on tree 35,
    one script run a cell).
  - r7: `crestGapM` 0.045, `crests` [3, 4, 5.5], `lifeS` [1, 2, 3.2], `reachM` [0.15, 0.45, 0.9], `heightAtM`
    0.003, `heightPow` 2, `heightMostM` 0.010, `fadeS` 1.8. Reads well at 960; a dense corduroy at 1 to 1.
  - r8: r7 with the ridge 2.5, `heightAtM` 0.006, `heightMostM` 0.020. Thin fine lines at 1 to 1, too many and
    too even; the one clipped beside the tree.
  - r9: r8 with `heightAtM` 0.010 and `heightMostM` 0.032. A still alone.
- The stage's finding on approved Desktop 01 (STATED by eye, 2816 px): the rings span columns about 900 to 1650
  and rows 1085 to 1200 and end over the plates' far edges without reaching the plates.
  - r10: r8's ridge with `heightPow` 3, `reachM` [0.05, 0.15, 0.3], `crests` [2, 3, 3], `fadeS` 1.0. +15 B as sent.
    FAILS: no ring is seen at 959 by 539 on either view; at 1 to 1 on Desktop Now 3 to 4 faint thin arcs in a strip
    25 rows tall. It did keep the rings inside the stage's box, off the plates and out of SUN's ball.
- Why a 4.5 cm gap cannot read on Desktop Now (STATED): the camera stands 0.098 m over the water 1.41 m from the
  rain, so 4.5 cm of depth is about 4 rows at 2816 and 1.4 at 959. The picture's ovals are about 6.5 to 1; on our
  flat sea from our camera an oval there is 14 to 1. The picture's 2 to 4.5 cm was measured along a row; between
  rows its troughs stand 8 to 12 rows apart, which on our sea is 9 to 13 cm.

## The size move and the sea (fault 340), lab, Dec 9, 2026

- The move: capture's `window.drawn.setMove({ from: '/now?size=desktop', to: '/now?size=ipad', startedAtBars: 3,
  lengthBeats: 2 }, null, bars)`, every 2nd film frame from 16 before the move to 14 after it, scale 0.5, the
  canvas read back and centred on a 704 by 418 ground. The layout flips between frames 68 and 70 of the move.
- Cell L1 (on the frame seat's seam, lab340 2a3ccb2f): the long set of all three layouts in one list of 96 waves,
  each wave's slope times its layout's share (`format.reflow`); the fine set is the same on every layout. At rest
  equal to the base to the bit on the three layouts. +243 B as sent in its leanest text, no frame time (18.76 s
  base, 18.11 s cell at 2816 by 1584).
- MEASURED: the step of the sea's band at the flip is 8.34 of 255 on the tree and 8.09 with L1; a usual step is
  2.26. The swells are not what the eye sees flip.
- The probe (a measure, never a head): on L1, iPad and iPhone read Desktop's numbers in every file of the water's
  folder (one loop over `import.meta.glob('./water/*.ts', { eager: true })` at the top of the pipeline). The same
  move: the band steps 10.37 of 255, more than the tree's 8.34 (the usual step, the mean of the other 74, is 2.35).
  The water's by-layout numbers are not what flips; the sea steps because the sky and the light it mirrors step.
  The measure: `/tmp/stepmeas.py` in the lab's notes, the mean absolute step of rows 250 to 300, columns 80 to 300
  and 420 to 620 of the 704 by 418 ground, between drawn frames. P1 (the pads) is held by the lead, not drawn.

## Rings, cell r11 and why none reads at film size, lab, Dec 9, 2026

- r11 = r10 with `crestGapM` 0.10 and `crests` [2, 2.5, 3]: as sent 611,517 B against the tree's 611,499. Failed
  by eye: no oval at film size (959 by 539) on the close view or on Desktop Now; 2 to 3 thin arcs at 1 to 1.
- STATED from the text: `RING_FRAG` fades a crest that turns more than `seenRad[0]` = 0.8 rad across one pixel of
  the frame and drops it at 2.0 rad. On the close view one film row at the landings is about 3.2 cm of water, so a
  gap of 4.5 cm turns 4.5 rad a row and a gap of 10 cm 2.0 rad: dropped by design. A gap of 0.19 m is the least
  that is whole at film size. The rain lands 2,548 drops a shown second in an oval 0.42 by 0.2 m and every drop of
  `fromMm` 0.5 mm and over rings, so no single ring can be told.
- r12: `fromMm` 3.0, `crests` [2, 2, 2], `reachM` 0.4, `crestGapM` 0.19, heights 0.04 m at 3 mm, power 1, most
  0.06, `fadeS` 2.0, the ridge 2.5; speed and life unchanged. As sent 611,514 B. The first cell whose rings read as
  a few broad ripples: about 3 arcs in the stage's box on Desktop Now at 1 to 1; nothing whole on the close view.
- r13 = r12 with `fromMm` 2.7 and heights 0.06 m at 3 mm, most 0.09. As sent 611,517 B. Desktop Now: 5 to 6 broad
  arcs with a dark trough in the stage's box at 1 to 1, 3 to 4 dark ovals at film size, none under a plate. Close
  view: 2 to 3 half ovals cut by the frame's lower edge (the landings stand in the frame's last rows). Still wrong:
  the rings stand nearly one inside the other round the whole rain (every landing falls in one oval 0.42 by 0.2 m);
  the small drops have no ring and no hollow.
- r14 = r13 with `fromMm` 3.15, `reachM` 0.3, `fadeS` 1.4, heights 0.045 m at 3 mm, most 0.07 (611,514 B as
  sent): one whole ring in view at frame 300; failed (too few). r15 = r14 with `fromMm` 2.85, heights 0.05, most
  0.08 (611,515 B): 3 whole ovals, each round its own middle; at film size 3 dark level dashes. Why: on Desktop Now
  a ring stands about 7 wide to 1 tall (150 by 22 px at 2816, 51 by 7 at film size); approved Desktop 01's stand
  about 3.5 to 1. A single ring cannot read as an oval at film size from this eye. r13 reads most; in its clip
  (frames 240 to 418) the arcs slide outward but no ring can be followed from its own splash.

## What the sea mirrors, kind by kind (row 343), lab, Dec 9, 2026

- The survey: every kind's close view (`kind=<k>&diag=closeup&ui=0`, frame 300, 959 by 539) on tree 35 beside its
  approved showcase. Lacking, worst first: the silver road under the night's bodies (clear_night, full_moon,
  partly_cloudy_night, stars); the sun's road and the sea's blue under partly_cloudy, showers, hot, smoke, haze;
  steep waves and foam under windy, blizzard, dust, hurricane, tornado; the light silver sea of cloudy, rain and
  heavy_rain; the bolt's burst; cold's sparkles and images; fog's soft image of the cloud.
- Cell N1: the glitter's rule (`./water/sunny.ts`) under the night's bodies: a table by kind of the part that is
  the ball and a silver tint on one new uniform (`uGlitterTint`, rgb and how far the warm colour gives way).
  +252 B as sent in its first text (611,751 against 611,499 in one worktree).
- N1 as drawn: far too bright, round discs, the same under a star as under a moon. N1b: the tint 0.3, 0.36, 0.45
  (stars 0.12, 0.15, 0.2) and discs 0.35 as tall as wide (a fourth number on `uGlitterPx`): +313 B as sent
  (611,812). Level flecks read as light broken on water; sunny equal to the tree to the bit. The road's light, close
  view at film size, brightest channel, 90th and 99th in 100: approved Clear Night 221 and 243, N1b 173 and 235;
  approved Stars 53 and 174, N1b 139 and 220.
- The find: approved Clear Night's sea holds the moon's own image, whole arcs broken into level streaks, and a thin
  bright line on the horizon. Our sea gives a standing thing no copy (a tall soft column: METHOD 3, D88, D200), so
  a road of flecks stands in for light and not for that image.
- N1c: the star's tint 0.05, 0.06, 0.08 and the night's light at 0.35 of itself with the camera at its stand:
  +308 B as sent. N2 over it: partly_cloudy, showers and hot on their suns with sunny's own light, smoke with a red
  tint 0.9, 0.2, 0.08 and flat discs, the star's tint 0.02, 0.025, 0.035: +62 B more (611,869). A road reads
  under each sun; the pictures' seas under these kinds are deep blue chop and ours pale and calm, so none matches.
- N3: the share 0.8 of the tight read of the mirror kept for a thing over the water with the camera close, by
  kind (+145 B on the tree alone). Failed: the close view of clear_night is the tree's to the bit. Two debug draws:
  the mirror read plainly is empty over the whole sea with the camera close, and the whole sea lies past the cut
  `mirrorPastM` after the farthest standing thing. The first is not the water's to mend.
- The rings' ovals, Desktop Now at 2816, width over height: a plate's top 6.9 and 7.0 to 1 in approved Desktop 01,
  6.6 and 6.8 in ours (TODAY, WED): the eye's height agrees. The picture's rings stand 2.4 to 3.1 to 1; ours 6.8.
  The picture drew its rings 2.2 to 2.9 times taller than its view gives.
- G1, the grey seas with the camera close (cloudy, rain, heavy_rain): the sky's share falls toward the foot over
  0.25 of the cosine, the deep colour 1.8, 1.5, 1.25 times, the close swell's gain 2 times; +86 B over N2. The
  foot at the frame's sides: Cloudy 100, 117, 143 (picture 107, 118, 133, tree 46, 60, 82); Rain 88, 109, 134
  (101, 120, 137; 46, 63, 85); Heavy Rain 41, 51, 65 (49, 66, 80; 17, 26, 40). Still wrong: blue where the
  pictures are silver, smooth where they have crisp ripple lines (relief 10 to 17 against 23 to 26).
- G2: the fall over 0.35, the deep colour 1.3, 1.15, 1.0 times, the close swell's gain 8 times and half as
  long; +128 B over N2. The foot is within 25 a channel of the pictures (Cloudy 99, 116, 141; Rain 85, 105, 130;
  Heavy Rain 38, 49, 62). The upper sea's relief is 10 to 21 against 23 to 54: failed. Still blue, still long
  smooth lines where the pictures have short crisp chop.
- The cut on the mirror (`standDepths`, `mirrorPastM`): with no `glass` body and no plate in the frame the whole
  sea past 0.5 m of the eye mirrors nothing, so every close view of clear_night, full_moon, stars, sunny, hot and
  smoke has no image of its body in the sea. Not changed; it waits for the world's raw mirror sheet.
- Rings, cell r16: r13 with every ring stretched 2.5 times along the view about its own middle; +109 B as sent.
  The oval is as tall as the picture's, but the crests are two or three wide soft bands and no ring can be
  followed from its own splash. Failed the follow check.
- Rings, cell r17: r16 with the crest gap 0.076 m, three crests and the same slope (0.024 m at 3 mm); +107 B as
  sent. At 2816 single ovals with thin crests stand on the water. From the stamps: 19 drops a loop ring, each for
  288 shown frames, 12 to 15 alive at once, all landing in a strip 6 px tall at film size. A ring is not seen in
  its first 24 frames under the froth; the one landing at frame 313.3 can be followed from +24 to +97 frames.
- Rings, cell r18: r17 with the drops of 3.07 mm and over alone ringing (6 a loop, 2 to 6 alive at once) at 1.5
  times the height; +107 B as sent. The nearest yet to Desktop 01 at 2816: two ring systems of thin crests. One
  ring can be followed for 60 frames at 30 a second, but only from about 48 frames after its landing: a young
  ring is 55 by 8 px at film size at +24 and its front has not left its own train, and no splash marks the drop.
- Rings, cell r19: r18 with a crown three times as tall and as long on each ringing drop, the train starting at a
  quarter and growing over 0.9 s; +170 B as sent over tree 35. No gain to the eye: the landing is still not marked
  and the young ring is a thin dark sliver in the froth's row. Every ringing drop lands in rows 381 to 387 of 539,
  where the eye stands 0.097 m over water 1.41 m away, so a ring born small is a line. Not carried.
- Owed with any head from r13 to r18: with `fromMm` raised the stamps of the smaller drops are gone, and with them
  their hollows (D227). A head keeps a stamp for every drop and gives the small ones no ring's height.

## The body's image in the close sea, lab cell N3, Dec 9, 2026

- Base: the world's `scratch/world-mirror-tall` 2e3634dc (address word `mtall=0.9`), over tree 35. Lab only.
- Measured first: on a close view the eye stands 0.12 to 0.21 m over the water and the body 0.77 to 0.96 m away;
  the nearest water in the frame is about 3 m away, past the body. The body's true image falls 0.48 to 0.75 of a
  frame's height under the frame, so the far depth taken from the body (`STAND.bodyId`) alone draws no image.
- Cell g: every mirror read mapped by `uMirrorTall` (to the bit with the word off); on a close view of a lit body
  (crescent, sphere, star, rays) the read is lifted by `uImage`, the screen distance from the horizon to the
  body's mirrored foot, so the image stands from the horizon down; pushed by the fine waves (`WATER.image.push`
  0.6), kept narrow (`tallRad` 0.03, `tight` 0.6) and keyed to light over the sky's (`key` 0.1). A cloud, the
  winds and the crystal get no image.
- Against the pictures: the image's first row is on the horizon's row on Clear Night, Full Moon and Sunny. It is
  a pale broken copy of the body, not the picture's bright core and sparkling glints; Sunny shows ghost spikes
  where the picture has glitter alone; the rim breaks in stair dashes of the mirror's size.
- Rainbow close and Desktop Now hold against tree 35 by eye.
- Cell h: g with the glints of N2 laid over it. Still a filled copy under the flecks.
- Cell l, on the lead's terms: no filled copy. The image is only what the tight read holds over its own soft
  column (`softN`), shown where the fine waves face the eye (`WATER.image.gain` 12, `breakBy` 0.004, `push` 0.8,
  `tallRad` 0.012) and added as light. Glints under clear_night, partly_cloudy_night and full_moon alone;
  `STAND.lit` is crescent and sphere, so Sunny, Hot and Smoke draw no image (approved Hot shows none of the
  thermometer). +689 B as sent over the world's tall target.
- Cell l against the pictures: a wedge of alike white flecks where Clear Night has a core and one broken arc;
  blue smears and colour fringes inside the image; the core on the line too bright and the field too dim; the
  flecks blink in fixed places and do not travel with the sea; a white patch on the line on Clear Night Now.
- Cell m (Dec 9, 5 PM MT; `origin/scratch/water-n3-m` bf7d81e5 on the world's tall target 2e3634dc), +1,045 B as
  sent over the world's tall target, one worktree. The mirror is read by the ray's own projection (`imgAt`: the
  ray turned by `uImage`, the angle from the horizon down to the body's mirrored foot, then `uProj`), not by a
  shift down the screen. Per kind in `GLITTER_BALLS`: `by` = size, thin, width on the line, width near; `bar`,
  `heart`. sunny `[1.4, 0, 4.5, 1.9]`, bar 0.25, heart 1.2; clear_night and partly_cloudy_night
  `[0.5, 0.7, 1.5, 0.8]`, bar 0.6; full_moon `[0.7, 0, 1.9, 1.25]`, bar 0.1. Dabs of three sizes, the smallest
  the most (`GLITTER_SIZES`); `SUNNY_GLITTER.count` 5000; `GLITTER_AWAY` 0.
- Cell m against the pictures, width / light at rows +5, +20, +60, +80 under the line: Clear Night picture
  174/84, 224/111, 182/184, 222/150, ours 141/76, 148/51, 139/100, 191/56; Full Moon picture 252/151, 233/140,
  335/148, 303/147, ours 238/180, 340/103, 319/110, 382/126; Sunny picture 299/179, 155/174, 317/150, 250/164,
  ours 309/197, 227/141, none at +60, 268/149. Still wrong: no core on Clear Night's line and no arc; a sparse
  dim field; Full Moon's flakes crisp with no soft column; Sunny a flat pale bar with tan dabs and no white
  hearts; the dabs blink in place (field alike 0.67, 0.44, 0.34 after 4, 8, 16 frames; no travel).
- The rings and the eye: at Desktop Now's eye height (0.098 m) a true circle on the water where Desktop 01's
  rings stand is 10 to 21 times wider than tall; the picture's are about 3 to 1. A ring like the picture's is
  drawn 4 to 5 times taller along the view than physics.
- Rings, lab cells r20 to r22 (Dec 9, 4 PM MT), tree 35 in one worktree, 611,499 B as sent:
  r20 (alongView 4.5, crest gap 0.03 m, height 0.014 m, a lit line on a young front through the hollow's channel
  taken under 0, a stamp for every drop, `ringFromMm` 3.07): +251 B, unseen at film size.
  r21 (reach, train, height and gap times `gs`, the stamp's texel against the picture's; reach 0.12 m, height
  0.026 m): +315 B. Seen at film size, but a system grows past 145 px there (the front's speed is not scaled, so
  the ring runs three times as far) and its middle is a black blot (the train is longer than the front's radius).
  r22 (reach 0.055 m, gap 0.0155 m, 3 crests, height 0.0134 m, the fall with the radius counted in crest gaps):
  +317 B. At film size the followed drop's ring is seen from frame 200 to 224 and is no wider than the
  picture's 160 px; by frame 236 it is gone, since the crests stand at the frame's fineness (`seenRad`).
  r23 (crest gap 0.02 m, 2.5 crests, height 0.0173 m so the slope is r22's, rings from 2.9 mm): +313 B. More
  drops ring; the followed ring is still gone by frame 236 at film size, and the larger drops' middles are
  black blots again.

## The pads on the swell, lab, Dec 9, 2026

- The sea's true height under a pad, from the wave list: 0.18 mm rms on Desktop, 0.14 on iPad, 0.97 on iPhone;
  slope 0.008 rms. The pad's own cycle is 0.6 mm. A true ride cannot be seen.
- Cell P1: each pad's rise, lean and drift from the sea's long waves at its middle, by the sea's shape and not its
  size, summed once a frame for the 24 pads on one new uniform. +350 B as sent. Not drawn in full.

## The crown as a bowl, lab cells a to g, Dec 9, 5 PM MT (tree 35 alone, no head)

- What the picture has (approved Rain, close view, 2816): about 13 bowls at the foot, 40 to 100 px wide and 20 to
  44 px tall, each a glassy rim opening outward with thick lumpy points, dark inside, bright at its edges, on a
  dark lumpy base.
- The lab: the two upright jets leave `CROWN_FRAG`'s loop and one bowl block is drawn on the same card: a rim
  line leaning outward (`lean`, `curve`), cut into points (`points`, `sharp`, `low`), a lit rim (`rim`,
  `rimLight`) and a core (`core`). Close view scale 2.2 px a mm at 2816.
- Cells: a (150 by 100 px pale shards, fails), b to e (size, lean and points brought down), f (50 to 70 px wide,
  30 tall), g (limbs thicker, a soft side edge, lumps along a jet).
- Bytes as written by each build in one worktree (as sent / written): a 611,596 / 1,868,104; f 611,743 /
  1,868,468; g 611,804 / 1,868,633. Tree 35 in the same worktree is still owed, so no price is said here.
- Still wrong at g: flat paper grey fans where the picture's are glass (dark inside, bright edge); stair edges at
  three times; no lumpy base; about 20 crowns where the picture has 13.

## The heart of the body's image, measured on the pictures, Dec 9, 5:25 PM MT (no draw)

- Clear Night (2816): body 836 px wide, line row 1219. Heart: a bar 60 to 84 px under the line, 340 to 390 px
  wide at half its peak (0.41 to 0.46 body widths), 24 px tall (0.03), peak 250 against the body's 250. A dimmer
  stem from the line to it (peak 165 to 190). Broken part from 114 px under the line to the frame's edge at 365
  (0.41 body heights, cut by the frame), 300 to 700 px wide.
- Full Moon: body 826 wide, line 1285. Heart on the line (3 to 40 px under), 530 wide at half (0.64), 36 tall
  (0.044), peak 232 against 243. Broken part to the edge at 299 (0.36, cut), 480 to 850 wide.
- Sunny: ball 640 wide, line 1310. Heart on the line (0 to 24 under), 370 to 450 wide at half (0.58 to 0.70),
  24 tall (0.04), peak 250 against 250. Broken part to the edge at 274 (0.43, cut), 240 to 320 wide.
- At film size: N3 l's Clear Night heart is 90 to 97 px wide (0.39 of our 240 px body) at rows 8 to 16 under the
  line, peak 254 (picture: 125 px, 0.44, rows 20 to 24, 253). N3 m lost it (26 to 58 px). N3 m failed.

## Noon's sea under a day sky (fault 366), measured Dec 9, 5:32 PM MT

- Desktop Now, Ice, frame 240, 704 by 396, the sky's head 5e7f8f8e. Mean luminance in 30 px rows, left column.
  Noon: over the line 114.7, 106.7, 108.1, 98.6, 92.2; under it 94.1, 72.0, 35.8, 14.4, 11.0; foot rgb 6, 13, 27.
  7:10 AM: over 131.8, 82.7, 70.1, 66.1, 62.5; under 81.1, 45.0, 18.8, 8.2, 6.8; foot rgb 3, 8, 19.
- Sea over sky (30 to 150 px each side): noon 0.330, 7:10 AM 0.283. Noon is 17 in 100 over.
- Why the foot is navy at any hour: the sea is the mirrored sky times a share that falls with the steep look down
  (`WATER.steepFall`) plus `WATER.deep` times `deepShare` (`deepLight.ts`), which is 1 for every sun over the
  line. Only sunny, dust and smoke have their own `seaDeepTimes`.

## Fault 366 by the standing boxes, Dec 9, 5:50 PM MT (the lead's ruling of 5:55 PM)

- Boxes: 60 to 130 px under the line at 2816, the side fifths of the frame, the median luminance; three ratios of
  the sky just over the line: under the line, mid, foot. Lines: Snow 1166, Freezing Rain and Sleet 1304.
- Pictures: Snow 0.81, 0.70, 0.53. Freezing Rain and Sleet 0.52, 0.65, 0.51. Approved Desktop 01 (7:42 PM, the
  dusk floor, must not move) 0.57, 0.37, 0.15.
- The sky's head 5e7f8f8e: close Ice noon 0.88, 0.78, 0.50 and 7:10 AM 0.92, 0.82, 0.47; close Snow noon 0.36,
  0.41, 0.32 and 7:10 AM 0.39, 0.38, 0.24; Desktop Now Ice noon 0.79, 0.39, 0.09 and 7:10 AM 0.65, 0.25, 0.07.
- D1's bar (lab only, not drawn yet): Desktop Now at noon, Ice and Snow, foot 0.25 to 0.50 and mid 0.45 to 0.70
  of the sky; 7:10 AM and 9 PM within 0.05 of today; the close view within 0.15 of the pictures; other kinds'
  noon reported; under 60 B as sent. D2 (Snow's close sea too dark at every hour) and D3 (Ice's close sea too
  light just under the line) are later cells.

## N3 n, cells n1 to n8, Dec 9, 5:41 to 5:58 PM MT (lab on the tall mirror, no head)

- `GLITTER_BALLS[kind].by = [wide on the line, long, heart share, under rad]`: sunny 2.1, 1, 1, 0; clear_night
  and partly_cloudy_night 1.1, 4, 0.4, 0.027; full_moon 1.45, 4, 0.1, 0. `GLITTER_STEM` 0.06, `GLITTER_NIGHT_BAND`
  0.85, a new uniform `uGlitterBy`. `WATER.image` gains `glint` 2.5, `glintBy` 0.002 to 0.012, `drop` 0.036.
- n8 at film size: Sunny's heart 0.56 to 0.65 of the ball, peak 248 to 252 (passes its bars). Full Moon 0.54 to
  0.61 of the body, on the line, peak 252 against a bar of 213 (fails the peak). Clear Night 0.37 to 0.41, peak
  229 to 234, but 20 px tall from row 8 where the picture's is 8 px tall at rows 20 to 24 (fails place, height).
- Bytes: n8 612,582 as sent on the tall mirror; N3 l in the same worktree is owed for the pair.

## The rings, r24, Dec 9, 6:01 to 6:20 PM MT (lab, no head)

- The picture's rings (approved Desktop 01, 2816, columns 835 to 1020, rows 1100 to 1235): dark bands every 7 to
  9 px down the rows, 3 to 4.5 px wide, across every 13 to 32 px, a swing of 40 to 55 levels on a sea of 63 to
  70, a system about 185 px wide, 5 or more rings each side.
- r24 over r23: `crests` 5, `reachM` 0.09, `ridge` 1 then 0.5, `midCalm` 2 (the middle lies calm), `hollowBy`
  1.5, `heightBy` (the height's power of the stamp's texel) 0.3 then 0.
- The height: 0.0173 m (r24) a churned black mass; 0.006 (r24b) and 0.0045 (r24d) black bands at film size
  (the darkest 1 in 100 at 0.14 to 0.29 of the sea beside); 0.0034 (r24e) in hand.
- Found: r21 counts a ring in texels of its stamp, so at film size a system is about three times as large against
  the frame as at 2816. The 2816 still shows several fine systems; film size shows two broad swells.
- r24f to r24h (6:20 to 6:37 PM MT): every band of a train as high as the next (the fall with the radius out, a
  flat top `flat` 0.15, 0.7), `heightBy` 1, `sizeBy` 0.5 (a system at film size 1.7 times its 2816 size against the
  suns, where r21's whole texel rule gave 3), height 0.00045 then 0.00034 m. The tone tool counted the cloud's dark
  body; fixed to columns 380 to 565. Tone at film size, frames 212 and 248: r24e 0.40, 0.33; r24g 0.53, 0.27; r24h
  0.61, 0.35; tree 35 0.63, 0.66; the picture's own ring crop 0.38. At 2816 r24h 0.52, bands every 6.5 to 10 px,
  dark width 3 to 4 px, swing 19 to 44 levels.
- r24h's 90 frames at film size (180 to 358): one or two soft systems on most frames, none on some: fails the bar
  of three. The count by the difference from tree 35 cannot part the systems (the rain's whole place reads as two
  regions). r24i (`ringFromMm` 2.5 to 2.0) in hand.
- The picture, measured once: the sun's body 113 px wide, a ring system about 185 px: 1.64 sun widths. The strip
  between the icons (columns 600 to 1796, rows 1100 to 1235) is rippled over 0.87 of its sea by a rule of 6 in
  100 of the local mean; ours 0.25. The picture's ripple is the sea's own fine waves with the rings in them.

## N3 n9 to n12, Dec 9, 6:28 to 6:39 PM MT (lab, no head)

- Found: one row at film size is about 0.001 of fall. The glitter's cards cannot stand higher than row 8 under
  the line (the road's far end). The light at rows 8 to 28 under Clear Night was the stem adding up, not the bar.
  Full Moon's blown bar on the line was the fill of the discs, which the heart's share did not scale.
- n10: the kind's share scales all the light; the image begins lower by kind (`low`, Clear Night 0.08).
- n11: Clear Night's bar at 0.022 of fall, the band's end not moved by it, the stem 0.25: bar 247 at rows 22 to
  26 (picture 253 at 22), the stem 220 to 243 where the picture's is 168 to 225. Full Moon 230 on the line (bar
  213), 173 two rows over the line (picture 95). A night card no longer stands over the line.
- n12 in hand: stem 0.15; Full Moon keeps its road (only a body whose bar lies under the line gives it up), 0.07.

## Rings r24i to r24k and the strip's ripple r24s, Dec 9, 6:39 to 7:00 PM MT (lab, no head)

Worktree /tmp/wt-m2 on 3407463b, Desktop Now, Rain, film size (scale 0.6818), frames 212, 248, 340; 2816 frame 212.
Whole diffs: /tmp/r24i.patch, /tmp/r24j.patch, /tmp/r24k.patch, /tmp/r24s5.patch.

- r24i (r24h with `ringFromMm` 2.0): tone 0.29, 0.21, 0.36. FAILS (black where trains cross).
- r24j: the stamp's fourth channel adds up each train's own steepness; the sea scales the rings' slope by
  `RINGS.slopeMost` (0.2) over that sum where the sum is over it. Tone 0.41, 0.41, 0.39; 2816 tone 0.53, bands every
  7 to 9.5 px, dark width 2 to 4 px. As sent 611,903, written 1,869,142.
- r24k: r24j with `ringFromMm` 1.5 and one uniform `uRingOwn` (the size a drop rings from, the hollow's gain, counted
  in the sum or not): the feet's copy holds (0, 1, 0), so a foot's packets all ring as on the tree. Tone 0.49, 0.54,
  0.40. As sent 611,935. The white spray row thickens (crownBy rides on the same size): to be split.
- The strip between the icons, share in ripples (/tmp/stripshare.py, one tool, same boxes): picture 0.78 at 2816 and
  0.60 at film size; tree 35 0.09; r24j 0.19 to 0.24 film, 0.26 at 2816. Rings alone cannot cover it.
- Probes for the strip (one frame each): `nearCalm.behind` [0.6, 0.9]: share 0.21, not the handle. Desktop's long
  `chop` 4.0 alone: 0.21, not the handle (the long set has left the drawn slope by the strip). `footSoftBy` 0.33: 0.30.
  `footSoftBy` 0.2 with long chop 2.4 (r24s4): 0.40 to 0.42 film, 0.69 at 2816, but at 2816 a combed sea of thin
  level lines 2 px wide, stripes inside the suns: FAILS by eye.
- r24s5: the long set alone is kept farther back (`WATER.footLong` 0.2 on its footprint; the fine set as on the
  tree), Desktop's long `chop` 1.6 to 3.0. A formula, not numbers only. Share 0.41 film (frame 212), 0.60 at 2816;
  bands every 7.5 to 10 px, dark width 3 to 4 px (picture 7 to 9, 3 to 4.5); ring tone 0.49 both sizes. As sent
  611,963, written 1,869,289. By eye: the ripples are long level lines where the picture's are short broad wavelets.

## The strip r24s6 to r24s11, Dec 9, 7:00 to 7:45 PM MT (lab, no head)

Worktree /tmp/wt-m2 on 3407463b. Whole diffs: /tmp/r24s8.patch, /tmp/r24s10.patch, /tmp/r24s11.patch.

- r24s6, s7 (crownBy 1, crest across the view on the whole sea): lower third relief 7.5 to 7.8 for the tree's 5.09. FAIL.
- r24s8: `WATER.strip.desktop` [0.2, 1.9, 0] = [the long set's footprint share, its gain behind the plates, the
  crest's share before the plates]; `crestAcross.desktop` 0.35. Share 0.46, 0.45, 0.47 film (frames 212, 248, 340),
  0.69 at 2816; lower third 5.09 as the tree; ring tone 0.46, 0.50, 0.31; swing at 2816 55 and 94 (picture 41 and 60);
  frame to frame change 1.88 for the tree's 0.88. As sent, one worktree pair: tree 35 611,499, r24s8 612,041 (+542).
  By eye: lines long and level, no ring followed from its splash, every kind and Week rippled, Fog heavy.
- r24s9 (gain 1.4): share 0.39, 0.38, 0.40 and 0.61: under the bar.
- r24s10 (gain 1.65): share 0.43, 0.42, 0.43 and 0.65 (fifths 0.33 0.75 0.78 0.78 0.67); swing 49 and 90; frame 340
  145 px under 0.4 at rows 409 to 413. Type judge, Desktop Now, rainbow, rain, fog: 37 faults in 181 runs, the tree's
  same 37 lines. Week, Rain, frame 240, 2816: WORSE than the tree (feet as tall bright arcs, the sea combed): the
  feet draw through the rain's ring shader, and Week has no plates so the strip was everywhere.
- r24s11: one uniform `uStrip`, 0 where no plate stands, else the kind's wind between `WATER.stripWind` [4, 8] mph
  (config: Fog 4, Rain 8); the feet read the tree's ring (oval, size word and height fall by `uRingOwn.z`); a train
  calms the ripple it crosses (`RINGS.calm` 0.7).
- Lead's rulings 7:33 PM: ripple by the kind's wind, Now alone until Week's feet are judged; the count is the
  picture's own; a ring followed for 15 frames in three 2 s windows; no tone under 0.4 over 20 px; frame to frame
  change no more than twice the tree's; the lab onto tree 36 before any head.
- N3 n13 (GLITTER_STEM 0.03 from 0.4): Clear Night stem rows 9 to 19 198 to 238, bar 245 to 248; rows 29 to 39 still
  60 to 100 under the picture. As sent 612,612. No head.

## Row 340, W6a, r24s14, Dec 9, 8:03 to 8:55 PM MT (lab, no head)

Worktrees on tree 36 (d9feae16): /tmp/wt-36 (row 340), /tmp/wt-36b (the world's cut + W6a), /tmp/wt-36r (r24s8 and
r24s14 laid on tree 36). Whole diffs in out/looks/water/patches/. All numbers MEASURED unless said.

- Row 340 (the sea's step at a change of size). Cell: Sunny noon, iPad to Desktop, frames 1016 to 1040, the sky's
  tool tests/lab-sky-size.mjs (stills at pixel ratio 0.5, 704 x 417) and the sky's rule (sea box rows 240 to 369, all
  columns, mean change of the three colours). The turn is 1028 to 1029.
  - Tree 36: 33.98 (pairs beside 7.41, 5.21).
  - x340 (17 lines in pipeline.ts: `byLayout` mixes by the reflow's share curtainsRead, steepFall, seaDeepFarTimes,
    uCrest, uChop, uSteepCam, uSteepLight, uSteepShape, uHorizonSoft, uHorizonCurve, uSkySpan, uHorizonRow, uFootBy,
    uColumnDim; the world's `standM` = the nearer of the two stands): 16.31 (3.31, 5.24). FAILS alone.
  - x340 with the sky's X1 under it: 7.04 (3.56, 5.22): holds on this move by the bar as ruled 8:46 PM (the turning
    pair no more than twice its greater neighbour).
  - The box split: open sea (less rows 282 to 369 x columns 55 to 584) tree 36 38.62, lab with X1 1.45 (beside 1.57,
    1.60), signed +0.4; the week row's icons and plates 14.25 (5.55, 9.95); their images under 7.53 (5.25, 5.36).
    What is left at the turn is the icons and plates, not the sea.
  - The loop's own at rest on iPad (frames 950 to 956): 0.82 to 0.87.
  - As sent: tree 36 601,697; x340 601,996; x340 with X1 602,070.
  - Ruled 8:46 PM: X4's weight (the sky's REFLOW_TURN, a short soft step round the turn) for the sea's rows; four
    moves owed; no clip before the eye's read at true speed.
- W6a (one line in pipeline.ts: a plate's disc is handed to the sea with its radius times how far its top stands
  over the water, whole from half its thickness up). On the world's cut (sea_cut on d9feae16), Now to Week, Rainbow,
  plates' glass off (`sealvl=1`), the world's tool lab/glass/_mv.mjs. Rest both ends 0 px from the cut alone; frame to
  frame in the world's box (780,670 350 x 150 of 1408) 0.93 to 1.49 against the cut's 1.03 to 1.73; the warm column
  over the row's middle at frame 104 11.4 to 3.5, at 136 7.9 to 1.3 (Week's rest 1.6). As sent 601,924 and 601,995.
- r24s14 (r24s8 + `uStrip` = wind scale `WATER.stripWind` times the plates' presence) on tree 35: Rain at rest 1,474
  to 1,504 px differ by one level from r24s8 (the frame's wind reads 7.997 mph); Fog 238 px; Sunny 94.9% of the
  moved px between none and full; Now to Week presence 1, 0.96, 0.77, 0.56, 0.32, 0.07, 0 at frames 40 to 88. As sent
  612,238. Ruled 8:46 PM: wind ends 4.1 and 7.9, redraw for 0 px.
- r24s8 laid on tree 36: applies clean; as sent 602,239 against 601,697 (+542).
- sizeBy closed at 0.5 (lead, 8:20 PM). The strip's bar is 0.51 on the written box. Reach cell r24s15 named by the
  lead: about 0.22 m at 2816, one system 1.3 to 2.0 of the sun's width.

## Row 340 on the sky's table, the wave lists, the count, r24s14 on tree 36 (9 December, 9:00 to 9:55 PM MT)

Lab only; no source in a tree. All numbers MEASURED unless said. Patches in out/looks/water/patches/.

- The bar (lead, 8:46 and 9:37 PM): at the turn no more than twice the move's own neighbours, on four moves, read on
  the open sea alone and on the whole still; the three rests equal tree 36 by hash; bytes by the one pair. And the
  eye first: a swell that fades in place while another grows is two seas, not a pass even where the number holds.
- The moves (the sky's tool, Sunny noon, stills at pixel ratio 0.5): iPad to Desktop 1016 to 1040 at 1408 x 834, turn
  1028>1029; Desktop to iPad 1016 to 1042, turn 1029>1030; iPhone to iPad 1022 to 1052 at 1194 x 852, turn 1036>1037;
  iPad to iPhone 996 to 1022, turn 1008>1009. Open-sea rectangles (rows, columns of the still): iPad to Desktop
  240-282 x 0-704, 282-370 x 0-55, 282-370 x 585-704; Desktop to iPad 250-285 x 0-170, 250-285 x 430-590, 285-400 x
  0-50, 285-400 x 560-590; iPhone to iPad 205-265 x 0-150, 205-265 x 320-440, 355-415 x 0-440; iPad to iPhone 205-265
  x 0-140, 205-265 x 340-410, 355-410 x 0-410.
- Open sea, the turn (neighbour before, after):

  | Move | tree 36 | lab on X4 | lab on X5 | xw (X5 + both wave lists) |
  |---|---|---|---|---|
  | iPad to Desktop | 38.62 (5.54, 1.54) | 2.27 (2.48, 2.48) | not drawn | 1.89 (2.42, 2.38) |
  | Desktop to iPad | 21.83 (1.02, 6.81) | 2.23 (1.46, 1.57) | not drawn | 1.78 (1.41, 1.53) |
  | iPhone to iPad | 6.73 (1.57, 0.84) | 4.27 (1.39, 1.15) fails | 2.55 (0.86, 0.84) fails | 0.96 (0.77, 0.84) |
  | iPad to iPhone | 5.79 (0.81, 1.47) | 4.10 (0.96, 1.28) fails | 2.51 (0.81, 0.79) fails | 0.81 (0.81, 0.69) |

  Whole still, xw: 3.44 (2.33, 3.00); 4.38 (3.74, 3.31); 3.40 (3.28, 2.81); 3.07 (2.95, 2.88). Tree 36: 18.18, 14.96,
  10.96, 8.79. xw, iPad to Desktop, every frame 954 to 1086: most 2.50.
- xw (x340w-on-d9feae16.patch: pipeline.ts and water/shaders.ts; uniforms uSeaA2, uSeaB2, uSeaPhA2, uSeaPhB2,
  uSeaMix): in a change of size both layouts' wave lists are summed in the sea's tile and mixed by the turn's weight,
  the sky's REFLOW_TURN (at, half 0.1, lean -1 on iPhone to iPad and 1 on iPad to iPhone) in one expression for the
  sea's numbers and its lists. Against tree 36, whole still: iPhone to iPad differs from 1022 to 1036 and is 0.00
  from 1037; iPad to iPhone is 0.00 through 1008 and differs from 1009 past 1022.
- xw is two seas by its build. The lists themselves (tests wind 0.6 rad, loop 8 s, seed 7): the fine set is the same
  32 waves on the three layouts; the long set shares 1 wave of 32 between iPhone and iPad and 1 of 32 between iPad
  and Desktop (`swellM` 2.4, 0.9, 0.4 m). The eye on frames at 1 to 1: the iPhone's streaks go flat where they stand
  from 1022 to 1036 (and rise in place the other way); at Sunny noon no second pattern shows, the iPad's long set
  being near smooth; in Rain the iPhone's broad bands and the iPad's fine ripples stand together, faint, at 1033 to
  1036. Not judged at true speed. NOT PASSED.
- Rests by hash, Sunny noon, xw against tree 36: iPhone, iPad, Desktop equal. Rain's three owed.
- Bytes as sent: tree 36 601,697; lab on X4 602,280; lab on X5 602,320; xw 602,570 (+873).
- Rain and Rainbow, iPad to Desktop, lab on X4 (rain's drops lie over the open sea): Rain 2.70 (2.21, 2.39) against
  tree 36's 16.45; Rainbow 3.60 (2.04, 2.36) against 14.35.
- Outside the cross: on the two Desktop moves the lab differs from tree 36 before and after the cross (7.25 levels on
  the whole still at 1016; 1.98 at 1042). Tree 36 raises a long swell and a tall glint while the camera is between
  the stands; the lab measures nearness against the nearer stand (`standM`, the world's) and does not.
- The count in Rain (tests/lab-count.mjs, iPad to Desktop, the list's log, not what is in view): at 1028>1029 all
  4,933 rings and all 86 crowns alive have no parent in the frame after; 3,792 rings and 58 crowns appear new.
  Ordinary pairs: 15 to 34 rings and 2 to 5 crowns end a frame, at their own ends.
- r24s14 on tree 36 with `stripWind` [4.1, 7.9]: Rain against r24s8 0 px of 516,901 at frames 212, 248, 340; Fog
  against the strip off 0 px at 212 and 340. As sent 602,412 (r24s8 602,239; strip off 602,235).

## The pair clips of xw, the count corrected, the feet's stamp (9 December, 9:55 to 10:40 PM MT)

Lab only; no source in a tree. All numbers MEASURED unless said.

- xw taken by the lead at 9:59 PM as the first sea cross that holds its number on all four moves; NOT PASSED (a long
  swell fading in place while a short one grows is two seas laid over each other). The slide of the long set's tile
  scale is not built before the lead has watched the clips. X5 enters no tree alone: it joins with the sea's cross,
  leaning the same way over the same 16 frames, judged as a pair on one clip (lead, 9:50 PM).
- The pair clips (/tmp/pairasm.py: tree 36 left, xw right, 1 to 1, 2396x882, 60 fps, real then half speed, iPhone to
  iPad frames 996 to 1056, iPad to iPhone 984 to 1044, each end held half a second, 11.9 s): Sunny noon (sent 10:15
  PM) and Rain noon (sent 10:30 PM). The join of the two halves of the Sunny clip's first draw (frames 292, 293) by
  hash: clip pane and redraw both 77605841d2720a1e.
- Rain, iPhone to iPad, the sea round the week row (560x280 px of the pane at 60,440), mean level change frame to
  frame: tree 36 at the turn 25.52 against 9.48 and 8.88 (2.69 times); xw 9.61 against 8.61 and 8.88 (1.08 times). The
  eye on the frames: at 1033 the iPhone's streaks and the iPad's broad bands stand one over the other; by 1035 to
  1036 the streaks are nearly gone.
- Rests by hash, xw against tree 36 (frame 950, sha256 of the pixels, first 12): Sunny iPhone 158a67b754b0, iPad
  926e301ab171, Desktop b7dc241a8e84; Rain iPhone f339d4dda537, iPad 10c2ab35eb41, Desktop 3b9b9a6a0d8b. All six
  EQUAL.
- The count, corrected (it is counted by slot, not by parent): at 1028>1029 (Rain, iPad to Desktop) 1,096 of 4,933
  rings stand in the same slot in the frame after, but 0.18 to 0.43 s younger and a median 0.75 mm aside; 3,837 have
  no slot; carried whole, 1. Crowns: 0 of 86. Why: a landing's birth is its slot number over the list's length, and
  the length is the layout's (10,192, 13,250, 11,211 by `RAIN.layoutCount` 1.0, 1.3, 1.1). To carry the list over a
  flip: hold both lists through the change and gate each by its slot's birth against the flip's moment (rests stay
  equal; ESTIMATED twice the stamps for under 3 s), or one list for all layouts (changes two rests). Not built; the
  lead's to order.
- x340w-on-d9feae16.patch also carries the sky's X5 files (the lab stood on them).
- The feet's stamp (feet-over-on-d9feae16.patch, sha256 b89706aae93cee68; sent to the world 10:26 PM, who applies it
  to the world's lab tree): `Foot.over` = clamp(top / (`FEET.wholeShare` x height), 0, 1), the top read from the
  frame's posed objects; a stamp's size carries what the foot lacks past its whole number, and the ring's shader
  (`uFootGain`, 0 for the rain, 1 for the feet) takes it off the packets' height and the hollow's depth; a foot with
  its top under the water stamps nothing and keeps its place in the round. `wholeShare` 1, AUTHORED. Typecheck clean;
  tests/water-feet.test.ts 7 of 7; stamps at rest 2, 1, 1 to the bit. The world's draw (10:33 PM, Desktop, Rainbow, px
  over 24, whole frame): This Week to Now 938 then 1,183 at 239>240 (1.26 times; before 10,011 against 1,942); Now to
  This Week 1,409, 799, 942 (before 10,865), the first step's excess in the icons' rows, not the water; both rests
  EQUAL by hash to the world's lab tree before the patch. Not drawn: the frame where a top crosses the water. Bytes
  not priced.
- The sky's box for Rain's line (view kind=rain&level=high&diag=closeup&ui=0, Desktop 1408x792, columns 424 to 984,
  frames 240, 300, 360, red mean over blue mean), tree 36: sea 4 to 20 px under row 612: 0.789, 0.788, 0.791; sky 0
  to 16 px over: 0.837, 0.836, 0.835. The sea takes the low sky three ways: the join (`horizonSoft`), the row
  (`horizonRow`, whole only where the row is warm, `horizonRowWarm` [0.8, 1.2], `horizonRowCool` 0.3) and its mirror.

## r24s15 closed, the slide out of focus refused, the relay s4 (9 December, 10:41 to 11:55 PM MT)

Lab only; no source in a tree. All numbers MEASURED unless said.

- r24s15 (rings a, b, c on tree 36), closed as FAILED on the eye (lead, 11:18 PM): no oval can be followed at film
  size; the rings stand as one pale patch about 250 x 25 px; at 2816 b's 8 crests nest like a target; c is b by the
  cap. The bars it met stand as measures only: width 1.5 suns at both sizes; 0 px under tone 0.4; Fog and Sunny EQUAL
  by hash; 340>341 whole 1.09, strip a 3.926 and b 3.819 against the tree's 2.988; bytes a 602,410, b 602,412, c
  602,412, off 602,411 against the tree's 601,697. The lever: fewer ringers (r24s16).
- The landings (Rain, Desktop, Now, `/tmp/fl/s16-hits.hits.json`): 10,192 a loop of 480 frames; fall area x -0.23 to
  0.35 m, z -0.1 to 0.1 m. A ring of reach 0.22 m, 5 crests, 17 mm apart is on the water 278 frames. Ringers a loop
  by the smallest drop that rings: 1.5 mm 508 (about 300 alive at once), 2.0 mm 118, 2.5 mm 20, 3.0 mm 6, 3.1 mm 4
  (frames 125, 143, 176, 341, three in one place and time), 3.5 mm 1.
- r24s16, said 11:50 PM, not yet judged: of the drops of 2.5 mm and over, the largest first, a drop rings when no
  ringer already taken lands within 1.4 shown seconds of it (`ringPick` in the lab's rings.ts). 4 ringers: frames
  143 (3.66 mm), 237 (2.64), 341 (3.32), 452 (2.93); alive at once 2 or 3 on 99 % of frames (worked from the list).
  The other drops of 2.5 mm and over are stamped a hair under 2.5 mm so the shader treats them as grain.
- The slide (row 340), its history. The first build told the long set's texel LARGER, which sharpens: an owned
  fault, no number of that build stands. s1 (the list changed out of focus; s3 is the same with the lost slope
  mixed): no step (1028: 1.10 sea, 0.97 whole; 1036: 0.93, 0.99) but the sea goes to glass for 13 frames (1023 to
  1035). REFUSED (lead, 11:39 PM).
- Facts about the lists: the fine set is the same on every layout; the long set's 32 waves all differ, but wave j
  has the same phase and the same heading's draw in every list. `reflow.share` is eased; frames 960 to 1080 are the
  move; the layout's word turns at 1036>1037 iPhone to iPad and 1028>1029 iPad to Desktop (`REFLOW_TURN.at`).
- s4, the relay: each long wave of the leaving list sinks to nothing, is replaced at nothing by wave j of the
  arriving list, which rises; wave j turns at the share h + (1 - 2h)(((13j + 5) mod 32) + 0.5)/32 with h 0.05; the
  lost tables mixed by the share; no tile slides, nothing out of focus; at rest the layout's own list. Half size,
  Rain, iPhone to iPad, frames 958 to 1082, change of a pair over the greater of its neighbours: over 1.3 only
  971 (1.41, tree 36's own) and 1036 (1.32 sea box; whole 1.08). Tree 36 at 1036: 7.56 sea, 2.44 whole. Fine
  contrast against the tree never under 0.5, under 0.75 for frames 1022 to 1036; the tree steps 5.0 to 1.9 at the
  turn, s4 goes 4.0, 3.2, 2.8 and meets the tree at 1049. NOT PASSED by 0.02.
- The 1.32 is the reads along the view (`footTaps`: iPhone 4 and 4, iPad and Desktop 2 and 2, baked in each
  layout's program). Diagnostic with iPhone built at 2 and 2: the pair 1036 is 1.25 against 0.91 and 1.21 (1.03).
  s5, said 11:50 PM: the four reads fold in pairs onto the two reads' places and level by `uTapFold`, 0 at rest and
  1 at the flip; only the program of a layout with more than two reads holds it.
- Tree 36, iPad to Desktop, the same measure: the turn 1028 at 4.33 sea, 2.36 whole; its own other pairs 971
  (1.47), 967 (1.36) sea; 967 (1.71), 1066 (1.54) whole.
- Tools: /tmp/bara.py (pairs against neighbours and against the tree), /tmp/soft.py (fine contrast), /tmp/halfasm.py
  (pair clip at half size).

## The relay s7 named a head, the rests' swing, r25 fits 1 to 3, the fall's word (10 December, 12:00 to 4:20 AM MT)

All numbers below are as sent to the lead in the mails of 3:51, 3:58, 4:05, 4:17 and 4:18 AM MT. MEASURED means counted on
drawn frames; STATED means the code's own numbers by arithmetic; ESTIMATED means not yet drawn.

**Row 340, the relay s7 (HEAD named, taken for tree 37 on terms; `src/world/water/reflow.ts`, `WATER.reflow { hold: 2, dip: 0.05, fold: 0.2 }`).**
- What rides the frame's eased share: the long waves' relay over the whole share (place = the share toward the larger layout,
  squared; each wave hands over at its own place, 0.05 down and 0.05 up, soft steps); every number that is a layout's own, by
  the same weight; the reads along the view folded onto two (iPhone legs only, 0.2 of the share ending or beginning at the
  sky's flip, `REFLOW_TURN.at`).
- Bar 1a (the least not under 0.9 of the lower rest): NOT MET by the letter, iPad to Desktop, Rain.
- The rest is not one number. MEASURED, iPad, Rain, no move, fixed box (rows 0.62 to 0.70), 20 stills from 958 to 1082: least
  1.87 (1056), most 2.25 (1000). The lead's ruling of 4:07: 1a is read against a rest drawn at the move's OWN frames.
- So read: the head in the move over the rest at the same frame: 1000 0.80, 1008 0.81, 1010 0.89, 1014 0.86, 1020 0.79,
  1028 0.93. The dip is real. Tree 36 before its own turn shows it too (990 0.91, 1000 0.76), then rises early and falls back in
  one frame at 1029: the dip comes with the move, not with the relay.
- The iPhone legs, following box, against the iPad rest at the same frame: iPhone to iPad s7 one sampled frame under 0.9 (1059,
  0.89); iPad to iPhone none (960 to 968: 1.00 to 1.06). The counts sent earlier against one frame of a rest (22 under, 7
  under) do not stand. The iPhone's and Desktop's rests at the move's own frames are not counted.
- The way back at 990 (Rain): the lab keeps iPad's streaks to the turn; the tree is smooth 982 to 1008 then streaked at 1009;
  change 1008 to 1010: tree 30.24, lab 10.30.
- s8 (one fit allowed, numbers before the draw, cap +150 B over s7): both chop gains times 1 + 0.3 * plateau(share) in a change
  of size only, 1 at rest. ESTIMATED +90 to 120 B. Passes if the fine contrast answers by at least 0.47 of the lift. NOT drawn
  as of 4:18.

**The rings, r25 (lab over tree 36; `RINGS.bold`).**
- Fit 2 is the base for a head, not a head: three named births (208 at 532,384; 365 at 416,386; 452 at 424,388), each gone
  after about 82 frames; 0 px under 0.4 of the sea beside; width 0.97 to 0.98 suns; Fog's and Sunny's rests equal by hash;
  +732 B gzip over the tree. By eye at true size the crest reads at the 5th, 7th and 5th to 6th frame: 365 misses "found within
  6 frames".
- Fit 3 (a brighter, narrower top while young; +58 B bundle, +20 B gzip over fit 2): FAILED by eye. The light of a young ring
  sits on its centre and far side, inside the bead band's edge; the dark sits on the near outer face; the whole birth is 5 rows
  tall. A brighter top cannot cure it. Kept as a patch, not a cell.
- The ring seen in the cloud's glass belly is the sea seen through the glass (`uBehind`): on record, no cure.

**The fall's word and the stamps (4(i), read back on This Week to Now, Desktop, Rain; MEASURED).**
- The sea's 119 uniforms do not step at the move's end (240). The ring stamps do: 0 at 121 to 180, 2 to 7 at 200 to 239,
  3,772 at 240, because the births' word ends with the move. Sea rows 440 and down change 16.34 at 239 to 240 beside 1.33
  after. The cure is the rain's and the mover's (the word outlives the move).
- A ring's life after its drop lands, STATED: 2.6, 5.5 and 11.0 beats by class (`ringSpentS`). With today's lines the word must
  reach the loop (8 beats from the first birth) for no slot to arrive in a step; 4 beats after the end is not enough.
- The stamps ask whether the slot is born, never whether this ring's landing lies inside the fall: the 2 to 7 stamps at 200 to
  239 stand before any drop can land (265). Only the 2 mm class; faint; none found by eye.

**`seenRad`'s fade (MEASURED, This Week, Rain, Desktop, frame 232):** with the fade off 5,911 px differ by 3 or more, the most
62.6, rows 418 to 434 at the pillars' feet. The lead: the fade stays ON.

**The bow's foot.** A soft read of the mark priced +206 B bundle, +99 B gzip, NOT drawn; the mark is depth only and the water
reads the mirror's alpha (shaders.ts 343, 367); a circle through `bowFoot` ESTIMATED +130 B on the water's side, NOT built.

## s8 failed, the s7 head pushed, the young ring's lip: fits 4, 4b, 4c (10 December, 4:20 to 5:00 AM MT)

As sent to the lead at 4:28, 4:35, 4:43, 4:49 and 4:57 AM MT. MEASURED unless marked.

**s8 (the chop lifted through a change of size): FAILED, closed.** Both chop gains times 1.3 over a plateau of the share. Rain, iPad
to Desktop, against the iPad rest at the same frame: 1000 0.86, 1010 0.92, 1020 0.82, 1028 0.96 (s7: 0.80, 0.89, 0.79, 0.93). The
fine contrast rose by 1.03 to 1.07 for a chop of 1.3: in that box under Rain it is not the chop's. +131 B, +50 B gzip, for nothing.
Kept as a patch only. A find entered in the row, no cell on it: at 1020 the rest is lopsided (left third 2.36, right 1.73) and the
head's whole gap is on the left (1.60 and 1.66).

**The s7 head: `agent/water-s7` 726fd335, one commit over the sky's X5 (99b77e34, on d9feae16), taken for tree 37.** The six rests
(Rain and Sunny on iPhone, iPad, Desktop, frame 950) equal tree 36 by hash; the 32 water test files with sky-reflow, sky-low-glow
and stand-ins pass (257 tests); all js 3,911,116, gzip 1,240,901. Not passed as a look: the row stays open on bar 1a.

**The young ring's lip (lab over fit 2; stills only; `RINGS.bold.lip`).** Fit 2's birth is a dark dash until its own lit crest
reads at the 5th to 7th frame: the light of a young ring lies among the beads. The lip is a pale band AHEAD of the front on the
side nearest the eye, under the dark face and clear of the beads, fading with the ring's own age.
- Fit 4 (strength 0.6, 0.3 of the band ahead, 0.2 wide, gone at 0.08 s): a broad pale stain, about 50 px wide and 8 rows tall, two
  rows off the dark face, +15 to +22 of 255. Found at the first frame, not a crest. Not passed.
- Fit 4b (1.2, 0.09, 0.05, gone at 0.033 s; settings only): a thin pale line against the dark face, +32 to +37, 43 to 50 px end to
  end (the dash 12 to 25), gone at the 8th frame. By eye at true size it reads as a ring's near rim from the first frame. +261 B,
  +130 B gzip over fit 2.
- Fit 4c (the side's window 0.88 to 0.97 where 4b has 0.3 to 0.8): as wide as the dash (20 to 24 px), and by eye a fleck under the
  dash, no longer a ring: the curve of the wider line's ends is what reads as an oval. +303 B, +104 B gzip.
- The price was misjudged before the draw (said +60 to 90 B). Not counted for any of the three: 0 px under 0.4, the rests by hash,
  the three levels. No ruling yet as of 4:57; fit 2 stays the base.

## Tree 37, the feet's (b), (c), the ages' cell, the stamp's square (10 December, 7:35 to 9:35 AM MT; lab, no head)

**Tree 37** is 939550c6 (`lead/tree37`, not frozen). Of the water's it holds the relay s7 (726fd335, take 232); row 340 stays open on
bar 1a. Not in it: r25's rings (fit 2 the base, the lip 4b and 4c unruled), every feet's change below. gzip of all js, measured:
tree 37 1,241,405; with the stage's under3c 1,241,622; with the feet's patch at wholeShare 0.06 ("UF at 0.06") 1,241,734.

**Rows taken in words only.** Row 422: the reading was taken by the lead; its cure is ruled between the family, the world and the
stage, not the water's. Row 401 (Major): Sunny's glitter cuts in one frame at the layout's turn in a change of size (726 to 297 px);
bar 7 is the bar; no draw until f1 and row 355 are ruled.

**The lab base for the feet** is UF: tree 37 + the stage's under3c (lab, their patch) + the feet's patch, drawn with the stage's switch
`globalThis.__labPillars = { from: 1, icons: true }`. `Foot.over = clamp(top / (wholeShare x tall))` is carried as the stamp's
fraction and taken off the packet's height and the hollow's depth (`uFootGain`); a foot with its top under stamps nothing.

**(b), wholeShare 0.06 (Desktop, Rainbow, ui=0; 240 frames a move).** With the switch the crowns break the water at frame 84 and
stand 0.06 of their height out at 96; coming back 0.06 at 144, under from 157, handed to 179. Tree's clock: break 32, 0.06 at 48;
back 0.06 at 192, under from 209, handed to 239. No step going out or back (no pair over 1.08 times the pair before). Rests equal
by hash. By eye the ring is weak at true size and cannot be followed: the standing bar (one ring followed for 15 frames) is NOT
met. Taken by the lead as the feet's lab BASE, not a head. Fault 2 found here: the dark hollow is wider than the cap on the short
pillars from frame 90.

**(c), This Week to Now, three sizes, tree 37 above UF at 0.06.** The tree's end cut (238>239 / 239>240 / 240>241, px changed by
more than 24): Desktop 6,156 / 100,742 / 4,995; iPad 3,381 / 65,328 / 2,573; iPhone 1,700 / 20,255 / 1,526. On the lab it is gone
(Desktop 5,061 / 5,530 / 4,995; iPad 3,498 / 3,216 / 2,746; iPhone 2,018 / 1,868 / 1,631) and the lab equals the tree from 240 on.
How much of the cut is the feet's rings and how much the pillars seen under the sea (row 425, the stage's) was not separated. No
step at the lab's own events. By eye no ring reads on the way back on any size.

**The stamp's square (measured on the stage's mover, read in the code).** The ring's stamp is a 2 m square about the sculpture's axis
(`RINGS.squareM`), read by the sea with a soft edge over its last 0.12 m. Where the crowns break the water the row of pillars
stands 2.13 m toward the eye on iPad, 1.71 m on iPhone, 0.74 m on Desktop. So on iPad and iPhone nothing of the feet can draw at
the break or at the going under, in any build, tree 37 included; the row comes inside (1.2 m, then 0.8 m) at frames 115 to 144
(iPad) and 93 to 129 (iPhone) on the tree's clock, 146 to 168 and 130 to 157 with the switch. The feet can be judged on Desktop
only. Those frames were not looked at.

**The ages' cell (FAILED, closed).** One stamp more a foot, "the break's ring", its age read from the pose (1.67 real seconds for a
whole height, no memory), and the loop's packets drawn only if born after the break (soft 0.5 s). Rests equal by hash on three
sizes, no step, +97 B gzip. Desktop: against the base at most 2,818 px change; by eye a dark band widens about the cap for about
10 frames and cannot be told from the hollow; on the way back the ring is a thin dark line tightening round the cap. iPad: equal
to the base on every frame (the square). What a ring that travels would need: a single crest strongest where it leaves the rim,
with its own height, and the pillar's rate from the stage's mover to run outward on the way back; on iPad and iPhone a square of
the feet's own that follows the row. Not built.

**Pillars, measured on the mover:** day 1 is 299 mm tall, day 6 139 mm; the crown is a whole dome of the rod's radius, 50 mm (the
stage's `round` 1). At wholeShare 0.06 day 6's top is 8 mm out and the dome meets the water at a radius of 28 mm, against the
hollow's 60 mm (`FEET.dark.reachM`): fault 2's cause.

**Fault 2's cell (lab only, on UF at 0.06, the ages' change taken out).** `feetOf` gives each foot its rim's radius standing whole
and `r`, the radius at which its dome meets the resting water (`whole × sqrt(out × (2 − out))`, `out` the share of the dome's own
radius that is out); the ring is born at `r` and the hollow's stamp carries what the rim lacks of standing whole as age past its
life, by which the ring's shader narrows the hollow. The hollow keeps the base's ratio to the rim (60 mm to 50 mm) at every
instant. Desktop, Rainbow, Now to This Week: against the base 0 px to frame 85, most 4,509 px at 96, 0 from 109 (alike once 50 mm
of the dome is out); no step (greatest pair-to-pair ratio 1.046); way back most 3,833 px at 146, 0 at 158. Rests equal by hash on
three sizes. Bytes: raw js 3,914,768 to 3,914,916 (+148), gzip of all js 1,241,734 to 1,241,798 (+64). By eye at true size and at
4 times: on the base a dark oval wider than the cap on both sides from about frame 92 to 100 and 142 to 148; on the cell the dark
is no wider than the cap. No hard rim, no flash. The foot itself still hardly reads between the break and frame 100 (the standing
bar stays not met). `tests/water-feet` 6 of 7: the seventh reads the source's text for the old line `put(f, FEET.lifeS, 2);` and
would be rewritten with a head. Five lock turns for five said.

**The break's crest cell (lab only, over fault 2's cell; drawn, NOT passed by the builder's eye; not ruled).** One crest of its own
height at the break, as a third class of the feet's stamps. The stage's mover marks which way a thing of the sea goes
(`values.seaWay` beside `ofTheSea`: 1 at the rises' call, -1 at the sinks' call). MEASURED on the mover: going back is the forward
move run the other way (`goingBack` calls `movedBetween(to, from, forward)`), so the pillars pass the rises' call both ways; the
lab turns the value in `goingBack`. Without a sign for the way the way out's crest would run inward on the way back. `FEET.crest`:
`tall` 2, `gapM` 0.04 (a train shorter than one gap holds one whole crest, 20 to 40 mm long), `lifeS` 0.8; rising, its age is
`riseS × share ^ risePow` (1.02, 0.826: a fit to the mover's share of the pillar's height out, within one frame of real time to
frame 160); sinking, its age runs to `underS` 0.1875 s while the crown goes `underShare` of its height under, and its strength
falls to 0. A first crest 70 mm long sat under the dome for its first frames; height 1 was faint at 108, height 3 a hard line.
Desktop, Rainbow, Now to This Week, every frame 84 to 122: against fault 2's base 0 px over 24 at 84 to 86, 64 at 100, 807 at 108,
2,791 at 112, 4,990 at 118; the changed area about day 6 widens about 4.8 px a frame from 96 to 109; the cell's frame pair is at
most 1.053 times the base's same pair. The pair 119>120 is 1.46 times the pair before in the cell and 1.52 in the base (the
base's own event at the move's half, cause not named); every other pair is at most 1.046. By eye: a thin dark line with a pale
edge, not a swell; at true size found from about 106 and lost as one ring at about 114 to 116 where the neighbours' rings cross
(the axes stand 0.13 m apart), so about 8 to 10 frames, not 15; at 3 and 4 times from about 102. This Week to Now: against the
base 0 px at 140 to 156, 48 at 158, 371 at 172, 782 at 174, 619 at 178, 0 at 180; the cell cannot be told from the base at true
size. MEASURED on the mover: the crown goes under inside the footprint of Now's plate rising there (day 6: the pillar's axis 36 mm
from the plate's centre at 157, 18 at 164, 4 at 172, 0 at 179; the plate 40 mm in half width), so the crest lies under the plate
and only moves glints in the plates' rims. Greatest two-frame ratio 1.200 at 174>176 (base 1.204). Rests equal by hash on three
sizes. Bytes against fault 2: raw js 3,914,916 to 3,915,588 (+672), gzip of all js 1,241,798 to 1,242,045 (+247). Type check 0
errors; `tests/water-feet` 6 of 7 (the source's text, as before); the stage's four test files 50 of 51 (`motion-stage` compares
whole objects and expects neither `ofTheSea` nor `seaWay`; not run on the base). Eighteen draw and build turns for eleven said,
and six short test turns.

**The square that follows the row on iPad and iPhone (priced by reading only; no build).** MEASURED on the mover, Now to This
Week: the row stands toward the eye by 0.70 m on Desktop at frame 96 (0.57 at 122), 2.00 m on iPad (1.62), 1.61 m on iPhone
(1.30), and 0 at rest; the rain's square ends 1 m out and fades from 0.88 m, so no ring and no hollow can draw at the break on
iPad and iPhone. One square cannot serve both (the rain's stamps are made about the axis and read at the rain's place; a larger
square thins the rain's rings). A second target of the rain's kind, centred on the row each frame: about 8.4 MB on Desktop at
full size and 2.1 MB on iPad and iPhone (STATED from settings); one pass more a frame while a foot stands, no mesh draw more; one
sampler and one vec3 more in the sea's read and a second read block beside the rain's; touches the pipeline, the feet, the sea's
shader, the tests that count passes and targets, and hostcheck's measure; about +0.8 kB raw and +0.3 kB gzip (ESTIMATED). Rest
hashes are not assured equal, since This Week's rests go through a new sum. At rest the outer axes stand 1.31 m apart on Desktop
and iPad and 0.74 m on iPhone; a 2 m square holds all but the last 24 mm of the two outer rings' reach.

**Row 342, r25 fit 2b: one broad pale crest (lab only; drawn, not ruled).** Tree 37 (939550c6) with fit 2 and six numbers of
`RINGS.bold`: crests 2 to 1, gapM 0.03 to 0.045, ridge 2.0 to 1.0, lit 0.35 to 0.55, young 1.0 to 0.5, reachM 0.075 to 0.11.
Rain, Desktop, Now; the drop that lands at frame 208 between the sun and the thundercloud; tree 37 beside the cell at the
film's size (959 by 539, frames 202 to 257) and at true size (1408 by 792, frames 204 to 239). All MEASURED unless marked.
What the eye finds wrong: the ring stands 32 px wide on its first frame at the film's size (about 50 at true size) and then
swells slowly (40 px at 211, 82 px at 257), so it reads as an oval that appears and grows, not a ring that runs out from a
drop (fit 2's own `startM: 0.035` is on the line, not drawn at another value); the dark face under the crest is nearly as
strong as the crest (30 to 38 levels under tree 37 against 48 to 68 over it); tree 37 shows no ring at that place at the
film's size, so the cell is a large change of the sea under the cloud (an older ring left of the sun is about 95 px wide,
wider than the sun icon); one ring in a ring in the frames drawn (the drop of 209 lands 0.071 m off the centre of a ring 33
frames old; both show about 213 to 223; off centre, not cured); the rings also show in the big cloud's glass underside (45 to
119 px by 6 levels or more, most +48). The bar: pale crest of 6 levels or more over tree 37 in every frame 209 to 257 (49 of
49, never under 124 px); by eye at 1 to 1 an oval from about 214 to 240, a dash for the 5 frames before; at true size an
oval from 209 to 239 where the draw ends. Rests equal by hash on three sizes with rain off (Sunny): Desktop 124c6307f684,
iPad 2890e264579d, iPhone 74c2fe957cfa. Far third of the sea (rows 335 to 403 of 539), the band's mean, cell less tree:
greatest +0.35 level at the film's size, +0.28 at true size; the rain lands inside that band, so single pixels stand up to
+79. No pixel under 0.4 of tree 37's at the same place. Frame to frame change, cell over tree: greatest 1.012 and 1.018.
Bytes against tree 37: raw js +2,260 B, gzip +725 B. Type check 0 errors; tests not run. Fifteen lock turns for twelve said
(two lost to a browser that ended at launch, cause not known; true size drew at 6.2 s a frame).

**Row 342, r25 fit 2c: the ring opens from the splash's point, the dark face at half (lab only; not passed by the builder's
eye).** Fit 2b with two numbers: `startM` 0.035 to 0.008, `faceMost` 0.05 to 0.018 (the dark band lies on the face of each
crest turned to the eye, read on fit 2b's frames, and that face is the one `faceMost` caps). The film's size, frames 205 to
260, the drop that lands at 208. All MEASURED. Both numbers met: first frame 4 px wide at 209 and 7 at 210 (bar 12); darkest
19 under tree 37, no frame under 20 (fit 2b: 38). What the eye finds wrong: the ring cannot be followed from its splash. At
3 times nothing to follow until about 236, then a small faint oval to 260 (31 to 58 px wide); at 1 to 1 only from about 244.
Pale px of 6 levels or more over tree 37: 2 at 209, 16 at 220, 46 at 224, 174 at 240, 436 at 260 (fit 2b: 124 at 209, 491 at
240); the crest stands 48 or more over tree 37 in 29 of 52 frames. Why the young spot is this faint is not traced. From the
line: a crest 45 mm broad has no top until its front is 22 mm out and no calm centre until 45 mm out, so opening from the
point and a broad crest pull against each other in the first frames. The older ring left of the sun reads well with the
softer dark band. No ring in a ring seen together (the ring of 209 shows only from about 241, after the older one has gone).
Rests equal by hash on three sizes with rain off (the same three hashes as tree 37). Far third, the band's mean: greatest
+0.29 level. No pixel under 0.4 of tree 37's. Frame to frame change over the tree's: greatest 0.999. The rings in the big
cloud's glass underside: 48 px a frame against fit 2b's 80, the strongest +48 in both. Water tests: 32 files, 237 tests, all
pass. Bytes against tree 37: raw js +2,261 B, gzip +724 B. Nine lock turns, as said.
