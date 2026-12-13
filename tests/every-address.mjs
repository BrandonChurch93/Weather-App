// The check the Phase 1 gate asks for: every address opens on the three
// reference frames. Run it alone with
//   node tests/every-address.mjs            (uses dist/; add --build to build first)
// It opens each of the 16 screens and the Sources page on a fresh page at
// desktop 1408 x 792, ipad 1194 x 834 and iphone 393 x 852 in `capture`,
// in the `#/` form and, once per size, as a real path. It fails on any
// console error, page error or outside call, checks the shared controls
// that belong on the screen, measures every touch target, and writes one
// still each under out/work/addresses/ with a record, every-address.json.
//
// IN PARTS (the lead's ruling of 7:55 PM MT, Dec 10, 2026):  node tests/every-address.mjs [--world] --part <name>
// Over the world the whole no longer ends in one hold (Dec 10, tree 38's dry tip: cut at 2,700 s in its last block,
// 52 stills made, no count line). A part opens its share alone, on the same pages in the same order as the whole:
// `desktop`, `ipad`, `iphone` (that size's 17 addresses, its real path and its unknown address), `frames` (the
// window wider than the frame, size= by px, the device bars, the keys and the journey, the frame list) and `window`
// (the whole window's steps, setAddress, the address with no storm, the film's names, the touch). The table is
// tools/lib/address-parts.mjs; every run that is not `--short` prints the line that proves the parts' addresses
// together are the whole list, each once, and fails where they are not. A part has its own limit (the table's, a
// guard against a hang; exit 3, NOT DONE), its own record (every-address-<part>.json beside the whole's) and ends
// with its own count line; exit 2 for a `--part` that is none. With no `--part` the file runs whole, as before.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { waitReady, withApp } from '../tools/lib/browser.mjs';
import { ADDRESS_PART_NAMES, partPlan, partsProof } from '../tools/lib/address-parts.mjs';
import { ROOT, readJson } from '../tools/lib/facts.mjs';

if (process.argv.includes('--build')) {
  const build = spawnSync(process.execPath, ['tools/build.mjs'], { cwd: ROOT, stdio: 'inherit' });
  if (build.status !== 0) process.exit(build.status ?? 1);
}

const config = readJson('config/showcase.json');
// By default every capture address is opened with `diag=interface` (D19): no world is built or drawn,
// so the check is fast and reads the interface alone. `--world` opens the same addresses over the world.
const WORLD = process.argv.includes('--world');
const CAPTURE = WORLD ? 'mode=capture' : 'mode=capture&diag=interface';
// `--short`: three addresses on one layout and the film's names, for the default `npm run test` (the whole pass
// takes over 60 s of browser time, and one headless browser runs at a time on a builder's machine).
const SHORT = process.argv.includes('--short');
const OUT_NAME = SHORT ? 'addresses-short' : WORLD ? 'addresses-world' : 'addresses';
const OUT = join(ROOT, 'out', 'work', OUT_NAME);
mkdirSync(OUT, { recursive: true });

const READING = ['wind', 'humidity', 'pressure', 'sun', 'moon'];
const ALL_SCREENS = [
  { name: '01-now', route: '', tab: 'Now', back: null },
  { name: '02-tonight', route: 'tonight', tab: 'Now', back: 'Now' },
  { name: '03-week', route: 'week', tab: 'Now', back: 'Now' },
  ...READING.map((route, i) => ({ name: `0${4 + i}-${route}`, route, tab: 'Now', back: 'Now', row: route })),
  ...['rain', 'temperature', 'wind', 'cloud'].map((layer, i) => ({ name: `${String(9 + i).padStart(2, '0')}-map-${layer}`, route: 'map', query: `layer=${layer}`, tab: 'Map', back: null })),
  { name: '13-storm', route: 'storm', tab: 'Map', back: 'Map' },
  { name: '14-warning', route: 'warning', tab: 'Map', back: 'Map', hiddenOnPhone: ['tab-pill'] },
  { name: '15-search', route: 'search', tab: 'Now', back: null, hiddenOnPhone: ['tab-pill'] },
  { name: '16-places', route: 'places', tab: 'Places', back: null },
  { name: '17-sources', route: 'sources', tab: 'Places', back: 'Places' },
];
const SHORT_SCREENS = ['01-now', '04-wind', '09-map-rain'];
const SCREENS = SHORT ? ALL_SCREENS.filter((screen) => SHORT_SCREENS.includes(screen.name)) : ALL_SCREENS;
const SIZES = SHORT ? ['desktop'] : ['desktop', 'ipad', 'iphone'];
// The part asked for, if any, and what this run opens by it (tools/lib/address-parts.mjs): the whole with none.
const PART = process.argv.includes('--part') ? process.argv[process.argv.indexOf('--part') + 1] ?? '' : null;
if (PART !== null && SHORT) {
  console.error('every-address: --part and --short do not go together: the short pass is three addresses on one layout');
  process.exit(2);
}
const PLAN = partPlan(PART, SIZES);
if (PLAN === null) {
  console.error(`every-address: --part ${PART} is no part of this file; the parts are ${ADDRESS_PART_NAMES.join(', ')}, or none for the whole`);
  process.exit(2);
}
const runs = (block) => PLAN.blocks.includes(block);
const BEGAN = Date.now();
const sinceS = () => ((Date.now() - BEGAN) / 1000).toFixed(1);
let opened = 0;
let blocksRun = 0;
/** A part's own count line: printed at its end, green or red, and at its limit. */
const partLine = (failed, words = '') => `every-address, part ${PLAN.name}: ${opened} addresses, ${blocksRun} blocks, ${record.stills} stills, ${failed} failed, in ${sinceS()} s (${WORLD ? 'over the world' : 'diag=interface'})${words}`;
const limit = PLAN.name === null ? null : setTimeout(() => {
  console.log(partLine(failures.length, `; NOT DONE: OVER THE LIMIT of ${PLAN.limitS} s, the part's own, a guard against a hang`));
  process.exit(3);
}, PLAN.limitS * 1000);

