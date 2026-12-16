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
import type { MoonShape, StarShape } from './geometry';
/**
 * THE ICON BOXES' DRAWS (part `icon-boxes`, unit `icons`). ENDED as a stand-in Dec 11, 2026 (order 278; decided by the small things' builder): every box is the
 * glass icon of its code, nothing stands in for it. What the flag named (the lead's ruling of Dec 5, 2026, 1:24 PM MT) is a cost, kept here as a table the tests hold
 * to every code: METHOD part 15 gives a small thing 1 draw (`each`); the codes of `two` are 2 draws in a box and those of `three` 3, every other code 1. Their
 * pieces are bodies of different glass (two milk bodies, or a fire, or a pearl); one draw needs one shared body look, a fit against the pictures: the quality
 * pass's work, not a part a visitor misses. `screen`: the table's draws for the small things of one screen by layout (its count, 16, 16 and 12, at 1 draw each).
 * MEASURED Dec 11, 2026 on the showcase's Desktop Now: 10 boxes in 12 draws; a live hours list of eight three-draw hours would be over it (24 and the glyphs).
 */
export const ICON_BOX_DRAWS = {
  each: 1,
  two: ['I02', 'I03', 'I04', 'I08', 'I09', 'I10', 'I11', 'I12', 'I13', 'I17', 'I18', 'I19', 'I20', 'I21', 'I22', 'I23', 'I24', 'I26', 'I27', 'I33', 'I37', 'I38'],
  three: ['I14', 'I15', 'I16'],
  screen: { desktop: 16, ipad: 16, iphone: 12 },
} as const;
/**
 * The stand-in for the icon codes not made (part `icon-codes-not-made`, unit `icons`; the lead's order of Dec 6, 2026, 12:44 AM MT: one plain bead of pale glass for every code this folder did not
 * make) ENDED Dec 8, 2026, 4:08 AM MT with the last of the 24 codes (I08): every icon code of src/data/codes.ts (I01 to I39) is in `DRAWN_CODES` and has a make of its own. Its flag, its bead
 * and its path are out of the code (tests/small-standin.test.ts holds that every code the data layer names is made); a name that is no made code draws nothing.
 */
/** What an icon code looks like (kit/spec/SCREENS.md: icons are named by icon code, I01 to I39, glyphs by a name). */
export const ICON_CODE = /^I\d\d$/;
/** The reduced forms of MOTION 4.4, 4.5 and 7.1 (M10), where the tables give a number: the bars slide half the distance, the moon's gleam is half as bright, the ribbons' light makes 1 pass a loop, and the still needle's tip and the still half sun show a light once per loop. */
export const REDUCED = { barsShare: 0.5, gleamShare: 0.5, ribbonPasses: 1, tip: { amount: 0.8, radius: 0.03 }, dome: { amount: 0.5, radius: 0.12 } } as const;

/**
 * THE FADE of an icon box in a move (fault 440; the lead's order of Dec 11, 2026, 3:05 PM MT, 2: every move that still cuts in one frame). An icon box is handed one share by the interface
 * (`WorldIcon.phase`, how much of it has arrived), the share its words beside it fade by. It was drawn in eighths as clear glass thinned from its outline, which eats only where a face turns
 * from the eye: MEASURED Dec 11, 2026, 3:36 PM MT, main 39cb20b6, Desktop, rain, Now to This Week at 120 frames a bar: the list's six clouds stood white through frame 56, their words nearly
 * gone, and at frame 57 none was drawn. A FIRST FORM: the icon is drawn in its dresses at rest and the whole of it is mixed over what is behind it by that share, unstepped (the glass's own
 * `arrival(1, 1, share)`, as the list's pale cloud is already drawn at rest), so it goes and comes with its words. `least`: under this share nothing of it is drawn (1 part in 255 of a
 * channel is the least a pixel can show). `power`: the words fade in the screen's own space (the page's opacity) and the glass mixes in linear light, where a share of a tenth still
 * shows a white body at a third of its light; the share is raised to the screen's own power so the icon goes as its words go. MEASURED Dec 11, 2026, 4:02 PM MT at power 1, same move,
 * 1408 px wide: the first cloud's light over the ground (mean of its box) 17.5 at frame 30, 9.9 at 50, 4.8 at 58, 1.4 at 60; the drop's brightest px 130, 116, 85, then 5: still a step
 * at the last two frames, since a line many times white stays white until little of it is left. At power 2.2 (4:20 PM MT, same frames): the first cloud's light 11.6 at frame 30,
 * 3.0 at 50, 2.4 at 54, 2.2 at 56 (the ground alone: 2.4); the drop's brightest px 118 at 30, 71 at 50, 59, 43, 14 at 56, 12 at 58 (the ground). No frame cuts; the icon now runs a
 * little ahead of its words in the first half and its brightest line still falls fastest at the end. Not cured here: Tonight's hours and the jars' icons, which go by the stage's eighths.
 * CLOUDING OVER (the lead's faults of Dec 11, 2026, 4:41 PM MT on that first form: the icon ran ahead of its words in the first half, its brightest line fell fastest at the end, and it
 * was mixed over, not clouding over: MOTION 9.1). `cloud`: the box goes as every body of this world goes, by the glass's own forming in its one dress. Its opacity is the share itself,
 * as the words' beside it, so icon and words go together; over the first part of the share (1 down to `split`) its glass clouds over into vapour standing whole in its own outline, the
 * bright lines going with the glass, and what thins after that is the vapour alone; coming, the same back. `vapour`: the vapour's look, the boxes' own (in place of a family's ARRIVAL,
 * which is lit for the ring's size and stays near white on the screen until the share is almost spent): a cover near whole and under half that light, no spread. Fitted on Desktop Now to This Week at frames 10 to 56 of 60: the icon's light over its ground, as a share of its light at rest, stays within 0.06 of its words' (0.77, 0.57, 0.33, 0.26, 0.16, 0.09 against 0.72, 0.56, 0.39, 0.28, 0.15, 0.06), its brightest line with it. Rain only. The power is gone.
 */
export const BOX_FADE = { least: 1 / 255, cloud: { split: 0.5, vapour: { cover: 0.9, sun: 0.22, fill: [5.2, 0.09, 0], spread: 0 } } } as const;

/** The part names this folder registers. `icon-boxes` has no staged object: it draws `WorldFrame.icons`. */
export const ICON_BOX_PART = 'icon-boxes';
export const RING_PART_NAME = 'hour-ring';
/**
 * Tonight's hour sculptures (part `hour-sculptures`, unit `tonight`; MOTION 7.3: "The hour sculptures, as icons at medium size"; the lead's order of Dec 11, 2026, 12:49 PM MT: a part a visitor
 * still sees as a flat box is built first). The stage's box an hour is drawn as the icon of its code (`values.code`), the make of an hour of the ring. An hour whose code is no made code draws
 * nothing. The glint: TONIGHT_GLINT; the hour now and the others: TONIGHT_NOW. NOT MADE HERE: the tube's travelling bead (the stage's).
 */
export const TONIGHT_HOURS_PART = 'hour-sculptures';
/**
 * An hour of Tonight is this share of the stage's box across. MEASURED Dec 11, 2026, between 1:02 and 1:04 PM MT (the clock read before and after) by a cut, the px of luma over 185 from the first to the last column, iPad 02 beside ours at
 * the box's whole width, 2388 px wide both: the picture's stars at 1, 3 and 5 AM 148, 146 and 148 px, ours 229, 223 and 229; the picture's moon at 11 PM 107 px, ours 165. Both say 0.65. At 0.65, the same cut: the stars 140 px each (5 in 100 under the picture's: the thin tips fall under the cut's luma sooner), the moon 105. NOT FITTED: the clouds, narrower than
 * the picture's (not cut), and each icon's own place in its box.
 */
export const TONIGHT_HOURS_SHARE = 0.65;
/**
 * THE HOUR NOW of Tonight and the others (MOTION 7.3, Supporting: "The sculpture for the hour now is at full strength; the others at half the `hover` and half the event rate"; `hover`, MOTION
 * 2.4: the whole sculpture rises and sinks 1% of its height either way, 1 cycle a loop; 4.4: "In a row of icons each starts one row-step later in the loop, so a slow wave crosses the row";
 * off at small size and with reduced motion). A FIRST FORM, Dec 12, 2026, DECIDED BY THE SMALL THINGS' BUILDER (the lead on hold): `index`: the place in the row of the hour now (the stage's
 * first hour, `hour[1]`, the whole hour nearest the instant); `others`: the others' share of the `hover` (MOTION.hoverShare of the icon's width, the box an icon is drawn in). The others'
 * events at half rate (Moment.half): the falling things' lane period doubles and the bolt's glow swells half as often; the glint stays one a loop for every hour (7.3, Loop and events).
 * NOT MADE: the falling things' real speed at the doubled period (they fall as under the reduced-motion word, slower); the hover of the hour's image in the water (the water's stand).
 */
export const TONIGHT_NOW = { index: 0, others: 0.5 } as const;
/**
 * LAB (the lead's D1871 of Dec 14, 2026): an hour of Tonight that comes from the ring (`values.ring`, ./index.ts). `raysStep`: the step its sun's rays ease in between the ring's
 * (RING_SUN_RAYS) and Tonight's 1, so the eased rays make a recipe a step and not one a frame. `changeAt`: the share at which what cannot be eased changes hands from the ring's way to
 * Tonight's (the width's hold, the joined form, the events' rate): the middle of the travel, where the hour moves most in a frame. Starting numbers, by no picture.
 */
export const RING_HAND = { raysStep: 0.01, changeAt: 0.5 } as const;
/**
 * LAB (the lead's order of Dec 14, 2026, 6:11 PM MT, key d14-small-dusk-dress-s29): an hour of Tonight that gathers under vapour (the stage hands its arrival one of `ways`; in Now into Tonight the
 * first hour, the one the showcase becomes: vapour 0 to 1 through the cross with glass 0, then its glass clearing). Before, it wore the stepped clouded dress (./arrival.ts), a body of vapour lit by
 * light() alone, and at dusk stood navy on navy (SEEN by the stage seat on joint 83dc19a96, 320x640, frames 94 to 100). It is drawn as an hour of the ring forms in a move instead (./index.ts, the
 * glass's own forming with the mist's light named, `mistDress`): inside its own outline, unstepped, by the stage's three numbers as they are. Glass is rigid (kit/spec/MOTION.md line 257): the clouded
 * body gathers and its glass clears; nothing fades in place.
 * `night`: by night light() is low and the gathered vapour stood navy on the navy sky (MEASURED on clear night, 320x640, frame 100 of Now into Tonight: 33, 42, 66 where the sky by it is at luma 8):
 * its light of light() is times `times` by full night (NIGHT_LINE.fullDeg), in `steps` steps from the horizon down (a dress a step); from the horizon up it is the ring's own forming to the bit.
 * `falls`: its falling things (a mesh of lanes: the drops under a cloud) take the forming plain (the stage's shares the same on every px), with `cover` as their vapour's cover and no fade at the outline
 * (`edgeFloor`, the glass's own word; a drop is all outline). NOT A CURE YET: on rainbow at 320x640 the three drops stand as two specks to frame 99 and come whole at frame 100 with or without these numbers.
 * MEASURED by a scratch build (never committed) that drew them with no depth test: whole and pale from frame 94 on. Something drawn before them writes a nearer depth over them until frame 100; which draw is
 * UNKNOWN (the body that leaves is gone at frame 100). The depth test is the glass's, not this folder's. These numbers were seen only in that scratch build.
 * SINCE THE LEAD'S RULINGS D1884 AND D1885 (LAB; Dec 14, 2026, 7:27 and 7:32 PM MT): the gathered vapour is lit as the large sculpture's inner vapour is (./index.ts, lumpLight: the vapour seat's own numbers on
 * light()), so no number of this folder's lifts it by night (`night.times`, 3, reached no pixel and is GONE with its test, LAB, Dec 15, 2026: the lead's order D1972 (3), the one night figure is the world's) and `night.steps` is the whole steps the light's phase is keyed in. The falling
 * things' cover is the cloud's own (D1885 (1): no drop or bolt before its cloud); `falls.cover` (0.9) is gone.
 * `falls.grows` (LAB; the lead's D1995 (2), Dec 15, 2026, look-only): the pieces that wait for the hour's cloud as the falls do, growing at their own place by the falls' own `from` and `over` (the showers' sun: its thin rays stood whole through the forming vapour, frames 85 to 89). With no cloud they stand as they are.
 * `base` (LAB, Dec 15, 2026): the cloud's `lineDown` of the glass (../glass/dress.ts; the world seat's 415f58232, which MEASURED the cause: the cloud's flat base, near edge-on, lit whole as a rim for the frames it stands a pixel tall). A starting pair, the world's own trial.
 * `light` (LAB; the lead's ruling D1895, Dec 14, 2026, 8:33 PM MT: the level named beside the call, and the world seat's two terms called from the dress). A face has no shade through its body and no cover of strands, which
 * the march has (../vapour/settings.ts: formDim, coverShade, the long shade), so the row handed whole stood blown white by day. THE LEVEL BY THE SKY'S OWN LIGHT (LAB; the lead's rulings D1906 (2) and D1943 (3), Dec 14, 2026: one law, no table by kind): the lump's light of lumpLight is handed whole, and the dress takes its level
 * (../glass/dress.ts, `arrival.levelBy`, the world seat's): `dark` + (`bright` - `dark`) x smoothstep(`from`, `to`, the mean of light()'s zenith, in the light's own units before the exposure). `dark`: the level under a dark sky.
 * `bright`: the level under a bright one. `from`: the zenith's mean at and under which the level is `dark` (the night's floor reads 0.001). `to`: the mean at and over which it is `bright`. MEASURED at the showcase's sun heights:
 * the zenith's mean reads 0.334 on cloudy, 0.114 on showers, 0.022 on rainbow, 0.001 on thunderstorm, so the level is 0.32, about 0.39, about 0.40 and 0.40. Fitted so the mean of R, G and B of the body's brightest 300 px
 * (320 wide phone; the same share of the frame on the others) stands within 10 of 255 of the move's two ends (frames 84 and 112) at every 4th frame between: cloudy read 11 over at frame 100 on the 393 wide phone at 0.35 and at 0.34,
 * thunderstorm 14 over at frame 104 on the 320 wide one at 0.5. Two rows stand on the line at these numbers: cloudy at frame 100 on 393 (10 over), thunderstorm at frame 104 on 320 (9 over). `sunFloor`: the sun's share on a face turned from the sun (the dress's `arrival.sunFloor`); 1: no turn, as vapour takes
 * the sun through its body, so the body at dusk takes the lump's peach and not the sky's mauve. `shade`: the share of the whole light left on a face turned straight from the sun (the dress's `arrival.shade`): the body's
 * shaded side. A FIRST FIT by four trial rows on a 320 wide phone (cloudy, showers, rainbow, thunderstorm at frames 88, 96, 100, 104); the figures stand in the lab's notes, and no picture shows the move.
 * THE FALLS' TRAVEL (LAB; the lead's ruling D1894, Dec 14, 2026, 8:26 PM MT: "each drop, flake or bolt leaves the cloud's base only once the base exists and travels to its seat, staggered, none whole before its cloud, no pop").
 * `falls.keys`: the pieces that fall (a mesh of lanes, or the bolt). `falls.from`: the share of the hour's vapour at which the first leaves its cloud's base (the lowest line of the cloud's own outline; the cloud's cover is well up there, so its base stands);
 * `falls.over`: the share of the vapour each one's travel takes, eased at both ends; the others leave evenly after the first so that the last is on its seat as the vapour comes whole. A thing that has not left is not drawn.
 * `falls.least`: the share of its own size a thing has as it leaves the base; it grows evenly with its travel to its whole size on its seat (the lead's ruling D1943 (1), Dec 14, 2026, 10:32 PM MT: vapour may gather
 * and grow from nothing while the glass share is 0; MOTION line 257 binds glass, and the glass comes only after the last thing is whole on its seat). 0: it gathers from a point, it does not appear whole (D1889 (3)).
 * NOT FITTED to a picture (none shows the move): first numbers, seen on a 320 wide phone.
 * THE CRESCENT'S HOLD (LAB; the same ruling: "your cell holds the hour's own crescent back until the showcase's crescent has gone, so one crescent stands at every frame"). No setting: while
 * a body of another part (the large one that leaves) stands clouded with any vapour left, an hour that is a moon with no cloud is not drawn. Its lit side is untouched. The large crescent ends one rise above the hour's seat (the stage's number), so the hour's
 * own comes in whole at another place the frame after: the true hand is the stage's rise at 0, asked of it at 8:49 PM MT.
 */
export const TONIGHT_GATHER = { ways: ['cloud'] as readonly string[], night: { steps: 8 }, falls: { edgeFloor: 1, keys: ['drops', 'under', 'hail', 'bolt'] as readonly string[], grows: ['sun'] as readonly string[], from: 0.4, over: 0.45, least: 0 }, light: { dark: 0.4, bright: 0.32, from: 0.001, to: 0.3, sunFloor: 1, shade: 0.5 }, base: [-0.9, -0.5] as readonly [number, number] } as const;
/**
 * THE GLINT of an hour of Tonight (MOTION 7.3: "Each hour sculpture catches a `glint` as the bead passes under it"; "`glint`: one per sculpture per loop"; the Tests line: "The bead passes
 * sculpture number i of n at loop position i ÷ n"; the event, MOTION line 285: "a small star of light on a rim or bubble, rising over 0.25 beat and fading over 0.5 beat, less than 1% of the
 * frame"). A FIRST FORM (the lead's order of Dec 11, 2026, 1:13 PM MT): one small star of the ring's make at the hour's foot, the side the tube lies on, its size and the light at its heart
 * by the event's rise and fall; it is drawn only while the event is on. `span`: the star across, a share of the hour's icon; `foot`: its middle under the icon's middle, a share of the icon;
 * `amount`, `radius`: the light at its heart (a share of the star for the radius). With reduced motion it fires every other loop (MOTION line 137: "`glint` at half rate").
 * NOT FITTED to a picture (no approved picture shows the event) and not yet tied to the stage's bead, which is not made: the time is the kit's i ÷ n.
 */
export const TONIGHT_GLINT = { span: 0.8, foot: 0.55, riseBeats: 0.25, fadeBeats: 0.5, amount: 8, radius: 0.08 } as const;
/**
 * THE FILM'S CUE for Tonight's glint (cut/CUTLIST.json, `tour:hours`, bar 20.1: "The hour sculptures glint in order from now, one on each half beat of the bar"; MOTION line 285: "The film can cue
 * it"). A FIRST FORM, Dec 12, 2026: while the runtime hands the event `name` fired by a cue `on` these objects, the hour at place i of the row starts its star `everyBeats` × i beats after the
 * cue's start (the star's rise and fall are TONIGHT_GLINT's), and the loop's own glint is off. The time is the frame's motion bars and the cue's start alone, so a frame drawn twice is the same.
 * DECIDED BY THE SMALL THINGS' BUILDER: the star STARTS on the half beat (the cue names no instant, which is the event's start), so its peak stands a quarter beat after it.
 */
export const TONIGHT_CUE = { name: 'glint', on: 'tonight, hour sculptures', everyBeats: 0.5 } as const;
/**
 * THE POINTS OF LIGHT ALONG THE SUN'S ARCH (./archlights.ts; kit/spec/MOTION.md 6.4, Ambient: "Points of light run along the arch's tick marks, outward from the sun both ways, once
 * per loop"; Reduced motion: "Tick lights at 1 per loop"). A FIRST FORM, Dec 12, 2026, DECIDED BY THE SMALL THINGS' BUILDER (the lead on hold, the stage's builder idle): lights of
 * the arch's own inside the stage's one body, each starting at the tick mark nearest the sun on the arch and running from mark to mark to a foot of the arch, once a loop. `each`:
 * the points on their way to each foot at once, evenly apart (`reduced`: with reduced motion; my reading of "1 per loop": one point each way); `radius`: a point's soft radius, in
 * lengths of the shortest mark; `ends`: the share of its way over which a point comes and goes; `amount`: the light whole; `night`: the share of it kept by night; `rgb`: its own
 * colour (linear), held against the hour as the small things' own lights are (./ownlight.ts). Starting numbers, by eye: no approved picture shows the points.
 * BY NIGHT no sun stands on the arch (kit/spec/SCREENS.md, Sun: "at night it rests under the water line at the foot it will rise from"): the points then start at that foot, the left
 * one, and go one way over the whole arch to the other foot, at the share `night` of their light.
 * THE SUN'S GLOW AT THAT FOOT BY NIGHT (`glow`; MOTION 6.4, Numbers: "Outside sunrise to sunset the sun rests just under the water at the nearer foot as a glow beneath the surface";
 * "the core light (6%, once per loop, (start))"), a first form of the same day, DECIDED BY THE SMALL THINGS' BUILDER: one standing light of the arch's own in the leg's glass at the
 * water line of the foot the sun will rise from, so the foot and its image in the water glow warm where the sun rests. `radius`: its soft radius in lengths of the shortest mark;
 * `amount`: its light (not lowered by `night`: it is the night's own); `breath`: the share it rises and falls by, once a loop (kept with reduced motion: "Core light kept").
 * WHICH FOOT (`cross`; Dec 12, 2026, DECIDED BY THE SMALL THINGS' BUILDER, ruled YES by the lead, D610): MOTION's "nearer foot". After sunset the glow stands at the right
 * foot, where the sun went down (the foot that shows "the sunset just past"); toward morning at the left, where it will rise (SCREENS: "the foot it will rise from"). It goes over
 * as the sun passes under the pole: `cross` is the sine of the sun's bearing from the north-south line within which both feet glow, each by its share (0.13: about 7.5 degrees
 * either side; under the pole at Denver in June the bearing turns about 15.4 degrees an hour, so both feet glow for about 58 minutes about the night's middle, and of the
 * whole hours a visitor turns to only the one nearest that middle shows both; it was 0.34, some 2.6 hours, in the first stills: RULED D610, the lead, Dec 12, 2026, 3:42 PM MT,
 * with the term that the cross be about an hour). Until then the foot was the left one always, and a visitor who turned the
 * hours past sunset SAW the sun leave at the right foot and a glow come at the left (out/work/lab/hour-change, 8:00 to 9:00 PM).
 * NOT MADE: a glow in the water itself (the water's); the sun sinking or rising through the water line and its `ring`.
 */
export const ARCH_LIGHTS = { part: 'arch', sun: 'arch-sun', each: 2, reduced: 1, radius: 1.6, ends: 0.12, amount: 0.5, night: 0.5, rgb: [1.6, 1.3, 0.9], glow: { radius: 3.5, amount: 0.45, breath: 0.06, cross: 0.13 } } as const;
/**
 * THE MOON'S STARS ALIVE (./moonstars.ts; kit/spec/MOTION.md 6.5: "`hover` and `turn` at full"; "`twinkle`: 4 per schedule, 1 beat, one star at a time"; Reduced motion: "No
 * `twinkle`"). A FIRST FORM, Dec 12, 2026, DECIDED BY THE SMALL THINGS' BUILDER (the lead on hold, the stage's builder idle). THE HOVER: the stars inside the ball ride the ball's own
 * hover (the family's `hoverLift` at the ball's width), so they no longer stand still while the ball rises and sinks round them. THE TWINKLE: on fixed beats (the first at `atBeat`,
 * then `perSchedule` evenly through a schedule of `scheduleBars` bars, each `beats` long), the stars in turn, one at a time: the star's heart is `core` times brighter at the peak and
 * a soft light of the star's own stands round it (`radius`: in widths of the star; `amount`: at the peak). NOT the page's seeded schedule of events (the Moon screen has no line of
 * its own there yet), so the film cannot cue one. Starting numbers, by eye.
 */
export const MOON_TWINKLE = { ball: 'moon-ball', perSchedule: 4, scheduleBars: 8, beats: 1, atBeat: 3, core: 2, radius: 0.22, amount: 2.5 } as const;
/**
 * THE MOON'S STARS SHIFT AGAINST EACH OTHER (./moonstars.ts, `starShift`; MOTION 6.5, Supporting: "The stars inside the ball shift a little against each other as the ball turns";
 * 2.4: `turn`, "The whole sculpture turns ±2° about its upright axis", "1 cycle per loop, a quarter loop behind `hover`"; Moon's reduced motion: "No `turn`"). A FIRST FORM, Dec 12,
 * 2026, DECIDED BY THE SMALL THINGS' BUILDER: each star is held to stand at a depth of its own in the ball (`depth`: from the first star to the last, in widths of the ball, behind the
 * ball's upright and before it), and as the ball turns by `deg` each way, `behind` of a loop after the hover, a star slides across by its depth times the turn's sine: the ones before
 * the upright one way, the ones behind it the other. Their staged places, sizes and bodies are not changed. NOT MADE: the stars' own bodies do not turn with the ball.
 */
export const MOON_SHIFT = { deg: 2, behind: 0.25, depth: [-0.12, 0.18] } as const;
/**
 * THE POINT OF LIGHT THAT CLIMBS THE STORM'S ROD (./rodlight.ts; kit/spec/MOTION.md 8.3, Ambient: "A point of light climbs the rod's marks once per loop; the mark level with the
 * storm's top stays lit"; Loop and events: "Vapour, curtain and rod light close every loop"). A FIRST FORM, Dec 12, 2026, DECIDED BY THE SMALL THINGS' BUILDER (the lead on hold, the
 * stage's builder idle): lights of the rod's own inside the stage's rod. One climbs evenly from the lowest mark to the highest once a loop (`amount`: its light whole; `radius`: its
 * soft radius in widths of the rod; `ends`: the share of its way over which it comes and goes, so the loop closes on none); one stands at the highest mark, the storm's top
 * (`top`, `topRadius`). `night`: the share kept by night; `rgb`: the light's own colour (linear), held against the hour as the small things' own lights are (./ownlight.ts).
 * Starting numbers, by eye: approved 13 shows the rod at rest with no point. With reduced motion both stay (MOTION line 137: the ambient rank stays).
 */
export const ROD_LIGHT = { amount: 0.6, radius: 0.7, ends: 0.1, top: 0.3, topRadius: 0.6, night: 0.6, rgb: [1.9, 1.7, 1.35] } as const;
/**
 * THE GLOW AT THE TIP OF PRESSURE'S NEEDLE WITH REDUCED MOTION (./rodlight.ts, `needleTipLights`; kit/spec/MOTION.md 6.3, Reduced motion: "Needle steady; its tip glows
 * once per loop"). A first form, Dec 12, 2026, DECIDED BY THE SMALL THINGS' BUILDER with the lead on hold: with the reduced-motion word alone, one light inside the
 * needle near its far end, none at the loop's seam and whole at its middle. `part`: the needle's part of the stage's rods. `amount`: its strength at the loop's middle.
 * `radius`: its reach as a share of the needle's length. `back`: how far short of the very end it stands, the same share. `rgb`: its colour over 1, a warm amber
 * (the kit calls the needle amber). Starting numbers, by eye. MENDED Dec 12, 2026 (the lead's look of 2:08 PM MT: near white where the picture's needle is orange-red):
 * `amount` 1.4 to 0.9 and `rgb` from 2.2, 1.45, 0.7, so the light stays under white and reads amber.
 * `fade`: in the needle's fade to a new angle (src/scenes/instruments.settings.ts, NEEDLE_FADE) the light is cut by the needle's own share to this power, over
 * the share the drawer cuts the whole body by (the lead's term of Dec 12, 2026, 5:28 PM MT: "tip and body fade as one"; SEEN before it: a light over 1 cut
 * by the share alone still read strong when the pale body was gone). By eye.
 */
export const NEEDLE_TIP = { part: 'pressure-needle', amount: 0.9, radius: 0.16, back: 0.06, rgb: [2.4, 0.85, 0.22], fade: 1 } as const;
/**
 * THE RINGS OF LIGHT ON PRESSURE'S HUB (./hublights.ts; kit/spec/MOTION.md 6.3, Supporting: "Rings of light travel across the ribs of the centre disc: outward when pressure is rising,
 * inward when it is falling, standing and gently swelling when it is steady. The glass disc itself does not move"; Numbers and data: "Rings on the disc: 4 per loop when rising or
 * falling"; Reduced motion: "Rings swell in place"). A FIRST FORM, Dec 12, 2026, DECIDED BY THE SMALL THINGS' BUILDER (the lead on hold, the stage's builder idle): ONE ring of light
 * of the hub's own inside the stage's ribbed disc, made of the glass's eight lights laid end to end round the disc (eight sides, each a soft band), since the glass holds eight lights
 * and no ring. `rings`: the rings a loop when the pressure rises or falls (one after another: one is seen at a time); `from`, `to`: the shares of the disc's radius a ring travels
 * between; `stand`: where it stands when steady; `swell`: the share of its light and `breathe`: the share of its radius it swells by, once a loop; `ends`: the share of its way over
 * which it comes and goes; `radius`: a side's soft radius, a share of the disc's; `amount`: the light whole; `night`: the share of it kept by night; `rgb`: its own colour (linear),
 * held against the hour as the small things' own lights are (./ownlight.ts). Starting numbers, by eye: no approved picture shows the rings.
 * MENDED Dec 12, 2026 (the lead's look of 2:08 PM MT: "the pale grey ring round the hub"): it read as a broad grey band, so it is finer (`radius` 0.075 to 0.04), fainter
 * (`amount` 0.24 to 0.14) and warmer (`rgb` from 1.5, 1.45, 1.35), by eye on two stills.
 * NOT SHOWN since Dec 12, 2026 (`shown` false; the lead's ruling of 2:37 PM MT that day: "The ring NO in either form: the finer ring reads as an octagon, the old one as a
 * lumpy soft ring ... Take the ring out until a round line exists"): the hub draws no light of its own until the glass can hold a round line (a row asked of the stage).
 * NOT MADE: a round ring; several rings at once across the ribs; the ribs themselves catching the ring one by one.
 */
export const HUB_RINGS = { part: 'pressure-hub', shown: false, rings: 4, from: 0.2, to: 0.9, stand: 0.55, swell: 0.5, breathe: 0.06, ends: 0.2, radius: 0.04, amount: 0.14, night: 0.5, rgb: [1.6, 1.3, 1.0] } as const;
/**
 * THE POINTS OF LIGHT ROUND THE RING'S MARKS (./ticklights.ts; kit/spec/MOTION.md 6.1 and 6.3, Ambient: "Points of light slide round the tick marks, once per loop"). A FIRST FORM,
 * Dec 12, 2026, DECIDED BY THE SMALL THINGS' BUILDER (the lead on hold, the stage's builder idle; the stage's row pressure-ticks said the points "are not made"): lights of the marks' own
 * inside the stage's one body of hair marks (Wind's and Pressure's ring), each going once round the ring a loop, the way a clock's hand goes, from mark to mark, so the marks near a point
 * are bright and the rest stay clear glass. `points`: how many, evenly apart round the ring; `radius`: a point's soft radius, in lengths of a short mark; `amount`: the light whole;
 * `night`: the share of it kept by night; `rgb`: the light's own colour (linear), held against the hour as the small things' own lights are (./ownlight.ts). With reduced motion they
 * slide as before (MOTION 4: "the ambient rank stays"). Starting numbers, by eye: no approved picture shows the points.
 */
export const TICK_LIGHTS = { part: 'pressure-ticks', points: 4, radius: 2, amount: 0.5, night: 0.5, rgb: [1.5, 1.45, 1.35] } as const;
/**
 * THE WIND'S STREAMS OF LIGHT (./windstream.ts; kit/spec/MOTION.md 6.1, Leading: "Light and fine bubbles stream through the rigid glass swirls the way the wind blows"; Numbers and data:
 * "Streams: 1 pass per loop at 0 to 1 mph, 2 at 2 to 7 mph, 4 at 8 to 18 mph, 8 at 19 to 38 mph, 16 from 39 mph"; Reduced motion: "Streams at 1 pass per loop"; the Planner's ruling of Dec 4,
 * 2026: a reading, a whole number of passes a loop). A FIRST FORM, Dec 12, 2026, DECIDED BY THE SMALL THINGS' BUILDER (the lead on hold, the stage's builder idle; the stage's row wind-figure
 * said "the streams do not move"): lights of the figure's own inside its three glass streams (the stage's body, src/world/stage/streams.ts, read and never written), each running its stream
 * from the tail to the curl's inner end. `passes`: the passes a loop from each whole mph up (`from`), the kit's steps; `each`: the lights a stream holds at once (the glass takes 8 lights:
 * three streams of two), evenly apart, so a place on a stream is passed `passes` times a loop when each light runs passes / each of the stream a loop; `apart`: how far one stream's lights
 * stand ahead of the next stream's, a share of the way between two lights, so the three do not flash as one. `long`: a light's half length along the stream and `radius`: its soft radius,
 * shares of the ring's radius and of the tube's; `amount`: the light whole; `night`: the share of it kept by night (./ownlight.ts, `byNight`); `ends`: the shares of the stream at its tail and at its curl's end over which a light comes and goes; `rgb`: the
 * light's own colour (linear), held against the hour as the small things' own lights are (./ownlight.ts). Starting numbers, by eye: no approved picture shows the light moving.
 * The fine bubbles are made since (WIND_BUBBLES), and `gust` (src/scenes/wind/gust.ts). NOT MADE: the quickening to a new hour's values in 2 beats (a new speed stands at once).
 */
