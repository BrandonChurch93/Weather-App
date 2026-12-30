// THE VALUE SOURCE. One for the app, made once from the config and the
// address the page loaded at. For the address in view and a world instant it
// gives the screens' `Values` (src/ui/screens/contract.ts) and the scenes'
// `SceneValues` (src/scenes/contract.ts) as one object.
//
// Three ways in, one parser path (kit/spec/DATA.md 1.4):
//   Showcase   the showcase day, or one of the 25 kinds by `?kind=`: files
//              that ship with the app, read from the app's own origin.
//   Recorded   `?recorded=<id>`: `data/recorded/<id>/` of the build that
//              holds it (never dist/), read from the app's own origin.
//   Live       the calls of section 2 through the reader the app hands in.
//
// Nothing here blocks a frame: `values` answers at once from what has
// arrived, and `load` is the promise a caller waits on where it must
// (`capture` waits on it before `window.drawn.ready`). Nothing here reads a
// clock or holds a timer: the instant is passed in, and so is the wait.

import { formatAddress, type Address } from '../app/address';
import type { AppConfig } from '../core/config';
import type { SceneValues } from '../scenes/contract';
import type { SavedPlacesAct, Value, ValueName, Values } from '../ui/screens/contract';
import { isFallingKind, type Kind } from './codes';
import { utcOffsetMinutes, zoneClockMinutes } from './zones';
import { minutesOfLocalDay } from '../core/time';
import { AuthoredError, isAuthored, parsePoint } from './parse';
import { stormCitiesOf, liveManifest, withHeldReplies, withRecordsSeen, withLatestSeen, deviceSeed, deviceWrites, type Past3Reading, type ReplyStore, readKeptHere, withVisitSaved, withSavedPlace, withSavedPlaceAt, withoutSavedPlace, SAVED_PLACES_MOST, stormCentres, ALERTS_ADDRESS, DATA_REPO, DATA_REPO_HOST, NWS_HOST, STATION_HOLD_MS, HERE, POINT_DECIMALS, POSITION_WAIT_MS, RETRY_WAITS_MS, callGuard, ceilingOf, CEILING_TIMES, CEILING_WINDOW_MS, ROW_CALLS, courteous, stationsInFlight, withheld, path, liveSet, parseManifest, pointAddress, pointIsOutside, readSavedPlaces, writeSavedPlaces, readSet, recordedFolder, refuseAuthored, screenValues, setValues, type Kept, type LivePlace, type ReadAnswer, type RawSet, type ReadJson, type SetOptions, type SetValues, type Wait, type Way } from './load';
import { createEaser } from './easeLive';
import { forecastView, type ForecastView } from './forecastView';
import { sky as theSky } from './sky';
import { createFader } from './fadeLive';
import { fieldDoor, openFieldDoor, readMapHourAtStep, shownFor, tellKindCountry, tellMadeClock, type FieldDoor, type KindCountry, type MapHour } from './fieldDoor';
import { farGate, isFarPlace, pressureStepsWithFar } from './farPressure';
import { RAIN_OLD_MS, RAIN_STALE_MS, mapNote, newestRainMs, pressureStepsOf, readLayerNow, windOfLayer, windsAt, type LayerRead, type WindAt } from './fields';
import { SEARCH_FROM_LETTERS, SEARCH_ROWS, parsePlaces, placeAt, placeId, searchPlaces, type Places } from './places';
import { writeClock, writeHour, writeWeekday, writeWeekdayShort, zoneOffsetMinutes } from './units';
import { ALERTS_STALE_MIN, BLOCK_STALE_MIN, blockTimeWritten } from './storm';
import { BLOCK_MAX_AGE_MIN } from './places';
import { STATE_NAMES, stateName } from './states';
import { SHOWCASE_DAY, kindFolder, shippedPlaces, shippedStateLines, shippedTowns } from './shipped';
import { STEP_LAYER_OF, headlineCities, mapReadOf, mapStepsOf, mergedSteps, rainCellsOf, viewCities, viewKey, withRain, type MapRead, type MapSeen, type MapSteps, type StepLayer } from './mapWords';

type RainCells = NonNullable<MapRead['rain']>;
import { parseStateLines, type Breath, type StateLines } from './regions';

/** Where recorded days sit, from the root of the build that holds them. */
export const RECORDED_ROOT = 'data/recorded';
/** Live: a set is asked for again when the one held is this old (2.3: the observation's refresh). */
export const LIVE_REFRESH_MS = 5 * 60 * 1000;

/** The values of the address in view. One object fits both contracts. */
/** The three forms of the rain layer at step 0, as `values.updated('rain')?.raw` names them. */
export const RAIN_FORMS = { fresh: 'fresh', old: 'old', forecast: 'forecast' } as const;
/** One hour: the forecast rain is one field per whole hour. */
const RAIN_HOUR_MS = 3600000;
/** Search asks the weather of its rows this long after typing stops (DATA 3.10: 400 ms). */
export const SEARCH_HOLD_MS = 400;
/** The texts a lawful minute of typing asks rows for: a name is typed with a pause or two, and then another name. */
export const SEARCH_TEXTS_A_MINUTE = 3;
/**
 * The ceiling on the calls of Search's rows in any 60 seconds: the most a lawful minute of typing asks, times two as
 * the host's own (D55). The second and third try of a failed call are not counted in: a row is owed no reading, so
 * where calls fail the rows are left alone the sooner.
 */
export const ROW_CEILING = CEILING_TIMES * SEARCH_TEXTS_A_MINUTE * SEARCH_ROWS * ROW_CALLS;
/** The places asked in the last minute and since left that the ceiling counts: the saved list's own length at most, so a loop of picks is still stopped. */
export const PLACES_LEFT_COUNTED = SAVED_PLACES_MOST;

export interface SourceValues extends Values, SceneValues {
  /** Never populated from a showcase, a recording, or a different place. */
  forecast?: ForecastView;
  forecastStatus?: 'Loading forecast' | 'Updating forecast' | 'Saved forecast' | null;
  weather?: {
    zone: string;
    station: string | null;
    observedMs: number | null;
    hourlyMs: number | null;
    dailyMs: number | null;
    stale: boolean;
    cached: boolean;
    observationCached: boolean;
    hourlyCached: boolean;
    dailyCached: boolean;
    refreshing: boolean;
  };
  get(name: ValueName | string): Value | undefined;
  /**
   * As the contract's, and `rain`: the form of the rain layer at step 0, so that a screen reads no clock. `raw` is
   * one of `RAIN_FORMS`; `text` is what follows the dot of the Map's stamp. `fresh`: the rain file is under 20
   * minutes old (stamp NOW; the text is the file's time and is not drawn). `old`: 20 to 60 minutes old (SCREENS 5,
   * `stale`), or the address forces `state=stale`: the clock time of the file at the place in view ("7:22 PM").
   * `forecast`: over 60 minutes old or missing, and the forecast rain for the hour is drawn: that hour ("THU 7 PM").
   * Absent while no field list is held, and when the rain layer has nothing to draw (`down` is then `rain-map`).
   */
  /**
   * And `field`: the Map's stamp at step 0 on the temperature, wind and cloud layers (DATA 12.2, line 1301). Absent
   * while the field read is the nearest whole hour's (stamp NOW). Else `raw` is `RAIN_FORMS.old` with the field's
   * own clock time (a field of the `now` family) or `RAIN_FORMS.forecast` with its day and hour (the forecast's).
   * A field read in one round can be an hour behind until the Map's next read lands: this says so.
   */
  updated?(of: 'reading' | 'storm' | 'rain' | 'field'): Value | undefined;
  /** As the contract's, and the rows of Search (`result`): at most six, for the typed text of the address (9.2). */
  count(of: 'hour' | 'day' | 'city' | 'place' | 'storm' | 'rain' | 'result'): number;
  /** As the contract's, and the place ids of the rows of Search, in the order shown. */
  ids(of: 'city' | 'place' | 'storm' | 'rain' | 'result'): readonly string[];
  /** True while the rows of Search are the last places opened (R31): the field is empty and the app hands the list in. */
  recent: boolean;
  /** The values of another place the set holds (a cell of Places, a row of Search). Undefined for a place it does not hold. */
  of(placeId: string): SourceValues | undefined;
  /**
   * The same values at another step of the Map's time bar (the keeper's seam of Dec 11, 2026): in a step's move the Map's chips
   * cross from what they read at the step left (kit/spec/MOTION.md 8.2, City chips), and the values of one address hold one step.
   */
  step(at: number): SourceValues;
  /**
   * The same values on another layer of the Map (the keeper's seam of Dec 12, 2026): a city's `condition` is the note of the
   * layer in view, so in a change of layer the Map's chips cross from what they read on the layer left.
   */
  layer(of: Address['layer']): SourceValues;
  /**
   * The same address under another kind, at that kind's hour and in its place (the keeper's seam of Dec 12, 2026): in a change
   * of kind the Map's chips of one side are told from the other side's. Undefined while that kind's set is not held.
   */
  kind(of: Address['kind'], time?: Address['time'], place?: Address['place']): SourceValues | undefined;
  /** The id of the recorded day in play, or null. A recorded day is Showcase mode with its own words (SCREENS.md 6, rows 9 and 36). */
  recorded: string | null;
  /** The world instant the values are for: the set's own in Showcase mode and on a recorded day. Null while nothing has arrived. */
  instantMs: number | null;
}

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

export interface SourceOptions {
  /** Use the explicit visitor selection; never substitute another saved or example place. */
  visitor?: boolean;
  /**
   * Reads a file of a set that ships with the app, by its path from the repo's root. The page gives its own (`browserOptions`,
   * ./browser.ts: by the sets' own list, from the app's own origin). Left out: no set is shipped, and every set is absent.
   */
  shipped?: ReadJson;
  /** Reads a file of the app's own origin by its path from the root, for a recorded day. Left out: no recorded day can play. */
  sameOrigin?: ReadJson | null;
  /** Reads the bytes of a picture of the app's own origin by its path from the root: the map fields a recorded day holds under `fields/`. Left out: a recorded day plays without its fields. */
  sameOriginBytes?: ((address: string) => Promise<Uint8Array | null>) | null;
  /** Live: reads an address of a source (section 2). Left out: Live gives `offline` and calls nothing. */
  outside?: ReadJson | null;
  /**
   * Live: the browser's own word on its connection (`navigator.onLine`), read at each `values()`. False: `offline` at once,
   * with what is held (12.1, "The browser reports no connection"); true again: the set is asked for on that read. Left out: never said.
   */
  online?: () => boolean;
  /** Live: waits between retries. Needed with `outside`. */
  wait?: Wait;
  /** Live: the device's store of replies (12.2). Left out: nothing is kept between visits, and a visit begins with nothing. */
  replies?: ReplyStore | null;
  /** Live: the places asked for, the place in view first. */
  livePlaces?: readonly LivePlace[];
  /** Reads the bytes of a picture of a shipped set (FIELDS), by its path from the root. Left out: no field is read, and the hour pressure has its NOW column alone. */
  shippedBytes?: ((address: string) => Promise<Uint8Array | null>) | null;
  /** Reads PLACES, the baked place list. Left out: the list of this build, when it holds one. */
  places?: () => Promise<unknown | null>;
  /** The state lines the regions of 7.5 are judged by. Left out, the ones the build ships. */
  stateLines?: () => Promise<unknown | null>;
  /** The page's pause for a read of a whole field (`Breath`, regions.ts): the Map's cells are then read a row at a time. Left out: in one go. */
  breath?: Breath | null;
  /** Live: reads the bytes of a picture of the data repo (FIELDS, 6.6). With it, Live reads the data repo: STORMS, the aurora grid, and the `pres` steps on Pressure. Left out: Live reads the forecast source alone. */
  outsideBytes?: ((address: string) => Promise<Uint8Array | null>) | null;
  /**
   * The most calls to one host in any 60 seconds. Left out (the app leaves it out): twice the most a lawful minute asks
   * (`ceilingOf`). `places`: how many places that minute asks for (those of the page, and those asked in the last 60 seconds).
   */
  ceiling?: (host: string, places: number) => number;
  /** The most calls Search's rows make to one host in any 60 seconds. Left out (the app leaves it out): `ROW_CEILING`. */
  rowCeiling?: (host: string) => number;
  /** The device's store: the saved places, and POINT and STATIONS kept 7 days per place (2.4). Left out: nothing is kept. */
  kept?: Kept | null;
  /** Live: true while the device gives its position; a function is read at each `values()` (the browser's own permission, kept fresh by the page). */
  locationOn?: boolean | (() => boolean);
  /** Live: the place a first open shows (SCREENS: Denver, Colorado), known without the place list. It is not a saved place. */
  firstPlace?: LivePlace;
  /** Live: the device's position, asked only when the visitor asks (R31). Null or a refusal: `location-off`. Left out: `location-off`. */
  position?: () => Promise<{ latitude: number; longitude: number } | null>;
  /** Live: reads an address with its status, for POINT at the device's position (12.6). Needed with `position`. */
  answer?: ReadAnswer | null;
  /** The ids of the places last opened, newest first, for the empty field of Search (R31). Left out: Search has no recent rows. */
  opened?: () => readonly string[];
}

/** The Map's view, as the frame hands it: `MapView` of `src/app/mapView.ts`, whose box may be left out. */
export type MapView = MapSeen;

export interface Source {
  /** Switch visitor selection (or retry it). The next values/load starts the new round. */
  selectPlace(place: LivePlace): void;
  /** Resolves when the values of this address have arrived (or cannot). Never rejects. In Live it needs the instant, and resolves after the round of calls it starts or finds running. */
  load(address: Readonly<Address>, worldMs?: number): Promise<void>;
  /**
   * The values of the address at the instant, at once: empty and `loading` until they arrive. `view` is the Map's
   * view (D71): the layout's name and the box the frame sees in degrees, by which the `map.*` words and the cities
   * of `ids('city')` are those of the map the visitor sees. A view with a layout and no box is the whole country
   * with that layout's forms; left out or null, the whole country with the desktop's.
   */
  values(address: Readonly<Address>, worldMs: number, view?: MapView | null): SourceValues;
  /** The same values for a scene, or null until they have arrived: a scene then stages from the config's own figures. */
  scene(address: Readonly<Address>, worldMs: number): SceneValues | null;
  /** Calls back each time values arrive or change. Gives the call that ends it. */
  onChange(listener: () => void): () => void;
  /**
   * Live, row 573 (./fadeLive.ts): the answer that stood on the screen of the address before the one `values` gives
   * now, and how far the new one has come, 0 to 1 over one beat of the page; null while nothing is crossing, on the
   * Map and Search, and on a made page.
   */
  fading(address: Readonly<Address>, worldMs: number): { before: SourceValues; share: number } | null;
  /** What was ignored or refused, in plain lines (1.3: ignored parameters are logged). */
  log(): readonly string[];
  /** The app wrote the saved places (9.4): Live asks for the new list on the next read. */
  savedChanged(): void;
  /**
   * Carries out an act on the saved places of the set in view: save ("Add": to the end; a place already saved,
   * a thirteenth, or one the place list does not hold changes nothing), remove, or move to an index counted
   * from 0 in the order `ids('place')` shows (past the end is the end). The current place is not a saved place
   * in Live: it stays first, cannot be moved or removed, and does not count among the 12. Live writes the
   * device's list; Showcase mode and a recorded day change the list of the visit alone and leave the device's
   * store untouched (9.4). True when the list changed: the page is then told through `onChange`.
   */
  savedPlaces(act: SavedPlacesAct): boolean;
  /**
   * The instant of a recorded day, in the manifest's own word (DATA 48): ISO, UTC, "2026-12-05T06:39:00.000Z".
   * Null while the day's manifest is not held: before its load has landed, for a day with no folder in this
   * build, and for a day that was refused. `onChange` tells when it lands.
   */
  recordedInstant(id: string): string | null;
  /**
   * Minutes east of UTC at a place at an instant (-360 for `denver-co` on the showcase evening), by the place
   * list's zone for the place and the written rule of the clock change: the same answer on every machine.
   * `here` answers by the zone the forecast office gave for the device's position, read by the machine's own zone
   * tables first and the written clocks after them, then by the zone its words were written in, then by the device's
   * own clock; null where no zone is known.
   */
  utcOffsetMinutes(placeId: string, instantMs: number): number | null;
  /**
   * The visitor asked for the device's position ("Use my location"). `here`: the place `here` is the current place.
   * `location-off`: refused, none, or no answer in 10 s. `outside-us`: POINT shows the position is outside the
   * forecast's area (12.6); the position is dropped and no place is current. `source-down`: POINT could not be had.
   * The two states stay on the values until the next ask.
   */
  locate(worldMs: number): Promise<'here' | 'location-off' | 'outside-us' | 'source-down'>;
}