/** Reads what the page shows: the layout, the route, the controls and every touch target. */
const readPage = () => {
  const frame = document.querySelector('[data-frame="app"]').getBoundingClientRect();
  const face = document.querySelector('[data-interface]');
  const box = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left - frame.left, y: r.top - frame.top, width: r.width, height: r.height };
  };
  const part = (name) => {
    const el = face.querySelector(`[data-part="${name}"]`);
    return el ? { ...box(el), text: el.textContent.trim() } : null;
  };
  return {
    frame: { width: frame.width, height: frame.height },
    layout: face.dataset.layout,
    route: face.dataset.route,
    scale: Number(face.dataset.scale),
    tabPill: part('tab-pill'),
    lit: face.querySelector('[data-part="tab-pill"] [aria-current="page"]')?.textContent ?? null,
    backPill: part('back-pill'),
    chevron: face.querySelector('[data-part="back-pill"] svg[data-chevron]') !== null,
    search: part('search-field'),
    searchWords: face.querySelector('[data-part="search-field"] input')?.getAttribute('placeholder') ?? face.querySelector('[data-part="search-field"] button')?.getAttribute('aria-label') ?? null,
    bottomRow: part('bottom-row'),
    rowLit: face.querySelector('[data-part="bottom-row"] [aria-current="page"]')?.textContent ?? null,
    title: face.querySelector('[data-title] h1')?.textContent ?? null,
    standIn: face.querySelector('[data-standin="screen"]') !== null,
    targets: Array.from(face.querySelectorAll('[data-target]')).map((el) => ({ of: el.parentElement.dataset.control, ...box(el) })),
    fields: Array.from(face.querySelectorAll('label[data-control]')).map((el) => ({ of: el.dataset.control, ...box(el) })),
    drawn: Array.from(face.querySelectorAll('[data-part]')).map((el) => ({ of: el.dataset.part, pressed: el.matches('label[data-control]') || el.querySelector('[data-target], label[data-control]') !== null, ...box(el) })),
    statusBar: face.querySelector('[data-chrome="status-bar"]')?.textContent ?? null,
  };
};

const failures = [];
// The frame list's rules are about controls: a part that holds a touch target or a field. What the test sees of
// a part that is not a control (a row of a list, a line under a reading) is told in `screenFindings`, not failed
// here: the fit and spacing of a screen's own blocks are its owner's to test.
const screenFindings = [];
// What the rule before Dec 5, 2026 told (any part that is no control less than 8 px from another part): kept as a count, so the two can be read side by side.
let toldByTheOldRule = 0;
// Pairs that cross by design, allowed by name (ruled by the lead, Dec 5, 2026, 4:59 AM MT): the hour dots' line
// (`own:trace`) runs through the dots of the hours list's rows, so it lies over each `hour:N` and over `own:hours`.
const MEANT_TO_CROSS = [{ one: /^own:trace$/, other: /^(hour:\d+|own:hours)$/, why: "the hour dots' line runs through the rows' dots by design" }];
const meantToCross = (a, b) => MEANT_TO_CROSS.some((pair) => (pair.one.test(a) && pair.other.test(b)) || (pair.one.test(b) && pair.other.test(a)));
const ofScreen = (part) => !part.pressed;
const record = { sizes: {}, stills: 0 };
const near = (a, b, by = 0.6) => Math.abs(a - b) <= by;
// The parts are the whole, each address once: said in every run but the short one, and red where it does not hold.
if (!SHORT) {
  const proof = partsProof(['desktop', 'ipad', 'iphone'], ALL_SCREENS);
  console.log(proof.line);
  record.partsProof = proof.line;
  if (!proof.ok) failures.push(proof.line);
  if (PLAN.name !== null) console.log(`every-address, part ${PLAN.name}: this run opens ${PLAN.sizes.length * SCREENS.length} addresses (${PLAN.sizes.join(', ') || 'no size'}) and ${PLAN.blocks.length} blocks (${PLAN.blocks.join(', ') || 'none'}); its limit is ${PLAN.limitS} s`);
}

/**
 * Every live address this check opens in the machine's own time names its level (`level=high`, a builder's word,
 * src/app/address.ts; fault 147): the page then runs no probe before its first frame and draws at the level these
 * checks were written on, whatever the machine. Capture forces its own level and is left as it is. The probe and
 * the page that names no level are tests/level-probe.mjs.
 */