export const WIND_STREAM = {
  part: 'wind-figure',
  passes: [{ from: 0, passes: 1 }, { from: 2, passes: 2 }, { from: 8, passes: 4 }, { from: 19, passes: 8 }, { from: 39, passes: 16 }],
  each: 2, apart: 1 / 3, long: 0.03, radius: 2, amount: 0.36, night: 0.5, ends: [0.08, 0.12], rgb: [1.5, 1.4, 1.2],
} as const;
/**
 * THE SPECKS' OWN LIGHT BY NIGHT (./specks.ts; the tube's bubbles on Tonight and the streams' on Wind). A FIRST FORM, Dec 12, 2026, DECIDED BY THE SMALL THINGS' BUILDER: the pillars'
 * speck program lights a speck by the frame's sun and sky alone, so by night the bubbles a visitor saw at dusk were gone. `rgb`: a pale light of the speck's own (linear), `amount`: its
 * strength for a speck of light 1; it comes in as the night does (`byNight`: none from the horizon up) and is held against the hour (./ownlight.ts). Starting numbers, by eye: no
 * approved picture shows these bubbles by night.
 */
export const NIGHT_SPECKS = { amount: 0.6, rgb: [1.25, 1.3, 1.45] } as const;
/**
 * THE FINE BUBBLES IN WIND'S STREAMS (part `wind-bubbles`, unit `wind`; kit/spec/MOTION.md 6.1, Leading: "Light and fine bubbles stream through the rigid glass swirls the way the wind
 * blows"; Reduced motion: "Streams at 1 pass per loop"). A FIRST FORM, Dec 12, 2026, DECIDED BY THE SMALL THINGS' BUILDER (the lead on hold, the stage's builder idle): small soft
 * rounds in ONE draw after the glass, the pillars' bubbles' own speck program (src/world/weather/shaders.ts, by import: no shader text here), as Tonight's tube has them (TUBE_BUBBLES).
 * They have no object of their own: the drawer (./windbubbles.ts) reads the frame's figure (`figure`: the stage's part, read and never written) and the streams' own lines, and runs each
 * speck from tail to curl at the speed of the streams' light (WIND_STREAM: the passes a loop by the wind's speed, and the `gust`'s push), so light and bubbles go as one. `perStream`:
 * the seeded specks a stream, each drawn once for each of the stream's lights (so the picture closes with the loop); `reducedK`: the share kept with reduced motion. `inner`: how far from
 * the stream's line a speck may stand, a share of the tube's radius there. `sizes`: a speck's width, least to most, in shares of the tube's width there; `light`: faintest to brightest,
 * by the same seed; `skew`: how far that seed leans to the small and faint. `ends`: the shares of the stream over which a speck comes (at the tail) and goes (in the curl). `fill`, `key`,
 * `soft`, `lift`, `pass`: as the tube's. Starting numbers, by eye: approved 04 shows a fine bright grain in the streams. By night they have a pale light of their own (NIGHT_SPECKS).
 */
export const WIND_BUBBLES = {
  part: 'wind-bubbles', figure: 'wind-figure', perStream: 80, reducedK: 0.5, inner: 0.7, sizes: [0.03, 0.15], light: [0.2, 1], skew: 3, ends: [0.08, 0.15],
  fill: 80, key: 4, soft: 1.6, lift: 0.6, pass: 'front',
} as const;
/**
 * THE TUBE'S FINE BUBBLES on Tonight (part `tube-bubbles`, unit `tonight`; MOTION 7.3, Seen: "bubbles inside it"; Ambient: "Fine bubbles inside the tube: each is born at a seeded point, drifts
 * half an hour-step to the right in 1 bar, and fades"; Loop: "The bead, the bubbles and the glow close every loop"; Reduced motion: "Bubbles at half count"; approved Desktop 02: a fine bright
 * grain along the tube with a few larger rounds). A FIRST FORM, Dec 12, 2026, DECIDED BY THE SMALL THINGS' BUILDER (the lead on hold; order 278: a part a visitor sees as nothing at all is built
 * first): small soft rounds in ONE draw after the glass, the pillars' bubbles' own speck program (src/world/weather/shaders.ts, BUBBLE_VERT and BUBBLE_FRAG, by import: no shader text here), lit
 * by light() alone. They have no object of their own: the drawer (./tube.ts) reads the frame's tube pieces (`tube`: the stage's part, read and never written) and its hours (`hours`).
 * `perWidth`: specks to one tube's width of the tube's length; `most`: the pool; `reducedK`: the share kept with reduced motion. `lifeBars`: a speck's life; `driftSteps`: how far east it drifts in
 * it, in hour-steps (the mean way between two hours of the row). `ends`: the share of its life over which it comes and goes. `inner`: how far from the tube's line it may stand, a share of the
 * tube's radius. `sizes`: a speck's width, least to most, in shares of the tube's width, `light`: its light, faintest to brightest, by the same seed, and `skew`: how far that seed leans to the
 * small and faint. `stride`: the golden step between a speck's one life and its next (a new place each life). `fill`, `key`, `soft`: the speck program's own names (the zenith's share, the sun's
 * share, the soft fall's width in speck's widths). `lift`: how far toward the eye it is drawn, in tube's widths, so it clears the tube's own glass. `pass`: after the glass; no image in the sea.
 * Starting numbers, by eye on approved Desktop 02. NOT MADE: the larger rounds' rings (a speck is a soft round). By night they have a pale light of their own (NIGHT_SPECKS).
 */
export const TUBE_BUBBLES = {
  part: 'tube-bubbles', tube: 'ribbon', hours: 'hour-sculptures', perWidth: 9, most: 1024, reducedK: 0.5, lifeBars: 1, driftSteps: 0.5, ends: 0.25, inner: 0.7,
  sizes: [0.015, 0.085], light: [0.15, 1], skew: 5, stride: 0.618, fill: 80, key: 4, soft: 1.6, lift: 0.6, pass: 'front',
} as const;

/** How far in front of the camera an icon box stands, metres: nearer than every staged thing, so the interface's icons lie over the scene. */
export const BOX_DISTANCE_M = 1;
/** The share of its box a thing's span takes. MEASURED on the approved Desktop 01 Now: the list's crescent is 22 to 24 CSS px high in its 30 px box where Free clear-night fills 0.86 of its square; the `wind` glyph is 26.6 px wide in its 30 px box. */
export const BOX_FILL = { icon: 0.85, glyph: 0.95 } as const;
/** Law M9: at this width or less a thing is small; nothing finer than `finestPx` moves. CSS px. */
export const SMALL_PX = 48;
export const FINEST_PX = 1.5;
/**
 * THE STILL PINS' OWN FLOOR, CSS px (Dec 8, 2026; the lead's ruling of 3:29 PM MT on the glints' lab sheets, form C). Law M9
 * (kit/spec/MOTION.md line 53, with lines 834 and 843) binds what MOVES, so a light that stands still, never twinkles, pulses
 * or travels (tests/small-shapes.test.ts pins it) may be finer than `FINEST_PX`: never finer than one device pixel across at
 * the pixel ratio 2 of Desktop and iPad (1.5 device px on iPhone's 3), so the camera's breath does not wink it out. Named by
 * a light's own row (`fine`); every other light keeps `FINEST_PX`.
 */
export const STILL_PIN_PX = 0.5;
/** The cloud's still pins (the cut's own pair, `showers-night` and `sun-shower` of references/approved/icons/free/: two pin points close together on the left lump, MEASURED on the cut at shares of the cloud's width about its box's middle; the lead's ruling of Dec 8, 2026, 3:29 PM MT, form C: a level pair wide apart read as eyes). They hold through the night (the cut is a night cut and holds its pins) at the share `night` of NIGHT_LINE's ramp, fitted so a pin stands no further over its body at 23:00 than the cut's does at the same size on the same ground (MEASURED Dec 8, 2026, Rec. 709 luma of 255, the cut resized by area to 1 span = 96 px and 51 px on the border colour of our crop: the cut's pins 69 and 72 over its body on iPhone's ring, 39 and 16 in Desktop's list). */
const PINS = (amount: number, night: number) => [{ at: [-0.34, -0.038], amount, radius: 0.0083, fine: STILL_PIN_PX, night }, { at: [-0.264, -0.027], amount, radius: 0.0083, fine: STILL_PIN_PX, night }] as const;
/** A thing that is kept from frame to frame (a recipe, a dress) is made with its width in px stepped to this, and the stepped width stands in its key: what is kept is then the same whatever frame made it first. MEASURED: without it frame 500 after frame 0 differed from frame 500 fresh by one pixel on iPhone (a ring glyph 32.17717 px wide at frame 0, 32.17598 at 500). CSS px. */
export const KEPT_PX_STEP = 0.5;
/**
 * The door behind the preloader (./door.ts; kit/FAULTS.md 162). A program does not read a body's width, so the door asks a
 * code's dresses at one width for each size: `smallPx` (under SMALL_PX) and `mediumPx` (over it), `metresAPx` the span
 * that goes with a px there (any; no text reads it). `titleCodes`: the codes the Moon page's title
 * glyph is drawn from, mirrored (./index.ts: the shape `title`). `ringM`: a radius for the ring's own bodies' dresses,
 * the stage's own today; the test holds that the tube's bend at the stage's radius is over the glass's floor, so no
 * text reads it. `looks`: how many of the dresses a drawer can ever wear the door looks at in one call where it has
 * nothing to make (a look builds no mesh). `through`: how much of a body stands in the door's draw of it not whole (any
 * share under 1: no pixel is drawn).
 */
export const DOOR = { smallPx: 30, mediumPx: 64, metresAPx: 0.001, titleCodes: ['clear-night', 'I06'], ringM: 0.22, looks: 16, through: 0.5 } as const;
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

/** The view asked for with `diag=small-glyphs` in capture (Dec 6, 2026, 7:10 PM MT; the unit `glyphs`, kit/02-SUBJECT.md: "All 22 at true size"): the drawer gives itself the 22 glyphs' boxes in a grid over the sea of Desktop Now, for a lab still, whatever boxes the frame gives. No address of the app draws the 22 (the unit's own scene, `src/scenes/glyphs/`, is the stage's and is not made); this is a lab view of this folder, not that scene. A name this folder does not make is left undrawn there and named in the readout. */
export const GLYPH_LAB_VIEW = 'small-glyphs';
/** The 22 glyph names, in the order of kit/spec/MOTION.md 5's table. */
export const GLYPH_NAMES = ['wind', 'compass', 'drop', 'gauge', 'thermometer', 'umbrella', 'uv', 'eye', 'leaf', 'sunrise', 'sunset', 'moonrise', 'moonset', 'crystal', 'hail', 'bolt', 'warning', 'clock', 'pin', 'star', 'layers', 'search'] as const;
/** The lab grid, CSS px on Desktop: the first box's left and top, the step across and down, how many a row, and a box's side (SCREENS 4: a glyph is 30 px on Desktop). The place is the open sea between the sculpture and the platforms; the lab still is taken with `ui=0` and a kind without rain (`kind=cloudy`). */
export const GLYPH_LAB = { x: 150, y: 452, across: 104, down: 46, columns: 11, size: 30 } as const;
/** `search` (MOTION 5: a gleam circles the rim of the lens, once per loop). MEASURED by eye on Free search at 512 px: a round lens whose rim is a tube, its middle up and left of the box's, and a thicker handle down to the right. Shares of the span. `gleam`: the light that circles (GLEAM's terms). */
export const SEARCH = { at: [-0.1, 0.12] as const, ring: 0.28, tube: 0.05, steps: 28, sides: 6, handleTo: [0.36, -0.39] as const, handleTube: 0.065, gleam: { amount: 1.2, radius: 0.05, half: 0.08 } } as const;
/** `pin` (MOTION 5: the light in the pin's centre rises and falls by GLYPH.change, once per 4 beats; once per loop with the reduced-motion word). MEASURED by eye on Free pin at 512 px: a round head drawn down to a point, a round hole in the head. Here its outline and the hole's rim are tubes of clear glass (plain first: the picture's is one thick body). `light`: the light held at the hole, and its swell. */
export const PIN = { headAt: [0, 0.155] as const, head: 0.255, tipY: -0.41, tube: 0.05, steps: 20, sides: 6, hole: 0.1, holeTube: 0.04, holeSteps: 14, light: { amount: 0.8, radius: 0.13 }, beatsPerSwell: 4 } as const;
/** `moonrise` and `moonset` (MOTION 5: the arrow lifts, or sinks, and returns, 1.5 px, once per 4 beats, as the sunset's does; with the reduced-motion word the arrow is still and the crescent glows once per loop). MEASURED by eye on Free moonrise at 512 px: the list's crescent at the left on a bar, the arrow at its right. `moon`: the crescent's share of the span and its place; `bar`: the bar's ends and thickness; `arrowAt`: the arrow's middle. The arrow is the sunset's own (`SUNSET.arrow*`). */
/**
 * ONE DRAW (the lead's ruling of Dec 6, 2026, 7:58 PM MT, 4c: the table of kit/03-METHOD.md is law, a Small thing is one draw; ./join.ts). The looks a piece of a joined
 * glyph takes, each its share of the one dress's pale mass and of its colour (the glass's `pieceLook`): `line` a line of pale glass, `amber` a body of the dress's
 * colour with no pale mass (a needle, the hands, the liquid, a sun), `whole` the dress as it is.
 */
export const ONE_DRAW = { line: [1, 0], amber: [0, 1], whole: [1, 1] } as const;
/** `moon.look` (Dec 6, 2026, 8:20 PM MT): joined with its bar and arrow the crescent wears the line's pale glass, by this share of its pale mass and none of a colour: a clear crescent with the glass's own bright lines, where it was the list's dark crescent in a dress of its own (a second draw). */
export const MOONRISE = { moon: { share: 0.72, at: [0, 0.13, 0] as const, look: [0.3, 0] as const }, bar: { from: [-0.42, -0.42] as const, to: [0.26, -0.42] as const, tube: 0.03, sides: 6 }, arrowAt: [0.36, 0.12] as const, glow: { amount: 0.5, radius: 0.12 } } as const;

/**
 * THE GLYPHS' LINE BY NIGHT (the lead's ruling of Dec 7, 2026, 11:03 AM MT; the fault of the dim glyphs on the dark night). The thin glyphs are clear glass, so by night they read the dark sky and their
 * one bright thing, the line at their edge, falls with light(): on the dark night the twelve pale glyphs' brightest 3% stood at 106 of 255 where the cut's over the same ground stand at 204 (MEASURED by
 * one tool, numpy on the still: Desktop, diag=small-glyphs&ui=0&kind=stars, frame 240, the sun 26.4 degrees under the horizon). So the line's level (the glass's own `rimTimes`, light() alone with a named
 * multiplier, no lamp) is `times` from the sun `fullDeg` under the horizon downward and falls evenly to exactly 1 at the horizon: by day and at dusk nothing changes. At 3, 6 and 12 the level stood at
 * 146, 174 and 199; at 12 the glyph read as a white outline round a dark tube. `of`: the thirteen glyphs that are thin tubes in the pale dress, and no other (the ruling: the thin tubes alone): the amber glyphs, hail's cloud and the drop (a body and no tube, which took a pale wash over its whole box from 6 on) stay at 1. The search's lens, the gauge's needle and the star's core are ONE draw with their tubes and go with them (the lens's box moved 26.8 to 27.1 at 6: MEASURED). Not the picture's: the cut's
 * tubes are pale silver glass all through and ours stay dark slate; this closes the dimness alone.
 */
/**
 * THE NIGHT MOON'S OWN LINE (the lead's ruling of Dec 8, 2026, 7:36 AM MT; the fault of the dark night moons: I06, Clear night, dark on dark where the Free clear-night cut is a lit outline). The glass's own
 * line (`rimTimes`, as NIGHT_LINE's: light() alone with a named multiplier, no lamp, no light added, no shader text) is this many times from the sun `NIGHT_LINE.fullDeg` under the horizon downward and
 * falls evenly to exactly 1 at the horizon; the ring's moon and the list's each its own number, since the list's dress answers far less (MEASURED, one tool, numpy on the still: iPhone ring and Desktop
 * list, `view=now&kind=full_moon&time=23:00`, frame 630, pixels over 200 of 255 in the moon's box: the ring at 1, 3, 6, 10 and 12: 11, 60, 197, 331 and 399, the body washing pale from 10 on, the cut at
 * the same size 435 to 483; the list at 1, 6, 24 and 72: 0, 0, 14 and 32, the cut 102). I06 alone, on the ring and in the list: the title's moon and every other code stay as they stood.
 * Not the picture's: the line is cold (201,204,219 where the cut's is 233,210,196) and its two limbs are equal where the cut's outer limb is the brighter.
 */
/**
 * `behind` (the lead's ruling of Dec 8, 2026, 10:08 AM MT): the crescent behind a cloud of showers at night and of thunder at night takes the list's number by night at either place, on the ONE draw
 * that holds it (a row: the code and that draw's key; tests/small-shapes.test.ts holds each row to the make). At 6 on every draw the cloud's outline went white and the moon did not move: refused.
 * Not the picture's: a pale cold hairline on both limbs of a navy shape, where the cut's moon is clear glass with a fat warm rim; the night clouds stay dark on dark.
 */
/**
 * THE MOON AND CLOUD HOUR BY NIGHT (I09; FAMILY's finding of Dec 11, 2026, 7:26 PM MT and KINDS' of 3:41 PM MT: on the ring its cloud and its moon stood dark on dark, near unseen, and in the list its
 * moon was not seen behind the cloud: a part a visitor does not see). A FIRST FORM, by the same means as MOON_LINE (the glass's own line times a number by night, exactly 1 from the horizon up; no lamp,
 * no light added, no shader text): its moon takes the night moon's own number at either place, and its cloud `cloud` at that place (the list's cloud reads as it stands: 1). At 6 a cloud's outline
 * went white (refused Dec 8, 2026, 10:08 AM MT), so the ring's cloud stands under that. Not the picture's: a pale cold line round a navy body, where the cut's are clear glass with a warm rim.
 */
export const NIGHT_HOUR = { code: 'I09', cloud: { ring: 3, box: 1 }, /** By night the list's moon behind the cloud holds the list moon's own still glows (GLEAM.listMoonGlow), times this; by day none (its line reads on the day's sky). */ listGlow: 1, /** Only the glows up to here along the crescent: past it the cloud stands before the moon and a glow there read as a smear at the tip. */ glowUpTo: 0.6 } as const;
export const MOON_LINE = { ring: 6, list: 72, behind: { I15: 'moon', I19: 'joined' } as Readonly<Record<string, string>> } as const;
/**
 * The hours list by night (Desktop Now; fault rows 415 and 441: by night the list's moon stood a dark grey shape and its stars dim slate specks on the near black sky, because a small body's glass
 * is lit by the sun and the sky and the night has neither). By night the two carry their own light, on NIGHT_LINE's ramp (none from the horizon up, all of it at `fullDeg`):
 * `star`: the heart of each list star in a colour of its own (`own`, linear light; by day it stands in place of the sun's colour at GLEAM.star's small amount), `amount` times as strong and
 * `radius` times as wide by night, so each star is lit from its heart out to its points and still rises and falls in its turn (MOTION 4.4). `moon`: the list moon's still glows
 * (GLEAM.listMoonGlow) `glows` times as strong by night, and the wide band along the crescent's middle (the glow at `bandAt`) `band` times more, so the whole crescent is lit glass.
 * MEASURED Dec 12, 2026, 6:28 AM MT (Desktop Now under Clear night, frame 600, numpy over the PNG, the pixels of an icon's box brighter than 40 of 255; count; mean; brightest): the 1 AM
 * stars before 652; 49, 59, 82; 78, as set (amount 14, radius 3) 767; 104, 109, 121; 218 (trials: amount 10 read dim, 30 a flat white, radius 6 a halo past the points); the 11 PM moon
 * before 353; 83, 76, 77; 134, as set (glows 3, band 6) 916; 122, 112, 111; 183 (trials: band 1 half lit, band 10 a matte cream with no shade). The picture's list stars at dusk
 * (Desktop 01): 120, 127, 141. No approved picture shows the list by night. Not the picture's glass: a lit heart and a soft cream body where the dusk picture has fine bright lines; the
 * moon's light is the dusk gleam's cream, not silver.
 * The list's moon behind its cloud (NIGHT_HOUR.code) takes the same lift on the glows it keeps (those up to NIGHT_HOUR.glowUpTo; index.ts BEHIND_BAND_AT names its band): MEASURED Dec 12, 2026,
 * 7:14 AM MT (Desktop Now under Partly cloudy night, frame 600, the 11 PM moon's box, brighter than 40 of 255): before 111; 66, 68, 80, now 276; 109, 103, 106. Its lower end, past
 * `glowUpTo`, stays dark behind the cloud.
 */
export const LIST_NIGHT = { star: { own: [1.25, 1.3, 1.5] as const, amount: 14, radius: 3 }, moon: { glows: 3, band: 6, bandAt: 2 } } as const;
/**
 * THE RING BY NIGHT (iPad and iPhone; Tonight's hours wear the same icons). Before, with the sun under the horizon the ring's moon was a dark navy crescent and the ring's stars dark
 * slate bodies round a small lit heart: their inner lights took the sun's colour, black by night (the list's fault of FAULTS rows 415 and 441, on the ring). DECIDED BY THE SMALL ICONS
 * SEAT, Dec 12, 2026, 7:42 AM MT (the lead on hold). A first form by the list's way (LIST_NIGHT), on the night line's ramp (index.ts byNight: nothing from the horizon up, whole at
 * NIGHT_LINE.fullDeg). `star`: the ring star's heart `amount` times as strong and `radius` times as wide by night, the iPad's (`medium`) and the iPhone's (`small`) each by its own
 * numbers; by day and at dusk as it stands. `moon`: the ring's moon lit in the list moon's cream (GLEAM.listMoon.own) and, by night, by the list moon's still glows (GLEAM.listMoonGlow
 * with LIST_NIGHT.moon's lift) at `glows` of their amount. Because a body's own colour is one for the whole day, the ring moon's glint (iPad) and sliding gleam (iPhone) are in that
 * cream at dusk too, where they took the sun's peach: the dusk moons differ a little (measured below). The stars' shapes and the Moon's crescent form are not touched.
 * MEASURED Dec 12, 2026, 7:55 AM MT (Now under Clear night at rest, numpy over the PNG, the pixels of an icon's box brighter than 40 of 255, the ring's tube in the box with it; count;
 * mean). iPad: the 11 PM moon before 2,622; 54, 62, 83, as set 3,127; 140, 135, 140; the 1 AM stars before 3,041; 54, 61, 84, as set 3,758; 76, 80, 96. iPhone: the moon before
 * 1,967; 63, 69, 88, as set 3,418; 121, 117, 124; the stars before 3,500; 50, 60, 85, as set 4,121; 62, 70, 90. Trials (by eye on iPad and iPhone): star amount 6 and radius 3 on
 * the iPad still read dark; amount 10 on the iPhone a flat white blob, so its own lower numbers; moon glows 1 a patchy matte cream. AT DUSK against the head before (pixels that differ
 * by more than 12 of 765; most): iPad Now 1,563; 70, all on the two ring moons; iPhone Now 179; 47; iPad Tonight 3,575; 74; iPhone Tonight none. The picture's ring moons at dusk
 * (iPad 01) are cream with a pale rim: mean 182, 167, 165 over a moon, ours before 189, 167, 163, now 188, 167, 166. No approved picture shows the ring by night. Not the picture's
 * glass: the stars' points stay dark slate round a lit heart, and the moon is a soft cream body with no fine bright rim.
 * THE RING'S MOON BEHIND ITS CLOUD (NIGHT_HOUR.code; Dec 12, 2026, 8:27 AM MT): beside the ring's lit moon it stood dark navy by night; it holds the same glows by the same share, all
 * along the crescent (on the ring its lower horn stands out past the cloud; with the list's NIGHT_HOUR.glowUpTo that horn stayed dark slate), none by day and at dusk: the dusk pages
 * are equal to before by hash (Now on iPad and iPhone, Tonight on iPad and Desktop). MEASURED on Now under Partly cloudy night (a moon's box, brighter than 40 of 255; count; mean):
 * iPad before 2,729; 55, 62, 82, now 2,894; 119, 116, 125; iPhone before 1,752; 63, 69, 86, now 2,632; 126, 122, 128. Its cloud is not touched and stays dark navy with a pale line.
 */
export const RING_NIGHT = { star: { medium: { amount: 10, radius: 4 }, small: { amount: 4, radius: 2 } }, moon: { glows: 2.5 } } as const;
export const NIGHT_LINE = { times: 6, fullDeg: -6, of: ['wind', 'gauge', 'umbrella', 'eye', 'leaf', 'moonrise', 'moonset', 'crystal', 'bolt', 'pin', 'star', 'layers', 'search'] } as const;
/**
 * The other glyphs of kit/spec/MOTION.md 5 (Dec 6, 2026, 7:15 PM MT; the lead's order of 7:00 PM: `glyphs`, plain first). Each is MEASURED by eye on its
 * approved cut-free picture at 512 px, in shares of the span (the box's middle is 0, 0; y up), and drawn plain: where the picture has a thick clear body
 * (the star, the leaf's blade, the shield, the plates) these are its outline or a flat gem. `tube`: a line's radius; `sides`: a tube's sides round.
 * `amber`: the colour of a glyph's own light in linear light (the pictures' amber cores and marks; a named multiplier of light(), as GLEAM.bolt.own is).
 * `change`: a light's rise and fall (below), `beats`: its period in beats. `liftPx`: MOTION 5's 1.5 px. A swing is the kit's degrees held to
 * MOTION 5's 1.5 px to 8% of the glyph by `reach`, the swinging tip's distance from its pivot (./motion.ts: swingDeg).
 * `search` and `pin` are made and drawn in the lab view only: see HELD_GLYPH_PLACES.
 * SIZES (Dec 6, 2026, 7:30 PM MT): each new glyph's box was then MEASURED against its picture's with one tool (/tmp/fl/gbox.py, not in the tree: what differs by more than 24 of 255 from the same frame drawn with no glyph, on the lab grid, Desktop, `kind=cloudy&time=19:42&ui=0`, frame 600; the picture laid at 30 CSS px on the box's own ground colour) and the reaches set by it; a box is `BOX_FILL.glyph` of the span.
 * No reading reaches a glyph here (a Moment carries no wind direction, time or temperature): the compass's heading, the clock's hands and the
 * thermometer's level stand as the pictures have them. Starting numbers.
 */
export const GLYPH = {
  /**
   * `change` (the lead's finding of Dec 6, 2026, 7:58 PM MT; before it `swell` 0.1, a rise and fall of a tenth each way about the middle, which is 0.2 / 1.1 = 18.2% of
   * the brightest part and over the law): a light that rises and falls changes by this share OF ITS BRIGHTEST PART from its lowest to its highest. kit/spec/MOTION.md 5:
   * "10% (start)" in the table, and "Its light never changes by more than 15% of its brightest part"; a whole change of a tenth keeps both lines.
   */
  sides: 6, amber: [2.4, 0.9, 0.12] as const, change: 0.1, beats: 4, liftPx: 1.5,
  /**
   * Dec 7, 2026, 12:28 AM MT (the lead's rulings of Dec 6, 11:54 and 11:59 PM MT and of Dec 7, 12:20 AM MT, point 6: green scraps and beaded lines in the clear plates under northern lights).
   * `blur`: how much of what is seen through a glyph's glass is the sky's soft light and no image (the glass's `blur`; CLEAR's is 0.3). The cause, read in the glass: a
   * glyph is `light glass` (METHOD part 15), so a ray through it shows the sky in the bent leaving direction and never the ground behind; under a banded sky each
   * pixel of a plate found another band, the scraps. MEASURED on the lab grid, Desktop, frame 600: at 0.6 scraps stand, at 1 a plate is one even tone; dusk no worse.
   * `rim`, `rimThin`: the bright line's amount and its thinness on the glyphs' dress (CLEAR's are 8 and 1.2). The beads are a line thinner than a pixel, read once a
   * pixel on a tube three pixels wide. The lead's rule: widen it, do not dim it; the amount where the dusk edge is the picture's. MEASURED in place on Desktop Now
   * beside approved Desktop 01 (the brightest 3% of the box, the mean of the channels, ours less the picture's; gauge / wind): the tree (8, 1.2) +25.6 / +15.3;
   * 2 at 1.2: -20.0 / +5.6 (dimmed: the lead's NO); at thinness 0.5: 1 gives -2.6 / +6.6, 1.5 gives +0.9 / +9.6, 2 gives +2.3 / +12.3, 2.5 gives +4.7 / +14.6.
   * 1 holds the picture's edge within 10 of 255 on both and leaves the fewest beads under northern lights (the umbrella's brightest pixel 202 of 255; 240 in the tree).
   */
  blur: 1, rim: 1, rimThin: 0.5,
  /** The standing amber light of a glyph's amber body (a needle, the hands, the liquid, the mark): the body is amber glass (`amberAcross`, as the gauge's needle) and holds a light of its own, amber (the first looks, 7:15 to 7:22 PM MT on the lab grid: amber glass with no light was black, clear glass with the light white; amber glass at 1 a dark brown, at 6 cream). */
  ember: { amount: 3, radius: 0.3 }, amberAcross: [0.1, 0.95, 4.0] as const,
  /** The body inside a rim (./glyphs.ts: plateOf): the plate's thickness (a share of the span), how its caps' edges lean, how far behind the rim's middle it stands (so a line on its face, a vein or a hole's rim, stands before it), and its look in the glyph's one draw, a share of the line's pale mass and none of a colour. */
  /**
   * `hourHeld` (Dec 6, 2026, 9:20 PM MT): the glyphs whose body glows amber. MEASURED on the lab grid at northern lights, 10 PM, Desktop: each of these six stood in an
   * orange glow as wide as its box, where at dusk (cloudy, 7:42 PM) its light stays in its body. The exposure rises as the sun sinks (./ownlight.ts), so their lights
   * are held to the hour as the suns' fire is: each light times the hour's share (`Moment.ownShare`).
   */
  hourHeld: ['compass', 'gauge', 'thermometer', 'warning', 'clock', 'star', 'I32', 'I30', 'I31', 'I36'],
  plate: { depth: 0.04, bevel: 0.3, back: 0.03, look: [0.2, 0] as const },
  star: { points: 5, reach: 0.48, waist: 0.21, tube: 0.04, at: [0, -0.03] as const, core: { amount: 2, radius: 0.09 } },
  bolt: { height: 0.88, tube: 0.035, from: [0.1, 0.42] as const, mid: [-0.02, 0.02] as const, to: [-0.08, -0.44] as const, beats: 2, light: { amount: 0.5, radius: 0.08, half: 0.08 }, glow: { amount: 0.5, radius: 0.2 } },
  crystal: { arms: 6, hub: 0.05, reach: 0.45, tube: 0.032, sides: 5, twigs: [[0.2, 0.13], [0.32, 0.09]] as const, twigDeg: 55, twigTube: 0.026, turnDeg: 60, gleam: { amount: 0.6, radius: 0.05 } },
  ring: { radius: 0.4, tube: 0.045, steps: 28, gleam: { amount: 1.2, radius: 0.05, half: 0.08 } },
  compass: { needle: 0.3, waist: 0.07, depth: 0.08, restDeg: -42, swingDeg: 4, tip: { amount: 0.8, radius: 0.08 } },
  clock: { hour: 0.17, minute: 0.27, hand: 0.035, hourDeg: 60, minuteDeg: 0 },
  warning: { top: [0, 0.4] as const, foot: -0.36, half: 0.435, round: 0.08, tube: 0.04, bar: [0.15, -0.08] as const, barTube: 0.045, dotY: -0.22, dot: 0.05, light: { amount: 3, radius: 0.3 }, beats: 2 },
  thermometer: { foot: -0.46, top: 0.46, bulb: 0.17, tube: 0.085, steps: 12, rings: 6, liquidBulb: 0.1, liquidTube: 0.04, level: 0.14, glow: { amount: 0.7, radius: 0.14 } },
  umbrella: { pivot: [0, -0.4] as const, canopyY: 0.82, canopy: 0.41, scallops: 3, sag: 0.07, steps: 16, tube: 0.035, shaft: 0.045, hook: 0.07, swingDeg: 4, gleam: { amount: 0.8, radius: 0.06, half: 0.08 } },
  uv: { sun: 0.72, sunAt: [-0.08, 0.08] as const, shieldAt: [0.22, -0.24] as const, shield: 0.17, tube: 0.035, core: { amount: 0.6, radius: 0.12 } },
  eye: { half: 0.435, tall: 0.23, steps: 14, tube: 0.035, iris: 0.13, irisTube: 0.03, pupil: 0.06, gleam: { amount: 1, radius: 0.04, half: 0.04 }, from: [-0.1, 0.03] as const, to: [0.1, 0.03] as const },
  leaf: { pivot: [-0.35, -0.43] as const, restDeg: -38, long: 1.14, stem: 0.14, wide: 0.25, steps: 12, tube: 0.032, veins: [0.35, 0.55, 0.74] as const, veinDeg: 50, vein: 0.6, swingDeg: 5, gleam: { amount: 0.8, radius: 0.05, half: 0.08 } },
  /** `ballMass` (Dec 6, 2026, 8:15 PM MT): joined with the cloud in ONE draw the balls wear the cloud's glass, whose pale masses stand in the cloud alone; one more mass of this radius stands at each ball's place, so a ball is pale glass as it was in a dress of its own. */
  hail: { ballMass: 0.12, ballLook: [2.5, 0] as const, cloud: 0.86, cloudUp: 0.01, balls: [[-0.17, -0.28], [0.04, -0.37], [0.24, -0.28]] as const, ball: 0.065, fall: 0.08, fallBeats: 0.43 },
  layers: { half: 0.45, tall: 0.17, tube: 0.03, y: [-0.2, 0, 0.2] as const, window: 0.4, apart: 0.2, gleam: { amount: 0.8, radius: 0.05, half: 0.1 } },
} as const;

