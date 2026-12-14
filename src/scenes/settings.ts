// Named settings of src/scenes/: numbers and names no config key holds.

import type { Route } from '../app/address';
import type { Layout } from '../core/config';

/** The kind on show when the address names none: the showcase moment's own. */
export const SHOWCASE_KIND = 'rainbow';

/** The scene that stages a unit with no scene of its own yet. */
export const FALLBACK_UNIT = 'rainbow';

/**
 * The unit whose world a route shows; null is Now's own, the kind's unit.
 * Warning lies over the Storm page and moves nothing (kit/spec/MOTION.md
 * 12.6); behind Sources are the sky and the water of Places with no domes
 * (kit/spec/SCREENS.md 4, the Sources page). Search has no unit of its own:
 * it shows the screen underneath (`sceneAddress` in src/scenes/index.ts).
 */
export const ROUTE_UNITS: Readonly<Record<Route, string | null>> = {
  now: null,
  tonight: 'tonight',
  week: 'week',
  wind: 'wind',
  humidity: 'humidity',
  pressure: 'pressure',
  sun: 'sun',
  moon: 'moon',
  map: 'map',
  storm: 'storm',
  warning: 'storm',
  search: null,
  places: 'places',
  sources: 'places',
};

/** The camera's near and far planes in metres. The far plane is the number agreed with the world's builder: its sky and sea are drawn from each pixel's ray and reach the horizon whatever it is. */
export const CAMERA_NEAR_M = 0.05;
export const CAMERA_FAR_M = 4000;

/**
 * GLANCE'S OWN STAGING, a first form (kit/spec/SCREENS.md line 58: "Glance layout (smaller than any phone): the showcase, the
 * temperature and the condition, nothing else, no controls"; kit/spec/MOTION.md 12.11: "Short and Glance layouts: the camera of
 * the iPhone layout, with the axis column at the centre of the room SCREENS gives the object"). FOUND, READ on stills of main
 * c0029eb8 at 300 by 300 (Dec 12, 2026): a Glance frame was staged as the nearest reference frame's whole picture, a quarter of
 * its size, so the showcase stood 60 px wide against the temperature's degree sign with half the frame empty under it; and on
 * every route but Now the route's own world stood behind Now's two lines (the Map's land, the Places' jars, the Storm).
 * THE RULE (`glanceFraming` of ./camera.ts), where the page says the frame is Glance (`format.glance`): the reference picture is
 * laid so the showcase's box with the rows down to the horizon stands in the middle of the room the type leaves, as large as
 * that room takes: the room under the type or the room right of it, whichever takes it larger. CSS px of the frame: `marginPx`
 * the frame's margin; `typeFootPx` the row the two lines end over, with a gap; `typeWidePx` the column they take, with a gap;
 * `waterShare` the share of the frame's height kept for the water under the horizon; `fill` the share of the room the picture
 * takes; `most` the largest scale of the reference picture; `leastPx` a room lower or narrower than this is no room (the
 * fitted framing stands). `route`: the screen a Glance frame is staged as, whatever its address names (./index.ts).
 * NOT done: a change of size to or from Glance is not glided; the staging is the nearest reference frame's, not the iPhone's.
 */
export const GLANCE_ROOM = { marginPx: 12, typeFootPx: 140, typeWidePx: 200, waterShare: 0.1, fill: 0.86, most: 1.25, leastPx: 40, route: 'now' } as const;

/** The three stagings. A window that is none of them takes the one whose shape is nearest. */
export const STAGINGS: readonly Layout[] = ['desktop', 'ipad', 'iphone'];

