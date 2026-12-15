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
/** The most a showcase's flash is drawn again (row 119) for a beat that stands a beat clear of the gap, or failing that keeps it: after these it walks on to the next beat that keeps the gap, so none is lost. */
export const APART_REDRAWS = 16;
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
 * THE PLATE SINKS WHOLE (the lead's D1722, Dec 14, 2026; kit/FAULTS.md row 594; kit/spec/MOTION.md line 1143: "the pillars rise out
 * of the sea beneath them as rigid wholes. The plates sink under the water"). LAB ONLY. A plate is drawn this share of its own
 * thickness lower than its box (src/scenes/now/settings.ts, `PLATE_DRAUGHT_SHARE`; tests/motion-stage.test.ts holds the two to one
 * number), so its drawn top stands that far under its box's top. It sinks by place alone, rigid, as wide and as whole as it rests:
 * seen while that top stands over the sea, and not drawn from the frame that top is under (travellers.ts, `topUnder`). It sinks until
 * that top is as far under the sea as it stood over it at rest, so the top meets the sea at half its way, where the word `swell`
 * goes fastest. In place of `PLATE_GONE_WAYS` and `PLATE_DRAWS_IN` (the forms of D1618 and D1653, a plate that went out of sight by
 * its opacity and drew in to its crown: WITHDRAWN with D1708).
 */
export const PLATE_TOP_UNDER_BOX = 0.33;
/**
 * LAB ONLY (the lead's D1722; row 594). The plate's top is a dished face under a rolled rim: the face lies this share of the plate's
 * WIDTH under the rim's crown (src/world/family/settings.ts, `PLATE.dishDepthShare`; tests/stage-rise.test.ts holds the two to one
 * number). The top that counts for its sink is that face. SEEN on stills of the first cut of this form at 2 to 1 (iPhone, F78): with
 * the rim's crown as the top, the frame before the plate was under had the sea over the face and the rim still out, a dark disc in a
 * bare white ring. With the face, the plate is drawn whole on its last frame over the sea and not at all on the next.
 */
export const PLATE_FACE_UNDER_WIDE = 0.012;
/**
 * LAB ONLY (the lead's D1797 (4) and D1801 (2), Dec 14, 2026; kit/FAULTS.md row 594). A CROWN IS NOT DRAWN AS A SPECK. A thing that
 * rises beneath another (This week's pillar beneath its plate) is not drawn until the sea cuts its crown at least this share of the
 * width of the thing it rises beneath, and going back it is not drawn from the frame the cut is narrower. The cut is reckoned from
 * the crown's own round form (a ball of the rod's radius times its `round`, stageMove.ts, `cutWideOf`), so it is the crown's place
 * and form that say it and nothing fades. WHY: a dome breaks the sea as a point. MEASURED on the lab's cell with the lift on the
 * grid (moves.ts, `WEEK_LIFT_ON_GRID_BEATS`): the first frame after the break stood the tallest pillar's top 1.7 mm over the sea
 * and the shortest's 0.6 mm, cuts of 0.30 and 0.18 of Desktop's plate, and the lead's word is that a crown under about a third of
 * its plate, on open water under an icon, is never seen. 0.35: a little over a third, so the tallest is drawn on the frame its
 * neighbours are (at 0.32 it came a frame before them at 0.327). tests/stage-rise.test.ts holds the cut and counts the frames with
 * neither plate nor crown, on the frame grid and off it. The frames between are the water seat's ring to carry (D1798). The seven crowns still break the sea on one frame by place; a short one is drawn a frame or two
 * after a tall one.
 */
export const CROWN_SEEN_OF_PLATE = 0.35;
/**
 * LAB ONLY (the water seat's ask of Dec 14, 2026, 10:43 AM MT, for its ring from the plate's rim; the lead's D1798 and D1809 (1)): THE
 * CROSSING'S SHARE on a crown of the sea, the value `CROSSING_KEY` on the staged pillar while a move stages it. 0 with the crown's top at
 * the sea or under it (the plate's top goes under a tenth of a frame before the break, moves.ts, so 0 is the frame the plate's top goes
 * under); then it goes by the height of the crown's top over the sea, which moves on every frame; 1 from where the sea cuts the crown
 * `CROSSING_WHOLE_OF_PLATE` of its plate's width (the lead's aim for a crown seen wide, D1797 (3)). The way back is the mirror by place.
 * ABSENT IS NOT 0 (the keeper's word of 10:57 AM MT): the key is on a pillar only while a move stages it. At rest, and on every thing but such
 * a pillar, it is not there, and a reader takes that as no crossing at all (nothing to open), never as a crossing at its start.
 * No frame number is in it. It draws nothing of the stage's own. The key is not `crossing`: the land seat's lab (agent/land-dome-cell, ./kept.ts there, `CROSSING_SHARE`)
 * writes that word on the leaving sculpture for its own drawer.
 */
export const CROSSING_KEY = 'seaCrossing';
export const CROSSING_WHOLE_OF_PLATE = 0.45;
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
 * A HELD THING GOES ITS MOVE'S WAY ON EVERY FRAME (the lead's D1722, Dec 14, 2026; LAB ONLY): from the lift's first frame its foot
 * rises on a line of its own, this share of its whole rise by the traveller's way, and never rides what sinks under it down. The
 * crown comes up under it faster and takes it: from there its foot is the crown's line to rest (stageMove.ts, the higher of the two).
 * At 1 it is main's law and the crown has it only at rest; at 0 it would stand still over the water while the plate leaves.
 */
export const HELD_OWN_RISE = 0.4;
/**
 * The height, in metres, over which a held thing's path turns from its own line to the crown's (stageMove.ts, `higherTurned`), so
 * its height is continuous in value and in slope where the crown takes it (the lead's D1167 of 9:15 AM MT, Dec 13, 2026, term a).
 * Its foot stands a sixth of this over the crown's line on the frame the two are level and is on the line once the line is this
 * far over its own. It was 0.018 when the foot was handed from a plate that sank under it (a slope of 2 mm a frame to turn).
 */
export const HELD_TURN_M = 0.008;
/**
 * The turn is shut at rest and opens over this share of the way of what sinks under the held thing (on the word `swell`), so the
 * foot at rest is its own to the bit: a short pillar starts so little under the sea that its line stands near the foot before
 * anything moves.
 */
export const HELD_TURN_OPENS_BY = 0.15;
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
