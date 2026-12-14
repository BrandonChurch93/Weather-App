// THE PILLARS' WISP (kit/spec/MOTION.md 7.4: "In each a white wisp climbs from foot to top; the pillar for TODAY leads, at
// full brightness, the others at 70%"; approved 03). Its first making (the lead's ruling of 7:10 AM MT, Dec 8, 2026, on the
// sixth sitting's form): not the cloud's march. One upright card inside each of the frame's pillars with a small text of its
// own: ONE veil of smoke about a centre line that wanders and stands off the pillar's middle, two curling strands each spread
// into a feather and thinned where the frame's own noise tile is high. Everything travels as one function of the height less
// the loop's share, by whole tiles a loop, so the loop closes by construction and nothing is blended between two states.
// It has no object of its own: it reads the frame's pillars (box, place, scale, arrival, day; the stage's, read and never
// written) and the frame's own light and noise (the very uniforms the glass's dress holds, `glassOfFrame`) and writes none.
// It is drawn after the glass (the pass `front`) WITH the depth test: each point of the card is tested at a depth nearer the
// eye by more than the pillar's half depth along its own ray, so it stands on the eye's side of the pillar's near wall, keeps
// its place on the screen, and whatever stands before that wall hides it. No lamp and no tint of its own: the sun's colour
// and the sky's fill at the horizon, each as the frame holds it.
// THE BLIZZARD'S PLUME (the lead's ruling of 5:20 PM MT, Dec 8, 2026) is the same text and the same drawer on cards of
// its own row (`PLUME`), laid along the wind in the box the stage hands; four numbers of the text are one uniform
// (`uStreak`), so each row hands its own and the wisp's are the numbers that stood in the text.
import { HURRICANE } from '../glass/hurricane';
import { eventGone, eventStands } from '../dust/events';
import { STREAMS } from '../glass/streams';
import { TORNADO } from '../glass/tornado';
import { MOTION } from '../shared/motion';
import { Camera, DoubleSide, Euler, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, PlaneGeometry, Scene, ShaderMaterial, Vector3, Vector4, type WebGLRenderer } from 'three';
import type { WorldFrame, WorldObject } from '../../core/frame';
import type { PartContext, PartDrawer, PartPass } from '../index';
import { glassOfFrame } from '../glass/dress';
import { TYPE_PX_AT } from '../glass/vapour';
import { GUARD } from '../shared/glsl';
import { SHADE_GLSL } from '../shared/shade';
import { handedOn, jarredOn } from './index';
import { bodyModel } from './parts';

/** The sheet's numbers. */
export const SHEET = {
  /** The part whose objects it stands in (the stage's pillars). */
  of: 'pillars',
  /** The card: its width, a share of the pillar's; its top, the pillar's height less this many widths, and never under this share of the height. */
  wide: 0.8, underDomeW: 0.5, leastTall: 0.55,
  /** How far nearer the eye the card is tested than where it stands, in the pillar's half depths: more than one, so past the near wall. */
  before: 1.25,
  /** The warp of the place, in tiles; the tile's width across the card (tiles a card's width); the body's tiles a card's width of height (to a whole number a card). */
  warp: 0.27, across: 1.15, along: 0.3,
  /** The centre line: two waves (their reach, shares of the card's half width), their turns a card's width of height (to a whole number a card); how far it stands off the pillar's middle at most (to a side and by a share that the day's seed gives). */
  a1: 0.2, a2: 0.08, turns: 0.3, off: 0.15,
  /** The veil: its half width (of the card's half; thinner on a card shorter than `thin` widths, never under `least` of it). */
  half: 0.4, thin: 3, least: 0.55,
  /** The share of the card over which the foot comes in and the top goes out (the pattern's period is the card less this share). */
  fade: 0.25,
  /** THE SEA'S FADE: the height over the sea, in the card's own widths, over which the wisp's light comes in; none at the sea's level and under it. */
  seaFade: 0.15,
  /** The foot: under this share of the card the centre line stills by `still`. */
  pool: 0.35, still: 0.7,
  /** The cover at its densest: the sky reads through all of it. */
  cover: 0.33,
  /** MOTION 7.4: the others' share of TODAY's brightness; its Reduced motion line: "Wisps at half brightness, same speed". */
  others: 0.7, reduced: 0.5,
  /** The light: the sun's colour and the sky's fill at the horizon (the frame's own, each to a greatest of one), mixed by this share of the sky's, times the sheet's own level. */
  skyShare: 0.3, level: 16,
  /** The cover is two to the power of minus a sum of falls, so every edge falls evenly on the screen after the tone curve: across the veil; from the nearer of two curling strands (their width, how far the tile's body spreads it into a feather and thins it there; their reach and sway about the centre line; the tile's curl); at the top and the foot; at the card's sides. */
  fallAcross: 1.2, fallField: 6, strand: 0.22, spread: 3, thinning: 1, reach: 0.8, sway: 0.7, curl: 1.4, fallEnds: 8, fallSide: 10,
  /** The passes it is drawn in. */
  passes: ['mirror', 'front'],
} as const;

/**
 * THE BLIZZARD'S PLUME (kit/spec/MOTION.md 3.10: "a plume tearing off the lee side", "the plume tears off the lee side in
 * rags", "veils, eddy and plume are streams"; picture Blizzard). The sheet's own text on three cards laid along the wind in
 * the box the stage hands (`blizzard-plume`), with the streaks' numbers in place of the wisp's: no march, no new text.
 */
export const PLUME = {
  /** The streaks: the tile's width across a card and the strands' width (the wisp's are `across` and `strand`), and the whole lengths of its read the pattern travels a loop (under the reduced-motion word the loop's share handed runs at half rate, 3.10: "at half the speed"). */
  across: 5, strand: 0.45, travel: 2,
  /** The light: the sky's share of the frame's two lights (the wisp's is `skyShare`): a blizzard's spray is lit by its sky, not by a sun it does not see. */
  skyShare: 0.8,
  /** The card's four as the text reads them: the tile's stretch along the wind, the tiles and the turns along a card (whole, so the loop closes), the veil's half width. */
  card: [0.3, 2, 2, 0.4],
  /** The cover of a card at its densest, and how fast it thins along the card: the cover halves this many times from the foot to the end (spray thins as it travels; the wisp's and the other rows' cards do not thin: 0). */
  cover: 0.3, thin: 3,
  /** THE ARRIVAL: the cover stands at the share of the object's vapour to this power. The sheet's light is many times the sky's (`SHEET.level`), so a card reads whole long before its cover does: by the share alone the plume stood near whole at a quarter of its ramp (MEASURED Dec 11, 2026, Sunny to Blizzard, 9 instants of the ramp). THE SHARE IS THE WHOLE WAY'S (the same day, the lead's order of 6:41 PM MT): the mean of the object's vapour and glass, which the mover runs one after the other, so the cover rises over both beats of the way and not over the vapour's alone (by the vapour's alone it went 0.51 to 1 in a tenth of a second of a change of kind, six frames, and fell as fast on leaving). */
  ramp: 3,
  /**
   * The cards, each: its foot from the box's middle (shares of the box's half width and half height), its turn up from
   * the wind's line in degrees, its length (of the box's width) and width (of the box's height), its seed, its share of
   * the cover, and its tone (the share of the sheet's level its light stands at). THE THIRD FORM (Dec 11, 2026; picture
   * Blizzard: a wide torn fan off the lee lobe, its top bright, its underside in shade, falling toward the sea): the
   * three feet stand 0.7 of the box's width inside the sculpture, so each card has come in whole where it leaves the
   * lobe and none stands apart from the glass; they fan DOWN the wind's line, the steepest first and darkest, the one
   * nearest the wind's line last, whole and bright, drawn over the two under it; each ends at 0.9 of the box's width or
   * before, short of the hours' column on Desktop. THE FOURTH FORM (the same day; the lead's order of 5:28 PM MT: on the
   * film's close view the fan read as a white lump of cotton on the cloud's right edge): the fan is narrower and nearer
   * the wind's line (turns -18, -7 and 4 degrees, widths 0.75 to 0.65), its cover lower and thinning along each card
   * (cover, thin), its streaks finer (across), so it leaves the lobe as a streaked veil of spray that thins as it goes.
   * THE FIFTH FORM (Dec 12, 2026, 12:47 AM MT, order 278; SEEN on Desktop Now: a small grey patch with a hole in it
   * beside the lobe, no streaks): the cards stand as they did; the text's numbers are the streaks' now. across 6 to
   * 12 and the tile's stretch 0.3 to 0.15 (fine long streaks along the wind), the turns 1 to 0 (a straight centre
   * line, as the bands': with one turn and thin strands the two strands crossed as a loop), strand 0.5 to 0.35, the
   * veil's half width 0.5 to 0.38 (the top fades before the card's side), cover 0.28 to 0.48 and thin 3.5 to 2.5
   * (whiter at the lobe, reaching further). Drawn and not taken: strand 0.25 at across 6 (two curled ribbons).
   * THE SIXTH FORM (Dec 12, 2026, 12:11 PM MT, order 278, the quality queue; decided by the vapour's builder; SEEN on
   * the film's close view beside the picture: two thin flat streaks, a third of the sculpture's width long, where the
   * picture holds a wide torn fan falling toward the sea): five cards from the same feet, half as long again (2.3 to
   * 2.5 of the box's width), turned 3 degrees up to 26 down the wind's line and wide enough to lie over each other,
   * the lowest darkest and the top one brightest; the text's numbers are a torn body's now: across 12 to 5, strand
   * 0.35 to 0.45, the tile's stretch 0.15 to 0.3 and the turns 0 to 2 (the centre line waves, so the fan's edge is
   * ragged and holes open in it), the veil's half width 0.38 to 0.4, cover 0.48 to 0.3 and thin 2.5 to 3 (five cards
   * lie where three did, and the fan thins to nothing before its end). Drawn and not taken: strand 0.6 at cover 0.5
   * and thin 2 (a flat white wing with a ruled top), strand 0.45 at one turn (an even brushed wedge).
   * WRONG STILL: a flat grey mass, no lit top and shaded underside as the picture's; its waves are even and travel
   * as one pattern; on Desktop Now it runs under the hours' column; the ring's fan (inRing) reads this text's
   * numbers too and is not looked at beside a picture.
   */
  cards: [[-2.4, -0.55, -26, 2.3, 0.8, 0.85, 0.8, 0.4], [-2.4, -0.45, -18, 2.4, 0.8, 0.63, 0.85, 0.55], [-2.4, -0.3, -10, 2.5, 0.8, 0.48, 0.9, 0.7], [-2.4, -0.15, -3, 2.5, 0.75, 0.29, 1.1, 0.85], [-2.4, 0, 3, 2.4, 0.7, 0.11, 1.4, 1]],
  /**
   * The hours' ring (iPad and iPhone): where the frame holds the ring's hours (the part and the value that names one), a
   * card ends short of them, by this share of an hour's box inside the ring's line as the eye sees it on the plume's
   * plane, and a card with less than `least` of its length left is not drawn.
   */
  ring: { part: 'hour-ring', value: 'hour', clear: 0.5, least: 0.2 },
  /** THE TYPE (the sixth form): where the frame holds type on the open scene (Desktop Now's hours), a card ends this many CSS px short of the block it would run under (`plumeShortOfType`). */
  type: { clear: 12 },
  /**
   * THE FAN IN THE RING (Dec 12, 2026, 1:04 AM MT, order 278; SEEN on iPad and iPhone: no plume at all). Along the
   * wind's line the ring leaves a card 0.07 of the sculpture's width past the lee lobe, which is inside the card's own
   * fade, so where the frame holds the ring the row is these cards (the same eight numbers a card): short, their feet
   * at the lobe's lower edge, turned 30 to 60 degrees down the wind, where the ring leaves two to three times the
   * room; wide enough to join as one fan; their share of the cover twice the open row's (the sky behind them there is
   * pale). A short card reads half a tile and travels four of its lengths a loop (their product whole, so the loop
   * closes), so its streaks stay long and fast. WRONG STILL: it reads as a fringe hung under the lobe more than
   * spray torn off it; its streaks are straight; it is a sixth of the sculpture's width long.
   */
  inRing: { cards: [[-1.74, -1.28, -60, 0.7, 0.9, 0.85, 2, 0.6], [-1.4, -1.25, -45, 0.5, 0.8, 0.48, 2, 0.8], [-1.15, -1.0, -30, 0.36, 0.7, 0.11, 2, 1]], tiles: 0.5, travel: 4 },
  /** The first card of the row a level draws (a capture is `final`): a card is a draw, and the frame's draws have a line by level (config tiers.budgets). Medium keeps the two at the glass; low drew none (the lead's ruling of 6:11 PM MT, Dec 8, 2026). THE LOW LEVEL (Dec 12, 2026, 10:50 AM MT, order 278, item 2; decided by the vapour's builder): a visitor at low saw bare glass with no vapour at all, so low draws the least that reads: here the two at the glass (one alone stood as a bar). THE SIXTH FORM's five cards: medium and low keep the two nearest the wind's line, a draw each as before (medium kept three until 12:44 PM MT, Dec 12, 2026: MEASURED, live Desktop Now Blizzard at medium, 184 draws against the line's 180 with three). */
  levelFrom: { final: 0, high: 0, medium: 3, low: 3 },
  /** The pass it is drawn in: after the glass, not in the sea's mirror. */
  passes: ['front'],
} as const;