const leveled = (url) => (url.includes('mode=capture') || url.includes('level=')
  ? url
  : url.includes('?') && (url.indexOf('#') < 0 || url.indexOf('?') < url.indexOf('#')) ? url.replace('?', '?level=high&') : url.replace(/(#|$)/, '?level=high$1'));

await withApp(async ({ browser, origin }) => {
  const openAt = async (size, url, viewport) => {
    const preset = config.sizes[size];
    const context = await browser.newContext({ viewport: viewport ?? { width: preset.width, height: preset.height }, deviceScaleFactor: preset.pixelRatio });
    const page = await context.newPage();
    const problems = [];
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(`console: ${message.text()}`);
    });
    page.on('pageerror', (error) => problems.push(`page: ${error}`));
    page.on('request', (request) => {
      const target = request.url();
      if (!target.startsWith(origin) && !target.startsWith('data:') && !target.startsWith('blob:')) problems.push(`outside call: ${target}`);
    });
    await page.goto(`${origin}${url}`, { waitUntil: 'load' });
    // The tools' ready helper (tools/lib/browser.mjs): one limit for the whole wait, and a page not ready by then ends
    // red by its doors' own words, with this page's first error beside them.
    await waitReady(page, { what: url, errors: problems });
    await page.evaluate(() => window.drawn.frame(0));
    return { page, context, problems };
  };

  for (const size of PLAN.sizes) {
    const preset = config.sizes[size];
    record.sizes[size] = {};
    for (const screen of SCREENS) {
      const label = `${size} ${screen.name}`;
      const fail = (text) => failures.push(`${label}: ${text}`);
      const query = [CAPTURE, `size=${size}`, screen.query].filter(Boolean).join('&');
      const { page, context, problems } = await openAt(size, `/index.html?${query}#/${screen.route}`);
      const seen = await page.evaluate(readPage);
      const info = await page.evaluate(() => window.drawn.info());
      await page.screenshot({ path: join(OUT, `${size}-${screen.name}.png`), type: 'png' });
      record.stills += 1;
      opened += 1;
      record.sizes[size][screen.name] = { layout: seen.layout, lit: seen.lit, back: seen.backPill?.text ?? null, row: seen.rowLit, targets: seen.targets.length, problems };

      for (const problem of problems) fail(problem);
      // The value source's plug: at the plain address the Now screen holds the showcase day's `now.temp`.
      if (screen.name === '01-now') {
        const words = await page.evaluate(() => document.querySelector('[data-interface]')?.textContent ?? '');
        record.sizes[size][screen.name].temp = words.includes('64°');
        if (!words.includes('64°')) fail('the Now screen does not hold now.temp "64°"');
      }
      if (seen.route !== (screen.route || 'now')) fail(`drew ${seen.route}`);
      if (seen.layout !== size) fail(`layout ${seen.layout}`);
      if (!near(seen.frame.width, preset.width) || !near(seen.frame.height, preset.height)) fail(`frame ${seen.frame.width} x ${seen.frame.height}`);
      if (!near(seen.scale, 1, 0.0001)) fail(`scale ${seen.scale}`);
      if (info.format.pixelWidth !== preset.picture.width || info.format.pixelHeight !== preset.picture.height) fail(`picture ${info.format.pixelWidth} x ${info.format.pixelHeight}`);
      if (!seen.title) fail('no block naming the screen');

      const hidden = size === 'iphone' ? screen.hiddenOnPhone ?? [] : [];
      // The tab pill and the tab lit.
      if (hidden.includes('tab-pill')) {
        if (seen.tabPill) fail('the tab pill should be hidden');
      } else if (!seen.tabPill) fail('no tab pill');
      else {
        if (seen.lit !== screen.tab) fail(`tab lit: ${seen.lit}, wanted ${screen.tab}`);
        if (seen.tabPill.text !== 'NowMapPlaces') fail(`tab words: ${seen.tabPill.text}`);
        if (!near(seen.tabPill.height, 44)) fail(`tab pill ${seen.tabPill.height} px tall`);
        if (!near(seen.tabPill.x + seen.tabPill.width / 2, preset.width / 2)) fail('tab pill off centre');
        const wantTop = size === 'iphone' ? preset.height - 22 - 44 : preset.marginPx;
        if (!near(seen.tabPill.y, wantTop)) fail(`tab pill top ${seen.tabPill.y}, wanted ${wantTop}`);
      }
      // The Back pill and its word.
      const top = size === 'iphone' ? 60 : preset.marginPx;
      if (screen.back === null || hidden.includes('back-pill')) {
        if (seen.backPill) fail(`a Back pill reading ${seen.backPill.text}`);
      } else if (!seen.backPill) fail('no Back pill');
      else {
        if (seen.backPill.text !== screen.back) fail(`Back pill reads ${seen.backPill.text}`);
        if (!seen.chevron) fail('the Back pill draws no chevron');
        if (!near(seen.backPill.x, preset.marginPx) || !near(seen.backPill.y, top) || !near(seen.backPill.height, 44)) fail(`Back pill at ${seen.backPill.x}, ${seen.backPill.y}, ${seen.backPill.height} tall`);
      }
      // The search field or the round button.
      if (hidden.includes('search-field')) {
        if (seen.search) fail('the search button should be hidden');
      } else if (!seen.search) fail('no search field');
      else {
        const phoneSearch = size === 'iphone' && screen.route === 'search';
        const width = phoneSearch ? 289 : size === 'iphone' ? 44 : size === 'desktop' ? 300 : 236;
        if (seen.searchWords !== 'Search a city') fail(`search words: ${seen.searchWords}`);
        if (!near(seen.search.width, width) || !near(seen.search.height, 44)) fail(`search ${seen.search.width} x ${seen.search.height}`);
        if (!near(phoneSearch ? seen.search.x : seen.search.x + seen.search.width, phoneSearch ? preset.marginPx : preset.width - preset.marginPx) || !near(seen.search.y, top)) fail(`search at ${seen.search.x}, ${seen.search.y}`);
      }
      // The bottom row of the reading pages.
      if (screen.row) {
        if (!seen.bottomRow) fail('no bottom row');
        else {
          if (seen.bottomRow.text !== 'WindHumidityPressureSunMoon') fail(`bottom row words: ${seen.bottomRow.text}`);
          if ((seen.rowLit ?? '').toLowerCase() !== screen.row) fail(`bottom row lit: ${seen.rowLit}`);
          const wantY = { desktop: 715, ipad: 763, iphone: 742 }[size];
          if (!near(seen.bottomRow.y, wantY)) fail(`bottom row top ${seen.bottomRow.y}, wanted ${wantY}`);
          if (size === 'iphone' ? !near(seen.bottomRow.x + seen.bottomRow.width / 2, preset.width / 2) : !near(seen.bottomRow.x, preset.marginPx)) fail(`bottom row x ${seen.bottomRow.x}`);
        }
      } else if (seen.bottomRow) fail('a bottom row where none belongs');
      // Every control at least 44 x 44 px; nothing cut by the frame.
      for (const target of seen.targets) {
        if (target.width < 43.99 || target.height < 43.99) fail(`target of ${target.of} is ${target.width} x ${target.height}`);
      }
      for (const drawn of seen.drawn) {
        if (drawn.x < -0.5 || drawn.y < -0.5 || drawn.x + drawn.width > preset.width + 0.5 || drawn.y + drawn.height > preset.height + 0.5) fail(`${drawn.of} is cut by the frame`);
      }
      await context.close();
    }

    // The same screen as a real path, where the host sends every path to the app.
    {
      const { page, context, problems } = await openAt(size, `/map?${CAPTURE}&size=${size}&layer=wind`);
      const seen = await page.evaluate(readPage);
      if (seen.route !== 'map' || problems.length > 0) failures.push(`${size} /map as a real path: drew ${seen.route}; ${problems.join('; ')}`);
      // Taps: the Places tab, then the Now tab; the address is written in the form seen at load.
      await page.click('[data-control="tab:places"]');
      const afterTap = await page.evaluate(() => ({ route: document.querySelector('[data-interface]').dataset.route, path: location.pathname, hash: location.hash }));
      if (afterTap.route !== 'places' || afterTap.path !== '/places') failures.push(`${size} tap on Places from /map: ${JSON.stringify(afterTap)}`);
      await context.close();
    }
    // An address the app does not know draws Now.
    {
      const { page, context } = await openAt(size, `/index.html?${CAPTURE}&size=${size}#/nowhere`);
      const seen = await page.evaluate(readPage);
      if (seen.route !== 'now' || seen.lit !== 'Now') failures.push(`${size} unknown address: drew ${seen.route}`);
      await context.close();
    }
  }

  // The layout comes from the frame, not the window: 393 x 852 px inside a 2000 px window draws the iPhone layout.
  if (!SHORT && runs('wide-window')) {
    blocksRun += 1;
    const { page, context } = await openAt('iphone', `/index.html?${CAPTURE}&size=393x852#/`, { width: 2000, height: 1200 });
    const seen = await page.evaluate(readPage);
    if (seen.layout !== 'iphone' || !near(seen.frame.width, 393)) failures.push(`393 x 852 in a 2000 px window: ${seen.layout}, ${seen.frame.width} wide`);
    record.inWideWindow = seen.layout;
    await context.close();
  }
  // size= by WxH: Desktop at 200% zoom draws Short; iPad upright draws iPhone at s 1.40.
  if (!SHORT && runs('size-by-px')) {
    blocksRun += 1;
    const { page, context } = await openAt('desktop', `/index.html?${CAPTURE}&size=704x396#/`);
    const seen = await page.evaluate(readPage);
    if (seen.layout !== 'short') failures.push(`704 x 396: ${seen.layout}`);
    await context.close();
    const upright = await openAt('ipad', `/index.html?${CAPTURE}&size=834x1194#/`, { width: 834, height: 1194 });
    const tall = await upright.page.evaluate(readPage);
    if (tall.layout !== 'iphone' || !near(tall.scale, 1.4, 0.005)) failures.push(`834 x 1194: ${tall.layout} at ${tall.scale}`);
    await upright.context.close();
  }
  // chrome=1 draws the status bar and the home bar on iPhone, with world time and no AM or PM; without it neither is drawn.
  if (!SHORT && runs('chrome')) {
    blocksRun += 1;
    const { page, context } = await openAt('iphone', `/index.html?${CAPTURE}&size=iphone&chrome=1#/`);
    const seen = await page.evaluate(readPage);
    const homeBar = await page.evaluate(() => {
      const el = document.querySelector('[data-chrome="home-bar"]');
      const frame = document.querySelector('[data-frame="app"]').getBoundingClientRect();
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { width: r.width, height: r.height, overBottom: frame.bottom - r.bottom };
    });
    if (!seen.statusBar || !seen.statusBar.startsWith('7:42')) failures.push(`chrome=1 status bar: ${seen.statusBar}`);
    if (!homeBar || homeBar.width !== 134 || homeBar.height !== 5 || homeBar.overBottom !== 8) failures.push(`chrome=1 home bar: ${JSON.stringify(homeBar)}`);
    await page.screenshot({ path: join(OUT, 'iphone-01-now-chrome.png'), type: 'png' });
    record.chrome = { statusBar: seen.statusBar, homeBar };
    await context.close();
    const plain = await openAt('iphone', `/index.html?${CAPTURE}&size=iphone#/`);
    if (await plain.page.evaluate(() => document.querySelector('[data-chrome]') !== null)) failures.push('device bars drawn without chrome=1');
    await plain.context.close();
    // With no `size=`, or under a size given in px, the insets are not a named size's: there is no band for a device
    // bar, and none is drawn (src/ui/frame/chrome.ts). Before, the status bar's clock lay on the place's name there.
    record.chromeBare = {};
    for (const [name, query] of [['no size=', ''], ['size=393x852', '&size=393x852']]) {
      const bare = await openAt('iphone', `/index.html?${CAPTURE}${query}&chrome=1#/`);
      const seenBare = await bare.page.evaluate(() => {
        const face = document.querySelector('[data-interface]');
        return { layout: face?.dataset.layout ?? null, insets: face?.dataset.insets ?? null, bars: document.querySelectorAll('[data-chrome]').length };
      });
      if (seenBare.layout !== 'iphone') failures.push(`chrome=1 with ${name}: the frame is ${seenBare.layout}, not iphone, so the case is not read`);
      if (seenBare.bars !== 0) failures.push(`chrome=1 with ${name}: ${seenBare.bars} device bars drawn on a frame with insets ${seenBare.insets}`);
      record.chromeBare[name] = seenBare;
      await bare.context.close();
    }
  }
  // The keys and the journey, on a host that does not rewrite (the `#/` form): "/" opens Search, Escape leaves it; a bottom-row word; Back; Escape.
  if (!SHORT && runs('keys')) {
    blocksRun += 1;
    const { page, context, problems } = await openAt('desktop', `/index.html?${CAPTURE}&size=desktop#/wind`);
    const where = () => page.evaluate(() => `${document.querySelector('[data-interface]').dataset.route} ${location.pathname}${location.hash}`);
    const steps = [];
    await page.keyboard.press('/');
    steps.push(await where());
    await page.keyboard.type('den');
    steps.push(await page.evaluate(() => new URLSearchParams(location.search).get('q')));
    await page.keyboard.press('Escape');
    steps.push(await where());
    await page.click('[data-control="page:moon"]');
    steps.push(await where());
    await page.click('[data-control="back"]');
    steps.push(await where());
    await page.click('[data-control="tab:map"]');
    steps.push(await where());
    await page.goBack();
    steps.push(await where());
    // R09: with the bottom row in focus, Right moves one page along it and the focus stays in the row.
    await page.goto(`${origin}/index.html?${CAPTURE}&size=desktop#/wind`);
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready));
    await page.focus('[data-control="page:wind"]');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    steps.push(await where());
    steps.push(await page.evaluate(() => document.activeElement?.dataset.control ?? null));
    await page.keyboard.press('ArrowLeft');
    steps.push(await where());
    const want = [
      'search /index.html#/search', 'den', 'wind /index.html#/wind', 'moon /index.html#/moon', 'now /index.html#/', 'map /index.html#/map', 'now /index.html#/',
      'pressure /index.html#/pressure', 'page:pressure', 'humidity /index.html#/humidity',
    ];
    if (JSON.stringify(steps) !== JSON.stringify(want)) failures.push(`keys and journey: ${JSON.stringify(steps)}`);
    for (const problem of problems) failures.push(`keys and journey: ${problem}`);
    record.journey = steps;
    await context.close();
  }
  // The frame list of section 2: on a reading page (which has every shared control) nothing is cut by the frame,
  // no two controls overlap and every control is at least 44 x 44 px.
  if (!SHORT && runs('frame-list')) {
    blocksRun += 1;
    const list = ['360x640', '375x667', '393x852', '430x932', '834x1194', '1024x768', '1194x834', '1366x650', '1408x792', '1920x1080', '2560x1440', '3440x1440', '5120x1440', '704x396'];
    record.frameList = {};
    for (const size of list) {
      const [W, H] = size.split('x').map(Number);
      for (const route of ['wind', '']) {
        const { page, context, problems } = await openAt('desktop', `/index.html?${CAPTURE}&size=${size}#/${route}`, { width: Math.min(W, 1600), height: Math.min(H, 1200) });
        const seen = await page.evaluate(readPage);
        const label = `${size} /${route}`;
        record.frameList[label] = { layout: seen.layout, scale: seen.scale, targets: seen.targets.length };
        for (const problem of problems) failures.push(`${label}: ${problem}`);
        if (seen.targets.length < 4) failures.push(`${label}: only ${seen.targets.length} controls`);
        for (const target of seen.targets) {
          if (target.width < 43.99 || target.height < 43.99) failures.push(`${label}: target of ${target.of} is ${target.width} x ${target.height}`);
        }
        const controls = seen.drawn.filter((part) => part.of !== 'title');
        if (controls.filter((part) => part.pressed).length < (route === 'wind' ? 4 : 2)) failures.push(`${label}: only ${controls.filter((part) => part.pressed).length} parts hold a control`);
        for (const part of controls) {
          const cut = part.x < -0.5 || part.y < -0.5 || part.x + part.width > W + 0.5 || part.y + part.height > H + 0.5;
          if (cut) (ofScreen(part) ? screenFindings : failures).push(`${label}: ${part.of} is cut by the frame`);
          if (cut && ofScreen(part)) toldByTheOldRule += 1;
        }
        for (let i = 0; i < controls.length; i += 1) {
          for (let j = i + 1; j < controls.length; j += 1) {
            const a = controls[i];
            const b = controls[j];
            const apart = a.x + a.width + 8 <= b.x || b.x + b.width + 8 <= a.x || a.y + a.height + 8 <= b.y || b.y + b.height + 8 <= a.y;
            // Two controls: the 8 px rule, failed here. A part that is no control (ruled by the lead, 4:01 AM MT):
            // against the control that holds it nothing is said (a row is a lane of its one control, R14);
            // against another part that is no control only a true overlap is told (the boxes cross by more
            // than 1 px on both axes), so type over type is still seen; against a control that does not hold
            // it the 8 px rule is told.
            const holds = (outer, inner) => inner.x >= outer.x - 1 && inner.y >= outer.y - 1 && inner.x + inner.width <= outer.x + outer.width + 1 && inner.y + inner.height <= outer.y + outer.height + 1;
            const crossed = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) > 1 && Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) > 1;
            if (!apart && (ofScreen(a) || ofScreen(b))) toldByTheOldRule += 1;
            if (!ofScreen(a) && !ofScreen(b)) {
              if (!apart) failures.push(`${label}: ${a.of} and ${b.of} are less than 8 px apart`);
            } else if (ofScreen(a) && ofScreen(b)) {
              if (crossed && !meantToCross(a.of, b.of)) screenFindings.push(`${label}: ${a.of} and ${b.of} overlap`);
            } else {
              const [control, part] = ofScreen(a) ? [b, a] : [a, b];
              if (!apart && !holds(control, part) && !meantToCross(a.of, b.of)) screenFindings.push(`${label}: ${a.of} and ${b.of} are less than 8 px apart`);
            }
          }
        }
        await context.close();
      }
    }
  }
  // A visitor's frame is the whole window, and the layout follows it with 24 px of give (R04), in the live app.
  if (!SHORT && runs('whole-window')) {
    blocksRun += 1;
    const context = await browser.newContext({ viewport: { width: 1194, height: 792 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const problems = [];
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(message.text());
    });
    page.on('pageerror', (error) => problems.push(String(error)));
    // LOGGED, not asserted (the lead's line of Dec 7, 2026, 1:52 PM MT): the programs the card is asked for, each
    // told by its fragment text's length and first uniforms, so a step's count has its owners beside it.
    await page.addInitScript(() => {
      const names = [];
      window.__programs = names;
      const kinds = new WeakMap();
      const createShader = WebGL2RenderingContext.prototype.createShader;
      WebGL2RenderingContext.prototype.createShader = function typed(type) { const shader = createShader.call(this, type); if (shader) kinds.set(shader, type); return shader; };
      const shaderSource = WebGL2RenderingContext.prototype.shaderSource;
      const LIBRARY = ['viewMatrix', 'cameraPosition', 'isOrthographic', 'modelMatrix', 'modelViewMatrix', 'projectionMatrix', 'normalMatrix'];
      WebGL2RenderingContext.prototype.shaderSource = function named(shader, source) {
        if (kinds.get(shader) === 0x8b30) {
          const text = String(source);
          const uniforms = [...text.matchAll(/\buniform\s+(?:(?:highp|mediump|lowp)\s+)?\w+\s+(\w+)/g)].map((found) => found[1]).filter((one) => !LIBRARY.includes(one));
          names.push(`${text.length} chars (${uniforms.slice(0, 5).join(' ') || 'no uniform'})`);
        }
        return shaderSource.call(this, shader, source);
      };
    });
    const programsNow = () => page.evaluate(() => window.__programs.slice());
    // Fault 154's tail (the lead's ruling of Dec 7, 2026, 12:40 PM MT): while no door is walked behind a cover the
    // first frame makes everything in one draw, and this live page holds the thread until it has. MEASURED on the
    // build machine (it draws in software): about 34 s on tree e85ebaf9, 11 s on gate 2's build (tree a3090d58), 3 s
    // with the caller of the doors in. The wait was 60 s for the gate on tree e85ebaf9; with the sky's door head in
    // the tree (take 41, c035bead) it is 30 s again by the lead's ruling, and with the caller of the doors in this
    // head (src/app/warm.ts and main.tsx walk the doors behind the cover) it stays 30 s; the seconds are printed, so
    // the next growth is seen before it is red.
    const askedAt = Date.now();
    await page.goto(`${origin}${leveled('/index.html#/map')}`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 30000 });
    record.wholeWindowAnsweredSeconds = (Date.now() - askedAt) / 1000;
    console.log(`every-address: the whole window's live page ${leveled('/index.html#/map')} at 1194 by 792 answered ${record.wholeWindowAnsweredSeconds.toFixed(1)} s after it was asked for (the wait is 30 s)`);
    await page.evaluate(() => window.drawn.ready);
    // THE STEPS ARE READ ON A DRAWN PAGE (the lead's ruling of Dec 7, 2026, 1:22 PM MT). A page that answers still
    // stands behind its cover (src/app/preloader.ts): a size set there draws no layout, so it measured none. The
    // check waits here for the cover's end and the world's first frame, and says the answer two ways: to the
    // cover's first paint (the browser's own `first-paint`) and to the first drawn frame of the world. The cover's
    // end is its list met, never a clock (`PRELOADER_MOST_SECONDS`, 8 s, is what a card is judged by and the log
    // says whether it was passed; the cover's own limit, `PRELOADER_LEFT_ALONE_SECONDS`, 30 s, takes the hairline
    // away and the log says whether the end came before it). This wait is the check's own patience and no limit
    // of the page's: the build machine draws in software. The 30 s of every step below stand as they were.
    const COVER_WAIT_MS = 120000;
    const coverEnded = await page.waitForFunction(() => {
      const pre = typeof window.drawn.preloader === 'function' ? window.drawn.preloader() : null;
      return (pre === null || pre.ended === true) && document.getElementById('pre') === null && window.drawn.info().framesDrawn >= 1;
    }, null, { timeout: COVER_WAIT_MS, polling: 100 }).then(() => true, () => false);
    const drawnSeconds = (Date.now() - askedAt) / 1000;
    const cover = await page.evaluate(() => {
      const pre = typeof window.drawn.preloader === 'function' ? window.drawn.preloader() : null;
      const paint = performance.getEntriesByType('paint').find((entry) => entry.name === 'first-paint');
      return { firstPaintSeconds: paint ? paint.startTime / 1000 : null, frames: window.drawn.info().framesDrawn, stoodSeconds: pre ? pre.stoodSeconds : null, late: pre ? pre.late : null, listed: pre ? pre.listed.length : null, met: pre ? pre.met.length : null, unmet: pre ? pre.unmet : null, coverMet: pre ? pre.coverMet ?? null : null, firstDrawSeconds: pre ? pre.firstDrawSeconds ?? null : null };
    });
    const programsAtCover = await programsNow();
    record.wholeWindowCover = { ended: coverEnded, drawnSeconds, programs: programsAtCover.length, ...cover };
    const stood = cover.stoodSeconds === null ? 'no cover on this page' : `the cover stood ${cover.stoodSeconds.toFixed(1)} s of the page's clock (${cover.stoodSeconds <= 8 ? 'inside' : 'over'} the 8 s a card is judged by; ${cover.stoodSeconds <= 30 ? 'before' : 'after'} the cover's own limit of 30 s), ${cover.met} of ${cover.listed} of its list met${cover.unmet && cover.unmet.length > 0 ? ` (not met: ${cover.unmet.join(', ')})` : ''}, coverMet ${cover.coverMet}`;
    console.log(`every-address: the whole window's page, the answer two ways: the cover's first paint ${cover.firstPaintSeconds === null ? 'not told by the browser' : `${cover.firstPaintSeconds.toFixed(1)} s`}; the first drawn frame of the world ${coverEnded ? `${drawnSeconds.toFixed(1)} s after the page was asked for` : `NOT SEEN in ${COVER_WAIT_MS / 1000} s`} (${cover.frames} frames drawn; the first frame's draw held the page ${cover.firstDrawSeconds === null ? '?' : cover.firstDrawSeconds.toFixed(1)} s); ${coverEnded ? "the wait ended by the cover's end" : "the wait ended by the check's own limit"}; ${stood}`);
    if (!coverEnded) failures.push(`whole window: the cover had not ended and no frame of the world was drawn ${COVER_WAIT_MS / 1000} s after the page was asked for (${stood})`);
    const stepSeconds = [];
    let inHand = null;
    let programsSeen = programsAtCover.length;
    const layoutAt = async (width, height) => {
      const from = Date.now();
      inHand = { size: `${width}x${height}`, from };
      await page.setViewportSize({ width, height });
      await page.waitForFunction((w) => window.innerWidth === w, width);
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      const programs = (await programsNow()).slice(programsSeen);
      programsSeen += programs.length;
      stepSeconds.push({ size: `${width}x${height}`, seconds: (Date.now() - from) / 1000, programs });
      return page.evaluate(() => `${document.querySelector('[data-interface]').dataset.layout} ${document.querySelector('[data-interface]').dataset.route}`);
    };
    // A step whose wait ends is named with its seconds before the check ends red: the steps before it stay read.
    const steps = await (async () => [await layoutAt(1194, 792), await layoutAt(1310, 792), await layoutAt(1324, 792), await layoutAt(1290, 792), await layoutAt(1276, 792), await layoutAt(393, 852), await layoutAt(704, 396), await layoutAt(300, 300)])().catch((error) => {
      console.log(`every-address: the whole window's steps, a wait ended at the step to ${inHand.size} after ${((Date.now() - inHand.from) / 1000).toFixed(1)} s; read before it: ${stepSeconds.map((step) => `${step.size} ${step.seconds.toFixed(1)} s, ${step.programs.length} programs${step.programs.length > 0 ? ` [${step.programs.join(' | ')}]` : ''}`).join('; ') || 'none'}`);
      throw error;
    });
    const want = ['ipad map', 'ipad map', 'desktop map', 'desktop map', 'ipad map', 'iphone map', 'short map', 'glance map'];
    if (JSON.stringify(steps) !== JSON.stringify(want)) failures.push(`whole window: ${JSON.stringify(steps)}`);
    // D734 (faults row 474): a part is counted when it has ink (words, or a drawn element with a box) or takes a
    // pointer (an element in it with a box whose pointer-events is not none). The picture's spoken name
    // (`own:picture`, src/ui/screens/shared/picture.tsx) has neither: no ink and no pointer, so it is not counted.
    const glance = await page.evaluate(() => {
      const boxed = (el) => { const box = el.getBoundingClientRect(); return box.width > 0 && box.height > 0; };
      const counted = (part) => {
        if ((part.textContent ?? '').trim() !== '') return true;
        const inside = [part, ...part.querySelectorAll('*')];
        if (inside.some((el) => el.matches('svg, img, canvas') && boxed(el))) return true;
        return inside.some((el) => boxed(el) && getComputedStyle(el).pointerEvents !== 'none');
      };
      const parts = Array.from(document.querySelectorAll('[data-interface] [data-part]'));
      return { counted: parts.filter(counted).map((part) => part.dataset.part), bare: parts.filter((part) => !counted(part)).map((part) => part.dataset.part) };
    });
    if (glance.counted.length !== 1) failures.push(`Glance holds ${glance.counted.length} parts with ink or a pointer (${glance.counted.join(', ') || 'none'}); it has no controls`);
    if (glance.bare.some((name) => name !== 'own:picture')) failures.push(`Glance holds a part with no ink and no pointer that is not the picture's name: ${glance.bare.join(', ')}`);
    for (const problem of problems) failures.push(`whole window: ${problem}`);
    record.wholeWindow = steps;
    record.wholeWindowStepSeconds = stepSeconds;
    console.log(`every-address: the whole window's eight steps on the drawn page, seconds from the size set until two ticks of the display later (each wait is 30 s): ${stepSeconds.map((step, at) => `${step.size} ${steps[at]} ${step.seconds.toFixed(1)} s`).join('; ')}`);
    // A program asked for between a step's size set and two ticks later is that step's; one asked for later, in a frame drawn after, is the next step's.
    const late = (await programsNow()).slice(programsSeen);
    console.log(`every-address: the whole window's programs, LOGGED: ${programsAtCover.length} asked for until the cover's end and the first frame; then by step: ${stepSeconds.map((step) => `${step.size} ${step.programs.length}${step.programs.length > 0 ? ` [${step.programs.join(' | ')}]` : ''}`).join('; ')}; after the last step ${late.length}${late.length > 0 ? ` [${late.join(' | ')}]` : ''}`);
    await context.close();
  }
  // setAddress moves the interface with the picture.
  if (runs('set-address')) {
    blocksRun += 1;
    const { page, context } = await openAt('ipad', `/index.html?${CAPTURE}&size=ipad#/`);
    await page.evaluate(() => window.drawn.setAddress('/storm?size=ipad', null, 0));
    const seen = await page.evaluate(readPage);
    if (seen.route !== 'storm' || seen.backPill?.text !== 'Map') failures.push(`setAddress: ${seen.route}, ${seen.backPill?.text}`);
    // An address with nothing to show falls back whole: a Storm address where the values hold no storm is the
    // Map's, its controls with it (iPhone: the tab pill lit on Map, no Back pill over the Map's title).
    {
      const quiet = await openAt('iphone', `/index.html?${CAPTURE}&size=iphone&kind=fog#/storm`);
      const fell = await quiet.page.evaluate(readPage);
      record.noStorm = { route: fell.route, lit: fell.lit, back: fell.backPill?.text ?? null, title: fell.title, hash: await quiet.page.evaluate(() => location.hash) };
      if (fell.route !== 'map' || fell.backPill || fell.lit !== 'Map' || !fell.tabPill) failures.push(`kind=fog#/storm on iPhone: the frame stands on ${fell.route}, lit ${fell.lit}, Back pill ${fell.backPill?.text ?? 'none'}; wanted the Map whole`);
      if (!record.noStorm.hash.startsWith('#/storm')) failures.push(`kind=fog#/storm: the address was changed to ${record.noStorm.hash}`);
      // Fault 151: the STAGE falls back with the frame. The page hands the runtime `staged`, so the picture under
      // the Map's type is the Map's own: the runtime tells the Map's box (it tells one on the Map's stage alone),
      // and the still is the Map address's still byte for byte. A Storm address that holds a warned storm (the
      // shipped day) keeps Storm's stage and Storm's frame.
      const stageOf = (at) => at.page.evaluate(() => window.drawn.info().mapBox !== null);
      const fellStill = await quiet.page.screenshot({ type: 'png' });
      const fellStage = await stageOf(quiet);
      const map = await openAt('iphone', `/index.html?${CAPTURE}&size=iphone&kind=fog#/map`);
      const mapStill = await map.page.screenshot({ type: 'png' });
      const warned = await openAt('iphone', `/index.html?${CAPTURE}&size=iphone#/storm`);
      const warnedSeen = await warned.page.evaluate(readPage);
      const warnedStage = await stageOf(warned);
      record.noStorm.stage = { map: fellStage, sameAsTheMap: fellStill.equals(mapStill), bytes: fellStill.length, warned: { route: warnedSeen.route, map: warnedStage } };
      if (!fellStage) failures.push('kind=fog#/storm on iPhone: the frame is the Map\'s and the stage is not (the runtime tells no Map box)');
      if (!fellStill.equals(mapStill)) failures.push(`kind=fog#/storm on iPhone: the still is not the still of kind=fog#/map (${fellStill.length} and ${mapStill.length} bytes)`);
      if (warnedSeen.route !== 'storm' || warnedStage) failures.push(`#/storm of the shipped day on iPhone: the frame stands on ${warnedSeen.route} and the stage is ${warnedStage ? 'the Map\'s' : 'Storm\'s'}; wanted Storm, whole`);
      for (const problem of [...quiet.problems, ...map.problems, ...warned.problems]) failures.push(`no storm: ${problem}`);
      await map.context.close();
      await warned.context.close();
      await quiet.context.close();
    }
    // The film's names: `ui=0` draws no interface at all; `touch` is told back through `info()`; both leave when the address does.
    const faces = () => page.evaluate(() => document.querySelectorAll('[data-interface]').length);
    await page.evaluate(() => window.drawn.setAddress('/?size=ipad&ui=0', null, 0));
    if ((await faces()) !== 0) failures.push('ui=0: the interface is still drawn');
    await page.evaluate(() => window.drawn.setAddress('/?size=ipad&touch=now,down&ahead=1.5', null, 0));
    const touched = await page.evaluate(() => window.drawn.info().touch);
    record.touch = touched;
    if ((await faces()) !== 1) failures.push('after ui=0 the interface did not come back');
    if (!touched || touched.control !== 'now' || touched.state !== 'down') failures.push(`touch=now,down: info().touch is ${JSON.stringify(touched)}`);
    // A part a screen marks `data-touch="now"` (here a mark put in by the test: the stand-in Now has none) wears the
    // pressed look while the finger is down or drags, not once it is up, and `info().touch` gives its centre.
    const marked = async (state) => {
      await page.evaluate((to) => window.drawn.setAddress(`/?size=ipad&touch=now,${to}`, null, 0), state);
      return page.evaluate(() => {
        const face = document.querySelector('[data-interface]');
        let mark = face.querySelector('[data-touch="now"]');
        if (!mark) {
          mark = document.createElement('span');
          mark.dataset.touch = 'now';
          mark.textContent = 'NOW';
          // The stand-in mark reads its white as the type does (D74): its own share, moved to the look's by how far the look has gone.
          mark.style.cssText = 'position:absolute;left:100px;top:200px;width:40px;height:20px;--type-white:1;color:rgb(255 255 255 / calc(var(--type-white) + (var(--look-white, var(--type-white)) - var(--type-white)) * var(--look, 0)))';
          face.append(mark);
        }
        // The centre is read from the mark itself: a real screen may mark its own part (the ring's NOW label), which the test must not assume is absent.
        const box = mark.getBoundingClientRect();
        const face0 = (document.querySelector('[data-frame="app"]') ?? face).getBoundingClientRect();
        // The look is worn by the type inside the mark (D74): the mark's first piece of type, or the mark itself when it is the type.
        return { colour: getComputedStyle(mark.querySelector('*') ?? mark).color, touch: window.drawn.info().touch, centre: { x: box.left + box.width / 2 - face0.left, y: box.top + box.height / 2 - face0.top } };
      });
    };
    await marked('up');
    const looks = { down: await marked('down'), drag: await marked('drag'), up: await marked('up') };
    record.touchLooks = looks;
    // Pressed dims: 80% of the white the type has at rest, whatever that is (SCREENS.md 4; src/ui/controls/look.ts).
    const whiteOf = (colour) => ((parts) => (parts.length > 3 ? parts[3] : 1))(colour.match(/[\d.]+/g).map(Number));
    for (const state of ['down', 'drag']) if (Math.abs(whiteOf(looks[state].colour) - 0.8 * whiteOf(looks.up.colour)) > 0.004) failures.push(`touch=now,${state}: the marked part is ${looks[state].colour}, not the pressed look (80% of ${looks.up.colour})`);
    if (looks.up.colour !== 'rgb(255, 255, 255)') failures.push(`touch=now,up: the marked part is ${looks.up.colour}`);
    if (!near(looks.down.touch?.x ?? -1, looks.down.centre.x) || !near(looks.down.touch?.y ?? -1, looks.down.centre.y)) failures.push(`touch=now,down: the centre told is ${JSON.stringify(looks.down.touch)}, the mark's is ${looks.down.centre.x}, ${looks.down.centre.y}`);
    await page.evaluate(() => document.querySelector('[data-interface] [data-touch="now"]')?.remove());
    await page.evaluate(() => window.drawn.setAddress('/?size=ipad', null, 0));
    // `touch=ring`: the point of light is the picture's, so its place is the stage's formula: on the ring of iPad and
    // iPhone a point inside the frame that moves with the hours held ahead; on Desktop, which has no ring, none.
    {
      const ringAt = async (address) => {
        await page.evaluate((to) => window.drawn.setAddress(to, null, 0), address);
        return page.evaluate(() => window.drawn.info().touch);
      };
      const now = await ringAt('/?size=ipad&touch=ring,down');
      const ahead = await ringAt('/?size=ipad&touch=ring,drag&ahead=1.5');
      const phone = await ringAt('/?size=iphone&touch=ring,down&ahead=3');
      const desk = await ringAt('/?size=desktop&touch=ring,down&ahead=1.5');
      record.ringTouch = { now, ahead, phone, desk };
      const inside = (at, W, H) => at && typeof at.x === 'number' && typeof at.y === 'number' && at.x > 0 && at.x < W && at.y > 0 && at.y < H;
      if (!inside(now, 1194, 834) || !inside(ahead, 1194, 834)) failures.push(`touch=ring on iPad: ${JSON.stringify(now)}, ahead 1.5 ${JSON.stringify(ahead)}`);
      else {
        // 1.5 hours are 45 degrees of a clock face: the two points and the ring's centre make that angle.
        if (near(now.x, ahead.x, 1) && near(now.y, ahead.y, 1)) failures.push('touch=ring: the point does not move with the hours ahead');
        if (ahead.state !== 'drag' || ahead.control !== 'ring') failures.push(`touch=ring,drag: ${JSON.stringify(ahead)}`);
      }
      if (!inside(phone, 393, 852)) failures.push(`touch=ring on iPhone: ${JSON.stringify(phone)}`);
      if (!desk || desk.x !== null || desk.y !== null) failures.push(`touch=ring on Desktop (no ring): ${JSON.stringify(desk)}`);
      await page.evaluate(() => window.drawn.setAddress('/?size=ipad', null, 0));
    }
    if ((await page.evaluate(() => window.drawn.info().touch)) !== null) failures.push('no touch in the address, but info().touch is not null');
    await context.close();
  }
});

