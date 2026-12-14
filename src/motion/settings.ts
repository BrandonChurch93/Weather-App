// Named settings of the motion module. Each is a number a kit file gives with
// no config key, with the place it comes from. A number marked "(start)" is a
// starting number of the kit and may be tuned, each change logged.
// Numbers the kit names by a config key are read from config/showcase.json
// where they are used, never copied here.

/** Loop: 2 bars. kit/spec/MOTION.md, 1.2 The motion laws (M5); 1.3 (loop). */
export const LOOP_BARS = 2;
/** Schedule: 8 bars. kit/spec/MOTION.md, 1.2 (M5); 1.3 (schedule). */
export const SCHEDULE_BARS = 8;
/** One play of the Map's time bar: 8 bars. kit/spec/MOTION.md, 8.2; kit/spec/SCREENS.md, R27. */
export const MAP_PLAY_BARS = 8;
/** The same play if the limit of 9.5 is halved: 10 bars. kit/spec/SCREENS.md, R27 (fallback). */
export const MAP_PLAY_FALLBACK_BARS = 10;
/** The time bar: steps 0 to 24, held 2 beats at step 24. kit/spec/SCREENS.md, R27. */
export const MAP_STEPS = 24;
export const MAP_HOLD_BEATS = 2;

/** Live, motion time advances by no more than 0.1 s for any one frame (start). kit/spec/MOTION.md, 2.1, A page that was not being drawn. */
export const LIVE_FRAME_CAP_SECONDS = 0.1;
/** Away for more than a minute and no more than 30: the sky goes there by hour to hour. Same place. */
export const AWAY_TRAVEL_FROM_MINUTES = 1;
export const AWAY_LATER_LAUNCH_MINUTES = 30;
/** A cycle's period may differ from its physical value by up to 15%. kit/spec/MOTION.md, 1.2, How two of the laws are read. */
export const CYCLE_MARGIN = 0.15;
/** Kinds at S 0.5; every other kind runs at S 1. kit/spec/MOTION.md, 2.1, Time scale S. */
export const HALF_SPEED_KINDS: readonly string[] = ['rain', 'showers', 'rainbow', 'heavy_rain', 'thunderstorm', 'snow', 'blizzard', 'ice', 'tornado', 'hurricane'];
export const HALF_SPEED = 0.5;
export const REAL_SPEED = 1;
/** No two flashes of a screen start within 3 beats, or within 1.1 s where 3 beats are shorter. kit/spec/MOTION.md, 2.1, Lightning is timed per screen. */
export const LIGHTNING_GAP_BEATS = 3;
export const LIGHTNING_GAP_SECONDS = 1.1;
/** A loop phase is snapped to this many steps, so that t and t plus a loop give the same number. Not a kit number: the grain of the arithmetic (8 s over 2^30 is 7 ns). */
export const PHASE_STEPS = 2 ** 30;

/** `settle`: three quarters of the way in the first half of the time. kit/spec/MOTION.md, 9.1. */
export const SETTLE_WAY_AT_HALF = 0.75;
/** `spring`: passes its mark by no more than 5%. kit/spec/MOTION.md, 9.1. */
export const SPRING_PAST = 0.05;
/** `form` and `unform`: 2 beats, one for the vapour and one for the glass. kit/spec/MOTION.md, 9.1. */
export const FORM_BEATS = 2;
/**
 * Values that land late on a live page (kit/PROGRESS.md, O20; ruling D222: "the numbers cross over in 1 beat, objects by `form`"):
 * the numbers' beat, and the beats the objects take, which are `form`'s own.
 */
export const LATE_NUMBERS_BEATS = 1;
export const LATE_OBJECTS_BEATS = FORM_BEATS;

