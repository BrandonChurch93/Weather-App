// Checks config/showcase.json (kit/05-ARCHITECTURE.md, The config).
// Pure: it reads no file itself. What lives on disk (approved pictures, the
// manifest, the cue sheet, the folders) is handed in as `facts` by Node
// (tools/lib/facts.mjs). A check whose facts are absent is not run.
import { LAYOUTS, LEVELS } from './names';

export type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
export type JsonObject = { [key: string]: Json };

export interface ConfigFacts {
  /** True if the file exists in the repo. */
  fileExists?: (path: string) => boolean;
  /** sha256 of a file in the repo, or null if absent. */
  fileSha256?: (path: string) => string | null;
  /** The hashes listed in references/approved/MANIFEST.sha256. */
  manifestHashes?: ReadonlySet<string>;
  /** The settled ids kit/06-ASSETS.md lists. */
  assetsSettledIds?: ReadonlySet<string>;
  /** Part id of every cue in cut/cues.json. */
  cueParts?: readonly string[];
  /** Names of the sets in data/showcase/. Absent until the sets exist. */
  showcaseSets?: ReadonlySet<string>;
  /** Folders under src/scenes/ and src/film/. Checked from the Phase 2 gate on. */
  unitFolders?: ReadonlySet<string>;
  /** True from the Phase 2 gate on. */
  phase2GatePassed?: boolean;
}

export interface ValidateOptions {
  /** Blocks left out of the shipped bundle on purpose (vite.config.ts). */
  blocksLeftOut?: readonly string[];
}

export const CONFIG_BLOCKS = [
  'name', 'slug', 'kind', 'seed', 'app', 'repo', 'host', 'quality', 'work', 'review',
  'units', 'keys', 'settled', 'settledAll', 'sizes', 'kinds', 'showcase', 'motion',
  'framing', 'world', 'camera', 'formats', 'tiers', 'film', 'loop', 'export', 'music',
  'audio', 'elevenlabs', 'perf', 'look',
] as const;

// The two lists stand in names.ts, which holds no checker, and are handed on from here as they were.
export { LAYOUTS, LEVELS };

/** Units with no approved picture (kit/02-SUBJECT.md, The units). */
const UNITS_WITHOUT_KEY = ['street', 'stage'];

/** Which camera entry each of the 16 screens reads. Screens 9 to 12 are the map's four layers. */
export const SCREEN_CAMERA: Readonly<Record<number, string>> = {
  1: 'now', 2: 'tonight', 3: 'week', 4: 'wind', 5: 'humidity', 6: 'pressure', 7: 'sun',
  8: 'moon', 9: 'map', 10: 'map', 11: 'map', 12: 'map', 13: 'storm', 14: 'warning',
  15: 'search', 16: 'places',
};

/** Keys every mode reads. A missing one stops startup. */
const REQUIRED_PATHS: readonly string[] = [
  'seed', 'app.name', 'app.shortName', 'showcase.moment', 'motion.liveBeatSeconds',
  'motion.hourHoldBars', 'film.fps', 'film.previewFps', 'tiers.final.samples',
  'tiers.probeFrames', 'tiers.floorFps.high', 'tiers.floorFps.medium', 'tiers.floorFps.low',
  'perf.codeKb', 'perf.firstPaintMb', 'world.scale', 'camera.focalPx', 'camera.now',
  'camera.screens', 'camera.map', 'look.toneCurve',
  'look.shade.fallShare', 'look.shade.kinds', 'look.shade.nightKinds', 'look.shade.depthMost', 'look.shade.wholeSunDeg',
  ...LAYOUTS.flatMap((layout) => [
    `sizes.${layout}.width`, `sizes.${layout}.height`, `sizes.${layout}.pixelRatio`,
    `sizes.${layout}.picture.width`, `sizes.${layout}.picture.height`,
    `sizes.${layout}.marginPx`, `sizes.${layout}.insets`,
    `perf.loadedMb.${layout}`, `camera.focalPx.${layout}`,
    ...LEVELS.map((level) => `tiers.budgets.${layout}.${level}.pixelRatioCap`),
  ]),
];

