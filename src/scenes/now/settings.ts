// Named settings of the shared Now stand-in stage (every kind's Now): the sizes
// of boxes no config key gives. Starting numbers, chosen by eye on the three Now pictures; none
// is measured but the plates' middles and the icon's two. They go when the built parts bring their own shapes.

import type { Layout } from '../../core/config';
import { SIZE_RING } from '../../motion/settings';
import { easeOverBeats } from '../../motion/ease';

/** The sculpture's depth as a share of its width. */
export const SCULPTURE_DEPTH_SHARE = 0.5;

/** The hours marked on the ring, one box each, at their clock positions. */
export const RING_HOURS = 12;
/**
 * LAB, the ring's entrance (Brandon's words of Dec 9, 2026, 12:41 PM MT; the lead's order of 12:46 PM MT), in beats of the move that
 * brings the ring (the move that takes it away reads the same clock backward). `ringFrom`, `ringBeats`: the tube arrives once the
 * room is made (src/motion/settings.ts, `SIZE_RING.room`). `seatsFrom`: the first hour takes its seat once the tube is whole;
 * `seatApart`: the beats from one seat's start to the next, in the ring's order from NOW; `seatBeats`: one seat's `form`.
 * THE CASCADE (the lead's ruling of Dec 9, 2026, 4:03 PM MT): a seat is three starts long, so at most `RING_SEATS_AT_ONCE` seats
 * form at any instant and the tube opens under no more than that many; the hours' part lasts eleven starts and one seat, 2 beats as
 * before (the lead's bound: 3), so the move's length and its room stand. A longer seat wants a longer room: the keeper's bound on
 * the camera's step (tests/motion-stage.test.ts, `FASTEST` 4.2 against the swell's 1.5) holds while the whole move is no longer
 * than 2.8 times its room, and the room is 2. THE MARK COMES FIRST (the lead's ruling of
 * Dec 9, 2026, 4:53 PM MT): once the room is made the NOW mark forms alone on open sky (`ringFrom`, `markBeats`: its own `form`);
 * only when it stands whole is the glass drawn out of it (`tubeFrom`), so the light is the seed of the ring and covers both ends
 * of the tube; then the hours. The way out reads it backward: the mark unforms last.
 * THE BASE (the lead's rulings of 5:08 and 7:13 PM MT): room 2, the mark's part half a beat and its gathering the whole of it
 * (`markFormBeats`: half a beat, so the light rises by small steps and no frame of it pops; a quarter was too quick for the
 * frame's bar), the glass 1.5, the hours 2: 6 beats.
 * THE LIGHT'S WAYS (the lead's rulings of 5:54 and 5:58 PM MT): the NOW light is handed no vapour: it gathers and leaves by its
 * opacity alone, so it dims and shrinks together and is round on every frame (src/world/small/arrival.ts: a body with clear glass
 * thins from its outline inward and its light goes with it). It gathers over `markFormBeats`, leaves over the whole of `markBeats`,
 * and gives way to the hour that stands at its own seat over that seat's `seatBeats`, a cross and no cut: at rest that hour's
 * sculpture covers it. `markUnderDeg`: how far from a seat's middle on the circle the light may stand and still be under it (STATED,
 * not measured: half an hour's box seen from the centre, 7.8 degrees, less the ball's own 2.2); further off it stays. `seatWordsAfter`: the
 * share of a seat's `seatBeats` after which its words begin, so no word stands before its sculpture is seen; they are whole with it.
 * LAB CELL, THE FIRST GLASS IN ONE GESTURE (the lead's cell of Dec 10, 2026, 12:35 PM MT and his four terms of 12:46 PM MT, row 353;
 * the clocks alone, no dress; no head). (a) The first bead no longer stands alone on the sky for half a beat: its first frame is the
 * first at which no thing of the room has more than 2 px left to travel (`ringFrom`: at 30 frames to the beat the first light is 3
 * frames before the room's rest; MEASURED on lab340j's frames 61 to 65: the page's own width has 4, 3, 2, 1 and 0 px left), it grows
 * on every frame of its `markFormBeats` and the head leaves it on the frame after it is whole. (b) The run is what is left: the head's
 * clock starts as the room comes to rest (`tubeFrom` is the room) and runs `ringBeats` in one swell, slow out of the bead and slowing
 * into the close, handed as a real number of the turn (the lead's ruling of Dec 10, 2026, 1:33 PM MT: the dress draws the head where it is
 * told, so no table of whole paces stands between the swell and the glass). (c) THE CLOSE: the head no longer eases to a stop on the seat, its round
 * end pressed on the tail's round end: the one swell carries it through home to the arc's whole share, so it passes the tail's end
 * at pace and comes to rest inside the closed tube while the last ticks grow. `headBeats`, `ticksBeats` and `RING_CLOSE_SHARE` are
 * not read by the stage in this cell (they stand for the tests' sake, which name what the cell changed).
 * LAB CELL swell2 (2:31 PM MT): (b) and (c) are turned by `RING_RUN` below: the run's ease ends at the join, and `ringBeats` is the whole of it, ticks and all.
 * LAB CELL ticks' time 1 (the lead's D439 of Dec 10, 2026, about 9:14 PM MT, row 353; no head): `ringBeats` 115 / 60 to 2, so that what is left of the share after
 * the join, in which the last ticks grow, runs four film frames (122 to 126) where it ran one and a half; the join and the run to it are not moved,
 * and the ring is whole on the frame the first seat begins.
 * LAB CELL ticks' time 2 (the same word; no head): `RING_RUN.joinBeats` 56 / 30 to 54 / 30, the join two film frames sooner (120), so the last ticks have six
 * frames; the run to the join is two frames shorter and a hair quicker for it.
 */