/** Lengths of the moves, in beats. kit/spec/MOTION.md, 9.3 The moves. */
export const OPENING_FIRST_BEATS = 8;
export const OPENING_LATER_BEATS = 2;
export const OPENING_FILM_SWELL_BEATS = 2;
export const KIND_BEATS = 4;
export const PLACE_BEATS = 4;
export const SCREEN_BEATS = 4;
export const TAB_BEATS = 2;
export const SIZE_REFLOW_BEATS = 2;
/**
 * LAB (the ring's entrance; Brandon's words of Dec 9, 2026, 12:41 PM MT, the lead's order of 12:46 PM MT): a change of size in which
 * the hour ring arrives or leaves. `beats` the whole move; `room` the beats in which the camera and every body take the new layout's
 * spacing (first where the ring arrives, last where it leaves); `ringless` the layout that holds no ring; `route` the one page that
 * holds a ring. Every other page keeps the kit's re-flow of `SIZE_REFLOW_BEATS` (the lead's ruling of Dec 9, 2026, 3:27 PM MT).
 * `beats` is the room, the mark's forming, the tube's drawing and the hours' cascade end to end (src/scenes/now/settings.ts,
 * `RING_ENTRANCE`: 2, 1, 1.5 and 2; tests/stage-ring-cascade.test.ts holds the sum).
 */
export const SIZE_RING = { beats: 6, room: 2, ringless: 'desktop', route: 'now' } as const;
/**
 * A FITTED size move (FILM's seam, D537, Dec 11, 2026; a first form): a move the film hands with `fit` lasts the beats between its
 * cues even under `SIZE_RING.beats`. `roomShare`: the room's share of the whole (last where the ring leaves, first where it arrives);
 * the ring's own parts share the rest in the lengths they have unfitted (src/motion/moves.ts, `ringClock`). Unfitted nothing reads this.
 */
export const SIZE_FIT = { roomShare: 0.5 } as const;
export const HOUR_MOVE_MIN_BEATS = 4;
/** A step of the Map's time bar: one beat, the bar's own pace of an hour a beat (kit/spec/MOTION.md 8.2). src/motion/mover.ts, `moveBetween`. */
export const MAP_STEP_BEATS = 1;
/** Interface parts arrive a quarter beat apart. kit/spec/MOTION.md, 9.3 (Opening, first launch). */
export const ARRIVAL_GAP_BEATS = 0.25;
/** A live move is lengthened by up to 1 beat so that it ends on a beat. kit/spec/MOTION.md, 9.2. */
export const LIVE_LENGTHEN_BEATS = 1;
/**
 * How long after a move's end the two words of its fall (`weatherEnded`, `weatherStartedBeats`) stay on the frame: as long as a
 * drop born before the end can still be in the air or the new fall is not yet full. kit/spec/MOTION.md, 9.2 law 2 ("Nothing in
 * the air is removed... the last ones land") and line 1129; ruled by the lead, 5:21 PM MT of December 5. The number is the
 * rain's builder's (its longest fall, in beats), and its answer of December 11, 2026 is 7: its longest fall is 6.189 beats,
 * a pellet of the sleet that lands on the plate, bounces, skitters, lies "2 to 4 beats" and melts (kit/spec/MOTION.md 3.11;
 * tests/fall-after.test.ts reads every fall against this number). The lead's ruling D541, 6:00 PM MT of December 11.
 */
export const FALL_AFTER_BEATS = 7;
/**
 * The moves in which the sky, the light and the water cross over with no travel of the sun or moon and no turn of the camera
 * drawn (kit/spec/MOTION.md, lines 1129 and 1130; O27, ruled by the lead at 5:21 PM MT of December 5): the frame's own instant,
 * place, heading and air are the arriving end's from the move's first frame, and `WorldFrame.skyFrom` holds the leaving end
 * whole with its share of the mix. Hour to hour (line 1133) is not one: it keeps its glide.
 */
export const SKY_CROSS_MOVES: readonly string[] = ['kind-to-kind', 'place-to-place'];
/**
 * Whether the cross-over is handed. Off, the glide of the instant and the short arc of the heading stand in (O27's stand-in):
 * with the pair handed and one sky drawn, the first frame of such a move would step to the arriving sky. It goes on when the
 * world draws the two skies of `skyFrom` and mixes them (the world's half of O27).
 */
export const SKY_CROSSES_OVER = false;
/**
 * The travels by which a move takes the old sculpture away (kit/spec/MOTION.md, 9.3: a kind change clouds its glass over, a
 * place change slides it off). A bow that leaves with its sculpture thins away over that travel (3.6; ruled by the lead at
 * 9:34 AM MT of December 8).
 */
export const OLD_GOES: readonly string[] = ['old-glass-clouds-over', 'old-sculpture-slides-off'];
/** Reduced motion: every move is a 1-beat fade. kit/spec/MOTION.md, 9.2. */
export const REDUCED_FADE_BEATS = 1;
/** In a move of 4 beats or more the bow launches 2 beats before the end. kit/spec/MOTION.md, the ruling after 9.7. */
export const BOW_LONG_MOVE_BEATS = 4;
export const BOW_LEAD_BEATS = 2;

