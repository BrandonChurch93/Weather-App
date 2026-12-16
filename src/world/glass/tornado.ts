// The two bodies of Tornado (MOTION 3.19): the dark funnel under the cloud (the row `tornado-funnel`) and the spiral
// inside the cloud, a dark body with violet arms about a bright heart (the row `tornado-spiral`). Each is masses by
// formula (`milk`) seen through a card of clear glass, through the glass's own dress (./dress.ts), lit by the one sun
// and the sky of light() like every other body: no lamp. The spiral is ONE dress: its first masses are the dark body
// and only cover; the arms and the heart keep a share of the light by colour (`tint`), many times as much near the
// middle (`lit`), so the violet stands only near the heart (the lead's rulings of Dec 8, 2026, 3:20 and 5:26 AM MT).
// A difference against MOTION 3.19, entered by the lead: the lamp the kit names at the centre and its 5 percent
// wander are not built; neither are the picture's fine threads that fly off the funnel. Its grey streaks are a
// first form on the funnel alone (`funnel.streak`, Dec 12, 2026).
// First makings, plain: the funnel turns whole turns a loop about its own leaning axis and the spiral half a turn
// (its two arms are alike and its dark body is a ring about the middle, so half a turn closes), and nothing more (no
// sway, no wander of the foot, no band that runs faster at the waist, no wisp).
import type { GlassDressOptions, GlassMesh } from './dress';

