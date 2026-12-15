// Named settings of the rain.
import { MOTION } from '../shared/motion';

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
// The rain's own clock (Brandon, Dec 9, 2026: the rain "happens a bit too fast"; the lead's ruling of 2:45 PM MT, one
// clock; of 3:27 PM MT, the hang stays): this share of the kind's time scale (MOTION.S). The fall, the crowns and the
// rings the drops make run on it; a bead hangs as long as before. The births a shown second go by it, so the count in
// the air holds, and the fall's share of the longest time in the air and the open shutter's share go by one over it.
const TEMPO = 0.5;

export const RAIN = {
  S: MOTION.S * TEMPO, bornPerShownSecond: BORN_AT_GAIN_3 * GAIN_OVER_TABLE * TEMPO, crownShare: 0.12, tallShare: 0.008,
  areaM: [0.42, 0.2], // the oval under the cloud; same
  // Where the oval's middle stands against the sculpture's middle, in metres. The wind carries the fall to screen
  // right (MOTION 2.3), so the oval stands a little upwind for the fall to stand under the cloud. Fitted with
  // tests/rain-measure.mjs to Desktop 01's count in the left and the right window.
  areaMidM: [-0.05, 0],
  hangShownS: 0.6, // starting number: a bead swells before it lets go
  // The births (MOTION 9.1, 9.2, law M11; ./births.ts). Where the stage does not say in beats when the births
  // stopped or began, an arrival's share is read as time: `unformBeats` is the beats of motion time
  // the stage plays an unform over in a change of kind (MEASURED on rainbow to sunny, Desktop: the share is 0.5
  // half a beat in, 1 as beat 1 ends); `formFromShare` is the share of `form` at which the glass clears and the
  // weather starts, and from there to the form's end the air fills (./births.ts, `rainBirths`, its second reading). `airShownS`: the longest a drop of the list is in the air on any layout, shown seconds, hang and
  // fall (MEASURED on the page, Dec 6, 2026, the longest fall with the hover's rise: Desktop 0.617, iPad 0.624,
  // iPhone 0.622, the most of the three levels; the hang is 0.6); the veil thins over it.
  // `outShare`: the share of a leave at which a boxed fall's last drop lands under its leaving cloud, by what the box is. `box`, a
  // fall of its own drops under a cloud (the Map's box, the thundercloud's curtain): the fall may not outlast its cloud (the lead's word,
  // Dec 13, 2026; SEEN at 0.96 on Desktop: the last streaks hung under a cloud that had faded out), so it stands near the land's
  // count of the Map's cloud (0.87: the cloud's change is under a tenth at 26.1 of its 30 frames). `miniature`, a fall that states
  // its drops (the jar): SEEN Dec 13, 2026 on iPhone at 0.87, the fall was bare some fifteen frames before its jar, whose vapour
  // thins evenly to the leave's end, so it stands later. tests/rain-births.test.ts ties both to the cloud's own vapour, which still
  // stands there.
  // `leaveBeats`: the beats the stage plays an unform over where a page is left (the stage's FORM_BEATS; tests/rain-births.test.ts
  // ties the two): a fall under a leaving cloud, open or boxed, reads its share by these, so the births stopped as the unform began and
  // every drop in the air has landed at its own speed before the object is gone (MEASURED in the mover, Dec 11, 2026: read by
  // `unformBeats` the object left with the drops born in its second beat still in the air, all cut in one frame).
  births: { unformBeats: 1, leaveBeats: 2, formFromShare: 0.5, airShownS: 0.6 + 0.624 / TEMPO, outShare: { box: 0.85, miniature: 0.96 } },
  // The sheet (MOTION 3.7; 3.20: "sheet (3.7) in the rain shafts"): "a denser curtain (rate x 1.6) crosses the area under the
  // cloud from back to front over 4 beats". A FIRST FORM, on the lead's order of Dec 11, 2026, 1:13 PM MT: the pool holds no
  // drop past its heaviest row (`rate.poolMmH`), and both kinds that carry the event stand at that row, so the curtain is
  // gathered and not added: a drop born while the event runs is born nearer the curtain's line, by the line's place on the
  // beat of its own birth, and keeps that place for its whole fall. `name`: the event's name on the frame. `rateK`: how
  // many times denser the births stand on the line. `beats`: the event's length. `wide`: the curtain's half width (one
  // sigma) as a share of the area's depth.
  sheet: { name: 'sheet', rateK: 1.6, beats: 4, wide: 0.18 },
  // The sweep (MOTION 3.20, supporting: "the densest shaft sweeps along beneath the arm once per loop"). A FIRST FORM, on the
  // lead's order of Dec 11, 2026, 1:13 PM MT: a line stands across the area's width and goes along it `turns` times a loop;
  // a drop is born nearer the line by the line's place on the beat of its own birth, and keeps that place for its whole
  // fall, so the drops in the air stand densest in one shaft that goes along under the arm and closes with the loop.
  // Gathered and not added, as the sheet is. `kind`: the one kind that carries it. `rateK`: how many times denser the
  // births stand on the line. `wide`: the shaft's half width (one sigma) as a share of the area's width. `turns`: whole
  // crossings a loop, its sign the way: +1 goes toward +x, the way the lower arm's bands flow (counterclockwise as the
  // camera sees it; the way was decided by the rain's seat on Dec 11, 2026, with no ruling yet).
  sweep: { kind: 'hurricane', rateK: 3, wide: 0.22, turns: 1 },
  // The showers' rate (MOTION 3.5). A FIRST FORM, on the lead's order of Dec 11, 2026, 1:13 PM MT. `swing`: "its rate swells
  // and thins once per loop"; "rain rate sets the middle of the swing (the swing is ± a third of it)"; "the rate's swing is a
  // cycle that shapes how many slots are born at each phase": a drop is kept by the rate at the share of the loop it is born
  // on, so the swing closes with the loop. `kind`: the one kind that carries it; `third`: the swing's share of the rate.
  // `burst`: "the rate rises to 10 mm/h over 2 beats, holds 4 beats, falls over 4 beats": a drop is kept by the rate on the
  // beat of the burst it is born on. `name`: the event's name on the frame; `beats`: the event's length. The fall is the
  // beats left less the longest a drop is in the air (`births.airShownS`), so the last drop a burst adds has landed when the
  // event ends and none leaves the air but by landing. "Reduced motion: no swing and no burst."
  // The gust. kit/spec/MOTION.md 3.6 `rainbow`, Events: "`gust`, the wind rises from 9 to 17 mph over 1 beat, holds 2 beats,
  // eases back over 3 beats; a 1.2 mm drop swings out to 40° on screen, the veil streams and a cat's paw crosses the water;
  // 2 per schedule." Reduced motion: "no `gust`; half the count; the bow steady." A FIRST FORM, on the lead's order of
  // Dec 11, 2026, 1:13 PM MT (D532): while the event runs the wind the lean's law reads stands higher by the gust over
  // the wind, so the law and the side it leans to are the frame's own and only the wind in it rises (by the law a 1.2 mm
  // drop then leans 39°). The cat's paw is the water's. `name`: the event's name on the frame. `kinds`: the kinds whose
  // gust is the rain's: 3.6 alone gives the rain one (the gusts of 3.10, 3.14, 3.15, 3.16, 3.19 and 3.20 are their own
  // parts'). `fromMph`, `toMph`: the wind and the gust of config/showcase.json's `rainbow` (pinned to it by test).
  // `riseBeats`, `holdBeats`, `beats`: the rise, the hold and the event's length; the ease back is the rest.
  // `lagBeats` (the lead's order of Dec 11, 2026, 5:09 PM MT: the fall leaned as one stiff sheet, every stroke at the same
  // angle at the same instant; "the foot lags the belly by about a quarter beat"): the gust reaches the water this many
  // beats after it reaches the cloud's belly, and a drop reads the wind of its own height between the two. The foot's
  // wind begins its rise so much later and is back at the event's end with the belly's, so nothing steps when it ends.
  // The holder the rings and the crowns read carries the foot's wind: a drop lands where its ring is.
  gust: { name: 'gust', kinds: ['rainbow'] as readonly string[], fromMph: 9, toMph: 17, riseBeats: 1, holdBeats: 2, beats: 6, lagBeats: 0.25 },
  swing: { kind: 'showers', third: 1 / 3 },
  burst: { name: 'burst', toMmH: 10, riseBeats: 2, holdBeats: 4, beats: 10 },
  // A turn of layout through a change of size: each layout's list is its own, so for the air's time and a crown's life after the turn the
  // list of the layout left is drawn with its births stopped there and the list in hand with its births begun there. `saidBeats`, `saidFrom`:
  // the stage's words on the fall's object for the beats since the layout turned and the layout left, by its place in `layouts`; where the
  // object carries neither, the frame the layout arrived in is kept.
  turn: { saidBeats: 'layoutTurnedBeats', saidFrom: 'layoutTurnedFrom', layouts: ['desktop', 'ipad', 'iphone'] as const },
  // Reduced motion (kit/spec/MOTION.md 2, Reduced motion; law M10): "the leading weather keeps falling at half its
  // count". The half is taken by the slot's rank (`rate.rank`), so the same drops fall on every frame, and a drop
  // left out leaves no ring. The fallback of MOTION is a quarter, by this one number.
  reduced: { countK: 0.5 },
  // The boxed rain (the lead's ruling of Dec 6, 6:37 AM MT, fault 113): a rain object that states the gap it falls
  // through (the stage's value of this name) is kept in its own box: born at the box's top, landing on its floor,
  // and never seen outside the box's width. It hangs from whatever stands on the box's top (the object whose
  // under face meets it within meetM), across this share of that object's width and depth: a storm cell's rain
  // hangs from the flat of the base's under side, not from its round rim (approved Desktop 13).
  // The eased share (the lead's order of Dec 7, 2026, 1:00 AM MT, the stage's word): a rain that carries the stage's
  // value of the name `share` is boxed by that much, from 0 (the open rain, as if it said nothing) to 1 (the boxed
  // rain whole); between, every drop stands at the mix of its two places, so a move from the open rain to a boxed
  // one and back has no step. A rain that states its gap and says no share is boxed whole, as it always was.
  // `own`: the fold of a drop's seed that orders the marks through a move (fault 184): a mark whose fold is under
  // the share stands at its own depth as the boxed rain's marks do, the rest at the open rain's far depth.
  // `run`: the longer runs (the lead's word of Dec 7, 2026, 12:06 PM MT, toward approved 09, where the strokes stand
  // long from the cloud's rim to the land). A streak of the open rain's length, a few centimetres, fills the
  // Storm's box (0.036 m high) and is a short dash under the Map's cloud (a box 0.37 m high, seen from far). So every
  // drop of a box higher than the first number, in metres, draws a run of water behind it as long as the second
  // number's share of the height past it, by the eased share; a box no higher (the Storm's) draws as it did.
  // The first number stands just over the Storm's box, and the run is the whole height past it (the lead's ruling of
  // Dec 7, 2026, 6:37 PM MT, on the lab cell beside approved 09: a fine upright curtain of hairs from the cloud's
  // base, each from the base to its drop). `far`: the same high box is seen from far, and the picture's hairs there
  // are finer and stand closer than ours: `fine`, the share of the floor's width its marks are drawn at, by the
  // eased share; `wide`, the share of the width under what it hangs from that its drops are born across (0.75 of
  // `under`: 0.6 of the cloud's width), so the same drops stand closer and none more is drawn.
  // `drops`: one more of the stage's values a boxed rain may carry, a miniature's own row (a jar's, approved 16: a
  // few fat teardrops with short tails; the lead's rulings of Dec 9, 2026, 2:22 and 3:33 AM MT): the size every drop
  // of it is drawn at, mm (none said: the slots' own sizes, and the rain as it was). Every drop of it is a bead, none
  // draws the longer run, its marks are not the far box's finer ones and it is born across the whole share under
  // what it hangs from. Boxed whole it falls plumb (a jar holds no wind) and is ONE draw of strokes at every level:
  // the list's first run alone, its births taken `flight.parts` times so they fill the loop, and none in the mirror.
  // `layoutSun`: the share of light().sun a boxed rain's marks take on each layout, in place of `RAIN.layoutSun`, by
  // the eased share (the lead's D1142, Dec 13, 2026). The open rain's 1.95 on iPad was MEASURED on Now alone; on the
  // Map it warmed the fall under the cloud (7,271 px, most 13 levels, red over blue 0.95 to 0.96), and the picture's
  // fall there is cool. A boxed rain keeps the share it had.
  // `spread` (LAB, row 625): where a miniature's drops are born across the oval under what they hang from. The
  // slots' own places are a seeded scatter, and of the few drops a jar holds two or three hung in one place under the
  // foot. A drop takes its turn in the order of birth times `by` (across, then deep; the golden share and the root of
  // two less one: no two turns near each other stand near each other), from `from`, over `wide` of the oval.
  // `layoutBeads` (LAB, row 625): the share of a miniature's drops drawn as beads, by layout; the rest are streaks.
  // The approved jars differ: iPhone 16 Places holds thin pale streaks and no bead, iPad 16 and Desktop 16 hold
  // teardrop beads. Under 0, as under a funnel: none at all. `layoutStreak`: the share of a streak's length a miniature's
  // streak is drawn at, by layout (short dashes on every size; the lead, Dec 14, 2026, 12:04 PM MT). Over 1 where
  // the layout's own shutter draws a streak shorter than the picture's (Desktop).
  // `loose`: how far a drop strays from that place, as a share of the oval's width, by a scatter of its turn (`stray`,
  // the scatter's two numbers), so the fall does not stand in even rows.
  // `layoutMore`, `layoutSize`, `layoutLine` (LAB, row 625, the lead's D1774 of Dec 14, 2026), by layout: a miniature's
  // count as a multiple of what the stage's share of drops gives (one share is said for three sizes: approved iPhone 16
  // holds about 20 streaks, iPad 16 and Desktop 16 about a dozen teardrops and as many thin lines from the cloud's foot);
  // its drop's size as a multiple of the size the stage says (MEASURED on iPad: the picture's teardrops 13 px wide, ours
  // 8); and the width of its streak's line as a multiple of the line's own.
  // `layoutGone` (LAB, row 625): the shares of a miniature's fall, top to floor, between which its drop thins to
  // nothing, by layout. From 1 on, no drop thins: the fall reaches the plate on every layout (the lead's word of Dec
  // 14, 2026, 10:12 AM MT, over D1769's none low).
  // `goneSkew` (LAB, D1838): where a mark ends is drawn from its seed raised to this power, so more of them end
  // high and the fall is thick under the cloud and thin toward the plate. 1: even.
  // `point` (LAB, row 625): a miniature's drop is plump, as the approved jars' drops are: its point is drawn out
  // this share of the length the open rain's bead draws its own.
  // `longTop`, `longAt` (LAB, row 625): a miniature's dash is this many times its length where it leaves the cloud,
  // and its own length from the second share of its fall on (the first share is where it begins to shorten), on the
  // layouts whose dashes vary (`layoutVary`): the approved jars' streaks are long close under the cloud.
  // `goneLong` (LAB, row 625, the lead's word of Dec 14, 2026, 12:31 PM MT: a drop must not end in the air within
  // two frames): the share of the fall over which a mark grows smaller to nothing before its end, so none goes out.
  // `kept` (LAB; LAND's find of Dec 14, 2026, 7:02 AM MT): the stage's word on a boxed rain for how much of another
  // thing is still kept in its place, 1 whole to 0 gone. The rain is drawn at 1 less it, so it comes as that thing
  // thins and not whole in one frame. Absent: nothing is kept and the rain draws as it did.
  // `foot` (LAB, row 625): the share of a miniature's streaks that end in a bead (RAIN.lead.foot.share in the open
  // rain). The picture's lines in a jar end plain.
  // `rim` (LAB, row 625; the lead's rulings D1774 and D1792): a miniature's bead is a clear body with a dark rim.
  // The drop's own dark (the sea's light, which the open rain's drop holds as a wedge in its middle) is drawn along
  // its edge and not in its middle, from this share of the ball's radius to this one, this much of it, but for the
  // side the sun lights; `clear`: the share of the body's light and hiding its middle keeps. It adds no light.
  // `lit` (LAB, D1792): the sun's rim of a miniature's bead is a thin line at its outline, from this share of the
  // ball's radius to this one (the open rain's drop is lit from inside its middle, RAIN.drop.rim), and its one glint
  // keeps its cover in the clear middle.
  // `side` (LAB, D1792): the sun's rim stands on the sun's side only (the cosine of the way round from it, from and
  // to), so the dark rim runs round the rest. `linePlain` (LAB, D1792): this share of the way from a string of parts
  // to one plain line: at 1 a miniature's line has no wider parts, no thin tips, no gaps and one light.
  // `layoutPlain` (LAB, D1833): that share by layout, for the line's parts (linePlain stays the belly's let go). Where
  // it is under 1 the line is a string of the miniature's own parts (`string`): at most `most` of them, each this
  // `share` of its cell, the gap between two keeping `gapLight` of the light, the cells even (`bend` 1 and 1): the
  // picture's small jar shows short dashes two and three in a line, with clear gaps.
  // `glint` (LAB, D1792): a miniature's bead shows one larger glint of the one sun: its size in the ball's radii and
  // its light (the open rain's, RAIN.bead.glint, is a small point). `hide`: the share of the ground behind it a
  // miniature's bead hides (the open rain's is RAIN.drop.hide): the picture's drop is glass, the ground shows in its dark.
  // `letGo` (LAB, D1795): a miniature's drop leaves the foot already falling, at this share of the speed a fall from
  // rest ends its box at, and gains as any drop does. The open rain's fall is not read.
  // `lean` (LAB): the one number of a miniature's lean, its share of the wind's own lean, to the wind's own side by
  // the wind's own law. 0: plumb (the lead's ruling of Dec 9, 2026, 3:33 AM MT); which side is Brandon's to say.
  // `layoutLight` (LAB, D1833): by layout, the share of `lineSun` a miniature's lines take, and how many times
  // `lineSun` more of the sky's own light they take, so a line in a dark jar is pale and not the low sun's colour;
  // both are shares of light(), no tint. [1, 0]: as `lineSun` alone. `layoutFoot` (LAB, D1833): by layout, the share
  // of the foot's width a miniature's marks are born across, so a small jar's fall is one tight sheaf. 1: the whole.
  // `lineSun` (LAB, D1792): a miniature's lines take this much more of the one sun of light(), so they are the
  // sun's colour and a little heavier; no tint. The open rain takes none of it.
  // `seen` (LAB, D1792): a miniature's hanging mark is seen only over this last share of its hang (RAIN.hangSeen in
  // the open rain), so its dozen are spread down the fall and not held at the cloud's foot.
  box: { states: 'gapM', share: 'boxed', spans: 'spanned', drops: 'drop', kept: 'kept', rim: { from: -0.25, to: 0.5, dark: 1.0, clear: 0.0625, lit: [1.5, 2.0], side: [0.5, 1.0], glint: [0.5, 0.5], glintSky: 2.0, glintAt: [0.375, -0.375], hide: 0.75, whole: 2.0, far: [0.625, 1.5], farLow: 0.0, glintVary: [0.5, 1.5], glintBy: [29.3, 0.37] }, linePlain: 1.0, layoutPlain: { desktop: 1.0, ipad: 1.0, iphone: 0.0 }, string: { most: 3, share: [0.625, 0.75], gapLight: 0.0, bend: [1.0, 1.0] }, seen: 0.9375, lineSun: 1.5, letGo: 0.375, lean: 0.0, foot: 0.0, layoutBeads: { desktop: 0.1875, ipad: 0.1875, iphone: -1 }, layoutStreak: { desktop: 0.625, ipad: 0.25, iphone: 1.0 }, layoutGone: { desktop: [0.5, 2.0], ipad: [0.5, 2.0], iphone: [1.25, 1.5] }, goneBy: [41.3, 0.17], goneSoft: 0.03125, goneLong: 0.25, longTop: 2.0, longAt: [0.0, 0.5], point: 0.75, goneSkew: 3.0, goneBead: 0.875, sizeVary: [0.875, 1.125], sizeBy: [53.7, 0.71], layoutVary: { desktop: 1.0, ipad: 1.0, iphone: 0.0 },
    layoutMore: { desktop: 20.0, ipad: 14.0, iphone: 24.0 }, layoutSize: { desktop: 1.5, ipad: 1.375, iphone: 1.0 }, layoutLine: { desktop: 0.75, ipad: 2.0, iphone: 2.0 }, layoutLight: { desktop: [1.0, 1.5], ipad: [1.0, 1.5], iphone: [0.5, 4.0] }, layoutFoot: { desktop: 1.0, ipad: 1.0, iphone: 0.75 }, under: 0.8, meetM: 0.001, own: [23.1, 0.37], run: [0.04, 1.0], far: { fine: 0.6, wide: 0.75 }, layoutSun: { desktop: 1.0, ipad: 1.3, iphone: 1.0 },
    spread: { by: [0.61803399, 0.41421356], from: [0.5, 0.5], wide: 0.8, loose: 0.1, stray: [12.9898, 43758.5453] } },
  // The fall under a funnel (the lead's ruling of Dec 8, 2026, 3:57 AM MT, on the picture Showcase Tornado: fine dim
  // long threads, no bead heads, the foot in toward the funnel). `part`: what the rain leans in toward. `beads`: the
  // share of the heavier drops that fall as beads there (under 0: none). `speck`: the light of a mark with no streak
  // (0: the small drops show nothing, the threads alone are seen). `foot`: the foot of a thread as a multiple of its
  // line, from and to (1: no wedge at its end). `light`: the share of the mark's light and cover that is left
  // (0.1 and 0.05 stood beside the picture; at 0.05 the feet were lost. Fitted again when the sky under Tornado moves).
  // `ringed`: where the hour ring stands in the frame (iPad and iPhone) the fall's foot is under the ring's band: no
  // landing at the sea is drawn there (no ring on the water, no crown), and the threads' light is this.
  funnel: { part: 'tornado-funnel', beads: -1, speck: [0, 0], foot: [1, 1], light: 0.1, ringed: { part: 'hour-ring', light: 0.35 } },
  // The rate (MOTION 2.2's table: rate in mm/h, born per second on screen at S 0.5). `listMmH`: the row the slot list
  // is counted for (`bornPerShownSecond`, the rainbow's). `rank`: the mix of a slot's place and size that orders the
  // slots a lower rate drops (no seed of its own: the same slot goes first on every frame).
  // `poolMmH`: the heaviest rate the pool of slots holds drops for (the lead's ruling of Dec 6, 6:37 AM MT, fault
  // 114: every count is the table's, by the rate). The pool is the list at `listMmH`, today's slots, and after it one
  // more list for each further multiple of the list's births that rate asks (`poolTiers`). Its size is ruled by the
  // costs (the lead, Dec 6, 8:05 AM MT: 15 unless 50 costs nothing seen): 15 mm/h, `thunderstorm`'s and `tornado`'s
  // rate in config/showcase.json (pinned to it by test). At 50 the frame of `thunderstorm` on Desktop cost 2.7 to
  // 5.6 % more than at 15 (MEASURED, capture, Dec 6). The kinds over the pool (`heavy_rain` 25, `hurricane` 50)
  // fall at the pool's count until the lead rules a larger pool.
  rate: { listMmH: 1.5, poolMmH: 15, table: [[1.3, 89], [1.5, 98], [2.5, 137], [7.6, 265], [15, 383], [25, 499], [50, 700]] as ReadonlyArray<readonly [number, number]>, rank: [37.7, 91.3, 13.1] },
  // The lean (kit/spec/MOTION.md 2.3, Lean of rain; 3.6; 3.0): it comes from the frame's wind and the camera's
  // heading by the law in ./lean.ts, never fitted to a picture. The wind at the sculpture as a share of the reading's
  // wind (3.6: 9 mph is 2.7 m/s at the sculpture), the terminal speed of a drop of D mm in still air as
  // a - b * exp(-c * D) m/s (2.2), the wind under which nothing leans (3.0), the wind from which the lean is the
  // law's whole (between the two it comes in by a smooth step, so no drop snaps upright where the wind crosses the
  // calm: the lead's ruling of Dec 7, 2026, 9:15 PM MT), and the cap in degrees (2.3).
  windAtSculpture: 2.7 / (9 * 0.44704), terminal: [9.65, 10.3, 0.6], calmMph: 3, leanWholeMph: 5, leanMostDeg: 60,
  // INSIDE THE HOUR RING (iPad and iPhone, where the part `funnel.ringed.part` stands in the frame) the lean reads no
  // more wind than `ringedMostMph` (the lead's ruling of Dec 12, 2026, 2:50 PM MT: inside the ring the picture's
  // near-plumb curtain wins over MOTION 3.20's lean at the cap, as O33 did for the snow; Desktop and the close view
  // keep the law whole). SEEN before it: under the hurricane's 81 mph the fall left the ring's disc between the 4 PM and
  // 5 PM marks and landed on the sea outside it, on both sizes. 9 is the wind of the other rainy kinds, none of which is
  // over it, so their lean is as it was; the side is the wind's as ever.
  ringedMostMph: 9,
  // THE BLOWN FALL (the lead's row of Dec 12, 2026, 3:08 PM MT: under the hurricane the fall read as hard thin strokes
  // where the picture has a soft shaft). In a wind this strong a drop is torn to spray before it lands, so the marks give
  // light up to the haze: from `fromMph` of the frame's wind to `fullMph` (3.20's STATED 74 mph, where an eye forms) a
  // mark keeps `mark` of its light, the veil's thickness a metre is taken `veil` times and its most rises to `most`.
  // The column's width, its foot and its rim stay as they stand (a lab of the same day: wider and down to the sea it
  // read as one pale slab with a straight foot on the water). No other rainy kind is over 9 mph, so none moves.
  // By eye beside the picture, none exact. The streaks inside the haze are `streak`, below.
  // `leanMph` (D659, the lead's ruling of Dec 12, 2026, 6:16 PM MT, on the lean lab beside the picture): a fall blown whole
  // leans by no more wind than this where no ring stands too, so the hurricane's fall is the picture's upright curtain under
  // its spiral; by the blown share, so a rain under `fromMph` keeps the law whole. Which side it leans to is not touched.
  // `leanSteps` (D764): between `fromMph` and `fullMph` the seen lean goes evenly by the blown share (./setup.ts, blownLeanMph);
  // the halvings that find the wind whose lean that is, 24: finer than a thousandth of a mph.
  blown: { fromMph: 40, fullMph: 74, mark: 0.45, veil: 2.6, most: 0.72, leanMph: 9, leanSteps: 24,
    // `streak`: the blown haze stands in threads (D652 under the hour ring, D659 where none stands). `share` of the haze given to
    // the threads at a whole blow, a thread `acrossM` wide under the ring and `acrossOpenM` where none stands (D659: softer there), `alongM` long, `falls` whole lengths of the noise a loop (whole, so the loop closes),
    // the noise cut `from` to `to` and lifted by `gain`; `skew` turns the threads' rows by depth, `layer` is the noise's slice.
    streak: { share: 0.85, acrossM: 0.035, acrossOpenM: 0.05, alongM: 0.6, falls: 6, from: 0.4, to: 0.7, gain: 3.0, skew: 0.37, layer: 0.41 } },
  // MOTION 2.1, iPhone: the kit leaves the phone's count open (Q11 of the rainbow sheet: UNKNOWN, starting at half
  // of Desktop's, set by what the phone can hold) and the picture shows a curtain, so the count is set by the
  // picture as far as cost allows (the lead's order, piece 7): this share of Desktop's marks. Only the drops in
  // flight are drawn (./flight.ts), so the phone's rain draws cost no more than Desktop's.
  // The iPad's picture holds more marks to the square pixel than Desktop's (MEASURED with tests/rain-measure.mjs:
  // 77 / 79 / 49 in windows of 120 by 130 px against Desktop's 122 / 122 / 45 in 200 by 180), so its count is over
  // Desktop's by this share (the lead's order, piece 7, item 5).
  // Piece 9: with the threads broken into parts that read as marks of their own, 1.8 drew 100 / 92 / 84 marks in
  // the iPad's windows against the picture's 77 / 79 / 49 (MEASURED the same way, frame 600): 1.4 now.
  // The first look, fault 71 (the hour ring's lit rain under the picture's on iPad and iPhone, 4.59 and 9.86 % to
  // 5.75 and 11.87 %, MEASURED on the ring's box at frame 240): the picture's marks there are more and dimmer than
  // ours were (mean lift 33 to our 48 on iPad), so the counts rise to 1.6 and 1.25.
  layoutCount: { desktop: 1.0, ipad: 1.3, iphone: 1.1 },
  // The floor in device px (the lead's ruling D96): the floor is 1 CSS px (`camera.minDrawPx`), but never more than
  // this many device px of the layout. On the phone a CSS px is 3 device px and the picture's marks are 2 px wide:
  // a mark may be 1.5 device px wide there.
  floorDevicePx: { desktop: 2, ipad: 2, iphone: 1.5 },
  edgeShare: 0.8, // the seen width as a share of the drawn card (its soft edge is half gone there)
  // The sun's light on a mark, MOTION 3.6 (every drop rim-lit from the sun's side): the share of light().sun a
  // bead's sun side takes, and the share a hair or a speck takes (narrower than a pixel, it shows the mean of its rim).
  sunRim: [0.7, 0.09],
  // The first look (fault 70): the share of the sky's fills a mark keeps where the sun reaches the rain whole
  // (light().sunShare 1); under a closed sky (0) it keeps them all. MEASURED: light() hands the rainbow's hour a sun
  // of red over blue 8 and fills of 0.15 (zenith) and 0.5 (horizon); with the fills whole the marks drew white.
  sunFill: 0.66,
  // The whole mark's light against the ground behind it (the picture's marks stand 1.13 to 1.17 times their ground
  // at the median), and the share of the sky's fill (light().zenith and light().horizon) a hair or a speck shows:
  // the picture's threads are pale and cool, the colour of the sky above them. Tuned by the measure.
  gain: 0.8, skyShare: 0.15,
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
  // `layoutSun` (the lead's ruling of Dec 6, 1:31 AM MT): the share of light().sun the marks take on each layout, a
  // multiple of `sunRim` and `lead.sun`. iPad's ground under the cloud is the bluest of the three, so the same
  // marks read cool there (MEASURED on its ring: red over blue 0.951 to the picture's 1.056).
  // The lead's D935 (Dec 13, 2026): MEASURED on Now in the kind rainbow, frame 600, the measure's three windows, red
  // over blue of all marks on the screen: at 1.3 ours stood 0.89 / 0.87 / 0.79 to the picture's 0.94 / 0.90 / 0.86,
  // at 1.95 they stand 0.93 / 0.90 / 0.84 (the long streaks 0.96 / 0.90 / 0.93 to the picture's 0.98 / 0.92 / 1.00).
  // At 2.6 all marks overshoot (0.97 / 0.93 / 0.89). The marks' own light is by then warmer than the picture's: the
  // rest of the gap is the ground's.
  layoutSun: { desktop: 1.0, ipad: 1.95, iphone: 1.0 },
  // `driven` (row 503, the lead's word of Dec 12, 2026, 10:37 PM MT): what a driven rain keeps of a layout's dress,
  // the numbers that stood before row 503 for a thread's length (`streak.layoutLen`), a lead's width
  // (`lead.layoutWide`) and a lead's cover (`lead.layoutCover`). The layout's own give way to these from the first
  // wind speed of `mph` to the second (the frame's own wind: a hold on the lean is not heard). MEASURED by eye at 1 to 1, frame 600: with the ring's long streaks the iPad's
  // hurricane (81 mph) was a sheaf of long ruled strokes across the hour ring's words. The first speed is the
  // gust's top (`gust.toMph`): the ring's light rain keeps its own whole.
  driven: { mph: [17, 50] as readonly [number, number], len: { desktop: 1.0, ipad: 1.0, iphone: 2.9 }, wide: { desktop: 1.0, ipad: 0.36, iphone: 0.36 }, cover: { desktop: 1.0, ipad: 1.0, iphone: 1.0 } },
  layoutLight: { desktop: 1.0, ipad: 0.78, iphone: 0.76 }, layoutZenith: { desktop: 0.0, ipad: 4.0, iphone: -2.0 },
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
  // The dark edge of a mark (rL28): how much of the ground it takes, how many of its widths off the axis, the most.
  take: { k: 0.45, at: 2.5, most: 0.4 },
  hair: { widthShare: 0.75, lenShare: [0.08, 0.17], lenFullMm: 1.2, lenVary: 0.45, backS: 0.2, low: 0.6, fade: 0.8, light: 1.0, tail: 0.6, hang: 0.9, share: 0.85, belly: 2.0, swell: { share: 0.6, wide: 0.4 } },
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
  // The first look (faults 70 and 71: single white dots, a white speckle in the hour ring): a speck is now a short
  // dash with a tail (`speckShutter`, `speckRound`, `speckTail`), under half its former light (`speckLight`,
  // `speck`), and it takes more of the sun (`sunRim[1]`). The round bright dot of D193 is what the critics faulted.
  // The second ruling (9:38 PM MT, see `lead`): a speck is a small round drop in the sun's colour with a short tail.
  // The mix of marks (the lead's ruling of Dec 7, 2026, 6:12 AM MT, settings only; MEASURED on rainbow's four stills
  // beside the pictures, tree f4d2885b, by counting the lit marks over a 21 px median ground): ours held fewer specks
  // and more, longer, wider and brighter lines than the pictures (close-up: specks 198 against 338, the longest tenth
  // of the lines 81 px against 61; Desktop: specks 77 against 127, lines 77 against 55, the longest tenth 59 px against
  // 43, the widest tenth 4.0 px against 2.6; iPad: specks 31 against 103, lines 69 against 38). So fewer drops lead a
  // thread (`lead.fromMm`, `lead.fullMm`) and a thread is thinner (`lead.wide`), the threads' lengths reach less far
  // by seed (`lenBy.share`, still five to one) and the shutter draws less (`shutterShare`, `speckShutter`: a speck is
  // nearer a dot), a speck shows more (`speck`, `layoutSpeck`), a fat drop draws smaller (`bead.draw`, `drawSmall`),
  // and the iPad's threads are the Desktop's length while the iPhone's keep theirs (`layoutLen`).
  // The iPhone after it (the lead's order of Dec 7, 2026, 6:42 AM MT: its lines and peak toward the picture by the
  // layout's own numbers; MEASURED the same way on rainbow's iPhone still, frame 240, tree a3090d58): specks 80, lines
  // 46 and peak 81 against the picture's 88, 62 and 96. With the phone's thread as wide as the tablet's
  // (`lead.layoutWide`) and its specks showing more (`layoutSpeck`): specks 85, lines 51, peak 90.
  streak: { speckSize: [0.55, 0.9], speckLight: [0.6, 3.0], speckSkew: 2.4, speckDark: { share: 0.35, keep: 0.35 },
    speckShutter: 0.35, speckRound: 1.2, speckTail: 0.4, shutterShare: 0.15 / TEMPO, atMm: 1.25, grow: 1.6, most: 2.0, lenM: 0.0155, speck: 0.6, light: 1.0, zenith: 3.2, horizon: 1.35, wide: 1.6,
    // The first look (fault 70: streaks of one length): a streak's length by its own seed, as a share of its size's
    // length from the shortest to the longest, and how far the seed leans to the short (1: even).
    lenBy: { share: [0.25, 1.25], skew: 1.3 },
    // The long streak's length on each layout, as a multiple of `lenM` (D107, item 7). MEASURED: the approved iPad's
    // long streaks are 41 px long and the iPhone's 51 to 61 px, where the same streak in metres draws 32 and 34 px:
    // each picture was painted with streaks of its own screen's length, and the smaller worlds are fewer px a metre.
    // Row 503 (the lead's D843, Dec 12, 2026): MEASURED on Now in the kind rainbow, frame 600, the measure's three
    // windows: at 1.0 the iPad held 3 / 3 / 1 streaks over 20 px, 23 to 26 px long, to the picture's 9 / 13 / 4 of
    // 37 to 41 px; at 3.0 it holds 8 / 11 / 6 of 34 to 37 px. The iPhone's stood 29 to 44 px long to the picture's
    // 51 to 61 and stands 41 to 68. Desktop's is 1 and its frames are the same bytes.
    layoutLen: { desktop: 1.0, ipad: 3.0, iphone: 4.6 },
    // A speck's light on each layout, as a multiple of `speck` (the lead's piece 7). MEASURED at Desktop's count of
    // slots, frame 600: the approved iPhone holds 19 / 16 / 14 specks under 6 px in its three windows, ours 5 / 5 / 2
    // while the long streaks stood at the picture's count (12 / 11 / 8 against 9 / 10 / 9): the phone's floor is three
    // quarters of the others' in device px, and a speck at it fell under the reader's eye and the viewer's.
    layoutSpeck: { desktop: 1.0, ipad: 0.7, iphone: 0.95 },
    // A speck's dash on each layout (row 503, step two; the lead's D901 and D931, Dec 13, 2026): the share of the open
    // shutter's way a speck shows (`speckShutter` on Desktop) and the most widths it keeps above its ball (`speckRound`
    // on Desktop). On the two smaller worlds the shutter's way of a speck is well under a pixel, so it stood as a round
    // dot where the pictures hold short dashes. MEASURED on Now in the kind rainbow, frame 600, the measure's three
    // windows: at 0.35 and 1.2 the iPad's marks were 5.5 / 5.5 / 4.6 px long at the median with 44 of 78 / 48 of 76 /
    // 38 of 57 under 6 px, to the picture's 7.1 / 9.0 / 8.1 px and 27 of 77 / 17 of 79 / 15 of 49; at 3 and 4 they are
    // 7.7 / 7.5 / 6.8 px with 20 of 92 / 19 of 90 / 22 of 79. The iPhone's: 5.9 / 5.2 / 5.7 px, then 8.2 / 7.5 / 7.9,
    // to the picture's 7.8 / 8.3 / 7.3. (At 4 and 5: 10.4 / 10.2 / 9.1 and 9.3 / 9.6 / 9.6 px, over the pictures'.)
    // Desktop's are `speckShutter` and `speckRound` themselves and its frames are the same bytes.
    layoutSpeckShutter: { desktop: 0.35, ipad: 3, iphone: 3 }, layoutSpeckRound: { desktop: 1.2, ipad: 4, iphone: 4 } },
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
  // The lead's ruling of the first look (Dec 5, 8:48 PM MT), over D117, D155 and piece 8: the approved's rain is a
  // few long bright threads, each whole from top to foot and ending in a small tapered drop, with empty air between.
  // So `parts.most` is 1 with the gap and every part at full light (one thread); `fromMm` and `fullMm` stand above the
  // bead's size so the threads are few (MEASURED: the lit share of the close-up's air against the picture's 3.87 %);
  // `streak.lenM` is 0.045 from 0.019; `foot.share` is 1 (every thread ends in its drop) and `card` holds the drop;
  // `bead.apart` is 0 (no fat drop without its thread); `sun` and `cover` are up, the specks' light down. (These
  // numbers stood for one head; the second ruling below moved them.)
  // The lead's second ruling of the first look (Dec 5, 9:38 PM MT): the few threads read as comets, bright at the
  // foot and fading upward. The picture is a fine even curtain: many thin threads at an even light, most ending in a
  // teardrop, some with a drop part way down, a few drops falling alone. So `fromMm` and `fullMm` are down (about one
  // drop in nine draws a thread), `wide` and `sun` down, `top` keeps the width and the light to the upper end, `parts`
  // gives a thread of 12 floors and over one swelling part way down (`most` 2, `shape.tip`; the gap and every part at
  // full light, so the thread never breaks), `foot.share` is 0.7 with a wider drop the thread widens into over its
  // last fifth (`foot.swell`), `card` holds that drop, `bead.apart` lets a few fat drops fall alone as teardrops
  // (`bead.draw`, `bead.round`), a speck is a small round drop with a short tail, `streak.lenM` is 0.025 and the
  // layouts' lengths are refitted to it, `sunFill` is 0.42. MEASURED on the close-up's air (marks 22 over a 31 px
  // median, x 1000..1800, y 1000..1380, frame 240), the picture and then this: marks 397 and 359, heights at the
  // tenth, the median and the ninetieth 3 / 5 / 24 and 4 / 6 / 32 px, round marks 245 and 227, lit share 3.87 and
  // 3.89 %, red over blue 1.03 and 1.05.
  // The third ruling of the first look (Dec 5, 10:06 PM MT: the field read as pins, every thread ending in the same
  // white bulb). COUNTED on the picture's tile (the same box and frame; a thread is a mark of 14 px and over, it
  // ends in a drop where its last 8 rows are 4 px wide and twice its body's width, a drop alone is a blob of 16 px
  // and over, 4 px wide, at most three widths high): 80 threads, 17 of them end in a drop (21 %), and 57 drops fall
  // alone (0.71 to a thread). So `foot.share` is small (most threads end in nothing; the hairs that hang from the
  // belly end in their beads besides) and `bead.apart` is a half. The drop at a thread's foot is a small lens
  // (`foot.lens`): `core` is the share of its light its middle loses and the share with which that middle hides
  // what stands behind, `coreAt` the softness of the horizon inside the drop, in its radii (not the core's size), `glint` the light of the one glint on
  // the sun's side beside the thread's, `sun` the share of light().sun its sun side takes. A drop alone is smaller
  // and rounder (`bead.draw`, `bead.round`) and takes more of the sun and less of the sky (`bead.sun`,
  // `bead.light`, `bead.dark`), so it is warm, not white. Heights at the ninetieth were 31 px to the picture's 24:
  // `streak.lenM` is 0.026 with more and shorter threads (`fromMm`, `fullMm`), and the layouts' lengths follow.
  // The fourth ruling of the first look (Dec 5, 10:52 PM MT: the drops alone read as teardrop pellets, fault 70's
  // own name). A drop is the swollen lower end of a tapered thread, a tadpole: nearly every thread ends in one
  // (`foot.share`), widening into it over its last share (`foot.swell`), and the thread thins and fades upward to
  // nothing (`top`: its width and its light at its upper end). COUNTED on the picture's tile (the same box and
  // frame; a drop is a mark 4 px wide and over and of 16 px and over, it stands alone where it is no taller than
  // 1.6 of its widths): 114 drops, 31 of them alone (27 %), 83 with a thread above. So `bead.apart` is a third, a
  // drop alone is round (`bead.round`) and a lens as the foot is: dark on the far side, a bright rim on the sun's
  // (`sunRim[0]` up, `bead.sun`, `bead.white` and `bead.dark` down), and the foot's core stands off centre away
  // from the sun, so its light is a rim on the sun's side and one glint. More drops draw a hair out of the belly
  // (`hair.share`): the long threads are born there, and those in the air are shorter (`streak.lenM`). The warmth
  // comes down to the picture's (red over blue 1.03 by the measure): the sky opens to a drop as before
  // (`skyOpen`), and a thread and a foot take less of the sun (`lead.sun`, `foot.lens.sun`).
  // The lead's ruling of Dec 5, 11:31 PM MT (the curtain under the belly). The measures are mended: a thread is
  // measured whole, the drop on it included, and the colour is the light the marks add over the sky right beside
  // each mark. By them the picture's air under the belly holds 125 threads of 14 px and over, 36 px at the median
  // and 84 px at the ninth tenth, 23 of 60 px and over, and its marks add red, green and blue as 0.40 : 0.34 : 0.27.
  // So most drops draw a thread out of the belly (`hair.share`), the thread is as bright where it hangs as where it
  // falls (`hair.hang`, `hair.low`, `lead.top`), finer (`hair.widthShare`), and its length is a tenth to a fifth
  // of the fall (`hair.lenShare`): none begins in the air. The marks take more of the sun through light() and less
  // of the sky's fill where the sun is (`sunRim[1]`, `lead.sun`, `sunFill`): cream to orange, no tint. The foot is
  // a lens: it shows the sea above and the sky below (what stands behind it, upside down), so its upper half is
  // dark (`foot.lens.core`, with `coreAt` the softness of the horizon inside it, in radii), its lower half bright
  // and warm with the sun (`foot.lens.sun`), and one glint. iPad's count and light come down for its ring.
  // The ruling of Dec 6, 12:09 AM MT ("cream to orange" is taken back; the measure and the tile rule). MEASURED on
  // the picture's tile at full size: its marks add red over blue as 1.50 and its bright cores stand at red over
  // blue 1.054; 32 % of its threads end in a drop and a long thread is lit in 4 runs. So the specks take less of
  // the sun and every mark more of the zenith's fill (`sunRim[1]`, `streak.zenith`, with `layoutZenith` holding
  // iPad and iPhone where they were), still through light() alone; most threads are bare (`foot.share`); a thread
  // is lit in a few long runs and a gap keeps a share of the light, never cut (`parts.most`, `parts.gapLight`,
  // `parts.shape.light`); a thread narrower than a pixel is drawn `core.floorPx` of a pixel wide and dimmed by the
  // same ratio, since a finer line met the pixels' middles only here and there and read as dashes. The foot's dark
  // half keeps `foot.lens.brown` of light().sun (a brown core, not black) and its bright half `foot.lens.sky` of
  // the sky's fill (amber, not white); a drop alone is the same lens turned over inside (`bead.lens`) with no
  // fleck (`bead.fleck.hide` 0), fewer of them (`bead.apart`) and a fainter tail (`hair.tail`).
  // The ruling of Dec 6, 1:31 AM MT (at full size ours were pale lilac hairs 2 px wide; the picture's are rose
  // cream, 3 to 5 px, warm at the edges and thick where they leave the belly; its cores stand 125,110,91 over
  // their sky). So a thread is wider with a wider core (`wide`, `core.narrow`, `core.soft`), takes more of the
  // sun (`lead.sun`) and keeps `edge.sky` of the sky's fill toward its edges (from `edge.from` to `edge.to` of
  // its width out), a thread that still hangs is `hair.belly` times as wide at the belly, the specks take the
  // sun and the sky in the threads' own ratio (`sunRim[1]`: one colour), and a drop alone is a teardrop
  // (`bead.round`) with one dark mark (`bead.mark`: its place toward the sun's side and upward, and its half
  // sizes, in the ball's radii), not a cap.
  // The lead's order of Dec 6, 2:25 AM MT (the swell, peach with an orange edge, no white balls). A thread that
  // ends in a drop grows wider toward it, as a thread of syrup with its bead: over the last `foot.swell` of its
  // length, by the power `foot.swellPow` (over one: slim for long, wide at the drop), and there it is one body of
  // water, with no parts, keeping `foot.swellLight` of its light. `foot.share` of the long threads end so. A drop
  // that draws its thread out of the belly does the same over `hair.swell.share`, up to `hair.swell.wide` of its
  // radius. The edges of a thread keep `edge.sky` of the sky's fill and take `edge.sun` times the sun: a darker
  // orange edge about a peach core (`sun` up, `sky` down). A drop alone is glass: where it is not lit it keeps
  // `bead.glass` of its cover, so it is seen through, and one bright point of the one sun stands in it
  // (`bead.glint`: its place and size in the drop's radii, x toward the sun's side, and its light). The lens at a
  // thread's foot hides less (`foot.lens.core`) and its dark is brown (`foot.lens.brown`), so over a pale ground
  // it is not a black cap.
  // The lead's order of Dec 6, 3:37 AM MT (the foot is glass, not a lamp). Where a thread swells it has a drop's
  // clean outline and no glow: inside it keeps `foot.swellLight` of its light, so it is seen through, and its
  // light is whole only along its edge on the sun's side, one rim (from `edge.from` to `edge.to` across it). The
  // ball at the foot is lit the same way, low on the sun's side. The swelling keeps the sky's fill whole: its
  // colour is the sky's seen through it, and it takes no more of the sun than its thread. The warmth comes down
  // at its source on every size: `sun`, `edge.sun`, `foot.lens.sun`, `bead.sun` and `bead.glint.light` are lower,
  // `sky` and `edge.sky` are tree 32's again, and `layoutSun.iphone` is 1.
  lead: { fromMm: 1.15, fullMm: 1.35, wide: 0.55, sun: 0.45, sky: 7.0, cover: 3.2, top: [0.5, 0.4], core: { soft: 0.4, narrow: 3.0, floorPx: 0.6 }, edge: { sky: 0.3, from: 0.3, to: 0.9, sun: 1.05 }, foot: { share: 0.3, wide: [3.0, 4.2], rim: 0.15, swell: 0.35, swellPow: 2.0, swellLight: 0.12, lens: { core: 0.6, coreAt: 0.3, glint: 1.6, sun: 0.46, brown: 0.1, sky: 0.98 } },
    // `lightBy`: a streak has its full light from this share of the way to a full long streak, so the marks of
    // middle length read as streaks and not as specks (the picture holds 54 / 59 / 19 of them on Desktop).
    lightBy: 0.2,
    // The long streak's width on each layout, as a multiple of `wide` (D117, item 4). MEASURED with
    // tests/rain-measure.mjs: the approved iPhone's long streaks are 4.2 to 5.5 px wide and soft, the iPad's 3.2 to
    // 3.5, where one width in floors drew 2.6 to 2.8 and 3.0 to 3.1: each picture was painted at its own screen's
    // size. The second ruling of the first look (thin threads): the iPhone's is 0.9 from 1.4, where the wide thread
    // drew its foot drop as a white ball at the pairs' size.
    // The floor's law holds: a wider line is dimmer by the same ratio. `card`: the card of a long streak is at
    // least this many of its line's widths wide, so the line's soft edge is not cut.
    // `cardBare`: the widths of its line a full streak's card keeps where the light shows no body (the lead's ruling
    // of Dec 6, 9:10 AM MT): its line at its widest part is 0.9 of a width to each side, so 8 holds it with its soft
    // edge (under a hundred-millionth of its light falls outside) and draws half the pixels of the whole card.
    // `cardBareFloors`: the cut card is never under this many widths of the floor. A line narrower than a pixel is
    // drawn `core.floorPx` of a pixel wide, so its soft edge there is a pixel's and not its own. On the desktop the
    // floor is two pixels of the frame and one of the water's mirror (drawn at half the frame's size), so 6 floors
    // hold that line with its soft edge on both. On the tablet and the phone the whole card is under 6 floors and
    // is not cut at all.
    // Row 503 (D843, and the lead's word of Dec 12, 2026, 10:37 PM MT), MEASURED with tests/rain-measure.mjs on Now
    // in the kind rainbow, frame 600, the three windows. A wider line here carries more light: on iPad at 0.52 wide
    // and the cover whole the long streaks' light across stood 0.54 / 0.46 / 0.50 px of white to the picture's
    // 0.44 / 0.40 / 0.37 (0.36 wide drew 0.38 / 0.34 / 0.39). `layoutCover`: a long streak's cover on each layout, a
    // multiple of `cover`. As they stand the iPad draws 0.45 / 0.38 / 0.38 px of white and the iPhone 0.41 / 0.44 /
    // 0.45 to its picture's 0.48 / 0.52 / 0.45. The lines still measure 2.2 to 2.6 px wide to the pictures' 3.2 and
    // over: the card's pin (tests/rain-short.test.ts) holds the width under 0.68.
    layoutWide: { desktop: 1.0, ipad: 0.66, iphone: 0.6 }, layoutCover: { desktop: 1.0, ipad: 0.5, iphone: 0.7 }, card: 16.0, cardBare: 8.0, cardBareFloors: 6.0,
    // `night` (the lead's order of Dec 6, 10:35 AM MT; the picture's thread by night at three times its size is one
    // unbroken stroke, its lower two thirds wide and bright with a blunt end, thinning and fading to nothing upward,
    // the threads differing much in light, and fewer and thicker than ours were): where the light shows no body a
    // full streak is drawn so. `wide`: its width at its low end against the line's; `taper`: the share of its length,
    // from its top, over which it comes to that width; `fade`: the share over which it comes to its full light;
    // `shown`: the share of the streaks drawn, by the drop's seed. It stands at 1, every drop of the list: the 328
    // streaks counted on the close-up against the picture's 237 were the dashes of fewer threads, and unbroken the
    // same drops count 239, with 8.06 % of the window lit to the picture's 8.21 %; `lightBy`: a thread's own light, the least share and the
    // skew of the seed toward it; `light`: the thread's light against the line's by day. No lamp and no tint: it is
    // the thread's own light. The first make of the thread's end was a head set on a thin even line (a round one
    // read as a pin's head, a drawn out one as a comet's): the end is now the stroke's own wide end.
    // By eye and by the streak measure on the close-up beside the picture: 2.0 wide with 0.72 shown read as darts,
    // too few (173) and too wide.
    // The second look (the lead's order of Dec 6, 11:05 AM MT: the first read as darts, wide at the low end and a
    // needle above, all near one light, and too long): `top`: the stroke's width at its top, as a share of its width
    // below, so it holds one width over most of its length; `end`: its low end falls over this many of its half
    // widths, a soft end and not a blunt one; `soft`: the share of the line's narrow bright core taken off, so its
    // edge is soft; `long`: a streak's length against the same drop's by day (the picture's p50 and p90 are 27 and
    // 59 px on the close-up to our 36 and 78). Measured so on the close-up: 244 streaks, 28 and 57 px, 7.14 % of
    // the window lit; by eye thinner and more unlike in light than at 1.8 wide from 0.12 (235, 30 and 62, 8.67 %).
    // The third look (the lead's order of Dec 6, 11:40 AM MT: ours read as even grains of one kind at about 3 px,
    // the picture has a few long near white strokes among many short faint ones at about 2 px): `long` is now the
    // least and the most of a streak's length against the same drop's by day, and a stroke stands between them by
    // the same seed and the same skew (`lightBy[1]`) its light goes by, so the long ones are the bright ones.
    // Measured so on the close-up: 261 streaks, 26 and 57 px, 6.05 % of the window lit (the picture 237, 27 and
    // 59, 8.21 %); by eye about 2 px, a few long and near white among many short and faint.
    night: { wide: 1.0, taper: 0.33, fade: 0.35, shown: 1.0, lightBy: [0.06, 3.5], light: 2.6, top: 0.6, end: 2.0, soft: 1.0, long: [0.36, 1.2] },
    parts: { cellFloors: 1.6, most: 4, share: [0.52, 0.9], wide: [0.9, 1.7], gapLight: 0.33, softFloors: 0.8,
      // `shape` (D198): a part is a drop of the thread: `round` is the share of its length over which its low end
      // rounds, `tip` the share of its width left at its top, `light` the least share of its light by its seed.
      shape: { round: 0.2, tip: 0.6, light: 0.6 },
      // `bend`: the power the way up the string is raised to, least and most by the streak's seed: under one the
      // parts are long at the foot and short at the top, over one the other way (D155: uneven dashes).
      bend: [0.55, 1.8] } },
  // A bead on the belly is seen from this share of its hang on: it swells into sight just before it lets go, so few
  // hang there at once (the picture shows 0 to 2 in the middle window, and streaks leaving the rim).
  hangSeen: 0.6,
  // Under the belly the cloud hides the sky from a drop: the share of the sky's fill a drop has as it lets go, and
  // the metres of fall over which the whole sky opens to it. So the fall does not crowd under the belly: the
  // picture holds as many marks in the lower half of each window as in the upper.
  // The third ruling: the picture's tile holds 124 / 124 / 131 marks in its top, middle and bottom thirds and ours
  // hold more at the top; a longer opening was tried and warmed the marks over the picture's, so it stands as it was.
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
  // `fleck`: the dark mark, a thin arc along the edge away from the sun. `hide`: the share of the ground it hides
  // (it adds no light); `at`: the arc's distance from the ball's middle and `wide` its half width, as shares of the
  // ball's half width; `up`: how far the arc's middle is turned upward from the side away from the sun, and `tall`
  // its half length, in radians (well under a quarter of the body); `rag`: how far its width wanders along it by
  // the drop's seed.
  // The first look (fault 70: grey teardrop pellets): `draw` is 1.7, from 2.6, so a fat drop is a small bead.
  // The share of large to small (the lead's order of Dec 6, 5:14 AM MT): the sizes come from the one law of the
  // slots, where a lone drop is 1 mm and over and half of them are under 1.25 mm, so one `draw` made even beads.
  // A lone drop of `drawMm[0]` is drawn `drawSmall` times its size and one of `drawMm[1]` and over `draw` times:
  // most are fine sparks and a few are large drops.
  // One drop (the lead's order of Dec 6, 4:20 AM MT): the drop at a thread's foot and the drop alone are of one
  // make, a small body of glass. `horizon` and `sea`: how much of the horizon's light stands at the foot of its
  // inside and of the sea's light over its upper part (what is behind it, turned over, dark). `brown`: the share of
  // the one sun of light() the inside keeps, so its dark is red brown and not black. `hide`: the share of
  // the ground it hides. The second look (the lead's order of Dec 6, 4:54 AM MT): the body is bright, the
  // horizon's light (`horizon`) and this share of the one sun (`warm`), and its dark is a narrow soft wedge in its
  // upper middle (`wedge`: its foot `at` in the drop's radii, x toward the sun's side; its half width at its foot
  // (`wide`) and its height (`tall`) in radii; `soft`, the share of its width over which it fades, and `ends`, the share of its height;
  // `taper`, how much thinner it is at its top; `dark`, how far it goes to the dark). `edge`: the outline, soft and broken (the lead's order
  // of Dec 6, 5:14 AM MT): `far`, the share of its hiding the far side keeps, so the outline is lost there; `soft`,
  // the power its edge falls by; `slim`, the lone drop's width against its ball's, so it is narrower for its height.
  // `seen`: the bright body's light (the horizon's of light() times `horizon`, the greatest of its three) from under which the body is not
  // drawn at all, the drop being its thread's end only, to over which it is whole: by night no dark body stands.
  // `far`: the share of the
  // body's light its far side keeps, so the body is brightest on the sun's side and is no flat patch. `rim`: its light from the one sun (`light`), from where to where across the drop's radius
  // it stands (`from`, `to`), the fall round the drop from the far side to the sun's side (`side`, the cosine of
  // the angle from `dir`, the rim's middle, x toward the sun's side and y upward). `swell`: from which share of the
  // thread's swelling to which the body of glass begins. `swellOwn`: the share of the swelling's older make that is
  // kept under it. `on`: 1, the whole drop; 0 leaves the older make, for a look side by side.
  // `bodyPx`: a body shows by its size on the screen (the lead's order of Dec 6, 5:59 AM MT): the width of the drop's
  // own water in px of the layout's frame, from which (no body: the drop is its thread's end only) to which (the
  // whole body). One rule for every size and scene: the three sizes and the Map's far cloud fall under it alike.
  // `layoutBody`: the two sizes times this on each layout (the lead's D1142, Dec 13, 2026, row 503). On iPad only a
  // handful of drops reach the body's size (MEASURED in the kind rainbow, six frames of the loop: 6 to 16 a frame),
  // and a lone small body among threads read as a white upright bar or a teardrop. At 1.7 none of them stands and
  // the threads beside them are as they were. Desktop and iPhone keep the rule as it was, to the bit.
  // The scene's small lights on the rain (the lead's rulings of Dec 6, 2026, 6:37 and 11:40 AM MT: a short-lived
  // light such as the bolt's enters through light() and only there, in its falling places, and a stroke takes the
  // flash by its own distance from them). The rain takes the light's own all-round reading of them (lightNearRound,
  // ../light/env.ts; the ruling of 1:46 PM MT) at each drop's own place and adds it to the mark's light (`thread`)
  // and to the body's (`body`), in the light's own colour: the share of that light a mark shows. No lamp is the
  // rain's: with no small light by the rain the reading is 0 and the rain is as it was.
  // The share is the rain's part of a flash (the lead's ruling of 9:10 AM MT: 0.5 of the 10 in 100 the frame's mean
  // may rise by a stroke, law M10). MEASURED on thunderstorm's close-up, frame 1321 of the natural timetable, as
  // the frame's mean luma, on the round reading (Dec 6, 2:27 PM MT, over the light's seam 79c5df5a): 24.33 at
  // frame 242 with no flash, 25.30 in the flash with none of the rain's light; at 1.6 the rain's light adds 0.13,
  // which is 0.53 in 100 of the frame with no flash. With the six faced readings that stood before it, at noon:
  // 0.12 at 1.6, 0.15 at 2, 0.28 at 4 and 1.58 at 40, where the eye reads every mark as a white grain.
  // The lead's eye on the merged tree, Dec 6, 3:29 PM MT: at 1.6 on the body fat lilac grains stood among the
  // threads in a flash, and a dense white fringe in the first 60 px under the belly; neither is in the picture.
  // `body` is lowered alone, by eye, until no grain reads at 1:1; the threads' share is not moved. `under`: how far
  // a mark has fallen, metres, where it takes none of the small lights and where it takes them whole. `seen`: by
  // night, where the light shows no body, how far it has fallen where it is not seen yet and where it is seen whole.
  near: { thread: 1.6, body: 0.2, under: [0.03, 0.1], seen: [0.01, 0.09] },
  // The land under a boxed rain (fault 132; the lead's order of Dec 6, 1:35 PM MT): on the Map the rain does not hang
  // over a sea with no land. The land says the share of it that has come (0 to 1); under `from` the rain draws
  // nothing, and from there it comes with the land by a smooth step, whole when the land is whole: no step in a frame.
  land: { from: 0.8 },
  drop: { horizon: 6.0, warm: 0.75, far: 0.45, sea: 1.6, brown: 0.02, wedge: { at: [-0.1, -0.6], wide: 0.48, tall: 3.0, soft: 0.45, ends: 0.2, taper: 0.75, dark: 1.0 }, edge: { far: 0.35, soft: 2.0, slim: 0.85 }, seen: [0.05, 0.25], bodyPx: [0.95, 1.25], layoutBody: { desktop: 1.0, ipad: 1.7, iphone: 1.0 }, hide: 0.9, rim: { light: 0.5, from: -0.6, to: 0.9, side: [-0.9, 0.6], dir: [0.7, -0.7] }, swell: [0.05, 0.6], swellOwn: 0.0, on: 1.0 },
  bead: { fromMm: 1.0, draw: 2.6, drawSmall: 1.3, drawMm: [1.0, 1.9], dark: 0.55, cover: 2.0, white: 0.15, round: 1.95, apart: 0.29, light: 1.2, point: 1.5, low: 0.8, sun: 0.2, lens: 0.5, glass: 0.45, glint: { at: [0.5, -0.35], size: 0.36, light: 0.9 }, mark: { at: [-0.2, -0.05], size: [0.32, 0.45] },
    fleck: { hide: 0.0, at: 0.62, up: 0.25, wide: 0.2, tall: 0.9, rag: 0.6 } },
  // The teardrop: the head tapers upward over at least this many of its widths (the lead's ruling D57), and over the
  // way it goes while the shutter is open.
  head: 1.4,
  // The share of the layout's drops a level keeps, one number for every size (the lead's ruling of Dec 6, 2026,
  // fault 144 b): it reaches every list of the pool (./slots.ts, `slotInUse`), and the veil thickens by what is lost
  // (`veil.lost`).
  levelCount: { high: 1, medium: 1, low: 0.5 },
  // The drops in flight (./flight.ts): the slot list is cut by birth into at most `parts` runs, and a draw takes only
  // the runs that hold a drop the frame can show (about one slot in seven; the picture is the same to the pixel).
  // `marginShare`: the share of the loop a run is taken early and kept late, against the rounding of the shader's
  // own clock. `runTriangles`: the least triangles a run holds (the lead's ruling of Dec 7, 2026, 1:07 AM MT; it
  // takes the place of fault 144's count of runs by level): one number for every list, level and size. A frame
  // takes the runs its window touches, about the window's share of them and one more, so short runs spend draws
  // and long ones spend triangles out of flight; this number is where the two meet the fall's share of a frame.
  // `runMarks`: the least marks a run holds (the lead's ruling of Dec 7, 2026, 6:12 AM MT): the crowns, 64 triangles
  // a mark, were cut by `runTriangles` alone into more runs at `low` than the 32 the tree before it made of them.
  // `markTriangles` (LAB, row 625): the triangles of the rain's own mark, a card. The strokes read it to know how many
  // runs their list is cut into (the shaders' jarRuns): a miniature's one run takes its births that many times, once
  // round the loop and no more, so the drops of the run fall in the order they stand in.
  flight: { parts: 64, marginShare: 0.0005, runTriangles: 1800, runMarks: 144, markTriangles: 2 },
  // The coats of a mark (fault 185, the lead's ruling of Dec 7, 2026, 8:29 AM MT). The picture behind the glass is
  // the scene's ground and the front pass lays the same marks over it again, so a mark in the open is laid twice,
  // and once, bent, inside a glass. `oneCoat` names the live page (never a capture) that leaves the marks out of
  // the picture behind and lets the front coat count for two: in the open the sum is the same (two coats of a
  // premultiplied mark of cover a are one of cover a * (2 - a), its light by the same factor), inside a glass no
  // mark shows, and the page spends the behind pass's draws and triangles no more. MEASURED on a live iPhone at
  // `low`, 75 s: the page's median 101 draws and 158,658 triangles came to 90 and 140,638; 0 px differ in the open.
  // One page is named, by its size and its level in one word (the lead's word of Dec 7, 2026, 10:13 AM MT: the
  // table of nine given back for the one name).
  oneCoat: 'iphone low',
  // The veil (the lead's rulings D78, D107): the air under the cloud is full of drops too small to draw, and it dims
  // what stands behind it by the frame's visibility. Through `path` metres of the rain's oval the share that comes
  // through is exp(-3.912 * path * scale / visibility) (Koschmieder: 2 percent of contrast is left at the
  // visibility's distance). `scale`: the metres of a real shower one metre of the sculpture's rain stands for;
  // `clearM`: the visibility taken when the frame names none; `topM`: the height of the belly over the sea; `sky`:
  // the share of the sky's fills (light().zenith and light().horizon) the veil shows where it covers; `most`: the
  // most it ever covers; `zenith`: the share of that light taken from the zenith's fill, the rest from the
  // horizon's (small drops under the open sky show the sky above them). The veil is drawn before the streaks, so the
  // marks stand on it at their full light. `leanMm`: the column leans as a drop of this size leans by the law of
  // ./lean.ts, counted down from the births' own middle height, so in a wind the haze lies along the fall and meets
  // the sea where the drops land (under a hurricane's wind it stood plumb, apart from a fall at the cap).
  // Piece 8: Desktop 01's column stands 1.215 of the sky beside it (the column's median light a row over the
  // sky's left of it, 1.217 over the sky's right of it); `scale` and `sky` are fitted so the veil lifts the column
  // to 1.23 of the same still with the veil off (tests: read by the median, which the marks do not move).
  // `layoutSky`: the veil's light by layout, as a share of Desktop's: on the iPad and the phone the column stands
  // before a darker ground, and at Desktop's light it read as a pale haze over the marks.
  veil: { scale: 4000, clearM: 16000, topM: 0.22, sky: 4.0, most: 0.5, zenith: 0.8, leanMm: 2, layoutSky: { desktop: 1.0, ipad: 0.6, iphone: 0.55 },
    // The column has no edge (D193). `side`: the power by which the rain thins from the column's axis to the oval's
    // rim (0: a column of one density, whose rim shows as an edge); `foot`: the share of the column's height, from
    // the sea up, over which it comes to its full density; `top`: the share of its height from which it thins away
    // toward the belly.
    // `hide`: the share of what stands behind it the veil hides (none: it only adds light, as the marks do).
    // `lost`: the veil by level (kit/spec/MOTION.md 2.1: where the count is cut the veil thickens to keep the rain
    // reading as dense). ONE RULE: the veil's thickness a metre is taken 1 + lost * (1 / share - 1) times, `share`
    // the level's of the count (`levelCount`). At 1 the drops not drawn stand in the veil whole: half the drops, twice
    // the veil. At 0, or with every drop kept, the veil is the frame's visibility's alone. Fitted so the column under
    // the cloud returns at `low` the light it returns with every drop (MEASURED on iPhone's Now in thunderstorm,
    // frame 600, the mean of the column's box: 38.4 with every drop; at `low` 35.9 at 0, 37.3 at 1, 39.7 at 3).
    // `out`: a column the wind leans far stands out from under its cloud, over the open sky and the week's row, and
    // there a veil thicker than its drops reads as one flat pale band (the kinds' sweep of Dec 11, 2026, 3:41 PM MT:
    // Hurricane at the low level and under reduced motion). Between these two tangents of the veil's lean the rule
    // of `lost` gives way to the count's own: leaned past the second the veil is taken by the share of the drops
    // the level keeps, and under reduced motion by the share that law keeps (`reduced.countK`). A first form.
    // The same holds of a column thicker than its most (Hurricane's): its most is taken by the same share there, and
    // `soft.sideOut` is the power it thins by from its axis to its rim leaned past the second tangent, so the column
    // that stands out over the open sky is a haze with no edge and not a band (the lead's order of Dec 11, 2026, 6:41 PM MT).
    soft: { side: 2.0, sideOut: 4.0, foot: 0.6, top: 0.45 }, hide: 0.0, lost: 2.0, out: [0.5, 1.5] },
};