/** The sky's hour never moves faster than 4 hours per beat (start). kit/spec/MOTION.md, 9.5. */
export const SKY_HOURS_PER_BEAT = 4;
/** Faster than 2 hours per beat under the finger, the sculpture stays as vapour. kit/spec/MOTION.md, 9.5. */
export const VAPOUR_HOURS_PER_BEAT = 2;

/** Hover and pressed. kit/spec/MOTION.md, 9.6. */
export const HOVER_BEATS = 0.5;
export const HOVER_RISE = 0.03;
/** (start) */
export const HOVER_RIM = 0.15;
export const PRESSED_SINK = 0.02;
export const PRESS_RING_BEATS = 1;
export const RELEASE_BEATS = 1;
/** Type under the pointer goes to full white; a pressed control dims to 80%. kit/spec/SCREENS.md, 4. Every screen. */
export const PRESSED_TYPE_SHARE = 0.8;

/** Scroll. kit/spec/MOTION.md, 9.7. */
/** (start) */
export const SCROLL_SCENE_SHARE = 0.3;
export const SCROLL_STOP_BEATS = 2;
export const SCROLL_PAST_EDGE = 0.05;
export const SCROLL_BACK_BEATS = 1;

/** The view returns in 2 beats after a drag. kit/spec/MOTION.md, 12.9. */
export const VIEW_RETURN_BEATS = 2;
/** Breathing: 1 cycle per loop. Answering: `settle` over 2 beats. kit/spec/MOTION.md, 12.10. */
export const BREATHE_CYCLES_PER_LOOP = 1;
export const ANSWER_BEATS = 2;

/** The most moves the live app runs one inside another. A state asked for beyond that waits and starts when a move ends, so nothing jumps. No place in the kit: kit/spec/MOTION.md, 9.2 is silent on a new address during a move. */
export const MAX_RUNNING_MOVES = 6;
/** Minutes in an hour, for the hours an hour move crosses. */
export const MINUTES_PER_HOUR = 60;

/** The portfolio loop: each kind holds for 1 bar before it changes to the next (kit/01-BRIEF.md, The card, How it is drawn). */
export const LOOP_HOLD_BARS = 1;

// ------------------------------------------------------------ events in the runtime
/** `gust` on the rainbow: 1 beat up, 2 held, 3 back. kit/spec/MOTION.md, 3.6 Rainbow, Events. */
export const GUST_BEATS = 6;
/** `sunbreak`: 2 beats up, 2 held, 4 back. kit/spec/MOTION.md, 2.3 Light, Event `sunbreak`. */
export const SUNBREAK_BEATS = 8;
/** `drip`: the bead swells over 1 beat (kit/spec/MOTION.md, 2.4), then falls; the fall's beat is the runtime's number, the kit gives none. */
export const DRIP_BEATS = 2;
/**
 * The part of a `sunbreak` that stays out of a `burst` on `showers` (kit/spec/MOTION.md, 3.5: "never inside a `burst`"):
 * its rise and its hold, 2 beats and 2 (2.3). Its easing back of 4 beats may run into a burst's start: two bursts of
 * 10 beats and two sunbreaks of 8 are 36 beats, and the schedule has 32.
 */
export const SUNBREAK_UP_BEATS = 4;
/** `flare` on `sunny` starts "on the first beat of every other bar" (kit/spec/MOTION.md, 3.1): one bar in this many. */
export const OTHER_BAR_STEP = 2;
/** `twinkle` on `clear_night`, "never two in one beat" (kit/spec/MOTION.md, 3.21): a twinkle is 1.5 beats, so two starts stand 2 beats apart or more. */
export const TWINKLE_APART_BEATS = 2;
/** The rainbow's natural rates per schedule. kit/spec/MOTION.md, 3.6 Rainbow, Events. */
export const RAINBOW_GUSTS = 2;
export const RAINBOW_DRIPS = 6;
export const RAINBOW_SUNBREAKS = 1;
/** Reduced motion: `sunbreak` stays at half strength, and a count that is halved. kit/spec/MOTION.md, 2.3 and 3.6, Reduced motion. */
export const REDUCED_STRENGTH = 0.5;
export const REDUCED_COUNT_SHARE = 0.5;
/** Reduced motion: the bow fades up over 2 beats where it stands. kit/spec/MOTION.md, 3.6 Rainbow, Reduced motion. */
export const BOW_FADE_BEATS = 2;
/** Moves whose span is kept for the events after they end, in bars: one schedule. kit/spec/MOTION.md, 9.2 (events start again on the first beat after a move). */
export const MOVE_MEMORY_BARS = 8;
/** The short form of a kind change under the finger: 2 beats, cloud over and move, then clear. kit/spec/MOTION.md, 9.5 Dragging the hours. */
export const KIND_SHORT_BEATS = 2;
/** Millimetres in a metre, for the camera's drift (`camera.breathe` is in mm, the camera in m). */
export const MM_PER_M = 1000;