/** Keys read only where the whole file is present (Node, and capture from the repo). */
const REQUIRED_BUILD_PATHS: readonly string[] = [
  'repo.url', 'repo.branch', 'repo.maxFileMb', 'quality.aim', 'quality.minimum',
  'quality.hours', 'work.sharePsnrDb', 'work.stepMinutes', 'work.freeDiskGb', 'review.stops',
  'film.parts', 'film.finalResolution', 'film.realDataShot', 'music.file', 'music.sha256',
  'formats.preview.width', 'formats.preview.height', 'elevenlabs.cap',
];

/** Where a null may stand. `*` is one path step. */
const NULL_FOR_GOOD = [
  'kinds.*.gustMph', 'kinds.*.rateMmH', 'camera.ring.desktop.seen',
  'camera.screens.map.*.horizonY', 'camera.screens.map.*.distanceM',
  'camera.screens.map.*.heightM', 'camera.screens.map.iphone.box',
  'camera.screens.map.ipad.contactY',
];
const NULL_UNTIL_WRITTEN = ['host.whileBuilding', 'host.public', 'units.*.owner', 'film.realDataDay'];
const NULL_UNTIL_PHASE_2 = ['units.*.stills.*.frame'];

function matches(path: string, pattern: string): boolean {
  const a = path.split('.');
  const b = pattern.split('.');
  return a.length === b.length && b.every((step, i) => step === '*' || step === a[i]);
}

function isObject(value: Json | undefined): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function at(root: Json, path: string): Json | undefined {
  let here: Json | undefined = root;
  for (const step of path.split('.')) {
    if (Array.isArray(here)) here = here[Number(step)];
    else if (isObject(here)) here = here[step];
    else return undefined;
  }
  return here;
}

function findNulls(value: Json, path: string, out: string[]): void {
  if (value === null) out.push(path);
  else if (Array.isArray(value)) value.forEach((item, i) => findNulls(item, `${path}.${i}`, out));
  else if (isObject(value)) {
    for (const [key, item] of Object.entries(value)) findNulls(item, path ? `${path}.${key}` : key, out);
  }
}

function objects(value: Json | undefined): JsonObject[] {
  return Array.isArray(value) ? value.filter(isObject) : [];
}

function strings(value: Json | undefined): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