/**
 * SHORT'S OWN STAGING, a first form (the lead's build row of Dec 11, 2026, 6:41 PM MT; kit/spec/SCREENS.md line 57: "The text
 * of the screen sits in a left column 300 px wide ...; the screen's 3D object fills the rest"). FOUND, READ on stills of main at
 * 704 by 396 and 852 by 393: a Short frame was staged as the nearest reference frame's whole picture, so Now's showcase stood
 * over the hours' numbers and its week plates ran through the readings, and the instruments stood on their own words.
 * THE RULE (`shortFraming` of ./camera.ts), where the page says the frame is Short (`format.short`): the reference picture is laid on the frame so the screen's hero box stands in the
 * middle of the room right of the column, as large as the room takes. CSS px of the frame: `columnPx` the text column;
 * `marginPx` the frame's margin; `topPx` and `footPx` what the tab pill and the foot row take; `nowTopPx` and `nowFootPx` the
 * same on Now, whose hours row and days row stand there (the foot's is the larger: what falls from the showcase needs its room over the days). `fill`: the share of the room the box takes. `mostOverFit`: the
 * picture is never laid larger than this many times the fitted framing's scale (the sky and the sea grow with it).
 * `wideShare`: a hero wider than this share of its reference frame (Tonight's ribbon, the Places row) has no room to stand in
 * and keeps the fitted framing. NOT done: those two screens; the Map keeps its own framing;
 * a change of size to or from Short is not glided.
 * `nowTopPx` was 108 and is 140 (Dec 12, 2026; a line written by the screens' builder, named in its LAND mail). FOUND, MEASURED on
 * live stills of main 17a7c00e at 852 by 393: the hours row of Now on Short runs from y 68 to y 134 (`SHORT_HOUR` of
 * src/ui/screens/now/small.tsx: its temperatures are its last line), the box began at y 120.7, and the cloud's rim lay in "60°"
 * under 10 PM, Tornado's cloud covered the lower half of "73°", Sunny's top ray ended beside "84°". At 140 the box begins at
 * y 150 there, 16 px under the row, and what stands over the box (a ray's tip, about 7 px) stays under it too.
 * tests/now-short-hours-room.test.ts holds the room to the row's foot.
 * `nowDaysPx`, `nowLinePx`, `nowLineFromPx`, `nowFallClearPx`, `nowSkyPx` and `nowLeastShare` (Dec 12, 2026; lines written by
 * the screens' builder, named in its LAND mail). FOUND, MEASURED by the type judge on main b85928e4 at 852 by 393: the rain
 * falls from the showcase onto the sea in the days row, and its splashes lie in Monday's numbers: "85°" stands at 1.36 to 1
 * under Showers, 1.96 under Rain, 1.97 under Rainbow, 2.48 under Heavy rain. `nowFootPx` is one number and the fall is a share
 * of the box (0.63 of its height under its foot), so the taller the frame the deeper the fall lay in the row. THE RULE
 * (`shortFraming`, `nowFallY`): the row the fall meets the sea on stands `nowFallClearPx` over the days. The days of
 * src/ui/screens/now/small.tsx are one line on a frame `nowLineFromPx` high or higher, its ink beginning `nowLinePx` over the
 * frame's foot (MEASURED: y 338 of 393), and on a lower frame a stack right of the text column that begins `nowDaysPx` over
 * the foot. The picture is laid with the fall on that limit, the box beginning `nowFallClearPx` under `nowTopPx` or lower.
 * A FIRST FORM raised the room's foot alone and the horizon went up into the readings' last line, which ends at y 292
 * (MEASURED by the judge on that form at 852 by 393: Snow's lit cloud streak behind "7:20 AM", 1.64 and 1.82 to 1; Rainbow
 * "PM" 2.80; Heavy rain "in" 2.97). So where the days are one line the horizon is kept at `nowSkyPx` or lower, in the room
 * between the readings and the days, the showcase laid smaller for it but never under `nowLeastShare` of what the room takes
 * (a frame with no such room, 667 by 375, keeps the showcase and has the horizon in the readings). At 852 by 393 the box is
 * 97 px high where it was 128, the horizon at y 304 where it was at 325. tests/now-short-fall-room.test.ts holds it.
 */
export const SHORT_ROOM = { columnPx: 300, marginPx: 12, topPx: 52, footPx: 44, nowTopPx: 140, nowFootPx: 104, nowDaysPx: 70, nowLinePx: 55, nowLineFromPx: 366, nowFallClearPx: 8, nowSkyPx: 304, nowLeastShare: 0.75, fill: 0.86, mostOverFit: 1.25, wideShare: 0.9 } as const;

