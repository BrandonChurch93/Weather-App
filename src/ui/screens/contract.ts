// THE SCREEN CONTRACT. Every screen of the app is written against this file
// and against nothing else of the frame. README.md beside it says, in plain
// words, how to add a screen in one file.
//
// A screen is a function from what it receives (ScreenProps) to a flat list
// of named parts (ScreenPart[]). The frame draws the parts. Because the frame
// keeps one element per part name for as long as the screen is open, a part
// keeps one identity when the layout changes (kit/spec/SCREENS.md, R05), and
// the move between layouts (kit/spec/MOTION.md, M11 and 9) is built once, in
// the frame, on that identity.

import type { ReactNode } from 'react';
import type { Address, Route } from '../../app/address';
import type { Across, Down, FrameLayout, LayoutName } from '../layout/layout';
import type { MoveNow, ObjectTouch, ScrollState } from '../../motion';
import type { HandRead, TimeBarRead } from '../../motion/hand';
import { PANELS_BY } from '../frame/settings';

export type { Address, Route } from '../../app/address';
export type { Across, Down, FrameLayout, Insets, LayoutName, PhoneBands } from '../layout/layout';

// ---------------------------------------------------------------- the glass

/**
 * Who draws a panel's glass (kit/03-METHOD.md part 15). False: the canvas draws it (the frame's own panels and the
 * ones a screen names in `screenPanels`), and a screen draws type, hairlines and touch areas alone. True: the page's
 * own fill is the one in force (the named fallback, `PANELS_BY` in src/ui/frame/settings.ts), and a screen that has
 * such a fill lays it. A plain setting, no flag.
 */
export const PAGE_FILLS_PANELS: boolean = PANELS_BY === 'page';

// ---------------------------------------------------------------- the values

/** The reading pages, in the order of the bottom row. */
export type ReadingPage = 'wind' | 'humidity' | 'pressure' | 'sun' | 'moon';

/** `warning`, `warning_until` and `warning_storm` are there only when the place is inside a warning (R12): the event in its own case ("Severe Thunderstorm Warning"), the Warning's line ("Until 11:00 PM EDT") and the storm's id. */
type PlaceField = 'id' | 'name' | 'state' | 'date' | 'time' | 'is_current' | 'warning' | 'warning_until' | 'warning_storm';
type NowField = 'temp' | 'forecastTemp' | 'condition' | 'condition_short' | 'feels' | 'note';
type HourField = 'label' | 'icon' | 'temp' | 'pop' | 'wind' | 'hum' | 'pres';
type DayField = 'name' | 'icon' | 'high' | 'low' | 'pop';
type WindField = 'speed' | 'dir' | 'deg' | 'gust' | 'scale' | 'outlook';
type HumField = 'value' | 'dew' | 'comfort' | 'visibility' | 'low_tonight' | 'outlook';
type PresField = 'value' | 'trend' | 'next6' | 'past3' | 'outlook';
type SunField = 'next' | 'next_time' | 'until' | 'rise' | 'set' | 'daylight' | 'last_light' | 'first_light' | 'outlook';
type MoonField = 'lit' | 'phase' | 'set' | 'rise' | 'next_full' | 'outlook';
/** `name` is the city's own name; `gust` is there only when it is 3 mph or more over the speed, and for a city under a warning it is the warning's highest gust (kit/spec/DATA.md 3.8, 7.6). `lat` and `lon` are the city's own point in degrees, read by the Map to stand its chip. */
type CityField = 'name' | 'temp' | 'wind' | 'gust' | 'cloud' | 'sky' | 'condition' | 'lat' | 'lon';
/**
 * `until` is the Warning's line ("Until 11:00 PM EDT"); `untilTime` is the bare time ("11:00 PM EDT"), for "Ended {time}".
 * `city` is the storm's own city among the Map's (raw: its id as in `ids('city')`; text: its name), the one whose chip
 * carries the storm's words; `lat` and `lon` are the storm's own point in degrees (raw), as a city's are. The three are
 * of the same storm the other names speak of, and absent where the values name no city for it.
 */
