// The vapour inside the glass: its named numbers (kit/03-METHOD.md, part 2). This folder is the vapour's builder's.
// Source of every look number: approved Desktop 01 Now at full size (2816x1584; the cloud is x 898 to 1790, y 244 to 788).
// Seen there: ONE mass like stirred smoke, low and centre in the body, clear glass above and round it; rolls 100 to
// 200 px across (0.07 to 0.13 m) with threads down to 3 px (2 mm); warm cream on the sun's side, blue-grey away from it.

// A KIND'S ROW (the lead's order of 6:24 AM and 2:54 PM, Dec 6: settings by kind, uniforms, one program). The four
// first numbers every kind sets. The rest a kind sets only where its cloud differs: left out, the number is VAPOUR's
// own (`kindSet` fills it), so `rainbow` draws by the same numbers as before. Each is a uniform of the one program
// (../glass/vapour.ts: uVKind, uVGain, uVShade, uVFill, uVLit), set once a frame from the kind's name by a table
// read, and the model (./model.ts) reads the same row.
export type VapourKind = {
  dense: number; darkBase: number; fill: number; bright: number;
  /** The sun on the body, its floor in the shade, and the sky's gain (VAPOUR.sunGain, sunFloor, skyGain). */
  sunGain?: number; sunFloor?: number; skyGain?: number;
  /** The share of the sky's light left in the deepest shade (VAPOUR.skyShade). */
  skyShade?: number;
  /** The fill's three shares (VAPOUR.zenithShare, horizonShare, seaShare). */
  zenithShare?: number; horizonShare?: number; seaShare?: number;
  /** How deep the six steps' shade counts (VAPOUR.shadeDepth), and the light's turn toward the eye (VAPOUR.lightFront). */
  shadeDepth?: number; lightFront?: number;
  /** The share the vapour takes of light()'s nearby lights, read along the ray (a flash inside the cloud: the storm's
   *  burst). 0 or left out: none, and nothing is read. No lamp of the vapour's own: what light() does not hold is not lit. */
  near?: number;
  /** The slope's shade on this kind's body (VAPOUR.slopeShade). 0: the mounds have no side of their own. */
  slope?: number;
  /** The share this kind keeps of the right lobe's even haze (VAPOUR.formHaze's share times this). Left out: all of it. */
  haze?: number;
  /** The share by which this kind's gaps, threads and creases even out to their means all through (a soft mist, no curls). Left out: none. */
  milk?: number;
  /** The share of a step by which this kind's rays are offset at their start, on top of VAPOUR.jitterShare (0 for the thin threaded kinds, where the offset shows as dots). A dense even body shows its steps as ruled rings round every lobe: this turns them to a fine grain. Left out: none. */
  grain?: number;
  /** The share by which this kind's body thins away toward the lobe the sun stands behind (VAPOUR.clearWay), so the sun's disc and glow read through clear glass there. Left out: none. */
  clear?: number;
  /** The share of the sky's own light behind it (the frame's soft panorama, on the eye's line at the horizon and higher) under which this kind's fill does not stand: a body in a lit air is no darker than the air (Fog by night). Left out: none. */
  air?: number;
};
export type VapourKindSet = Required<VapourKind>;

/**
 * A bank's masses, reckoned: eight in a row across, `s` apart about `x`; the middle of the row at the height `y` and of
 * the radius `r`; each place to the right larger by the share `t` of `r` and lower by `w` (so a row may thicken and
 * sink to one side, as the fog's does). The first and the last are of next to no size (a thousandth): a travelling
 * row's masses step from place to place (./body.ts, THE STEPPING MASSES), one is born at the first place and one dies
 * at the last, and the two bound the row's whole reach. Shares, as `masses` below.
 */
const bank = (s: number, y: number, r: number, x = 0, t = 0, w = 0) => Array.from({ length: 8 }, (_, i) => [x + (i - 3.5) * s, y - w * (i - 3.5), 0, r * (1 + t * (i - 3.5)) * (i % 7 ? 1 : 1e-3)] as const);

/**
 * A row of heaps standing on the floor of the box: the bank's eight places, each of its own radius (a share of the
 * box's height) with its foot on the box's floor, so the row's top is uneven and, travelling, its heights go by.
 */
const heaps = (r: readonly number[]) => bank(0.275, 0, 1).map(([x, , z, e], i) => [x, 2 * r[i] - 1, z, r[i] * e] as const);
/** The fog's bank: the reckoned row, each place then higher or lower and larger or smaller by turns, so its top and foot billow (Dec 11, 2026, 9:51 PM MT). */
const BANK_FOG = bank(0.275, 0.4, 0.46, -0.03, 0.1, 0.055).map(([x, y, z, r], i) => [x, y + [0, 0.08, -0.12, 0.12, -0.1, 0.1, -0.1, 0][i]!, z, r * [1, 0.85, 1.1, 0.75, 1.1, 0.8, 1, 1][i]!] as const);
/** Cold's row of heaps: tall and low by turns, so the smoke stands in tufts over one low band (Dec 11, 2026, 9:34 PM MT). */
const HEAPS_COLD = heaps([0.5, 0.3, 0.46, 0.26, 0.5, 0.28, 0.38, 0.5]);
/** Hot's row of heaps: two tall ones side by side, then low and tall by turns, so some plumes join into a wide patch and some stand thin; the places stay evenly apart, so the masses step (Dec 11, 2026, 11:03 PM MT). */
const HEAPS_HOT = heaps([0.5, 0.5, 0.36, 0.5, 0.46, 0.34, 0.5, 0.5]);

