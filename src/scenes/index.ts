// The scenes, by unit, and `stageFrame`: the one way a `WorldFrame` is made.
// A scene is found by its folder: `src/scenes/<unit>/index.ts`, whose default
// export is a `defineScene(...)`. There is no list to edit; adding a folder
// adds the scene.

import type { WorldAir, WorldFrame, WorldObject } from '../core/frame';
import type { SceneDefinition, SceneInput } from './contract';
import type { Address } from '../app/address';
import { stagingOf } from './staging';
import { BORN_STARTED_VALUE, BORN_STOPPED_VALUE, BORN_VALUE, FALL_HELD_BEATS, FALLBACK_UNIT, GLANCE_ROOM, KIND_VALUE, NO_SCENE_KEEPS_WORLD, NO_WEATHER, OPENING_CLOUD_ID, OPENING_CLOUD_PART, ROUTE_UNITS, SEARCH_HAS_SCENE, SEARCH_STANDS_OVER, SHOWCASE_KIND, WORLD_ID_START } from './settings';
import { SCULPTURE_ID } from './plates';
import { placeOnEarth } from './place';
import { worldWeather } from './now/weather';
import { airOfValues } from './now/stage';
import { isDay } from '../data/astro';
import { closeupOf } from './closeup';
import { mapLandIsPage } from './map/page';
import { airOf, fallsOn } from './shared';
import { fallByCloud, fallOpen, heldMoment, mapFallHeard } from './map/fall';
import { shadeDepth, shadeOf } from './shade';
import { withHover } from './hover';
import { seeStormPlace } from './storm/place';
import { ICONS_PLATFORMS_VIEW, ICONS_UNIT } from './icons/settings'; // the family's line (Dec 12, 2026): the icon family's frame, in capture alone
export { shadeInMove, shadeWithBlocks } from './shade';
export { WARM_HOMES, warmHome } from './warm';

const found = import.meta.glob<{ default?: SceneDefinition }>('./*/index.ts', { eager: true });

/** Every folder's scene, in the order of the folders' paths, so the order is fixed. */
function scenesOf(modules: Record<string, { default?: SceneDefinition }>): SceneDefinition[] {
  return Object.keys(modules)
    .sort()
    .map((path) => {
      const folder = path.split('/')[1];
      const scene = modules[path].default;
      if (!scene || typeof scene.stage !== 'function' || !scene.unit) throw new Error(`The folder src/scenes/${folder}/ has no scene: its index.ts must default-export defineScene(...).`);
      if (scene.unit !== folder) throw new Error(`The folder src/scenes/${folder}/ stages the unit ${scene.unit}: a scene's folder has its unit's name.`);
      return scene;
    });
}

const SCENES: readonly SceneDefinition[] = scenesOf(found);

const byUnit = new Map<string, SceneDefinition>(SCENES.map((scene) => [scene.unit, scene]));

/** The units that have a scene of their own. */
export function stagedUnits(): string[] {
  return [...byUnit.keys()];
}

export function sceneOf(unit: string): SceneDefinition | undefined {
  return byUnit.get(unit);
}

/**
 * The address whose screen the scene is of. Search shows the screen underneath, not moved (kit/spec/SCREENS.md,
 * screen 15): `input.under` is that screen's address; with none given, Search stands over Now for the address in view.
 */
export function sceneAddress(input: Pick<SceneInput, 'address' | 'under'>): Address {
  if (input.address.route !== 'search') return input.address;
  const under = input.under && input.under.route !== 'search' ? input.under : null;
  return under ?? { ...input.address, route: SEARCH_STANDS_OVER };
}

/** Whether the address has a scene on this layout: Search on iPhone has none, a plain dark screen (SCREENS 15). */
export function hasScene(input: Pick<SceneInput, 'address' | 'format' | 'config'>): boolean {
  if (input.address.route !== 'search') return true;
  return SEARCH_HAS_SCENE[stagingOf(input.format.layout, input.format.width, input.format.height, input.config)];
}

/**
 * The unit an address shows. Now shows its kind's unit, or the showcase
 * moment's when it names none. Every other route shows that screen's unit;
 * Warning and Sources show the world that stands behind them (`ROUTE_UNITS`)
 * and Search the unit of the screen underneath. The kind still reaches the
 * scene through `address.kind`.
 */
export function unitOf(input: Pick<SceneInput, 'address' | 'under'>): string {
  const address = sceneAddress(input);
  const behind = ROUTE_UNITS[address.route];
  return behind ?? address.kind ?? SHOWCASE_KIND;
}

export { stagingOf };

/**
 * The kind an address shows. The kind the address names (`?kind=`) where the config has it; with none named, the kind the
 * values of the place in view give (`KIND_VALUE`) where it has a scene; with neither, null, and the showcase moment's stands.
 * So Denver to Nampa leaves Nampa's own weather over Nampa's words, not Denver's.
 */