type StormField = 'event' | 'place' | 'state' | 'until' | 'untilTime' | 'dir' | 'speed' | 'toward' | 'gust' | 'hail' | 'hail_name' | 'top' | 'wind' | 'city' | 'lat' | 'lon';
/** The three a storm has by its own id as well (`storm[<id>].city`, for each id of `ids('storm')`): what the stage reads to stand each storm at its own point. */
type StormPointField = 'city' | 'lat' | 'lon';
/** A row of Search (SCREENS.md 4, Screen 15): a place by its place in the list. */
type ResultField = 'name' | 'state' | 'icon' | 'temp';
type WarningField = 'text' | 'hazard' | 'source' | 'impact' | 'action' | 'path' | 'office' | 'issued';

/**
 * The value names of kit/spec/DATA.md 3.12, spelled as kit/spec/SCREENS.md
 * spells them: `now.temp`, `hour[3].temp`, `day[0].high`, `wind.speed`.
 * A city value names its city: `city[seattle-wa].temp`.
 */
export type ValueName =
  | `place.${PlaceField}`
  | `now.${NowField}`
  | `hour[${number}].${HourField}`
  | 'tonight.summary'
  | `day[${number}].${DayField}`
  | 'week.summary'
  | `wind.${WindField}`
  | `hum.${HumField}`
  | `pres.${PresField}`
  | `sun.${SunField}`
  | `moon.${MoonField}`
  | `city[${string}].${CityField}`
  | 'map.headline'
  | `bar[${number}].label`
  | 'map.line'
  | `storm.${StormField}`
  | `storm[${string}].${StormPointField}`
  | `warning.${WarningField}`
  | `result[${number}].${ResultField}`
  | 'places.headline'
  | 'places.line';

/** One value, ready for the screen. */
export interface Value {
  /** The characters on screen, already in the units and form SCREENS.md writes: "64°", "9 mph", "8:30 PM". */
  text: string;
  /** The whole words a screen reader hears (SCREENS.md 9): "64 degrees", "9 miles per hour". */
  spoken: string;
  /** The number or word underneath, for a part that draws it (a needle, a bar) and for tests. */
  raw: number | string | boolean | null;
  /** The short form of SCREENS.md 6, where the value has one: "17", "In 48 min". Absent: the value has none, and `text` is drawn. */
  short?: string;
}

/**
 * The slot through which a screen gets its values. `src/data/` fills it
 * (the value map); the frame hands it on untouched. A value that is absent
 * is `undefined`, and its slot hides: a screen never draws a dash, a zero or
 * an empty box in its place (SCREENS.md 5).
 */