/**
 * WINDY'S VAPOUR (kit/spec/MOTION.md 3.16: the white vapour streaming along the glass and peeling off its curls; picture
 * Windy). A first form: the sheet's own text on one card a stream of the wind sculpture, laid from the stream's tail along
 * its run and on past where its curl begins, a little before the glass, and a fainter one off each curl. No march, no
 * new text. The streams' places are the world's own (`STREAMS.three`, ../glass/streams.ts), read and not changed, and the
 * cards take the glass's own rise and turn. It does not yet bend with the run or wind round the curl.
 */
export const WINDY = {
  /** The part whose objects it lies along. */
  of: 'windy-streams',
  /** The streaks' four (the wisp's are `across`, `strand`, one length a loop and `skyShare`); under the reduced-motion word the loop's share handed runs at half rate. */
  across: 3, strand: 0.3, travel: 2, skyShare: 0.5,
  /** The card's four as the text reads them: the tile's stretch along the wind, the tiles and the turns along a card (whole, so the loop closes), the veil's half width. */
  card: [0.25, 2, 1, 0.6],
  /** The cover of a card at its densest. */
  cover: 0.4,
  /** A card: its length, of the chord from the stream's tail to where its curl begins; its width, of the box's width; how far before the glass it is read, of the box's width. */
  over: 1.25, wide: 0.17, before: 0.06,
  /** The three cards' seeds and shares of the cover, in the streams' order. */
  seeds: [0.13, 0.52, 0.81], shares: [1, 0.85, 0.7],
  /** The first card of the row a level draws, as the plume's: a card is a draw. THE LOW LEVEL (Dec 12, 2026, 10:50 AM MT, order 278, item 2; decided by the vapour's builder): a visitor at low saw bare glass with no vapour at all, so low draws the least that reads: here medium's two streams. */
  levelFrom: { final: 0, high: 0, medium: 1, low: 1 },
  /** The glass's own move is read at this share of the loop past the loop's own (the pipeline's `hover`, its second number; the rise and the turn are `MOTION.hoverShare` and `MOTION.turnDeg`). */
  ride: 0.13,
  /** Off the curls, a card a curl: where it begins (of the curl's half width past where the curl begins), its turn from the wind's line in degrees (up where the curl winds up, down where it winds down), its length and width (of the box's width), its seed past the stream's, its share of the stream's cover; the first a level draws (none at medium and low). */
  peel: { from: 0.6, turnDeg: 10, long: 0.28, wide: 0.085, seed: 0.31, share: 0.5, levelFrom: { final: 0, high: 0, medium: 3, low: 3 } },
  /**
   * THE WHIRLS OFF THE CURLS (Dec 12, 2026, 6:32 AM MT, order 278; MOTION 3.16: "each curl sheds two small whirls per
   * loop, one after the other, which spin, drift downwind and are gone within 0.3 m"; on main none was drawn). A
   * first form: the sheet's own text on a small square card a whirl, born where the curl's peel thins, turning about
   * its own middle as it drifts down the wind, growing and thinning to nothing. How many a curl a loop; the share of
   * the loop one lives (over half: the next is born before the last is gone, "one after the other"); how much later
   * a curl's births are than the curl's before it; where along the peel it is born (a share of the peel's length);
   * how far it drifts in its life, metres down the wind and across it (up off a curl that winds up, down off the
   * others); the turns it spins in its life; its side at birth and at its end (of the box's width); its cover for
   * the streams'; the share of its life its cover comes in over; the card's four as the text reads them and its own streaks' first two (the tile's width
   * across and the strands' width: wide soft strands, so it reads as a puff and not as a thin curl; SEEN at the
   * streams' own: a small letter S); its seed
   * past the curl's own and the step a whirl; the first curl a level sheds from (medium keeps the stream along the
   * glass alone, 3.16).
   */
  whirl: { per: 2, life: 0.62, stagger: 0.19, from: 0.7, driftM: [0.26, 0.03], spin: 1.25, side: [0.06, 0.13], cover: 0.75, rise: 0.15, card: [1, 1, 1, 0.38], streak: [2, 0.45], seed: 0.43, step: 0.23, levelFrom: { final: 0, high: 0, medium: 3, low: 3 } },
  /** The pass it is drawn in: after the glass, not in the sea's mirror. */
  passes: ['front'],
} as const;

/**
 * THE HURRICANE'S CLOUD BANDS (kit/spec/MOTION.md 3.20; picture Hurricane: white bands of cloud wound along the two glass
 * arms, round the eye). A first form (the lead's order of Dec 11, 2026, 3:05 PM MT: the hurricane has no cloud in it at
 * all): the sheet's own text on cards laid chord by chord along each arm's middle line, a little before the glass, on
 * Now and on the Map alike (wherever the frame holds the spiral). No march, no new text. The arms' line is the world's
 * own (`HURRICANE`, ../glass/hurricane.ts), read and not changed, and the cards take the glass's own turn. It lacks the
 * picture's body (the bands are flat and stand on the arms alone, not between them), its rags off the rim and the wisps
 * in the eye.
 * TORN, NOT CHALK (Dec 11, 2026, 10:25 PM MT; SEEN on main, Desktop Now, frame 240: two chalk-white slabs with dark
 * flecks, cut at the glass's edge). By stills there: strands 0.3 to 0.2 of 4 tiles across (were 3) and cover 0.7 to
 * 0.65 (at 0.12 and 0.5 the bands stood mottled, more holes than cloud); the tile drawn out along the run 0.25 to
 * 0.18 (at 0.12 the rags stood as square dashes), so they streak the way the arm winds; the cards 1.5 to 2.2 arm
 * widths wide, so the cloud stands past the glass's rim and fades there in rags. WRONG STILL then: no body between the
 * arms, no shade in the cloud, dark flecks in it (the wound body and the bands' shade, `wound`, Dec 13, 2026).
 */
export const BANDS = {
  /** The part whose objects it lies along. */
  of: 'hurricane-spiral',
  /** The streaks' four (the wisp's are `across`, `strand`, one length a loop and `skyShare`); under the reduced-motion word the loop's share handed runs at half rate. A storm's cloud is lit by its sky. */
  across: 4, strand: 0.2, travel: 1, skyShare: 0.8,
  /** The card's four as the text reads them: the tile's stretch along the run, the tiles and the turns along a card (whole, so the loop closes), the veil's half width. No turn: a card is a short chord, wider than it is long, and a strand that swayed across it stood as a tooth across the arm; the strands run straight along the run and the tile's curl alone moves them. */
  card: [0.18, 1, 0, 0.7],
  /** The cover of a card at its densest, and how much of it is gone at the arm's tip (the bands thin outward). */
  cover: 0.65, thin: 0.45,
  /** The share of an arm's run the cards stand on (0 its root at the eye, 1 its tip), and the cards an arm at each level (a capture is `final`): a card is a draw. THE LOW LEVEL (Dec 12, 2026, 10:50 AM MT, order 278, item 2; decided by the vapour's builder): a visitor at low saw bare glass with no vapour at all, so low draws the least that reads: here two cards an arm and no rags. THE OUTER HALF (Dec 13, 2026, D1339): the wound body (`wound`) is the cloud round the eye now, so the arms' cards stand on the outer half of each arm alone, three an arm at most (were five on the whole run 0.06 to 0.95, and three at medium and low). */
  run: [0.5, 0.95], per: { final: 3, high: 3, medium: 2, low: 2 },
  /** A card: its length, of its chord; its width, of the arm's own width at the chord's middle; how far before the glass it is read, of the box's width. */
  over: 1.8, wide: 2.2, before: 0.05,
  /** A card's seed: the first, the step a card and the step an arm. */
  seed: [0.13, 0.17, 0.41],
  /** The glass's own turn is read at this share of the loop past the loop's own (the pipeline's `hover`, its second number; the turn is `MOTION.turnDeg`; the stage carries the rise). */
  ride: 0.13,
  /**
   * THE WOUND BODY (Dec 13, 2026, 3:36 PM MT, the lead's D1339, item 3: Hurricane's bands; picture Hurricane: white
   * bands of cloud wound in to the eye, round and between the two glass arms, with shade between them). SEEN on main
   * 5bde33d2: a flat mottled white patch with dark flecks and straight streaks, the cards being chords of the arms.
   * Now ONE card over the disc, laid about the eye in the spiral's own plane, whose pattern the sheet's text reads
   * along a wound line: `arms` bands, each turning `wind` of a turn about the eye for every e-fold of its distance
   * from it (the way the glass's arms wind: out clockwise), from the eye's ring (`eye`, of the card's half) to the
   * card's rim, where it fades (`span`: the share of the card's run the text reads from the ring to the rim; the
   * text's own fall at a card's end thins the rim; `edge`: over how much of the card's half it comes in at the ring,
   * and from where to the rim the card ends whatever the pattern). The pattern runs IN toward the eye. Its tile across a band and
   * its strands' width (`across`, `strand`: wide and soft, a band is a few lumps across; at the cards' 4 and 0.2 it
   * stood combed in fine ticks), the card's four, its cover for the bands'. `layers`: the card is drawn once a layer,
   * each its turn about the eye in degrees, its tone and its seed, the under one first (greyer and turned half a
   * band, so it stands in the gaps of the upper one as the shade between the bands); a level draws the last `per` of
   * them. `shade`: the share of its light every card of the bands loses where the pattern's puffs are thin, and the
   * two ends of that step. It takes the place of the body between the arms (a second pair of chord cards on the
   * arms' line turned a quarter turn, Dec 12): the arms' own cards stand on the outer half of each arm alone.
   * WRONG STILL: brushed and soft, not the picture's heaped torn cloud; its rim a round blur; evenly white, where the
   * picture is brightest lower right; blocky soft patches in the close view (film frame 5700).
   */
  wound: { arms: 4, wind: 0.6, radius: 0.36, eye: 0.29, edge: [0.04, 0.9], span: [0.25, 0.9], across: 0.4, strand: 0.45, card: [1, 2, 1, 0.8], cover: 1, layers: [[45, 0.7, 0.63], [0, 1, 0.35]], per: { final: 2, high: 2, medium: 2, low: 1 }, shade: [0.7, 0.3, 0.7] },
  /**
   * THE RAGS OFF THE RIMS (Dec 12, 2026, 6:15 AM MT, order 278; MOTION 3.20: "rags of cloud tear off the arms' outer
   * edges and trail behind"; picture Hurricane: thin torn rags curling off the outer rims; the row's lack: no rags).
   * A first form: short narrow cards whose feet stand inside an arm's outer edge, each run back toward the arm's tip
   * and turned outward off the arm's line, so the pattern streams off the rim the way the bands came from. Where
   * along an arm (shares of its run, the tip's side first to draw), the cards an arm at each level, the turn off the
   * arm's line in degrees, a card's length and width (of the box's width), where its foot stands from the arm's middle
   * line (of the arm's half width there), its cover for the bands', its tone, the card's four as the text reads them
   * (one turn: a rag curls) and the first seed. Drawn after the bands. Not slots yet (3.20: "rags and drops are
   * slots"): they stand where they stand and only stream.
   */
  rags: { at: [0.82, 0.62, 0.42], per: { final: 3, high: 3, medium: 1, low: 0 }, turnDeg: 8, long: 0.2, wide: 0.09, foot: 1, cover: 0.65, tone: 0.9, card: [0.3, 1, 1, 0.5], seed: 0.57 },
  /** The pass it is drawn in: after the glass, not in the sea's mirror. */
  passes: ['front'],
} as const;

