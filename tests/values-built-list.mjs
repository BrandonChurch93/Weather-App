// THE BUILT PAGE GIVES THE SETS' OWN LIST (the lead's ruling of Dec 7, 2026, 11:22 AM MT, condition b). src/data/source.ts holds
// no default reader of the shipped sets: the app's entry gives it (`browserOptions`, src/data/browser.ts), and in a test
// tests/shipped.setup.ts gives every source the repo's folders. So a test that passes says nothing of the page. This is the
// page's own proof, read on the build:
//   1. THE FILES. dist/ holds one piece that is the list: it is data by the build's own rule (tools/lib/chunks.mjs), it names
//      every file of JSON of data/showcase/day and data/showcase/kinds and no other, every address is a file of dist/ under
//      the app's own folder, and each holds the bytes of the repo's file. A piece of the program names the list's file, and no
//      piece of the program names a set's file.
//   2. THE PAGE. The built page, opened in capture on Desktop, asks for the list and for the first set's files, every one
//      answered by the app's own origin, and shows the day's values and not the words of a set that is absent. The order of
//      its requests is printed (condition a: the list is asked for as the page begins, before the first file of a set).
//   3. THE SAME PAGE WITH NO LIST. The same build, the list's piece answered with a list of nothing: the checks of 2 are run
//      again and MUST FAIL (no file of a set is asked for; the page shows the words of an absent set). So a build whose entry
//      gives no list is red here, and cannot pass on the setup file's default.
// Run alone:  node tests/values-built-list.mjs --build     (without --build it reads dist/ as it stands, or WEATHER_DIST)
// Two pages. Exit 0: every line holds; 1: one does not. The time is printed.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DIST, formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { isData } from '../tools/lib/chunks.mjs';
import { ROOT, readJson } from '../tools/lib/facts.mjs';

if (process.argv.includes('--build')) {
  const build = spawnSync(process.execPath, ['tools/build.mjs'], { cwd: ROOT, stdio: 'inherit' });
  if (build.status !== 0) process.exit(build.status ?? 1);
}

/** The size the page is opened at. */
const SIZE = 'desktop';
/** A file every list must name: the day's own manifest. */
const FIRST = 'data/showcase/day/manifest.json';
/** The words of a set that is absent (src/ui/copy.ts, `noWeather`; the state `stale` with nothing stored). */
const ABSENT_WORDS = 'No weather for this place right now.';
/** The folders the list is of. */
const FOLDERS = ['data/showcase/day', 'data/showcase/kinds'];

const config = readJson('config/showcase.json');
const began = Date.now();
const since = () => `${((Date.now() - began) / 1000).toFixed(1)} s`;
let red = 0;
const line = (holds, words) => { if (!holds) red += 1; console.log(`${holds ? 'ok ' : 'RED'} ${words}`); return holds; };

const filesUnder = (folder) => readdirSync(join(ROOT, folder), { withFileTypes: true })
  .flatMap((entry) => (entry.isDirectory() ? filesUnder(`${folder}/${entry.name}`) : [`${folder}/${entry.name}`]));
const scripts = readdirSync(join(DIST, 'assets')).filter((name) => name.endsWith('.js'));
const textOf = (name) => readFileSync(join(DIST, 'assets', name), 'utf8');

// 1. THE FILES.
const holders = scripts.filter((name) => textOf(name).includes(FIRST));
line(holders.length === 1, `1 one piece of dist/ names ${FIRST}: ${holders.join(', ') || 'none'}`);
const listFile = holders[0] ?? null;
let list = {};
if (listFile) {
  line(isData(textOf(listFile)), `1 the list's piece is data by the build's rule (tools/lib/chunks.mjs): ${listFile}, ${textOf(listFile).length} B as written`);
  const made = await import(pathToFileURL(join(DIST, 'assets', listFile)).href);
  list = Object.values(made).find((one) => one && typeof one === 'object' && typeof one[FIRST] === 'string') ?? {};
}
const there = FOLDERS.flatMap(filesUnder).filter((file) => file.endsWith('.json')).sort();
const named = Object.keys(list).sort();
line(named.length === there.length && named.every((file, at) => file === there[at]), `1 the list names every file of JSON of ${FOLDERS.join(' and ')} and no other: ${named.length} named, ${there.length} in the folders`);
/** The file of dist/ an address of the list is, or null when it is no file under dist/. */
const inDist = (address) => {
  let file;
  try { file = fileURLToPath(new URL(address, pathToFileURL(join(DIST, 'assets', listFile ?? 'x.js')))); } catch { return null; }
  return file.startsWith(DIST) && existsSync(file) ? file : null;
};
const odd = named.filter((file) => { const built = inDist(list[file]); return built === null || !readFileSync(built).equals(readFileSync(join(ROOT, file))); });
line(named.length > 0 && odd.length === 0, `1 every address is a file of dist/ holding the repo's bytes: ${named.length - odd.length} of ${named.length}${odd.length ? `, first odd ${odd[0]}` : ''}`);
const program = scripts.filter((name) => name !== listFile && !isData(textOf(name)));
const asks = listFile ? program.filter((name) => textOf(name).includes(listFile)) : [];
line(asks.length > 0, `1 the program names the list's piece: ${asks.join(', ') || 'no piece does'}`);
const builtNames = new Set(named.map((file) => { const built = inDist(list[file]); return built ? relative(join(DIST, 'assets'), built) : null; }).filter(Boolean));
const carried = program.filter((name) => { const text = textOf(name); return [...builtNames].some((one) => text.includes(one)); });
line(carried.length === 0, `1 no piece of the program names a set's file: ${carried.join(', ') || 'none does'} (${program.length} pieces of program read)`);