export function kindShown(input: Pick<SceneInput, 'address' | 'values' | 'config'>): string | null {
  const asked = input.address.kind;
  if (asked !== null && input.config.kinds[asked]) return asked;
  const held = input.values?.get(KIND_VALUE)?.raw;
  return typeof held === 'string' && input.config.kinds[held] && byUnit.has(held) ? held : null;
}

/**
 * Whether no weather is known for the page (settings.ts, `NO_WEATHER`; the lead's ruling D591): a page on Live data whose
 * address names no kind and whose values give none; and one with no values at all when the frame says its values are a
 * source's (`fromSource`; the data keeper's word of Dec 11, 2026, 7:55 PM MT: Live's scene is null while it loads and when
 * every call fails. MEASURED on main in a Live window with every other host stopped: kind null, the rain cloud, its rain
 * and the seven plates staged). A page on Showcase data is never so, and a bare input with no values and no such word
 * stages from the config's own figures, as ever.
 */
export function noWeatherKnown(input: Pick<SceneInput, 'address' | 'under' | 'values' | 'config' | 'fromSource'>): boolean {
  if (input.address.data !== NO_WEATHER.data) return false;
  if ((input.values === null || input.values === undefined) && input.fromSource !== true) return false;
  return kindShown({ ...input, address: sceneAddress(input) }) === null;
}

/**
 * What is staged where no weather is known: the world's `keeps`, and a screen's own (not Now's, whose unit is its kind's:
 * `ROUTE_UNITS` holds null for it). Where the page holds NO VALUES AT ALL, of the screen's own only the parts that are true
 * with no forecast (settings.ts, `NO_WEATHER.stays`): every other body would be the config's own figure. The same where the
 * page holds values and not one of those the screen's own bodies read came (`NO_WEATHER.reads`: the forecast alone down).
 */
function withoutWeather(input: SceneInput, objects: WorldObject[]): WorldObject[] {
  const route = sceneAddress(input).route, own = typeof ROUTE_UNITS[route] === 'string';
  const stays = NO_WEATHER.stays[route] ?? [], reads = NO_WEATHER.reads[route] ?? [];
  // None of the page's values, or of the values the screen's own bodies are the figures of not one came (`NO_WEATHER.reads`).
  const came = (name: string) => { const raw = input.values?.get(name)?.raw; return raw !== undefined && raw !== null; };
  const none = input.values === null || input.values === undefined || (reads.length > 0 && !reads.some(came));
  return objects.filter((object) => (NO_WEATHER.keeps as readonly string[]).includes(object.id) || (own && !object.id.startsWith(WORLD_ID_START) && (!none || stays.includes(object.part))));
}

/**
 * The air where no weather is known (settings.ts, `NO_WEATHER.air`): a clear sky's by the place's own hour, the day's kind while
 * the sun is up there and the night's while it is down, with what the values tell of the air laid over it (a wind that came stays
 * the wind) and nothing falling through it. No kind is shown by it: the address keeps none, and no body of a kind is staged.
 */
function airWithoutWeather(input: SceneInput): WorldAir {
  const kind = isDay(input.worldMs, input.place) ? NO_WEATHER.air.day : NO_WEATHER.air.night;
  return { ...airOf({ ...sceneAddress(input), kind }, input.config), ...airOfValues(input.values), rateMmH: null, snowWord: null };
}

/** The address with the kind it shows written in, and the same for the screen under Search: every scene reads the kind from the address. */
function withKindShown(input: SceneInput): SceneInput {
  const kind = kindShown(input);
  if (kind === input.address.kind) return input;
  const under = input.under && input.under.kind === null ? { ...input.under, kind } : input.under;
  return { ...input, address: { ...input.address, kind }, ...(under ? { under } : {}) };
}

/** A falling part of the world: one of the world's own that carries `born` (D48). */
const falls = (object: WorldObject): boolean => object.id.startsWith(WORLD_ID_START) && typeof object.values[BORN_VALUE] === 'number';

/**
 * THE LATER OF TWO BEGINNINGS: the mover's word of a weather's start (`weatherStartedBeats`) on a fall that may carry its
 * cloud's birth already (./map/fall.ts). A fall the birth holds stopped does not begin by the mover's word (a stop and a
 * start never ride one object), and of two starts the one fewer beats ago stands.
 */
function laterStart(object: WorldObject, started: number): WorldObject {
  if (typeof object.values[BORN_STOPPED_VALUE] === 'number') return object;
  const birth = object.values[BORN_STARTED_VALUE];
  return { ...object, values: { ...object.values, [BORN_STARTED_VALUE]: typeof birth === 'number' ? Math.min(birth, started) : started } };
}

