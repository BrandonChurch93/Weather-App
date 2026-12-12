// The proof of the build's lean step (tools/lib/lean.mjs; fault 122, the lead's order of Dec 6, 2026, 4:56 PM MT):
// the product built with the shaders' text as written and built lean draw the same. Not part of `npm run test`
// (two builds and a browser). Run alone with
//   node tests/build-lean.mjs               (`--text-only` leaves out 3, the part with a browser, and proves nothing of the pictures)
// Part 3 is twelve stills, more than one turn of this machine holds (the lead's GO of Dec 10, 2026, 10:05 AM MT):
//   node tests/build-lean.mjs --stills=plain   (or `--stills=lean`; `--bound=<seconds>`, 110 where not said)
// draws the stills of ONE build that stands from a run before (out/work/build-lean/plain, or dist/), builds nothing,
// starts no still after its bound and says how many it drew, reused and left (exit 0 none left, 3 some left). A
// still is reused only where its record names the same build by the hash of all the build's files and the picture
// on the disk is still the one recorded. The run without `--stills` builds again, reuses by the same rule, draws
// what is missing, compares, and its last line says how many of the twelve were reused.
// It builds three times (BUILD_LEAN=0 into out/work/build-lean/plain; BUILD_LEAN=shaders, the shaders' step alone,
// for its number; then the product's own build with both steps into dist/, which is left standing) and reads:
//   1. the host check on the lean build: its exit and its line of the program's size (npm run hostcheck);
//   2. the built text of both: every address (`http://`, `https://`) of the plain build stands in the lean build
//      and no other; every string of the plain build that is not in the lean build is shader text (so no string
//      that is not a shader is touched); the lines of the preprocessor are as many in both, and in the lean build
//      each begins its line; the shader texts of three that the third step's list names (tools/lib/three-chunks.mjs)
//      are left out whole, those and no other, and the lines of the preprocessor they hold are counted off;
//      a string that is not shader text may be missing by three roads and no other (the lead's ruling of Dec 10,
//      2026, 9:26 AM MT): as often as the rows of parts/PARTS.json and the very texts the steps of
//      tools/lib/three-unreached.mjs take out of three hold it, together, and no oftener; or, a string in quotes
//      whose line notes the first step takes, where its own lean form (leanQuoted) stands in the lean build. Each
//      list a step hands out for this is pinned below by its count and hash (PINS). The six parts of three's
//      renderer shipped as stubs (tools/lib/three-parts.mjs, the lead's rulings of Dec 10, 2026, 9:00 and 9:18 AM
//      MT) hand out theirs the same way (`partsTexts`: each cut and each declaration behind one), and the lines of
//      the preprocessor in the shader texts among them are counted off: a word of the app's own, or of a part of
//      three that is not a stub, missing once, fails here;
//   3. the stills: frame 600 on Desktop of five kinds on Now and of the Map, each on a fresh page whose address
//      names the view, the same bytes from both builds; and every shader text the page hands the graphics card on
//      the way (read at `shaderSource`), made lean the same way (by the product's own options, `PRODUCT_TEXT`), is
//      the same set from both builds, so a shader put together at run time is put together the same;
//   4. the strict check: the same counts on the source and on the lean text of every file (npm run strict reads
//      the source, which the step never touches; this is the lean text's own reading);
//   5. the rows of parts/PARTS.json (the second step, the lead's word of Dec 6, 2026, 7:14 PM MT; the stand-in
//      rows alone since the ruling of Dec 7, 2026, 10:43 AM MT): every stand-in row's name and state stand in the
//      lean build, the build says that many rows, no row's words or stamp stand in it, and the file in the repo
//      is the same bytes after the builds as before;
//   6. the library's notice (fault 167, the lead's ruling of Dec 6, 2026, 11:15 PM MT): both builds hold
//      `licences/astronomy-engine.txt` with the library's own head comment letter for letter under our one line
//      (which says "a changed copy" in the lean build alone), and no script of either holds the notice's words;
//   7. the last pass's mark for a not-a-number (the lead's ruling of Dec 10, 2026, 7:55 PM MT): the two patterns
//      tests/no-magenta.mjs looks for in the shader's text (tools/lib/nan-mark.mjs) each find a string of both
//      builds. On Dec 10 the step `zeros` wrote the mark `vec3(1.,0.,1.)` and that test, which asked for `1.0`,
//      no longer found it; a step that hides the mark from the test shows here, where no browser opens.
// The stills of 3 are of the build as written against the build with BOTH steps on.
// It exits 0 when all seven hold, 1 otherwise. Stills and a record go to out/work/build-lean/.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parseAst } from 'rolldown/parseAst';
import { ROOT, readJson } from '../tools/lib/facts.mjs';
import { nanMarkIn } from '../tools/lib/nan-mark.mjs';
import { errorRows, shippedFor } from '../tools/lib/error-words.mjs';
import { renameWords, treeNames } from '../tools/lib/shader-names.mjs';
import { ASTRO_NOTICE_FILE, PARTS_ROWS_STATE, PARTS_SHIPPED, PRODUCT_TEXT, astroNoticeProblems, leanPieces, leanSource, quotedLean, searchedIn, shaderKind } from '../tools/lib/lean.mjs';
import { scanSource, sourceFiles } from '../tools/lib/strict.mjs';
import { DROPPED_CHUNKS, LEFT_OUT, chunkRows, chunkText } from '../tools/lib/three-chunks.mjs';
import { unnamedTexts } from '../tools/lib/three-methods.mjs';
import { PARTS, partsTexts, stubParts } from '../tools/lib/three-parts.mjs';
import { THREE_CORE_FILE, dropAnimationWrites, dropRaycast, dropToJson, unreachedTexts } from '../tools/lib/three-unreached.mjs';