record.failures = failures;
record.screenFindings = screenFindings;
record.toldByTheOldRule = toldByTheOldRule;
console.log(`every-address: parts that are not controls: ${screenFindings.length} findings (the 8 px rule on every pair told ${toldByTheOldRule})`);
if (screenFindings.length > 0) console.log(`every-address: ${screenFindings.length} findings on parts that are not controls (not failed here), in every-address.json under screenFindings`);
if (limit) clearTimeout(limit);
if (PLAN.name !== null) record.part = { name: PLAN.name, addresses: opened, blocks: PLAN.blocks, seconds: Number(sinceS()), limitS: PLAN.limitS };
// A part's record stands beside the whole's and never in its place.
writeFileSync(join(OUT, PLAN.name === null ? 'every-address.json' : `every-address-${PLAN.name}.json`), `${JSON.stringify(record, null, 2)}\n`);
if (failures.length > 0) {
  console.error(failures.join('\n'));
  if (PLAN.name !== null) console.log(partLine(failures.length));
  console.error(`every-address: ${failures.length} failed`);
  process.exit(1);
}
if (PLAN.name !== null) console.log(partLine(0));
else console.log(`every-address: ${SCREENS.length} addresses on ${SIZES.length} frames, ${record.stills} stills in out/work/${OUT_NAME}/, ${WORLD ? 'over the world' : 'diag=interface'}, no console error`);