/**
 * The falling snow (kit/spec/MOTION.md 3.9, and 3.10 for the driving snow): the part `snow`, one thing under one id for
 * the kinds `snow` and `blizzard` (D48), drawn by ./parts.ts through the glass's own dress and so lit by light() alone.
 * Lengths are metres and times shown seconds unless a name says otherwise. Starting numbers, by eye beside the approved
 * picture `Showcase Snow` where a line says so; the others are MOTION 3.9's.
 */
export const SNOW = {
  /** Large flakes in the air by the snow's word (MOTION 3.9, Data). A frame with no word, or a word not listed, takes `word`. */
  count: { light: 15, moderate: 28, heavy: 50 } as Readonly<Record<string, number>>,
  word: 'moderate',
  /** Small flakes behind for each large one (MOTION 3.9: twice as many). */
  smallPer: 2,
  /**
   * The snow gives way to type (kit/spec/SCREENS.md 8, "Legibility over any sky"; `flakeKeeps` of ./parts.ts). `reach`: how many
   * of its own sizes about its middle a flake asks clear of a block of type, about its seen length along its path; that many
   * sizes on the frame is the fall its share is read by. `px`: a reach under the first, CSS px, keeps the flake whole on type,
   * from the second it gives way whole. One pair for every layout (the lead's ruling of Dec 8, 2026, 11:17 AM MT: 6 and 12): on
   * Blizzard at frames 0, 240, 480 and 600 the type's judge reads no run over its limit with it on the three sizes, and the
   * small far flecks still cross the type, so no box is cut in the stream. `fleck`: a driven fleck that keeps this share or less is
   * not drawn (the lead's ruling of Dec 8, 2026, 1:28 PM MT: scaled down under it, a fleck drew as a bright point beside the type).
   */
  type: { reach: 2, px: [6, 12] as const, fleck: 0.5 },
  /**
   * Tip to tip. MOTION 3.9's starting numbers are 8 to 15 mm and 2 to 4 mm; the picture is followed. MEASURED Dec 8,
   * 2026, 9:13 PM MT at the unit's close-up (the cloud as wide as the picture's, 1,300 px), the flakes' boxes in the
   * same crop of both: the picture's 30 to 93 px, the middle one 55; at 24 to 38 mm ours stood 36 to 78, the middle
   * 59.5 (the middle the picture's, the range not); at these 35 to 91, the middle 53. The small ones are the picture's
   * bits, 6 to 14 px there.
   */
  large: { sizeM: [0.017, 0.045] as const, depth: [-0.25, 0.5] as const },
  small: { sizeM: [0.003, 0.008] as const, depth: [-0.5, 0.1] as const },
  /** The fall's steady speed (MOTION 3.9: 0.2 to 0.4 m/s shown). A flake takes the whole number of falls a loop nearest its own. */
  fallMS: [0.1, 0.2] as const, tempo: 0.5, // `tempo` (Brandon, Dec 9, 2026: the snow falls too fast): the fall is this share of MOTION 3.9's 0.2 to 0.4, and the lean reads the fall as it was
  /** The sway side to side: its reach as a share of the flake's size (MOTION: 6 mm on a flake of 8 to 15) and its period (0.6 to 1.2 s real, at S 0.5). */
  sway: { perSize: 0.5, periodS: [1.2, 2.4] as const },
  /** The rock about the sight's line, degrees each way, and its period. */
  rock: { deg: 20, periodS: [1.6, 3.2] as const },
  /** The spin about the flake's own upright: turns a shown second (MOTION: 0.2 to 1 a real second), so it shows its six arms and then its edge. */
  spinPerS: [0.1, 0.5] as const,
  /** How far a flake at rest is turned from facing the eye, degrees each way: the turn it keeps under reduced motion, which has no spin. */
  restTurnDeg: 35,
  /** Reduced motion (MOTION 3.9): half the count, no spin. */
  reduced: { countK: 0.5 },
  /**
   * The lean (MOTION 3.9, Data): tan = the wind at the sculpture over the fall's speed, never over `mostDeg`. `share`:
   * how much of that tangent the path takes. The kit's law whole (1) leans every flake of the test instant's 6 mph
   * at the cap; the picture's flakes fall under their cloud with no lean to be seen, and the share is set by it.
   */
  lean: { mostDeg: 60, share: 0.05, calmMph: 6 },
  /** A flake comes out of the cloud and goes into the water by its own size: the shares of its fall over which it grows from nothing and goes to nothing. */
  ends: { grow: 0.1, melt: 0.08 },
  /**
   * The plain snow in a box under the Map's cloud (the carry's share, RAIN.box.share): it falls from the box's top to
   * its foot, the land, by that share, and the open fall beside it by what is left. `size`: the eye stands about twice
   * as far from the Map's cloud as from the cloud over the sea, so a small flake is drawn this many times its own size
   * (a starting number by eye on the Desktop frame: at 1 a flake was one pixel of 1,408; the driven fleck in its box is
   * about as large). The large flakes are left out there.
   */
  gap: { size: 2 },
  /**
   * The driving snow (MOTION 3.10; the same part with the kind's values): from `fromMph` of wind in the object's own
   * values the flakes cross their box with the wind. `speedMS`: the stream's speed at the blizzard's 35 mph (5.3 m/s
   * shown), which goes by the wind; `vary`: a flake's own share more or less; `scatterDeg`: about the wind, in depth;
   * `dropDeg`: under the level (the kit starts at 5 to 15; the approved Blizzard's streaks measure 18 to 20); `sizeM`: tip to tip. A driven flake is drawn as the
   * fleck the shutter leaves of it, a flat round soft body of `sides` sides turned to the eye: `wide` of its size
   * across, and along its path its size and its layer's `streak` of the way it goes in the shutter's time
   * (MOTION.shutterS); `blunt`: its outline (./flake.ts, `fleckTriangles`). The lead's eye on the first driving snow,
   * Dec 6, 7:56 PM MT: a near fleck was hard, bright and pointed at both ends, where the picture's near flake is a
   * soft blurred oval about three times as long as wide and the far ones soft dots. So a fleck is wider, shorter,
   * blunt, and whole over more of its body; the picture's shutter is shorter than a sixtieth for the near ones.
   * `layers` (MOTION 3.10: "6 depth layers", "flakes pass both in front of and behind the cloud", "far flakes cross
   * the frame slowly because they are far"): the object's box is the stream's section at its own distance from the
   * eye, and each layer is that section carried along the sight's lines to `atM` metres from the eye, so a near
   * layer's flakes are large and cross fast and a far one's are small and slow. The kit's starting 1 m to 30 m is
   * 0.7 m to 9 m here: by the picture the nearest flecks are larger than a flake at 1 m, and at 30 m a flake is
   * under a pixel. `share`: of the count; `deep`: a flake's own distance about its layer's, a share each way;
   * `sharp`: how soon from its edge inward the fleck is whole (1: only at its middle, the lens far from its focus;
   * 3: over its inner two thirds), by the glass's own forming with no vapour, so it blends with whatever is behind
   * it, the cloud too; `opacity`: the whole fleck's; `blurM`: what the lens adds to its size both ways; `bright`:
   * the frost's light, as a share of the falling flake's; `fill`, `facet`: the fleck's own of the frost's two, the
   * numbers it stood on (fault 157). By eye beside the picture, none exact.
   * `count`: the flecks a layout keeps in the air, and `levelCount` the share of them a layout keeps at a level: by
   * the table of draws a frame (config `tiers.budgets`, `maxDrawCalls`), since a fleck is a piece of the glass's dress
   * and a draw holds `perDraw` of them; so a fleck is drawn in the glass's one pass and not in the water's mirror.
   * The counts were sized Dec 6, 2026 on a frame without the snow of 86 draws on Desktop and 121 on iPad and iPhone.
   * MEASURED again by the tools' counter (`npm run draws`) on live pages of Now in the kind blizzard, Dec 8, 2026,
   * 7:48 PM MT, at `high`, `medium` and `low`: the frame without the snow draws 95 on Desktop at every level, 92, 70
   * and 70 on iPad and 67 on iPhone; the snow asked 104 to 118, 75 to 84 and 43 to 51 on Desktop (the most with it
   * 212, 179 and 146 of the table's 220, 180 and 140: over at `low`, fault 163), 37 to 49, 19 to 26 and 6 to 9 on
   * iPad and 14 to 17, 8 to 11 and 7 to 10 on iPhone, within their tables. `drawsMost` (fault 163, the lead's ruling of Dec 8, 2026, 7:00 PM MT): the
   * most draws the snow opens in a frame of the page at a level, a hard line whatever the count asks: Desktop's table
   * less the frame without the snow as it stands today, 95, and 3 to spare. Desktop's count at `low` is sized under
   * it (the lead's ruling of Dec 8, 2026, 9:16 PM MT: the count falls, the tail does not blink): 0.31 of the count
   * opens 41 to 42 draws with no fleck culled (0.33 opened 44), so at `low` the line holds nothing back. In the open fall iPad's and iPhone's counts open fewer draws than these at every level (at most 62,
   * 37 and 17, and 26, 19 and 17: a draw for each `perDraw` and one more for each of a layer's two lots), so there the
   * line is never met; in a box (`boxed.times`) a count is asked twice over at every level, and the line holds
   * that too. DESKTOP AT `medium`, Dec 12, 2026 (the lead's word of 2:37 PM MT): the frame without the snow had grown to 104 to
   * 107 draws (MEASURED: 181 a frame on two frames of the page at `medium`, 77 of them the snow's; 182 to 184 and 76 to 77 by
   * the vapour's count on a live page), over the table's 180. So the line at `medium` is the table less 107 and 3 to
   * spare, 70, and the count at `medium` is 0.6 of the whole: on the page it opens 66 draws on the same two frames, under
   * the line, so no fleck is held back there (0.5 opened 57 and read thinner by eye, 0.4 opened 44 and read sparse); on a
   * frame with no type to give way to the count alone asks 75 and the line holds, as at `high`.
   * DESKTOP AT `low`, the same day (the lead's ruling of 3:08 PM MT: the live range first, then by the table). MEASURED on a
   * live page of the tools at `low`, 27 frames over 15 s: 139 to 142 draws of the table's 140, the snow's 33 to 36 of them and
   * 106 without the snow on every frame; 14 of the frames were over the table. So the line at `low` is the table less 106
   * and 3 to spare, 31, and the count is sized under it as it was under 42 (0.22 of the count: with the line lifted no
   * frame asks more than the line, so no fleck is held back and none blinks). At `high` the same page read 213 to 219 of
   * 220, 109 without the snow: inside the table, and its line stands as it was sized on Dec 8.
   * FEWER, LARGER DRAWS, the same day (the lead's word of 3:42 PM MT: the way back at `low` is not the line). A draw holds
   * `perDraw` flecks, 24 from 8 (this dress's own list of pieces, the glass's `piecesMost` for one dress). MEASURED on the page at `low`, frames 300 and 420,
   * with the count as it stood on main (0.31): the same bytes as main's stills, and frame 420 draws 118 for 139, the snow's
   * 14 for 35. So the count comes back with no line moved: 0.5 at `low` (125 draws on frame 420, the snow's 21) and main's
   * 0.7 at `medium`. The lines stand as hard lines; no count meets them now, so no fleck is held back at any level.
   * (MEASURED by the tools' counter on the Map in the kind blizzard, Desktop `low`, Dec 8, 2026, 9:28 PM MT,
   * with the count asked once: 41 draws a frame at rest and 46 at the most, 13 of them the snow's, of the table's 140;
   * so twice over fits at `low` as at the others, and the Map's fall is one fall at every level). The falling snow opens 18 at most. `nearPass`: the pass a fleck nearer the eye than its object's box is drawn
   * in, after the glass, as in the glass's own pass (fault 156: drawn before the glass it cut a hole of its own shape
   * in it); it may add one draw to a frame, where a layer stands on both sides of the box's front. `view`: the
   * stream is placed across what the eye sees and `margin` times it, no wider, so every fleck counts; `ends`: the
   * share of the section's width and height a fleck comes and goes over at its sides, its top and the water.
   * `boxed`: the driven snow where the stage stands it in a box under a cloud (the Map; the lead's rulings of Dec 8,
   * 2026, 12:22 AM MT, on the rain's lab sheet): it falls from the box's top to the box's floor at `dropDeg` under the
   * level, in the world (on the Map's pitched view it reads about 19 degrees on screen), born across the upwind share
   * of the top only, so no fleck passes the box's downwind end; `size`: a fleck's size there as a share of the open
   * stream's (the kit's word for the Map's fall is fine, MOTION 8.2); `times`: the count by the snow's word (`count`,
   * `smallPer`: 84 at moderate) so many times at a level. The open stream's `dropDeg` is not this one. No approved
   * picture shows a driven fall under a cloud: the numbers are the lead's pick by eye, an assumption.
   * `streamM`: the width of the stream its speed is stated for, Now's box under the blizzard. A fleck travels its box by
   * the box's scale, its width over this one (the Map's 0.444 m of 3.6 m: 0.123 of Now's travel), so it can be followed
   * from frame to frame; its dash stays the world's length, the stream's own speed in the shutter's time (the lead's
   * rulings of Dec 8, 2026, 5:04 and 5:49 AM MT, on the rain's speed strip: at the world's speed every frame was a new scatter).
   * D648 (the lead's ruling of Dec 12, 2026, 6:07 PM MT, on the snow lab beside the picture): Desktop's count doubled at 0.7 of
   * the size, a fleck drawn longer along its way, the nearest and the farthest layers fewer, softer and fainter. Desktop's low
   * share is 0.3 so the blizzard's fullest frame stays under its line of draws and no fleck is held back.
   * D716 (the lead's ruling of Dec 12, 2026, 7:15 PM MT): iPad and iPhone at the finer size must still show a field, so their
   * counts rise by the room under their tables of draws (config tiers.budgets), each level's share sized by its own table. iPhone's
   * low keeps the count it had (40 flecks for 39): that frame stands over its table without the snow.
   */
  driving: { fromMph: 35, speedMS: 5.3, atMph: 35, vary: 0.3, scatterDeg: 12, dropDeg: [10, 22] as const, count: { desktop: 2000, ipad: 1000, iphone: 400 }, levelCount: { desktop: { high: 1, medium: 0.7, low: 0.3 }, ipad: { high: 1, medium: 0.6, low: 0.1 }, iphone: { high: 1, medium: 0.2, low: 0.1 } }, drawsMost: { final: Infinity, high: 122, medium: 70, low: 31 }, view: { margin: 1.1, ends: 0.04 }, passes: ['glass'] as readonly string[], nearPass: 'front' as const, sizeM: [0.0056, 0.0168] as const, wide: 0.28, blunt: 3.5, sides: 12,
    boxed: { dropDeg: 35, size: 0.277, times: { high: 2, medium: 2, low: 2 }, streamM: 3.6 },
    layers: { atM: [0.7, 1.1, 1.7, 2.6, 4.5, 9] as const, share: [0.012, 0.03, 0.16, 0.25, 0.288, 0.26] as const, deep: 0.2,
      sharp: [0.7, 0.8, 1.3, 1.6, 1.3, 1.0] as const, opacity: [0.28, 0.36, 0.75, 0.85, 0.45, 0.28] as const, blurM: [0.022, 0.009, 0.003, 0.0015, 0.003, 0.008] as const, streak: [0.12, 0.25, 0.7, 0.7, 0.5, 0.3] as const, bright: 0.5, fill: [0, 70, 0] as const, facet: 0.4 } },
  /**
   * The blizzard's two events on the open driving snow (MOTION 3.10; the frame's events), a first form. `gust`: "speed
   * x 1.4 ... for 3 beats"; `lull`: "speed x 0.6 for 4 beats". `speedK`: the stream's speed at the event's middle, times
   * its own; `beats`: the event's length. The speed goes by one smooth wave over the event that begins and ends at the
   * stream's own speed and adds no travel in all (it draws back a little on each side of its middle, `snowWind` of
   * ./snow.ts), so a fleck is where it would have been when the event ends and nothing jumps. The gust's "density x
   * 1.5" is not here: Desktop's table of draws has no room for half as many flecks again (`driving`, above). None under
   * reduced motion (MOTION 3.10: "no gust").
   */
  gust: { name: 'gust', speedK: 1.4, beats: 3 },
  lull: { name: 'lull', speedK: 0.6, beats: 4 },
  /**
   * The lay of the large flakes of the open fall, a table and no search: each takes a lane across (`across` of the width on from the
   * one before) and starts its fall `phase` on from the one before; a fall's own place moves it only by `jitter`, a share of the width
   * (the lead's ruling of Dec 9, 2026, 6:09 AM MT: at random places two alike flakes stood on one another and read as one doubled).
   */
  lay: { across: 0.7548776662, phase: 0.569840291, jitter: 0.03 },
  /**
   * The flake's shape, in shares of its size tip to tip: six arms, each a long ridged body `wide` across and `thick`
   * through with a point at each end and `rings` between them (each: where along its length, times its half width), with
   * pairs of lobes at `barbs` (where along the arm, how long) turned `barbDeg` from it, each `barbWide` across with its own
   * `barbRings`, and a six-sided plate `hub` of its size in radius at the middle. The approved Snow's flake at our size
   * shows about three pairs that can be told apart, the middle pair long, dark gaps between them and a stem as stout as
   * a lobe (the lead's rulings of Dec 9, 2026, 6:09 and 6:16 AM MT; with four or five pairs the arm read as a notched
   * blade), and a body thin enough that a flake seen edge on is a line and no lump. The
   * small snow is round grains, each of twenty faces split `grainSplit` times into four (twenty alone reads as a
   * six-sided chip at the close-up); `grain`: the share of a grain's size its glass bends by (the ice's bodies and the
   * embers' are fitted on it, so it does not follow the arm's width).
   */
  shape: { arms: 6, wide: 0.07, thick: 0.06, rings: [[0.12, 1], [0.6, 0.85], [0.9, 0.45]] as const, barbs: [[0.3, 0.1], [0.52, 0.17], [0.74, 0.09]] as const, barbDeg: 55, barbWide: 0.07, barbRings: [[0.6, 1]] as const, hub: 0.05, grainSplit: 1, grain: 0.06 },
  /**
   * The flake's glass (the glass's own dress, src/world/glass/dress.ts): a small solid with a body of frost. `floorM`:
   * the least radius a face bends by; `rim`, `rimThin`: its bright lines; `blur`: the share seen through it that is
   * soft light and no image; `edgeCoverPx`: its soft outline, and `grainCoverPx` the grain's (the flake's corners carry
   * a ridge's normals and the grain's a ball's, ./flake.ts, so the outline fades however the body is turned; flat
   * faces drew stepped edges); `glint`: the sun of light() on its faces; `reachM`: how
   * far behind it the picture is read. `frost`: the body, the glass's own vapour by formula as one mass that fills the
   * air the snow falls in (`massM`, its soft radius about the stage's origin; `perM`, what a metre of it takes), so
   * every flake holds the same frost: `cover`, the most it hides of what is behind the flake; `bright`, its light;
   * `fill`, its shares of light()'s zenith, horizon and sea; `sun`, the sun's share on the side that looks to it;
   * `facet`, how much a face turned from the sun loses. Its colour is light()'s alone. No bright line and no glint, and
   * a light under white (the same rulings): brighter than white the stage's bloom drew a glow about every flake, and
   * the picture's flakes have none. The horizon's light alone: the whitest Snow's light gives. Its ridge: a corner's
   * normal runs from the ridge to the arm's edge (./flake.ts), so with `facet` the flank that looks to the sun of
   * light() keeps the fill and the other loses it, a lit and a shaded side to every arm; the fill is larger by what
   * the shaded side loses, and under the bloom (the lead's ruling of Dec 8, 2026, 9:16 PM MT: no white bought with
   * bloom). The driven fleck keeps its own two (`driving.layers.fill` and `facet`), as it stood (fault 157).
   * `tint`: the flake's own body colour, what its frost keeps of the light's red, green and blue (the glass's own
   * word for a body's colour; the lead's ruling of Dec 8, 2026, 9:42 PM MT): Snow's light is the horizon's lavender
   * alone, and the approved flake is a cream crystal. Measured on the close-up beside the picture (the mean of the
   * body, the picture's 161, 160, 169): 169, 179, 220 without it, 166, 168, 175 with it and the facet at 0.8. The
   * falling flake and the grain alone: the fleck's dress takes none.
   * `night`: the flake by night (flakeNight, ./parts.ts). The colour was fit at Snow's own hour, the sun 1.78 degrees
   * under, where the horizon of light() is about 6.7 times as blue as red; by night it is about 2.3 times, and the
   * exposure is over four times the hour's, so the cream body stood yellow and as bright as at its hour over a dark
   * sky (MEASURED on Now at 22:00, Dec 11, 2026: 188, 192, 158 over a sky of 26, 35, 46). Under a sun height of
   * `fitSunDeg` (just under the hour's own, so Snow's page is as it was to the bit) the share is the exposure at
   * that height over the exposure now: the frost's light is `bright` times the share to the power `fall`, and its
   * body keeps the share of `tint` and what is left of `white` (a white body, the light's own colour). At 22:00
   * with these: 123, 134, 150. Starting numbers by eye.
   */
  glass: { floorM: 0.0002, rim: 0, rimThin: 0, blur: 0.6, edgeCoverPx: 2, grainCoverPx: 3, glint: { gain: 0, tight: 60 }, reachM: 0.06,
    frost: { massM: 4, perM: 20, cover: 0.85, bright: 0.8, fill: [0, 130, 0] as const, sun: 0, facet: 0.8, tint: [1.64, 1.56, 0.34] as const, night: { fitSunDeg: -2, fall: 0.75, white: 1 } } },
  /** Flakes in one draw: the pieces of the snow's own dress (the glass's `piecesMost` for one dress, at most GLASS.piecesCap). */
  perDraw: 24,
};

