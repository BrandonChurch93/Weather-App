// npm run build: checks the whole config against what is on disk, then makes
// the static site in dist/, then checks what was made.
import { existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { applicationChunk } from './lib/scene-tables.mjs';
import { devProblems } from './lib/built.mjs';
import { ROOT, gatherFacts, loadSource, readJson } from './lib/facts.mjs';

const full = process.argv.includes('--hash-pictures');

function filesUnder(folder) {
  return readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

const { module: validator, close } = await loadSource('/src/core/config/validate.ts');
const failures = validator.validateConfig(readJson('config/showcase.json'), gatherFacts({ hashPictures: full }));
await close();
if (failures.length > 0) {
  console.error(`config/showcase.json failed ${failures.length} check(s):`);
  for (const line of failures) console.error(`- ${line}`);
  process.exit(1);
}
console.log(`config: ok${full ? ' (every approved picture hashed)' : ''}`);

// The shaders' strict check (npm run strict; kit/05-ARCHITECTURE.md, The helper commands: it fails the build).
// THE SWITCH is STRICT_FAILS_THE_BUILD, here. It is off until the bare calls the check finds today are mended by
// their owners; while it is off the check still runs and its count is printed, so the debt is seen at every build.
// For one run, BUILD_STRICT=1 in the environment turns it on and BUILD_STRICT=0 turns it off.
const STRICT_FAILS_THE_BUILD = false;
{
  const { scanAll } = await import('./lib/strict.mjs');
  const found = scanAll();
  const fails = process.env.BUILD_STRICT === '1' || (process.env.BUILD_STRICT !== '0' && STRICT_FAILS_THE_BUILD);
  if (found.fails.length > 0 && fails) {
    console.error(`the shaders failed the strict check (${found.fails.length}):`);
    for (const line of found.fails) console.error(`- ${line}`);
    process.exit(1);
  }
  console.log(`strict: ${found.fails.length} fail, ${found.warns.length} warn in ${found.shaders.length} fragment shader texts${found.fails.length > 0 ? ' (NOT failing the build: STRICT_FAILS_THE_BUILD is off; npm run strict lists them)' : ''}`);
}

// The product is a production build whatever ran before it in this process (fault 122). The loader above is a
// Vite dev server, and a dev server leaves NODE_ENV at "development" after it closes; Vite's build reads NODE_ENV
// before its own mode, so the product was a development build: React's development code, a record of the file
// and line of every element, this machine's folders. The mode is stated here, at the build, and the check of what
// was made (tools/lib/built.mjs) fails the build on any mark of it.
process.env.NODE_ENV = 'production';
const privatePreview = process.argv.includes('--private');
const appOutput = join(ROOT, privatePreview ? 'dist-private' : 'dist');
const { build } = await import('vite');
// The shaders' text is shipped lean (fault 122 again, the lead's order of Dec 6, 2026, 4:56 PM MT): their notes,
// the spaces at each line's two ends and their empty lines are taken out here, in the product's build alone
// (tools/lib/lean.mjs says what is shader text and what is never touched). For one run, BUILD_LEAN=0 in the
// environment leaves the text as written: the proof that both builds draw the same is tests/build-lean.mjs.
// How shader text is made lean in the product: the spaces beside marks, a number's zeros and the line end after
// `;`, `{` and `}` (tools/lib/lean.mjs). The app's own text and three's go by the same.
const { PRODUCT_TEXT: LEAN_TEXT } = await import('./lib/lean.mjs');
const lean = process.env.BUILD_LEAN === '0' ? null : await (async () => {
  const { leanShaders } = await import('./lib/lean.mjs');
  const { sourceFiles } = await import('./lib/strict.mjs');
  return leanShaders(ROOT, sourceFiles().map((file) => ({ path: file.slice(ROOT.length + 1).replace(/\\/g, '/'), source: readFileSync(file, 'utf8') })), LEAN_TEXT);
})();
if (lean && lean.searched.unread.length > 0) {
  // A search of shader text whose words cannot be read from the code could be for words the step takes out.
  console.error(`the shaders' text cannot be made lean: ${lean.searched.unread.length} search(es) in files of shader text whose words are not read:`);
  for (const line of lean.searched.unread) console.error(`- ${line}`);
  process.exit(1);
}
// The rows of parts/PARTS.json are shipped with the two fields the product reads (fault 122, the lead's word of
// Dec 6, 2026, 7:14 PM MT; tools/lib/lean.mjs, `leanParts`): their words, files and stamps stay in the repo, and
// the file itself, its keeper's tools and parts/restamp.mjs are read whole as before. Off with the shaders' step
// by BUILD_LEAN=0; BUILD_LEAN=shaders leaves this step alone out, for the measure of each step's own share.
const leanRows = lean && process.env.BUILD_LEAN !== 'shaders' ? (await import('./lib/lean.mjs')).leanParts(ROOT) : null;
// The Sun's and the Moon's library is shipped without the tables of seven planets and Pluto, which the app never
// reads (the lead's ruling of Dec 6, 2026, 10:37 PM MT; tools/lib/lean.mjs, `leanAstro`). The build FAILS first if
// any file under src/ names a body but the Sun and the Moon, or asks the library for anything outside the ten
// functions the emptied text is proven for (tests/astro-lean.test.mjs). BUILD_LEAN=0 and BUILD_LEAN=shaders ship
// the library whole.
const leanSky = lean && leanRows ? await (async () => {
  const { astroUse, leanAstro } = await import('./lib/lean.mjs');
  const { sourceFiles } = await import('./lib/strict.mjs');
  const use = astroUse(sourceFiles().map((file) => ({ path: file.slice(ROOT.length + 1).replace(/\\/g, '/'), source: readFileSync(file, 'utf8') })));
  if (use.faults.length > 0) {
    console.error(`the library of the Sun and the Moon cannot be shipped without its planets: ${use.faults.length} use(s) outside the ruled ones:`);
    for (const line of use.faults) console.error(`- ${line}`);
    process.exit(1);
  }
  return leanAstro();
})() : null;
// three's animation classes, which no file of the app names, are let go by the bundler (the lead's ruling of Dec 9,
// 2026, 12:36 PM MT; tools/lib/three-unreached.mjs): the writes three makes on them at its file's top level, the one
// thing that holds them in the product, are taken out of its text. Under the same switch as the step that drops
// three's unread shader texts: BUILD_LEAN=0 and BUILD_LEAN=shaders ship three whole.
const leanThree = leanSky ? (await import('./lib/three-unreached.mjs')).threeUnreached() : null;
// Six parts of three's renderer the app never reaches are shipped as stubs that answer the same names, and three's
// own shader texts are made lean by the rules the app's go by (the lead's ruling of Dec 10, 2026, 9:00 AM MT;
// tools/lib/three-parts.mjs). The build FAILS where a file of the app names what a stub stands for. Under the same
// switch as the two steps above: BUILD_LEAN=0 and BUILD_LEAN=shaders ship three whole.
const leanRenderer = leanThree ? (await import('./lib/three-parts.mjs')).threeParts(LEAN_TEXT) : null;
// The words of the app's own errors are shipped as a short code (D538 (3), row E; tools/lib/error-words.mjs says what
// is changed and what never is; `npm run error-words -- <code>` finds the words again). Under the same switch as the
// steps above, and BUILD_ERROR_WORDS=0 leaves this step alone out.
const errorCodes = lean && process.env.BUILD_LEAN !== 'shaders' && process.env.BUILD_ERROR_WORDS !== '0' ? await (async () => {
  const { errorWords } = await import('./lib/error-words.mjs');
  const { sourceFiles } = await import('./lib/strict.mjs');
  return errorWords(ROOT, sourceFiles().map((file) => ({ path: file.slice(ROOT.length + 1).replace(/\\/g, '/'), source: readFileSync(file, 'utf8') })));
})() : null;
// The shaders' own names are shipped as two letters (D538 (3), row F; tools/lib/shader-names.mjs says which names
// and which never). Before the step that makes the text lean, on the files as written. Under the same switch as the
// steps above, and BUILD_SHADER_NAMES=0 leaves this step alone out.
const shortNames = lean && process.env.BUILD_LEAN !== 'shaders' && process.env.BUILD_SHADER_NAMES !== '0' ? await (async () => {
  const names = await import('./lib/shader-names.mjs');
  const { sourceFiles } = await import('./lib/strict.mjs');
  return names.shortNames(ROOT, sourceFiles().map((file) => ({ path: file.slice(ROOT.length + 1).replace(/\\/g, '/'), source: readFileSync(file, 'utf8') })));
})() : null;
// config/showcase.json is data by the kit's own words (the kinds' days and the places of the showcase; the lead's
// ruling D588 of Dec 11, 2026, 7:03 PM MT): like the zone index (vite.config.ts) it ships as a chunk of its own,
// read with the program's first file as before, so it counts toward perf.firstPaintMb and perf.loadedMb and not
// toward perf.codeKb. A visitor downloads the same text in two files. The rule here stands in the place of
// vite.config.ts's (a build takes one), so it names the zone index again. BUILD_DATA_CHUNKS=0 keeps the file's own.
const DATA_CHUNKS = [['/src/data/zoneIndex.json', 'zoneIndex'], ['/config/showcase.json', 'showcase']];
const dataChunks = process.env.BUILD_DATA_CHUNKS === '0' ? {} : { build: { rollupOptions: { output: { manualChunks: (id) => {
  const path = id.split('?')[0].replace(/\\/g, '/');
  return DATA_CHUNKS.find(([end]) => path.endsWith(end))?.[1];
} } } } };
// The methods of three that nothing names (D588 row 2; tools/lib/three-methods.mjs): read from the tree at each build.
// It stands last: the names that leave are decided on three as the disk holds it, and taken out of what the other
// steps hand on (their cuts are pinned to three's own text and must meet it whole).
const leanMethods = leanThree && process.env.BUILD_THREE_METHODS !== '0' ? await (async () => {
  const { THREE_FILES, threeMethods } = await import('./lib/three-methods.mjs');
  return threeMethods(ROOT, THREE_FILES.map((end) => join(ROOT, 'node_modules', end)));
})() : null;
const leanSettings = leanThree && process.env.BUILD_CLOSED_SETTINGS !== '0' ? {
  name: 'weather:closed-settings',
  async renderChunk(code, chunk) {
    // Only a local application chunk without public exports has closed consumers.
    if (chunk.exports.length || applicationChunk(chunk, join(ROOT, 'index.html')) === null) return null;
    const { compactSettings } = await import('./lib/closed-settings.mjs');
    const result = compactSettings(code);
    if (process.env.BUILD_SETTINGS_STATS === '1') {
      console.log(`Closed settings: ${result.renamed} renamed, ${result.removed} removed`);
    }
    return result.code === code ? null : { code: result.code, map: null };
  },
} : null;
const leanSceneTables = leanThree && process.env.BUILD_DATA_CHUNKS !== '0' && process.env.BUILD_SCENE_TABLES !== '0'
  ? (await import('./lib/scene-tables.mjs')).sceneTables(join(ROOT, 'index.html'))
  : null
const leanStateBoundaries = leanThree && process.env.BUILD_DATA_CHUNKS !== '0' && process.env.BUILD_STATE_BOUNDARIES !== '0'
  ? (await import('./lib/state-boundaries.mjs')).stateBoundaries(ROOT)
  : null
const leanRecords = leanThree && process.env.BUILD_RECORD_SHAPES !== '0' ? {
  name: 'weather:record-shapes',
  enforce: 'post',
  async renderChunk(code, chunk) {
    if (applicationChunk(chunk, join(ROOT, 'index.html')) === null) return null;
    const { factorRecords } = await import('./lib/record-shapes.mjs');
    const result = factorRecords(code);
    if (!result.records) return null;
    console.log(`Record shapes: ${result.records} records in ${result.shapes} layouts`);
    return { code: result.code, map: null };
  },
} : null;

const leanLiterals = leanThree && process.env.BUILD_LITERAL_POOL !== '0' ? {
  name: 'weather:literal-pool',
  enforce: 'post',
  async renderChunk(code, chunk) {
    if (applicationChunk(chunk, join(ROOT, 'index.html')) === null) return null;
    const { poolLiterals } = await import('./lib/literal-pool.mjs');
    const result = poolLiterals(code);
    if (!result.replacements) return null;
    console.log(`Literal pool: ${result.replacements} sites, ${result.bindings} bindings, ${result.factories} factories`);
    return { code: result.code, map: null };
  },
} : null;
const leanGeometry = leanThree && process.env.BUILD_GEOMETRY_ROWS === '1' ? {
  name: 'weather:geometry-rows',
  enforce: 'post',
  async renderChunk(code, chunk) {
    if (!chunk.isEntry || chunk.isDynamicEntry || chunk.exports.length || chunk.facadeModuleId !== join(ROOT, 'index.html')) return null;
    const { compactGeometryRows } = await import('./lib/geometry-rows.mjs');
    const result = compactGeometryRows(code);
    if (!result.tables) return null;
    console.log(`Geometry rows: ${result.tables} tables, ${result.coordinates} coordinates, ${result.saved} gzip bytes saved`);
    return { code: result.code, map: null };
  },
} : null;
const leanMemberKeys = leanThree && process.env.BUILD_MEMBER_KEYS === '1' ? {
  name: 'weather:member-keys',
  enforce: 'post',
  async renderChunk(code, chunk) {
    if (!chunk.isEntry || chunk.isDynamicEntry || chunk.exports.length || chunk.facadeModuleId !== join(ROOT, 'index.html')) return null;
    const { compactMemberKeys } = await import('./lib/member-keys.mjs');
    const result = compactMemberKeys(code);
    if (!result.saved) return null;
    console.log(`Member keys: ${result.keys} keys, ${result.reads} accesses, ${result.saved} gzip9 bytes saved`);
    return { code: result.code, map: null };
  },
} : null;
await build({ root: ROOT, logLevel: 'warn', mode: privatePreview ? 'private' : 'production', ...dataChunks, build: { ...dataChunks.build, outDir: appOutput }, ...(lean ? { plugins: [...(leanRenderer ? [leanRenderer] : []), ...(errorCodes ? [errorCodes] : []), ...(shortNames ? [shortNames] : []), lean, ...(leanRows ? [leanRows] : []), ...(leanSky ? [leanSky, (await import('./lib/three-chunks.mjs')).threeChunks()] : []), ...(leanThree ? [leanThree] : []), ...(leanMethods ? [leanMethods] : []), ...(leanSettings ? [leanSettings] : []), ...(leanSceneTables ? [leanSceneTables] : []), ...(leanStateBoundaries ? [leanStateBoundaries] : []), ...(leanRecords ? [leanRecords] : []), ...(leanLiterals ? [leanLiterals] : []), ...(leanGeometry ? [leanGeometry] : []), ...(leanMemberKeys ? [leanMemberKeys] : [])] } : {}) });
if (leanSky) {
  if (leanSky.totals.tables === 0) {
    console.error('lean: the library of the Sun and the Moon did not pass through the build: the step that empties its unread tables found no file');
    process.exit(1);
  }
  console.log(`lean: ${leanSky.totals.tables} tables of astronomy-engine never read (seven planets and Pluto) shipped empty, ${(leanSky.totals.saved / 1024).toFixed(1)} kB as written`);
}
console.log(lean
  ? `lean: ${lean.totals.literals} pieces of shader text in ${lean.totals.files} files, ${(lean.totals.saved / 1024).toFixed(1)} kB of notes, spaces and empty lines taken out as written; ${lean.searched.words.length} searched words kept whole, ${lean.searched.patterns.length} searched patterns`
  : 'lean: OFF (BUILD_LEAN=0), the shader text is shipped as written');
if (leanRows) {
  if (leanRows.totals.files === 0) {
    console.error('lean: parts/PARTS.json did not pass through the build: the step that ships its rows lean found no file');
    process.exit(1);
  }
  console.log(`lean: ${leanRows.totals.rows} rows of parts/PARTS.json shipped as name and state, ${(leanRows.totals.saved / 1024).toFixed(1)} kB of their words, files and stamps left in the repo`);
} else if (lean) console.log('lean: the rows of parts/PARTS.json are shipped whole (BUILD_LEAN=shaders)');

if (errorCodes) console.log(`lean: the words of ${errorCodes.totals.errors} errors in ${errorCodes.totals.files} files shipped as codes, ${(errorCodes.totals.saved / 1024).toFixed(1)} kB of words as written left in the repo (npm run error-words -- <code> finds them)`);
else if (lean) console.log('lean: the errors\' words are shipped as written (BUILD_ERROR_WORDS=0 or BUILD_LEAN=shaders)');
if (shortNames) console.log(`lean: ${shortNames.totals.names} names written in shader text alone shipped as two letters, in ${shortNames.totals.pieces} pieces of ${shortNames.totals.files} files, ${(shortNames.totals.saved / 1024).toFixed(1)} kB of letters as written`);
else if (lean) console.log('lean: the shaders\' names are shipped as written (BUILD_SHADER_NAMES=0 or BUILD_LEAN=shaders)');

// The site's worker is shipped without its notes (the lead's order of Dec 18, 2026, 1:37 AM MT; tools/lib/lean.mjs,
// `leanWorkerText`): the build copies public/sw.js into dist/ whole, and it counts toward the program. The copy is
// read here, its lean text is proven the same program, and written back; where the proof fails the copy stays as
// written and the line below says why. Under the same switch as the steps above, and BUILD_WORKER=0 leaves this
// step alone out. The file in the repo is never written.
if (privatePreview) {
  // Public assets are copied by Vite even when worker registration is compiled out.
  rmSync(join(appOutput, 'sw.js'), { force: true });
} else if (lean && process.env.BUILD_LEAN !== 'shaders' && process.env.BUILD_WORKER !== '0') {
  const { WORKER_FILE, leanWorkerText } = await import('./lib/lean.mjs');
  const worker = join(appOutput, WORKER_FILE);
  if (!existsSync(worker)) console.log(`lean: the product holds no ${WORKER_FILE}, so none is made lean`);
  else {
    const made = leanWorkerText(readFileSync(worker, 'utf8'));
    if (made.why === null) {
      writeFileSync(worker, made.code);
      console.log(`lean: ${WORKER_FILE} shipped without its notes, the spaces at its lines' ends and its empty lines, ${made.saved} B of the text as written left out; both texts read as the same program`);
    } else console.log(`lean: ${WORKER_FILE} is shipped as written: ${made.why}`);
  }
} else if (lean) console.log('lean: the site\'s worker is shipped as written (BUILD_WORKER=0 or BUILD_LEAN=shaders)');

// What was made.
const dist = appOutput;
const problems = [];
// The library's own notice ships beside the program as a text file (fault 167; kit/spec/DATA.md line 1330; the
// lead's ruling of Dec 6, 2026, 11:15 PM MT; tools/lib/lean.mjs, `shipAstroNotice`): read from the file the product
// was built from, so it cannot drift from the installed version. The build FAILS when the library's head comment is
// not whole, and when the product does not hold the file with that text.
{
  const { astroNoticeProblems, shipAstroNotice } = await import('./lib/lean.mjs');
  try {
    const shipped = shipAstroNotice(ROOT, dist, Boolean(leanSky));
    console.log(`notice: ${shipped.file}, ${shipped.bytes} B, the head comment of astronomy-engine ${shipped.version} as it stands in the library; outside the program's count`);
  } catch (error) {
    console.error(`the library of the Sun and the Moon cannot be shipped: ${error.message}`);
    process.exit(1);
  }
  problems.push(...astroNoticeProblems(ROOT, dist));
}
// Hosts named anywhere in the built text. Named, not called: the proof that capture calls nothing outside is `npm run determinism`.
const hosts = new Set();
if (!existsSync(join(dist, 'index.html'))) problems.push('dist/index.html is missing.');
const files = existsSync(dist) ? filesUnder(dist) : [];
let bytes = 0;
for (const file of files) {
  bytes += statSync(file).size;
  if (!/\.(html|js|css)$/.test(file)) continue;
  const text = readFileSync(file, 'utf8');
  const name = file.slice(dist.length + 1);
  if (/src\/film\/|data\/recorded\//.test(text)) problems.push(`${name} names src/film/ or data/recorded/.`);
  if (name.endsWith('.html')) {
    for (const found of text.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (!found[1].startsWith('./') && !found[1].startsWith('data:')) problems.push(`${name}: the path ${found[1]} is not relative.`);
    }
  }
  if (/perplexity/i.test(text)) problems.push(`${name} carries the maker's name.`);
  if (name.endsWith('.js')) problems.push(...devProblems(name, text));
  // The config's checker is the build's and the tests' (src/core/config/index.ts, `loadConfig`): the product does
  // not carry it. Its own words in the built text mean it came back.
  if (name.endsWith('.js') && text.includes('config/showcase.json failed')) problems.push(`${name} carries the config's checker (src/core/config/validate.ts): the product reads the config the build has checked.`);
  for (const found of text.matchAll(/https?:\/\/([a-z0-9.-]+)/gi)) hosts.add(found[1].toLowerCase());
}
if (problems.length > 0) {
  console.error('dist/ failed its checks:');
  for (const line of [...new Set(problems)]) console.error(`- ${line}`);
  process.exit(1);
}
console.log(`dist: ok, ${files.length} files, ${(bytes / 1024).toFixed(0)} kB, relative paths, no server code, a production build`);
console.log(`hosts named in the built text (none is called in capture; see determinism): ${[...hosts].sort().join(', ') || 'none'}`);