/**
 * THE SHARED CAMERA'S REACH ON SHORT (row 648, the lead's order D1695 of Dec 14, 2026, 5:23 AM MT). The five reading pages share one
 * camera (./instruments.ts, `SHARED_CAMERA_SCREEN`; kit/spec/MOTION.md 12.6), and Short lays that camera by one page's box, the
 * Wind ring's, 488 px of the reference frame wide. The Sun page's ring is 717 px wide there, so on a narrow Short frame it stood
 * out of the room on both sides. FOUND, MEASURED by the screens' builder on main 304ddf4d's row files: the ring's left post begins
 * at x 303 at 568 by 320, 3 px from the 300 px text column (kit/spec/SCREENS.md line 57) and 9 px inside the room's margin; the
 * bottom row's last word ends 0.2 px before it. MEASURED again by this seat on a still of main at 568 by 320: the post's lit edge
 * at x 304, its right post's outer edge past x 568, the frame's own edge.
 * THE RULE (`shortOwnFraming` of ./camera.ts; the lead's D1730 of Dec 14, 2026, 6:19 AM MT): the camera is split on the narrowest
 * Short frames alone. A page named here (`own`) whose seen box would stand left of the room under the shared camera's framing is
 * laid by its own reach, its box and the shared camera's: moved right by what is wanting, and laid smaller where that reach is
 * wider than the room, so the reach takes the room's whole width (the kit: "the screen's 3D object fills the rest"). The four
 * other pages keep the shared camera's framing on every frame, and so does a page named here on a frame where its box is clear.
 * WHAT GIVES: the Sun page's size, at 0.906 of what it was at 568 by 320 and 0.876 at 560 by 320, and the camera's hold in a change
 * of tab to or from the Sun page on those two frames (kit/spec/MOTION.md 12.6: on every other frame the five share one camera, as
 * before). At 640 by 360, 667 by 375, 704 by 396, 844 by 390 and 852 by 393 nothing changes (tests/stage-short-reach.test.ts).
 * The reach's right edge is not held to the room on a frame whose left edge is clear: at 640 by 360 the Sun's right post stands
 * 3 px into the frame's right margin, as before.
 * `clearPx`: the room a page laid by its own reach keeps right of the room's left edge, px of the frame. MEASURED on stills of the
 * first cut at 560 by 320 and 568 by 320 (at 2): the Sun ring's left post stood at 312.5 px over the sea, and its image in the
 * sea, carried by the ripples, as far left as 311.0 px. With 2 px the post stands at 314.5 and its image stays right of 312.
 */
export const SHORT_REACH = { camera: 'wind', own: ['sun'], clearPx: 2 } as const;

/**
 * A narrow phone (./camera.ts, `narrowShare`, `narrowFraming`). `marginPx`: the room kept, px of the frame, between a row of
 * objects' box and each edge of the frame: a day's word is wider than its pillar by 7 px a side and wants a clear edge (at 375 px
 * of width the reference picture's row stands 16 px in, so that frame and every wider one keep the fitted picture, to the bit).
 * `leastShare`: the least share of its fitted size the picture is laid at; the layout goes down to 320 px of width (SCREENS R03),
 * where the share is 0.84, and under this one the picture is cut by the edges again rather than made smaller.
 */
export const NARROW_PHONE = { marginPx: 16, leastShare: 0.8 } as const;

/**
 * Where the first place stands: Denver, Colorado. The runtime hands it with every frame, and it is the place of a
 * frame only while no values of the place in view have come (the first frames of a page, a place with no reply):
 * once they have, `stageFrame` stands the place where its own values say (src/scenes/place.ts, the `place-at` part).
 * On the showcase day Denver's own values are these three numbers (DATA 5.2, D16, D240).
 */
export const FIRST_PLACE_AT = { latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609 } as const;

/**
 * The values a place's own latitude, longitude and height are read from: the numbers of the value map's own sky place
 * (src/data/skyPort.ts, `SkyPlace`), so the world's sun and the screens' words are worked from one place. Asked of the
 * values' builder, Dec 5, 2026.
 */
export const PLACE_AT_VALUES = { lat: 'place.lat', lon: 'place.lon', height: 'place.elevation_m' } as const;
/**
 * The screens whose world stands at the storm's own place and not at the place in view (fault 111; the lead's order of Dec 6, 2026,
 * 6:14 AM MT): Storm, and Warning, which lies over Storm's world. Their address names a storm, not a place, so the place in view
 * (Denver on the showcase day) is not where the storm is: Atlanta's sun is down at an instant when Denver's is still up. The values
 * the storm's place is read from are the storm's own point (src/data/load.ts: `storm.lat` and `storm.lon`, degrees, north and east
 * positive; the centre of area of its warning). They hold no height: the ground stands at `HEIGHT_WHEN_ABSENT_M`.
 */