/**
 * THE FOG'S VEIL BEFORE THE GLASS (kit/spec/MOTION.md 3.12; picture Fog: the bank passes THROUGH the cloud, grey mist
 * lying before the glass's lower third and thinning to the right). A first form (Dec 12, 2026, 1:35 AM MT, order 278;
 * SEEN on main: the whole bank stands behind the glass, a stroke on the wall behind it): the sheet's own text on two
 * soft cards laid along the wind before the lower third of the sculpture, wherever the frame holds a fog bank. No
 * march, no new text, no object of its own, no light of its own: it lies by the frame's sculpture (the part `on`),
 * comes in with the bank (the part `of`) and gives back a grey share of the light the frame's horizon hands it, so it
 * falls with the evening as the bank does (SEEN Dec 12, 2026, 1:56 AM MT at 1 PM, 8:30 PM and 11 PM).
 */
export const VEIL = {
  /** The part that asks for it (its arrival is the veil's) and the part whose box it lies before. */
  of: 'fog-bank', on: 'glass',
  /** The streaks' four (the wisp's are `across`, `strand`, one length a loop and `skyShare`): one tile across and wide strands, so it reads as soft long lumps and not as streaks; coloured by its sky alone. */
  across: 1, strand: 1.5, travel: 1, skyShare: 1,
  /** The card's four as the text reads them: the tile's stretch along the wind, the tiles and the turns along a card (whole, so the loop closes), the veil's half width. */
  card: [1, 1, 0, 0.7],
  /** The cover of a card at its densest (the cards' shares stand over 1 because the text's cover runs low across a soft card; the text holds the sum at 1), how fast it thins to its edge, and how far before the sculpture's middle plane it is read, of the sculpture's width (the glass is half that deep to a side). */
  cover: 1, thin: 0.5, before: 0.35,
  /** The cards, each: its middle from the sculpture's (shares of its half width and half height), its length (of the sculpture's width) and width (of its height), its seed, its share of the cover, its grey (the share of the horizon's light it gives back: about the bank's). */
  cards: [[-0.1, -0.5, 2.0, 0.5, 0.37, 2, 0.4], [-0.25, -0.75, 1.4, 0.38, 0.74, 2.3, 0.36]],
  /** The first card of the row a level draws, as the plume's: a card is a draw. THE LOW LEVEL (Dec 12, 2026, 10:50 AM MT, order 278, item 2; decided by the vapour's builder): a visitor at low saw bare glass with no vapour at all, so low draws the least that reads: here the one lower card. */
  levelFrom: { final: 0, high: 0, medium: 1, low: 1 },
  /**
   * THE NEAR WISPS (Dec 12, 2026, 9:50 AM MT, order 278; MOTION 3.12, Leading: "the near ones as thin wisps in front of
   * the glass"; "near wisps 12% of the frame's width per beat", "cover no more than 15% of the sculpture"). On main the
   * nearest fog was the veil, soft and slow (about 5% a beat). A first form: thinner cards of the veil's own kind,
   * laid as the veil's and read nearer the eye, whose streaks go `travel` whole lengths a loop with `tiles` whole
   * tiles along a card: about 12% of a Desktop frame's width a beat. `cards` as the veil's; `before` as the veil's;
   * `levelFrom` the first card a level draws (none at medium and low). A lull does not thin them.
   * WRONG STILL: the frame's wind does not scale the speed; they do not part round the cloud nor cling to it; they
   * ride with the glass.
   */
  /* THINNER (Dec 12, 2026, 4:07 PM MT; the lead's order of 3:08 PM, Fog's cause before a form). MEASURED on the close view with a
   * black body of full cover: these two wisps, not the veil's cards, stood 25 to 50 of 255 pale over the body's heart (97 without
   * them, 122 to 146 with), a wide band and no thin wisp. Their widths 0.3 and 0.24 to 0.2 and 0.18, their shares 1.4 and 1.2 to 0.6. */
  wisps: { travel: 2, tiles: 2, before: 0.5, cards: [[0.1, 0.05, 2.0, 0.2, 1.05, 0.6, 0.6], [-0.3, -0.35, 2.0, 0.18, 1.4, 0.6, 0.5]], levelFrom: { final: 0, high: 0, medium: 2, low: 2 } },
  /** The pass it is drawn in: after the glass, not in the sea's mirror. */
  passes: ['front'],
} as const;

/**
 * THE TORNADO'S TWO WISPS (kit/spec/MOTION.md 3.19: "two wisps circling the funnel", "the two wisps circle the funnel
 * half a turn apart, passing behind it and then in front", 1 turn a loop each, "a wisp is hidden when behind the
 * funnel"; picture Tornado: two grey rags beside the funnel, each rising outward). A first form (Dec 12, 2026,
 * 5:50 AM MT, order 278; SEEN on main, Desktop Now, frame 240: a bare funnel, no wisp): the sheet's own text on two
 * cards whose middles go round the funnel's leaning axis, the near side from screen left to right as the funnel's own
 * face. No march, no new text, no object of its own, no light of its own: it reads the frame's funnel (the part
 * `of`; its lean is the world's, ../glass/tornado.ts, read and not changed), comes in with it and is lit by the
 * frame's sky at a grey share of the sheet's level. A card faces the eye and never turns over: it is seen short where
 * its run points at the eye (`endOn`) and tilts up outward on either side; behind the funnel its cover falls to none
 * (`hide`) and it is tested before the funnel's own card all the way round, so nothing of the funnel cuts it.
 * THE RAG STREAMS OUT FROM THE FUNNEL (Dec 12, 2026, 6:10 PM MT, order 278; the world's builder's measure of 5:23 PM
 * and the lead's row: at the loop's quarter the upper wisp stood nearest the eye whole, level, pale and at its full
 * length, a pale level bar wider than the funnel across it, MEASURED on Desktop Now at frame 120). Three things, no
 * new text: its run is outward from the axis, as the picture's rags, so it is whole beside the funnel and short where
 * it is before or behind it (it was whole before it and short beside it); its tone is dark as the funnel, where a
 * pale one stood out before the funnel and one at the horizon's own light was not seen at all (tone 0.03, MEASURED);
 * and a dark thread of this text covers little, so its cover is raised (the card's own is still capped at whole).
 * WRONG STILL: a card fades whole behind the funnel where the picture's wisp is cut by the funnel's edge; its streaks
 * run left to right on the far side too; it does not curl round the funnel; no sway with the funnel's.
 * THE RAG IS AN ARM THAT TRAILS ROUND THE FUNNEL (Dec 12, 2026, 7:25 PM MT, order 278, the lead's rows of D679: the
 * rags were straight stippled leaning streaks with hard specks where the picture has two dark curling arms, and
 * nothing stood beside the funnel at the loop's quarters, where one rag was end on before it and the other hidden
 * behind). No new text, three things in numbers. (1) An arm: its inner end goes round close to the axis (`inner`)
 * and its outer end round a wide circle a share of a turn BEHIND it (`lagDeg`), rising by its own height on the way;
 * the card is the straight run between the two as the eye sees it. So at the loop's quarters, where the inner ends
 * stand before and behind the funnel, the two arms reach out to its two sides, and what is end on to the eye is now
 * an eighth of a loop on and brief. (2) The curl: the text's own centre line (two waves and the warp of the place)
 * was there all along but drawn on a narrow card under a veil as wide as the card, so nothing of it showed; the card
 * is wider and its veil narrow (`card`'s fourth), so the arm snakes inside it. (3) Soft: one tile across the card
 * (`across`, the stretch) where there were more than three, so the smoke has no fine specks.
 * WRONG STILL: bluer and darker than the picture's grey smoke; a few thin dark kinks; an arm is not cut by the
 * funnel's edge where it passes behind; both arms are end on to the eye at once twice a loop (an eighth past each
 * half); the arms are smaller and lower than the picture's (since 10:20 PM MT the foot stands on past the inner end,
 * `past`, so what is seen begins at the funnel, where it began a funnel's width off it).
 */
export const WISPS = {
  /** The part whose objects it circles. */
  of: 'tornado-funnel',
  /** The streaks' four (the wisp's are `across`, `strand`, one length a loop and `skyShare`); under the reduced-motion word the loop's share handed runs at half rate (3.19: "turning at half speed"). A storm's rag is lit by its sky. `across` was 2 until 7:25 PM MT: fine specks. `skyShare` was 0.6 until 10:20 PM MT: the arms were blue violet beside a grey green funnel (SEEN); at 1 bluer, at 0.15 brown. */
  across: 0.6, strand: 0.5, travel: 1, skyShare: 0.35,
  /** The card's four as the text reads them: the tile's stretch along the run, the tiles and the turns along a card (whole, so the loop closes), the veil's half width (0.3 and 0.6 until 7:25 PM MT: a veil as wide as its narrow card showed none of its centre line's curl). */
  card: [1.0, 1, 1, 0.35],
  /** The cover of a card (over 1: the text's threads are thin, and a dark one at 0.85 was a faint scratch, MEASURED; what is drawn is capped at whole); how far nearer the eye than its orbit's near side it is tested, of the box's width. */
  cover: 2, before: 0.6,
  /** The two, each: the height of its middle from the funnel's foot (a share of the box's height), the circle its outer end goes round, the height its outer end stands over its inner one and its card's width (of the box's width), its seed, its share of the cover, its tone (the share of the sheet's level its light stands at, as the plume's cards': the horizon's own light under this sky left a card unseen, SEEN Dec 12, 2026, 5:50 AM MT; dark since 6:10 PM MT). Until 7:25 PM MT the second and third were an orbit's radius (1.9, 1.6) and a length (4.0, 3.4) and the cards 0.9 and 0.8 wide. */
  two: [[0.3, 5.0, 2.0, 2.4, 0.23, 1, 0.010], [0.5, 4.4, 1.7, 2.1, 0.67, 0.85, 0.011]],
  /** Whole turns a loop (3.19: 1 for each wisp); the circle its inner end goes round (of the box's width: the end's own fade in the text hides it, so it stands inside the funnel's edge); how far round its outer end trails its inner one, degrees; behind the funnel, the cover is none while the card's middle is within the first of these of the axis on the screen and whole from the second (box widths). */
  turns: 1, inner: 0.2, lagDeg: 45, hide: [0.3, 0.9],
  /** How far past its inner end the card's foot stands, a share of the run (Dec 12, 2026, 10:15 PM MT: the text's own fade at a card's foot hides its first fifth, so an arm that began at the funnel was seen to begin a funnel's width off it; the foot now stands this far on, through the axis, and what is seen begins at the funnel). */
  past: 0.25,
  /** Before the funnel: the share of its cover an arm keeps where it is end on to the eye (its middle within the second of these of the axis on the screen, box widths), whole again from the third (Dec 12, 2026, 10:55 PM MT, the lead's D867: near frame 180 the arm that stood end on before the funnel was a grey patch across it, whole, where behind it an arm is hidden; 11:02 PM MT: with `hide`'s own two a pale veil still lay over the funnel's lower half at frame 200, SEEN, so it comes back later, when its middle is clear of the funnel). */
  front: [0.25, 0.5, 1.15],
  /** The first card of the row a level draws, as the plume's: a card is a draw. THE LOW LEVEL (Dec 12, 2026, 10:50 AM MT, order 278, item 2; decided by the vapour's builder): a visitor at low saw bare glass with no vapour at all, so low draws the least that reads: here the one upper wisp. */
  levelFrom: { final: 0, high: 0, medium: 1, low: 1 },
  /** The pass it is drawn in: after the glass, not in the sea's mirror. */
  passes: ['front'],
} as const;

/**
 * A wisp of the funnel at a share of the loop, in plain numbers for the drawer and the tests: its card's middle across
 * and toward the eye from the axis (box widths), the angle its run stands at on the screen from level right (degrees:
 * its inner end is the card's foot), its length as seen (box widths) and the share of its cover that shows. The inner
 * end's near side goes from screen left to right (3.19: counterclockwise from above); the outer end trails it.
 */