export const VAPOUR = {
  /**
   * THE KEPT BODY'S TONE (lab, the lead's D1697 item 2 and D1757, Dec 14, 2026). A free body that forms in a kept body's place (parts.ts,
   * THE KEPT SHARE, THE RISE) is dimmed to its row's `keptTone` (a share of its own answer, light and shade kept; it was a flat tone till the lead's D1834) and let go
   * to its own answer as it rises, so the two read as ONE vapour that starts slate and pales (SEEN on iPhone Fog, Now to Places: a dark slate sculpture, an empty
   * jar for 15 frames, then a white puff). `lift`: the power on what the kept body has lost; 1, a straight line. FITTED on iPhone Fog 1 PM
   * every second frame, the brightest tenth of the body's box, of 255, most between two frames two apart: 2.2 0.171 (slate to frame 232,
   * pale in 4 frames), 1.5 0.144, 1 0.131; every frame at 1: 0.065 (the lead's term is 0.10). A tone by a power of the share over the
   * text's light (the form before) brought the lit heads up white frames before the rest: streaks. `rise`: the power on the stage's rise.
   * THE RISE'S ROOT AND THE PALING (lab, the lead's D1757 item 2, Dec 14, 2026, 10:55 AM MT): the march's answer carries the vapour's
   * share squared, so at `rise` 1 the body's light came up by the square of the stage's rise and was not seen before three quarters of
   * it; 0.5: by the rise itself. `pale`: the power on the rise the kept tone is let go by (./parts.ts, bodyToneOf); 1: evenly, the tone
   * and the light together, so at each frame the body is as pale as it is risen.
   * THE KEPT BODY PALES (lab, the lead's D1757 item 2, Dec 14, 2026, 11:52 AM MT). With the kept body's fall begun with the rise (the
   * land's number, frame 200) the kept body stood slate, blocky and barred over a heap that had paled behind it: TWO tones (SEEN, iPad
   * Fog 1 PM, frames 214 to 222), and on an iPhone, slate on the slate sea, the jar read thin to frame 217. `as`: by the frame's kind,
   * the row of the body that forms in a kept body's place; the kept body (WorldArrival's `kept`) goes from its own row to that one by
   * the share of its cover it has lost to the power `asBy` (./index.ts, updateVapourUniforms): its own light and shade, no flat tone,
   * no text of its own. A kind with no word here keeps its row to the bit. TRIED on iPad frames 210, 216, 220, 221, 227 and iPhone 212,
   * 213 (SEEN): asBy 1 the kept body white inside a slate heap; 2 near one tone to frame 216, paler than the heap after; 3 one tone on
   * iPad, thin on iPhone; 2.5 with `lift` and `pale` 1.5 (at 2 the heap stayed slate under a paled kept body and the brightest tenth
   * moved 0.040 a frame into frame 233, MEASURED; at 1 the heap paled before the kept body).
   * WRONG STILL: the kept body's form (a tower on a flat base) is not the heap's; it reads inside the heap to about frame 228.
   * THE KEPT BODY SINKS (lab, the lead's order of 12:36 PM MT, Dec 14, 2026, item 1: three hard dark lumps on iPad at frames 200 to 213,
   * an iPhone's jar near empty at 200 to 209). The lumps keep their edge whatever row or tone the kept body is given (TRIED and SEEN on
   * iPad frame 208: a thin row of its own at dense 0.5, 1, 2; `asBy` 0.5 to 1.5; its vapour thinned by the power 1 to 6 of its cover).
   * What mends it is the body that forms round them: `full`, the share of the stage's rise by which the forming body has its whole share
   * (./parts.ts, bodyArrivalOf: the rise over `full`, held at 1, to the power `rise`), so the heap stands at the kept tone round the
   * lumps within 7 frames and they sink into it; `soft`, the power on the kept body's cover its vapour is thinned by (./index.ts,
   * glassVapourArrival), so it is thin under the heap by frame 208. With them `rise` 0.3 where 0.5 stood, `asBy` 3 where 2.5.
   * SEEN, Fog 1 PM: iPad one slate heap from frame 208, paling from 218; iPhone the heap reads from frame 207 where 210 stood.
   * (Since 2:45 PM MT the forming is by size and not by thinning, and `full` 0.09, `rise` 0.5: THE PUFF COMES IN WHOLE AND SWELLS below.)
   * A kept body's cover is the stage's and the pipeline's: a faster fall handed to the march's own cover changed only its row (the
   * lumps came up white inside the heap, frames 207 to 228, SEEN), so it is not done here.
   * NO FLAT CARD, NO PLAIN WHITE BALL (lab, the lead's D1834, Dec 14, 2026, 1:55 PM MT: "a flat dark slate cloud shape", "a flat mid-grey
   * card with a streaky lower edge", "a plain white cotton puff"). Two causes, both SEEN on iPad Fog 1 PM: the puff's own light stood
   * over 1 on its whole top (its row's `bright` 0.75), one flat white; and the kept tone was a flat tone laid over the cover, the answer
   * first held under 1. Now the tone is a DIMMING of the body's own answer (the row's `keptTone` is the share; ../glass/vapour.ts), by
   * the rise alone (./parts.ts, bodyToneOf; `pale` 2.2, about the frame's own curve, so the body pales evenly to the eye), and the row's
   * `bright` is 0.45: a shaded heap from its first frame to rest. The stage's faster fall (the land's, the kept cover 0 by frame 214)
   * came with it, so `soft` is 2 where 8 stood. LIT FROM ITS FIRST FRAME (lab, the lead's D1854, Dec 14, 2026, 3:30 PM MT): held at
   * 0.08 of its own light by the power 2.2 the heap was still 0.92 of the way to slate at frame 214, dense and unlit, a husk (the lead's
   * eye; MEASURED on iPad Fog 1 PM, its px as a share of the sky patch beside the jar: mean 0.56, 0.52, 0.56 at frames 204, 208, 212,
   * the darkest tenth 0.33, 0.28, 0.29). Now `keptTone` 0.25 and `pale` 1: a lit grey vapour with its own shade from the first frame,
   * paling straight with the rise (SEEN at frame 206 on both sizes, six rows in one sitting: 0.4 and 0.6 stood near white at once).
   * THE STORM'S BODY OUT OF ITS GLASS (lab, the lead's order of 12:36 PM, item 3, Dec 14, 2026, 4:35 PM MT). `goes`: the row a kind's
   * body goes to as its glass goes, by `looseBy` (./index.ts). The Thunderstorm's own row is fitted to be seen through its dark glass
   * (bright 1.5): carried to its jar with no glass it stood a WHITE flat ragged card from frame 150 to 204 and then a slate storm
   * cloud (SEEN, iPad and iPhone Thunderstorm 1 PM, Now to Places, the joint head b830b3b5). With the jar's row it is one slate body
   * all the way (SEEN, iPad, 14 frames 150 to 212).
   * THE KEPT BODY IS LIT AS ITS GLASS GOES (lab, D1854: "look at its light at glass share 0 as well as its density", 3:45 PM MT). `lit`:
   * the kept kind's `bright` grows by this share of itself as its glass goes, with the loosening and by the same power (./index.ts): at
   * frame 200 the loosened Fog body stood as dark unlit lumps over the lit heap. SEEN on iPad Fog 1 PM at frames 200 and 202, seven rows
   * in one sitting: 1.5 still dark, 3 a grey vapour with its shade, 6 pale with dark streaks in it. `soft` 2 to 5 with it: at 2 the
   * kept body stood dark before the heap to frame 204; at 5 the heap shows through it at frame 202. The dark strands at the heap's foot were the puff's own shade under the flat tone, not
   * the kept body (SEEN with the faster fall in: they stayed).
   * 3 to 8, and the puff's `keptTone` 0.25 to 0.4 with it (lab, the lead's order of 12:36 PM, item 4, 5:44 PM MT): on Desktop, where the
   * body is seen against the sky and not the sea, the kept body at 3 stood dark ragged wisps at frames 200 to 203 (MEASURED, Desktop Fog
   * 1 PM, frame 200, the body's px against the sky patch, mean and darkest tenth: 3 0.78 and 0.61, 6 0.84 and 0.73, 10 0.99 and 0.84;
   * frame 203 with the tone: 3 and 0.25 0.78 and 0.60, 8 and 0.4 0.99 and 0.74, 10 and 0.5 1.06 and 0.79). SEEN at 8: a small pale
   * cloud with a grey foot on Desktop, iPad and iPhone; the dark creases in it stand (the sculpture's own).
   * THE KEPT BODY BY NIGHT (lab, the lead's order of 12:36 PM, item 2, 6:17 PM MT). `night`: the share of itself the kept kind's
   * light grows by with the sun well under the horizon, by the same share of its glass gone as `lit` (./index.ts hands it as uVNight;
   * ../glass/vapour.ts reads the sun's height from the frame's own light, since the glass's night share is not handed to the vapour's
   * draw). `nightDeg`: the sun heights, in degrees, it runs between: all of it at and under the first, none at and over the second, so
   * the day is to the bit. At 10 PM the kept Fog body stood BLACK ragged wisps on the navy air at frames 200 to 202 on both sizes
   * (SEEN on 50cc1e44; MEASURED, iPad frame 200, the body's px against the sky patch beside the jar, mean and darkest tenth: none 0.90
   * and 0.34, 4 1.96 and 1.32, 8 2.41 and 1.36, 16 2.97 and 1.41, 32 3.59 and 1.47; the puff at frame 204 stood 1.89 and 1.28). 4:
   * the body stands about as light as the puff it becomes, so the one vapour starts at its tone and pales.
   * THE KEPT BODY STANDS SMOOTH (lab, the lead's word of 6:46 PM MT on cab29d1c: "a ragged tuft at frames 200 to 202"). `smooth`: the
   * share of its folds' shade and of its creases the kept body loses as its glass goes, by the same share as `lit` (./index.ts hands it
   * as uVSmooth; ../glass/vapour.ts takes it from the fold and the crease read at each step). SEEN in one sitting, iPad Fog 1 PM, frame
   * 201, five rows: at 0 a small tuft with dark slanted strokes, at 0.5 the strokes fainter, at 1 a pale fuller mound with faint
   * strokes. No number of the Fog row mends the form (fill 2 and 3.5, no grain, no haze, milk 1 tried in two sittings: the same tuft).
   * THE MOUND (lab, 8:07 PM MT, the same word): by the same share the kept body also loses its curls, its heads and bumps, the right
   * lobe's haze (the small body beside it), the carrying of its edge by the flow and the slope shade (the slanted strokes were that
   * shade), and its round bodies join `join` times wider (formJoin times 1 + join). SEEN in four sittings, iPad Fog 1 PM, frame 200:
   * haze out, the small body goes; slope out, the strokes go; heads out, a fuller mound; join 1, one round mound on a foot; join 3, a
   * ball on a foot (too far). In its glass (share 0) every line multiplies by 1.0: to the bit.
   * WRONG STILL: a domed mound taller than the puff's flat wide cloud, with a mottled foot; it is nearer the puff's form, not the same.
   * THE SPOTS IN THE MOUND (lab, 8:45 PM MT): dark spots stood inside the mound at frames 200 to 201, plain at 10 PM. READ by three
   * sittings, iPad Fog 10 PM, frame 200: not holes (denser, loose 0.4, they stand darker), not the grain, the gaps, the clefts or the
   * long shade (each put out alone: the same spots); they are the six steps' shade (put out whole: no spot, and a flat mound with no
   * shade at all). `noSix`: the share of that shade the kept body loses by the same share; at 0.3 the spots stand, at 0.6 they are
   * faint and the far side still shades. WRONG STILL: faint spots.
   * `small` 0.4 to 0.6 with it (one sitting, iPad Fog 1 PM, frame 204, four rows: at 0.4 the puff stood about 70 px wide where the
   * mound it follows stands about 95 px, a dip in size; at 0.6 about 97 px; at 0.7 wider than the mound).
   * THE KEPT BODY LOOSENS (lab, the lead's D1834, Dec 14, 2026, 2:45 PM MT: "at frame 200 a dark hard-edged blocky lump low in the jar").
   * A body of a kind named in `as` stands looser as its glass goes: its row's density less `loose` of itself with no glass left, by
   * `looseBy`, the power on the glass gone (./index.ts, updateVapourUniforms). By the glass alone, so nothing steps on the frame the
   * body is first kept. SEEN, iPad Fog 1 PM, frame 200, the fog row's density tried at 1 and 0.3 of 3.5: soft dark smoke where three
   * hard lumps stood. It is this kind's body on every way its glass clouds over, not in the jar alone.
   * THE PUFF COMES IN WHOLE AND SWELLS (the same ruling: "a flat dark slate cloud shape", "a flat mid-grey card"). A dark body let in by
   * its cover over pale air has no form until it is whole: the air behind it drowns its light and shade (SEEN, iPad frames 201 to 205,
   * thinned and by its answer's share alike; whole at frame 206 it was a shaded heap). So the body that forms is marched whole from its
   * first frames and drawn SMALLER: `full`, the share of the stage's rise by which it is formed (./parts.ts, bodyFormedOf: the rise over
   * `full`, held at 1, to the power `rise`); `small`, its size at none formed, about its masses' own middle, in a line to all of it
   * (./body.ts); `cover`, the share of the forming by which its answer is whole (../glass/vapour.ts, uVArrival.z). SEEN, Fog 1 PM: a
   * small shaded cloud over the kept smoke at frame 202 that swells to its whole size at frame 206, on iPad and iPhone.
   * WRONG STILL: on an iPhone the kept smoke is slate on the slate sea and reads faintly at frames 200 and 201.
   * `full` 0.09 to 0.3 (lab, the lead's word of 6:46 PM MT on cab29d1c: "a swell to frame 206"): at 0.09 the puff was whole in six
   * frames. At 0.3 it is whole near frame 214, where the kept body's cover ends (the land's numbers), so the one falls as the other
   * swells. SEEN in one sitting, iPad Fog 1 PM, frames 203 and 208, five rows: 0.3 with `rise` 0.5 a small soft cloud at 203 and about
   * four fifths of its size at 208; with `rise` 0.75 or 1 (and 0.2) the jar read near empty at frame 203.
   * THE KEPT BODY STANDS LOW AND TAKES THE PUFF'S WHITE LIGHT (lab, Dec 14, 2026, after the lead's D1896; SEEN in the 10 PM clip on
   * 85030696: on an iPhone at frames 202 to 204 a knob of the kept mound stood above the puff, two forms at once, and on an iPad at
   * frames 203 and 204 a blue grey patch of the mound showed inside the white puff). `squat`: by the share of its glass gone the kept
   * body's masses are read this much nearer in height (../glass/vapour.ts, vForm), so it is a low loaf and no dome taller than the puff
   * that forms in it; 0.4 left a hump over the puff. `soft` 5 to 9: it thins sooner under the puff. `small` 0.6 to 0.7: the puff starts
   * as wide as the low loaf. `white`: with the sun low the kept body takes the white light of the row it goes over to (its share of
   * the zenith's tint and its two sun heights), by the share of its glass gone times the second figure, at the first figure times its
   * own light's strength (./index.ts), so mound and puff are one tint through the swap. MEASURED, iPad Fog 10 PM, the body's middle
   * (60x30 at 95, 470): frame 200 75, 80, 90 before and 70, 73, 79 with it; frame 203 80, 84, 92 before and 81, 84, 89 with it.
   * By day none of it but the form: the white light's share is 0 over its upper sun height.
   */
  kept: { lift: 1.5, rise: 0.5, full: 0.3, pale: 1, as: { fog: 'jar-puff' }, goes: { thunderstorm: 'jar-thunder' }, asBy: 3, soft: 9, loose: 0.7, looseBy: 1, lit: 8, night: 4, nightDeg: [-12, 0], smooth: 1, join: 1, noSix: 0.6, squat: 0.8, small: 0.7, cover: 0.3, white: [1.3, 1] },
  // THE JARS' SHARE (./index.ts, jarredOn): the part a jar is drawn by, and the name of the sculpture Fog's bank and layers leave with.
  jarred: { jar: 'domes', seat: 'now.sculpture' },
  // shrink (ruling D182, ONE BODY): the balls the vapour is bounded by, as a share of the lobes'. 0.76 stood for a wall
  // of 0.2 of the radius; the glass's wall is 0.010 m, a tenth of a lobe, so at 0.76 each ball's vapour stood alone in
  // its lobe with a gap at every wall (MEASURED: the vapour alone, no glass, was separate round clumps). At 0.9 the
  // balls are the hollow's own and their union is one body through the lobes.
  // ITS PRICE (MEASURED in piece 14 on main `acc4b73`, lab/glass/pass-times.mjs 1408x768, the big cloud's row, the
  // capture path): 1,816 and 1,837 ms at 0.9 against 1,394 ms with this number alone back at 0.76: every ray's stretch
  // inside the larger balls is longer. What the eye has for it: one body, no gap at a wall.
  shrink: 0.9,
  steps: { desktop: 48, ipad: 32, iphone: 20, capture: 96 }, // METHOD part 2
  lightSteps: 6, // same
  // HALF SIZE (METHOD part 2 and 16: iPad and iPhone march at half size, enlarged with care for edges). halfSize: the
  // share of the frame's size the march is drawn at; liftDepthM: in the enlarging, a half-size pixel whose start on
  // the inner wall lies this much nearer or farther than the full-size pixel's own counts e times less.
  // Desktop marches at half size too from piece 12 (ruling D168; the world's route with VAPOUR_HALF): the short steps
  // through the veil that take the single dots off the wisps are paid by it. A capture stays at full size.
  halfSize: { desktop: 0.5, ipad: 0.5, iphone: 0.5, capture: 1 }, liftDepthM: 0.01,
  // THE MARCH'S COST. boundPad: the lobes' balls are taken this many smooth-join widths larger when the ray's stretch
  // inside them is found (the join bulges past the balls). lightHoldM: 0.03 finds the shade toward the light at every
  // step (METHOD part 2); above 0 the six steps are taken once and held for this length of the ray. stopLight: the
  // march stops when less than this share of the light comes through, and the cover is counted from it: a body the
  // march stopped in lets nothing through (order of 5:14 AM, Dec 6: no rain and no bow inside the hollow).
  boundPad: 1, lightHoldM: 0.0, stopLight: 0.07,
  // filmHullSteps (fault 289, the ladder under the dome; cell L1c, the lead's leave of 6:41 and ruling of 6:49 AM MT,
  // Dec 9, 2026): on a film frame (VAPOUR_BACK, the glass's full-size march alone) the march's steps are counted from
  // the ray's way in to the body's own smooth hull, found from the ball's way in by this many steps of the hull's own
  // distance. MEASURED, Desktop Now frame 0, teeth under the dome: 1,688 at 0 (the steps counted from the glass), 1,168
  // at 6, 1,180 at 16: more steps are not better. The ladder is fainter, not ended. No live page reads it.
  filmHullSteps: 6,
  // lightBodyFrom, lightBodyTo, lightOneAtM, lightOneLenM (ruling of 7:24 AM, Dec 6: the line for the cost). The
  // light by the sample's own density: from lightBodyTo up the six steps toward the light; under lightBodyFrom one
  // long step, a single read lightOneAtM toward the light that counts for lightOneLenM of the way; between the two a
  // blend, and neither is read where its share is nothing. lightBodyTo 0: the six steps everywhere, the lines not
  // written.
  lightBodyFrom: 0.03, lightBodyTo: 0.07, lightOneAtM: 0.05, lightOneLenM: 0.06,
  // shadeNear, shadeNearAt (ruling 4 of 6:24 AM and of 7:24 AM, Dec 6): two of the six steps, from the step
  // shadeNearAt on (0: the reads 1 cm and 4.5 cm toward the light, a thread's own size; 1: 4.5 cm and 10 cm, a
  // head's), count for shadeNear more, so a body is lit on the side toward the light and shaded on the side away
  // from it: shade inside the mass, by where the light lies. shadeNear 0: the six steps as they stood. Read only
  // where the six steps are (lightBodyTo over 0).
  shadeNear: 1.0, shadeNearAt: 0,
  // windShade (ruling 2 of 7:24 AM, Dec 6: the dots' mend is in the field): the share of the curls' winding that the
  // light's own read of the body takes. 1: wound as the body is. 0: the light reads the body before it is wound.
  // MEASURED by stills with the march's offset off (8:08 AM, Dec 6): at 1 fine parallel rings stand round the eyes,
  // at 0 they are gone. It does NOT end the dots: those are the offset on the long step (see jitterShare).
  windShade: 0.0,
  // longStepM, thinRamp, thickRamp: outside the hollow, and where the CARRIED body's share (after its ramp) is under
  // thinRamp in both phases, a step is longStepM long where the steps are shorter than that, and counts for that
  // length: 3 steps of capture's 96, 1.5 of desktop's 48, iPad's own step. From thinRamp up to thickRamp the step
  // shortens evenly to the march's own (ruling D136 item 4: the veils and the thin right are smooth, by veilEven and
  // veilSoft, so they need no short steps; the thick body, where the threads are, keeps every step).
  // NOT ON A FILM FRAME: where the frame's count is the capture's, the glass's full-size march takes no long step at
  // all (the stair's cure, ../glass/vapour.ts; the lead's ruling of 3:31 AM MT, Dec 9, 2026). Live pages keep it.
  longStepM: 0.0105, thinRamp: 0.3, thickRamp: 0.7,
  // thinRampHalf, thickRampHalf: the same two where the march is drawn at half size (the drawer of the small target
  // defines VAPOUR_HALF in the text): the long step ends as soon as there is any body, so the veil is marched in
  // short steps and the wisps' edges lose their dither. Paid for by the half size. At full size nothing reads them.
  thinRampHalf: 0.03, thickRampHalf: 0.031,
  levelSteps: { high: 1, medium: 0.75, low: 0.5 }, // starting numbers
  // METHOD part 2; the share is a starting number. phaseTop (Dec 11): the most the phase rule gives toward the sun (the
  // forward lobe's top, 3.18 at the glass's left rim on Desktop Now where the sun stands behind it): over it the lit body
  // at the rim was written white; 2.4 is the rule's own value about 0.3 of the half width in from that rim (reckoned).
  hgForward: 0.8, hgBack: -0.3, hgForwardShare: 0.75, phaseTop: 2.4,
  marchLenM: 0.34, sigmaPerM: 800, // starting numbers: the march's length from the inner wall, and how much light a metre of full vapour takes
  tileM: 0.12, // one tile of the fine read; 64 cells of 1.9 mm, the picture's finest thread

  // THE MASS (static: it holds its place and shape through the loop; only its inside turns, MOTION 2.4).
  // massMid and massHalf make the sculpture's own box the unit cube: x and z in half widths, y in half heights, 0 at
  // the box's middle. The mass rests on the body's floor and stands up to a level, higher on the left (levelSlope a
  // unit of x), with a billowed top (levelBump, from one still low read) fading over levelBand either side; it is
  // thinner on the right (rightShare from rightFrom to rightTo), and thin veils (veil) climb above it to veilTop.
  massMid: [0.0, 0.5, 0.0], massHalf: [0.5, 0.5, 0.5],
  levelMid: 0.75, levelSlope: 0.05, levelBump: 0.4, levelBand: 0.25,
  rightShare: 0.5, rightFrom: 0.0, rightTo: 0.4,
  // THE RIGHT'S FALL IS THE GLASS'S CLOUD'S OWN (the lead's ruling of 5:49 PM MT, Dec 10): the three numbers above are read by
  // the cloud in its glass alone. A body of the vapour's own drawer (the bank, the hazes, the mist, the tower, the jars)
  // keeps the fall as it stood, [share, from, to], so no body moves when the cloud's right third is thinned.
  rightBody: [1.4, -0.6, 0.3],
  floorMore: 1.2, // the body is this much fuller at the floor than at its level: densest low
  bodyMax: 0.6, // the body's fullest share: under 1, so the carried reads cut rolls and hollows all through it, not only at its edge
  veil: 0.285, veilTop: 0.95,
  wallSoftM: 0.02, // the vapour fades over this depth toward the hollow's wall: it never shows a hard edge (MOTION 2.4)
  // THE ARRIVAL (kit/spec/MOTION.md, 9.1: form, "vapour gathers out of the air into the object's outline", then "the
  // glass clears from its core outward"; unform, "the glass clouds over into vapour", then "the vapour thins away").
  // The drawer hands the object's arrival to updateVapourUniforms; at rest (none, or all 1) nothing here is read.
  // formSoftM: with the glass gone the fade toward the wall is this much deeper, metres, so the free mass has no cut
  // edge. formRimM: and it starts this far inside the wall. formEven: the share by which the gaps, the threads and the
  // creases even out as the glass goes (the glass clouds over), each to its own mean: formGap the eaten share,
  // formMilk the fine read's share, formCrease the creases' share. formThinM: as the vapour thins away its fade toward
  // the wall deepens by this many metres more, and its density falls with what is left of it.
  // formDim: the share of its light the milk loses with the glass gone, and formLoose the share of its density: free
  // of its wall the mass stands looser and the sky shows through it, so it is no lamp against the sky (FITTED on the
  // keeper's measure of tests/motion-world-reads.mjs with a probe of the shell gone: see the report of this piece).
  formSoftM: 0.07, formRimM: 0.0, formEven: 1.0, formMilk: 0.19, formGap: 0.5, formCrease: 0.25, formThinM: 0.06, formDim: 0.4, formLoose: 0.55,

  // THE DENSITY (the Perlin-Worley way: a low body, eaten by finer reads). The body AND what eats it are read at the
  // place the flow brought them from, so the mass's own edge rolls and the reads are wound into curled filaments.
  // LOOK i10 (the form, Dec 6): baseScale 0.27 to 0.15. The still read sets the size of the patches: its puffs (the heads, 45 / 22 /
  // 11 mm at 0.27) and its low part (the bumps, 90 / 45 / 22 mm) both stand on it; at 0.15 they are 80 / 40 / 20 and 160 / 80 / 40 mm.
  // Taken alone, the heads' height (formHead 0), the bumps (formBump 0), the winding (windSeconds, curlTurns, windTurns,
  // eddyLargeM), the carried read's size and gaps and the creases each left the patches where they stood.
  baseScale: 0.15, // the still read of the mass's top: one tile is tileM / baseScale = 0.65 m (0.36 m at 0.27). It alone is not carried: the mass holds its place
  depthStretch: 1.5, // the carried read is drawn out this many times along the eye's way: its sheets stand edge on to the eye, so filaments stay sharp and the march does not step over them. 1.5 in piece 9 (2 in piece 8 read as strands; 1 left the march stepping over the sheets)
  carryScale: 0.3, // the carried read: one tile 0.2 m; its puffs (G) 6 to 25 mm, its threads (B) 12 to 50 mm before the winding thins them
  coreKeep: 0.5, // how much of the gaps the body's own fullness holds off (0: the core is opened like the edge; 1: a full core has no gap)
  erodeWisp: 0.5, erodeThread: 0.5, // the shares of the read's two parts: the puffs, and the gaps between the threads
  soft: 0.6, // the body is full from this share up and thins below it as the square: thin veils at its edge
  coarseErode: 0.5, // the six steps toward the light read the still body alone, with this share of the gaps and the fine read at its mean
  eatLow: 0.2, eatHigh: 0.65, // the read's middle band is drawn out to the whole range (0.33 to 0.5 until Dec 7: a narrow band cut the gaps as ribbons with ruled edges, the fur; the wide band leaves soft wide wisps)
  // TAKEN OUT, Dec 7 (bytes back, the lead's word of 5:17 AM MT; each stood at 0 since look i13 and was exactly its
  // other side there, so no pixel moved: the same stills hash by hash). veilSoft: where the body is thin the gaps'
  // band was that much wider at each end, so the veil was cut softly (a hard cut left islands thinner than one step:
  // the stipple). veilEven: where the body is thin the fine read was drawn toward its mean by that share (ruling
  // D130: dots on a wisp's edge). threadLift over threadLow to threadHigh: the share of a fold's shade lifted along
  // the carried read's thin threads.
  // emptyBelow: a place thinner than this is empty air and costs no light steps. The cover counts only what stands
  // above it, so it begins at nothing and not at a jump: near the sun a step's jump of half a hundredth showed as a
  // dot on a wisp's edge (ruling D130).
  emptyBelow: 0.002,
  // veilRight: the share of the body's thinning to the right that the veil takes too (1: thinned as the body is; 0:
  // the veil stands as full on the right as on the left). The upper right's own wisps are the veil's.
  veilRight: 1.0,
  // veilFoot: the veil fades from the body's level or from this height, whichever is higher. On the right the body's
  // level is low, and a veil that faded from there was gone before the upper right, which the picture fills with thin
  // grey-lavender smoke (ruling D130).
  veilFoot: -0.1,
  // THE FILAMENTS (ruling D92: a slow, smooth, THIN body, seen through, with fine bright filaments on it). The body
  // carries a thin haze everywhere and, along the thin lines of a second, finer carried read (the threads, B, at
  // fineScale: one tile 0.27 m, 64 cells of 4.2 mm), filaments filGain times as full. The fine read is drawn out
  // fineStretch times along the eye's way, so its sheets stand edge on and show as lines 2 to 4 px wide (4 in piece 8,
  // which the lead's eye read as fanned brush strokes; ruling D136 item 1). Piece 9: fineScale 0.45 (one tile 0.27 m,
  // cells of 4.2 mm, wider than a march step, so the march no longer steps over them and they need little stretch),
  // fineStretch 2, filGain 0.22 with haze 0.035: soft billows in place of thin parallel lines. The larger
  // carried read opens gaps through all of it (gapDepth). fineMean: the fine read's mean share, as the six steps
  // toward the light count it (MEASURED on the texture: 0.190 for 0.35 to 0.9; 0.104 for 0.5 to 0.9).
  fineScale: 0.3, fineStretch: 2, filLow: 0.35, filHigh: 0.9, haze: 0.065, filGain: 0.6, gapDepth: 1.0, fineMean: 0.19,

  // THE FLOW (MOTION 2.4: a stream that rolls slowly, rising in the middle and sinking along the walls, 10 to 20 mm/s).
  // rolls: each is [middle x, middle y (the sculpture's own box, -1 to 1), radius (in half widths), speed at that
  // radius (m/s; + turns against the clock)]. Each roll turns about its own middle, fastest at its radius and dying
  // outside it: a flow with no divergence. The first two are the large ones: up the middle, down the walls; the
  // rest are the lobes' own eddies. A place is carried back through each roll in turn (each turn is exact; the
  // chain stands for their sum). windSeconds: how long the flow has already wound what it carries when a phase is
  // at its middle (the still winding that makes the curls). Two phases, half a loop apart, each from
  // windSeconds - loopSeconds / 2 to windSeconds + loopSeconds / 2, are blended so the weight is nothing where a
  // phase starts again: the loop closes exactly (law M5, the Stream way). phaseTurns is a WHOLE number of phase
  // rounds a loop; phaseSpread shifts the phase by the still low read, so the whole mass never breathes at once.
  // Both phases read the ONE pattern, so with no flow nothing changes at all; the inside's turn returns each half
  // loop. loopSeconds is the live loop (2 bars of 4 s); the drawer may give its own.
  // THE TWO WIDE ROLLS (the lead's rulings of 7:21 and 7:37 PM MT, Dec 8: taken for the body's MOTION, not as the
  // picture's billows): radius 0.4 of the half width each, turning against each other at 0.0152, with bodyCarry
  // and bumpCarry 0.5 and phaseTurns 2. 0.0152 is the largest speed at which tests/cloud-loop.test.ts prints the
  // field's mean at 19.8 mm/s (its pin is 10 to 20; 0.016 printed 20.5). MEASURED Dec 8, Desktop Now, rainbow,
  // frames 0 to 3, by the tools' rolls.py: seen median 9.6 mm/s, the middle rising 12.0, the walls sinking 2.3 and
  // 3.8 (rows 40 px apart). Before: [-0.45, -0.3, 0.2, 0.016], [0.38, -0.2, 0.2, -0.014], both carries 0.15,
  // phaseTurns 1.
  rolls: [
    [-0.45, -0.3, 0.4, 0.0152], [0.45, -0.2, 0.4, -0.0152],
    [-0.63, -0.44, 0.13, -0.014], [-0.02, -0.35, 0.17, -0.015], [-0.2, 0.15, 0.15, 0.014], [0.3, 0.44, 0.12, 0.012], [-0.8, 0.0, 0.1, 0.012], [0.73, -0.28, 0.12, 0.012],
  ],
  windSeconds: 4.5,
  // THE EDDIES (ruling D115). The place every carried read is taken at is bent by standing eddies at two sizes; the
  // rolls above are the third and largest. eddyLargeM: the bend, in metres, from the still low read's other three
  // parts (one tile 0.36 m). eddySmallM, eddyScale: a second, finer bend from one more read of the same texture (one
  // tile tileM / eddyScale). The carried pattern passes through the bends, so its threads are curled where it goes
  // and the mass's edge is lumped; the bends stand still, so the loop closes as before.
  // eddySmallM 0 (piece 10): the round eddies below took the small bend's read; at 0 the read is not in the text.
  eddyLargeM: 0.045, eddySmallM: 0.0, eddyScale: 0.9,
  // The round eddies (ruling D146), TAKEN OUT on Dec 7 (the ring gone, and the bytes back by the lead's word of
  // 5:17 AM MT): one mid-size read that curled. The place a read is taken at was turned about the middle of its own
  // cell of a lattice curlM 0.05 m wide, by up to curlTurns turns either way at the middle (which way and how far was
  // the one read, taken at the cell's own place), falling to nothing at curlReach 0.38 cells from it; the middle
  // strayed by up to curlStray 0.24 / 2 cells so the lattice did not show. They stand in the history at d005f498.
  // LOOK OF DEC 7 (the lead's order of 4:41 AM MT, rainbow's cloud: wide wisps for the fur, the ring and the curl's
  // eye gone, numbers first), each MEASURED by stills at 1:1 on the close-up and on Desktop Now, frame 240 (4:50 to
  // 5:14 AM MT, tree 34 2712f2bf):
  //   THE RING: curlTurns 1.5 to 0. The small spiral at the body's middle was a round eddy's own turn (gone with
  //     curlTurns 0 alone; there with the eyes out, with the lattice's curls out and with fineScale 0.2). At 0 the
  //     eddies moved no pixel, so their read and lines are out of the text and of the model.
  //   THE EYE: windEyes emptied (the one at -0.18, -0.48 out).
  //   THE FUR: windSeconds 3.5 to 2 (less combing into long fibres), windTurns 0.7 to 0.35, and the gaps' band
  //     eatLow / eatHigh 0.33 / 0.5 to 0.2 / 0.65 (the narrow band cut the gaps as ribbons with ruled edges).
  //   NOT TAKEN: noise.threadPeriods 2, 4, 8 and the gaps from the puffs alone (contour bands, like wood grain);
  //     carryScale 0.18 to 0.24 (wider, and a large hole opens at the foot); creaseDepth 0 to 0.4 (little change).
  bumpCarry: 0.5, // the share of the level's billows (levelBump) taken from the carried read, so the mass's top travels with the body it belongs to (ruling D136 item 5); the rest stands still
  shadeCarry: 1.0, // the share of the body's carrying the shade follows: the six steps toward the light read the body where the flow has brought it (the two phases' weighted mean), so light and shade travel with the body they lie on (ruling D136 item 5)
  bodyCarry: 0.25, // the share of that carrying the body's own edge follows (0: the mass stands still and only its inside turns; 1: the mass is wound whole)
  phaseTurns: 2, phaseSpread: 0.6, loopSeconds: 8,
  // THE GRAIN. Each ray's first step is offset by a fixed pattern of the pixel (a hash with its four neighbours' mean
  // taken away, so it has no low waves and no lines) moved on by jitterTurns WHOLE turns a loop: the same frame gives
  // the same pixels, the loop closes, and no frame's grain is the last one's.
  // blueTile: the side of the blue-noise tile (./noise.ts) the offset is read from where the drawer has joined the
  // vapour's own uniforms; without them the hash stands in.
  // jitterShare: the share of a step by which a ray's first step is offset (about its middle). At 1 the offset is the
  // whole step and shows at 4x as a stipple: MEASURED on the shaded edge's box (lab/vapour/stipple-4x.py, a pixel's
  // luma against its four neighbours' mean) 0.85 with it, 0.64 with none, the picture's 0.67. The reads are taken
  // flat along the ray, so a third of a step still hides the steps. 0.35 to 0.15 (fault 102, order of 4:26 AM, Dec 6):
  // the grain on the lit heads at 2x was this offset, turned every frame. MEASURED on the close-up's box (x 1130 to
  // 1430, y 560 to 760; a pixel's luma against its 3 by 3 mean): 1.570 at 0.35, 0.867 at 0.15, at no cost in the
  // draw; frames 240 and 241 differ by more than 2 on 17.2 % of the box. At 0 the steps show as terraced lines; at
  // 0.15 a few faint soft bands are left by the neck at 4x.
  // 0.15 to 0 (look i8, 8:15 AM, Dec 6; taken as the mend by the lead's ruling of 8:33 AM): the dots on the threads' edges are this offset on the
  // LONG step of the thin part (longStepM, three steps), which a thread's wall is always thinner than. MEASURED on
  // rainbow's close-up, the stipple in the box 1260..1560 x 520..720 (lab/vapour/stipple-4x.py): 2.21 at 0.15, 1.03
  // at 0.05, 0.66 at 0, and 0.72 at 0.15 with no long step (11,610 ms: twice the line); the picture's 0.87. Without
  // the offset the steps are not hidden: where a long step passes a wall it does so alike in neighbouring pixels, and
  // a hairline can stand there. In motion UNKNOWN.
  jitterShare: 0.0,
  jitterSpread: 0.9, jitterTurns: 297, blueTile: 64,

  // THE LIGHT. Only from light(). sunStepM: the first of the six steps toward the sun or moon (they reach 0.38 m, so
  // the side toward the light shades the side away from it). deepLight, deepReach: light scattered many times, as two further terms, each a share of
  // the one before and dying that much slower, so the deep vapour is not black. skyShade: the share of the sky's light
  // left in the deepest shade. sunGain, sunFloor: the sun's share by the phase rule and its floor at any angle.
  // skyGain with zenithShare, horizonShare, seaShare: the fill, the zenith from above and the sea's light from below.
  // lightBend: the share by which the six steps toward the light are turned into the plane that faces the eye. DIFFERS
  // FROM THE PHYSICS, for the picture: the body is thin from front to back, so the true low sun behind it lights it
  // evenly from end to end; the picture's shade lies ALONG the body (cream on the sun's side, blue-grey away from it).
  // The sun's place, colour and the phase rule are untouched; only the path the shade is counted along is turned.
  // lightLevel: the share of that path's rise taken out, so the shade is counted ALONG the body, from the sun's side
  // to the far side, and not up through the low mass's top (where every place found open air a few centimetres up
  // and the whole body stood evenly lit). DIFFERS FROM THE PHYSICS the same way, and for the same picture.
  // lightLevel 0.8 stands for: four fifths of the sun's climb left out of the way the shade is counted, a NAMED
  // DEPARTURE from the physics (ruling D130), so the body is cream at the sun's end and grey-lavender at the far end.
  // lightLevel 0.8 to 0 (trial of 3:03 AM, Dec 6, the lead rules on the picture): the body now stands as heads with
  // gaps, not a slab, so the path may climb as the sun does: each head is shaded brown on its under side.
  lightBend: 0.85, lightLevel: 0.0,
  // THE BODY'S LIGHT BY THREE BOXES (look R4, the lead's ruling of 6:29 AM MT, Dec 7, for every kind): deepLight 0.2
  // to 0.12 and foldShade 1.2 to 1.8 (the lit left down to a dense cream), zenithShare 150 to 170 (the blue those two
  // take away), shadeLenM 1.6 to 0.8 with shadeBow 3 to 8 (the long shade begins sooner and steeper: the slate
  // right), skyBow 0.45 to 0.55 (blue and green out of the middle). The close-up's three boxes on the body (left,
  // middle, right; mean R G B): the picture 175 142 140, 109 93 102, 40 66 97; before 197 166 152, 110 96 113,
  // 50 59 94; now 178 147 136, 110 94 109, 47 58 93. The boxes and what each number moves: out/looks/vapour/RECIPE.md.
  sunStepM: 0.02, deepLight: 0.12, deepReach: 0.25, skyShade: 0.02, shadeDepth: 0.9, foldShade: 1.8,
  // slopeShade, slopeShadeM: FITTED by eye on the look sample's close view and on Now's cloud on the three sizes (the
  // lead's ruling of 12:45 PM MT, Dec 8, 2026, turn 4 of five looked at). The six steps toward the light read the still
  // body, which is smooth, so the carried mounds had no side of their own and the body stood as one cream mass. The
  // carried read's low part is read once more, slopeShadeM toward the light (at massRefM; it goes with the handed half
  // width), and its rise there is a further depth of shade, its fall that much less: a mound is lit on the light's side
  // and shaded on the other. 2 on the eaten read's slope barely showed; 5 there drew hard grey strokes (refused).
  slopeShade: 8.0, slopeShadeM: 0.03, slopeFloor: 0.5, // slopeFloor: the share of the shade standing at a place that the slope's fall cannot take away (0: all of it may go)
  // foldShade: FITTED, a further depth of shade in the gaps (where the larger carried read eats). 3.0 on the thick body of piece 3; 0.6 on the thin one, where the gaps are dark by being empty
  // shadeDepth: FITTED, how much deeper the mass's own shadow counts than its cover: 5 on the thin body, so the side away from the light is in shade though the body is seen through
 
  // coverShade: FITTED. Where strands lie one behind another along the eye's way, each is lit less by this share of
  // the cover already passed, so merged strands do not add up to white (the core).
  coverShade: 0.6,
  // shadeMean: the long shade's mean density (ruling D146). The sun's light at a place is cut by the length of the
  // way toward the sun inside the lobes' own balls, times this, times sigma: the lit end's shadow lies across the
  // whole body, and mass far from the sun is lit by the sky alone. The body is not even: its core is denser than
  // its lit rim, so the mean grows with the length: by (length / shadeLenM) to the power shadeBow (at shadeLenM the
  // mean is shadeMean itself). So the lit end stays lit, the middle is half shaded and the far end is in full
  // shadow. FITTED on the thirds.
  // LOOK i10 (the form, Dec 6): shadeMean 0.12 to 0.16: the long shade deeper, so the middle third stays inside its fence with the softer body.
  shadeMean: 0.16, shadeLenM: 0.8, shadeBow: 8,
  // shadeGlow: the share of the sun's light left in the deepest of the long shade (light scattered round the body),
  // so the shaded side of the lit puffs is the same smoke, dark and warm, not blue. shadeSkip: where the long shade's
  // depth is over this (the sun under 3%) the six steps toward the light are not taken; the place counts as shaded
  // by shadeSkipDepth (a depth in the six steps' own unit, deep enough that nothing of the sun is left).
  // THE DARKS (look i9, ruled 10:10 AM, Dec 6): shadeGlow 0.01 to 0.025, the sun's light scattered round the body fills
  // the long shade warm (the picture's shade is a warm taupe, not navy); no gain on the lit side (ruling 4).
  // THE LIGHTS' OWN ORDER IN THE FAR SHADE (a trial, the lead's order of 11:12 AM, Dec 6; all three 0: off and not in the
  // text). glowFarM: the glow dies with the way toward the sun through the bodies, to 1/e over this many metres (at the
  // reference size), so it does not reach the far third. sunFarCut: the share of the sun's own reach taken away where
  // the long shadow lies whole (graded by the shadow's share, as skyFar). zenithFar: the zenith's share is this much
  // larger there (1: doubled): deep in the body's own shade the light left is the one from above.
  glowFarM: 0.15, sunFarCut: 0.4, zenithFar: 0,
  shadeGlow: 0.025, shadeSkip: 100, shadeSkipDepth: 0.05,
  // The sky's light reaches a place as the sun's does, or from above: skyTop is the share it has at the top of the
  // mass's box whatever the shade, falling to none between the heights skyToH and skyFromH (shares of the box's
  // height, 0 the foot, 1 the top). So the top of the shaded mass is lit blue-grey and its foot is dark.
  // sunTop: the sun's own share there (it grazes the top of the mass), so the top is grey, not blue. skyBow: the
  // sky's reach is the sun's to this power, so the sky's blue leaves the body sooner than the sun does.
  // THE DARKS (look i9, ruled 10:10 AM, Dec 6): skyBow 0.9 to 0.45. At 0.9 the sky's light fell with the sun's reach,
  // so a pocket of the lit mass was left with the sun's own scattered tail alone (deepLight, deepReach: 170/125/79,
  // orange brown, by the sun-only still) and read brown; at 0.45 the sky reaches further into the shade than the sun
  // and the pockets read mauve.
  skyTop: 0.08, skyFromH: 0.45, skyToH: 0.8, sunTop: 0.11, skyBow: 0.55,
  // skyFar (order of 3:13 AM, Dec 6: the blue goes with the shade, not with thinness): the share of the sky's light
  // that reaches a place the sun does not, in the mass's own long shadow. The heads' own shade and thin vapour on
  // the sun's side stay warm.
  // shadeForm: 1, the long shade's way is measured through the ring's own round bodies without their heads (the
  // mass's smooth shape), the whole way toward the sun, in place of the one ellipsoid of shadeOne: the far side's
  // shade and the foot's are one term from one cause.
  // skyFarBow: the power the long shadow's share is raised to before it counts: over 1, the sky's light comes in late
  // along the fall, on the far side, and the darks between lit heads on the sun's side stay the mass's own brown.
  // shadeSoftR: each body of the ring shades as a soft round cloud that fades over this share of its radius (the way
  // straight through its middle as long as through the ball), so no rim is on the sun's way and the shade grades.
  // shadeDeepK: how many times thinner in depth than across the shading body is (1: round): a way turned toward the
  // eye leaves a thin body sooner.
  // THE DARKS (look i9, ruled 10:10 AM, Dec 6): skyFar 0.08 to 0.10, the sky's share in the long shade (the right
  // third's level).
  skyFar: 0.10, skyFarBow: 2.0, shadeForm: 1, shadeSoftR: 1.1, shadeDeepK: 1.0,
  // skyBody: the body's own share of skyGain. The glass's milk reads skyGain too (glass/shaders.ts), so a sky strong
  // enough to turn the lit side pink washed the whole glass blue: skyGain is now set by the glass on the right, and
  // the body's sky is skyGain * skyBody.
  skyBody: 0.9,
  // The creases (ruling D156): dark lines a few px wide between the lit ridges. Where the fine read's fourth part
  // crosses creaseAt, within creaseWide either side, the light (sun and sky) is cut by creaseDepth; only where the
  // body is thick. The lines are the fine read's own contours, so they curl and travel with it. No new read.
  // fineFlat: the fine read (the threads and the creases) is taken where the ray meets the mass's middle plane, by
  // this share (1: every step of a ray reads one place, so the marks are drawn sharp; 0: each step reads its own).
  // shadeRoughM: the long shade's length is moved by up to half this by the carried read's low part, so the shadow's
  // edge follows the billows.
  // carryFlat: the same share for the carried read (the lanes the body is eaten along).
  creaseDepth: 0.8, creaseWide: 0.2, creaseAt: 0.5, fineFlat: 1.0, carryFlat: 0.8, shadeRoughM: 0.0,
  // shadeFlat: the share by which the place the long shade is measured from is brought along the ray to the mass's
  // middle plane (1: the shadow's edge is one line on the picture; 0: lit sheets in front of shade, dots at their rim).
  // shadeGraze: a way toward the light that only grazes a ball counts by how deep it cuts it: in full once the half
  // chord squared is this share of the ball's radius squared (0: a hit is a hit, and a ball's rim rules a line).
  shadeFlat: 1.0, shadeGraze: 0.25,
  // shadeOne (ruling D182): 1, the long shade's way is measured through ONE smooth body, the mass's own ellipsoid
  // (the box's, shadeBody times as large), not ball by ball: no ball's rim lies on it, so the shade has no jump in
  // depth and grades from the sun's side to the far side with no dots. 0: ball by ball, as pieces 11 and 12 had it.
  // PIECE 13's FIT with it (ruling D182, on the sixteenth join's glass, `fd0befc`): the dots at the shaded edge were the
  // six steps' shade (shadeDepth 2: a lit skin thinner than a step), MEASURED by setting it to 0 alone; it stands at
  // 0.3 and the grade is the long shade's (shadeLenM 0.36, shadeBow 3, shadeRoughM 0.3, shadeSkip 4.5 so the skip
  // leaves no cut). With the one body the fill was set again: levelMid 0.15, levelSlope 0.05, rightShare 1.4, veil
  // 0.255 to veilTop 0.95, coreKeep 0.6, creaseWide 0.15; the light: sunGain 10.6, skyBody 1.2, skyShade 0.06.
  shadeOne: 1, shadeBody: 1.15,
  // ONE BODY ON THE SUN'S SIDE, CURLS IN THE SHADE (order of 4:34 PM, Dec 5). litEven: the share by which the gaps,
  // the threads and the creases even out to their means (formGap, formMilk, formCrease) where the sun reaches, by
  // the long shade's own length through the one body (litReach times its depth: over 1 the evening ends sooner).
  // skyCover: the sky's light left in the shade (skyShade) is cut by the density one read skyUpM above the place,
  // exp(-skyCover * density), and stands skyOpen times skyShade where it is open above; brought in between the long
  // shade's depths skyCutFrom and skyCutTo. 0 for litEven or skyCover: the lines are not written at all.
  // FITTED with them on Desktop 01, frame 240 (lab/vapour/thirds-measure.py): sunGain 7.2 to 4.6 (the evened body is
  // denser and so paler), shadeLenM 0.39 to 0.44, skyShade back to 0.06, zenithShare 200 to 150, horizonShare 7 to 10:
  // left 179 151 144, middle 113 101 119, right 65 76 115 against the picture's 174 145 141 / 112 102 114 / 57 76 104.
  // COST, MEASURED (the big cloud's row at 1408x768, software drawing): 1,913 ms on main, 2,291 ms with the sky's cut,
  // 1,866 ms with skyCover 0 and the rest as here: the cut's read is the whole of the rise.
  // THE BROAD BILLOWS (order of 5:18 PM, Dec 5) ARE OUT, by the lead's ruling of 9:14 AM MT, Dec 7: the mounds were
  // refused on thunderstorm (8:34 AM MT) and stood at billowM 0 on every kind, so their lines were never written and
  // only cost room (779 B back, MEASURED on tree 34: 609,799 to 609,020 B). The text, the model's lines and the numbers (billowM,
  // billowStray, billowSmall, billowR, billowSoft, billowDark, billowWrap, billowFull, billowCrease, billowCreaseW,
  // billowSkyDark, billowSkyLit, billowWarp, billowFarM, billowWisp, billowWispSeam, billowThread, billowArms,
  // billowWind, billowThreadIn, billowSpin, billowRise, billowWinFrom, billowBounce, billowBounceBow, billowSeamSoft)
  // stand in git at 325940bd. Where a note below names one of them it tells how the numbers that remain were fitted.
  // THE BODY FILLS THE GLASS AS ONE CLOUD (order of 8:04 PM, Dec 5; faults 65, 66). massRefM: the mass's half width
  // at which the lengths in metres above were fitted (shadeLenM, shadeRoughM, billowM, billowFarM); they are scaled by
  // the handed half width over this, so a wider body needs no new number. allEven: the share by which the threads
  // even out to one body everywhere, the shaded side too (the threads that are left are wisps on the body, and the
  // loop still moves them).
  // FITTED with it on Desktop 01, frame 240 (the picture's thirds 151.3 / 105.7 / 74.7): levelMid 0.15 to 0.55 (the
  // body stands to the dome), sigmaPerM 260 to 800 (dense, not seen through), shadeMean 0.02 to 0.008 (so the long
  // shade keeps its depth under the denser body), sunGain 4.6 to 3.1, skyCover 9 to 3 (a dense body under 9 went
  // black in the shade), and the mounds smaller and on every light (billowM 0.21 to 0.13, billowSoft 10 to 24,
  // billowDark 0.08 to 0.04, billowFarM 0.3 to 0.2 at the smaller mound): left 150.1, middle 119.0, right 85.4. The middle and right stand lighter and bluer than the picture's.
  // THE BODY BEHIND THE WALLS (order of 8:47 PM, Dec 5; faults 65, 66). wallJoin: the wall's fade is measured to the
  // hollow with its lobes joined this many times rounder than handed (1: the handed join), so the body does not thin
  // along the cusp where two lobes' walls cross it.
  // FITTED (Desktop 01, frame 240; the picture's thirds 151.3 / 105.7 / 74.7): less evening (allEven 0.75 to 0.55), so
  // the threads are back as wisps and the inside moves (cloud-loop 70 points against over 20, cloud-travel 5.88 mm a
  // second); softer domes (billowSoft 24 to 12, billowWrap 0.45 to 0.7, billowCrease 0.5 to 0.35) frayed along the
  // threads; a mound's far side no longer thrown into the long shade (billowFarM 0.2 to 0.08: that was the blue gap
  // in the centre) and less sky on the mounds in the shade (billowSkyLit 1.5 to 0.8, billowSkyDark 0.35 to 0.2);
  // sunGain 3.1 to 4.15, shadeMean 0.008 to 0.007: left 156.6, middle 105.9, right 73.4. A SWITCH (mounds off, all
  // evened) shows one body behind every wall with no upright cut: the cuts at the lobes' walls are the mounds' own.
  wallJoin: 4,
  // hollowJoin (ruling of 10:20 PM, Dec 5, the cut edges): the hollow's lobes are joined this many times rounder than
  // the glass's own roundness as handed (lobeK). The hollow's balls are smaller than the glass's (shrink), so at the
  // same roundness its joins lay deeper than the glass's: the body ended short of the glass there, in a dark patch
  // with a hard edge at the dome's right foot and a wedge at the left lobe's top. 2.5 fills them (measured over the
  // world's 7d525818, roundness 0.045 m); it stays under wallJoin, so the wall's rounder hollow is still nowhere smaller.
  hollowJoin: 2.5,
  // THE MASS'S OWN FORM (order of 12:03 AM, Dec 6; the flat mass, cause by runs with the layers apart: the density was
  // one slab that filled the vessel, the dome as full as the body, so the sun's six steps reached nothing past the
  // mass's sun end and no light could give it form). The body now stands only inside a few large soft round bodies,
  // joined softly: an outline of its own inside the glass, with real gaps for the sun's six steps, which read the
  // same bodies. Arithmetic only, no texture read.
  // formRings: one row a circuit the bodies go round (MOTION 2.4's stream, "rising in the middle and sinking along
  // the walls"): its middle (x, y) and its half sizes (x, y) in the mass's own box as handed (-1 to 1), how many
  // bodies, which way they go (1: against the clock), a body's radius where it is largest and where it is smallest
  // (shares of the box's half width), the angle at which it is largest (radians), and how far the bodies stand
  // before and behind the middle plane (share of the box's half depth). Each body takes the next one's place in one
  // loop (the Stream law: travel per loop = one pattern length), so forms travel and the loop closes with no fade.
  // formSoft: the way from a body's rim to its full density (share of the half width). formJoin: the roundness of the
  // join between two bodies (same). formBump: the still low read lumps the outline (same). formVeil: the share of the
  // body left outside the bodies (0: clear glass). formCleft: the share by which the density dips between two bodies
  // (where the nearest two are equally near), over formCleftW (share of the half width), its line lumped by the
  // still low read (formCleftBump, same): each body a mound of its own for the light.
  // LOOK i11 (the field, order of 11:12 AM, Dec 6: three or four rounded masses heaped at the middle and left, the
  // wisps inside them, the right thinning out). NOT gated. Each change over look i10:
  //   formRings: one ring of 5 bodies [-0.22, -0.22, 0.45, 0.35, r 0.37 / 0.30, zAmp 0.1] in place of 7 (r 0.30 / 0.22):
  //     fewer, larger bodies stand as masses (travel about 19 mm/s, computed); one body in the dome
  //     [-0.02, 0.36, r 0.28] (the picture's body rises into the dome; it lifts the middle third). The lower right
  //     three are kept as they were.
  //   formThin 0.25 to 0.14: the thin part filled the vessel round the bodies, so they never stood as bodies.
  //   formReachRight 1.6 to 3: the thin part reaches further right (the body thins out toward the right).
  //   formHead 0.34 to 0.2; formFoot off ([-1.5, ...]: the bite at the lower left closed).
  //   litEven 0.7 to 0.1 and allEven 0.7 to 0.1: the threads were evened away on the lit side; the wisps are back.
  //   windSeconds 5 to 2.5 with curlTurns 1.8 to 3: curled wisps, not combed lines.
  //   lightFront 0.3 to 0.4: the middle third inside its fence on iPad and iPhone.
  // LOOK i12 (the field itself, order of 12:25 PM, Dec 6). Three settings, each absent from the text at 0:
  // formEdge: a body's density rises from nothing at its rim to full over this share of its OWN radius (0: formSoft
  //   of the half width, as before), so its edge is smoke that is seen through and no mass is opaque to its edge.
  // formHaze [share, from, to]: the right lobe holds no bodies, only a level haze of this share of density, graded in
  //   from `from` to `to` across the mass's box (-1 the left, 1 the right); its threads and gaps are evened whole.
  // formEdgeWisp [share, thin from, thin to]: the evening of the threads (allEven, litEven) is lifted by this share
  //   where the body's thin share stands between the two (a body's edge), so the wisps stand at the edges.
  // The settings of look i12, each MEASURED by stills on the close-up and on iPad (12:36 to 12:55 PM, Dec 6):
  //   formEdge 0.45, formEdgeWisp 0.7 from 0.1 to 0.5, with veilEven 1.0 to 0.25 and veilSoft 0.6 to 0.3: the edges
  //     fray into threads (veilEven 1 left them smooth puffs: fine number 0.76).
  //   formHaze 0.33 from 0.2 to 0.6, the lower right ring of three taken out, formReachRight 3 to 0: the right lobe
  //     holds an even haze and no body.
  //   glowFarM 0.15, sunFarCut 0.4, zenithFar 1.3: the sun's reach cut in the body's own long shadow, the haze lit
  //     by the zenith (the right third on the close-up 55 75 120 against the picture's 54 74 103: blue 17 over).
  //   formJoin 0.036 to 0.055, formCleft 0.7 to 0.4, formCleftW 0.08 to 0.16: wide soft hollows, no cut line and no
  //     navy gap between two lit heads (0.045 left a navy gap at the lower middle; 0.07 made one mound).
  //   the ring of five from -0.22 to -0.17 and from 0.45 by 0.35 to 0.42 by 0.33, the dome's body 0.28 to 0.24,
  //     formThin 0.14 to 0.2 over formReach 0.4 to 0.3, lightFront 0.4 to 0.3: the thirds (at -0.13 the thick body
  //     ends before the wall, and the left third on iPad falls to 148.0, under its floor of 152.7).
  //   windSeconds 5 to 3.5 (curlTurns 1.8, the darks' head's): at 5 the edges' threads are long combed fibres.
  //   litEven and allEven 0.7 (ruling of 12:25 PM).
  //   THE PINS (1:02 PM): at formEdge 0.6 and formCleft 0.5 tests/cloud-cover failed (223 of 960 rays covered whole,
  //     under its quarter) and tests/cloud-curl failed (the deepest eye stood in the hollow at the lower middle,
  //     cover 0.38). No pin is loosened: formEdge 0.6 to 0.45 and formCleft 0.5 to 0.4 (266 of 960), and the deepest
  //     eye from -0.24, -0.54 to -0.18, -0.48, where the body now stands (cover 1.00, its light 0.23 of that round it).
  // LOOK i13 (order of 1:17 PM, Dec 6: the contrast first, the right lobe a thin veil, the grain, the rose), each
  // change MEASURED by stills on the close-up (1:19 to 1:38 PM, tree 34 de3e7c13):
  //   THE ROSE: the nested ovals in the upper left body were the third eye of windEyes (-0.62, -0.35): gone with the
  //     eyes off and with the wind off, there with the curl off and with the lumps off. That eye is taken out (two
  //     eyes stand, as the picture has).
  //   THE CONTRAST: zenithFar 1.3 to 0 (it lit the far shade lavender: the middle third's 10th percentile 58 to 44,
  //     the picture's 46), shadeDepth 0.65 to 0.9, lightFront 0.3 to 0.5 (the lit side lifted to hold the means).
  //   THE RIGHT LOBE: formHaze 0.33 to 0.15: a thin veil; what the right third lacks is the glass's (ruling of 1:17).
  //   THE GRAIN: formEdgeWisp 0.7 over 0.1 to 0.5 to 1.0 over 0.05 to 0.4, veilSoft 0.3 to 0, veilEven 0.25 to 0,
  //     curlM 0.09 to 0.05 with curlTurns 1.8 to 1.5 (the threads turn at their own scale; at 2.5 turns each cell
  //     is a small spiral): fine number 1.14 to 2.16.
  //   THE THIRDS AND THE PIN: the ring of five at -0.21, 0.45 by 0.35, the dome's body 0.28, formEdge 0.45 to 0.4
  //     (tests/cloud-cover: 235 of 960 rays covered whole at 0.45, under its quarter; 249 at 0.4).
  // THE HEAD ON LOOK i13 (ruling of 1:55 PM, Dec 6: two mends and nothing else), MEASURED by stills on the close-up
  // (1:57 to 2:14 PM, tree 34):
  //   MEND 1, THE MIDDLE EYE OUT of windEyes (-0.165, 0.03), as the third went: a turn round a point draws rings.
  //     One eye stands (-0.18, -0.48), as shade. tests/cloud-curl.test.ts: the count's floor 2 to 1 by that ruling.
  //   MEND 2, THE NAVY SLIVERS, by cover and not by haze: formCleft 0.4 to 0.15 with formJoin 0.055 to 0.07 (the
  //     bodies join fuller), the ring of five 0.45 to 0.49 wide (its bodies stand to the left wall). veilSoft 0.3
  //     closed the wall whole but took the fine number to 1.60 (its fence 2.1): not used.
  //   TO HOLD THE THIRDS under that cover: the dome's body 0.28 to 0.25, lightFront 0.5 to 0.48.
  // clearWay [from, to, up, rough] (Dec 12, 2026, 1:42 PM MT; the lead's order of 1:40 PM on bodies-2: the body stays out of
  // the lobe the sun stands behind, or thins there): a kind's own share `clear` of its bodies falls away as the place
  // goes right and up in the mass's box, graded from `from` to `to` of x + up * y + rough * (the body's own bumps), so its edge is billows and no ruled line. The lobe's haze is not touched.
  clearWay: [-0.1, 0.3, 0.7, 0.35],
  formEdge: 0.4, formHaze: [0.15, 0.2, 0.6], formEdgeWisp: [1.0, 0.05, 0.4],
  formRings: [
    [-0.21, -0.4, 0.49, 0.35, 5, 1, 0.37, 0.3, 0.8, 0.1],
    [-0.02, 0.36, 0.05, 0.03, 1, 1, 0.25, 0.25, 0, 0.0],
  ] as readonly (readonly number[])[],
  // THE CURLS (order of 2:32 AM, Dec 6: smoke that turns, not cotton). The place the still read (the heads, the
  // outline's lumps) and, by the share windForm, the bodies themselves are taken at is turned about the middle of its
  // own cell of a lattice windM of the mass's half width wide: by up to windTurns turns at the middle, each cell its own
  // hand and between windSmall and 1 of that, falling to nothing at windReach cells from the middle, which strays by
  // up to windStray / 2 cells. windReach + windStray / 2 stays at or under 0.5. windTurns 0: no curls, and no cost.
  // A curl's strength is windSmall up to 1 by the SQUARE of its cell's number, so most are weak and a few strong.
  // THE EYES OUT (the lead's ruling of Dec 7, 2026, 4:28 PM MT): windEyes (a named place of the mass the read was
  // turned round, with windEyeReach 0.36 and windEyeTurns 0.3) is gone with its lines in the text and in the model.
  // The list had been empty since the ruling of 4:41 AM MT, Dec 7, so no shader carried a line of it.
  // windCalm (order of 5:14 AM, Dec 6: the ring lines low left go with the lattice curls there, fewer or none): a
  // place on the mass (shares of its half width and half height from its middle) round which the lattice's curls
  // die: none inside the inner reach, whole past the outer one (shares of the box's half sizes).
  windCalm: [-0.7, -0.6, 0.45, 0.8],
  windM: 0.5, windTurns: 0.35, windSmall: 0.15, windReach: 0.4, windStray: 0.2, windForm: 0.5,
  // formFlat: how many times thinner than wide a body is in depth (1: a ball): flatter bodies standing before and
  // behind one another (the rings' last number) give the mass a front of its own mounds for the light.
  formFlat: 1.0,
  // formHead: the bodies' surface is made of round heads (order of 1:11 AM, Dec 6: heads, not threads): the still
  // read's puffs (its G: round, bright at their middles, three sizes one on another) push the surface out by this
  // share of the half width at a puff's middle and draw it in between two puffs; formHeadAt: the puff's value at
  // which the surface stands where the bodies put it.
  // LOOK i10 (the form, Dec 6): formHead 0.26 to 0.34: larger heads need more height to stand as masses and not lie flat.
  formHead: 0.2, formHeadAt: 0.5,
  // formHeadFloor, formHeadRound: below this puff value all heads stand level, and the rise from it starts with no
  // corner over this much (0, 0: the puff as read), so the straight lines where two puffs' cells meet are not seen.
  formHeadFloor: 0.3, formHeadRound: 0.1,
  // formThin, formReach: the same body thinning out (order of 2:00 AM, Dec 6): past its heads the density falls from
  // formThin to nothing over formReach of the half width, times 1 + formReachRight toward the right and
  // + formReachUp upward, so the edge is soft and the thin parts are lit through.
  // formThinHead: the share of the heads' height that the thin part carries (1: as the core; lower: a smoother veil).
  // formThinUp (order of 5:14 AM, Dec 6: the upper lobe's own thin share: less body, dark, a few lit wisps): the
  // share of formThin left above formThinUpTo of the mass's box (-1 the floor, 1 the top), graded from formThinUpFrom.
  formThin: 0.2, formReach: 0.3, formReachRight: 0, formReachUp: 0.05, formThinHead: 0.3,
  // formThinUpRight (order of 5:59 AM, Dec 6: the right third back up): the upper lobe's own thin share ends toward
  // the right, between these two places across the box (shares, -1 the left end, 1 the right): right of the second the
  // thin part is whole at every height, so the right third's slate vapour stands as it did before the upper lobe was thinned.
  formThinUp: 0.22, formThinUpFrom: 0.15, formThinUpTo: 0.7, formThinUpRight: [0.0, 0.5],
  // lightFront: the share by which the way the shade is counted along is turned toward the eye (0: as it was, in the
  // picture's plane): a dense body's face is lit only from before it, and a head on it then has a lit side.
  lightFront: 0.48,
  // depthHead: the same heads on the body's face: the body's own front (depthIn, depthOut) stands this share of the
  // half depth nearer the eye at a puff's middle and farther between two puffs.
  depthHead: 0.5,
  // formSway: the heads travel: the still read's place goes once round a circle of this radius (share of the half
  // width) in one loop, so a head moves 2 pi times it a loop; formSwayWave: how fast the point of the round changes
  // across the mass (rounds per half width, x and y), so neighbouring heads roll past one another.
  formSway: 0.06, formSwayWave: [0.35, 0.25],
  // formFoot, TAKEN OUT on Dec 7 (bytes back, the lead's word of 10:13 AM MT): the height below which no body stood on
  // the sun's side (order of 5:14 AM, Dec 6). It stood off ([-1.5, -0.5, 0.0]) since look i13, so its line was never
  // written into the text and no pixel moves. It stands in the history at 77fcd3b1.
  // THE BIG HOLLOW, A GAP IN THE FORM (order of 5:59 AM, Dec 6: the big hollow as a real gap in the form under a bright
  // curl). formHollow: its place on the mass's box (x, y, and z the depth its round floor is struck from: box shares),
  // its radius across (share of the half width), its height against its width, the share of the radius over which it
  // opens from the rim, and the share of the body left at its middle. It is a bore open toward the eye: before the
  // floor's middle it is as wide as at it, so the eye looks into the body, at vapour the sun reaches only through the
  // body round the bore. The place is the turned one (vWind), so the eye at the same place winds the bore's rim.
  // Radius 0: off, and not in the text.
  formHollow: [-0.2, -0.54, 0.08, 0.0, 0.8, 0.3, 0.0],
  // LOOK i10 (the form, Dec 6): formSoft 0.05 to 0.08: a softer edge between a mass's lit side and its shade.
  // LOOK i10: formBump 0.2 to 0.3 and formCleft 0.5 to 0.7: the low read lumps the outline more and the clefts between
  // the bodies cut deeper, so the body stands as a few masses with shade between them and not as one drift.
  formSoft: 0.08, formJoin: 0.07, formBump: 0.3, formVeil: 0.03, formCleft: 0.15, formCleftW: 0.16, formCleftBump: 0.1,
  // depthIn, depthOut: the body thins from depthIn to depthOut of the mass's half depth either side of its middle
  // plane (0 for depthOut: it fills the hollow to every wall, and its front is each lobe's own bulge); depthBump: how
  // far the still read moves that face.
  depthIn: 0.2, depthOut: 0.32, depthBump: 0.05,
  // LOOK i10 (the form, Dec 6): allEven 0.5 to 0.7: the threads and gaps evened more everywhere, so fewer lines run side by side.
  massRefM: 0.3, allEven: 0,
  litEven: 0, litReach: 1, skyCover: 3, skyOpen: 2.6, skyUpM: 0.015, skyCutFrom: 0.5, skyCutTo: 2,
  // PIECE 14's FIT (ruling D196, on the seventeenth join's glass, `acc4b73`). MEASURED by lab/vapour/direction-measure.py:
  // the picture's grain is locally more of one direction than piece 13's was (local coherence 0.46 against 0.30 to
  // 0.33) and turns over the body: long threads swept round a few large curls, where ours was a mottle with upright
  // strands where the two large rolls met. So the rolls are smaller and more (the picture's curls are 100 to 150 px
  // across: the two large ones 0.2 half widths, a third and fourth in the body's middle), and they have wound what
  // they carry for longer (windSeconds 5), so the threads follow them. The body is smoother smoke with fewer hard
  // filaments (haze 0.06, filGain 0.1), its gaps a little more open (coreKeep 0.5), its creases softer by the lead's
  // ruling (creaseDepth 0.8, creaseWide 0.2). The mass's edge and top keep their place while the inside winds
  // (bodyCarry 0.15, bumpCarry 0.15, veil 0.285, sunTop 0.11). CREAM, NOT TAN: the tan was the thin, half-shaded vapour
  // lit by the sun alone; the sky now reaches a little further into the shade than the sun (skyBow 0.9, skyBody 1.25)
  // under a lower sun (sunGain 9.8), and the lit side holds further across before it falls (shadeLenM 0.39, shadeBow 4).
  // sunGain 11.7, skyGain 0.3 (left at 0.3 until the world's own milk setting reaches this tree, ruling D168; the
  // body's sky is skyGain times skyBody), zenithShare 300: FITTED in piece 12 on the world's glass of agent/world
  // 20ec927 (the pale sheets gone), with the long shade above. On that glass the lit left read too green and too blue
  // on a box clear of the glass's lights; less sky on the lit side (skyBody 2) and a lower sun brought it nearer. MEASURED on piece 9's tree, each of its refit's five numbers alone set back: sunGain 21 was the tan
  // (the lit left's green over red 0.889, the picture's 0.863, and 0.863 again at 12.3; the right third's red 68
  // and 60); the sky's gain was second (blue over red 0.783 to 0.798, the picture's 0.798); the rest moved nothing.
  // With the long shade the sun no longer reaches the right, so the shaded sky (skyShade) is set by the middle and right thirds.
  // THE THREE REGIONS (order of 4:05 PM, after join 24; lab/vapour/thirds-measure.py, the lobes' mask, Desktop frame 240):
  // on main 047e0a7b the left third stood 188 159 145 on Desktop 01 against the picture's 174 145 141 (brighter and
  // yellower, blue over red 0.77 against 0.81) and the right third 58 69 107 against 57 76 104 (luma 69.7 against
  // 74.7). A lower sun (sunGain 9.8 to 7.2) under more of the sky on the body (skyBody 1.25 to 1.5), the sky's fill
  // made greyer (zenithShare 300 to 200, horizonShare 0.05 to 7, seaShare 0.4 to 0.8) and more of it left in the
  // deepest shade (skyShade 0.06 to 0.08): left 178 149 141, middle 107 96 115 (the picture's 112 102 114), right
  // 60 72 110, luma 72.4. The right's blue stands 6 over and its green 4 under: the fill has no greener light to give.
  sunGain: 3.1, sunFloor: 0.02, skyGain: 0.4, zenithShare: 170, horizonShare: 4, seaShare: 0.8,

  // THE NEARBY LIGHT'S SHADE (k2, the storm's burst; the lead's orders of 9:10 AM and 2:54 PM MT, Dec 6). A kind that
  // takes a share of light()'s nearby lights (its `near`) has that light shaded by the body on its way from the light
  // to the place: nearSteps even steps of the still body over the way to the light (no farther than nearReachM at the
  // mass's reference size; the lights whole, the way to them and its length come in one loop from lightNearWay of the light's own text, a seam of 4:52 PM MT, Dec 6; before it eight reads of light() found the same three at 68 to 71 % over the kind's draw), counted
  // nearShade times. At the light's own ball there is no way and no shade: the burst's heart is the brightest place.
  // FOUND (close-up, frame 1321, MEASURED by eye on two stills): with no shade the flash lay on the whole body as one
  // flat violet sheet (the source's ball is 0.09 of the width and its light falls by the square of the distance alone),
  // with a dark spot before the source where four sides were read; six sides and the body's shade make it a burst.
  // nearHeart: the burst's heart, a falloff of the vapour's own from the light's place (the lead's ruling of 3:29 PM MT):
  // [how many times higher the light stands at the light's own place, the bell's width as a share of the mass's half
  // width]. The picture's core is white inside 15 to 40 px of a body 1,250 px wide (0.03 of the width, 0.06 of the half).
  // nearHalo: the same bell wider and lower, the violet halo round the core (the picture's: out to about 130 px, lit
  // smoke to 300 px: 0.2 to 0.5 of the half width).
  // THE ONE REFIT (the lead's ruling of 7:38 PM MT, Dec 6: the white core kept and the heart's light carried down to
  // the cloud's floor round the bolt's way out, by the ball's reach in the vapour alone). MEASURED on the close view,
  // frame 1321, luma in rows of 30 px, 400 px wide, from the heart: before (near 0.27, shade 0.15, heart [1000, 0.05],
  // halo [32, 0.25]) down 121 104 99 105 99 89 75 (the floor), up 123 106 86 67 48; the picture's down 164 167 162
  // 140 125 134 162, up 157 128 89 65 53. The body over the heart is thick and the body under it thin, so the shade
  // is what tells down from up: a wider halo carries the light out and a heavier shade holds it from the dense body
  // above. After: down 128 113 111 128 133 128 96, up 131 114 90 72 55; core 241 (the picture's 236). The kind's
  // share fell to 0.2 so the vapour's rise stays 5 % on Desktop (4.97 % at frame 1321; kit M10).
  // THE HALO LOWERED, 45 to 28 (fault 298, the lead's order of 10:27 PM MT, Dec 8, 2026: the cloud's rows at frame 1321
  // no brighter than before the two wide rolls). MEASURED on Desktop Now, thunderstorm, luma 709 over the whole frame:
  // the vapour's part of the stroke ((1321 less 1321 with the share 0) over frame 242, in 100) was 5.63 before the
  // rolls and 6.56 with them; it is linear in the halo's height (5.69 at 31), which carries 42 in 100 of it. The heart's
  // bell is not touched: the white core stands and the wide pale sheet round it is what falls. On take 182 (89e6bd13):
  // 6.64 at 45, 5.48 at 28, against 5.63 with the vapour's numbers of before the rolls.
  // THE HALO NARROWED, 0.45 to 0.1125 of the half width (fault 298, the lead's ruling of 3:08 AM MT, Dec 9, 2026). With
  // the height at 28 the tools read the whole frame's rise at the stroke +8.02 in 100 on Desktop and +9.24 on iPhone
  // at halo 45, over the law's 10 with the stroke's own; the width is what carries the light out through the body.
  // MEASURED on Desktop Now and the close view, thunderstorm, frame 1321, at height 28: the core over level 240 is
  // 37 by 45 px (39 by 48 at 0.45), so the white core stands; the mean of the burst's box falls 64.6 to 41.7. The
  // frame's rise by my own count 8.63 in 100 against 11.91 (RECKONED across two trees; the tools read the law). It
  // gives back the widening of the one refit above (0.25 to 0.45): the light it carried down to the cloud's floor
  // goes with it, and the close view stays over the law (not this number's to mend).
  nearSteps: 4, nearShade: 0.2, nearReachM: 0.6, nearHeart: [2000, 0.06] as readonly [number, number], nearHalo: [28, 0.1125] as readonly [number, number],

  // BY KIND (METHOD part 2: thin and bright for fair weather, three times as dense with a dark base for thunderstorm).
  // dense: times sigmaPerM. darkBase: the share of the fill taken away at the mass's foot. fill: times the cover.
  // bright: times the light. Only `rainbow` is set against a picture; the others are starting numbers.
  kinds: {
    // haze (Dec 12, 2026, 2:25 AM MT; WORLD's find, MEASURED on Desktop Now against approved Desktop 01: low in the
    // large cloud's right lobes a thin pink veil stood where the picture is clear deep blue with a few faint wisps;
    // at 1700,680, frame 240: 81,84,117 with the whole haze, 50,71,113 at this share, the picture 55,90,131). The
    // other kinds keep the whole haze: the dark ones' right lobes read emptier without it (SEEN, thunderstorm).
    rainbow: { dense: 1, darkBase: 0.25, fill: 1, bright: 1, haze: 0.27 },
    fair: { dense: 0.6, darkBase: 0, fill: 0.7, bright: 1.15 },
    // Partly Cloudy's and Showers' cloud (Dec 12, 2026, 1:23 PM MT, order 278, the quality queue; decided by the vapour's
    // builder): each had no row and drew by rainbow's, thin white swirls round a grey thread, where the pictures hold
    // a full white cumulus. Their own rows: a dense soft white mass, Showers' a little darker at its foot. WRONG STILL:
    // no warm light of the sun on the mass's near side; no cauliflower heads.
    // haze 2 to 0.6 (1:38 PM MT, the same day): at 2 the mass filled the right lobes before the sun; the picture's glass
    // is clear there.
    // THE SUN READS THROUGH, THE SUN'S SIDE LIT (Dec 12, 2026, 1:50 PM MT; the lead's order of 1:40 PM on bodies-2:
    // the glow through the right lobe, won under fault 312, is not given up). clear 0.95: the bodies thin away toward
    // the lobe the sun stands behind (VAPOUR.clearWay), SEEN on the close view: the amber disc and its glow through
    // clear glass as on main. skyGain 0.4 to 0.2 with bright up (1.1 to 1.9, 1 to 1.7) and shadeDepth 0.9 to 1.6: the
    // sun's own light leads on the side turned to it and the sky's on the far side (MEASURED on the close view, frame
    // 600: the lit top 222,225,230, the far foot 101,121,141; before, both stood near 190,200,212). sunGain as it was.
    // WRONG STILL: the lit side is white, not the picture's warm cream by the amber sun: the glass sun is no light in
    // light() on the large cloud's desk, and the vapour has no lamp of its own.
    partly_cloudy: { dense: 2.5, darkBase: 0.3, fill: 1.3, bright: 1.9, skyGain: 0.2, shadeDepth: 1.6, haze: 0.6, milk: 0.7, grain: 0.4, clear: 0.95 },
    showers: { dense: 2.5, darkBase: 0.45, fill: 1.3, bright: 1.7, skyGain: 0.2, shadeDepth: 1.6, haze: 0.6, milk: 0.7, grain: 0.4, clear: 0.95 },
    cloudy: { dense: 3, darkBase: 0.5, fill: 1.5, bright: 0.9, haze: 3, milk: 0.8, grain: 0.4 },
    // THE RAIN'S BODIES STAND DARK (Dec 12, 2026, 7:08 AM MT, order 278; pictures Rain and Heavy Rain: a dark grey mass
    // and a charcoal one, each filling the whole glass). SEEN on main 109063f1, Desktop Now, frame 240: both bodies
    // white swirls with the pale sky showing between them. MEASURED there, the middle of the body at 960 by 540 (a box
    // of 110 by 50 px): Heavy Rain 133,145,159 against the picture's 14,25,35; Rain 203,207,212 against 90,105,118.
    // Lowering the light alone left pale gaps (heavy 76,87,100 at bright 0.1): the gaps were the sky through a thin
    // body, so the body is made dense and its right lobes' haze raised, then its light lowered. Now: Heavy Rain
    // 63,72,84, Rain 160,165,173 (the box takes in the glass's own pale rims). Old rows: rain 1.6, 0.45, 1.1, 0.85;
    // heavy_rain 2.2, 0.6, 1.2, 0.7. Fog keeps heavy rain's OLD body (its row below). Still to come: billows with lit
    // edges in place of the swirls.
    // SOFT MOUNDS IN PLACE OF THE SWIRLS (Dec 12, 2026, 12:46 PM MT, order 278, the quality queue; decided by the
    // vapour's builder). SEEN on the film's close view at 1 to 1 beside the picture Rain: the body was marbled paper
    // (dark and pale threads wound through one another) with ruled rings round every lobe, where the picture has one
    // soft dark mass, paler at its top. milk 0.85: the gaps, threads and creases even out, and the mounds' own shade is
    // what is left. grain 0.4: the rings were the march's steps, shown by a dense body; the rays' offset turns them
    // to a grain too fine to see at this light (MEASURED, the body's box of 500 by 300 px at 1 to 1, frames 600 and
    // 601: a mean of 1.4 in 255 between them, the falling drops counted in). darkBase 0.6 to 0.9 and bright 0.15 to
    // 0.24 (rain), 0.8 to 0.9 and 0.05 to 0.08 (heavy): paler at the top, dark at the foot. WRONG STILL: the mounds
    // are small and many where the picture has two or three large billows; no pale mist at the top left wall; faint
    // rings are left on the left lobe; Heavy Rain's body is near black with little form.
    rain: { dense: 4, darkBase: 0.9, fill: 1.6, bright: 0.24, haze: 5, milk: 0.85, grain: 0.4 },
    heavy_rain: { dense: 6, darkBase: 0.9, fill: 1.8, bright: 0.08, haze: 8, milk: 0.85, grain: 0.4 },
    // THE STORM'S BODY STANDS (Dec 12, 2026, 2:51 AM MT, order 278; picture Thunderstorm: a dark billowed mass fills the
    // whole glass). SEEN on main, Desktop Now, frame 240: the body near black, the right lobes empty. bright 0.6 to
    // 1.5, so the mounds read as violet-grey masses; near 0.2 to 0.08, so the flash's own light in the body is what it
    // was (the product of the two, 0.12, stands: the frame's rise at the stroke is not raised; MEASURED, Desktop,
    // the frame's mean grey at 1321 over 240: +6.7 in 100 before, +6.3 after); haze 3: the right lobes' even haze at
    // three times its share, so the mass reaches the right wall. Still to come: the wide glow through the body at the
    // strike, the billows' lit edges.
    thunderstorm: { dense: 3, darkBase: 0.8, fill: 1.25, bright: 1.5, near: 0.08, slope: 0, haze: 3, milk: 0.6, grain: 0.4 },
    // THE SLOPE BY KIND (the lead's rulings of 2:14 and 3:09 PM MT, Dec 8, 2026). Snow, ice and blizzard had no row and
    // drew by rainbow's; each has rainbow's numbers and its own slope. At rainbow's 8 the thin pale bodies of snow and
    // ice carried a bright upright streak down their middle (MEASURED, Desktop Now, frame 240: the brightest column 17
    // levels over the tree's; 9 at 4, 4 at 2, still a streak): 0, they draw as the tree drew. Blizzard's dense grey
    // body keeps its relief at 4 with no streak (3 levels). Thunderstorm and the tower: 0, so their bodies rest.
    // FULL SOFT BODIES (Dec 12, 2026, 1:01 PM MT, order 278, the quality queue; decided by the vapour's builder; as
    // the rain's rows above). SEEN on the film's close view beside the pictures Cloudy, Thunderstorm, Snow, Blizzard
    // and Freezing Rain: each picture's glass is filled by one soft billowed mass, where ours held thin wound threads
    // with the sky between them (Snow and Ice: a few blue wisps; Cloudy: white swirls round a grey thread;
    // Thunderstorm and Blizzard: marbled paper). Each row now is dense (2.5 or 3), its right lobes' haze 3, milk 0.8
    // (the storm's 0.6, so its dark mass keeps some form) and grain 0.4. Old rows: cloudy 1.4, 0.35, 1.15, 0.9;
    // snow and ice 1, 0.25, 1, 1; blizzard the same with slope 4; thunderstorm with no milk. WRONG STILL: the masses
    // have little form of their own (no large lit billow against a shaded one); Snow's body takes the sky's blue
    // where the picture's is near white.
    snow: { dense: 2.5, darkBase: 0.4, fill: 1.4, bright: 1.6, slope: 0, haze: 3, milk: 0.8, grain: 0.4 },
    ice: { dense: 2.5, darkBase: 0.5, fill: 1.4, bright: 0.9, slope: 0, haze: 3, milk: 0.8, grain: 0.4 },
    blizzard: { dense: 2.5, darkBase: 0.5, fill: 1.4, bright: 0.8, slope: 4, haze: 3, milk: 0.8, grain: 0.4 },
    // Tornado's cloud (the lead's word of 8:31 PM MT, Dec 7: its OWN row; with none it took rainbow's pale body, and
    // approved Tornado's is dark). Thunderstorm's body with no share of the small lights, and `bright` set by one
    // sheet on Desktop Now, frame 240, against the picture's rings about its heart (the lead's measure, medians sRGB:
    // (33, 37, 53) at 110 to 160 px, (18, 24, 31) at 160 to 220; the vapour at its far left (23, 35, 34)). MEASURED,
    // the body's middle in rings of the same share of the cloud's width: 0.18 (12, 27, 44); 0.25 (17, 33, 53); 0.35
    // (24, 41, 62). 0.25 taken. The blue where the picture is green-grey is the frame's own light: no tint here.
    // Hurricane takes no row until its glass stands (a row moves no pixel there).
    tornado: { dense: 3, darkBase: 0.8, fill: 1.25, bright: 0.25 },
    // Fog's cloud in the glass (the lead's ruling of 3:08 AM MT, Dec 9, 2026: its OWN row; with none it took rainbow's
    // pale body, and approved Fog's is a grey, shaded vapour, darker than its air). Heavy rain's body with `bright` set
    // by one sheet. MEASURED on Desktop Now, frame 240, the vapour's lower body as a share of the air beside it (luma
    // 709; the picture's is 0.45, spread 0.36 to 0.55, and its clear glass 0.80): no row 1.38; bright 0.15 0.95; 0.10
    // 0.87 (0.66 to 1.05); 0.05 0.76 (0.54 to 0.94). The glass with no vapour in it stands at 1.03 itself, so the row
    // cannot reach the picture alone: 0.05 taken as the ruled step, still the pale side of the picture. The warm cast
    // where the picture is blue-grey is the frame's own light: no tint here.
    // A FULL EVEN BODY (Dec 12, 2026, 1:23 PM MT, order 278, the quality queue; decided by the vapour's builder): dense
    // 2.2 to 3.5, haze 3, milk 0.85, grain 0.4, as the rain's rows: the cloud holds one even grey mass where it was
    // near empty with the bank's strip seen through it. MEASURED on the close view (the body's box against the air
    // beside it, mean grey): 0.86 with this row; halving bright (0.025) gave 0.85 and air 0.25 gave 0.86, so neither
    // is what holds the body pale (the glass's own pale and the veil before it do): both left as they were.
    // THE BODY'S HEART DARKER (Dec 12, 2026, 4:02 PM MT; the lead's order of 3:08 PM, the cause before a form). MEASURED on the
    // close view, the glass's middle against the sky's 165: a black body of full cover with nothing before it 97 (the glass's own
    // light over it: not the vapour's), with the near wisps before it 122, with the body's own light as it stood 143; the picture's
    // heart 83 to 97 under a sky of 215. What is the vapour's: its own light (bright 0.05 to 0.02, air 0.45 to 0.2: 131) and the
    // near wisps before the glass (sheet.ts, VEIL.wisps: they, not the veil's two cards, were the 25).
    fog: { dense: 3.5, darkBase: 0.6, fill: 1.2, bright: 0.02, air: 0.2, haze: 3, milk: 0.85, grain: 0.4 },
    // Partly cloudy night's cloud in the glass (the world's builder's foreign line, Dec 11, 2026): with no row it took
    // rainbow's, and under the night's light() it stood as a dark knot before the crescent where approved Partly
    // Cloudy Night shows a pale moonlit body. bright: times the light. Starting numbers, by eye against the picture.
    // A FULL SOFT BODY (Dec 12, 2026, 1:38 PM MT, order 278, the quality queue; decided by the vapour's builder; SEEN
    // on the close view beside the picture: pale lilac threads where the picture holds one soft moonlit mass). Old
    // row: dense 0.9, darkBase 0.3, fill 1, bright 14. WRONG STILL: the picture's mass is greyer, dark underneath.
    // DARK UNDER, LIT TOP (Dec 12, 2026, 4:59 PM MT, order 278; the lead's row of 4:24 PM: one pale lilac mass where the
    // picture's is slate, dark underneath, lit on top). THE CAUSE, MEASURED on the close view, frame 600 (sRGB; heart, underside,
    // top): as it stood 123,133,168 / 96,107,141 / 131,142,173; with the sky's gain at nothing the body is black (2,3,7), with
    // the moon's at nothing it is as before: by night the body's whole light is the sky's fill, which reaches every place
    // alike, so no row of bright alone gives a top. The fill does fall with the shade toward the light's way (skyShade, the
    // share left in the deepest shade): shadeDepth 12 and skyShade 0.01 leave it on the skin toward the moon's way only,
    // lightFront 0 ends the lift of the face the eye sees (it made the whole face a lit side), darkBase 1 takes the fill
    // from the foot, and bright 30 holds the top (the old row's 10 lit a body that was all top). With it: 88,99,133 /
    // 46,56,83 / 155,165,193; the picture's 55,82,106 / 63,72,82 / 223,224,227. milk 0.65: at 0.8 the shade's deepest
    // place stood as one black knot in the left lobe, at 0.5 the body was threads. WRONG STILL: the top is lilac and under
    // the picture's silver white (the frame's light: no tint here); the lit side is the body's upper right (SEEN),
    // and the picture's is on the crescent's side, the upper left; a dark knot is left low in the left lobe.
    partly_cloudy_night: { dense: 2.5, darkBase: 1, fill: 1.3, bright: 30, shadeDepth: 12, skyShade: 0.01, lightFront: 0, haze: 2, milk: 0.65, grain: 0.4 },
    // The free bodies (./body.ts), each by its own name: starting numbers until its look is set against its picture.
    'clear-night-mist': { dense: 0.3, darkBase: 0, fill: 0.85, bright: 3 },
    // The fog's bank. THE AIM, MEASURED on approved Fog (Dec 7, levels as a share of the air's 227): the streak 0.70 to
    // 0.83 at the left, 0.50 to 0.64 at the right, 0.37 under the glass; darker than the air everywhere, no paler
    // fringe. The air's light is the frame's own; the bank takes a small share of it (bright). At bright 0.14 and
    // darkBase 0.1 the body stood at the air's own level and its top fringe 1.10 of it; at 0.09 and 0.5 the body stood
    // at 0.70 to 0.87 with its foot at 0.37 to 0.47, the picture's own darkest share. darkBase 0.3 was drawn and not
    // taken (the lead's word of 12:28 PM MT): paler on every share (0.73 to 0.91) and the line under the bank stood.
    // THE LINE UNDER THE BANK was `dense`: at 2.5 the body is whole at a hundredth of its cover, so its edge's fade was
    // spent in a few pixels (steepest step 8.5 levels a row). One sitting, 2.5, 1.2, 0.6: 1.2 has no line (4.8) and
    // still a body's foot; 0.6 is a smear. THE COST, a difference that stands: the foot's darkest row is 0.54 of the
    // air for the picture's 0.37, and 0.59 under the glass for 0.47. The dark is owed back by mass, not by a line.
    // DARKER (Dec 12, 2026, 12:24 AM MT, order 278; the row's WRONG STILL: paler than the picture's at its right end):
    // dense 2 to 3.5 and bright 0.12 to 0.09. MEASURED on Desktop Now, frame 240, the darkest row as a share of the
    // air over it: at the right (x 1900 of 2816) 0.56, was 0.67, the picture's 0.50 to 0.64; at the left (x 300) 0.73,
    // the picture's 0.70 to 0.83. The steepest step under the foot 3.2 levels a row (was 2.8; a line stood at 8.5).
    // BY NIGHT (Dec 12, 2026, 4:45 AM MT, order 278; SKY's note of 3:15 AM: under Fog's grey night sky the bank and
    // the cloud's inside stood black). `air`: the place's light does not stand under this share of the sky's own
    // light behind it; the creases, formDim and coverShade fall on it after, so the share is over 1 for a free body.
    // MEASURED on Desktop Now, frame 240, ui off, 10 PM: the bank 16,16,20 on a sky of 35,35,41 (was 8,8,10), the
    // cloud's inside 15,16,19 (was 9,9,12; the kind `fog`, air 0.45); 7 PM the bank 95,90,86 and noon 154,151,146,
    // as they were. One sitting, the bank at 0.6, 0.85 and 2 with the floor laid after the creases: 0.85 was a flat
    // band by day with no line in it, 2 a bank lighter than the sky. WRONG STILL: 0.46 of the sky by night for 0.82
    // by day; the bank's shaded underside is a little more even by day; the dark inside the glass under the lobes
    // (the sculpture's shade on the bank) stays 11,10,13.
    // THE HARD LOWER EDGE (Dec 12, 2026, 7:26 AM MT, order 278; KINDS' find of 7:01 AM on the close view of Fog, frame
    // 930: one dark flat band with a hard lower edge at its right). The edge was `dense` again (3.5 since the DARKER
    // step above): 3.5 to 2.2 softens it, and bright 0.09 to 0.04 holds the dark. MEASURED, the darkest row as a share
    // of the air over it, a strip of 120 px: the close view at x 400 0.786 (was 0.790) and at x 2300 0.784 (was
    // 0.785); Desktop Now, frame 240, at x 300 0.804 and at x 1900 0.775. One sitting, 1.8 with 0.07: softer still and
    // paler by 0.03, not taken. WRONG STILL: the band is flat, with no belt and no thin skirt as the picture has.
    'fog-bank': { dense: 2.2, darkBase: 0.5, fill: 0.9, bright: 0.04, air: 1.4 },
    // The haze off the hot sea and the smoke off the cold one (MOTION 3.17, 3.18), first makings: thin bodies with no
    // dark foot, lit by the frame's own light at its whole share. Starting numbers, read on Desktop Now, frame 180,
    // Dec 8: hot at 0.6 was a white slab on the water and at 0.1 is a pale veil; cold at 0.8 was a solid ribbon.
    // Hot's bright, Dec 11, 2026 (the lead's line of 3:03 PM MT gave the pale flat bar on Hot's line to the sky's seat;
    // this line is the sky's, in the vapour's file by order 278): at 1 the body, lit by the frame's own cool light
    // in an amber sky, stood as a pale level bar over the line (199, 155, 147 of 255 on a sky of 201, 129, 85,
    // MEASURED on Desktop); 0.35 was drawn and still read as a bar; at 0.2 it is a faint warm strip.
    // HOT'S HAZE AS STEAM OFF THE SEA, a first form, Dec 11, 2026 (the lead's fault row D545: no rising columns; the
    // film's shot 11 showed a strip of dark cool threads on the line where the picture has pale steam). The cool cast
    // was the sky's fill (zenithShare times skyGain): the row takes a small share of it (skyGain 0.05; sunGain as it
    // stands), so the sun's own warm light, low and behind the body, is what it is seen by, and bright goes with it.
    // Read by stills on Desktop Now, frame 240: skyGain 0.4 with the horizon's share alone was still pale lilac.
    // 11:03 PM MT: skyGain 0.05 to 0.02, sunFloor 0.25, dense 0.45 to 0.3, bright 1.5 to 1.1 (the row's note below, HOT'S STEAM IN PATCHES).
    'hot-haze': { dense: 0.3, darkBase: 0, fill: 0.9, bright: 1.1, skyGain: 0.02, sunFloor: 0.25, milk: 0.75 },
    'cold-sea-smoke': { dense: 0.4, darkBase: 0, fill: 0.9, bright: 1.5, milk: 0.75 },
    // The body inside the Storm tower's shells (the lead's order of 7:00 PM MT): the thunderstorm's own numbers to start,
    // its share of the small lights with them (`near`, the lead's order of 12:20 AM MT, Dec 7): the tower's strike is
    // among light()'s nearby lights now (the world's, ../pipeline.ts, strikeLights; ruling C of 7:08 PM MT). No lamp
    // of the body's own: with no strike in the frame the share reads nothing.
    'storm-tower': { dense: 3, darkBase: 0.8, fill: 1.25, bright: 0.6, near: 0.2, slope: 0 },
    // The clouds inside the jars of Places (the land's, ../land/dome-inside.ts; approved 16): the fog's pale puff and the
    // storm's dark one, lit from under by the jar's own light (`near`). Read on Desktop stills at frame 600, Dec 8, 2026.
    // The puff (the lead's D1757 item 4, Dec 14, 2026: not a plain white body): bright 1.6 to 0.9 (0.45 since the lead's D1834, below), darkBase 0.25 to 0.7, milk 0.75, so its
    // base is in shade and its heads are under the frame's white (SEEN beside the rows above it, Desktop Fog 1 PM, frame 240).
    // THE PUFF AS A HEAP (lab, Dec 14, 2026, 9:21 AM MT; the lead's D1757 item 4; beside the approved Seattle jar, Desktop Fog 1 PM, frame
    // 240, eight rounds of six rows): dense 3 to 5, darkBase 0.7 to 1, bright 0.9 to 0.75, milk 0.75 to 0.6 and shadeDepth 3, with the
    // body's own row below: rounded heads, a level base in shade. At milk 1 with a coarse tile the heads were ruled in rings.
    // THE PUFF'S UNDERSIDE AND REST (lab, the lead's order of 12:36 PM, item 4, Dec 14, 2026, 5:22 PM MT). On Desktop the puff stood a dark
    // grey heap, darker than the sky, at frames 204 to 216 of the way to Places, and a grey cloud with a dark underside at rest (MEASURED,
    // Desktop Fog 1 PM, the body's px against the sky patch beside the jar, mean and darkest tenth: frame 206 0.60 and 0.30, frame 240 0.92
    // and 0.46; the kept body it takes over from stood 0.78 at frame 200, so the vapour DARKENED before it paled). darkBase 1 to 0.6,
    // shadeDepth 3 to 1.5, bright 0.45 to 0.6: frame 206 0.81 and 0.51, frame 240 1.16 and 0.77, its lightest tenth 1.38 and its
    // lightest px 232 of 255, so no white is cut and the heads keep their form (MEASURED, the same sitting; SEEN beside approved 16's
    // Seattle jar on iPad and on iPhone at frame 240). `keptTone` is not moved: the puff now starts at the kept body's own tone.
    // THE EGG ACROSS THE PUFF (lab, the lead's word of 6:46 PM MT on cab29d1c: "a darker flat band across its middle"). The band was
    // the long shade: it is counted through the sculpture's ring of round bodies (../glass/vapour.ts, vBlob), which are not this body's
    // masses, so an egg with a hard edge stood across the puff's middle, darker than the body round it at `skyShade` 0.02 and paler at
    // 0.3 (the fill in the long shade stands raised, zenithFar). The body's row says `noFar` 1 (the bodies' rows below; ./body.ts hands
    // it as uVNoFar): no long shade for it, its own six steps toward the light stay. SEEN in three sittings of five rows, iPad, frame
    // 214, 10 PM, 7:42 PM and 1 PM: no egg at any of the three; the lobes keep their own shade. `skyShade` 0.12, where the vapour's
    // 0.02 stood: with no long shade, 0.02 left the lobes' far sides dark at 7:42 PM and 0.2 near flat (MEASURED there, the body's
    // darkest tenth against the sky patch at 0.02, 0.06, 0.12 and 0.2: 7:42 PM 0.57, 0.64, 0.74, 0.85; 1 PM 0.68, 0.74, 0.80, 0.87;
    // 10 PM 1.77, 1.88, 1.98, 2.02).
    'jar-puff': { dense: 5, darkBase: 0.6, fill: 1, bright: 0.6, milk: 0.6, shadeDepth: 1.5, skyShade: 0.12 },
    'jar-thunder': { dense: 3, darkBase: 0.8, fill: 1.25, bright: 0.25, near: 0.3, sunGain: 1, skyGain: 0.8 },
  } as Record<string, VapourKind>,
  defaultKind: 'rainbow',

  // THE BODIES THAT STAND BY THE VAPOUR'S OWN DRAWER (./body.ts; the lead's orders of 4:52 and 7:00 PM MT, Dec 6): the
  // mist round the crescent first. A body's row here and its kind's row above go by the one name. `free`: how far the
  // body stands as a mass with no glass round it (the text's own forming, 0 a wall's cut edge, 1 the mass free of its
  // glass: it falls to nothing well inside its outline). `join`: how round its masses join, times the largest one's
  // radius. `grain`: how many times finer its read than a body of the cloud's width (1 where left out).
  // `steps`: the share of the layout's steps its march takes (1 where left out; a thin body needs fewer).
  // `flat`: the body is drawn this share of its height (1 where left out): its masses are round in the march's frame
  // and flat in the world. `long`: and drawn this many times its length across, the same way (a bank: its read is
  // drawn out along it with it; 1 where left out). `tile`: its read's tile, times VAPOUR.tileM (1 where left out). `travel`: how many whole
  // lengths of its read pass through it a loop at 3 mph, left to right (MOTION 2, a Stream; none where left out).
  // `section`: a body far longer than it is high and deep (a bank) is crossed through its section, not along its
  // length: its march's length is at most this many times its section's diagonal (left out: the hull's own diagonal,
  // as the mist and the tower march). MEASURED on the fog's bank, Desktop Now, frame 240 (Dec 7): by the hull's
  // diagonal 8 of a capture's 48 steps fell inside the bank and it stood in terraces.
  // mirrorSteps: the share of the march's steps a body takes in the mirror (the cloud's own takes half there).
  // leastSteps: no pass of a body marches with fewer.
  // THE HALF-SIZE MARCH OF A BODY (the lead's ruling of 8:27 PM MT, Dec 6: a free body costs no more than 3 % of a
  // frame). MEASURED on the live Desktop page of clear_night (the mist, 2816x1584, 48 steps): the body's draw in the
  // picture behind 189 ms, at half the steps 147 ms: the cost is by the pixel, not by the step. So a body marches at
  // halfSize's own share of its pass (the cloud's: live at half size, a capture whole) into a small target of its own
  // and is laid up on its hull by the plain smooth read (a body with no wall has no edge to keep: ./body.ts).
  // THE DOOR BEHIND THE PRELOADER (kit/03-METHOD.md part 16; ./body.ts, `warm`). doorWaits: where the browser builds a
  // program off the main thread, how many calls of the door answer "more" with nothing made while the card builds
  // it, before the door draws it anyway and so waits for it on the main thread (as a browser with no such way does at
  // once). A count of calls, not a time: a caller that meets the door again without going back to the browser uses up
  // the count in no time and is held by nothing; one that calls once a frame gives the card 4 s at 60 frames a second.
  // mirror: whether a body stands in the mirror, by layout and level (1: it does; 0: it leaves it), the lead's ruling
  // of 10:48 PM MT, Dec 6, the same rows as the stage's tower and rod: out at `low` on every layout and at `medium` on
  // iPhone, in at `high`; a capture always has it. A number alone: no text changes and nothing is made at a step.
  body: {
    mirrorSteps: 0.5, leastSteps: 8, doorWaits: 240,
    mirror: { desktop: { high: 1, medium: 1, low: 0 }, ipad: { high: 1, medium: 1, low: 0 }, iphone: { high: 1, medium: 0, low: 0 } },
  },
  // THREE WORDS OF A ROW, Dec 11, 2026 (the visitor's sweep, the kinds' builder, 3:41 PM MT: Cold's smoke one flat white
  // lens on the line, Hot's haze one level strip, Fog's bank one flat dark smear; MEASURED the same at every level).
  // `square`: the row's reads stand square on the picture (../glass/vapour.ts, uVWide): a body drawn out along its
  // length had its reads drawn out with it, 2 to 8 times, and so a ruled top and level streaks. Its `travel` is then
  // held to whole shares of a tile (./body.ts), so the loop still closes; the rows say the travel that keeps the speed
  // they had. `even`: over 0, the body stands at that one thin fullness all through its masses and takes its outline
  // from them, not from the one cloud form laid across its box (one lens in the box's middle); thin, so the reads
  // open it into wisps and curls (a free body's gaps were evened out whole). `under`: the share of its lift a body
  // keeps under type (0 where left out: the lead's ruling of 8:46 AM MT, Dec 8, the lift falls to nought): with none
  // kept, Cold's smoke stood only in the frame's middle third, a lozenge with round ends; at 0.45 it runs the whole
  // line, dimmer at the sides (DECIDED BY the vapour's builder under order 278; the lead's to overrule).
  // STARTING NUMBERS, each read by stills on Desktop Now, frame 240: Cold tile 1, even 0.4, dense 0.9 (at tile 0.5 the
  // wisps were fur, at even 1 a milky slab); Hot the same row, dense 0.6 at its bright 0.2 (a faint veil of threads);
  // Fog tile 2, even 0.3, dense 3, bright 0.12 (at even 0.45 and tile 0.6 a solid dark slab; at 0.38 and 1.2 a furred
  // band). WRONG STILL: the wisps are thread-like, not billows; Cold's bank is thinner and lower than the picture's.
  // `masses`: a free body's soft masses in shares of the box its object is handed with (x, y, z of the half width, half
  // height and half depth from the box's middle; the radius of the box's height). A row with none is a body another
  // seat hands its masses to (the Storm tower's).
  bodies: {
    // The curl of mist round the crescent (MOTION 3.21; approved Clear Night: a faint plume in the crescent's bite,
    // low, thickest by the inner rim and thinning away up and to the right). SEEN (close view, frame 240, Dec 6):
    // `join` stays small. The march runs inside each mass's ball padded by boundPad joins; where three or more masses
    // meet, the wall's rounder hollow (wallJoin) swells past that pad and the body is cut along a ball: a hard arc
    // with a bright line on it at join 0.6 and 0.25, none at 0.1. Thin `fill` (0.45) shows the rolls as hairlines.
    'clear-night-mist': { free: 0.75, join: 0.1, steps: 0.5, masses: [[0.08, -0.4, 0, 0.42], [0.3, -0.45, 0, 0.5], [0.52, -0.4, 0, 0.46], [0.72, -0.3, 0, 0.36], [0.4, 0, 0, 0.36], [0.52, 0.35, 0, 0.3], [0.38, 0.6, 0, 0.22], [0.64, 0.1, 0, 0.28]] },
    // The Storm tower's body: its masses are the stage's (towerBody, src/world/stage/tower.ts), handed with the call. It
    // stands inside glass, so the wall is its edge (free 0). Starting numbers: no picture of it is drawn yet.
    'storm-tower': { free: 0, join: 0.2 },
    // The jars' clouds of Places. The thunderhead: inside glass, so the wall is its edge (free 0). THE PUFF (the lead's D1745 item 3 and
    // D1757 item 4, Dec 14, 2026: it ended as a plain white marbled body with a round ball at its right end): free 1, so each mass falls
    // to nothing inside its outline and the curl the wall's cut edge drew is gone (SEEN, Desktop Fog 1 PM, frame 240, six rows tried);
    // the right mass came in from 0.55 to 0.3, where the free fall leaves it joined to the body and no ball of its own. `keptTone`: the
    // tone the body is held at while a kept body stands in its seat (THE KEPT BODY'S TONE above), by eye against the kept Fog sculpture.
    // A DIMMING OF THE BODY'S OWN ANSWER (lab, the lead's D1834, Dec 14, 2026, 1:55 PM MT; ../glass/vapour.ts, uVTone): the share the
    // body's own light and shade are dimmed to while a kept body stands in its seat, so its form stands at every frame and it is as dark
    // as the kept body by day and by night with no light handed. It was a flat tone laid over the cover: a flat card (SEEN, the lead's eye).
    // BY NIGHT (lab, the lead's order of 12:36 PM, item 2, Dec 14, 2026, 4:08 PM MT). `nightLit`: the share of itself the body's light
    // grows by at full night (./body.ts: by the glass's night share of a fixed light, read and never written; by day to the bit). At
    // 10 PM the puff stood a near-black heap on the navy air from frame 204 to rest on both sizes (SEEN): under Fog its light is the
    // sky's fill alone by day and by night (sunGain 0.5 to 3.1 drew the same, SEEN), and the night's fill is far lower against the
    // night's own sky than the day's against the day's, so no number of its kind's row lifted the night without whitening the day
    // (skyGain, bright, darkBase and air tried in five sittings, both hours side by side). SEEN at rest, 10 PM, iPad and iPhone, in one
    // sitting: 1 and 2 still a dark heap, 4 a dim grey cloud about as light as the jar's pool, 8 paler than the pool.
    // 5 to 3 with the row's lighter underside (item 4, 5:22 PM MT, THE PUFF'S UNDERSIDE AND REST): at 5 a pale cloud lighter than the
    // pool, at 3 a dim blue grey cloud with its hollows lifted, at 2 dimmer (SEEN at rest, 10 PM, iPad, one sitting).
    // 3 to 6 (item 2 again, 6:17 PM MT): at 3 a dark flat slab stood across the middle of the cloud at 10 PM (SEEN, iPad, frame 208); at 6
    // the slab is softer and the cloud a pale blue grey (MEASURED there, mean and darkest tenth against the sky patch: 3 2.07 and 1.30,
    // 6 2.52 and 1.51, 10 3.05 and 1.81). The slab still shows at 6.
    // THE PUFF AS A HEAP (lab, Dec 14, 2026, 9:21 AM MT): the five masses drew a ragged white tuft a quarter of the jar wide (the free fall
    // took most of each). `even` 0.4: the body takes its outline from its masses, so the heap is theirs: five along a level floor, three
    // heads over the gaps between them (a head straight over a floor mass drew a teat under the base, SEEN). tile 1.5 and join 0.04:
    // heads that stay apart; at join 0.1 they ran to one loaf. About six tenths of the jar wide and half as high, the approved jar's.
    // THE CREASES (lab, the lead's D1757 item 6, 10:52 AM MT): at tile 1.5 the read's coarse swirls stood on the heads as pale slanting
    // strokes (SEEN, iPad Fog 1 PM, frames 228 to 240; eight rows tried on iPad, twenty-five on Desktop beside the approved jar). tile 3
    // and grain 2: the read is fine against a head and the strokes are gone (tile 4 with no grain: gone too, but the heap stood small
    // and soft as blurred balls; grain 2 with tile 2: fine upright streaks under the heads). even 0.36: the outline lumps a little
    // (0.2 and under: the body thins to a wisp). The row leans as the picture's: low and long to the left, the top right of the
    // middle; the right end's mass is small and low (0.62, radius 0.22) under its head, so no ball stands at that end.
    // WRONG STILL: no heads as small as the picture's, its base rounder than the picture's flat one; the jar's floor has no fog of its own.
    // THE PUFF'S OWN WHITE LIGHT (lab, the lead's D1896, Dec 14, 2026, 8:35 PM MT: "a cool white light of the puff's own at dusk (as it
    // has by night), aimed at the picture's figures in that box, blue over red"). CAUSE (the land seat's knock-out, and my own read of
    // the same box): under another kind's dusk sky the warm sun tints the puff tan and its shade stands navy. `white`: [how many times
    // the light's own strength, the share of the zenith's own tint in the white]; `whiteDeg`: the sun's height, degrees, under which
    // the turn is whole and over which it is none (./body.ts hands them as uVWhite and uVWhiteAt; ../glass/vapour.ts turns the light
    // after the sun and the sky are summed, before a flash's own light). The tint is the frame's zenith, read and not written: cool
    // under a blue dusk sky, plain white under Fog's own grey one. A FIXED COOL TONE WAS TRIED FIRST AND IS OUT ([1.44, 1.5, 2.04]: the
    // box read 132, 135, 151, and under Fog's own grey sky at 7:42 PM the puff stood blue beside a grey kept mound, SEEN).
    // MEASURED, iPad Places, frame 240, the box x 590 to 620, y 455 to 465 on the Fog jar's cloud at 7:42 PM (approved 16: 133, 136,
    // 153; before 135, 110, 116), by sittings: [1.35, 0] 129, 129, 132; [1.35, 0.5] 116, 132, 168; [1.35, 1] 103, 136, 191;
    // [1.6, 0.3] 129, 139, 164; [1.5, 0.18] 129, 135, 152; [1.55, 0.2] 130, 137, 155. Under Fog's own sky at 7:42 PM the cloud reads
    // 165, 165, 166 where it read 146, 146, 150 (sky 93, 93, 97). One row, the Fog jar's puff alone.
    'jar-puff': { free: 1, join: 0.04, grain: 2, steps: 0.5, even: 0.36, tile: 3, keptTone: [0.4, 0.4, 0.41], nightLit: 6, noFar: 1, white: [1.55, 0.15], whiteDeg: [12, 20], masses: [[-0.8, -0.38, 0, 0.2], [-0.52, -0.32, 0.05, 0.32], [-0.14, -0.3, 0, 0.4], [0.28, -0.3, 0, 0.4], [0.62, -0.36, 0, 0.22], [-0.36, 0.02, 0, 0.32], [0.1, 0.26, 0, 0.44], [0.44, 0.04, 0, 0.34]] },
    'jar-thunder': { free: 0, join: 0.1, steps: 0.5, masses: [[-0.6, -0.25, 0, 0.3], [-0.2, -0.3, 0.1, 0.36], [0.25, -0.3, 0.1, 0.36], [0.62, -0.25, 0, 0.28], [-0.3, 0.2, 0, 0.36], [0.12, 0.28, 0, 0.38], [0.45, 0.1, 0, 0.3], [-0.05, 0.5, 0, 0.26]] },
    // THE FOG'S BANK (MOTION 3.12; approved Fog: one long grey streak across, through and behind the cloud at its
    // lower third, soft at every edge, pale and high at the left where it leaves the frame, thick and dark at the
    // right where it ends). Each number read by stills on Desktop Now, frame 240, Dec 7. Eight masses in a row
    // (bank()), the first and the last of next to no size (THE STEPPING MASSES, ./body.ts: the six between them are
    // the bank at rest, one is born and one dies); drawn at 0.428 of its height (flat), or round masses make a row of
    // heads and not a streak, and 2.25 times its length (long), or eight masses make a bar shorter than the frame
    // with both its ends in it (the first making's); grain 6 keeps a mass's radius near the depth its edge fades
    // over (formSoftM), so no edge is cut (at 12 the bank was a hard block; at 5 its smaller masses stood apart as
    // puffs). THE ROW: 0.275 of the box's half width apart, so the first full mass stands at the frame's left edge on
    // Desktop and the bank ends at 0.87 of its width (the picture's at 0.89); each place to the right a tenth of the
    // middle radius larger, so the right is the deeper and the darker end (MEASURED: left 0.80 to 0.67 of the air,
    // right 0.54 to 0.59; the picture's 0.83 to 0.70 and 0.64 to 0.50; made thinner to the right it was the paler
    // there, 0.72 for 0.50); and each place lower, so the bank rises to the left as the picture's does and its right
    // end stands in the cloud's lower third with its foot at the glass's (sunk further it read as the cloud's
    // shadow). tile 0.275 and travel 1: one length of the read a loop at 3 mph, which drawn `long` is one place of
    // the row, so the read and the outline go at one speed: MOTION's "far bank 2% of the frame's width per beat" on
    // Desktop. Its masses stand INSIDE the box the stage hands, as they are drawn (the lead's ruling of 10:40 AM MT,
    // Dec 7), in shares of it: the box as it stood at 1:03 PM MT (4.800 by 0.590 by 1.200 m, up to the sculpture's top).
    // small 0.6 (the lead's order of 4:28 PM MT, Dec 7: the bank's live cost under 3 % of a frame on all three sizes): the
    // share of the half size the row's march is drawn at on a live page; a capture marches whole all the same, so no
    // capture still and no film frame moves by it. The cost is by the pixel, not by the step (above; MEASURED again on
    // tree d8cffe97, the body's two draws each timed by a one-pixel read before and after, live at level low: Desktop
    // 12 steps 100.5 ms, forced to 8: 77.2, to 4: 55.7 ms of a frame of about 2,100 ms, so no count of steps the
    // settings allow brings it under 3 %; iPad 50.9 ms at its 8). At 0.6: iPhone low 5.6 + 1.2 ms (0.82 %; was
    // 1.57 %), iPad 20.2 + 3.8 ms (1.43 %; was 3.02 %), Desktop 39.6 + 5.0 ms (2.11 %; was 5.04 %). At 0.7 Desktop
    // stood at 2.79 %. What the eye pays: the fringe's fine speckle is laid up softer and the lens's lumps a little rounder.
    // THE BANK BILLOWS (Dec 11, 2026, 9:51 PM MT; the lead's fault row: darker with no billows, its torn top paler than
    // the air; SEEN on main: one level streak of threads with a ruled top). By stills on Desktop Now, frame 240: even
    // 0.3 to 0.47 and dense 3 to 2 (a soft body, not threads), the places up and down and large and small by turns
    // (BANK_FOG), flat 0.428 to 0.6 (a thicker bank; the row's middle 0.56 to 0.4 of the box's half height, so
    // every mass still stands inside the box), bright 0.2 to 0.12 (at 0.2 with dense 1.2 the bank stood paler than
    // the air). At flat 0.6 the reads stand 4 to a tile along the bank (were 5), so the travel is held to a quarter
    // of a tile a loop; tile 4 to 3.2 keeps the speed (0.25 of 3.2 is 0.2 of 4). At flat 0.45 inside the box: one
    // smooth level lens. WRONG STILL: paler than the picture's at its right end, its foot a firm line, no ragged wisps off its top.
    // THE EDGE (Dec 12, 2026, 12:24 AM MT): grain 6 to 4.5, so a mass's edge fades over more of its radius, and tile
    // 3.2 to 2.4, so the read keeps its size and its speed in metres (3.2 / 6 is 2.4 / 4.5). THE FOOT STANDS, by ten
    // stills on Desktop Now, frame 240: the foot sags and rises with the masses only when a read is a third longer
    // along the bank (tile 3.2 at grain 4.5, or grain 4), and a read's length is what the bank travels a loop, so
    // that form goes a third faster than MOTION's 2 % of the frame's width a beat; with five reads to a tile (flat
    // 0.5, or long 2.7) the band is level again. WRONG STILL: its foot a level edge (the picture's fades into mist
    // over the sea; here the air under it is clear), no ragged wisps off its top.
    // gone 60 (the lead's ruling D1515, Dec 13): the bank is a piece of the level view. It leaves in a line as the
    // camera tilts down and is gone at the Map's own tilt (config/showcase.json, camera.map.pitchDeg; the two are
    // held together in tests/cloud-body.test.ts). Left on the Map it stood behind the tab pill as a dark blotch at
    // 9:30 PM and a grey slab at noon (Desktop 960x540, frame 240).
    'fog-bank': { free: 1, join: 0.1, steps: 0.5, small: 0.6, grain: 4.5, flat: 0.6, long: 2.25, section: 1.25, tile: 2.4, travel: 0.14, even: 0.47, square: 1, gone: 60, masses: BANK_FOG },
    // THE HAZE OFF THE HOT SEA AND THE SMOKE OFF THE COLD ONE (MOTION 3.17: "haze rises off the water in slow leaning
    // columns"; 3.18: "sea smoke at the horizon rises, leans and curls", a stream). First makings by the bank's own
    // way: a row of heaps on the floor of the box as the stage hands it (heaps()), drawn long so that they join, crossed
    // through their section, the read travelling by whole lengths a loop, marched small on a live page as the bank.
    // The fineness keeps a heap's radius near the depth its edge fades over; each was read by stills (Dec 8) on the
    // boxes first handed (hot 1.54 by 0.06 m, cold 143 by 2.1 m), as `grain` and `long`: hot at grain 12 and long 4.5
    // stood as four smudges apart, at 7 as one veil; cold at grain 30 and long 12 as four lenses apart, at 48 a ribbon
    // with a cut edge, at 40 and 16 one soft streak. THE ROWS FOLLOW THEIR BOX (the lead's order of 5:27 AM MT, Dec 8):
    // those two words went with the box's width over its height (another box asked others), so the rows say the same
    // fit by the box's own form (./body.ts, bodyScene): `high`, the box's height in metres of the march (0.6 * grain *
    // height / width: hot 0.2785, cold 0.3516 on the first boxes), and `across`, the share of the box's width a heap
    // as high as the box reaches each way (long * height / width: 0.2708, 0.2344); on the boxes the lead ruled at
    // 5:22 AM (48 by 0.87 m, 143 by 4.0 m) the eye's fit by stills was 0.2845 and 0.2736, 0.3507 and 0.2338, so the
    // round words below stand for both. WHAT THEY ARE NOT: columns that rise (the read travels across, not up), and
    // no taller than their boxes (the stage's numbers, not moved here).
    // THREE MORE WORDS OF A ROW, Dec 11, 2026 (Hot's steam). `upright`: a square row's reads are taken this many
    // times finer again along the length, so they stand taller than wide. `lean`: the read is sheared this far along
    // the length a tile of height (../glass/vapour.ts, uVUp). `rise`: whole tiles the read climbs a loop, so the loop
    // closes (MEASURED: frame 240 against 720 at the grain's floor). Hot, by stills on Desktop Now, frame 240: even
    // 0.4 was hair-fine threads, 0.55 and over a smooth milky slab with no read; 0.47 with dense 0.45 is a soft
    // mound the reads still mark. WRONG STILL: mounds with marbled curls, not columns.
    // COLD'S SMOKE AS TUFTS (Dec 11, 2026, 9:34 PM MT; the lead's fault row: lower and dimmer than the picture's risen
    // bank; SEEN on main: one marbled ribbon with a ruled top). By stills on Desktop Now, frame 240: `high` 0.35 to
    // 0.22, so a heap's edge fades over a larger share of it and the top is soft; `across` 0.3 and heaps tall and low
    // by turns (HEAPS_COLD), so tufts stand over one low band (at across 0.235 with lower heaps: patches apart);
    // dense 0.9 to 0.6; even 0.47, upright 2, lean 0.6, rise 1 as Hot's steam (even 0.52 with upright 4: one level
    // bar of milk). The box's top 3.2 to 5 degrees (src/scenes/cold/settings.ts). WRONG STILL: threads drawn out
    // level in the tufts, no glow under the sun, dimmer than the picture's.
    // COLD'S SMOKE STANDS ON THE SEA (Dec 11, 2026, 11:19 PM MT; SEEN on the head before: a grey marbled band over the
    // line with a firm foot on it and threads drawn out level). By stills on Desktop Now, frame 240: the box 2.5
    // degrees under the line to 5.5 over (src/scenes/cold/settings.ts); the read as Hot's steam (upright 2 to 3, lean
    // 0.6 to 1: strands that lean, not level threads), across 0.3 to 0.24 (tufts with thin air between), even 0.485,
    // dense 0.6 to 0.4, bright 1 to 1.5 (white, as the picture's). With the box lowered alone and bright 1.5: one
    // heavy white slab of level threads. under 0.45 to 0.3: half again brighter, it keeps under type what it kept. WRONG STILL: no wide glow rising over the line under the sun, the tufts
    // lower and wispier than the picture's soft columns, a lilac cast where the smoke is thinnest.
    // HOT'S STEAM IN PATCHES ON THE WATER (Dec 11, 2026, 11:03 PM MT; the lead's fault row: Hot has no rising columns;
    // SEEN on main: one white marbled ribbon over the line, white-blue on the amber air). By stills on Desktop Now,
    // frame 240: the box 3 degrees under the line to 3 over (src/scenes/hot/settings.ts), so the steam stands on the
    // sea as the picture's does; `across` 0.31 to 0.21 and HEAPS_HOT uneven, so it stands in patches with thin air
    // between (each place shows far narrower than its reach, its edge fading: at 0.06 lone round puffs, at 0.14 and
    // 0.18 five even plumes apart, at 0.25 one band again); even 0.485 (softer curls; at 0.5 no read left). Its
    // light: the fills are the air's own, blue beside this sky's amber (at skyGain 0.5 with the horizon's share the
    // steam was lavender), so the kind takes next to none of them (skyGain 0.02) and the low sun's own light at every
    // angle (sunFloor 0.25; sunGain not raised), bright 1.5 to 1.1 (at 1.5 it was written white). At tile 6 and
    // upright 5: one level band with rings. WRONG STILL: curls marbled inside the patches, no columns that stand
    // taller than wide, the patch under the sun no brighter than the others, cream where the picture's is gold.
    // Dec 12, 2026, 3:27 AM MT: the box 4.5 degrees under the line to 1.8 over (src/scenes/hot/settings.ts): on the water, not
    // across the line. Read on the way, frame 240: bright 0.55, grey-mauve lumps; skyGain 0 with sunFloor 0.4, and bright 1.6
    // with sunFloor 0.05, the same cream (the sun's own light here is cream, 138,115,90 on a dense dim body): the row stands.
    // THE MIST'S MILK (Dec 12, 2026, 3:55 AM MT; SEEN on main: Hot's steam and Cold's smoke marbled, curls and level
    // streaks drawn hard inside each patch, where the pictures' mist is soft). The two kinds' rows take `milk` 0.75
    // (the kinds above): their gaps, threads and creases even out by that share all through, the thin edge with them
    // (a thin free body is all edge, so the glass's own evening left it whole). By stills on Desktop Now, frame 240:
    // Cold at 1, smooth lens blobs with no wisp left; at 0.75 soft tufts with faint threads. Cold `across` 0.3 and
    // 0.27 with it: one risen bank, closer to the picture on Desktop, but on iPad a white mass behind the ring's
    // "3 PM" and "4 PM" places and the snowflake's foot: left at 0.24. WRONG STILL: patches, not one low glowing
    // band; no glow under the sun; Hot's are cream, not gold (the sun's own light here is cream).
    'hot-haze': { free: 1, join: 0.1, steps: 0.5, small: 1, high: 0.28, across: 0.21, section: 1.25, tile: 3, travel: 0.275, even: 0.485, under: 0.45, square: 1, upright: 3, lean: 1, rise: 1, masses: HEAPS_HOT },
    'cold-sea-smoke': { free: 1, join: 0.1, steps: 0.5, small: 1, high: 0.22, across: 0.24, section: 1.25, tile: 3, travel: 0.275, even: 0.485, under: 0.3, square: 1, upright: 3, lean: 1, rise: 1, masses: HEAPS_COLD },
  } as Record<string, { keptTone?: readonly [number, number, number]; nightLit?: number; noFar?: number; white?: readonly [number, number]; whiteDeg?: readonly [number, number]; gone?: number; free?: number; join?: number; grain?: number; flat?: number; long?: number; high?: number; across?: number; section?: number; tile?: number; travel?: number; steps?: number; small?: number; even?: number; under?: number; square?: number; upright?: number; lean?: number; rise?: number; masses?: readonly (readonly [number, number, number, number])[] }>,

  // THE NOISE: one tiling 64x64x64 texture of four channels, made at load from the seed (./noise.ts).
  noise: { size: 64, bodyPeriods: [4, 8, 16], wispPeriods: [8, 16, 32], threadPeriods: [4, 8, 16], grainPeriods: [8, 16, 32] },

};