/**
 * The ice's fall (kit/spec/MOTION.md 3.11; the part `ice-fall` of the unit `ice`): the drips of the icicles and the sleet's
 * pellets, counted together, and the beads that lie on the plate of ice. Lengths are metres and times shown seconds
 * unless a name says otherwise. MOTION 3.11's starting numbers where it gives one; the others by eye beside the
 * approved picture `Showcase Freezing Rain and Sleet`, and none is exact.
 */
export const ICE = {
  /**
   * How many drips, drops and pellets together the loop carries at `atMmH` ("the 2.5 row of the table in 2.2, drips
   * and pellets counted together"); at another rate the count goes as the rain's own count does (./births.ts). By eye
   * on the picture: about 18 beads and twice as many streaks stand in the air of one still.
   */
  fall: { count: 80, atMmH: 2.5 },
  /**
   * The share of them that are pellets: "a mix gives 40%". Of the rest ("freezing rain alone gives drips and rain"),
   * `dripShare` of the whole are the icicles' drips (a dozen, about 16 icicles) and what is left is the freezing rain's drops.
   */
  pelletShare: 0.4, dripShare: 0.15,
  /**
   * A drop of the freezing rain: `sizeM` across, "falling as rain does here (about 2.1 m/s at the plate)", seen as the stroke it leaves; it is gone where it lands.
   * `lenM`: the stroke's own length, least to most by the slot's seed, and never under what the shutter draws of it. MEASURED beside the approved picture
   * at one icicle length (Dec 12, 2026, the close view, a frame 1408 px wide): its strokes are 21 to 38 px long where the shutter's fleck alone drew 8 to 17 px.
   */
  rain: { sizeM: [0.0006, 0.0014] as const, fallMS: 2.1, lenM: [0.021, 0.038] as const },
  /** Real gravity, m/s2; the picture's time runs at MOTION.S, so what is shown falls by this times S squared. */
  gravityMS2: 9.81,
  /**
   * A drip: a bead `sizeM` across swells at the top of its box, falls from rest, and where it lands on the plate
   * "spreads into a small star 6 to 10 mm wide that dulls over 2 beats". `falls`: how many a slot sheds a loop (a tip
   * bead "takes 1.5 to 4 s real to swell"); `long`: how much longer than wide the bead is while it falls; `starFlat`:
   * the star's height as a share of its width.
   */
  drip: { sizeM: [0.006, 0.012] as const, falls: 2, long: 1.25, starM: [0.006, 0.01] as const, starBeats: 2, starFlat: 0.12 },
  /**
   * A pellet: "1 to 4 mm, falling as rain does here (about 2.1 m/s at the plate), first bounce 30% of the fall", it
   * bounces "2 to 4 times, each bounce lower" (`lower`: each bounce's height as a share of the one before), then
   * skitters `skitterS` along its own way at `driftMS` and slower, lies "2 to 4 beats" and melts over `meltS`. In the
   * fall it is the fleck the shutter leaves of it. Under reduced motion "half the count with one bounce". `grow`: the
   * share of its fall over which it comes in at the top.
   */
  pellet: { sizeM: [0.001, 0.004] as const, fallMS: 2.1, bounce: 0.3, lower: 0.45, bounces: [2, 4] as const, driftMS: 0.06, skitterS: 0.4, lieBeats: [2, 4] as const, meltS: 0.5, grow: 0.1, reduced: { countK: 0.5, bounces: 1 } },
  /**
   * The beads that lie on the plate: `count` of them, `sizeM` across and `flat` high for their width, within `reach`
   * of the plate's radius of its middle. They lie still (the plate does not ride the swell yet).
   */
  beads: { count: 96, sizeM: [0.003, 0.01] as const, flat: 0.55, reach: 0.9 },
  /** A pellet or a drip that comes down further than this share of the plate's radius from its middle meets the open water and is gone. */
  onPlate: 0.96,
  /**
   * A stopped fall (the lead's ruling D552 of Dec 11, 2026): the stage keeps the fall of a weather that ended for
   * `heldBeats` and then drops it (the stage's own FALL_HELD_BEATS; tests/rain-ice.test.ts holds the two equal),
   * which is short of the "2 to 4 beats" a pellet lies. So what is left of the fall on the plate melts out over the
   * hold's last `meltBeats`, by the beats since the stop as the stage says them: whole until then, none at the hold's
   * end ("melt into the wet glaze", MOTION 3.11; "no object appears or vanishes in a single frame").
   */
  stop: { heldBeats: 1.875, meltBeats: 0.5 },
  /**
   * A fall that leaves with its page (an unform that says its weather is born no more: Now to This Week under the
   * ice): its object is gone at the unform's end, so what lies, the beads, the pellets at rest and the drips' stars,
   * thins from this share of the unform to none at its end, and is not cut in the frame the object leaves.
   */
  leave: { fromShare: 0.5 },
  /**
   * The fall in a box under the Map's cloud (the stage's gap): it runs from the box's top to its foot and is gone at
   * the land, the pellets again and again as the drops do. `size`: the eye stands about twice as far from the Map's
   * cloud as from the cloud over the plate, so each body is drawn this many times its own size (a starting number by
   * eye on the Desktop frame: at 1 a pellet was one pixel of 1,408). `fromShare`: the share of the carry into the box
   * from which the bodies come in, none there, whole at rest (READ on Ice, Now to the Map, Desktop: the stage first
   * says the gap at beat 3 of the move, where its share is 0.84375, so the fall in the gap is not there whole in one frame).
   * `openFrom`: the share of the carry from which the open fall under the travelling cloud shrinks, whole there and
   * none at `fromShare` (READ on the same move: the share is 0.5 at beat 2, where the plate is gone and the cloud
   * stands over the land; before the mend the open fall stood whole to beat 3 and was cut there in one frame).
   */
  boxed: { size: 2, fromShare: 0.85, openFrom: 0.5 },
  /**
   * The water's bodies (drips, marks, beads) through the glass's own dress, with a thin body of the snow's frost at
   * `cover` (clear glass alone reads as a dark hole against this kind's dark sky); the pellets and the drops take the
   * frost whole. `frosted`: that frost and its glass, the ice's own: the numbers the snow's flake stood on when the ice
   * was fitted, so a change of the flake's dress does not move the ice (the lead's ruling of Dec 8, 2026, 4:41 PM MT).
   * `fill`: the frost's shares of light()'s zenith, horizon and sea. By the horizon's light (9 and 70, the flake's of
   * that day) the beads on the plate stood as saturated blue dots where the approved beads are clear with white
   * sparks: Ice's horizon of light() is far bluer than its zenith. MEASURED on the close-up, frame 930, Desktop, the
   * mean of the beads' pixels: 115, 142, 204 by the horizon, 120, 152, 184 by the zenith alone, over a plate of 135,
   * 144, 156; with no frost the bead is a dark dot (74, 98, 125), by the sea's light or the sun's it is no lighter. So
   * the frost is lit by the zenith alone, what a body lying face up looks to. No tint. A starting number by eye.
   */
  glass: { floorM: 0.0002, rim: 30, rimThin: 3, blur: 0.6, edgeCoverPx: 1.2, glint: { gain: 120, tight: 60 }, reachM: 0.06, cover: 0.25 },
  frosted: { floorM: 0.0002, rim: 14, rimThin: 3, blur: 0.6, edgeCoverPx: 1.2, glint: { gain: 60, tight: 60 }, reachM: 0.06,
    frost: { massM: 4, perM: 20, cover: 0.85, bright: 1, fill: [70, 0, 0] as const, sun: 0.5, facet: 0.7 } },
  /** Bodies in one draw: the glass's pieces of one mesh (GLASS.piecesMost). */
  perDraw: 8,
};