export interface Values {
  /** The value by name, for the place in view (or the storm in view, for `storm.*` and `warning.*`). */
  get(name: ValueName): Value | undefined;
  /** How many there are: hours, days, the cities on the map, saved places, storms, rows of Search (six at most). */
  count(of: 'hour' | 'day' | 'city' | 'place' | 'storm' | 'result'): number;
  /**
   * The ids behind `city[id]`, the saved places, the storms and the rows of Search (place ids), in the order they are shown.
   * The current location's id is the literal `here`: with location on it stands first in `ids('place')` and is
   * counted by `count('place')`, yet it is not a saved place. It is outside the twelve, and it cannot be saved,
   * moved or removed. The saved places are the ids of `place` that are not `here`.
   */
  ids(of: 'city' | 'place' | 'storm' | 'result'): readonly string[];
  /**
   * The values of another place the set holds, by its id: a cell on Places reads its own `place.time`,
   * `place.is_current`, `place.name`, `now.temp`, `now.condition`, `day[0].high`, `day[0].low`
   * (SCREENS.md 4, Screen 16), a row of Search its own place. Undefined for an id not held.
   */
  of?(place: string): Values | undefined;
  /**
   * The same values at another step of the Map's time bar: in a step's move the chips cross from what they read at the step
   * left (kit/spec/MOTION.md 8.2, City chips). Undefined where the values cannot say (values built by hand, numbers not yet landed).
   */
  step?(at: number): Values | undefined;
  /**
   * The same values on another layer of the Map: a city's `condition` is the note of the layer in view, so in a change of
   * layer the chips cross from what they read on the layer left. Undefined where the values cannot say.
   */
  layer?(of: 'rain' | 'temperature' | 'wind' | 'cloud'): Values | undefined;
  /**
   * The same values under another kind, at that kind's hour and in its place: in a change of kind the Map's chips of one side are told from
   * the other side's. Undefined where the values cannot say (values built by hand, a kind whose set is not held).
   */
  kind?(of: string | null, time?: number | null, place?: string): Values | undefined;
  /** True when the rows of `result` are the last six places opened (R31, under "RECENT"), not matches of the typed text. */
  recent?: boolean;
  /** Showcase or Live, as the address says. */
  mode: 'live' | 'showcase';
  /** The forced or true state of SCREENS.md 5, or null when all is well. A screen reads `props.state`, not this. */
  state: string | null;
  /**
   * The clock time of the oldest data on screen, for the Updated words of R49
   * ("6:12 PM"; with zone letters for `storm`, row 50). Absent while the data
   * is fresh, or while the value map does not give it.
   *
   * `rain` is the form of the Map's rain layer at step 0, so that a screen reads no clock (D123). `raw` names
   * the form and `text` is what follows the dot of the stamp: 'fresh' (the rain file is under 20 minutes old:
   * the stamp reads NOW and the text is not drawn), 'old' (20 to 60 minutes old, or `state=stale` forced:
   * "7:22 PM", the file's own clock time with no zone letters), 'forecast' (over 60 minutes old or missing,
   * and the forecast rain for the hour is drawn: "THU 7 PM"). Undefined when there is nothing to say.
   */
  updated?(of: 'reading' | 'storm' | 'rain'): Value | undefined;
  /** The source that fails under `source-down` (kit/spec/DATA.md 12.1), or null. */
  down?: 'forecast' | 'rain-map' | 'radar' | 'warnings' | null;
  /** True while location is granted, for `no-places`. Absent or false: location is off (R37). */
  locationOn?: boolean;
  /** The id of the recorded day in play (`20261205T0639Z`), or null. A recorded day is Showcase mode (kit/spec/DATA.md 1.3) that says so in its own words (SCREENS.md 6, rows 9 and 36). */
  recorded?: string | null;
  /** The world instant the values are for, ms since the Unix epoch: the set's own in Showcase mode and on a recorded day. Null while nothing has arrived. */
  instantMs?: number | null;
}

// ------------------------------------------------- the hours and the time bar

/** The hours' hand, as `Runtime['hours']` of src/capture/drawn.ts gives it. */
export interface HoursHand {
  drag(fingerHour: number, lastHour: number): void;
  letGo(): void;
  toNow(): void;
  read(): HandRead | null;
  nowHour(): number;
}

/** What a touched thing stands at in the frame being drawn (MOTION 9.6). */
export interface TouchRead {
  read(name: string): ObjectTouch | null;
}

/** The panels' scroll (MOTION 9.7). Px are CSS px of the frame. */
export interface PanelScroll {
  /** The panels' travel under the finger from rest, and the range they may travel. */
  drag(px: number, minPx: number, maxPx: number): void;
  /** The finger lifts at this speed, CSS px a second: the panels glide and stop. */
  letGo(pxPerSecond: number): void;
  /** Where the panels stand in the frame being drawn (`panel`), and what the scene behind is shifted by (`scene`). */
  read(): ScrollState;
}

/** The Map's time bar, as `Runtime['timeBar']` gives it. */
export interface TimeBar {
  play(): void;
  read(): TimeBarRead;
}

// ----------------------------------------------------------------- the states

/** The eleven states of SCREENS.md 5 (R36), by the names `state=` takes. */
export type StateName =
  | 'first-open'
  | 'loading'
  | 'location-off'
  | 'outside-us'
  | 'offline'
  | 'stale'
  | 'source-down'
  | 'no-storm'
  | 'no-places'
  | 'no-match'
  | 'storm-ended';

/**
 * Where the state's words go on the screen in view, as the table of section
 * 5 says: where the `condition` goes (Now), where the `headline` goes (Map,
 * Places), where the `hero` goes (Now, two lines), the `line` under the
 * headline (Places), the `list` (Search: plain type in place of the rows or
 * of the location row), the `end-line` (Storm, Warning).
 */
export type StateSlot = 'condition' | 'headline' | 'hero' | 'line' | 'list' | 'end-line';

/**
 * What the state in force means for the screen in view. The frame works it
 * out once from the address, the values and the copy table; a screen puts
 * `words` in `slot` and `note` where R49 says its note goes, and writes no
 * state words of its own.
 */
