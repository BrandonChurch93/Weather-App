// Addresses (kit/spec/SCREENS.md, Addresses, R06 and R07). An address alone
// draws the same screen every time. A value the app does not know takes its
// "When absent" value; a route it does not know draws Now. Nothing here shows
// an error to a visitor.

import type { AppConfig, Layout } from '../core/config';
import { parseClockTime } from '../core/time';

export const ROUTES = [
  'now', 'tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon',
  'map', 'storm', 'warning', 'search', 'places', 'sources',
] as const;
export type Route = (typeof ROUTES)[number];

export const MODES = ['live', 'autopilot', 'capture', 'probe'] as const;
export type Mode = (typeof MODES)[number];

export const LAYERS = ['rain', 'temperature', 'wind', 'cloud'] as const;
export type DataMode = 'live' | 'showcase';

/** The place on a first open (SCREENS, Addresses: Denver, Colorado). */
export const FIRST_PLACE = 'denver-co';

export interface FrameSize {
  /** `desktop`, `ipad`, `iphone`, `WxH`, or null for the whole window. */
  name: string | null;
  width: number | null;
  height: number | null;
}

export interface Address {
  route: Route;
  place: string;
  layer: (typeof LAYERS)[number];
  view: string | null;
  step: number;
  storm: string | null;
  q: string;
  page: number;
  /** `/places?edit=1` (D86, by R06): Places is in its edit state. Absent means not editing; read on Places alone. */
  editing: boolean;
  data: DataMode;
  recorded: string | null;
  kind: string | null;
  /** Minutes of the local day, from `time=HH:MM`, or null. */
  time: number | null;
  size: FrameSize;
  chrome: boolean;
  state: string | null;
  review: boolean;
  mode: Mode;
  diag: string | null;
  // The four below are read in capture only, for the film (D of the lead's mail of Dec 5, agreed with the
  // film's builder). Live they are always at their absent value, so no visitor's address holds them.
  /** `opening=<beats>`: beats since the first frame of the first-launch opening; a fraction is allowed. Null: the screen has arrived. */
  opening: number | null;
  /** `ui=0`: false, and no interface is drawn at all, the canvas alone. True when absent. */
  ui: boolean;
  /**
   * `ui=<share>`: how far the interface has arrived, 0 to 1, a fraction is allowed: the canvas's glass and the icons on it are
   * formed by it (their `phase`), for the film's way back to the interface (cut/CUES.md, `closeups:desktop`). 1 when absent.
   */
  uiShare: number;
  /** `ahead=<hours>`: hours ahead of now on the hour ring, 0 to 23, a fraction is allowed. 0 when absent. */
  hoursAhead: number;
  /** `closeup=<share>`: how far the close view (`diag=closeup`) has travelled, 0 the screen's own frame to 1 the close-up, a fraction is allowed (Q47). Null when absent: the whole close-up. */
  closeup: number | null;
  /** `touch=<control>,<state>`: a touch on the point of light of the hour ring (`ring`) or on the word NOW (`now`). Null when absent. */
  touch: Touch | null;
  /**
   * `focus=<control>`: the control that wears the keyboard's focus ring in this frame, by the name the page gives it
   * (`data-control`: `own:ring`, `tab:map`, `back`, `page:wind` ...). Capture only, so a judged frame can show the
   * ring without a key pressed (SCREENS.md 4: the looks come from the app's own state). Null when absent.
   */
  focus: string | null;
  /**
   * `look=<control>,<hover|pressed>`: the control that wears its look under the pointer or its pressed look in this
   * frame, whole (the type at full white, or dimmed to 80%; SCREENS.md 4), by the name the page gives it, as `focus`.
   * Capture only, so a judged frame can show the two looks with no pointer. Null when absent.
   */
  look: { control: string; state: 'hover' | 'pressed' } | null;
  /** `icon=<I01 to I39>`: the one icon the icon family's frame shows close (`diag=icons-platforms`, src/scenes/icons/). Capture only; absent on every other address. The family's line (Dec 12, 2026). */
  icon?: string;
}

export const TOUCH_CONTROLS = ['ring', 'now'] as const;
export const TOUCH_STATES = ['down', 'drag', 'up'] as const;
export interface Touch {
  control: (typeof TOUCH_CONTROLS)[number];
  state: (typeof TOUCH_STATES)[number];
}