export function funnelWispAt(loop: number, n: number): [number, number, number, number, number] {
  const T = WISPS, [, far, rise] = T.two[n]!, a = -2 * Math.PI * (T.turns * loop + n / T.two.length), b = a + T.lagDeg * Math.PI / 180;
  const x0 = T.inner * Math.cos(a), z0 = T.inner * Math.sin(a), x1 = far * Math.cos(b), z1 = far * Math.sin(b);
  // The card's foot stands `past` of the run beyond the inner end; the card is the straight run from that foot to the outer end.
  const x = (x0 + x1 - T.past * (x1 - x0)) / 2, z = (z0 + z1 - T.past * (z1 - z0)) / 2;
  const [least, from, to] = z < 0 ? [0, T.hide[0], T.hide[1]] : T.front, t = Math.min(1, Math.max(0, (Math.abs(x) - from) / (to - from)));
  return [x, z, Math.atan2(rise, x1 - x0) * 180 / Math.PI, (1 + T.past) * Math.hypot(x1 - x0, rise), least + (1 - least) * t * t * (3 - 2 * t)];
}

/**
 * A whirl off a curl at a share of the loop, in plain numbers for the drawer and the tests: whirl `j` of the curl of
 * stream `n` in a box `widthM` wide. Its middle (box widths from the box's middle), the turn of its card in radians,
 * its side (box widths) and the share of its cover that shows (none before it is born and after its life). It is the
 * same whirl at the loop's end as at its start: its age is the loop's share past its birth, taken round.
 */
export function whirlAt(loop: number, n: number, j: number, widthM: number): [number, number, number, number, number] {
  const H = WINDY.whirl, s = STREAMS.three[n]!, way = s.up ? 1 : -1, peel = way * WINDY.peel.turnDeg * Math.PI / 180;
  const past = loop - j / H.per - n * H.stagger, age = (past - Math.floor(past)) / H.life;
  const x = s.end[0] + WINDY.peel.from * s.narrow * s.r0 + H.from * WINDY.peel.long * Math.cos(peel) + age * H.driftM[0] / widthM;
  const y = s.end[1] + way * s.r0 + H.from * WINDY.peel.long * Math.sin(peel) + way * age * H.driftM[1] / widthM;
  const t = Math.min(1, age / H.rise), shown = age >= 1 ? 0 : t * t * (3 - 2 * t) * (1 - age) ** 1.5;
  return [x, y, -way * 2 * Math.PI * H.spin * age, H.side[0] + (H.side[1] - H.side[0]) * Math.min(1, age), shown];
}

/** A point of an arm's middle line and the arm's half width there, in box widths from the box's middle: `u` 0 at its root to 1 at its tip, `way` 1 the upper arm and -1 the lower (the world's own arms: ../glass/hurricane.ts, `hurricaneMesh`). */
export function armAt(u: number, way: 1 | -1): [number, number, number] {
  const H = HURRICANE, far = H.root + H.out * u ** H.power, a = (H.from + (H.to - H.from) * u) * Math.PI / 180;
  return [H.eye[0] + way * far * Math.cos(a), H.eye[1] + way * far * Math.sin(a) * (way < 0 ? H.lowTall : 1), Math.max(0, Math.min(H.half * Math.sin(Math.PI * u ** H.early) ** H.bell, far - H.clear))];
}

/**
 * A rag off an arm's rim, in plain numbers for the drawer and the tests: its card's middle (box widths from the box's
 * middle), its run's turn in radians and its length (box widths). Its foot stands `foot` of the arm's half width out
 * from the arm's middle line, on the side away from the eye; it runs toward the arm's tip, turned outward.
 */
export function ragAt(n: number, way: 1 | -1): [number, number, number, number] {
  const R = BANDS.rags, at = R.at[n]!, [px, py, half] = armAt(at, way), [ax, ay] = armAt(at - 0.01, way), [bx, by] = armAt(at + 0.01, way);
  const run = Math.hypot(bx - ax, by - ay), tx = (bx - ax) / run, ty = (by - ay) / run;
  const out = (px - HURRICANE.eye[0]) * -ty + (py - HURRICANE.eye[1]) * tx >= 0 ? 1 : -1, nx = -ty * out, ny = tx * out;
  const c = Math.cos(R.turnDeg * RAD), s = Math.sin(R.turnDeg * RAD), dx = c * tx + s * nx, dy = c * ty + s * ny;
  return [px + nx * R.foot * half + 0.5 * R.long * dx, py + ny * R.foot * half + 0.5 * R.long * dy, Math.atan2(dy, dx), R.long];
}

const f = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : String(n));
/**
 * THE FOG'S MIDDLE LAYERS (Dec 12, 2026, 8:00 AM MT, order 278; kit/spec/MOTION.md 3.12, Leading: "the fog travels
 * across the frame in at least 4 depth layers, each at its own speed, the near ones as thin wisps in front of the
 * glass, the bank behind"; Supporting: "the far water and horizon come and go as thicker and thinner fog passes";
 * "far bank 2% of the frame's width per beat, middle layers 5%"; picture Fog: pale mist from the bank's foot down to
 * the sea, the horizon lost). On main two depths stood: the bank behind and the veil before the glass; under the
 * bank the air was clear to a ruled horizon. A first form: the sheet's own text on two rows of cards behind the
 * glass, each row at its own depth and height and of its own speed, laid across the frame end over end; a card's
 * length is what its streaks go in a loop (so the loop closes), set from the frame's width at the row's depth.
 * WRONG STILL: the speeds are the start numbers for 3 mph, the frame's wind does not scale them; the far row is
 * drawn after the bank and so lies over it, though it stands inside the bank's box; no wake round the cloud; not in
 * the sea's mirror.
 */
export const LAYERS = {
  /** The part that asks for it: its arrival, its box's floor, height and depth place the rows. */
  of: 'fog-bank',
  /** The streaks' four and the card's four, as the veil's: soft long lumps, no turns, the horizon's light alone. */
  across: 1, strand: 1.5, travel: 1, skyShare: 1, card: [1, 1, 0, 0.7],
  /** The cover of a card at its densest; the beats a loop (M4: a beat is 1 s live, the loop 8 s). */
  cover: 0.75, beats: 8,
  /** The rows, the far one first, each: its depth from the bank's middle toward the eye (of the box's depth), its middle's height over the box's floor and its height (of the box's height), its speed (of the frame's width at its depth, a beat), its cards, its first seed, its share of the cover, its grey (the share of the horizon's light it gives back). */
  rows: [[0.25, 0.34, 0.68, 0.035, 4, 0.61, 0.8, 0.75], [0.54, 0.2, 0.4, 0.05, 3, 0.19, 1, 0.85]],
  /** The first row a level draws ("medium keeps two layers sliding past": the bank and the near row). */
  levelFrom: { final: 0, high: 0, medium: 1, low: 2 },
  /** The pass it is drawn in: behind the glass. */
  passes: ['behind'],
} as const;

/**
 * FOG'S LULL (kit/spec/MOTION.md 3.12, Events: "`lull`, a thinner patch crosses the sculpture over 6 beats and it stands
 * clearer, 2 per schedule"; Reduced motion: "no `lull`"). A first form (Dec 12, 2026, 9:05 AM MT, order 278; on main the
 * page's schedule ran the event and nothing of the fog read it): while a lull runs, the veil before the glass and the
 * middle layers behind it thin by their own shares and come back, rising over `ease` of the event's length and falling
 * over as much (the dust's own shape, ../dust/events.ts, by import). Nothing is kept from frame to frame: the share is
 * the frame's own, so a frame drawn alone is the frame the page shows.
 * WRONG STILL: the cards thin in place and all at once, no patch is seen to travel across; the bank's own body does not
 * thin; the far water does not come and go.
 */
export const LULL = {
  /** The event's name; the share of its length it rises over, and falls over. */
  name: 'lull', ease: 0.3,
  /** The share of its cover the veil loses at the lull's middle, and the share the middle layers lose. */
  veil: 0.75, layers: 0.4,
} as const;

/** How far a lull stands in a frame, 0 to 1: the strongest of the lulls running in it; none under reduced motion, none of one that waits. */
export function lullOf(frame: Pick<WorldFrame, 'events' | 'reducedMotion'>): number {
  if (frame.reducedMotion) return 0;
  let most = 0;
  for (const event of frame.events ?? []) if (event.name === LULL.name && !event.waiting) most = Math.max(most, eventStands(event.share, LULL.ease));
  return most;
}

/**
 * THE GUST ON MY SHEETS (Dec 12, 2026, 9:25 AM MT, order 278; kit/spec/MOTION.md 3.16, Events: "`gust`, the stream speeds
 * up"; 3.10: "`gust`, speed x 1.4 and density x 1.5 for 3 beats, the cloud nearly lost to view", "`lull` ... the cloud
 * seen clear"). A first form: on main the pages of Windy and Blizzard ran both events and no sheet of mine read them.
 * WINDY: while a gust runs, the streams' read runs ahead of the loop by `lengths` whole lengths, by the dust's own sum
 * (`eventGone`, ../dust/events.ts), level at both ends: a whole number, so the read is the loop's own again when the
 * gust is over and nothing is kept from frame to frame. BLIZZARD: the plume's cover is `dense` times in a gust and
 * `clear` times in a lull, by `eventStands`. No gust under reduced motion (3.10, 3.16: "no `gust`").
 * WRONG STILL: a whole length in six beats is twice the stream's speed at the gust's height, not the picture's 1.5
 * times, and two gusts that run together add; Windy's lull (x 0.6) is not read; the plume's speed does not change;
 * the whirls read neither.
 * THE HURRICANE'S BANDS (Dec 12, 2026, 11:18 AM MT; kit/spec/MOTION.md 3.20, Events: "`gust`, bands x 1.3 and a sheet of
 * spray crosses the water, 3 beats, 4 per schedule"; "Reduced motion: ... no `gust`"; the film's `closeups:tear`): the
 * bands, the wound body under them and the rags run ahead by the same whole length a gust, as Windy's streams do.
 * WRONG STILL there: a whole length in three beats is far over the picture's 1.3 times (the bands' own travel is one
 * length in eight beats); x 1.3 itself is not a whole length and so would not close on the loop; no cover changes.
 */
export const GUST = {
  /** The event's name; the share of its length it rises over, and falls over. */
  name: 'gust', ease: 0.3,
  /** Windy and the hurricane's bands: the whole lengths of their read they run ahead by in one gust. */
  lengths: 1,
  /** Blizzard: the plume's cover at a gust's height, and at a lull's middle, times its own. */
  dense: 1.5, clear: 0.6,
} as const;

/**
 * THE TURN OF A MOVE ON THE SHEETS (Dec 12, 2026, 10:10 AM MT, order 278; WORLD's find, 9:54 AM: "what still cuts at
 * 0.371 to 0.379 is your bands and rags on the spiral and the white on the streams"). Between two kinds the mover thins
 * a body to its least opacity (0.2 to 0.23 MEASURED at the turn, vapour 1) and swaps it for the next in one frame. A
 * sheet whose cover was the vapour's share times that opacity stood at a fifth of itself in the last frame and at
 * nothing in the next. Now the bands, Windy's vapour and the tornado's wisps take the opacity to the power `power`:
 * under a hundredth of their cover at the turn (0.2 cubed is 0.008), whole at rest (1 cubed is 1).
 * WRONG STILL: they come in later and leave sooner than the glass they lie on.
 */
export const TURN = { power: 3 } as const;
/** A sheet's share of its cover by its object's arrival: the vapour's share times the opacity to `TURN.power`; whole with no arrival. */
export const sheetShare = (o: { arrival?: { vapour: number; opacity: number } | undefined }): number => (o.arrival ? o.arrival.vapour * o.arrival.opacity ** TURN.power : 1);

/** What the frame's gusts ask of a sheet: how far a gust stands, 0 to 1 (the strongest), and the lengths the read is ahead by (each gust's own, summed). None under reduced motion, none of one that waits. */
export function gustOf(frame: Pick<WorldFrame, 'events' | 'reducedMotion'>): { stands: number; ahead: number } {
  let stands = 0, ahead = 0;
  if (!frame.reducedMotion) for (const event of frame.events ?? []) if (event.name === GUST.name && !event.waiting) {
    stands = Math.max(stands, eventStands(event.share, GUST.ease)); ahead += GUST.lengths * eventGone(event.share, GUST.ease);
  }
  return { stands, ahead };
}

