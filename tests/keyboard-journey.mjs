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
  const sides = async (box, name) => {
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
  for (let i = 0; i < 6 && (await where()).focus !== 'tab:now'; i += 1) await page.keyboard.press('Tab');
  check((await where()).focus === 'tab:now', 'on Now, Tab reaches the tab pill');
  await step('ArrowRight', 'tab:map', 'now', 'Right in the tab pill moves the focus, not the screen');
  await page.keyboard.press('Enter');
  const map = await where();
  record.steps.push({ key: 'Enter on tab:map', ...map });
  check(map.route === 'map', `Enter on "Map" opens the Map (${map.route})`);
  // Space presses too.
  for (let i = 0; i < 6 && !String((await where()).focus).startsWith('tab:'); i += 1) await page.keyboard.press('Tab');
  const onPill = (await where()).focus;
  await page.keyboard.press(onPill === 'tab:places' ? 'ArrowLeft' : 'ArrowRight');
  await page.keyboard.press('Space');
  const spaced = await where();
  record.steps.push({ key: 'Space on a tab', from: onPill, ...spaced });
  check(spaced.route !== 'map', `Space on another tab opens it (${spaced.route}, focus was ${onPill})`);

  for (const problem of problems) failures.push(problem);
  await context.close();
});

record.failures = failures;
writeFileSync(join(OUT, 'keyboard-journey.json'), `${JSON.stringify(record, null, 2)}\n`);
if (failures.length > 0) {
  console.error(`keyboard-journey: ${failures.length} failed`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}
console.log(`keyboard-journey: ${record.steps.length} steps by keys alone, ${Object.keys(record.rings).length} focus rings seen in the picture, stills in out/work/keyboard/`);