/**
 * The glyphs that are made but not drawn in their places in the app: `search` stands on the search field (and on iPhone's button) and `pin` on a control, where the
 * interface draws its own flat glyph (`SearchGlyph`, src/ui/controls/Controls.tsx, row `control-glyphs`), which is the approved pictures' look there (Desktop 01,
 * iPhone 01: a flat white magnifier). The lead's ruling of Dec 6, 2026, 9:58 PM MT: these two are held, the picture wins. MEASURED the hour before with neither
 * held: the field showed two magnifiers 2 px apart. The lab view (GLYPH_LAB_VIEW) draws them.
 * The rule by the interface's word stays live for every other code: a box that names a panel (`WorldIcon.panel`) and is not held is drawn in the pass after the
 * panels (./index.ts: `boxesOf`, `boxPasses`); a frame that hands no such box is not in that pass, so nothing is copied for it.
 */
export const HELD_GLYPH_PLACES: readonly string[] = ['search', 'pin'];
/** The codes and glyph names this piece draws. Any other is left undrawn and named in the readout. */
/** The state the screens' builder gives Moon's glyph (its mail of Dec 5, 2026, 7:16 AM MT): the thing is drawn as in a mirror. */
export const MIRRORED = 'mirrored';
export const DRAWN_CODES = ['I01', 'I03', 'I05', 'I06', 'I07', 'I09', 'I11', 'I12', 'I13', 'I17', 'I20', 'I21', 'I22', 'I23', 'I24', 'I27', 'I28', 'I29', 'I30', 'I32', 'I34', 'I39', 'I14', 'I15', 'I16', 'I31', 'I04', 'I02', 'I36', 'I33', 'I35', 'I18', 'I19', 'I26', 'I37', 'I38', 'I10', 'I08', 'wind', 'I25', 'drop', 'gauge', 'sunset', 'sunrise', 'clear-night', 'search', 'pin', 'moonrise', 'moonset', 'star', 'bolt', 'crystal', 'compass', 'clock', 'warning', 'thermometer', 'umbrella', 'uv', 'eye', 'leaf', 'hail', 'layers'] as const;