// --- The written forms of events (kit/spec/MOTION.md 2.4, 3.1 to 3.25). The numbers the kit gives sit in the table of src/motion/eventLines.ts; these are the ones it leaves open. ---
/** `funnel.touch` (3.19): the kit gives the 3 beats of the lowering; the beat of the spray ring bursting out after the touch is this file's own number. */
export const FUNNEL_BURST_BEATS = 1;
/** `frost.grow` (3.9): "in the bar after the sculpture arrives": one bar of beats. */
export const FROST_GROW_BEATS = 4;
/** `lightning.glow` and `lightning.strike` (3.8): the strokes, then an afterglow fading over 1 beat. The beat the strokes stand in is this file's own number. */
export const LIGHTNING_EVENT_BEATS = 2;
/** The Storm page's own lightning (kit/spec/MOTION.md, 8.3): `lightning.strike` and `lightning.glow`, each this many per schedule. */
export const STORM_PAGE_FLASHES = 8;
/** The Storm page's strikes, "never two within 3 beats" (8.3): the least beats between two of their starts. */
export const STORM_STRIKE_APART_BEATS = 3;
/**
 * The screens whose own lines the frame's events are given beside the kind's (`SCREEN_EVENT_LINES`): the Storm page's lightning, and (a line of the small things' builder, Dec 12, 2026,
 * DECIDED BY SMALL, the lead on hold) the Map's `twinkle` (kit/spec/MOTION.md 8.2: the city lights take turns to brighten), which the land's towns read (src/world/land/towns.ts) and
 * the page gave none of until now, so in the app the towns held steady.
 */
export const EVENT_SCREEN_ROUTES: readonly string[] = ['storm', 'map'];
/** `ring` and `crown`, cue only (2.2, 3.4): the kit names no length in beats; these are this file's own numbers. */
export const RING_EVENT_BEATS = 2;
export const CROWN_EVENT_BEATS = 1;

/** With no data, nothing is said for 4 beats. kit/spec/SCREENS.md, section 5, the state `first-open`. */
export const FIRST_OPEN_SILENT_BEATS = 4;
/** When data comes to a cloud that stayed a cloud, it turns into the showcase over 2 beats. kit/spec/SCREENS.md, section 11, after R47. */
export const FIRST_OPEN_TURN_BEATS = 2;
/**
 * STAGE's line (the lead's ruling D578, OP01 (3): the leaving cloud was a torn rag): how far the opening's cloud keeps its glass as it
 * leaves for a sculpture that is another thing. Its glass clouds over to this share in the unform's first beat and no further, so its
 * outline holds, and the whole body thins away in the second (READ on lab frames: at 0.5 a soft cloud, at 0.25 and under the rag).
 */
export const OPENING_LEAVING_GLASS = 0.5;
/** The icon's deep blue, the working ground colour until kit/04-LOOK.md names the sky's. kit/spec/SCREENS.md, R46. Red, green, blue as bytes. */
export const OPENING_BLUE = [0x0b, 0x1f, 0x4a] as const;

/** How a staged object's id ends where it is a small thing of 9.6 (a small icon over its plate) and where it is the screen's one large sculpture. kit/spec/MOTION.md, 9.6; the ids are the stage's (D47). */
export const SMALL_ID_END = '.icon';
export const LARGE_ID_END = '.sculpture';
/** What a pointer does not touch as an object of 9.6: the sky, the water and the falling weather (the stage's ids under `world.`) and the Map's slab, which a drag turns instead (12.9). kit/spec/MOTION.md, 9.6; this file's own reading. */
export const UNTOUCHED_ID_START = 'world.';
export const UNTOUCHED_IDS: readonly string[] = ['map.slab'];
/** Degrees in a half turn, for the angles of a staged object and of the camera. */
export const HALF_TURN_DEG = 180;