/** The rows whose bodies stand in a jar on the stage, before every body of the world: their parts are registered, and so drawn, after the others (./parts.ts, bodyRowsInOrder). */
export const JARRED: readonly string[] = ['jar-puff', 'jar-thunder'];

/**
 * THE FACE AND THE STEP. How far the body's face in depth is widened either side of its ramp (shares of the mass's half
 * depth) where a frame marches fewer steps than capture: the ramp's own width times the ratio of capture's steps to the
 * frame's, less the ramp itself, halved. 0 at capture's count, so capture draws as it drew. By the step's length alone:
 * no number per kind. The shader reads it as uVFace (../glass/vapour.ts), the model as its own march's count (model.ts).
 */
export const vapourFace = (steps: number): number => 0.5 * (VAPOUR.depthOut - VAPOUR.depthIn) * Math.max(VAPOUR.steps.capture / steps - 1, 0);

export function kindOf(name: string | undefined): VapourKind {
  return VAPOUR.kinds[name ?? VAPOUR.defaultKind] ?? VAPOUR.kinds[VAPOUR.defaultKind];
}
/** A kind's whole row: what the kind sets, and VAPOUR's own number wherever it sets none. What the uniforms and the model read. */
export function kindSet(name: string | undefined): VapourKindSet {
  const k = kindOf(name);
  return {
    dense: k.dense, darkBase: k.darkBase, fill: k.fill, bright: k.bright,
    sunGain: k.sunGain ?? VAPOUR.sunGain, sunFloor: k.sunFloor ?? VAPOUR.sunFloor, skyGain: k.skyGain ?? VAPOUR.skyGain, skyShade: k.skyShade ?? VAPOUR.skyShade,
    zenithShare: k.zenithShare ?? VAPOUR.zenithShare, horizonShare: k.horizonShare ?? VAPOUR.horizonShare, seaShare: k.seaShare ?? VAPOUR.seaShare,
    shadeDepth: k.shadeDepth ?? VAPOUR.shadeDepth, lightFront: k.lightFront ?? VAPOUR.lightFront, near: k.near ?? 0, slope: k.slope ?? VAPOUR.slopeShade, haze: k.haze ?? 1, milk: k.milk ?? 0, air: k.air ?? 0, grain: k.grain ?? 0, clear: k.clear ?? 0,
  };
}