export const RING_ENTRANCE = { ringFrom: 28 / 15, markBeats: 0.5, markFormBeats: 0.2, tubeFrom: 2, ringBeats: 2, headBeats: 1.3, ticksBeats: 0.2, seatsFrom: 4, seatApart: 1 / 7, seatBeats: 3 / 7, seatWordsAfter: 0.3, markUnderDeg: 5 } as const;
/**
 * LAB CELL, NO LIGHT AT NOW (the lead's cell of Dec 10, 2026, 9:00 AM MT, row 353; no head): the light at NOW's seat is not drawn
 * (`light` 0: its opacity and its radius' share are handed 0), and the tube's round cap alone starts at NOW's seat in the light's own
 * part of the clock and leads the glass round. `stepShare`: the drawn share the arc is held at while its first bead grows, one of the
 * small sculptures' 240 steps of the turn (src/world/small/settings.ts, `RING_ARC.steps`); the bead's own share of its size is handed
 * beside it as `values.cap` (the small sculptures' lab patch of 9:45 AM MT: read at the first step alone, 0 nothing, 1 the whole bead).
 * Arriving the bead grows over the light's `markFormBeats`; leaving it goes out over `capOutBeats` (3 frames at 30 a beat) as soon as
 * the tube has unwound to it, so nothing stands alone on the sky longer. `capFrom`: the bead's share of its size on its first frame
 * and on its last (the lead's cell of 10:41 AM MT: no speck; under about 0.35 the bead is under 6 px across on iPad and not round,
 * MEASURED on lab/markBase12's frames 69 to 72); between `capFrom` and 1 it runs by the same clock. `near`: the share of the bead's
 * own clock under which the bead is not there: a hair of arithmetic is not a frame (on the page the way back's clock reads
 * 2.4000000000000004 at the bead's end of 2.4, and the bead stood one frame more at `capFrom`; MEASURED on lab/markBase13, frame 306).
 */
export const RING_CAP = { light: 0, stepShare: 1 / 240, capOutBeats: 3 / 30, capFrom: 0.4, near: 1e-9 } as const;
/**
 * LAB, THE CLOSE (the lead's ruling of Dec 9, 2026, 5:08 PM MT, point 5): the arc's head stands at `headTurnDeg` times the drawn
 * share (src/world/small/index.ts, `arcAt`: one turn, three of the tube's radii and the ticks' wave; the small sculptures' numbers,
 * held to theirs by tests/stage-ring-cascade.test.ts). Over `RING_ENTRANCE.headBeats` the head eases only as far as `pastHomeDeg`
 * past home, the NOW ball's own radius on the circle, so it is seen to slow into the ball and the easing's end is the close itself;
 * the rest of the share, in which nothing but the last ticks behind the head grows, runs out over `RING_ENTRANCE.ticksBeats` after
 * it, inside the glass's own `ringBeats` (the lead's ruling of 5:17 PM MT): the hours' part opens on a whole ring, ticks and all.
 */
export const RING_CLOSE = { headTurnDeg: 360 + 18 + 3 * (7 / 183) * (180 / Math.PI), pastHomeDeg: 0.95 * (7 / 183) * (180 / Math.PI) } as const;
/** LAB: the drawn share at which the glass is closed: the head one ball's radius past home. */
export const RING_CLOSE_SHARE = (360 + RING_CLOSE.pastHomeDeg) / RING_CLOSE.headTurnDeg;
/**
 * LAB CELL swell2, THE RUN ENDS AT THE JOIN (the lead's order of Dec 10, 2026, 2:31 PM MT, row 353; no head). `capsShort`, `capDeg`: the
 * dress makes the two round ends one tube once the head stands within `capsShort` caps of home, a cap `capDeg` of the turn long
 * (src/world/small/index.ts, `arcAt`, `joined`; the small sculptures' numbers, held to theirs by tests/stage-ring-run.test.ts).
 * `joinBeats`: the run's length, from `RING_ENTRANCE.tubeFrom` to the join (56 film frames at 30 a beat: the join falls on film frame
 * 122, a whole frame). `landBeats`, `landSteps`: the landing, a second small swell of `landSteps` of the dress's steps over the run's
 * last `landBeats`, ending at the join; the run's own swell carries the rest and ends half a landing before the join, so the head's
 * way a frame is under 4 px on iPad over its last four frames and never rises on the way down (by the sum, the same test). What is
 * left of the share after the join, in which only the last ticks behind the head grow, runs out in what is left of `ringBeats`.
 * LAB CELL the join's time 1 (the lead's D448 of Dec 10, 2026, about 10:25 PM MT, item 2; no head; over the small sculptures' union patch):
 * `capsShort` 2 to -0.95, so the run and its slow landing end where the head rests (`RING_CLOSE_SHARE`) and the head crosses the union of
 * the two round ends at the landing's pace, not in one frame of the ticks' swell.
 * LAB CELL the join's time 2 (the lead's D449 of Dec 10, 2026, 10:46 PM MT, item 2; no head): `joinBeats` 54 / 30 to 55 / 30, the run one film
 * frame longer (the head at rest on film frame 121), which brings the pace's change a frame and the head's place at the whole bead back under their bars.
 * LAB CELL the marks close up (the same word, second half; no head): `marksLeadBeats`, how long before the join the last ticks' part of the share
 * begins, so the ticks behind the head go on growing while the head lands inside the closed tube and no film frame stands still between the tube's
 * close and the last tick: 4 / 30, the film frame before the one on which the eye finds one tube. The head itself stops where it stopped (`RING_CLOSE_SHARE`).
 */