/**
 * The Map's hand (kit/spec/MOTION.md, 8.2: "Panning follows the finger one for one and everything on the slab keeps moving while it
 * pans"; kit/spec/SCREENS.md, The Map, "Moving the map": drag pans; pinch, the wheel, double tap and the + and - keys zoom; arrow keys
 * pan). The kit names the gestures and no number for them: each number below is a START, set after 9.7's scroll where it has a like.
 */
/** (start) */
/** Let go: the view glides on and stops with `settle`, as the panels do (9.7: "in up to 2 beats"). */
export const MAP_GLIDE_BEATS = 2;
/** A finger slower than this at the lift, CSS px a beat, leaves the view where it is. */
export const MAP_GLIDE_LEAST_PX_PER_BEAT = 40;
/** A finger that stood still this many beats before the lift gives no glide. */
export const MAP_GLIDE_FRESH_BEATS = 0.25;
/** A nudge (the wheel, a double tap, a key) and a view the address names anew: the view goes there with `settle` in this many beats. */
export const MAP_NUDGE_BEATS = 1;
/** One step of zoom: the view's width is divided by this (in) or multiplied by it (out). */
export const MAP_ZOOM_STEP = 1.5;
/** One step of pan (an arrow key): this share of the frame's width. */
export const MAP_PAN_STEP_SHARE = 0.25;
/** The view as text (`lat,lon,span`, degrees): this many decimals; two views nearer than one step of the last are the same view. */
export const MAP_VIEW_DECIMALS = 4;
/** Finding the point of the earth under a point of the frame: Newton's steps at most, the miss allowed in CSS px, the step of a slope as a share of the view's width, and the damping that carries a step along a bound of the view. */
export const MAP_SOLVE_STEPS = 12;
export const MAP_SOLVE_WITHIN_PX = 1e-6;
export const MAP_SOLVE_SLOPE_SHARE = 1e-4;
export const MAP_SOLVE_DAMP = 1e-9;
/** A point of the earth is taken as found when it is seen within this many times the miss allowed (the steps may end a hair off it). */
export const MAP_SOLVE_LOOSE = 1000;
/** One step of the view travels at most this share of the frame's width; a longer travel is taken in equal parts. */
export const MAP_STEP_MOST_SHARE = 0.25;
/** Two widths whose ratio is nearer 1 than this are one width: the middle then travels with the ease itself. */
export const MAP_SAME_WIDTH_RATIO = 1e-9;

/** A whole turn, in degrees (half of it is `HALF_TURN_DEG`): two angles that differ by a whole turn are one angle (a compass bearing, a heading, a yaw). */
export const WHOLE_TURN_DEG = 360;
/**
 * The numbers of the air and of an object that are bearings on the compass (the seam, src/core/frame.ts, and the stagings of
 * src/scenes/): across a move each goes the short way round (kit/spec/MOTION.md, 9.2: nothing in a move is drawn that is
 * not asked for; 9.3: no turn the two ends do not ask is drawn). A needle between stops (`deg`) is not one: it never wraps.
 */
export const BEARING_KEYS: readonly string[] = ['windFromDeg', 'towardDeg', 'headingDeg'];
/**
 * How far under the sea the top of a thing stands when it has sunk or has not yet risen, in metres of the stage
 * (kit/spec/MOTION.md, 9.4: "their pillars rise out of the sea", "The plates sink under the water"; the kit gives no depth).
 * The sea is the stage's level 0.
 */
export const UNDER_SEA_M = 0.02;
/**
 * A plate that sinks goes out of sight before the sea meets its face (travellers.ts, `OF_THE_SEA`, `goneWays`; kit/FAULTS.md rows
 * 580 and 594, Dec 13, 2026): whole until the first share of its way down, gone at the second. The plate is drawn a third of its
 * thickness lower than its box (src/scenes/now/settings.ts, `PLATE_DRAUGHT_SHARE`) and its face lies under its rim, so the face
 * meets the sea at 0.578 of the way on Desktop, 0.590 on iPad and 0.592 on iPhone (by the plates' own boxes); the sea cuts what is
 * under it with a hard edge, and a face cut whole in one frame was a dark disc inside a rim that still stood. The crown is at the
 * sea at 0.517 of the plate's way (moves.ts, `WEEK_PLATES_SINK_TIMES` 2), so the plate is still half there on the crown's frame.
 */