/**
 * The falls of this frame (`weatherEnded`, `weatherStartedBeats` of the input): the frame's own falling parts carry the beats since
 * their weather began where the input says them, and the falling parts of a weather that ended less than `FALL_HELD_BEATS` ago stay,
 * staged as that kind stages them (and as the screen stages a fall, where it says its own way: `fallOf`), with `born` 0 and the beats since the stop. A part the kind in view holds under the same id is
 * the view's own and is not held twice (the mover's hand between two kinds that both fall, D48).
 */
function withFallsHeld(input: SceneInput, objects: WorldObject[], fallOf?: SceneDefinition['fallOf']): WorldObject[] {
  // THE WAY BACK (./map/fall.ts): a moment the Map's hearer holds of the fall is said on every screen's falls, live.
  const heard = mapFallHeard();
  const said = heldMoment(heard) ? objects.map((object) => fallByCloud(object, heard, input.motionBars, !input.format.capture)) : objects;
  const started = input.weatherStartedBeats;
  const own = typeof started === 'number' ? said.map((object) => (falls(object) ? laterStart(object, started) : object)) : said;
  const ended = input.weatherEnded;
  if (!ended || !(ended.beats >= 0) || ended.beats >= FALL_HELD_BEATS || !input.config.kinds[ended.kind] || !byUnit.has(ended.kind)) return own;
  const ids = new Set(own.map((object) => object.id));
  const held = worldWeather({ ...input, address: { ...sceneAddress(input), kind: ended.kind } })
    .filter((object) => falls(object) && !ids.has(object.id) && fallsOn(sceneAddress(input)))
    // Where the screen stages a fall its own way (the Map's rain under Denver's cloud), the held one stands there too.
    .map((object) => (fallOf ? fallOf({ ...input, address: sceneAddress(input) }, object) : object))
    .map((object) => ({ ...object, values: { ...object.values, [BORN_VALUE]: 0, [BORN_STOPPED_VALUE]: ended.beats } }));
  return held.length ? [...own, ...held] : own;
}

/**
 * The input a frame is staged from. The place stands where its own values say, and on Storm and Warning where the storm's say
 * (src/scenes/place.ts); the scene and the world are handed the same one. The kind is the address's, or the one the values of the
 * place in view give (`kindShown`). Said once, for the staging and for every read of a state beside it (`shadeDepthAt`).
 */
function asStaged(given: SceneInput): SceneInput {
  const seen = onGlance(given);
  return withKindShown({ ...seen, place: placeOnEarth(seen.place, seen.values, sceneAddress(seen).route) });
}

/**
 * A Glance frame (kit/spec/SCREENS.md line 58: "the showcase, the temperature and the condition, nothing else") is staged as
 * Now whatever screen its address names: the page lays Now's two lines on it on every route (src/ui/frame/Frame.tsx), and the
 * world behind them is the same place's showcase, not the Map's land or the Storm. Every other frame: as given.
 */
function onGlance(given: SceneInput): SceneInput {
  if (given.format.glance !== true || given.address.route === GLANCE_ROOM.route) return given;
  return { ...given, address: { ...given.address, route: GLANCE_ROOM.route }, under: null };
}