export const RING_RUN = { capsShort: -0.95, capDeg: (7 / 183) * (180 / Math.PI), joinBeats: 55 / 30, landBeats: 6 / 30, landSteps: 2, marksLeadBeats: 4 / 30 } as const;
/** LAB: the drawn share at which the dress joins the two round ends. */
export const RING_JOIN_SHARE = (360 - RING_RUN.capsShort * RING_RUN.capDeg) / RING_CLOSE.headTurnDeg;
/** LAB: the most seats that form at one instant: a seat's length in starts. */
export const RING_SEATS_AT_ONCE = 3;
/**
 * LAB CELL, THE HOURS COME WITH THE GLASS (the lead's D1439 of Dec 13, 2026, 6:37 PM MT, term 3; lab only, no head; the frame seat's
 * lines in the stage's file). MEASURED on a visitor's own window, Desktop made iPhone in one step: the ring's glass stood whole and
 * EMPTY from about 0.57 to 0.77 of the move, because the first seat waited for the whole ring (`RING_ENTRANCE.seatsFrom`). Here each
 * hour begins its `seatBeats` when the head of the glass passes its seat, so no whole empty ring ever stands; the head's run is not
 * touched. `ringDrawnAt`: the drawn share `since` beats after `RING_ENTRANCE.tubeFrom` on the way in (the stage's own sum, the bead
 * standing). `seatFromBeats`: the beat of the entrance's clock at which the head stands `turnDeg` round from NOW's point, clockwise
 * (0 to 360; found by halving, to a thousandth of a film frame). `on`: false gives the entrance as it was.
 */
export const RING_WITH_GLASS = { on: true, forwardBeats: { iphone: 0.7, ipad: 0.35 } } as const;
/**
 * LAB CELL, THE FIRST GLASS COMES SOONER (the lead's D1589 item 4 of Dec 14, 2026, 1:09 AM MT; lab only, no head). MEASURED on a visitor's
 * own window, Desktop made iPhone (walk jk16 on the lab of 1930e3a4): the move runs 7.9 s and nothing of the ring is seen before 2.3 s,
 * because the whole entrance waits for the room (`RING_ENTRANCE.ringFrom` 28 / 15 and `tubeFrom` 2 of 6 beats; src/motion/settings.ts,
 * `SIZE_RING.room` 2). `forwardBeats`: how many beats sooner the entrance's whole clock runs (the first bead, the glass, each hour and its
 * words alike), so the ring is drawn while the room is still being made; the way out reads the same clock backward, so there the ring
 * begins to go that many beats later. 0 gives the clock as it was. With 1.5 the first bead begins on beat 11 / 30 and the glass on 0.5.
 * BY THE RING'S OWN LAYOUT (Dec 14, 2026, lab only): MEASURED on a visitor's own window at iPad with 1.5 both ways (walks jk19 and jk90
 * on the lab of 7fdc145c), the room carries the ring's top through the tab pill in the room's first 1.5 beats on the way in and its last
 * 1.5 on the way out: the tube's first piece stood above the pill and the first hour's words lay over it. So at iPad the clock runs only
 * 0.35 sooner, the first bead on beat 1.517, when the ring's top stands clear below the pill; iPhone keeps 1.5 (its pill is at the foot).
 * LAB CELL, THE MIRROR ROAD AT IPHONE (the lead's D1779 of Dec 14, 2026, 8:28 AM MT; the stage seat's word of 8:38 AM MT; lab only, no
 * head): MEASURED on a visitor's own window, iPhone made Desktop with 1.5 (walks kd1 and kd2 on the lab of 9ea8679c): the ring's last glass
 * lay on the tab pill at share 0.844 of the move and over it at 0.864, because the way out reads this clock backward and the room's last
 * two beats carry the ring's top up to Desktop's pill. With 0.7 both ways the last glass is gone by beat 4.833 (share 0.806), before the
 * ring's top reaches the pill, and the way out stays the way in's mirror, so a turn back steps nothing; the first bead then begins on
 * beat 1.167 and the glass on 1.3.
 */