// 2 and 3. THE PAGE, as built and with a list of nothing.
/** Opens the page, the list's piece answered by `answer` when given, and reads what it asked for and what it shows. */
async function read(browser, origin, answer) {
  const format = formatFor(config, SIZE);
  const context = await browser.newContext({ viewport: format.viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const asked = [];
  const answered = new Map();
  page.on('request', (request) => asked.push(request.url()));
  page.on('response', (response) => answered.set(response.url(), response.status()));
  if (answer !== null && listFile) await page.route(`**/assets/${listFile}`, (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: answer }));
  await page.goto(`${origin}/?mode=capture&${format.query}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 60000 });
  await page.evaluate(() => window.drawn.ready);
  await page.evaluate(() => window.drawn.frame(0));
  const words = await page.evaluate(() => document.body.innerText);
  await context.close();
  const paths = asked.map((url) => (url.startsWith(origin) ? url.slice(origin.length + 1) : url));
  const setFiles = new Set(named.map((file) => { const built = inDist(list[file]); return built ? relative(DIST, built) : null; }).filter(Boolean));
  const ofSets = paths.filter((path) => setFiles.has(path));
  const outside = asked.filter((url) => !url.startsWith(origin) && !url.startsWith('data:') && !url.startsWith('blob:'));
  const unanswered = asked.filter((url) => url.startsWith(origin) && setFiles.has(url.slice(origin.length + 1)) && answered.get(url) !== 200);
  return { paths, ofSets, outside, unanswered, words, listAt: paths.indexOf(`assets/${listFile}`), firstSetAt: paths.findIndex((path) => setFiles.has(path)) };
}
/** The checks of the page: each `[holds, words]`. */
const checks = (got) => [
  [got.listAt >= 0, `the page asks for the list's piece (request ${got.listAt + 1} of ${got.paths.length})`],
  [got.ofSets.length > 0 && got.unanswered.length === 0 && got.outside.length === 0, `the page asks for the first set's files, each answered by the app's own origin: ${got.ofSets.length} asked, ${got.unanswered.length} not answered, ${got.outside.length} calls outside`],
  [got.listAt >= 0 && got.firstSetAt > got.listAt, `the list is asked for before the first file of a set (list request ${got.listAt + 1}, first set file request ${got.firstSetAt + 1})`],
  [new Set(got.ofSets).size === got.ofSets.length, `no file of a set is asked for twice: ${got.ofSets.length} requests for ${new Set(got.ofSets).size} files`],
  [!got.words.includes(ABSENT_WORDS) && /\d°/.test(got.words), `the page shows the day's values and not the words of an absent set`],
];

await withApp(async ({ browser, origin }) => {
  const built = await read(browser, origin, null);
  for (const [holds, words] of checks(built)) line(holds, `2 ${words}`);
  console.log(`  the requests of the built page in order, to the first file of a set (${since()}):`);
  built.paths.slice(0, Math.max(built.firstSetAt, built.listAt) + 1).forEach((path, at) => console.log(`    ${at + 1}. ${path}`));
  // The same piece, its export names kept, holding nothing: the text's one object written as `{}`.
  const text = listFile ? textOf(listFile) : '';
  const from = text.indexOf('{');
  const empty = listFile ? `${text.slice(0, from)}{}${text.slice(text.lastIndexOf('}', text.lastIndexOf('export')) + 1)}` : '';
  const emptied = empty !== '' && isData(empty) && !empty.includes(FIRST);
  line(emptied, `3 the list's piece with a list of nothing is still a piece the page can read: ${empty.length} B`);
  if (emptied) {
    const bare = await read(browser, origin, empty);
    const failed = checks(bare).filter(([holds]) => !holds);
    for (const [holds, words] of checks(bare)) console.log(`    ${holds ? 'holds' : 'fails'} with no list: ${words}`);
    line(bare.ofSets.length === 0 && bare.words.includes(ABSENT_WORDS) && failed.length >= 2, `3 the page with no list FAILS the checks of 2: ${failed.length} of ${checks(bare).length} fail, ${bare.ofSets.length} files of a set asked for, the words of an absent set ${bare.words.includes(ABSENT_WORDS) ? 'shown' : 'not shown'}`);
  }
});

console.log(`${red === 0 ? 'ALL HOLD' : `${red} RED`} in ${since()}`);
process.exit(red === 0 ? 0 : 1);