/**
 * THE GUST'S SPRAY ON THE HURRICANE'S SEA (Dec 12, 2026, 11:33 AM MT, order 278; kit/spec/MOTION.md 3.20, Events:
 * "`gust`, bands x 1.3 and a sheet of spray crosses the water, 3 beats, 4 per schedule"; "Reduced motion: ... no
 * `gust`"; the film's `closeups:tear`). On main nothing drew it and no row held it (the water reads no event). A
 * first form: the sheet's own text on a few long low cards a gust (rags), standing on the sea a little under the horizon, that go
 * from past the frame's left edge to past its right over the gust's length (the wind is from screen left, MOTION
 * 3.0), its cover up and down by the gust's own shape; its streaks run along it as the plume's do. The place is the
 * event's share alone, so a frame drawn alone is the frame the page shows. Its light is the bands' (the sheet's level, lit by the storm's sky).
 * WRONG STILL: it is a flat card on the air over the sea, not spray torn from the crests; it does not lie on the
 * waves or in the sea's mirror; its speed is the frame's width in three beats, not the wind's; none on the Map.
 */
export const SPRAY = {
  /** The part whose objects it crosses under: its arrival and its place set the sheet's depth and size. */
  of: 'hurricane-spiral',
  /** The streaks' four and the card's four: feathered strands that sway once a card and a wide veil (with the plume's thin strands a sheet stood as one ruled line along its middle, with strands 1.2 wide as one even bar: SEEN). */
  across: 8, strand: 0.5, travel: 2, skyShare: 0.8, card: [0.3, 2, 1, 0.7],
  /** The cover of the sheet at a gust's height, and its tone (the share of the sheet's level its light stands at, as the bands' rags'). */
  cover: 0.45, tone: 0.8,
  /**
   * WHERE TYPE STANDS THE SHEET GIVES UP ITS COVER (Dec 12, 2026, 7:40 PM MT, order 278, the lead's D729; MEASURED on
   * c5e509c9, Desktop Now with a gust's band standing, the type's judge: "Falling" 1.61 to 1 and "In 6 h 30 min" 1.84
   * to 1, both under the floor of 3; on iPhone "4 PM" on the ring 3.30 where it is 7.87 with no gust). The sheet is a
   * layer behind type (kit/spec/SCREENS.md 8), and the scene's field does not hold it up: Hurricane's shade has a depth
   * of 0 (MEASURED: the blocks are handed, the field is 0 everywhere). `under`: the share of its cover the sheet gives
   * up at a block of type (../shared/shade.ts, softShadeStands: 1 on the block, falling to 0 over the shade's own fall).
   */
  under: 1,
  /**
   * The sheet is a few rags, placed by the screen so they are in the frame of the close view too (there the sea at the
   * spiral's own depth is under the frame's foot). `long`: the whole sheet's length, of the frame's width (every rag
   * lies inside it, so all of it is past the frame's edge at a gust's two ends). A rag: where its middle is along the
   * sheet (of the frame's width, from the sheet's middle), how far under the horizon's row the sea is where it stands
   * (of the frame's height: the nearer the eye, the lower), its length (of the frame's width) and its height from the
   * sea up (of the frame's height), its seed's step and its share of the cover. The first seed, and the seed's step by
   * the bar a gust starts on. The rags a level draws, from the first.
   */
  long: 0.8, rags: [[0, 0.06, 0.38, 0.06, 0, 1], [-0.22, 0.09, 0.3, 0.05, 0.31, 0.8], [0.2, 0.045, 0.3, 0.045, 0.57, 0.7]], seed: 0.37, step: 0.21,
  per: { final: 3, high: 3, medium: 2, low: 1 },
  /**
   * A GUST THAT BEGAN BEFORE THE MOTION DID HAS NO SHEET (Dec 12, 2026, 6:40 PM MT, order 278, D677; the water's
   * builder's measure on main, Desktop Now: the far sea's box held 10,847 px over level 170 at frame 0, 1,788 at
   * frame 30, 413 at frame 479). The sheet did come and go by the gust's own shape; what stood whole on the first
   * frame was a gust the schedule began half a bar BEFORE bar 0 (MEASURED in capture: share 0.667 at frame 0, start
   * bar -0.5; src/motion/events.ts, eventsOfFrame: the kind's natural schedule repeats and capture has no opening
   * to hold it off), so its way in from past the left edge was never drawn and the sheet stood there at once. The
   * page a visitor opens holds the schedule off through its opening (MEASURED: no gust there). The motion's bars
   * begin at this one: a gust that began before it is not drawn.
   */
  fromBars: 0,
  /** The pass it is drawn in: after the glass, tested against its depth; not in the sea's mirror. */
  passes: ['front'],
} as const;

/** The spray's sheets of a frame in plain numbers for the drawer and the tests: for each gust that runs (none under reduced motion, none that waits, none that began before the motion did: `fromBars`) the sheet's middle across from the frame's middle, for a frame `frameM` wide and a sheet `longM` long (the drawer hands both in frame widths: 1 and `SPRAY.long`); its share of the cover; its seed. At a gust's start the whole sheet is past the left edge, at its end past the right. */
export function sprayAt(frame: Pick<WorldFrame, 'events' | 'reducedMotion'>, frameM: number, longM: number): [number, number, number][] {
  const out: [number, number, number][] = [];
  if (!frame.reducedMotion) for (const event of frame.events ?? []) if (event.name === GUST.name && !event.waiting && !(event.startBars < SPRAY.fromBars)) out.push([(event.share - 0.5) * (frameM + longM), eventStands(event.share, GUST.ease), SPRAY.seed + SPRAY.step * event.startBars]);
  return out;
}

/** A row of the fog's middle layers in plain numbers for the drawer and the tests: each card's middle across from the eye's line and its length, in metres, for a frame this wide at the row's depth. */
export function layerCards(row: number, frameM: number): [number, number][] {
  const [, , , speed, cards] = LAYERS.rows[row]!, long = speed * LAYERS.beats * frameM / (LAYERS.travel * (1 - SHEET.fade));
  return Array.from({ length: cards }, (_, i) => [(i - (cards - 1) / 2) * (1 - SHEET.fade) * long, long]);
}

/**
 * THE DROP'S SPILL (Dec 12, 2026, 7:45 AM MT, order 278; kit/spec/MOTION.md 6.2, Supporting: "The mist in the space
 * above the water curls, gathers, and spills out and away to the right and down, as drawn"; "Mist drifts at 0.05 m/s
 * (start) and always travels; it never fades in place"; picture Desktop 05 Humidity: a thin pale mist off the drop's
 * right flank, low, going right and down to the sea). On main none was drawn; the mist INSIDE the glass is the
 * world's (../glass/drop.ts). A first form: the sheet's own text on two cards that stand off the flank and run right
 * and down; the streaks travel along each card one length a loop, so the mist always travels and a card's ends fade
 * it in off the glass and out over the sea. Its light is the horizon's own, as the fog's veil's.
 * WRONG STILL: the amount is a setting, not the frame's (the drop's object carries no temperature and dew point); it
 * does not come out of the glass's mouth, it stands beside the flank; it does not gather before it spills.
 */
export const SPILL = {
  /** The part whose objects it spills from. */
  of: 'drop',
  /** The streaks' four (`across`, `strand`, the lengths a loop and `skyShare`: the horizon's light alone). */
  across: 2, strand: 0.5, travel: 1, skyShare: 1,
  /** The card's four as the text reads them. */
  card: [0.3, 1, 1, 0.6],
  /** The cover of a card at its densest with the whole amount; how far nearer the eye than the drop's middle it is tested, of the box's width. */
  cover: 0.85, before: 0.6,
  /** The mist's amount (6.2: 1 minus (temperature minus dew point) over 30 degrees F, held between 0 and 1; at 64 and 54 degrees 0.67). */
  amount: 0.67,
  /** The drift, metres a second (6.2, a start), and the loop's seconds: a card's length (4/3 of the box's 0.4 m) times the share of it the streaks go a loop (`travel` times 1 less the sheet's `fade`) over the seconds is this. */
  driftMs: 0.05, loopSeconds: 8,
  /** The cards, each: where it begins across and up from the box's middle (of the box's width and height), the way it runs in degrees (0 to the right, -90 down), its length and its width (of the box's width), its seed, its share of the cover, its tone (the share of the horizon's light it gives back). */
  cards: [[0.36, -0.2, -66, 1.3333, 0.5, 0.31, 1, 1], [0.3, -0.33, -40, 1.3333, 0.55, 0.74, 0.55, 1]],
  /** The first card of the row a level draws: a card is a draw. THE LOW LEVEL (Dec 12, 2026, 10:50 AM MT, order 278, item 2; decided by the vapour's builder): a visitor at low saw bare glass with no vapour at all, so low draws the least that reads: here the one lower card. */
  levelFrom: { final: 0, high: 0, medium: 1, low: 1 },
  /** The pass it is drawn in: after the glass, not in the sea's mirror. */
  passes: ['front'],
} as const;

/** How fast the streaks of a card of the spill go along it, metres a second, for a box of this width. */
export function spillDriftMs(n: number, widthM: number): number {
  return SPILL.travel * (1 - SHEET.fade) * SPILL.cards[n]![3] * widthM / SPILL.loopSeconds;
}

/** A card of the spill in plain numbers for the drawer and the tests: its middle across and up from the box's middle, in metres, for a box of this width and height. */
export function spillAt(n: number, widthM: number, heightM: number): [number, number] {
  const [x, y, deg, long] = SPILL.cards[n]!, a = deg * Math.PI / 180;
  return [x * widthM + 0.5 * long * widthM * Math.cos(a), y * heightM + 0.5 * long * widthM * Math.sin(a)];
}