/**
 * Smoke's embers (MOTION 3.14: "20 to 40 embers in the air, rising and drifting at 0.3 to 1.0 m/s, each living 1 to
 * 3 s", "half the embers" under reduced motion; "embers rise, wander, flicker and die" and "do not rise in straight
 * lines"). Each is a crumb of the smoke sun's own coal: a small glass ball through the family's own dress of that sun
 * (METHOD line 73), so its colour and its light are the sun's and none of these numbers is a colour. `count`: slots a
 * level; `reducedK`: the share kept under reduced motion; `slots`: the slots' law (./slots.ts, slotsAlone), its
 * `crownShare` here only how far apart the sizes stand; `lifeS`, `riseMS`: the kit's lives and the rise; `driftMS`:
 * how fast the wind's across share carries them; `stride`: how far across the box each next birth of a slot stands;
 * `bornOver`: the lowest share of the box's height an ember is born at, so that none stands so near the water that it
 * would light it by a level of 255 (reckoned Dec 7, 2026: under one level, so none is entered in light()); `wander`:
 * the path's swing, its rate and how much faster it swings in depth; `flicker`: the share of its width an ember loses
 * and how often; `dieShare`: the last share of its life over which it goes out; `sunM`: the width asked of the
 * family's sun, wide enough that the widest grain lies whole inside that sun's coal (a grain is the sun's ball made
 * smaller about its middle, so a grain is coal all through); `perMm`: a grain's width for a slot's size (the widest
 * about 10 px on Desktop, the least over 2 px before it dies); `edgeCoverPx`: its soft outline; `passes`: where it is
 * drawn.
 */