export interface StateView {
  /** The state in force (forced by `state=`, or true), or null when all is well. */
  name: StateName | null;
  /** The exact words of the state on this screen, one string to a line. Empty when the state has none here. */
  words: readonly string[];
  /** Where `words` go. Null when there are none. */
  slot: StateSlot | null;
  /**
   * The data note of R49 for this screen, already one note in the order R49
   * gives, without the raised dot before it: "No connection · Updated 6:12 PM",
   * "Forecast unavailable", "Updated 6:12 PM". Null where the screen shows no
   * note (Search, Places, Sources; the Map's time goes into its stamp).
   */
  note: string | null;
  /** True when the screen's numbers are hidden by the state (`first-open`; `offline` and `stale` with nothing left). */
  bare: boolean;
}

// ------------------------------------------------------------- the navigation

/** The parts of the address a screen may change. The address is the only holder of this state. */
export type AddressChange = Partial<Pick<Address, 'place' | 'layer' | 'view' | 'step' | 'storm' | 'q' | 'page'>>;

/** The navigation calls of the store. Each one writes the address; the screen is drawn again from it. */
export interface Navigation {
  /** Opens a screen. `change` sets queries on the way (`go('map', { layer: 'wind' })`). */
  go(route: Route, change?: AddressChange): void;
  selectPlace(id: string): void;
  /** Changes queries on the screen in view. `replace` leaves no step in the browser's history (typing, dragging the map). */
  set(change: AddressChange, how?: 'push' | 'replace'): void;
  /**
   * Places' edit state (D86): on Places, writes `/places?edit=1` or takes it away, with `replace`, so the state
   * has an address (R06) and leaves no step in the browser's history. The screen reads `props.address.editing`.
   * Leaving Places ends it. Off Places the call does nothing.
   */
  setEditing(editing: boolean): void;
  /** The Back pill (R08): up the fixed tree, never back through history. */
  back(): void;
  /** Opens Search over the screen in view; `closeSearch` returns to that screen. */
  openSearch(): void;
  closeSearch(): void;
  /** The address `go` would write, for a real link (`<a href>`). */
  href(route: Route, change?: AddressChange): string;
  /**
   * "Use my location" (R31): asks the device for its position, once, because the visitor asked. The answer
   * comes back through the address and the values: Now opens on the place `here`, or `values.state` is
   * `location-off`, `outside-us` or `source-down` until the next ask. In capture nothing is asked.
   */
  askLocation(): void;
  /**
   * The saved places' three acts (kit/spec/DATA.md 9.4; the lead's ruling of Dec 5, 2026, 2:57 AM MT). The value
   * source's store carries each out: in Live the device's list is written, in Showcase the list of the visit
   * alone. The answer comes back through the values (`ids('place')`, `count('place')`), and the screen is drawn
   * again. In capture nothing is written.
   *
   * `savePlace`: "Add". The place goes to the end of the list; one already saved, or a thirteenth, changes nothing.
   * `removePlace`: the place leaves the list; one not saved changes nothing.
   * `movePlace`: the place goes to `index`, counted from 0 in the order `ids('place')` shows; past the end is the end.
   * The current location, `here`, is not a saved place: it stays first, is outside the twelve, and cannot be
   * saved, moved or removed; a move to index 0 lands right after it. In Showcase mode the current place stays first too.
   */
  savePlace(place: string): void;
  removePlace(place: string): void;
  movePlace(place: string, index: number): void;
}

/** One act on the saved places, as the store hands it to whoever carries it out. */
export type SavedPlacesAct = { act: 'save'; place: string } | { act: 'remove'; place: string } | { act: 'move'; place: string; index: number };

// ------------------------------------------------------------------ the parts

/**
 * The names that keep one identity across the layouts (R05). A part with one
 * of these names is the same part on Desktop, iPad, iPhone and Short, and
 * travels to its new place. `own:<name>` is for a part only this screen has
 * (the ribbon's label, a line under a reading).
 */
export type PartName =
  | 'tab-pill'
  | 'search-field'
  | 'back-pill'
  | 'bottom-row'
  | 'place'
  | 'hero'
  | `reading:${'wind' | 'humidity' | 'pressure' | 'sun'}`
  | `hour:${number}`
  | `day:${number}`
  | `fact:${number}`
  | 'layer-row'
  | 'time-bar'
  | 'headline'
  | `chip:${string}`
  | `cell:${string}`
  | 'title'
  | `own:${string}`;