const OUT = join(ROOT, 'out', 'work', 'build-lean');
const FRAME = 600;
/** The stills: five kinds on Now (the showcase's own, a sun, a snow, a storm and a night) and the Map. Each `[name, query, route]`. */
const STILLS = [['now-rainbow', 'kind=rainbow', 'now'], ['now-sunny', 'kind=sunny', 'now'], ['now-blizzard', 'kind=blizzard', 'now'], ['now-thunderstorm', 'kind=thunderstorm', 'now'], ['now-northern-lights', 'kind=northern_lights', 'now'], ['map', '', 'map']];
const sha = (data) => createHash('sha256').update(data).digest('hex');
/**
 * The lists the build's steps hand out of what they take that is not shader text, each pinned by how many texts it
 * holds and by their hash (the lead's ruling of Dec 10, 2026, 9:26 AM MT): a cut that grows, or changes, reads red
 * in part 2 until its pin is changed here, by name, in the commit that changes the cut. The first five are of
 * `unreachedTexts` (tools/lib/three-unreached.mjs), by its `step`; `quoted` is of `quotedLean` (tools/lib/lean.mjs)
 * over the app's files and is pinned by its count alone (the lead's word of Dec 10, 2026, 9:50 AM MT): the strings
 * are the seats' own text, and a seat that changes one does not change a pin here; one more string, or one fewer,
 * does. `stubs` is of `partsTexts` (tools/lib/three-parts.mjs), each text under its part and name.
 */
const PINS = {
  writes: { count: 24, hash: 'd38e5b1666e4c971' },
  toJSON: { count: 47, hash: '3ba6a6cacc38a305' },
  raycast: { count: 9, hash: '43fd971bccdc5803' },
  behind: { count: 8, hash: 'bccb5f07b879dd9b' },
  written: { count: 1, hash: '26f447ca763e9ba8' },
  // 12 to 14, Dec 12, 2026: two lines of WORLD's src/world/glass/shaders.ts with a note the first step takes,
  // `col *= 1.0 - lvLine; // the dark line where the water meets the wall` and `col = mix(col, mkPale, mkOn);
  // the gauge marks` (the drop's water level and gauge, joined in batches 6z and 7a); both stand lean in the build.
  quoted: { count: 14 },
  stubs: { count: 38, hash: '0f2ee9170b76a96b' },
};
const pinOf = (texts) => ({ count: texts.length, hash: sha(JSON.stringify(texts)).slice(0, 16) });
const argOf = (name) => process.argv.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const shots = argOf('shots');
/** A build by the hash of all its files: each file's path under the folder and its own hash, in order. */
const buildHash = (folder) => {
  const under = (at) => readdirSync(at, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)).flatMap((one) => (one.isDirectory() ? under(join(at, one.name)) : [join(at, one.name)]));
  return sha(JSON.stringify(under(folder).map((file) => [relative(folder, file).replace(/\\/g, '/'), sha(readFileSync(file))]))).slice(0, 16);
};

if (shots) {
  // One build's stills and shader texts (the build WEATHER_DIST names, or dist/). Run by this file itself. A still
  // whose record names this build and whose picture is still the one recorded is not drawn again; no still is
  // begun after `--bound` seconds. The record is written after every still.
  const { DIST, formatFor, openCapture, withApp } = await import('../tools/lib/browser.mjs');
  const build = buildHash(DIST);
  const bound = argOf('bound') === null ? null : Number(argOf('bound')) * 1000;
  const began = Date.now();
  const recordFile = join(shots, 'shots.json');
  const before = existsSync(recordFile) ? JSON.parse(readFileSync(recordFile, 'utf8')) : null;
  const kept = before && !Array.isArray(before) && before.build === build
    ? before.shots.filter((one) => STILLS.some(([name]) => name === one.name) && existsSync(join(shots, `${one.name}.png`)) && sha(readFileSync(join(shots, `${one.name}.png`))) === one.still)
    : [];
  const todo = STILLS.filter(([name]) => !kept.some((one) => one.name === name));
  let left = 0;
  const config = readJson('config/showcase.json');
  const format = formatFor(config, 'desktop');
  const probe = () => {
    window.__shaderTexts = [];
    const original = WebGL2RenderingContext.prototype.shaderSource;
    WebGL2RenderingContext.prototype.shaderSource = function shaderSource(shader, source) {
      window.__shaderTexts.push(String(source));
      return original.call(this, shader, source);
    };
  };
  const record = kept.map((one) => ({ ...one, reused: true }));
  const write = () => writeFileSync(recordFile, JSON.stringify({ build, shots: record }));
  write();
  const late = () => bound !== null && Date.now() - began >= bound;
  if (late()) left = todo.length; // no browser is opened for nothing: `--bound=0` reads the record and draws none
  else if (todo.length > 0) await withApp(async ({ browser, origin }) => {
    for (const [name, query, route] of todo) {
      if (late()) { left += 1; continue; }
      const app = await openCapture(browser, origin, format, query, route, probe);
      try {
        await app.page.evaluate((k) => window.drawn.frame(k), FRAME);
        const file = join(shots, `${name}.png`);
        await app.page.screenshot({ path: file });
        const texts = await app.page.evaluate(() => window.__shaderTexts);
        const address = await app.page.evaluate(() => window.location.href.replace(window.location.origin, ''));
        record.push({ name, address, still: sha(readFileSync(file)), texts, errors: app.errors, outside: app.outside, reused: false });
        write();
      } finally {
        await app.close();
      }
    }
  });
  console.log(`build-lean stills of the build ${build}: drawn ${record.length - kept.length}, reused ${kept.length}, left ${left} of ${STILLS.length}; ${((Date.now() - began) / 1000).toFixed(0)} s`);
  process.exit(left > 0 ? 3 : 0);
}