/** The Map's place at an hour, read off the fields of a set (`loadHour`): null with no word. */
type HourReader = (step: number, place: { latitude: number; longitude: number }, atMs?: number | null) => Promise<MapHour['place']>;
type Held = { way: Way; id: string | null; raw: RawSet; values: SetValues; fetchedMs: number | null; made?: SetOptions; fields?: unknown; steps?: 'asked' | 'read'; winds?: 'asked' | 'read'; windLayer?: LayerRead | null; map?: 'asked' | 'radar' | 'rain-map' | null; mapMs?: number; stepReader?: (layer: StepLayer) => Promise<MapSteps | null>; stepLayers?: readonly StepLayer[]; stepViewed?: readonly string[]; rainReader?: () => Promise<RainCells | null>; rainAsked?: boolean; hourReader?: HourReader } | { failed: string };

/** Live: the warnings are asked again every 60 seconds (3.1). */
export const ALERTS_REFRESH_MS = 60 * 1000;
const MINUTE_MS = 60 * 1000;
/**
 * Minutes east of UTC at an instant in a zone, by the machine's own zone tables (the browser's); null for a name the
 * machine does not know or an instant that is not one. For the device's own position only: a listed place's clock is
 * the written one (./zones.ts), the same on every machine.
 */
function machineOffsetMinutes(zone: string, instantMs: number): number | null {
  if (!Number.isFinite(instantMs)) return null;
  try {
    const minutes = zoneOffsetMinutes(instantMs, zone);
    return Number.isFinite(minutes) ? minutes : null;
  } catch {
    return null;
  }
}
/** How long the place in view before is held after the last ask for it (a move ends well inside it). Frame seat, Dec 12, 2026. */
const VIEWED_BEFORE_MS = 10 * 1000;

const isHeld = (held: Held | undefined): held is Exclude<Held, { failed: string }> => held !== undefined && !('failed' in held);

/** The set an address names: a recorded day, a kind, the showcase day, or Live. */
export function setKeyOf(address: Readonly<Address>): string {
  if (address.recorded !== null) return `recorded:${address.recorded}`;
  if (address.data === 'showcase') return address.kind !== null ? `kind:${address.kind}` : 'day';
  return 'live';
}

/** As if `recorded` were not given (1.3): Live for a visitor, the showcase day everywhere else. */
function withoutRecorded(address: Readonly<Address>): Address {
  const showcase = address.mode !== 'live' || address.kind !== null || address.time !== null;
  return { ...address, recorded: null, data: showcase ? 'showcase' : 'live' };
}

/** A kind's country for the world's drawers (./fieldDoor.ts): its one place, where it stands and what it reads by the step. Null with no place or no hours. */
function kindCountryOf(set: SetValues, madeMs: number): KindCountry | null {
  const place = set.places.find((one) => one.id === set.currentPlace) ?? set.places[0];
  const point = place ? set.cityPoints?.[place.id] : undefined, steps = place?.steps;
  if (!place || !point || !steps || Number.isNaN(madeMs)) return null;
  return { madeMs, kindMs: set.instantMs, latitude: point.latitude, longitude: point.longitude, at: (step) => steps[step] ?? null };
}