export const EMBERS = {
  count: { high: 24, medium: 16, low: 8 }, reducedK: 0.5, slots: { crownShare: 0.05, areaM: [1, 1] },
  lifeS: [1, 3] as const, riseMS: [0.32, 0.6] as const, driftMS: 0.5, stride: 0.618, bornOver: 0.2,
  wander: { m: 0.04, hz: 0.6, deep: 1.7 }, flicker: { share: 0.4, hz: 5 }, dieShare: 0.3,
  sunM: 0.046, perMm: 0.0085, edgeCoverPx: 2.5, passes: ['glass'] as const,
  // The gust. kit/spec/MOTION.md 3.14, Events: "`gust`, smoke × 1.5 for 3 beats and embers streak, 2 per schedule."
  // Reduced motion: "smoke at half speed; half the embers; no `gust`." A FIRST FORM, on the lead's order of Dec 11, 2026,
  // 1:13 PM MT: while the event runs each ember is drawn longer along its own way through the air (its rise and the
  // wind's drift, the drift `speedK` times its own as the smoke's is), and nothing of its path, its count or its light
  // changes. `name`: the event's name on the frame. `long`: the streak's length in the ember's own widths at the
  // gust's height. `rise`, `fall`: the shares of the event the streak grows over and shortens over.
  gust: { name: 'gust', long: 4, speedK: 1.5, rise: 0.25, fall: 0.35 },
};

