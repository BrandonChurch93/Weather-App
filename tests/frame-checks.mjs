// The frame's own checks in a browser, apart from the slow every-address
// check. Run alone with
//   node tests/frame-checks.mjs            (uses dist/; add --build to build first)
// One page to a size, moved from address to address without a reload, so
// the heavy picture is built three times and not fifty. It checks:
//   - SCREENS.md 5: each of the eleven states, forced by `state=`, shows exactly its words on the three frames;
//   - SCREENS.md 9: no control without a name, the order of focus and one title on all 17 addresses;
//     focus returns to the control that opened Search;
//   - screen 15: the screen underneath is behind Search on Desktop and iPad, a plain dark ground on iPhone;
//   - SCREENS.md 10: the review menu, every setting as an address query, on the three layouts; never in capture;
//   - Addresses: the frame's time is what the interface reads in capture.
//   - SCREENS "Moving the map": the Map's fingers tell the runtime's hand, and the rested view is written by replace.
//   - D197, D214: the tab pill's lit inner pill travels over 1 beat between tabs, page and canvas alike, the lit word
//     turning at the half of it; it fades under reduced motion.
// Stills go to out/work/frame-checks/ with a record, frame-checks.json.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { LAUNCH_FLAGS, findBrowser, withApp } from '../tools/lib/browser.mjs';
import { ROOT, readJson } from '../tools/lib/facts.mjs';
import { readPng } from '../tools/lib/png.mjs';
import { AT_REST, byMotion, ranOut } from './by-motion.mjs';

if (process.argv.includes('--build')) {
  const build = spawnSync(process.execPath, ['tools/build.mjs'], { cwd: ROOT, stdio: 'inherit' });
  if (build.status !== 0) process.exit(build.status ?? 1);
}

const config = readJson('config/showcase.json');
const OUT = join(ROOT, 'out', 'work', 'frame-checks');
// The longest a page may take to load or load again, ms: stated on every `goto` and `reload` of this file, so that a
// slow tree on a machine with no graphics card does not trip the library's own 30 s (the lead's order of Dec 6, 2026,
// about 10:45 AM MT; one reload took 32.5 s on the lead's machine).
const LOAD_MS = 120000;
/** The longest a live Map is waited on for a place chip, ms: the chips stand once the land is whole (fault 128 A), which on a rig whose frame takes seconds is some thirty frames after the land's file is in. The wait ends when a chip stands. */
const CHIP_WAIT_MS = 300000;
/**
 * The warnings a live Map is fed in the two finger cases (the lead's D1322 and D1323 of Dec 13, 2026). Both cases open a
 * visitor's page, which asks the forecast service for the active warnings every minute, and a city under a warning is the
 * storm's chip on Rain: a press on it opens Storm (kit/spec/SCREENS.md lines 440 to 444; src/ui/screens/map.tsx, the
 * chips' press). So the chip a case took, and what a tap on it did, followed the weather by the minute (MEASURED Dec 13,
 * 2026, 1:26 PM MT: the two tap lines red on lake-jackson-tx under KHGX.SV.W.0116). The warnings' ask alone is answered
 * here, from tests/fixtures/alerts-khgx-sv-0116.json: the service's own reply of Dec 13, 2026, 20:41:40 UTC (1:41:40 PM
 * MT; saved by TOOLS), one Severe Thunderstorm Warning of NWS Houston/Galveston over Brazoria, Texas, with its polygon as
 * sent: the warning that put lake-jackson-tx among the iPhone Map's five chips. Its times alone are moved to the hour of
 * the run (sent five minutes ago, ending in 45 minutes, in the reply's own offset), so the warning stands whenever the
 * check runs. Every other ask is answered from a recording too (D1335, below).
 */
const WARNED = readJson('tests/fixtures/alerts-khgx-sv-0116.json');
const ALERTS_ASK = /^https:\/\/api\.weather\.gov\/alerts\/active(\?|$)/;
const warningsAt = (now) => {
  const central = (ms) => new Date(ms - 6 * 3600000).toISOString().replace(/\.\d{3}Z$/, '-06:00');
  const reply = JSON.parse(JSON.stringify(WARNED));
  reply.updated = new Date(now).toISOString().replace(/\.\d{3}Z$/, '+00:00');
  for (const feature of reply.features) {
    const p = feature.properties;
    for (const name of ['sent', 'effective', 'onset']) p[name] = central(now - 5 * 60000);
    for (const name of ['expires', 'ends']) p[name] = central(now + 45 * 60000);
    if (Array.isArray(p.parameters?.eventEndingTime)) p.parameters.eventEndingTime = [central(now + 45 * 60000)];
  }
  return reply;
};
/**
 * The wire of the two finger cases (the lead's D1335 of Dec 13, 2026): with the warnings alone fed, one run still
 * failed on a live ask of the data repository (its index.json answered once with no Access-Control-Allow-Origin). So the
 * cases read no live service at all: every ask a page makes off its own host is answered from the recording in
 * tests/fixtures/wire-map-rain/ (index.json names the instant it was recorded at and each address with its file, as the
 * services sent them), and an ask the recording does not hold is refused and fails the case by name. The page's clock
 * is set to the recording's instant and runs on from there, so the forecast's hours and the fields are read as on that
 * hour whenever the check runs; the warnings' times are moved to that clock.
 * A new recording is made by this file itself: FRAME_CHECKS_WIRE=record node tests/frame-checks.mjs, on a build, at 32
 * to 50 minutes past an hour (the field read is the nearest whole hour's, and it must not turn inside a run);
 * FRAME_CHECKS_WIRE=record:<folder> makes one folder's alone. While recording, a folder is emptied when first used, an
 * address not yet held is asked of the live service once and kept, and each page rests 20 s before it is closed, so the
 * asks that follow its last step are held too. Nothing else differs between the two ways.
 * The four other cases that open a visitor's page (the lead's D1349: the pointer on the stage, calls, under and the
 * drawer's visitor's page) read tests/fixtures/wire-live-desktop/ the same way, the warnings' ask too as the service
 * sent it (no warned chip is asked of them). That folder was recorded on Dec 13, 2026, from 4:39 to 4:45 PM Mountain
 * Time (its index.json: 2026-12-13T23:39:11.000Z); the page's clock in those four cases is that instant (D1454).
 */
const WIRE_ASKED = process.env.FRAME_CHECKS_WIRE ?? '';
const wireRecorded = (name) => WIRE_ASKED === 'record' || WIRE_ASKED === `record:${name}`;
const WIRE_RECORDING = WIRE_ASKED === 'record' || WIRE_ASKED.startsWith('record:');
const WIRE_STAMP = new Date(Math.floor(Date.now() / 1000) * 1000).toISOString();
if (WIRE_RECORDING) {
  const minute = new Date().getUTCMinutes();
  if (minute < 32 || minute > 50) {
    console.error(`frame-checks: a recording is made at 32 to 50 minutes past an hour, not at ${minute}`);
    process.exit(1);
  }
}
const wires = new Map();
/** One recording by its folder's name: where it lies, its index, its instant and the addresses it holds. */
const wireOf = (name) => {
  if (!wires.has(name)) {
    const folder = join(ROOT, 'tests', 'fixtures', name);
    const recording = wireRecorded(name);
    if (recording) {
      rmSync(folder, { recursive: true, force: true });
      mkdirSync(folder, { recursive: true });
    }
    const index = recording ? { recorded: WIRE_STAMP, asks: [] } : readJson(`tests/fixtures/${name}/index.json`);
    wires.set(name, { folder, recording, index, at: Date.parse(index.recorded), held: new Map(index.asks.map((ask) => [ask.url, ask])) });
  }
  return wires.get(name);
};
/**
 * Sets the page's clock to the recording's instant and answers its asks off its own host from the recording; counts them.
 * `warned`: the warnings' ask is answered from the fixture of the warned chip (the finger cases); else from the recording.
 */
const feedWire = async (page, own, name = 'wire-map-rain', warned = true) => {
  const wire = wireOf(name);
  const fed = { asks: 0, warnings: 0, notHeld: [], recorded: wire.index.recorded };
  const began = Date.now();
  const cors = { 'access-control-allow-origin': '*' };
  await page.clock.install({ time: new Date(wire.at) });
  await page.route((url) => url.origin !== own, async (route) => {
    const url = route.request().url();
    fed.asks += 1;
    if (warned && ALERTS_ASK.test(url)) {
      fed.warnings += 1;
      await route.fulfill({ status: 200, contentType: 'application/geo+json', headers: cors, body: JSON.stringify(warningsAt(wire.at + Date.now() - began)) });
      return;
    }
    if (wire.recording && !wire.held.has(url)) {
      const answer = await route.fetch().catch(() => null);
      if (answer !== null && !wire.held.has(url)) {
        const body = await answer.body();
        const type = answer.headers()['content-type'] ?? 'application/octet-stream';
        const file = `${createHash('sha1').update(url).digest('hex').slice(0, 16)}.${/json/.test(type) ? 'json' : /png/.test(type) ? 'png' : 'bin'}`;
        writeFileSync(join(wire.folder, file), body);
        const held = { url, status: answer.status(), type, file, bytes: body.length };
        wire.held.set(url, held);
        wire.index.asks.push(held);
        writeFileSync(join(wire.folder, 'index.json'), `${JSON.stringify(wire.index, null, 2)}\n`);
      }
    }
    const held = wire.held.get(url);
    if (!held) {
      fed.notHeld.push(url);
      await route.abort();
      return;
    }
    await route.fulfill({ status: held.status, contentType: held.type, headers: cors, body: readFileSync(join(wire.folder, held.file)) });
  });
  return fed;
};
/** Says what a case's page asked of its recording; the line of a case whose page asked for what the recording does not hold. */
const wireFails = (what, fed) => {
  console.log(`${what}: ${fed.asks} asks off the page's own host ${WIRE_RECORDING ? 'sent on to the services and recorded at' : 'answered from the recording of'} ${fed.recorded}, ${fed.notHeld.length} not held`);
  return fed.notHeld.length > 0 ? [`${what}: the page asked for ${fed.notHeld.length} addresses the recording does not hold (${fed.notHeld.slice(0, 3).join(', ')})`] : [];
};
/** While a recording is made a page rests before it is closed, so the asks after its last step are held too. */
const wireRest = async (page) => {
  if (WIRE_RECORDING) await page.waitForTimeout(20000);
};
mkdirSync(OUT, { recursive: true });
const SIZES = ['desktop', 'ipad', 'iphone'];
const ADDRESSES = [
  '', 'tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon',
  'map?layer=rain', 'map?layer=temperature', 'map?layer=wind', 'map?layer=cloud',
  'storm', 'warning', 'search', 'places', 'sources',
];
/**
 * The exact words of SCREENS.md 5, by state and route, with the showcase day held by the value source
 * (values stored, location on, a storm with an end time). A plain list is the words; `note` is how the
 * data note must start, or null for none. The same states with nothing stored are in tests/states.test.ts.
 */
const READING = 'Reading the sky.';
const STATES = {
  'first-open': { '': [READING], 'map?layer=rain': [READING], places: [READING], wind: [] },
  loading: { '': [READING], 'map?layer=rain': [READING], places: [READING], search: [] },
  'location-off': { search: ['Location is off. Search a city instead.'], '': [] },
  'outside-us': { search: ['No forecast for where you are. Search a city instead.'], '': [] },
  offline: { '': { words: [], note: 'No connection' }, wind: { words: [], note: 'No connection' } },
  stale: { '': [], places: [] },
  'source-down': { '': [], 'map?layer=rain': [] },
  'no-storm': { places: ['Quiet everywhere.'], storm: [], warning: [] },
  'no-places': { places: ['Search a city to add it here.'], '': [] },
  'no-match': { search: ['No city by that name.', 'Try a city in the United States.'], '': [] },
  'storm-ended': { storm: ['Ended 11:00 PM EDT'], '': [] },
};

const failures = [];
// The data note on a screen that is no longer the stand-in is the screen's to draw (`props.state.note`, marked
// `data-state-note`): told here, not failed, until its owner draws it.
const screenFindings = [];
const OWN_SCREENS = new Set(['wind', 'humidity', 'pressure', 'sun', 'moon']);
const record = { names: {}, states: {}, review: {}, behind: {}, focus: {}, time: {}, stills: [] };

/**
 * The parts of the screen a mark of a device bar lies on (the device bars in a move, below). Boxes are in px of the frame, from
 * its top left. ONLY THE PART OF THE MARK INSIDE THE FRAME IS JUDGED, and with nothing of the mark inside the frame there is no
 * cross: the frame's pane shows nothing past its own box (src/ui/Shell.module.css, `overflow: hidden`; read from the page on
 * every run as `cut`). The lead's ruling D443 item 4 of Dec 10, 2026, 9:57 PM MT. Before it a mark wholly under the frame's foot
 * was still told as lying on a part whose box reached past that foot. That early word is kept as `unseen`: the parts whose own
 * box crosses the mark's where none of the mark is inside the frame. It is printed as a NOTE and is never a failure.
 */
const liesOn = (parts, mark, height) => {
  if (mark === null) return { on: [], unseen: [] };
  const top = Math.max(0, mark.top), bottom = Math.min(height, mark.bottom);
  const across = parts.filter((r) => r.right > mark.left && r.left < mark.right);
  if (bottom > top) return { on: across.filter((r) => r.bottom > top && r.top < bottom).map((r) => r.name), unseen: [] };
  return { on: [], unseen: across.filter((r) => r.bottom > mark.top && r.top < mark.bottom).map((r) => r.name) };
};
/**
 * Three named cases of that rule (the ruling's term b), judged before any page is opened. Each is the home bar and the tab pill
 * of the move ipad to iphone with `chrome=1` as MEASURED on the capture road on Dec 10, 2026 (the lab's read of every twentieth
 * of the move): the frame's height, the home bar's box and the pill's.
 */
const NAMED_BARS = [
  // The pill in two parts (lab340pd 5a90aeeb): the frame ends at 837.9 px and the home bar begins at 842.1, wholly out of sight.
  { name: 'PD at share 0.3', height: 837.9, home: { top: 842.1, bottom: 847.1, left: 443.5, right: 577.5 }, pill: { name: 'tab-pill', top: 824.1, bottom: 868.1, left: 394, right: 627 }, red: false },
  // One pill (219619aa): 2 px of the home bar are inside the frame and the pill is across them.
  { name: 'J2 at share 0.5', height: 843, home: { top: 841, bottom: 846, left: 329.8, right: 463.8 }, pill: { name: 'tab-pill', top: 807.4, bottom: 851.4, left: 280.3, right: 513.2 }, red: true },
  // The same build one twentieth earlier: 0.3 px of the home bar are inside the frame and the pill is across them.
  { name: 'J2 at share 0.45', height: 841.6, home: { top: 841.3, bottom: 846.3, left: 359.7, right: 493.7 }, pill: { name: 'tab-pill', top: 822.7, bottom: 866.7, left: 310.2, right: 543.2 }, red: true },
];
for (const one of NAMED_BARS) {
  const { on, unseen } = liesOn([one.pill], one.home, one.height);
  if ((on.length > 0) !== one.red) failures.push(`device bars, the named case ${one.name}: the home bar ${on.length > 0 ? 'lies on the pill' : 'does not lie on the pill'}, the rule says ${one.red ? 'it does' : 'it does not'}`);
  if (!one.red && unseen.length !== 1) failures.push(`device bars, the named case ${one.name}: the early word is not kept as a note (${unseen.length} parts noted, 1 crosses the home bar out of sight)`);
  console.log(`device bars, the named case ${one.name}: frame ${one.height} px high, the home bar from ${one.home.top} to ${one.home.bottom} px, the pill from ${one.pill.top} to ${one.pill.bottom} px: ${on.length > 0 ? 'the home bar lies on the pill' : 'no cross'}${unseen.length > 0 ? ' (NOTE: they cross out of sight)' : ''}, the rule says ${one.red ? 'a cross' : 'no cross'}`);
}

