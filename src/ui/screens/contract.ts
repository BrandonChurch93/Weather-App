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

export type { Address, Route } from '../../app/address';
export type { Across, Down, FrameLayout, Insets, LayoutName, PhoneBands } from '../layout/layout';

// ---------------------------------------------------------------- the values

/** The reading pages, in the order of the bottom row. */
export type ReadingPage = 'wind' | 'humidity' | 'pressure' | 'sun' | 'moon';

type PlaceField = 'name' | 'state' | 'date' | 'time' | 'is_current';
type NowField = 'temp' | 'condition' | 'feels' | 'note';
type HourField = 'label' | 'icon' | 'temp' | 'pop' | 'wind' | 'hum' | 'pres';
type DayField = 'name' | 'icon' | 'high' | 'low' | 'pop';
type WindField = 'speed' | 'dir' | 'deg' | 'gust' | 'scale' | 'outlook';
type HumField = 'value' | 'dew' | 'comfort' | 'visibility' | 'low_tonight' | 'outlook';
type PresField = 'value' | 'trend' | 'next6' | 'past3' | 'outlook';
type SunField = 'next' | 'next_time' | 'until' | 'rise' | 'set' | 'daylight' | 'last_light' | 'first_light' | 'outlook';
type MoonField = 'lit' | 'phase' | 'set' | 'rise' | 'next_full' | 'outlook';
type CityField = 'temp' | 'wind' | 'cloud' | 'sky' | 'condition';
type StormField = 'event' | 'place' | 'state' | 'until' | 'dir' | 'speed' | 'toward' | 'gust' | 'hail' | 'hail_name' | 'top' | 'wind';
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
  | 'map.line'
  | `storm.${StormField}`
  | `warning.${WarningField}`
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
  /** How many there are: hours, days, the cities on the map, saved places, storms. */
  count(of: 'hour' | 'day' | 'city' | 'place' | 'storm'): number;
  /** The ids behind `city[id]`, the saved places and the storms, in the order they are shown. */
  ids(of: 'city' | 'place' | 'storm'): readonly string[];
  /** Showcase or Live, as the address says. */
  mode: 'live' | 'showcase';
  /** The forced or true state of SCREENS.md 5, or null when all is well. */
  state: string | null;
}

// ------------------------------------------------------------- the navigation

/** The parts of the address a screen may change. The address is the only holder of this state. */
export type AddressChange = Partial<Pick<Address, 'place' | 'layer' | 'view' | 'step' | 'storm' | 'q' | 'page'>>;

/** The navigation calls of the store. Each one writes the address; the screen is drawn again from it. */
export interface Navigation {
  /** Opens a screen. `change` sets queries on the way (`go('map', { layer: 'wind' })`). */
  go(route: Route, change?: AddressChange): void;
  /** Changes queries on the screen in view. `replace` leaves no step in the browser's history (typing, dragging the map). */
  set(change: AddressChange, how?: 'push' | 'replace'): void;
  /** The Back pill (R08): up the fixed tree, never back through history. */
  back(): void;
  /** Opens Search over the screen in view; `closeSearch` returns to that screen. */
  openSearch(): void;
  closeSearch(): void;
  /** The address `go` would write, for a real link (`<a href>`). */
  href(route: Route, change?: AddressChange): string;
}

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
  /** The group it belongs to for the arrow keys (SCREENS.md 9): parts of one group share one Tab stop. */
  group?: 'hours' | 'days' | 'chips' | 'cells' | 'rows' | 'facts';
}

// ----------------------------------------------------------------- the screen

/** What a screen receives. */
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
  /** Motion time in bars and world time in minutes of the place's day, for a part that must agree with the picture. Never read a clock. */
  time: { motionBars: number; worldMinutes: number };
  /** True with the device's reduced motion setting on. */
  reducedMotion: boolean;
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