export const TORNADO = {
  // The funnel, in its box (the cloud's low point over the water): its radius at the foot, the waist and the top, shares
  // of the box's width; where the waist stands, a share of the height from the water; its whole turns a loop; the
  // masses up it, a mass's soft radius and its distance off the axis, shares of the funnel's radius where it stands,
  // and the turns the masses wind round the axis from the water to the cloud; how far the top stands to the side of the
  // foot, a share of the height (the draw leans the masses, not the card); its card's width and height, shares of the
  // box's (wider and higher than the masses, so none is cut at its edge; the cloud hides what stands over the box).
  // The top is wide (Dec 12, 2026): the picture's funnel flares into the cloud, more than three waists there; with a
  // top of 0.29 it was a strip of one width. The card is as much wider (3.8), so the leaned top is not cut.
  // LAB (Dec 14, 2026, the lead's ruling D1874: a grey rope stood where the picture has a thick dark funnel): the foot 0.4 (was 0.26), the waist 0.36 (0.26; the top stays more than three waists wide, the rule of Dec 12, 2026), the top 1.1 (0.8); its card wider with the top (5.4, was 3.8: at 3.8 the wider top was cut at the card's edge, SEEN on the Desktop close view); its air thicker and darker (`air.sigmaPerM` 300, was 160; `air.bright` 0.05, was 0.11).
  // `streak` (Dec 12, 2026): the picture's funnel is a rope of fine strands, pale and dark, that run up it a little
  // turned; ours was one smooth body. The share of the light between a dark strand and a pale one, the noise's tile
  // across as a share of the box's width, its scale along the height (drawn out), and the strands' turns about the
  // axis from the water to the cloud. Starting numbers.
  // LAB 8 (Dec 15, 2026, the lead's ruling D1970 A: "a soft funnel"; its terms 3 and 4). The funnel is a narrow firm rope: by a ruler at mid height the picture's is 0.077 of the cloud's width
  // and lab 7's was 0.271 (main's 0.132), so its radii are smaller (`foot`, `waist`, `top`), its vapour thicker for its size (`air.sigmaPerM` 1000) so its outline is firm, and paler on the side the light comes in on
  // (`air.bright` 0.15); its masses run on past the box's top by `rise` of its height, into the cloud, so the narrow rope still meets it; its streaks' tile is smaller as it is (`streak`).
  // LAB 9 (Dec 15, 2026, D1993): by the ruler at mid height on the Desktop close view lab 8's funnel was 0.121 of the cloud's width where the picture's is 0.077 (lab 8's iPad row stood near the foot, not at mid height: at mid height it was 0.139), and it flared
  // over its whole upper half where the picture's is an even rope that flares only at the cloud. So the radii are smaller again (`foot` 0.21, was 0.39; `waist` 0.2, was 0.3; `top` 0.65, was 0.94).
  funnel: { foot: 0.21, waist: 0.2, top: 0.65, waistAt: 0.35, rise: 0.5, turns: 2, masses: 32, soft: 0.6, off: 0.35, wind: 1.5, lean: 0.27, card: [5.4, 1.2], streak: [1.4, 0.3, 0.04, 0.35] },
  // The spiral: its radius, a share of the cloud's height; how high it lies for its width (the eye looks down on it)
  // and how far it is turned in the sight's plane, radians (the picture's: the long axis falls to the right); where
  // its heart stands from the cloud's middle, shares of the sculpture's width and of the cloud's height (the two arms
  // of masses and their numbers are gone, Dec 14, 2026: the arms are the threads'); the dark body: how many masses ring the middle one, the ring's
  // radius and a mass's soft radius, shares of the radius; the heart's masses at the middle, how many and their soft
  // radius from the least to the most, shares of the radius; `lit`: how many times the light the arms and the heart
  // keep at the middle, red, green and blue, and the length over which that falls to its half, a share of the cloud's
  // height. Its card is the draw's (four heights of the cloud, behind it).
  spiral: { radius: 0.6, flat: 0.59, tilt: -0.33, at: [-0.012, -0.185], body: [6, 0.42, 0.2], heart: [5, 0.0075, 0.035], lit: [1400, 560, 1000, 0.006],
    // LAB (Dec 14, 2026, the lead's ruling D1814: "finer arms as threads, in a dark violet smoke body"; the two arms of masses stood as two thick pale arms). With `threads` named the two arms' masses are not made: the lit masses are the heart's and one
    // wide soft mass at the middle (`veil`, its soft radius a share of the radius: the violet smoke), and the heart's share and the glow stand in fine threads over it (the dress's `threads`: the power that thins a thread, what is left between threads, from where
    // to where they come in, in the heart's lengths, and the strands: arms, winding, start, share; `gap`: how much of a thread the next strand's wave takes along its way, so no thread is one even line; `glowFloor`: what is left of the flash's glow between threads, MEASURED need: at the heart's own floor the whole smoke stood pale lilac in a flash). A strand's arms are an even count, so half a turn a loop still closes. Starting numbers.
    // LAB (Dec 14, 2026, the lead's ruling D1823: the threads stood fine and even as a record's grooves, the heart large and pale, no dark smoke between the arms). `torn`: the noise that bends a thread from its even line (radians of its wave, the noise's circle in its tile, the winding it follows, its scale along the way out);
    // `breaks`: the noise that breaks a thread (its circle, its scale along the way out, the level under which a thread is taken, the level's soft half width); `smoke`: the dark smoke between the arms (what it leaves of the masses' light, from where to where of the noise). The numbers are the lab form picked by eye from the drawn forms (Desktop, the close view, frames 1019 and 1020), not fit to a measure; with them the heart's two lengths are half what they were (`heart`) and its light less and bluer (`lit`). Second form (Dec 14, 2026, after the sheet of 1f6f2fb8: violet over most of the body, black between the arms, a heart no brighter than the arms): the heart's light falls to its half in a third of the length (`lit`'s fourth, 0.02), so the violet stands near the heart; the masses' own light up and grey (`arms.bright` 1.5 from 0.36, `arms.tint`), so the smoke round it is seen, torn by the same noise; `glow.most` 1.4. Picked by eye too. Third form (after the sheet of be2c7d6b: the smoke stood in long thin streaks side by side): the noise follows a looser winding (`torn`'s third, 1.5 from 3.5) and the smoke comes in over a wider span of it (`smoke` 0.2 to 0.8), so it stands in torn soft masses. Picked by eye. `grain` (after the sheet of 878b7bc2: the wisps stood as smooth bands): a fine grain on the threads and the smoke outside the heart, the most it takes, its noise's circle and its scale along the way out. Picked by eye.
    // LAB (Dec 14, 2026, the lead's ruling D1874: a small speckled spiral of fine even threads stood where the picture has broad soft smoke masses with a few lit filaments, the heart too violet and too dark, no grey-green smoke volumes in the body). Two strands of broad soft arms
    // (`sharp` 1, more left between them), a coarser and weaker grain, the noise wound looser and broader; the dark body narrower (the picture's smoke leaves the glass clear at its rim; a wider one stood before the walls and their lit lines), thicker (`arms.sigmaPerM`), dark (`arms.bright` 0.45: brighter it stood as a pale fog, SEEN) and lit by the horizon's fill (`arms.fill`, `arms.tint`) so it stands as grey-green smoke; `ring`: the body's own light comes in from 15 to 30 of the
    // heart's lengths, so a dark ring stands between the violet heart and the smoke; the heart's length shorter and its share paler (`lit`). Picked by eye on the Desktop close view beside the approved picture.
    // LAB 6 (Dec 14, 2026, the lead's eye on lab 5: finer wound threads and a larger pale heart stood, "still a wound spiral like a galaxy in thin dark glass"; the order: "aim at volumes and the rim, not at finer threads, and shrink the heart"). The smoke stands in broad dark volumes: its noise goes once round the heart
    // (it went twice, so every volume stood again across the heart, as a galaxy's two arms), on a wider circle and drawn out along the winding (`torn`), most of it dark (`smoke`: 0.22 left from 0.25 to 0.65 of the noise; `arms.bright` 0.55; drawn beside 0.25 from 0.3 to 0.7 at 0.5, paler, and 0.2 from 0.2 to 0.6, fewer volumes); the grain is gone (it was the speckle, and its read of the noise pays for the text);
    // the heart's share falls in a shorter length and stands in two thin strands on almost nothing between (`lit` fourth 0.006, `sharp` 2, `floor` 0.05), so the heart is small; the dark body a little narrower (`body`). Picked by eye on the Desktop close view at frame 1020 beside the approved picture; not fit to a measure.
    // LAB 7 (Dec 14, 2026, the lead's ruling D1936 item 1: "smooth, soft, see-through swirls" stood where the picture "holds dense dark torn smoke volumes that hide the far wall"). The smoke's noise now cuts
    // the dark body's cover too (`vol`: the most cut, the noise from where to where it is cut, how far the cut leans on the winding), so the body stands whole where the smoke is thick and is torn open where it is
    // thin; the body thicker and darker (`arms.sigmaPerM` 30, `arms.cover` 0.99, `arms.bright` 0.25), narrower (`body`), more of its volumes broken (`breaks`). Picked by eye on three sizes at the strike.
    // LAB 8 (Dec 15, 2026, the lead's ruling D1970 A: "near-black flat bands", "pale chips in the bands"). The chips were lab 7's cut of the cover (`vol`), found by knock-out: with its share at 0 they are gone, with each
    // other part of the spiral out they stay. The cut is gone from the dress and the text. The bands are rolled smoke: more of the noise is left pale (`smoke`: dark from 0.45 to 0.7 of it; it was 0.25 to 0.65) and the
    // noise is drawn out half as far along the winding (`torn` fourth 0.6), so a band has a pale side and a dark side. Fit to three boxes of the picture at the strike on the Desktop close view (the mean and the spread of luma).
    // LAB 8 (Dec 15, 2026, D1970 A, the size line): `gap` and `breaks` (the thread's breaks along its way) and the glow's `most` are GIVEN UP, to stand inside 1,024 B over main; the lines that name them tell what stood to lab 7.
    // LAB 9 (Dec 15, 2026, the lead's ruling D1993: "bands that read as rolled smoke with a lit and a shaded side by eye at 1 to 1"; lab 8's bands were flat patches). `roll`: how much of a band's light its lit side gains and its shaded side loses (the same noise read
    // a tenth of a step to one side; the dress's uMilkGap.z), and the side the light comes from, radians in the body's own frame (.w). The noise is wound more with the arms (`torn`'s third number 1.5, was 1), so a band is a wound roll, not a patch.
    // LAB 10 (Dec 15, 2026, the world's builder on lab 9's own faults). (1) The dark body stood thick where the outline of the cloud's upper front ball crosses it, and the card is drawn only inside that outline (the dress's `inside`), so the smoke ended in a hard arc there: the body is smaller (`body` 0.29 and 0.27 of the radius, were 0.41 and 0.4; `veil` 0.28, was 0.45) and its place a little lower (`at`), so it ends softly before that outline and the glass stands clear round it.
    // (2) The bands stood as combed streaks with black between: the noise goes round a smaller circle (`torn`'s second number 0.35, was 0.5: broader bands), the roll is a little weaker (`roll` 5, was 6) and the smoke between the arms keeps more of the masses' light (`smoke` first 0.3, was 0.22). (3) The strike did not read (MEASURED on lab 9, Desktop close view: the heart's box rose 3.7 levels at frame 1020): the glow falls over a longer way (`glow.reach` 9, was 4, in lengths of a heart that lab 8 made shorter). What the smoke between the threads shows of it stays (`glowFloor`): a flash lights the threads.
    // LAB 11 (Dec 15, 2026, the lead's ruling D1993 item 2, "the hard cut of the dark body against the upper left lobe"; the other way from lab 10). MEASURED by knock-out on lab 10, Desktop close view at the strike: the arc is not
    // a depth cut (with the depth test at always no pixel moved more than 3 levels), the card's `inside` passes over the whole silhouette of the cloud, and with no card inside the cloud the same arc still stands: it is the
    // outline of the glass cloud's own front ball. So the smoke no longer ends before it: the body is wide (`body` 0.9 and 0.7 of the radius, were 0.29 and 0.27; `veil` 0.8, was 0.28), the whole cloud holds smoke as the picture's
    // does, and it is thinner so the glass's rims stand through it (`arms.cover` 0.85, was 0.99) and a little darker (`arms.bright` 0.2, was 0.25: a paler one, 0.4, put the three boxes of D1970 A term 2 at 10 to 26 levels over the picture's). Picked by eye on Desktop close and iPhone.
    // LAB 12 (Dec 15, 2026, D1993 item 2, the bands as rolled smoke): the noise goes round a smaller circle still (`torn`'s second number 0.25, was 0.35: broader bands) and the roll is stronger (`roll` 8, was 5: more gained on a band's lit side, more lost on its far side).
    // LAB 13 (Dec 15, 2026, D1993 item 2, the bands as rolled smoke): the bands stood as thin pale streaks on black where the picture holds broad dark masses with a soft pale side. The noise goes round a wider circle and is drawn out twice as far along the winding (`torn` 0.4 and 0.3, were 0.25 and 0.6: a mass is less drawn out round the heart), more of the body is dark and its dark is less deep (`smoke` 0.4, 0.35, 0.6, were 0.3, 0.45, 0.7), and the gain is on the other side of a band and stronger (`roll` 10 and 5.5, were 8 and 2.36).
    // LAB 14 (Dec 15, 2026, D1993 item 2, the bands as rolled smoke; lab 13 stood as thin pale streaks on a flat dark body, the world's builder's own eye at 1 to 1). The dark smoke now stands in the noise's creases (the dress's text), so `smoke` reads the crease: 0.2 of the masses' light left from 0.4 to 0.95 of it (were 0.4 from 0.35 to 0.6 of the noise); the masses are shorter along the winding and more of them stand round the heart (`torn` 0.6 and 0.5, were 0.4 and 0.3); the roll is read over a wider step and is weaker (`roll` 2, was 10); the body is darker (`arms.bright` 0.14, was 0.2: with the creases alone the box under the heart stood 14 to 26 levels over the picture's). Picked by eye on the Desktop close view at the strike from 16 drawn cells, then MEASURED on the three boxes of D1970 A term 2 at frames 0, 240 and 1020.
    // LAB 15 (Dec 15, 2026, the world's builder's own eye on lab 14 beside the picture: the smoke filled every lobe, where the picture holds a smoke body round the heart and clear glass in the outer lobes). SEEN by knock-out on lab 14, Desktop close view at the strike: the dark body made small alone, or the veil made small alone, still fills the front ball; both small leave the lobes clear. So the dark body is small again (`body` 0.31 and 0.2 of the radius, were 0.9 and 0.7) and the veil with it (`veil` 0.5, was 0.8; at 0.4 and 0.45 the right box of D1970 A term 2 at frame 240 stood under half the picture's spread). The rolled masses of lab 14 stay as they are.
    // LAB 16 (Dec 15, 2026, the same eye on lab 15: the bands were even streaks with little lit and shaded side). The roll is five times stronger (`roll` 2 to 10), the dark creases keep half the light where they kept a fifth (`smoke` first number 0.2 to 0.5), so the roll and not the crease draws a band, and the arms' own light is turned down (`arms.bright` 0.14 to 0.085) so the three boxes hold their level. Numbers only. Lab only.
    // LAB 17 (Dec 15, 2026, the same eye on lab 16: the bands were still thin streaks along the swirl, where the picture holds a few broad masses). The noise is read coarser round the heart and finer along the way out (`torn` second number 0.6 to 0.4, fourth 0.5 to 0.8), so a mass is broad and ends; the dark creases are off (`smoke` first number 1: all the light stays), so the roll alone draws a lit crest and a dark trough; `arms.bright` 0.085 to 0.07 holds the three boxes. Numbers only. Lab only.
    // LAB 18 (Dec 15, 2026, the size line): `smoke` is gone from the threads. From lab 17 its first number was 1, so the dark creases drew nothing; the word and its text in the glass are given back. No pixel moves.
    // LAB 19 (Dec 15, 2026, the same eye on lab 18 beside the picture: the pale bands came in close about the heart, where the picture holds a dark body round the heart and its grey further out). The smoke's own light comes in further from the middle (`ring` 15 and 30 to 30 and 50 of the heart's lengths) and `arms.bright` 0.07 to 0.08 holds the three boxes. Numbers only. Lab only.
    // LAB 20 (Dec 15, 2026, the same eye on lab 19 beside the picture: the picture's body is a filled dark mass to its outline with soft bands lit on one flank all round the heart; ours let the cloud's own balls show through and two sides stood flat). The roll's second number is now the step all round (0.3, the number the shader text held), its gain 10 to 6; `veil` 0.5 to 0.6 and, so the veil stays inside the dark body's reach, the body's ring 0.31 to 0.42 of the radius; `arms.sigmaPerM` 30 to 60, `arms.cover` 0.85 to 0.92, `arms.bright` 0.08 to 0.0775. Lab only.
    veil: 0.6, threads: { sharp: 2, floor: 0.05, glowFloor: 0.03, core: [0.2, 0.9], torn: [5, 0.4, 1.5, 0.8], ring: [30, 50], roll: [6, 0.3], strands: [[2, 3, 0, 1], [2, 2.2, 1.7, 0.7]] } },
  // What a metre of a mass takes of the light, the noise's tile and its depth, the most a mass covers, its brightness,
  // the sun's share and the fill's shares of the zenith's, the horizon's and the sea's light (as ./back.ts names them).
  // The spiral's masses carry no noise: it turns half a turn a loop, and only its two like arms close that. `tint` is
  // what its masses keep of the light by colour, the dark body's all of it; `litPerM`: what a metre of the arms' and
  // the heart's masses takes of the heart's share (`spiral.lit`).
  // The funnel is a round body in the light (Dec 12, 2026): its masses take the sun on their own near face (`billow`)
  // and the side away from the sun, across the sight, loses the sun and the horizon's fill (`shade`), so one side is
  // pale and the other dark, as the picture's is. Flat before: one slate mass. The spiral is wider for its cloud (radius
  // 0.6 of the cloud's height, was 0.45) with its masses' soft radii cut by a quarter, so its arms stay fine.
  // How the two bodies come and go in a change of kind (the dress's `arrival`): evenly over the whole card (`plain`:
  // a card has one turn to the eye all over), by the stage's own shares, with no gathered vapour of their own before
  // them (`cover` 0: the cloud's own vapour is the vapour's builder's). With none named they stood whole and dark from
  // the first frame that carried them (MEASURED by the vapour's builder, Dec 12, 2026: Blizzard to Tornado, nothing at
  // share 0.500, whole at 0.504).
  arrival: { plain: true, cover: 0 },
  // LAB (Dec 14, 2026, the lead's orders D1567 and D1799): the page's `lightning.glow` (MOTION 3.19: purple, inside the spiral, 3 a schedule). The flash's light was entered in light()
  // and nothing of the spiral read it: MEASURED on main f21aa1e8, Desktop, beat 17 (frame 1020), the same frame with the flash and without, the cloud's box rose 0.18 in 100 at
  // 5:00 PM and 1.99 in 100 at 11 PM. `share`: what the spiral's lit masses (its arms and its heart) show of light()'s nearby lights, in the lights' own colour, over the tint;
  // `reach`: the length over which that falls to its half from the heart, in the heart's own lengths (`spiral.lit`'s fourth; at 1 it stood only where the heart's share does, a
  // small pinwheel, the lead's ruling D1799: not passed); `take`: how many times a metre of the lit masses takes of it (at 1 the arms stood as beads, a mass at a time);
  // `night`: the share at deep night, where the flash's light is shown whole; at another hour it is this over what the hour's exposure leaves shown of the flash's fitted light
  // (the flash is fit at deep night and given at most 4 times by day), and never more than `share`, the day's. By two sun heights instead (dusk between 6 and 1 degrees under
  // the horizon) the close view at 9 PM stood over the limit: MEASURED +16.50 in 100. The dark body takes none.
  // The limit is law M10's: no stroke raises the frame's mean brightness by more than 10 in 100, read on the strike's frames over the frame before.
  // `fall`: the power of that shown part. MEASURED on the close view at frame 1020, Desktop: one share raised the frame 7.18 in 100 at 9 PM and 1.00 at 5 PM, and the
  // share 12 raised 5 PM 7.41; at the power 1 the day stood at about a third of that (2.96).
  // `most` (LAB, D1823 item 2, the violet's hold): the most the lit masses show, as a level of the page after the hour's exposure (the draw gives it over the exposure); by colour, so the heart stays violet and does not go pale. Picked by eye with the form above.
  glow: { share: 12, night: 1, fall: 2, reach: 9, take: 8 },
  // The funnel's card does not bend the sight (the dress's `ior` 1): by the glass's own index its flat face bent the
  // picture behind it more toward its sides, and in the close view its outline stood as a box on the sea (MEASURED
  // Dec 12, 2026: steps of 4 levels at its two upright edges, Desktop, frame 130).
  cardIor: 1,
  // LAB 6 (Dec 14, 2026, the lead's ruling D1874 (d): "the glass a thin dark outline where the picture has thick clear glass with a bright rim"): the most a wall of this kind's glass is thick, metres (GLASS.wallM for every other kind, 0.0145; the draw glides between the two in a change of kind).
  // With it the cloud's wall is its share of the radius (GLASS.wallShare) nearly everywhere. Picked by eye (0.0145, 0.06, 0.07 and 0.1 drawn).
  // LAB 7 (Dec 14, 2026, the lead's ruling D1936 item 2): 0.05 (was 0.07), and the wall's lines this kind's own (`wall`, shares of the wall as GLASS.lineWall, lineFirst and lineSecond are: the band a thin
  // line at the inner wall, the first line thin at the outline, the second thin behind the wall; no carved lines between). At 0.07 with the layout's lines every line stood 4.8 times as wide, a pale band.
  wallM: 0.05,
  wall: { band: [0.8, 0.85, 0.92, 0.99], first: [0.035, 0.025], second: [1.05, 0.03] },
  // The funnel's air (the milk's own numbers). Dec 12, 2026, the lead's term "a darker body (the picture's is a thick
  // dark grey-green rope, ours a lighter grey-blue)": `grey` is the share of the body's light taken to its own
  // luminance before the tint (the sky's blue fill made a blue column at 20:30), `tint` the rope's green-grey, and
  // bright 0.16 to 0.11, sun 1.5 to 0.7, noise 0.6 to 0.3, cover 0.97 to 0.985 make it darker, less marbled and denser.
  // MEASURED on Now, Desktop, frame 0, head f077b0eb: the body's upper part 37, 45, 43 (the picture's 43, 50, 46; main
  // 08267f0e 53, 65, 76).
  // LAB 10 (Dec 15, 2026, the ruling D1993 item 2: the edge steps toward 68 and 47, iPhone's width toward 0.077 W). The funnel's lit left side stood pale (on iPhone paler than the sea behind it), so the ruler found a short step there and, on iPhone, the dark side alone: `bright` 0.03, was 0.15. MEASURED by trial on the Desktop close view, frame 1020: the left step 53 at 0.15, 57 at 0.1, 66 at 0.06, 77 at 0.04, 84 at 0.03; the sun's share (0.7 to 0.3) moved it by 0 to 1.
  air: { sigmaPerM: 1000, tileM: 0.02, noise: 0.3, cover: 0.985, bright: 0.03, sun: 0.7, fill: [0.5, 3, 0], thinBright: 0, billow: 3, shade: 3, grey: 0.85, tint: [0.82, 1, 0.9] },
  arms: { sigmaPerM: 60, tileM: 0.03, noise: 0, cover: 0.92, bright: 0.0775, sun: 0.1, sunEven: 1, fill: [1.5, 1.5, 0], thinBright: 0, tint: [0.9, 1, 0.72], litPerM: 30 },
} as const;