/** At the small scale a falling drop is the family's plain tear (`dropMesh`): its height as a share of the span (MEASURED by eye on Desktop 01's 8 PM icon: about 6 px of 26). */
export const TEAR = {
  /** Dec 7, 2026, 2:54 PM MT (the lead's ruling, (P)): MOTION 4.4 asks a lane period of 1 beat, 8 a lane a loop, where the family's count (`DROPS.cycles`, its medium icons' own) gives this folder's lanes 2: `times` is how many of this folder's cycles go to one of the family's. `still`: the bar of the fixed still (frame 600) the pictures are judged at: the faster count turns about each icon's own place at that bar, so a lane stands there exactly where it stood at the family's count (every icon has its own seeded start in the loop, so no one phase would hold them all). Heavy rain's rods (`UNDER.I13.drop.beat`) had the kit's period already and are not moved. */
  times: 4, still: 2.5,
  /** LAB (the lead's D1995 (1), Dec 15, 2026, look-only): a gathering hour's lanes start as its glass begins to clear (./motion.ts, tearAt's `since`); `over`: the beats their clock is eased onto the loop's own over. A starting number. */
  born: { over: 2 },
  /** THE HANG (the lead's rulings of Dec 7, 2026, 4:31, 5:03 and 5:46 PM MT; his reading of MOTION 4.4 with its line 711: a thing rests whole where the picture has it, then falls in the kit's time and fades; nothing swells, nothing rings). `from`: where in its beat a thing lets go: it comes in over `appear`, rests whole and falls from `from` to the beat's end, 1 less MOTION 4.4's fall (drops and pellets 0.43 s of the 1 s beat; flakes 0.77: FLAKE.from; beads 0.61: UNDER.I11.from). `rest`: where rain's centre lane rests (the first lane; the two sides rest at the foot), as the share of the fall's TIME already gone: MEASURED on Free rain (512 px, alpha 128 and over): the side drops' tops stand 0.127 and 0.123 of the span under the middle, the centre's 0.164, so the centre rests 0.039 of the span lower, 0.136 of the fall, and a fall goes as the square of its time: 0.37. A row under a cloud (UNDER) rests each thing at its own height in its table the same way. */
  from: 0.57, rest: 0.37,
  height: 0.31,
  /** MOTION 4.4 `drops` at the small size: `Drops fall and fade. No bead, no ring.` So a lane's drop does not hang as the family's does at platform size: it comes in over the first `appear` of its cycle just under the cloud (`gap` of the span under its foot) and falls for the rest. The three lanes let go `apart` of a cycle after one another, so the three stand at three heights as the picture's do and no more than one is ever fading or coming in. */
  /** Dec 6, 2026, 6:20 PM MT (the lead's ruling of 5:58 PM MT: no hang on iPhone's ring, MOTION 4.4; a fall begins AT the cloud's foot, and the three lanes stand under the cloud's body, the centre lowest). These three are the hour ring's on iPhone alone (the list has its own under `list`). LOOKED AT on iPhone Now, frame 600, view /, at 5 times: with `gap` 0 a drop that had not yet fallen stood 6 px under the ring cloud's drawn foot (the foot is taken from the family's cloud's height, and the ring's clear cloud is drawn shorter), so `gap` is -0.05 of the span: the neck's tip of the drop coming in now meets the foot's line within a pixel. With `apart` 1/3 the three stood a third of a fall apart and the third was down at the tube's edge by the NOW mark: `apart` 0.2 (the list's, the least at which the test's no-two-fading holds) and `phase` 0.92 put the centre drop lowest at the fixed still and the side drops at and just under the foot. The lanes' places across are the family's (`DROPS.lanes`, read): the right lane stands in front of the tube where the tube passes under the cloud, as the picture's does under the mark's glow. */
  /** Dec 7, 2026, 5:46 PM MT (the lead's ruling, 5): with the hang a drop rests at the foot, so `gap` is -0.01: MEASURED 3 clear device px between the foot's bright line (row 1068) and the right drop's tip (row 1072, column 424) on iPhone's ring at frame 640, where -0.03 left none; `phase` 0.16 keeps the picture's moment at the fixed still under the hang (the centre fallen, the sides at rest). */
  appear: 0.1, apart: 0.2, phase: 0.16, gap: -0.01,
  /** Dec 6, 2026, 12:10 PM MT (the lead's order of 10:45 AM MT, 4, and his eye of 11:46: "flat lilac teardrops, larger and lower than the picture's clear ones"). MEASURED on Desktop 01 Now (numpy over the PNG, absolute px): the picture's side drops are 7 by 12 px with their tops level at y 343, the centre one 9 by 16 px with its top 2 px lower; ours were 7 to 8 by 15 px at three heights 8 px apart. So in the list alone (the hour ring's small drops on iPhone keep `height`, `apart` and no phase): `height` 0.33 for the centre drop and `reach` for each lane's share of it, in the order of the family's lanes (centre, left, right); `apart` 0.2 where it was 1/3, the least at which no two lanes come in or fade together, so the three stand within a few px of one another as the picture's do; and `phase`, where in its cycle the centre lane stands at the loop's start: chosen so that the frame the picture is set against (600) shows the picture's moment, the side drops just let go and the centre one a little under them. */
  /** `shape`: the list's drop as `tearMesh` makes it: `widest` its width as a share of its height (the picture's 7 by 12 and 9 by 16 px with the grown ring's pixel each side), `tip` how low the fattest place stands, and the cut. `gap`: how far under the cloud's foot a drop comes, a share of the span (1 px of the list's icon). */
  /** Dec 7, 2026 (the hang; the lead's ruling of 4:31 PM MT, mend 4): `phase` 0.66 keeps the picture's moment at the fixed still (Desktop's rain row: the centre 0.14 of the fall down, the sides at rest), `gap` 0.04 stands a drop coming in 3 device px clear of the list cloud's foot. */
  /** Dec 9, 2026, 4:01 AM MT: `gap` 0.04 to 0.03. The drops hang from the list cloud's own foot, and LIST_CLOUD.outline.grow 0.015 to 0.025 lowered that foot 0.01 of the cloud's width (MEASURED by a scratch test at a span of 1: the foot -0.26270 to -0.27269, the drops' places with it), half a device px on Desktop, where the drops then stood with single pixels proud of their sides and tails. With 0.03 the drops stand where they stood, which is where the cut against the picture put them. */
  list: { height: 0.33, reach: [1, 0.75, 0.75], apart: 0.2, phase: 0.66, gap: 0.03, shape: { widest: 0.45, tip: 1.3, rings: 8, steps: 14 } },
  /** The list's drops' own pale glass (Dec 6, 2026, 12:20 AM MT order: flat pink where the picture's are glass): a thin grey mass, so the glass's own line draws the drop's outline round a darker inside (`rim`, `rimThin`, and `tint` for the line's blue, the glass's `rimTint`), and `height` 0.27 to 0.31 (the picture's drop stands about 7 by 10.5 device px, ours stood 5 by 9). MEASURED as `LIST_CLOUD` is (box 2245, 343 to 2290, 362), mean, count, spread, 95th percentile: the picture (96, 101, 117), 201, 37.4, 180; tree 31 (175, 163, 175), 149, 44.3, 206; this (94, 93, 115), 195, 30.5, 172. The outline is stepped at this size and there is no bright point inside. */
  /** Dec 6, 2026, 12:15 PM MT (the same order: "the picture's clear ones"). MEASURED, same tool, the three drops' pale pixels (over 25 above the ground, rows 343 to 366): median, the brightest tenth, the dimmest four tenths, the most: the picture 86, 92, 109; 184, 178, 186; 58, 67, 86; 223. Before (`2d94ed5e`) 88, 84, 105; 184, 170, 154; 72, 72, 91; 205. This 87, 84, 110; 202, 193, 194; 60, 63, 89; 224. `cover` 0.2 to 0.12 and `sun` 0.8 to 0.3 with `fill` 10, 7 to 20, 7 (a dimmer, bluer inside), `rim` 17 to 15 with the list cloud's `tint` and `far` (the line pale on both sides where it was orange on the left alone). Each drop by the same cut, tall by wide px: the picture 12 by 7, 16 by 9, 12 by 7; before 15 by 8, 12 by 6, 15 by 8; this 12 by 6, 16 by 8, 11 by 6. */
  /** Dec 6, 2026, 2:04 PM MT (the lead's orders of 1:26 and 1:41 PM MT, "clear glass with one bright point, not lilac matte", and his ruling of 1:59 PM MT: the look with two mends). The shape is this folder's own (`list.shape`, `tearMesh`: round below, drawn to a point; the family's plain tear came 1 px narrower than the picture's and pointed at the foot). The line: `rim` 15 to 3.5 and `rimThin` 1 to 1.2 at an outline that fades over `edgePx` 1.25 (the folder's 2.25 ate the line of a body 7 px wide) with the grown ring `ringPx` 1 (the glass's six moved copies: the outline soft where it was stairs); `far` pale at 0.85 (the side turned from the sun was the sky's blue). At `rim` 6 a few pixels of the line stood out of the outline, clipped white (the first mend). The body: `absorb` (a share across the drop's height, as the list's cloud has it) for the blue, `cover` 0.12 to 0.1, `sun` 0.3 to 0.1, `fill` 20, 7 to 26, 7, `bright` 0.4 to 0.63. `list.gap`: the drops stand 1 px lower, clear of the cloud's foot (the second mend; the picture has 2 dark px between the foot and a side drop, ours had 1 and none). MEASURED, the same tool and cut as above (Desktop 01 Now, frame 600, the view `/`): the picture 203 px, rows 343 to 360, median 86, 92, 109, brightest tenth 184, 178, 186, dimmest four tenths 58, 67, 86, most 223; gated `f0e8501b` 181 px, 96, 94, 114; 208, 201, 202; 61, 65, 93; 236; this 244 px (the ring's faint pixels count), rows 343 to 362, 72, 79, 99; 171, 170, 175; 54, 64, 87; 200. Each drop's left line | middle | right line: the picture (104, 107, 120 | 83, 95, 115 | 92, 91, 104), (89, 90, 103 | 91, 100, 121 | 100, 98, 109), (66, 72, 90 | 80, 90, 110 | 102, 98, 108); gated left 166, 153, 156, right 128, 124, 137; this (95, 86, 94 | 80, 87, 108 | 74, 82, 103), (91, 84, 91 | 67, 77, 97 | 75, 84, 105), (100, 92, 99 | 87, 95, 114 | 67, 77, 101). Still not the picture's, by eye at 9x: the bright place is a patch 3 to 4 px wide (law M9's `FINEST_PX`: the drops move) where the picture's is 2 px; no blue place low on the left; the right line dimmer than the picture's; the middle flat where the picture's has a paler upright streak; the centre drop 1 px lower and 1 px longer than the picture's. */
  frost: { massTimes: 3, depthAcross: 1.2, bright: 0.63, cover: 0.1, sun: 0.1, fill: [26, 7, 0], absorb: [0.3, 0, 0.65], edgePx: 1.25, ringPx: 1, rim: 3.5, rimThin: 1.2, tint: [0.8, 1.1, 1.7], far: { rgb: [1.1, 1, 1.08], share: 0.85 } },
  /** The white point low on the right of each of the list's drops (the picture's: 2 px, most 223, with a pale foot under the bulb): a still light inside the drop that goes with it, on the list's moons' terms (it lights only its own body, held to the hour). Where (shares of the drop's height from its middle), and the point and its foot. */
  light: { at: [0.15, -0.31], own: [1.3, 1.25, 1.35], point: { amount: 1.5, radius: 0.02 }, foot: { amount: 0.012, radius: 0.13 } },
  /** The hour ring's drops (Dec 6, 2026, 2:30 PM MT; the lead's order of 1:59 and 2:24 PM MT: the list's shape and dress at the ring's size, in the picture's two kinds, "clear hooked drops on iPhone, thin streaks on iPad"; they were white bars). MEASURED on iPad 01 Now and iPhone 01 Now at frame 600, the front view, one tool for the picture and ours (numpy over the PNG; pale = luminance over 22 above the row's 20th percentile): the picture's drops stand 8 to 9 px wide by 15 to 18 tall on iPad and 13 by 22 to 26 on iPhone, each a pale warm outline leaning with its tip to the right and a bright warm place low in the bulb (median 157, 134, 138 and 170, 154, 152; the brightest tenth 234, 208, 206 and 244, 221, 218); ours were 8 by 15 and 11 by 24 on iPad, 13 by 29 on iPhone, blue (100, 97, 116 and 76, 88, 107). After (r7, same tool and boxes): 9 by 15 and 11 by 20 px on iPad, 10 by 24 and 13 by 27 on iPhone; median 123, 118, 130 and 130, 116, 126; the brightest tenth 224, 202, 204 and 223, 200, 201. So `height` by scale (shares of the span) with `reach` by lane (centre, left, right), `shape` (wider for its height than the list's), `lean` (radians about the line of sight; the tip to the right), and the warm glass `frost` with the light's own colour `own` (the light is `light` above, as the list's). The picture's iPad cloud has about five drops; these are the family's three lanes. No grown ring (`ringPx` 0): no draw more than before. The ring's larger drops had this folder's frost over the family's drop (`ringAcross`, the second look): gone with this. */
  /** Dec 6, 2026, 3:05 PM MT (the lead's ruling of 2:40 PM MT, 4: above the bulb darker and clear, the bulb brighter and warmer). Settings only: the body dimmer and warmer through (`frost.bright` 0.63 to 0.3, `frost.absorb` 0, 0.12, 0.2 to 0, 0.3, 0.6), the warm place stronger, wider and more peach (`light.own` 1.6, 1.2, 1.05 to 1.9, 1.15, 0.9; `point` 1 at 0.02 to 2.4 at 0.04; `foot` 0.28 at 0.16 to 0.5 at 0.1). MEASURED by one tool (frame 600, view /, numpy over the PNG, the 8 PM drops' pale pixels, median then the brightest tenth): the picture's iPhone 170, 154, 152 and 244, 221, 218, before 130, 116, 126 and 223, 200, 201, now 165, 142, 138 and 231, 216, 210; the picture's iPad 157, 134, 138 and 234, 208, 206, before 123, 118, 130 and 224, 202, 204, now 127, 119, 141 and 230, 212, 207 (the iPad's median did not come nearer: its pale pixels are mostly the line). */
  ring: { height: { small: 0.31, medium: 0.25 }, reach: [1, 0.85, 0.85], lean: -0.35, shape: { widest: 0.4, tip: 3, rings: 10, steps: 12 }, light: { at: [0, -0.3], own: [1.9, 1.15, 0.9], point: { amount: 2.4, radius: 0.04 }, foot: { amount: 0.5, radius: 0.1 } }, frost: { massTimes: 3, depthAcross: 1.2, bright: 0.3, cover: 0.04, sun: 0.1, fill: [26, 7, 0], absorb: [0, 0.3, 0.6], edgePx: 1.25, ringPx: 0, rim: 7, rimThin: 1.2, tint: [1.9, 1.35, 1.2], far: { rgb: [1.25, 1.05, 1.02], share: 0.85 } } },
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
 * A CHANGE OF HERO BETWEEN TWO NIGHT BODIES (./night.ts; fault 313, the lead's rulings of Dec 9, 2026, 5:14 and 5:50 AM MT on
 * the lab's way 4). The stage stands both bodies of a seen pair in one box (src/motion/travellers.ts, KIND_BODIES), and the
 * tree drew the arriving body over the leaving one: a hard shape, cut off by the new one. So the leaving body is drawn after
 * the arriving one, whole in form and mixed over the frame by its share alone (the glass's plain arrival); what is seen
 * through it melts by its level (the glass's `blur`: its bent image's bright lines fall by the share twice); and a crescent's
 * inner limb is softened by the glass's ball-behind thinning laid on its inner disc: nothing of the body stands inside `from`
 * of that ball, which is the inner disc itself while the body is whole and `1 + grow` times it when the body is gone. Both
 * numbers are a look of the eye on the lab's cell at 1 to 1 (Desktop and iPhone, frames 60 to 90), not a measure's.
 */
export const CROSSING = { from: 0.8, grow: 1 } as const;
/**
 * How an arriving or leaving small thing is drawn (MOTION 9.1 `form`, `unform`; 9.2 the fade): the grades the frame hands
 * (glass, vapour, opacity) in `levels` steps, since a dress takes its look when it is made. `clouded`: the body of vapour
 * that stands through a thing whose glass is all clouded over (the pale frost's look, a mass `massTimes` the thing's
 * width). `thinSpans`: how far in from its outline, in widths of the thing, a body half here is mixed into what is behind it.
 * `nightBright` (Dec 8, 2026, 11:12 AM MT; the lead's ruling of 10:42 AM MT on the hero's lab cell): by night a night body
 * at the sculpture's size (./night.ts alone; the ring and the list are not touched) forms from vapour this bright in place
 * of `bright`, which under the night's light left the forming hero a dark shape until its glass cleared. A SHARE BY NIGHT,
 * by NIGHT_LINE's ramp: nought from the horizon up, whole from `NIGHT_LINE.fullDeg` down; told to the dress for each draw
 * (the glass's `milkLight`), light() alone, no lamp. A look of the eye on the lab's cell, not a measure's.
 */
/** LAB cell of Dec 9, 2026 (the lead's order of 6:26 PM MT): the NOW mark in a move. `leastPx`: the narrowest its ball is drawn while any of it is seen, CSS px (Law M9's floor for a light that moves). */
export const RING_MARK = {
  leastPx: 1.5,
  /** In a move the mark stands this share of an hour's span nearer the eye than at rest, so an hour forming at its seat does not hide it (LAB, Dec 9, 2026, 7:20 PM MT). */
  before: 0.6,
  /**
   * The mark is a light far brighter than its ground, so the glass's own opacity (a mix in linear light) shows most of it at once: MEASURED Dec 9, 2026, 6:36 to 6:41 PM MT, iPad 2x, frame 600, the mark alone over the dusk sky (level 70), its peak over the sky at opacity 0.002, 0.005, 0.01, 0.02, 0.03, 0.05, 0.1, 0.2, 0.35, 0.5, 0.7, 0.85, 1: 8, 18, 31, 49, 63, 83, 110, 137, 155, 165, 173, 176, 179. `even`: the glass's opacity for an opacity `o` handed is q * o^power / (1 + q - o), fitted to those thirteen so the peak over the sky rises evenly with `o` (1 at 1, 0 at 0). A fit on ONE sky.
   */
  /** `knee`, `top` (the lead's bar of Dec 9, 2026, 6:55 PM MT: the halo's width no more than 1.5 times from one tenth to the next): the halo is the world's glow over its threshold, and came in the last tenth alone. Up to the share `knee` the fit runs to its own share `top` (the glass's opacity just under where the glow begins); from there the glass's opacity runs to 1 by the square of the way, so the glow comes over the last four tenths. */
  even: { q: 0.1, power: 1.3, knee: 0.6, top: 0.81 },
} as const;
export const ARRIVAL = { levels: 8, clouded: { massTimes: 3, depthAcross: 1.2, bright: 0.68, nightBright: 30, cover: 0.9, sun: 3, fill: SILVER.thin }, thinSpans: 0.5 } as const;
/**
 * A small thing's own light against the hour (./ownlight.ts): `fitSunDeg` the sun's height of the picture its light was
 * fit on (MEASURED Dec 5, 2026: 7.54 degrees at the app's default Now, the instant of Desktop 01 Now), `levels` the
 * steps it is drawn in under that height.
 */
/** `codes` (the lead's order of Dec 6, 2026, 2:46 AM MT: on Clear Night at 11 PM the hour ring's five suns burned white with a wide orange glow): every code that holds a fire, the whole suns with the half ones; tests/small-ownlight.test.ts holds the list to the makes. */
export const OWN_LIGHT = { fitSunDeg: 7.5, levels: 32, codes: ['I01', 'I03', 'I28', 'I29', 'I14', 'I31', 'I04', 'I02', 'I18', 'sunset', 'sunrise', 'uv'] } as const;
export const TITLE_GLYPH = { share: 0.9, left: 0.3 } as const;
/** The small things' lit rim all round (D215 items 1 and 2). The glass's own lines stand only on the side that looks to the sun or the sky, and at the outline, where the dress's fade ends; the picture's small glass has a pale rim all round and a clear, darker middle. So the rim is the body's own milk: small soft masses standing in a row just inside the outline, each lit from its own middle (so evenly, whatever side the sun stands on), and none in the middle. `inset`: how far inside the outline the row stands; `mass`: a mass's soft radius; on the moon both are shares of the crescent's half width at its middle and `outer`, `inner` count the masses along the two outlines; on a body read from its mesh (`bins` masses round it) they are shares of its width. The cloud is a filled body instead (D232: a dark middle read as a face): `body` sets its masses in an even field `step` of the width apart, none nearer the outline than `inset`, lit evenly (`sunEven`) and the brighter where the body is thin (`thinBright`), so the middle is pale and the rim brighter; `lean` is the direction the masses grow smaller toward and by how much across the width (paler upper left, a soft darker band low). */
export const RIM_LIGHT = {
  moon: { inset: 0.72, mass: 0.2, outer: 72, inner: 54, depthAcross: 1, bright: 0.3, cover: 0.9, sun: 6, fill: [4, 16, 0], blur: 0.3, rim: 0.3, rimThin: 1 },
  /** Fault 82 (Dec 5, 2026, 11:08 PM MT), a moon in an icon box: the picture's list moon is a full crescent of dark glass with a lit rim, its pale pixels' mean (101, 100, 113) where ours stood (125, 115, 127), a thin pale hoop. With the fuller shape (`MOON_SHAPES.box`) the rim's masses are smaller and nearer the outline (`mass` 0.2 to 0.11 of the half width, `inset` 0.72 to 0.82), so the middle stays dark, and carry a little less light. */
  /** Dec 6, 2026, 12:20 AM MT order (lines where the picture's are thick clear crescents with the bright rim on the left): the lit rim stands on the outer outline only (`inner` 54 to 0; the inner outline keeps the glass's own thin line, `rim` 0.3 to 2), wider and brighter and less orange (`mass` 0.11 to 0.13, `bright` 0.26 to 0.6, `sun` 6 to 5, the fill 4, 16 to 4, 12), on a fuller shape (`MOON_SHAPES.box`). By eye on Desktop 01's hours column at 1.7 and 2 times beside the picture, three rounds of stills. */
  /** Dec 6, 2026, 1:31 AM MT order, item 2 (ours fell from a cream band a third of the body's width to navy; the picture's is one glass with a hair of warm light on its edge): the masses are half the size and nearer the outline (`mass` 0.13 to 0.07, `inset` 0.8 to 0.9, 90 of them so they stand a line and no beads), so the outer line is about one device px; the inner outline has its row again (`inner` 0 to 60), `innerTimes` 1.5 the size (the picture's inner line is the wider and brighter); a little less light and less of the sun's orange (`bright` 0.6 to 0.45, `sun` 5 to 3.5), the glass's own sky line lower (`rim` 2 to 0.6). MEASURED on Desktop 01, frame 600, numpy, the moon of 10 PM, pixels more than 25 over the ground (count; mean): the picture 663; 110, 104, 116; before 770; 112, 104, 122; this 614; 122, 108, 119. More than 80 over: the picture 277; 163, 148, 148; before 317; 188, 168, 170; this 329; 170, 147, 148. The yellow patch on its left at frame 600 is the gleam of MOTION 4.4 (`GLEAM.moon`), which the cream band hid. */
  /** Dec 6, 2026, 10:10 AM MT (the list's moons): the lit lines a little finer (`mass` 0.07 to 0.06 of the half thickness). MEASURED, Desktop 01 Now, row 480, the outer line: the picture 68, 157, 114, 70; before 70, 216, 170, 116, 69; now 105, 198, 145, 98, 52. At 0.035 the lines stood nearer the picture's by that row (103, 186, 139, 98, 52 and an inner line two px wide) and the whole moon too dark at the list's own size: its pixels over the ground by 80 counted 237 at a mean of 142, 127, 131 where the picture's count 274 at 163, 148, 148; at 0.06 they count 343 at 154, 137, 141 (before, 324 at 167, 148, 152). */
  /**
   * THE STREAK (the lead's ruling of Dec 8, 2026, 11:53 PM MT, on the lab cell LAB 6 beside Desktop 15's moon row and Desktop 01's 10 PM moon): the pictures' list moon is dark
   * clear glass with a bright warm streak along its inner limb, brightest at the middle; ours stood an even line all round and a pale patch inside the body. `swell`: the inner
   * row's masses grow toward one place of the inner limb, a bell: where along it (horn to horn), how wide (one deviation), and how much more at the peak; `sun` 3.5 to 5.5 (the
   * rim's light warmer). With GLEAM.listMoonGlow's two glints on the line. A look of the eye beside the two pictures. Not the pictures': a cream streak for an orange-white core,
   * no second streak beside it and no sparks (as glints they stood blobs 4 to 5 px across: refused), an even toothed outer line, a fatter crescent with a blunt top horn, a flat body.
   */
  /** Dec 9, 2026, 3:39 AM MT (the lead's lines of 3:05 AM MT, 1 and 3; the lab's cell m14). The list moon's rim line is off (rim 0.6 to 0), the inner row stands at its own size (innerTimes 1.5 to 1) and the outer row at 0.85 of it (outerTimes), a second inner row of 50 masses stands inside the first (second) and the milk carries a grain (noise 1 at tile 0.14). The lead's eye and mine at 4 times beside Desktop 15's moon: nearer the picture than what stood (a second inner streak, no teeth); still an even hard line where the picture is soft light, and the lower horn a grey patch. */
  list: { inset: 0.9, mass: 0.06, outer: 90, inner: 60, innerTimes: 1, outerTimes: 0.85, second: { count: 50, at: -0.32, from: 0.12, to: 0.8, mass: 0.7 }, noise: 1, tile: 0.14, swell: [0.42, 0.14, 0.3], depthAcross: 1, bright: 0.45, cover: 0.9, sun: 5.5, fill: [4, 12, 0], blur: 0.3, rim: 0, rimThin: 1 },
  title: { inset: 0.6, mass: 0.34, outer: 48, inner: 36, depthAcross: 1.1, bright: 0.17, cover: 0.9, sun: 1.5, fill: [6, 17, 0], blur: 0.3, rim: 0.3, rimThin: 1 },
  /**
   * The crescent behind a cloud (the showers' moon: I15's and I19's, at either place), what differs from `list`: the glass's own bright line wider and warm (the lead's ruling of
   * Dec 8, 2026, 1:11 PM MT, on the lab sheets of 12:55 PM MT, way (a): the crescent's own numbers at every hour, no light added, nothing outside the limb). Its picture's crescent
   * is lit grey glass with a cream rim; ours stood a navy shape with a cold hairline. MEASURED on Free showers-night at 512 px: the rim's cream core about 15 px wide (3.4 px on
   * the iPhone ring) at 247, 222, 191 to 254, 236, 232, its flanks about 221, 175, 162. BY EYE at 4 times beside the cut, the iPhone ring at 23:00, kind showers: `rimThin` 0.6 a
   * line hardly wider; 0.5 with no tint two px and cold; 0.3 the whole crescent a flat pale cut-out; the cut's own ratio as the tint (1, 0.79, 0.73) stays cold under the night's
   * blue light, so the tint is warmer than the cut's ratio. A look of the eye beside the cut, not a measure's. By day and at dusk it changes little: the code is a night code.
   */
  behind: { rimThin: 0.5, tint: [1.8, 1.05, 0.55] },
  /** First look (10:02 PM MT): cream, not the horizon's pink (fill 16 to 8, sun 6 to 8), with a bright line (rim 0.3 to 2). By eye on iPad 01 beside the picture. */
  /** The moon as a glass body (the lead's order, Dec 5, 2026, 11:33 PM MT; by eye on iPad 01's 10 PM moon at 4 times beside the picture, three rounds of stills): the picture's is a full cream body (MEASURED on iPad 01 across its middle: 210, 195, 188) inside a bright thin rim with a darker line between. So the masses lie on the crescent's middle line and end short of the outline (`inset` 0.7 to 0, `mass` 0.3 to 0.45, denser: `depthAcross` 1.1 to 6), the glass's own bright line is strong and thin (`rim` 2 to 40, `rimThin` 1 to 0.5), the body is whiter (the zenith's fill 1 to 3, `sun` 8 to 5) and the side turned from the sun of light() is shaded a little (`facet` 0.25). */
  /** The lead's order of Dec 6, 2026, 12:20 AM MT (the moon too white and blue with a halo; a dark line inside the rim). MEASURED on iPad 01 Now, frame 600, the 10 PM moon, numpy: the mean of the pixels with r + g + b over 450 in a 140 px box (the picture's at 940, 330; ours at 925, 340): the picture (200, 183, 177), the last head (191, 178, 187), this (199, 178, 173). The glass's own line was the blue white and its bloom the halo (`rim` 40 to 5); the body takes more of the sun and less of the zenith (`sun` 5 to 6.5, the fill 3, 8 to 1.8, 7.5; `bright` 0.3 to 0.38); the masses are smaller and denser (`mass` 0.45 to 0.28, `depthAcross` 6 to 14), so the body ends short of the outline and a darker line of clear glass stands inside the rim. Two rounds of four stills. */
  /** The ring's moons, after the list's (the lead's order of Dec 6, 2026, 2:22 AM MT), by eye and by cut on iPad 01's 11 PM moon at 4 times beside the picture, six rounds of stills: the picture's is a full silver cream crescent, thickest at its back, where ours was slim, thickest low, and peach. The shape is `MOON_SHAPES.ringMedium`; the body takes less of the sun and more of the zenith (`sun` 6.5 to 4, the fill 1.8, 7.5 to 7, 6, `bright` 0.38 to 0.47) and its bright line is cream (`rim` 5 to 7, `tint`, the glass's `rimTint`). MEASURED, numpy and scipy, the largest bright body (r + g + b over 420, opened by 5 px) in a 110 px box: the picture 2313 px, 71 by 85, 29 px across at mid height, mean 203, 183, 173; before 2048 px, 77 by 83, 16 px, 206, 178, 164; now 2591 px, 74 by 84, 22 px, 198, 172, 163. The lead's ruling of 3:00 AM MT (silver, not peach, and the horn tips fine): less of the sun again (`sun` 4 to 2.5, the fill 7, 6 to 10, 5, `bright` 0.47 to 0.56) and finer horns (`MOON_SHAPES.ringMedium.sharp`). Smooth where the picture's is grained, no dark line inside the rim. */
  /** The lead's order of Dec 6, 2026, 4:06 AM MT (the ring moons' horns blunter than the picture's). MEASURED by one tool on the picture and ours (iPad 01 Now, frame 600, front view, numpy and scipy over the PNG: the largest pale body, r + g + b over 420, opened by 3 px, of the 11 PM moon; a circle through its hull; its thickness along the ray from that circle's middle every 10 degrees). The picture is two discs' crescent: outer radius 42.5 px, 30 px thick at its back, falling evenly to points at 118 and 113 degrees from its middle (5 px at 110), its horns' line 33 degrees from upright and 75 px long. Ours at `8bd42ccb` was one width swept along a circle: 20 to 24 px thick from 80 degrees one side to 90 the other, then cut off inside 30 degrees (the blunt horns), 25 degrees from upright, 65 px. So the shape is `MOON_SHAPES.ringMedium.lune`, and the body takes most of its sun evenly (`sunEven`; before, the side turned from the sun stood dark blue, 114, 120, 153 beside 248, 228, 201 across one moon, where the picture's goes 205, 186, 180 to 226, 204, 190), with less of the zenith's blue (the fill 10, 5 to 3.4, 6.8; `sun` 2.5 to 2.2; `bright` 0.56 to 0.5), smaller masses (`mass` 0.28 to 0.26: a line of clear glass inside the rim) and no facet shade. The lead's order of 4:47 AM MT (one head: the horns as begun): the two moons of iPad 01 differ in the picture (the 11 PM moon radius 42.5 px and 33 degrees, the 10 PM moon 38.2 px and 18 degrees) where ours are one shape, so the shape is their mean, and the bright line a little stronger (`rim` 7 to 9, `bright` 0.5 to 0.46). Now, the 11 PM moon: radius 40.3 px, 22 to 23 px of pale body at the back (the clear line inside the rim is not counted), 26 degrees, 73 px, horns at 113 and 113; the 10 PM moon 27 degrees, 73 px; mean 203, 179, 172 beside the picture's 203, 183, 173, the spread of its grey 14.4 beside the picture's 22.6. Not the picture's: smooth where it is grained, no bright line all round (the side from the sun takes the sky's blue), pinker to the eye. Sixteen rounds of one still. */
  /** The lead's rulings of Dec 7, 2026, 4:12 and 4:41 AM MT (the ring's crescent, farthest of the ring's pieces from iPad 01 and iPhone 01: a flat cream sickle where the picture's is a fat crescent with a dark line inside its lit outline). MEASURED across iPad 01's moon at mid height (lum, 1 px steps): the picture 208 207, then 132 112 125, then 183 to 213 for 27 px; the body before 233 229 221 208 then flat 189 to 177. So the body is a row of larger masses near the crescent's middle line (`core`: 24 of them, 0.3 of the half width, 0.14 of it inward) inside two rows of small ones at the outlines (`inset` 0 to 0.86, `mass` 0.26 to 0.12, 44 and 32 to 76 and 50), less dense (`depthAcross` 14 to 2.2): 150 masses, the count the list's moon wears (WebGL2 promises a fragment program 224 uniform vectors; 184 and 236 were tried for a smoother outline and left for that). Now 249 236 234 230 220, then 167 135 124 136, then 181 to 188. Twelve rounds of stills; the shapes are `MOON_SHAPES.ringMedium` and `ringSmall`. */
  pearl: { inset: 0.86, mass: 0.12, outer: 76, inner: 50, core: { count: 24, mass: 0.3, at: -0.14 }, depthAcross: 2.2, bright: 0.46, cover: 0.9, sun: 2.2, fill: [3.4, 6.8, 0], blur: 0.4, rim: 9, rimThin: 0.6, facet: 0, sunEven: 0.6, tint: [1, 0.86, 0.66] as const },
  /** The ring's moon at the small scale (the lead's word of Dec 7, 2026, 4:41 AM MT: on iPhone a darker silver is nearer than the peach). MEASURED, a 9 px square on the face at the crescent's back: iPhone 01 137, 122, 132; before 201, 176, 172; now 134, 109, 111 (`bright` 0.46 to 0.3, `cover` 0.9 to 0.55, `sun` 2.2 to 1.2, more of the zenith in the fill). Its outline's masses are larger than the medium's (`mass` 0.15, `inset` 0.84): at 0.12 and under they stood as beads on a live page at the low level. The body knows its scale and not its layout, so iPad below the high level wears this look too. */
  silver: { inset: 0.84, mass: 0.15, outer: 76, inner: 50, core: { count: 24, mass: 0.3, at: -0.14 }, depthAcross: 2.2, bright: 0.3, cover: 0.55, sun: 1.2, fill: [6, 3.4, 0], blur: 0.4, rim: 9, rimThin: 0.6, facet: 0, sunEven: 0.6, tint: [1, 0.86, 0.66] as const },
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
/** Dec 9, 2026, 3:39 AM MT (the lead's ruling of 3:05 AM MT, 2): the list's cloud asks no grown ring. A copy carries the body's own edge cover (src/world/glass/dress.ts, `edgeRingPx`), so where that fades the edge the ring lays nothing. MEASURED on these lines: with 0 and with 1 the whole frame is equal by pixels on Desktop's Search at frame 240 and on Now at frame 600 (two builds, numpy over the PNG); the draws of a list cloud in the glass pass are 7 with 1 and 1 with 0 (a counting card under the glass's own dress, I12 and I17). */
export const EDGE_RING_PX: { moon: number; listCloud: number } = { moon: 0, listCloud: 0 };
export const CLEAR = { blur: 0.3, rim: 8, rimThin: 1.2 } as const;
/** The pale body a clear small solid carries, so it reads as bright glass on the dark of the frame as the cut-free pictures do (MEASURED on a lab still, Dec 5, 2026: with no body the light glass reads near black on the dusk sky). A starting number. */
export const FROST = { massTimes: 3, depthAcross: 1.2, bright: 0.68, cover: 0.8, sun: 3, fill: SILVER.thin } as const;
/** The drop's warm inner light (D164, item 3): one soft mass low in the body, where (shares of the span) and its look. */
export const DROP_LIGHT = { at: [0.12, -0.28] as const, massTimes: 0.3, depthAcross: 4, noise: 0, bright: 0.8, cover: 0.5, sun: 12, fill: SILVER.thin, blur: 0.15, rim: 38, rimThin: 1.6 } as const;
/** The pearl body of a moon and a star: one soft white mass through the whole body. Dec 6, 2026, 12:20 AM MT order (the list's stars): MEASURED as `LIST_CLOUD` is, the 11 PM stars (box 2240, 595 to 2300, 665): the picture (103, 113, 131), tree 31 (110, 113, 140), this (102, 107, 136) with `rim` 0.7 to 2 and `SILVER.star` 25, 17 to 24, 20. */
export const PEARL = { massTimes: 1, depthAcross: 4, noise: 0, bright: 0.4, cover: 0.85, sun: 0.4, fill: SILVER.star, facet: 0.6, blur: 0.6, rim: 2, rimThin: 1.5 } as const;
/** How the moon leans and how full it is, by where it is drawn. MEASURED on the pictures, the line from horn to horn against upright: Desktop 01's list 16 degrees, iPad 01's ring 26, iPhone 01's ring 28. `skew` over 1 puts the thickest place below the middle and draws the upper horn longer and thinner (iPad 01); `size` is the moon's share of its span (iPad 01's moon is 92 px tall where a whole span drew 101: MEASURED). */
export const MOON_SHAPES = { /** Fault 82 (Dec 5, 2026, 11:08 PM MT): MEASURED on Desktop 01's hours column, the pale pixels' box of a moon: the picture's 44 by 52 device px, ours 37 by 49 (a thin hoop where the picture's is a full crescent); so fuller (`thick` 0.1 to 0.15) and a little larger (`size` 1.08 to 1.1). Dec 6, 2026, 12:20 AM MT order (thick clear crescents): `thick` 0.15 to 0.17 and the horns a little shorter (`halfDeg` 96 to 90); at 0.19 its pale pixels counted 820 in a 60 px box where the picture's count 663 and this 745. */ /** `flat` 1 (Dec 6, 2026, 1:40 AM MT, the lead's ruling on fault 97, stair-stepped outlines): a round section in place of the moon's own 0.6, so its side turns from the eye more slowly and the glass's edge fade has more of a pixel to work in. MEASURED, same picture and tool, the share of the pixels just outside the outline that stand 6 or more over the ground: the picture 0.61, at 0.6 flat 0.28, at 1 flat 0.31 (not the picture's: the pass has one sample a pixel). The round body's middle also stands darker, nearer the picture's. */ /** Dec 6, 2026, 10:10 AM MT (the lead's 8:35 order, item 3 (d): the list's moons). MEASURED by one cut on the picture and ours (Desktop 01 Now, frame 600, front view `/`, numpy over the PNG, the pixels over their box's median ground by 25; absolute coordinates, the picture needs no shift here): the picture's 10 PM moon stands at x 2248 to 2291, y 454 to 505 (44 by 52, its middle on x 2269.5 as the clouds' are); ours stood at 2237 to 2277, 456 to 507 (41 by 52): 12.5 px to the left, the crescent drawn about its circle's middle and not its own box's. `at` is the list's moon's own place, the box's middle on the column's (0.02, 0 to 0.2, 0.04; the ring's and the title's moons keep `MOON.at`). Its hollow was shallow: from the horns' line to the inner outline at mid height the picture's is 18 px, ours 13, both 20 to 21 px thick there; so the sweep is longer (`halfDeg` 90 to 105) and the whole a little smaller (`size` 1.1 to 1.06). Now 2248 to 2291, 453 to 505 (44 by 53). `behind`, `behindAt`: the moon behind the list's cloud (I09) takes this shape, so its own share and place stand here (its box with the cloud: the picture 2244 to 2295, 384 to 431; before 2242 to 2292, 383 to 431; now 2242 to 2295, 384 to 431); the ring's keeps `MOON.behindShare` and `NIGHT_CLOUD.moonAt`. Eleven rounds of one Desktop still. */ box: { tiltDeg: 16, thick: 0.17, skew: 1, size: 1.06, halfDeg: 105, flat: 1, at: [0.2, 0.04, 0] as const, behind: 0.68, behindAt: [0.31, 0.13, 0.12] as const, /** The moon behind the list's cloud is cut coarser than the moon alone (its steps from horn to horn and its sides round a section: 208 triangles where the moon's own 16 by 16 is 544), so that the cloud before it can be cut finer under METHOD's 1,200 (`LIST_CLOUD_DETAIL.I09`). The lead's trial of Dec 6, 2026, 12:08 PM MT and ruling of 12:17 PM MT: the family's own crescent (`moonMesh`, 13 by 8, 208) was tried in its place and its horns did not hold (a longer sweep than this moon's: the upper horn ran out as a broken thread, the lower as a spike past the cloud); this cut gives the 544's outline at the list's size, and at 4 times only a slightly more broken inner line. The ring's moon behind its cloud keeps 544. */ behindCut: { steps: 12, sides: 8 } }, /** The Moon page's title glyph: a fuller crescent than the list's (MEASURED Dec 5, 2026 on Desktop 08 Moon: 14 px across its middle of 36 high, 0.39; the list's shape drew 9, 0.25). */ title: { tiltDeg: 16, thick: 0.172, skew: 1, size: 1.08, halfDeg: 96 }, /** First look (10:02 PM MT): slimmer (0.2 to 0.17) and a little more leant, by eye on iPad 01 beside the picture; at 0.13 it stood a hollow wire. */ /** Dec 5, 2026, 11:45 PM MT: filled, it stood wider across its middle than the picture's; slimmer by eye at 4 times (0.17 to 0.145). */ /** Dec 6, 2026, 2:55 AM MT, a size from a cut (see `RIM_LIGHT.pearl`): fuller and thickest at its back (`thick` 0.145 to 0.2, `skew` 1.3 to 1.15), more upright (`tiltDeg` 30 to 20), a longer sweep (`halfDeg` 112 to 120), smaller (`size` 0.92 to 0.83), finer horn tips (`sharp`, the moon's own 0.7, here 1.1). */ /** Dec 6, 2026, 4:40 AM MT, the horns from a cut (see `RIM_LIGHT.pearl`): two discs' crescent in place of the swept body (`lune`: the outer disc 0.5 of the span, the inner 0.93 of it standing 0.64 of it toward the horns, as the picture's 42.5, 39.6 and 27.1 px), leant as the picture's 11 PM moon (`tiltDeg` 20 to 33) and its size (`size` 0.83 to 0.87). `thick` is the discs' own half thickness at the back. */ /** 4:50 AM MT: the mean of the picture's two iPad moons (33 and 18 degrees; 42.5 and 38.2 px): `tiltDeg` 33 to 26, `size` 0.87 to 0.82. iPhone 01's moon takes the same two discs at its own lean (28) and size. */ /** The lead's order of Dec 7, 2026, 4:41 AM MT (the ring's crescent thin beside the picture's). MEASURED by one tool on the pictures and ours (a circle through the outer limb and one through the inner, RANSAC 1.5 px, on the outline of the pale body, on iPhone 01 on the bright line's outline; Now, frame 600): iPad 01 outer radius 42.4 px, inner 39.4, the middles 30.4 apart, 33.5 thick at the back; ours 39.8, 35.1, 22.8, 27.5; now 42.3, 38.9, 31.5, 34.9 (`size` 0.82 to 0.87, `inner` 0.465 to 0.489, `offset` 0.32 to 0.394). iPhone 01 38.0, 31.7, 23.8, 30.1; ours 34.2, 31.1, 20.3, 23.4; now 38.3, 31.5, 24.1, 30.9 (`ringSmall`: `size` 0.72 to 0.8, `inner` 0.465 to 0.421). Desktop's list moon stood right beside Desktop 01, so these are the ring's own. `thick` is the discs' half thickness at the back. */ ringMedium: { tiltDeg: 26, thick: 0.2025, size: 0.87, lune: { outer: 0.5, inner: 0.489, offset: 0.394 } }, /** First look (10:05 PM MT): MEASURED soft on iPhone 01 at the 11 PM moon (the bright body's box over three thresholds): the picture's about 48 to 64 px wide and 60 to 68 high, ours 85 and 96; so 0.72 of what it was. */ ringSmall: { tiltDeg: 28, thick: 0.1995, size: 0.8, lune: { outer: 0.5, inner: 0.421, offset: 0.32 } } } as const;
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
  /** Dec 6, 2026, 11:17 AM MT (the lead's ruling of 10:14 AM MT, 6: the body between the lines navy where the picture's is a lighter blue grey glass). MEASURED (same tool; the 10 PM moon, rows 462 to 498, the pixels between each row's first and last bright one whose mean is under 90, median): the picture 29, 43, 68; before 17, 30, 62; now 33, 39, 67. The third glow is that: one weak wide band along the crescent's middle, a drawn light as the two above and on their terms. The glass's `sheen` at 4 was tried first: it gave 3, 2, 4, the wrong colour. */
  /** THE STREAK (RIM_LIGHT.list's note, Dec 8, 2026, 11:53 PM MT): the first glow (a soft light under the upper horn, 0.34 along and 0.7 inward, which stood a pale patch inside the body at 8 times) is two short glints laid on the inner line, so the line has a bright core at its middle. */
  /** Dec 9, 2026, 3:39 AM MT (m14, RIM_LIGHT.list's note): one glint at the middle of the inner line for the two (0.42 along), the horn's soft light nearer the middle and stronger (0.9 to 0.82 along, 0.16 to 0.28), and two faint lights half way in (rim -0.5) that make the second streak. */
  listMoonGlow: [{ along: 0.42, rim: -0.9, amount: 0.45, radius: 0.011, half: 0.03 }, { along: 0.82, rim: 0, amount: 0.28, radius: 0.1, half: 0 }, { along: 0.5, rim: 0, amount: 0.02, radius: 0.12, half: 0.25 }, { along: 0.3, rim: -0.5, amount: 0.11, radius: 0.011, half: 0.1 }, { along: 0.5, rim: -0.5, amount: 0.11, radius: 0.011, half: 0.1 }] as const,
  /** The list's cloud (the lead's ruling of Dec 6, 2026, 10:14 AM MT, 4: the small warm lights low in the cloud, by the same reading as the moon's glows). The picture's list cloud holds small lights low in its glass (Desktop 01 Now, the 8 PM cloud, numpy, the mean of the channels: one about 8 px wide peaking 205 to 209 at 2277, 333 (215, 203, 197), a small one of 208 at 2259, 335, the right rim 224 to 238 at 2292, 332 to 335, and the whole band of rows 333 to 339 at 130 to 200 over a middle of 95 to 125; the 9 PM cloud the same at 2271 to 2273, 423 to 425 and 2256, 425). Ours had none. They are still lights of the gleam's own path (the glass's `inner` lights) in the gleam's own colour (`listMoon.own`), held to the hour with it (./ownlight.ts); they do not move and light nothing but the cloud's own body: drawn lights standing for the light the picture's glass gathers. `at`: from the middle of the cloud's own box, in shares of its width; `radius` and `half` in shares of its width too; `up`: the light's length stands upright (the right rim's). The last is the low band. The cloud's sliding light (MOTION 4.4) is one of the same body's lights, so in the list it takes the same colour and the hour's share. */
  /** Dec 6, 2026, 11:17 AM MT (the lead's order of 10:45 AM MT, 4 b: the picture's lights are points of 2 to 3 px with a soft foot; ours were soft round lights 8 px wide): the two lights are points at the finest radius a light may have (`FINEST_PX`), the larger with a soft foot under it; the right rim's is an upright thread on the rim, strong enough to stand as the picture's cream white right rim (the brightest pixel of each row, rows 322 to 340, x 2284 to 2300, mean and most: the picture 195, 184, 183 and 248, 237, 226; before 165, 161, 168 and 204, 196, 196; now 186, 181, 185 and 234, 229, 227). */
  /** Dec 7, 2026, 11:05 AM MT (the lead's ruling; the fault of the list cloud's white block): the right rim's upright light is OUT. It stood a straight white bar 4 px wide and 10 rows tall at one level (225 to 231) outside the outline's line, cut by the mesh's edge, where the picture's right rim is a curved cream thread round the lobe (Desktop 01 Now, the 8 PM cloud, rows 326 to 339: 118 rising to 237 and falling to 205, its place moving from x 2289 to 2293 and back). MEASURED: Desktop, view=now&kind=cloudy&time=23:00, frame 600, with that light at 0 the only pixels of the still that differ are the bar's (311 in six clouds). Drawn in onto the outline's line at a finer radius and a lower amount it was still a bar (LOOKED AT at 8 times). So the right end is the outline's own line alone, by night and by day. Not the picture's: its cream right rim is not there. */
  /** Dec 7, 2026, 1:14 PM MT (the lead's ruling, 1, on the cell of three at 8 times): the upper left rim's upright light (at -0.3, 0.15) is OUT too, the same wrong as the bar: a light that fell outside the outline's line (Desktop, view=now, frame 600, the 8 PM cloud: a block at x 2253 to 2255, rows 319 to 322, at 169 to 191 beside the line's 137). Drawn in to -0.225 it was the bar again inside the body. MEASURED: with the light at 0 and with its entry out the still is the same to the pixel. Not the picture's: its cream thread on that rim (x 2254 to 2256, rows 317 to 321, 202 to 235) is not there. */
  /** Dec 9, 2026, 3:39 AM MT: the low band wider and stronger (at -0.19 to -0.17, amount 0.22 to 0.6, radius 0.06 to 0.11). MEASURED (Desktop 15 Search, frame 240, numpy over the PNG, the fog cloud's luminance by row): the picture 99 to 108 above and 154 to 166 in its lower third; what stood 100 with one row at 150. */
  /** Dec 9, 2026, 6:55 AM MT (the lead's ruling on the lab's cell G3, sheet S1): the two still pins and the upright light go, and six small still lights stand near the lobes' outer rims and along the low edge (three at the right, upper left and left rims, three low in the body), each a point and not a bar; by night they fall to `night` of themselves. The low band is weaker (amount 0.6 to 0.25) because the six carry the bright of the lower third, and the vapour hides less (CLEAR_CLOUD.list.cover 0.42 to 0.34) so the dark inside reads as glass. The amounts, radii and places are a look of the eye on the cell at 4 times beside Desktop 15 Search and Desktop 01 Now, not a measure's. Six and the one light that slides are seven of the eight the glass takes (tests/small-shapes.test.ts). Not the picture's: its cream threads round each lobe are not there; these are points. */
  listCloudGlow: { lights: [{ at: [0.45, -0.15], amount: 1.8, radius: 0.025, night: 0.3 }, { at: [-0.28, 0.16], amount: 1.8, radius: 0.0175, night: 0.3 }, { at: [-0.45, -0.03], amount: 1.4, radius: 0.02, night: 0.3 }, { at: [0.385, -0.165], amount: 0.9, radius: 0.025, night: 0.3 }, { at: [0.155, -0.135], amount: 1.4, radius: 0.02, night: 0.3 }, { at: [-0.21, -0.155], amount: 1.1, radius: 0.0175, night: 0.3 }, { at: [0, -0.17], amount: 0.25, radius: 0.11, half: 0.33 }] } as const,
  /** The still glint of the ring's moon on iPad (the lead's order, Dec 5, 2026, 11:33 PM MT): a short band on the outer rim line at the crescent's middle (`along`, with `step` the share of the line its way is read over), the side the sun of light() stands on at Now. By eye; it reads as a soft brighter limb, not the picture's small flare. */
  ringMoon: { amount: 5, radius: 0.03, half: 0.2, rim: 0.7, along: 0.5, step: 0.02 },
  /** The bead at the heart of a ring star (the same order): smaller and stronger than the list's. */
  /** Dec 6, 12:20 AM MT order (the bead orange and wide): a light inside a body is the sun's colour, orange at dusk, so the bead is small and faint (10 to 1.2, 0.015 to 0.008) and the white point is the heart's own bright line (`STARS.ring.heart`). */
  ringStar: { amount: 1.2, radius: 0.008, own: [1.3, 1.3, 1.4] as const },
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
/** Dec 6, 2026, 10:36 AM MT (the lead's ruling of 10:14 AM MT, 4: a flat lilac body inside a grey green toothed line where the picture's is clear silver glass with soft lumps and small warm lights low in it). One tool for the picture and ours (Desktop 01 Now, frame 600, view /, numpy over the PNG, the 8 PM cloud, medians): the upper box (x 2256 to 2286, y 318 to 328) and the low box (x 2252 to 2288, y 331 to 338). The picture 92, 100, 117 and 131, 132, 147; before (the head of 10:12) 109, 105, 135 and 100, 93, 120; now 89, 98, 122 and 129, 126, 139. The pale pixels' mean (over the ground by 25): the picture 113, 116, 130; before 115, 115, 130; now 113, 112, 126 (the 9 PM cloud: 114, 116, 130 and 117, 114, 128). What changed: the masses are four smaller ones along the low band and none in the upper hump (`at`, `massTimes` 0.28 to 0.19, `depthAcross` 2.5 to 3.2), so the top is clearer and darker and the band paler, as the picture's; less of the sun's orange and more light (`sun` 2 to 1, `SILVER.listCloud` 125 to 85, `bright` 0.2 to 0.3, `cover` 0.34 to 0.42); silver's green, which is in none of the lights of light() (the note above), is the glass's own colour: `absorb`, what the glass takes of red, green and blue across the cloud's own width (the glass's `absorbPerM`; the red and the blue a little, the green none, as plain glass is faintly green), which took the green from 5 under the red to 9 over it in the upper box (the picture's 8 over). The line: with `rim` at 10 every channel stood at the line's ceiling, a grey green 149, 152, 151 whatever its tint (with `rim` 0 the top line read 73, 71, 102: the line is the glass's own rim, not its grown ring), so it is weaker (`rim` 10 to 4) and the sky's part of it leaves the sky's cyan (MEASURED over the body: 55, 60, 33 after the old tint, so about 0.66, 1, 0.95 before it) for a pale named colour (`far`, the glass's `rimFar`), the sun's part less orange (`tint` 0.95, 0.55 to 0.88, 0.92): the top line now 117, 115, 118 against the picture's 121, 117, 128. Not the picture's: the lumps are not modelled (one even body with a darker top), the line is stepped and wider and the left rim is an orange patch where the picture's rims are cream white on both sides, the lights are softer and larger, the blue stands 5 to 8 off. Seventeen rounds of one still. */
/** Dec 6, 2026, 11:17 AM MT (the lead's order of 10:45 AM MT, 4: the rims cream white on both sides, the three lumps). Same tool, the 8 PM cloud. The rims, the brightest pixel of each row, mean and most: the left (rows 318 to 338, x 2240 to 2258) the picture 186, 180, 185 and 239, 234, 232; before 191, 171, 163 and 237, 213, 192 (orange); now 192, 184, 184 and 246, 241, 235. The sun's part of the line was orange by light()'s own sun, so `tint` now turns the line from red to blue (0.8, 1.1, 1.7) and `far` is named against it (1.44, 0.8, 0.69: the sky's part stands where it stood, the top line 113, 111, 117). The lumps: three masses at the picture's three lumps and two along the low band, smaller (`massTimes` 0.19 to 0.135), so the body is paler in each lump and a little darker between; the upper box 96, 99, 121 (the picture 92, 100, 117), the low box 128, 124, 137 (131, 132, 147). Not the picture's: the lumps are faint shades in one body where the picture's are three rounded forms each with its own pale line. */
/** Dec 6, 2026, 1:05 PM MT (the lead's order of 12:17 PM MT, 3: the list's cloud toward clear glass with a pale line round each form). The list's cloud is this folder's own mesh (`plateMesh`, geometry.ts), not the family's: the family's cloud at 52 device px stands with its left lump 5 px lower than the picture's, a flat foot with square corners and 1 px wider on the right (MEASURED by a cut of the pale pixels, Desktop 01 Now, frame 600, view /, numpy over the PNG, the 8 PM cloud), and its union gives the glass no line round a form. `outline.of`: the picture's forms fitted to that cut, each x, y, rx, ry in shares of the cloud's width about its box's middle, and 1 where it is a round form the glass's line goes round (0: the foot, which only closes the outline): the foot, the shoulder, the left lump, the right lobe, the tall dome. `centre`: where the outline is seen whole from; `steps` round; the rim rolls over `roll` to a flat face `thick` before the outline (shares of the width); `fit`: the radius the glass bends it by. Only the family's cloud's width and top are read, so the list's cloud stands where the family's stood. `forms`: the glass's tube draws its pale line in from the round forms (the family's own way with its cloud), the milk's masses stand in them. MEASURED after (same tool, the upper box, the low box, the pale mean, the pale count, the box): the picture 92, 101, 117; 131, 132, 147; 116, 119, 133; 1,170; x 2244 to 2295, y 311 to 344 (with the drops' tops); the gated head before 96, 99, 121 and 128, 124, 137; now (1:18 PM MT) 91, 96, 123; 138, 131, 140; 120, 119, 133; 1,164; x 2243 to 2295, y 312 to 344. With it: the glass's outer rim down (`rim` 4 to 1: at 4 the outline's pixels were white teeth), the tube's line 1.5 px in from the outline (`forms.rim` 0.03 of the width, `amount` 3.8, `wideShare` 0.07), less blue taken (`absorb` 0.9 to 0.6), every form `outline.grow` larger so the pale pixels' box is the picture's (the dim outer pixel is not pale in the cut), and two more still lights (GLEAM.listCloudGlow: one on the dome's upper left where the picture's line is brightest, one faint upright one in the middle, the picture's pale streak). Not the picture's: the body is flatter than the picture's glass, the dome's second inner line is not there, the left rim is yellower, the low band 7 too red and 7 short of blue. Tried and left (stills j1 to j4): the forms as four or five separate pressed balls, each with its own rim: every ball showed whole, a ball before balls, where the picture has a line only round the outline. */
/** Dec 6, 2026, 3:05 PM MT (the lead's order of 2:40 PM MT, 5, and his ruling of 3:00 PM MT, 1). A trial of the milk alone (a thinner body with more of it covered, each form shaded by itself and palest where thin) made the middle greyer and a blue patch at the right the head lacked (MEASURED, Desktop 01 Now, frame 600, view /, numpy over the PNG, the 8 PM cloud, medians of 10 px boxes left, middle, right: the picture 100, 109, 124; 91, 100, 116; 107, 110, 126; the head 104, 102, 122; 94, 98, 125; 84, 93, 124; the trial 113, 112, 123; 95, 105, 126; 72, 96, 123): the body's numbers stand as they were, since settings of the milk do not reach the picture's clear body. `noise` is out (the glass's `milky` passes none). */
/** Dec 9, 2026, 3:39 AM MT (the list cloud's stepped grey frame). MEASURED (Desktop 15 Search, frame 240, numpy over the PNG, luminance across the upper left outline from outside inward): the picture 16, 21, 33, 85, 141; what stood 12, then 97 to 128, 63 to 79, 120 to 138: lines many times white on the outermost pixels, where the edge's fade cannot tame them. So there is no line at the outline (rim 1 to 0) and CLEAR_CLOUD.list's line stands a pixel in and thinner (line 3 to 6.5, band 0.2 to 0, soft 0.07 to 0.05, wide 0.07 to 0.02, join 0.04 to 0.015); the tint is nearer white (0.8, 1.1, 1.7 to 0.95, 1.08, 1.45; the picture's rim, its brightest 8%, is rgb 183, 174, 179); and the outline is grown (grow 0.015 to 0.025) because with no band the clear rim is dark and the lit cloud stood smaller. The grow is from a cut (Dec 9, 2026, 3:53 AM MT; the fog cloud's pixels over 70, the same still and tool): the picture 984; what stood 940; with 0.02 968, with 0.025 988, with 0.035 1,014. Its widest row (the sum of each pixel's share of 110 over the panel's 15): the picture 46.9 px, what stood 46.5, with 0.025 48.0, with 0.035 49.0: the foot is still a pixel wider than the picture's and the body above it less full; the forms themselves are the next cut. steps 80 to 60: geometry.ts, PLATE_RIM_DEG. */
export const LIST_CLOUD = { depthAcross: 3.2, bright: 0.3, cover: 0.42, sun: 1, fill: SILVER.listCloud, blur: 0.3, rim: 0, rimThin: 0.5, tint: [0.95, 1.08, 1.45] as const, far: { rgb: [1.44, 0.8, 0.69] as const, share: 1 }, absorb: [0.45, 0, 0.6] as const, outline: { of: [[0.01, -0.192, 0.365, 0.087, 0], [0.192, -0.058, 0.173, 0.221, 1], [-0.327, -0.087, 0.173, 0.173, 1], [0.356, -0.144, 0.135, 0.135, 1], [-0.077, 0, 0.269, 0.279, 1]] as const, centre: [-0.03, -0.1] as const, steps: 60, roll: 0.17, thick: 0.1, fit: 0.2, grow: 0.025 }, forms: { drawIn: 1, soft: 1.2, least: 0.05, rim: 0.03, rimSoft: 0.1, billow: 0.35, amount: 3.8, wideShare: 0.07, band: 0.15, foot: 0.5, lean: 0, join: 0.02 } } as const;
/** Dec 6, 2026, 3:25 PM MT (the lead's ruling of 3:00 PM MT, 2: the small cloud as clear glass, a dark inside with what is behind it seen through, a bright line at each fold, a little vapour low in the body, no milk at full cover; the leave given there: this folder dresses the ring's cloud itself, as it does the list's, and the mesh stays the family's by import). The ring's cloud keeps the family's dress for its own mesh (its forming, its glint, its masses and its tube's widths) and takes this table over it. `cover`: the most the vapour hides of what is behind (a breath of it); `blur`: the share of what is seen through that is soft light and no image; `rim`, `rimThin`, `tint`, `far`: the outline's bright line, its thinning, its colour and its colour on the side turned from the sun; `line`, `band`: the tube's inner line (the line at each fold) and the share of it the pale band between the two lines keeps; `wide`, `join`: the clear rim's width and the roundness the forms are joined by, times the family's (a wider rim with a tighter join draws the inner line into each fold; MEASURED by eye, iPad and iPhone 01 Now, frame 600, view /, 4x: at 2.2 and 0.4 the forms part into rings, a fault); `stands`: how much of the body stands before what is behind it (the glass's `arrival`'s opacity: under 1 the tube and the sea behind are seen through it; no other path of the solid dress shows what is behind at this size, where the `light` grade reads the sky's soft copy); `absorb`: the colour the body takes from what is seen through it, per span; `bright`, `fill`: the vapour's own light. Not reached (Dec 6, 2026, 3:55 PM MT): the picture's grey body with light and dark places and the lines between the forms inside the body: the solid dress has no term by the face's normal inside the outline, and a shell (trial k6) shows the forms but mirrors the sky pink, has a dark outline and no forming. `list`: the list's cloud in the same dress: these stand over LIST_CLOUD's `cover` and its forms' `amount`, `wideShare`, `band`, `rim` and `join`, which keep the numbers of the head `21add134` to go back to. MEASURED (Desktop 01 Now, frame 600, view /, numpy over the PNG, the 8 PM cloud's middle, box 2258,318..2282,334, median): the picture 96,104,121; the head 94,98,124; at `stands` 0.55 and `cover` 0.2: 52,57,80, too dark, so the list's body stands nearly whole. The ring's `stands` (4:10 PM MT): at 0.5 the ring's tube is plainly seen through the cloud where both pictures hide it behind the body, and the body is darker (iPad 113,91,104; iPhone 106,81,103; the picture 155,136,138 and 146,130,136, medians of one box inside the body); at 0.8 it is faintly seen (117,95,107; 123,90,110). RULED Dec 6, 2026, 4:14 PM MT (the picture wins over the words: the ring's cloud is NOT seen through; a filled body, its middle inside 10 levels a channel of the picture's, the wall half as wide or less with the bright line at the very edge, light and dark by the masses, glints as the list's): the ring has no `stands` now (whole). `cover`, `coverLight`: the vapour's cover on the `full` and on the `light` grade (iPhone's ring, where what is seen through is the sky's soft copy, pink at dusk); `absorbLight`: the same for `absorb`; `shrink`: the masses' radii times this, so each stands apart as a pale mass with a darker crease between (the tube's inner line is held where it was: its `radiusTimes` over `shrink`); `billow`: each mass's near face lit by its own slope; `shade`: the body's own shade on the side turned from the sun; `glints`: still lights low in the body, as the list's (x, y in shares of the cloud's width about its box's middle). MEASURED at trial k34 (frame 600, view /, numpy over the PNG, median of the box inside the body): iPad 148,130,138 (the picture 155,136,138); iPhone 142,121,136 (the picture 146,130,136). `fillLight`, `sunLight`: as `fill` and `sun` on the `light` grade; they changed the body's colour by under 4 levels (k31, k32) and stand at the `full` grade's numbers. A glint's `night` (the lead's ruling of Dec 8, 2026, 10:47 AM MT): the share of it that stands by night, by NIGHT_LINE's ramp; none: all of it. The two low ones stand at nought by night: A LOOK OF THE EYE, NOT A MEASURE'S (two round lights, level with each other, in a cloud that is dark by night read as a face; MEASURED the same day on the cuts thunder-night and showers-night at the ring's size, the glass steps +39 to +93 of 255 at those two places, fold lines and fine sparkle in a pale body, where ours stepped +76 to +123: so by night our cloud has no light low in its body where the cut has some). The high left one sits on the cut's bright outline (+144, +159; ours +157 to +169) and stays. */
export const CLEAR_CLOUD = { list: { stands: 0.92, cover: 0.34, line: 6.5, band: 0, soft: 0.05, wide: 0.02, join: 0.015 }, ring: { glints: PINS(2, 0.16) as readonly { at: readonly [number, number]; amount: number; radius: number; night?: number; fine?: number }[], shrink: 0.78, cover: 0.52, coverLight: 0.95, bright: 7.6, sun: 0.5, sunLight: 0.5, fill: [0.15, 1.6, 0.1] as const, fillLight: [0.15, 1.6, 0.1] as const, billow: 3, shade: 0.8, thinBright: 0.3, absorb: [0, 0, 0.3] as const, absorbLight: [0.7, 0, 0] as const, reachM: 0.06, blur: 0.1, rim: 30, rimThin: 4, tint: [1.9, 1.35, 1.2] as const, far: { rgb: [1.25, 1.05, 1.02] as const, share: 0.85 }, line: 0.5, band: 0.25, soft: 0.03, wide: 0.7, join: 1 } } as const;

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
/**
 * The ring's sparkle at the small size (iPhone's hours, 32 px; iPad's at `medium` and `low`): the same shape with half
 * the steps along a spindle (its taper is all but straight, power 0.9), the section's six sides kept: the edge's line
 * hangs on the section. Twelve hours of stars were 34,996 triangles on iPhone, over the ring's share at `low` (30,000).
 */
export const RING_STAR_SMALL = { ...STARS.ring, reach: [0.24, 0.13, 0.185, 0.13, 0.24, 0.13, 0.185, 0.13] as const, taper: { ...STARS.ring.taper, steps: 4, tip: 0.35 } } as const;
/** How the ring's sparkle is dressed at the small size: the pixels its outline fades over, its body and line (RING.sparkle's, with what differs), and the light at its heart. */
export const RING_STAR_SMALL_LOOK = { edgePx: 3, sparkle: { rim: 5, bright: 0.62 }, tint: [0.85, 1, 1.2] as const, gleam: { amount: 3, radius: 0.014 } } as const;
/**
 * The cloud with the moon behind (I09): the cloud low and left in front, the crescent high and right behind.
 * `night`: the share of the cloud's sliding light (GLEAM.cloud, MOTION 4.4) that stands by night, by NIGHT_LINE's ramp, on every cloud that holds it (the lead's ruling of
 * Dec 8, 2026, 1:11 PM MT, on the lab sheet of 12:55 PM MT at shares 1, 0.5 and 0.25: whole, the pale patch is the brightest thing in a dark cloud; at a quarter it is all but
 * gone and the cloud a flat shape; nought was refused, the light of MOTION 4.4 still slides). A look of the eye, not a measure's. From the horizon up it is whole.
 */
export const NIGHT_CLOUD = { cloudAt: [-0.1, -0.2, 0.08] as const, moonAt: [0.31, 0.16, 0.12] as const, cloudSpan: 1.09, slide: 0.3, passes: 1, night: 0.5 } as const;

/**
 * Fog (I27): the cloud above, three round-ended bars under it: where each one's middle stands, half its length and its own radius, shares of the span; `slide`: how far a bar slides
 * each way (MOTION 4.4 `bars`: 0.03 m of the metre-wide showcase), each opposite to its neighbour. `cap`: the angles from the axis of the rings on a bar's round end (./geometry.ts:
 * fogBarMesh, the fog's bars and the haze's).
 * BY THE CUT (the lead's ruling of Dec 8, 2026, 11:48 PM MT; MEASURED, numpy on Free fog, 512 px): the cloud 416 by 244 px from (41, 52), its middle (249, 174); the bars 276 by 43
 * from (90, 321), 389 by 50 from (48, 371) and 139 by 37 from (155, 421). The table before was read by eye in shares of the 512 square, where every other cloud's is in spans of
 * the icon's 426 px: on Desktop 15's fog row the picture's cloud is 47 by 28 px and its bars 43 px wide, ours stood 38 by 22 and 35; with this 47 by 27 and 44.
 * `list`: the bars' own light in an icon box, in FROST's place (the picture's bars there are (124, 124, 136); ours stood (210, 198, 204), with this (140, 135, 153)).
 * Not the picture's: flat lilac strips where the cut's are grey glass capsules; one middle bar where the list's picture has two; the cloud is dull with a toothed outline.
 */
/** Dec 9, 2026, 3:39 AM MT (the list's fog). list.cloudAt: the list's cloud alone moves; the ring's keeps cloudAt. MEASURED (Desktop 15 Search, frame 240, numpy over the PNG, the cell's pixels over 70): the picture's cloud x 26 to 71, rows 29 to 56; ours stood x 28 to 74, rows 28 to 53. The list's bars are lit by a row of masses low in each bar (massTimes, low, depthAcross, rim, rimThin; index.ts, fogBarsList) where they wore the frost's even light. MEASURED down a bar: the picture 127, 119, 131, 155; what stood 83, 149, 169, 167, 137; with these 108, 124, 152, 155, 129. */
export const FOG = { cloudSpan: 1.163, cloudAt: [-0.016, 0.192, 0.08] as const, bars: [{ x: -0.066, y: -0.203, half: 0.324, tube: 0.05 }, { x: -0.032, y: -0.329, half: 0.457, tube: 0.059 }, { x: -0.074, y: -0.431, half: 0.163, tube: 0.043 }] as const, tube: 0.05, sides: 8, cap: [0.1, 0.6, 1.1, Math.PI / 2] as const, list: { cloudAt: [-0.058, 0.162, 0.08] as const, bright: 0.36, sun: 1.2, massTimes: 1.5, low: 0.6, depthAcross: 0.7, rim: 30, rimThin: 1.6 }, slide: 0.03 } as const;

/**
 * Cloudy (I05; first made Dec 7, 2026, 8:55 AM MT, the lead's YES of 8:47 AM MT): the family's rain cloud as the whole icon. MEASURED on the approved cuts, alpha 128 and over, one tool for both:
 * Free cloud's body is 426 by 255 px of 512 from (41, 128); Free rain's cloud is 426 by 255 px from (41, 50): the same body, 78 px lower, its middle 2 px left of the box's middle and half a px above it.
 * The family's cloud is one span wide, so `cloud` is 1 time the rain hour's and `cloudUp` 0: the cloud's own middle at the icon's middle (the list's plate, flat at its foot, stands 0.03 of the span above that).
 */
export const CLOUDY = { cloud: 1, cloudUp: 0 } as const;
/**
 * Clouds with small things falling under them (first made Dec 7, 2026, 9:40 AM MT; the stand-in's codes struck one by one): Snow (I20, Free snow), Sleet (I23, Free sleet) and Drizzle (I11, Free drizzle).
 * MEASURED on each approved cut at 512 px with the tool of `CLOUDY` (bodies of alpha 128 and over, their boxes; 1 span = the rain hour's cloud, 426 px), to 0.01 of the span (4 px of the cut):
 * `cloud` the cloud's width in spans and `up` its middle over the icon's; `at` each thing's middle from the icon's middle; `size` its half width. Snow: the cloud 397 by 234 px, its middle 102 px up, three
 * stars 106 to 109 px across. Sleet: 416 by 248 px, 87 px up, three balls 73 px. Drizzle: 427 by 249 px, 74 px up, five beads 46 px.
 * MOTION 4.4 at the small size: `flakes` fall with the sway, `pellets` fall with no bounce, `beads` fall and fade; the lane period doubles with the reduced-motion word (the drops' own formula, ./motion.ts:
 * tearAt, and the kit's fall, FALL_SHARE). Each thing is a lane that comes in at the highest thing's height and falls from there, so once a period the things stand as the cut has them.
 * `flake`: a star of six arms, the crystal glyph's with no twigs (a twig is under a pixel at this size), its arms `FLAKE.tube` of its own span in radius (LOOKED AT on the snow page's list and iPhone ring at
 * 2 and 3 times: at 0.06 the list's arms were grey threads, at 0.08 they read), falling at a steady speed, swaying `FLAKE.sway` of the span each way (the kit's 0.02 m of 0.8) and turning a sixth of a turn
 * as it falls (MOTION 4.4).
 * THE GLASS, as the fog's: in the list the things are a second draw in the frosted glass of thin pieces (`frostWide`; the list's cloud keeps its pale mass inside its inner line, so a thin piece in its
 * dress stayed dark: LOOKED AT); on the ring cloud and things are ONE draw (`withCloud`), the things pale by `RING_JOIN.looks.under` and `RING_JOIN.mass.under` (LOOKED AT: with a share of 1 and no mass
 * the ring's flakes were dark threads, with 3 and the bars' mass white).
 * SLEET'S LANES (the lead's ruling of Dec 7, 2026, 11:03 AM MT): the cut's side balls stand 0.17 and 0.14 of the span from the middle one and a ball is 0.172 across, so they clear in the cut only by
 * the middle ball's lower place and touched as it passed the sides' height (the list's three read as one lump). The sides stand 0.19 from the middle here, not the cut's: no two ever touch.
 * THE DROP KIND AND A KIND A THING (the lead's ruling of Dec 7, 2026, 11:03 AM MT: one trial, I13 and I22). `drop`: a thing is this folder's own tear (`tearMesh`), `tall` of the span, `widest` and `tip`
 * as `TEAR.list.shape` has them, leaned by `lean`; it falls ever faster, as a ball. Where a row names `flake` too, a thing is a flake unless its place carries a third word. MEASURED by the cuts' tool
 * (connected parts of alpha 128 and over; heavy rain's rods by alpha 200 under row 300, where they hang joined to the cloud), places times 1.2 as the rows above: Free heavy-rain, five rods about 30 by
 * 150 px leaned 10.5 degrees, feet to the left; Free rain-snow, drops 60 by 102 px each side of a flake 116 by 131 px.
 * THE ROD KIND AND THE KIT'S PERIOD (the lead's ruling of Dec 7, 2026, 1:00 PM MT: the end of I13's first making, the picture's own body). `rod`: a thing is a capsule, round at both ends and even in
 * width (this folder's `tube` over a 2-point path, `sides` round), `rod` of the span in radius and `tall` long from end to end. MEASURED on Free heavy-rain (numpy over the alpha, each rod's two rim lines
 * followed from row 372; 1 span 426 px): the five 141, 173, 136, 147 and 147 px tall, 30 to 32 px across, hung from the cloud's base. A rod's length is its place's third number, the cut's by lane
 * (the lead's ruling of Dec 7, 2026, 1:29 PM MT, 3). `beat`: the lane's period in beats where it is not the family's (MOTION 4.5, I13: lane period 0.5 beat; 4.4: 16 a lane a loop, the period doubled with the
 * reduced-motion word). One rod a lane shows it: it comes in and falls through its half beat, 0.45 s of a live beat's second where the kit's fall is 0.43 s (MOTION 2.2).
 * ALONG ITS LEAN, AND THE LANES APART (the lead's ruling of Dec 7, 2026, 1:29 PM MT, 2 and 4; MOTION 4.5, I13: slanted as drawn; 4.4: lanes start a seeded fraction apart, held fixed). A leaned drop
 * falls along its own length, not plumb. Heavy rain's five hang at one height in the cut, so by the table's rule (a thing begins as far into its period as it stands under the highest) they fell in
 * step. Its places' heights are therefore NOT the cut's: each is where the lane stands whole at its period's start, so that the five begin 0.25, 0.868, 0.486, 0.1 and 0.722 of a period in (the golden
 * section's steps, 0.618 of a period from lane to lane, typed here and held fixed, not drawn from the page's seed: no two nearer than 0.146 of a period, 4.4 frames at 60 a beat). `x` is where the
 * lane comes in, the cut's. All five come in with their middles at the fourth lane's height, the cut's, so the long second rod stands 0.03 of the span higher in the cloud's foot than the cut's.
 * THE OTHER ROWS' LANES APART (the lead's ruling of Dec 7, 2026, 2:54 PM MT, (b); MOTION 4.4: lanes start a seeded fraction apart, held fixed). Snow's two side flakes, sleet's two side balls,
 * drizzle's two pairs and the mix's two drops stood at one height in their cuts, so by the table's rule they came in and went out together: at the kit's period (settings: TEAR.times) the icon blinked
 * once a beat. Their heights are therefore NOT the cuts' either: each is where the lane stands whole at its period's start, typed here and held fixed, so that the lanes begin about a third of a
 * period apart (snow 0.1, 0.41, 0.7; sleet 0.1, 0.48, 0.81; the mix 0.1, 0.39, 0.7) and drizzle's five a fifth (0.1, 0.3, 0.5, 0.7, 0.9): a thing is coming in or fading over 0.28 of a flake's period and
 * 0.195 of a drop's, so no two of a row are ever small together. `x` is the cut's.
 * SHOWERS (I14, Free sun-shower; first made Dec 7, 2026, 11:41 to 11:59 PM MT, the ninth of the 24 codes; MOTION 4.5, I14, small: drops fall). A row that names `first` has, behind its cloud
 * and as a draw of its own, the first piece of the code named, made `times` the span and set right, up and nearer of its place there (shares of the span), at rest, as far behind this cloud as it stands behind its own (the row's cloud stands at depth 0): the sun of the sun and cloud hour. `x`: the
 * cloud's middle right of the icon's. `rings`, `steps`: a tear's, so the whole icon stays under the small thing's 1,200 triangles (COUNTED: sun 504, cloud 480, three tears 192). On the ring the cloud
 * and the drops are ONE draw as every row's, the sun the other: 2 draws (METHOD part 15, Medium); in the list 3 (the sun, the cloud, the drops), over the table's 1: ICON_BOX_DRAWS.
 * MEASURED on the cut at 512 px (joined areas of alpha 128 and over; 1 span 426 px; from the icon's middle): sun and cloud one body x -0.481 to 0.479, y -0.223 to 0.514, the cloud's foot from -0.46 to
 * about 0.39; the drops 0.101 by 0.183 about (0.118, -0.347), 0.108 by 0.197 about (-0.274, -0.356) and 0.12 by 0.239 about (-0.075, -0.394): here all three are `tall`, the cut's mean. The sun: the
 * cut's body ends 0.479 right and 0.514 up where Free partly-cloudy's ends 0.515 and 0.39 (the sun's rays in both), and the two bodies are 0.969 and 1.019 wide: 0.951 times, 0.01 left, 0.143 up.
 * SHOWERS AT NIGHT (I15, Free showers-night; first made Dec 8, 2026, 12:00 AM MT, the tenth of the 24; MOTION 4.5, I15, small: drops fall): the same row with the moon of the moon and cloud hour first.
 * MEASURED on the cut likewise (alpha over 40, by rows): its cloud 0.845 wide about (-0.065, 0.035); its drops stand where sun-shower's do (the centre one's box the same within 0.01); its moon's upper
 * edge follows Free cloudy-night's 0.036 higher and 0.01 left, at the same size. Its tears have 6 steps for 8: the moon's 564 triangles leave 156 (COUNTED: 564, 480, 144).
 * (Dec 8, 12:35 AM MT: I15's moon is now `SHOWER_MOON`, not the moon and cloud hour's, and its drops' places its own cut's, measured below; the two lines over this one say how it first stood.)
 * THE DROPS' THREE SIZES (the lead's order of Dec 8, 2026, 12:22 AM MT, 3: one size where the cut's middle drop is larger and lower). A tear's third number in `at` is its size in times the row's
 * `drop.tall`, which is the middle drop's. MEASURED on the three cuts with the tool of `CLOUDY` (alpha over 128 under the cloud's foot, by joined regions; 1 span 426 px): Free sun-shower's drops
 * 0.237, 0.195 and 0.181 tall (middle, left, right), 0.118, 0.105 and 0.099 wide; Free showers-night's middle 0.230 tall and 0.115 wide, its left and right 0.092 and 0.096 wide with their feet at
 * -0.406 and -0.390 and their heads in the cloud's rim (their heights by the middle's share of wide to tall: STATED, not measured); Free rain-rainbow's 0.228, 0.174 (its head in the rim) and 0.164.
 */
/**
 * A sun behind a cloud at the cut's own sizes (first made Dec 8, 2026, 1:40 AM MT, the thirteenth and fourteenth of the 24): Mostly cloudy (I04, Free mostly-cloudy; MOTION 4.5: light slides in the cloud) and
 * Mostly sunny (I02, Free mostly-sunny; MOTION 4.5). Both are plate codes of the family, whose pair follows its plate's picture (a sun 0.52 of the hour's behind a whole cloud): the small icon's picture is the
 * cut (the lead's ruling of Dec 8, 2026, 1:28 AM MT), so each is made as the showers are: `first`, the sun of the sun and cloud hour (code, times, then x, y, z from where that hour has it), and the cloudy
 * hour's cloud (`cloud` times the span, `up` and `x` from the icon's middle) with its sliding light. No piece of its own.
 * MEASURED on each cut at 512 px (1 span 426 px, from the icon's middle): the sun's ball by a circle fitted to its bright rim where the cloud does not cross it: mostly-cloudy's about (0.183, 0.057) of
 * radius 0.193, mostly-sunny's about (0.055, 0.010) of radius 0.275; the family's ball of that hour is 0.205 of the span in radius at (0.17, 0.1) (read from its piece, not typed in a test). The clouds by
 * their boxes (alpha 128 and over, the sun's part left out): mostly-cloudy's x -0.505 to 0.467, y -0.376 to 0.202; mostly-sunny's x -0.514 to 0.113, y -0.42 to -0.094.
 * THE TWO STORMS are rows of this table (first made Dec 8, 2026, 3:20 to 3:30 AM MT, the eighteenth and nineteenth of the 24): Thunderstorm with sun (I18, Free thunder-sun) and Thunderstorm at night
 * (I19, Free thunder-night); MOTION 4.5, small, both: bolt glow swells. A row's `bolt` is the thunder hour's own bolt (the family's piece through this folder's call, with its swelling glow): times,
 * x, y of its middle. The cloud's light stands still: the icon's one motion is the bolt's. I19's `first` is this folder's `crescent` (the showers' moon, SHOWER_MOON) at the cut's size and place.
 * TWO DRAWS, list and ring: the cloud, then ONE draw of the bolt with the body behind the cloud (./join.ts; the joined draw comes after the cloud's): the bolt a line of pale glass (`frost`: how wide
 * a piece the pale mass is made for, a share of the span) in the dress of the sun or the moon, with the bolt's own light; `look`: the first piece's look in the joined body where it is not the sun's
 * (ONE_DRAW.amber): the crescent takes MOONRISE's share of the pale mass and none of a colour.
 * LOOKED AT Dec 8, 2026, 3:21 to 3:28 AM MT, Desktop list at 51 px and the iPhone ring at 96 px beside the cuts at 4x and 2.5x, frame 630, three ways: three draws (the bolt in the family's own
 * dress: a pale bolt, the moon clear with a thin line); joined with no pale mass (the bolt a dull grey: not taken); joined with the pale mass (the bolt white as the cut's is bright; these).
 * NOT the picture's: the bolt is a flat white body where the cut's is clear glass with a bright rim, upright where the cut's leans, and smaller than I19's cut's; I19's moon is a pale flat crescent
 * where the cut's is clear glass with a bright rim (joined it wears the pale mass; alone and clear it read thin and dark at the list's size), its lean SHOWER_MOON's 17.7 degrees where this cut's is
 * about 12; the sun and the moon are drawn AFTER the cloud, so nothing of them shows through the cloud's glass where the cut lets the sun's amber through.
 * THE NIGHT'S TWO are rows of this table too. Mostly cloudy night (I10, Free mostly-cloudy-night; first made Dec 8, 2026, 3:53 to 4:05 AM MT, the twenty-third of the 24; MOTION 4.5, small: light
 * slides in the cloud): the moon and cloud hour's own moon (I09's first piece, the list's and the ring's each as that hour has it) at rest behind the cloudy hour's cloud. MEASURED with the storms'
 * tool: the cut's moon's outer limb a circle of 0.212 about (0.280, 0.143), its box x 0.068 to 0.493, y -0.069 to 0.359, its horns' line about 28 degrees off the upright; its cloud x -0.502 to
 * 0.49, y -0.357 to about 0.225. Ours by the meshes' boxes (read in a scratch test, shares of the span): the ring's moon x 0.079 to 0.502, y -0.072 to 0.376; the list's x 0.055 to 0.398, y -0.09
 * to 0.325 (the list's moon is another shape than the ring's, taller than wide, and one row holds one size: it stands about 0.05 left of the cut's); the cloud x -0.515 to 0.495 on the list, -0.501
 * to 0.489 on the ring. `list` (Dec 8, 2026, 5:23 AM MT): the list's moon's own times, x and y, so its box's right, top and foot are the cut's (by the same scratch read at 51 px: x 0.139 to
 * 0.493, y -0.070 to 0.359; the list's shape is narrower than the cut's, so its left stands 0.07 inside); the lower horn shows beside the cloud now, dark as the rest. The showers' moon (`crescent`) was tried first at the cut's circle: on the ring it wears the list's clear glass and stood darker than the ring's own moons: not taken.
 * LOOKED AT on the full moon's night (`view=now&kind=full_moon&time=23:00`, frame 630, every I39 drawn as the code; Desktop list 51 px, the iPhone ring's middle hour 112 px, beside the cut).
 * NOT the picture's: at that hour the moon is dark glass with a thin line (a moon's own light is shown by the hour's share, ./ownlight.ts; I06 itself draws so on that page) where the cut's is
 * clear glass with a bright warm rim; on the list hardly more than a horn's tip shows over the cloud; the cloud is the matte cloud of the other codes.
 * Mostly clear night (I08, Free mostly-clear-night; first made Dec 8, 2026, 3:55 to 4:10 AM MT, the last of the 24; MOTION 4.5, small: gleam crosses; "Moon first, a cloud passing by"): the
 * clear night's own moon (I06's first piece, `live`: its gleam crosses as in its own hour, and the cloud's light stands), turned by the row's sixth number, degrees, about its own middle, behind
 * the cloudy hour's cloud, small and low to the right. MEASURED with the same tool: the cut's crescent's outer limb a circle of 0.437 about (-0.051, -0.003), its box x -0.491 to about 0.17, y
 * -0.439 to 0.441, its horns' line about 2 degrees off the upright (the clear night's own cut: 16; ours 16 on the list and 28 on the ring: so the turn, -20); its cloud x -0.12 to 0.50, y -0.42
 * to -0.07. Ours by the meshes' boxes: the list's moon x -0.507 to 0.243, y -0.483 to 0.526; the ring's x -0.462 to 0.181, y -0.401 to 0.354 (the list's moon is 1.3 times the ring's in its
 * box, as the pictures have the clear night's, and one row holds one size: the list's stands 0.13 taller than the cut's, the ring's 0.12 shorter); the cloud x -0.129 to 0.504, y -0.413 to -0.049
 * on the list. LOOKED AT as I10, two rounds (unturned: the lower horn ran right under the cloud; turned: the cloud sits in the crescent's hollow as on the cut).
 * NOT the picture's: the moon at that hour is dark glass with a thin line and a pale gleam where the cut's is clear glass with a bright warm rim; the cloud is the matte cloud, drawn after the
 * moon, so the horn behind it does not show through as on the cut.
 * MEASURED with the same tool (alpha 128 and over by rows 24 px apart, and circles through the outline by RANSAC at 1.5 px for the moon; 1 span 426 px, from the icon's middle): thunder-sun's cloud
 * x -0.46 to 0.37, top 0.33, foot -0.16; its sun's ball about (0.168, 0.248), radius 0.16; its bolt x -0.176 to 0.05, y -0.16 to -0.514. thunder-night's cloud x -0.458 to 0.30, top about 0.35,
 * foot -0.09; its moon's outer limb a circle of 0.224 about (0.254, 0.289), the inner 0.168 to 0.180 about (0.39, 0.32); its bolt x -0.188 to 0.021 at its widest, down to -0.514.
 */
/**
 * The storms' bolt's look in its one draw with the sun or the moon (I18, I19; Dec 8, 2026, 7:27 AM MT): its share of the draw's frost and none
 * of its colour. At the whole share (`ONE_DRAW.line`) the bolt was a flat white shape where the cut's (Free thunder-sun) is clear glass a little
 * paler than the sky. MEASURED by one tool (numpy; Desktop list, showers at 1 PM, frame 630; the 22 px box under the cloud, pixels over the
 * ground by more than 10, their mean over the ground): the cut at 51 px 52.0; ours 83.0 at 1, 70.6 at 0.3, 59.6 at 0.2, 55.5 at 0.1, 50.4 at
 * 0.05. `box`: the nearest of those. `ring`: by eye, not by the cut: at 0.05 the bolt is lost against the hour ring's tube behind it.
 * The bolt's own glow is held to the hour as the amber glyphs' lights are (GLYPH.hourHeld; the bolt's lights alone: the sun behind holds its own): by night
 * (full moon, 11 PM) it stood as a flat white bolt in a white halo as wide as its box; held, it stays in the bolt. By day nothing changes (the share is 1).
 */
export const STORM_BOLT = { box: [0.05, 0], ring: [0.2, 0] } as const;
export const SUN_BEHIND = {
  I04: { first: ['I03', 0.94, 0.023, -0.037, -0.095], cloud: 0.972, up: -0.087, x: -0.019 },
  I02: { first: ['I03', 1.34, -0.173, -0.124, -0.02], cloud: 0.627, up: -0.258, x: -0.2 },
  I18: { first: ['I03', 0.78, 0.035, 0.17, -0.095], cloud: 0.83, up: 0.085, x: -0.045, bolt: [0.85, -0.063, -0.327], frost: 0.1 },
  I19: { first: ['crescent', 0.827, 0.254, 0.289, -0.1], cloud: 0.758, up: 0.13, x: -0.079, bolt: [0.92, -0.085, -0.312], frost: 0.1, look: [0.3, 0] },
  I10: { first: ['I09', 0.62, 0.11, 0.05, -0.174], cloud: 0.99, up: -0.066, x: -0.006, list: [0.64, 0.196, 0.075] },
  I08: { first: ['I06', 0.96, -0.1, -0.024, -0.1, -20], cloud: 0.62, up: -0.25, x: 0.19, live: true },
} as const;
export const UNDER = {
  I20: { cloud: 0.93, up: 0.24, size: 0.125, at: [[-0.01, -0.39], [-0.32, -0.19], [0.3, -0.29]], flake: true },
  I23: { cloud: 0.98, up: 0.2, size: 0.086, at: [[0.02, -0.41], [-0.17, -0.23], [0.21, -0.28]] },
  I11: { cloud: 1, up: 0.17, size: 0.055, from: 0.39, at: [[-0.04, -0.254], [-0.31, -0.24], [0.22, -0.297], [-0.18, -0.368], [0.09, -0.467]] },
  I13: { cloud: 0.98, up: 0.2, size: 0.035, at: [[-0.286, -0.252, 0.331], [-0.152, -0.453, 0.406], [-0.002, -0.297, 0.319], [0.134, -0.244, 0.345], [0.27, -0.381, 0.345]], drop: { lean: -0.185, rod: 0.035, sides: 6, beat: 0.5 } },
  I22: { cloud: 0.97, up: 0.19, size: 0.14, at: [[-0.28, -0.27, 'drop'], [0.24, -0.3, 'drop'], [-0.02, -0.48]], flake: true, drop: { tall: 0.24, widest: 0.59, tip: 1.3, lean: 0 } },
  I14: { cloud: 0.853, up: 0, x: -0.043, first: ['I03', 0.951, -0.01, 0.143, -0.095], size: 0.056, at: [[-0.075, -0.394], [-0.274, -0.356, 0.82], [0.118, -0.347, 0.76]], drop: { tall: 0.237, widest: 0.53, tip: 1.3, rings: 5, steps: 8, lean: 0 } },
  I15: { cloud: 0.828, up: 0.007, x: -0.062, first: ['crescent', 1, 0.257, 0.23, -0.1], size: 0.056, at: [[-0.078, -0.39], [-0.245, -0.319, 0.76], [0.09, -0.3, 0.79]], drop: { tall: 0.23, widest: 0.53, tip: 1.3, rings: 5, steps: 6, lean: 0 } },
  I16: { cloud: 0.737, up: 0.063, x: -0.133, first: ['bow', 1, 0, 0, -0.1], size: 0.045, at: [[-0.144, -0.276], [-0.295, -0.216, 0.76], [0.022, -0.216, 0.72]], drop: { tall: 0.228, widest: 0.5, tip: 1.3, rings: 5, steps: 8, lean: 0 } },
} as const;
/**
 * The showers' moon (I15; the lead's order of Dec 8, 2026, 12:22 AM MT, 3: a fat grey pearl stood where the cut's crescent is clear). The ring's crescent of two discs (`MOON_SHAPES`, `lune`) with the
 * cut's own two discs, in the list's clear glass with its lit rim (`RIM_LIGHT.list`) at every place, behind the row's cloud (`UNDER.I15.first`: its outer disc's middle).
 * MEASURED on Free showers-night at 512 px with the tool of `MOON_SHAPES.ringMedium` (a circle through the outer limb and one through the inner, RANSAC 1.5 px, on the outline of alpha over 128; 1 span
 * 426 px): the outer limb two circles of 111.4 and 119.6 px about (367.8, 153.4) and (363.0, 163.1), their mean 115.5 px (0.271 span) about (0.257, 0.230) from the icon's middle; the inner 85.2 px
 * about (428.6, 138.0): 0.156 span from the outer's middle, 17.7 degrees over level. `size`: the outer disc's width; `lune`: in shares of that width. `thick` as `MOON_SHAPES.ringSmall`'s.
 */
export const SHOWER_MOON = { tiltDeg: 17.7, thick: 0.1995, size: 0.542, lune: { outer: 0.5, inner: 0.369, offset: 0.288 } } as const;
/**
 * The bow of Rain and rainbow (I16, Free rain-rainbow; first made Dec 8, 2026, 12:08 to 12:17 AM MT, the eleventh of the 24 codes; MOTION 4.5, I16, small: drops fall): the showers' row (UNDER.I16)
 * with this bow first, behind the cloud. A glass has ONE colour and its lights one (the glass's own: one `absorbPerM`, one `inner.own` a dress), so the cut's seven bands are not made: `arcs` thin arcs
 * side by side, one mesh in one gold glass, a bow of three lines.
 * MEASURED on the cut at 512 px (the outer edge of alpha over 128 at every sixth column and eighth row, a circle fitted, the worst point 4.7 px off; 1 span 426 px): the outer edge a circle of 0.372
 * about (0.126, 0.011), the band 0.12 wide, from 8 degrees under the level at the right to where it goes behind the cloud near 122 degrees (here to `to`, behind the cloud).
 * `r`: the outer arc's middle; `tube`: an arc's radius; `across`: what the glass takes of red, green and blue across an arc.
 * LOOKED AT Dec 8, 2026, 12:12 to 12:18 AM MT (Desktop list at 51 px, iPhone ring at 96 px, in the showers page's places by a scratch line: no shipped page shows I16 small at 1 PM), three looks:
 * (1) arcs pressed thinner from the outer to the inner with white lights inside read three cream lines, all alike; (2) a red light of its own along the outer arc alone did not show: the three read
 * gold alike, the glass's lines through its colour; (3) so no light and no pressing, the plain tubes.
 * NOT the picture's: one gold for the cut's red to violet; three lines with sky between them where the cut is one clear band.
 */
export const BOW = { at: [0.126, 0.011], r: 0.352, tube: 0.02, sides: 4, steps: 14, arcs: 3, from: -8, to: 138, across: [0.05, 0.5, 4] } as const;
/**
 * Cold (I32, Free cold; first made Dec 7, 2026, 8:17 to 8:30 PM MT: the first of the 24 codes this folder did not make, the lead's order of 8:08 PM MT, 4; the commonest of them in the shipped sets' hours and days).
 * MOTION 4.5, I32, small: the crystal turns. ONE draw: this folder's crystal glyph beside a thermometer, a clear plate inside a rim (./glyphs.ts: thermoRimMesh, thermoPlateMesh; the glyphs' body inside a rim), its liquid of the glyph's make, blue and low.
 * MEASURED on the cut at 512 px with the tool of `CLOUDY` (bodies of alpha 128 and over; 1 span 426 px; from the icon's middle): the crystal 316 by 338 px, its middle 0.147 left; the thermometer 101 px
 * across at its bulb, 64 at its tube, from 0.413 under the middle to 0.415 over it, its middle 0.38 right; the blue liquid (about 53, 165, 255) a ball 48 px across low in the bulb and a column 17 px wide
 * whose top stands 0.01 under the icon's middle. `crystal.share`: the glyph's crystal (0.96 of its span tall) at the cut's height. `crystal.sides`: its arms' sides, 4 for the glyph's 5, so the whole icon stays under the small thing's 1,200 triangles (METHOD part 15; COUNTED: the crystal 948 at 5 sides and 768 at 4, the rim 192, the plate and the liquid under 220 together). `thermo.steps`, `thermo.rings`: the steps round the bulb and round the tube's top. `rim`: the rim's line, its radius as a share of the span. `liquid`: the blue glass by its depth across (as GLYPH.amberAcross is the
 * amber's); `own`, `ember`: the liquid's standing light, its colour and its look (as GLYPH.amber and GLYPH.ember; held to the hour, GLYPH.hourHeld), smaller than the glyph's so it stays in the thermometer.
 * LOOKED AT at 8x beside the cut on the Desktop list (view=now, kind=cold, 13:00, frame 600), four looks: (1) the glyph's bulb and tube (the family's) read as a white bar at 51 px, and its liquid, set before the
 * glass, stood 2.6 px right of the tube, the box far off the camera's axis; set in the glass it was hidden whole. (2) The plate inside a rim: the liquid stands in the tube, MEASURED 0 px off. (3), (4) the
 * blue: `liquid` [4, 0.95, 0.1] with `own` [0.25, 0.62, 1] at 1.5 was grey blue; [8, 1.6, 0.1] with [0.15, 0.55, 1] at 2 nearer; these the nearest. STILL NOT THE CUT'S: the liquid is paler than the cut's
 * strong blue, the crystal is pale glass where the cut's is clear inside a rim, and the cut's ticks are not made.
 */
export const COLD = { crystal: { share: 0.83, at: [-0.147, 0], sides: 4 }, thermo: { x: 0.38, foot: -0.413, top: 0.415, bulb: 0.118, tube: 0.075, steps: 10, rings: 4, liquidBulb: 0.056, liquidTube: 0.02, level: -0.01 }, rim: 0.022, liquid: [12, 2, 0.05], own: [0.02, 0.4, 1], ember: { amount: 3, radius: 0.12 } } as const;
/**
 * Hot (I31, Free hot; first made Dec 8, 2026, 12:20 AM MT, the twelfth of the 24 codes; MOTION 4.5, I31, small: rays turn). ONE draw: the family's own sun (this folder's call to I01, as Haze's), its
 * rays turning as I01's, and beside it Cold's thermometer (./glyphs.ts: thermoRimMesh, thermoPlateMesh; the liquid of the glyph's make), its liquid standing high. The body is the sun's glass, so the
 * liquid has no colour of its body (the family's fire reads its amber's path within its ball alone; tried Dec 8, 12:23 AM MT: a path ten times as long changed no pixel), so its red is its light alone, a pale red where the cut's is full: named, not the picture's; `own`, `ember`: its standing light, red, and its look (as COLD's).
 * MEASURED on the cut at 512 px with the tool of `CLOUDY` (alpha 128 and over; 1 span 426 px; from the icon's middle): the sun with its rays x -0.514 to 0.336, y -0.401 to 0.448 (the family's I01 at
 * span 1 is 1.005 by 1.064 with its rays: 0.82 times); the thermometer x 0.251 to 0.507 with its glow, y -0.444 to 0.394, its tube 0.127 across and its bulb 0.199; the red liquid (255, 32, 20) a
 * ball 0.094 across low in the bulb and a column 0.021 to 0.028 wide whose top stands 0.129 over the icon's middle.
 */
export const HOT = { sun: 0.82, sunAt: [-0.094, 0.017], thermo: { x: 0.415, foot: -0.444, top: 0.394, bulb: 0.0995, tube: 0.0635, steps: 10, rings: 4, liquidBulb: 0.05, liquidTube: 0.013, level: 0.129 }, rim: COLD.rim, own: [1, 0.12, 0.08], ember: COLD.ember } as const;
/**
 * Freezing rain (I24, Free freezing-rain; first made Dec 7, 2026, 8:33 to 8:37 PM MT, the second of the 24 codes). MOTION 4.5, I24: `icicles`, 5 as drawn; small: one bead runs down the icicles in turn.
 * The rain hour's cloud with five icicles hung from its foot, made as UNDER's rows are (the things one mesh in the frosted glass of thin pieces; ONE draw with the cloud on the ring), but they do not
 * fall: an icicle is this folder's tear turned point down (`shape`: `widest` of its length across near its round head, which stands in the cloud's foot), and the one moving thing is a bead, a ball
 * `bead` of the span in radius, set `before` the icicle: it swells in at an icicle's head, runs to its tip through a beat and fades there (./motion.ts: turnOf, fadeAtFoot), one icicle a beat in
 * turn, one per 2 beats with the reduced-motion word (as hail's balls).
 * MEASURED on the cut at 512 px (rows of alpha 128 and over under the cloud's foot at row 262, each icicle's two rim lines followed down; 1 span 426 px, from the icon's middle): the five stand
 * 0.254 and 0.134 left, 0.005 left, 0.148 and 0.275 right; 32, 30, 40, 35 and 29 px across at the foot; their tips 0.484, 0.362, 0.507, 0.423 and 0.338 under the middle; the cloud 409 px wide, its
 * middle 0.249 over the icon's. `at`: an icicle's x, its head's height and its length.
 * LOOKED AT at 8x beside the cut (Desktop list and iPhone ring, view=now, kind=ice, 13:00, frames 600 and 630), two looks: (1) heads at the middle's height, `tip` 4: on the list a gap of 2 px stood
 * between the cloud's foot and the icicles (the list's cloud is this folder's own and its foot stands higher than the ring's), and an icicle was a head with a hairline under it. (2) Heads 0.04 higher
 * with the tips where the cut has them, `tip` 2, `widest` 0.18: they hang from the foot on both. STILL NOT THE CUT'S: the icicles are frosted white where the cut's are clear ice with a warm rim, and
 * on the list (3 to 5 px across) their edges are uneven at 8x.
 */
export const ICICLES = { cloud: 0.96, up: 0.25, at: [[-0.254, 0.04, 0.524], [-0.134, 0.04, 0.402], [-0.005, 0.04, 0.547], [0.148, 0.04, 0.463], [0.275, 0.04, 0.378]], shape: { widest: 0.18, tip: 2, rings: 5, steps: 6 }, bead: 0.035, before: 0.03 } as const;
/**
 * Haze (I28, Free haze; first made Dec 7, 2026, 9:04 PM MT, the fourth of the 24 codes). MOTION 4.5, I28: `bars`, 2, across the sun; `core`, at half strength behind the bars; small: bars slide.
 * The family's own sun, still, and before it two frosted bars as the fog's (./geometry.ts: fogBarMesh), each sliding opposite to the other (./motion.ts: barSlide). ONE draw.
 * MEASURED on the cut at 512 px (alpha along six spokes between the rays, and by eye over a 64 px grid; 1 span 426 px, from the icon's middle): the ball 111 px in radius about (252, 250), where
 * Free sun's is 128 px: `sun`, the family's sun at 0.87 of the span; the upper bar from x 37 to 475, 64 px thick, its middle at (256, 290); the lower from x 232 to 430, 48 px thick, at (331, 391).
 * `core`: the share of the sun's own fire kept (the kit's half); `before`: how far before the sun's middle the bars stand, a share of the span (the ball's radius and a bar's).
 * LOOKED AT Dec 7, 2026, 9:05 to 9:08 PM MT (Desktop list at 51 px and the iPhone ring at 96 px, `view=now&kind=haze&time=13:00`, frame 630): it reads as a sun behind two bars at both.
 * NOT the picture's: the sun is darker and browner than the cut's bright orange (the kit's half core); the bars are flat pale grey where the cut's are frosted and take the sun's warmth where they
 * cross it; on the ring the bars' ends are six-sided points, as the fog's.
 */
/**
 * The codes whose pieces' depth runs along the line of sight through the icon's middle (./index.ts: sightLean), not along the camera's own axis. FOUND Dec 7, 2026, 9:06 PM MT on the Desktop's
 * list (51 px, the box about 20 degrees right of the camera's axis): the haze's bars, 0.34 of the span before the sun's middle, stood 6.4 px right of their place on the cut (MEASURED at 8 times size, the
 * upper bar's left end). Every other code stands as it stood: its places were fitted with the camera's own axis.
 * Since Dec 8, 2026, 1:39 AM MT the five codes with a thing BEHIND a cloud too (I04, I02; I14, I15, I16): there the list showed 5 amber pixels of Mostly cloudy's sun, the view's angle carrying a sun
 * 0.2 of the span behind its cloud toward the frame's middle, and under it; on the sight line 62, its top 0.235 of the span up against the cut's 0.25 (MEASURED on the Desktop's list, frame 630).
 * Since Dec 8, 2026, 3:30 AM MT the two storms with a body behind the cloud as well (I18, I19): the same making.
 */
export const ON_SIGHT = ['I28', 'I29', 'I39', 'I04', 'I02', 'I14', 'I15', 'I16', 'I18', 'I19', 'I37', 'I38', 'I10', 'I08'] as const;
export const HAZE = { sun: 0.87, sunAt: [-0.01, 0.015], core: 0.5, before: 0.34, bars: [{ x: 0, y: -0.08, half: 0.514, tube: 0.075 }, { x: 0.176, y: -0.317, half: 0.232, tube: 0.056 }] } as const;
/**
 * Full moon (I39, Free full-moon; first made Dec 7, 2026, 10:07 PM MT, the eighth of the 24 codes, the first of the eight plate codes). The FAMILY's own make, by its yes of Dec 7, 2026, 8:19 PM MT
 * (by import, read only: `iconPieces('I39', ...)`, `dressOf`, `moonShare`, `moonGleam`, its `MOON.gleam`): its pearl with the moon's own light within and the gleam crossing it once a loop
 * (MOTION 4.4 `gleam`; 4.5, I39, small: gleam crosses; with the reduced-motion word kept, half as bright: the family's `reducedShare`).
 * THE WALL (the lead's finding of Dec 7, 2026, 10:37 PM MT: no rim, where the cut has a clear rim round the pearl; MEASURED on the cut at 512 px by rings about its middle: the pearl to 0.845 of the
 * disc's radius, a paler wall to 0.92, a bright line to the edge; the disc 0.934 of the span across about `at`). ONE draw (METHOD: a small icon is one draw): a ball of clear glass (`wall`: its
 * radius, of the span; `steps`, `rings`: its cut, round at the ring's size) joined with the family's pearl, which stands `before` it by this share of the span along the sight (ON_SIGHT), since the
 * glass writes its depth and a pearl inside the ball is hidden by the ball's front face (the family's finding, its `MOON_BALL`). The one dress is the family's clear ball's (its bright line at an
 * outline) with the pearl's lights; `look`: the wall's share of the dress's pale mass and of its colour (none: clear glass). `size`: the family's span times this, so its pearl is 0.845 of the wall
 * across (the family's pearl is 0.816 of its span). Weighed against two draws, the family's ball in its own dress and then its pearl (four trial stills, 11:20 to 11:31 PM MT): there the wall is
 * clear and dark, the night seen through it, where the cut's is pale; and it is a draw more for every full moon hour.
 * THE BAND (the lead's ruling of Dec 7, 2026, 11:36 PM MT, on a lab cell of three widths and two gains: at the family's width the band stood as a hard upright seam down the ring's pearl; MOTION 4.4: "a soft
 * band of light"). `bandWide`: the band's radius, times the family's (its `MOON.gleam.width`, which stays as it is). `bandOff`: how far of the way across the pearl the band is carried before the body and
 * past it (./motion.ts: bandAcross; the family's `moonGleam` carries 2.5 of ITS width, 0.4 of the way): at the loop's two ends the wider band must be wholly off the WALL too, whose edge lies 1.18 pearl
 * radii out (one dress's lights light every joined piece), so nothing jumps once a loop (tests/small-codes.test.ts: under 1 of 255 of the band's most at the wall's edge at the first frame and the last).
 * The band is on the body for 51% of the loop, the family's for 56%.
 * NOT the picture's: the wall is lit by the pearl's own wide light as far as that reaches (one dress holds one set of lights), so it is paler toward the upper right and greyer low and left; the
 * pearl is not turned to the eye from where its box stands (the family's `towardEye`: this folder's pose has no such turn), so on the list it stands about a pixel off the wall's middle.
 * `before` 0.3 to 0.17 (the lead's ruling of Dec 8, 2026, 2:10 AM MT, the sunk pearl): at 0.3 the pearl's middle stood outside the wall (whose radius is 0.234 of the span) and a ring of dark dots
 * stood inside the wall where the two meet, jumping from frame to frame on the ring. MEASURED on frames 630 to 637 of the full moon's night (pixels under 80, and pixels that jump by over 40, in the
 * ball; the ring's middle hour on iPhone, the list's 2 AM row on Desktop): 0.3: ring 489 and 31, list 147 and 0; 0.17: ring 2 and 11, list 20 and 0; at 0.1 none, and the pearl's outline is lost.
 */
export const FULL_MOON = { size: 0.969, at: [-0.006, 0.012], wall: 0.468, steps: 28, rings: 10, before: 0.17, look: [0, 0], bandWide: 2, bandOff: 0.48 } as const;
/**
 * The three moons that are a ball (first made: I39 Dec 7, 2026; I37 Half moon and I38 Gibbous Dec 8, 2026, 3:39 AM MT, the twenty-first and twenty-second of the 24; the family's yes of 3:11 AM MT:
 * `iconPieces(code, span, scale, 'one')` gives the clear ball and the pearl as for I39, the pearl a part of a ball turned by the code, the gleam's `at` 0 to 1 across the lit part). A row is
 * FULL_MOON with the cut's own `wall`, `at` and `size` (the wall's radius times the same 2.0705, so the pearl's ball is 0.845 of the wall across as I39's).
 * MEASURED with the tool of SUN_BEHIND's storms (circles through the outline of alpha 128 and over, RANSAC 1.5 px; 1 span 426 px, from the icon's middle): Free half-moon's wall a circle of 0.488
 * about (-0.024, -0.001); Free gibbous-moon's 0.449 about (-0.064, 0.000); Free full-moon's 0.467 about (-0.006, 0.013), which is FULL_MOON's own row by its own earlier measure.
 * `two`: a part moon is TWO draws, list and ring: the wall in the family's clear ball's dress alone, then the pearl in the family's own dress with its lights, turned to the eye about the upright
 * (./index.ts: a piece's `faced`; the family's drawer turns its own pearl so, `towardEye`). LOOKED AT on the full moon's night (`view=now&kind=full_moon&time=23:00`, frame 630, every I39 drawn as the
 * code; Desktop list 51 px at 5x, the iPhone ring's middle hour 112 px at 2.7x, beside the cuts), Dec 8, 2026, 3:43 to 3:49 AM MT, four ways: ONE draw as I39 (the pearl's lights light the wall too,
 * one dress holding one set of lights: the whole ball stood pale and the part read as a full moon with a faint line: not taken); two draws unturned (the ring's read; the list's half read as a fat
 * crescent, its box standing about 20 degrees off the camera's axis); two draws turned to the eye (the half reads as a half and the gibbous as a gibbous at both sizes: these); ONE draw with the
 * pearl a pale mass and the gleam alone (a bright upright band on a dark ball, no white part: not taken).
 * NOT the picture's: the dark part is clear and dark, the night seen through it, with a thin rim, where the cut's holds bright rims and a warm glint; the pearl's outline on the ring shows its
 * facets; no warm light at the right limb. It is a draw more for every hour of a part moon (tests/small-share.test.ts names the two with the rows not held when twelve are alike).
 */
export const BALL_MOONS = { I39: FULL_MOON, I37: { ...FULL_MOON, size: 1.01, at: [-0.024, 0], wall: 0.488, two: true }, I38: { ...FULL_MOON, size: 0.93, at: [-0.064, 0], wall: 0.449, two: true } } as const;
/**
 * Hurricane (I34, Free hurricane; first made Dec 7, 2026, 10:04 PM MT, the seventh of the 24 codes). MOTION 4.4 `spiral`: the spiral turns as one rigid piece, counter-clockwise, half a turn a
 * loop; it has two arms, so half a turn closes the loop; with the reduced-motion word it stops turning. 4.5, I34, small: spiral turns. Two arms, each a tube that winds out from beside the eye
 * and thins to a horn, the second the first turned half round; the eye between them is clear. ONE mesh in frosted glass, ONE draw.
 * FITTED to the cut at 512 px (/tmp/s79/hur4.py: the two arms as discs along their middle lines against the cut's alpha of 128 and over, 3,000 steps of a seeded search, the horn's tip held to the
 * cut's at (-0.27, 0.395); the outline laid over the cut at twice size and LOOKED AT; 1 span 426 px): `at` the middle the arms wind about; `from`, `sweep`: the angle an arm starts at and how far it
 * winds, clockwise, degrees; `r`: its middle line's distance at its start and at its tip, rising as the share of the way to the power `out`; `wide`: its half width at its start, times
 * (1 - u ^ thin[0]) ^ thin[1] along it, and never nearer the middle than `eye`. `flat`: its section pressed toward the camera. `bright`: its frost's own share of light() (FROST.bright otherwise). `cover`: how much of what lies
 * behind it its frost hides; `glass`: the lines of the dress that are its own in place of the clear glass's (CLEAR), none for the hurricane.
 * NOT the picture's: a frosted body where the cut's is clear glass with white cloud inside and bright rims; no ring round the eye; no grooves along the arms.
 */
export const HURRICANE = { at: [-0.007, -0.026], from: 33, sweep: 269, r: [0.17, 0.515], out: 2.5, wide: 0.146, thin: [3.4, 0.9], eye: 0.105, steps: 20, sides: 6, flat: 0.5, bright: 3, cover: FROST.cover, glass: {} } as const;
/**
 * Tropical storm (I35, Free tropical-storm; first made Dec 8, 2026, 3:14 AM MT, the seventeenth of the 24 codes). MOTION 4.5, I35, small: spiral turns ("the same wheel, lighter"): the hurricane's
 * making and motion with the cut's own measures: two arms, each more than half a ring round a wide clear eye, ending in a short blunt horn, so the two close a whole ring with a horn at the upper
 * right and one at the lower left. The same names as `HURRICANE`. ONE mesh in frosted glass, ONE draw.
 * FITTED to the cut at 512 px (the two arms as discs along their middle lines against the cut's alpha of 24 and over at 256 px, 900 steps of a seeded search from measures read off the cut's rows:
 * 0.81 of the two shapes' union shared; the outline laid over the cut and LOOKED AT; 1 span 426 px); `thin` is by eye between the fit's (14, 0.32: horns as blunt as the ring is wide, the cut's
 * glow counted in) and a point.
 * THE LOOK (Dec 8, 2026, 5:05 AM MT; the frost at the hurricane's `bright` 3 and FROST's cover drew a blown white wheel, on the list and on the ring): its frost thin and no brighter than light() (`bright`,
 * `cover`), the body clearer and its line brighter than the clear glass's (`glass`). By eye, the third of four looked at beside the cut on the showers' day at 13:00, the list at 4 times and the ring
 * (bright 1 with cover 0.3: a flat white wheel still; cover 0.08: a flat grey blue wheel with no line; then these; `rimThin` 0.7: a white glow round the ring's).
 * NOT the picture's: a flat pale grey blue body where the cut's is clear glass with bright rims within and a warm light at its right; on the list no bright line at all; the horns are the ring's own
 * ends, where the cut's are two leaves laid on the ring with a notch between.
 */
export const TROPICAL = { at: [0.009, 0.003], from: 248, sweep: 232, r: [0.278, 0.518], out: 7.9, wide: 0.087, thin: [10, 0.6], eye: 0.19, steps: 20, sides: 6, flat: 0.5, bright: 1, cover: 0.08, glass: { blur: 0.12, rim: 30, rimThin: 1.6 } } as const;
/**
 * Smoke (I29, Free smoke; first made Dec 7, 2026, 10:06 PM MT, the sixth of the 24 codes). MOTION 4.4 `strands`: small, a band of light climbs the strands, 2 climbs a loop, 1 with the reduced-motion
 * word; 4.5, I29: `strands`, 3, across the sun. The family's own sun, still, and before it three frosted strands that wave as they rise, pointed at both ends. ONE draw.
 * MEASURED on the cut at 512 px (the strands' paths laid over the cut as a red outline at twice size, /tmp/s79/smoke.py; 1 span 426 px, from the icon's middle): the ball 102 px in radius about
 * (256, 250), where Free sun's is 128 px: `sun` 0.8; each strand: its middle line's x, its foot, its top, its widest radius, and a height where its wave crosses its middle line going right.
 * `wave`, `long`: how far a strand swings to each side and the height of one whole wave; `before`: how far before the sun's middle the strands stand, a share of the span.
 * `bright`: the strands' frost's own share of light() (FROST.bright otherwise; with FROST's own the strands stood grey-brown before the sun, and at 1.5 as dim: two stills, Dec 7, 2026).
 * NOT the picture's: the strands are flat grey-white bodies, darker than the cut's, where the cut's are frosted glass that takes the sun's warmth where they cross it; each wave is a sine where the
 * cut's are freer.
 * MENDED Dec 12, 2026 (the row of the kinds' builder: in the hours list, 30 px, the icon read striped, three upright grey bars with the sun hidden; the lead's look of 4:24 PM MT on a
 * sheet of forms at row size beside the cut: form B, "a rounder sun with rays behind the strands"). CAUSE, STATED from the code: the strands wore the ring's whole pale mass and none of
 * its colour (`ONE_DRAW.line`), so at row size each was an opaque grey bar. `look`: the strands' share of the one draw's pale mass and of its colour, so the sun's amber is seen through
 * them; `sun` 0.8 to 0.88, past the cut's measure, so the ball and its rays stand out round the strands at that size.
 */
export const SMOKE = { sun: 0.88, sunAt: [0, 0.015], before: 0.3, wave: 0.028, long: 0.31, steps: 16, sides: 6, climbs: 2, bright: 3, look: [0.3, 0.2], strands: [[-0.11, -0.5, 0.27, 0.05, 0.075], [0.06, -0.46, 0.51, 0.052, 0.025], [0.21, -0.47, 0.29, 0.048, 0.1]] } as const;
/**
 * Tornado (I33, Free tornado; first made Dec 8, 2026, 2:12 AM MT, the sixteenth of the 24; MOTION 4.5, I33, small: funnel turns). The cloudy hour's cloud at the cut's size and height (`cloud`, `up`,
 * `x`), and under it the funnel and its rings as ONE mesh, pale glass: `funnel`, its middle line from inside the cloud to its tail; `wide`, its radius at its top and at its tail, falling as the square
 * of the way left; `flat`, its section pressed toward the camera; `rings`, each ring seen edge on as a bar: its middle and its half width; `tube`, a ring's radius. A light crosses each ring in turn,
 * `turns` a loop: the funnel's turning. `low`: the height the piece hangs from, so its pale mass in the ring's one draw stands under the cloud (as BLIZZARD.low).
 * MEASURED on the cut at 512 px (alpha 128 and over; 1 span 426 px, from the icon's middle): the cloud's box x -0.371 to 0.364, y 0.15 to 0.516; the funnel 0.41 wide under the cloud, 0.28 at 0,
 * 0.21 at -0.1, 0.155 at -0.2, 0.11 at -0.3, 0.05 at -0.44 with its middle at -0.09 there (the tail swings left); the rings' rows the widest at 0.085 (0.38), -0.04 (0.29), -0.15 (0.232) and -0.254 (0.169).
 */
export const TORNADO = { cloud: 0.72, up: 0.31, x: 0, low: -0.15, behind: -0.08, funnel: [[0, 0.16], [0.01, 0], [0.025, -0.2], [0, -0.35], [-0.085, -0.45], [-0.095, -0.5]], wide: [0.2, 0.01], flat: 0.08, sides: 8, rings: [[0.01, 0.085, 0.19], [0.02, -0.04, 0.145], [0.03, -0.15, 0.116], [0.025, -0.254, 0.085]], tube: 0.017, ringSides: 4, turns: 2 } as const;
/**
 * Northern lights (I36, Free aurora; first made Dec 8, 2026, 2:00 AM MT, the fifteenth of the 24; MOTION 4.5, I36, small: light slides along the curtain). The curtain's panels, each a band pressed
 * flat (`flat`) from its foot to the curtain's `top`, the folds where two cross; ONE mesh, ONE draw, in one green glass (`green`: what the glass takes across a panel). `panels`: a panel's middle at its
 * foot, at the icon's middle height and at the top, and its foot's height; `wide`: its half width at its foot and at its top. A light slides up each panel (`passes` a loop), in `own`, held to the hour
 * (GLYPH.hourHeld).
 * MEASURED on the cut at 512 px (alpha 128 and over; 1 span 426 px, from the icon's middle): its box x -0.509 to 0.514, y -0.484 to 0.486; the top edge at 0.47, from -0.42 to 0.42; the folds at the
 * top at about -0.13 and 0.13, at the foot at about -0.16 and 0.17; the foot waves between -0.39 and -0.48.
 */
export const AURORA = { top: 0.47, end: 0.012, wide: [0.21, 0.175], flat: [0.2, 0.34], sides: 8, passes: 1, green: [9, 0.4, 5], own: [0.25, 1, 0.5], panels: [[-0.335, -0.3, -0.278, -0.46], [0.005, 0, 0, -0.41], [0.34, 0.305, 0.278, -0.45]] } as const;
/**
 * Dust (I30, Free dust; first made Dec 7, 2026, 9:56 PM MT, the fifth of the 24 codes). MOTION 4.4 `grains`: as `ribbons`; 4.5, I30, small: light runs along the ribbons, the wind's passes.
 * Four amber ribbons that lean down to the right; three end in a curl that winds up (./geometry.ts: ribbonPath, the wind's make with a leaning run), the third after a level `lead`, and the
 * `short` one runs into the third. Each is thin at its tail (`thin`) and grows to `tube` over its first `1 / grow` of the way. ONE mesh in amber glass, ONE draw. `amber`: what the glass takes across a
 * ribbon (as GLYPH.amberAcross is the glyphs'; with theirs the ribbons were a dark brown at 51 px). `embers`: two standing lights in the glyphs' amber (GLYPH.ember, GLYPH.amber), [x, y, size], held to
 * the hour with the running lights (GLYPH.hourHeld).
 * MEASURED on the cut at 512 px (the paths laid over the cut as a red outline at twice size, /tmp/s79/dust.py; 1 span 426 px, from the icon's middle): the tails at x -0.49 to -0.47, y 0.27, 0.14,
 * 0.04 and -0.1; the curls about (0.165, 0.265), (0.39, 0.03) and (0.325, -0.265), 0.115 out.
 * NOT the picture's: a flat amber with no bright line along each ribbon's upper side; straight leaning runs where the cut's sag; no grains inside or beside the ribbons (the cut's are under a pixel
 * at 51 px); the third ribbon is two straight runs where the cut's is one S.
 */
export const DUST = {
  tube: 0.045, thin: 0.022, grow: 5, sides: 6, amber: [0.05, 0.8, 3], embers: [[-0.15, 0.1, 0.45], [0.15, -0.1, 0.45]],
  ribbons: [
    { lead: [], tail: [-0.49, 0.27], end: [0.17, 0.185], r0: 0.075, r1: 0.06, up: true },
    { lead: [], tail: [-0.48, 0.14], end: [0.375, -0.045], r0: 0.075, r1: 0.06, up: true },
    { lead: [[-0.47, 0.04]], tail: [-0.25, 0.01], end: [0.29, -0.33], r0: 0.075, r1: 0.06, up: true },
  ],
  short: [[-0.47, -0.1], [-0.2, -0.11], [0.02, -0.24]],
} as const;
/**
 * Blizzard (I21, Free blizzard; first made Dec 7, 2026, 8:40 to 8:52 PM MT, the third of the 24 codes). MOTION 4.5, I21: `ribbons`, 8 passes per loop; small: light runs along the ribbons.
 * A smaller cloud up and to the left, three wind ribbons that lean down to the right from under it and curl (./geometry.ts: ribbonPath, the wind's make with a leaning run), and three flakes, each
 * three thin tubes across one another. The ribbons and the flakes are ONE mesh in the glyphs' pale glass, so the icon is two draws. The flakes rest: the small size has the ribbons' light alone.
 * MEASURED on the cut at 512 px (bodies of alpha 128 and over, and by eye over a 64 px grid; 1 span 426 px, from the icon's middle): the cloud 337 px wide, its middle 0.106 left and 0.236 up; the
 * upper ribbon from (114, 262) down to about (398, 344), curled up round about (412, 296), 50 px out; the middle one from (76, 268) to about (415, 390), curled down, 30 px; the short one from
 * (275, 377) to (325, 405), curled down, 22 px; the flakes 74, 86 and 66 px across at (138, 332), (240, 390) and (328, 290).
 * `tube`, `sides`: a ribbon's radius and its sides (4, and the flakes' tubes 4, so the whole icon stays under the small thing's 1,200 triangles); `flakes`: x, y and reach; `flakeTube`: an arm's radius.
 * `low`: where the ribbons' piece stands under the icon's middle, so on the ring, where the piece joins the cloud's draw, its pale mass (RING_JOIN.mass.ribbons) lies under the cloud and not in it.
 * LOOKED AT Dec 7, 2026, 8:45 to 8:51 PM MT (Desktop list at 51 px and the iPhone ring at 96 px, `view=now&kind=blizzard&time=13:00`, frame 630): it reads as the cloud, the ribbons and the flakes.
 * NOT the picture's: the ribbons are even pale lines where the cut's are clear ribbons that taper, bright at the rim; the flakes are plain six-armed stars where the cut's arms carry barbs;
 * the left flake touches the ribbons' tails. On the ring joined with look [1, 0] the ribbons read dark with a warm line; with the icicles' look [3, 0] and a mass of their own they read pale.
 * `mass` (Dec 8, 2026, 5:30 AM MT; the lead's yes of 5:26 AM): on the ring, the radius of that mass in place of RING_JOIN.mass.ribbons (0.33), as the wind and cloud's row has it: with 0.33 the mass
 * stood in the cloud, which drew blown white. LOOKED AT beside the cut on the iPhone ring (the showers' day, 13:00, frame 630, 96 px): 0.33: the cloud flat white; 0.25: the cloud pale with its own
 * lights, the flakes and ribbons white; 0.2: the cloud a little clearer, but the left and the lowest flake go grey where they leave the mass. 0.25 is taken. NOT the picture's: the cloud is pale
 * still where the cut's is clear glass; the upper ribbon's curl, outside the mass, is grey.
 */
export const BLIZZARD = {
  cloud: 0.79, up: 0.236, x: -0.106, low: -0.22, tube: 0.025, sides: 4, passes: 8, flakeTube: 0.02, mass: 0.25,
  ribbons: [
    { tail: [-0.333, -0.014], end: [0.333, -0.207], r0: 0.117, r1: 0.05, up: true },
    { tail: [-0.423, -0.028], end: [0.373, -0.315], r0: 0.07, r1: 0.03, up: false },
    { tail: [0.045, -0.284], end: [0.162, -0.35], r0: 0.052, r1: 0.02, up: false },
  ],
  flakes: [[-0.277, -0.178, 0.087], [-0.038, -0.315, 0.1], [0.169, -0.08, 0.078]],
} as const;
/**
 * Wind and cloud (I26, Free wind-cloud; first made Dec 8, 2026, 3:34 AM MT, the twentieth of the 24 codes). MOTION 4.5, I26: `ribbons`; small: light runs along the ribbons. The blizzard's making
 * with a row of its own and the same names: a cloud up and to the left, and from under it two ribbons that lean down to the right, the upper curled up at the right, the lower curled down; no flake.
 * `passes` 0: by the wind, as the windy hour's (./motion.ts: ribbonPasses). The ribbons are ONE mesh in the glyphs' pale glass: two draws in the list; on the ring ONE with the cloud.
 * MEASURED on the cut at 512 px (rows of alpha 128 and over, and the paths laid over the cut and LOOKED AT; 1 span 426 px, from the icon's middle): the cloud x -0.514 to 0.26, top 0.404, foot about
 * -0.04; the upper ribbon from about (-0.355, -0.02) to its curl about (0.375, 0.015), 0.105 out, reaching x 0.505; the lower from about (-0.25, -0.063) to its curl about (0.225, -0.272), 0.11 out,
 * reaching y -0.404; a ribbon about 0.05 across near its curl.
 * `mass` (Dec 8, 2026, 5:16 AM MT): on the ring, the radius of the ribbons' own pale mass in the joined draw, in place of RING_JOIN.mass.ribbons (0.33): with that the mass stood in the cloud too, which
 * drew blown white with a glow about it. LOOKED AT beside the cut on the iPhone ring (the showers' day, 13:00, frame 630): 0.33 with the ribbons' share of it at 1 in place of 3: the cloud white still;
 * 0.25: its foot white with a glow at the left; 0.2: the cloud clear with its own lights, as the storm's cloud beside it. The upper ribbon's curl, outside the mass, is grey violet and not white.
 * NOT the picture's: even pale lines where the cut's are clear ribbons that taper to their tails, bright at the rim.
 */
export const WIND_CLOUD = {
  cloud: 0.775, up: 0.164, x: -0.127, low: -0.3, tube: 0.027, sides: 6, passes: 0, flakeTube: 0, mass: 0.2,
  ribbons: [
    { tail: [-0.355, -0.02], end: [0.362, -0.089], r0: 0.105, r1: 0.05, up: true },
    { tail: [-0.25, -0.063], end: [0.251, -0.16], r0: 0.11, r1: 0.05, up: false },
  ],
  flakes: [],
} as const;
/** THE HANG's numbers in the rows over this line (Dec 7, 2026; the lead's rulings of 4:31 and 5:46 PM MT): `FLAKE.from` and `UNDER.I11.from`, where a flake and a bead let go (TEAR.from's doc). Snow's side lanes stand wider than the cut's (-0.25 to -0.32, 0.22 to 0.3) so two flakes never touch, the flake's size the cut's (at -0.3 and 0.28 the list's left and middle flake stood 1 clear px apart as they fell level and read as joined at 1:1; MEASURED at frames 600 and 610 of the snow page's list: 2 clear px now; the lead's ruling of Dec 7, 2026, 8:08 PM MT, 3); its middle flake rests at -0.39 for the cut's -0.38, so no instant shows one whole flake alone. Drizzle's two lower beads stand 0.02 and 0.01 further out (-0.2 to -0.18, 0.08 to 0.09) so two beads never touch. The mix's flake rests at -0.48 for the cut's -0.46: the instants with one whole thing fall from 8 frames of 60 to 4. */
export const FLAKE = { tube: 0.08, sway: 0.02 / 0.8, from: 0.23 } as const;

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
  /** Dec 6, 2026, 7:40 PM MT (the lead's order of 7:32 PM MT: to the picture's size). MEASURED, one cut for both (what differs from the ground by more than 24 of 255): the cut-free picture at 30 CSS px 0.87 by 0.77 of its box, and Desktop 01's own gauge 52 by 46 device px, the same 0.87 by 0.77 (the two pictures agree); ours stood 0.80 by 0.72. So every length of the gauge 1.08 times, and its middle 0.03 lower. */
  /**
   * Dec 6, 2026, 10:40 PM MT (the lead's order of 9:58 PM MT, 7: the picture's gauge is clear glass, ours stood a thick opaque band with its ticks in the hollow).
   * MEASURED on the cut-free picture (512 px, what is not clear): the horseshoe is a BAND of clear glass with a bright line round its edge, outer radius 218 px and
   * inner 131 px about (254, 279), its round ends at -31 and 211 degrees; six ticks stand ON the band from its inner edge outward (radius 141 to 180 px) at 192, 171,
   * 150, 128, 90 and 40 degrees; the hub is a clear disc 48 px in radius about (252, 401), and the needle runs 174 px from it, 33 degrees right of up.
   * So: the band's edge is a thin line (`tube`), the band a clear plate inside it (./glyphs.ts: gaugePlateMesh), the ticks on the plate.
   */
  outer: 0.426, inner: 0.256, tube: 0.018, fromDeg: -31, toDeg: 211, steps: 20, capSteps: 5, sides: 6, at: [0, -0.045] as const,
  /** The ticks on the band: where each stands, from and to as shares of the span, and its thickness. */
  ticksDeg: [192, 171, 150, 128, 90, 40] as const, tickFrom: 0.285, tickTo: 0.35, tickTube: 0.016,
  hub: [0, -0.283] as const, hubR: 0.094, hubSteps: 12, needle: 0.34, needleFoot: 0.036, restDeg: -33,
  /**
   * The needle's one light: a light ALONG the needle (`half` each way from its middle), thin, so the clear band beside it is not lit amber (a round light as wide as the needle is long filled the band tan, MEASURED on the lab grid at dusk).
   * `at`: its middle's place up the needle from the hub, a share of the span. Near the hub, not at the needle's middle: the picture's hub holds a warm core and its needle darkens to the tip.
   */
  ember: { amount: 0.85, radius: 0.06, half: 0.17, at: 0.08 },
  /**
   * Dec 7, 2026, 12:15 AM MT (the lead's eye of Dec 6, 11:15 PM MT on Desktop Now beside approved Desktop 01: our edge lines whiter, our needle amber where the picture's is orange-red, our hub a pale ring).
   * MEASURED in place, one cut for the picture, the tree and this (box 2106,912 to 2186,992; a line is what is not warm and 35 of 255 over the ground; the needle its 8 reddest pixels):
   * lines: picture 154,139,151; before 195,180,187; now 169,152,161. Needle: picture 196,104,58; before 211,160,106; now 213,115,72.
   * `lineLook`: the edge lines' look in the gauge's one draw, this share of the dress's pale mass (ONE_DRAW.line gives a line the whole of it) and none of its colour.
   * `own`: the needle's own light (GLYPH.amber is the other amber bodies'), redder; with it the needle's glass takes more of the green (`amberAcross`, 0.95 to 2.2).
   * `tube` went 0.024 to 0.018 with them: thinner edge lines. The lines' brightest 3% in place stand 2.6 of 255 under the picture's (the glyphs' line, GLYPH.rim).
   */
  lineLook: [0.5, 0] as const, own: [2.4, 0.3, 0.04] as const,
  /** The band's look in the gauge's one draw: this share of the dress's pale mass and none of its colour. Less than the other plates' (GLYPH.plate.look): the band is wide, and at that share it stood a grey fill in its place on Desktop Now where the picture's band is clear. */
  plateLook: [0.07, 0] as const,
  /** MOTION 5: ±2 degrees (start), once per 2 beats. Tuned: the tip must travel the 1.5 CSS px of the glyph rules, so the swing is the larger of the two (logged in the report of Dec 5, 2026). */
  quiverDeg: 2, beatsPerQuiver: 2,
  amberAcross: [0.1, 2.2, 4.0] as const,
} as const;
/** The sunset (`sunset`). MEASURED by eye on Free sunset: a half sun on a bar, seven rays, an arrow over it that points down. */
export const SUNSET = {
  /** Dec 6, 2026, 7:40 PM MT (the same order and cut): the cut-free pictures of `sunset` and `sunrise` at 30 CSS px 0.87 and 0.85 of the box wide, Desktop 01's own sunset 52 by 48 device px, 0.87 by 0.80 (the two pictures agree within a pixel); ours stood 0.80 wide and as tall as the pictures. So the bar, the half sun and the rays' reach 1.08 times across, and no taller. */
  dome: 0.215, baseY: -0.2, bar: 0.43, barTube: 0.028, dashFrom: 0.3, rays: [20, 45, 70, 110, 135, 160] as const, rayFrom: 0.29, rayTo: 0.4, rayTube: 0.024, sides: 6,
  arrowAt: [0, 0.34] as const, arrowLen: 0.24, arrowShaft: 0.028, arrowHead: 0.075, arrowHeadLen: 0.1,
  /** MOTION 5: 1.5 px down and back, once per 4 beats. */
  sinkPx: 1.5, beatsPerSink: 4,
  amberAcross: [0.1, 0.95, 4.0] as const, glow: 1.4,
  /** The half sun's inner light: the family's sun keeps it low in its ball, under the middle, where this dome is cut away; here it stands this share of the radius over the foot, and is this many times as bright. */
  lightLow: -0.35, lightTimes: [2, 2.4, 2.4] as const,
  /** What the dome keeps of the family sun's own colour per channel: less green taken, so the half sun reads amber and not red at 30 px. MEASURED by eye on Desktop 01. */
  absorbTimes: [1, 0.75, 0.9] as const,
} as const;

/** The ring's share of a frame's limits (`config.tiers.budgets.<layout>.<level>`): a fifth of its triangles, 22% of its draw calls (the lead's budget table by owner, Dec 7, 2026). Read by the ring's own test alone. */
export const RING_BUDGET = { triangles: 0.2, calls: 0.22 } as const;
/** The ring's hours at the low level (kit/FAULTS.md 185; the lead's ruling of Dec 7, 2026, 7:59 AM MT), where a rain cloud and its tears are one draw (`RING_JOIN.upTo`). `tear`: a tear's cut there in place of `TEAR.ring.shape`'s 10 rings by 12 steps: 216 triangles to 80 each, 4,896 fewer on twelve hours of rain. A tear is about 12 px wide at iPhone's 1:1, so its outline moves under half a pixel. `cloudDetail`: how fine the hour's cloud is cut there, the family's own argument of `iconPieces` in place of its scale's own (the lead's ruling of 8:08 AM MT): 500 triangles to 320, 2,160 fewer on twelve hours; the outline moves about half a pixel at 93 px. `cloudOf`: the codes it is for, each looked at beside the tree at 4x on iPhone at low: the rain hour, and the sun's cloud (the lead's YES of 8:51 AM MT: 180 fewer an hour, 1,260 on seven hours of partly cloudy). The low level is the live page's alone: no still of capture is drawn by either. */
export const RING_LOW = { tear: { rings: 6, steps: 8 }, cloudDetail: 3, cloudOf: ['I12', 'I03'] as readonly string[] } as const;
/**
 * The ring's cloud and its weather as ONE draw (kit/FAULTS.md 163; the lead's order of Dec 7, 2026, 2:05 AM MT, 3c, and rulings of 3:19 AM MT; ./join.ts): the weather wears the cloud's glass.
 * `upTo`: the highest level a code is joined at, in `order` (`final` is capture's own, over them all); a code not named is two draws at every level. Fog is joined everywhere; THE SUN WITH ITS CLOUD AND RAIN AT `low` ALONE (the lead's rulings of 3:19 and 3:39 AM MT): joined, the cloud's base is white where the tree's is clear glass, and the tree's drop, dark glass with a bright line and two lights, is nearer the pictures than the joined pale tear, so it stands
 * wherever the frame can pay for it. The moon with its cloud (I09) is NOT joined: joined, the moon was a flat ghost. Nor the storm (I17): a joined body's lights light every piece in one colour, so the bolt's light smeared the cloud's foot and the bolt stood peach. Joined, a drop holds one light (with its pale foot a rain cloud's
 * body would hold nine, one over the glass's most).
 * `looks`: each weather piece's share of the cloud's pale mass and of its colour (the glass's `pieceLook`). `mass`: a pale piece's own mass at its place, its radius as a share of the span.
 */
export const RING_JOIN: {
  readonly order: readonly ('low' | 'medium' | 'high' | 'final')[]; readonly upTo: Readonly<Record<string, 'low' | 'medium' | 'high' | 'final'>>;
  readonly looks: Readonly<Record<string, readonly [number, number]>>; readonly mass: Readonly<Record<string, number>>;
  readonly sun: Readonly<Record<'small' | 'medium', { readonly rim: number; readonly rimThin: number; readonly reach: boolean; readonly foot: readonly (readonly [number, number, number])[] }>> & { readonly sunLook: readonly [number, number]; readonly cloudLook: readonly [number, number] };
} = {
  order: ['low', 'medium', 'high', 'final'], upTo: { I27: 'final', I03: 'low', I12: 'low' },
  looks: { drops: [0, 0], bars: [1, 0], under: [3, 0], ribbons: [3, 0] }, mass: { bars: 0.2, under: 0.2, ribbons: 0.33 },
  /** The sun with its cloud (I03): the joined body is the sun's; by size, `rim`, `rimThin`: its bright lines (at the small size the cloud's own, at the larger between the sun's and the cloud's) and `reach`: what is behind is read as far off as the cloud reads it (the cloud's `reachM`), so the small cloud's foot line stands white; `foot`: pale masses low in the small cloud (x, y, radius in its own space, shares of the span), where the cloud's clear base stood grey (the glass draws a body with a fire without a hollow); the sun's share of the pale masses and of the amber, and the cloud's. */
  sun: { small: { rim: 30, rimThin: 4, reach: true, foot: [[-0.2, -0.21, 0.075], [-0.07, -0.21, 0.075], [0.06, -0.21, 0.075], [0.19, -0.21, 0.075]] }, medium: { rim: 12, rimThin: 2, reach: false, foot: [] }, sunLook: [0, 1], cloudLook: [1, 0] },
};
/**
 * THE RING'S SHARE OF THE FRAME (the lead's budget table by owner, Dec 7, 2026, 12:20 AM MT: 20% of a cell's triangles
 * and 22% of its calls; kit/03-METHOD.md, The live picture, the table by size and level). The ring was in three passes
 * with every body at every level: 45 calls on iPhone, half of iPhone `low`'s 90. Here, by layout and level: `own`, the
 * passes the tube, its core and the mark are drawn in; `hours`, the passes the hours' bodies are drawn in; `small`,
 * the hours are drawn by their small recipes (light glass, METHOD part 11's cheaper grade) whatever their width.
 * `final` is capture: the full meshes, as before. A level changes which passes a body is in and which of
 * two recipes it wears; it makes no program (./door.ts makes them all) and, after the door, no buffer (the door walks
 * the frame at rest at every level).
 * WHY THESE, each MEASURED Dec 7, 2026 on Now, frame 600, in capture, against the frame with all three passes:
 * - NO IMAGE IN THE WATER, either layout, every level and capture. Neither approved picture (iPhone 01, iPad 01) has
 *   the ring in its water; ours had it as amber smears under the week's plates (iPad: 43,437 px of 3,983,184 off by
 *   more than 8 of 255, all in the water; iPhone: 9,143 of 3,013,524). METHOD part 16's table gives iPhone's mirror
 *   the large sculpture and its weather alone; for iPad it says the whole scene, and part 11 names the ring with no
 *   image in the water as its fallback: the picture wins on look.
 * - iPhone, out of `glass-back` too: its ring is light glass, and the glass reads the back faces' target on the full
 *   route alone. Not one pixel of the frame differs with the ring out of it.
 * - iPad at `medium` and `low`: the hours by their small recipes (METHOD part 11's cheaper grade; their width there is 49 px, a
 *   pixel over the small things' line), so they are light glass and out of `glass-back`. The tube, its core and the
 *   mark keep the full glass and the back pass. At `medium` the showcase day's ring was 34 calls of its 33 with the
 *   hours as at `high`; so it is 20.
 */
const IN_SCENE = ['glass-back', 'glass'] as const, EYE_ALONE = ['glass'] as const;
/**
 * LAB, NOT IN A TREE (the lead's order of Dec 9, 2026, 12:46 PM MT; kit/DECISIONS.md D399 a: nothing of it enters a tree before Brandon has seen its clip).
 * THE RING DRAWN ROUND ITS CIRCLE: the share `values.drawn` of the ring's tube, 0 nothing and 1 the whole ring, between them one arc from the NOW seat
 * round the way the clock runs. `steps`: the shares it is cut at, of the whole circle (1.5 degrees each; a mesh is made once per step). `grades`: the
 * soft length before the head, `softDeg` of the circle in equal short lengths, hindmost first, each standing at a grade [glass, here] of the forming
 * (./arrival.ts, of ARRIVAL.levels), so the head is vapour and the tube behind it whole glass. `capRings`: the rings of the half ball that closes the
 * head and the NOW end. `lineTaperDeg`, `lineInto`: the lit core and the edge lines narrow to nothing from this length before the whole glass's end to this share of the
 * soft length past it, so they thin as the glass clouds. FIRST CUT (1:04 PM MT): 4 lengths of 3 degrees at 6/8, 4/6, 2/4, 0/2 with the lines ending at the
 * whole glass's end read at 2x as four flat bands and a hard pale capsule; 8 lengths by the lead's ruling of 12:58 PM MT. SECOND CUT: 8 lengths a whole level apart (7/8 down to 0/1) still showed faint bands at 3x; by the lead's ruling
 * of 1:13 PM MT the grades go in halves of a level where the body is most there (next the whole glass) and in wider steps toward the head, where
 * little of it stands: the same 8 lengths, no draw more. THIRD CUT (the lead's ruling of 1:30 PM MT): the milk at HALF (the glass clouds no further than
 * 4 of 8 at the head), so the tip is the kit's form (MOTION 9.1) and not a pale cap; `here` as before.
 */
export const RING_ARC = { steps: 240, /** The parts of a step the head's place is kept to (LAB, row 353, cell C; ./index.ts arcStepOf). */ fine: 16, /** THE END OF A GLASS ROD (LAB; the lead's ruling of Dec 9, 2026, 3:40 PM MT): the tube keeps its full width to its end and ends in a round cap, a half ball of its own radius (half a tube's width long; the ruling's most is 1.5 widths), `capRings` rings in it; the two edge lines run round it and meet; the lit core ends inside it. A tick grows over `waveDeg` behind the tube's end, eased. `lineSteps`: the lines' steps round the circle while the arc is drawn, times the ring's own. */ capRings: 8, waveDeg: 18, /** 1 (LAB, row 353, cell A, Dec 10, 2026; before 12): the ring's own steps, the arc's ends being rows of their own (./index.ts arcAt, `rows`). */ lineSteps: 1, /** No tick stands before the arc is `from` of the turn long (the lead's ruling of Dec 9, 2026, 4:26 PM MT); over the next `catch` of the turn the ticks' front runs from the seat to the tube's end. */ ticks: { from: 0.08, catch: 0.16 }, } as const;
/** WAY B (LAB; the lead's order of Dec 9, 2026, 3:40 PM MT, 3): the vapour a ring's hour forms from, a ball of its own at the hour's seat (./index.ts, puffDress). `radius`: the ball's, in the hour's widths; `steps`, `rings`: its mesh; `cover`: the most it hides of what is behind it; `spread`: how far its outline gathers ahead of its middle; `lumps`: lumps across its radius; `eat`, `lead`, `soft`: the glass's `grain` (how far a lump eats the cover in from the outline, how far it leads the cover's light down, the width of the cover's soft edge). Starting numbers by eye on one sheet; NOT fitted. */
export const RING_FORM = { /** LAB cell 3: the mist comes by growing from the hour's middle, whole at 1 / `grow` of the vapour's share. */ grow: 1, /** It goes between these shares of the hour's glass. */ stay: 0, gone: 0.5, /** Its size as the last of it goes, of its whole size. */ ends: 0.9, /** How far out of the hour's own bodies it stands all round, of the hour's box. */ over: 0.03, /** The least of a mist's normal along the eye's line as it turns to the key or from it (./geometry.ts, mistMesh): the cover stays whole down to `soft` + `eat` of its square. */ least: 0.6, /** The shares of the way across the mist, from its far side to the key's, between which it turns from shade to lit. */ shadeTo: 0.3, litFrom: 0.8, /** Inside the body's own outline the body's own cover takes the mist's place: whole at 1 / `inside` of the glass's share. */ inside: 4, cover: 1, lumps: 5, eat: 0.1, lead: 0.5, soft: 0.2 } as const;
/**
 * THE RING IN A MOVE, UNSTEPPED (fault 417's eighths; the lead's order of Dec 11, 2026, 4:04 PM MT: the iPad ring's eighth steps). The ring's hours, its tube and its core were drawn in a move at
 * whole eighths of the stage's shares, each eighth a dress of its own: MEASURED Dec 11, 2026, 4:25 PM MT, main 0ff4c1a9, the iPad window 1408 by 852, rain, Now to This Week at 120 frames a
 * bar, the tube's px of luma 200 or over in the ring's band: 2,168 at frame 32, then 2,099, 2,078, 1,990, 1,730, 1,391, 1,064 by fours, 744, 361 and 0 at frames 57 to 59: a stair every fourth
 * frame; each thinned hour also laid the scene behind it over the tube, which stood cut into arcs from frame 30 on; and a program was linked at frames 1 and 16 of the move. A FIRST FORM:
 * every hour takes the glass's own forming inside its own outline, by its dresses at rest with the forming named (the lab's way B of Dec 9, 2026, WITHOUT its mist: the mist is a mesh and a
 * program more, linked in the move and in the ways in; it stands for the lab alone, `__labRoad` 'B'), handed the stage's three shares as they are; the stars kept the eighths (the lead's
 * ruling of Dec 9, 6:22 PM MT) until Dec 12, 2026, when they took the same forming (./index.ts: STEPPED_HOUR). The tube and the core wear ONE dress each, at rest and in a move, with the forming named, so no program is added behind the preloader (MEASURED Dec 11, 2026,
 * 5:30 PM MT: 114 at ready on the iPad window, as main; the frame at rest the same bytes as main's), and take the fullest of their hours' shares. `tube`: its vapour is the hours' own (the
 * family's ARRIVAL: fill, sun, no spread, so it thins with theirs to the last frame) at a cover under theirs, so the hours read on it; by eye on one strip of three, NOT fitted (at the
 * glass's own numbers the tube stood a fat white band at frames 24 to 40; at a fill of 3 a dim band darker than the sky, gone eight frames before its hours). The core's lines go with the
 * clear glass (`corePower`: their share is the glass's share to this power, times how much of the ring stands). A page may set `__labRoad` to 'none' for the eighths as they were.
 */
export const RING_SMOOTH = { tube: { cover: 0.3, sun: 0.5, fill: [12, 0.2, 0], spread: 0 }, corePower: 1 } as const;
export const RING_SHARE: Readonly<Record<'ipad' | 'iphone', Readonly<Record<'final' | 'high' | 'medium' | 'low', { readonly own: readonly string[]; readonly hours: readonly string[]; readonly small: boolean }>>>> = {
  ipad: {
    final: { own: IN_SCENE, hours: IN_SCENE, small: false },
    high: { own: IN_SCENE, hours: IN_SCENE, small: false },
    medium: { own: IN_SCENE, hours: EYE_ALONE, small: true },
    low: { own: IN_SCENE, hours: EYE_ALONE, small: true },
  },
  iphone: {
    final: { own: EYE_ALONE, hours: EYE_ALONE, small: false },
    high: { own: EYE_ALONE, hours: EYE_ALONE, small: false },
    medium: { own: EYE_ALONE, hours: EYE_ALONE, small: false },
    low: { own: EYE_ALONE, hours: EYE_ALONE, small: false },
  },
};
/**
 * THE PASSES THE RING'S DOOR ASKS THE GLASS FOR (the lead's ruling of Dec 7, 2026, 11:23 AM MT; kit/03-METHOD.md line 304): every pass a row above names, on either layout at any level, and no other. The
 * ring is in no `mirror` at any level or in capture, so a program of that pass can be drawn by no page: it is not made. MEASURED on the test's card: the door made 80 programs, 21 of them the `mirror`
 * pass's; it makes 59. Both layouts' passes, not the page's own alone: a page changes its layout when its window is widened, and iPad's `glass-back` (3 programs on the card) would then be made in a frame.
 */
export const RING_PASSES = IN_SCENE;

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

/** One night body at the sculpture's size (./night.ts): see NIGHT_BODIES. */
export type NightBody = {
  readonly span: number; readonly middle: readonly [number, number];
  readonly dress: { readonly blur: number; readonly rim: number; readonly rimThin: number; readonly tube?: { readonly inShare: number; readonly amount: number; readonly wideShare: number }; readonly glint?: { readonly gain: number; readonly tight: number }; readonly tint?: readonly [number, number, number]; readonly edgePx?: number; readonly reachM?: number;
    /** The lit rim swollen on the side turned to light()'s sun: the glass's ONE share (GlassDressOptions.rimLit, 0 to 1; the lead's ruling of Dec 6, 2026, 8:55 PM MT and order of 11:02 PM MT). None named: the lines as they were. */
    readonly rimLit?: number;
    /** Frost inside the body: soft masses of vapour lit by light() alone; `at` their middles from the body's own middle and `mass` their soft radius, shares of the span. */
    readonly frost?: { readonly at: readonly (readonly [number, number])[]; readonly mass: number; /** How far the vapour is broken into wisps (0: even) and the wisps' measure, a share of the span. */ readonly noise: number; readonly tile: number; readonly depthAcross: number; readonly bright: number; readonly cover: number; readonly sun: number; readonly fill: readonly [number, number, number] } };
} & ({ readonly form: 'crescent'; readonly shape: MoonShape; readonly cut: { readonly steps: number; readonly sides: number } } | { readonly form: 'ball'; readonly cut: { readonly steps: number; readonly rings: number } } | { readonly form: 'star'; readonly shape: StarShape; /** Each star's size in turn, in the frame's order, times the span (the stage's star boxes are all of one size; the picture's stars are not). */ readonly sizes?: readonly number[] });

/**
 * The night bodies at the sculpture's size (./night.ts; the lead's plan of the seats, D300, Dec 6, 2026, 2:55 PM MT).
 * A row a part of parts/PARTS.json. `form`: this folder's crescent of two discs or its star. `span`: the body's
 * measure as a share of its staged box's height. `middle`: where the body's own middle (a crescent's outer disc's)
 * stands from the box's middle, shares of the span. `shape`: the mesh's shape (./geometry.ts); a crescent's `lune`
 * is its outer disc's radius, its inner disc's and how far their middles stand apart, shares of the span, and
 * `tiltDeg` how far its opening is turned above level to the right. `cut`: the crescent's steps along the body and
 * round its section. `dress`: the glass at the full grade: `blur` 0 is clear; `rim`, `rimThin` the bright line and
 * its thinning; `tube` the inner line of a thick clear rim; `glint` the sun of light() mirrored on the face;
 * `edgePx` the pixels its outline fades over. No body here has a light of its own.
 * THE AMOUNTS ARE FITTED TO A NEW MOON'S FILL (the lead's terms of Dec 6, 2026, 5:20 PM MT): the showcase nights of
 * the clear night have light() at the sky's fill alone, so its crescent's and stars' `rim` 60 and the frost's `bright`
 * (80 and 30) are multipliers of that fill, no light of this folder's. FITTED AGAIN for the northern lights' crescent
 * Dec 6, 2026, 5:34 PM MT, the sky's curtains standing in the tree (lead/tree34 91909e10, the sky's head 610f1144):
 * with them light() is many times the new moon's fill, and `rim` 60 with the inner line's amount 3 drew the whole
 * body white with a glow round it (still nl11, looked at). At `rim` 2.5, the inner line's amount 0.6, no tint and
 * the frost's `bright` 50 the body is clear and takes the curtains' green and purple from what stands behind it.
 * The clear night's are fitted again when a light of its own sky changes.
 *
 * `northern-lights-crescent`. MEASURED Dec 6, 2026, 4:40 PM MT on the approved picture Showcase Northern Lights at
 * full size (2816 px wide), points read off a 100 px grid laid over a crop, a circle fitted by least squares
 * (numpy): the outer outline through 7 points, middle 1438, 711, radius 518 px (the worst point 32 px off: the
 * picture's body is no true disc, soft); the inner outline through 7 points, middle 1586, 540, radius 408 px (worst
 * 8 px); the middles 226 px apart, the opening 49.3 degrees above level to the right; the body's box 912 to 1959 by
 * 226 to 1229 (1047 by 1003 px). The two fitted discs' crescent stands 1.038 of that box's height (the fitted outer
 * disc tops the picture's body by 33 px), so the three are held to the box's height: 518, 408 and 226 px over
 * 1003 * 1.038, and the body is set in the box's middle (the lead's D40: the whole height stands inside the Now box).
 *
 * `clear-night-crescent`. MEASURED Dec 6, 2026, 5:27 PM MT on the approved picture Showcase Clear Night at full
 * size (2816 px wide), by the same tool as the northern lights' (points read off a 100 px grid laid over a crop, a
 * circle fitted by least squares, numpy): the outer outline through 11 points, middle 1505, 715, radius 441 px (the
 * worst point 5 px off); the inner through 10 points, middle 1675, 626, radius 353 px (worst 4 px); the middles
 * 192 px apart, the opening 27.7 degrees above level to the right; the body's box 1069 to 1881 by 270 to 1157
 * (812 by 887 px); the horns' tips at 1580, 290 and 1881, 917, which is 80 degrees and -28.2 degrees about the
 * outer middle, where the two discs cross at 78.6 and -23.2: `trim` 0.989 and 0.961 of the sweep. In shares of the
 * box's height: 0.497, 0.398, 0.216; the outer middle 0.034 right of the box's. A second measure by another tool
 * agrees within 5 px and a degree (numpy and scipy over the PNG: the pixels with r + g + b over 260, the largest
 * body, circles through its outline: 445, 350, 192 px, 26.9 degrees), and the world's builder's (branch
 * `agent/world-moon`, `src/world/sculpture/moon.ts`, read Dec 6, 2026, 4:15 PM MT; nothing of that file is copied)
 * is 436, 350, 207 px and 27.4 degrees.
 *
 * Both crescents (the lead's word of Dec 6, 2026, 5:20 PM MT: the horns thin to a point with a small knob where the
 * pictures' stay thick to a blunt round tip; shape before dress): `horn` is the body's least half thickness and
 * `cap` the share of its way over which each end is rounded off. Read off the pictures at half size, soft: a horn
 * is about 50 px thick just before its tip on Clear Night (of 883: half 0.028) and about 70 px on Northern Lights
 * (of 1003: half 0.035). The northern lights' lower horn ends 3.3 degrees before the discs cross (`trim` 0.974);
 * its upper horn curls in past the fitted disc, which two discs cannot do. The cut is 192 steps so that a cap of
 * 0.03 has six rings.
 *
 * `clear-night-small-stars`: four points (kit/spec/MOTION.md 3.21). MEASURED on the same picture, the same tool (a
 * star's body: the pixels over its ground's median + 110 in a box of 180 px): 94 by 99, 91 by 101, 103 by 116 and
 * 76 by 77 px, in the stage's order; of the crescent's 883 px that is 0.112, 0.114, 0.131 and 0.087 high, and the
 * stage's star box is 0.074 of it (src/scenes/clear_night/settings.ts: 0.08 of the width), so `sizes` 1.51, 1.54,
 * 1.77, 1.18. A star is a little taller than wide (0.9 to 0.99): the level points reach 0.46 to the upright 0.5.
 * Its body covers 0.3 of its box; waist and depth by eye.
 *
 * `partly-cloudy-night-crescent` and its three stars. MEASURED Dec 6, 2026, 5:37 PM MT on the approved picture
 * Showcase Partly Cloudy Night at full size, the same tool (a 100 px grid over a crop, circles by least squares):
 * the outer outline through 15 points clear of the small cloud, middle 1462, 698, radius 507 px (worst 24: the
 * picture's outline is no true circle); the inner through 10 points, middle 1665, 598, radius 404 px (worst 4);
 * 226 px apart, the opening 26.3 degrees up; the box 941 to 1896 by 189 to 1206 (954 by 1016 px); the tips at 83.1
 * and -29.8 degrees about the outer middle (`trim` 0.954, 0.959). Shares of the height: 0.498, 0.397, 0.223; the
 * outer middle 0.043 right of the box's. The stars (the pixels over the ground's median + 110): 98 by 108, 101 by
 * 110 (by the grid) and 95 by 109 px; the stage's star box is 77.4 px there, so `sizes` 1.40, 1.42, 1.41.
 *
 * `full-moon-sphere` and its two stars. MEASURED Dec 6, 2026, 5:38 PM MT on Showcase Full Moon (numpy and scipy
 * over the PNG, the pixels over the ground's median + 60, the largest body): the sphere 814 px wide and 828 high
 * with the glow at its top, its middle 1398.5, 709.5: a ball that fills the lesser side of its box. The moon's
 * surface inside it is frost here, one mass broken by the glass's noise: pale ground and darker places, not the
 * Moon's own seas (no picture of them is drawn). The stars 72 by 87 and 79 by 92 px in the stage's order, the
 * stage's star box 65 px there: `sizes` 1.34, 1.41. The picture's third star (low right, the smallest of the
 * three; MEASURED again Dec 8, 2026, 10:11 PM MT with the same tool, the same threshold: 58 by 78 px, so 1.2)
 * takes the third size when the stage gives it a box (the lead's ruling of Dec 8, 2026, 10:04 PM MT: the picture
 * shows three; until then the size stands unread).
 *
 * `stars-star` and its four stars. MEASURED Dec 6, 2026, 5:38 PM MT on Showcase Clear Night Moon Down, the same
 * tool: the large star's upright points on the core's column from row 292 to 1205 (913 px), its level points from
 * about 945 to 1735 (790 px; the right one runs behind a small star's glow, by eye within 8 px), the core at
 * 1340, 769, the four short points about 278 px from the core (by eye on a picture at 0.4 size, within 8 px). So,
 * shares of the width: the upright reach 0.58 (a pair of facing points is one spindle here, so the picture's 0.60
 * up and 0.57 down are one number), the level 0.5, the short 0.35. The small stars 122 by 148, 183 by 222, 247 by
 * 278 and 231 by 263 px in the stage's order, the stage's star box 119.7 px wide there: `sizes` 1.02, 1.53, 2.06,
 * 1.93; a small star is 1.13 to 1.21 as high as wide. The bright core is the star's own bead with a mass of frost
 * in it, lit by light() alone: no lamp (the bead's light is held, Q45).
 *
 * The frost (the pictures' white wisp and dust): the fill's shares lean on the horizon's light of light() (0.6,
 * 2.2, 0.6) because the zenith's at night is the bluest of the three and the pictures' wisp is white; `bright` 80
 * is the clear night's, fitted as its `rim` 60 is to a new moon's fill (the northern lights': above). Masses under 0.05 of the span in a row read as a string of
 * beads (looked at Dec 6, 2026, 5:28 PM MT): fewer and larger, broken by the glass's noise.
 *
 * Dec 6, 2026, 6:15 PM MT (the lead's eye of 5:58 PM MT on the first two sheets). LOOKED AT on Desktop Now, frame
 * 600, view /, each still beside the one before it:
 * the northern lights' curtains passed through the crescent unbent. The solid's bend was tried first, each alone:
 * `reachM` 0.03, 20 and 150 (2.5 as the glass has it), `floorM` 0.004, `blur` 0.45. None bent the stripes: the
 * curtains are sky, read by direction, so only the face's own lean turns them, and a section pressed to 0.7 of
 * round leans little but at its limbs. So the section is deeper than round, `flat` 1.3 (1.6 read as a chrome
 * tube): the limbs now draw the curtains' colours in and across, and a dark band of the ground stands low in the
 * body. The stripes in the body's middle are still straight. Its line thinner and with less light beside it
 * (`rim` 6, `rimThin` 30, where 2.5 and 10 stood a soft band); its horns thinner at the tip (`horn` 0.02, `cap`
 * 0.015: the two lines still do not close to one at the upper tip).
 * The clear night's and the partly cloudy night's crescents: a white thin rim (`rim` 250, `rimThin` 8, `tint`
 * toward warm white against the fill's blue, the inner line nearer the edge and narrower) where a periwinkle band
 * stood. At `rimThin` 14 and over the line broke into dots along the upper limb, and at `rim` 400 the outline's
 * facets stood as dashes: both seen at 4 times. The full moon's ball `rim` 200, `rimThin` 14; the stars' `rim`
 * 300, `rimThin` 3 (150 and 4 read as dark needles with a hairline; 500 and 2 stood in a wide glow).
 */
export const NIGHT_BODIES: Readonly<Record<string, NightBody>> = {
  'northern-lights-crescent': { form: 'crescent', span: 1, middle: [-0.006, -0.003], shape: { tiltDeg: 49.3, thick: 0.16, flat: 1.3, lune: { outer: 0.497, inner: 0.392, offset: 0.217, trim: [1, 0.974], cap: 0.015, horn: 0.02 } }, cut: { steps: 192, sides: 32 },
    dress: { blur: 0, rim: 6, rimThin: 30, tint: [1, 1, 1], edgePx: 1.5, tube: { inShare: 0.22, amount: 0.6, wideShare: 0.25 }, glint: { gain: 1, tight: 600 },
      frost: { at: [[-0.305, -0.047], [-0.274, -0.104], [-0.238, -0.156], [-0.194, -0.203], [-0.139, -0.237], [-0.084, -0.27], [-0.028, -0.302], [0.029, -0.329], [0.093, -0.342], [0.156, -0.354]], mass: 0.05, noise: 1, tile: 0.45, depthAcross: 1.2, bright: 50, cover: 0.8, sun: 0.5, fill: [0.6, 2.2, 0.6] } } },
  'clear-night-crescent': { form: 'crescent', span: 1, middle: [0.034, 0], shape: { tiltDeg: 27.7, thick: 0.15, flat: 0.7, lune: { outer: 0.497, inner: 0.398, offset: 0.216, trim: [0.989, 0.961], cap: 0.03, horn: 0.028 } }, cut: { steps: 192, sides: 32 },
    dress: { rimLit: 1, blur: 0, rim: 250, rimThin: 8, tint: [2.5, 1.8, 1.1], edgePx: 1.5, tube: { inShare: 0.16, amount: 3, wideShare: 0.12 }, glint: { gain: 1, tight: 600 },
      frost: { at: [[-0.34, 0.08], [-0.335, -0.05], [-0.3, -0.15], [-0.25, -0.25], [-0.19, -0.33], [-0.1, -0.39], [0, -0.42], [0.1, -0.42]], mass: 0.075, noise: 1, tile: 0.55, depthAcross: 0.9, bright: 80, cover: 0.8, sun: 0.5, fill: [0.6, 2.2, 0.6] } } },
  'clear-night-small-stars': { form: 'star', span: 1, middle: [0, 0], sizes: [1.51, 1.54, 1.77, 1.18], shape: { points: 4, long: 0.5, short: 0.46, waist: 0.14, depth: 0.16, reach: [0.5, 0.46] },
    dress: { blur: 0, rim: 60, rimThin: 6, tint: [1.5, 1.5, 1.6], edgePx: 1.5, glint: { gain: 1, tight: 600 },
      frost: { at: [[0, 0]], mass: 0.3, noise: 0, tile: 1, depthAcross: 1.5, bright: 30, cover: 0.25, sun: 0.5, fill: [1.2, 1.6, 0.6] } } },
  'partly-cloudy-night-crescent': { form: 'crescent', span: 1, middle: [0.043, -0.001], shape: { tiltDeg: 26.3, thick: 0.15, flat: 0.7, lune: { outer: 0.498, inner: 0.397, offset: 0.223, trim: [0.954, 0.959], cap: 0.03, horn: 0.028 } }, cut: { steps: 192, sides: 32 },
    dress: { blur: 0, rim: 250, rimThin: 8, tint: [2.5, 2, 1.45], edgePx: 1.5, tube: { inShare: 0.16, amount: 3, wideShare: 0.12 }, glint: { gain: 1, tight: 600 },
      frost: { at: [[-0.33, 0.1], [-0.33, -0.03], [-0.3, -0.15], [-0.05, -0.4], [0.08, -0.42]], mass: 0.075, noise: 1, tile: 0.55, depthAcross: 0.9, bright: 80, cover: 0.8, sun: 0.5, fill: [0.6, 2.2, 0.6] } } },
  'partly-cloudy-night-small-stars': { form: 'star', span: 1, middle: [0, 0], sizes: [1.4, 1.42, 1.41], shape: { points: 4, long: 0.5, short: 0.46, waist: 0.14, depth: 0.16, reach: [0.5, 0.46] },
    dress: { blur: 0, rim: 60, rimThin: 6, tint: [1.5, 1.5, 1.6], edgePx: 1.5, glint: { gain: 1, tight: 600 },
      frost: { at: [[0, 0]], mass: 0.3, noise: 0, tile: 1, depthAcross: 1.5, bright: 30, cover: 0.25, sun: 0.5, fill: [1.2, 1.6, 0.6] } } },
  'full-moon-sphere': { form: 'ball', span: 1, middle: [0, 0], cut: { steps: 96, rings: 48 },
    dress: { blur: 0, rim: 200, rimThin: 14, tint: [2, 1.8, 1.5], edgePx: 1.5, tube: { inShare: 0.08, amount: 3, wideShare: 0.1 }, glint: { gain: 1, tight: 600 },
      frost: { at: [[0.12, -0.27], [-0.12, -0.3], [0.3, -0.08], [0.28, 0.18], [0.08, 0.33], [-0.32, -0.1], [-0.02, -0.08], [-0.3, 0.2], [-0.14, 0.36]], mass: 0.13, noise: 1, tile: 0.3, depthAcross: 2, bright: 80, cover: 0.95, sun: 0.5, fill: [0.6, 2.2, 0.6] } } },
  'full-moon-small-stars': { form: 'star', span: 1, middle: [0, 0], sizes: [1.34, 1.41, 1.2], shape: { points: 4, long: 0.5, short: 0.46, waist: 0.14, depth: 0.16, reach: [0.5, 0.46] },
    dress: { blur: 0, rim: 60, rimThin: 6, tint: [1.5, 1.5, 1.6], edgePx: 1.5, glint: { gain: 1, tight: 600 },
      frost: { at: [[0, 0]], mass: 0.3, noise: 0, tile: 1, depthAcross: 1.5, bright: 30, cover: 0.25, sun: 0.5, fill: [1.2, 1.6, 0.6] } } },
  'stars-star': { form: 'star', span: 1, middle: [0, 0], shape: { points: 8, long: 0.58, short: 0.35, waist: 0.07, depth: 0.1, reach: [0.58, 0.35, 0.5, 0.35], heart: 0.075, taper: { at: 0.12, wide: 0.1, power: 0.7, sides: 16, steps: 24, tip: 0.02 } },
    dress: { blur: 0.6, rim: 300, rimThin: 3, tint: [2, 1.8, 1.5], edgePx: 1.5, glint: { gain: 1, tight: 600 },
      frost: { at: [[0, 0]], mass: 0.05, noise: 0, tile: 1, depthAcross: 2.5, bright: 30, cover: 0.8, sun: 0.5, fill: [0.6, 2.2, 0.6] } } },
  'stars-small-stars': { form: 'star', span: 1, middle: [0, 0], sizes: [1.02, 1.53, 2.06, 1.93], shape: { points: 8, long: 0.58, short: 0.3, waist: 0.07, depth: 0.1, reach: [0.58, 0.3, 0.5, 0.3], heart: 0.08, taper: { at: 0.14, wide: 0.1, power: 0.7, sides: 8, steps: 8 } },
    dress: { blur: 0, rim: 300, rimThin: 3, tint: [2, 1.8, 1.5], edgePx: 1.5, glint: { gain: 1, tight: 600 },
      frost: { at: [[0, 0]], mass: 0.06, noise: 0, tile: 1, depthAcross: 2.5, bright: 30, cover: 0.8, sun: 0.5, fill: [0.6, 2.2, 0.6] } } },
};

/**
 * THE NIGHT BODIES' EVENTS (./night.ts), A FIRST FORM, Dec 12, 2026 (the lead's order of Dec 11, 2026, 1:13 PM MT: missing parts first). Until now the night drawer read no event: the
 * runtime fired `twinkle` and `glint` on the night kinds and the film cued them (`desk:stars`, `closeups:glint`) and nothing was drawn.
 *
 * `twinkle` (MOTION 3.21: "light runs out to the four points of one small star over half a beat and fades over 1 beat"; 3.22, 3.23, 3.24: "`twinkle` on the small stars"): a light of the
 * star's own inside one small star of the part, the star chosen by the event's own start. `peak`: the share of the event at which the light is whole; `amount` the light whole; `radius`: the
 * light's radius as a share of the star's width, from the first at the event's start to the second at its peak (the light runs out); `own`: its colour (the ice crystals' twinkle has one too,
 * ICE.dress.own); `most`: events drawn at once. FIRED BY A CUE of the film (`desk:stars`: "Stars brighten in turn on all three screens") every star of the part lights in turn through the one
 * event, each for `turnShare` × 2 ÷ (n + 1) of it. DECIDED BY THE SMALL THINGS' BUILDER (the cue sheet does not say how many stars).
 *
 * `glint` (MOTION line 285: "a small star of light on a rim or bubble, rising over 0.25 beat and fading over 0.5 beat, less than 1% of the frame"; 3.21: "`glint` on the crescent's rim"; 3.24:
 * "`glint` on the sphere's rim"; the film's `closeups:glint`: "A glint runs the moon's rim"): one small star of the ring's make (Tonight's glint, TONIGHT_GLINT) on the body's rim, its size
 * and light by the event's rise and fall. `span`: the star across, a share of the body's width; `amount`, `radius`: the light at its heart; `nearer`: how far it is drawn toward the eye along
 * the eye's line, in body widths, at the same place and size in the picture, so the body does not cut it. `on`: the parts that catch it and where: `rim` the rim's radius as a share of the
 * width (a crescent's is its outer disc's, read from its shape), `fromDeg` to `toDeg` the stretch of rim a glint may start on (by the event's own start; a ball's from the picture's right,
 * anticlockwise; a crescent's about the middle of its lit limb), `runDeg` how far it runs along the rim through the event. NOT FITTED to a picture: no approved picture shows either event.
 */
export const NIGHT_EVENTS = {
  twinkle: { name: 'twinkle', peak: 1 / 3, amount: 10, radius: [0.05, 0.3] as const, own: [1.3, 1.3, 1.4] as const, most: 2, turnShare: 1 },
  glint: {
    name: 'glint', peak: 1 / 3, span: 0.2, amount: 8, radius: 0.08, nearer: 1, most: 2,
    on: {
      'full-moon-sphere': { rim: 0.5, fromDeg: 30, toDeg: 150, runDeg: 50 },
      'clear-night-crescent': { rim: 0.497, fromDeg: -50, toDeg: 30, runDeg: 25 },
    } as Readonly<Record<string, { readonly rim: number; readonly fromDeg: number; readonly toDeg: number; readonly runDeg: number }>>,
  },
} as const;

/**
 * THE STARS' WAVE (kit/spec/MOTION.md 3.22, `stars`; a first form since Dec 12, 2026, where the large star stood still): the large star's core sends a soft wave of light out along its
 * eight points, `perLoop` times a loop; it runs from the core to the tips over `runBeats`, holds `holdBeats` and fades over the rest of its turn. The four small stars answer, each
 * `answerBeats` after the one before. Only light moves: the glass keeps its form. The light is the glass's inner light (the dress names `inner`), none where the wave is down, so the star
 * is as it was between waves. `radius`: the light's reach as a share of the star's width, core to tips. `amount`: the light's, whole. `answer`: the small stars' share of it.
 * `pulse` (the event, 4 beats, its peak 1 beat in): one stronger wave (`times` the wave's light) on the large star, that every small star answers together.
 * Reduced motion (3.22): one wave a loop at half strength, no `pulse`.
 * DECIDED BY ME (the lead on hold, Dec 12, 2026): the light's amount and reach are a first form's, by eye on Now Desktop; the picture's bright core (a standing light) is a look and is not made here.
 */
export const STAR_WAVE = {
  part: 'stars-star', answers: 'stars-small-stars', perLoop: 2, loopBeats: 8, runBeats: 1.5, holdBeats: 0.5, answerBeats: 0.5,
  radius: [0.04, 0.26] as const, amount: 0.3, answer: 0.6, own: [1.3, 1.3, 1.4] as const,
  pulse: { name: 'pulse', peak: 0.25, times: 1.25 },
  reduced: { perLoop: 1, strength: 0.5 },
} as const;

/**
 * THE SILVER DUST'S DRIFT (kit/spec/MOTION.md 3.21, `clear_night`, the leading motion: "the silver dust inside the crescent drifts along its curve, sinking and turning, single grains
 * winking"; Numbers: "dust 5 to 10 mm/s"; Loop: a stream; Reduced motion: "dust at half speed"; a first form since Dec 12, 2026, where the dust stood still). `grains` small lights
 * inside the crescent's glass (the glass's inner lights, the dress names `inner`) travel down the line of its frost's masses (the body's own `frost.at`, from the upper limb to the
 * foot), a pattern of even spaces carried one space a loop: at the crescent's 0.6 m (MOTION line 91) the line is 0.456 m, a space 57 mm, so 7.1 mm/s live. Each grain's place, size and
 * light is a formula of how far along the line it is, so the stream is whole at the loop's seam: it comes in and goes over `ends` of the line at each end, it swings `across` of the
 * width to either side `turns` times on its way (the turning), and it winks (`wink.times` its light, over `wink.wide` of the line) as it passes each place of `wink.at`.
 * `slip`: a grain runs ahead of and behind its even place by `share` of the line, `waves` times down it, and `shine`: its light falls to `least` of itself and rises again by two
 * slow waves down the line (`waves`, from `at` radians), so at any moment the eight stand unevenly and no two are alike (LOOKED AT Dec 12, 2026, Now Desktop, frame 600: even, alike
 * and at `radius` 0.012 with `amount` 4 they stood as a string of eight white beads).
 * `radius`: a grain's light, a share of the width; `amount`: its light. The frost itself stands as it was (the glass's vapour has no flow): the grains are lights over it, NOT the
 * frost's own grains moving. DECIDED BY ME (the lead on hold, Dec 12, 2026): the count, the size and the light, by eye on Now Desktop; no approved picture shows the dust moving.
 */
export const SILVER_DUST = {
  part: 'clear-night-crescent', grains: 8, radius: 0.005, amount: 1.2, own: [1.3, 1.3, 1.4] as const, across: 0.03, turns: 3, ends: 0.12,
  slip: { share: 0.025, waves: 5 }, shine: { least: 0.3, waves: [5, 7] as const, at: [1.3, 4.1] as const },
  wink: { at: [0.23, 0.47, 0.71] as const, wide: 0.04, times: 4 }, reducedSpeed: 0.5,
} as const;

/**
 * THE SWIRL IN THE NORTHERN LIGHTS' CRESCENT (kit/spec/MOTION.md 3.25, Supporting: "the swirl inside the crescent turns one arm spacing per loop and takes the curtain's colour one beat
 * late"; Loop: "the swirl is a cycle"; 2.4's reduced motion: "vapour and swirls at half speed"; a first form since Dec 12, 2026, where no swirl was made and the body's colour was only what
 * is seen through it). `arms` like arms of soft light in the curtain's green (`own`, the glass's inner lights) stand along the crescent's middle line, from `fromDeg` to `toDeg` round
 * its outer disc's middle about the middle of its lit limb, each a band `half` long (shortened where the body is thinner) and `radius` wide, laid `slantDeg` off the way across the body,
 * so they read as the turns of one twisted band. They travel one arm's space a loop; each arm's place and light is a formula of how far round it is, so the cycle is whole at the loop's
 * seam; an arm comes in and goes over `ends` of the way at each end and is strongest where the body is thickest. `surge`: under the `aurora.surge` event (8 beats) the arms' light rises
 * to `times` its own, beginning `lagBeats` after the curtain's (the colour taken one beat late); none under reduced motion (3.25 strikes the surge there).
 * NOT the picture's: its swirl is fine white, green and violet smoke curling through the whole body; this is one colour, six soft bands. DECIDED BY ME (the lead on hold, Dec 12, 2026):
 * the arms' count, size, slant and light, by eye on Now Desktop.
 */
export const CRESCENT_SWIRL = {
  part: 'northern-lights-crescent', own: [0.2, 1.2, 0.5] as const, arms: 6, fromDeg: -105, toDeg: 105, ends: 0.15, radius: 0.045, half: 0.07, slantDeg: 55, amount: 0.2,
  surge: { name: 'aurora.surge', lagBeats: 1, lengthBeats: 8, peak: 0.5, times: 1.6 }, reducedSpeed: 0.5,
} as const;

/**
 * THE MOON'S GLOW (kit/spec/MOTION.md 2.1's table, "Glow round the disc breathes ±3% (cycle, 1 per loop)"; 3.24, `full_moon`: "a thin glow round the sphere breathes ±3%" and `pulse`, "the glow
 * swells 8% over 2 beats and eases over 2 beats"; 3.23, `partly_cloudy_night`: `pulse`, "the crescent's glow swells 10% over 2 beats and eases over 2 beats as if thinner cloud passed"; a first
 * form since Dec 12, 2026, where neither was made). The glow is the body's own: the bright line at its outline (whose bloom is the glow round it) and the light of its frost, each times one
 * number a draw (the glass's `rimTimes` and `milkLight`; light() alone, no lamp, no shader text). The glass keeps its form. `swell`: the pulse's share at its peak; `peak`: where in the event
 * it stands highest (the event's own instant: 2 beats of 4); `breath`: the cycle's share either side of its middle, once a loop from the part's own seeded start; `reduced`: whether the pulse
 * stays under reduced motion (3.23: no `pulse`; 3.24 does not strike it and it is a slow event, 2.4's M10). The glass's `rimTimes` is never under 1, so the breath runs from the dress's own
 * line up to 2 x `breath` over it: its middle stands `breath` above the line the body had.
 * DECIDED BY ME (the lead on hold, Dec 12, 2026): the frost's light swells with the line (the crescent's "glow ... as if thinner cloud passed" is its whole light); the crescent has no breath
 * (its block names none).
 */
export const MOON_GLOW = {
  name: 'pulse',
  on: {
    'full-moon-sphere': { swell: 0.08, peak: 0.5, breath: 0.03, reduced: true },
    'partly-cloudy-night-crescent': { swell: 0.1, peak: 0.5, breath: 0, reduced: false },
  } as Readonly<Record<string, { readonly swell: number; readonly peak: number; readonly breath: number; readonly reduced: boolean }>>,
} as const;

/**
 * The ice crystals along the lower edge of the northern lights' crescent (kit/spec/MOTION.md 3.25, "ice crystals along
 * its lower edge ... the ice crystals sparkle ... `twinkle` on the ice crystals"; the part `northern-lights-ice-crystals`;
 * the lead's word of Dec 6, 2026, 7:44 PM MT: the stage's pale box under the lower horn is this folder's to end, with
 * the crescents' look). PLAIN FIRST, by eye on the approved picture Showcase Northern Lights, not measured: grains of
 * frost stand inside the body's outer rim from its lower left round toward its lower horn, thickest at the lower left.
 * `on`: the part they stand on. `count`: how many. `sweep`: from where to where along the crescent's way from horn to
 * horn they stand, `peak`: where they are thickest, `thin`: how fast they thin from there (the power of e at an end of
 * the sweep). `across`: from where to where between the middle line and the outer rim (shares of the half thickness).
 * `size`: the smallest and the largest, shares of the crescent's span; `least`: the share of its size a crystal keeps
 * where they are thinnest. `shape`: the cut gem. `proud`: how far before the body's face they stand, times the face's
 * own height. `dress`: clear glass, a bright thin rim; `own`: the colour of the light inside. `sparkle`: how many hold
 * a light, its most, its radius in crystal sizes, how often each rises a loop, how sharp the rise, and the least share
 * that is drawn. `twinkle`: the runtime's event, the light of the one crystal it lights, and how many at once.
 */
export const ICE = {
  part: 'northern-lights-ice-crystals', on: 'northern-lights-crescent',
  count: 600, sweep: [0.36, 0.9] as const, peak: 0.52, thin: 2.2, across: [0.2, 0.92] as const,
  size: [0.003, 0.012] as const, least: 0.6,
  /**
   * The drifts (Dec 6, 2026, 10:20 PM MT): in the approved picture the frost is gathered, not strewn: a thick bank on the outer rim low on the left, a long one on the
   * rim under the belly, a thin chain along the inner edge and a few grains toward the lower horn, all finer than the loose grains. `share` of the crystals stand in
   * a drift; each drift: `u` its place from horn to horn, `k` across the body (1 the outer rim, -1 the inner edge), `along` and `across` its spreads (one deviation),
   * `weight` its part of the drifts' grains. MEASURED by eye on the picture's crop 915,207 to 1967,1220 beside ours; places are shares of the body, no pixel is typed.
   */
  drift: { share: 0.88, size: [0.003, 0.009] as const, edge: 0.94 },
  drifts: [
    { u: 0.425, k: 0.78, along: 0.014, across: 0.11, weight: 5 },
    { u: 0.64, k: 0.82, along: 0.026, across: 0.09, weight: 5 },
    { u: 0.5, k: -0.86, along: 0.07, across: 0.03, weight: 1.2 },
    { u: 0.87, k: 0.3, along: 0.02, across: 0.4, weight: 0.5 },
  ] as const,
  shape: { points: 3, long: 0.5, short: 0.5, waist: 0.26, depth: 0.3 },
  proud: 1.03,
  dress: { blur: 1, rim: 60, rimThin: 1, tint: [1.5, 1.5, 1.6] as const, edgePx: 0.75, glint: { gain: 1, tight: 600 }, own: [1.6, 1.7, 1.9] as const },
  sparkle: { lights: 6, amount: 6, radius: 1.2, perLoop: 4, sharp: 6, floor: 0.02 },
  twinkle: { name: 'twinkle', amount: 12, most: 2 },
} as const;

/** One row of the ring's whole sun (below): multipliers of the family's own dress, never its numbers typed again. */
export interface RingSunLook { readonly size: number; readonly amber: readonly [number, number, number]; readonly glow: number; readonly ballRim: number; readonly ballRimThin: number; readonly rim: number; readonly rimThin: number; readonly tint: readonly [number, number, number]; readonly beads: number; readonly skinTimes?: number; /** The rays' middle line (the glass's own `fire.rayLine`), where a row names it. */ readonly rayLine?: { readonly amount: number; readonly thin: number } }
/**
 * The ring's whole sun (I01 on the hour ring), fitted to the ring's pictures by cut and by eye (the lead's order of Dec 7, 2026, 6:44 AM MT: a look at the pairs' size beside the picture). The mesh and the dress are the family's; a row here names what the ring changes of that dress, each a multiplier or one of the glass's own numbers, lit by light() alone:
 * `size` times the family's span (the picture's ball is wider than ours was on iPhone); `amber` times the family's amber depth, a colour at a time (the amber is what colours the ball: at 0 it is a white pearl, all three at 0.4 lemon yellow; the inner light's tint barely moves the hue); `glow` times the inner light held for the hour; `ballRim`, `ballRimThin` the ball's own line and `rim`, `rimThin` the rays' lines, `tint` their colour (the glass's `rimTint`: gold where light()'s lines are white; `ballRim` over about 20 goes white again); `beads` times the family's seed beads' whole amount (0: none seen; the tree drew three white beads at 32 px where the picture has none); `skinTimes` the body's skin where named.
 * NO PROGRAM MORE (the lead's condition of Dec 7, 2026, 7:05 AM MT): a row adds and drops no option of the glass, so the glass's text for the ring's sun is the family's. MEASURED at the ring's door, Now, iPhone and iPad alike (programs, geometries the door makes; programs the ring's first frame makes): tree 34 58, 54; 8. With the beads' option dropped and a frost mass in the iPhone ball (tried, not kept): 63, 57; 9. This: said in the report of its gate.
 * The frost mass (the glass's `milk` in the ball: an even pale pink cream body, the picture's colour on iPhone, inside (238, 184, 157)) is not here for that count; it stands as a question to the lead.
 * The two pictures differ, so the rows do: iPhone 01's sun is a pale pink cream ball with a gold line, iPad 01's a dark copper ball with a bright line and a dark upper band.
 * MEASURED, tool `radial.py` (numpy: the warm body's middle, the ball's radius by the warm run, mean colour inside 0.5 of the radius and in the band 0.7 to 0.9), frame 600, view Now, the ring's hours 6 and 7 (the picture; tree 34 f11b8066; this):
 * iPhone ball radius 34 and 32 px; 28 and 27; 29 and 31. Inside (224, 175, 146) and (223, 170, 133); (222, 158, 99); (236, 187, 147) and (229, 180, 140). Band (210, 172, 141) and (214, 170, 127); (133, 70, 33); (182, 130, 86) and (177, 128, 92).
 * iPad ball radius 30 and 28 px; 28 and 28; 27 and 28. Inside (171, 94, 51) and (175, 106, 65); (207 to 219, 137 to 152, 80 to 94); (190, 115, 54) and (197, 123, 58).
 * "This" is on the merge of tree 34 a3090d58, which holds the family's row sun s1 (a centred core and threads where the hot patch stood low right): it reaches the ring's suns through the family's dress and lit the middle more (the same rows on f11b8066 with `glow` 0.85 and 0.4 read inside (229, 178, 138) on iPhone and (175, 104, 44) on iPad; on a3090d58 (240, 195, 157) and (201, 127, 66)), so `glow` went to 0.7 and 0.3.
 * What still differs: the rays are the family's long thin spikes with pale lines where the picture's are short rounded petals with warm lines (the mesh is the family's); the ball is smooth where the picture's is grained; on iPhone the band toward the edge is darker and more orange than the picture's by about 30 to 55 of 255 and the line is thinner than the picture's gold ring; iPad's dark upper band is not drawn and its middle is lighter than the picture's by about 20 of 255.
 * `rayLine` on iPad's row (the lead's ruling of Dec 8, 2026, 11:48 PM MT, on the lab cell (b)): a ray is clear glass outside the ball, so with twelve it stood a dark outline; the glass's own middle line fills it gold (amount 4, thin 6: by eye at 4 times beside iPad 01; 12 and 3 bloomed, 6 and 14 stood thin needles). None on iPhone's row: its picture's petals are hollow. Not the picture's: opaque gold cones where it has clear rose petals with a bright outline.
 */
export const RING_SUN: { readonly small: RingSunLook; readonly medium: RingSunLook } = {
  small: { size: 1.15, amber: [0.12, 1, 0.045], glow: 0.7, ballRim: 14, ballRimThin: 1.5, rim: 16, rimThin: 1, tint: [1, 0.5, 0.1], beads: 0, skinTimes: 2 },
  medium: { size: 1, amber: [1, 1, 1], glow: 0.3, ballRim: 14, ballRimThin: 2, rim: 8, rimThin: 1, tint: [1, 0.5, 0.1], beads: 0, rayLine: { amount: 4, thin: 6 } },
};
/**
 * How far the rays of the ring's whole sun reach on iPhone, times the family's own far end (`SUN.rayToShare`): a number of the layout, not of the size, since iPad draws at the small size too at its two lower levels and its picture's rays are the longer ones (the lead's order of Dec 8, 2026, 9:51 PM MT: iPhone only).
 * MEASURED with out/work/ring-sun-ruler.py on Now at frame 600 (the tips' circle: the median of twelve sectors, in px, the two suns of the ring): iPhone's picture 97.6 and 102.4; ours at 1 read 111.8 and 110.4.
 * iPad (the lead's ruling of Dec 8, 2026, 11:09 PM MT: the same table, the tips within 3 in 100 of the picture's, the eye's cell ruling where the ruler does not hear faint rays): the picture's tips 109.2 and 108.1; ours with twelve rays at 1 read 95.1 and 91.1 beside a ball of 59.0 px. By the mesh (the ball's 59.0 px over the family's `SUN.ballShare`, times `SUN.rayToShare`, times the median of the first twelve of `SUN.reach`) the tips' circle at 1 is 92.9 px and at 1.17 it is 108.7; the ruler at 1.17 reads 93.1 and 105.5 (it loses the faint rays against the tube), and the cell at 4 times with the picture's circle drawn on both shows the tips on it.
 * With the rays' middle line (RING_SUN.medium.rayLine) a ray shows its whole length, and ruler and eye then agree: at 1.17 the ruler reads 115.3 and 118.2 and the tips pass the picture's circle on the cell; at 1.1 it reads 107.7 and 110.9 (within 3 in 100) and the tips stand on the circle. So 1.1.
 */
export const RING_SUN_RAYS = { iphone: 0.88, ipad: 1.1 } as const;