export const ringForwardBeats = (ring: string): number => !RING_WITH_GLASS.on ? 0 : ring === 'ipad' ? RING_WITH_GLASS.forwardBeats.ipad : RING_WITH_GLASS.forwardBeats.iphone;
export const ringClockBeats = (beat: number, ring: string): number => beat + ringForwardBeats(ring);
export function ringDrawnAt(since: number): number {
  const landShare = RING_RUN.landSteps * RING_CAP.stepShare;
  return RING_CAP.stepShare + (RING_JOIN_SHARE - RING_CAP.stepShare - landShare) * easeOverBeats('swell', since, RING_RUN.joinBeats - RING_RUN.landBeats / 2)
    + landShare * easeOverBeats('swell', since - (RING_RUN.joinBeats - RING_RUN.landBeats), RING_RUN.landBeats)
    + (1 - RING_JOIN_SHARE) * easeOverBeats('swell', since - (RING_RUN.joinBeats - RING_RUN.marksLeadBeats), RING_ENTRANCE.ringBeats - RING_RUN.joinBeats + RING_RUN.marksLeadBeats);
}
export function seatFromBeats(turnDeg: number): number {
  const want = Math.min(Math.max(turnDeg, 0), 360) / RING_CLOSE.headTurnDeg;
  let from = 0, to: number = RING_ENTRANCE.ringBeats;
  for (let n = 0; n < 40; n += 1) {
    const mid = (from + to) / 2;
    if (ringDrawnAt(mid) < want) from = mid; else to = mid;
  }
  return RING_ENTRANCE.tubeFrom + to;
}
/** LAB: the beat a seat begins on: with the glass (`RING_WITH_GLASS`), `turnDeg` round from NOW's point; else the cascade's, by its place after NOW. */
export function seatBeginsBeats(hoursAhead: number, turnDeg: number): number {
  return RING_WITH_GLASS.on ? seatFromBeats(turnDeg) : RING_ENTRANCE.seatsFrom + (hoursAhead - 1) * RING_ENTRANCE.seatApart;
}
/** LAB: the same clock in shares of the move's time, for the interface's clocks (src/ui/frame/clocks.ts, `STEPS`, reads these four by name). `whole`: where the first seat's words begin, `seatWordsAfter` of a seat after the ring is whole; `long`: the rest of a seat. */
export const RING_STEPS = { room: SIZE_RING.room / SIZE_RING.beats, whole: (RING_ENTRANCE.seatsFrom + RING_ENTRANCE.seatWordsAfter * RING_ENTRANCE.seatBeats) / SIZE_RING.beats, apart: RING_ENTRANCE.seatApart / SIZE_RING.beats, long: ((1 - RING_ENTRANCE.seatWordsAfter) * RING_ENTRANCE.seatBeats) / SIZE_RING.beats } as const;
/**
 * An hour's box, the box of the small sculpture that stands at it (a star cluster, a sun, a moon, a cloud): its width, height and depth
 * as shares of the ring's radius. It stands upright, facing the camera, its middle on the ring's centre line; it does not turn with the
 * ring. MEASURED on approved iPad 01 and iPhone 01 (Dec 5, 2026, the ring unwrapped about its fitted circle and read against a grid,
 * to about 2 px): the twelve are 33 to 60 px across and 41 to 62 px high on iPad (ring radius 182 px: 0.18 to 0.34, most near 0.29)
 * and 19 to 33 px across, 27 to 40 px high on iPhone (radius 121 px: 0.16 to 0.33, most near 0.26). One real size for both layouts:
 * 0.27 of the radius, 0.059 m, seen 49 px on iPad and 32 px on iPhone. The depth is half the side, as the sculpture's is.
 */
export const RING_HOUR_BOX = [0.27, 0.27, 0.135] as const;
/**
 * The ring's own glass, for its builder (`ringStaged` in `src/scenes/ring.ts` hands these on in metres). MEASURED on the same two
 * pictures: the band is a round tube 10 to 11 px thick on iPad and 6 to 7 px on iPhone (0.055 of the radius); on its inner side it
 * carries a tick every 6 degrees, 60 to the turn, 12 px long on iPad and 7 to 8 px on iPhone (0.065 of the radius).
 */
export const RING_TUBE_SHARE = 0.055;
export const RING_TICKS = 60;
export const RING_TICK_SHARE = 0.065;

/**
 * The mark on the ring (kit/spec/SCREENS.md screen 1: the point of light, the ring's hand): its box across the ring, along it and through
 * it, as shares of the ring's radius. It stands on the ring's centre line at the clock position of the hour touched, or of the time now
 * when no hour is touched. A starting number; the ring's builder brings the light.
 */
export const RING_MARK_BOX = [0.1, 0.1, 0.04] as const;
/** The id of the mark; it is staged after the twelve hours, under the ring's own part. */
export const RING_MARK_ID = 'now.ring.mark';