/**
 * The pillars' bubbles (the part of this name, This Week: kit/spec/MOTION.md 7.4, "Bubbles rise inside each pillar",
 * "A bubble climbs in 3 beats"; approved 03: fine bright specks, thick along both walls and into the dome, of unequal
 * light, warm by the lit wall and less warm by the other). Each is one small soft round of light drawn after the
 * glass, lit by light() alone. They stand in the stage's part named pillars (the specks have no
 * object of their own and go wherever a pillar goes). `perM`: specks for a metre of a pillar's height (a taller day
 * holds more); `pool`: the seeded slots a pillar reads, `most`: the specks the one buffer holds; `reducedK`: the share
 * of them under reduced motion (the tube's "Bubbles at half count", MOTION 7.3, read for the pillars as well).
 * `climbBeats`: the beats of one climb, foot to the dome's crown; a slot is born as many times a loop as whole climbs
 * fit in it, so the loop closes. `slow`: how the climb slows toward the crown (1: even; higher: the specks gather
 * under it). `wall`: how the specks crowd to the wall of the round section (2: even over the section; higher: to the
 * wall), `inner`: the wall's own radius as a share of the pillar's; `rim`: how they crowd round it to the two walls
 * the eye sees (1: even round the pillar; higher: into its left and right rims, few across its face); `soft`: the
 * width of a speck's soft round fall, in its own widths. `sizeM`: a speck's width, least to most, `light`: its light,
 * faintest to brightest, by the same seed (the larger the brighter) and `skew`: how far that seed leans to the small
 * and faint. A speck narrower than a pixel of the screen is drawn one pixel wide with its light taken down by the
 * square of its share of that pixel (BUBBLE_VERT), so where a pixel is wider than `sizeM` (0.7 to 0.8 mm at the
 * pillars' depth on the three layouts) the smaller speck reads as the fainter one: a dust.
 * `ends`: the share of the climb over which it comes and goes. `stride`, `pillar`: the golden steps that
 * part one birth from the next and one pillar from its neighbour. `key`: the share of light()'s sun a speck gives
 * back where it stands to the sun's side of its pillar; `fill`, `far`: on the other side, the share of light()'s
 * zenith and the share of that sun's share (warm too, only less). `lift`: how far toward the eye a speck is drawn, in
 * pillar's widths, so it clears its own pillar's glass and is still hidden by what stands nearer.
 * `out` (LAB, D1625, row 565): a pillar that is still rising or sinking holds fewer and fainter specks. By how far its
 * crown stands out of the water (its top over its own height: 0 at the water line, 1 at rest), `born` is the share of
 * the specks that are there at all and `light` the share of their light, each eased between its two shares of the way.
 */