/**
 * Where a part sits. `x` and `y` are the left and top of the part as the
 * specification writes them: CSS px of the reference frame of the layout in
 * view, measured from its top left. `from` names the corner or edge the
 * block is nearest in the reference; the frame keeps it fixed to that edge
 * when the frame is wider or taller than the scaled reference (R03), and
 * multiplies everything by s.
 *
 * With `space: 'frame'` the numbers are CSS px of the frame itself and are
 * used as written: for the iPhone bands (`frame.bands`), the Short layout,
 * and a place worked out with `frame.x()` and `frame.y()`.
 */
export interface Place {
  x: number;
  y: number;
  /** Left out, the part is as wide (or tall) as what it holds. */
  width?: number;
  height?: number;
  /** Default `['left', 'top']`. With `centre`, `x` is still the left of the part in the reference. */
  from?: [Across, Down];
  /** Default `reference`. */
  space?: 'reference' | 'frame';
  /** How the part's own box hangs on (x, y). Default `['left', 'top']`: (x, y) is its top left. `['centre', 'top']` centres it on x. */
  hang?: [Across, Down];
}

/** One named part of a screen. */
export interface ScreenPart {
  /** Its identity. The same name in every layout; no two parts of a screen share one. */
  name: PartName;
  /** Where it sits in the layout in view. Leave the part out of the list where it has no place. */
  at: Place;
  /** What it holds: type and page elements. Never a canvas: the 3D picture is the world's. */
  content: ReactNode;
  /**
   * Given, the part is one control: the frame draws it as a button with a
   * touch target of at least 44 x 44 px centred on it, the focus ring of
   * SCREENS.md 9, and Enter and Space. A part that holds several controls
   * leaves this out and uses `Press` from the frame inside `content`.
   */
  press?: () => void;
  /** The name read aloud (SCREENS.md 9, Names read aloud). Needed with `press`. */
  spoken?: string;
  /** The role read aloud when it is not a button or plain text: `img` for a picture's page control, `list`, `tablist`, `dialog`. */
  role?: string;
  /**
   * True on the one part that holds the screen's title (the place block on
   * Now, the headline on Map and Places, the page title elsewhere). When the
   * screen opens, focus goes to it (SCREENS.md 9). Exactly one part of a
   * screen carries it in every layout.
   */
  title?: boolean;
  /** True on a part that wears its own eased sizes through a change of size (`reflow.size`): the frame shifts it and does not scale it. */
  sized?: boolean;
  /** The group it belongs to for the arrow keys (SCREENS.md 9): parts of one group share one Tab stop. */
  group?: 'hours' | 'days' | 'chips' | 'cells' | 'rows' | 'facts';
  /**
   * The arrival of the opening the part follows (MOTION 9.3; SCREENS R47). Left out, the frame reads it from
   * the group (`hours`; `days` is the week) and from the names of the four readings; any other part stands from
   * the first frame, as the place and the temperature must. The frame draws the arrival: a screen does nothing.
   */
  arrives?: Exclude<OpeningPartName, 'tab-pill'>;
  /**
   * The control whose look this part wears: the name of a part of the same screen that has `press`. While that
   * control is under the pointer or pressed, the frame writes on this part the same look it writes on the control,
   * so the part's type takes the hover and the pressed looks (the rows of Desktop Now's hours list, which lie
   * beside the one control that covers them). Absent: the part wears no look, as before.
   */
  wears?: PartName;
  /**
   * True on a part whose words wear no near ground (src/ui/type/settings.ts, the rims by need): it stands in a seat
   * clear of the lit masses, among words that wear none (Short's warning line on the condition's line). Absent:
   * the part wears what its name and the kind give it (`nearOf`).
   */
  bare?: boolean;
  /**
   * The part's type for the scene's soft shade (kit/spec/SCREENS.md 8, the second of the three means): where a
   * bright kind stands behind type, the scene darkens that zone, and the frame tells it where the type is
   * (src/ui/frame/shade.ts). Left out: the part is a block of type by its own stated box, where `at` gives both
   * `width` and `height`; a part that states no box is not handed, and a test counts those. Given: see `PartBlock`.
   * `false`: the part holds no type that stands on the open scene (a touch area, a drawing, a part on its own
   * ground), and it is never a block. It changes nothing on the page.
   */
  block?: PartBlock | false;
  /** Bounds of the visible feels line relative to the moving hero, in layout pixels. */
  readonly feelsBounds?: Readonly<{ x: number; y: number; width: number; height: number }>;
}

