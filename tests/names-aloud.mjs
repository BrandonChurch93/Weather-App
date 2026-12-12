// The names read aloud, read from the page itself (kit/spec/SCREENS.md 9, Names read aloud, its last line: "the
// page's accessibility tree at each of the 16 screens and on the Sources page holds every name in this table and no
// control without a name"):
//   node tests/names-aloud.mjs [desktop|ipad|iphone]     (uses dist/; add --build to build first; one size a run)
// Each screen is put up at rest with the showcase values. Read on it: every thing with a role a screen reader
// names (button, link, tab, tab list, slider, search box, dialog, picture, list, status), with its role, its name
// (aria-label, or its own words where it has no label) and, for a list, its items. Checked: the names of the
// table that the screen carries in that layout, word for word; that no control is without a name; that a list
// has items; that the status is polite and empty at rest. No screen reader is run: this is the page's own markup.
// A record goes to out/work/names/names-<size>.json.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { withApp } from '../tools/lib/browser.mjs';
import { ROOT, readJson } from '../tools/lib/facts.mjs';

const args = process.argv.slice(2);
if (args.includes('--build')) {
  const build = spawnSync(process.execPath, ['tools/build.mjs'], { cwd: ROOT, stdio: 'inherit' });
  if (build.status !== 0) process.exit(build.status ?? 1);
}
const size = args.find((one) => !one.startsWith('--')) ?? 'desktop';
const config = readJson('config/showcase.json');
if (!config.sizes[size]) {
  console.error(`names-aloud: no size "${size}" in config/showcase.json`);
  process.exit(2);
}
const OUT = join(ROOT, 'out', 'work', 'names');
mkdirSync(OUT, { recursive: true });

/** One thing wanted on a screen: its role and its name word for word. `only`: the layouts that carry it (left out: all three). */
const img = (name, only) => ({ role: 'img', name, only });
const button = (name, only) => ({ role: 'button', name, only });
const WIDE = ['desktop', 'ipad'];

// The table of SCREENS 9 with the showcase values (Denver, Thursday, June 18, 7:42 PM), screen by screen.
const SCREENS = [
  {
    route: '',
    says: 'Now',
    want: [
      img('Light rain over Denver'),
      { role: 'text', name: '64 degrees. Light rain. Feels like 62. High 84, low 57.' },
      button('Wind, 9 miles per hour from the west, gusts 17. Opens Wind.', WIDE),
      button('Friday, sunny, high 86, low 58. Opens This week.'),
      { role: 'list', name: 'Next hours', item: '8 PM, rain, 40 percent, 62 degrees' },
      { role: 'status', name: '' },
    ],
    // On iPhone the four readings are one control and the hours are a ring: both begin as the table words them.
    begins: [
      { role: 'button', name: 'Wind, 9 miles per hour from the west, gusts 17.', only: ['iphone'] },
      { role: 'button', name: 'Next hours. Now, 7:42 PM.', only: ['ipad', 'iphone'] },
      { role: 'button', name: 'Next hours.', only: ['desktop'] },
    ],
  },
  { route: 'tonight', says: 'Tonight', want: [img('Temperature tonight, from 64 degrees now to a low of 57 at 3 AM')] },
  { route: 'week', says: 'This week', want: [{ role: 'list', name: 'This week', item: 'Friday, sunny, high 86, low 58', items: 7 }] },
  { route: 'wind', says: 'Wind', want: [img('Wind compass: from the west, 9 miles per hour')] },
  { route: 'humidity', says: 'Humidity', want: [img('Humidity: 71 percent')] },
  { route: 'pressure', says: 'Pressure', want: [img('Barometer: 29.92 inches of mercury, steady')] },
  { route: 'sun', says: 'Sun', want: [img('Sun path: sunset at 8:30 PM, in 48 minutes')] },
  { route: 'moon', says: 'Moon', want: [img('Moon: waxing crescent, 21 percent lit')] },
  {
    route: 'map',
    says: 'Map',
    want: [
      img('Map of the United States, rain', WIDE),
      { role: 'tablist', name: 'Map layer' },
      { role: 'tab', name: 'Rain', selected: true },
      { role: 'slider', name: 'Map time' },
      button('Play the next 24 hours'),
      button('Seattle, 63 degrees, fog', WIDE),
      button('Severe thunderstorm warning near Atlanta, until 11 PM Eastern. Opens Storm.', WIDE),
      button('Denver, 64 degrees, light rain'),
    ],
  },
  { route: 'storm', says: 'Storm', want: [img('Thunderstorm, top at 50,000 feet, moving northeast at 25 miles per hour'), { role: 'status', name: '' }] },
  { route: 'warning', says: 'Warning', want: [{ role: 'dialog', name: 'Severe thunderstorm warning' }] },
  // The list under the field is empty until a letter is typed: its name is read, its rows are not asked for here.
  { route: 'search', says: 'Search', want: [{ role: 'list', name: 'Search' }], emptyList: true },
  {
    route: 'places',
    says: 'Places',
    want: [button('Denver, current place, 64 degrees, light rain, 7:42 PM. Opens Now.'), { role: 'link', name: 'Sources. Opens the sources page.' }],
  },
  { route: 'sources', says: 'Sources', want: [{ role: 'heading', name: 'Sources' }] },
];
// The search field stands on every screen as a search box (on iPhone beside the button that opens Search).
const EVERYWHERE = [{ role: 'searchbox', name: 'Search a city' }];