export const BUBBLES = {
  perM: 6400, pool: 2640, most: 14000, reducedK: 0.5, slots: { crownShare: 0.05, areaM: [1, 1] },
  climbBeats: 3, slow: 1.3, wall: 12, inner: 0.96, rim: 8, soft: 2, sizeM: [0.0003, 0.00072] as const, light: [0.08, 1] as const, skew: 5,
  ends: 0.08, stride: 0.618, pillar: 0.381, fill: 80, key: 5, far: 0.4, lift: 1.2, pass: 'front',
  out: { born: [0, 1] as const, light: [0, 1] as const },
};

/**
 * The tornado's spray (the part `tornado-spray`; kit/spec/MOTION.md 3.19: "a ring of spray at its foot", which "whirls
 * the same way and throws droplets up and out that fall back"). A FIRST FORM (the lead's order of Dec 11, 2026,
 * 1:13 PM MT: a part that runs in place of the flat box, below the bar): specks of light through the pillars' own
 * speck program (BUBBLE_VERT, no shader text of its own), in the stage's box about the funnel's foot. Two kinds by a
 * speck's seed. The mound: wide soft specks low on the water, from the foot out. The thrown: small bright specks that
 * leave the foot, rise and fall back further out. Every length is a share of the box (its half width across, its top
 * in height), so the spray is one spray on every size. `count`: the specks of a level; `reducedK`, `reducedHigh`: the
 * share of them and of their height under reduced motion ("the spray low and soft"). `lifeBeats`, `lifeK`: a speck's
 * life in beats, shortest to longest by its seed. `turns`: the ring's whole turns a loop, counterclockwise from above
 * (the near face goes left to right); `swing`: the further turn a speck makes in its own life; `stride`: the golden
 * step round the ring from one birth to the next. `foot`: where the specks leave, as a share of the half width;
 * `ends`: the share of a life over which a speck comes and goes. Of a kind: `reach` how far out it ends, `high` its
 * height in box tops (the thrown: least to most by the seed), `size` its width in box widths, `light` its light, both
 * least to most. `share`: the thrown's share of the specks. `spread`: how far the mound drifts out in a life.
 * `fill`: the share of light()'s zenith a speck gives back; of light()'s sun it gives the share the pillars' specks
 * give on their far wall (every speck is handed the side away from the sun, so the ring is lit evenly: drops throw
 * the sky's light every way). No lamp, no colour of its own. `soft`: the width of its soft round fall in its own widths.
 */