function fraction(value: string | null, low: number, high: number): number | null {
  if (value === null || !/^\d+(\.\d+)?$/.test(value)) return null;
  const n = Number(value);
  return n >= low && n <= high ? n : null;
}

function parseTouch(value: string | null): Touch | null {
  if (value === null) return null;
  const [control, state, ...more] = value.split(',');
  if (more.length > 0 || !(TOUCH_CONTROLS as readonly string[]).includes(control ?? '') || !(TOUCH_STATES as readonly string[]).includes(state ?? '')) return null;
  return { control: control as Touch['control'], state: state as Touch['state'] };
}

/** A control's name as the page writes it: letters, digits, `:`, `-`, `_` and `.`, at most 64. */
function parseFocus(value: string | null): string | null {
  return value !== null && /^[A-Za-z0-9:_.-]{1,64}$/.test(value) ? value : null;
}

/** `look=<control>,<state>`: a control's name as `focus` takes it, and `hover` or `pressed`. */
function parseLook(value: string | null): Address['look'] {
  if (value === null) return null;
  const [control, state, ...more] = value.split(',');
  if (more.length > 0 || parseFocus(control ?? null) === null || (state !== 'hover' && state !== 'pressed')) return null;
  return { control: control!, state };
}

function oneOf<T extends string>(value: string | null, allowed: readonly T[], absent: T): T {
  return value !== null && (allowed as readonly string[]).includes(value) ? (value as T) : absent;
}

function wholeNumber(value: string | null, low: number, high: number, absent: number): number {
  if (value === null || !/^\d+$/.test(value)) return absent;
  const n = Number(value);
  return n >= low && n <= high ? n : absent;
}

function parseSize(value: string | null, config: AppConfig): FrameSize {
  if (value === null) return { name: null, width: null, height: null };
  if (value in config.sizes) {
    const size = config.sizes[value as Layout];
    return { name: value, width: size.width, height: size.height };
  }
  const found = /^(\d{2,5})x(\d{2,5})$/.exec(value);
  if (found) return { name: value, width: Number(found[1]), height: Number(found[2]) };
  return { name: null, width: null, height: null };
}

/**
 * Reads an address: a path (or the same name after `#/`) and a query.
 * `address` may be a whole URL, or a path with a query, such as `/map?layer=wind`.
 */
/**
 * `drawer=standins`, read once from the address the page was opened at and only with `mode=capture`: the world
 * makes no pipeline and draws every object as a flat stand-in (the film tool's fast pass). Null on any other
 * address, so the page a visitor opens can never ask for it. It is not a part of `Address`: the drawer is chosen
 * when the picture is made and no later address changes it.
 */
export function drawerOf(address: string): 'standins' | null {
  const url = new URL(address, 'http://app.invalid/');
  const query = new URLSearchParams(url.search);
  if (url.hash.startsWith('#/') && url.hash.includes('?')) {
    new URLSearchParams(url.hash.slice(url.hash.indexOf('?') + 1)).forEach((value, name) => query.set(name, value));
  }
  return query.get('mode') === 'capture' && query.get('drawer') === 'standins' ? 'standins' : null;
}

/**
 * `debug=shaders` in any address, read once as the page loads: three checks every program it links and logs a
 * broken one, at the cost of a wait on a program's first use (src/core/renderer.ts). A builder's word: nothing
 * the app writes carries it.
 */
export function debugShadersOf(address: string): boolean {
  return builderWord(address, 'debug') === 'shaders';
}

/** `gate=off`, `gate=wait` or `gate=auto`: the frame gate a live page runs with (src/app/frameGate.ts); null when the address names none. A builder's word. */
export function frameGateOf(address: string): 'off' | 'wait' | 'auto' | null {
  const word = builderWord(address, 'gate');
  return word === 'off' || word === 'wait' || word === 'auto' ? word : null;
}

/**
 * `level=high`, `level=medium` or `level=low`: the level a live page draws at, for good (no probe, no step).
 * `level=from-high`, `from-medium` or `from-low`: the level it starts at in place of the probe's pick; it steps by
 * the rule from there (src/app/level.ts). Null when the address names none: the probe picks. A builder's word.
 */