export const PLATE_GONE_WAYS = [0.18, 0.575] as const; // LAB ONLY (D1618): was 0.47 to 0.57, three frames; see `PLATE_DRAWS_IN`
/**
 * LAB ONLY (the lead's D1618, Dec 14, 2026; kit/FAULTS.md row 594, the ring under the icon), in place of `PLATE_GONE_BY_CROWN` (four
 * forms of D1572 a, the last the lab's 2943753e2: each plate out of sight by its own crown over 5 to 7 frames, most step 0.34 of the
 * plate in one frame, an uneven row, a ring round a dome for two frames; NOT PASSED). The lead's terms: (a) a plate's leaving spans 16
 * frames or more and no frame takes more than 0.10 of it; (b) the seven leave together; (c) no frame reads as a saucer under a cap;
 * (d) a plate under half of itself has its crown well out of the sea. So: the seven go out of sight TOGETHER by the plate's own way
 * (`PLATE_GONE_WAYS`, soft at both ends), later than before, the plate sinking more slowly (moves.ts, `WEEK_PLATES_SINK_TIMES`), and
 * each plate's disc draws in to ITS OWN crown (stageMove.ts, `discWide`). `fromShare`: how far of its way up to the sea the crown has
 * come when the disc starts to draw in (the seven by one share: every crown is at the sea on one frame); `least`: the disc's width, in
 * times of its own, from the crown's frame at the sea until its cap stands over the plate's top (the cap comes through a disc already
 * drawn in, not through a whole plate); `over`: from there on the disc's width in times of the crown's at the plate's top (1: the
 * plate's rim lies on the dome). Tried and refused by frames drawn: the disc following the crown's foot at the sea beyond its own
 * width (9e7f7ad7f, iPhone at 2: a saucer wider than the plate on every frame after the cap); the disc drawn in over the last 8 mm
 * under the plate's top by each plate's own crown (045a07f85, Desktop at 1: in over four frames, and the row's discs of unlike widths
 * before any cap is seen). DECIDED BY STAGE, to be ruled by the lead.
 * NEXT FORM (the lead's D1653 and D1665 item 4, Dec 14, 2026; refused by frames drawn on 10c4dc40f: a small cap inside a wide ring
 * of plate like a lid, widest 15.6 mm on Desktop, and the disc's width up by 0.204 of itself in a frame where it followed the dome
 * out). `leastOfCrown`: the disc's radius at the crown's frame at the sea as a share of ITS CROWN'S radius, so the disc is one size
 * in metres on the three layouts (their plates are 55, 59 and 80 mm wide over crowns of 100 mm). The disc holds that width from
 * there until it is out of sight: it does not follow the dome out again (`least` and `over` are gone), so its width changes one
 * way only on each way of the move.
 */
export const PLATE_DRAWS_IN = { fromShare: 0, leastOfCrown: 0.3 } as const;
/** The stage's word on a rod for its rounded top, as a share of its radius (src/world/stage/settings.ts, `ROD.roundValue`; held equal by tests/stage-rise.test.ts). */
export const CROWN_ROUND_KEY = 'round';
/**
 * How far under the sea the top of a thing stands that rises beneath another (This week's pillar beneath its plate), as a share
 * of its own height: `UNDER_SEA_M` over the height of the tallest pillar of the showcase day (kit/spec/MOTION.md, 12.6: "the
 * tallest of the showcase day 0.41 m tall"; config `pillars.tallestM`). The tallest starts where it did and a shorter one less
 * deep by its height, so the seven crowns break the water on one frame, not the short ones frames after the tall (9.4: "their
 * pillars rise out of the sea beneath them as rigid wholes"). tests/stage-crowns.test.ts holds the share to the stage's tallest.
 */
export const UNDER_SEA_SHARE = 0.02 / 0.41;
/**
 * The share of its way at which the crown of a thing that rises beneath another is at the sea (the top of its box at level 0):
 * it starts `UNDER_SEA_SHARE` of its height under and rises its height and that much more, whatever its height. Until then it
 * stands where the thing it rises beneath stands; it goes across to its own place from there (kit/FAULTS.md row 580; stageMove.ts).
 */