/**
 * A card of clear glass `wideM` by `highM` that faces the camera, about its middle: the masses of a dress are seen
 * through it, and it shows nothing of its own (the sight goes straight through a face that looks at the eye). It is
 * one piece, so a draw may turn the masses and leave the card facing the eye. Its dress writes no depth (`noDepth`).
 */
export function card(wideM: number, highM: number): GlassMesh {
  const w = wideM / 2, h = highM / 2;
  return { positions: new Float32Array([-w, -h, 0, w, -h, 0, w, h, 0, -w, h, 0]), normals: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]), indices: new Uint16Array([0, 1, 2, 0, 2, 3]), radius: 0.001, piece: new Float32Array(4) };
}

const shares = (n: number): number[] => Array.from({ length: n }, (_, k) => k / (n - 1));

/** How the funnel is dressed in a box `widthM` wide and `heightM` high: masses that wind round its axis from the water to the cloud, narrow at the waist. */
export function funnelDress(widthM: number, heightM: number): GlassDressOptions {
  const f = TORNADO.funnel;
  return { name: 'funnel', body: 'solid', grade: 'full', rim: 0, blur: 0, reachM: 0, absorbPerM: [0, 0, 0], noDepth: true, ior: TORNADO.cardIor, arrival: TORNADO.arrival, milk: { lobes: shares(f.masses).map((t) => {
    const up = t > f.waistAt, s = up ? (t - f.waistAt) / (1 - f.waistAt) : (f.waistAt - t) / f.waistAt, r = widthM * (f.waist + ((up ? f.top : f.foot) - f.waist) * s * s), a = 2 * Math.PI * f.wind * t;
    return [r * f.off * Math.cos(a), heightM * (t * (1 + f.rise) - 0.5), r * f.off * Math.sin(a), r * f.soft] as const;
  }), ...TORNADO.air, streak: [f.streak[0], widthM * f.streak[1], f.streak[2], 2 * Math.PI * f.streak[3] / heightM] } };
}

