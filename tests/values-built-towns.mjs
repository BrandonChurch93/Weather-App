// THE BUILT PAGE OF A SHIPPED SET ASKS FOR ITS TOWNS, NOT FOR THE WHOLE PLACE LIST (the lead's ruling of Dec 7, 2026, 7:59 PM MT,
// the places' chunk). A shipped set reads the place list for the headline cities and for what its storms can ask for; those
// places are baked into a small piece of their own (src/data/shippedTowns.ts, written by scripts/values/shipped-towns.mjs), and
// the whole list (32,074 places) is asked for when Search or Places opens, by a recorded day and by Live. A test in vitest
// reads the repo's folders and says nothing of the page (tests/values-shipped-towns.test.ts holds the values equal); this is
// the page's own proof, read on the build:
//   1. THE FILES. dist/ holds the towns as one piece and the whole list as another; each is data by the build's own rule
//      (tools/lib/chunks.mjs); the towns' piece is under a twentieth of the list's; a piece of the program names each.
//   2. NOW AND STORM. The built page, opened in capture on Desktop at Now and at Storm, to its first frame: the towns' piece
//      is among its requests, the whole list's is not, no call leaves the app's own origin, and Storm shows the storm's next
//      town, which only a place list gives ("Toward Athens").
//   3. SEARCH AND PLACES. The same build at Search with a text typed and at Places: the whole list is asked for, once.
// Run alone:  node tests/values-built-towns.mjs --build     (without --build it reads dist/ as it stands, or WEATHER_DIST)
// Four pages. Exit 0: every line holds; 1: one does not. The time is printed.
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { DIST, formatFor, waitReady, withApp } from '../tools/lib/browser.mjs';
import { isData } from '../tools/lib/chunks.mjs';
import { ROOT, readJson } from '../tools/lib/facts.mjs';

if (process.argv.includes('--build')) {
  const build = spawnSync(process.execPath, ['tools/build.mjs'], { cwd: ROOT, stdio: 'inherit' });
  if (build.status !== 0) process.exit(build.status ?? 1);
}

/** The size the pages are opened at. */
const SIZE = 'desktop';
/** A town of the showcase day's storm (its next town, DATA 8.4): in the towns and in the whole list. */
const A_TOWN = 'Athens';
/** A place no shipped set asks for (under 250,000 people, no anchor, far from every shipped storm): in the whole list alone. */
const A_PLACE_OF_THE_LIST_ALONE = 'Baton Rouge';
/** The towns' piece is at most this share of the whole list's, as written. */
const TOWNS_SHARE_MOST = 1 / 20;
/** The words Storm shows of the storm's next town. */
const TOWARD = `Toward ${A_TOWN}`;

const config = readJson('config/showcase.json');
const began = Date.now();
const since = () => `${((Date.now() - began) / 1000).toFixed(1)} s`;
let red = 0;
const line = (holds, words) => { if (!holds) red += 1; console.log(`${holds ? 'ok ' : 'RED'} ${words}`); return holds; };

const scripts = readdirSync(join(DIST, 'assets')).filter((name) => name.endsWith('.js'));
const textOf = (name) => readFileSync(join(DIST, 'assets', name), 'utf8');
const sizes = (name) => `${textOf(name).length} B as written, ${gzipSync(readFileSync(join(DIST, 'assets', name)), { level: 9 }).length} B as sent`;