/** The plates in the row. */
export const PLATE_COUNT: Readonly<Record<Layout, number>> = { desktop: 7, ipad: 7, iphone: 7 };
/**
 * Where the plates' middles are seen on the reference frame, CSS px across, one under each day's word (TODAY to the sixth day after).
 * MEASURED on the three approved Now pictures (Dec 5, 2026) by one method: the columns where the picture, smoothed over 9 px, is
 * brighter than 70 of 255 on at least three rows of the plates' top faces (Desktop 01 rows 1270 to 1300 of the 2816 px picture, iPad 01
 * rows 1414 to 1442 of the 2388 px one, iPhone 01 rows 2085 to 2115 of the 1179 px one), each plate's middle being the middle of its
 * run; iPad's seventh plate is darker and is read at 45 of 255. iPhone's are even to a third of a px (pitch 53.8). Desktop's and iPad's
 * are not: the best even row misses Desktop's by up to 3.4 px (pitch 164.1) and iPad's by up to 1.2 px (pitch 137.4).
 * The staged row is even: it stands about the mean of the seven, at the config's pitch.
 */
export const PLATES_SEEN_X: Readonly<Record<Layout, readonly number[]>> = {
  desktop: [209.0, 376.8, 543.0, 703.2, 865.5, 1031.2, 1197.2],
  ipad: [188.8, 326.8, 463.0, 600.2, 736.2, 874.0, 1014.2],
  iphone: [38.8, 93.0, 146.3, 200.3, 254.3, 307.3, 361.5],
};
/** The part of the week row's plates on Now (`now.plate.N`): named here so a readout of where they stand reads the stage's own word. */
export const PLATE_PART = 'platforms';

/**
 * How far apart the plates stand, as a share of how far apart their days' words stand (fault 273, the lead's ruling of Dec 8, 2026,
 * 4:57 PM MT). The pictures' plates are a little wider apart than the words over them: the row is spread about the middle of the
 * frame's seven columns by this. One method on the three layouts: the least squares slope of the seven middles above
 * (`PLATES_SEEN_X`) on the frame's seven columns of the reference frame (src/ui/frame/week.ts); tests/stage-week-pitch.test.ts holds
 * each to that slope. MEASURED, CSS px, a plate's middle less the picture's, TODAY first. Desktop, at 1: 3.0, -0.9, -3.2, 0.5, 2.1,
 * 0.3, -1.8; at this: 2.3, -1.4, -3.4, 0.5, 2.3, 0.8, -1.1 (the picture's own row is uneven by up to 3.4, so no even row does
 * better). iPad, at 1: 3.4, 2.1, 1.0, 0.0, -0.8, -2.0, -2.0; at this: 0.6, 0.2, 0.1, 0.0, 0.1, -0.1, 0.8. iPhone, at 1: 1.2, 0.6,
 * 0.9, 0.5, 0.1, 0.7, 0.1; at this: 0.8, 0.3, 0.8, 0.5, 0.2, 1.0, 0.5 (what is left there is the whole row 0.6 to the right).
 */
export const PLATE_SPREAD: Readonly<Record<Layout, number>> = { desktop: 1.0015, ipad: 1.0068, iphone: 1.0026 };
/**
 * A plate's thickness as a share of its width, DESKTOP'S (the three layouts' own: `PLATE_THICK_SHARES` below). It was one number on
 * the three layouts, a plate being one object (the lead's ruling of Dec 6, 2026, after 3:33 AM MT). It was 0.12, and the wall seen over the water was short at its foot against the three approved
 * Now pictures: SAT's plate's foot stood 3.5, 4.5 and 3.0 CSS px over the picture's on Desktop, iPad and iPhone, with the rim
 * within 1 px (MEASURED Dec 6, 2026, kit/sheets/stage.md, 26). At 0.15 the wall over the width reads 0.130, 0.126 and 0.116 where
 * the pictures read 0.124, 0.130 and 0.132. The staging holds the top face on its row whatever this is, so it moves the foot alone.
 *
 * 0.15 to 0.13 (the lead's order of Dec 6, 2026, 10:35 AM MT: the side too tall on FRI on Desktop; kit/sheets/stage.md, 39). That measure
 * was taken before the family's wall of `9a2bcd2d`, which draws the side over the water as a lit band and the part under it as a dim one.
 * MEASURED on FRI's middle column of approved Desktop 01 and of the build, CSS px, from the lip's bright line: to the waterline 12.25 in
 * the picture, 14.25 at 0.15, 11.75 at 0.125, 11.25 at 0.12; to the last line over the dark water 16.25 in the picture, 18.75, 15.25 and
 * 14.75. Both fall on the picture's between 0.13 and 0.132.
 */