/**
 * Where a part's type stands and how dark its ground must be (`ScreenPart.block`). The numbers are in the part's
 * own space, as `at` is: the reference frame's px (the frame multiplies by s), or CSS px of the frame with
 * `space: 'frame'`. The box is laid from the part's corner as hung (`at.hang`), so a part centred on its x has its
 * block centred on it. The larger box is the safe side: the shade falls off over a quarter of the frame's short side.
 */
export interface PartBlock {
  /** The type's width. Left out: `at.width`. One of the two must be there, or the part has no block. */
  width?: number;
  /** The type's height. Left out: `at.height`. */
  height?: number;
  /** How far the type's box begins right of and under the part's corner; a number below 0 is left of or over it. Default 0. */
  x?: number;
  y?: number;
  /**
   * The largest relative luminance the ground may have under the block's ink for 4.5 to 1 (SCREENS 8): the
   * strictest row of the part's inks, read from the one table by `limitUnder` of src/ui/frame/ink.ts and never
   * typed here. Left out: white's row, for a block that is white type alone.
   */
  limit?: number;
}

/** The parts of the interface in the order they arrive in the opening (SCREENS R47). */
export type OpeningPartName = 'condition' | 'readings' | 'hours' | 'week' | 'tab-pill';

/** The opening as the frame being drawn holds it (MOTION 9.3), from the runtime. */
export interface OpeningView {
  /** `first-open`: no data yet (SCREENS 5). `opening`: data is on hand and the screen is arriving. */
  state: 'opening' | 'first-open';
  /** How far each part has arrived, 0 to 1. */
  parts: Readonly<Record<OpeningPartName, number>>;
  /** The place and the temperature stand in type. */
  numbers: boolean;
  /** With no data, after 4 beats: the words of `first-open` stand where the condition goes. */
  words: boolean;
}

// ----------------------------------------------------------------- the screen

/** What a screen receives. */
/**
 * A change of size in progress (MOTION 9.3, Size to size; fault 340), as a screen's blocks read it. The frame
 * says where a part is and when; a block says what it looks like on the way and draws ONE state for any pair of
 * the two numbers, the layout at rest to the pixel at 1 and 1.
 * `from`: the layout left. `size`: 0 to 1 on the whole move's clock, the share on which type eases from the old
 * layout's px to the new. `arrange(part)`: 0 to 1 on the block's own clock by the part's name (`hour:3`,
 * `reading:wind`, `day:0`, `place`, `hero`): 0 the arrangement of the layout left, 1 the one arrived at; it is 1
 * when the block lands going wider and has left 0 before the block lifts off. `seen(part)`: how much of the part the
 * frame shows at this instant, 0 to 1 (an hour between the list and the ring); left out, every part is whole.
 * `rests`: where the move's two ends are known sizes (a staged move), the scale the layout left has at its own rest and the scale the
 * layout drawn has at its own: every size then goes straight from its px at the one rest to its px at the other, and never under both
 * (LAB, the lead's order of Dec 10, 2026, 2:36 AM MT). Left out, each layout's scale on the frame of the instant, as before.
 */
export interface Reflow { from: LayoutName; size: number; arrange: (part: string) => number; seen?: (part: string) => number; rests?: readonly [number, number] }