export const STORM_PLACE_ROUTES: readonly Route[] = ['storm', 'warning'];
export const STORM_AT_VALUES = { lat: 'storm.lat', lon: 'storm.lon' } as const;
/**
 * The value that names the kind of weather a place has now (`now.kind` of src/data/values.ts: one of the 25 kinds of
 * `config.kinds`, worked from the place's own condition). An address that names no kind shows this one, so the hero and the
 * world's weather are the arrived place's after a place change (the floor round R4 blockout, fault 4).
 */
export const KIND_VALUE = 'now.kind';

/** The height a place stands at when its values hold none (kit/spec/DATA.md 5.2, D16: "If absent, 0 m"). */
export const HEIGHT_WHEN_ABSENT_M = 0;
/** A latitude past this is no latitude: the place handed by the runtime stands. */
export const LATITUDE_MOST_DEG = 90;

/**
 * The ids of the world's own objects (D47). What is the place's world and
 * weather is the same object on every screen: its id begins with this and
 * carries no screen's name, so a move between two screens holds it as one
 * object and never forms or unforms it (MOTION M11).
 */
export const WORLD_ID_PREFIX = 'world.';
export const WORLD_SKY_ID = 'world.sky';
export const WORLD_WATER_ID = 'world.water';
export const WORLD_LIGHT_ID = 'world.light';

/**
 * Whether Search has a scene behind it (kit/spec/SCREENS.md, screen 15, the row Behind): on Desktop and iPad the
 * screen underneath, not moved; on iPhone a plain dark screen, no scene.
 */
export const SEARCH_HAS_SCENE: Readonly<Record<Layout, boolean>> = { desktop: true, ipad: true, iphone: false };

/**
 * Held, not ruled: with no scene, the world's own objects (`world.*`: the sky, the water, the weather) stay in the
 * frame and only the screen's objects go. The mover's law is that each object of the world is there once on every
 * frame of every move between two of the 14 routes (tests/motion-every.test.ts), and a frame with none stops the
 * weather on the way into Search. False gives the frame no object at all.
 */
export const NO_SCENE_KEEPS_WORLD: boolean = true;

/**
 * NO WEATHER KNOWN (the lead's ruling D591 of Dec 11, 2026, 7:03 PM MT: "A visitor must not read rain where no weather is
 * known"; the data keeper's two stills of 7:00 PM MT: on a Live page with the forecast source down and nothing stored, the
 * showcase kind's raining glass cloud and seven empty platforms stood under "Forecast unavailable" and "No connection.").
 * The kit: kit/spec/SCREENS.md section 5, `offline` with nothing stored: "Now shows the scene and two lines where the hero
 * goes"; `source-down`: "only the slots fed by that source hide"; `first-open`: "no numbers and no empty boxes". So, on a
 * page on the data `data` whose address names no kind and whose values give none (`KIND_VALUE`), or which has no values
 * at all where the frame says they are a source's (contract.ts, `fromSource`: Live's scene is null while it loads and when
 * every call fails): the world keeps the
 * objects of `keeps` (the sky, the sea) and nothing else of the world's; on a screen that shows a kind's own unit (Now)
 * nothing of the screen's is staged either: no hero, no fall, no bow, no empty stands.
 * THE OTHER SCREENS keep their own where the page holds values (the kind's source alone is down: their bodies read the
 * values that came). WITH NO VALUES AT ALL (the family's word of Dec 11, 2026, 10:03 PM MT, SEEN in a Live window with
 * every outside host cut: This Week stood seven pillars with no icons and no words under them; DECIDED BY THE STAGE, the
 * lead on hold): a screen's own bodies are the forecast's figures in glass (the wind's arrow, the needle, the drop, the
 * tower, the domes, the Sun's arc, the Moon's ball, the week's pillars under their days), and each stood the config's own
 * figure, a reading nobody took. So they go too, as Now's stands do ("no numbers and no empty boxes"), but the parts of
 * `stays`, by route: bodies that are true with no forecast (the Map's country, Storm's piece of it).
 * THE FORECAST ALONE DOWN (`reads`; the stage's builder, Dec 12, 2026, 2:10 PM MT, MEASURED on main 23dad846 in a Live
 * window with the forecast's host cut and every other host open, Desktop, 30 s after the page opened: the page holds values
 * (the place, the Sun, the Moon, the cities of the Map) and no kind; This Week stood seven pillars at the config's heights
 * under "Forecast unavailable", Wind a compass with an arrow, Tonight a ribbon, the Map a cloud over the place, Storm a tower
 * and a rod). `reads`, by route: the values a screen's own bodies are the figures of. Where no weather is known and not one
 * of them came, the screen's own go as with no values at all (the parts of `stays` stay). One that came is enough: a true
 * forecast may leave some out (the first day's high in the evening, the wind's bearing in a calm), and a body with one true
 * figure is no reading nobody took. A route with no
 * line here keeps its own where the page holds values: the Sun's and the Moon's are reckoned on the page and need no
 * forecast, and Places stands by the places saved.
 * The Map's storm cells stay too (`stays`): a cell is staged only where the values tell a warned storm's own place, so
 * with no values there is none, and one that stands is true whatever the forecast.
 * A page on Showcase data stands the showcase moment's kind, as ever.
 */