const S = SHEET, P = PLUME, W = WINDY, B = BANDS, V = VEIL, T = WISPS, D = SPILL, L = LAYERS, Y = SPRAY, RAD = Math.PI / 180;
/** The card's point is moved toward the eye along its own ray by `uNear` metres: the same place on the screen, a nearer depth. */
export const SHEET_VERT = /* glsl */ `varying vec3 vUv; uniform float uNear;
#ifdef SHEET_MANY
// MANY CARDS IN ONE DRAW (the bands; Dec 12, 2026, order 278, the lead's D781): a card's model and its place before the
// eye come a card (the second made on the CPU as the renderer makes modelViewMatrix, so the sums here are the same
// sums), and its seed, cover, tone and card's four go to the fragment as they stand, never blended across the card.
attribute mat4 aView; attribute vec4 aOne, aCard; flat varying vec4 vOne, vCard;
#define SHEET_MODEL instanceMatrix
#define SHEET_VIEW aView
#else
#define SHEET_MODEL modelMatrix
#define SHEET_VIEW modelViewMatrix
#endif
void main(){
  // THE SEA'S FADE: beside the card's two places goes the point's height over the sea (the world's level 0) in the
  // card's own widths (its model's first column), so the fade is the same share of the pillar on every layout.
  vUv = vec3(uv.x * 2.0 - 1.0, uv.y, (SHEET_MODEL * vec4(position, 1.0)).y / length(SHEET_MODEL[0].xyz));
  vec4 m = SHEET_VIEW * vec4(position, 1.0);
  m.xyz *= 1.0 - uNear / length(m.xyz);
  gl_Position = projectionMatrix * m;
#ifdef SHEET_MANY
  vOne = aOne; vCard = aCard;
#endif
}`;
export const SHEET_FRAG = /* glsl */ `precision highp float;
varying vec3 vUv; uniform highp sampler3D uVapourNoise; uniform float uLoop, uAhead, uThin, uNight, uUnder; uniform vec4 uStreak; uniform vec3 uSunCol, uHorizonLight;
#ifdef SHEET_MANY
flat varying vec4 vOne, vCard;
#define uSeed vOne.x
#define uBright vOne.y
#define uTone vOne.z
#define uCard vCard${GUARD}#else
uniform float uSeed, uBright, uTone; uniform vec4 uCard;
#endif
${SHADE_GLSL}
vec3 topOne(vec3 c){ return c / max(max(c.r, c.g), max(c.b, 1e-6)); }
void main(){
  float u = vUv.x, v = vUv.y, back = 0.0, cut = 1.0, tile = 1.0, slim = 1.0;
#ifdef SHEET_MANY
  // THE WOUND BODY (BANDS.wound; a card that says its bands in vOne.w): the card's two places become a place across
  // a band and the way out from the eye's ring, along a line that winds about the card's middle; each band its own
  // share of the pattern, the run turned back so it goes in toward the eye (twice the loop's and the gust's way, added
  // to the place along the read), nothing inside the ring and at the card's rim.
  if(vOne.w > 0.0){
    vec2 c = vec2(u, 2.0 * v - 1.0);
    float r = length(c), ph = vOne.w * (safeAtan(c.y, c.x) / 6.2832 + ${f(B.wound.wind)} * log(max(r, 1e-3)));
    u = 2.0 * (ph - floor(ph)) - 1.0; v = mix(${f(B.wound.span[0])}, ${f(B.wound.span[1])}, clamp((r - ${f(B.wound.eye)}) / ${f(1 - B.wound.eye)}, 0.0, 1.0));
    back = 2.0 * (uLoop * uStreak.z + uAhead) + 0.37 * mod(floor(ph), vOne.w); tile = ${f(B.wound.across / B.across)}; slim = ${f(B.strand / B.wound.strand)};
    cut = smoothstep(0.0, ${f(B.wound.edge[0])}, r - ${f(B.wound.eye)}) * (1.0 - smoothstep(${f(B.wound.edge[1])}, 1.0, r));
  }
#endif
  float q = v / ${f(1 - S.fade)} - uLoop * uStreak.z - uAhead, foot = 1.0 - smoothstep(0.0, ${f(S.pool)}, v), x = u * 0.5 / uCard.x;
  q += back;
  vec4 w = texture(uVapourNoise, vec3(x + uSeed * 3.1, q, uSeed + 0.5));
  vec2 p = vec2(x, q) + ${f(S.warp)} * (w.rg - 0.5);
  p.x *= tile;
  vec4 n = texture(uVapourNoise, vec3(p.x * uCard.x * uStreak.x + uSeed * 1.7, p.y * uCard.y, uSeed));
  float t = 6.2832 * uCard.z * q;
  float d = (u - ${f(S.off)} * sin(uSeed * 9.0) + ${f(2 * S.warp)} * uCard.x * (w.r - 0.5) - (1.0 - ${f(S.still)} * foot) * (${f(S.a1)} * sin(t + uSeed * 5.0) + ${f(S.a2)} * sin(2.0 * t + uSeed * 9.0))) / uCard.w;
  float g = smoothstep(0.3, 0.8, n.r);
  vec2 s = (d - ${f(S.reach)} * (${f(S.sway)} * sin(2.0 * t + vec2(0.0, 2.1) + uSeed * 7.0) + ${f(S.curl)} * (n.ga - 0.5))) / (uStreak.y * (1.0 + ${f(S.spread)} * g));
  s *= slim; s *= s;
  float a = exp2(-(${f(S.fallAcross)} * d * d + ${f(S.fallField)} * (1.0 - exp(-min(s.x, s.y))) + ${f(S.thinning)} * g + uThin * v + ${f(S.fallEnds)} * (smoothstep(${f(1 - S.fade - 0.1)}, 1.0, v) + 1.0 - smoothstep(0.0, ${f(S.fade)}, v)) + ${f(S.fallSide)} * smoothstep(0.5, 1.0, abs(u))));
  gl_FragColor = vec4(${f(S.level)} * uTone * uNight * topOne(mix(topOne(uSunCol), topOne(uHorizonLight), uStreak.w)), min(a * uBright, 1.0) * smoothstep(0.0, ${f(S.seaFade)}, vUv.z));
#ifdef SHEET_MANY
  // The bands' shade (BANDS.wound.shade): grey where the pattern's puffs are thin; and the wound body's two ends.
  gl_FragColor.rgb *= 1.0 - ${f(B.wound.shade[0])} * (1.0 - smoothstep(${f(B.wound.shade[1])}, ${f(B.wound.shade[2])}, n.g)); gl_FragColor.a *= cut;
#endif
  // A ROW THAT LIES BEHIND TYPE GIVES UP ITS COVER WHERE TYPE STANDS (uUnder: the share it gives up at a block's own
  // place, falling to none over the shade's own fall round it; 0 for every row but the gust's spray, which then runs
  // none of this). By the blocks alone, with no depth in it: Hurricane's frame has blocks and a depth of 0 (MEASURED).
  if(uUnder > 0.0) gl_FragColor.a *= 1.0 - uUnder * softShadeStands(${TYPE_PX_AT});
}`;

/**
 * THE SEA'S FADE in plain numbers, line for line with the two texts, for the tests and the proofs: the share of its light
 * a point of the unit card (`x`, `y` from -0.5 to 0.5) keeps under the card's model, by its height over the sea (the
 * world's level 0) in the card's own widths. None at the sea and under it, all of it from `seaFade` widths up, by a soft
 * step: a straight share left the last row of the screen 90 levels over the sea, a line still (MEASURED, Desktop, beat 2.14).
 */
export function wispOverSea(card: Matrix4, x: number, y: number): number {
  const over = new Vector3(x, y, 0).applyMatrix4(card).y / new Vector3().setFromMatrixColumn(card, 0).length();
  const t = Math.min(Math.max(over / S.seaFade, 0), 1);
  return t * t * (3 - 2 * t);
}

/** The frame's pillars: the objects the wisps stand in. */
export const wispPillars = (frame: WorldFrame): WorldObject[] => frame.objects.filter((object) => object.part === S.of);

/** A row's cards of one pass: it sets the card's words and its place, then asks for the draw. */
type Row = (pass: PartPass, u: ShaderMaterial['uniforms'], matrix: Matrix4, draw: () => void, flush: () => void) => void;
const model = new Matrix4(), card = new Matrix4(), ride = new Matrix4(), size = new Vector3(), turned = new Euler(), before = new Matrix4();

/**
 * THE FAN AND THE TYPE (P.type): the share of a card's length left where the frame holds type on the open scene (the
 * soft shade's blocks, CSS px, as the interface gives them): the card's middle line is followed on the screen from
 * its foot, and where it would enter a block (taken wider by half the card's width and by `clear` px) the card ends
 * there. A block that stands in part (`share`, type arriving or leaving) cuts by that share of the way, so the fan's
 * length never steps at one frame. No block, no horizon on the screen: the card whole.
 */
export function plumeShortOfType(frame: WorldFrame, o: WorldObject, [x, y, turn, long, wide]: readonly number[]): number {
  const blocks = frame.shade?.blocks ?? [], eye = frame.camera, horizonY = eye.horizonY;
  if (blocks.length === 0 || horizonY === null || horizonY === undefined) return 1;
  const w = o.box[0] * o.at.scale[0], h = o.box[1] * o.at.scale[1], pxM = eye.focalPx / (eye.position[2] - o.at.position[2]);
  const sx = eye.axisX + (o.at.position[0] + x! * w / 2 - eye.position[0]) * pxM, sy = horizonY - (o.at.position[1] + y! * h / 2 - eye.position[1]) * pxM;
  const c = Math.cos(turn! * RAD), s = Math.sin(turn! * RAD), longPx = long! * w * pxM, pad = wide! * h * pxM / 2 + P.type.clear;
  let part = 1;
  for (const { rect, share } of blocks) {
    const t = (rect.x - P.type.clear - sx) / c, at = sy - s * t;
    if (!(t > 0) || t >= longPx || at < rect.y - pad || at > rect.y + rect.height + pad) continue;
    part = Math.min(part, 1 - (share ?? 1) * (1 - t / longPx));
  }
  return part;
}

/** The plume's drawer: its cards in each object's box as handed, along the box's own width (the wind is from screen left, MOTION 3.0). */
export const createPlumeSheetDrawer = (context: PartContext): PartDrawer => sheetDrawer(context, P.passes, [P.across, P.strand, P.travel, P.skyShare], (pass, u, matrix, draw) => {
  // THE HOURS' RING, where the frame holds one: its hours stand nearer the eye than the sculpture, so each is carried along its line of sight onto a plume's plane.
  const hours = pass.frame.objects.filter((one) => one.part === P.ring.part && typeof one.values[P.ring.value] === 'number'), count = hours.length, eye = pass.frame.camera.position;
  const cards = count > 0 ? P.inRing.cards : P.cards;
  (u.uStreak!.value as Vector4).z = count > 0 ? P.inRing.travel : P.travel; // whole under the reduced word too: the loop's share handed is the half-rate one (lit)
  (u.uCard!.value as Vector4).set(P.card[0]!, count > 0 ? P.inRing.tiles : P.card[1]!, P.card[2]!, P.card[3]!); u.uThin!.value = P.thin;
  for (const o of pass.objects) {
    let cx = 0, cy = 0, reach = 0;
    const seen = hours.map((one) => { const t = (eye[2] - o.at.position[2]) / (eye[2] - one.at.position[2]); return [eye[0] + (one.at.position[0] - eye[0]) * t, eye[1] + (one.at.position[1] - eye[1]) * t, P.ring.clear * one.box[0] * one.at.scale[0] * t] as const; });
    for (const [x, y] of seen) { cx += x / count; cy += y / count; }
    for (const [x, y, clear] of seen) reach += (Math.hypot(x - cx, y - cy) - clear) / count;
    const w = o.box[0] * o.at.scale[0], h = o.box[1] * o.at.scale[1], k = P.cover * (o.arrival ? (0.5 * (o.arrival.vapour + o.arrival.glass) * o.arrival.opacity) ** P.ramp : 1) * (1 + (GUST.dense - 1) * gustOf(pass.frame).stands) * (1 - (1 - GUST.clear) * lullOf(pass.frame));
    for (const [x, y, turn, long, wide, seed, share, tone] of cards.slice(P.levelFrom[pass.frame.format.tier])) {
      const c = Math.cos(turn * RAD), s = Math.sin(turn * RAD), fx = o.at.position[0] + x * w / 2 - cx, fy = o.at.position[1] + y * h / 2 - cy, b = fx * c + fy * s, d = b * b - fx * fx - fy * fy + reach * reach;
      const part = count > 0 ? Math.min(1, Math.max(0, d > 0 ? (Math.sqrt(d) - b) / (long * w) : 0)) : plumeShortOfType(pass.frame, o, [x, y, turn, long, wide]);
      if (part < P.ring.least) continue;
      u.uSeed!.value = seed; u.uBright!.value = k * share; u.uTone!.value = tone;
      matrix.multiplyMatrices(bodyModel(o, model), card.makeRotationZ((turn - 90) * RAD).setPosition((x + part * long * c) * w / 2, y * h / 2 + part * long * s * w / 2, 0).scale(size.set(wide * h, part * long * w, 1)));
      draw();
    }
  }
}, true);

