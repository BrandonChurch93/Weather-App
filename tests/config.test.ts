// The config's failure cases (kit/05-ARCHITECTURE.md, The config).
import { describe, expect, it } from 'vitest';
import { validateConfig, assertConfig, ConfigError, type Json, type JsonObject } from '../src/core/config/validate';
import { readJson } from './helpers';
// @ts-expect-error a plain Node module of the helper commands
import { gatherFacts } from '../tools/lib/facts.mjs';

const whole = () => readJson<JsonObject>('config/showcase.json');
const facts = () => gatherFacts();
/** The config with one change made to a copy. */
function changed(change: (config: any) => void): Json {
  const copy = whole() as any;
  change(copy);
  return copy as Json;
}
const failsWith = (config: Json, words: RegExp, withFacts = facts()) => {
  const fails = validateConfig(config, withFacts);
  expect(fails.some((line) => words.test(line)), `expected a failure like ${words}, got:\n${fails.join('\n')}`).toBe(true);
};

describe('config', () => {
  it('the committed config passes every check that can be run today', () => {
    expect(validateConfig(whole(), facts())).toEqual([]);
  });

  it('fails loudly: assertConfig throws a ConfigError that lists every failure', () => {
    const bad = changed((c) => { delete c.seed; c.review.stops = ['one']; });
    expect(() => assertConfig(bad)).toThrow(ConfigError);
    try { assertConfig(bad); } catch (error) { expect((error as ConfigError).failures.length).toBeGreaterThanOrEqual(2); }
  });

  it('a missing block', () => failsWith(changed((c) => { delete c.tiers; }), /Missing key: tiers/));
  it('a missing key inside a block', () => failsWith(changed((c) => { delete c.sizes.ipad.pixelRatio; }), /Missing key: sizes\.ipad\.pixelRatio/));
  it('a missing key the film needs', () => failsWith(changed((c) => { delete c.film.fps; }), /Missing key: film\.fps/));
  it('a seed that is not a whole number', () => failsWith(changed((c) => { c.seed = 1.5; }), /seed/));

  it('a null where none may stand', () => failsWith(changed((c) => { c.motion.liveBeatSeconds = null; }), /Null where none may stand: motion\.liveBeatSeconds/));
  it('a null in a kind, outside gustMph and rateMmH', () => failsWith(changed((c) => { c.kinds.rain.windMph = null; }), /Null where none may stand: kinds\.rain\.windMph/));
  it('the nulls the kit allows are allowed', () => {
    const config = changed((c) => { c.host.whileBuilding = null; c.film.realDataDay = null; c.units[0].owner = null; c.kinds.rain.gustMph = null; });
    expect(validateConfig(config, facts())).toEqual([]);
  });
  it('from the Phase 2 gate on, a null still frame stops startup', () => {
    // The judged list is written (Dec 5, 2026): the committed config holds a frame for every still, so the null is put back here.
    const config = changed((c) => { c.units[0].stills[0].frame = null; });
    failsWith(config, /Null where none may stand: units\.0\.stills\.0\.frame/, { ...facts(), phase2GatePassed: true });
    expect(validateConfig(config, facts())).toEqual([]);
  });

  it('a unit that names a key that does not exist', () => failsWith(changed((c) => { c.units[0].keys.push('desktop-99'); }), /Unit rainbow names the key desktop-99/));
  it('a settled line that names a key that does not exist', () => failsWith(changed((c) => { c.settled[0].keys.push('nope'); }), /Settled SP1 names the key nope/));
  it('settledAll names an id that is not settled', () => failsWith(changed((c) => { c.settledAll.push('SP99'); }), /settledAll names SP99/));
  it('a kind with no unit', () => failsWith(changed((c) => { c.units = c.units.filter((u: any) => u.id !== 'fog'); }), /Kind fog has no unit/));
  it('a camera reference to a kind that does not exist', () => failsWith(changed((c) => { c.camera.heading.byKind.sleet = 'wind'; }), /byKind names the kind sleet/));
  it('a loop kind that does not exist', () => failsWith(changed((c) => { c.loop.kinds.push('sleet'); }), /loop\.kinds names the kind sleet/));

  // The soft shade's rows (kit/spec/SCREENS.md 8; the lead's order of Dec 6, 2026, 5:11 AM MT).
  it('the soft shade: a missing row', () => {
    for (const row of ['fallShare', 'kinds', 'nightKinds', 'depthMost', 'wholeSunDeg']) {
      failsWith(changed((c) => { delete c.look.shade[row]; }), new RegExp(`Missing key: look\\.shade\\.${row}$`));
    }
    failsWith(changed((c) => { delete c.look.shade; }), /Missing key: look\.shade\.fallShare/);
    failsWith(changed((c) => { c.look.shade = 0.5; }), /look\.shade is not an object/);
  });
  it('the soft shade: a fall-off under 0, or no number', () => {
    failsWith(changed((c) => { c.look.shade.fallShare = -0.01; }), /look\.shade\.fallShare must be a number, 0 or more/);
    failsWith(changed((c) => { c.look.shade.fallShare = '0.25'; }), /look\.shade\.fallShare must be a number, 0 or more/);
    expect(validateConfig(changed((c) => { c.look.shade.fallShare = 0; }), facts())).toEqual([]);
  });
  it('the soft shade: a kind that does not exist, or a list that is none', () => {
    failsWith(changed((c) => { c.look.shade.kinds.push('sleet'); }), /look\.shade\.kinds names the kind sleet, which does not exist/);
    failsWith(changed((c) => { c.look.shade.kinds = 'fog'; }), /look\.shade\.kinds must be a list of kind names/);
    failsWith(changed((c) => { c.look.shade.kinds = ['fog', 7]; }), /look\.shade\.kinds must be a list of kind names/);
    expect(validateConfig(changed((c) => { c.look.shade.kinds = []; }), facts())).toEqual([]);
    failsWith(changed((c) => { c.look.shade.nightKinds.push('sleet'); }), /look\.shade\.nightKinds names the kind sleet, which does not exist/);
    failsWith(changed((c) => { c.look.shade.nightKinds = ['fog', 7]; }), /look\.shade\.nightKinds must be a list of kind names/);
    expect(validateConfig(changed((c) => { c.look.shade.nightKinds = []; }), facts())).toEqual([]);
    failsWith(changed((c) => { c.look.shade.nightKinds.push('fog'); }), /look\.shade\.nightKinds names the kind fog, which look\.shade\.kinds names too/);
  });
  it('the soft shade: a deepest depth outside 0 to 1', () => {
    failsWith(changed((c) => { c.look.shade.depthMost = 1.01; }), /look\.shade\.depthMost must be a number from 0 to 1/);
    failsWith(changed((c) => { c.look.shade.depthMost = -0.1; }), /look\.shade\.depthMost must be a number from 0 to 1/);
    for (const depth of [0, 1]) expect(validateConfig(changed((c) => { c.look.shade.depthMost = depth; }), facts())).toEqual([]);
  });
  it('the soft shade: a whole sun that is not over 0', () => {
    failsWith(changed((c) => { c.look.shade.wholeSunDeg = 0; }), /look\.shade\.wholeSunDeg must be a number over 0/);
    failsWith(changed((c) => { c.look.shade.wholeSunDeg = -3; }), /look\.shade\.wholeSunDeg must be a number over 0/);
  });

  it('a missing approved picture', () => failsWith(changed((c) => { c.keys[0].file = 'references/approved/screens/desktop/gone.png'; }), /Missing approved picture/));
  it('a key whose sha256 is not in the manifest', () => failsWith(changed((c) => { c.keys[0].sha256 = '0'.repeat(64); }), /Key desktop-01: its sha256 is not in references\/approved\/MANIFEST\.sha256/));
  it('a key whose file does not hash to its sha256', () => {
    const sha = '1'.repeat(64);
    const withHash = { ...facts(), manifestHashes: undefined, fileSha256: () => sha };
    failsWith(whole(), /the file's sha256 is not the one in keys/, withHash);
  });

  it('a kind with no testTime', () => failsWith(changed((c) => { delete c.kinds.snow.testTime; }), /Kind snow has no kinds\.snow\.testTime/));
  it('a kind with no set in data/showcase/, once the sets exist', () => {
    failsWith(whole(), /Kind rainbow has no set in data\/showcase\//, { ...facts(), showcaseSets: new Set(['sunny']) });
  });

  it('a unit with no key, other than street and stage', () => {
    failsWith(changed((c) => { c.units.find((u: any) => u.id === 'desk').keys = []; }), /Unit desk has no key/);
    const fails = validateConfig(whole(), facts());
    expect(fails.some((line) => /Unit (street|stage) has no key/.test(line))).toBe(false);
  });
  it('from the Phase 2 gate on, a unit with no folder', () => {
    const config = changed((c) => { for (const unit of c.units) for (const still of unit.stills ?? []) still.frame = 0; });
    failsWith(config, /Unit rainbow has no folder src\/scenes\/rainbow\//, { ...facts(), phase2GatePassed: true, unitFolders: new Set<string>() });
  });

  it('a settled id that kit/06-ASSETS.md does not list, and the reverse', () => {
    failsWith(changed((c) => { c.settled.push({ id: 'SP77', says: 'x', owner: 'x', keys: [] }); }), /Settled SP77 is not listed in kit\/06-ASSETS\.md/);
    failsWith(changed((c) => { c.settled = c.settled.filter((s: any) => s.id !== 'SP3'); }), /kit\/06-ASSETS\.md lists SP3, which is not in settled/);
  });

  it('a screen and layout with no camera', () => {
    failsWith(changed((c) => { delete c.camera.screens.week.ipad; }), /No camera for screen 3 \(week\) on ipad/);
    failsWith(changed((c) => { delete c.camera.now.iphone; }), /No camera for screen 1 \(now\) on iphone: camera\.now\.iphone/);
  });

  it('a part with no cue, and a cue with no part', () => {
    failsWith(changed((c) => { c.film.parts.push('coda'); }), /Part coda has no cue in cut\/cues\.json/);
    failsWith(changed((c) => { c.film.parts = c.film.parts.filter((p: string) => p !== 'desk'); }), /cut\/cues\.json has a cue for desk, which is not in film\.parts/);
    const fails = validateConfig(whole(), facts());
    expect(fails.some((line) => /Part prompt has no cue/.test(line))).toBe(false);
  });
  it('the real-data shot names a part that does not exist', () => failsWith(changed((c) => { c.film.realDataShot = 'coda:map'; }), /film\.realDataShot coda:map/));

  it('music.sha256 does not match music.file when the file is present', () => {
    failsWith(whole(), /music\.sha256 does not match music\.file/, { fileSha256: () => 'f'.repeat(64) });
    expect(validateConfig(whole(), { fileSha256: () => null })).toEqual([]);
  });

  it('review.stops is not empty', () => failsWith(changed((c) => { c.review.stops = ['Phase 3']; }), /review\.stops is not empty/));
});