const read = () => {
  const face = document.querySelector('[data-interface]');
  const live = (el) => !el.closest('[inert]');
  const nameOf = (el) =>
    (el.getAttribute('aria-label') || (el.labels && el.labels.length ? el.labels[0].textContent : '') || el.getAttribute('placeholder') || el.textContent || '').trim();
  const rank = (el) => {
    const part = el.closest('[data-part]')?.dataset.part ?? '';
    if (el.closest('[data-review]')) return 5;
    return { 'back-pill': 0, 'tab-pill': 1, 'search-field': 2, 'bottom-row': 4 }[part] ?? 3;
  };
  const controls = Array.from(face.querySelectorAll('button, a[href], input, select, textarea, [role="button"], [role="link"], [role="tab"], [role="slider"]')).filter(live);
  return {
    layout: face.dataset.layout,
    route: face.dataset.route,
    state: face.dataset.state ?? null,
    back: face.querySelector(':scope > [data-part="back-pill"]') !== null,
    controls: controls.map((el) => ({ of: el.dataset.control || el.dataset.reviewSetting || el.tagName, name: nameOf(el), stop: el.tabIndex >= 0, rank: rank(el) })),
    titles: face.querySelectorAll(':scope > [data-title]').length,
    title: face.querySelector(':scope > [data-title] h1')?.textContent ?? null,
    words: Array.from(face.querySelectorAll(':scope > [data-part] [data-state-words]')).map((el) => el.textContent),
    note: face.querySelector(':scope > [data-part] [data-state-note]')?.textContent ?? null,
    text: face.textContent,
    under: face.querySelector('[data-under]')?.dataset.under ?? null,
    underInert: face.querySelector('[data-under]')?.hasAttribute('inert') ?? null,
    dim: face.querySelector('[data-standin="search-dim"]') ? getComputedStyle(face.querySelector('[data-standin="search-dim"]')).backgroundColor : null,
    dimBy: face.querySelector('[data-standin="search-dim"]')?.dataset.dimBy ?? null,
    panelsBy: face.dataset.panels ?? null,
    underFilter: face.querySelector('[data-under]') ? getComputedStyle(face.querySelector('[data-under]')).filter : null,
    review: face.querySelector('[data-review]') ? { form: face.querySelector('[data-review]').dataset.reviewForm, width: face.querySelector('[data-review]').getBoundingClientRect().width, settings: Array.from(face.querySelectorAll('[data-review-setting]')).map((el) => el.dataset.reviewSetting) } : null,
    active: document.activeElement?.dataset?.control ?? (document.activeElement?.hasAttribute?.('data-title') ? 'title' : document.activeElement?.tagName ?? null),
    clock: face.querySelector('[data-chrome="status-bar"] span')?.textContent ?? null,
    href: decodeURIComponent(`${location.pathname}${location.search}${location.hash}`),
  };
};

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
  const open = async (size, url, viewport, wired = null) => {
    const preset = config.sizes[size];
    const context = await browser.newContext({ viewport: viewport ?? { width: preset.width, height: preset.height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const problems = [];
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(`console: ${message.text()}`);
    });
    page.on('pageerror', (error) => problems.push(`page: ${error}`));
    // A visitor's page of a case that names a recording reads it and no live service (D1349).
    const fed = wired ? await feedWire(page, origin, wired, false) : null;
    await page.goto(`${origin}${leveled(url)}`, { waitUntil: 'load', timeout: LOAD_MS });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
    await page.evaluate(() => window.drawn.ready);
    // And the cover gone (index.html, `#pre`): a visitor's page keeps `ready` with type and data in hand, while its
    // cover still stands, and a tap made then lands on the cover. Capture has no cover: this holds at once.
    await page.waitForFunction(() => document.getElementById('pre') === null, null, { timeout: 120000 });
    return { page, context, problems, fed };
  };
  // THE WAITS OF A REAL-TIME PAGE (fault 139). Live, motion goes on by no more than the cap a frame, so on a card
  // whose frame takes seconds a move of 4 beats is twenty frames and more, a minute of the wall, and the opening's
  // 8 beats are 80 frames. Each wait of this file for a move's end is bound to the page's motion (`byMotion` of
  // tests/by-motion.mjs: `MOVE_MOST_BEATS` of it at the most, the wall read only for a page that draws no frame).
  // A page whose lines do not judge the opening ends it by a key, as a visitor may (MOTION 9.3), and then stands.
  /** Waits by the page's motion until it stands with no opening and no move; a wait that ran out is a failure named `what`. */
  const stands = async (page, what) => {
    const wait = await byMotion(page, AT_REST);
    if (!wait.ok) failures.push(`${what}: the page did not come to rest, ${ranOut(wait)}`);
    return wait;
  };
  /** Ends the opening by a key and waits until the page stands. */
  const pastOpening = async (page, what) => {
    await page.keyboard.press('Shift');
    return stands(page, `${what}, after the key that ends the opening`);
  };
  /** Moves the open page to another address as a link would: no reload. */
  const move = async (page, url) => {
    await page.evaluate((next) => {
      history.pushState(null, '', next);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }, url);
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => done())));
    return page.evaluate(read);
  };
  // A still's own limit. The library's 30 s is a default, not a rule of the kit: on a machine with no
  // graphics card a live Desktop frame takes 7 to 9 s and a screenshot waits about three of them
  // (MEASURED by the lead, Dec 5, 2026, on the tenth and the eleventh join: 24 to 34 s). The page's other
  // waits in this file are 120 s; so is this one. What the checks assert is unchanged.
  const SHOT_MS = 120000;
  const still = async (page, name) => {
    const box = await page.evaluate(() => {
      const r = document.querySelector('[data-frame="app"]').getBoundingClientRect();
      return { x: r.left, y: r.top, width: r.width, height: r.height };
    });
    await page.screenshot({ path: join(OUT, `${name}.png`), type: 'png', clip: box, timeout: SHOT_MS });
    record.stills.push(`${name}.png`);
  };

  for (const size of SIZES) {
    const base = `/index.html?mode=capture&size=${size}`;
    const { page, context, problems } = await open(size, `${base}#/`);
    await page.evaluate(() => window.drawn.frame(0));

    // No control without a name; the order of focus; one title (SCREENS.md 9), on all 17 addresses.
    record.names[size] = {};
    for (const address of ADDRESSES) {
      const [route, query] = address.split('?');
      const seen = await move(page, `${base}${query ? `&${query}` : ''}#/${route}`);
      const label = `${size} /${address}`;
      record.names[size][address] = seen.controls.map((control) => `${control.of}=${control.name}`);
      if (seen.route !== (route || 'now')) failures.push(`${label}: drew ${seen.route}`);
      for (const control of seen.controls) if (!control.name) failures.push(`${label}: the control ${control.of} has no name`);
      if (seen.titles !== 1) failures.push(`${label}: ${seen.titles} title parts`);
      const stops = seen.controls.filter((control) => control.stop);
      for (let i = 1; i < stops.length; i += 1) {
        if (stops[i].rank < stops[i - 1].rank) failures.push(`${label}: focus reaches ${stops[i].of} after ${stops[i - 1].of}`);
      }
      if (seen.controls.length === 0 && !(size === 'iphone' && route === 'warning')) failures.push(`${label}: no control at all`);
      if (size === 'iphone' && route === 'search' && !seen.controls.some((control) => control.of === 'cancel' && control.name === 'Cancel')) failures.push(`${label}: no Cancel`);
    }

    // The eleven states, forced by address (SCREENS.md 5).
    record.states[size] = {};
    for (const [state, routes] of Object.entries(STATES)) {
      for (const [address, wanted] of Object.entries(routes)) {
        const words = Array.isArray(wanted) ? wanted : wanted.words;
        const [route, query] = address.split('?');
        const seen = await move(page, `${base}&state=${state}${query ? `&${query}` : ''}#/${route}`);
        const label = `${size} state=${state} /${address}`;
        record.states[size][`${state} /${address}`] = seen.words;
        if (seen.state !== state) failures.push(`${label}: the state in force is ${seen.state}`);
        // On /search the state's words are one plain sentence, whole and in order, in as many lines as pass the
        // list's glass (the lead's ruling D782, Dec 12, 2026, row 481: two lines on Desktop and iPad, DESIGN): the
        // words are compared joined by a space there; everywhere else line by line, as before.
        const same = route === 'search' ? seen.words.join(' ') === words.join(' ') : JSON.stringify(seen.words) === JSON.stringify(words);
        if (!same) failures.push(`${label}: shows ${JSON.stringify(seen.words)}, wanted ${JSON.stringify(words)}`);
        if (!Array.isArray(wanted) && !(seen.note ?? '').startsWith(wanted.note)) (OWN_SCREENS.has(address) ? screenFindings : failures).push(`${label}: the data note is ${JSON.stringify(seen.note)}, wanted one that starts ${JSON.stringify(wanted.note)}`);
        if (seen.text.includes('!')) failures.push(`${label}: an exclamation mark`);
        if (state === 'no-storm' && (route === 'storm' || route === 'warning') && seen.title !== 'Map') failures.push(`${label}: draws ${seen.title}, wanted the Map`);
        // The fall-back is whole: the Map's own controls, so no Back pill over the Map's title (the lead's line of 12:41 PM MT, Dec 5).
        if (state === 'no-storm' && (route === 'storm' || route === 'warning') && (seen.route !== 'map' || seen.back)) failures.push(`${label}: the frame stands on ${seen.route}${seen.back ? ' with a Back pill' : ''}, wanted the Map's controls and no Back pill`);
        if ((state === 'offline' && route === '') || (state === 'no-match' && route === 'search')) {
          await page.evaluate(() => window.drawn.frame(0));
          await still(page, `${size}-state-${state}`);
        }
      }
    }

    // Behind Search (screen 15).
    {
      const loaded = await move(page, `${base}#/search`);
      await move(page, `${base}#/wind`);
      await page.keyboard.press('/');
      const fromWind = await page.evaluate(read);
      record.behind[size] = { loaded: loaded.under, fromWind: fromWind.under, dim: fromWind.dim };
      if (size === 'iphone') {
        if (loaded.under !== null || fromWind.under !== null) failures.push(`${size}: a screen is drawn behind Search`);
        // Restated Dec 11, 2026: where the canvas draws Search's ground on a phone (`data-dim-by="canvas"`, src/ui/frame/dim.tsx) the page's
        // layer is clear by design; the plain navy is asked only where the page lays the ground itself. Before: the navy on every road.
        if (fromWind.dimBy !== 'canvas' && fromWind.dim !== 'rgb(11, 22, 38)') failures.push(`${size}: the ground behind Search is laid by the page and is ${fromWind.dim}`);
      } else {
        if (loaded.under !== 'now') failures.push(`${size}: Search by its address stands over ${loaded.under}, wanted Now`);
        if (fromWind.under !== 'wind' || fromWind.underInert !== true) failures.push(`${size}: Search from Wind stands over ${fromWind.under} (inert ${fromWind.underInert})`);
        // Who dims (METHOD part 15): the canvas, by the panel `search-dim` over the picture, the page dimming the interface underneath by the same share and laying no layer of its own; or the page's one flat layer (the named fallback).
        if (fromWind.panelsBy === 'canvas') {
          if (fromWind.dimBy !== 'canvas' || fromWind.dim !== 'rgba(0, 0, 0, 0)') failures.push(`${size}: the canvas draws the glass and the page's dim is ${fromWind.dim} by ${fromWind.dimBy}`);
          if (fromWind.underFilter !== 'brightness(0.66)') failures.push(`${size}: the interface under Search is dimmed by ${fromWind.underFilter}, wanted brightness(0.66)`);
          const handed = await page.evaluate(() => window.drawn.interfacePanels().panels.filter((panel) => panel.kind === 'dim').map((panel) => ({ id: panel.id, brightness: panel.brightness })));
          if (handed.length !== 1 || handed[0].id !== 'search-dim' || handed[0].brightness !== 0.66) failures.push(`${size}: the canvas is handed ${JSON.stringify(handed)} for the dim, wanted search-dim at 0.66`);
        } else if (fromWind.dimBy !== 'page' || fromWind.dim !== 'rgba(0, 0, 0, 0.34)') failures.push(`${size}: the dim is ${fromWind.dim} by ${fromWind.dimBy}`);
        if (fromWind.route !== 'search') failures.push(`${size}: "/" did not open Search`);
      }
      await page.keyboard.press('Escape');
    }

    // Focus returns to the control that opened Search; with none, to the title (SCREENS.md 9).
    {
      await move(page, `${base}#/wind`);
      const opener = size === 'iphone' ? 'search-button' : 'page:wind';
      await page.focus(`[data-control="${opener}"]`);
      if (size === 'iphone') await page.keyboard.press('Enter');
      else await page.focus('[data-part="search-field"] input');
      const inSearch = await page.evaluate(read);
      await page.keyboard.press('Escape');
      const after = await page.evaluate(read);
      await move(page, `${base}#/tonight`);
      await page.evaluate(() => document.activeElement?.blur?.());
      await page.keyboard.press('/');
      await page.keyboard.press('Escape');
      const bare = await page.evaluate(read);
      record.focus[size] = { opened: inSearch.route, back: `${after.route} ${after.active}`, fromNothing: `${bare.route} ${bare.active}` };
      if (inSearch.route !== 'search') failures.push(`${size}: Search did not open from ${opener}`);
      if (after.route !== 'wind' || after.active !== opener) failures.push(`${size}: after Search closed, focus is on ${after.active} at ${after.route}, wanted ${opener}`);
      if (bare.route !== 'tonight' || bare.active !== 'title') failures.push(`${size}: after Search closed with no opener, focus is on ${bare.active} at ${bare.route}`);
    }

    // The review menu is never in a capture frame (SCREENS.md 10).
    {
      const seen = await move(page, `${base}&review=1#/`);
      if (seen.review !== null) failures.push(`${size}: the review menu is drawn in capture`);
    }

    // The frame's time is what the interface reads in capture (Addresses, `time`).
    if (size === 'iphone') {
      await move(page, `${base}&chrome=1#/`);
      await page.evaluate(() => window.drawn.frame(0));
      const atFrame = await page.evaluate(read);
      await page.evaluate(() => window.drawn.setAddress('/?chrome=1&size=iphone', '2026-06-19T02:30:00Z', 0));
      const atSet = await page.evaluate(read);
      const info = await page.evaluate(() => window.drawn.info());
      record.time = { atFrame0: atFrame.clock, atSet: atSet.clock, worldTimeMinutes: info.worldTimeMinutes };
      if (atFrame.clock !== '7:42') failures.push(`time: the status bar reads ${atFrame.clock} at frame 0, wanted 7:42`);
      if (atSet.clock !== '8:30') failures.push(`time: the status bar reads ${atSet.clock} after world time 8:30 PM was set`);
    }
    for (const problem of problems) failures.push(`${size}: ${problem}`);
    await context.close();
  }

  // The review menu in the app as used (SCREENS.md 10): every setting is an address query, on the three layouts.
  for (const size of SIZES) {
    const { page, context, problems } = await open(size, `/index.html?review=1&size=${size}&data=showcase#/`, { width: 1440, height: 900 });
    const seen = await page.evaluate(read);
    const want = ['kind', 'time', 'minute', 'size', 'any-size', 'place', 'place-id', 'screen', 'layer', 'data', 'chrome', 'state'];
    const form = size === 'iphone' ? 'sheet' : 'panel';
    if (seen.review === null) failures.push(`review ${size}: no menu with review=1`);
    else {
      if (seen.review.form !== form) failures.push(`review ${size}: the menu is a ${seen.review.form}`);
      if (form === 'panel' && Math.abs(seen.review.width - 320) > 0.6) failures.push(`review ${size}: the panel is ${seen.review.width} px wide`);
      if (JSON.stringify(seen.review.settings) !== JSON.stringify(want)) failures.push(`review ${size}: settings ${JSON.stringify(seen.review.settings)}`);
      for (const control of seen.controls) if (!control.name) failures.push(`review ${size}: the control ${control.of} has no name`);
    }
    await still(page, `${size}-review`);
    const steps = [];
    const choose = async (setting, value, holds) => {
      await page.selectOption(`[data-review-setting="${setting}"]`, value);
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => done())));
      const now = await page.evaluate(read);
      steps.push(`${setting}=${value}: ${now.href}`);
      for (const piece of holds) if (!now.href.includes(piece)) failures.push(`review ${size}: ${setting}=${value} wrote ${now.href}, without ${piece}`);
      return now;
    };
    await choose('kind', 'thunderstorm', ['kind=thunderstorm']);
    await choose('time', '720', ['time=12:00']);
    await choose('place', 'atlanta-ga', ['place=atlanta-ga']);
    await choose('screen', 'wind', ['#/wind']);
    await choose('screen', 'map:temperature', ['#/map', 'layer=temperature']);
    await choose('layer', 'cloud', ['layer=cloud']);
    await choose('state', 'offline', ['state=offline']);
    await page.check('[data-review-setting="chrome"]');
    steps.push(`chrome: ${(await page.evaluate(read)).href}`);
    if (!(await page.evaluate(read)).href.includes('chrome=1')) failures.push(`review ${size}: device bars did not write chrome=1`);
    const lived = await choose('data', 'live', []);
    if (lived.href.includes('data=showcase') || lived.href.includes('kind=')) failures.push(`review ${size}: data=live wrote ${lived.href}`);
    const other = size === 'iphone' ? 'ipad' : 'iphone';
    const resized = await choose('size', other, [`size=${other}`]);
    if (resized.layout !== other) failures.push(`review ${size}: size=${other} draws the ${resized.layout} layout`);
    // R48: the backquote key hides and shows it.
    await page.evaluate(() => document.activeElement?.blur?.());
    await page.keyboard.press('`');
    const hidden = await page.evaluate(read);
    await page.keyboard.press('`');
    const shown = await page.evaluate(read);
    if (hidden.review !== null || shown.review === null) failures.push(`review ${size}: the backquote key did not hide and show the menu`);
    record.review[size] = steps;
    for (const problem of problems) failures.push(`review ${size}: ${problem}`);
    await context.close();
  }
  // The built page asks nothing outside its own folder (O28): it declares its own icons, files of its own folder, so the browser asks
  // the host's root for no `/favicon.ico`; every address its markup names is a data one or a path under its folder; and
  // a page opened from it sends no request to another host or for a favicon.
  {
    const html = readFileSync(join(ROOT, 'dist', 'index.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
    const named = [...html.matchAll(/\s(?:href|src)\s*=\s*"([^"]*)"/gi)].map((match) => match[1]);
    const leaves = named.filter((address) => !address.startsWith('data:') && (/^[a-z][a-z0-9+.-]*:/i.test(address) || address.startsWith('/') || address.split(/[?#]/)[0].split('/').includes('..')));
    const icons = [...html.matchAll(/<link\b[^>]*\brel="[^"]*\bicon\b[^"]*"[^>]*>/gi)].map((match) => match[0]);
    if (leaves.length > 0) failures.push(`the built page names addresses outside its own folder: ${leaves.join(', ')}`);
    // Restated Dec 11, 2026 (the stand-in `page-icon` ended). Old: one icon with a data address. New: the tab's icon and the home
    // screen's, each a file of the built page's own folder that is there; `leaves` above holds every address to the folder.
    const iconFiles = icons.map((icon) => (/href="([^"]*)"/.exec(icon) ?? [])[1] ?? '');
    if (icons.length !== 2 || iconFiles.some((file) => file.startsWith('data:') || !existsSync(join(ROOT, 'dist', file)))) failures.push(`the built page declares ${icons.length} icon(s) (${icons.join(' ')}); two files of its own folder keep the browser from asking the host's root`);
    const { page, context } = await open('desktop', '/index.html?size=desktop&data=showcase#/', { width: 1440, height: 900 });
    const asked = [];
    page.on('request', (request) => asked.push(request.url()));
    await page.reload({ waitUntil: 'load', timeout: LOAD_MS });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.info && window.drawn.info().framesDrawn > 0), null, { timeout: 120000 });
    const outside = asked.filter((url) => !url.startsWith('data:') && !url.startsWith('blob:') && (!url.startsWith(`${origin}/`) || /favicon/i.test(url)));
    if (outside.length > 0) failures.push(`the built page asked outside its own folder: ${outside.slice(0, 4).join(', ')}`);
    record.pageAsks = { named, icons, asked: asked.length, outside };
    console.log(`page: the built index.html names ${named.length} addresses, all its own folder's or data; ${icons.length} icon declared (${icons[0] ?? 'none'}); a page opened from it asked ${asked.length} addresses, ${outside.length} outside its origin or for a favicon`);
    await context.close();
  }
  // Without review=1 the page holds no element of the menu, and no key adds one.
  {
    const { page, context } = await open('desktop', '/index.html?size=desktop&data=showcase#/', { width: 1440, height: 900 });
    await page.keyboard.press('`');
    for (const key of ['r', 'R', 'F2', 'Escape']) await page.keyboard.press(key);
    const seen = await page.evaluate(read);
    if (seen.review !== null || (await page.evaluate(() => document.querySelector('[data-review]') !== null))) failures.push('the review menu is in a page without review=1');
    await context.close();
  }
  // Hover and pressed (D24, D74; MOTION 9.6), on a live page whose time is stepped by hand (Playwright's clock): the
  // state is the app's (`data-state`), set in the frame the pointer lands on; the look comes from motion time:
  // under the pointer the type is on its way a quarter beat later (three quarters of it, `settle`) and full white
  // at half a beat; pressed it is 80% white at once; let go, it is still on its way half a beat later and at rest
  // on the beat. A control that is a glass panel brightens by the same share: on the canvas where the canvas draws the
  // glass (the page then lays no lift), by the page's own white lift on the named fallback. The control's box never moves.
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const problems = [];
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(`console: ${message.text()}`);
    });
    page.on('pageerror', (error) => problems.push(`page: ${error}`));
    await page.clock.install({ time: new Date('2026-12-04T19:00:00Z') });
    await page.clock.pauseAt(new Date('2026-12-04T19:00:01Z'));
    // `gate=off`: stepped time, so every step must draw (src/app/frameGate.ts).
    await page.goto(`${origin}/index.html?size=desktop&data=showcase&diag=interface&gate=off#/wind`, { waitUntil: 'load', timeout: LOAD_MS });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
    await page.evaluate(() => window.drawn.ready);
    const beatMs = (await page.evaluate(() => window.drawn.info().barSeconds)) * 250;
    const step = (ms) => page.clock.fastForward(ms);
    const look = (control) =>
      page.evaluate((name) => {
        const el = document.querySelector(`[data-interface] [data-control="${name}"]`);
        const word = el.querySelector('span:not([data-target])') ?? el;
        const box = el.getBoundingClientRect();
        const colour = getComputedStyle(word).color;
        const parts = colour.match(/[\d.]+/g).map(Number);
        const glass = (getComputedStyle(el, '::before').backgroundColor.match(/[\d.]+/g) ?? []).map(Number);
        return {
          state: el.dataset.state,
          colour,
          white: parts.length > 3 ? parts[3] : 1,
          share: el.style.getPropertyValue('--look') === '' ? null : Number(el.style.getPropertyValue('--look')),
          glass: glass.length > 3 ? glass[3] : glass.length === 3 ? 1 : 0,
          bars: window.drawn.info().motionTime,
          // Who draws the glass (the frame's `data-panels`), and how far the Back pill's hover has come on the canvas (MOTION 9.6: the rim's 15%).
          panels: document.querySelector('[data-interface]').dataset.panels,
          canvasHover: ((touch) => (touch ? (touch.rimBrightness - 1) / 0.15 : 0))(window.drawn.touch.read('back-pill')),
          x: box.left + box.width / 2,
          y: box.top + box.height / 2,
          box: [box.left, box.top, box.width, box.height].join(','),
        };
      }, control);
    const about = (a, b, by = 0.004) => Math.abs(a - b) <= by;
    const pressLook = {};
    // Past the opening, so nothing else moves a part.
    await step(beatMs * 10);
    for (const control of ['tab:map', 'back', 'page:humidity']) {
      const label = `hover and pressed, ${control}`;
      await page.mouse.move(5, 5);
      await step(beatMs * 2);
      const rest = await look(control);
      await page.mouse.move(rest.x, rest.y);
      const landed = await look(control);
      await step(beatMs / 4);
      const onTheWay = await look(control);
      await step(beatMs / 4);
      const hover = await look(control);
      await page.mouse.down();
      const pressed = await look(control);
      await page.mouse.move(5, 5);
      await page.mouse.up();
      const letGo = await look(control);
      await step(beatMs / 2);
      const goingBack = await look(control);
      await step(beatMs / 2);
      const after = await look(control);
      pressLook[control] = { rest: rest.colour, landed: landed.colour, quarterBeat: [onTheWay.share, onTheWay.colour], hover: hover.colour, pressed: pressed.colour, letGo: letGo.colour, halfBeatAfter: [goingBack.share, goingBack.colour], after: after.colour, glass: [rest.glass, onTheWay.glass, hover.glass, pressed.glass, after.glass] };
      if (rest.state !== 'rest' || landed.state !== 'hover' || hover.state !== 'hover' || pressed.state !== 'pressed' || letGo.state !== 'rest' || after.state !== 'rest') failures.push(`${label}: states ${rest.state}, ${landed.state}, ${hover.state}, ${pressed.state}, ${letGo.state}, ${after.state}`);
      if (rest.share !== null) failures.push(`${label}: at rest the control writes a look (${rest.share})`);
      if (landed.colour !== rest.colour) failures.push(`${label}: in the frame the pointer lands on the type is ${landed.colour}, at rest ${rest.colour}`);
      if (onTheWay.share === null || !about(onTheWay.share, 0.75) || !about(onTheWay.white, rest.white + (1 - rest.white) * 0.75)) failures.push(`${label}: a quarter beat on, the look is ${onTheWay.share} and the type ${onTheWay.colour} (rest ${rest.colour})`);
      if (hover.colour !== 'rgb(255, 255, 255)' || hover.share !== 1) failures.push(`${label}: half a beat on, under the pointer, the type is ${hover.colour} (look ${hover.share})`);
      if (!about(pressed.white, 0.8) || pressed.bars !== hover.bars) failures.push(`${label}: pressed, in the same frame, the type is ${pressed.colour}`);
      if (!about(letGo.white, 0.8)) failures.push(`${label}: in the frame it is let go the type is ${letGo.colour}`);
      if (goingBack.share === null || goingBack.share === 0 || Math.abs(goingBack.share) > 0.5) failures.push(`${label}: half a beat after letting go the look is ${goingBack.share}`);
      if (after.colour !== rest.colour || after.share !== null) failures.push(`${label}: a beat after letting go the type is ${after.colour} (look ${after.share}), at rest it was ${rest.colour}`);
      if ([landed, onTheWay, hover, pressed, letGo, goingBack, after].some((one) => one.box !== rest.box)) failures.push(`${label}: the control moved (${rest.box} to ${hover.box} to ${pressed.box})`);
      const isGlass = control === 'back';
      if (isGlass && rest.panels === 'canvas') {
        // The canvas draws the Back pill's glass and its look (src/ui/frame/face.ts `pressedPanels`): the page lays no lift of its own,
        // and the hover the canvas reads comes in over the half beat and is gone a beat after the pointer left.
        if ([rest, onTheWay, hover, pressed, after].some((one) => one.glass !== 0)) failures.push(`${label}: the page lifts the glass the canvas draws (${[rest, onTheWay, hover, pressed, after].map((one) => one.glass).join(', ')})`);
        if (!(rest.canvasHover === 0 && onTheWay.canvasHover > 0.5 && onTheWay.canvasHover < 1 && about(hover.canvasHover, 1, 0.01) && Math.abs(after.canvasHover) < 0.06)) failures.push(`${label}: the canvas's hover of the pill is ${[rest, onTheWay, hover, pressed, letGo, goingBack, after].map((one) => one.canvasHover.toFixed(3)).join(', ')}`);
        pressLook[control].canvasHover = [rest, onTheWay, hover, pressed, letGo, goingBack, after].map((one) => Number(one.canvasHover.toFixed(3)));
      } else if (isGlass ? !(about(hover.glass, 0.03) && about(pressed.glass, 0.06) && about(onTheWay.glass, 0.0225) && rest.glass === 0 && after.glass === 0) : [rest, onTheWay, hover, pressed, after].some((one) => one.glass !== 0)) failures.push(`${label}: glass ${rest.glass}, ${onTheWay.glass}, ${hover.glass}, ${pressed.glass}, ${after.glass}`);
    }
    // A press that is let go off the control does nothing; the address is still Wind.
    if (!(await page.evaluate(() => location.hash)).startsWith('#/wind')) failures.push(`hover and pressed: the address moved to ${await page.evaluate(() => location.hash)}`);
    record.pressLook = pressLook;
    for (const problem of problems) failures.push(`hover and pressed: ${problem}`);
    console.log(`look: hover in half a beat (a quarter beat on: ${JSON.stringify(pressLook['tab:map'].quarterBeat)}), pressed in the frame, let go in 1 beat, on 3 controls by the page's stepped time`);
    // A part that wears a control's look (`ScreenPart.wears`): on Desktop Now the rows of the hours list wear the
    // look of the one control that covers them, `own:hours`. At each instant every such part carries the control's
    // own `--look` and `--look-white`, in the same frame; at rest neither writes any.
    await page.goto(`${origin}/index.html?size=desktop&data=showcase&diag=interface&gate=off#/now`, { waitUntil: 'load', timeout: LOAD_MS });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
    await page.evaluate(() => window.drawn.ready);
    // The address changed in the same page: the move from Wind runs on the stepped clock until Now stands.
    for (let beats = 0; beats < 160 && !(await page.evaluate(() => window.drawn.info().move === null && document.querySelector('[data-interface]')?.dataset.route === 'now' && document.querySelector('[data-interface] [data-control="own:hours"]') !== null)); beats += 4) await step(beatMs * 4);
    await step(beatMs * 4);
    const worn = () =>
      page.evaluate(() => {
        const wearers = [...document.querySelectorAll('[data-interface] [data-wears]')];
        const by = {};
        for (const el of wearers) {
          const control = document.querySelector(`[data-interface] [data-control="${el.dataset.wears}"]`);
          const of = (one) => (one ? [one.style.getPropertyValue('--look'), one.style.getPropertyValue('--look-white')].join('|') : 'none');
          (by[el.dataset.wears] ??= { control: of(control), state: control ? control.dataset.state : 'none', box: control ? (({ left, top, width, height }) => [left + width / 2, top + height / 2])(control.getBoundingClientRect()) : null, parts: [] }).parts.push(of(el));
        }
        return by;
      });
    const first = await worn();
    const names = Object.keys(first);
    record.wears = { controls: names, parts: names.map((name) => first[name].parts.length) };
    if (names.length === 0) screenFindings.push('no part of Desktop Now wears a control\'s look (`wears`): the frame writes it once a screen names one');
    for (const name of names) {
      const label = `wears ${name}`;
      const same = (what, got, wantShare) => {
        const one = got[name];
        if (!one || one.box === null) failures.push(`${label}, ${what}: the control it names is not on the page`);
        else if (one.parts.some((part) => part !== one.control)) failures.push(`${label}, ${what}: the control writes ${one.control} and its ${one.parts.length} parts ${[...new Set(one.parts)].join(' and ')}`);
        else if (wantShare !== undefined && !wantShare(one.control === '|' ? null : Number(one.control.split('|')[0]))) failures.push(`${label}, ${what}: the look is ${one.control}`);
        return one;
      };
      await page.mouse.move(5, 5);
      await step(beatMs * 2);
      const rest = same('at rest', await worn(), (share) => share === null);
      if (!rest || rest.box === null) continue;
      await page.mouse.move(rest.box[0], rest.box[1]);
      await step(beatMs / 4);
      same('a quarter beat under the pointer', await worn(), (share) => share !== null && about(share, 0.75));
      await step(beatMs / 4);
      same('half a beat under the pointer', await worn(), (share) => share === 1);
      await page.mouse.down();
      const pressed = same('pressed, in the frame', await worn(), (share) => share !== null && share > 0);
      if (pressed && pressed.state !== 'pressed') failures.push(`${label}: the control is ${pressed.state} under a press`);
      await page.mouse.move(5, 5);
      await page.mouse.up();
      await step(beatMs / 2);
      same('half a beat after letting go', await worn(), (share) => share !== null && share !== 0);
      await step(beatMs / 2);
      same('a beat after letting go', await worn(), (share) => share === null);
    }
    if (names.length > 0) console.log(`wears: ${names.map((name, at) => `${record.wears.parts[at]} parts wear ${name}`).join(', ')} on Desktop Now, each with the control's own look at rest, a quarter and half a beat under the pointer, pressed, and half a beat and a beat after letting go`);
    // The lift (`touch.release(undefined, over)` of src/app/pointer.ts): a mouse that pressed a thing with no hover told
    // of it before (it lay there as the page came, and did not move) and lifts while still over it leaves the thing in
    // its hover, counted from the press: full after half a beat held, in the frame of the lift and after it. Moved
    // away, the thing is at rest a beat later. The thing is the lit tab of Desktop Now, whose click goes nowhere.
    {
      const spot = await page.evaluate(() => {
        const el = document.querySelector('[data-interface] [data-control="tab:now"]');
        const box = el.getBoundingClientRect();
        return { x: box.left + box.width / 2, y: box.top + box.height / 2, thing: el.closest('[data-part]')?.dataset.part ?? null };
      });
      if (spot.thing === null) failures.push('the lift: the lit tab is in no part of the frame');
      else {
        await page.mouse.move(spot.x, spot.y);
        await page.reload({ waitUntil: 'load', timeout: LOAD_MS }); // 32.5 s on the lead's machine with no graphics card (Dec 6), past the library's own 30 s
        await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
        await page.evaluate(() => window.drawn.ready);
        await step(beatMs * 10);
        const hover = () => page.evaluate((thing) => ((touch) => (touch ? Number(((touch.rimBrightness - 1) / 0.15).toFixed(3)) : 0))(window.drawn.touch.read(thing)), spot.thing);
        const before = await hover();
        await page.mouse.down();
        await step(beatMs / 2);
        const held = await hover();
        await page.mouse.up();
        const lifted = await hover();
        await step(beatMs / 4);
        const quarterOn = await hover();
        await step(beatMs);
        const beatOn = await hover();
        await page.mouse.move(5, 5);
        await step(beatMs / 4);
        await step(beatMs);
        const away = await hover();
        record.lift = { thing: spot.thing, hover: { before, held, lifted, quarterOn, beatOn, away } };
        if (before !== 0) screenFindings.push(`the lift: the page told the hover of ${spot.thing} before any press (${before}); the lift then proves nothing of its own`);
        if (!about(lifted, 1, 0.01) || !about(quarterOn, 1, 0.01) || !about(beatOn, 1, 0.01)) failures.push(`the lift: over ${spot.thing} as the mouse lifts, its hover is ${lifted}, a quarter beat on ${quarterOn}, a beat on ${beatOn}; held it was ${held}, before ${before}`);
        if (Math.abs(away) > 0.06) failures.push(`the lift: a beat and a quarter after the pointer left ${spot.thing} its hover is ${away}`);
        if (!(await page.evaluate(() => location.hash)).startsWith('#/now')) failures.push(`the lift: the address moved to ${await page.evaluate(() => location.hash)}`);
        console.log(`the lift: a mouse lifted over ${spot.thing} (hover before the press ${before}, held half a beat ${held}) leaves its hover at ${lifted} in the frame, ${quarterOn} a quarter beat on, ${beatOn} a beat on; a beat and a quarter after it left, ${away}`);
      }
    }
    await context.close();
  }
  // The hours' hand and the time bar are the runtime's, handed to the screens (`props.hours`, `props.timeBar`):
  // the frame drawn after a drag reads the hour the hand shows; after `play()` on the Map the knob has left NOW.
  {
    const { page, context, problems } = await open('desktop', '/index.html?size=desktop&data=showcase#/', { width: 1440, height: 900 });
    // These lines judge the hand and the bar, not the opening: it is ended by a key.
    await pastOpening(page, 'hours and time bar');
    const shown = () => page.evaluate(() => document.querySelector('[data-interface]').dataset.hourShown ?? null);
    const frames = (n) => page.evaluate((count) => new Promise((done) => { let left = count; const step = () => (left-- > 0 ? requestAnimationFrame(step) : done()); step(); }), n);
    const atRest = await shown();
    const nowHour = await page.evaluate(() => window.drawn.hours.nowHour());
    await page.evaluate(() => window.drawn.hours.drag(window.drawn.hours.nowHour() + 3, window.drawn.hours.nowHour() + 23));
    await frames(4);
    const dragged = await shown();
    record.hours = { atRest, nowHour, dragged };
    if (atRest !== null) failures.push(`hours: at rest the interface reads ${atRest}, wanted nothing`);
    // The time now goes on while the frames are drawn (a frame of the world takes seconds here): the hand is read against the time now after them.
    const nowAfter = await page.evaluate(() => window.drawn.hours.nowHour());
    if (dragged === null || !(Number(dragged) > nowHour && Number(dragged) <= nowAfter + 3.001)) failures.push(`hours: after a drag 3 hours on from ${nowHour} (${nowAfter} after the frames) the interface reads ${dragged}`);
    await page.evaluate(() => window.drawn.hours.letGo());
    await page.evaluate(() => { location.hash = '#/map'; });
    // The move to the Map (and the hand's way back to now before it) ends by the page's motion, not within 60 s of the wall.
    const onMap = await byMotion(page, () => document.querySelector('[data-interface]').dataset.route === 'map' && !document.querySelector('[data-interface]').dataset.move);
    if (!onMap.ok) failures.push(`time bar: the move to the Map did not end, ${ranOut(onMap)}`);
    const knobAtRest = await page.evaluate(() => document.querySelector('[data-interface]').dataset.timeBar ?? null);
    await page.evaluate(() => window.drawn.timeBar.play());
    // Counted in the page's MOTION, not in ticks or in seconds (the lead's ruling of Dec 7, 2026, 4:57 AM MT, fault 181's rows; before it twelve
    // ticks, the lead's merge fix, O9). The knob leaves NOW on the next whole beat after the press (src/motion/hand.ts, `timeBarPlay`), so up to
    // one beat of motion goes by first. Live, motion goes on by no more than the cap a drawn frame (fault 139), and on a card whose frame takes
    // seconds the frame gate passes one frame in three ticks: twelve ticks then hold four frames, 0.4 beats (MEASURED on this machine's software
    // drawing: 2.3 s a frame, the knob left NOW at the tenth frame, 1.0 beat on). The knob must have left NOW within TIME_BAR_LEAVES_BEATS of the
    // page's motion: that one beat, and as much again for the frame the interface reads the bar late by. The wall is read only for a page that
    // draws no frame (`byMotion`, as every wait of this file).
    const TIME_BAR_LEAVES_BEATS = 2;
    const leftNow = await byMotion(page, () => Number(document.querySelector('[data-interface]').dataset.timeBar) > 0, undefined, TIME_BAR_LEAVES_BEATS);
    const moved = leftNow.ok;
    record.timeBar = { atRest: knobAtRest, moved, moveToMap: onMap, leftNow };
    if (Number(knobAtRest) !== 0) failures.push(`time bar: at rest the knob is ${knobAtRest} hours from NOW`);
    if (!moved) failures.push(`time bar: after play() the knob never left NOW, ${ranOut(leftNow, TIME_BAR_LEAVES_BEATS)}`);
    for (const problem of problems) failures.push(`hours and time bar: ${problem}`);
    await context.close();
  }
  // D58 (MOTION 9.3), as ruled Dec 11, 2026, 8:16 AM MT (A of the gate of adf42e78): inside a move between two sizes this
  // check judges what is DRAWN, in pixels, and not the layout's name. Both ways between Desktop and iPad, on capture's
  // road, the interface's view in a window of 1440 by 900, at the instants 0 to 2 bars in steps of 1/60 bar:
  //   1. the move's first instant is the left address drawn alone: no pixel of the page's still differs;
  //   2. the instant the move has ended is the arrived address drawn alone at that time: no pixel differs;
  //   3. no instant between is a cut: from one instant to the next no edge of a part's box, seen in both, goes further than
  //      SIZE_MOVE_STEP_PX, and no part's share seen (its opacity with its parents') changes by more than SIZE_MOVE_STEP_SEEN;
  //      a part that is in one instant and not in the other counts as seen 0 where it is not.
  // And, as before: the interface is as wide as the pane at every instant, and the move has at least 3 instants inside it.
  // THE BOUNDS are named from the carry as MEASURED on Dec 11, 2026 (the same page and sweep; lab scripts out/work/f2): on
  // lab340mend 8adfefb3 the furthest an edge went in one step was 36.15 px (Desktop to iPad, the first step) and 22.49 px
  // (iPad to Desktop), where the pane itself went up to 10.68 px; a part came or went by a third a step at the most. On
  // tree 37 (939550c6), which lays the next layout whole at the 1300 px boundary, one step took an edge 871.51 px and
  // 927.15 px and brought parts whole. A count of changed pixels does not tell the two apart (type that moves 2 px changes
  // most of its pixels: up to 34,860 px in a step of the carry, 54,678 in the cut's, 61,525 from the left address to the
  // arrived), so a step is judged by places and by how much is seen.
  {
    const SIZE_MOVE_STEP_PX = 48;
    const SIZE_MOVE_STEP_SEEN = 0.5;
    /** Under this share a part is not seen: a part that faint has no place to judge. */
    const SIZE_MOVE_SEEN = 0.02;
    const { page, context, problems } = await open('desktop', '/index.html?mode=capture&diag=interface&size=desktop#/', { width: 1440, height: 900 });
    const seenNow = () => {
      const parts = {};
      for (const element of document.querySelectorAll('[data-part]')) {
        const box = element.getBoundingClientRect();
        let opacity = 1;
        for (let one = element; one && one !== document.body; one = one.parentElement) opacity *= Number(getComputedStyle(one).opacity);
        if (box.width > 0 && box.height > 0) parts[element.getAttribute('data-part')] = { left: box.left, top: box.top, right: box.right, bottom: box.bottom, seen: opacity };
      }
      // Desktop's one hours line is not a part inside a move: each row draws its own piece of it (src/ui/screens/now/desktop.tsx,
      // `moving`), every piece a `[data-trace]`. `line` is the least seen of the pieces standing outside the line's own part.
      let line = null;
      for (const element of document.querySelectorAll('[data-trace]')) {
        if (/^(was:)?own:trace$/.test(element.closest('[data-part]')?.getAttribute('data-part') ?? '')) continue;
        let opacity = 1;
        for (let one = element; one && one !== document.body; one = one.parentElement) opacity *= Number(getComputedStyle(one).opacity);
        line = line === null ? opacity : Math.min(line, opacity);
      }
      const info = window.drawn.info();
      return { parts, line, width: info.format.width, faceWidth: document.querySelector('[data-interface]').getBoundingClientRect().width, move: info.move ? info.move.share : null };
    };
    const at = (from, to, bars) =>
      page.evaluate(async ({ from, to, bars, read }) => {
        await window.drawn.setMove({ from: `/?size=${from}`, to: `/?size=${to}`, startedAtBars: 0 }, null, bars);
        return { bars, ...(new Function(`return (${read})()`))() };
      }, { from, to, bars, read: seenNow.toString() });
    const aloneAt = (size, bars) =>
      page.evaluate(async ({ size, bars, read }) => {
        await window.drawn.setAddress(`/?size=${size}`, null, bars);
        return { bars, ...(new Function(`return (${read})()`))() };
      }, { size, bars, read: seenNow.toString() });
    /** The page's still as pixels (tools/lib/png.mjs), kept in the checks' folder under `name`. */
    const picture = async (name) => {
      const file = join(OUT, `size-move-${name}.png`);
      await page.screenshot({ path: file, type: 'png', timeout: SHOT_MS });
      return readPng(file);
    };
    /** How many pixels of two stills differ at all; every pixel where their sizes differ. */
    const apart = (a, b) => {
      if (a.width !== b.width || a.height !== b.height) return Math.max(a.width * a.height, b.width * b.height);
      let count = 0;
      for (let i = 0; i < a.data.length; i += 4) if (a.data[i] !== b.data[i] || a.data[i + 1] !== b.data[i + 1] || a.data[i + 2] !== b.data[i + 2]) count += 1;
      return count;
    };
    // Which part of the instant before is this one. At the move's first step the frame hands the layout left's parts on
    // under `was:<name>` and lays the arriving layout's under the plain names, unseen: so `was:<name>` is the part that was
    // `<name>`, and a plain name beside a `was:` of itself that was not there before is a new part, come from nothing.
    const visible = (one, name) => one.parts[name] !== undefined && one.parts[name].seen > SIZE_MOVE_SEEN;
    const earlier = (a, b, name) => {
      if (name.startsWith('was:')) return a.parts[name] !== undefined ? name : a.parts[name.slice(4)] !== undefined ? name.slice(4) : null;
      if (a.parts[name] === undefined) return null;
      return b.parts[`was:${name}`] !== undefined && a.parts[`was:${name}`] === undefined ? null : name;
    };
    /** The hours' one line where its part comes or goes: what the rows' own pieces showed of it in the other instant. */
    const lineOf = (other, name) => (/^(was:)?own:trace$/.test(name) && other.line !== null ? other.line : 0);
    /** One step: the furthest an edge of a part seen in both instants went, CSS px, and the most a part's share seen changed. */
    const stepOf = (a, b) => {
      const step = { bars: b.bars, far: 0, farPart: '', seen: 0, seenPart: '' };
      const kept = new Set();
      for (const name of Object.keys(b.parts)) {
        const from = earlier(a, b, name);
        if (from !== null) kept.add(from);
        const p = from !== null ? a.parts[from] : null, q = b.parts[name];
        const change = Math.abs((p ? p.seen : lineOf(a, name)) - q.seen);
        if (change > step.seen) Object.assign(step, { seen: change, seenPart: name });
        if (p === null || !visible(a, from) || !visible(b, name)) continue;
        const far = Math.max(Math.abs(p.left - q.left), Math.abs(p.top - q.top), Math.abs(p.right - q.right), Math.abs(p.bottom - q.bottom));
        if (far > step.far) Object.assign(step, { far, farPart: name });
      }
      for (const name of Object.keys(a.parts)) {
        const change = Math.abs(a.parts[name].seen - lineOf(b, name));
        if (!kept.has(name) && change > step.seen) Object.assign(step, { seen: change, seenPart: name });
      }
      return step;
    };
    record.sizeMove = {};
    for (const [from, to] of [['desktop', 'ipad'], ['ipad', 'desktop']]) {
      const key = `${from} to ${to}`;
      await aloneAt(from, 0);
      const left = await picture(`${from}-${to}-left-alone`);
      const seen = [];
      for (let i = 0; i <= 120; i += 1) seen.push(await at(from, to, i / 60));
      const moving = seen.filter((one) => one.move !== null);
      const endAt = seen.findIndex((one, i) => i > 0 && one.move === null && seen[i - 1].move !== null);
      if (moving.length < 3) failures.push(`size move ${key}: only ${moving.length} instants inside the move`);
      await at(from, to, 0);
      const firstApart = apart(left, await picture(`${from}-${to}-first`));
      if (firstApart !== 0) failures.push(`size move ${key}: the move's first instant is not the left address drawn alone: ${firstApart} px of the still differ`);
      let endApart = null;
      if (endAt < 0) failures.push(`size move ${key}: the move had not ended at 2 bars`);
      else {
        await at(from, to, endAt / 60);
        const ended = await picture(`${from}-${to}-ended`);
        await aloneAt(to, endAt / 60);
        endApart = apart(ended, await picture(`${from}-${to}-arrived-alone`));
        if (endApart !== 0) failures.push(`size move ${key}: the instant the move has ended (${(endAt / 60).toFixed(4)} bars) is not the arrived address drawn alone: ${endApart} px of the still differ`);
      }
      const steps = seen.slice(1, endAt < 0 ? seen.length : endAt + 1).map((one, i) => stepOf(seen[i], one));
      const far = steps.reduce((most, one) => (one.far > most.far ? one : most), steps[0]), most = steps.reduce((top, one) => (one.seen > top.seen ? one : top), steps[0]);
      for (const one of steps.filter((step) => step.far > SIZE_MOVE_STEP_PX).slice(0, 3)) failures.push(`size move ${key}: a cut at ${one.bars.toFixed(4)} bars: an edge of "${one.farPart}" went ${one.far.toFixed(2)} px in one step, over ${SIZE_MOVE_STEP_PX} px`);
      for (const one of steps.filter((step) => step.seen > SIZE_MOVE_STEP_SEEN).slice(0, 3)) failures.push(`size move ${key}: a cut at ${one.bars.toFixed(4)} bars: "${one.seenPart}" came or went by ${one.seen.toFixed(3)} of itself in one step, over ${SIZE_MOVE_STEP_SEEN}`);
      for (const one of moving.filter((instant) => Math.abs(instant.faceWidth - instant.width) > 0.5).slice(0, 3)) failures.push(`size move ${key}: at ${one.bars} bars the pane is ${one.width} wide, the interface ${one.faceWidth} wide`);
      record.sizeMove[key] = { instants: moving.length, endBars: endAt < 0 ? null : endAt / 60, firstApart, endApart, far: { px: far.far, part: far.farPart, bars: far.bars }, seen: { share: most.seen, part: most.seenPart, bars: most.bars }, widths: [...new Set(moving.map((one) => one.width))] };
      console.log(`size move ${key}: ${moving.length} instants inside; first instant ${firstApart} px from the left address alone; ended at ${endAt < 0 ? 'no instant' : `${(endAt / 60).toFixed(4)} bars`}, ${endApart} px from the arrived address alone; in one step the furthest edge ${far.far.toFixed(2)} px ("${far.farPart}", ${far.bars.toFixed(4)} bars; at the most ${SIZE_MOVE_STEP_PX}), the most seen changed ${most.seen.toFixed(3)} ("${most.seenPart}", ${most.bars.toFixed(4)} bars; at the most ${SIZE_MOVE_STEP_SEEN})`);
    }
    // An address alone at the same width is its own layout: a capture frame does not remember the frame before it.
    await page.evaluate(() => window.drawn.setAddress('/?size=1290x815', null, 0));
    const alone = await page.evaluate(() => document.querySelector('[data-interface]').dataset.layout);
    record.sizeMove.alone = alone;
    if (alone !== 'ipad') failures.push(`size move: an address alone at 1290 x 815, after a move that left Desktop, is ${alone}, wanted ipad`);
    for (const problem of problems) failures.push(`size move: ${problem}`);
    await context.close();
  }
  // THE SAME RULING'S NEXT LINE (the lead, Dec 11, 2026, 9:38 AM MT, ruling 2): THE FIRST STOP OF A LIVE CHANGE OF SIZE DRAWS
  // THE WORLD OVER THE WHOLE WINDOW. On the LIVE WINDOW road (a visitor's page, `level=high`, sunny at noon, read as
  // tests/size-slide.mjs reads it: the display's ticks are kept once the walk of the doors is over, and let through one at a
  // time), an iPad's window of 1194 by 834 at rest is made an iPhone's, 393 by 852, in one step. STOP 0 is what stands when the
  // walk has ended and no tick has drawn; STOP 1 is the first frame a tick draws after it. THE WORLD'S DRAWN HEIGHT AT STOP 0
  // is read in pixels: the rows of the window in which stop 0's picture is the picture stop 1 carries on, read in the two strips
  // SIZE_STOP0_STRIP px wide that begin 2 px inside the window's left and right edges (no type stands there), their mean
  // difference a channel no more than SIZE_STOP0_LEVELS. It is held against the window's height: SIZE_STOP0_SHARE of its rows
  // at the least. What stands for the world and is not its picture (a ground of the sky's colours, a copy of the frame before
  // laid small with its edge drawn out) does not count as the world drawn.
  // THE WORLD'S CLOCK IS HELD FOR BOTH STILLS (the lead's ruling D1058, Dec 13, 2026): a still of this page takes seconds, and the
  // world of Sunny at noon moves in them, so two stills a tick apart differed by more than 4 levels in the horizon's and the sea's rows (186 to 274) and the count
  // moved with the world's time (831 to 835 of 852 rows on one build). `__hold()` stops the page's clock (`performance.now`, the one the live
  // clock reads: src/core/liveClock.ts) two frames before the window is made the iPhone's, so the frame the walk leaves and the frame
  // the first tick draws are one instant of the world, and what differs between the stills is what was not the world's picture.
  // WHAT THE HOLD ALSO STOPS, so nobody reads more into this line: every reader of that clock stands with it. The walk of the doors
  // (src/app/main.tsx, `warmUp`) has no end of a turn by time; the frame gate (src/app/frameGate.ts, `mayDraw`) measures a card that
  // took no time and holds no tick back; the level's rule (src/app/level.ts) cannot step, and this page names its level besides.
  // None of them draws another picture at the two stops, but a fault of theirs that comes by time does not show here: their own
  // tests hold them. The page is closed at the block's end, so the hold is never let go.
  {
    const SIZE_STOP0_STRIP = 10;
    const SIZE_STOP0_LEVELS = 4;
    // 0.995 (848 of 852 rows) with the clock held, where the count no longer moves with the world's time; it was 0.98 (835 rows) while it did.
    // The lead's term (D1081, Dec 13, 2026): three reads on the cover head's own build read 852 of 852. MEASURED: nine reads of 852 on three builds.
    const SIZE_STOP0_SHARE = 0.995;
    const FROM = { width: 1194, height: 834 }, TO = { width: 393, height: 852 };
    const context = await browser.newContext({ viewport: FROM, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const problems = [];
    page.on('pageerror', (error) => problems.push(`page: ${error}`));
    // The display's ticks, kept once a walk is over and the page has drawn `__until` frames: `__go(n)` lets n more be drawn (tests/size-slide.mjs, `park`).
    await page.addInitScript(() => {
      const own = window.requestAnimationFrame.bind(window);
      const kept = [];
      const real = window.performance.now.bind(window.performance);
      let heldAt = null;
      window.performance.now = () => (heldAt === null ? real() : heldAt);
      window.__hold = () => { heldAt = real(); return heldAt; };
      window.__park = false;
      window.__until = Infinity;
      const frames = () => (window.drawn && window.drawn.info ? window.drawn.info().framesDrawn : 0);
      const ended = () => Boolean(window.drawn && window.drawn.warm && window.drawn.warm().ended);
      window.requestAnimationFrame = (step) => own((at) => {
        if (window.__park && ended() && frames() >= window.__until) { kept.push(step); return; }
        step(at);
      });
      window.__go = (n) => { window.__until = frames() + n; for (const step of kept.splice(0)) own(step); };
    });
    await page.goto(`${origin}/index.html?level=high#/now?kind=sunny&time=12:00`, { waitUntil: 'load', timeout: LOAD_MS });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready && window.drawn.warm && window.drawn.info), null, { timeout: 120000 });
    const now = () => page.evaluate(() => {
      const info = window.drawn.info(), canvas = document.querySelector('canvas');
      return { frames: info.framesDrawn, move: info.move ?? null, opening: (info.opening ?? null) !== null, ended: window.drawn.warm().ended, gone: document.getElementById('pre') === null, canvas: canvas ? `${canvas.width}x${canvas.height}` : null };
    });
    const STOP0_WAIT_MS = 300000;
    const until = async (done, what) => {
      for (const from = Date.now(); ;) {
        const one = await now();
        if (await done(one)) return one;
        if (Date.now() - from > STOP0_WAIT_MS) throw new Error(`size stop 0: waited ${STOP0_WAIT_MS / 1000} s for ${what}; frames ${one.frames}`);
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    };
    let rested = null, keyed = false;
    await until(async (one) => {
      if (!(one.gone && one.ended && one.frames >= 1)) return false;
      if (!keyed) { await page.keyboard.press('Shift'); keyed = true; }
      const again = await now();
      if (rested === null && !again.opening && again.move === null) rested = again.frames;
      return rested !== null && again.frames >= rested + 2;
    }, 'two frames at rest');
    // The clock is held, then two more frames are drawn at the held instant, so the picture at rest is that instant's before the size changes.
    const heldFrom = await page.evaluate(() => { window.__hold(); return window.drawn.info().framesDrawn; });
    await until((one) => one.frames >= heldFrom + 2, 'two frames at the held instant');
    const sizeWas = await page.evaluate(() => { window.__park = true; window.__until = 0; const canvas = document.querySelector('canvas'); return `${canvas.width}x${canvas.height}`; });
    await page.setViewportSize(TO);
    const walked = await until((one) => one.ended && one.canvas !== null && one.canvas !== sizeWas, 'the walk\'s end');
    const still = async (name) => {
      const file = join(OUT, `${name}.png`);
      await page.screenshot({ path: file, type: 'png', timeout: 120000 });
      return readPng(file);
    };
    const stop0 = await still('size-stop0');
    // Row 568, the words (the lead's D1349 of Dec 13, 2026): the jump's first frame is the layout arrived at, whole. MEASURED on a visitor's own
    // window before the mend: the ring and the day row stood and the hours round the ring and the seven days had no words until the move's
    // last quarter. Each hour's and each day's part of the page is read: how much of it is seen, by its own and its parents' opacity.
    const worded = await page.evaluate(() => {
      const parts = [...document.querySelectorAll('[data-part^="hour:"], [data-part^="day:"]')].map((el) => {
        let seen = 1;
        for (let up = el; up && up !== document.body; up = up.parentElement) seen *= Number(getComputedStyle(up).opacity);
        return { name: el.getAttribute('data-part'), seen, words: el.textContent.trim().length };
      });
      return { hours: parts.filter((part) => part.name.startsWith('hour:')).length, days: parts.filter((part) => part.name.startsWith('day:')).length, faint: parts.filter((part) => part.seen < 1 || part.words === 0).map((part) => `${part.name} ${part.seen.toFixed(2)}`) };
    });
    record.sizeMove.stop0Words = worded;
    console.log(`size stop 0: ${worded.hours} hours and ${worded.days} days of the page, ${worded.faint.length} of them not whole${worded.faint.length ? ` (${worded.faint.slice(0, 4).join(', ')})` : ''}`);
    if (worded.hours < 1 || worded.days !== 7) failures.push(`size stop 0: the page holds ${worded.hours} hours and ${worded.days} days at the first stop, wanted the ring's hours and 7 days`);
    if (worded.faint.length > 0) failures.push(`size stop 0: at the first stop of a jump (iPad 1194 x 834 to iPhone 393 x 852) ${worded.faint.length} of the hours' and days' words are not whole (${worded.faint.slice(0, 4).join(', ')})`);
    await page.evaluate(() => window.__go(1));
    await until((one) => one.frames >= walked.frames + 1, 'the first frame after the walk');
    const stop1 = await still('size-stop1');
    let drawn = 0;
    if (stop0.width === stop1.width && stop0.height === stop1.height) {
      for (let y = 0; y < stop0.height; y += 1) {
        let sum = 0, count = 0;
        for (const from of [2, stop0.width - 2 - SIZE_STOP0_STRIP]) for (let x = from; x < from + SIZE_STOP0_STRIP; x += 1) for (let c = 0; c < 3; c += 1) {
          const at = (y * stop0.width + x) * 4 + c;
          sum += Math.abs(stop0.data[at] - stop1.data[at]);
          count += 1;
        }
        if (sum / count <= SIZE_STOP0_LEVELS) drawn += 1;
      }
    }
    record.sizeMove.stop0 = { rows: drawn, of: stop0.height, window: `${stop0.width}x${stop0.height}` };
    console.log(`size stop 0 (live window, iPad 1194 x 834 to iPhone 393 x 852): the world is drawn over ${drawn} of the window's ${stop0.height} rows (${(drawn / stop0.height).toFixed(3)})`);
    if (stop0.width !== TO.width || stop0.height !== TO.height) failures.push(`size stop 0: the window's still is ${stop0.width} x ${stop0.height}, wanted ${TO.width} x ${TO.height}`);
    if (drawn < SIZE_STOP0_SHARE * stop0.height) failures.push(`size stop 0: at the first stop of a live change of size (iPad 1194 x 834 to iPhone 393 x 852) the world is drawn over ${drawn} of the window's ${stop0.height} rows, wanted ${SIZE_STOP0_SHARE} of them at the least`);
    for (const problem of problems) failures.push(`size stop 0: ${problem}`);
    await context.close();
  }

  // THE JUMP FROM DESKTOP, WORDS AND GLASS (the lead's D1439 of Dec 13, 2026, 6:37 PM MT, term 2). On the LIVE WINDOW road (a visitor's
  // page, `level=high`, sunny at noon), a Desktop's window of 1408 by 792 at rest is made an iPhone's, 393 by 852, in one step. The
  // page's clock (`performance.now`, the one the live clock reads) is held before the size changes and stepped by this test, JUMP_STEP_MS
  // at a time, two frames drawn at each, so each read is one instant of the move whatever the machine's speed. The step is the most motion
  // time one drawn frame may take (src/motion/settings.ts, `LIVE_FRAME_CAP_SECONDS`, 0.1 s): MEASURED Dec 13, 2026, with steps of 250 ms
  // the move went on 0.1 s a step all the same and had not ended after 40 of them. The ring's size move is 6 beats, about 67 such steps;
  // JUMP_STEPS leaves a third more. TWO LINES. (1) On the first frame after the walk
  // the seven days' words stand, whole. (2) At every step no hour's word is drawn before its seat's glass: an hour's part of the page
  // (`data-part="hour:<k>"`) is seen, by its own and its parents' opacity, only when the world's own body of that hour (the part
  // 'hour-ring' whose values name the same k, in the frame drawn last) has begun. The hours and the days must be met: a walk in which
  // no hour's word ever came, or the move never ended, is a failure of its own.
  {
    const JUMP_STEP_MS = 100, JUMP_STEPS = 90, JUMP_WAIT_MS = 300000, JUMP_WORD_SEEN = 0.004;
    const FROM = { width: 1408, height: 792 }, TO = { width: 393, height: 852 };
    const context = await browser.newContext({ viewport: FROM, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const problems = [];
    page.on('pageerror', (error) => problems.push(`page: ${error}`));
    await page.addInitScript(() => {
      const real = window.performance.now.bind(window.performance);
      let held = null, add = 0;
      window.performance.now = () => (held === null ? real() : held + add);
      window.__hold = () => { held = real(); return held; };
      window.__step = (ms) => { add += ms; return add; };
    });
    await page.goto(`${origin}/index.html?level=high#/now?kind=sunny&time=12:00`, { waitUntil: 'load', timeout: LOAD_MS });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready && window.drawn.warm && window.drawn.info), null, { timeout: 120000 });
    const now = () => page.evaluate(() => {
      const info = window.drawn.info(), canvas = document.querySelector('canvas');
      return { frames: info.framesDrawn, move: info.move ?? null, opening: (info.opening ?? null) !== null, ended: window.drawn.warm().ended, gone: document.getElementById('pre') === null, canvas: canvas ? `${canvas.width}x${canvas.height}` : null };
    });
    const until = async (done, what, wait = JUMP_WAIT_MS) => {
      for (const from = Date.now(); ;) {
        const one = await now();
        if (await done(one)) return one;
        if (Date.now() - from > wait) throw new Error(`the jump from Desktop: waited ${wait / 1000} s for ${what}; frames ${one.frames}`);
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    };
    let rested = null;
    await until((one) => {
      if (!(one.gone && one.ended && !one.opening && one.move === null)) return false;
      if (rested === null) rested = one.frames;
      return one.frames >= rested + 2;
    }, 'two frames at rest');
    const sizeWas = (await now()).canvas;
    await page.evaluate(() => window.__hold());
    await page.setViewportSize(TO);
    await until((one) => one.ended && one.canvas !== null && one.canvas !== sizeWas, 'the walk\'s end');
    const read = () => page.evaluate(() => {
      const seenOf = (el) => {
        let seen = getComputedStyle(el).visibility === 'hidden' ? 0 : 1;
        for (let up = el; up && up !== document.body; up = up.parentElement) { const style = getComputedStyle(up); seen *= style.display === 'none' ? 0 : Number(style.opacity); }
        return seen;
      };
      const words = (prefix) => [...document.querySelectorAll(`[data-part^="${prefix}"]`)].map((el) => ({ name: el.getAttribute('data-part'), seen: seenOf(el), letters: el.textContent.trim().length }));
      const begun = (arrival) => (!arrival || arrival.way === 'cloud' ? 1 : arrival.way === 'form' ? arrival.share : arrival.way === 'unform' ? 1 - arrival.share : arrival.opacity);
      const bodies = {};
      for (const one of window.drawn.readout('objects', 0)) if (one.part === 'hour-ring' && one.values && Number.isFinite(one.values.k)) bodies[one.values.k] = begun(one.arrival);
      const info = window.drawn.info();
      return { share: info.move ? info.move.share : null, hours: words('hour:'), days: words('day:'), bodies };
    });
    const early = [];
    let first = null, wordsCame = -1, ended = -1, hoursMet = 0;
    for (let step = 0; step <= JUMP_STEPS && ended < 0; step += 1) {
      if (step > 0) {
        const before = await page.evaluate((ms) => { window.__step(ms); return window.drawn.info().framesDrawn; }, JUMP_STEP_MS);
        await until((one) => one.frames >= before + 2, `two frames at step ${step}`, 60000);
      }
      const one = await read();
      if (step === 0) first = one;
      hoursMet = Math.max(hoursMet, one.hours.length);
      for (const word of one.hours) {
        const k = Number(word.name.slice('hour:'.length)), body = one.bodies[k];
        if (word.seen > JUMP_WORD_SEEN && word.letters > 0 && !(body > 0)) early.push(`step ${step}${one.share === null ? '' : ` (${one.share.toFixed(2)} of the move)`}: ${word.name} is seen ${word.seen.toFixed(2)} and its seat's glass ${body === undefined ? 'is not in the world' : `stands at ${body.toFixed(2)}`}`);
      }
      if (wordsCame < 0 && one.hours.some((word) => word.seen > JUMP_WORD_SEEN)) wordsCame = step;
      if (step > 0 && one.share === null) ended = step;
    }
    const days = first.days.filter((day) => day.seen >= 1 && day.letters > 0).length;
    record.sizeMove.jumpFromDesktop = { days, daysMet: first.days.length, hoursMet, wordsCame, ended, early: early.length };
    console.log(`the jump from Desktop (live window, Desktop 1408 x 792 to iPhone 393 x 852, ${JUMP_STEP_MS} ms a step): ${days} of ${first.days.length} days' words whole on the first frame; ${hoursMet} hours of the page, the first word at step ${wordsCame}, the move over at step ${ended}; ${early.length} words drawn before their seat's glass${early.length ? ` (${early[0]})` : ''}`);
    if (first.days.length !== 7 || days !== 7) failures.push(`the jump from Desktop: on the first frame after a Desktop's window is made an iPhone's, ${days} of ${first.days.length} days' words stand whole, wanted 7 of 7 (${first.days.filter((day) => !(day.seen >= 1 && day.letters > 0)).slice(0, 4).map((day) => `${day.name} ${day.seen.toFixed(2)}`).join(', ')})`);
    if (hoursMet < 1 || wordsCame < 0) failures.push(`the jump from Desktop: ${hoursMet} hours of the page were met and no hour's word came in ${JUMP_STEPS} steps`);
    if (ended < 0) failures.push(`the jump from Desktop: the move had not ended after ${JUMP_STEPS} steps of ${JUMP_STEP_MS} ms`);
    for (const one of early.slice(0, 4)) failures.push(`the jump from Desktop: an hour's word before its seat's glass, ${one}`);
    for (const problem of problems) failures.push(`the jump from Desktop: ${problem}`);
    await context.close();
  }
  // M11 (the lead's word, Dec 6, 2026, 1:16 AM MT): inside a move to or from iPhone the insets are the pane's own way
  // between the two ends' insets (src/app/insetsInMove.ts), so nothing steps at the move's half; and the ONE call
  // `setMove` draws what the film's three calls draw (setMove, setAddress at the size of the instant, setMove:
  // src/film/main.ts), the same pixels at each instant, so the film may ask with one (D58).
  {
    const { page, context, problems } = await open('ipad', '/index.html?mode=capture&size=ipad#/', { width: 1440, height: 900 });
    const ends = { ipad: config.sizes.ipad, iphone: config.sizes.iphone };
    const read = () => page.evaluate(async () => {
      const info = window.drawn.info();
      const face = document.querySelector('[data-interface]');
      return { hash: await window.drawn.pixelHash(), width: info.format.width, height: info.format.height, world: info.format.layout, interface: face.dataset.layout, insets: face.dataset.insets, faceWidth: face.getBoundingClientRect().width, move: info.move ? info.move.share : null };
    });
    const oneCall = async (from, to, bars) => {
      await page.evaluate(({ from, to, bars }) => window.drawn.setMove({ from: `/?size=${from}`, to: `/?size=${to}`, startedAtBars: 0 }, null, bars), { from, to, bars });
      return { bars, ...(await read()) };
    };
    const threeCalls = async (from, to, bars) => {
      await page.evaluate(async ({ from, to, bars }) => {
        const move = { from: `/?size=${from}`, to: `/?size=${to}`, startedAtBars: 0 };
        await window.drawn.setMove(move, null, bars);
        const now = window.drawn.info().format;
        await window.drawn.setAddress(`/?size=${now.width}x${now.height}`, null, bars);
        await window.drawn.setMove(move, null, bars);
      }, { from, to, bars });
      return { bars, ...(await read()) };
    };
    const alone = async (size, bars) => {
      await page.evaluate(({ size, bars }) => window.drawn.setAddress(`/?size=${size}`, null, bars), { size, bars });
      return read();
    };
    // The move lasts about half a bar (MEASURED: 10 instants of a twentieth of a bar inside it). Five instants of it
    // are read each way, a tenth of a bar apart, the third the move's half; each is drawn by the three calls and then
    // by the one call (the lead's word, Dec 6, 2026, 4:42 AM MT: 5 instants in place of 10, the two ways of calling
    // at 5 in place of 13). The two ends are read after them, at 0 bars and at `END`.
    const SWEEP = [0.05, 0.15, 0.25, 0.35, 0.45];
    const END = 0.6;
    const began = Date.now();
    record.insetsInMove = {};
    for (const [from, to] of [['ipad', 'iphone'], ['iphone', 'ipad']]) {
      const a = ends[from];
      const b = ends[to];
      // The lead's ruling of Dec 10, 2026, 8:27 AM MT (e): while a move runs the wanted insets take the interface's own snap
      // (src/app/insetsInMove.ts: the straight mix on a grid of 2^-40 px, the stair's cure); at rest they are whole px.
      const wanted = (one) => {
        const share = Math.min(1, Math.max(0, (one.width - a.width) / (b.width - a.width)));
        const snap = (px) => (one.move === null || share <= 0 || share >= 1 ? Math.round(px) : Math.round(px * 2 ** 40) / 2 ** 40);
        return ['top', 'right', 'bottom', 'left'].map((side) => snap(a.insets[side] + (b.insets[side] - a.insets[side]) * share)).join(' ');
      };
      // Each instant by the film's three calls and then by the one call: the same pixels, the same insets.
      const seen = [];
      const pairs = [];
      for (const bars of SWEEP) {
        const three = await threeCalls(from, to, bars);
        const one = await oneCall(from, to, bars);
        seen.push(one);
        pairs.push({ bars, one: one.hash.slice(0, 12), three: three.hash.slice(0, 12), insets: one.insets, threeInsets: three.insets, width: one.width });
      }
      const moving = seen.filter((one) => one.move !== null);
      // The same ruling: the interface is laid in the ARRIVING layout through the move, while the world is carried in the layout it left until it turns.
      const wrong = moving.filter((one) => one.insets !== wanted(one) || Math.abs(one.faceWidth - one.width) > 0.5 || one.interface !== to);
      const tops = moving.map((one) => Number(one.insets.split(' ')[0]));
      const widths = moving.map((one) => one.width);
      // The largest step of the top inset between two instants, against what the pane's own step gives it.
      let step = 0;
      let owed = 0;
      for (let i = 1; i < moving.length; i += 1) {
        const d = Math.abs(tops[i] - tops[i - 1]);
        if (d > step) { step = d; owed = Math.abs(widths[i] - widths[i - 1]) * Math.abs(b.insets.top - a.insets.top) / Math.abs(b.width - a.width); }
      }
      if (moving.length < SWEEP.length) failures.push(`insets in a move ${from} to ${to}: only ${moving.length} instants inside the move`);
      for (const one of wrong.slice(0, 3)) failures.push(`insets in a move ${from} to ${to}: at ${one.bars} bars the pane is ${one.width} wide, the interface ${one.faceWidth} wide in ${one.interface} (wanted ${to}; the world ${one.world}), its insets ${one.insets}, wanted ${wanted(one)}`);
      if (step > owed + 1) failures.push(`insets in a move ${from} to ${to}: the top inset steps by ${step} px where the pane's own step owes ${owed.toFixed(1)} px`);
      if (new Set(tops).size < SWEEP.length) failures.push(`insets in a move ${from} to ${to}: the top inset stood on only ${new Set(tops).size} values (${[...new Set(tops)].join(', ')})`);
      const apart = pairs.filter((pair) => pair.one !== pair.three || pair.insets !== pair.threeInsets);
      for (const pair of apart.slice(0, 3)) failures.push(`one call and three calls, ${from} to ${to}: at ${pair.bars} bars (${pair.width} px wide) the pixels differ (${pair.one} one call, insets ${pair.insets}; ${pair.three} three calls, insets ${pair.threeInsets})`);
      // The two ends are the addresses alone, each at its own instant.
      const first = await oneCall(from, to, 0);
      const firstAlone = await alone(from, 0);
      const last = await oneCall(from, to, END);
      const lastAlone = await alone(to, END);
      if (last.move !== null) failures.push(`insets in a move ${from} to ${to}: the move has not ended at ${END} bars`);
      if (first.hash !== firstAlone.hash) failures.push(`insets in a move ${from} to ${to}: at its start the picture is not ${from} alone (${first.hash.slice(0, 12)}, alone ${firstAlone.hash.slice(0, 12)}; insets ${first.insets}, alone ${firstAlone.insets})`);
      if (last.hash !== lastAlone.hash) failures.push(`insets in a move ${from} to ${to}: after its end the picture is not ${to} alone (${last.hash.slice(0, 12)}, alone ${lastAlone.hash.slice(0, 12)}; insets ${last.insets}, alone ${lastAlone.insets})`);
      record.insetsInMove[`${from} to ${to}`] = { instants: moving.length, tops, widths, step, pairs };
      console.log(`insets in a move ${from} to ${to}: ${moving.length} instants, the top inset on ${new Set(tops).size} values from ${Math.min(...tops)} to ${Math.max(...tops)} px, its largest step ${step} px (the pane's own step owes ${owed.toFixed(1)}); ${wrong.length} not the pane's own way; one call against three calls at ${pairs.length} instants: ${pairs.length - apart.length} the same pixels; the ends are the addresses alone: ${first.hash === firstAlone.hash} and ${last.hash === lastAlone.hash}`);
    }
    console.log(`insets in a move: both ways in ${((Date.now() - began) / 1000).toFixed(0)} s`);
    // The device bars of `chrome=1` inside the move (src/ui/frame/chrome.ts): each stands in its own band, which is
    // still short there, so no mark of a bar (the clock, the three signs at the right, the home bar) lies on a part of
    // the screen (the lead's bound of 5:11 AM MT, Dec 6, 2026). Read at rest on iPhone, where the bands are whole, and
    // at 9 shares of the move from its half, where the frame takes the iPhone's layout, to its end, where each bar
    // must be whole at its resting place.
    {
      const readBars = async () => {
        const seen = await page.evaluate(() => {
        const face = document.querySelector('[data-interface]');
        const frame = face.getBoundingClientRect();
        const box = (el) => {
          const r = el.getBoundingClientRect();
          return { top: r.top - frame.top, bottom: r.bottom - frame.top, left: r.left - frame.left, right: r.right - frame.left };
        };
        const status = face.querySelector('[data-chrome="status-bar"]');
        const marks = status ? Array.from(status.querySelectorAll(':scope > span')) : [];
        const clock = marks[0] ? box(marks[0]) : null;
        const signs = marks[1] ? Array.from(marks[1].children).map(box) : [];
        const home = face.querySelector('[data-chrome="home-bar"]');
        const insets = face.dataset.insets.split(' ').map(Number);
        const parts = Array.from(face.querySelectorAll('[data-part]')).map((el) => ({ name: el.dataset.part, ...box(el) })).filter((r) => r.bottom > r.top && r.right > r.left);
        // The pane that cuts the frame: the nearest element over the interface that shows nothing past its own box.
        let cut = null;
        for (let el = face.parentElement; el && cut === null; el = el.parentElement) {
          const held = getComputedStyle(el);
          if (held.overflowY !== 'visible') {
            const r = el.getBoundingClientRect();
            cut = { by: el.dataset.frame ? `data-frame="${el.dataset.frame}"` : el.tagName.toLowerCase(), overflow: held.overflowY, top: r.top - frame.top, bottom: r.bottom - frame.top };
          }
        }
        return {
          layout: face.dataset.layout, top: insets[0], bottom: insets[2], height: frame.height,
          status: status ? box(status) : null, clock, signs, home: home ? box(home) : null, parts, cut,
        };
        });
        // The parts of the screen whose own box crosses a mark's, as much of the mark as is inside the frame (`liesOn`, above).
        const { parts, ...told } = seen;
        const marks = [liesOn(parts, told.clock, told.height), ...told.signs.map((sign) => liesOn(parts, sign, told.height)), liesOn(parts, told.home, told.height)];
        return {
          ...told,
          under: marks[0].on, underSigns: marks.slice(1, -1).flatMap((one) => one.on), underHome: marks[marks.length - 1].on,
          unseen: marks.flatMap((one) => one.unseen),
        };
      };
      const judge = (label, seen, wantBars) => {
        // The frame's edge is read as the edge of sight (`liesOn`): that holds only while a pane cuts the picture there, its foot on the frame's foot.
        if (!seen.cut || Math.abs(seen.cut.bottom - seen.height) > 0.5) failures.push(`device bars ${label}: ${seen.cut ? `the pane that cuts (${seen.cut.by}) ends at ${seen.cut.bottom.toFixed(1)} px, the frame at ${seen.height.toFixed(1)} px` : 'no pane cuts the picture at the frame\'s edge'}`);
        if (seen.layout !== 'iphone') {
          if (seen.status !== null || seen.home !== null) failures.push(`device bars ${label}: drawn on a ${seen.layout} frame`);
          return;
        }
        if (wantBars && seen.status === null) failures.push(`device bars ${label}: no status bar with a top inset of ${seen.top} px`);
        if (seen.status !== null && Math.abs(seen.status.bottom - seen.top) > 0.5) failures.push(`device bars ${label}: the status bar ends at ${seen.status.bottom} px, its band at ${seen.top} px`);
        if (seen.clock !== null && seen.clock.bottom > seen.top + 0.5) failures.push(`device bars ${label}: the clock ends at ${seen.clock.bottom.toFixed(1)} px, under its band of ${seen.top} px`);
        if (seen.under.length > 0) failures.push(`device bars ${label}: the clock lies on ${seen.under.join(', ')}`);
        if (seen.status !== null && seen.signs.length !== 3) failures.push(`device bars ${label}: ${seen.signs.length} signs at the right of the status bar, 3 are drawn`);
        for (const sign of seen.signs) if (sign.bottom > seen.top + 0.5) failures.push(`device bars ${label}: a sign ends at ${sign.bottom.toFixed(1)} px, under its band of ${seen.top} px`);
        if (seen.underSigns.length > 0) failures.push(`device bars ${label}: a sign lies on ${seen.underSigns.join(', ')}`);
        if (seen.underHome.length > 0) failures.push(`device bars ${label}: the home bar lies on ${seen.underHome.join(', ')}`);
        // The early word, kept and not failed: a mark wholly out of the frame whose box a part's box crosses there.
        if (seen.unseen.length > 0) console.log(`NOTE device bars ${label}: out of sight, past the frame's edge, a mark of a bar and ${[...new Set(seen.unseen)].join(', ')} cross (the frame is ${seen.height.toFixed(1)} px high${seen.home ? `, the home bar from ${seen.home.top.toFixed(1)} to ${seen.home.bottom.toFixed(1)} px` : ''}); nothing of the mark is inside the frame, so it is not a cross`);
        if (seen.home !== null && seen.height - seen.home.top > seen.bottom + 0.5) failures.push(`device bars ${label}: the home bar begins ${(seen.height - seen.home.top).toFixed(1)} px over the bottom, its band is ${seen.bottom} px`);
      };
      await page.evaluate(() => window.drawn.setAddress('/?size=iphone&chrome=1', null, 0));
      const rest = await readBars();
      judge('at rest on iPhone', rest, true);
      if (rest.status === null || rest.status.top !== 0 || rest.home === null || rest.height - rest.home.bottom !== 8) failures.push(`device bars at rest on iPhone: ${JSON.stringify({ status: rest.status, home: rest.home })}`);
      const inMove = [];
      // The move is half a bar long: its shares 0.5 to 1 in steps of a sixteenth.
      const MOVE_BARS = 0.5;
      const SHARES = [0.5, 0.5625, 0.625, 0.6875, 0.75, 0.8125, 0.875, 0.9375, 1];
      for (const share of SHARES) {
        const bars = share * MOVE_BARS;
        await page.evaluate((bars) => window.drawn.setMove({ from: '/?size=ipad&chrome=1', to: '/?size=iphone&chrome=1', startedAtBars: 0 }, null, bars), bars);
        const seen = await readBars();
        judge(`at share ${share} of ipad to iphone`, seen, seen.top > 0);
        inMove.push({ share, bars, ...seen });
      }
      // At share 1 each bar is whole at its resting place: the same boxes as at rest on the address alone.
      const end = inMove[inMove.length - 1];
      const placed = (seen) => JSON.stringify({ status: seen.status, clock: seen.clock, signs: seen.signs, home: seen.home });
      if (placed(end) !== placed(rest)) failures.push(`device bars at share 1 of ipad to iphone: ${placed(end)}, at rest ${placed(rest)}`);
      if (rest.layout !== 'iphone') failures.push(`device bars at rest on iPhone: the frame is ${rest.layout}`);
      if (inMove.filter((one) => one.layout === 'iphone' && one.top > 0 && one.top < config.sizes.iphone.insets.top && one.status !== null).length < 2) failures.push(`device bars in a move: fewer than two instants read on the iPhone layout with a short band (layouts ${inMove.map((one) => one.layout).join(', ')}; top insets ${inMove.map((one) => one.top).join(', ')})`);
      record.insetsInMove.deviceBars = { rest, inMove };
      const count = (list) => list.map((one) => one.length).join(', ');
      console.log(`device bars in a move ipad to iphone: at rest the status bar from ${rest.status?.top} to ${rest.status?.bottom} px, the home bar ${rest.home ? rest.height - rest.home.bottom : null} px over the bottom, parts under the clock, the signs and the home bar ${rest.under.length}, ${rest.underSigns.length} and ${rest.underHome.length}; at shares ${inMove.map((one) => one.share).join(', ')} the top inset ${inMove.map((one) => one.top).join(', ')} px, the clock ends at ${inMove.map((one) => (one.clock ? one.clock.bottom.toFixed(1) : 'none')).join(', ')} px, the signs end at ${inMove.map((one) => (one.signs.length ? Math.max(...one.signs.map((sign) => sign.bottom)).toFixed(1) : 'none')).join(', ')} px, the home bar begins ${inMove.map((one) => (one.home ? (one.height - one.home.top).toFixed(1) : 'none')).join(', ')} px over the bottom in a band of ${inMove.map((one) => one.bottom).join(', ')} px, parts under the clock ${count(inMove.map((one) => one.under))}, under the signs ${count(inMove.map((one) => one.underSigns))}, under the home bar ${count(inMove.map((one) => one.underHome))}; at share 1 the bars are where they rest: ${placed(end) === placed(rest)}; layouts ${inMove.map((one) => one.layout).join(', ')}; the pane that cuts the frame is ${rest.cut ? `${rest.cut.by} (overflow ${rest.cut.overflow})` : 'none'}, its foot ${rest.cut ? (rest.cut.bottom - rest.height).toFixed(1) : 'none'} px from the frame's at rest and ${inMove.map((one) => (one.cut ? (one.cut.bottom - one.height).toFixed(1) : 'none')).join(', ')} px in the move; out of sight a mark and a part cross at ${[rest, ...inMove].filter((one) => one.unseen.length > 0).length} of these reads (NOTE lines, not failures)`);
    }
    for (const problem of problems) failures.push(`insets in a move: ${problem}`);
    await context.close();
  }
  // `interfacePanels` against the page: every panel and icon it gives for the canvas stands where the page draws
  // that control, within 0.5 px, on the three layouts (word widths from the font, `window.drawn.interfacePanels()`).
  {
    record.panels = {};
    let compared = 0;
    let own = 0;
    let worst = 0;
    const grounds = [];
    // The reach of Search's ground outside the frame, reference px, read from the screens' own line.
    const GROUND_OUT = Number(/const SEARCH_GROUND_OUT = (\d+(?:\.\d+)?);/.exec(readFileSync(join(ROOT, 'src', 'ui', 'screens', 'icons.ts'), 'utf8'))?.[1] ?? NaN);
    for (const size of ['desktop', 'ipad', 'iphone']) {
      for (const route of ['', 'wind', 'map', 'places', 'search']) {
        const { page, context, problems } = await open(size, `/index.html?mode=capture&diag=interface&size=${size}#/${route}`);
        await page.evaluate(() => document.fonts.ready);
        const seen = await page.evaluate(() => {
          const face = document.querySelector('[data-interface]');
          const app = document.querySelector('[data-frame="app"]').getBoundingClientRect();
          const boxOf = (el) => {
            if (!el) return null;
            const box = el.getBoundingClientRect();
            return { x: box.left - app.left, y: box.top - app.top, width: box.width, height: box.height };
          };
          const pick = (selector) => boxOf(face.querySelector(selector));
          const told = window.drawn.interfacePanels();
          const domOf = (id) => {
            const name = id.replace(/^under:/, '');
            if (name === 'tab-pill') return pick('[data-part="tab-pill"] nav');
            if (name.startsWith('tab-pill:')) return pick(`[data-control="tab:${name.slice(9)}"]`);
            if (name === 'back-pill') return pick('[data-control="back"]');
            if (name === 'search-field') return pick('[data-control="search-field"]');
            if (name === 'search-button') return pick('[data-control="search-button"]');
            if (name === 'search-field:glyph') return pick('[data-control="search-field"] svg');
            if (name === 'search-button:glyph') return pick('[data-control="search-button"] svg');
            if (name === 'search-dim') return boxOf(face);
            // D734: Search's ground off Desktop and iPad (GROUND_PANEL, src/ui/frame/face.ts), the canvas's own panel over the whole frame.
            // Restated Dec 13, 2026 (D1010): unlike the dim it is not told at the page's box. Its edges stand outside the frame on
            // purpose (SEARCH_GROUND_OUT of src/ui/screens/icons.ts, reference px), so that no edge of the glass is seen. So it is
            // held to its own rule below: it covers the page's whole box, and it is the page's box grown by that reach on its four
            // sides, within 0.5 px as every other panel. Before: asked equal to the page's box itself, which the panel never was
            // (red on main e078f60d: 96.00 px off on iPhone Search).
            if (name === 'search-ground') return { ...boxOf(face), ground: true };
            // A screen's own icon (src/ui/screens/icons.ts): the page draws no element there, the canvas draws the icon.
            if (/^(hour:\d+:icon|reading:[a-z]+:glyph|title:glyph|own:.+)$/.test(name)) return 'canvas';
            return undefined;
          };
          return { layout: face.dataset.layout, width: app.width, height: app.height, unsized: told.unsized, rows: [...told.panels, ...told.icons].map((one) => ({ id: one.id, told: one.rect, page: domOf(one.id) })) };
        });
        const key = `${size} /${route}`;
        record.panels[key] = seen;
        if (seen.unsized.length > 0) failures.push(`panels ${key}: left out for want of a word width: ${seen.unsized.join(', ')}`);
        if (seen.rows.length === 0) failures.push(`panels ${key}: no panel told`);
        for (const row of seen.rows) {
          if (row.page === undefined) failures.push(`panels ${key}: ${row.id} is not a part this check knows`);
          else if (row.page === null) failures.push(`panels ${key}: ${row.id} is told at ${JSON.stringify(row.told)} and the page draws no such control`);
          else if (row.page === 'canvas') {
            own += 1;
            const { x, y, width, height } = row.told;
            if (!(width > 0 && height > 0 && x >= 0 && y >= 0 && x + width <= seen.width && y + height <= seen.height)) failures.push(`panels ${key}: the screen's icon ${row.id} at ${JSON.stringify(row.told)} is not a box inside the ${seen.width} x ${seen.height} frame`);
          } else if (row.page.ground) {
            // A ground. (a) It covers the page's whole box. (b) Told and drawn do not part: it is that box grown by the reach the
            // screens name, times the frame's scale. This file opens the phone at its reference size, so the scale is 1; at
            // another size the line below says that the check does not know the scale, and fails.
            const { x, y, width, height } = row.page;
            const scale = Math.min(width / config.sizes.iphone.width, height / config.sizes.iphone.height);
            const out = GROUND_OUT * scale;
            const want = { x: x - out, y: y - out, width: width + 2 * out, height: height + 2 * out };
            const short = Math.max(row.told.x - x, row.told.y - y, x + width - (row.told.x + row.told.width), y + height - (row.told.y + row.told.height));
            const miss = Math.max(Math.abs(row.told.x - want.x), Math.abs(row.told.y - want.y), Math.abs(row.told.width - want.width), Math.abs(row.told.height - want.height));
            grounds.push(`${key} ${out} px a side`);
            if (!Number.isFinite(GROUND_OUT)) failures.push(`panels ${key}: ${row.id} is told and src/ui/screens/icons.ts names no SEARCH_GROUND_OUT to hold it to`);
            else if (Math.abs(scale - 1) > 0.001) failures.push(`panels ${key}: ${row.id} is told on a frame of ${width} x ${height}, not the phone's reference size: this check does not know the scale there`);
            else {
              compared += 1;
              worst = Math.max(worst, miss);
              if (short > 0.5) failures.push(`panels ${key}: ${row.id} told ${JSON.stringify(row.told)} does not cover the page's box ${JSON.stringify({ x, y, width, height })} (${short.toFixed(2)} px short)`);
              if (miss > 0.5) failures.push(`panels ${key}: ${row.id} told ${JSON.stringify(row.told)}, the page's box grown ${out} px a side ${JSON.stringify(want)} (${miss.toFixed(2)} px off)`);
            }
          } else {
            const miss = Math.max(Math.abs(row.told.x - row.page.x), Math.abs(row.told.y - row.page.y), Math.abs(row.told.width - row.page.width), Math.abs(row.told.height - row.page.height));
            compared += 1;
            worst = Math.max(worst, miss);
            if (miss > 0.5) failures.push(`panels ${key}: ${row.id} told ${JSON.stringify(row.told)}, on the page ${JSON.stringify(row.page)} (${miss.toFixed(2)} px off)`);
          }
        }
        // Now on Desktop: the six icons of the hours list and the four glyphs of the readings (SCREENS 4).
        if (key === 'desktop /') {
          const hours = seen.rows.filter((row) => /^hour:\d+:icon$/.test(row.id)).length;
          const glyphs = seen.rows.filter((row) => /^reading:[a-z]+:glyph$/.test(row.id)).length;
          if (hours !== 6 || glyphs !== 4) failures.push(`panels ${key}: ${hours} hour icons and ${glyphs} reading glyphs told, wanted 6 and 4`);
        }
        for (const problem of problems) failures.push(`panels ${key}: ${problem}`);
        await context.close();
      }
    }
    // What the runtime hands the world (`RuntimeOptions.face`, read by `readout('face')`) is the page's own answer,
    // box for box, on a frame at rest and inside a move. Told, not failed, on a tree whose runtime does not ask yet.
    {
      const { page, context, problems } = await open('desktop', '/index.html?mode=capture&size=desktop&drawer=standins#/');
      const pair = async () => page.evaluate(() => {
        let handed = null;
        try {
          handed = window.drawn.readout('face', window.drawn.info().motionTime);
        } catch {
          handed = undefined;
        }
        const own = window.drawn.interfacePanels();
        return { handed: handed ?? null, asked: handed !== undefined, own: { panels: own.panels, icons: own.icons } };
      });
      await page.evaluate(() => window.drawn.frame(600));
      const rest = await pair();
      await page.evaluate(() => window.drawn.setMove({ from: '/', to: '/wind', startedAtBars: 0 }, null, 0.95));
      const moving = await pair();
      record.panels.handed = { rest: rest.handed ? rest.handed.panels.length + rest.handed.icons.length : null, moving: moving.handed ? moving.handed.panels.length + moving.handed.icons.length : null };
      if (rest.handed === null) screenFindings.push('the runtime on this tree hands the world no face yet (`RuntimeOptions.face`): the page gives it, the keeper\'s side asks for it once it is on main');
      else {
        // Between Now and an instrument the reading's glyph is carried by the move (MOTION 9.4; D256 i 3; src/motion/glyph.ts,
        // `glyphCarried` in src/capture/drawn.ts): past the half, where the page stands on Wind and holds no such icon, the
        // world is handed one more, `reading:wind:glyph`, on its way into the instrument. So in the move the panels are
        // compared whole and the icons but for that one, and the world holds that one with a phase above 0 and under 1
        // (the lead's ruling, Dec 5, 2026, 9:15 PM MT). Outside a move: box for box, as before.
        const CARRIED = 'reading:wind:glyph';
        const butCarried = (face) => ({ panels: face.panels, icons: face.icons.filter((icon) => icon.id !== CARRIED) });
        for (const [name, one, compared] of [['at rest', rest, (face) => face], ['in the move Now to Wind at share 0.95', moving, butCarried]]) {
          if (JSON.stringify(compared(one.handed)) !== JSON.stringify(compared(one.own))) failures.push(`face ${name}: the world is handed ${JSON.stringify(one.handed).slice(0, 600)} and the page answers ${JSON.stringify(one.own).slice(0, 600)}`);
        }
        const carried = moving.handed.icons.filter((icon) => icon.id === CARRIED);
        record.panels.carried = carried.map((icon) => icon.phase);
        if (moving.own.icons.some((icon) => icon.id === CARRIED)) failures.push(`face in a move: the page, on Wind at share 0.95, still answers ${CARRIED}`);
        if (carried.length !== 1 || !(carried[0].phase > 0 && carried[0].phase < 1)) failures.push(`face in a move: the world is handed the carried glyph ${JSON.stringify(carried)} at share 0.95, wanted the one ${CARRIED} with a phase above 0 and under 1`);
        const back = moving.handed.panels.find((panel) => panel.id === 'back-pill');
        if (!back || !(back.phase > 0 && back.phase < 1)) failures.push(`face in a move: the Back pill's panel has phase ${back ? back.phase : 'none'} at share 0.95, wanted between 0 and 1`);
        console.log(`face: the world is handed ${rest.handed.panels.length} panels and ${rest.handed.icons.length} icons on Desktop Now, the page's own answer box for box at rest, and in a move but for the carried glyph ${CARRIED} (phase ${carried.map((icon) => icon.phase).join(', ')})`);
      }
      for (const problem of problems) failures.push(`face: ${problem}`);
      await context.close();
    }
    record.panels.compared = compared;
    record.panels.worstPx = worst;
    record.panels.grounds = grounds;
    console.log(`panels: ${compared} rects of interfacePanels compared with the page's boxes on 3 layouts and 5 screens, the worst ${worst.toFixed(3)} px off; ${own} icons of the screens' own inside the frame; ${grounds.length} ground${grounds.length === 1 ? '' : 's'} among them, each the page's box grown by the screens' reach${grounds.length > 0 ? ` (${grounds.join('; ')})` : ''}`);
  }

  // D73 and the field in use (approved 15): the field keeps its width on every screen; in use it wears a 4 px halo and,
  // while it holds a letter, the clear button: an 18 px disc 13 px from the field's right edge, its target inside the
  // field, named aloud from copy. Pressed, it empties the field, Search stays open and the field keeps the focus.
  {
    record.field = {};
    for (const size of ['desktop', 'ipad', 'iphone']) {
      const fieldWidth = { desktop: 300, ipad: 236, iphone: 289 }[size];
      const seenAt = (page) => page.evaluate(() => {
        const face = document.querySelector('[data-interface]');
        const box = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { x: b.left, y: b.top, width: b.width, height: b.height }; };
        const field = face.querySelector('label[data-control="search-field"]');
        const clear = face.querySelector('[data-control="clear"]');
        const input = field ? field.querySelector('input') : null;
        return {
          route: face.dataset.route, field: box(field), halo: field ? getComputedStyle(field).boxShadow : '', clear: box(clear), spoken: clear ? clear.getAttribute('aria-label') : null,
          target: clear ? box(clear.querySelector('[data-target]')) : null, value: input ? input.value : null, focusOnInput: document.activeElement === input, q: new URL(location.href).searchParams.get('q'),
        };
      });
      const widths = [];
      if (size !== 'iphone') {
        for (const route of ['', 'tonight', 'week', 'wind', 'moon', 'map', 'storm', 'warning', 'search', 'places', 'sources']) {
          const { page, context } = await open(size, `/index.html?mode=capture&diag=interface&size=${size}#/${route}`);
          const seen = await seenAt(page);
          widths.push(seen.field ? seen.field.width : null);
          if (!seen.field || Math.abs(seen.field.width - fieldWidth) > 0.5) failures.push(`field ${size} /${route}: ${seen.field ? seen.field.width : 'no field'} wide, wanted ${fieldWidth} (D73)`);
          if (route !== 'search' && / 4px/.test(seen.halo)) failures.push(`field ${size} /${route}: a halo at rest`);
          if (seen.clear) failures.push(`field ${size} /${route}: a clear button on an empty field`);
          await context.close();
        }
      }
      const { page, context, problems } = await open(size, `/index.html?mode=capture&diag=interface&size=${size}&q=Sea#/search`);
      const seen = await seenAt(page);
      const key = `field ${size} in use`;
      if (!seen.field || Math.abs(seen.field.width - fieldWidth) > 0.5) failures.push(`${key}: ${seen.field ? seen.field.width : 'no field'} wide, wanted ${fieldWidth}`);
      if (!/rgba\(255, 255, 255, 0\.07\) 0px 0px 0px 4px/.test(seen.halo)) failures.push(`${key}: no 4 px halo of 7% white (${seen.halo})`);
      if (seen.value !== 'Sea') failures.push(`${key}: the field holds ${JSON.stringify(seen.value)}`);
      if (!seen.clear) failures.push(`${key}: no clear button`);
      else {
        const right = seen.field.x + seen.field.width - (seen.clear.x + seen.clear.width);
        const mid = seen.clear.y + seen.clear.height / 2 - (seen.field.y + seen.field.height / 2);
        if (Math.abs(seen.clear.width - 18) > 0.5 || Math.abs(seen.clear.height - 18) > 0.5) failures.push(`${key}: the clear disc is ${seen.clear.width} x ${seen.clear.height}`);
        if (Math.abs(right - 13) > 0.5 || Math.abs(mid) > 0.5) failures.push(`${key}: the clear disc is ${right} px from the field's right edge, ${mid} px off its mid line`);
        if (seen.spoken !== 'Clear') failures.push(`${key}: the clear button is named ${JSON.stringify(seen.spoken)}`);
        if (!seen.target || seen.target.width < 43.99 || seen.target.height < 43.99) failures.push(`${key}: the clear button's target is ${JSON.stringify(seen.target)}`);
        else if (seen.target.x < seen.field.x - 0.5 || seen.target.y < seen.field.y - 0.5 || seen.target.x + seen.target.width > seen.field.x + seen.field.width + 0.5 || seen.target.y + seen.target.height > seen.field.y + seen.field.height + 0.5) failures.push(`${key}: the clear button's target leaves the field`);
        // A capture page draws no frame until one is asked for (MEASURED: `info().framesDrawn` is 0 after `ready`,
        // and the still's ground is black, 0 0 0, where a drawn frame gives 8 12 27): draw one before the still.
        await page.evaluate(() => window.drawn.frame(0));
        await page.screenshot({ path: join(OUT, `field-in-use-${size}.png`), type: 'png', timeout: SHOT_MS });
        // A press 12 px left of the disc's centre is still the clear button's (inside its 44 px target).
        await page.mouse.click(seen.clear.x + seen.clear.width / 2 - 12, seen.clear.y + seen.clear.height / 2);
        const after = await seenAt(page);
        if (after.route !== 'search' || after.value !== '' || after.q !== null || after.clear || !after.focusOnInput) failures.push(`${key}: after the clear button: route ${after.route}, field ${JSON.stringify(after.value)}, q ${JSON.stringify(after.q)}, clear button ${after.clear ? 'still there' : 'gone'}, focus ${after.focusOnInput ? 'on the field' : 'elsewhere'}`);
        await page.keyboard.type('Bo');
        const typed = await seenAt(page);
        if (typed.value !== 'Bo' || typed.q !== 'Bo' || !typed.clear) failures.push(`${key}: typing after a clear gives ${JSON.stringify(typed.value)}, q ${JSON.stringify(typed.q)}`);
        record.field[size] = { width: seen.field.width, disc: seen.clear, fromRight: right, target: seen.target, widths };
      }
      for (const problem of problems) failures.push(`${key}: ${problem}`);
      await context.close();
    }
    console.log(`field: D73 widths on ${Object.values(record.field).reduce((sum, one) => sum + one.widths.length, 0)} screens of Desktop and iPad; the halo, the clear button and its press on 3 layouts`);
  }

  // The pointer on the stage (MOTION 12.9; src/app/pointer.ts), on the live page: a mouse pressed on the scene and
  // moved turns the view through `drawn.view.drag`, and the lift releases it; a press that begins on a control
  // does not turn it. The instant of the visit is kept for the opening (9.3); a capture page keeps nothing.
  {
    const { page, context, problems, fed } = await open('desktop', '/index.html#/wind', undefined, 'wire-live-desktop');
    await page.waitForFunction(() => window.drawn.info().framesDrawn > 2);
    // These lines judge the pointer and the view, not the opening: it is ended by a key.
    await pastOpening(page, 'pointer');
    const found = await page.evaluate(() => {
      const frame = document.querySelector('[data-frame="app"]').getBoundingClientRect();
      const scene = (el) => el !== null && el.closest('[data-part], [data-control], [data-standin="search-dim"], [data-review], button, a, input, select, label') === null;
      // A point of the scene with room to its right: the first of a coarse grid.
      for (let y = 0.3; y < 0.8; y += 0.05) {
        for (let x = 0.3; x < 0.7; x += 0.05) {
          const at = { x: frame.left + frame.width * x, y: frame.top + frame.height * y };
          if (scene(document.elementFromPoint(at.x, at.y)) && scene(document.elementFromPoint(at.x + 160, at.y + 40))) return at;
        }
      }
      return null;
    });
    const turn = () => page.evaluate(() => JSON.stringify(window.drawn.view.read()));
    const rest = await turn();
    record.pointer = { scenePoint: found, rest };
    if (!found) failures.push('pointer: no point of the scene was found on /wind');
    else {
      await page.mouse.move(found.x, found.y);
      await page.mouse.down();
      await page.mouse.move(found.x + 80, found.y + 20, { steps: 4 });
      await page.mouse.move(found.x + 160, found.y + 40, { steps: 4 });
      const turned = await turn();
      await page.mouse.up();
      // The view's way back (`VIEW_RETURN_BEATS`, 2) ends by the page's motion, not within 30 s of the wall.
      const settled = await byMotion(page, (at) => JSON.stringify(window.drawn.view.read()) === at, rest);
      record.pointer.turned = turned;
      record.pointer.backAtRest = settled.ok;
      record.pointer.backAfter = settled;
      if (turned === rest) failures.push(`pointer: a mouse dragged 160 px across the scene left the view at rest (${turned})`);
      if (!settled.ok) failures.push(`pointer: after the lift the view did not come back to rest (${await turn()}), ${ranOut(settled)}`);
      // A press that begins on a control: the Back pill. The pointer is lifted off the pill, so nothing is pressed.
      const pill = await page.evaluate(() => {
        const box = document.querySelector('[data-control="back"]').getBoundingClientRect();
        return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
      });
      await page.mouse.move(pill.x, pill.y);
      await page.mouse.down();
      await page.mouse.move(pill.x + 160, pill.y + 200, { steps: 6 });
      const onControl = await turn();
      await page.mouse.up();
      record.pointer.fromControl = onControl;
      if (onControl !== rest) failures.push(`pointer: a press that began on the Back pill turned the view (${onControl})`);
      if ((await page.evaluate(() => document.querySelector('[data-interface]').dataset.route)) !== 'wind') failures.push('pointer: the press lifted off the Back pill left the screen');
    }
    const visited = await page.evaluate(() => window.localStorage.getItem('visited'));
    record.pointer.visited = visited;
    if (visited === null || !(Number(visited) > 0)) failures.push(`pointer: the visit's instant is not kept (${visited})`);
    for (const problem of problems) failures.push(`pointer: ${problem}`);
    failures.push(...wireFails('pointer', fed));
    await wireRest(page);
    await context.close();
    const capture = await open('desktop', '/index.html?mode=capture&size=desktop#/wind');
    const keptInCapture = await capture.page.evaluate(() => Object.keys(window.localStorage));
    if (keptInCapture.length > 0) failures.push(`pointer: a capture page kept ${keptInCapture.join(', ')} on the device`);
    await capture.context.close();
    console.log(`pointer: a mouse drag on the scene turns the view (${record.pointer.turned}) and the lift lets it back to rest; a press from a control does not; the visit is kept live and nothing in capture`);
  }

  // The Map's fingers (SCREENS, "Moving the map"; O16; src/app/mapFingers.ts), on a live Desktop page: what a drag, a
  // pinch, the wheel, a double tap and the keys on the Map's scene tell the runtime's hand for the Map's view
  // (`MapHand`, read off `window.drawn.map`), and when the view goes into the address. The hand here is the check's
  // own, stood on `window.drawn.map`: it writes down what it is told and answers `read()` as the check sets it, so
  // the lines measure the frame's side alone and stand before and after the runtime has its hand. The fingers of
  // the pinch are the browser's own touch points (`Input.dispatchTouchEvent`). The device's own pixels: at a
  // quarter of them the browser's emulation hands the page a wheel notch of 100 as 400 (MEASURED, Dec 5, 2026).
  {
    const preset = config.sizes.desktop;
    const context = await browser.newContext({ viewport: { width: preset.width, height: preset.height }, deviceScaleFactor: 1, hasTouch: true });
    const page = await context.newPage();
    const problems = [];
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(`console: ${message.text()}`);
    });
    page.on('pageerror', (error) => problems.push(`page: ${error}`));
    const fed = await feedWire(page, origin); // the warnings from the fixture (D1322) and every other ask from the recording (D1335)
    await page.goto(`${origin}${leveled('/index.html#/map?layer=rain')}`, { waitUntil: 'load', timeout: LOAD_MS });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.info && window.drawn.info().framesDrawn > 0), null, { timeout: 120000 });
    // The opening is ended by a key, and the lines wait for it and for no move, by the page's motion.
    await pastOpening(page, 'map fingers');
    // The Map draws its place chips once its values are in: a point of the scene is looked for after that, or a point
    // free while the Map loads has a chip on it by the time a finger lands (MEASURED Dec 5, 2026, tree 28: the first
    // finger of the pinch landed on `chip:seattle-wa` and rightly pressed it, so the hand was told of one finger).
    // Since the chips follow the land (fault 128 A: none stands until the land under it is whole, and the land's body is
    // made in frames drawn, some thirty of them after its file is in), the chips come well after the values on a rig
    // whose frame takes seconds. So the wait is for a chip on the page, as the iPhone's lines below wait: MEASURED
    // Dec 6, 2026, on `bf3eb10d`, the lines reached the chip's press with no chip yet on the page (0 chips).
    const loaded = await page.waitForFunction(() => document.querySelector('[data-interface]').dataset.state !== 'loading' && document.querySelector('[data-control^="chip:"], [data-part^="chip:"]') !== null, null, { timeout: CHIP_WAIT_MS }).then(() => true).catch(() => false);
    if (!loaded) failures.push(`map fingers: the Map had no place chip after ${CHIP_WAIT_MS / 1000} s`);
    const told = (what, got, want) => {
      if (JSON.stringify(got) !== JSON.stringify(want)) failures.push(`map fingers: ${what} told the hand ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
    };
    // A point of the scene with room round it, in px of the frame and of the window.
    const scene = await page.evaluate(() => {
      const frame = document.querySelector('[data-frame="app"]').getBoundingClientRect();
      const free = (x, y) => {
        const el = document.elementFromPoint(x, y);
        return el !== null && el.closest('[data-part], [data-control], [data-standin="search-dim"], [data-review], button, a, input, select, label') === null;
      };
      for (let y = 0.35; y < 0.8; y += 0.05) {
        for (let x = 0.3; x < 0.7; x += 0.05) {
          const at = { x: Math.round(frame.left + frame.width * x), y: Math.round(frame.top + frame.height * y) };
          if ([[0, 0], [-100, 0], [100, 0], [40, 20]].every(([dx, dy]) => free(at.x + dx, at.y + dy))) return { ...at, left: frame.left, top: frame.top };
        }
      }
      return null;
    });
    record.mapFingers = { scene };
    if (!scene) failures.push('map fingers: no point of the scene with 100 px free on either side was found on the Map');
    else {
      const inFrame = (x, y) => ({ x: x - scene.left, y: y - scene.top });
      await page.evaluate(() => {
        window.__calls = [];
        window.__read = null;
        const view = window.drawn.view;
        const drag = view.drag.bind(view);
        view.drag = (...all) => {
          window.__calls.push(['view.drag', ...all]);
          drag(...all);
        };
      });
      const calls = () => page.evaluate(() => {
        const got = window.__calls;
        window.__calls = [];
        return got;
      });
      const hasHand = await page.evaluate(() => Boolean(window.drawn.map));
      record.mapFingers.runtimeHand = hasHand;
      const touchAction = () => page.evaluate(() => getComputedStyle(document.querySelector('[data-frame="app"]')).touchAction);
      if (!hasHand) {
        // No hand yet: a drag on the Map's scene turns the view as on every screen, and the frame keeps the browser's own touch.
        await page.mouse.move(scene.x, scene.y);
        await page.mouse.down();
        await page.mouse.move(scene.x + 40, scene.y + 20);
        await page.mouse.up();
        record.mapFingers.noHand = await calls();
        if (!record.mapFingers.noHand.some((one) => one[0] === 'view.drag')) failures.push(`map fingers: with no hand a drag on the Map's scene did not turn the view (${JSON.stringify(record.mapFingers.noHand)})`);
        record.mapFingers.touchActionNoHand = await touchAction();
        if (record.mapFingers.touchActionNoHand === 'none') failures.push('map fingers: with no hand the frame already takes every touch from the browser (touch-action none)');
      }
      // The hand, made by the check on `window.drawn.map`: it writes down what it is told and answers `read()` as the check sets it.
      await page.evaluate(() => {
        window.drawn.map = {
          drag: (px, scale, about) => window.__calls.push(['drag', px.x, px.y, scale, about]),
          letGo: () => window.__calls.push(['letGo']),
          nudge: (pan, zoom, about) => window.__calls.push(['nudge', pan.x, pan.y, zoom, about]),
          read: () => window.__read,
        };
      });
      // A mouse drag: the travel since the press, scale 1, about the pointer; then the hand is let go. The view is not turned (R10).
      await page.mouse.move(scene.x, scene.y);
      await page.mouse.down();
      await page.mouse.move(scene.x + 40, scene.y + 20);
      await page.mouse.up();
      const drag = await calls();
      record.mapFingers.drag = drag;
      if (drag.some((one) => one[0] === 'view.drag')) failures.push('map fingers: with the hand a drag on the Map still turned the view');
      told('a drag of 40, 20', drag.filter((one) => one[0] === 'drag').pop(), ['drag', 40, 20, 1, inFrame(scene.x + 40, scene.y + 20)]);
      told('the lift', drag[drag.length - 1], ['letGo']);
      // The wheel, one notch away: one step in about the pointer.
      await page.mouse.wheel(0, -100);
      await page.waitForFunction(() => window.__calls.length > 0, null, { timeout: 30000 }).catch(() => undefined);
      const wheel = await calls();
      record.mapFingers.wheel = wheel;
      told('a wheel notch', wheel, [['nudge', 0, 0, 1, inFrame(scene.x + 40, scene.y + 20)]]);
      // A double tap: one step in about the point. (Its two presses are two drags of nothing, let go.)
      await page.mouse.dblclick(scene.x, scene.y);
      const double = (await calls()).filter((one) => one[0] === 'nudge');
      record.mapFingers.doubleTap = double;
      told('a double tap', double, [['nudge', 0, 0, 1, inFrame(scene.x, scene.y)]]);
      // The keys: + and - wherever the focus is; an arrow only inside the element the screen marks `data-map-focus`.
      await page.keyboard.press('+');
      await page.keyboard.press('-');
      await page.keyboard.press('ArrowLeft');
      const keys = await calls();
      record.mapFingers.keys = keys;
      told('+, - and an arrow with the focus off the map', keys, [['nudge', 0, 0, 1, null], ['nudge', 0, 0, -1, null]]);
      const focus = await page.evaluate(() => {
        let el = document.querySelector('[data-map-focus]');
        const own = el !== null;
        if (!own) {
          // The screen marks none yet: the check marks the Map's title, so the frame's side is still measured.
          el = document.querySelector('[data-interface] [data-title]');
          if (el) {
            el.setAttribute('data-map-focus', '');
            el.setAttribute('tabindex', '-1');
          }
        }
        if (el) el.focus();
        return { own, focused: el !== null && (document.activeElement === el || el.contains(document.activeElement)) };
      });
      record.mapFingers.focus = focus;
      if (!focus.focused) failures.push('map fingers: nothing of the Map could take the focus for the arrow keys');
      else {
        for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) await page.keyboard.press(key);
        const arrows = await calls();
        record.mapFingers.arrows = arrows;
        told('the four arrows with the focus on the map', arrows, [['nudge', -1, 0, 0, null], ['nudge', 1, 0, 0, null], ['nudge', 0, -1, 0, null], ['nudge', 0, 1, 0, null]]);
      }
      // With the hand the frame takes every touch from the browser (set after a frame, before a touch begins).
      await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-frame="app"]')).touchAction === 'none', null, { timeout: 120000 }).catch(() => undefined);
      record.mapFingers.touchAction = await touchAction();
      if (record.mapFingers.touchAction !== 'none') failures.push(`map fingers: on the Map with the hand the frame's touch-action is ${record.mapFingers.touchAction}, not none`);
      // A pinch by two fingers, 100 px apart then 200: the travel of their middle is nothing, the scale 2 about the
      // middle. One finger lifts: the travel and the scale do not jump, and the gesture is about the finger left. The
      // other lifts: let go. No finger is cancelled by the browser.
      await page.evaluate(() => {
        window.__cancelled = 0;
        window.addEventListener('pointercancel', () => { window.__cancelled += 1; }, true);
      });
      const cdp = await context.newCDPSession(page);
      const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([id, x, y]) => ({ id, x, y })) });
      const middle = inFrame(scene.x, scene.y);
      // Every point a finger of the pinch stands on is still the scene's own: none has a part or a control on it now.
      const covered = await page.evaluate(([x, y]) => [-100, -50, 50, 100].filter((dx) => {
        const el = document.elementFromPoint(x + dx, y);
        return el === null || el.closest('[data-part], [data-control], [data-standin="search-dim"], [data-review], button, a, input, select, label') !== null;
      }), [scene.x, scene.y]);
      if (covered.length > 0) failures.push(`map fingers: at the pinch the scene's point ${scene.x}, ${scene.y} has a part or a control ${covered.join(', ')} px beside it, so a finger there is not the scene's`);
      await touch('touchStart', [[1, scene.x - 50, scene.y]]);
      await touch('touchStart', [[1, scene.x - 50, scene.y], [2, scene.x + 50, scene.y]]);
      for (const out of [60, 80, 100]) await touch('touchMove', [[1, scene.x - out, scene.y], [2, scene.x + out, scene.y]]);
      // The browser hands the fingers' moves to the page in its own frames: each read waits for what it is to find.
      const heard = (found) => page.waitForFunction(found, null, { timeout: 30000 }).catch(() => undefined);
      await heard(() => window.__calls.some((one) => one[0] === 'drag' && one[3] === 2));
      const pinched = await calls();
      await touch('touchEnd', [[2, scene.x + 100, scene.y]]);
      await heard(() => window.__calls.length > 0);
      const oneLeft = await calls();
      await touch('touchEnd', []);
      await heard(() => window.__calls.some((one) => one[0] === 'letGo'));
      const lifted = await calls();
      record.mapFingers.pinch = { pinched, oneLeft, lifted, cancelled: await page.evaluate(() => window.__cancelled) };
      if (pinched.some((one) => one[0] === 'view.drag')) failures.push('map fingers: a pinch on the Map turned the view');
      told('the first finger', pinched[0], ['drag', 0, 0, 1, inFrame(scene.x - 50, scene.y)]);
      told('two fingers 100 px apart moved to 200', pinched.filter((one) => one[0] === 'drag').pop(), ['drag', 0, 0, 2, middle]);
      told('one finger lifted', oneLeft, [['drag', 0, 0, 2, inFrame(scene.x - 100, scene.y)]]);
      told('the last finger lifted', lifted.pop(), ['letGo']);
      if (record.mapFingers.pinch.cancelled > 0) failures.push(`map fingers: the browser took ${record.mapFingers.pinch.cancelled} finger(s) of the pinch for itself (pointercancel)`);
      // A press that goes down on a place chip (the lead's ruling D264, Dec 5, 2026, 9:34 PM MT, where the kit is
      // silent; `TAP_SLOP_PX` in src/app/pointer.ts): past the slop it is the map's drag and selects nothing; a second
      // finger makes a pinch; let go within the slop it is a tap, and the chip's city becomes the place in view.
      const chip = await page.evaluate(() => {
        // The place in view is in the address's query, before the hash or in it.
        const place = new URLSearchParams(window.location.search).get('place') ?? new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('place') ?? 'denver-co'; // the first place, when the address names none (`FIRST_PLACE` of src/app/address.ts)
        const all = [...document.querySelectorAll('[data-control^="chip:"], [data-part^="chip:"]')];
        const named = (el) => (el.getAttribute('data-control') ?? el.getAttribute('data-part')).slice('chip:'.length);
        const seen = new Set();
        const found = [];
        for (const el of all) {
          const id = named(el);
          if (seen.has(id)) continue;
          seen.add(id);
          const box = el.getBoundingClientRect();
          const at = { x: Math.round(box.left + box.width / 2), y: Math.round(box.top + box.height / 2) };
          // The chip's own middle and 20 px to its right are the chip's, in front of everything.
          const own = [0, 20].every((dx) => {
            const top = document.elementFromPoint(at.x + dx, at.y);
            return top !== null && top.closest('[data-control^="chip:"], [data-part^="chip:"]') !== null && named(top.closest('[data-control^="chip:"], [data-part^="chip:"]')) === id;
          });
          if (own) found.push({ id, ...at, width: box.width, storm: el.querySelector('[data-chip-kind="storm"]') !== null });
        }
        return { place, found };
      });
      // Seattle where it stands (an anchor city, no storm's and not the place in view on the fixed values), else the first
      // that is not a warned storm's chip (D1322: a press on the storm's chip opens Storm, which is the iPhone case's line below).
      const on = chip.found.find((one) => one.id === 'seattle-wa' && one.id !== chip.place && !one.storm) ?? chip.found.find((one) => one.id !== chip.place && !one.storm) ?? null;
      record.mapFingers.chip = { place: chip.place, on, chips: chip.found.length, storms: chip.found.filter((one) => one.storm).map((one) => one.id), warningsFed: fed.warnings };
      if (fed.warnings === 0) failures.push('map fingers: the page never asked for the warnings, so the fixture did not feed it');
      if (!on) failures.push(`map fingers: no place chip with its own middle in front was found on the Map (${chip.found.length} chips, the place in view ${chip.place})`);
      else {
        const hrefAt = () => page.evaluate(() => window.location.href);
        const before = await hrefAt();
        await calls();
        // A mouse: 6 px is within the slop and tells nothing; 20 px, still on the chip, is the map's drag from where
        // the press went down; the click that follows on the chip is not the chip's.
        await page.mouse.move(on.x, on.y);
        await page.mouse.down();
        await page.mouse.move(on.x + 6, on.y);
        const within = await calls();
        await page.mouse.move(on.x + 20, on.y);
        await page.mouse.up();
        const dragged = await calls();
        await page.waitForTimeout(200);
        const afterDrag = await hrefAt();
        record.mapFingers.chipDrag = { within, dragged, selected: afterDrag !== before };
        if (within.length > 0) failures.push(`map fingers: a press on a chip moved 6 px, within the slop, already told ${JSON.stringify(within)}`);
        told('a drag of 20 from a chip, at its start', dragged[0], ['drag', 0, 0, 1, inFrame(on.x, on.y)]);
        told('a drag of 20 from a chip', dragged.filter((one) => one[0] === 'drag').pop(), ['drag', 20, 0, 1, inFrame(on.x + 20, on.y)]);
        told('the lift of a drag from a chip', dragged[dragged.length - 1], ['letGo']);
        if (afterDrag !== before) failures.push(`map fingers: a drag from the chip ${on.id} selected something (${before} became ${afterDrag})`);
        // A finger: the same drag, 40 and 20 px, off the chip.
        await touch('touchStart', [[1, on.x, on.y]]);
        for (const share of [0.25, 0.5, 0.75, 1]) await touch('touchMove', [[1, on.x + 40 * share, on.y + 20 * share]]);
        await heard(() => window.__calls.some((one) => one[0] === 'drag' && one[1] === 40));
        await touch('touchEnd', []);
        await heard(() => window.__calls.some((one) => one[0] === 'letGo'));
        const fingered = await calls();
        await page.waitForTimeout(200);
        const afterFinger = await hrefAt();
        record.mapFingers.chipFinger = { fingered, selected: afterFinger !== before };
        told('a finger dragged 40, 20 from a chip', fingered.filter((one) => one[0] === 'drag').pop(), ['drag', 40, 20, 1, inFrame(on.x + 40, on.y + 20)]);
        told('the lift of a finger dragged from a chip', fingered[fingered.length - 1], ['letGo']);
        if (afterFinger !== before) failures.push(`map fingers: a finger dragged from the chip ${on.id} selected something (${before} became ${afterFinger})`);
        // A pinch whose first finger is on the chip and stays there: the second, on the scene, moves as far again from it.
        const far = { x: 2 * scene.x - on.x, y: 2 * scene.y - on.y };
        const size = page.viewportSize();
        if (far.x < 1 || far.y < 1 || far.x > size.width - 1 || far.y > size.height - 1) failures.push(`map fingers: the pinch from the chip ${on.id} at ${on.x}, ${on.y} through the scene's ${scene.x}, ${scene.y} would leave the window`);
        else {
          await touch('touchStart', [[1, on.x, on.y]]);
          await touch('touchStart', [[1, on.x, on.y], [2, scene.x, scene.y]]);
          for (const share of [0.25, 0.5, 0.75, 1]) await touch('touchMove', [[1, on.x, on.y], [2, scene.x + (far.x - scene.x) * share, scene.y + (far.y - scene.y) * share]]);
          await heard(() => window.__calls.some((one) => one[0] === 'drag' && Math.abs(one[3] - 2) < 1e-6));
          await touch('touchEnd', [[1, on.x, on.y]]);
          await touch('touchEnd', []);
          await heard(() => window.__calls.some((one) => one[0] === 'letGo'));
          const pinchedFrom = await calls();
          await page.waitForTimeout(200);
          const afterPinch = await hrefAt();
          const widest = pinchedFrom.filter((one) => one[0] === 'drag').reduce((most, one) => Math.max(most, one[3]), 0);
          record.mapFingers.chipPinch = { told: pinchedFrom, scale: widest, selected: afterPinch !== before };
          told('the first finger of a pinch, on a chip', pinchedFrom[0], ['drag', 0, 0, 1, inFrame(on.x, on.y)]);
          if (Math.abs(widest - 2) > 1e-6) failures.push(`map fingers: a pinch whose first finger is on the chip ${on.id}, the second moved as far again, scaled by ${widest}, not 2 (${JSON.stringify(pinchedFrom).slice(0, 400)})`);
          if (pinchedFrom.length === 0 || pinchedFrom[pinchedFrom.length - 1][0] !== 'letGo') failures.push(`map fingers: a pinch from the chip ${on.id} was not let go at the lift (${JSON.stringify(pinchedFrom).slice(-200)})`);
          if (afterPinch !== before) failures.push(`map fingers: a pinch from the chip ${on.id} selected something (${before} became ${afterPinch})`);
        }
        // A tap: down, 3 px, up. The map is told nothing and the chip's city is the place in view, the Map still open.
        await page.mouse.move(on.x, on.y);
        await page.mouse.down();
        await page.mouse.move(on.x + 3, on.y);
        await page.mouse.up();
        const tapped = await page.waitForFunction((id) => (new URLSearchParams(window.location.search).get('place') ?? new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('place')) === id, on.id, { timeout: 30000 }).then(() => true, () => false);
        const tappedTold = await calls();
        record.mapFingers.chipTap = { tapped, told: tappedTold, href: await hrefAt() };
        if (!tapped) failures.push(`map fingers: a tap on the chip ${on.id} did not make it the place in view (${await hrefAt()})`);
        if (!(await hrefAt()).includes('#/map')) failures.push(`map fingers: a tap on the chip ${on.id} left the Map (${await hrefAt()})`);
        if (tappedTold.some((one) => one[0] === 'drag' || one[0] === 'letGo')) failures.push(`map fingers: a tap on a chip told the hand ${JSON.stringify(tappedTold)}`);
        console.log(`map fingers: from the chip ${on.id}: a mouse's drag of 20 px told ${JSON.stringify(dragged.filter((one) => one[0] === 'drag').pop())} and ${afterDrag === before ? 'selected nothing' : 'SELECTED'}; a finger's of 40, 20 told ${JSON.stringify(fingered.filter((one) => one[0] === 'drag').pop())} and ${afterFinger === before ? 'selected nothing' : 'SELECTED'}; a pinch scaled by ${record.mapFingers.chipPinch ? record.mapFingers.chipPinch.scale : 'nothing'}; a tap within the slop ${tapped ? 'made it the place in view' : 'DID NOT select it'} (${record.mapFingers.chipTap.href.slice(record.mapFingers.chipTap.href.indexOf('/index.html') + 1)})`);
      }
      await cdp.detach();
      // The tap on a chip began the place's move (4 beats): the lines below are read on a page that stands, as they
      // were when a frame of this rig brought the whole move.
      record.mapFingers.afterTap = await stands(page, 'map fingers, after the tap on a chip');
      // Rest: a view the hand has held still 0.2 beats is not written; at half a beat it goes into the address by `replace`.
      const hrefNow = () => page.evaluate(() => decodeURIComponent(window.location.href));
      const length = await page.evaluate(() => window.history.length);
      await page.evaluate(() => { window.__read = { view: '41.5,-98,20', held: false, restedBeats: 0.2 }; });
      const frames = await page.evaluate(() => window.drawn.info().framesDrawn);
      await page.waitForFunction((n) => window.drawn.info().framesDrawn >= n + 2, frames, { timeout: 120000 });
      const early = await hrefNow();
      if (early.includes('view=')) failures.push(`map fingers: a view rested 0.2 beats was written into the address (${early})`);
      await page.evaluate(() => { window.__read = { view: '41.5,-98,20', held: false, restedBeats: 0.5 }; });
      await page.waitForFunction(() => window.location.href.includes('view='), null, { timeout: 120000 }).catch(() => undefined);
      const rested = { href: await hrefNow(), length: await page.evaluate(() => window.history.length) };
      record.mapFingers.rested = rested;
      if (!rested.href.includes('view=41.5,-98,20')) failures.push(`map fingers: a view rested half a beat was not written into the address (${rested.href})`);
      if (rested.length !== length) failures.push(`map fingers: the rested view was written by a new entry (history ${length} to ${rested.length}), not by replace`);
      // Leaving by the Places tab with a view the address does not hold yet: the Map's own entry takes it, and Back finds it.
      const tab = await page.evaluate(() => {
        const el = document.querySelector('[data-control="tab-places"]') ?? [...document.querySelectorAll('[data-part="tab-pill"] a, [data-part="tab-pill"] button')].find((one) => /places/i.test(`${one.textContent} ${one.getAttribute('href') ?? ''}`));
        if (!el) return null;
        const box = el.getBoundingClientRect();
        return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
      });
      if (!tab) failures.push('map fingers: no Places tab was found on the Map');
      else {
        await page.evaluate(() => { window.__read = { view: '40,-100,25', held: false, restedBeats: 0.1 }; });
        await page.mouse.click(tab.x, tab.y);
        const left = await page.waitForFunction(() => window.location.href.includes('places'), null, { timeout: 30000 }).then(() => true, () => false);
        if (!left) failures.push(`map fingers: a tap on the Places tab did not leave the Map (${await hrefNow()})`);
        await page.evaluate(() => { window.__read = null; });
        record.mapFingers.afterTab = await stands(page, 'map fingers, on Places after the tab');
        await page.goBack();
        await page.waitForFunction(() => window.location.href.includes('map'), null, { timeout: 30000 }).catch(() => undefined);
        const back = await hrefNow();
        record.mapFingers.back = back;
        if (!back.includes('view=40,-100,25')) failures.push(`map fingers: after leaving the Map by the Places tab, Back did not find the view it was left on (${back})`);
        // Off the Map the frame gives the browser its touch again: by the end of the move forward, counted in the page's motion.
        record.mapFingers.afterBack = await stands(page, 'map fingers, on the Map after Back');
        await page.goForward();
        record.mapFingers.afterForward = await byMotion(page, () => getComputedStyle(document.querySelector('[data-frame="app"]')).touchAction !== 'none');
        record.mapFingers.touchActionOff = await touchAction();
        if (record.mapFingers.touchActionOff === 'none') failures.push('map fingers: off the Map the frame still takes every touch from the browser');
      }
      console.log(`map fingers: with a hand on the page a drag tells ${JSON.stringify(drag.filter((one) => one[0] === 'drag').pop())} and lets go, the view not turned; a wheel notch, a double tap, + and - nudge; the arrows only with the focus on the map (${focus.own ? 'the screen\'s own data-map-focus' : 'marked by the check: the screen marks none yet'}); a pinch scales by ${JSON.stringify(pinched.filter((one) => one[0] === 'drag').pop()?.[3])} with no finger cancelled; the rested view is written by replace at half a beat; Back after the Places tab finds ${record.mapFingers.back ?? 'nothing'}; touch-action ${record.mapFingers.touchAction} on the Map, ${record.mapFingers.touchActionOff ?? 'unread'} off it`);
    }
    if (fed.notHeld.length > 0) failures.push(`map fingers: the page asked for ${fed.notHeld.length} addresses the recording does not hold (${fed.notHeld.slice(0, 3).join(', ')})`);
    console.log(`map fingers: ${fed.asks} asks off the page's own host answered from the recording of ${fed.recorded}, ${fed.warnings} of them the warnings', ${fed.notHeld.length} not held`);
    for (const problem of problems) failures.push(`map fingers: ${problem}`);
    await wireRest(page);
    await context.close();
  }

  // The same press on a place chip at the iPhone layout, 393 px wide, by fingers alone (the lead's order of
  // Dec 5, 2026, 10:27 PM MT; D264: a chip must never make the map dead under a finger, on iPhone least of all).
  // The hand is the check's own, as above: what the fingers tell it is what is measured.
  {
    const preset = config.sizes.iphone;
    const context = await browser.newContext({ viewport: { width: preset.width, height: preset.height }, deviceScaleFactor: 1, hasTouch: true });
    const page = await context.newPage();
    const problems = [];
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(`console: ${message.text()}`);
    });
    page.on('pageerror', (error) => problems.push(`page: ${error}`));
    const fed = await feedWire(page, origin); // the warnings from the fixture (D1322, D1323) and every other ask from the recording (D1335)
    await page.goto(`${origin}${leveled('/index.html#/map?layer=rain')}`, { waitUntil: 'load', timeout: LOAD_MS });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.info && window.drawn.info().framesDrawn > 0), null, { timeout: 120000 });
    await pastOpening(page, 'map fingers on iPhone');
    const loaded = await page.waitForFunction(() => document.querySelector('[data-interface]')?.dataset.state !== 'loading' && document.querySelector('[data-control^="chip:"], [data-part^="chip:"]') !== null, null, { timeout: CHIP_WAIT_MS }).then(() => true, () => false);
    if (!loaded) failures.push(`map fingers on iPhone: the Map had no place chip after ${CHIP_WAIT_MS / 1000} s`);
    const find = (on = page) => on.evaluate(() => {
      const CHIP = '[data-control^="chip:"], [data-part^="chip:"]';
      const NOT_SCENE = '[data-part], [data-control], [data-standin="search-dim"], [data-review], button, a, input, select, label';
      const frame = document.querySelector('[data-frame="app"]').getBoundingClientRect();
      const place = new URLSearchParams(window.location.search).get('place') ?? new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('place') ?? 'denver-co'; // the first place, when the address names none (`FIRST_PLACE` of src/app/address.ts)
      const named = (el) => (el.getAttribute('data-control') ?? el.getAttribute('data-part')).slice('chip:'.length);
      const chipAt = (x, y) => {
        const top = document.elementFromPoint(x, y);
        const chip = top === null ? null : top.closest(CHIP);
        return chip === null ? null : named(chip);
      };
      const free = (x, y) => {
        const el = document.elementFromPoint(x, y);
        return el !== null && el.closest(NOT_SCENE) === null;
      };
      const seen = new Set();
      const chips = [];
      for (const el of document.querySelectorAll(CHIP)) {
        const id = named(el);
        if (seen.has(id)) continue;
        seen.add(id);
        const box = el.getBoundingClientRect();
        const at = { x: Math.round(box.left + box.width / 2), y: Math.round(box.top + box.height / 2) };
        if (chipAt(at.x, at.y) === id) chips.push({ id, ...at, width: box.width, height: box.height, storm: el.querySelector('[data-chip-kind="storm"]') !== null });
      }
      // A point of the scene for the pinch's second finger, with the point as far again from the chip inside the frame and free too.
      const pick = (chip) => {
        for (let y = 0.25; y < 0.8; y += 0.05) {
          for (let x = 0.15; x < 0.9; x += 0.05) {
            const at = { x: Math.round(frame.left + frame.width * x), y: Math.round(frame.top + frame.height * y) };
            const far = { x: 2 * at.x - chip.x, y: 2 * at.y - chip.y };
            if (Math.hypot(at.x - chip.x, at.y - chip.y) < 60) continue;
            if (far.x < frame.left + 4 || far.x > frame.right - 4 || far.y < frame.top + 4 || far.y > frame.bottom - 4) continue;
            if (free(at.x, at.y) && free(far.x, far.y)) return { at, far };
          }
        }
        return null;
      };
      // The chip the fingers take is the first that is not a warned storm's: a tap on the storm's chip opens Storm (D1322).
      const usable = chips.filter((chip) => chip.id !== place && !chip.storm);
      const on = usable.find((chip) => chip.id === 'seattle-wa' && pick(chip) !== null) ?? usable.find((chip) => pick(chip) !== null) ?? null;
      return { place, chips: chips.length, ids: chips.map((chip) => chip.id), on, storm: chips.find((chip) => chip.storm && chip.id !== place) ?? null, pinch: on ? pick(on) : null, layout: document.querySelector('[data-interface]')?.className ?? '', width: window.innerWidth, left: frame.left, top: frame.top };
    });
    // The chips come as the places' data comes: the page is read again, for three minutes at most, until one can be used.
    let found = await find();
    for (let tries = 0; tries < 360 && !(found.on && found.pinch); tries += 1) {
      await page.waitForTimeout(500);
      found = await find();
    }
    record.mapFingersPhone = { ...found };
    if (fed.warnings === 0) failures.push('map fingers on iPhone: the page never asked for the warnings, so the fixture did not feed it');
    if (found.width !== 393) failures.push(`map fingers on iPhone: the window is ${found.width} px wide, not 393`);
    if (!found.on || !found.pinch) failures.push(`map fingers on iPhone: no place chip with its own middle in front and a free point of the scene for a second finger was found (${found.chips} chips, the place in view ${found.place})`);
    else {
      const on = found.on;
      const inFrame = (x, y) => ({ x: x - found.left, y: y - found.top });
      await page.evaluate(() => {
        window.__calls = [];
        window.drawn.map = {
          drag: (px, scale, about) => window.__calls.push(['drag', px.x, px.y, scale, about]),
          letGo: () => window.__calls.push(['letGo']),
          nudge: (pan, zoom, about) => window.__calls.push(['nudge', pan.x, pan.y, zoom, about]),
          read: () => null,
        };
        window.__cancelled = 0;
        window.addEventListener('pointercancel', () => { window.__cancelled += 1; }, true);
      });
      // The frame takes the fingers from the browser once the hand is there (set once a frame).
      await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-frame="app"]')).touchAction === 'none', null, { timeout: 30000 }).catch(() => failures.push('map fingers on iPhone: with the hand the frame\'s touch-action did not become none'));
      const calls = () => page.evaluate(() => {
        const got = window.__calls;
        window.__calls = [];
        return got;
      });
      const told = (what, got, want) => {
        if (JSON.stringify(got) !== JSON.stringify(want)) failures.push(`map fingers on iPhone: ${what} told the hand ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
      };
      const heard = (wanted) => page.waitForFunction(wanted, null, { timeout: 30000 }).catch(() => undefined);
      const cdp = await context.newCDPSession(page);
      const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([id, x, y]) => ({ id, x, y })) });
      const hrefAt = () => page.evaluate(() => window.location.href);
      const before = await hrefAt();
      // A finger's drag of 40, 20 px from the chip: the map's, from where it went down; nothing is selected.
      await touch('touchStart', [[1, on.x, on.y]]);
      for (const share of [0.25, 0.5, 0.75, 1]) await touch('touchMove', [[1, on.x + 40 * share, on.y + 20 * share]]);
      await heard(() => window.__calls.some((one) => one[0] === 'drag' && one[1] === 40));
      await touch('touchEnd', []);
      await heard(() => window.__calls.some((one) => one[0] === 'letGo'));
      const fingered = await calls();
      await page.waitForTimeout(300);
      const afterFinger = await hrefAt();
      told('the start of a finger\'s drag from a chip', fingered[0], ['drag', 0, 0, 1, inFrame(on.x, on.y)]);
      told('a finger dragged 40, 20 from a chip', fingered.filter((one) => one[0] === 'drag').pop(), ['drag', 40, 20, 1, inFrame(on.x + 40, on.y + 20)]);
      told('the lift of a finger dragged from a chip', fingered[fingered.length - 1], ['letGo']);
      if (afterFinger !== before) failures.push(`map fingers on iPhone: a finger dragged from the chip ${on.id} selected something (${before} became ${afterFinger})`);
      // A pinch: the first finger stays on the chip, the second on the scene moves as far again from it.
      const { at, far } = found.pinch;
      await touch('touchStart', [[1, on.x, on.y]]);
      await touch('touchStart', [[1, on.x, on.y], [2, at.x, at.y]]);
      for (const share of [0.25, 0.5, 0.75, 1]) await touch('touchMove', [[1, on.x, on.y], [2, at.x + (far.x - at.x) * share, at.y + (far.y - at.y) * share]]);
      await heard(() => window.__calls.some((one) => one[0] === 'drag' && Math.abs(one[3] - 2) < 1e-6));
      await touch('touchEnd', [[1, on.x, on.y]]);
      await touch('touchEnd', []);
      await heard(() => window.__calls.some((one) => one[0] === 'letGo'));
      const pinched = await calls();
      await page.waitForTimeout(300);
      const afterPinch = await hrefAt();
      const widest = pinched.filter((one) => one[0] === 'drag').reduce((most, one) => Math.max(most, one[3]), 0);
      told('the first finger of a pinch, on a chip', pinched[0], ['drag', 0, 0, 1, inFrame(on.x, on.y)]);
      if (Math.abs(widest - 2) > 1e-6) failures.push(`map fingers on iPhone: a pinch whose first finger is on the chip ${on.id} scaled by ${widest}, not 2 (${JSON.stringify(pinched).slice(0, 400)})`);
      if (pinched.length === 0 || pinched[pinched.length - 1][0] !== 'letGo') failures.push(`map fingers on iPhone: a pinch from the chip ${on.id} was not let go at the lift`);
      if (afterPinch !== before) failures.push(`map fingers on iPhone: a pinch from the chip ${on.id} selected something (${before} became ${afterPinch})`);
      const cancelled = await page.evaluate(() => window.__cancelled);
      if (cancelled > 0) failures.push(`map fingers on iPhone: the browser took ${cancelled} finger(s) for itself (pointercancel)`);
      // A finger that moves 3 px and lifts: within the slop, so a tap; the map is told nothing and the chip's city is the place in view.
      await touch('touchStart', [[1, on.x, on.y]]);
      await touch('touchMove', [[1, on.x + 3, on.y]]);
      await touch('touchEnd', []);
      const tapped = await page.waitForFunction((id) => (new URLSearchParams(window.location.search).get('place') ?? new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('place')) === id, on.id, { timeout: 30000 }).then(() => true, () => false);
      const tappedTold = await calls();
      const after = await hrefAt();
      await cdp.detach();
      record.mapFingersPhone = { ...found, fingered, selectedByDrag: afterFinger !== before, pinched, scale: widest, selectedByPinch: afterPinch !== before, cancelled, tapped, tappedTold, href: after, warningsFed: fed.warnings, asksFed: fed.asks, notHeld: fed.notHeld };
      if (!tapped) failures.push(`map fingers on iPhone: a finger's tap on the chip ${on.id} did not make it the place in view (${after})`);
      if (!after.includes('#/map')) failures.push(`map fingers on iPhone: a tap on the chip ${on.id} left the Map (${after})`);
      if (tappedTold.some((one) => one[0] === 'drag' || one[0] === 'letGo')) failures.push(`map fingers on iPhone: a tap on a chip told the hand ${JSON.stringify(tappedTold)}`);
      console.log(`map fingers on iPhone (${found.width} px wide, fingers): from the chip ${on.id} at ${on.x}, ${on.y}: a drag of 40, 20 told ${JSON.stringify(fingered.filter((one) => one[0] === 'drag').pop())} and ${afterFinger === before ? 'selected nothing' : 'SELECTED'}; a pinch with the second finger at ${at.x}, ${at.y} scaled by ${widest} and ${afterPinch === before ? 'selected nothing' : 'SELECTED'}; ${cancelled} fingers cancelled; a tap within the slop ${tapped ? 'made it the place in view' : 'DID NOT select it'} (${after.slice(after.indexOf('/index.html') + 1)}); the chips ${found.ids.join(', ')}; ${fed.warnings} asks for the warnings answered from the fixture, ${fed.asks} asks in all from the recording, ${fed.notHeld.length} not held`);
    }
    if (fed.notHeld.length > 0) failures.push(`map fingers on iPhone: the page asked for ${fed.notHeld.length} addresses the recording does not hold (${fed.notHeld.slice(0, 3).join(', ')})`);
    await wireRest(page);
    await context.close();
    // The warned storm's chip (the fixture's warning, D1322 and D1323), on a page of its own with nothing pressed before:
    // a finger's tap on it opens Storm. The chip is taken at rest: the same place on three reads half a second apart.
    {
      const visit = await browser.newContext({ viewport: { width: preset.width, height: preset.height }, deviceScaleFactor: 1, hasTouch: true });
      const second = await visit.newPage();
      second.on('console', (message) => {
        if (message.type() === 'error') problems.push(`console: ${message.text()}`);
      });
      second.on('pageerror', (error) => problems.push(`page: ${error}`));
      const fedSecond = await feedWire(second, origin);
      await second.goto(`${origin}${leveled('/index.html#/map?layer=rain')}`, { waitUntil: 'load', timeout: LOAD_MS });
      await second.waitForFunction(() => Boolean(window.drawn && window.drawn.info && window.drawn.info().framesDrawn > 0), null, { timeout: 120000 });
      await pastOpening(second, 'map fingers on iPhone, the storm\'s chip');
      let stormy = null;
      let seen = await find(second);
      for (let tries = 0, same = 0; tries < 360 && same < 2; tries += 1) {
        await second.waitForTimeout(500);
        seen = await find(second);
        same = seen.storm && stormy && seen.storm.id === stormy.id && seen.storm.x === stormy.x && seen.storm.y === stormy.y ? same + 1 : 0;
        stormy = tries === 359 && same < 2 ? null : seen.storm;
      }
      let opened = false;
      if (stormy) {
        const cdp = await visit.newCDPSession(second);
        const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([id, x, y]) => ({ id, x, y })) });
        await touch('touchStart', [[1, stormy.x, stormy.y]]);
        await touch('touchMove', [[1, stormy.x + 3, stormy.y]]);
        await touch('touchEnd', []);
        opened = await second.waitForFunction(() => window.location.hash.startsWith('#/storm'), null, { timeout: 30000 }).then(() => true, () => false);
        await cdp.detach();
      }
      const afterStorm = await second.evaluate(() => window.location.href);
      record.mapFingersPhoneStorm = { chips: seen.ids, place: seen.place, stormChip: stormy, openedStorm: opened, href: afterStorm, warningsFed: fedSecond.warnings, asksFed: fedSecond.asks, notHeld: fedSecond.notHeld };
      if (fedSecond.notHeld.length > 0) failures.push(`map fingers on iPhone: the storm's page asked for ${fedSecond.notHeld.length} addresses the recording does not hold (${fedSecond.notHeld.slice(0, 3).join(', ')})`);
      if (fedSecond.warnings === 0) failures.push('map fingers on iPhone: the storm\'s page never asked for the warnings, so the fixture did not feed it');
      if (!stormy) failures.push(`map fingers on iPhone: with the fixture's warning fed (${fedSecond.warnings} asks answered) no warned storm's chip with its own middle in front stood at rest on the Map (chips ${seen.ids.join(', ')})`);
      else if (!opened) failures.push(`map fingers on iPhone: a finger's tap on the warned storm's chip ${stormy.id} did not open Storm (${afterStorm})`);
      console.log(`map fingers on iPhone, the storm's chip: of the chips ${seen.ids.join(', ')} the warned storm's is ${stormy ? `${stormy.id} at ${stormy.x}, ${stormy.y}` : 'NONE'}; a finger's tap on it ${opened ? 'opened Storm' : 'DID NOT open Storm'} (${afterStorm.slice(afterStorm.indexOf('/index.html') + 1)}); ${fedSecond.warnings} asks for the warnings answered from the fixture, ${fedSecond.asks} asks in all from the recording, ${fedSecond.notHeld.length} not held`);
      await wireRest(second);
      await visit.close();
    }
    for (const problem of problems) failures.push(`map fingers on iPhone: ${problem}`);
  }

  // The tab pill's lit inner pill (D197; MOTION section 6's ease; law M11: no jump inside the app; src/ui/frame/panels.ts
  // `litFills`), Map to Places on Desktop. In capture, where the move holds its beat: at 0, 0.25, 0.5 and 1 of the
  // beat the page's one fill stands 0, 7/16, 3/4 and the whole way between the two words' boxes, its width with it,
  // and the canvas's own panel is on it. The lit word, the heavier one, turns with the pill at the half of its
  // beat (D214), while the tab told as current stays the standing screen's. Under reduced motion, on a live page
  // stepped by hand, it does not travel: two fills on the two words go with the 1-beat fade, the lit word turning
  // at its half.
  {
    // A bar is four beats; the move starts on bar 8 and the pill travels through its first beat.
    const STARTS = 8;
    const BEAT = 0.25;
    const settle = (share) => 1 - (1 - share) ** 2;
    record.litPill = {};
    const worstBy = {};
    for (const size of SIZES) {
      let worst = 0;
      const { page, context, problems } = await open(size, `/index.html?mode=capture&diag=interface&size=${size}#/map`);
      const at = (bars) =>
        page.evaluate(async ({ bars, starts }) => {
          if (bars === null) await window.drawn.setAddress('/map', null, starts);
          else await window.drawn.setMove({ from: '/map', to: '/places', startedAtBars: starts }, null, bars);
          const frame = document.querySelector('[data-frame="app"]').getBoundingClientRect();
          const box = (el) => {
            const rect = el.getBoundingClientRect();
            return { x: rect.left - frame.left, y: rect.top - frame.top, width: rect.width, height: rect.height };
          };
          const tabs = {};
          const filled = [];
          const weights = {};
          const current = [];
          for (const tab of ['now', 'map', 'places']) {
            const el = document.querySelector(`[data-part="tab-pill"] [data-control="tab:${tab}"]`);
            tabs[tab] = box(el);
            weights[tab] = Number(getComputedStyle(el.querySelector('span') ?? el).fontWeight);
            if (el.getAttribute('aria-current') !== null) current.push(tab);
            // The word that carries the lit fill as its own (the page's fill, or the place the canvas draws it): its style names one.
            if (el.style.background !== '' && el.style.background !== 'none') filled.push(tab);
          }
          // The lit word is the heavier one (`tabWord` of src/ui/type: every tab word is white, the lit one a step heavier).
          const lightest = Math.min(...Object.values(weights));
          const heavy = Object.keys(weights).filter((tab) => weights[tab] > lightest);
          const chosen = (face) => (face ? face.panels.filter((panel) => panel.id.startsWith('tab-pill:')).map((panel) => ({ id: panel.id, ...panel.rect })) : null);
          const move = window.drawn.info().move;
          return {
            share: move ? move.share : null,
            route: document.querySelector('[data-interface]').dataset.route,
            tabs,
            filled,
            heavy,
            current,
            fills: [...document.querySelectorAll('[data-part="tab-pill"] [data-lit-pill]')].map((el) => ({ ...box(el), opacity: Number(getComputedStyle(el).opacity) })),
            own: chosen(window.drawn.interfacePanels()),
            staged: chosen(window.drawn.readout('face')),
          };
        }, { bars, starts: STARTS });
      const off = (a, b) => Math.max(...['x', 'y', 'width', 'height'].map((key) => Math.abs(a[key] - b[key])));
      const rest = await at(null);
      const over = await at(STARTS + 40 * BEAT);
      const mine = { rest, over, travel: [] };
      record.litPill[size] = mine;
      if (rest.fills.length !== 0 || rest.filled.join() !== 'map') failures.push(`lit pill, ${size}: at rest on the Map the fill is not the Map word's own (${rest.fills.length} travelling fills, the words filled: ${rest.filled.join(', ') || 'none'})`);
          for (const share of [0, 0.25, 0.5, 1]) {
        const seen = await at(STARTS + share * BEAT);
        const way = settle(share);
        // From the Map word's box as drawn with "Map" lit to the Places word's as drawn with "Places" lit: the lit word turns on the way (D214).
        const want = Object.fromEntries(['x', 'y', 'width', 'height'].map((key) => [key, rest.tabs.map[key] + (over.tabs.places[key] - rest.tabs.map[key]) * way]));
        const word = share < 0.5 ? 'map' : 'places';
        mine.travel.push({ at: share, way, want, fills: seen.fills, own: seen.own, staged: seen.staged, moveShare: seen.share, route: seen.route });
        const name = `lit pill, ${size}: Map to Places at ${share} of the beat`;
        if (seen.share === null || seen.route !== 'map') failures.push(`${name}: the page is not in the move's first half on the Map (share ${seen.share}, route ${seen.route})`);
        if (seen.heavy.join() !== word) failures.push(`${name}: the heavier word is ${seen.heavy.join(', ') || 'none'}, wanted ${word}: the lit word turns at the half of the pill's beat`);
        if (seen.current.join() !== 'map') failures.push(`${name}: the tab told as current is ${seen.current.join(', ') || 'none'}, wanted the Map's while the screen shown is the Map`);
        if (seen.fills.length === 1 && off(seen.fills[0], seen.tabs[word]) > (share === 0 || share === 1 ? 0.5 : Infinity)) failures.push(`${name}: the fill (${JSON.stringify(seen.fills[0])}) is not on the ${word} word as drawn (${JSON.stringify(seen.tabs[word])})`);
        if (seen.fills.length !== 1 || seen.filled.length !== 0) failures.push(`${name}: ${seen.fills.length} fills on the page and ${seen.filled.length} words with a fill of their own, wanted one travelling fill`);
        else {
          worst = Math.max(worst, off(seen.fills[0], want));
          if (off(seen.fills[0], want) > 0.5) failures.push(`${name}: the page's fill stands at ${JSON.stringify(seen.fills[0])}, wanted ${way} of the way from the Map word's box to the Places word's (${JSON.stringify(want)})`);
          if (seen.fills[0].opacity !== 1) failures.push(`${name}: the fill is ${seen.fills[0].opacity} there, wanted whole`);
          for (const [who, face] of [['the page\'s own answer for the canvas', seen.own], ['the frame the world was handed', seen.staged]]) {
            if (face === null) continue;
            if (face.length !== 1 || face[0].id !== 'tab-pill:map') failures.push(`${name}: ${who} holds ${JSON.stringify(face.map((one) => one.id))}, wanted the one panel tab-pill:map`);
            else {
              worst = Math.max(worst, off(face[0], seen.fills[0]));
              if (off(face[0], seen.fills[0]) > 0.5) failures.push(`${name}: ${who} has the lit pill at ${JSON.stringify(face[0])}, the page at ${JSON.stringify(seen.fills[0])}`);
            }
          }
        }
      }
      const first = mine.travel[0];
      const last = mine.travel[mine.travel.length - 1];
      if (first.fills.length === 1 && last.fills.length === 1 && !(last.fills[0].x > first.fills[0].x + 20)) failures.push(`lit pill, ${size}: in a beat the fill went from x ${first.fills[0].x} to ${last.fills[0].x}: it did not travel`);
      // From the half of the move the interface stands on Places with the pill on its word; the move over, the fill is the word's own again.
      const late = await at(STARTS + 2.5 * BEAT);
      mine.late = late;
      if (rest.heavy.join() !== 'map' || late.heavy.join() !== 'places' || over.heavy.join() !== 'places') failures.push(`lit pill, ${size}: the heavier word is ${rest.heavy.join() || 'none'} at rest on the Map, ${late.heavy.join() || 'none'} past the half of the move and ${over.heavy.join() || 'none'} after it`);
      if (late.route !== 'places' || late.fills.length !== 1 || off(late.fills[0], late.tabs.places) > 0.5) failures.push(`lit pill, ${size}: past the half of the move the fill is not on the Places word (route ${late.route}, ${JSON.stringify(late.fills)}, the word ${JSON.stringify(late.tabs.places)})`);
      if (over.share !== null || over.fills.length !== 0 || over.filled.join() !== 'places') failures.push(`lit pill, ${size}: the move over, the fill is not the Places word's own (share ${over.share}, ${over.fills.length} travelling fills, the words filled: ${over.filled.join(', ') || 'none'})`);
      for (const problem of problems) failures.push(`lit pill, ${size}: ${problem}`);
      // Q26: `setAddress` alone carries the Map's steps to the interface. Three steps and back, nothing drawn between,
      // the stamp read each time. (The film's map shot read one hour at steps 1, 4 and 6: it called `setMove` with a
      // move long over after each `setAddress`, and a move stands the interface on the address it arrived at. Mended
      // in the film; this holds the app's half.)
      if (size === 'desktop') {
        const stamps = [];
        for (const step of [1, 4, 6, 0]) {
          stamps.push(await page.evaluate(async (to) => {
            await window.drawn.setAddress(`/map?step=${to}`, null, 40 + to);
            return [...document.querySelectorAll('[data-map-stamp]')].map((el) => el.textContent).join(' | ');
          }, step));
        }
        if (new Set(stamps).size !== stamps.length || stamps.some((stamp) => stamp === '')) failures.push(`the Map's steps by setAddress: the stamp reads ${stamps.map((stamp) => `"${stamp}"`).join(', ')} at steps 1, 4, 6 and 0`);
        record.mapSteps = stamps;
      }
      await context.close();
      worstBy[size] = worst;
    }

    // Reduced motion, on a live page whose time is stepped by hand (Playwright's clock; `gate=off`, so every step
    // draws): the pill does not travel. The old fill goes and the new one comes by the fade's own share (the runtime
    // lengthens a live move to land on a beat, so the fade written as 1 beat runs up to 2 here).
    const calm = await browser.newContext({ viewport: { width: config.sizes.desktop.width, height: config.sizes.desktop.height }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const still = await calm.newPage();
    const stillProblems = [];
    still.on('console', (message) => {
      if (message.type() === 'error') stillProblems.push(`console: ${message.text()}`);
    });
    still.on('pageerror', (error) => stillProblems.push(`page: ${error}`));
    await still.clock.install({ time: new Date('2026-12-04T19:00:00Z') });
    await still.clock.pauseAt(new Date('2026-12-04T19:00:01Z'));
    await still.goto(`${origin}/index.html?size=desktop&data=showcase&diag=interface&gate=off#/map`, { waitUntil: 'load', timeout: LOAD_MS });
    await still.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
    await still.evaluate(() => window.drawn.ready);
    const beatMs = (await still.evaluate(() => window.drawn.info().barSeconds)) * 250;
    // Past the opening, so nothing else moves a part.
    await still.clock.fastForward(beatMs * 10);
    const seenNow = () =>
      still.evaluate(() => {
        const face = document.querySelector('[data-interface]');
        const left = (el) => el.getBoundingClientRect().left;
        const word = (tab) => document.querySelector(`[data-part="tab-pill"] [data-control="tab:${tab}"]`);
        const to = word('places').getBoundingClientRect();
        return {
          move: face.dataset.move ?? null,
          share: face.dataset.moveShare === undefined ? null : Number(face.dataset.moveShare),
          route: face.dataset.route,
          words: { map: left(word('map')), places: left(word('places')) },
          heavy: ((weights) => ['now', 'map', 'places'].filter((tab, at) => weights[at] > Math.min(...weights)))(['now', 'map', 'places'].map((tab) => Number(getComputedStyle(word(tab).querySelector('span') ?? word(tab)).fontWeight))),
          tap: { x: to.left + to.width / 2, y: to.top + to.height / 2 },
          fills: [...document.querySelectorAll('[data-part="tab-pill"] [data-lit-pill]')].map((el) => ({ x: left(el), opacity: Number(getComputedStyle(el).opacity) })),
        };
      });
    const before = await seenNow();
    await still.mouse.click(before.tap.x, before.tap.y);
    const faded = [];
    let arrived = false;
    for (let i = 0; i < 40 && !arrived; i += 1) {
      await still.clock.fastForward(beatMs / 8);
      const one = await seenNow();
      if (one.move !== null) faded.push(one);
      arrived = one.route === 'places' && one.move === null && faded.length > 0;
    }
    const after = await seenNow();
    record.litPill.reduced = { before, instants: faded.map((one) => ({ move: one.move, share: one.share, route: one.route, fills: one.fills })), after };
    if (before.move !== null || before.fills.length !== 0) failures.push(`lit pill, reduced motion: before the tap the page is in a move or draws a travelling fill (${JSON.stringify(before)})`);
    if (!arrived) failures.push(`lit pill, reduced motion: a tap on Places did not arrive there in 5 beats (${JSON.stringify(after)})`);
    if (after.fills.length !== 0) failures.push('lit pill, reduced motion: the move over, a travelling fill is still drawn');
    if (faded.length < 3) failures.push(`lit pill, reduced motion: only ${faded.length} instants of the fade were drawn in steps of an eighth of a beat`);
    // The words' boxes shift by the weight of the lit word when the interface turns at the half: each fill is held to the word as that instant draws it.
    const strayed = faded.filter((one) => one.move !== 'reduced-fade' || one.fills.length !== 2 || Math.abs(one.fills[0].x - one.words.map) > 0.5 || Math.abs(one.fills[1].x - one.words.places) > 0.5 || Math.abs(one.fills[0].opacity + one.fills[1].opacity - 1) > 0.01 || Math.abs(one.fills[1].opacity - one.share) > 0.01);
    for (const one of strayed.slice(0, 3)) failures.push(`lit pill, reduced motion: an instant of the move drew ${JSON.stringify(one)}, wanted the fade with two fills, on the Map word and on the Places word, the new one there by the fade's share and the two one whole between them`);
    // The lit word turns at the fade's half (D214).
    for (const one of faded.filter((one) => one.heavy.join() !== (one.share < 0.5 ? 'map' : 'places')).slice(0, 3)) failures.push(`lit pill, reduced motion: at ${one.share} of the fade the heavier word is ${one.heavy.join(', ') || 'none'}`);
    const comes = faded.map((one) => one.fills[1]?.opacity ?? 0);
    if (comes.some((value, i) => i > 0 && value < comes[i - 1])) failures.push(`lit pill, reduced motion: the new fill does not only come (${comes.join(', ')})`);
    if (comes.length > 0 && !(comes[comes.length - 1] > 0.5)) failures.push(`lit pill, reduced motion: the new fill never came past half (${comes.join(', ')})`);
    for (const problem of stillProblems) failures.push(`lit pill, reduced motion: ${problem}`);
    await calm.close();
    console.log(`lit pill: Map to Places, at 0, 0.25, 0.5 and 1 of the beat the page's fill stands ${[0, 0.25, 0.5, 1].map(settle).join(', ')} of the way between the two words' boxes and the canvas's panel on it, on ${SIZES.join(', ')}, the worst ${Math.max(...Object.values(worstBy)).toFixed(3)} px off; the heavier word turns to Places at the half of the beat while the Map stays the current one; on the Places word from the half of the move; the word's own fill at rest and after; reduced motion: ${faded.length} instants of the fade (in steps of an eighth of a beat) drawn with two fills on the two words, none travelling, the lit word turning at the fade's half, the new fill there by ${comes.map((value) => value.toFixed(2)).join(', ')}`);
  }

  // The opening on the interface (MOTION 9.3; SCREENS R47), in capture, where the address holds its beat: the
  // place and the temperature stand; the readings, the hours, the week and the frame's controls stand at the
  // share the runtime reads for them (`info().opening.parts`); with no opening nothing is marked.
  {
    record.opening = {};
    for (const size of SIZES) {
      const { page, context, problems } = await open(size, `/index.html?mode=capture&diag=interface&size=${size}&opening=5.25#/`);
      const seen = async (address) => {
        await page.evaluate((to) => window.drawn.setAddress(to, null, 0), address);
        return page.evaluate(() => {
          const face = document.querySelector('[data-interface]');
          const strength = (el) => Number(getComputedStyle(el).opacity);
          const parts = {};
          for (const el of face.querySelectorAll('[data-part]')) parts[el.dataset.part] = { strength: strength(el), group: el.dataset.group ?? null, marked: el.dataset.arriving ?? null, arrives: el.dataset.arrives ?? null };
          return { read: window.drawn.info().opening, told: face.dataset.opening ?? null, parts };
        });
      };
      const near2 = (a, b) => Math.abs(a - b) < 0.002;
      const mid = await seen(`/?size=${size}&opening=5.25`);
      const first = await seen(`/?size=${size}&opening=0.5`);
      const none = await seen(`/?size=${size}`);
      record.opening[size] = { read: mid.read ? mid.read.parts : null, parts: Object.fromEntries(Object.entries(mid.parts).map(([name, one]) => [name, one.strength])) };
      const key = `opening on ${size}`;
      if (!mid.read || mid.told !== 'opening') failures.push(`${key}: at opening=5.25 the runtime reads ${JSON.stringify(mid.read)} and the interface tells ${mid.told}`);
      else {
        const want = mid.read.parts;
        // R47: only the place and the temperature stand; the rest arrives as condition, readings, hours, week, tab pill.
        // A part of a screen follows the arrival it names on the page (`data-arrives`: `ScreenPart.arrives`, else its
        // group and name, src/ui/frame/opening.ts). The check keeps its own reading of the names it knows, so a part
        // of the hours, the week or the readings cannot name another arrival or none; a part it does not know by name
        // (the hour dots' line, the ring) follows what it names.
        const byName = (name, one) => (one.group === 'hours' || name.startsWith('hour:') || name === 'own:hours' || name === 'own:now-mark' ? 'hours' : one.group === 'days' || name.startsWith('day:') ? 'week' : name.startsWith('reading:') || name === 'own:readings' ? 'readings' : ['tab-pill', 'search-field', 'back-pill', 'bottom-row'].includes(name) ? 'tab-pill' : null);
        const group = (name, one) => {
          const known = byName(name, one);
          if (known === 'tab-pill') return known;
          if (known !== null && one.arrives !== known) failures.push(`${key}: the part ${name} names the arrival ${one.arrives}, wanted ${known}`);
          return one.arrives ?? known;
        };
        const counts = { readings: 0, hours: 0, week: 0, 'tab-pill': 0, stands: 0 };
        for (const [name, one] of Object.entries(mid.parts)) {
          const arrival = group(name, one);
          if (arrival === null) {
            counts.stands += 1;
            if (one.strength !== 1) failures.push(`${key}: the part ${name} stands at ${one.strength}, wanted 1 (it names no arrival of R47)`);
          } else {
            counts[arrival] = (counts[arrival] ?? 0) + 1;
            if (!near2(one.strength, want[arrival])) failures.push(`${key}: the part ${name} stands at ${one.strength}, the runtime reads ${want[arrival]} for ${arrival}`);
          }
        }
        record.opening[size].counts = counts;
        for (const name of ['readings', 'week', 'tab-pill']) if (counts[name] === 0) failures.push(`${key}: no part follows the arrival ${name}`);
        for (const name of ['place', 'hero']) if (mid.parts[name] && mid.parts[name].strength !== 1) failures.push(`${key}: ${name} does not stand from the first frame`);
        if (!(want.readings > want.hours && want.hours > want.week && want.week > want['tab-pill'])) failures.push(`${key}: the order of arrival is not R47's (${JSON.stringify(want)})`);
      }
      if (!first.read) failures.push(`${key}: at opening=0.5 the runtime reads no opening`);
      else if (Object.entries(first.parts).some(([name, one]) => ['tab-pill', 'search-field'].includes(name) && one.strength !== 0)) failures.push(`${key}: on beat 1 the tab pill or the search field already stands`);
      if (none.read !== null || none.told !== null || Object.values(none.parts).some((one) => one.marked !== null || one.strength !== 1)) failures.push(`${key}: with no opening in the address a part is still arriving`);
      for (const problem of problems) failures.push(`${key}: ${problem}`);
      await context.close();
    }
    console.log(`opening: at beat 5.25 the parts stand at the runtime's shares on 3 layouts (Desktop: ${JSON.stringify(record.opening.desktop.read)}); on beat 1 only what stands; none without it`);
  }

  // The runtime's calls the frame wires, on a live page: which launch the opening is (`createRuntime({ opening })`),
  // its end on the first key (`endOpening`), the pointer's place (`view.point`) and its leaving (`view.pointAway`).
  // A first launch lasts 2 bars and a later one 2 beats, so the page itself writes down what `info().opening` reads
  // every 10 ms and when a key went down.
  //
  // A live page draws the whole world whatever `diag` says (`diag` is read in capture only), and with no graphics
  // card one frame of it at Desktop takes about as long as the opening lasts and can hold the page's own thread
  // for that long: a key sent from outside then lands before or after the opening's own end by chance. So:
  //   1. the key is made inside the page (a `keydown` on the element in focus, as the `pointerleave` below is
  //      made), in the same task that first reads the opening running on a drawn frame. Nothing can come between
  //      the read and the key. What the line proves is the frame's wiring of a key to `endOpening`; that a key of
  //      the device reaches the page's listeners is tests/keyboard-journey.mjs's;
  //   2. the pages are Desktop's window at a quarter of the device's pixels (1408 x 792 CSS px, a drawing of
  //      352 x 198): the layout, the frame's rectangle and every CSS px the lines read are Desktop's own. The lines
  //      read calls and never a pixel. A frame is cheaper so, though not by the sixteenth the pixels are;
  //   3. an opening that had ended before the first drawn frame could be read proves nothing either way, so a fresh
  //      device (a new context of the same browser) is taken, up to CALLS_TRIES. The line fails when none could be
  //      measured, or when a key that did go down in the opening did not end it;
  //   4. the key and the mouse wait for the cover's end (row 483 and row 484, the lead's ruling D782, Dec 12, 2026):
  //      under the cover a key is dropped and the cover lies under the mouse, by rule (Dec 8), so a key or a mouse
  //      made there proves nothing of the wiring. MEASURED, LIVE WINDOW, this reader, twice: the first drawn frame
  //      read at 25.7 s and 26.7 s with the cover up; the opening over at 30.5 s and 31.6 s, the cover gone at
  //      31.2 s and 32.4 s. Where the opening was over while the cover still stood there is no opening left for a
  //      key to end: that is told, not failed, and no other page is taken (the order is the reader's, not chance).
  {
    const CALLS_SCALE = 0.25;
    const CALLS_TRIES = 3;
    const WATCH = () => {
      window.__forms = [];
      window.__events = [];
      window.__key = null;
      const formNow = () => {
        const info = window.drawn && window.drawn.info ? window.drawn.info() : null;
        return info && info.framesDrawn > 0 ? { form: info.opening ? info.opening.form : null, cover: document.getElementById('pre') !== null } : null;
      };
      setInterval(() => {
        try {
          const read = formNow();
          if (!read) return;
          const now = performance.now();
          window.__forms.push([now, read.form, read.cover]);
          // The key of a first launch: once, on the first read of a drawn frame with the cover gone, and only while
          // the opening runs.
          if (window.__pressKey && window.__key === null && !read.cover) {
            window.__key = { at: now, before: read.form, atOnce: undefined };
            if (read.form !== null) {
              const target = document.activeElement ?? document.body;
              for (const type of ['keydown', 'keyup']) target.dispatchEvent(new KeyboardEvent(type, { key: 'Shift', code: 'ShiftLeft', bubbles: true, cancelable: true }));
              window.__key.atOnce = formNow().form;
            }
          }
        } catch { /* not yet */ }
      }, 10);
      window.addEventListener('keydown', () => window.__events.push(performance.now()), true);
    };
    const live = async (before) => {
      const preset = config.sizes.desktop;
      const context = await browser.newContext({ viewport: { width: preset.width, height: preset.height }, deviceScaleFactor: CALLS_SCALE });
      const page = await context.newPage();
      // The recording and its clock first (D1349), so `before` reads the page's own clock as the app does.
      const fed = await feedWire(page, origin, 'wire-live-desktop', false);
      if (before) await context.addInitScript(before);
      await context.addInitScript(WATCH);
      const problems = [];
      page.on('pageerror', (error) => problems.push(`page: ${error}`));
      const load = async () => {
        await page.goto(`${origin}${leveled('/index.html#/')}`, { waitUntil: 'load', timeout: LOAD_MS });
        await page.waitForFunction(() => window.__forms.length > 0, null, { timeout: 120000 });
      };
      await load();
      return { page, context, problems, load, fed };
    };
    const forms = (page) => page.evaluate(() => window.__forms.map((one) => one[1]));
    record.calls = {};
    // A device that keeps nothing: a first launch; any key ends it at once. `sessionStorage` marks the first load
    // of the page, so the reload further down presses nothing.
    const PRESS = () => {
      window.__pressKey = window.sessionStorage.getItem('calls-key') === null;
      window.sessionStorage.setItem('calls-key', '1');
    };
    let fresh = null;
    let key = null;
    const tries = [];
    for (let attempt = 1; attempt <= CALLS_TRIES; attempt += 1) {
      fresh = await live(PRESS);
      await fresh.page.waitForFunction(() => window.__key !== null && window.__forms[window.__forms.length - 1][0] > window.__key.at + 50, null, { timeout: 120000 });
      key = await fresh.page.evaluate(() => {
        const { at, before, atOnce } = window.__key;
        const after = window.__forms.filter((one) => one[0] > at);
        // The opening over while the cover still stood: the first read with no opening, and the cover's last read.
        const over = window.__forms.find((one) => one[1] === null);
        const covered = window.__forms.filter((one) => one[2]).pop();
        return { first: window.__forms[0][1], before, atOnce, after: after.length ? after[0][1] : undefined, afterMs: after.length ? after[0][0] - at : null, keysHeard: window.__events.length, told: null, overUnderCover: over !== undefined && over[2] === true, overMs: over ? Math.round(over[0]) : null, coverMs: covered ? Math.round(covered[0]) : null };
      });
      tries.push({ before: key.before, atOnce: key.atOnce ?? null, after: key.after ?? null });
      // Measured (the key went down in the opening), or the opening was over under the cover (the reader's own
      // order, not chance), or the last page: no other page is taken.
      if (key.before === 'first' || (key.first === 'first' && key.overUnderCover) || attempt === CALLS_TRIES) break;
      for (const problem of fresh.problems) failures.push(`calls: ${problem}`);
      failures.push(...wireFails('calls', fresh.fed));
      await wireRest(fresh.page);
      await fresh.context.close();
    }
    key.tries = tries;
    record.calls.first = key;
    if (key.first !== 'first') failures.push(`calls: a first visit's first drawn frame read opens as ${key.first}, wanted first`);
    else if (key.before !== 'first' && key.overUnderCover) screenFindings.push(`calls: a first visit opens as first; on this reader the opening was over (${key.overMs} ms) while the cover still stood (its last read ${key.coverMs} ms), and a key under the cover is dropped by rule: the opening's end by a key is not measured here`);
    else if (key.before !== 'first') failures.push(`calls: on ${tries.length} fresh pages a first visit's opening was not running on the first drawn frame read with the cover gone (${JSON.stringify(tries)}), wanted first; its end by a key is not measured`);
    else {
      if (key.keysHeard < 1) failures.push('calls: the key made in the page was not heard by the page');
      if (key.atOnce !== null) failures.push(`calls: in the task of the key the opening still runs (${key.atOnce})`);
      if (key.after !== null) failures.push(`calls: after a key the opening still runs (${key.after})`);
    }
    // The pointer's place: the mouse moved over the frame, then a made `pointerleave` (the test's mouse cannot leave the window).
    // Once the cover has gone: under it the cover lies under the mouse and the frame is told nothing, by rule.
    await fresh.page.waitForFunction(() => document.getElementById('pre') === null, null, { timeout: 120000 });
    await fresh.page.evaluate(() => {
      window.__calls = [];
      const view = window.drawn.view;
      const point = view.point.bind(view);
      const away = view.pointAway.bind(view);
      view.point = (x, y) => { window.__calls.push(['point', x, y]); point(x, y); };
      view.pointAway = () => { window.__calls.push(['away']); away(); };
    });
    await fresh.page.mouse.move(700, 400);
    await fresh.page.mouse.move(912, 316, { steps: 3 });
    await fresh.page.evaluate(() => document.querySelector('canvas').parentElement.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' })));
    const calls = await fresh.page.evaluate(() => window.__calls);
    record.calls.pointer = calls.slice(-3);
    const lastPoint = calls.filter((one) => one[0] === 'point').pop();
    if (!lastPoint || Math.abs(lastPoint[1] - 912) > 0.5 || Math.abs(lastPoint[2] - 316) > 0.5) failures.push(`calls: the mouse at 912, 316 of the frame was told to view.point as ${JSON.stringify(lastPoint)}`);
    if (!calls.length || calls[calls.length - 1][0] !== 'away') failures.push(`calls: the pointer leaving the frame did not call view.pointAway (${JSON.stringify(calls.slice(-2))})`);
    // Come back to at once (a reload: going to the same address again would not load the page): no opening.
    await fresh.page.reload({ waitUntil: 'load', timeout: LOAD_MS });
    await fresh.page.waitForFunction(() => window.__calls === undefined && window.__forms.length > 0, null, { timeout: 120000 });
    await fresh.page.waitForFunction(() => window.__forms.length > 5);
    record.calls.soon = [...new Set(await forms(fresh.page))];
    if (record.calls.soon.some((one) => one !== null)) failures.push(`calls: come back to at once, the app opens as ${record.calls.soon.join(', ')}, wanted no opening`);
    for (const problem of fresh.problems) failures.push(`calls: ${problem}`);
    failures.push(...wireFails('calls', fresh.fed));
    await wireRest(fresh.page);
    await fresh.context.close();
    // Away 31 minutes: a later launch.
    const later = await live(() => window.localStorage.setItem('visited', String(Date.now() - 31 * 60 * 1000)));
    // The later opening (2 beats) ends by the page's motion, not within 60 s of the wall.
    record.calls.laterWait = await byMotion(later.page, () => window.__forms.some((one) => one[1] === null));
    const laterForms = await later.page.evaluate(() => ({ first: window.__forms[0][1], ms: (window.__forms.find((one) => one[1] === null) ?? [NaN])[0] - window.__forms[0][0] }));
    record.calls.later = laterForms;
    if (laterForms.first !== 'later') failures.push(`calls: after 31 minutes away the app opens as ${laterForms.first}, wanted later`);
    for (const problem of later.problems) failures.push(`calls: ${problem}`);
    failures.push(...wireFails('calls', later.fed));
    await wireRest(later.page);
    await later.context.close();
    console.log(`calls: a first visit opens as ${key.first}; ${key.before === 'first' ? 'a key in the task that read it with the cover gone ends it' : 'the opening was over under the cover, its end by a key not measured'} (${key.atOnce} at once, ${key.after} on the read ${key.afterMs === null ? 'never' : Math.round(key.afterMs)} ms after; page ${tries.length} of ${CALLS_TRIES}, a drawing of ${Math.round(config.sizes.desktop.width * CALLS_SCALE)} x ${Math.round(config.sizes.desktop.height * CALLS_SCALE)}); come back to at once: ${JSON.stringify(record.calls.soon)}; after 31 minutes: ${laterForms.first}, over in ${Math.round(laterForms.ms)} ms; view.point got ${JSON.stringify(lastPoint)} and pointAway was called on leaving`);
  }

  // `under` (the screen Search lies on, from the store): on a live page Search opened over Wind leaves the world
  // staging Wind, as it stood, and the interface tells the same screen underneath.
  {
    const { page, context, problems, fed } = await open('desktop', '/index.html#/wind', undefined, 'wire-live-desktop');
    await page.waitForFunction(() => window.drawn.info().framesDrawn > 1, null, { timeout: 120000 });
    // These lines judge what the world stages under Search, not the opening: it is ended by a key.
    await pastOpening(page, 'under');
    const stagedBy = () => page.evaluate(() => window.drawn.info().world.last?.stagedBy ?? null);
    const before = await stagedBy();
    await page.keyboard.press('/');
    // The interface stands on Search part way through the move: by the page's motion, not within the library's 30 s of the wall.
    const onSearch = await byMotion(page, () => document.querySelector('[data-interface]').dataset.route === 'search');
    if (!onSearch.ok) failures.push(`under: the interface did not come to Search, ${ranOut(onSearch)}`);
    const drawnAt = await page.evaluate(() => window.drawn.info().framesDrawn);
    await page.waitForFunction((n) => window.drawn.info().framesDrawn > n + 1, drawnAt, { timeout: 180000 });
    const after = await stagedBy();
    const told = await page.evaluate(() => document.querySelector('[data-under]')?.dataset.under ?? null);
    record.under = { before, after, told };
    if (before === null || after !== before) failures.push(`under: Search over Wind is staged by ${after}, Wind was staged by ${before}`);
    if (told !== 'wind') failures.push(`under: the interface tells ${told} under Search, wanted wind`);
    for (const problem of problems) failures.push(`under: ${problem}`);
    failures.push(...wireFails('under', fed));
    await wireRest(page);
    await context.close();
    console.log(`under: Search opened over Wind on a live page: the world is staged by ${after} (before: ${before}), the interface tells ${told} underneath`);
  }

  // `drawer=standins`: only a capture address may ask for the stand-in drawer (the film tool's fast pass).
  {
    const drawerAt = async (url) => {
      const { page, context, fed } = await open('desktop', url, undefined, url.includes('mode=capture') ? null : 'wire-live-desktop');
      const drawer = await page.evaluate(() => window.drawn.info().world.drawer ?? null);
      if (fed) {
        failures.push(...wireFails('drawer', fed));
        await wireRest(page);
      }
      await context.close();
      return drawer;
    };
    record.drawer = {
      captureAsked: await drawerAt('/index.html?mode=capture&size=desktop&drawer=standins#/'),
      capturePlain: await drawerAt('/index.html?mode=capture&size=desktop#/'),
      liveAsked: await drawerAt('/index.html?drawer=standins#/'),
    };
    if (record.drawer.captureAsked !== 'standins') failures.push(`drawer: a capture address with drawer=standins is drawn by ${record.drawer.captureAsked}`);
    if (record.drawer.capturePlain !== 'pipeline') failures.push(`drawer: a plain capture address is drawn by ${record.drawer.capturePlain}`);
    if (record.drawer.liveAsked !== 'pipeline') failures.push(`drawer: a visitor's address with drawer=standins is drawn by ${record.drawer.liveAsked}, wanted the pipeline`);
    console.log(`drawer: capture with drawer=standins ${record.drawer.captureAsked}; capture alone ${record.drawer.capturePlain}; a visitor's address with the word ${record.drawer.liveAsked}`);
  }

  // iPhone Search (D70): the dark screen lies over the whole canvas: the canvas's own ground, or the page's opaque fill where the page lays it; the world draws on under it.
  {
    const { page, context } = await open('iphone', '/index.html?mode=capture&size=iphone#/search');
    const dark = await page.evaluate(() => {
      const dim = document.querySelector('[data-standin="search-dim"]');
      const frame = document.querySelector('[data-frame="app"]').getBoundingClientRect();
      if (!dim) return null;
      const box = dim.getBoundingClientRect();
      return { colour: getComputedStyle(dim).backgroundColor, by: dim.getAttribute('data-dim-by'), covers: Math.abs(box.left - frame.left) < 0.5 && Math.abs(box.top - frame.top) < 0.5 && Math.abs(box.width - frame.width) < 0.5 && Math.abs(box.height - frame.height) < 0.5, drawn: window.drawn.info().framesDrawn };
    });
    record.phoneSearch = dark;
    if (!dark) failures.push('iPhone Search: no plain dark screen');
    else {
      // Restated Dec 11, 2026: since the canvas draws Search's ground on a phone (the screens' panel `search-ground`, the scene soft and
      // dimmed) the page lays a clear layer there and says so (`data-dim-by="canvas"`, src/ui/frame/dim.tsx); only where the page lays
      // the ground itself must its fill be opaque. Before: the page's own fill was asked opaque on every road.
      if (dark.by !== 'canvas' && !/^rgb\(/.test(dark.colour)) failures.push(`iPhone Search: the dark screen is laid by the page and is not opaque (${dark.colour})`);
      if (!dark.covers) failures.push('iPhone Search: the dark screen does not cover the frame');
    }
    await context.close();
  }
  // The Back pill on iPhone Warning (ruled by the lead, 4:01 AM MT; approved iPhone 14): "Map" stands at top left above
  // the open sheet. It is covered only while the sheet's top stands over it (the raised rest, top 104), it is no
  // Tab stop while the dialog holds the focus, and a tap on it is a tap outside: it closes the sheet.
  {
    const { page, context } = await open('iphone', '/index.html?mode=capture&size=iphone#/warning');
    const read = () =>
      page.evaluate(() => {
        const part = document.querySelector('[data-part="back-pill"]');
        const button = part?.querySelector('button') ?? null;
        const sheet = document.querySelector('[data-sheet]');
        const frame = document.querySelector('[data-frame="app"]').getBoundingClientRect();
        const box = button?.getBoundingClientRect() ?? null;
        return {
          pill: box && button ? { x: box.left - frame.left, y: box.top - frame.top, height: box.height, text: button.textContent, stop: button.tabIndex === 0, shown: getComputedStyle(button).visibility === 'visible' } : null,
          sheet: sheet ? { at: sheet.getAttribute('data-sheet-at'), top: sheet.getBoundingClientRect().top - frame.top } : null,
          route: document.querySelector('[data-interface]')?.getAttribute('data-route') ?? location.hash,
        };
      });
    const rest = await read();
    record.phoneWarningBack = { rest };
    if (!rest.pill) failures.push('iPhone Warning: no Back pill above the open sheet');
    else {
      if (!rest.pill.shown) failures.push('iPhone Warning: the Back pill is covered while the sheet is at rest');
      if (rest.pill.text !== 'Map') failures.push(`iPhone Warning: the Back pill reads ${rest.pill.text}`);
      if (Math.abs(rest.pill.x - 20) > 0.6 || Math.abs(rest.pill.y - 60) > 0.6 || Math.abs(rest.pill.height - 44) > 0.6) failures.push(`iPhone Warning: the Back pill at ${rest.pill.x}, ${rest.pill.y}, ${rest.pill.height} tall`);
      if (rest.pill.stop) failures.push('iPhone Warning: the Back pill is a Tab stop while the dialog holds the focus');
      if (!rest.sheet || !(rest.sheet.top > rest.pill.y + rest.pill.height)) failures.push(`iPhone Warning: the sheet at rest is not below the pill (${JSON.stringify(rest.sheet)})`);
      await page.evaluate(() => window.drawn.frame(0));
      await page.screenshot({ path: join(OUT, 'phone-warning-back-pill.png'), type: 'png', timeout: SHOT_MS });
      record.stills.push('phone-warning-back-pill.png');
      // The sheet dragged to its raised rest: its top stands over the pill, which is covered.
      const grip = await page.evaluate(() => {
        const box = document.querySelector('[data-sheet-grip]')?.getBoundingClientRect();
        return box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : null;
      });
      if (!grip) failures.push('iPhone Warning: the sheet has no grip to raise it by');
      else {
        await page.mouse.move(grip.x, grip.y);
        await page.mouse.down();
        await page.mouse.move(grip.x, grip.y - 150, { steps: 4 });
        await page.mouse.move(grip.x, grip.y - 300, { steps: 4 });
        await page.mouse.up();
        const raised = await read();
        record.phoneWarningBack.raised = raised;
        if (raised.sheet?.at !== 'up') failures.push(`iPhone Warning: after the drag up the sheet is ${JSON.stringify(raised.sheet)}`);
        else if (raised.pill?.shown) failures.push('iPhone Warning: the Back pill shows over the raised sheet');
        const top = raised.sheet ? raised.sheet.top + 22 : grip.y - 267;
        await page.mouse.move(grip.x, top);
        await page.mouse.down();
        await page.mouse.move(grip.x, top + 150, { steps: 4 });
        await page.mouse.move(grip.x, top + 267, { steps: 4 });
        await page.mouse.up();
        const lowered = await read();
        record.phoneWarningBack.lowered = lowered;
        if (lowered.sheet?.at !== 'rest' || !lowered.pill?.shown) failures.push(`iPhone Warning: after the drag down the sheet is ${JSON.stringify(lowered.sheet)} and the Back pill ${lowered.pill?.shown ? 'shows' : 'is covered'}`);
      }
      // A tap on the pill is a tap outside: the sheet closes, the Storm screen stands.
      await page.evaluate(() => document.querySelector('[data-part="back-pill"] button').click());
      const after = await page.evaluate(() => ({ hash: location.hash, sheet: document.querySelector('[data-sheet]') !== null }));
      record.phoneWarningBack.after = after;
      if (!/^#\/storm/.test(after.hash) || after.sheet) failures.push(`iPhone Warning: a tap on the Back pill leaves ${JSON.stringify(after)}`);
    }
    await context.close();
  }

  // O14: a still is a function of its address and frame alone. Found (Dec 5, 2026): the app reads no clock and no
  // load order in capture; what differed was the browser. Chromium drew the page's type on its graphics process,
  // whose glyph and path store is carried from one page of a browser to the next, so the nth page of one browser
  // could differ from its first by 1 of 255 in a few dozen px of the large numerals. Since O23 the tools' own launch
  // list (`LAUNCH_FLAGS` of tools/lib/browser.mjs) holds `--disable-gpu-rasterization`: the browser draws the page
  // in software, and every check here launches with that one list. Three things are checked:
  //   1. fresh pages of one browser whose clocks stand ten minutes and half a year apart, other screens drawn
  //      between them, the last with the font's answer held back 1.5 s, give the same bytes: the app is a function
  //      of its address and frame;
  //   2. the first page of each of two fresh browsers, the clock moved ten minutes between them, gives the same
  //      bytes: what `npm run still` makes (one browser a still) repeats;
  //   3. a later page of this run's own browser, which has drawn many pages by now, gives the world's same pixels;
  //      told, not failed: whether its page's bytes differ from a first page's.
  // The stand-in drawer, so that a page is quick; `node tests/still-clock.mjs` draws the whole picture, by hand.
  {
    const STILL_URL = '/index.html?mode=capture&size=desktop&drawer=standins#/';
    const OTHERS = ['/index.html?mode=capture&size=iphone&drawer=standins#/wind', '/index.html?mode=capture&size=ipad&drawer=standins#/moon'];
    const preset = config.sizes.desktop;
    /** One still of frame 600 in a fresh page of `from`, the page's clock at `clock`. */
    const still = async (from, clock, slowFont, url = STILL_URL, size = preset) => {
      const context = await from.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      await page.clock.install({ time: new Date(clock) });
      if (slowFont) {
        await page.route(/\.(woff2?|ttf|otf)(\?|$)/, async (route) => {
          await new Promise((done) => setTimeout(done, 1500));
          await route.continue();
        });
      }
      await page.goto(`${origin}${leveled(url)}`, { waitUntil: 'load', timeout: LOAD_MS });
      await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
      await page.evaluate(() => window.drawn.ready);
      await page.evaluate(() => window.drawn.frame(600));
      const world = await page.evaluate(() => window.drawn.pixelHash());
      const png = await page.screenshot({ type: 'png', timeout: 120000 });
      await context.close();
      return { clock, slowFont, world: world.slice(0, 16), bytes: createHash('sha256').update(png).digest('hex').slice(0, 16) };
    };
    const fresh = () => chromium.launch({ executablePath: findBrowser(), headless: true, args: [...LAUNCH_FLAGS] });
    const differ = (shots) => shots.some((shot) => shot.bytes !== shots[0].bytes || shot.world !== shots[0].world);

    // 1. Three pages of one browser, other screens between them.
    const software = await fresh();
    const plain = [];
    try {
      plain.push(await still(software, '2026-12-05T14:00:00Z', false));
      await still(software, '2026-12-05T14:05:00Z', false, OTHERS[0], config.sizes.iphone);
      plain.push(await still(software, '2026-12-05T14:10:00Z', false));
      await still(software, '2026-12-05T14:15:00Z', false, OTHERS[1], config.sizes.ipad);
      plain.push(await still(software, '2027-06-21T03:00:00Z', true));
    } finally {
      await software.close();
    }
    // 2. The first page of two fresh browsers.
    const firsts = [];
    for (const clock of ['2026-12-05T14:00:00Z', '2026-12-05T14:10:00Z']) {
      const one = await fresh();
      try {
        firsts.push(await still(one, clock, false));
      } finally {
        await one.close();
      }
    }
    // 3. A later page of this run's own browser, which has drawn many pages by now.
    const later = await still(browser, '2026-12-05T14:10:00Z', false);
    record.stillClock = { software: plain, firstPages: firsts, laterPage: later };
    if (differ(plain)) failures.push(`a still follows the page's clock or a load order (three pages of one browser): ${JSON.stringify(plain)}`);
    if (differ(firsts)) failures.push(`a still follows the page's clock (the first page of two fresh browsers): ${JSON.stringify(firsts)}`);
    if (later.world !== firsts[0].world) failures.push(`the world's pixels differ between two pages: ${later.world} and ${firsts[0].world}`);
    if (later.bytes !== firsts[0].bytes) screenFindings.push(`a later page of one browser gives other bytes than a browser's first page for the same frame (${later.bytes} and ${firsts[0].bytes}): the browser's graphics process carries its glyph store from page to page; the app's side is the same (the world's hash ${later.world})`);
    if (!differ(plain) && !differ(firsts)) console.log(`still: frame 600 on Desktop is the same bytes with the page's clock ten minutes and half a year on, other screens between and the font held back 1.5 s (three pages of one browser, ${plain[0].bytes}), and on the first page of two fresh browsers (${firsts[0].bytes})`);
  }
});

record.failures = failures;
record.screenFindings = screenFindings;
writeFileSync(join(OUT, 'frame-checks.json'), `${JSON.stringify(record, null, 2)}\n`);
for (const finding of screenFindings) console.log(`frame-checks: told, not failed: ${finding}`);
if (failures.length > 0) {
  console.error(`frame-checks: ${failures.length} failures`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}
console.log(`frame-checks: 17 addresses and 11 states on 3 frames, the review menu on 3 layouts, ${record.stills.length} stills in out/work/frame-checks/, no console error`);