export function levelOf(address: string): { level: 'high' | 'medium' | 'low'; steps: boolean } | null {
  const word = builderWord(address, 'level');
  if (word === null) return null;
  const steps = word.startsWith('from-'), level = steps ? word.slice('from-'.length) : word;
  return level === 'high' || level === 'medium' || level === 'low' ? { level, steps } : null;
}

/** `warm=whole`: every part of the world is met whole before the first frame (src/app/warm.ts). A builder's word. */
export function warmOf(address: string): 'whole' | null {
  return builderWord(address, 'warm') === 'whole' ? 'whole' : null;
}

/** A query the Addresses table does not hold, read where a page was opened: before the `#` or after the route inside it. */
function builderWord(address: string, name: string): string | null {
  const url = new URL(address, 'http://app.invalid/');
  const query = new URLSearchParams(url.search);
  if (url.hash.startsWith('#/') && url.hash.includes('?')) {
    new URLSearchParams(url.hash.slice(url.hash.indexOf('?') + 1)).forEach((value, key) => query.set(key, value));
  }
  return query.get(name);
}

/**
 * `held` is the mode the app is already in: an address set from inside it (`window.drawn.setAddress`,
 * a link) is read in that mode, whatever its own `mode=` says or leaves out.
 */
export function parseAddress(address: string, config: AppConfig, held: Mode | null = null): Address {
  const url = new URL(address, 'http://app.invalid/');
  const hashPath = url.hash.startsWith('#/') ? url.hash.slice(1).split('?')[0] : null;
  const path = hashPath ?? url.pathname;
  const last = path.replace(/\/+$/, '').split('/').pop() ?? '';
  const route = oneOf(last === '' || last === 'index.html' ? 'now' : last, ROUTES, 'now');
  // The query may sit before the `#` or after the route inside it; the one inside wins.
  const query = new URLSearchParams(url.search);
  if (url.hash.startsWith('#/') && url.hash.includes('?')) {
    new URLSearchParams(url.hash.slice(url.hash.indexOf('?') + 1)).forEach((value, name) => query.set(name, value));
  }
  const get = (name: string) => query.get(name);

  const kind = get('kind') !== null && get('kind')! in config.kinds ? get('kind') : null;
  const time = get('time') !== null ? parseClockTime(get('time')!) : null;
  const mode = held ?? oneOf(get('mode'), MODES, 'live');
  // Capture and autopilot run on Showcase data and make no outside call (kit/05-ARCHITECTURE.md, Modes).
  const showcase = kind !== null || time !== null || mode === 'capture' || mode === 'autopilot' || get('recorded') !== null;
  const data: DataMode = showcase ? 'showcase' : oneOf(get('data'), ['live', 'showcase'] as const, 'live');

  return {
    route,
    place: get('place') && /^[a-z0-9-]+$/.test(get('place')!) ? get('place')! : FIRST_PLACE,
    layer: oneOf(get('layer'), LAYERS, 'rain'),
    view: get('view') && /^-?\d+(\.\d+)?,-?\d+(\.\d+)?,\d+(\.\d+)?$/.test(get('view')!) ? get('view') : null,
    step: wholeNumber(get('step'), 0, 24, 0),
    storm: get('storm'),
    q: get('q') ?? '',
    page: wholeNumber(get('page'), 1, 9999, 1),
    editing: route === 'places' && get('edit') === '1',
    data,
    recorded: get('recorded') && /^\d{8}T\d{4}Z$/.test(get('recorded')!) ? get('recorded') : null,
    kind,
    time,
    size: parseSize(get('size'), config),
    chrome: get('chrome') === '1',
    state: get('state'),
    review: get('review') === '1',
    mode,
    diag: mode === 'capture' ? get('diag') : null,
    opening: mode === 'capture' ? fraction(get('opening'), 0, 100000) : null,
    ui: !(mode === 'capture' && fraction(get('ui'), 0, 1) === 0),
    uiShare: mode === 'capture' ? fraction(get('ui'), 0, 1) ?? 1 : 1,
    hoursAhead: mode === 'capture' ? fraction(get('ahead'), 0, 23) ?? 0 : 0,
    closeup: mode === 'capture' ? fraction(get('closeup'), 0, 1) : null,
    touch: mode === 'capture' ? parseTouch(get('touch')) : null,
    focus: mode === 'capture' ? parseFocus(get('focus')) : null,
    look: mode === 'capture' ? parseLook(get('look')) : null,
    ...(mode === 'capture' && /^I(0[1-9]|[12]\d|3\d)$/.test(get('icon') ?? '') ? { icon: get('icon')! } : {}), // the family's line (Dec 12, 2026)
  };
}