export const PLATE_THICK_SHARE = 0.13;
/**
 * THE THREE PICTURES DRAW THREE PLATES (the lead's ruling of Dec 6, 2026, 12:27 PM MT: "TAKE THE SHARES PER LAYOUT, each fitted on
 * its own picture, iPhone too"; "a plate is one object" yields to its layout's picture, as the icons' side shares did). The camera
 * is not touched: the top face's ellipse agrees with approved 01 within 0.9% on Desktop and 2.7% on iPad, and on iPhone the
 * pitch explains under 1% of the side's shortfall (kit/sheets/stage.md, 39 and 40; fault 130 holds the iPhone top and the roll).
 * MEASURED Dec 6, 2026 by one rule on the three sizes, FRI's middle column, CSS px, film frame 240: the side from the lip's line
 * (on iPhone, where the picture draws no bright lip, from the dark line under it) to the last fall to the dark water.
 *   iPad:   the picture 15.26; at 0.15 15.39; at 0.13 13.04. On the picture's at 0.149.
 *   iPhone: the picture 5.39; at 0.15 5.24; at 0.13 4.20. On the picture's at 0.153, by the line between those two. The rule is
 *     no finer than a device row there (0.33 px): on one tree it read 5.22, 5.01, 5.57 and 5.23 at 0.15, 0.153, 0.157 and 0.161,
 *     because the foot's last bright line is thinner than a row and shows on some shares alone. The fit is the long line's.
 *   Desktop: the picture 16.22; at 0.13 16.40; at 0.125 15.38: 0.13 stays (0.129 by the line between; a device row is 0.5 px).
 * The staging holds each top face on its row whatever these are, and the icon's stand over the top face as drawn is held
 * (`ICON_STAND_SHARE`), so a share moves its layout's foot alone.
 */
export const PLATE_THICK_SHARE_IPAD_MEASURED = 0.149;
export const PLATE_THICK_SHARE_IPHONE_MEASURED = 0.153;
export const PLATE_THICK_SHARES: Readonly<Record<Layout, number>> = { desktop: PLATE_THICK_SHARE, ipad: PLATE_THICK_SHARE_IPAD_MEASURED, iphone: PLATE_THICK_SHARE_IPHONE_MEASURED };
/**
 * How deep the built plate floats, as a share of its thickness: the same number as `PLATE.draughtShare` in
 * `src/world/family/settings.ts`, whose builder lowers the plate by it from the staged box (a test holds the two equal). The staged box
 * stands with its foot on the resting water; the plate's top face is seen `1 - PLATE_DRAUGHT_SHARE` of the thickness over the water.
 * It is here because the row's place is solved from the top face: `kit/spec/MOTION.md` 2.5 reads the plates on the rows 643, 715 and
 * 698, which are the rows of the top faces' middles (MEASURED on the three pictures, Dec 5, 2026: the widest rows of the rims are
 * 642 to 644, 712 to 718 and 697 to 704), and 12.3 solves width, pitch and distance as if that row lay in the water's plane. A plate
 * staged so stood its top face 16, 14 and 10 px over the picture's row (the built plate, lowered by its draught, about 8 on Desktop).
 * `stage.ts` carries the solve up the line of sight to the top face: every one of the three lengths times one share, a little under 1.
 */
export const PLATE_DRAUGHT_SHARE = 0.33;
/**
 * The box of the icon over a plate: its side and the gap under it, as shares of the plate's width. The built icon's
 * size has one source, `ICON.spanShare` in `src/world/family/settings.ts` (D77: 0.68 of its plate's width, read off
 * Desktop 01 by the builder of the plates and small icons, which sizes the icon from its plate and places it from the
 * plate too); the side here is the same number, for the stand-in of a code not built yet. The gap is the one at which
 * this box and the built icon coincide (the lead's word, Dec 5, 2026, 3:59 AM MT): that builder stands the icon's foot
 * about 0.06 of the width over the plate's top face, which it draws the draught under the staged box's top.
 */
export const ICON_SIDE_SHARE = 0.68;
/**
 * Where the icon's box stands over the plate's top face as the plate is drawn (lowered by its draught), as a share of the plate's
 * width. It is the one number held: 0.0596, which is what the gap of 0.02 gave at a thickness of 0.12 and a draught of 0.33. The
 * gap under the box is derived from it, so the icon's stand in the frame cannot drift when the thickness or the draught changes
 * (the lead's ruling of Dec 6, 2026, after 3:33 AM MT; MEASURED on the three sizes: the icon's lowest lit row did not move).
 */
export const ICON_STAND_SHARE = 0.0596;
/**
 * The gap from the staged box's top (not lowered) to the icon's box: the stand less the draught's depth, by the layout's own
 * thickness (`PLATE_THICK_SHARES`, declared above the stand). 0.0167 on Desktop, 0.0104 on iPad, 0.0091 on iPhone.
 */
export const iconGapShare = (layout: Layout): number => ICON_STAND_SHARE - PLATE_THICK_SHARES[layout] * PLATE_DRAUGHT_SHARE;
/**
 * MEASURED (Dec 5, 2026, on approved Desktop 01, iPad 01 and iPhone 01 with a 10 px grid, about 1.5 px; the lead's D111): the
 * icon's side on each layout as a share of its plate's width. The pictures do not draw the icons at one share: from top to foot
 * they stand 0.66 to 0.73 of the plate's width on Desktop (suns 89 px of 132.3), 0.68 to 0.71 on iPhone (suns 34.2 px of 49.35)
 * and 0.60 to 0.68 on iPad (suns 70.2 and 66.3 px of 110.0, the rain cloud 72.5, the thundercloud 74.5). Desktop and iPhone keep
 * `ICON_SIDE_SHARE`. iPad's reading is 0.64 (the mean of its suns and its rain cloud) and iPad stands at it (the lead's D128): a move
 * between two layouts eases the icon's share between the two layouts' own (`src/motion/`, the keeper's `d0dcb63`).
 */