/** Stages one frame: the unit's scene gives the camera, the air and the objects; the rest is handed through. */
export function stageFrame(given: SceneInput): WorldFrame {
  const input = asStaged(given);
  // The storm's place, for the land's work ahead of the Storm (./storm/index.ts): told at every staging, of any screen.
  seeStormPlace(given.values);
  const unit = input.format.capture && input.format.diagnostic === ICONS_PLATFORMS_VIEW ? ICONS_UNIT : unitOf(input); // the family's line (Dec 12, 2026): `diag=icons-platforms` in capture stages the icon family's frame; every other address as before
  const scene = byUnit.get(unit) ?? byUnit.get(FALLBACK_UNIT)!;
  // Search is staged as the screen underneath, at that screen's own address, so nothing moves when it opens.
  // A screen unit's close-up (`diag=closeup` in capture on Desktop) is the same staging under the shared solver's camera (`./closeup.ts`).
  const staged = closeupOf(input, unit, scene.stage({ ...input, address: sceneAddress(input) }));
  // No scene: the camera and the air stay the screen's underneath (nothing to move to) and no object of a screen is
  // staged; the world's own stay while `NO_SCENE_KEEPS_WORLD` holds.
  const shown = hasScene(input) ? staged.objects : NO_SCENE_KEEPS_WORLD ? staged.objects.filter((object) => object.id.startsWith(WORLD_ID_START)) : [];
  // The world's falls are held where the world is staged at all. The world's rain says the carry's word on every screen: open
  // here, boxed where the Map's own staging said so already (./map/fall.ts, `fallOpen`).
  const heldAll = (hasScene(input) || NO_SCENE_KEEPS_WORLD ? withFallsHeld(input, shown, hasScene(input) ? scene.fallOf : undefined) : shown).map(fallOpen);
  // The Map whose land is the page's own (./map/page.ts, a visitor's page alone) holds no fall of a kind that ended either: it has no cloud to fall from.
  const held = unit === ROUTE_UNITS.map && mapLandIsPage(input.format) ? heldAll.filter((object) => !falls(object)) : heldAll;
  // No weather known (NO_WEATHER, D591): the sky and the sea, and a screen's own where it is not a kind's; no hero, no fall, no bow.
  const none = noWeatherKnown(given);
  const objects = none ? withoutWeather(input, held) : held;
  return {
    format: input.format,
    motionBars: input.motionBars,
    worldMs: input.worldMs,
    place: input.place,
    unit,
    stagedBy: scene.unit,
    camera: staged.camera,
    // No weather known: the air of a clear sky at the place's own hour, not the showcase kind's (`airWithoutWeather`).
    air: none ? airWithoutWeather(input) : staged.air,
    // The heroes' rise (./hover.ts) is written last: the shade under the type and the falls read the rest seat.
    objects: withHover(objects, input.motionBars),
    panels: input.panels ?? [],
    icons: input.icons ?? [],
    reducedMotion: input.reducedMotion ?? false,
    // The leaving sky of a cross-over (O27) is the runtime's word and is handed through untouched; absent, the frame has no such field.
    ...(input.skyFrom !== undefined ? { skyFrom: input.skyFrom } : {}),
    // The soft shade behind the type (SCREENS 8): the stage's word, by the kind and the hour (`./shade.ts`).
    shade: shadeOf(input, sceneAddress(input).kind, { camera: staged.camera, objects }),
  };
}

/**
 * The depth of a state's shade at an instant named (./shade.ts, `shadeDepth`), by the kind the state is staged as. A move carries
 * its two ends' depths, each read at that end's OWN instant: read at the frame's, a move between two days stepped with every
 * night the instant glides through (the lead's ruling of Dec 8, 2026, 12:40 AM MT). The state is read as it is staged (`asStaged`):
 * its place where its values say, its kind the one it shows; read from the runtime's input as handed, a move to another place ended
 * on the first place's sun (the tools' cut of Dec 8, 2026, 4:08 AM MT: Denver to Nampa, the last frame lighter by 6 than Nampa alone).
 */
export function shadeDepthAt(given: SceneInput, worldMs: number): number {
  const input = asStaged(given);
  return shadeDepth({ config: input.config, worldMs, place: input.place }, sceneAddress(input).kind);
}

/** The opening's glass cloud and the object of the same staging it becomes. */
export interface OpeningCloud {
  cloud: WorldObject;
  /** The id of the object of this input's own staging that is this same glass, or null where the sculpture there is another thing. */
  becomes: string | null;
}

/**
 * The opening's glass cloud as a staged object (kit/spec/MOTION.md 9.3, Opening first launch; kit/spec/SCREENS.md R47 and the
 * state `first-open`). Agreed with the runtime's keeper, Dec 5, 2026. It needs no values: there are none in `first-open`.
 *
 * Where it stands: where the showcase kind's Now hangs its glass cloud on this layout, with that glass's box and values. On
 * iPhone, the layout an installed app launches on, that is the frame's middle, where the launch picture holds the icon; Desktop
 * and iPad have no launch picture. Its unit is the unit of the address's own staging, so one drawer draws it and what it becomes.
 *
 * `becomes`: when the address's own staging hangs the sculpture as the same part (`OPENING_CLOUD_PART`), the cloud takes that
 * object's place, box and values, so nothing moves in the turn, and `becomes` is its id. Otherwise null: the cloud leaves and
 * the screen's own objects arrive.
 */
export function openingCloud(input: SceneInput): OpeningCloud {
  const own = stageFrame(input);
  const same = own.objects.find((object) => object.id === SCULPTURE_ID && object.part === OPENING_CLOUD_PART) ?? null;
  const glass = same ?? stageFrame({ ...input, under: null, address: { ...input.address, route: 'now', kind: SHOWCASE_KIND } }).objects.find((object) => object.id === SCULPTURE_ID && object.part === OPENING_CLOUD_PART);
  if (!glass) throw new Error(`The showcase kind ${SHOWCASE_KIND} stages no ${SCULPTURE_ID} of the part ${OPENING_CLOUD_PART}: the opening has no cloud to stand.`);
  return {
    cloud: { id: OPENING_CLOUD_ID, part: OPENING_CLOUD_PART, unit: own.stagedBy, at: glass.at, box: glass.box, values: glass.values },
    becomes: same ? same.id : null,
  };
}