/** Windy's vapour's drawer: one card a stream of each wind sculpture the frame holds, from the stream's tail along its run, and one off each curl; they ride with the glass. */
export const createWindySheetDrawer = (context: PartContext): PartDrawer => sheetDrawer(context, W.passes, [W.across, W.strand, W.travel, W.skyShare], (pass, u, matrix, draw) => {
  (u.uStreak!.value as Vector4).z = W.travel; // whole under the reduced word too: the loop's share handed is the half-rate one (lit)
  (u.uCard!.value as Vector4).set(...W.card);
  u.uAhead!.value = gustOf(pass.frame).ahead; // THE GUST (GUST): the streams' read runs ahead, a whole length a gust
  const tier = pass.frame.format.tier, by = 2 * Math.PI * ((u.uLoop!.value as number) + W.ride);
  for (const o of pass.frame.objects) {
    if (o.part !== W.of) continue;
    const w = o.box[0] * o.at.scale[0], k = W.cover * sheetShare(o), [rx, ry, rz] = o.at.rotation;
    // THE GLASS'S OWN MOVE (../pipeline.ts, the part `windy-streams`): its rise and its turn, one cycle a loop, so the vapour lies on the glass through the loop.
    ride.makeTranslation(o.at.position[0], o.at.position[1] + o.box[1] * o.at.scale[1] * MOTION.hoverShare * Math.sin(by), o.at.position[2]).multiply(card.makeRotationFromEuler(turned.set(rx * RAD, ry * RAD - MOTION.turnDeg * RAD * Math.cos(by), rz * RAD, 'XYZ')));
    u.uNear!.value = W.before * w;
    const lay = (x: number, y: number, z: number, turn: number, long: number, wide: number, seed: number, bright: number): void => {
      u.uSeed!.value = seed; u.uBright!.value = bright;
      matrix.multiplyMatrices(ride, card.makeRotationZ(turn - Math.PI / 2).setPosition((x + 0.5 * long * Math.cos(turn)) * w, (y + 0.5 * long * Math.sin(turn)) * w, z * w).scale(size.set(wide * w, long * w, 1)));
      draw();
    };
    STREAMS.three.forEach((s, n) => {
      if (n >= W.levelFrom[tier]) { const dx = s.end[0] - s.tail[0], dy = s.end[1] - s.tail[1]; lay(s.tail[0], s.tail[1], s.z, Math.atan2(dy, dx), W.over * Math.hypot(dx, dy), W.wide, W.seeds[n]!, k * W.shares[n]!); }
    });
    // OFF THE CURLS: a fainter card from the far side of each curl, downwind and a little up or down by the way the curl winds.
    STREAMS.three.forEach((s, n) => {
      if (n >= W.peel.levelFrom[tier]) lay(s.end[0] + W.peel.from * s.narrow * s.r0, s.end[1] + (s.up ? 1 : -1) * s.r0, s.z, (s.up ? 1 : -1) * W.peel.turnDeg * RAD, W.peel.long, W.peel.wide, W.seeds[n]! + W.peel.seed, k * W.peel.share * W.shares[n]!);
    });
    // THE WHIRLS OFF THE CURLS (W.whirl): each a square card about its own middle, where `whirlAt` says at the loop's share.
    const H = W.whirl;
    (u.uCard!.value as Vector4).set(...H.card); (u.uStreak!.value as Vector4).x = H.streak[0]; (u.uStreak!.value as Vector4).y = H.streak[1];
    STREAMS.three.forEach((s, n) => {
      for (let j = 0; n >= H.levelFrom[tier] && j < H.per; j += 1) {
        const [x, y, turn, side, shown] = whirlAt(u.uLoop!.value as number, n, j, w);
        if (shown > 0) lay(x - 0.5 * side * Math.cos(turn), y - 0.5 * side * Math.sin(turn), s.z, turn, side, side, W.seeds[n]! + H.seed + H.step * j, k * H.cover * W.shares[n]! * shown);
      }
    });
    (u.uCard!.value as Vector4).set(...W.card); (u.uStreak!.value as Vector4).x = W.across; (u.uStreak!.value as Vector4).y = W.strand;
  }
}, true);

/** The tone that hands a card the horizon's own light: the text's light is a fixed level times the tone and the night's share, so this is the horizon's light over those two. */
const skyTone = (u: ShaderMaterial['uniforms']): number => { const light = u.uHorizonLight!.value as ArrayLike<number>; return Math.max(light[0]!, light[1]!, light[2]!) / (S.level * ((u.uNight!.value as number) || 1)); };

/** The tornado's wisps' drawer: two cards round every funnel the frame holds, each where `funnelWispAt` says at the loop's share. */
export const createWispsSheetDrawer = (context: PartContext): PartDrawer => sheetDrawer(context, T.passes, [T.across, T.strand, T.travel, T.skyShare], (pass, u, matrix, draw) => {
  (u.uStreak!.value as Vector4).z = T.travel; (u.uCard!.value as Vector4).set(...T.card); u.uThin!.value = 0;
  const loop = u.uLoop!.value as number, from = T.levelFrom[pass.frame.format.tier];
  for (const o of pass.frame.objects) {
    if (o.part !== T.of) continue;
    const w = o.box[0] * o.at.scale[0], h = o.box[1] * o.at.scale[1], k = T.cover * sheetShare(o);
    T.two.forEach(([up, far, rise, wide, seed, share, grey], n) => {
      const [x, z, tilt, long, shown] = funnelWispAt(loop, n), y = (up - 0.5) * h - T.past * rise * w / 2;
      if (n < from || !(k * shown > 0)) return;
      u.uSeed!.value = seed; u.uBright!.value = k * share * shown; u.uTone!.value = grey; u.uNear!.value = (T.before + far - z) * w;
      // The funnel's own lean (the world's: its top stands to the side of its foot), so the orbit's middle is on the axis at the card's height.
      matrix.multiplyMatrices(bodyModel(o, model), card.makeRotationZ((tilt - 90) * RAD).setPosition(TORNADO.funnel.lean * y + x * w, y, z * w).scale(size.set(wide * w, long * w, 1)));
      draw();
    });
  }
  u.uTone!.value = 1;
}, true);

/** The drop's spill's drawer: its cards off the right flank of every drop the frame holds, each where `spillAt` says, the streaks travelling along it. */
export const createSpillSheetDrawer = (context: PartContext): PartDrawer => sheetDrawer(context, D.passes, [D.across, D.strand, D.travel, D.skyShare], (pass, u, matrix, draw) => {
  (u.uStreak!.value as Vector4).z = D.travel; (u.uCard!.value as Vector4).set(...D.card); u.uThin!.value = 0;
  const sky = skyTone(u), from = D.levelFrom[pass.frame.format.tier];
  for (const o of pass.frame.objects) {
    if (o.part !== D.of) continue;
    const w = o.box[0] * o.at.scale[0], h = o.box[1] * o.at.scale[1], k = D.cover * D.amount * (o.arrival ? o.arrival.vapour * o.arrival.opacity : 1);
    u.uNear!.value = D.before * w;
    D.cards.forEach(([, , deg, long, wide, seed, share, grey], n) => {
      if (n < from || !(k > 0)) return;
      const [x, y] = spillAt(n, w, h);
      u.uSeed!.value = seed; u.uBright!.value = k * share; u.uTone!.value = grey * sky;
      matrix.multiplyMatrices(bodyModel(o, model), card.makeRotationZ((deg - 90) * RAD).setPosition(x, y, 0).scale(size.set(wide * w, long * w, 1)));
      draw();
    });
  }
  u.uTone!.value = 1;
}, true);

/** The fog's middle layers' drawer: the rows' cards behind the glass wherever the frame holds a fog bank, each row across the frame at its own depth, the far row first. */
export const createLayersSheetDrawer = (context: PartContext): PartDrawer => sheetDrawer(context, L.passes, [L.across, L.strand, L.travel, L.skyShare], (pass, u, matrix, draw) => {
  (u.uStreak!.value as Vector4).z = L.travel; (u.uCard!.value as Vector4).set(...L.card); u.uThin!.value = 0; u.uNear!.value = 0;
  const sky = skyTone(u), { camera: eye, format } = pass.frame, from = L.levelFrom[format.tier];
  for (const o of pass.frame.objects) {
    if (o.part !== L.of) continue;
    const h = o.box[1] * o.at.scale[1], k = L.cover * (o.arrival ? o.arrival.vapour * o.arrival.opacity : 1) * (1 - LULL.layers * lullOf(pass.frame)) * (1 - handedOn(pass.frame.objects)) * (1 - jarredOn(pass.frame.objects)); // less what the sculpture is handed on by (./index.ts, handedOn; lab, D1767 item 3)
    L.rows.forEach(([deep, up, tall, , , seed, share, grey], n) => {
      if (n < from || !(k > 0)) return;
      const z = o.at.position[2] + deep * o.box[2] * o.at.scale[2];
      u.uBright!.value = k * share; u.uTone!.value = grey * sky;
      layerCards(n, format.width / eye.focalPx * (eye.position[2] - z)).forEach(([x, long], i) => {
        u.uSeed!.value = seed + 0.13 * i;
        matrix.copy(card.makeRotationZ(-Math.PI / 2).setPosition(eye.position[0] + x, o.at.position[1] + (up - 0.5) * h, z).scale(size.set(tall * h, long, 1)));
        draw();
      });
    });
  }
  u.uTone!.value = 1;
}, true);

/** The gust's spray's drawer: one sheet of rags a running gust where the frame holds a spiral, where `sprayAt` says, standing on the sea. */
export const createSpraySheetDrawer = (context: PartContext): PartDrawer => sheetDrawer(context, Y.passes, [Y.across, Y.strand, Y.travel, Y.skyShare], (pass, u, matrix, draw) => {
  (u.uStreak!.value as Vector4).z = Y.travel; (u.uCard!.value as Vector4).set(...Y.card); u.uThin!.value = 0; u.uNear!.value = 0; u.uAhead!.value = 0;
  const { camera: eye, format } = pass.frame;
  if (eye.horizonY === null) return; // the Map has no horizon and no sea to stand on
  u.uTone!.value = Y.tone; u.uUnder!.value = Y.under;
  for (const o of pass.frame.objects) {
    if (o.part !== Y.of) continue;
    const k = Y.cover * sheetShare(o);
    for (const [at, stands, seed] of sprayAt(pass.frame, 1, Y.long)) {
      if (!(k * stands > 0)) continue;
      for (const [along, under, long, tall, step, share] of Y.rags.slice(0, Y.per[format.tier])) {
        // A rag's depth: where the sea lies `under` of the frame below the horizon (a level eye: the rows under the horizon are the eye's height over the depth, times the focal length).
        const far = eye.focalPx * eye.position[1] / (under * format.height), perPx = far / eye.focalPx, tallM = tall * format.height * perPx;
        u.uSeed!.value = seed + step; u.uBright!.value = k * stands * share;
        matrix.copy(card.makeRotationZ(-Math.PI / 2).setPosition(eye.position[0] + (format.width / 2 - eye.axisX + (at + along) * format.width) * perPx, tallM / 2, eye.position[2] - far).scale(size.set(tallM, long * format.width * perPx, 1)));
        draw();
      }
    }
  }
  u.uTone!.value = 1; u.uUnder!.value = 0;
}, true);

/** The fog's veil's drawer: its cards before every sculpture of a frame that holds a fog bank, along the wind (from screen left, MOTION 3.0). */
export const createVeilSheetDrawer = (context: PartContext): PartDrawer => sheetDrawer(context, V.passes, [V.across, V.strand, V.travel, V.skyShare], (pass, u, matrix, draw) => {
  const bank = pass.frame.objects.find((one) => one.part === V.of);
  if (!bank) return;
  u.uThin!.value = V.thin;
  const arrival = V.cover * (bank.arrival ? bank.arrival.vapour * bank.arrival.opacity : 1) * (1 - handedOn(pass.frame.objects)) /* less what the sculpture is handed on by (./index.ts, handedOn; lab, D1767 item 3) */ * (1 - jarredOn(pass.frame.objects)) /* and less the jars' share, as the bank and the layers (./index.ts, jarredOn): with the bank gone the veil stood alone as a pale level band in an iPhone's jar, frames 200 to 220 of Now to Places (MEASURED by knock-out at frame 208: 3,419 px of the jar's crop) */, k = arrival * (1 - LULL.veil * lullOf(pass.frame)), tier = pass.frame.format.tier;
  // NO LEVEL OF ITS OWN: the text's light is a fixed level times the tone and the night's share, so the tone handed is the horizon's own light over those two, and a card gives back `grey` of the light the sky hands on, at every hour.
  const sky = skyTone(u);
  for (const o of pass.frame.objects) {
    if (o.part !== V.on) continue;
    const w = o.box[0] * o.at.scale[0], h = o.box[1] * o.at.scale[1];
    // THE VEIL GOES WITH ITS SCULPTURE (lab, the lead's D1697 item 1, Dec 14, 2026). MEASURED by leaving parts out at frame 165 of Now to Places, iPhone
    // Fog: the level line, the two white specks and the darker band across the jar's puff were this veil, whole before a kept sculpture at 0.45 of
    // itself. Its cards stand by the sculpture's own arrival: its vapour's share times its opacity; none: whole, as before.
    const stands = o.arrival ? Math.min(1, Math.max(0, o.arrival.vapour * o.arrival.opacity)) : 1;
    if (stands <= 0) continue;
    // THE VEIL'S CARDS, then THE NEAR WISPS (V.wisps): the same lay, faster streaks, nearer the eye; a lull thins the veil alone.
    for (const [cards, travel, tiles, before, cover] of [[V.cards.slice(V.levelFrom[tier]), V.travel, V.card[1], V.before, k], [V.wisps.cards.slice(V.wisps.levelFrom[tier]), V.wisps.travel, V.wisps.tiles, V.wisps.before, arrival]] as const) {
      (u.uStreak!.value as Vector4).z = travel; (u.uCard!.value as Vector4).set(V.card[0], tiles, V.card[2], V.card[3]); u.uNear!.value = before * w;
      for (const [x, y, long, wide, seed, share, grey] of cards) {
        u.uSeed!.value = seed; u.uBright!.value = cover * share * stands; u.uTone!.value = grey * sky;
        matrix.multiplyMatrices(bodyModel(o, model), card.makeRotationZ(-Math.PI / 2).setPosition(x * w / 2, y * h / 2, 0).scale(size.set(wide * h, long * w, 1)));
        draw();
      }
    }
  }
}, true);