export const SPRAY = {
  count: { high: 1400, medium: 840, low: 460 }, reducedK: 0.5, reducedHigh: 0.5, slots: { crownShare: 0.05, areaM: [1, 1] },
  lifeBeats: 2, lifeK: [0.6, 1.4] as const, turns: 1, swing: 0.12, stride: 0.618, foot: 0.18, ends: 0.2,
  mound: { reach: 0.75, spread: 0.3, high: 0.8, size: [0.02, 0.06] as const, light: [0.01, 0.03] as const },
  thrown: { share: 0.4, reach: 1.0, high: [0.5, 2.2] as const, size: [0.002, 0.008] as const, light: [0.06, 0.3] as const },
  // The spray's two events (MOTION 3.19; the frame's `events`), a first form. `gust`: "the spray ring widens by a third for
  // 3 beats": `wide` more reach, risen over the first `rise` of the event's share and eased back over its last `fall`.
  // `touch` (`funnel.touch`): "the spray ring bursts out as it touches": from the touch (the event's `touchBeats`, the
  // stage's own instant in src/motion/eventLines.ts) to the event's end the ring stands `wide` wider and its specks fly
  // `high` higher, out within `out` of that time and easing back over the rest. `before`: the share of the spray that
  // stands before the touch: 1 while the world's funnel stands at the water through the event and does not lower.
  gust: { name: 'gust', wide: 1 / 3, rise: 0.25, fall: 0.35 },
  touch: { name: 'funnel.touch', touchBeats: 3, wide: 0.5, high: 0.6, out: 0.15, before: 1 },
  fill: 30, soft: 2, pass: 'front',
};

/**
 * THE RAIN'S FIELD ON THE MAP (approved 09; the lead's rulings of Dec 8, 2026, 2:31, 5:03, 5:16 and 5:47 PM MT): the
 * grain that lies in the milk under a rain cloud, and the band under a storm cell. Its numbers are the rain's; the land
 * lays and draws it through its own burst's maker (src/world/land/burst.ts, the form of its cell's burst: the specks'
 * reach and depth as shares of the body's width, how they gather to the middle, a speck's width, the wide soft ones at
 * the middle (cores), its light and its place as shares of that width), rigid with the land in a move and laid again
 * only at rest. `count`: the grain's specks on a layout (`specks` is the most, the body's room); `by`: what a layout
 * sets its own; `band`: what the band sets its own.
 * Desktop's grain stands east of the milk's middle (the land's glow, `MAP_CLOUDS.cloud.glow`), so the field runs longer
 * to the west as the picture's does, with a soft white heart from its two cores; iPad's and iPhone's lie on the milk's
 * middle, even and without a heart (their pictures' have none there). The band lies through the cell's burst (the
 * land's `MAP_CLOUDS.cell.burst` place), its middle to the west of it: where that burst moves, the band's place follows.
 */
type Field = { reachShare: number; deepShare: number; gather: number; sizeM: readonly [number, number]; fall: number; cores: readonly (readonly [number, number])[]; gain: number; sideShare: number; nearShare: number };
export const GRAIN = {
  specks: 12000, count: { desktop: 12000, ipad: 8000, iphone: 6000 } as Record<string, number>,
  reachShare: 0.6, deepShare: 0.4, gather: 1.2, sizeM: [0.0005, 0.003] as readonly [number, number], least: 0.3, fall: 0.9,
  cores: [[0.1, 0.03], [0.05, 0.07]] as readonly (readonly [number, number])[],
  light: [0.25, 0.7, 1.0] as readonly [number, number, number], gain: 9, soft: 0.2, core: [0.6, 1.5] as readonly [number, number], leastPx: 1.1, liftM: 0.002, sideShare: 0.195, nearShare: 0.02,
  by: {
    ipad: { sideShare: 0.28, nearShare: 0.2, reachShare: 0.5, deepShare: 0.7, gather: 0.6, sizeM: [0.0004, 0.0014], fall: 1, cores: [], gain: 12 },
    iphone: { sideShare: 0.33, nearShare: 0.12, reachShare: 0.45, deepShare: 0.6, gather: 0.6, sizeM: [0.0004, 0.0014], fall: 1, cores: [], gain: 12 },
  } as Record<string, Partial<Field>>,
  band: { specks: 5000, reachShare: 0.4, deepShare: 0.11, gather: 0.7, sizeM: [0.0003, 0.0012], cores: [], light: [0.1, 0.45, 1.0], gain: 7, sideShare: 0.03, nearShare: 0.15 } as Partial<Field> & { specks: number; light: readonly [number, number, number] },
};