export const CROWN_AT_SEA_WAY = UNDER_SEA_SHARE / (1 + UNDER_SEA_SHARE);
/**
 * A held thing's foot is handed from what sinks under it to what rises under it (travellers.ts, `HELD_ACROSS`): the height, in
 * metres, over which its path turns from the one to the other (stageMove.ts, `higherTurned`). The plate ends its sinking at rest
 * and the crown comes to the sea at about 2 mm a frame, so at 0 the foot's step went -0.16, +0.94, +2.2 mm in three frames, a bend
 * in one frame (the lead's D1167 of 9:15 AM MT, Dec 13, 2026, term a: "the icon's height must be continuous in value and in slope
 * across 79 to 81"). At 0.018 the turn is spread over about twelve frames and the foot is 3 mm over the glass where the two are level;
 * at 0.012 the foot's bend was 0.6 mm a frame a frame on Desktop's tallest day, at the test's own bound.
 */
export const HELD_TURN_M = 0.018;
/**
 * The turn is shut at rest and opens over this share of the way of what sinks under the held thing (on the word `swell`), so the
 * foot at rest is its own to the bit: a short pillar starts so little under the sea that its line stands within `HELD_TURN_M` of
 * the foot before anything moves (iPad and iPhone, the showcase's day 5: 0.2 and 0.8 millionths of a metre off at rest).
 */
export const HELD_TURN_OPENS_BY = 0.15;
/**
 * A held thing's SIZE between its two ends leads its way across (stageMove.ts, `heldSize`): the share of its size's change is
 * 1 less (1 less the traveller's word from the crown at the sea) to this power, counted from its held end, so it is its held size
 * to the bit while it is held, leaves that size with no step (the way across starts at rest) and has more of its week size early,
 * while the crown carries it up fastest for its width. MEASURED on every frame (three sizes, seven days, both ways, the Clear and
 * the rain icon) with `HELD_LEAVES_SOFT` 1.1, the most a frame goes up in 100 of its own width, then the most its width steps in
 * 100: at 1, 9.95 and 1.68; at 1.1, 9.84 and 1.83; at 1.2, 9.83 and 1.99 (tests/family-carry.test.ts asks under a tenth and under
 * 2 in 100).
 */
export const HELD_SIZE_LEADS = 1.1;
/**
 * A held thing leaves its held end softly (stageMove.ts, `acrossOf`): its share across the ground is the traveller's own word to
 * this power, counted from the held end; its SIZE goes by the word itself (`heldSize`), so it is not smaller for leaving softly.
 * At 1 (the word itself, over the frames from the crown at the sea to the way's end) the row's icon on iPad went off its plate by
 * 0.147 of the plate's width in one frame (MEASURED, day 0, frames 92 and 149), where tests/family-sun-carry.test.ts asks under
 * 0.14 so that the row's sun becomes the week's over frames and not in one. At 1.1: 0.131 on iPad, 0.122 on iPhone, 0.072 on Desktop.
 */
export const HELD_LEAVES_SOFT = 1.1;
/**
 * The value by which a thing of the sea says how far its body stands over the top of its box, in metres of the stage: it
 * starts that much deeper, so the highest point of the body, not the top of the box, stands `UNDER_SEA_M` under the sea
 * (the Map's slab carries the land's relief on its top). A thing that carries no number of this name stands by its box.
 */
export const OVER_BOX_KEY = 'landHighM';

/**
 * How far glass that lifts off what it stands on has risen when it has cleared away, as a share of its own height
 * (kit/spec/MOTION.md, 9.4, Places to Now: "The chosen dome's glass lifts off its plate and clears away"; the kit gives
 * no height). Its own height: the jar's foot ends where its top stood.
 */
export const LIFT_HEIGHT_SHARE = 1;

/**
 * A number of an object that is nothing where the object does not have it, so that between a thing that has it and its
 * other name that does not it eases to nothing and never steps. `shear` is the lean the stage gives Now's plates and
 * their icons (src/scenes/now/settings.ts, `PLATE_SHEAR_SHARE`); "no `shear` on an object is no lean"
 * (src/world/family/index.ts, the group's shear). kit/spec/MOTION.md, 9.2, M11.
 */
export const NOTHING_WHEN_ABSENT_KEYS: readonly string[] = ['shear'];