const failures = [];
const lines = [];
const node = (args, env = {}) => spawnSync(process.execPath, args, { cwd: ROOT, env: { ...process.env, ...env }, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const STILLS_OF = { plain: [join(OUT, 'plain-stills'), join(OUT, 'plain')], lean: [join(OUT, 'lean-stills'), join(ROOT, 'dist')] };
const stillsOf = argOf('stills');
if (stillsOf !== null) {
  // One turn of part 3: the stills of one build that stands, nothing built, nothing compared.
  if (!STILLS_OF[stillsOf]) { console.error(`build-lean: --stills names "plain" or "lean", not "${stillsOf}"`); process.exit(2); }
  const [folder, dist] = STILLS_OF[stillsOf];
  if (!existsSync(join(dist, 'index.html'))) { console.error(`build-lean: no build stands in ${relative(ROOT, dist)}; run the file once (with --text-only) first`); process.exit(2); }
  mkdirSync(folder, { recursive: true });
  const run = node(['tests/build-lean.mjs', `--shots=${folder}`, `--bound=${argOf('bound') ?? '110'}`], { WEATHER_DIST: dist });
  process.stdout.write(run.stdout);
  process.stderr.write(run.stderr.slice(-2000));
  process.exit(run.status ?? 1);
}
// The stills of runs before stay, for the rule of reuse; everything else of the folder is made again.
for (const name of existsSync(OUT) ? readdirSync(OUT) : []) if (name !== 'plain-stills' && name !== 'lean-stills') rmSync(join(OUT, name), { recursive: true, force: true });
mkdirSync(join(OUT, 'plain-stills'), { recursive: true });
mkdirSync(join(OUT, 'lean-stills'), { recursive: true });

// The two builds.
const partsFile = join(ROOT, 'parts', 'PARTS.json');
const partsBefore = sha(readFileSync(partsFile));
const plainBuild = node(['tools/build.mjs'], { BUILD_LEAN: '0' });
if (plainBuild.status !== 0) failures.push(`the build with BUILD_LEAN=0 ended ${plainBuild.status}: ${plainBuild.stderr.slice(-300)}`);
cpSync(join(ROOT, 'dist'), join(OUT, 'plain'), { recursive: true });
const programOf = (run) => /^\s*program: .*$/m.exec(run.stdout)?.[0].trim() ?? null;
const plainHost = node(['tools/hostcheck.mjs']);
// The shaders' step alone: its number only.
const shadersBuild = node(['tools/build.mjs'], { BUILD_LEAN: 'shaders' });
if (shadersBuild.status !== 0) failures.push(`the build with BUILD_LEAN=shaders ended ${shadersBuild.status}: ${shadersBuild.stderr.slice(-300)}`);
const shadersHost = node(['tools/hostcheck.mjs']);
const leanBuild = node(['tools/build.mjs']);
if (leanBuild.status !== 0) failures.push(`the product's build ended ${leanBuild.status}: ${leanBuild.stderr.slice(-300)}`);
const leanLine = /^lean: .*$/m.exec(leanBuild.stdout)?.[0] ?? null;
const rowsLine = /^lean: \d+ rows of parts\/PARTS\.json .*$/m.exec(leanBuild.stdout)?.[0] ?? null;
if (!rowsLine) failures.push("the product's build does not say it shipped the rows of parts/PARTS.json lean");
if (!leanLine || leanLine.includes('OFF')) failures.push(`the product's build does not say it made the shaders' text lean (${leanLine})`);
if (!/^lean: OFF/m.test(plainBuild.stdout)) failures.push('the build with BUILD_LEAN=0 does not say the step is off');

// 1. The host check on the lean build.
const host = node(['tools/hostcheck.mjs']);
const program = programOf(host);
if (host.status !== 0) failures.push(`the host check on the lean build ended ${host.status}: ${program ?? host.stdout.slice(-300)}`);
const kbOf = (text) => /program: (\d+) kB/.exec(text ?? '')?.[1] ?? '?';
lines.push(`1. host check on the lean build: exit ${host.status}; ${program}`);
lines.push(`   the three builds of this tree: as written ${kbOf(programOf(plainHost))} kB (exit ${plainHost.status}), the shaders' step alone ${kbOf(programOf(shadersHost))} kB (exit ${shadersHost.status}), both steps ${kbOf(program)} kB (exit ${host.status})`);

// 2. The built text.
const scripts = (folder) => readdirSync(join(folder, 'assets')).filter((name) => name.endsWith('.js')).sort().map((name) => readFileSync(join(folder, 'assets', name), 'utf8'));
const stringsOf = (texts) => {
  const found = new Map();
  const add = (text) => found.set(text, (found.get(text) ?? 0) + 1);
  const walk = (one) => {
    if (!one || typeof one !== 'object') return;
    if (Array.isArray(one)) { for (const each of one) walk(each); return; }
    if (one.type === 'TemplateLiteral') { add(one.quasis.map((quasi) => quasi.value.cooked ?? quasi.value.raw).join('_I_')); walk(one.expressions); return; }
    if (one.type === 'Literal' && typeof one.value === 'string') { add(one.value); return; }
    for (const key of Object.keys(one)) if (key !== 'type') walk(one[key]);
  };
  for (const text of texts) walk(parseAst(text, { lang: 'js' }));
  return found;
};
const built = { plain: scripts(join(OUT, 'plain')), lean: scripts(join(ROOT, 'dist')) };
const addressesOf = (texts) => [...new Set(texts.flatMap((text) => text.match(/https?:\/\/[^\s"'`\\<>)]+/g) ?? []))].sort();
const addresses = { plain: addressesOf(built.plain), lean: addressesOf(built.lean) };
if (JSON.stringify(addresses.plain) !== JSON.stringify(addresses.lean)) failures.push(`the addresses in the built text differ: only as written ${JSON.stringify(addresses.plain.filter((one) => !addresses.lean.includes(one)))}, only lean ${JSON.stringify(addresses.lean.filter((one) => !addresses.plain.includes(one)))}`);
if (!addresses.lean.some((one) => one.startsWith('https://api.weather.gov'))) failures.push('the lean build does not name https://api.weather.gov');
const strings = { plain: stringsOf(built.plain), lean: stringsOf(built.lean) };
const touched = [...strings.plain].filter(([text, count]) => (strings.lean.get(text) ?? 0) < count).map(([text]) => text);
// A file of the build is named by its text's hash, so a file that holds shader text has another name lean: the
// names of the build's own files are not strings of the product's and are counted apart.
const ownNames = new Set(readdirSync(join(OUT, 'plain', 'assets')));
const named = touched.filter((text) => ownNames.has(text.split('/').pop()));
// The second step leaves out what the rows of parts/PARTS.json hold beside their name and state, and every row
// that is not a stand-in whole (the lead's ruling of Dec 7, 2026, 10:43 AM MT): each such string may be missing as
// often as the rows held it, and no oftener.
const partsWhole = JSON.parse(readFileSync(partsFile, 'utf8'));
const left = new Map();
for (const row of partsWhole.parts) for (const [key, value] of Object.entries(row)) if ((!PARTS_SHIPPED.includes(key) || row.state !== PARTS_ROWS_STATE) && typeof value === 'string') left.set(value, (left.get(value) ?? 0) + 1);
if (typeof partsWhole.note === 'string') left.set(partsWhole.note, (left.get(partsWhole.note) ?? 0) + 1);
// The steps of tools/lib/three-unreached.mjs take parts of three's core file out, and the bundler then leaves out
// the declarations behind them (the lead's ruling of Dec 10, 2026, 9:26 AM MT): `unreachedTexts` hands out the
// very text of each, and a string may be missing as often as those texts and the rows hold it, together, and no
// oftener. The words are counted as the bundler writes them: `typeof x === 'undefined'` ships as `typeof x>"u"`,
// and a constant of three that is one string (`const SRGBColorSpace = 'srgb';`) ships as that string where a text
// compares with it, so a text that names the constant holds the string as often as it names it (MEASURED Dec 12,
// 2026: `getStyle`, left out by the methods' step, shipped `e===\`srgb\`` in the build as written).
const threeWords = new Map(); // a constant of three's two files that is one string, to that string
const wordsIn = (code, found) => {
  const add = (text) => found.set(text, (found.get(text) ?? 0) + 1);
  const walk = (one, parent) => {
    if (!one || typeof one !== 'object') return;
    if (Array.isArray(one)) { for (const each of one) walk(each, parent); return; }
    if (one.type === 'Identifier' && threeWords.has(one.name) && !(parent?.type === 'MemberExpression' && parent.property === one && !parent.computed)) { add(threeWords.get(one.name)); return; }
    if (one.type === 'TemplateLiteral') { add(one.quasis.map((quasi) => quasi.value.cooked ?? quasi.value.raw).join('_I_')); walk(one.expressions, one); return; }
    if (one.type === 'Literal' && typeof one.value === 'string') {
      const ofTypeof = one.value === 'undefined' && parent?.type === 'BinaryExpression' && [parent.left, parent.right].some((side) => side.type === 'UnaryExpression' && side.operator === 'typeof');
      add(ofTypeof ? 'u' : one.value);
      return;
    }
    for (const key of Object.keys(one)) if (key !== 'type') walk(one[key], one);
  };
  walk(parseAst(code, { lang: 'js' }), null);
};
const coreText = readFileSync(join(ROOT, 'node_modules', THREE_CORE_FILE), 'utf8');
for (const text of [coreText, readFileSync(join(ROOT, 'node_modules', 'three', 'build', 'three.module.js'), 'utf8')]) for (const [, name, word] of text.matchAll(/^const ([A-Za-z_$][\w$]*) = '([^'\\\n]*)';$/gm)) threeWords.set(name, word);
const unreached = unreachedTexts(coreText);
const heldByThree = new Map();
for (const one of unreached) {
  if (one.reads === 'word') heldByThree.set(one.text, (heldByThree.get(one.text) ?? 0) + 1);
  else wordsIn(one.reads === 'method' ? `class Holder {${one.text}}` : one.text, heldByThree);
}
// The six parts of three's renderer shipped as stubs (tools/lib/three-parts.mjs): the step hands out the very text
// of each cut and of each declaration that leaves behind one (`partsTexts`; those of the core file as they stand
// once the earlier steps' cuts are made, so that no word is held twice). They are held with the others; the lines
// of the preprocessor in the shader texts among them (the environment maps' generator and the shadow pass carry
// shaders of their own) are counted off below.
const threeText = readFileSync(join(ROOT, 'node_modules', 'three', 'build', 'three.module.js'), 'utf8');
const stubs = partsTexts(threeText, dropRaycast(dropToJson(dropAnimationWrites(coreText).text).text).text);
const heldByParts = new Map();
for (const one of stubs) wordsIn(one.text, heldByParts);
// The methods and functions of three that nothing names (tools/lib/three-methods.mjs, the lead's ruling D588 of Dec
// 11, 2026, 7:03 PM MT): the step hands out the very text of each piece that leaves, taken from three's two files as
// the earlier steps hand them on. They are held with the others. This list has no pin: it is read from the tree at
// each build (a seat that names one more method of three ships it again), and its rule has its own test
// (tests/tools-three-methods.test.mjs).
const unnamedCuts = process.env.BUILD_THREE_METHODS === '0' ? [] : unnamedTexts(ROOT, [coreText, threeText], [dropRaycast(dropToJson(dropAnimationWrites(coreText).text).text).text, stubParts(threeText).text]);
const heldByMethods = new Map();
for (const one of unnamedCuts) wordsIn(one.reads === 'method' ? `class Holder {${one.text}}` : one.text, heldByMethods);
const missingTimes = (text) => strings.plain.get(text) - (strings.lean.get(text) ?? 0);
const heldTimes = (text) => (left.get(text) ?? 0) + (heldByThree.get(text) ?? 0) + (heldByParts.get(text) ?? 0) + (heldByMethods.get(text) ?? 0);
const ofLists = touched.filter((text) => heldTimes(text) > 0 && missingTimes(text) <= heldTimes(text));
const ofRows = ofLists.filter((text) => left.has(text));
const ofUnreached = ofLists.filter((text) => !left.has(text) && heldByThree.has(text));
const ofParts = ofLists.filter((text) => heldByParts.has(text));
if (ofParts.length === 0) failures.push(`no string of the ${PARTS.length} parts of three's renderer shipped as stubs is missing from the lean build: the step did nothing`);
// The first step takes the line notes out of the app's strings in quotes that are shader text by where they go
// (tools/lib/lean.mjs, `quotedOf`): such a string may be missing as often as the source writes it, and only where
// its own lean form stands in the lean build as often as the source writes that.
const files = sourceFiles().map((file) => ({ path: relative(ROOT, file).replace(/\\/g, '/'), source: readFileSync(file, 'utf8') }));
const searched = searchedIn(files);
const valueOf = (raw) => parseAst(`(${raw})`, { lang: 'js' }).body[0].expression.expression?.value ?? parseAst(`(${raw})`, { lang: 'js' }).body[0].expression.value;
const quotedAll = files.flatMap((file) => quotedLean(file.source, file.path.endsWith('.tsx') ? 'tsx' : 'ts', searched.words).map((one) => ({ path: file.path, ...one })));
const quoted = new Map(); // a string as it reads to what it reads lean, and how often the source writes that
for (const one of quotedAll) {
  const forms = quoted.get(valueOf(one.raw)) ?? new Map();
  forms.set(valueOf(one.lean), (forms.get(valueOf(one.lean)) ?? 0) + 1);
  quoted.set(valueOf(one.raw), forms);
}
const quotedStands = (text) => {
  const forms = [...(quoted.get(text) ?? [])];
  return forms.length > 0 && missingTimes(text) <= forms.reduce((sum, [, times]) => sum + times, 0) && forms.every(([form, times]) => (strings.lean.get(form) ?? 0) >= times);
};
const ofQuoted = touched.filter((text) => !ofLists.includes(text) && quotedStands(text));
const quotedGone = touched.filter((text) => quoted.has(text) && !quotedStands(text));
if (quotedGone.length > 0) failures.push(`${quotedGone.length} string(s) in quotes whose notes the step takes are missing from the lean build and their own lean form does not stand there, the first: ${JSON.stringify(quotedGone[0].slice(0, 160))}`);
const pinned = { ...Object.fromEntries(['writes', 'toJSON', 'raycast', 'behind', 'written'].map((step) => [step, pinOf(unreached.filter((one) => one.step === step).map((one) => `${one.name}\n${one.text}`))])), quoted: { count: quotedAll.length }, stubs: pinOf(stubs.map((one) => `${one.part}\n${one.name}\n${one.text}`)) };
for (const [name, pin] of Object.entries(pinned)) if (pin.count !== PINS[name].count || pin.hash !== PINS[name].hash) failures.push(`the list "${name}" of what a step takes that is not shader text is ${pin.count} texts${pin.hash ? ` with the hash ${pin.hash}` : ''}; its pin in this file (PINS.${name}) says ${PINS[name].count}${PINS[name].hash ? ` and ${PINS[name].hash}` : ''}: a cut that changes is changed there by name, in the same commit`);
// The third step leaves out the shader texts of three that no material of the app reaches (tools/lib/three-chunks.mjs,
// the lead's ruling of Dec 7, 2026, 11:03 AM MT): each text its list names may be missing, whole, and no other; the
// lines of the preprocessor they hold go with them and are counted off below.
const threeRows = chunkRows(threeText).rows.filter((row) => DROPPED_CHUNKS.includes(row.name));
const threeOut = new Set(threeRows.map((row) => chunkText(threeText, row.holder)));
// In place of a material's own shader that is left out the step leaves one line that three cannot resolve, so a page
// that asked for it would stop by its name: those lines stand in the lean build alone, one for each such shader.
const threeStops = threeRows.filter((row) => row.own).map((row) => `#include <${row.name}${LEFT_OUT}>`);
const stopsWrong = threeStops.filter((text) => strings.lean.get(text) !== 1 || strings.plain.has(text));
if (stopsWrong.length > 0) failures.push(`${stopsWrong.length} of the ${threeStops.length} lines that stop a page by the name of a shader of three left out do not stand once in the lean build alone, the first: ${stopsWrong[0]}`);
const ofThree = touched.filter((text) => threeOut.has(text) && !strings.lean.has(text));
if (ofThree.length !== threeOut.size) failures.push(`${threeOut.size} different shader texts of three are named to be left out and ${ofThree.length} are left out of the lean build`);
// The errors' words are shipped as codes (tools/lib/error-words.mjs; the lead's order of Dec 11, 2026, 5:35 PM MT,
// D538 (3), row E): the one text of each `new Error(` of src/ may be missing as often as what the step ships for it
// (its code, then its values) stands in the lean build, and no oftener. Two things the bundler does are counted as
// it does them (MEASURED Dec 12, 2026): a place of src/ the product does not hold ships neither its words nor its
// code (`src/motion/clock.ts:50`), so a code may stand less often than the source writes it, never less often than
// the words are missing; and a value that is a constant is written into the text (`holds ${SHADE_BLOCKS_MOST} at
// most` ships as `holds 16 at most`), in the words and behind the code alike, so a text of the build is an error's
// where each of its values is either left a value or one short written word.
const textAsBuilt = (raw) => {
  let node = parseAst(`(${raw})`, { lang: 'ts' }).body[0].expression;
  while (node.type === 'ParenthesizedExpression') node = node.expression;
  return node.type === 'TemplateLiteral' ? node.quasis.map((quasi) => quasi.value.cooked ?? quasi.value.raw).join('_I_') : node.value;
};
const errorsHeld = new Map(); // the words as the built text reads them, to what stands for them lean and how often
for (const row of errorRows(files)) {
  const forms = errorsHeld.get(textAsBuilt(row.words)) ?? new Map();
  forms.set(textAsBuilt(shippedFor(row)), (forms.get(textAsBuilt(shippedFor(row))) ?? 0) + 1);
  errorsHeld.set(textAsBuilt(row.words), forms);
}
const FOLDED_MOST = 24; // the longest written word a value may be folded to
const asBuiltIs = (written) => new RegExp(`^${written.split('_I_').map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join(`(?:_I_|[^_]{1,${FOLDED_MOST}}?)`)}$`, 's');
const errorKeys = [...errorsHeld.keys()].map((key) => ({ key, is: key.includes('_I_') ? asBuiltIs(key) : null }));
const errorsOf = (text) => errorKeys.filter((one) => one.key === text || (one.is !== null && one.is.test(text))).map((one) => one.key);
const leanTexts = [...strings.lean];
const standsTimes = (form) => {
  if (!form.includes('_I_')) return strings.lean.get(form) ?? 0;
  const is = asBuiltIs(form);
  const code = form.split(' ')[0];
  return leanTexts.reduce((sum, [text, times]) => sum + (text.startsWith(code) && is.test(text) ? times : 0), 0);
};
const errorForms = (text) => errorsOf(text).flatMap((key) => [...errorsHeld.get(key)]);
const errorStands = (text) => {
  const forms = errorForms(text);
  return forms.length > 0 && missingTimes(text) <= forms.reduce((sum, [form, times]) => sum + Math.min(times, standsTimes(form)), 0);
};
const ofErrors = touched.filter((text) => !ofLists.includes(text) && !ofQuoted.includes(text) && errorStands(text));
const errorsGone = touched.filter((text) => errorsOf(text).length > 0 && !ofLists.includes(text) && !errorStands(text));
if (errorsGone.length > 0) failures.push(`${errorsGone.length} text(s) of an error are missing from the lean build and their code does not stand there as often, the first: ${JSON.stringify(errorsGone[0].slice(0, 160))}`);
if (errorsHeld.size > 0 && ofErrors.length === 0) failures.push(`no text of the ${errorsHeld.size} errors of src/ is missing from the lean build: the step that ships their codes did nothing`);
const notShader = touched.filter((text) => shaderKind(text) === null && !named.includes(text) && !ofLists.includes(text) && !ofQuoted.includes(text) && !ofThree.includes(text) && !ofErrors.includes(text));
if (notShader.length > 0) failures.push(`${notShader.length} string(s) of the build that are not shader text were touched and are on no step's list as often as they are missing, the first (missing ${missingTimes(notShader[0])}, held by the lists ${heldTimes(notShader[0])}): ${JSON.stringify(notShader[0].slice(0, 160))}`);
if (touched.length === 0) failures.push('no string of the build was touched: the step did nothing');
const DIRECTIVE = /#(?:define|undef|ifdef|ifndef|if|elif|else|endif|include|extension|version|pragma|error|line)\b/g;
const directivesOf = (found) => {
  let all = 0, joined = 0;
  for (const [text, count] of found) {
    for (const hit of text.matchAll(DIRECTIVE)) {
      all += count;
      // What stands before it on its line: nothing but spaces, or the string's start, or a `${...}`.
      const before = text.slice(text.lastIndexOf('\n', hit.index) + 1, hit.index);
      if (before.trim() !== '' && !/_I_\s*$/.test(before)) joined += count;
    }
  }
  return { all, joined };
};
const directives = { plain: directivesOf(strings.plain), lean: directivesOf(strings.lean), ofThree: directivesOf(new Map(ofThree.map((text) => [text, strings.plain.get(text)]))), ofParts: directivesOf(new Map(ofParts.map((text) => [text, missingTimes(text)]))) };
if (directives.plain.all - directives.ofThree.all - directives.ofParts.all !== directives.lean.all - threeStops.length) failures.push(`the lines of the preprocessor are ${directives.plain.all} in the text as written, ${directives.ofThree.all} of them in three's texts left out and ${directives.ofParts.all} in the texts that left with the stubs, and ${directives.lean.all} in the lean text, ${threeStops.length} of them the lines that stop a page by a left out shader's name`);
if (directives.lean.joined > directives.plain.joined) failures.push(`${directives.lean.joined} line(s) of the preprocessor do not begin their line in the lean text, ${directives.plain.joined} in the text as written`);
const bytes = (texts) => texts.reduce((sum, text) => sum + Buffer.byteLength(text), 0);
lines.push(`2. built text: ${addresses.lean.length} addresses, the same in both; ${ofErrors.length} texts of errors shipped as their codes; ${touched.length - named.length - ofLists.length - ofQuoted.filter((text) => shaderKind(text) === null).length - ofThree.length - ofErrors.filter((text) => shaderKind(text) === null).length} strings touched, each shader text, ${ofThree.length} different shader texts of three left out whole (the ${DROPPED_CHUNKS.length} rows the step's list names), ${ofRows.length} strings left out that the rows of parts/PARTS.json hold beside their name and state, ${ofUnreached.length} that the ${unreached.length} texts taken out of three's core file hold (${Object.entries(pinned).filter(([name]) => name !== 'quoted' && name !== 'stubs').map(([name, pin]) => `${name} ${pin.count} ${pin.hash}`).join(', ')}), ${ofParts.length} that the ${stubs.length} texts that left with the ${PARTS.length} parts of three's renderer shipped as stubs hold (stubs ${pinned.stubs.count} ${pinned.stubs.hash}), none missing oftener than held, and ${ofQuoted.length} of the ${quotedAll.length} strings in quotes made lean (pinned by their count) missing as written, each with its lean form standing (and ${named.length} names of the build's own files, named by their text's hash); ${directives.lean.all - threeStops.length} lines of the preprocessor in both beside the ${directives.ofThree.all} in three's texts left out, the ${directives.ofParts.all} that left with the stubs and the ${threeStops.length} lines that stop a page by a left out shader's name, ${directives.lean.joined} not at their line's start lean and ${directives.plain.joined} as written; the scripts ${(bytes(built.plain) / 1024).toFixed(0)} kB as written, ${(bytes(built.lean) / 1024).toFixed(0)} kB lean`);

// 3. The stills and the shader texts handed to the graphics card, from both builds.
const shoot = (folder, dist) => {
  const run = node(['tests/build-lean.mjs', `--shots=${folder}`], dist ? { WEATHER_DIST: dist } : {});
  if (run.status !== 0 || !existsSync(join(folder, 'shots.json'))) { failures.push(`the stills of ${relative(ROOT, folder)} ended ${run.status}: ${(run.stderr || run.stdout).slice(-400)}`); return null; }
  return JSON.parse(readFileSync(join(folder, 'shots.json'), 'utf8')).shots;
};
const textOnly = process.argv.includes('--text-only');
const plainShots = textOnly ? null : shoot(...STILLS_OF.plain);
const leanShots = textOnly ? null : shoot(STILLS_OF.lean[0], null);
const reused = [plainShots, leanShots].reduce((sum, all) => sum + (all ?? []).filter((one) => one.reused).length, 0);
if (textOnly) lines.push('3. NOT RUN (--text-only): the stills and the shader texts handed to the graphics card');
// Made lean the same way, and then with every space and tab out: the second step of the shaders' text (the spaces
// beside marks, the lead's ruling of Dec 6, 2026, 10:37 PM MT) leaves the spaces next to a `${...}` standing, so a
// text put together at run time holds spaces that the same text made lean whole does not. What is held equal is
// every other character, in order; that no two marks are joined by a space that went is tests/tools-lean.test.mjs.
// (The product's own options since the ruling of Dec 10, 2026: a number's zeros and the line end after `;`, `{` and
// `}` go too, from the text of both builds alike.)
// (The names written in shader text alone are shipped as two letters since Dec 11, 2026, D538 (3), row F,
// tools/lib/shader-names.mjs: the texts of both builds are put in that spelling here, the same names for both.)
const NAMES = treeNames(ROOT, files).names;
const made = (text) => leanPieces([renameWords(text, NAMES)], [], PRODUCT_TEXT)[0].replace(/[ \t]/g, '');
const stills = [];
if (plainShots && leanShots) {
  for (const [name] of STILLS) {
    const a = plainShots.find((one) => one.name === name);
    const b = leanShots.find((one) => one.name === name);
    for (const [which, one] of [['as written', a], ['lean', b]]) {
      if (one.errors.length > 0) failures.push(`${name}, ${which}: the page logged ${one.errors.length} error(s), the first ${one.errors[0]}`);
      if (one.outside.length > 0) failures.push(`${name}, ${which}: the page called outside its own files (${one.outside[0]})`);
      if (one.texts.length === 0) failures.push(`${name}, ${which}: no shader text was handed to the graphics card`);
    }
    if (a.still !== b.still) failures.push(`${name}: the still differs (${a.still.slice(0, 16)} as written, ${b.still.slice(0, 16)} lean)`);
    const at = [...new Set(a.texts.map(made))].sort();
    const bt = [...new Set(b.texts.map(made))].sort();
    const only = { plain: at.filter((text) => !bt.includes(text)).length, lean: bt.filter((text) => !at.includes(text)).length };
    if (only.plain > 0 || only.lean > 0) failures.push(`${name}: the shader texts handed to the graphics card differ once made lean the same way (${only.plain} only as written, ${only.lean} only lean, of ${at.length} and ${bt.length})`);
    const size = (texts) => texts.reduce((sum, text) => sum + text.length, 0);
    stills.push({ name, address: b.address, still: b.still, same: a.still === b.still, texts: { plain: a.texts.length, lean: b.texts.length, different: at.length, charsPlain: size(a.texts), charsLean: size(b.texts) } });
  }
  lines.push(`3. stills at frame ${FRAME} on Desktop: ${stills.map((one) => `${one.name} ${one.same ? 'the same bytes' : 'DIFFERS'} (${one.still.slice(0, 12)}; ${one.texts.lean} shader texts, ${one.texts.different} different ones the same from both, ${(one.texts.charsPlain / 1024).toFixed(0)} kB as written and ${(one.texts.charsLean / 1024).toFixed(0)} kB lean)`).join('; ')}; ${reused} of the ${2 * STILLS.length} stills reused from runs before`);
}

// 4. The strict check on the lean text of every file.
const strict = { files: 0, fails: [0, 0], warns: [0, 0], shaders: [0, 0], textures: [0, 0] };
for (const file of files) {
  const out = leanSource(file.source, file.path.endsWith('.tsx') ? 'tsx' : 'ts', searched.words, PRODUCT_TEXT);
  const a = scanSource(file.path, file.source);
  const b = scanSource(file.path, out ? out.code : file.source);
  if (out) strict.files += 1;
  [a, b].forEach((found, i) => {
    strict.fails[i] += found.fails.length;
    strict.warns[i] += found.warns.length;
    strict.shaders[i] += found.shaders.length;
    strict.textures[i] += found.shaders.reduce((sum, shader) => sum + shader.textures, 0);
  });
  const key = (found) => JSON.stringify([found.fails.length, found.warns.length, found.shaders.map((shader) => [shader.textures, shader.interpolations])]);
  if (key(a) !== key(b)) failures.push(`strict reads ${file.path} differently lean: ${key(a)} as written, ${key(b)} lean`);
}
lines.push(`4. strict: ${strict.fails[1]} fail, ${strict.warns[1]} warn in ${strict.shaders[1]} fragment shader texts reading ${strict.textures[1]} textures on the lean text; ${strict.fails[0]}, ${strict.warns[0]}, ${strict.shaders[0]}, ${strict.textures[0]} on the source; ${strict.files} files made lean, ${searched.words.length} searched words kept whole, ${searched.patterns.length} patterns, ${searched.unread.length} unread`);

// 5. The rows of parts/PARTS.json in the lean build, and the file in the repo.
{
  const standIns = partsWhole.parts.filter((row) => row.state === PARTS_ROWS_STATE);
  const missing = standIns.filter((row) => PARTS_SHIPPED.some((key) => !strings.lean.has(row[key])));
  const said = Number(/^lean: (\d+) rows/.exec(rowsLine ?? '')?.[1]);
  if (said !== standIns.length) failures.push(`the build says it shipped ${said} rows of parts/PARTS.json; the stand-ins are ${standIns.length} of ${partsWhole.parts.length}`);
  const shippedWords = partsWhole.parts.filter((row) => strings.lean.has(row.says) || strings.lean.has(row.sha256));
  const wordsPlain = partsWhole.parts.filter((row) => strings.plain.has(row.says)).length;
  if (missing.length > 0) failures.push(`${missing.length} stand-in row(s) of parts/PARTS.json lack their name or state in the lean build, the first ${missing[0].name}`);
  if (shippedWords.length > 0) failures.push(`${shippedWords.length} row(s) of parts/PARTS.json have their words or stamp in the lean build, the first ${shippedWords[0].name}`);
  const partsAfter = sha(readFileSync(partsFile));
  if (partsAfter !== partsBefore) failures.push('parts/PARTS.json in the repo was changed by the builds');
  lines.push(`5. rows: ${partsWhole.parts.length} rows of parts/PARTS.json, the ${standIns.length} stand-ins alone shipped, each name and state in the lean build, ${shippedWords.length} with their words or stamp in it (${wordsPlain} in the build as written); the file in the repo the same bytes after the builds (${partsAfter.slice(0, 12)}); ${rowsLine ?? 'no line of the build'}`);
}

// 6. The library's notice beside the program, in both builds.
{
  const heads = [];
  for (const [name, folder, changed, texts] of [['as written', join(OUT, 'plain'), false, built.plain], ['lean', join(ROOT, 'dist'), true, built.lean]]) {
    for (const problem of astroNoticeProblems(ROOT, folder)) failures.push(`the build ${name}: ${problem}`);
    const file = join(folder, ASTRO_NOTICE_FILE);
    const head = existsSync(file) ? readFileSync(file, 'utf8').split('\n')[0] : '';
    heads.push(head);
    if (/a changed copy/.test(head) !== changed) failures.push(`the build ${name}: the notice's first line ${changed ? 'does not say' : 'says'} the copy is changed: "${head}"`);
    if (texts.some((text) => text.includes('Permission is hereby granted'))) failures.push(`the build ${name}: a script holds the notice's words; the notice ships as a text file, outside the program`);
  }
  const held = existsSync(join(ROOT, 'dist', ASTRO_NOTICE_FILE)) ? statSync(join(ROOT, 'dist', ASTRO_NOTICE_FILE)).size : 0;
  lines.push(`6. notice: ${ASTRO_NOTICE_FILE} in both builds, the library's head comment letter for letter, ${held} B in the lean build, in no script; its first line there: "${heads[1]}"`);
}

// 7. The last pass's mark for a not-a-number, as tests/no-magenta.mjs looks for it, in the strings of both builds.
{
  const mark = { plain: nanMarkIn([...strings.plain.keys()]), lean: nanMarkIn([...strings.lean.keys()]) };
  for (const [name, one] of [['as written', mark.plain], ['lean', mark.lean]]) {
    if (one.marks < 1) failures.push(`the build ${name}: the last pass's mark for a not-a-number is in no string of it as tests/no-magenta.mjs looks for it (tools/lib/nan-mark.mjs, NAN_MARK_SOURCE): that test would find no mark and prove nothing`);
    if (one.firsts < 1) failures.push(`the build ${name}: the last pass's first line is in no string of it as tests/no-magenta.mjs looks for it (tools/lib/nan-mark.mjs, NAN_FIRST_SOURCE): that test could not put its own not-a-number in`);
  }
  lines.push(`7. the not-a-number mark: in ${mark.lean.marks} string(s) of the lean build, its pass's first line in ${mark.lean.firsts} (as written: ${mark.plain.marks} and ${mark.plain.firsts}); as it reads lean: "${mark.lean.reads}"; as written: "${mark.plain.reads}"`);
}

writeFileSync(join(OUT, 'record.json'), JSON.stringify({ leanLine, rowsLine, program, sizes: { plain: programOf(plainHost), shaders: programOf(shadersHost), both: program }, hostExit: host.status, addresses: addresses.lean, touched: touched.length, ofThree: ofThree.length, ofParts: ofParts.length, threeStops: threeStops.length, directives, stills, strict, searched, failures }, null, 1));
if (leanLine) console.log(leanLine);
for (const line of lines) console.log(line);
if (failures.length > 0) {
  console.error(`build-lean: ${failures.length} failure(s):`);
  for (const line of failures) console.error(`- ${line}`);
  process.exit(1);
}
console.log(textOnly ? 'build-lean: 1, 2, 4, 5, 6 and 7 hold; the pictures were not compared' : `build-lean: the lean build draws the same; ${reused} of the ${2 * STILLS.length} stills were reused from runs before, each by its build's hash`);