export interface ScreenProps {
  /**
   * The frame: `layout` (desktop, ipad, iphone, short, glance), the scale
   * `s`, `W`, `H`, the four `insets`, the `margin`, where top things sit
   * (`top`), the `area` the interface may use, the iPhone `bands`, and
   * `x()`, `y()`, `px()` to turn reference px into frame px.
   */
  frame: FrameLayout;
  /** The parts of the address: the route, the place in view, the map's layer, view and step, the storm, the search text, the page. Read only. */
  address: Readonly<Address>;
  /** The navigation calls of the store. */
  nav: Navigation;
  /** The values, by the names of DATA.md 3.12. */
  values: Values;
  /** The state of SCREENS.md 5 in force and its words for this screen. */
  state: StateView;
  /**
   * Motion time in bars and world time in minutes of the place's day, for a
   * part that must agree with the picture. Never read a clock. In capture
   * these are the times of the frame being drawn; live they follow the app's
   * one clock and the screen is drawn again when they move.
   */
  time: { motionBars: number; worldMinutes: number };
  /** True with the device's reduced motion setting on. */
  reducedMotion: boolean;
  /**
   * Search alone: the row the keys have lit (kit/spec/SCREENS.md line 563, "Down and Up move the lit row"), counted
   * among the places' rows. Left out: the layout's own, the first row on Desktop and iPad and none elsewhere.
   */
  litRow?: number;
  /** The change of size the frame drawn is in; absent at rest and outside a size move, and the markup is then the layout's own. */
  reflow?: Reflow;
  /**
   * The hours' hand of Now (kit/spec/MOTION.md 9.5), the runtime's own. The ring calls `drag` while a
   * pointer is down on it and moves, `letGo` when it lifts, and `toNow` from the word NOW; the world's
   * time follows by itself. Each frame the ring reads `read()`: null while the hand rests on now, else
   * the point of light and the number stand at `shownHour` and NOW is lit when `atNow`. Hours count
   * from the local midnight of the time now (an hour of tomorrow is over 24); `nowHour()` is the time
   * now on that line. Null until the picture exists. A screen keeps no hour of its own.
   */
  hours?: HoursHand | null;
  /**
   * The Map's time bar (MOTION 8.2), the runtime's own: the play button calls `play()`; each frame the
   * bar reads `read()` for the knob (`hoursFromNow`, `hourLit`, `playing`). Null until the picture exists.
   */
  timeBar?: TimeBar | null;
  /**
   * Hover and pressed (MOTION 9.6), the runtime's own, from the app's state and never the browser's hover.
   * The frame tells the runtime what the pointer is over and what is pressed: a panel by its `data-part`
   * name, or the staged object in front. A screen reads `touch.read(name)` for a panel it draws: null at
   * rest, else how far it has risen (a share of its height, under 0 when pressed), its rim's brightness
   * (1 at rest) and the ring of light from the point touched. Null until the picture exists.
   */
  touch?: TouchRead | null;
  /**
   * Scroll (MOTION 9.7), the runtime's own. A screen whose panels travel under the finger calls `drag`
   * with the travel from rest and the range, and `letGo` with the finger's speed when it lifts; each frame
   * it reads `read().panel` for where its panels stand (the glide and the spring at an edge are the
   * runtime's) and never keeps a travel of its own. The scene behind follows by itself. Null until the
   * picture exists, and on the Warning sheet and in Search, which are not such panels (9.7).
   */
  scroll?: PanelScroll | null;
  /**
   * The move the frame being drawn is in (kit/spec/MOTION.md 9), or null when none runs:
   * `move.move.name`, `move.from`, `move.to`, `move.state.share` (0 to 1) and a traveller by
   * name, `move.state.travels.find((one) => one.name === 'tab-pill')`. A part that arrives or
   * leaves reads its own share here and never runs a timer or a CSS transition of its own.
   * The frame always gives it; it is optional only so that props built by hand in a test stay valid.
   */
  move?: MoveNow | null;
  /**
   * The opening the frame being drawn is in, or null when the screen has arrived (MOTION 9.3). The frame
   * arrives whole parts by itself (`ScreenPart.arrives`); a screen reads this only for what sits inside a part
   * that stands: on Now the condition, inside the hero, follows `opening.parts.condition`.
   */
  opening?: OpeningView | null;
}

/** One screen. The default export of `src/ui/screens/<route>.tsx`. */
export interface ScreenDefinition {
  /** The route it answers. The Map's four layers are one screen: it reads `address.layer`. */
  route: Route;
  /** Its plain name, for the title read aloud and the review menu: "Now", "This week". */
  title: string;
  /** True while the file is a flat stand-in; the file also carries `export const STAND_IN = true`. */
  standIn: boolean;
  /**
   * The parts of the screen in the layout in view. Called as the body of a
   * React component, so hooks are allowed. The shared controls (tab pill,
   * Back pill, search field or button, bottom row) are the frame's: a screen
   * never returns them.
   */
  parts(props: ScreenProps): ScreenPart[];
  /** Layouts the screen has not built yet; the frame then draws its nearest built one. Leave out when all five are built. */
  not?: readonly LayoutName[];
}