interface SpiralForm { radius: number; body: readonly [number, number, number]; heart: readonly [number, number, number]; lit: readonly [number, number, number, number]; veil: number; threads: { sharp: number; floor: number; glowFloor: number; core: readonly [number, number]; torn: readonly [number, number, number, number]; ring: readonly [number, number]; roll: readonly [number, number]; strands: readonly (readonly [number, number, number, number])[] } }

/** How the spiral is dressed for a cloud `heightM` high: the dark body's masses first (one at the middle and a ring about it; they only cover), then the heart's, then one wide soft mass at the middle (`veil`) that carries the threads, which wind out from the middle clockwise as the eye sees it (the picture's winding). */
export function spiralDress(heightM: number): GlassDressOptions {
  const s: SpiralForm = TORNADO.spiral, R = s.radius * heightM, air = TORNADO.arms;
  return { name: 'tornado-spiral', body: 'solid', grade: 'full', rim: 0, blur: 0, reachM: 0, absorbPerM: [0, 0, 0], noDepth: true, inside: true, ior: TORNADO.cardIor, arrival: TORNADO.arrival, milk: { lobes: [[0, 0, 0, R * s.body[2]] as const, ...shares(s.body[0]).map((_, k) => [R * s.body[1] * Math.cos(k * 2 * Math.PI / s.body[0]), R * s.body[1] * Math.sin(k * 2 * Math.PI / s.body[0]), 0, R * s.body[2]] as const), ...shares(s.heart[0]).map((t) => [0, 0, 0, R * (s.heart[1] + (s.heart[2] - s.heart[1]) * t)] as const), [0, 0, 0, R * s.veil] as const], ...air, heart: [s.lit[0], s.lit[1], s.lit[2], s.lit[3] * heightM], unlit: s.body[0] + 1, glow: true, threads: s.threads } };
}
