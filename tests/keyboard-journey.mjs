// The keyboard-only journey, with a picture check of the focus ring (kit/spec/SCREENS.md 9, Keyboard):
//   node tests/keyboard-journey.mjs            (uses dist/; add --build to build first)
// No pointer is used after the page opens. From a reading page on Desktop: Tab walks the shared controls in
// the order SCREENS gives (Back pill, tab pill, search field, the content, the bottom row); the field, walked
// to by Tab, wears the ring and does not open Search until a letter, Enter or Down; the arrow keys
// move inside a group; "/" opens Search and Escape leaves it with the focus back where it was; Enter on the
// Back pill goes up the tree; Enter on a tab opens it. At each stop the focus ring is looked for in the
// picture: white, 2 px thick, 2 px clear of the control, on all four sides, and not there before the focus.
// A record goes to out/work/keyboard/keyboard-journey.json with a still of each ring.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { withApp } from '../tools/lib/browser.mjs';
import { ROOT, readJson } from '../tools/lib/facts.mjs';

if (process.argv.includes('--build')) {
  const build = spawnSync(process.execPath, ['tools/build.mjs'], { cwd: ROOT, stdio: 'inherit' });
  if (build.status !== 0) process.exit(build.status ?? 1);
}

const OUT = join(ROOT, 'out', 'work', 'keyboard');
mkdirSync(OUT, { recursive: true });
const config = readJson('config/showcase.json');
const failures = [];
const record = { steps: [], rings: {} };
const check = (ok, text) => {
  if (!ok) failures.push(text);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`);
};

await withApp(async ({ browser, origin }) => {
  const preset = config.sizes.desktop;
  const context = await browser.newContext({ viewport: { width: preset.width, height: preset.height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const first = page;
  const problems = [];
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(`console: ${message.text()}`);
  });
  page.on('pageerror', (error) => problems.push(`page: ${error}`));
  await page.goto(`${origin}/index.html?mode=capture&diag=interface&size=desktop#/wind`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
  await page.evaluate(() => window.drawn.ready);

  const where = () =>
    page.evaluate(() => ({
      route: document.querySelector('[data-interface]').dataset.route,
      focus: document.activeElement?.dataset?.control ?? (document.activeElement?.tagName === 'INPUT' ? 'search-input' : document.activeElement?.tagName ?? null),
    }));
  const step = async (key, wantFocus, wantRoute, says) => {
    await page.keyboard.press(key);
    const seen = await where();
    record.steps.push({ key, ...seen });
    check(seen.focus === wantFocus && seen.route === wantRoute, `${says}: ${key} gives focus ${seen.focus} on ${seen.route}${seen.focus === wantFocus && seen.route === wantRoute ? '' : ` (wanted ${wantFocus} on ${wantRoute})`}`);
  };

  /** The box the ring is drawn round: the control itself, or the field's pill. */
  const ringBox = (control) =>
    page.evaluate((name) => {
      const el = name === 'search-input' ? document.querySelector('[data-interface] [data-part="search-field"] label') : document.querySelector(`[data-interface] [data-control="${name}"]`);
      const box = el.getBoundingClientRect();
      return { left: box.left, top: box.top, right: box.right, bottom: box.bottom };
    }, control);
  /** The brightest pixel (its dimmest channel) in the 5 px outside the middle of each side of the box. */
  const sides = async (box, name, page = first) => {
    const clip = { x: Math.max(0, Math.floor(box.left) - 8), y: Math.max(0, Math.floor(box.top) - 8), width: Math.ceil(box.right - box.left) + 16, height: Math.ceil(box.bottom - box.top) + 16 };
    const png = await page.screenshot({ clip, ...(name ? { path: join(OUT, `${name}.png`) } : {}) });
    return page.evaluate(
      async ({ b64, box, clip }) => {
        const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
        const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
        const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
        const pen = canvas.getContext('2d');
        pen.drawImage(bitmap, 0, 0);
        const at = (x, y) => {
          const d = pen.getImageData(Math.round(x - clip.x), Math.round(y - clip.y), 1, 1).data;
          return Math.min(d[0], d[1], d[2]);
        };
        const cx = (box.left + box.right) / 2;
        const cy = (box.top + box.bottom) / 2;
        const most = (points) => Math.max(...points.map(([x, y]) => at(x, y)));
        const out = [1, 2, 3, 4, 5];
        return {
          top: most(out.map((n) => [cx, box.top - n])),
          bottom: most(out.map((n) => [cx, box.bottom + n - 1])),
          left: most(out.map((n) => [box.left - n, cy])),
          right: most(out.map((n) => [box.right + n - 1, cy])),
        };
      },
      { b64: png.toString('base64'), box, clip },
    );
  };
  const WHITE = 240;
  const ring = async (control, before) => {
    const box = await ringBox(control);
    const seen = await sides(box, `ring-${control.replace(':', '-')}`);
    const all = Object.values(seen).every((value) => value >= WHITE);
    const was = Object.values(before).every((value) => value >= WHITE);
    record.rings[control] = { before, focused: seen };
    check(all && !was, `the focus ring is in the picture round ${control}: sides ${JSON.stringify(seen)}, before the focus ${JSON.stringify(before)}`);
  };
  const before = async (control) => sides(await ringBox(control), null);

  // What the picture holds round each control before any focus.
  const rest = {};
  for (const control of ['back', 'tab:now', 'search-input', 'page:wind']) rest[control] = await before(control);

  // The order of SCREENS 9: Back pill, tab pill, search field, the content, the bottom row.
  await step('Tab', 'back', 'wind', 'first stop, the Back pill');
  await ring('back', rest.back);
  await step('Tab', 'tab:now', 'wind', 'second stop, the tab pill (its lit word)');
  await ring('tab:now', rest['tab:now']);
  await page.screenshot({ path: join(OUT, 'focus-tab-pill.png') });
  await step('Tab', 'search-input', 'wind', 'third stop, the search field (walked to, it does not open Search)');
  await ring('search-input', rest['search-input']);
  await step('d', 'search-input', 'search', 'a letter typed in the field opens Search');
  check((await page.evaluate(() => new URLSearchParams(location.search).get('q'))) === 'd', 'and the letter is the search');
  await step('Escape', 'search-input', 'wind', 'Escape leaves Search and the focus returns to the field, which opened it');
  await step('Enter', 'search-input', 'search', 'Enter in the field opens Search');
  await step('Escape', 'search-input', 'wind', 'Escape again');
  // The content of the page may hold stops of its own; the bottom row is the last, one stop on its lit word.
  let tabs = 0;
  while (tabs < 12 && (await where()).focus !== 'page:wind') {
    await page.keyboard.press('Tab');
    tabs += 1;
  }
  const row = await where();
  record.steps.push({ key: `Tab x ${tabs}`, ...row });
  check(row.focus === 'page:wind', `the bottom row is reached by Tab after the content (${tabs} more), on its lit word: ${row.focus}`);
  await ring('page:wind', rest['page:wind']);
  await page.screenshot({ path: join(OUT, 'focus-bottom-row.png') });
  await page.keyboard.press('Tab');
  const past = await where();
  check(!String(past.focus).startsWith('page:') && !['back', 'tab:now', 'search-input'].includes(past.focus), `after the bottom row Tab leaves the interface's controls (focus ${past.focus}): the row is one stop`);
  await page.keyboard.press('Shift+Tab');

  // Inside the row the arrow keys move a page along it and the focus stays in the row (R09).
  await step('ArrowRight', 'page:humidity', 'humidity', 'Right in the bottom row');
  // "/" opens Search with the focus in the field; Escape leaves it and the focus returns to where it was.
  await step('/', 'search-input', 'search', '"/" opens Search');
  await page.keyboard.type('den');
  check((await page.evaluate(() => document.querySelector('[data-interface] input').value)) === 'den', 'typed letters go to the field');
  await step('Escape', 'page:humidity', 'humidity', 'Escape leaves Search and the focus returns');
  // Back up the tree from the Back pill, with Enter.
  for (let i = 0; i < 12 && (await where()).focus !== 'back'; i += 1) await page.keyboard.press('Shift+Tab');
  check((await where()).focus === 'back', 'Shift+Tab walks back to the Back pill');
  await page.keyboard.press('Enter');
  const up = await where();
  record.steps.push({ key: 'Enter on back', ...up });
  check(up.route === 'now', `Enter on the Back pill opens Now (${up.route})`);
  // On Now: the tab pill, Right to "Map", Enter opens it.
  // A screen that opens puts the focus on its title, which is content: the shared controls are before it in the order.
  for (let i = 0; i < 6 && (await where()).focus !== 'tab:now'; i += 1) await page.keyboard.press('Shift+Tab');
  check((await where()).focus === 'tab:now', 'on Now, Shift+Tab from the title reaches the tab pill');
  await step('ArrowRight', 'tab:map', 'now', 'Right in the tab pill moves the focus, not the screen');
  await page.keyboard.press('Enter');
  const map = await where();
  record.steps.push({ key: 'Enter on tab:map', ...map });
  check(map.route === 'map', `Enter on "Map" opens the Map (${map.route})`);
  // Space presses too.
  for (let i = 0; i < 6 && !String((await where()).focus).startsWith('tab:'); i += 1) await page.keyboard.press('Shift+Tab');
  const onPill = (await where()).focus;
  await page.keyboard.press(onPill === 'tab:places' ? 'ArrowLeft' : 'ArrowRight');
  await page.keyboard.press('Space');
  const spaced = await where();
  record.steps.push({ key: 'Space on a tab', from: onPill, ...spaced });
  check(spaced.route !== 'map', `Space on another tab opens it (${spaced.route}, focus was ${onPill})`);

  // Enter in the field of an open Search opens the lit row, or the first row where none is lit (SCREENS line 563).
  // Desktop: "/" from where the journey stands, letters, Enter. iPhone: Enter on the round button, letters, Enter.
  // The list's rows come a moment after the letters (the places are fetched at first use): the read waits for the first row, 8 s at most.
  const rowOne = async () => {
    await page.waitForFunction(() => document.querySelector('[data-interface] [data-part="own:row:0"] button') !== null, null, { timeout: 8000 }).catch(() => undefined);
    return page.evaluate(() => document.querySelector('[data-interface] [data-part="own:row:0"] button')?.getAttribute('aria-label') ?? null);
  };
  const place = () => page.evaluate(() => `${location.search} ${location.hash}`.replace(/mode=capture&diag=interface&size=[a-z]+&?/, ''));
  {
    await page.keyboard.press('/');
    await page.keyboard.type('den');
    const row = await rowOne(), inSearch = await where(), from = await place();
    await page.keyboard.press('Enter');
    const entered = await where(), to = await place();
    record.steps.push({ key: 'Enter in the field of Search, desktop', row, from, to, ...entered });
    check(inSearch.route === 'search' && row !== null && entered.route === 'now' && to !== from, `desktop: Enter in the field of an open Search opens the lit row (Search ${inSearch.route}, row "${row}", then ${entered.route}, address ${to})`);
    // Down and Up move the lit row (the same line 563); the focus stays in the field and Enter opens the row they lit.
    // Letters that leave two rows or more: the first of these that does.
    let letters = null, count = 0;
    const leaveField = () => page.evaluate(() => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur(); });
    await leaveField();
    await page.keyboard.press('/');
    for (const tried of ['den', 'de', 'bo', 'sa', 'al']) {
      await page.keyboard.type(tried);
      count = await page.evaluate(() => document.querySelectorAll('[data-interface] [data-part^="own:row:"] button').length);
      if (count >= 2) { letters = tried; break; }
      for (let i = 0; i < tried.length; i += 1) await page.keyboard.press('Backspace');
    }
    check(letters !== null, `desktop: some letters leave two rows or more in Search (last count ${count})`);
    if (letters !== null) {
      const labelOf = (i) => page.evaluate((n) => document.querySelector(`[data-interface] [data-part="own:row:${n}"] button`)?.getAttribute('aria-label') ?? null, i);
      const second = await labelOf(1), first = await labelOf(0);
      const saidRow = () => page.evaluate(() => { const status = document.querySelector('[data-interface] [data-said-row]'); return status === null ? null : { words: status.textContent ?? '', role: status.getAttribute('role'), live: status.getAttribute('aria-live') }; });
      const saidBefore = await saidRow();
      await page.keyboard.press('ArrowDown');
      const afterDown = await where();
      const saidDown = await saidRow();
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowUp');
      if (count === 2) await page.keyboard.press('ArrowDown');
      const stillIn = await where();
      await page.keyboard.press('Enter');
      const opened = await where(), toSecond = await place();
      // The first row's place, by the same letters and Enter alone.
      await leaveField();
      await page.keyboard.press('/');
      await page.keyboard.type(letters);
      await page.keyboard.press('Enter');
      const toFirst = await place();
      record.steps.push({ key: 'Down, Down, Up, Enter in the field of Search, desktop', letters, count, first, second, toFirst, toSecond, ...opened });
      // The focus stays in the field, so the move is told by a polite status: the lit row's own spoken words (src/ui/frame/Frame.tsx, `SAID_ROW`).
      check(saidBefore !== null && saidBefore.words === '' && saidBefore.role === 'status' && saidBefore.live === 'polite', `desktop: before a key the polite status of the lit row stands empty (${JSON.stringify(saidBefore)})`);
      check(saidDown !== null && second !== null && saidDown.words === second, `desktop: Down says the second row's own words "${second}" (${JSON.stringify(saidDown)})`);
      check(afterDown.focus === 'search-input' && stillIn.route === 'search' && stillIn.focus === 'search-input', `desktop: Down and Up keep the focus in the field and Search open (${afterDown.focus}, ${stillIn.route}, ${stillIn.focus})`);
      check(opened.route === 'now' && toSecond !== toFirst, `desktop: Down, Down, Up, Enter opens the second row "${second}", not the first "${first}" (${opened.route}; second ${toSecond}; first ${toFirst})`);
    }
  }
  {
    await page.goto(`${origin}/index.html?mode=capture&diag=interface&size=iphone#/wind`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
    await page.evaluate(() => window.drawn.ready);
    await page.focus('[data-control="search-button"]');
    await page.keyboard.press('Enter');
    await page.keyboard.type('den');
    const row = await rowOne(), inSearch = await where(), from = await place();
    await page.keyboard.press('Enter');
    const entered = await where(), to = await place();
    record.steps.push({ key: 'Enter in the field of Search, iphone', row, from, to, ...entered });
    check(inSearch.route === 'search' && row !== null && entered.route === 'now' && to !== from, `iphone: Enter in the field of an open Search opens the first row (Search ${inSearch.route}, row "${row}", then ${entered.route}, address ${to})`);
    // iPhone: no row is lit until Down, which lights the first (it wears the keyboard's ring); Down again the second.
    // Two letters: Search answers from two (src/data/places.ts, SEARCH_FROM_LETTERS).
    await page.focus('[data-control="search-button"]');
    await page.keyboard.press('Enter');
    await page.keyboard.type('de');
    await rowOne();
    const rowsNow = await page.evaluate(() => document.querySelectorAll('[data-interface] [data-part^="own:row:"] button').length);
    const ringed = () => page.evaluate(() => Array.from(document.querySelectorAll('[data-interface] [data-part^="own:row:"]')).filter((part) => part.querySelector('[data-focus]') !== null).map((part) => part.dataset.part));
    const saidNow = () => page.evaluate(() => document.querySelector('[data-interface] [data-said-row]')?.textContent ?? null);
    const firstWords = await page.evaluate(() => document.querySelector('[data-interface] [data-part="own:row:0"] button')?.getAttribute('aria-label') ?? null);
    const none = await ringed(), saidNone = await saidNow();
    await page.keyboard.press('ArrowDown');
    const one = await ringed(), saidOne = await saidNow();
    await page.keyboard.press('ArrowDown');
    const two = await ringed(), held = await where();
    await page.keyboard.type('n');
    const afterLetter = await ringed();
    const saidLetter = await saidNow();
    record.steps.push({ key: 'Down, Down in the field of Search, iphone', rowsNow, none, one, two, afterLetter, ...held });
    check(rowsNow >= 1 && none.length === 0 && one.join() === 'own:row:0' && (rowsNow < 2 || two.join() === 'own:row:1') && held.focus === 'search-input', `iphone: no row is marked until Down; Down marks the first, Down again the second, the focus stays in the field (rows ${rowsNow}; ${JSON.stringify(none)}, ${JSON.stringify(one)}, ${JSON.stringify(two)}, focus ${held.focus})`);
    check(afterLetter.length === 0, `iphone: a letter typed after Down leaves no row marked (${JSON.stringify(afterLetter)})`);
    check(saidNone === '' && firstWords !== null && saidOne === firstWords && saidLetter === '', `iphone: the polite status is empty until Down, says the first row's own words "${firstWords}" on Down, and is empty again after a letter (${JSON.stringify([saidNone, saidOne, saidLetter])})`);
  }

  for (const problem of problems) failures.push(problem);
  await context.close();

  // SCREENS 9's whole test, on every screen that is real (not a stand-in), on the three layouts: Tab walks every
  // stop of the screen; at each the focus is on a control of the interface, the ring (the control's box and 4 px
  // round it) is inside the frame, nothing lies over the control's centre, and the ring is white in the picture
  // on its four sides. From Now, Enter at each stop: the screens a keyboard alone reaches.
  const REAL = ['', 'tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'map', 'storm', 'warning', 'search', 'places', 'sources'];
  const NOT_WALKED = [];
  const OWN = (name) => name === 'back' || name === 'search-input' || name === 'search-button' || name.startsWith('tab:') || name.startsWith('page:');
  record.walk = {};
  record.arrows = {};
  record.findings = [];
  record.reached = {};
  let stopsSeen = 0;
  let arrowGroups = 0;
  for (const size of ['desktop', 'ipad', 'iphone']) {
    const preset = config.sizes[size];
    const context = await browser.newContext({ viewport: { width: preset.width, height: preset.height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const problems = [];
    page.on('pageerror', (error) => problems.push(`page: ${error}`));
    const load = async (route) => {
      await page.goto(`${origin}/index.html?mode=capture&diag=interface&size=${size}#/${route}`, { waitUntil: 'load' });
      await page.reload({ waitUntil: 'load' });
      await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
      await page.evaluate(() => window.drawn.ready);
    };
    const stop = () =>
      page.evaluate(() => {
        const el = document.activeElement;
        const face = document.querySelector('[data-interface]');
        if (!el || el === document.body || !face.contains(el)) return null;
        const field = el.tagName === 'INPUT';
        const ringed = field ? el.closest('label') : el;
        const box = ringed.getBoundingClientRect();
        const app = document.querySelector('[data-frame="app"]').getBoundingClientRect();
        const top = document.elementFromPoint((box.left + box.right) / 2, (box.top + box.bottom) / 2);
        return {
          name: field ? 'search-input' : el.dataset.control || el.dataset.part || el.getAttribute('aria-label') || el.tagName,
          spoken: el.getAttribute('aria-label') || el.textContent.trim().slice(0, 40),
          box: { left: box.left, top: box.top, right: box.right, bottom: box.bottom },
          inside: box.left - 4 >= app.left && box.top - 4 >= app.top && box.right + 4 <= app.right && box.bottom + 4 <= app.bottom,
          clear: top !== null && (ringed.contains(top) || top.contains(ringed)),
          route: face.dataset.route,
        };
      });
    for (const route of REAL) {
      await load(route);
      const stops = [];
      for (let i = 0; i < 80; i += 1) {
        await page.keyboard.press('Tab');
        const at = await stop();
        if (at === null) break;
        // This browser sometimes wraps from the last stop to the first instead of leaving the page: one round is the walk.
        if (stops.length > 0 && at.name === stops[0].name) break;
        const seen = at.inside ? await sides(at.box, null, page) : null;
        const drawn = seen !== null && Object.values(seen).every((value) => value >= WHITE);
        stops.push({ name: at.name, inside: at.inside, clear: at.clear, ring: drawn });
        stopsSeen += 1;
        const faults = [at.inside ? null : 'the ring is not inside the frame', at.clear ? null : 'something lies over the control', drawn ? null : `the ring is not white on four sides in the picture (${JSON.stringify(seen)})`].filter(Boolean);
        for (const fault of faults) {
          const text = `${size} /${route}, stop ${stops.length} (${at.name}, "${at.spoken}"): ${fault}`;
          if (OWN(at.name)) check(false, text);
          else record.findings.push(text);
        }
        if (at.route !== (route === '' ? 'now' : route)) check(false, `${size} /${route}: Tab alone changed the screen to ${at.route} at stop ${stops.length} (${at.name})`);
      }
      record.walk[`${size} /${route}`] = stops;
      // The Warning sheet is a dialog that holds the focus: its close button may be the one stop.
      check(stops.length >= (route === 'warning' ? 1 : 2), `${size} /${route}: ${stops.length} stops by Tab: ${stops.map((one) => one.name).join(', ')}`);
      // The arrow keys inside a group (SCREENS 9, Keyboard): in each group of the screen's parts that holds two
      // buttons or more, and in the tab pill and the bottom row, the arrow that goes on moves the focus from the
      // first button to the second, the arrow that goes back returns it, and the screen stays.
      const markGroups = () => page.evaluate(() => {
        const face = document.querySelector('[data-interface]');
        const shown = (el) => {
          const box = el.getBoundingClientRect();
          return box.width > 0 && box.height > 0 && !el.disabled && getComputedStyle(el).visibility !== 'hidden';
        };
        const found = [];
        const takes = (el) => {
          el.focus();
          return document.activeElement === el;
        };
        // The pair tried: in a group of parts the first two buttons; in the frame's rows, which keep one stop on the
        // lit word, the lit word and the word after it (the word before it when the lit word is the last).
        const mark = (buttons, name, kind) => {
          const all = buttons.filter(shown).filter(takes);
          if (all.length < 2) return;
          const lit = kind === 'frame' ? Math.max(0, all.findIndex((el) => el.tabIndex === 0)) : 0;
          const forward = lit < all.length - 1;
          const two = [all[lit], all[forward ? lit + 1 : lit - 1]];
          two.forEach((el, i) => el.setAttribute('data-arrow-test', `${found.length}-${i}`));
          found.push({ name, kind, forward });
        };
        const byGroup = new Map();
        for (const part of face.querySelectorAll('[data-group]')) {
          const list = byGroup.get(part.dataset.group) ?? [];
          list.push(...part.querySelectorAll('button'));
          byGroup.set(part.dataset.group, list);
        }
        for (const [name, buttons] of byGroup) mark(buttons, `group ${name}`, 'parts');
        document.activeElement?.blur?.();
        for (const prefix of ['tab:', 'page:']) mark(Array.from(face.querySelectorAll(`[data-control^="${prefix}"]`)), prefix === 'tab:' ? 'the tab pill' : 'the bottom row', 'frame');
        return found;
      });
      const groups = await markGroups();
      const arrows = [];
      for (let g = 0; g < groups.length; g += 1) {
        const tried = [];
        for (const [on, back] of groups[g].kind === 'parts' ? [['ArrowRight', 'ArrowLeft'], ['ArrowDown', 'ArrowUp']] : groups[g].forward ? [['ArrowRight', 'ArrowLeft']] : [['ArrowLeft', 'ArrowRight']]) {
          const at = async () => page.evaluate(() => ({ mark: document.activeElement?.getAttribute('data-arrow-test') ?? null, route: document.querySelector('[data-interface]').dataset.route }));
          await page.evaluate((mark) => document.querySelector(`[data-arrow-test="${mark}"]`).focus(), `${g}-0`);
          await page.keyboard.press(on);
          const there = await at();
          await page.keyboard.press(back);
          const home = await at();
          const good = there.mark === `${g}-1` && home.mark === `${g}-0`;
          tried.push({ on, back, good, stayed: home.route === (route === '' ? 'now' : route) });
          // The frame's own rows select as the focus moves (the bottom row turns the page), so the screen may change there.
          if (!good) {
            const text = `${size} /${route}, ${groups[g].name}: ${on} then ${back} went ${there.mark}, ${home.mark} (wanted ${g}-1, ${g}-0)`;
            if (groups[g].kind === 'frame') check(false, text);
            else record.findings.push(text);
          }
          if (groups[g].kind === 'frame') {
            await load(route);
            await markGroups();
          }
        }
        arrows.push({ ...groups[g], tried });
        arrowGroups += 1;
      }
      record.arrows[`${size} /${route}`] = arrows;
    }
    // From Now, Enter at each stop: where a keyboard alone gets to.
    await load('');
    const count = record.walk[`${size} /`].length;
    const reached = new Set(['now']);
    for (let i = 1; i <= count; i += 1) {
      await load('');
      for (let k = 0; k < i; k += 1) await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      reached.add(await page.evaluate(() => document.querySelector('[data-interface]').dataset.route));
    }
    record.reached[size] = [...reached];
    console.log(`${size}: from Now, Enter at each of its ${count} stops reaches: ${[...reached].join(', ')}`);
    for (const problem of problems) failures.push(`${size}: ${problem}`);
    await context.close();
  }
  record.notWalked = NOT_WALKED;
  console.log(`walk: ${stopsSeen} stops on ${REAL.length} screens and 3 layouts; ${record.findings.length} findings on controls that are a screen's own (told, not failed here)`);
  for (const finding of record.findings.slice(0, 12)) console.log(`  told: ${finding}`);
  console.log(`arrows: ${arrowGroups} groups tried on ${REAL.length} screens and 3 layouts`);
  if (NOT_WALKED.length > 0) console.log(`not walked (stand-ins on this tree): ${NOT_WALKED.join(', ')}`);
});

record.failures = failures;
writeFileSync(join(OUT, 'keyboard-journey.json'), `${JSON.stringify(record, null, 2)}\n`);
if (failures.length > 0) {
  console.error(`keyboard-journey: ${failures.length} failed`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}
console.log(`keyboard-journey: ${record.steps.length} steps by keys alone, ${Object.keys(record.rings).length} focus rings seen in the picture, stills in out/work/keyboard/`);