export function createSource(config: AppConfig, loadedAt: Readonly<Address>, options: SourceOptions = {}): Source {
  let selected = options.visitor ? options.livePlaces?.[0] ?? null : null;
  let generation = 0;
  let visitorRound = 0;
  /**
   * THE VISITOR'S READINGS WAIT FOR THEIR STATIONS (D55, as `filling` and the first round do). The visitor's round wrote
   * each reply as it landed, so the first station to answer named the sky and the nearest one changed it when it came.
   * MEASURED Dec 28, 2026, 8:20 PM MT, Denver, the nearest station's replies held 5 s: the page read "30° Clear" (KAPA)
   * and 4.8 s later "32° Mostly cloudy" (KBKF); two visits at one moment could read two skies by the order their
   * replies came in. While a place's station calls are out and its round is younger than 2.0 s, its readings wait.
   */
  let visitorHold: { id: string; hold: boolean } | null = null;
  const failedFiles = new Set<string>();
  /**
   * The files whose call has ended for the round, every try made (src/data/load.ts, `onSettled`). A file is told
   * failed at its FIRST failed try (`failedFiles`), and the round tries it again 5 s and 30 s later: until those
   * are made its forecast is still being asked for, not unavailable. MEASURED Dec 28, 2026 (a browser, Denver, the
   * weather service's first answer to the hourly and the daily call made a 500, as it gives now and then): the
   * Forecast page read "Forecast unavailable for this location." from the tap until the second try landed 5 s later.
   */
  const settledFiles = new Set<string>();
  /** The file failed and the round asks it no more. */
  const gaveUp = (file: string): boolean => failedFiles.has(file) && settledFiles.has(file);
  let unsupported = false;
  let refreshed = new Set<string>();
  const observationTimes = new Set<string>();
  const shipped: ReadJson = options.shipped ?? (async () => null);
  const sameOrigin = options.sameOrigin ?? null;
  /** The place at the device's position, once it is given and inside the forecast's area; the state of the last ask. */
  let here: LivePlace | null = null;
  /** The zone POINT named for the device's position. */
  let hereZone: string | null = null;
  /** The zone the words of the device's own place were last written in (the `zone` of its values), or null before any were. */
  let hereWordsZone: string | null = null;
  let location: 'location-off' | 'outside-us' | null = null;
  /** The saved places as an act of this visit left them; null while the device's store (or the option) has the word. */
  let savedNow: LivePlace[] | null = null;
  /** The place in view when it is neither saved nor the current place (a first open, a city from Search before "Add"). */
  let viewed: LivePlace | null = null;
  /**
   * The place in view before it, held while a page still asks for it. A move from one such place to another draws both (the page
   * left and the page come to), and each is asked with its own address, turn about, in one frame: with one place held each ask
   * put the other out, read every place again and called for it again, and the reply told the page to ask again (SEEN on a live
   * page, Dec 12, 2026, 12:37 PM MT: a search row pressed, 4 frames in 123 s). Frame seat, Dec 12, 2026.
   */
  let viewedBefore: LivePlace | null = null;
  /** The app's clock at the last ask for the place in view, and for the one before it. */
  let viewedAskedMs = 0;
  let beforeAskedMs = 0;
  const locationGiven = (): boolean => (typeof options.locationOn === 'function' ? options.locationOn() === true : options.locationOn === true);
  /** The saved places alone, in their order. */
  const savedList = (): readonly LivePlace[] => savedNow ?? options.livePlaces ?? readSavedPlaces(options.kept);
  /** The place at the device's position: the one found on this visit, else the one the device keeps. */
  const hereNow = (): LivePlace | null =>
    options.visitor ? (selected?.id === HERE ? selected : null) :
    options.locationOn !== undefined && !locationGiven() ? null : (here ?? (options.livePlaces === undefined && location === null ? readKeptHere(options.kept) : null));
  /** The device's answer as last read: when it changes, the places are listed again (the own location comes or goes). */
  let givenBefore = locationGiven();
  function livePlaces(): readonly LivePlace[] {
    if (options.visitor) return selected ? [selected] : [];
    const list = savedList();
    const current = hereNow();
    const saved =
      current !== null
        ? [current, ...list.filter((p) => p.id !== HERE).map((p) => ({ ...p, isCurrent: false }))]
        : // Outside the coverage the current place does not exist (12.6).
          location === 'outside-us'
          ? list.filter((p) => p.id !== HERE).map((p) => ({ ...p, isCurrent: false }))
          : list;
    const others = [viewed, viewedBefore].filter((p, i, all): p is LivePlace => p !== null && all.findIndex((q) => q?.id === p.id) === i && !saved.some((q) => q.id === p.id));
    return others.length > 0 ? [...saved, ...others.map((p) => ({ ...p, saved: false }))] : saved;
  }
  // The app's own clock: the latest instant handed in. The ceiling counts by it, and it never runs back
  // (two readers of one frame may hand in instants a little apart).
  let lastMs = 0;
  /** The readings 3 hours back the visit has asked for, by station (load.ts, `past3Window`). */
  const windows = new Map<string, Past3Reading[]>();
  /**
   * What the records asked by their own time gave in this visit (load.ts, `skyAsk`): a record is so asked once. NO
   * READING WAITS FOR ONE (the lead's order of Dec 29, 2026, 12:12 PM MST): a place's readings show when its
   * stations have answered, as before there was such an asking, and the record corrects the sky in place when it
   * lands, through the round's own word of a reply (`onReply`); a later round holds it from its start.
   */
  const skies = new Map<string, unknown | null>();
  /** How many calls the ceiling has refused: a round in which it refused one is a round cut short. */
  let refusals = 0;
  /** The same count for the data repo: a read of the Map during which it refused a call is a read cut short, and is asked again. */
  let repoRefusals = 0;
  const allowed = (address: string): boolean => {
    if (guard.allow(address)) return true;
    if (new URL(address).host === NWS_HOST) refusals += 1;
    if (new URL(address).host === DATA_REPO_HOST) repoRefusals += 1;
    return false;
  };
  /**
   * The places asked in the last 60 seconds, by id, with the instant of the ask: a place picked a moment ago was asked
   * lawfully though the page has since left it. MEASURED on a live page at 667 by 375, Dec 12, 2026, 3:57 PM MT: a
   * first visit, one search and two places picked made 90 calls in 41 s, all answered 200; the ceiling for one place
   * is 90, so the weather service was left alone for 60 seconds and the place just picked stood under "Forecast
   * unavailable", first with "No weather for this place right now." and then over its whole weather. The schedule the
   * ceiling is set from (D55) had not counted Search's rows nor a place picked.
   */
  const askedAt = new Map<string, number>();
  const markAsked = (places: readonly { id: string }[]): void => places.forEach((place) => askedAt.set(place.id, lastMs));
  /** How many places a lawful minute asks for now: those of the page, and those asked in the last 60 seconds that it has left. */
  const placesAsked = (): number => {
    const now = new Set(livePlaces().map((place) => place.id));
    let left = 0;
    for (const [id, at] of askedAt) {
      if (lastMs - at >= CEILING_WINDOW_MS) askedAt.delete(id);
      else if (!now.has(id)) left += 1;
    }
    return now.size + Math.min(left, PLACES_LEFT_COUNTED);
  };
  // Every call of Live to an outside host passes the ceiling (D55). Past it the host is left alone for 60 seconds.
  const guard = callGuard(
    (host) => options.ceiling?.(host, placesAsked()) ?? ceilingOf(host, placesAsked(), livePlaces().some(isFarPlace)),
    () => lastMs,
  );
  // Search's rows (3.10) are counted by themselves, against what Search can lawfully ask in a minute: typing never
  // takes a call from the weather of the page. Past their ceiling the rows are left alone for 60 seconds and stand
  // with name and state, as a row does whose values have not come.
  const rowGuard = callGuard(
    (host) => options.rowCeiling?.(host) ?? (host === NWS_HOST ? ROW_CEILING : 0),
    () => lastMs,
  );
  // The browser's own word that there is no connection (12.1): a call then never leaves the device (the browser answers
  // from its own cache or fails it), so it is made and is not counted against the ceiling. Counted, the rounds of a visit
  // with no connection could meet the ceiling, and the host was left alone for 60 seconds just as the connection came back.
  const noLine = (): boolean => options.online?.() === false;

  // An explicit load can be the first call after the network comes back.
  // Observe that edge before deciding whether the previous request is fresh.
  function observeConnectivity(worldMs: number): boolean {
    const cut = noLine();
    if (cutOff && !cut) {
      if (backAnswered === null || worldMs - backAnswered >= CEILING_WINDOW_MS) {
      backAnswered = worldMs;
      offline = true;
      if (options.visitor) {
        // A request from the old connection can hang or finish after its replacement.
        // Invalidate its replies and release only the live slot, not the held weather.
        visitorRound++;
        loading.delete('live');
        asked = null;
        changedWhileAsking = false;
      } else if (loading.has('live')) changedWhileAsking = true;
      else asked = null;
      backGo();
        backSeen = new Promise<void>((go) => { backGo = go; });
      } else {
        // Flapping connections must not bypass the per-window request limit.
        const due = backAnswered + CEILING_WINDOW_MS - LIVE_REFRESH_MS;
        if (asked !== null && asked > due) asked = due;
      }
    }
    cutOff = cut;
    return cut;
  }
  const givenOutside = options.outside ?? null;
  const outside: typeof givenOutside = givenOutside === null ? null : async (address) => (noLine() || allowed(address) ? givenOutside(address) : null);
  const givenBytes = options.outsideBytes ?? null;
  const outsideBytes: typeof givenBytes = givenBytes === null ? null : async (address) => (noLine() || allowed(address) ? givenBytes(address) : null);
  const leftAlone = (address: string): boolean => guard.stopped(new URL(address).host);
  /** A window of readings (load.ts, `past3Window`) is asked only while the ceiling has a call left for it. */
  const room = (address: string): boolean => guard.room(address);
  /** The reader of Search's rows: the same calls, counted by the rows' own ceiling; nothing while the host itself is left alone. */
  const rowOutside: typeof givenOutside = givenOutside === null ? null : async (address) => (noLine() || (!leftAlone(address) && rowGuard.allow(address)) ? givenOutside(address) : null);
  const rowsLeftAlone = (address: string): boolean => leftAlone(address) || rowGuard.stopped(new URL(address).host);
  // The door of the world's drawers (./fieldDoor.ts): on a Live page they read the data repository's map fields by these same
  // guarded calls; on a made page it is shut, so capture and the showcase never call out.
  // THE LAST GOOD REPLY. The fields' index is asked of its host again on every read (./browser.ts), so each drawer of
  // the Map asks it once more after the round has; where that one call fails or the ceiling refuses it, the drawer had
  // nothing and its layer stood bare for a minute (MEASURED on a running page, Dec 11, 2026: the Temperature layer
  // without its colour after one failed call of `index.json`). A file of JSON that does not answer is answered through
  // the door with its last reply to this page, the round's own or a drawer's; a first call that fails still gives nothing.
  const lastGood = new Map<string, unknown>();
  const repoJson = async (address: string): Promise<unknown> => {
    const got = outside === null ? null : await outside(address).catch(() => null);
    if (got === null || got === undefined) return lastGood.get(address) ?? null;
    lastGood.set(address, got);
    return got;
  };
  const pageDoor: FieldDoor | null =
    loadedAt.data === 'live' && outside !== null && outsideBytes !== null
      ? { json: (file) => repoJson(`${DATA_REPO}${file}`), bytes: (file) => outsideBytes(`${DATA_REPO}${file}`).catch(() => null) }
      : null;
  openFieldDoor(pageDoor);
  // A recorded day's own door (see `readRecorded`), by the set's key: open while that day is the address's, the page's own again after.
  const recordedDoors = new Map<string, FieldDoor>();
  const held = new Map<string, Held>();
  const loading = new Map<string, Promise<void>>();
  const listeners = new Set<() => void>();
  const lines: string[] = [];
  const said = new Set<string>();
  const log = (line: string) => {
    if (said.has(line)) return;
    said.add(line);
    lines.push(line);
  };
  const tell = () => {
    cache = null;
    listeners.forEach((listener) => listener());
  };
  void config;
  /** Live: true after a round in which every call failed; the instant of the last round asked. */
  let offline = false;
  let asked: number | null = null;
  let changedWhileAsking = false;
  /** Live: the browser said at the last read that it has no connection (`SourceOptions.online`). */
  let cutOff = false;
  /**
   * Ends when the connection is next seen to return. A call that failed with no connection waits 5 and then 30 seconds
   * for its next try (2.4); with this its wait ends at the return. MEASURED on a live page, Dec 12, 2026, 4:46 PM MT:
   * the browser said the connection was back at +0.03 s, the weather service was first asked at about +31 s, and until
   * then the page said "No connection".
   */
  let backGo: () => void = () => undefined;
  let backSeen = new Promise<void>((go) => { backGo = go; });
  const back = (): Promise<void> => backSeen;
  /** The instant of the last return that was answered at once: a connection that goes and comes is answered at once only once in 60 seconds. */
  let backAnswered: number | null = null;
  /** Live: the replies of the first round so far, shown as each arrives; the instant the warnings were last asked. */
  let arriving: { raw: RawSet; worldMs: number; values: SetValues | null } | null = null;
  let alertsAsked: number | null = null;
  let alertsRunning = false;
  let placesRead: Places | null = null;

  let cache: { key: string; values: SourceValues } | null = null;

  /** PLACES, read once and only when a set holds a warning: a storm's place, the next town, the names in its words. */
  let gazetteer: Promise<Places | null> | null = null;
  /**
   * A SHIPPED SET READS ITS TOWNS, not the whole list (`shippedTowns`: the headline cities and what its storms can ask for, a
   * small piece of the site), so the page of a shipped set does not fetch the whole list. Null for any other set (a recorded
   * day, Live: `reader` is not the shipped sets' own) and where a list is handed in (`options.places`: that list is then all).
   */
  let towns: Promise<Places | null> | null = null;
  const townsFor = (reader?: ReadJson): Promise<Places | null> | null => (reader === shipped && !options.places ? (towns ??= shippedTowns().catch(() => null)) : null);
  const placesFor = (raw: RawSet, reader?: ReadJson): Promise<Places | null> => {
    const alerts = raw.files[path.alerts] as { features?: unknown[] } | null | undefined;
    if (!alerts || !Array.isArray(alerts.features) || alerts.features.length === 0) return Promise.resolve(null);
    const baked = townsFor(reader);
    if (baked) return baked;
    gazetteer ??= (options.places ?? shippedPlaces)()
      .then((list) => (placesRead = list === null ? null : parsePlaces(list)))
      .catch(() => {
        log('PLACES could not be read: a storm has no next town and takes its first county as its place.');
        return null;
      });
    return gazetteer;
  };

  /** FIELDS of a set in a folder: the `pres` layer at each place of the set, for the hour pressure. Absent files give nothing. */
  const stepsFor = async (raw: RawSet, folder: string, readJson: ReadJson, readBytes: ((address: string) => Promise<Uint8Array | null>) | null) => {
    if (readBytes === null) return null;
    try {
      const manifest = parseManifest(raw.manifest, raw.files);
      if (manifest.instantMs === null) return null;
      return await pressureStepsOf(manifest.places, manifest.instantMs, (file) => readJson(`${folder}/fields/${file}`), (file) => readBytes(`${folder}/fields/${file}`));
    } catch {
      return null;
    }
  };

  /** FIELDS of a set in a folder: the `wind` layer at the centre of each storm's polygon (3.9). Absent files give nothing. */
  const windsFor = async (raw: RawSet, folder: string, readJson: ReadJson, readBytes: ((address: string) => Promise<Uint8Array | null>) | null, way: 'showcase' | 'recorded' = 'showcase') => {
    if (readBytes === null) return null;
    try {
      const manifest = parseManifest(raw.manifest, raw.files);
      const points = stormCentres(raw, way);
      if (manifest.instantMs === null || points.length === 0) return null;
      return await windsAt(points, manifest.instantMs, (file) => readJson(`${folder}/fields/${file}`), (file) => readBytes(`${folder}/fields/${file}`));
    } catch {
      return null;
    }
  };

  /** The headline cities and the storms' own cities (8.1), each once: the fields are read under all of them. */
  const withStormCities = <C extends { id: string }>(cities: C[], storms: readonly C[]): C[] => [...cities, ...storms.filter((storm) => !cities.some((city) => city.id === storm.id))];
  /** The state lines, read once, when a set first holds a map field. */
  let stateLines: Promise<StateLines | null> | null = null;
  /** FIELDS of a set in a folder at step 0, at the headline cities (7.6), with the regions of 7.5: the map's words on temperature, wind and cloud (3.11). */
  const mapFor = async (raw: RawSet, base: string, readJson: ReadJson, readBytes: ((address: string) => Promise<Uint8Array | null>) | null, atMs: number | null = null) => {
    if (readBytes === null) return null;
    try {
      const manifest = parseManifest(raw.manifest, raw.files);
      const instantMs = atMs ?? manifest.instantMs;
      const index = (await readJson(`${base}index.json`)) as { families?: Record<string, unknown> } | null;
      // A set with no field of its own (a kind) asks for neither the place list nor the state lines.
      if (instantMs === null || !index?.families || (!index.families.now && !index.families.forecast)) return null;
      const asked = townsFor(readJson) ?? (gazetteer ??= (options.places ?? shippedPlaces)()
        .then((list) => (placesRead = list === null ? null : parsePlaces(list)))
        .catch(() => null));
      stateLines ??= (options.stateLines ?? shippedStateLines)()
        .then(parseStateLines)
        .catch(() => null);
      const places = await asked;
      const cities = withStormCities(headlineCities(manifest.places.filter((place) => place.saved !== false), places), stormCitiesOf(raw, places, instantMs));
      // A place held for the view, not saved, is read for its own chip: it is no headline city and decides no sentence.
      const viewed = viewCities(manifest.places, cities);
      return await mapReadOf([...cities, ...viewed], await stateLines, instantMs, (file) => readJson(`${base}${file}`), (file) => readBytes(`${base}${file}`), new Set(viewed.map((city) => city.id)), options.breath ?? null);
    } catch {
      return null;
    }
  };

  /** FIELDS of a set in a folder at the steps after NOW, one layer at the headline cities (7.6): what a chip shows at a step other than 0. Only the pictures the folder holds are read. */
  const mapStepsFor = async (raw: RawSet, base: string, readJson: ReadJson, readBytes: ((address: string) => Promise<Uint8Array | null>) | null, layer: StepLayer, atMs: number | null = null) => {
    if (readBytes === null) return null;
    try {
      const manifest = parseManifest(raw.manifest, raw.files);
      const instantMs = atMs ?? manifest.instantMs;
      const index = (await readJson(`${base}index.json`)) as { families?: Record<string, unknown> } | null;
      if (instantMs === null || !index?.families?.forecast) return null;
      // The place list is asked for here too: in Live the steps can be read before the fields at NOW have asked for it.
      const places = await (townsFor(readJson) ?? (gazetteer ??= (options.places ?? shippedPlaces)()
        .then((list) => (placesRead = list === null ? null : parsePlaces(list)))
        .catch(() => null)));
      const cities = withStormCities(headlineCities(manifest.places.filter((place) => place.saved !== false), places), stormCitiesOf(raw, places, instantMs));
      cities.push(...viewCities(manifest.places, cities));
      return await mapStepsOf(cities, [layer], instantMs, (file) => readJson(`${base}${file}`), (file) => readBytes(`${base}${file}`));
    } catch {
      return null;
    }
  };

  /** FIELDS of a set in a folder, the `rain` family: the cells the rain headline with no warning in view is judged on (3.11). Read when the Map's rain layer is in view. */
  const rainFor = async (raw: RawSet, base: string, readJson: ReadJson, readBytes: ((address: string) => Promise<Uint8Array | null>) | null, atMs: number | null = null): Promise<RainCells | null> => {
    if (readBytes === null) return null;
    try {
      const instantMs = atMs ?? parseManifest(raw.manifest, raw.files).instantMs;
      if (instantMs === null) return null;
      const lines = (): Promise<StateLines | null> =>
        (stateLines ??= (options.stateLines ?? shippedStateLines)()
          .then(parseStateLines)
          .catch(() => null));
      return await rainCellsOf(lines, instantMs, (file) => readJson(`${base}${file}`), (file) => readBytes(`${base}${file}`), options.breath ?? null);
    } catch {
      return null;
    }
  };

  /** The key in force: a recorded day that has no folder falls back as 1.3 says. */
  const keyOf = (address: Readonly<Address>): string => {
    const key = setKeyOf(address);
    const found = held.get(key);
    if (key.startsWith('recorded:') && found && 'failed' in found) return setKeyOf(withoutRecorded(address));
    return key;
  };

  async function readShowcase(key: string, folder: string): Promise<void> {
    const raw = await readSet(folder, shipped);
    if (raw.manifest === null || raw.manifest === undefined) {
      held.set(key, { failed: `${folder} is not shipped with this build.` });
      log(`No set at ${folder}: its values are absent.`);
      return;
    }
    // A picture two of these readers ask for (the wind's, by the storm's wind and by the map's words) is asked of the host once.
    const read = options.shippedBytes ?? null;
    const asked = new Map<string, Promise<Uint8Array | null>>();
    const once: typeof read = read && ((address) => asked.get(address) ?? (asked.set(address, read(address)), asked.get(address)!));
    const made: SetOptions = { gazetteer: await placesFor(raw, shipped), pressureSteps: await stepsFor(raw, folder, shipped, once), carryPressure: folder !== SHOWCASE_DAY, ownSteps: folder !== SHOWCASE_DAY, stormWinds: await windsFor(raw, folder, shipped, once), mapRead: await mapFor(raw, `${folder}/fields/`, shipped, once) };
    held.set(key, { way: 'showcase', id: null, raw, values: setValues(raw, 'showcase', made), made, fields: await shipped(`${folder}/fields/index.json`).catch(() => null), fetchedMs: null, stepReader: (layer) => mapStepsFor(raw, `${folder}/fields/`, shipped, options.shippedBytes ?? null, layer), rainReader: () => rainFor(raw, `${folder}/fields/`, shipped, options.shippedBytes ?? null), hourReader: hourFor(raw, `${folder}/fields/`, shipped, options.shippedBytes ?? null) });
  }

  async function readRecorded(key: string, id: string): Promise<void> {
    const folder = recordedFolder(RECORDED_ROOT, id);
    let raw: RawSet | null = null;
    if (sameOrigin !== null) {
      try {
        raw = await readSet(folder, sameOrigin);
      } catch {
        raw = null;
      }
    }
    if (raw === null || raw.manifest === null || raw.manifest === undefined) {
      held.set(key, { failed: 'no folder' });
      log(`recorded=${id} has no folder in this build: ignored.`);
      return;
    }
    try {
      refuseAuthored(raw);
      // The day's own map fields (10.12), under `fields/` at the paths the data repo publishes them: the same
      // readers as the showcase day's. A day recorded before the fields were published holds none, and a step
      // the index names but the folder does not keep is skipped (6.5). An authored file is not a recorded one.
      // Only a file the day's manifest lists is asked for: a path the folder does not keep is never fetched.
      const kept = new Set<string>();
      const listed = isObject(raw.manifest) && Array.isArray(raw.manifest.files) ? raw.manifest.files : [];
      for (const file of listed) if (isObject(file) && typeof file.path === 'string') kept.add(`${folder}/${file.path}`);
      const real: ReadJson = async (address) => {
        if (!kept.has(address)) return null;
        const got = await sameOrigin!(address);
        if (!isAuthored(got)) return got;
        log(`recorded=${id} holds an authored field file (${address}): not read (10.1).`);
        return null;
      };
      const given = kept.has(`${folder}/fields/index.json`) ? (options.sameOriginBytes ?? null) : null;
      const bytes: typeof given = given === null ? null : async (address) => (kept.has(address) ? given(address) : null);
      const made: SetOptions = {
        gazetteer: await placesFor(raw),
        pressureSteps: await stepsFor(raw, folder, real, bytes),
        stormWinds: await windsFor(raw, folder, real, bytes, 'recorded'),
        mapRead: await mapFor(raw, `${folder}/fields/`, real, bytes),
      };
      // THE WORLD'S DRAWERS ON A RECORDED DAY (./fieldDoor.ts; Dec 11, 2026, the lead's D583 item 6: a recorded day's Map drew
      // no cloud bank and no layer of its own). The day's instant is not the shipped made day's, so the drawers' first
      // read gives nothing; the door then reads the day's own kept fields, of this site, by the readers above. No call
      // leaves the site, and a file the day's manifest does not list is never asked for.
      if (bytes !== null) {
        const door: FieldDoor = { json: (file) => real(`${folder}/fields/${file}`).catch(() => null), bytes: (file) => bytes(`${folder}/fields/${file}`).catch(() => null) };
        recordedDoors.set(key, door);
        openFieldDoor(door);
      }
      held.set(key, { way: 'recorded', id, raw, values: setValues(raw, 'recorded', made), made, fields: await real(`${folder}/fields/index.json`), fetchedMs: null, stepReader: (layer) => mapStepsFor(raw!, `${folder}/fields/`, real, bytes, layer), rainReader: () => rainFor(raw!, `${folder}/fields/`, real, bytes), hourReader: hourFor(raw!, `${folder}/fields/`, real, bytes) });
    } catch (error) {
      if (!(error instanceof AuthoredError)) throw error;
      held.set(key, { failed: 'authored' });
      log(`recorded=${id} holds an authored file (${error.file}): refused (10.1).`);
    }
  }

  /** Live: the mark of each reply as last written to the device, so an unchanged one is not written again. */
  const writtenMarks = new Map<string, string>();
  /**
   * Live, before the first round: the replies the device kept from the last visit are held and shown, and the
   * round then runs as a later round does (what is held stays until the round is whole; a call that fails keeps
   * the kept reply; with no call answering the state is `offline` over the kept weather). 12.2, `deviceSeed`.
   */
  async function seedFromDevice(key: string, places: readonly LivePlace[], worldMs: number): Promise<void> {
    const store = options.replies ?? null;
    if (store === null) return;
    try {
      const { set, old } = deviceSeed(places, await store.all(), worldMs);
      if (old.length > 0) void store.drop(old).catch(() => undefined);
      if (set === null || isHeld(held.get(key))) return;
      const made: SetOptions = { gazetteer: await placesFor(set), instantMs: worldMs, currentPlace: places.find((p) => p.isCurrent)?.id ?? null, seeded: true };
      held.set(key, { way: 'live', id: null, raw: set, values: remember(setValues(set, 'live', made)), fetchedMs: worldMs, made });
      log('The replies the device kept are shown until this visit answers (12.2).');
      tell();
    } catch {
      // A store that cannot be read, or kept replies that do not read as a set: the visit begins with nothing.
    }
  }

  /**
   * 12.2: what has answered is kept on the device for the next visit. In a first round each reply is kept as it lands
   * (a visitor who leaves before the round is whole still finds the weather next time); a store that refuses keeps nothing.
   */
  function keepOnDevice(raw: RawSet, taken: readonly string[], worldMs: number): void {
    const store = options.replies ?? null;
    if (store === null) return;
    const writes = deviceWrites(raw, taken, writtenMarks, worldMs);
    if (Object.keys(writes).length > 0) void store.put(writes).catch(() => Object.keys(writes).forEach((file) => writtenMarks.delete(file)));
  }

  /**
   * The visitor has one explicit selection. Keep its replies in the same held
   * set used by the scenes, publishing each valid product independently. A
   * slow cache, a stalled map file or another city's retries never gate it.
   */
  async function readVisitor(key: string, worldMs: number): Promise<void> {
    const place = selected;
    if (!place || !outside || !options.wait) {
      asked = worldMs;
      return;
    }
    const token = generation;
    const request = ++visitorRound;
    const current = () => generation === token && visitorRound === request;
    unsupported = false;
    markAsked([place]);
    refreshed = new Set();
    failedFiles.clear();
    settledFiles.clear();
    observationTimes.clear();
    cache = null;
    const before = held.get(key);
    let fallback = isHeld(before) ? before.raw : null;
    let latest: RawSet = { manifest: liveManifest([place]), files: {} };
    const waits = { id: place.id, hold: true };
    visitorHold = waits;
    void options.wait(STATION_HOLD_MS).then(() => {
      if (visitorHold !== waits) return;
      visitorHold = null;
      cache = null;
      tell();
    });
    const regional: RawSet['files'] = {};
    const publish = () => {
      if (!current() || unsupported) return;
      const raw: RawSet = { manifest: latest.manifest, files: { ...latest.files, ...regional } };
      const taken = withHeldReplies(raw, fallback);
      withRecordsSeen(raw, fallback, lastMs);
      withLatestSeen(raw, fallback, lastMs);
      const previous = held.get(key);
      const made: SetOptions = {
        ...(isHeld(previous) ? previous.made : {}), visitor: true, instantMs: lastMs, gazetteer: placesRead,
        currentPlace: place.id === HERE ? HERE : null, seeded: !(path.alerts in regional),
      };
      const values = remember(setValues(raw, 'live', made));
      held.set(key, { ...(isHeld(previous) ? previous : {}), way: 'live', id: null, raw, values, fetchedMs: worldMs, made });
      // Device-location replies can include exact coordinates and station metadata.
      // Keep them in this visit only, even when manual-place caching is enabled.
      if (place.id !== HERE) keepOnDevice(raw, taken, worldMs);
      tell();
    };
    if (place.id !== HERE && !fallback && options.replies) {
      const store = options.replies;
      void Promise.resolve().then(() => store.all()).then(kept => {
        if (!current() || unsupported) return;
        const { set, old } = deviceSeed([place], kept, lastMs, place.id);
        // The store can finish reading after this round has already written.
        // Never drop an old entry over a newly landed replacement.
        const expired = old.filter(file => !refreshed.has(file));
        if (expired.length) void store.drop(expired).catch(() => undefined);
        if (!set) return;
        fallback = set;
        publish();
      }).catch(() => undefined);
    }
    const point = pointAddress(place.latitude, place.longitude);
    const read: ReadJson = async address => {
      if (!current() || noLine()) return null;
      if (address !== point || !options.answer) {
        const reply = await outside(address);
        return current() ? reply : null;
      }
      if (!allowed(address)) return null;
      const answer = await options.answer(address);
      if (!current() || !answer) return null;
      if (pointIsOutside(answer)) {
        unsupported = true;
        held.delete(key);
        tell();
        return null;
      }
      return answer.status === 200 ? answer.body : null;
    };
    const skip = (address: string) => !current() || unsupported || noLine() || leftAlone(address);
    const local = liveSet([place], read, options.wait, {
      visitor: true, first: place.id, kept: options.kept, nowMs: worldMs, windows, skies, room,
      leftAlone: skip,
      back,
      onFailure: file => {
        if (!current() || unsupported || failedFiles.has(file)) return;
        failedFiles.add(file);
        tell();
      },
      onSettled: file => {
        if (!current() || unsupported || settledFiles.has(file)) return;
        settledFiles.add(file);
        if (failedFiles.has(file)) tell();
      },
      onReply: part => {
        if (!current() || unsupported) return;
        latest = part;
        for (const [file, reply] of Object.entries(part.files)) {
          if (reply == null || refreshed.has(file)) continue;
        refreshed.add(file);
        failedFiles.delete(file);
          // A cached station record can win the ladder even after the same
          // station sends a newer record with a missing temperature.
          const id = /^obs(?:list)?\/(.+)\.json$/.exec(file)?.[1];
          if (!id || !isObject(reply)) continue;
          for (const row of Array.isArray(reply.features) ? reply.features : [reply]) {
            if (!isObject(row) || !isObject(row.properties)) continue;
            const p = row.properties;
            if (typeof p.timestamp === 'string' && isObject(p.temperature) && typeof p.temperature.value === 'number') {
              observationTimes.add(`${id}|${Date.parse(p.timestamp)}`);
            }
          }
        }
        if (!refreshed.has(path.point(place.id))) return;
        offline = false;
        publish();
      },
    });
    const requestRegion = courteous(read, options.wait, skip, back);
    const takeRegion = async (file: string, address: string) => {
      const reply = await requestRegion(address);
      if (!current() || unsupported || isAuthored(reply)) return;
      regional[file] = reply;
      if (refreshed.has(path.point(place.id)) || fallback) publish();
    };
    alertsAsked = worldMs;
    alertsRunning = true;
    void takeRegion(path.alerts, ALERTS_ADDRESS).catch(() => undefined).finally(() => {
      if (current()) alertsRunning = false;
    });
    if (outsideBytes) {
      void takeRegion(path.aurora, `${DATA_REPO}sky/aurora.json`).catch(() => undefined);
      void takeRegion(path.storms, `${DATA_REPO}storms/index.json`).catch(() => undefined);
    }
    const round = await local;
    if (!current()) return;
    asked = worldMs;
    offline = noLine() || (!unsupported && Object.values(round.files).every(v => v == null));
    if (!unsupported && !isHeld(held.get(key))) publish();
  }

  async function readLive(key: string, worldMs: number): Promise<void> {
    if (options.visitor) return readVisitor(key, worldMs);
    const places = livePlaces();
    markAsked(places);
    if (outside === null || options.wait === undefined || places.length === 0) {
      log('Live has no reader or no place: nothing is called.');
      asked = worldMs;
      return;
    }
    if (!isHeld(held.get(key))) await seedFromDevice(key, places, worldMs);
    const first = !isHeld(held.get(key));
    /** The replies the device keeps (POINT and STATIONS, `takeKept`): no call is made for them, so they say nothing of the connection. */
    const keptFiles = new Set(places.flatMap((place) => [path.point(place.id), path.stations(place.id)]));
    const refusedBefore = refusals;
    // When the hold of the readings ends the page is told, whether or not a reply lands then.
    if (first) void options.wait(STATION_HOLD_MS).then(() => (arriving !== null ? tell() : undefined));
    // A later round that asks a place the set holds nothing of (picked while no call could be made): that place fills as
    // its replies land, as a place just picked does (`filling`).
    const heldNow = held.get(key);
    const endFills = first || !isHeld(heldNow) ? [] : places.filter((place) => (heldNow.raw.files[path.point(place.id)] ?? null) === null).map((place) => beginFill(place.id));
    const raw = await liveSet(places, outside, options.wait, {
      dataRepo: outsideBytes !== null,
      leftAlone,
      back,
      kept: options.kept ?? null,
      nowMs: worldMs,
      windows,
      skies,
      room,
      // The place in view is asked first (12.2, `liveSet`).
      ...(lastPlace === null ? {} : { first: lastPlace }),
      // The first round shows each reply as it lands. A later round keeps what is held until it is whole.
      onReply: first
        ? (set) => {
            arriving = { raw: set, worldMs, values: null };
            keepOnDevice(set, [], worldMs);
            tell();
          }
        : (set) => {
            // What the held set has no reply for at all is put in as it lands; what it holds stays until the round is whole.
            void Promise.resolve().then(() => fillFrom(key, set, FILLS));
            // The connection is back and a call of this round answered: "No connection" falls now, not when the round is
            // whole. SEEN live, Dec 12, 2026, 12:53 PM MT: six calls of that round failed at the weather service, their
            // tries took 40 seconds, and for those 40 seconds the page said "No connection" with the connection there.
            if (!offline || cutOff) return;
            if (!Object.entries(set.files).some(([file, reply]) => !keptFiles.has(file) && reply !== null && reply !== undefined)) return;
            offline = false;
            // The warnings' own call may have failed while the connection was gone: until this round has asked them, the
            // page does not say "Warnings unavailable" (the word a set read off the device waits with, in the same way).
            const before = held.get(key);
            if (isHeld(before) && before.way === 'live' && (before.raw.files[path.alerts] ?? null) === null) readAgain(key, worldMs, { seeded: true });
            cache = null;
            tell();
          },
    }).finally(() => endFills.forEach((end) => end()));
    arriving = null;
    refuseAuthored(raw);
    // The ceiling was met during the round: what is shown stays, and the round is asked again once the host may be asked.
    if (refusals !== refusedBefore || guard.stopped(NWS_HOST)) {
      log('The ceiling on calls to api.weather.gov was met: it is left alone for 60 seconds.');
      if (!first) return;
      held.set(key, { way: 'live', id: null, raw, values: remember(setValues(raw, 'live', { gazetteer: await placesFor(raw), instantMs: worldMs, currentPlace: places.find((p) => p.isCurrent)?.id ?? null })), fetchedMs: worldMs });
      return;
    }
    asked = worldMs;
    alertsAsked = worldMs;
    // Every call failed: `offline` (12.1). What was held stays, with the time of its oldest reading. A reply the device
    // kept (POINT and STATIONS, `takeKept`) is no call: counted, a round with no connection read as one that answered, and
    // the weather on screen gave way to a set of two kept replies (SEEN live, Dec 12, 2026, 8:09 AM MT).
    offline = Object.entries(raw.files).every(([file, reply]) => keptFiles.has(file) || reply === null || reply === undefined);
    if (offline) return;
    // The Map's read of the fields at step 0 stays until the Map reads it anew (`askMap`), so no chip goes bare between rounds.
    const before = held.get(key);
    // 12.2: a call of this round that failed keeps the reply of the round before (a place's readings and forecast; never the warnings).
    const heldOver = isHeld(before) && before.way === 'live' ? withHeldReplies(raw, before.raw) : [];
    if (heldOver.length > 0) log(`${heldOver.length} calls of this round failed: the replies of the round before stand in (12.2).`);
    // One reading per load (D1015 f): a station's record seen in the round before stays in its list.
    if (isHeld(before) && before.way === 'live') withRecordsSeen(raw, before.raw, worldMs);
    // Row 564: a station's latest record of the round before stays beside the new one, so no reading falls back to a station further off.
    if (isHeld(before) && before.way === 'live') withLatestSeen(raw, before.raw, worldMs);
    const mapRead = isHeld(before) ? before.made?.mapRead : undefined;
    // The steps too: the new set asks them again when the bar stands off NOW, and the new read takes their place.
    const mapSteps = isHeld(before) ? before.made?.mapSteps : undefined;
    const made: SetOptions = { gazetteer: await placesFor(raw), instantMs: worldMs, currentPlace: places.find((p) => p.isCurrent)?.id ?? null, ...(mapRead ? { mapRead } : {}), ...(mapSteps ? { mapSteps } : {}) };
    held.set(key, { way: 'live', id: null, raw, values: remember(setValues(raw, 'live', made)), fetchedMs: worldMs, made });
    keepOnDevice(raw, heldOver, worldMs);
  }

  /** Live: the facts of each storm as last read, kept so that a storm that ends on screen keeps them (`storm-ended`, 12.1). */
  const lastFacts = new Map<string, SetValues['storms'][number]['values']>();
  function remember(values: SetValues): SetValues {
    for (const storm of values.storms) lastFacts.set(storm.id, storm.values);
    hereWordsZone = values.places.find((p) => p.id === HERE)?.zone ?? hereWordsZone;
    return values;
  }

  /**
   * THE LAST MINUTES READ ARE KEPT. The set is read again at each new minute of the instant it is asked at (`values`),
   * and the page asks at more than one clock: the picture's frame at the instant its tick began, the page and the stage
   * at the instant of the call. For the length of a tick that spans the turn of a minute they stand on its two sides,
   * and each ask read the whole set again at its own minute, back and forth. MEASURED Dec 30, 2026 (software drawing,
   * 820 by 1180 at 2, the live set, a Now tap): one tick read it 5 times, 309 ms of the page's thread; one reading
   * alone took 42 ms at a Forecast tap. So a minute read is kept with what it was read from (the same replies, the same
   * options but the instant), the last `MINUTES_KEPT` of them, and asked again it is laid back as it was read: the same
   * values, never a mix. A warning past its end in a kept minute is read anew, as before.
   */
  const MINUTES_KEPT = 3;
  let minutesRead: { raw: RawSet; made: SetOptions; values: SetValues }[] = [];
  const sameButInstant = (a: SetOptions, b: SetOptions): boolean => {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)] as (keyof SetOptions)[]);
    for (const k of keys) if (k !== 'instantMs' && a[k] !== b[k]) return false;
    return true;
  };
  const endedBy = (values: SetValues, worldMs: number): boolean => values.storms.some(s => s.endsIso && Date.parse(s.endsIso) <= worldMs);

  /** Live, every minute: the same replies read at the new instant, so the time and the times until tick. No call is made. */
  function readAgain(key: string, worldMs: number, change: Partial<SetOptions> = {}, files: Record<string, unknown> | null = null): void {
    const found = held.get(key);
    if (!isHeld(found) || found.way !== 'live') return;
    const raw = files === null ? found.raw : { ...found.raw, files };
    const made: SetOptions = { ...found.made, ...change, instantMs: worldMs };
    const minute = Math.floor(worldMs / MINUTE_MS);
    const kept = minutesRead.find((one) => one.raw === raw && Math.floor((one.made.instantMs ?? Number.NaN) / MINUTE_MS) === minute && sameButInstant(one.made, made) && !endedBy(one.values, worldMs));
    if (kept) {
      held.set(key, { ...found, raw, values: remember(kept.values), made: kept.made });
      cache = null;
      return;
    }
    try {
      const values = remember(setValues(raw, 'live', made));
      held.set(key, { ...found, raw, values, made });
      cache = null;
      minutesRead = [{ raw, made, values }, ...minutesRead.filter((one) => one.raw === raw)].slice(0, MINUTES_KEPT);
    } catch (error) {
      log(`live: ${String((error as Error).message)}`);
    }
  }

  /** Live: the warnings alone, every 60 seconds. A failed call leaves the warnings unknown (`source-down`), never "Quiet". */
  function askAlerts(key: string, worldMs: number): void {
    const token = generation;
    const request = visitorRound;
    if (outside === null || options.wait === undefined) return;
    alertsRunning = true;
    alertsAsked = worldMs;
    void courteous(outside, options.wait, leftAlone, back)(ALERTS_ADDRESS)
      .then(async (reply) => {
        if (token !== generation || request !== visitorRound || isAuthored(reply)) return;
        const found = held.get(key);
        if (!isHeld(found) || (reply === null && guard.stopped(NWS_HOST))) return;
        // With no connection a call that fails says nothing of the warnings: the reply held stays, and a storm on screen with
        // it (SCREENS 5 `offline`: stored data under the limits of `stale`; a warning past its own end still leaves, 8.1).
        // SEEN on a live page, Dec 12, 2026, 1:30 PM MT: 50 s after the connection went, Storm lost every word and the
        // Warning a visitor was reading left the screen. Frame seat, Dec 12, 2026.
        if (reply === null && (offline || options.online?.() === false)) return;
        const files = { ...found.raw.files, [path.alerts]: reply };
        const gazetteer = await placesFor({ ...found.raw, files });
        if (token !== generation || held.get(key) !== found) return;
        // A storm new with these warnings takes its wind from the layer on hand, at once (3.9): no call, no wait for the next whole round.
        const layer = held.get(key);
        const stormWinds = isHeld(layer) && layer.windLayer ? { ...layer.made?.stormWinds, ...windsOn(layer.windLayer, { ...found.raw, files }, worldMs) } : undefined;
        readAgain(key, options.visitor ? lastMs : worldMs, { gazetteer, seeded: false, ...(stormWinds ? { stormWinds } : {}) }, files);
        tell();
      })
      .finally(() => {
        if (token === generation && request === visitorRound) alertsRunning = false;
      });
  }

  /**
   * A file of JSON of the data repo for Pressure and for Storm, with the two more tries of 2.4 (5 and 30 seconds)
   * where a wait is given. SEEN on Live pages, Dec 12, 2026, 7:04 and 8:44 AM MT: one call of `index.json` failed
   * (why is UNKNOWN; the host answered the next call), and MEASURED with that call made to fail: Pressure stood with
   * no hour and no "NEXT 6 HOURS" until the set was read anew, up to 5 minutes later.
   */
  const repoTried = (address: string): Promise<unknown | null> =>
    outside === null ? Promise.resolve(null) : options.wait === undefined ? outside(address) : courteous(outside, options.wait, leftAlone, back)(address);

  /** The far field's list (./farPressure.ts): absent, old or short once, it is asked again no sooner than 10 minutes later (D1015). */
  const farDoor = farGate();

  /** Live, on Pressure: the `pres` steps of the data repo at each place (6.6: only what the screen in view needs). */
  function askSteps(key: string, worldMs: number): void {
    const token = generation;
    const found = held.get(key);
    const bytes = outsideBytes;
    const once = outside;
    if (!isHeld(found) || once === null || bytes === null) return;
    held.set(key, { ...found, steps: 'asked' });
    // A far file is asked once: a list that is not there is not tried again at 5 and 30 seconds.
    const far = { readList: (file: string) => once(`${DATA_REPO}${file}`).catch(() => null), gate: farDoor, nowMs: lastMs };
    void pressureStepsWithFar(livePlaces(), worldMs, (file) => repoTried(`${DATA_REPO}${file}`), (file) => bytes(`${DATA_REPO}${file}`), far)
      .then((pressureSteps) => {
        if (generation !== token) return;
        const now = held.get(key);
        if (!isHeld(now)) return;
        // Left alone mid-read: the steps are asked again later.
        if (guard.stopped(DATA_REPO_HOST)) return void held.set(key, { ...now, steps: undefined });
        held.set(key, { ...now, steps: 'read' });
        readAgain(key, now.made?.instantMs ?? worldMs, { pressureSteps });
        tell();
      })
      .catch(() => undefined);
  }

  /** The wind at the centre of each storm of a set, read off a `wind` layer on hand (3.9). No call is made. */
  const windsOn = (layer: LayerRead, raw: RawSet, worldMs: number): Record<string, WindAt> => {
    const out: Record<string, WindAt> = {};
    for (const point of stormCentres(raw, 'live', { instantMs: worldMs })) {
      const wind = windOfLayer(layer, point.latitude, point.longitude);
      if (wind !== null) out[point.id] = wind;
    }
    return out;
  };

  /**
   * Live, on Storm: the `wind` layer of the data repo, read at the centre of each storm's polygon (3.9; 6.6: only
   * what the screen in view needs). Asked once for a set as it is held, when it holds a storm; a set read anew asks
   * again. The layer is kept, so a storm that appears with the warnings read every 60 seconds gets its wind from
   * it at once, with no call (`askAlerts`); it is read at the storms the set holds when it lands, not when it was asked.
   */
  function askWinds(key: string, worldMs: number): void {
    const token = generation;
    const found = held.get(key);
    const bytes = outsideBytes;
    if (!isHeld(found) || outside === null || bytes === null) return;
    held.set(key, { ...found, winds: 'asked' });
    void readLayerNow('wind', worldMs, (file) => repoTried(`${DATA_REPO}${file}`), (file) => bytes(`${DATA_REPO}${file}`))
      .then((windLayer) => {
        if (generation !== token) return;
        const now = held.get(key);
        if (!isHeld(now)) return;
        // Left alone mid-read: the wind is asked again later.
        if (guard.stopped(DATA_REPO_HOST)) return void held.set(key, { ...now, winds: undefined });
        held.set(key, { ...now, winds: 'read', windLayer });
        if (windLayer === null) return;
        const at = now.made?.instantMs ?? worldMs;
        readAgain(key, at, { stormWinds: windsOn(windLayer, now.raw, at) });
        tell();
      })
      .catch(() => undefined);
  }

  /** Live, on the Map: the list of the data repo, for the two notes of the map (D49). Asked again when it is 5 minutes old. */
  function askMap(key: string, worldMs: number): void {
    const token = generation;
    const found = held.get(key);
    if (!isHeld(found) || outside === null || options.wait === undefined || outsideBytes === null) return;
    held.set(key, { ...found, map: found.map === undefined ? 'asked' : found.map, mapMs: worldMs });
    const [reader, bytes] = [outside, outsideBytes];
    void courteous(outside, options.wait, leftAlone, back)(`${DATA_REPO}index.json`)
      .then((list) => {
        if (generation !== token) return;
        const now = held.get(key);
        if (!isHeld(now) || (list === null && guard.stopped(DATA_REPO_HOST))) return;
        held.set(key, { ...now, map: mapNote(list, worldMs), mapMs: worldMs, fields: list });
        cache = null;
        tell();
        if (list === null) return;
        // The fields at step 0 at the headline cities (7.6), for the chips and the words of the Map: the list just read
        // answers for itself, so this asks only the meta files and the three pictures.
        const address = `${DATA_REPO}index.json`;
        if (list !== undefined) lastGood.set(address, list);
        const once = new Map<string, Promise<unknown>>();
        const read1 = (a: string): Promise<unknown> => once.get(a) ?? (once.set(a, reader(a)), once.get(a)!);
        const refusedBefore = repoRefusals;
        return mapFor(now.raw, DATA_REPO, async (a) => (a === address ? list : read1(a)), bytes, worldMs).then((read) => {
          if (generation !== token) return;
          const landed = held.get(key);
          if (read === null || !isHeld(landed) || guard.stopped(DATA_REPO_HOST) || repoRefusals !== refusedBefore) return;
          const rain = landed.made?.mapRead?.rain;
          readAgain(key, landed.made?.instantMs ?? worldMs, { mapRead: rain ? withRain(read, rain) : read });
          tell();
        });
      })
      .catch(() => undefined);
  }

  /** The reads of the steps under way, by set and layer. */
  const stepsRunning = new Map<string, Promise<void>>();
  const rainRunning = new Map<string, Promise<void>>();
  /**
   * 6.6: the Map loads the layer in view, the NOW step first, later steps as the time bar reaches them. The first
   * time the Map stands at a step other than 0 on a layer, that layer's steps are read at the headline cities (7.6)
   * and the set is written again with them; `onChange` tells when they land. Resolved at once when there is nothing
   * to read: the set is not held, it has no reader (Live), or the layer is read.
   */
  function loadSteps(address: Readonly<Address>): Promise<void> {
    const layer = STEP_LAYER_OF[address.layer];
    if (address.route !== 'map' || address.step === 0 || layer === undefined) return Promise.resolve();
    const key = keyOf(address);
    const found = held.get(key);
    if (!isHeld(found)) return Promise.resolve();
    // Live: a place put in view after a layer's hours were read (held for the view, not saved) was read under none of
    // them, and its chip stood with a name and no number at every hour after NOW (seen Dec 13, 2026, 8:08 PM MT, Boise
    // put in view on Temperature at step 3). The layer is read once more for it; `stepViewed` keeps who was read for.
    const viewed = found.way === 'live' ? found.values.places.filter((place) => !found.values.saved.includes(place.id)).map((place) => `${layer}|${place.id}`) : [];
    if (found.stepLayers?.includes(layer) && viewed.every((one) => found.stepViewed?.includes(one))) return Promise.resolve();
    // Live: the same read off the data repo, at the instant of the set as it is held.
    const [reader, bytes] = [outside, outsideBytes];
    const liveAt = found.made?.instantMs ?? lastMs;
    // The list the Map holds answers for itself: a layer's steps cost the forecast's meta file and its pictures.
    // Until the Map's list has landed nothing is read.
    const listed = async (a: string): Promise<unknown> => (a === `${DATA_REPO}index.json` ? found.fields : reader!(a));
    const stepReader = found.way === 'live' ? (reader !== null && bytes !== null && found.fields && !guard.stopped(DATA_REPO_HOST) ? (of: StepLayer) => mapStepsFor(found.raw, DATA_REPO, listed, bytes, of, liveAt) : undefined) : found.stepReader;
    if (!stepReader) return Promise.resolve();
    const token = generation;
    const id = `${key}|${layer}|${token}`;
    const running = stepsRunning.get(id);
    if (running) return running;
    const refusedBefore = repoRefusals;
    const work = stepReader(layer)
      .catch(() => null)
      .then((read) => {
        stepsRunning.delete(id);
        if (generation !== token) return;
        const now = held.get(key);
        if (!isHeld(now)) return;
        const stepLayers = [...(now.stepLayers ?? []), layer];
        if (now.way === 'live') {
          // Left alone mid-read, or a call of the read refused: the layer is not marked as read, so its steps are asked
          // again once the host may be asked, as a round is. No layer is left with bare steps for good.
          if (guard.stopped(DATA_REPO_HOST) || repoRefusals !== refusedBefore) return;
          if (read !== null) readAgain(key, now.made?.instantMs ?? liveAt, { mapSteps: mergedSteps(now.made?.mapSteps, read) });
          const again = held.get(key);
          if (isHeld(again)) held.set(key, { ...again, stepLayers, stepViewed: [...new Set([...(again.stepViewed ?? []), ...viewed])] });
          if (read !== null) tell();
          return;
        }
        // A layer with no picture at any step (the site does not ship it): asked once, and the set stands as it is.
        if (read === null) return void held.set(key, { ...now, stepLayers });
        const made: SetOptions = { ...now.made, mapSteps: mergedSteps(now.made?.mapSteps, read) };
        held.set(key, { ...now, made, values: setValues(now.raw, now.way, made), stepLayers });
        tell();
      });
    stepsRunning.set(id, work);
    return work;
  }

  /** FIELDS of a set in a folder at a step of the Map: over one place, the share of the sky covered and the rate of rain (`loadHour`). */
  const hourFor = (raw: RawSet, base: string, readJson: ReadJson, readBytes: ((address: string) => Promise<Uint8Array | null>) | null): HourReader => async (step, place, atMs = null) => {
    if (readBytes === null) return null;
    try {
      const instantMs = atMs ?? parseManifest(raw.manifest, raw.files).instantMs;
      if (instantMs === null) return null;
      return (await readMapHourAtStep(shownFor(instantMs), step, { ids: () => [], get: () => undefined }, place, (file) => readJson(`${base}${file}`).catch(() => null), (file) => readBytes(`${base}${file}`))).place;
    } catch {
      return null;
    }
  };
  /**
   * THE MAP'S PLACE BY THE HOUR (the stage's ask of Dec 11, 2026, 5:26 PM MT; kit/spec/MOTION.md 8.1: "The time shown
   * decides where clouds, rain, storms ... are"). A first form: on the Map's Rain layer, over the address's place at the
   * address's step past NOW, the share of the sky covered (`map.cloud_share`, 0 to 1) and the rate of rain (`map.rain_rate`,
   * inches an hour), so the stage's cloud over that place follows the hour with no read of its own. Read once a set,
   * place and step, off the same fields the layers are drawn from (two pictures a step); `onChange` tells when it lands.
   * Nothing is told until it is read, nor where the field has no word.
   */
  const hours = new Map<string, MapHour['place'] | 'asked'>();
  const hoursRunning = new Map<string, Promise<void>>();
  const hourKey = (key: string, address: Readonly<Address>): string => `${key}|${generation}|${address.place}|${address.step}`;
  const hourOf = (key: string, address: Readonly<Address>): MapHour['place'] => {
    const kept = address.route === 'map' ? hours.get(hourKey(key, address)) : undefined;
    return kept === undefined || kept === 'asked' ? null : kept;
  };
  function loadHour(address: Readonly<Address>): Promise<void> {
    // At NOW nothing is read: the stage draws NOW's own cloud there, and a Live page's first Map costs no call more.
    if (address.route !== 'map' || address.layer !== 'rain' || address.step === 0) return Promise.resolve();
    const key = keyOf(address), id = hourKey(key, address);
    const found = held.get(key);
    if (!isHeld(found) || hours.has(id)) return hoursRunning.get(id) ?? Promise.resolve();
    const at = found.values.places.find((p) => p.id === address.place)?.values, lat = at?.['place.lat']?.raw, lon = at?.['place.lon']?.raw;
    if (typeof lat !== 'number' || typeof lon !== 'number') return Promise.resolve();
    const [reader, bytes] = [outside, outsideBytes];
    const listed = async (a: string): Promise<unknown> => (a === `${DATA_REPO}index.json` ? found.fields : reader!(a));
    const live = found.way === 'live';
    const hourReader = live ? (reader !== null && bytes !== null && found.fields && !guard.stopped(DATA_REPO_HOST) ? hourFor(found.raw, DATA_REPO, listed, bytes) : undefined) : found.hourReader;
    if (!hourReader) return Promise.resolve();
    hours.set(id, 'asked');
    const refusedBefore = repoRefusals;
    const work = hourReader(address.step, { latitude: lat, longitude: lon }, live ? (found.made?.instantMs ?? lastMs) : null)
      .catch(() => null)
      .then((read) => {
        hoursRunning.delete(id);
        // Live, left alone mid-read or a call refused: not kept, so it is asked again once the host may be asked.
        if (live && (guard.stopped(DATA_REPO_HOST) || repoRefusals !== refusedBefore)) return void hours.delete(id);
        hours.set(id, read);
        while (hours.size > 64) hours.delete(hours.keys().next().value!);
        if (read !== null) tell();
      });
    hoursRunning.set(id, work);
    return work;
  }

  /**
   * 6.6 for the rain layer's own words (3.11): the first time the Map stands on its rain layer, the two `rain`
   * pictures are read and the set is written again with their cells; `onChange` tells when they land. Not read with
   * the set, so the first load asks for no rain picture. Resolved at once when there is nothing to read.
   */
  function loadRain(address: Readonly<Address>): Promise<void> {
    if (address.route !== 'map' || address.layer !== 'rain') return Promise.resolve();
    const key = keyOf(address);
    const found = held.get(key);
    if (!isHeld(found) || found.rainAsked) return Promise.resolve();
    const [reader, bytes] = [outside, outsideBytes];
    const liveAt = found.made?.instantMs ?? lastMs;
    const listed = async (a: string): Promise<unknown> => (a === `${DATA_REPO}index.json` ? found.fields : reader!(a));
    const rainReader = found.way === 'live' ? (reader !== null && bytes !== null && found.fields && !guard.stopped(DATA_REPO_HOST) ? () => rainFor(found.raw, DATA_REPO, listed, bytes, liveAt) : undefined) : found.rainReader;
    if (!rainReader) return Promise.resolve();
    const token = generation;
    const id = `${key}|${token}`;
    const running = rainRunning.get(id);
    if (running) return running;
    const refusedBefore = repoRefusals;
    const work = rainReader()
      .catch(() => null)
      .then((read) => {
        rainRunning.delete(id);
        if (generation !== token) return;
        const now = held.get(key);
        if (!isHeld(now)) return;
        if (now.way === 'live') {
          if (guard.stopped(DATA_REPO_HOST) || repoRefusals !== refusedBefore) return;
          if (read !== null) readAgain(key, now.made?.instantMs ?? liveAt, { mapRead: withRain(now.made?.mapRead, read) });
          const again = held.get(key);
          if (isHeld(again)) held.set(key, { ...again, rainAsked: true });
          if (read !== null) tell();
          return;
        }
        if (read === null) return void held.set(key, { ...now, rainAsked: true });
        const made: SetOptions = { ...now.made, mapRead: withRain(now.made?.mapRead, read) };
        held.set(key, { ...now, made, values: setValues(now.raw, now.way, made), rainAsked: true });
        tell();
      });
    rainRunning.set(id, work);
    return work;
  }

  function load(address: Readonly<Address>, worldMs?: number): Promise<void> {
    return loadSet(address, worldMs)
      .then(() => loadSteps(address))
      .then(() => loadRain(address))
      .then(() => loadHour(address))
      .then(() => (opensList(address) ? (listForSearch(), gazetteer) : null))
      .then(() => undefined);
  }
  /**
   * SEARCH AND PLACES OPEN THE WHOLE PLACE LIST: it is asked for when either opens, so the first text typed finds it on its
   * way, and whoever waits for the set of such an address waits for the list too (capture: the rows are held before the frame is drawn).
   */
  const opensList = (address: Readonly<Address>): boolean => address.route === 'search' || address.route === 'places';

  /**
   * A RECORDED DAY THAT CANNOT PLAY SAYS SO (kit/FAULTS.md row 579; the lead's D1133 of Dec 13, 2026; a lab form). DATA 1.3:
   * "An id with no folder is ignored and logged, and the app runs as if it were not given", and a plain build holds no
   * recorded day; but the log is a list no page shows, so a page named `?recorded=<id>` drew the showcase day with no
   * sign of it, and stills of the made day were read as the recorded night. In capture, where a shot may name only an id
   * that is there (1.3), the load fails with the line and no frame is drawn; everywhere else the line goes to the
   * console once and the page plays on as before.
   */
  const notPlayedSaid = new Set<string>();
  const notPlayed = (address: Readonly<Address>): Error | null => {
    const line = `recorded=${address.recorded} did not play in this build (asked at ${formatAddress(address)}): the day shown is not the recorded one.`;
    if (address.mode === 'capture') return new Error(line);
    if (!notPlayedSaid.has(line)) {
      notPlayedSaid.add(line);
      console.warn(line);
    }
    return null;
  };
  function loadSet(address: Readonly<Address>, worldMs?: number): Promise<void> {
    const key = setKeyOf(address);
    const found = held.get(key);
    if (found && 'failed' in found && key.startsWith('recorded:')) {
      const said = notPlayed(address);
      return said ? Promise.reject(said) : loadSet(withoutRecorded(address), worldMs);
    }
    // The world's drawers read through the door of the set the address names: a recorded day's own, else the page's.
    openFieldDoor(key.startsWith('recorded:') ? (recordedDoors.get(key) ?? fieldDoor()) : pageDoor);
    if (worldMs !== undefined) lastMs = Math.max(lastMs, worldMs);
    if (address.recorded !== null && (address.kind !== null || address.time !== null)) log('recorded is given: kind and time are ignored (1.3).');
    // Live has no instant of its own: without one (the first frame has not asked yet) nothing is called.
    if (key === 'live' && worldMs === undefined) return loading.get(key) ?? Promise.resolve();
    if (key === 'live') {
      view(address);
      if (worldMs !== undefined) observeConnectivity(worldMs);
    }
    const fresh = key === 'live' ? asked !== null && (worldMs === undefined || worldMs - asked < LIVE_REFRESH_MS) : isHeld(found);
    if (fresh) return Promise.resolve();
    const running = loading.get(key);
    if (running) return running;
    // The key is marked before the work starts: a reply kept on the device lands in the same turn, and whoever
    // is told of it and reads the values must find the round already running, not start a second one.
    let settle: () => void = () => undefined;
    loading.set(
      key,
      new Promise<void>((resolve) => {
        settle = resolve;
      }),
    );
    const token = generation;
    // A selection can start another load synchronously, even before this
    // request has handed its placeholder promise over to the real work.
    let owner = loading.get(key);
    const ownsRequest = (): boolean =>
      (key !== 'live' || generation === token) && loading.get(key) === owner;
    const work = (async () => {
      try {
        if (key.startsWith('recorded:')) await readRecorded(key, address.recorded!);
        else if (key === 'live') {
          await readLive(key, worldMs ?? 0);
          if (!ownsRequest()) return;
        }
        else await readShowcase(key, address.kind !== null ? kindFolder(address.kind) : SHOWCASE_DAY);
      } catch (error) {
        if (!ownsRequest()) return;
        held.set(key, held.get(key) ?? { failed: String((error as Error).message) });
        log(`${key}: ${String((error as Error).message)}`);
        // A Live round that is refused is not asked again on the next read, only when the set is next due.
        if (key === 'live' && worldMs !== undefined) asked = worldMs;
      } finally {
        if (!ownsRequest()) return;
        loading.delete(key);
        // The saved places changed while the round ran: the new list is asked on the next read.
        if (key === 'live' && changedWhileAsking) {
          changedWhileAsking = false;
          asked = null;
        }
      }
      // A recorded day that could not play: the address is read as if it were not given.
      const after = held.get(key);
      if (key.startsWith('recorded:') && after && 'failed' in after) {
        const said = notPlayed(address);
        if (said) throw said;
        await loadSet(withoutRecorded(address), worldMs);
      }
      tell();
    })();
    if (ownsRequest()) {
      owner = work;
      loading.set(key, work);
    }
    void work.then(settle, settle);
    return work;
  }

  /** The key of the set last read: the set an act on the saved places is about. */
  let inView: string = setKeyOf(loadedAt);
  /** The place of the address last read in Live. */
  let lastPlace: string | null = null;
  /** A place by its id: the first place of the app, else the place list (asked for when it is not read yet; it tells when it lands). */
  const placeOf = (id: string): LivePlace | null => {
    if (options.firstPlace?.id === id) return options.firstPlace;
    const list = listForSearch();
    const i = list === null ? undefined : indexOf(list, id);
    if (list === null || i === undefined) return null;
    const found = placeAt(list, i);
    return { id, name: found.name, state: found.state, latitude: found.latitude, longitude: found.longitude };
  };

  /** Live: the held replies read again under the places as they now stand (an act on the list, a new place in view). No call is made. */
  function relist(key: string, files: Record<string, unknown> | null = null): void {
    const found = held.get(key);
    if (!isHeld(found) || found.way !== 'live') return;
    const places = livePlaces();
    const raw: RawSet = { manifest: liveManifest(places), files: files ?? found.raw.files };
    const made: SetOptions = { gazetteer: placesRead, instantMs: found.fetchedMs ?? lastMs, ...found.made, currentPlace: places.find((p) => p.isCurrent)?.id ?? null };
    try {
      held.set(key, { ...found, raw, values: remember(setValues(raw, 'live', made)), made });
      cache = null;
    } catch (error) {
      log(`live: ${String((error as Error).message)}`);
    }
  }

  /** Live: the calls of one place alone, added to what is held: the other places are not asked again. */
  const asking = new Set<string>();
  /**
   * Live: the places whose calls are out for the first time (a place picked in Search, a place added, a place a later
   * round asks that the set does not hold). SEEN in a test and on a live page, Dec 12, 2026: a place picked in Search
   * stood as its name over an empty page that said "Forecast unavailable" until the last of its 14 calls had ended
   * (seconds on a good day, a minute when the weather service fails calls). While a place is here its replies are
   * shown as they land (as the first round of a visit does), its forecast is not called down, and for the first 2.0 s
   * its readings wait for their stations (D55). `hold` is that wait.
   */
  const filling = new Map<string, { hold: boolean }>();
  /** The replies of a place (its point, stations, readings and forecast): what a later round may put in before it is whole. */
  const FILLS = /^(points|stations|obs|obslist|hourly|forecast|grid)\//;
  function beginFill(id: string): () => void {
    if (filling.has(id) || options.wait === undefined) return () => undefined;
    const fill = { hold: true };
    filling.set(id, fill);
    void options.wait(STATION_HOLD_MS).then(() => {
      if (filling.get(id) !== fill) return;
      fill.hold = false;
      cache = null;
      tell();
    });
    return () => {
      if (filling.get(id) !== fill) return;
      filling.delete(id);
      cache = null;
      tell();
    };
  }
  /** Live: the replies of `part` that answered are put into the held set (`only`: those alone the set does not hold). True when one was. */
  function fillFrom(key: string, part: RawSet, only: RegExp | null = null): boolean {
    const now = held.get(key);
    if (!isHeld(now) || now.way !== 'live') return false;
    const files = { ...now.raw.files };
    let changed = false;
    for (const [file, reply] of Object.entries(part.files)) {
      if (reply === null || reply === undefined || files[file] === reply) continue;
      if (only !== null && (!only.test(file) || (files[file] !== null && files[file] !== undefined))) continue;
      files[file] = reply;
      changed = true;
    }
    if (!changed) return false;
    relist(key, files);
    tell();
    return true;
  }
  function askPlace(key: string, place: LivePlace, worldMs: number): void {
    const found = held.get(key);
    if (!isHeld(found) || found.way !== 'live' || outside === null || options.wait === undefined || asking.has(place.id)) return;
    asking.add(place.id);
    markAsked([place]);
    const endFill = beginFill(place.id);
    // Each reply is put in after the caller's turn: a reply the device kept lands before `liveSet` hands back its promise.
    const onReply = (part: RawSet): void => void Promise.resolve().then(() => fillFrom(key, part));
    void liveSet([place], outside, options.wait, { dataRepo: false, leftAlone, back, kept: options.kept ?? null, nowMs: worldMs, windows, skies, room, onReply })
      .then((part) => void fillFrom(key, part))
      .catch(() => undefined)
      .finally(() => {
        asking.delete(place.id);
        endFill();
      });
  }

  /** Live, on Search: the readings of the rows the set does not hold, by place id, and the typed text they were last asked for. */
  const rowRead = new Map<string, { values: SetValues; atMs: number }>();
  const rowAsking = new Set<string>();
  let rowsFor: string | null = null;
  /**
   * 3.10: the condition icon and the temperature of each row shown, asked 400 ms after typing stops. A row the set
   * holds is not asked for; a row read is asked again when its reading is 5 minutes old. Per row: POINT and STATIONS
   * (kept 7 days), then one reading at a time down the ladder. A row whose values have not come shows name and state.
   */
  function askRows(address: Readonly<Address>, key: string, worldMs: number): void {
    const typed = address.q ?? '';
    if (typed === rowsFor || rowOutside === null || options.wait === undefined) return;
    rowsFor = typed;
    if (typed.split(',')[0]!.trim().length < SEARCH_FROM_LETTERS) return;
    const [reader, wait] = [rowOutside, options.wait];
    void wait(SEARCH_HOLD_MS).then(() => {
      // Typing went on: the newer text has its own wait.
      const list = listForSearch();
      const found = held.get(key);
      if (rowsFor !== typed || list === null || !isHeld(found) || guard.stopped(NWS_HOST) || rowGuard.stopped(NWS_HOST)) return void (rowsFor = rowsFor === typed ? null : rowsFor);
      for (const i of searchPlaces(list, typed, STATE_NAMES)) {
        const at = placeAt(list, i);
        const id = placeId(list.name[i]!, list.state[i]!);
        const had = rowRead.get(id);
        if (found.values.places.some((p) => p.id === id) || rowAsking.has(id) || (had !== undefined && worldMs - had.atMs < LIVE_REFRESH_MS)) continue;
        rowAsking.add(id);
        const place: LivePlace = { id, name: at.name, state: at.state, latitude: at.latitude, longitude: at.longitude };
        void liveSet([place], reader, wait, { readingsAlone: true, leftAlone: rowsLeftAlone, back, kept: options.kept ?? null, nowMs: worldMs })
          .then((raw) => {
            refuseAuthored(raw);
            rowRead.set(id, { values: setValues(raw, 'live', { instantMs: worldMs, currentPlace: null }), atMs: worldMs });
            cache = null;
            tell();
          })
          .catch(() => undefined)
          .finally(() => rowAsking.delete(id));
      }
    });
  }

  /**
   * Live: the address names no place. The device's own place where the device gives none (a link kept or sent from a page that
   * had one), or an id that is not the first place and that the place list, now come, does not hold.
   */
  const noSuchPlace = (id: string): boolean => (id === HERE ? hereNow() === null : options.firstPlace?.id !== id && placesRead !== null && indexOf(placesRead, id) === undefined);
  /** Live: the place shown under an address that names no place: the current place, else the first the set holds (the place last in view, or the first place). */
  const inPlaceOf = (set: SetValues, live: boolean, id: string): SetValues['places'][number] | undefined => (live && noSuchPlace(id) ? set.places[0] : undefined);
  /** Live: the place of the address is held for the view when it is neither saved nor the current place. */
  function view(address: Readonly<Address>): void {
    const id = address.place;
    lastPlace = id;
    if (options.visitor) return;
    // The place before is let go once no page has asked for it for a while; the list is read without it at the next reading.
    if (viewedBefore !== null && viewedBefore.id !== id && lastMs - beforeAskedMs > VIEWED_BEFORE_MS) viewedBefore = null;
    if (viewed?.id === id) viewedAskedMs = lastMs;
    else if (viewedBefore?.id === id) {
      // The page left and the page come to, turn about: the two change seats, nothing is read again and nothing called.
      [viewed, viewedBefore] = [viewedBefore, viewed];
      beforeAskedMs = viewedAskedMs;
      viewedAskedMs = lastMs;
      return;
    }
    if ((id === HERE && hereNow() !== null) || viewed?.id === id || savedList().some((p) => p.id === id)) return;
    // An id the place list does not hold is no place (SCREENS, Addresses, `place` absent: the current place, the place last in
    // view, on a first open Denver): with no place at all to ask for, the first place is asked. Frame seat, Dec 12, 2026.
    const place = (id === HERE ? null : placeOf(id)) ?? (noSuchPlace(id) && livePlaces().length === 0 ? (options.firstPlace ?? null) : null);
    if (place === null || viewed?.id === place.id) return;
    viewedBefore = viewed;
    beforeAskedMs = viewedAskedMs;
    viewed = place;
    viewedAskedMs = lastMs;
    if (isHeld(held.get('live'))) {
      relist('live');
      askPlace('live', place, lastMs);
    } else if (loading.has('live')) changedWhileAsking = true;
    else asked = null;
  }

  /** Live: an act on the device's saved places. True when the list changed. */
  function actLive(act: SavedPlacesAct): boolean {
    const list = savedList().filter((p) => p.id !== HERE);
    if (act.place === HERE && !noSuchPlace(HERE)) return false;
    let next: LivePlace[];
    let added: LivePlace | null = null;
    if (act.act === 'save') {
      if (list.some((p) => p.id === act.place)) return false;
      // "Add" under an address that names no place saves the place shown in its stead.
      added = viewed?.id === act.place ? viewed : ((act.place === HERE ? null : placeOf(act.place)) ?? (noSuchPlace(act.place) ? viewed : null));
      if (added === null) return false;
      next = withSavedPlace(list, added);
    } else if (act.act === 'remove') next = withoutSavedPlace(list, act.place);
    else next = withSavedPlaceAt(list, act.place, act.index - (hereNow() !== null ? 1 : 0));
    if (next.length === list.length && next.every((p, i) => p.id === list[i]!.id)) return false;
    // A place taken out while it is the place in view stays in view, as a place that is not saved.
    if (act.act === 'remove' && lastPlace === act.place) viewed = list.find((p) => p.id === act.place) ?? viewed;
    savedNow = next;
    if (options.kept && options.livePlaces === undefined) writeSavedPlaces(options.kept, next);
    const found = held.get('live');
    if (isHeld(found)) {
      relist('live');
      if (added !== null && found.raw.files[path.point(added.id)] === undefined) askPlace('live', added, lastMs);
    } else if (loading.has('live')) changedWhileAsking = true;
    else asked = null;
    return true;
  }

  /** Showcase mode and a recorded day: an act on the saved places of the visit alone. The device's store is not read or written. */
  function actVisit(key: string, act: SavedPlacesAct): boolean {
    const found = held.get(key);
    if (!isHeld(found) || found.way === 'live') return false;
    const set = found.values;
    const current = set.currentPlace !== null && set.saved.includes(set.currentPlace) ? set.currentPlace : null;
    // The order `ids('place')` shows: the current place first (R33), the rest in saved order.
    const shown = current === null ? [...set.saved] : [current, ...set.saved.filter((id) => id !== current)];
    let next: string[];
    if (act.act === 'save') {
      if (shown.includes(act.place) || shown.length >= SAVED_PLACES_MOST || !set.places.some((p) => p.id === act.place)) return false;
      next = [...shown, act.place];
    } else {
      if (act.place === current || !shown.includes(act.place)) return false;
      const rest = shown.filter((id) => id !== act.place);
      if (act.act === 'remove') next = rest;
      else {
        const to = Math.max(current === null ? 0 : 1, Math.min(rest.length, Math.trunc(act.index)));
        next = [...rest.slice(0, to), act.place, ...rest.slice(to)];
      }
    }
    if (next.length === shown.length && next.every((id, i) => id === shown[i])) return false;
    const raw: RawSet = { ...found.raw, manifest: withVisitSaved(found.raw.manifest, next) };
    try {
      held.set(key, { ...found, raw, values: setValues(raw, found.way, found.made ?? {}) });
      cache = null;
    } catch (error) {
      log(`${key}: ${String((error as Error).message)}`);
      return false;
    }
    return true;
  }

  const ease = createEaser();
  // Row 573: a changed answer's words cross over one beat of the page (./fadeLive.ts).
  const fader = createFader<SourceValues>(config.motion.liveBeatSeconds * 1000);
  const fadeView = (address: Readonly<Address>): string | null =>
    address.route === 'map' || address.route === 'search' ? null : `${generation}|${address.route}|${address.place}|${address.storm ?? ''}`;
  const noted = (address: Readonly<Address>, made: SourceValues, worldMs: number): SourceValues => {
    const view = fadeView(address);
    if (view !== null) fader.note(view, made, worldMs);
    return made;
  };
  const shown = (address: Readonly<Address>, made: SourceValues, worldMs: number): SourceValues => ease(noted(address, made, worldMs), worldMs, `${generation}|${address.place}`);
  function values(address: Readonly<Address>, worldMs: number, mapView: MapView | null = null): SourceValues {
    const seen = address.route === 'map' ? mapView : null;
    const key = keyOf(address);
    const live = key === 'live';
    inView = key;
    if (opensList(address)) listForSearch();
    if (live) lastMs = Math.max(lastMs, worldMs);
    if (live) view(address);
    if (live && locationGiven() !== givenBefore) {
      givenBefore = !givenBefore;
      const found = held.get(key);
      const current = hereNow();
      if (isHeld(found)) {
        relist('live');
        // The device's yes brings back the place it kept from a visit before: asked now, as a place added is, not when the set next falls due.
        if (current !== null && found.raw.files[path.point(current.id)] === undefined) askPlace('live', current, lastMs);
      } else if (current !== null) {
        if (loading.has('live')) changedWhileAsking = true;
        else asked = null;
      }
    }
    // A host that met its ceiling is asked nothing for 60 seconds (D55); what is held goes on showing.
    const quiet = live && guard.stopped(NWS_HOST);
    const repoQuiet = live && guard.stopped(DATA_REPO_HOST);
    // The browser's own word (12.1). No connection: `offline` at once, not at the next round. Back: the set is asked for
    // again on this read, not when it is next due.
    if (live) observeConnectivity(worldMs);
    // Live asks again when what it holds is old. The call is not waited on: the frame goes on with what is held.
    if (live && !quiet && outside !== null && !loading.has(key) && (asked === null || worldMs - asked >= LIVE_REFRESH_MS)) void load(address, worldMs);
    const found = held.get(key);
    if (live && isHeld(found)) {
      if (!quiet && !loading.has(key) && !alertsRunning && alertsAsked !== null && worldMs - alertsAsked >= ALERTS_REFRESH_MS) askAlerts(key, worldMs);
      const expired = found.values.storms.some(s => s.endsIso && Date.parse(s.endsIso) <= worldMs);
      if (found.made && (expired || Math.floor(worldMs / MINUTE_MS) !== Math.floor((found.made.instantMs ?? worldMs) / MINUTE_MS))) readAgain(key, worldMs);
      if (!repoQuiet && address.route === 'pressure' && found.steps === undefined) askSteps(key, worldMs);
      if (!quiet && address.route === 'search') askRows(address, key, worldMs);
      if (!repoQuiet && address.route === 'storm' && found.winds === undefined && found.values.storms.length > 0) askWinds(key, worldMs);
      if (!repoQuiet && address.route === 'map' && (found.mapMs === undefined || worldMs - found.mapMs >= LIVE_REFRESH_MS)) askMap(key, worldMs);
      // 6.6: the steps of the layer in view when the bar leaves NOW, the rain's cells when the rain layer is in view.
      if (!repoQuiet && address.route === 'map' && address.step !== 0) void loadSteps(address);
      if (!repoQuiet && address.route === 'map' && address.layer === 'rain') void loadRain(address);
      if (!repoQuiet && address.route === 'map' && address.layer === 'rain') void loadHour(address);
    }
    const cacheKey = `${live && cutOff ? 'c' : ''}${quiet ? 'q' : ''}${repoQuiet ? 'r' : ''}${live && locationGiven() ? 'l' : ''}${live && options.visitor && loading.has('live') ? 'p' : ''}|${key}|${address.route}|${address.layer}|${address.place}|${address.storm ?? ''}|${address.state ?? ''}|${address.q ?? ''}|${viewKey(seen)}|${address.route === 'map' ? address.step : 0}|${live ? '' : (address.time ?? '')}`;
    if (live && arriving !== null && !isHeld(found)) return noted(address, withRows(address, key, live, makeArriving(address)), worldMs);
    // Live: a changed answer's raw numbers go to the stage eased (./easeLive.ts); a made page's values are handed as they are.
    if (cache !== null && cache.key === cacheKey) return live ? shown(address, cache.values, worldMs) : cache.values;
    const clock = clockOf(address, key, live);
    // The world's drawers read the made day's fields at the set's own hour while the address moves the clock (./fieldDoor.ts).
    const under = held.get(key);
    tellMadeClock(clock !== null && isHeld(under) ? { setMs: under.values.instantMs, clockMs: clock } : null);
    // Under a kind the world's drawers read the made day's country, moved to the kind's place (./fieldDoor.ts, `KindCountry`).
    tellKindCountry(key.startsWith('kind:') && isHeld(under) ? kindCountryOf(under.values, Date.parse(config.showcase.moment)) : null);
    const made = withRows(address, key, live, make(address, key, live, seen, clock), seen, clock);
    cache = { key: cacheKey, values: made };
    return live ? shown(address, made, worldMs) : made;
  }

  /** PLACES for Search: read once, when the first text is typed or a recent place is not in the set. */
  const listForSearch = (): Places | null => {
    if (placesRead === null && gazetteer === null) {
      gazetteer = (options.places ?? shippedPlaces)()
        .then((list) => (placesRead = list === null ? null : parsePlaces(list)))
        .catch(() => {
          log('PLACES could not be read: Search has no rows.');
          return null;
        });
      void gazetteer.then(tell);
    } else if (placesRead === null) void gazetteer!.then((list) => (list !== null && placesRead === null ? ((placesRead = list), tell()) : undefined));
    return placesRead;
  };
  let listIds: { of: Places; at: Map<string, number> } | null = null;
  const indexOf = (list: Places, id: string): number | undefined => {
    if (listIds === null || listIds.of !== list) {
      const at = new Map<string, number>();
      for (let i = 0; i < list.count; i += 1) at.set(placeId(list.name[i]!, list.state[i]!), i);
      listIds = { of: list, at };
    }
    return listIds.at.get(id);
  };

  /** The rows of Search (9.2, R31) and the values of the set's other places, over the values of the place in view. */
  function withRows(address: Readonly<Address>, key: string, live: boolean, base: Omit<SourceValues, 'recent' | 'of' | 'step' | 'layer' | 'kind'>, seen: MapView | null = null, clock: number | null = null): SourceValues {
    const typed = (address.q ?? '').split(',')[0]!.trim();
    const searching = typed.length >= SEARCH_FROM_LETTERS;
    const others = new Map<string, SourceValues | undefined>();
    const setNow = (): SetValues | null => {
      const found = held.get(key);
      return isHeld(found) ? found.values : live ? (arriving?.values ?? null) : null;
    };
    const of = (id: string): SourceValues | undefined => {
      if (!others.has(id)) {
        const holds = setNow()?.places.some((p) => p.id === id) === true;
        const there = { ...address, place: id };
        others.set(id, holds ? withRows(there, key, live, live && arriving !== null && !isHeld(held.get(key)) ? makeArriving(there) : make(there, key, live, seen, clock), seen, clock) : undefined);
      }
      return others.get(id);
    };
    // The same address at another step of the time bar, made once for these values.
    const steps = new Map<number, SourceValues>();
    const step = (at: number): SourceValues => {
      if (!steps.has(at)) {
        const there = { ...address, step: at };
        steps.set(at, withRows(there, key, live, live && arriving !== null && !isHeld(held.get(key)) ? makeArriving(there) : make(there, key, live, seen, clock), seen, clock));
      }
      return steps.get(at)!;
    };
    // The same address on another layer of the Map, made once for these values.
    const layers = new Map<Address['layer'], SourceValues>();
    const layer = (of: Address['layer']): SourceValues => {
      if (!layers.has(of)) {
        const there = { ...address, layer: of };
        layers.set(of, withRows(there, key, live, live && arriving !== null && !isHeld(held.get(key)) ? makeArriving(there) : make(there, key, live, seen, clock), seen, clock));
      }
      return layers.get(of)!;
    };
    // The same address under another kind and its hour, made once for these values; nothing is told to the world's drawers.
    const kinds = new Map<string, SourceValues | undefined>();
    const kind = (of: Address['kind'], time: Address['time'] = address.time, place: Address['place'] = address.place): SourceValues | undefined => {
      const id = `${of ?? ''}|${time ?? ''}|${place}`;
      if (!kinds.has(id)) {
        const there = { ...address, kind: of, time, place };
        const thereKey = keyOf(there);
        const thereClock = clockOf(there, thereKey, live);
        kinds.set(id, isHeld(held.get(thereKey)) ? withRows(there, thereKey, live, make(there, thereKey, live, seen, thereClock), seen, thereClock) : undefined);
      }
      return kinds.get(id);
    };
    let rows: { id: string; name: string; state: string }[] | null = null;
    const theRows = () => {
      if (rows !== null) return rows;
      const row = (list: Places, i: number) => ({ id: placeId(list.name[i]!, list.state[i]!), name: list.name[i]!, state: list.state[i]! });
      if (searching) {
        const list = listForSearch();
        if (list === null) return [];
        return (rows = searchPlaces(list, address.q, STATE_NAMES).map((i) => row(list, i)));
      }
      const made: { id: string; name: string; state: string }[] = [];
      for (const id of (options.opened?.() ?? []).slice(0, SEARCH_ROWS)) {
        const own = of(id);
        const [name, state] = [own?.get('place.name')?.text, own?.get('place.state')?.raw];
        if (typeof name === 'string' && typeof state === 'string') made.push({ id, name, state });
        else {
          const list = listForSearch();
          const i = list === null ? undefined : indexOf(list, id);
          if (list !== null && i !== undefined) made.push(row(list, i));
        }
      }
      return made;
    };
    const RESULT = /^result\[(\d+)\]\.(name|state|icon|temp)$/;
    // `no-match` (SCREENS 5): on Search, typed text that matches no city of the list, once the list is read. The frame
    // then says "No city by that name." and "Try a city in the United States."; without it the list was empty with no
    // word. A state the address asks for stands; every other state has no word on Search but the device's answer, and
    // typed text speaks after it.
    const noMatch = (): boolean => address.route === 'search' && address.state === null && searching && listForSearch() !== null && theRows().length === 0;
    return {
      ...base,
      get state() {
        return noMatch() ? 'no-match' : base.state;
      },
      get: (name) => {
        // The Map's place by the hour (`loadHour`): told once read, by the address's own step.
        if (name === 'map.cloud_share' || name === 'map.rain_rate') {
          // AT NOW no field is read: the place's own air answers (./values.ts, `air.cover` and `air.rain`), so a Live page's
          // first Map costs no call more and the stage's cloud over the place is the place's own sky. THE RATE (D603):
          // under a kind in which something falls (`isFallingKind`: rain, snow, sleet, hail) it is the place's own where
          // that is a number over 0, and else it is not told, so the stage keeps the kind's fall as the kind has it. A 0
          // told there took the snow and the sleet out from under their cloud (SEEN on the Map at NOW under Snow and Ice,
          // Dec 12, 2026). Under a kind in which nothing falls it is the place's own, else 0.
          if (address.route === 'map' && address.layer === 'rain' && address.step === 0) {
            const cover = base.get('air.cover')?.raw, rain = base.get('air.rain')?.raw, kind = base.get('now.kind')?.raw;
            const rate = typeof kind === 'string' && isFallingKind(kind as Kind) ? (typeof rain === 'number' && rain > 0 ? rain : null) : typeof rain === 'number' ? rain : typeof kind === 'string' ? 0 : null;
            const now = name === 'map.cloud_share' ? (typeof cover === 'number' ? cover / 100 : null) : rate;
            return now === null ? undefined : { text: String(now), spoken: String(now), raw: now };
          }
          const hour = hourOf(key, address), value = hour === null ? null : name === 'map.cloud_share' ? hour.cloudShare : hour.rainInHr;
          return value === null ? undefined : { text: String(value), spoken: String(value), raw: value };
        }
        const asked = typeof name === 'string' && name.startsWith('result[') ? RESULT.exec(name) : null;
        if (asked === null) return base.get(name);
        const found = theRows()[Number(asked[1])];
        if (!found) return undefined;
        if (asked[2] === 'name') return { text: found.name, spoken: found.name, raw: found.name };
        if (asked[2] === 'state') {
          const state = stateName(found.state) ?? found.state;
          return { text: state, spoken: state, raw: found.state };
        }
        // The weather of a row: the set's own for a place it holds; in Live, for another, the reading asked for the row (3.10).
        const field = asked[2] === 'icon' ? 'now.condition' : 'now.temp';
        const own = of(found.id);
        const read = own === undefined && live ? rowRead.get(found.id) : undefined;
        return own !== undefined ? own.get(field) : read ? screenValues(read.values, found.id, undefined, undefined, null, 0, lastMs).get(field) : undefined;
      },
      count: (what) => (what === 'result' ? theRows().length : base.count(what)),
      ids: (what) => (what === 'result' ? theRows().map((r) => r.id) : base.ids(what)),
      recent: !searching && options.opened !== undefined,
      of,
      step,
      layer,
      kind,
    };
  }

  /** Live, first round: the values of the replies that have landed. Nothing is called down while a call may still answer. */
  function makeArriving(address: Readonly<Address>): Omit<SourceValues, 'recent' | 'of' | 'step' | 'layer' | 'kind'> {
    const now = arriving!;
    try {
      now.values ??= setValues(now.raw, 'live', { gazetteer: placesRead, instantMs: now.worldMs, currentPlace: livePlaces().find((p) => p.isCurrent)?.id ?? null });
    } catch {
      return make(address, 'live:none', true);
    }
    // A number shown and changed a moment later is worse than a number a moment late: a place's readings wait
    // for its stations while those calls are in flight and the round is younger than 2.0 s (D55).
    const young = lastMs - now.worldMs < STATION_HOLD_MS;
    const set = young ? withheld(now.values, now.values.places.filter((p) => stationsInFlight(now.raw, p.id)).map((p) => p.id)) : now.values;
    const place = set.places.find((p) => p.id === address.place) ?? set.places.find((p) => p.id === set.currentPlace) ?? inPlaceOf(set, true, address.place) ?? null;
    const slot = screenValues(set, place?.id ?? address.place, address.storm ?? undefined, address.layer, null, address.route === 'map' ? address.step : 0, lastMs);
    return {
      get: (name) => slot.get(name as ValueName),
      count: slot.count,
      ids: slot.ids,
      mode: 'live',
      state: address.state ?? (slot.get('now.temp') === undefined ? 'loading' : location),
      down: null,
      locationOn: hereNow() !== null,
      recorded: null,
      instantMs: set.instantMs,
    };
  }

  /**
   * The clock `?time=` names (1.3, fault 173): the hour of the address on the date of the set in view, in the zone of
   * the place in view, as the world's own clock is set (src/capture/drawn.ts, `startWithout`). Null where the set's
   * instant is the clock: no `time`, Live data, a recorded day, or a set not held.
   */
  function clockOf(address: Readonly<Address>, key: string, live: boolean): number | null {
    const found = held.get(key);
    if (live || address.time === null || !isHeld(found) || found.way !== 'showcase') return null;
    const set = found.values;
    const place = set.places.find((p) => p.id === address.place) ?? set.places.find((p) => p.id === set.currentPlace) ?? null;
    const offset = (place !== null ? zoneClockMinutes(place.zone, set.instantMs) : null) ?? utcOffsetMinutes(address.place, set.instantMs);
    if (offset === null) return null;
    const clock = set.instantMs + (address.time - minutesOfLocalDay(set.instantMs, offset)) * MINUTE_MS;
    return clock === set.instantMs ? null : clock;
  }
  /** The set written at a clock other than its instant: made once for a held set and a clock, the set's own values untouched. */
  const atClock = new WeakMap<object, { clock: number; values: SetValues }>();
  function setAt(found: Exclude<Held, { failed: string }>, clock: number | null): SetValues {
    if (clock === null) return found.values;
    const kept = atClock.get(found);
    if (kept !== undefined && kept.clock === clock) return kept.values;
    const values = setValues(found.raw, found.way, { ...(found.made ?? {}), clockMs: clock });
    atClock.set(found, { clock, values });
    return values;
  }

  /** The set as it reads while the calls of one of its places are out: that place's forecast is not down, and its readings wait where they are held. */
  function whileFilling(set: SetValues, id: string, hold: boolean): SetValues {
    const waited = hold ? withheld(set, [id]) : set;
    return {
      ...waited,
      places: waited.places.map((place) => {
        if (place.id !== id) return place;
        const down = place.down.filter((source) => source !== 'forecast');
        return { ...place, down, state: down.length > 0 ? 'source-down' : place.state === 'source-down' ? null : place.state };
      }),
    };
  }

  const forecasts = new WeakMap<NonNullable<SetValues['places'][number]['periods']>, ForecastView>();
  function products(place: SetValues['places'][number]) {
    const data = place.periods;
    if (!data) return {};
    let forecast = forecasts.get(data);
    if (!forecast) {
      // The sun's own day and night at the place, for the hours' words (src/data/forecastView.ts, `nightWords`).
      const lat = place.values['place.lat']?.raw, lon = place.values['place.lon']?.raw;
      const sun = typeof lat === 'number' && typeof lon === 'number' ? (ms: number) => theSky.isDay(ms, { latitude: lat, longitude: lon }) : null;
      forecast = forecastView(data.hourly, data.daily, place.zone, place.instantMs, data.todayGridHighF, sun);
      forecasts.set(data, forecast);
    }
    const temp = place.values['now.temp'];
    const station = temp?.station ?? null;
    const unavailable = offline || cutOff;
    const observationCached = !!station && (unavailable || !observationTimes.has(`${station}|${temp?.time}`));
    const hourlyCached = !!data.hourly && (unavailable || !refreshed.has(path.hourly(place.id)));
    const dailyCached = !!data.daily && (unavailable || !refreshed.has(path.forecast(place.id)));
    const weather = {
      zone: place.zone, station, observedMs: temp?.time ?? null,
      hourlyMs: data.hourly?.updateTime ?? null, dailyMs: data.daily?.updateTime ?? null,
      stale: !!temp?.stale, observationCached, hourlyCached, dailyCached,
      cached: observationCached || hourlyCached || dailyCached,
      refreshing: loading.has('live') &&
        !(!data.hourly && failedFiles.has(path.hourly(place.id))) &&
        !(!data.daily && failedFiles.has(path.forecast(place.id))),
    };
    return { forecast, weather };
  }

  function make(address: Readonly<Address>, key: string, live: boolean, seen: MapView | null = null, clock: number | null = null): Omit<SourceValues, 'recent' | 'of' | 'step' | 'layer' | 'kind'> {
    const found = held.get(key);
    const failedForecast = failedFiles.has(path.point(address.place)) ||
      (failedFiles.has(path.hourly(address.place)) &&
        failedFiles.has(path.forecast(address.place)));
    if (!isHeld(found)) {
      const failed = found !== undefined ||
        (live && (offline || cutOff || outside === null || failedForecast));
      return {
        forecastStatus: live && options.visitor && loading.has('live') && !failed &&
          !unsupported && !guard.stopped(NWS_HOST) ? 'Loading forecast' : null,
        get: () => undefined,
        count: () => 0,
        ids: () => [],
        mode: live ? 'live' : 'showcase',
        // The weather service is left alone (the ceiling) and nothing is held: the source cannot be asked.
        state: address.state ?? (live && unsupported ? 'outside-us' : live && guard.stopped(NWS_HOST) ? 'source-down' : failed ? (live ? 'offline' : null) : 'loading'),
        down: live && guard.stopped(NWS_HOST) ? 'forecast' : null,
        locationOn: live ? hereNow() !== null : true,
        recorded: null,
        instantMs: null,
      };
    }
    // Live: the place of the address is being filled (`filling`): no forecast is called down yet, and its readings wait for their stations.
    const fill = live ? filling.get(address.place) : undefined;
    const whole = setAt(found, clock);
    const waiting = live && fill === undefined && visitorHold !== null && visitorHold.hold && visitorHold.id === address.place && stationsInFlight(found.raw, address.place);
    const set = fill !== undefined ? whileFilling(whole, address.place, fill.hold && stationsInFlight(found.raw, address.place)) : waiting ? withheld(whole, [address.place]) : whole;
    // The rain's and the field's stamps are of files of the set's own hour: under a clock they are named as far on as the clock is.
    const on = clock === null ? 0 : clock - set.instantMs;
    // Showcase covers only a few cities. An explicit city outside that sample
    // must keep its identity, even while the local place index is loading.
      // A requested weather kind owns its example city (e.g. Miami for a
      // hurricane). Ordinary searches must not borrow another city's weather.
      const useCurrent = found.way !== 'showcase' || !!address.kind
        || !address.place || noSuchPlace(address.place);
      // Search covers more cities than the showcase has forecasts for.
    let indexedCity: LivePlace | undefined;
    if (!useCurrent && address.place) {
      const id = address.place;
      if (options.firstPlace?.id === id) {
        indexedCity = options.firstPlace;
      } else if (placesRead !== null) {
        const i = indexOf(placesRead, id);
        if (i !== undefined) {
          const city = placeAt(placesRead, i);
          indexedCity = {
            id, name: city.name, state: city.state,
            latitude: city.latitude, longitude: city.longitude,
          };
        }
      }
    }
    const place = set.places.find((p) => p.id === address.place)
      ?? (options.visitor ? null : (useCurrent ? set.places.find((p) => p.id === set.currentPlace) : undefined)
      ?? inPlaceOf(set, live, address.place) ?? null);
    const slot = screenValues(set, place?.id ?? address.place, address.storm ?? undefined, address.layer, seen, address.route === 'map' ? address.step : 0, live ? lastMs : set.instantMs);
    const note = found.map === 'radar' || found.map === 'rain-map' ? found.map : null;
    // A host left alone (the ceiling, D55) is a source that cannot be asked: `source-down`, with what is held still shown.
    const quiet = live && guard.stopped(NWS_HOST);
    const repoQuiet = live && guard.stopped(DATA_REPO_HOST);
    const mapDown = address.route === 'map' ? (repoQuiet || note === 'radar' ? 'radar' : note === 'rain-map' && address.layer === 'rain' ? note : null) : null;
    const stormAsked = address.route === 'storm' || address.route === 'warning';
    // `storm-ended` (12.1): the storm of the address was shown, ALERTS answered, and it is no longer among the
    // warnings (its end has passed, or its newest message cancels it: 8.1). Its last facts stay.
    // An unanswered feed is not an all-clear. Retain only the requested
    // storm's last facts, without returning it to the active storm index.
    const remembered = live && stormAsked && address.storm !== null && !slot.ids('storm').includes(address.storm)
      ? (lastFacts.get(address.storm) ?? null) : null;
    const ended = set.alerts !== null ? remembered : null;
    const noStorm = ended === null && set.alerts !== null && slot.count('storm') === 0 && stormAsked;
    // The rain layer at step 0 (DATA 6.5, SCREENS 5 `stale`), named so that a screen reads no clock: `fresh` (the
    // newest rain file is under 20 minutes old, stamp NOW), `old` (20 to 60 minutes: stamp UPDATED with the file's
    // clock time, and the state is `stale`), `forecast` (over 60 minutes or missing, and the forecast rain for the
    // hour is drawn: stamp FORECAST with that hour). Absent when the field list is not held or the layer has nothing to draw.
    const rainNow = ((): Value | undefined => {
      const at = set.instantMs;
      const list = found.fields ?? null;
      if (at === null || list === null) return undefined;
      const zone = place?.zone ?? 'UTC';
      const fileMs = newestRainMs(list, at);
      const age = fileMs === null ? null : at - fileMs;
      if (fileMs !== null && age !== null && (address.state === 'stale' || (age > RAIN_STALE_MS && age <= RAIN_OLD_MS))) return { text: writeClock(fileMs + on, zone), spoken: writeClock(fileMs + on, zone), raw: RAIN_FORMS.old };
      if (fileMs !== null && age !== null && age <= RAIN_STALE_MS) return { text: writeClock(fileMs + on, zone), spoken: writeClock(fileMs + on, zone), raw: RAIN_FORMS.fresh };
      if (mapNote(list, at) !== null) return undefined;
      const hourMs = Math.floor(at / RAIN_HOUR_MS) * RAIN_HOUR_MS + on;
      return { text: `${writeWeekdayShort(hourMs, zone)} ${writeHour(hourMs, zone)}`, spoken: `${writeWeekday(hourMs, zone)} ${writeHour(hourMs, zone)}`, raw: RAIN_FORMS.forecast };
    })();
    const rainStale = rainNow?.raw === RAIN_FORMS.old && address.route === 'map' && address.layer === 'rain';
    // A storm's end line (DATA 6.5 and 12.2, line 1300): it gains the Updated words when the storm's block is over 20
    // and at most 40 minutes old, or the ALERTS reply is over 15 minutes old, or `state=stale` is forced; the older
    // of the two times is given, with the zone letters of the warning's end. A block past 40 minutes is not used
    // (8.6) and its time is not given. The state is then `stale` (SCREENS section 5, the row of `stale`: "a storm
    // whose alerts reply is over 15 minutes old or whose storm block is over 20 minutes old").
    const stormNow = ((): Value | undefined => {
      const one = stormAsked ? (set.storms.find((s) => s.id === address.storm) ?? set.storms[0]) : undefined;
      if (!one || one.endsIso == null) return undefined;
      const forced = address.state === 'stale';
      const blockAge = one.blockMs == null ? null : set.instantMs - one.blockMs;
      const alertsAge = set.alertsMs == null ? null : set.instantMs - set.alertsMs;
      const used = blockAge !== null && blockAge <= BLOCK_MAX_AGE_MIN * MINUTE_MS;
      const times: number[] = [];
      if (used && (forced || blockAge > BLOCK_STALE_MIN * MINUTE_MS)) times.push(one.blockMs!);
      if (alertsAge !== null && (forced || alertsAge > ALERTS_STALE_MIN * MINUTE_MS)) times.push(set.alertsMs!);
      if (times.length === 0) return undefined;
      return blockTimeWritten(Math.min(...times), one.endsIso) ?? undefined;
    })();
    // The Map's stamp on the other layers (12.2, line 1301): NOW only while the field read is the nearest whole hour's.
    const fieldNow = ((): Value | undefined => {
      // The rain layer has its own form (`rain`): its chips read the temperature field, its stamp the rain file.
      const of = address.route === 'map' && address.layer !== 'rain' ? STEP_LAYER_OF[address.layer] : undefined;
      const read = of === undefined ? undefined : set.mapParts?.read.fields?.[of];
      if (!read || set.instantMs === null) return undefined;
      if (read.validMs === Math.round(set.instantMs / RAIN_HOUR_MS) * RAIN_HOUR_MS) return undefined;
      const zone = place?.zone ?? 'UTC';
      const valid = read.validMs + on;
      if (read.family === 'now') return { text: writeClock(valid, zone), spoken: writeClock(valid, zone), raw: RAIN_FORMS.old };
      return { text: `${writeWeekdayShort(valid, zone)} ${writeHour(valid, zone)}`, spoken: `${writeWeekday(valid, zone)} ${writeHour(valid, zone)}`, raw: RAIN_FORMS.forecast };
    })();
    const last = (name: string) => {
      const w = remembered?.[name];
      return w ? { text: w.text, spoken: w.spoken, raw: w.raw, ...(w.short !== undefined ? { short: w.short } : {}) } : undefined;
    };
    const noPlaces = live && address.route === 'places' && slot.ids('place').every((id) => id === HERE);
    // NOTHING SAVED AND NO CURRENT PLACE: no place is shown at all, so a reading grown old (`stale`) or a source of the
    // place in view that is down has nothing on Places to be said of. SEEN on a Live iPad page, Dec 12, 2026, 2:21 AM MT:
    // the reading of the place in view (Denver, not saved, not shown) was past its age, the state was `stale`, and Places
    // read "Quiet everywhere." over one empty dome with no word of how to add a place. `no-places` stands before it.
    const nothingShown = noPlaces && slot.ids('place').length === 0;
    // The station, hourly and daily products can arrive in any order. Keep
    // showing the available readings without treating a partial load as an outage.
    // A call that failed its first try is tried again by the round (`settledFiles`): the forecast is waited for until
    // the point's call, or both of the forecast's, have been given up.
    const forecastGivenUp = gaveUp(path.point(address.place)) ||
      (gaveUp(path.hourly(address.place)) && gaveUp(path.forecast(address.place)));
    const waitingForForecast = live && options.visitor && !offline && !cutOff &&
      !unsupported && !guard.stopped(NWS_HOST) && loading.has('live') && !forecastGivenUp &&
      (!place?.periods?.hourly || !place?.periods?.daily);
    const pending = waitingForForecast && !slot.get('now.temp');
    const visitorProducts = live && options.visitor && place ? products(place) : undefined;
    const hasForecast = !!(place?.periods?.hourly || place?.periods?.daily);
    const savedForecast = visitorProducts?.weather?.hourlyCached || visitorProducts?.weather?.dailyCached;
    return {
      ...visitorProducts,
      forecastStatus: !hasForecast ? (waitingForForecast ? 'Loading forecast' : null)
        : waitingForForecast || (savedForecast && visitorProducts?.weather?.refreshing) ? 'Updating forecast'
        : savedForecast ? 'Saved forecast' : null,
      get: (name): Value | undefined => {
        if (place === null && indexedCity) {
          const { id, name: city, state: code } = indexedCity;
          if (name === 'place.id') return { text: id, spoken: id, raw: id };
          if (name === 'place.name') return city ? { text: city, spoken: city, raw: city } : undefined;
          if (name === 'place.state') {
            if (!code) return undefined;
            const state = stateName(code) ?? code;
            return { text: state, spoken: state, raw: code };
          }
        }
        return remembered !== null && (name.startsWith('storm.') || name.startsWith('warning.')) ? last(name) : slot.get(name as ValueName);
      },
      count: slot.count,
      ids: slot.ids,
      mode: slot.mode,
      // The map's own notes come after the forecast's and the warnings' (D49: the upper row's note shows).
      // `no-places` (SCREENS 5): live, on Places, with nothing saved (the current place, where there is one, stands
      // alone). The words say how to add one: "Search a city to add it here." under the headline with location on,
      // "No places yet." over it with location off. Without it a first visit was a headline over empty domes. It
      // stands before the device's answer (`location-off`, `outside-us`), which has no word on Places.
      // `no-storm` (12.1): ALERTS answered and no warning passes 8.1. It is raised where a storm is asked for, so
      // a Storm or Warning address draws the Map; a failed ALERTS is `source-down`, never this.
      state: address.state ?? (pending ? 'loading' : live && (offline || cutOff) ? 'offline' : quiet || (address.route === 'now' && place === null && indexedCity !== undefined) ? 'source-down' : nothingShown ? 'no-places' : (fill !== undefined || waiting) && slot.get('now.temp') === undefined ? 'loading' : (slot.state ?? (mapDown !== null ? 'source-down' : rainStale ? 'stale' : ended !== null ? 'storm-ended' : stormNow !== undefined ? 'stale' : noStorm ? 'no-storm' : live ? (noPlaces ? 'no-places' : location) : null))),
      // With no connection the Updated words give the time of the oldest reading on screen, whatever its age (SCREENS 5, `offline`).
      updated: (of) => (of === 'reading' ? (place?.staleTime ?? ((live && (offline || cutOff)) || address.state === 'offline' ? place?.readTime : null) ?? undefined) : of === 'rain' ? rainNow : of === 'field' ? fieldNow : ended === null ? stormNow : undefined),
      // On the Map the forecast's note is not shown (D49: it is Now's, Tonight's, This week's and the reading pages'):
      // the warnings' note comes first there, then the map's own. MEASURED Dec 11, 2026, with the forecast source
      // blocked: the Map was told `forecast`, a note it does not show, and so said nothing of the warnings.
      // A STATE GIVEN IN THE ADDRESS (`state=source-down`, the made pages' way to show the state: capture and the film).
      // MEASURED by KEEPER, Dec 11, 2026: on the showcase no source is down, so `down` was null and the page could show
      // no note at all under the state it was asked for. With nothing down by the data the address's state now names
      // a source of its own: on the Map the radar on the Rain layer and the warnings on the others (the notes the Map
      // shows), the forecast on every other page. A source that IS down keeps its own name. A first form.
      down: ((own: 'forecast' | 'rain-map' | 'radar' | 'warnings' | null) => (waitingForForecast && own === 'forecast' ? null : own) ?? (address.state === 'source-down' ? (address.route === 'map' ? (address.layer === 'rain' ? 'radar' : 'warnings') : 'forecast') : null))(
        // Missing or expired hours can coexist with a failed warnings request.
        // On Now, don't let the forecast fallback mask the alerts outage.
        address.route === 'now' && place?.down.includes('warnings') ? 'warnings' :
        address.route === 'map' ? (quiet || (place?.down.includes('warnings') ?? false) ? 'warnings' : mapDown) : (place?.down[0] ?? (quiet || (address.route === 'now' && place === null && indexedCity !== undefined) ? 'forecast' : slot.state === null ? mapDown : null)),
      ),
      locationOn: live ? hereNow() !== null : set.currentPlace !== null,
      recorded: found.way === 'recorded' ? found.id : null,
      instantMs: set.instantMs,
    };
  }

  // The loaded address starts loading at once, so the values are on their way before the first frame.
  // The first load is the source's own: whoever asks for the same address is told how it ended (row 579), not this call.
  void load(loadedAt).catch(() => undefined);

  return {
    selectPlace(place) {
      if (!options.visitor) return;
      generation++;
      if (!selected || selected.id !== place.id || pointAddress(selected.latitude, selected.longitude) !== pointAddress(place.latitude, place.longitude)) {
        held.delete('live');
        hereWordsZone = null;
        lastFacts.clear();
      }
      selected = { ...place };
      loading.delete('live');
      cache = null;
      asked = alertsAsked = null;
      unsupported = offline = changedWhileAsking = false;
    refreshed = new Set();
    failedFiles.clear();
    settledFiles.clear();
      observationTimes.clear();
      backGo();
      backSeen = new Promise<void>(resolve => { backGo = resolve; });
    },
    load,
    values,
    scene: (address, worldMs) => {
      // In Live a scene reads at the page's own instant: one clock asks, and counts, for both readers.
      const now = values(address, keyOf(address) === 'live' && lastMs > 0 ? lastMs : worldMs);
      return now.instantMs === null ? null : now;
    },
    fading(address, worldMs) {
      const view = keyOf(address) === 'live' ? fadeView(address) : null;
      return view === null ? null : fader.fading(view, worldMs);
    },
    onChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    log: () => lines,
    async locate(worldMs) {
      lastMs = Math.max(lastMs, worldMs);
      const changed = () => {
        if (!loading.has('live')) asked = null;
        else changedWhileAsking = true;
        tell();
      };
      const off = () => {
        location = 'location-off';
        tell();
        return 'location-off' as const;
      };
      const [position, wait, answer] = [options.position, options.wait, options.answer ?? null];
      if (!position || !wait || answer === null) return off();
      const found = await Promise.race([position().catch(() => null), wait(POSITION_WAIT_MS).then(() => null)]);
      if (found === null || !Number.isFinite(found.latitude) || !Number.isFinite(found.longitude)) return off();
      // The position goes to POINT alone, rounded to 4 decimals (D2), through the same ceiling as every call.
      const address = pointAddress(found.latitude, found.longitude);
      let reply: { status: number; body: unknown | null } | null = null;
      for (const ms of [0, ...RETRY_WAITS_MS]) {
        if (ms > 0) await wait(ms);
        if (!guard.allow(address)) break;
        const got = await answer(address).catch(() => null);
        if (got !== null && (got.status === 200 || got.status === 404)) {
          reply = got;
          break;
        }
      }
      if (reply === null) {
        log('POINT did not answer for the device position: the place in view stays.');
        return 'source-down';
      }
      if (pointIsOutside(reply)) {
        // The position is dropped: not stored, and not sent again until the visitor asks again.
        here = null;
        location = 'outside-us';
        if (options.kept && options.livePlaces === undefined) writeSavedPlaces(options.kept, savedList(), null);
        changed();
        return 'outside-us';
      }
      try {
        const point = parsePoint(reply.body);
        const round = (degrees: number) => Number(degrees.toFixed(POINT_DECIMALS));
        hereZone = point.zone;
        here = { id: HERE, name: point.city, state: point.state, latitude: round(found.latitude), longitude: round(found.longitude), isCurrent: true };
      } catch {
        log('POINT for the device position was not of the known shape: the place in view stays.');
        return 'source-down';
      }
      location = null;
      if (options.kept && options.livePlaces === undefined) writeSavedPlaces(options.kept, savedList(), { ...here, zone: hereZone });
      changed();
      return 'here';
    },
    utcOffsetMinutes(placeId, instantMs) {
      if (options.visitor) {
        const heldLive = held.get('live');
        const zone = isHeld(heldLive) && heldLive.values.places.find(p => p.id === placeId)?.zone;
        if (zone) return machineOffsetMinutes(zone, instantMs);
      }
      if (placeId === HERE) {
        const zone = here !== null ? hereZone : (readKeptHere(options.livePlaces === undefined ? options.kept : null)?.zone ?? null);
        // The forecast office can name any zone, and the written clocks (./zones.ts) hold only the ten of the place list
        // (READ from POINT, Dec 13, 2026: America/Detroit at Detroit, America/Indiana/Indianapolis, America/Menominee,
        // Pacific/Guam, America/St_Thomas, Pacific/Pago_Pago). With no answer the world kept the first place's clock:
        // Denver's sun for a visitor in Detroit. So for the device's own place, which is never in a capture: the machine's
        // own zone tables first, the written clocks after them; for a name neither holds, the zone the page's words of
        // this place were last written in (`place.time`), so the sky's hour is the hour the page says; and where a zone
        // was named and nothing can read it, the device's own clock: the device is at this place. Never the first place's.
        for (const name of [zone, hereWordsZone]) {
          const minutes = name === null ? null : (machineOffsetMinutes(name, instantMs) ?? zoneClockMinutes(name, instantMs));
          if (minutes !== null) return minutes;
        }
        return (zone === null && hereWordsZone === null) || !Number.isFinite(instantMs) ? null : -new Date(instantMs).getTimezoneOffset();
      }
      return utcOffsetMinutes(placeId, instantMs);
    },
    recordedInstant(id) {
      const found = held.get(`recorded:${id}`);
      if (!isHeld(found) || found.way !== 'recorded') return null;
      try {
        const instantMs = parseManifest(found.raw.manifest, found.raw.files).instantMs;
        return instantMs === null ? null : new Date(instantMs).toISOString();
      } catch {
        return null;
      }
    },
    savedPlaces(act) {
      const changed = inView === 'live' ? actLive(act) : actVisit(inView, act);
      if (changed) tell();
      return changed;
    },
    savedChanged() {
      savedNow = null;
      if (!loading.has('live')) asked = null;
      else changedWhileAsking = true;
      tell();
    },
  };
}