const two = (n: number) => String(n).padStart(2, '0');

/** The query of an address. Values at their "When absent" value are left out. */
export function formatQuery(address: Address): string {
  const query = new URLSearchParams();
  if (address.place !== FIRST_PLACE) query.set('place', address.place);
  if (address.layer !== 'rain') query.set('layer', address.layer);
  if (address.view !== null) query.set('view', address.view);
  if (address.step !== 0) query.set('step', String(address.step));
  if (address.storm !== null) query.set('storm', address.storm);
  if (address.q !== '') query.set('q', address.q);
  if (address.page !== 1) query.set('page', String(address.page));
  if (address.editing && address.route === 'places') query.set('edit', '1');
  if (address.data === 'showcase' && address.kind === null && address.time === null && address.mode !== 'capture' && address.mode !== 'autopilot' && address.recorded === null) query.set('data', 'showcase');
  if (address.recorded !== null) query.set('recorded', address.recorded);
  if (address.kind !== null) query.set('kind', address.kind);
  if (address.time !== null) query.set('time', `${two(Math.floor(address.time / 60))}:${two(address.time % 60)}`);
  if (address.size.name !== null) query.set('size', address.size.name);
  if (address.chrome) query.set('chrome', '1');
  if (address.state !== null) query.set('state', address.state);
  if (address.review) query.set('review', '1');
  if (address.mode !== 'live') query.set('mode', address.mode);
  if (address.diag !== null) query.set('diag', address.diag);
  if (address.opening !== null) query.set('opening', String(address.opening));
  if (!address.ui) query.set('ui', '0');
  else if (address.uiShare < 1) query.set('ui', String(address.uiShare));
  if (address.hoursAhead !== 0) query.set('ahead', String(address.hoursAhead));
  if (address.closeup !== null) query.set('closeup', String(address.closeup));
  if (address.touch !== null) query.set('touch', `${address.touch.control},${address.touch.state}`);
  if (address.focus !== null) query.set('focus', address.focus);
  if (address.look !== null) query.set('look', `${address.look.control},${address.look.state}`);
  if (address.icon !== undefined) query.set('icon', address.icon); // the family's line (Dec 12, 2026)
  return query.toString();
}

/** Writes an address back as a path and a query. */
export function formatAddress(address: Address): string {
  const text = formatQuery(address);
  return `/${address.route === 'now' ? '' : address.route}${text ? `?${text}` : ''}`;
}

/**
 * R07. `path`: routes are real paths (`/map`). `hash`: the same names after
 * `#/` (`index.html#/map`), for a host that does not send every path to the app.
 */
export type WriteForm = 'path' | 'hash';

/**
 * The form the app writes when it navigates, chosen once at startup from the
 * path the page was loaded at. Real paths only when the host was seen to
 * rewrite: the page loaded at a known route path, or it loaded at `/` and
 * `rewriteSeen` says a route path answered with the app. Never a guess.
 */
export function chooseWriteForm(pathname: string, rewriteSeen = false): WriteForm {
  const known = (ROUTES as readonly string[]).filter((route) => route !== 'now').map((route) => `/${route}`);
  if (known.includes(pathname.replace(/\/+$/, ''))) return 'path';
  if (pathname === '/' && rewriteSeen) return 'path';
  return 'hash';
}

/**
 * The address as the app writes it into the address bar. In `hash` form
 * `basePath` is the path the page was loaded at and stays as it is.
 */
export function writeAddress(address: Address, form: WriteForm, basePath = '/'): string {
  if (form === 'path') return formatAddress(address);
  const text = formatQuery(address);
  return `${basePath}${text ? `?${text}` : ''}#/${address.route === 'now' ? '' : address.route}`;
}
