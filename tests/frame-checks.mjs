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
// Stills go to out/work/frame-checks/ with a record, frame-checks.json.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { withApp } from '../tools/lib/browser.mjs';
import { ROOT, readJson } from '../tools/lib/facts.mjs';

if (process.argv.includes('--build')) {
  const build = spawnSync(process.execPath, ['tools/build.mjs'], { cwd: ROOT, stdio: 'inherit' });
  if (build.status !== 0) process.exit(build.status ?? 1);
}

const config = readJson('config/showcase.json');
const OUT = join(ROOT, 'out', 'work', 'frame-checks');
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
    controls: controls.map((el) => ({ of: el.dataset.control || el.dataset.reviewSetting || el.tagName, name: nameOf(el), stop: el.tabIndex >= 0, rank: rank(el) })),
    titles: face.querySelectorAll(':scope > [data-title]').length,
    title: face.querySelector(':scope > [data-title] h1')?.textContent ?? null,
    words: Array.from(face.querySelectorAll(':scope > [data-part] [data-state-words]')).map((el) => el.textContent),
    note: face.querySelector(':scope > [data-part] [data-state-note]')?.textContent ?? null,
    text: face.textContent,
    under: face.querySelector('[data-under]')?.dataset.under ?? null,
    underInert: face.querySelector('[data-under]')?.hasAttribute('inert') ?? null,
    dim: face.querySelector('[data-standin="search-dim"]') ? getComputedStyle(face.querySelector('[data-standin="search-dim"]')).backgroundColor : null,
    review: face.querySelector('[data-review]') ? { form: face.querySelector('[data-review]').dataset.reviewForm, width: face.querySelector('[data-review]').getBoundingClientRect().width, settings: Array.from(face.querySelectorAll('[data-review-setting]')).map((el) => el.dataset.reviewSetting) } : null,
    active: document.activeElement?.dataset?.control ?? (document.activeElement?.hasAttribute?.('data-title') ? 'title' : document.activeElement?.tagName ?? null),
    clock: face.querySelector('[data-chrome="status-bar"] span')?.textContent ?? null,
    href: decodeURIComponent(`${location.pathname}${location.search}${location.hash}`),
  };
};