export const NO_WEATHER = {
  data: 'live',
  keeps: [WORLD_SKY_ID, WORLD_WATER_ID],
  stays: { map: ['map-slab', 'storm-cells'], storm: ['storm-slab'], warning: ['storm-slab'] } as Readonly<Partial<Record<Route, readonly string[]>>>,
  reads: {
    tonight: ['now.temp', 'hour[1].temp', 'hour[1].icon'], week: ['day[0].high', 'day[1].high', 'day[1].icon'], wind: ['wind.speed', 'wind.deg'],
    humidity: ['hum.value'], pressure: ['pres.value'], map: ['map.cloud_share'], storm: ['storm.top', 'storm.lat'], warning: ['storm.top', 'storm.lat'],
  } as Readonly<Partial<Record<Route, readonly string[]>>>,
  // THE AIR WHERE NO WEATHER IS KNOWN (Dec 12, 2026; decided by the stage, said to the lead and to the sky's builder at 3:15 PM MT).
  // The air named the showcase's kind, rainbow, where the address held none, so the sky drew a rainbow's sky, its deck "mostly
  // cloudy with the west open" (src/world/sky/constants.ts, `DECK`, `BREAK`): SEEN on Live pages under "Forecast unavailable" as a
  // lilac bar on the horizon from the left edge to the middle of a navy frame, at 2 PM (TYPE's find and the lead's, 3:11 and 3:13 PM
  // MT). kit/spec/SCREENS.md section 5, `first-open`: "the scene at the hour of the device's clock". So the air names a clear sky
  // by the place's own hour: `day` while the sun is up there (DATA 4.2), `night` while it is down. A first form.
  air: { day: 'sunny', night: 'clear_night' },
} as const;

/** The start of the id of every object of the world itself (D47). */
export const WORLD_ID_START = 'world.';

/**
 * `hover` at the stage's seat (./hover.ts; kit/spec/MOTION.md 2.4, line 261; the lead's ruling of Dec 8, 2026, 4:18 PM MT). The
 * share of a piece's height it rises by is the one every group reads (`MOTION.hoverShare`, src/world/shared/motion.ts).
 */
/** The start of the id of everything Now stages of its own; a kind's hero parts are among them. */
export const HOVER_ID_START = 'now.';
/** Now's own parts that are no hero's: the hour ring, the plates and their icons (the icons' wave is the family's, MOTION 7.2). */
export const HOVER_NOT_PARTS: readonly string[] = ['hour-ring', 'platforms', 'small-icons'];
/**
 * A part that keeps its own lines for its rise and is not moved by the stage (src/world/pipeline.ts): the world's cloud, and Windy's
 * and Dust's streams, which the world lifts and turns in their own draw (the same share, the same start); and Dust's heap, which
 * lies on the top stream and is drawn with that stream's own lift and turn (src/world/dust/index.ts, `heapModel`). Ice's icicles since
 * they were built (the family's, Dec 11, 2026): they hang under the world's cloud and are not moved by the stage, as they
 * were not while a stand-in; whether they rise with the cloud is their drawer's.
 * Windy's vapour is laid on the streams by the same lift and turn (src/world/vapour/sheet.ts, `createWindySheetDrawer`).
 * Dust's run (the dust along the streams, `dust-run`) is drawn with the streams' own lift and turn as the heap is (`createRunDrawer`),
 * and so are its hopping grains (`dust-grains`, `createGrainsDrawer`).
 */