// 1. THE FILES.
const data = scripts.filter((name) => isData(textOf(name)));
const lists = data.filter((name) => textOf(name).includes(`"${A_PLACE_OF_THE_LIST_ALONE}"`) || textOf(name).includes(`'${A_PLACE_OF_THE_LIST_ALONE}'`));
const towns = data.filter((name) => !lists.includes(name) && /count:\s*\d+/.test(textOf(name)) && textOf(name).includes(A_TOWN));
line(lists.length === 1, `1 one piece of data holds the whole place list: ${lists.map((name) => `${name}, ${sizes(name)}`).join('; ') || 'none'}`);
line(towns.length === 1, `1 one piece of data holds the shipped sets' towns: ${towns.map((name) => `${name}, ${sizes(name)}`).join('; ') || 'none'}`);
const [listFile, townsFile] = [lists[0] ?? null, towns[0] ?? null];
if (listFile && townsFile) {
  line(textOf(townsFile).length <= textOf(listFile).length * TOWNS_SHARE_MOST, `1 the towns' piece is at most a twentieth of the whole list's as written: ${textOf(townsFile).length} of ${textOf(listFile).length} B`);
  const program = scripts.filter((name) => !isData(textOf(name)));
  for (const [what, file] of [['the towns', townsFile], ['the whole list', listFile]]) {
    const asks = program.filter((name) => textOf(name).includes(file));
    line(asks.length > 0, `1 the program names the piece of ${what}: ${asks.join(', ') || 'no piece does'}`);
  }
}

// 2 and 3. THE PAGES.
/** Opens the built page at a route to its first frame and reads what it asked for and what it shows. */
async function read(browser, origin, route, query = '') {
  const format = formatFor(config, SIZE);
  const context = await browser.newContext({ viewport: format.viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const asked = [];
  const errors = [];
  page.on('request', (request) => asked.push(request.url()));
  page.on('pageerror', (error) => errors.push(String(error)));
  const address = `/?${['mode=capture', format.query, query].filter(Boolean).join('&')}${route ? `#/${route}` : ''}`;
  await page.goto(`${origin}${address}`, { waitUntil: 'load' });
  await waitReady(page, { what: address, errors });
  await page.evaluate(() => window.drawn.frame(0));
  const words = await page.evaluate(() => document.body.innerText);
  await context.close();
  const paths = asked.map((url) => (url.startsWith(origin) ? url.slice(origin.length + 1) : url));
  const count = (file) => paths.filter((path) => path === `assets/${file}`).length;
  return { paths, words, errors: errors.length, outside: asked.filter((url) => !url.startsWith(origin) && !url.startsWith('data:') && !url.startsWith('blob:')).length, towns: townsFile ? count(townsFile) : 0, list: listFile ? count(listFile) : 0 };
}

await withApp(async ({ browser, origin }) => {
  for (const route of ['', 'storm']) {
    const got = await read(browser, origin, route);
    const name = route === '' ? 'Now' : 'Storm';
    line(got.towns === 1 && got.list === 0, `2 ${name} to its first frame asks for the towns once and never for the whole list: towns ${got.towns}, list ${got.list}, of ${got.paths.length} requests`);
    line(got.outside === 0 && got.errors === 0, `2 ${name}: no call outside the app's own origin and no error: ${got.outside} calls, ${got.errors} errors`);
    if (route === 'storm') line(got.words.includes(TOWARD), `2 Storm shows the storm's next town, read from the towns: "${TOWARD}"`);
  }
  console.log(`  (${since()})`);
  const search = await read(browser, origin, 'search', 'q=Baton');
  line(search.list === 1, `3 Search with "Baton" typed asks for the whole list once: list ${search.list}, of ${search.paths.length} requests`);
  line(search.words.includes(A_PLACE_OF_THE_LIST_ALONE), `3 Search shows a row of the whole list: "${A_PLACE_OF_THE_LIST_ALONE}"`);
  const places = await read(browser, origin, 'places');
  line(places.list === 1, `3 Places asks for the whole list once as it opens: list ${places.list}, of ${places.paths.length} requests`);
  line(search.outside + places.outside === 0 && search.errors + places.errors === 0, `3 Search and Places: no call outside the app's own origin and no error`);
});

console.log(`${red === 0 ? 'ALL HOLD' : `${red} RED`} in ${since()}`);
process.exit(red === 0 ? 0 : 1);