/** The most cards a spiral's bands are at any level: the wound body's layers, its two arms' bands and the rags. They are ONE draw (the lead's D781, fault row 163: at high they were 24 draws of iPhone's 140). */
export const BANDS_MOST = Math.max(...Object.values(B.wound.per)) + 2 * (Math.max(...Object.values(B.per)) + Math.max(...Object.values(B.rags.per)));
/** The hurricane's bands' drawer: the cards of each arm of every spiral the frame holds, from the tip's side to the root's so the pattern runs in toward the eye; they turn with the glass. */
export const createBandsSheetDrawer = (context: PartContext): PartDrawer => sheetDrawer(context, B.passes, [B.across, B.strand, B.travel, B.skyShare], (pass, u, matrix, draw, flush) => {
  (u.uStreak!.value as Vector4).z = B.travel; // whole under the reduced word too: the loop's share handed is the half-rate one (lit)
  u.uAhead!.value = gustOf(pass.frame).ahead; // THE GUST (GUST; MOTION 3.20: "`gust`, bands x 1.3 ... 3 beats"): the bands, the wound body and the rags run ahead, a whole length a gust
  (u.uCard!.value as Vector4).set(...B.card);
  const per = B.per[pass.frame.format.tier], by = 2 * Math.PI * ((u.uLoop!.value as number) + B.ride);
  for (const o of pass.frame.objects) {
    if (o.part !== B.of || per < 1) continue;
    const w = o.box[0] * o.at.scale[0], k = B.cover * sheetShare(o), [rx, ry, rz] = o.at.rotation;
    // THE GLASS'S OWN MOVE (../pipeline.ts, the part `hurricane-spiral`): its turn, one cycle a loop; its rise is in the place the stage hands.
    ride.makeTranslation(o.at.position[0], o.at.position[1], o.at.position[2]).multiply(card.makeRotationFromEuler(turned.set(rx * RAD, ry * RAD - MOTION.turnDeg * RAD * Math.cos(by), rz * RAD, 'XYZ')));
    u.uNear!.value = B.before * w;
    // The wound body first (B.wound: a card over the disc about the eye, a layer a card, the under one first), then the arms' own bands on it.
    const D = B.wound, [ex, ey] = HURRICANE.eye;
    (u.uCard!.value as Vector4).set(...D.card); u.uWound!.value = D.arms; u.uBright!.value = k * D.cover;
    for (const [deg, tone, seed] of D.layers.slice(D.layers.length - D.per[pass.frame.format.tier])) {
      u.uTone!.value = tone; u.uSeed!.value = seed;
      matrix.multiplyMatrices(ride, card.makeRotationZ(deg * RAD).setPosition(ex * w, ey * w, 0).scale(size.set(2 * D.radius * w, 2 * D.radius * w, 1)));
      draw();
    }
    (u.uCard!.value as Vector4).set(...B.card); u.uWound!.value = 0; u.uTone!.value = 1;
    for (const way of [1, -1] as const) for (let n = 0; n < per; n += 1) {
      const u0 = B.run[0] + (B.run[1] - B.run[0]) * n / per, u1 = B.run[0] + (B.run[1] - B.run[0]) * (n + 1) / per, um = (u0 + u1) / 2;
      const [x0, y0] = armAt(u0, way), [x1, y1] = armAt(u1, way), [, , half] = armAt(um, way);
      const long = B.over * Math.hypot(x0 - x1, y0 - y1), turn = Math.atan2(y0 - y1, x0 - x1);
      u.uSeed!.value = B.seed[0] + B.seed[1] * n + (way < 0 ? B.seed[2] : 0); u.uBright!.value = k * (1 - B.thin * um);
      matrix.multiplyMatrices(ride, card.makeRotationZ(turn - Math.PI / 2).setPosition((x0 + x1) / 2 * w, (y0 + y1) / 2 * w, 0).scale(size.set(B.wide * 2 * half * w, long * w, 1)));
      draw();
    }
    // THE RAGS OFF THE RIMS (B.rags): from the outer edge, back toward the tip and outward.
    const R = B.rags, rags = R.per[pass.frame.format.tier];
    (u.uCard!.value as Vector4).set(...R.card); u.uTone!.value = R.tone;
    for (const way of [1, -1] as const) for (let n = 0; n < rags; n += 1) {
      const [x, y, turn, long] = ragAt(n, way);
      u.uSeed!.value = R.seed + 0.11 * n + (way < 0 ? B.seed[2] : 0); u.uBright!.value = k * R.cover;
      matrix.multiplyMatrices(ride, card.makeRotationZ(turn - Math.PI / 2).setPosition(x * w, y * w, 0).scale(size.set(R.wide * w, long * w, 1)));
      draw();
    }
    (u.uCard!.value as Vector4).set(...B.card); u.uTone!.value = 1;
    flush(); // a spiral's cards are one draw: the next spiral's stand at its own depth before the glass (uNear)
  }
}, true, BANDS_MOST);

/** The wisp's drawer: one card a pillar of the frame. */
export function createWispSheetDrawer(context: PartContext): PartDrawer {
  return sheetDrawer(context, S.passes, [S.across, S.strand, 1, S.skyShare], (pass, u, matrix, draw) => {
    const k = S.cover * (pass.frame.reducedMotion === true ? S.reduced : 1);
    for (const o of wispPillars(pass.frame)) {
      const w = o.box[0] * o.at.scale[0], h = o.box[1] * o.at.scale[1], tallM = Math.max(h - S.underDomeW * w, S.leastTall * h), day = +(o.values.day as number) || 0, tall = tallM / (S.wide * w);
      u.uSeed!.value = day * 0.37 + 0.11;
      u.uNear!.value = S.before * 0.5 * o.box[2] * o.at.scale[2];
      (u.uCard!.value as Vector4).set(tall, Math.max(1, Math.round(tall * S.along)), Math.max(1, Math.round(tall * S.turns)), S.half * Math.min(1, Math.max(S.least, tall / S.thin)));
      u.uBright!.value = k * (day === 0 ? 1 : S.others) * (o.arrival ? o.arrival.glass * o.arrival.opacity : 1);
      matrix.multiplyMatrices(bodyModel(o, model), card.makeTranslation(0, (tallM - h) / 2, 0).scale(size.set(S.wide * w, tallM, 1)));
      draw();
    }
  });
}

/** A drawer of the sheet's text: one material, a row's cards, the streaks' four as the row names them (the tile's width across, the strands' width, the lengths a loop, the sky's share of the light). */
function sheetDrawer({ renderer }: PartContext, passes: PartDrawer['passes'], streak: readonly [number, number, number, number], row: Row, own = false, many = 0): PartDrawer {
  const material = new ShaderMaterial({ vertexShader: SHEET_VERT, fragmentShader: SHEET_FRAG, transparent: true, depthWrite: false, depthTest: true, side: DoubleSide, defines: many > 0 ? { SHEET_MANY: '' } : {},
    uniforms: { uSeed: { value: 0 }, uWound: { value: 0 }, uAhead: { value: 0 }, uBright: { value: 0 }, uTone: { value: 1 }, uThin: { value: 0 }, uNear: { value: 0 }, uUnder: { value: 0 }, uCard: { value: new Vector4() }, uStreak: { value: new Vector4(...streak) } } });
  // MANY (`many` over 0: the most cards of one draw): the row's cards are held as it asks for them and drawn as ONE
  // instanced draw, in the order asked, when the row ends, when it says `flush` (before it changes a word every card
  // of the draw shares: uNear, uAhead, uThin, uUnder, the streaks' four) or when `many` are held. A card holds what
  // stood at its ask: its model, its place before the eye, its seed, cover and tone, the card's four.
  const plane = new PlaneGeometry(1, 1), cards = many > 0 ? new InstancedMesh(plane, material, many) : null, mesh: Mesh = cards ?? new Mesh(plane, material);
  mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
  const views = new InstancedBufferAttribute(new Float32Array(16 * many), 16), ones = new InstancedBufferAttribute(new Float32Array(4 * many), 4), fours = new InstancedBufferAttribute(new Float32Array(4 * many), 4);
  if (cards) { plane.setAttribute('aView', views); plane.setAttribute('aOne', ones); plane.setAttribute('aCard', fours); }
  const place = cards ? new Matrix4() : mesh.matrix;
  const scene = new Scene(); scene.add(mesh);
  const door = new Camera();
  let made = false, camera: Camera = door, held = 0;
  const flush = (): void => {
    if (!cards || held === 0) return;
    cards.count = held; held = 0;
    cards.instanceMatrix.needsUpdate = true; views.needsUpdate = true; ones.needsUpdate = true; fours.needsUpdate = true;
    renderer.render(scene, camera); made = true;
  };
  const draw = cards ? (): void => {
    const u = material.uniforms;
    if (held === 0 && camera.parent === null && camera.matrixWorldAutoUpdate) camera.updateMatrixWorld(); // as the renderer does before it reads the eye
    place.toArray(cards.instanceMatrix.array, 16 * held); before.multiplyMatrices(camera.matrixWorldInverse, place).toArray(views.array, 16 * held);
    ones.setXYZW(held, u.uSeed!.value as number, u.uBright!.value as number, u.uTone!.value as number, u.uWound!.value as number); (u.uCard!.value as Vector4).toArray(fours.array, 4 * held);
    held += 1; if (held === many) flush();
  } : (): void => { renderer.render(scene, camera); made = true; };
  // The frame's own light, loop and noise: the glass's very uniforms, read and never written (glassOfFrame).
  // THE LOOP'S SHARE of a row that says `own` (the plume, Windy's vapour, the bands) is the vapour's own (uVLoop,
  // ../pipeline.ts: the loop's at full motion; under the reduced-motion word half rate, closing over two loops), as
  // the bodies read it. Its travel and ride stay whole numbers a loop, so the read closes under the word too. The
  // pillars' wisp keeps the frame's own loop (MOTION 7.4: under the word it climbs at the same speed, at half brightness). Before Dec 11, 2026 the travel was halved against the full loop: the bands'
  // one length became a half, and their read jumped half a length in one frame at every loop's end.
  const lit = (): boolean => {
    const frame = glassOfFrame(renderer), u = material.uniforms;
    if (frame) { u.uSunCol = frame.uSunCol!; u.uHorizonLight = frame.uHorizonLight!; u.uLoop = (own && frame.uVLoop) || frame.uLoop!; u.uVapourNoise = frame.uVapourNoise!; u.uNight = ((!own && frame.uNightWisp) || frame.uNight)!; for (const name in frame) if (name.startsWith('uSoftShade')) u[name] = frame[name]!; } // uNight: the glass's night share (GLASS.night): the sheet's fixed level falls as the exposure rises; WORLD, Dec 11, 2026: the pillar's wisp (the row that is not `own`) reads the share of its own lesser power (uNightWisp, GLASS.night.wisp)
    return !!frame;
  };
  return {
    passes,
    draw(pass: PartPass) {
      camera = pass.camera;
      if (lit()) { row(pass, material.uniforms, place, draw, flush); flush(); }
    },
    // THE DOOR BEHIND THE PRELOADER (../index.ts, `warmBuffers`): one ask with the card at no size, so no pixel is
    // drawn: the program and the card's buffers are made here, and none on the frame where the pillars arrive.
    warmBuffers(_renderer: WebGLRenderer, _layout, _frame, step) {
      if (step === 'fill' || made) return false;
      if (!lit()) return true;
      const auto = renderer.autoClear;
      renderer.autoClear = false; place.makeScale(0, 0, 0); camera = door;
      try { draw(); flush(); } finally { renderer.autoClear = auto; }
      return false;
    },
    dispose() { material.dispose(); mesh.geometry.dispose(); },
  };
}