export const HOVER_OWN_PARTS: readonly string[] = ['glass', 'windy-streams', 'windy-vapour', 'dust-streams', 'dust-heap', 'dust-run', 'dust-grains', 'ice-icicles'];
/**
 * Where in the loop the rise of a part at start 0 begins, in loops: the world's cloud's own start (the 0.13 written beside
 * `MOTION.hoverShare` in src/world/pipeline.ts, a number without a name there), so a hero at start 0 rises in step with a cloud.
 */
export const HOVER_START = 0.13;
/**
 * PIECES THE KIT SETS APART (MOTION 2.4, line 264: "each piece has its own phase, so the gaps between them open and close a
 * little"), as the value `phase` on the part, in loops after its sculpture's start.
 * A QUARTER: cloud and sun (3.2, line 344), crescent and cloud (3.23, line 659).
 */
export const HOVER_QUARTER = 0.25;
/** Two clouds: half a loop apart, the back one at 0.7 of the front one's rise (3.3, line 358). */
export const HOVER_BACK_CLOUD = { phase: 0.5, riseShare: 0.7 } as const;
/** A thermometer beside its sun or its crystal: half a loop from it, where the gap opens and closes most (line 264 names no number: a start). */
export const HOVER_THERMOMETER = 0.5;
/** The small stars, each on its own phase (3.21, line 629): spread evenly over the loop, none on its sculpture's own start. */
export const starHoverStart = (index: number, count: number): number => (index + 0.5) / count;

/** The screen under Search when the address names none: Search loaded by its address alone stands over Now (SCREENS 15). */
export const SEARCH_STANDS_OVER: Route = 'now';

/**
 * The opening's glass cloud (kit/spec/MOTION.md 9.3, Opening first launch; kit/spec/SCREENS.md R47 and the state `first-open`):
 * its id, and its part, the glass every glass body is staged under (its vapour is marched inside the glass pass and is no
 * object of its own). It is the showcase kind's own glass (`SHOWCASE_KIND`), read from that kind's Now, where that kind hangs it.
 */
export const OPENING_CLOUD_ID = 'opening.cloud';
export const OPENING_CLOUD_PART = 'glass';


/**
 * The hold of a fall that ended (the lead's order, Dec 5, 2026): a falling part of the world stays staged this many beats of motion time
 * after its weather ends, so that what is in the air lands (kit/spec/MOTION.md 9.1, 9.2, law M11). The values the held part carries
 * are the ones the fall's drawer reads (`rainBirths`, src/world/weather/births.ts): `born`, the beats since the births stopped and the
 * beats since they began.
 */
export const FALL_HELD_BEATS = 1.875;
export const BORN_VALUE = 'born';
export const BORN_STOPPED_VALUE = 'bornStoppedBeats';
export const BORN_STARTED_VALUE = 'bornStartedBeats';

/**
 * Where the kind's weather falls (the lead's rulings of Dec 5, 2026, 4:34 PM and 5:12 PM MT; D47 narrowed, not struck): everything
 * that falls (`WORLD_FALLING` of `now/world.ts`: `world.rain`, `world.snow`, `world.sleet`, and hail or ice pellets when a kind
 * stages them under one of those ids) is staged only on a screen whose approved picture shows rain falling, and its hold follows.
 * Looked at on approved Desktop 01 to 16: it falls on Now (under the cloud), on the Map's Rain layer, and under the cell on Storm
 * and Warning; Tonight, This week, Wind, Humidity, Pressure, Sun, Moon, the Map's Temperature, Wind and Cloud show none, and on
 * Places it falls only inside Denver's jar, which is the jar's own. Search and Sources stand over another screen and take that
 * screen's. The other things of the world (the sky, the water, the cloud decks) are as before on every screen.
 */
export const FALLS_ON: Readonly<Record<Route, boolean>> = {
  now: true,
  tonight: false,
  week: false,
  wind: false,
  humidity: false,
  pressure: false,
  sun: false,
  moon: false,
  map: true,
  storm: true,
  warning: true,
  search: true,
  places: false,
  sources: true,
};
/** On the Map it falls on these layers alone. */
export const FALLS_ON_MAP_LAYERS: readonly string[] = ['rain'];
export const MAP_ROUTE: Route = 'map';