export const ICON_SIDE_SHARE_IPAD_MEASURED = 0.64;
export const ICON_SIDE_SHARES: Readonly<Record<Layout, number>> = { desktop: ICON_SIDE_SHARE, ipad: ICON_SIDE_SHARE_IPAD_MEASURED, iphone: ICON_SIDE_SHARE };

/**
 * FITTED (the lead's D111, Dec 5, 2026): how much of the lens's lean the row takes back, 0 to 1. A level disc off the camera's
 * axis is imaged sheared, its near edge pushed outward: Desktop's seven plates are seen 146.7, 138.9, 134.1, 132.6, 134.1, 138.9,
 * 146.6 px wide where the picture's are 132 each and level (STATED by the builder of the plates, by formula). Each plate and the
 * icon over it carry `values.shear`: this share times X / Z, with X and Z the group's middle across and along the rest camera's
 * axis. The drawer shears the group in the ground plane about its own middle, x' = x + shear * z, z measured away from the
 * camera, so the group's depth axis lies along the sight line to its middle. At 1 the lean and the stretch are gone to first
 * order; 0 leaves the plates as the lens gives them.
 */
export const PLATE_SHEAR_SHARE = 1;

/**
 * The air's fields the value map carries and the value names of each, the
 * first that is there winning (kit/spec/DATA.md 3.12 and the scene-only names
 * of src/data/README.md; units as the value map's keeper gave them, Dec 5,
 * 2026: degrees F, mph, compass degrees the wind comes from, percent, miles,
 * inches an hour, the snow's word).
 */
export const AIR_FROM_VALUES = {
  temperatureF: ['now.temp'],
  windMph: ['wind.speed'],
  gustMph: ['wind.gust'],
  windFromDeg: ['wind.dir'],
  humidityPct: ['hum.value'],
  cloudCoverPct: ['air.cover'],
  visibilityM: ['air.visibility', 'hum.visibility'],
  rateMmH: ['air.rain'],
  snowWord: ['air.snow'],
} as const;

/**
 * The value every falling part reads for how much is being born: a share, 0 to
 * 1, of the part's own full birth rate (the lead's ruling D48; the name agreed
 * with the runtime's keeper, `BORN` in src/motion/stageMove.ts). A staging
 * always writes the full share; only the mover writes anything else, and the
 * value's presence is the mark by which the mover knows a falling part.
 */
export const BORN = 'born';
export const BORN_FULL = 1;

/**
 * The close-up (the lead's D126): the fourth judged still of a kind's Now,
 * the showcase framing with no interface. The address takes it in capture on
 * Desktop with `diag=closeup` (and `ui=0` for no interface); live no address
 * holds `diag`, so no visitor sees it.
 */
export const CLOSEUP_VIEW = 'closeup';
export const CLOSEUP_LAYOUT = 'desktop';
/**
 * Where the sculpture's glass and the horizon are seen on the approved
 * picture `showcase-rainbow` (references/approved/showcases/, Rain With a
 * Rainbow), CSS px of Desktop's reference frame (the picture at half size,
 * 1408 by 792): measured on a 10 px grid, Dec 5, 2026. The camera is solved
 * from these for the sculpture's size and side only (a look comparison, not a
 * camera match).
 */