/** Every failure found, as plain sentences. An empty list means the config may be used. */
export function validateConfig(config: Json, facts: ConfigFacts = {}, options: ValidateOptions = {}): string[] {
  const fails: string[] = [];
  if (!isObject(config)) return ['The config is not an object.'];
  const leftOut = new Set(options.blocksLeftOut ?? []);
  const has = (block: string) => !leftOut.has(block) && config[block] !== undefined;

  // 1. Missing keys.
  for (const block of CONFIG_BLOCKS) {
    if (!leftOut.has(block) && config[block] === undefined) fails.push(`Missing key: ${block}`);
  }
  const required = [...REQUIRED_PATHS, ...REQUIRED_BUILD_PATHS.filter((path) => !leftOut.has(path.split('.')[0]))];
  for (const path of required) {
    if (config[path.split('.')[0]] === undefined) continue;
    if (at(config, path) === undefined) fails.push(`Missing key: ${path}`);
  }
  if (typeof config.seed !== 'number' || !Number.isInteger(config.seed)) fails.push('seed must be a whole number.');

  // 2. Nulls.
  const nulls: string[] = [];
  findNulls(config, '', nulls);
  for (const path of nulls) {
    const allowed =
      NULL_FOR_GOOD.some((p) => matches(path, p)) ||
      NULL_UNTIL_WRITTEN.some((p) => matches(path, p)) ||
      (!facts.phase2GatePassed && NULL_UNTIL_PHASE_2.some((p) => matches(path, p)));
    if (!allowed) fails.push(`Null where none may stand: ${path}`);
  }

  // 3. References between blocks.
  const kinds = isObject(config.kinds) ? config.kinds : {};
  const kindNames = new Set(Object.keys(kinds));
  const units = objects(config.units);
  const unitIds = new Set(units.map((unit) => String(unit.id)));
  const keys = objects(config.keys);
  const keyIds = new Set(keys.map((key) => String(key.id)));
  const settled = objects(config.settled);
  const settledIds = new Set(settled.map((line) => String(line.id)));
  const camera = isObject(config.camera) ? config.camera : {};

  if (has('units') && has('keys')) {
    for (const unit of units) {
      for (const field of ['keys', 'lookTargets', 'overviews']) {
        for (const id of strings(unit[field])) {
          if (!keyIds.has(id)) fails.push(`Unit ${unit.id} names the key ${id} in ${field}, which does not exist.`);
        }
      }
      if (strings(unit.keys).length === 0 && !UNITS_WITHOUT_KEY.includes(String(unit.id))) {
        fails.push(`Unit ${unit.id} has no key in keys.`);
      }
    }
  }
  if (has('settled') && has('keys')) {
    for (const line of settled) {
      for (const id of strings(line.keys)) {
        if (!keyIds.has(id)) fails.push(`Settled ${line.id} names the key ${id}, which does not exist.`);
      }
    }
  }
  if (has('settledAll') && has('settled')) {
    for (const id of strings(config.settledAll)) {
      if (!settledIds.has(id)) fails.push(`settledAll names ${id}, which is not in settled.`);
    }
  }
  if (has('kinds')) {
    for (const [kind, value] of Object.entries(kinds)) {
      const testTime = isObject(value) ? value.testTime : undefined;
      if (typeof testTime !== 'string' || Number.isNaN(Date.parse(testTime))) {
        fails.push(`Kind ${kind} has no kinds.${kind}.testTime.`);
      }
      if (has('units') && !unitIds.has(kind)) fails.push(`Kind ${kind} has no unit in units.`);
      if (facts.showcaseSets && !facts.showcaseSets.has(kind)) fails.push(`Kind ${kind} has no set in data/showcase/kinds/.`);
    }
    const byKind = at(camera, 'heading.byKind');
    if (isObject(byKind)) {
      for (const kind of Object.keys(byKind)) {
        if (!kindNames.has(kind)) fails.push(`camera.heading.byKind names the kind ${kind}, which does not exist.`);
      }
      for (const kind of kindNames) {
        if (byKind[kind] === undefined) fails.push(`Kind ${kind} has no camera under camera.heading.byKind.`);
      }
    }
    for (const kind of strings(at(config, 'loop.kinds'))) {
      if (!kindNames.has(kind)) fails.push(`loop.kinds names the kind ${kind}, which does not exist.`);
    }
  }

  // 3b. The soft shade's rows (kit/spec/SCREENS.md 8; the lead's order of Dec 6, 2026, 5:11 AM MT): each of its own sort and in its
  // own range, and every kind it names a kind. A row that is missing is told above, as a missing key.
  if (has('look')) {
    const shade = at(config, 'look.shade');
    if (shade !== undefined && !isObject(shade)) fails.push('look.shade is not an object.');
    if (isObject(shade)) {
      const { fallShare, depthMost, wholeSunDeg } = shade;
      if (fallShare !== undefined && !(typeof fallShare === 'number' && fallShare >= 0)) fails.push('look.shade.fallShare must be a number, 0 or more.');
      if (depthMost !== undefined && !(typeof depthMost === 'number' && depthMost >= 0 && depthMost <= 1)) fails.push('look.shade.depthMost must be a number from 0 to 1.');
      if (wholeSunDeg !== undefined && !(typeof wholeSunDeg === 'number' && wholeSunDeg > 0)) fails.push('look.shade.wholeSunDeg must be a number over 0.');
      // The kinds bright behind type by day, and those bright by night (the lead's ruling of Dec 8, 2026, 7:44 AM MT).
      for (const row of ['kinds', 'nightKinds']) {
        const shadeKinds = shade[row];
        if (shadeKinds === undefined) continue;
        if (!Array.isArray(shadeKinds) || shadeKinds.some((kind) => typeof kind !== 'string')) fails.push(`look.shade.${row} must be a list of kind names.`);
        else if (has('kinds')) {
          for (const kind of shadeKinds) {
            if (!kindNames.has(kind as string)) fails.push(`look.shade.${row} names the kind ${kind}, which does not exist.`);
          }
        }
      }
      // A kind is the day's or the night's, not both (the lead's ruling of Dec 8, 2026, 8:58 AM MT): refused here alone, the page's reader does not ask again.
      const { kinds: byDay, nightKinds: byNight } = shade;
      if (Array.isArray(byDay) && Array.isArray(byNight)) {
        for (const kind of byNight) if (byDay.includes(kind)) fails.push(`look.shade.nightKinds names the kind ${String(kind)}, which look.shade.kinds names too: a kind is the day's or the night's, not both.`);
      }
    }
  }

  // 4. A camera for every screen and layout.
  if (has('camera')) {
    const screenNumbers = has('keys')
      ? [...new Set(keys.filter((key) => key.set === 'screen').map((key) => Number(key.screen)))]
      : Object.keys(SCREEN_CAMERA).map(Number);
    for (const screen of screenNumbers) {
      const name = SCREEN_CAMERA[screen];
      if (!name) { fails.push(`Screen ${screen} has no camera name.`); continue; }
      for (const layout of LAYOUTS) {
        const path = name === 'now' ? `camera.now.${layout}` : `camera.screens.${name}.${layout}`;
        if (!isObject(at(config, path))) fails.push(`No camera for screen ${screen} (${name}) on ${layout}: ${path}`);
      }
    }
    for (const layout of LAYOUTS) {
      if (!isObject(at(config, `camera.map.${layout}`))) fails.push(`No camera for the map on ${layout}: camera.map.${layout}`);
    }
  }

  // 5. The film's parts and the cue sheet.
  if (has('film')) {
    const parts = strings(at(config, 'film.parts'));
    const shot = at(config, 'film.realDataShot');
    if (typeof shot === 'string' && !parts.includes(shot.split(':')[0])) {
      fails.push(`film.realDataShot ${shot} names a part that is not in film.parts.`);
    }
    if (facts.cueParts) {
      for (const part of parts) {
        if (part !== 'prompt' && !facts.cueParts.includes(part)) fails.push(`Part ${part} has no cue in cut/cues.json.`);
      }
      for (const part of new Set(facts.cueParts)) {
        if (!parts.includes(part)) fails.push(`cut/cues.json has a cue for ${part}, which is not in film.parts.`);
      }
    }
  }

  // 6. The review stops.
  if (has('review')) {
    const stops = at(config, 'review.stops');
    if (!Array.isArray(stops) || stops.length > 0) fails.push('review.stops is not empty.');
  }

  // 7. What is on disk.
  if (has('keys')) {
    for (const key of keys) {
      const file = String(key.file);
      if (facts.fileExists && !facts.fileExists(file)) fails.push(`Missing approved picture: ${file} (key ${key.id}).`);
      if (facts.manifestHashes && !facts.manifestHashes.has(String(key.sha256))) {
        fails.push(`Key ${key.id}: its sha256 is not in references/approved/MANIFEST.sha256.`);
      }
      if (facts.fileSha256 && facts.fileExists?.(file)) {
        const found = facts.fileSha256(file);
        if (found !== null && found !== key.sha256) fails.push(`Key ${key.id}: the file's sha256 is not the one in keys.`);
      }
    }
  }
  if (has('settled') && facts.assetsSettledIds) {
    for (const id of settledIds) {
      if (!facts.assetsSettledIds.has(id)) fails.push(`Settled ${id} is not listed in kit/06-ASSETS.md.`);
    }
    for (const id of facts.assetsSettledIds) {
      if (!settledIds.has(id)) fails.push(`kit/06-ASSETS.md lists ${id}, which is not in settled.`);
    }
  }
  if (has('music') && facts.fileSha256) {
    const file = at(config, 'music.file');
    const found = typeof file === 'string' ? facts.fileSha256(file) : null;
    if (found !== null && found !== at(config, 'music.sha256')) fails.push('music.sha256 does not match music.file.');
  }
  if (has('units') && facts.phase2GatePassed && facts.unitFolders) {
    for (const unit of units) {
      const folder = String(unit.folder).replace(/\/$/, '');
      if (!facts.unitFolders.has(folder)) fails.push(`Unit ${unit.id} has no folder ${folder}/.`);
    }
  }

  return fails;
}

export class ConfigError extends Error {
  readonly failures: readonly string[];
  constructor(failures: readonly string[]) {
    super(`config/showcase.json failed ${failures.length} check(s):\n- ${failures.join('\n- ')}`);
    this.name = 'ConfigError';
    this.failures = failures;
  }
}

export function assertConfig(config: Json, facts: ConfigFacts = {}, options: ValidateOptions = {}): void {
  const failures = validateConfig(config, facts, options);
  if (failures.length > 0) throw new ConfigError(failures);
}