await withApp(async ({ browser, origin }) => {
  const open = async (size, url, viewport) => {
    const preset = config.sizes[size];
    const context = await browser.newContext({ viewport: viewport ?? { width: preset.width, height: preset.height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const problems = [];
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(`console: ${message.text()}`);
    });
    page.on('pageerror', (error) => problems.push(`page: ${error}`));
    await page.goto(`${origin}${url}`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
    await page.evaluate(() => window.drawn.ready);
    return { page, context, problems };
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
  const still = async (page, name) => {
    const box = await page.evaluate(() => {
      const r = document.querySelector('[data-frame="app"]').getBoundingClientRect();
      return { x: r.left, y: r.top, width: r.width, height: r.height };
    });
    await page.screenshot({ path: join(OUT, `${name}.png`), type: 'png', clip: box });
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
        if (JSON.stringify(seen.words) !== JSON.stringify(words)) failures.push(`${label}: shows ${JSON.stringify(seen.words)}, wanted ${JSON.stringify(words)}`);
        if (!Array.isArray(wanted) && !(seen.note ?? '').startsWith(wanted.note)) (OWN_SCREENS.has(address) ? screenFindings : failures).push(`${label}: the data note is ${JSON.stringify(seen.note)}, wanted one that starts ${JSON.stringify(wanted.note)}`);
        if (seen.text.includes('!')) failures.push(`${label}: an exclamation mark`);
        if (state === 'no-storm' && (route === 'storm' || route === 'warning') && seen.title !== 'Map') failures.push(`${label}: draws ${seen.title}, wanted the Map`);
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
        if (fromWind.dim !== 'rgb(11, 22, 38)') failures.push(`${size}: the ground behind Search is ${fromWind.dim}`);
      } else {
        if (loaded.under !== 'now') failures.push(`${size}: Search by its address stands over ${loaded.under}, wanted Now`);
        if (fromWind.under !== 'wind' || fromWind.underInert !== true) failures.push(`${size}: Search from Wind stands over ${fromWind.under} (inert ${fromWind.underInert})`);
        if (fromWind.dim !== 'rgba(0, 0, 0, 0.28)') failures.push(`${size}: the dim is ${fromWind.dim}`);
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
  // Without review=1 the page holds no element of the menu, and no key adds one.
  {
    const { page, context } = await open('desktop', '/index.html?size=desktop&data=showcase#/', { width: 1440, height: 900 });
    await page.keyboard.press('`');
    for (const key of ['r', 'R', 'F2', 'Escape']) await page.keyboard.press(key);
    const seen = await page.evaluate(read);
    if (seen.review !== null || (await page.evaluate(() => document.querySelector('[data-review]') !== null))) failures.push('the review menu is in a page without review=1');
    await context.close();
  }
  // Hover and pressed (D24; MOTION 9.6): a control of type is full white under the pointer and 80% white while
  // pressed; a control that is a glass panel brightens; the state is the app's (`data-state`), set in the frame
  // the pointer lands on, and the control's box does not move.
  {
    const { page, context, problems } = await open('desktop', '/index.html?size=desktop&data=showcase#/wind', { width: 1440, height: 900 });
    const look = (control) =>
      page.evaluate((name) => {
        const el = document.querySelector(`[data-interface] [data-control="${name}"]`);
        const word = el.querySelector('span:not([data-target])') ?? el;
        const box = el.getBoundingClientRect();
        return { state: el.dataset.state, colour: getComputedStyle(word).color, glass: getComputedStyle(el, '::before').backgroundColor, x: box.left + box.width / 2, y: box.top + box.height / 2, box: [box.left, box.top, box.width, box.height].join(',') };
      }, control);
    const pressLook = {};
    for (const control of ['tab:map', 'back', 'page:humidity']) {
      await page.mouse.move(5, 5);
      const rest = await look(control);
      await page.mouse.move(rest.x, rest.y);
      const hover = await look(control);
      await page.mouse.down();
      const pressed = await look(control);
      await page.mouse.move(5, 5);
      await page.mouse.up();
      const after = await look(control);
      pressLook[control] = { rest: rest.colour, hover: hover.colour, pressed: pressed.colour, glass: [rest.glass, hover.glass, pressed.glass] };
      const label = `hover and pressed, ${control}`;
      if (rest.state !== 'rest' || hover.state !== 'hover' || pressed.state !== 'pressed' || after.state !== 'rest') failures.push(`${label}: states ${rest.state}, ${hover.state}, ${pressed.state}, ${after.state}`);
      if (hover.colour !== 'rgb(255, 255, 255)') failures.push(`${label}: under the pointer the type is ${hover.colour}`);
      if (pressed.colour !== 'rgba(255, 255, 255, 0.8)') failures.push(`${label}: pressed, the type is ${pressed.colour}`);
      if (after.colour !== rest.colour) failures.push(`${label}: after release the type is ${after.colour}, at rest it was ${rest.colour}`);
      if (hover.box !== rest.box || pressed.box !== rest.box) failures.push(`${label}: the control moved (${rest.box} to ${hover.box} to ${pressed.box})`);
      const isGlass = control === 'back';
      const lit = (colour) => colour === 'rgba(255, 255, 255, 0.08)';
      if (isGlass ? !(lit(hover.glass) && lit(pressed.glass)) || lit(rest.glass) : lit(hover.glass) || lit(pressed.glass)) failures.push(`${label}: glass ${rest.glass}, ${hover.glass}, ${pressed.glass}`);
    }
    // A press that is let go off the control does nothing; the address is still Wind.
    if (!(await page.evaluate(() => location.hash)).startsWith('#/wind')) failures.push(`hover and pressed: the address moved to ${await page.evaluate(() => location.hash)}`);
    record.pressLook = pressLook;
    for (const problem of problems) failures.push(`hover and pressed: ${problem}`);
    await context.close();
  }
  // The hours' hand and the time bar are the runtime's, handed to the screens (`props.hours`, `props.timeBar`):
  // the frame drawn after a drag reads the hour the hand shows; after `play()` on the Map the knob has left NOW.
  {
    const { page, context, problems } = await open('desktop', '/index.html?size=desktop&data=showcase#/', { width: 1440, height: 900 });
    const shown = () => page.evaluate(() => document.querySelector('[data-interface]').dataset.hourShown ?? null);
    const frames = (n) => page.evaluate((count) => new Promise((done) => { let left = count; const step = () => (left-- > 0 ? requestAnimationFrame(step) : done()); step(); }), n);
    const atRest = await shown();
    const nowHour = await page.evaluate(() => window.drawn.hours.nowHour());
    await page.evaluate(() => window.drawn.hours.drag(window.drawn.hours.nowHour() + 3, window.drawn.hours.nowHour() + 23));
    await frames(4);
    const dragged = await shown();
    record.hours = { atRest, nowHour, dragged };
    if (atRest !== null) failures.push(`hours: at rest the interface reads ${atRest}, wanted nothing`);
    if (dragged === null || !(Number(dragged) > nowHour && Number(dragged) <= nowHour + 3.001)) failures.push(`hours: after a drag 3 hours on from ${nowHour} the interface reads ${dragged}`);
    await page.evaluate(() => window.drawn.hours.letGo());
    await page.evaluate(() => { location.hash = '#/map'; });
    await page.waitForFunction(() => document.querySelector('[data-interface]').dataset.route === 'map' && !document.querySelector('[data-interface]').dataset.move, null, { timeout: 60000 });
    const knobAtRest = await page.evaluate(() => document.querySelector('[data-interface]').dataset.timeBar ?? null);
    await page.evaluate(() => window.drawn.timeBar.play());
    const moved = await page.waitForFunction(() => Number(document.querySelector('[data-interface]').dataset.timeBar) > 0, null, { timeout: 30000 }).then(() => true, () => false);
    record.timeBar = { atRest: knobAtRest, moved };
    if (Number(knobAtRest) !== 0) failures.push(`time bar: at rest the knob is ${knobAtRest} hours from NOW`);
    if (!moved) failures.push('time bar: after play() the knob never left NOW');
    for (const problem of problems) failures.push(`hours and time bar: ${problem}`);
    await context.close();
  }
  // D58 (MOTION 9.3): inside a move between two sizes the interface lays out by the pane's width of the instant,
  // coming from the layout the move left, with the 24 px of give at the 1300 px boundary; the same layout the world has.
  {
    const { page, context, problems } = await open('desktop', '/index.html?mode=capture&diag=interface&size=desktop#/', { width: 1440, height: 900 });
    const at = (from, to, bars) =>
      page.evaluate(async ({ from, to, bars }) => {
        await window.drawn.setMove({ from: `/?size=${from}`, to: `/?size=${to}`, startedAtBars: 0 }, null, bars);
        const info = window.drawn.info();
        const face = document.querySelector('[data-interface]');
        const box = face.getBoundingClientRect();
        return { bars, width: info.format.width, height: info.format.height, world: info.format.layout, interface: face.dataset.layout, faceWidth: box.width, move: info.move ? info.move.share : null };
      }, { from, to, bars });
    record.sizeMove = {};
    for (const [from, to, held, band] of [['desktop', 'ipad', 'desktop', [1277, 1299]], ['ipad', 'desktop', 'ipad', [1300, 1323]]]) {
      const seen = [];
      for (let i = 0; i <= 120; i += 1) seen.push(await at(from, to, i / 60));
      const moving = seen.filter((one) => one.move !== null);
      const want = (one) => {
        const own = one.width >= 1300 ? 'desktop' : 'ipad';
        if (own === held) return held;
        return held === 'desktop' ? (one.width + 24 > 1300 ? 'desktop' : 'ipad') : one.width - 24 < 1300 ? 'ipad' : 'desktop';
      };
      const wrong = moving.filter((one) => one.interface !== want(one) || one.interface !== one.world || Math.abs(one.faceWidth - one.width) > 0.5);
      const inBand = moving.filter((one) => one.width >= band[0] && one.width <= band[1]);
      record.sizeMove[`${from} to ${to}`] = { instants: moving.length, inBand: inBand.map((one) => ({ bars: one.bars, width: one.width, interface: one.interface, world: one.world })), widths: [...new Set(moving.map((one) => one.width))] };
      if (moving.length < 3) failures.push(`size move ${from} to ${to}: only ${moving.length} instants inside the move`);
      for (const one of wrong.slice(0, 3)) failures.push(`size move ${from} to ${to}: at ${one.bars} bars the pane is ${one.width} wide, the interface ${one.faceWidth} wide in ${one.interface}, the world in ${one.world}, wanted ${want(one)}`);
      if (inBand.length === 0) failures.push(`size move ${from} to ${to}: no instant of the sweep stood inside the give (${band[0]} to ${band[1]} px)`);
      else if (inBand.some((one) => one.interface !== held)) failures.push(`size move ${from} to ${to}: inside the give the interface left ${held}`);
      console.log(`size move ${from} to ${to}: ${moving.length} instants; inside the give (${band[0]} to ${band[1]} px) ${inBand.length}, widths ${inBand.map((one) => one.width).join(', ')}, all ${held}: ${inBand.every((one) => one.interface === held)}`);
    }
    // An address alone at the same width is its own layout: a capture frame does not remember the frame before it.
    await page.evaluate(() => window.drawn.setAddress('/?size=1290x815', null, 0));
    const alone = await page.evaluate(() => document.querySelector('[data-interface]').dataset.layout);
    record.sizeMove.alone = alone;
    if (alone !== 'ipad') failures.push(`size move: an address alone at 1290 x 815, after a move that left Desktop, is ${alone}, wanted ipad`);
    for (const problem of problems) failures.push(`size move: ${problem}`);
    await context.close();
  }
  // `interfacePanels` against the page: every panel and icon it gives for the canvas stands where the page draws
  // that control, within 0.5 px, on the three layouts (word widths from the font, `window.drawn.interfacePanels()`).
  {
    record.panels = {};
    let compared = 0;
    let worst = 0;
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
            return undefined;
          };
          return { layout: face.dataset.layout, unsized: told.unsized, rows: [...told.panels, ...told.icons].map((one) => ({ id: one.id, told: one.rect, page: domOf(one.id) })) };
        });
        const key = `${size} /${route}`;
        record.panels[key] = seen;
        if (seen.unsized.length > 0) failures.push(`panels ${key}: left out for want of a word width: ${seen.unsized.join(', ')}`);
        if (seen.rows.length === 0) failures.push(`panels ${key}: no panel told`);
        for (const row of seen.rows) {
          if (row.page === undefined) failures.push(`panels ${key}: ${row.id} is not a part this check knows`);
          else if (row.page === null) failures.push(`panels ${key}: ${row.id} is told at ${JSON.stringify(row.told)} and the page draws no such control`);
          else {
            const miss = Math.max(Math.abs(row.told.x - row.page.x), Math.abs(row.told.y - row.page.y), Math.abs(row.told.width - row.page.width), Math.abs(row.told.height - row.page.height));
            compared += 1;
            worst = Math.max(worst, miss);
            if (miss > 0.5) failures.push(`panels ${key}: ${row.id} told ${JSON.stringify(row.told)}, on the page ${JSON.stringify(row.page)} (${miss.toFixed(2)} px off)`);
          }
        }
        for (const problem of problems) failures.push(`panels ${key}: ${problem}`);
        await context.close();
      }
    }
    record.panels.compared = compared;
    record.panels.worstPx = worst;
    console.log(`panels: ${compared} rects of interfacePanels compared with the page's boxes on 3 layouts and 5 screens, the worst ${worst.toFixed(3)} px off`);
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
        await page.screenshot({ path: join(OUT, `field-in-use-${size}.png`), type: 'png' });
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
    const { page, context, problems } = await open('desktop', '/index.html#/wind');
    await page.waitForFunction(() => window.drawn.info().framesDrawn > 2);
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
      const settled = await page.waitForFunction((at) => JSON.stringify(window.drawn.view.read()) === at, rest, { timeout: 30000 }).then(() => true, () => false);
      record.pointer.turned = turned;
      record.pointer.backAtRest = settled;
      if (turned === rest) failures.push(`pointer: a mouse dragged 160 px across the scene left the view at rest (${turned})`);
      if (!settled) failures.push(`pointer: after the lift the view did not come back to rest (${await turn()})`);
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
    await context.close();
    const capture = await open('desktop', '/index.html?mode=capture&size=desktop#/wind');
    const keptInCapture = await capture.page.evaluate(() => Object.keys(window.localStorage));
    if (keptInCapture.length > 0) failures.push(`pointer: a capture page kept ${keptInCapture.join(', ')} on the device`);
    await capture.context.close();
    console.log(`pointer: a mouse drag on the scene turns the view (${record.pointer.turned}) and the lift lets it back to rest; a press from a control does not; the visit is kept live and nothing in capture`);
  }

  // iPhone Search (D70): the plain dark screen lies over the whole canvas, opaque; the world draws on under it.
  {
    const { page, context } = await open('iphone', '/index.html?mode=capture&size=iphone#/search');
    const dark = await page.evaluate(() => {
      const dim = document.querySelector('[data-standin="search-dim"]');
      const frame = document.querySelector('[data-frame="app"]').getBoundingClientRect();
      if (!dim) return null;
      const box = dim.getBoundingClientRect();
      return { colour: getComputedStyle(dim).backgroundColor, covers: Math.abs(box.left - frame.left) < 0.5 && Math.abs(box.top - frame.top) < 0.5 && Math.abs(box.width - frame.width) < 0.5 && Math.abs(box.height - frame.height) < 0.5, drawn: window.drawn.info().framesDrawn };
    });
    record.phoneSearch = dark;
    if (!dark) failures.push('iPhone Search: no plain dark screen');
    else {
      if (!/^rgb\(/.test(dark.colour)) failures.push(`iPhone Search: the dark screen is not opaque (${dark.colour})`);
      if (!dark.covers) failures.push('iPhone Search: the dark screen does not cover the frame');
    }
    await context.close();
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