const failures = [];
const check = (ok, text) => {
  if (!ok) failures.push(text);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`);
};
const record = {};

await withApp(async ({ browser, origin }) => {
  const preset = config.sizes[size];
  const context = await browser.newContext({ viewport: { width: preset.width, height: preset.height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const problems = [];
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(`console: ${message.text()}`);
  });
  page.on('pageerror', (error) => problems.push(`page: ${error}`));
  await page.goto(`${origin}/index.html?mode=capture&size=${size}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
  await page.evaluate(() => window.drawn.ready);

  for (const screen of SCREENS) {
    // At rest: 64 bars in, past every arrival.
    await page.evaluate((address) => window.drawn.setAddress(address, null, 64), `/${screen.route}?size=${size}`);
    const read = await page.evaluate(() => {
      const hidden = (el) => {
        for (let p = el; p && p !== document.documentElement; p = p.parentElement) {
          if (p.getAttribute('aria-hidden') === 'true' || p.hidden) return true;
          const style = getComputedStyle(p);
          if (style.display === 'none' || style.visibility === 'hidden') return true;
        }
        return false;
      };
      const words = (el) => el.textContent.trim().replace(/\s+/g, ' ');
      const ROLE_OF_TAG = { BUTTON: 'button', A: 'link', H1: 'heading', H2: 'heading', H3: 'heading', UL: 'list', OL: 'list', LI: 'listitem', IMG: 'img', DIALOG: 'dialog', SELECT: 'listbox', TEXTAREA: 'textbox' };
      const roleOf = (el) => el.getAttribute('role') || (el.tagName === 'INPUT' ? (el.type === 'search' ? 'searchbox' : 'textbox') : ROLE_OF_TAG[el.tagName]) || (el.hasAttribute('aria-label') ? 'text' : '');
      const nameOf = (el) => {
        const by = el.getAttribute('aria-labelledby');
        if (by) return by.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? '').join(' ').trim();
        const label = el.getAttribute('aria-label');
        if (label !== null) return label;
        if (el.tagName === 'INPUT') return el.closest('label')?.textContent.trim() || el.getAttribute('placeholder') || '';
        if (el.tagName === 'IMG') return el.getAttribute('alt') || '';
        return '';
      };
      const out = [];
      for (const el of document.querySelectorAll('button, a[href], input, select, textarea, h1, h2, h3, img, dialog, [role], [aria-label]')) {
        if (hidden(el)) continue;
        const role = roleOf(el);
        if (role === '' || role === 'presentation' || role === 'none' || role === 'listitem') continue;
        const one = { role, name: nameOf(el), words: words(el).slice(0, 120), live: el.getAttribute('aria-live') || '', selected: el.getAttribute('aria-selected') === 'true', control: el.dataset.control || '' };
        if (role === 'list') one.items = [...el.querySelectorAll('li, [role="listitem"]')].map(words);
        out.push(one);
      }
      const face = document.querySelector('[data-interface]');
      return { route: face?.dataset.route ?? null, found: out };
    });
    record[screen.says] = read;
    const { found } = read;
    const where = `${size} ${screen.says}`;
    const on = (want) => !want.only || want.only.includes(size);
    // A heading and a control with no label are named by their own words.
    const said = (one) => (one.name !== '' ? one.name : ['button', 'link', 'tab', 'heading'].includes(one.role) ? one.words : '');
    for (const want of [...screen.want, ...EVERYWHERE].filter(on)) {
      const hit = found.find((one) => one.role === want.role && said(one) === want.name);
      const near = hit ? '' : ` (of that role here: ${JSON.stringify(found.filter((one) => one.role === want.role).map(said).slice(0, 8))})`;
      check(Boolean(hit), `${where}: ${want.role} "${want.name}"${near}`);
      if (!hit) continue;
      if (want.item !== undefined) check(hit.items.includes(want.item), `${where}: the list "${want.name}" holds the item "${want.item}" (${hit.items.length} items${hit.items.includes(want.item) ? '' : `: ${JSON.stringify(hit.items.slice(0, 3))}`})`);
      if (want.items !== undefined) check(hit.items.length === want.items, `${where}: the list "${want.name}" has ${want.items} items (${hit.items.length})`);
      if (want.selected) check(hit.selected, `${where}: the tab "${want.name}" is the selected one`);
      if (want.role === 'status') check(hit.live === 'polite' && hit.words === '', `${where}: the status is polite and says nothing at rest (live "${hit.live}", words "${hit.words}")`);
    }
    for (const want of (screen.begins ?? []).filter(on)) {
      const hit = found.find((one) => one.role === want.role && one.name.startsWith(want.name));
      check(Boolean(hit), `${where}: ${want.role} beginning "${want.name}"${hit ? '' : ` (${JSON.stringify(found.filter((one) => one.role === want.role).map(said).slice(0, 8))})`}`);
    }
    // No control without a name; no picture or list without one.
    const CONTROLS = ['button', 'link', 'tab', 'tablist', 'slider', 'searchbox', 'textbox', 'dialog', 'img', 'list', 'listbox'];
    const bare = found.filter((one) => CONTROLS.includes(one.role) && said(one) === '');
    check(bare.length === 0, `${where}: no control, picture or list without a name (${found.filter((one) => CONTROLS.includes(one.role)).length} read${bare.length ? `; bare: ${JSON.stringify(bare.map((one) => `${one.role} ${one.control}`))}` : ''})`);
    for (const list of found.filter((one) => one.role === 'list' && one.name !== '' && !screen.emptyList)) check(list.items.length > 0 && list.items.every((item) => item !== ''), `${where}: the list "${list.name}" has items, each with words (${list.items.length})`);
  }
  check(problems.length === 0, `${size}: no page error (${problems.length}${problems.length ? `: ${problems.slice(0, 3).join(' | ')}` : ''})`);
  await context.close();
});

writeFileSync(join(OUT, `names-${size}.json`), JSON.stringify(record, null, 1));
console.log(failures.length === 0 ? `names-aloud ${size}: all names read` : `names-aloud ${size}: ${failures.length} failed`);
for (const failure of failures) console.log(`  ${failure}`);
process.exit(failures.length === 0 ? 0 : 1);