export const CLOSEUP_SEEN = { box: { x0: 408, x1: 1064, y0: 90, y1: 487 }, horizonY: 616 } as const;
/**
 * THE CLOSE VIEW'S BOX BY KIND (fault 286; the lead's order of Dec 8, 2026, 7:14 PM MT): `CLOSEUP_SEEN` is the Rainbow
 * picture's box, and under it every kind's sculpture was seen 656 CSS px wide, so a kind whose picture shows its glass
 * at another size landed wrong (MEASURED by the tools on take 168: Sunny 1.148 of its picture's width, its top ray cut by
 * the frame's top). A kind with a row here is seen by its OWN approved showcase picture; a kind with none by the
 * Rainbow's, as before. A row is what `CLOSEUP_SEEN` is: the glass's box and the horizon's row on the picture at half
 * size, CSS px of Desktop's reference frame. One row a kind, numbers only: a kind's box drops in as a row, no text of its own.
 * THE ROWS' SOURCE: the box is the tools' read of each approved showcase picture, each side seen at 1 to 1, px of the
 * 2,816 by 1,584 frame, halved here (STATED by the tools through the lead, Dec 8, 2026, 7:22 PM MT): Sunny 872 to 1,923 by
 * 249 to 1,281 (the rays' tips); Hot 800 to 1,988 by 59 to 1,195 (the sun is turned; the heat's rings are outside the
 * box); Haze 998 to 1,860 by 278 to 1,129; Smoke 993 to 1,861 by 234 to 1,076; Cold 958 to 1,814 by 181 to 1,161 (the
 * snowflake). The thermometers beside Hot and Cold are second objects and stay out of the box. The horizon's row is the
 * stage's read by one method on every picture: the row where the level falls fastest from sky to water, on strips 200 px
 * wide at the picture's two edges, each row the mean of nine (the same method reads the Rainbow picture 1.5 px under
 * `CLOSEUP_SEEN`'s 616). Haze's horizon is lost in its haze: 650 is where the water's first ripples and the sun's
 * reflection begin, about 10 px either way.
 * THE OTHER NINETEEN (the tools' table through the lead, 7:38 PM MT the same day; R the ruler seen at 1 to 1 within 4 px,
 * H by hand within 3 unless said): second objects stay out of the box as the tools left them (small stars, the Tornado's
 * funnel, vapour and dust past the glass); Partly Cloudy and Showers carry the sun's rays inside it; Dust's and Windy's
 * tails run to the frame's right edge in the pictures, the box is the glass. A cloud's bottom is its underside, never
 * its fall. `rainbow` has no row: `CLOSEUP_SEEN` is its picture within 4 px. The horizons by the same one method,
 * except where the picture hides it, read by eye on the whole width: Blizzard 630 (the water's far edge behind the snow,
 * 15 px either way), Fog 687 (not seen; where the first ripples show, 15 px either way), Dust 674 and Snow 592.5 (the
 * far water's edge under a dark shore), Northern Lights 639.5 (the water under the dark land). Hurricane's arms dip under
 * its horizon's row: the camera stands higher than its lowest tip.
 * The approved pictures govern over the 0.55 floor of kit/02-SUBJECT.md line 158 (the lead's ruling of the same hour:
 * Haze 0.538 and Smoke 0.532 of the frame's height are the pictures' own).
 */
export const CLOSEUP_SEEN_BY_KIND: Readonly<Record<string, { readonly box: { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number }; readonly horizonY: number }>> = {
  sunny: { box: { x0: 436, x1: 961.5, y0: 124.5, y1: 640.5 }, horizonY: 654.5 },
  hot: { box: { x0: 400, x1: 994, y0: 29.5, y1: 597.5 }, horizonY: 656 },
  haze: { box: { x0: 499, x1: 930, y0: 139, y1: 564.5 }, horizonY: 650 },
  smoke: { box: { x0: 496.5, x1: 930.5, y0: 117, y1: 538 }, horizonY: 645.5 },
  cold: { box: { x0: 479, x1: 907, y0: 90.5, y1: 580.5 }, horizonY: 607 },
  blizzard: { box: { x0: 399, x1: 1043, y0: 116, y1: 499 }, horizonY: 630 },
  clear_night: { box: { x0: 533, x1: 943, y0: 133, y1: 580 }, horizonY: 608 },
  stars: { box: { x0: 471, x1: 873.5, y0: 144.5, y1: 604.5 }, horizonY: 608 },
  cloudy: { box: { x0: 364.5, x1: 1064, y0: 107.5, y1: 530 }, horizonY: 600 },
  dust: { box: { x0: 297.5, x1: 1107, y0: 132, y1: 547 }, horizonY: 674 },
  fog: { box: { x0: 376, x1: 1074, y0: 118, y1: 539 }, horizonY: 687 },
  ice: { box: { x0: 405, x1: 1031.5, y0: 95, y1: 462.5 }, horizonY: 644 },
  full_moon: { box: { x0: 493.5, x1: 907.5, y0: 148, y1: 558 }, horizonY: 641 },
  heavy_rain: { box: { x0: 338, x1: 1108, y0: 89, y1: 520 }, horizonY: 598 },
  hurricane: { box: { x0: 236, x1: 1134.5, y0: 57.5, y1: 655 }, horizonY: 645 },
  northern_lights: { box: { x0: 455.5, x1: 982, y0: 102.5, y1: 610.5 }, horizonY: 639.5 },
  partly_cloudy: { box: { x0: 331.5, x1: 998.5, y0: 85, y1: 547 }, horizonY: 647.5 },
  partly_cloudy_night: { box: { x0: 462.5, x1: 951, y0: 92.5, y1: 606.5 }, horizonY: 637 },
  rain: { box: { x0: 382.5, x1: 1078, y0: 119.5, y1: 528 }, horizonY: 612 },
  showers: { box: { x0: 322, x1: 979.5, y0: 86, y1: 545 }, horizonY: 653.5 },
  snow: { box: { x0: 392, x1: 1044, y0: 101, y1: 486 }, horizonY: 592.5 },
  thunderstorm: { box: { x0: 409.5, x1: 1035, y0: 112.5, y1: 492.5 }, horizonY: 652.5 },
  tornado: { box: { x0: 284, x1: 1142.5, y0: 93, y1: 487.5 }, horizonY: 654 },
  windy: { box: { x0: 255.5, x1: 1101.5, y0: 123.5, y1: 572.5 }, horizonY: 653.5 },
};
