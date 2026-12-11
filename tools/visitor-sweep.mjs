// npm run sweep:visitor -- [--kinds=a,b] [--sizes=desktop,ipad,iphone] [--modes=low,reduced] [--visit=back|first] [--dpr=0.5] [--fresh]
// THE VISITOR'S SWEEP OF THE KINDS (the lead's order of Dec 11, 2026, 2:25 PM MT; under tools/ by TOOLS's word of 3:54 PM MT).
// It opens the BUILT app (dist/, or WEATHER_DIST) as a visitor's browser does, a LIVE page and not capture, on Now for every
// kind of config/showcase.json, at each size, in each mode, one browser at a time, and writes for each page a picture and a
// record under out/work/sweep/stills/. Run it under the lock (flock /tmp/heavy.lock): it opens a headless browser.
// WHAT IT READS: page errors, console errors, console warnings, requests that failed, calls to any host but the page's own
// (each such call is cut, as the rule against outside hosts asks), the words on the page, what window.drawn.info() names
// (stand-ins, the level), the seconds to ready and to rest, and one picture of the page at rest.
//   --modes: `low` is the address's own word (?level=low); `reduced` is reduced motion asked by the browser, with no level in
//   the address. --visit=back (the default): a visitor who was here within 30 minutes, so no opening plays; the page is at rest
//   once 12 more frames are drawn and 6 s have passed (60 s at most). --visit=first: nothing kept on the device; the opening
//   is waited out (150 s at most). --fresh draws a page again whose record is already there; without it a kept record is
//   read and counted, not drawn again.
// WHAT IT DOES NOT: it does not judge a picture (a box, a blank, a veil and a wrong word are found by an eye on the pictures;
// out/work/sweep/ holds them), it does not walk Map, Places or a tile's room, it does not touch or type, it draws by the
// headless browser's software and at half scale unless --dpr says otherwise, so its seconds are this machine's and no
// visitor's, and it tries nothing twice: a page that fails is written as it failed.
// EXIT: 0 where no page had a page error, a console error, a failed request, an outside call or a fault of the sweep's own; 1 otherwise.
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { formatFor, withApp } from './lib/browser.mjs';
import { ROOT, readJson } from './lib/facts.mjs';

const config = readJson('config/showcase.json');
const arg = (name, absent) => process.argv.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3) ?? absent;
const kinds = arg('kinds', Object.keys(config.kinds).join(',')).split(',');
const sizes = arg('sizes', 'desktop,ipad,iphone').split(',');
const modes = arg('modes', 'low,reduced').split(',');
const visit = arg('visit', 'back');
const OUT = join(ROOT, 'out', 'work', 'sweep');
mkdirSync(join(OUT, 'stills'), { recursive: true });
const BEAT_MS = config.motion.liveBeatSeconds * 1000;
const began = Date.now();
const since = () => ((Date.now() - began) / 1000).toFixed(0);
/** Pages walked and pages with a fault a visitor would meet or the console would show. */
const tally = { pages: 0, faulty: [] };
const faultsOf = (row) => row.pageErrors.length + row.consoleErrors.length + row.failed.length + row.outside.length + row.notes.length;
const count = (name, row) => { tally.pages++; if (faultsOf(row) > 0) tally.faulty.push(name); };

await withApp(async ({ browser, origin }) => {
  for (const kind of kinds) for (const size of sizes) for (const mode of modes) {
    const name = `${kind}-${size}-${mode}${visit === 'first' ? '-first' : ''}`, file = join(OUT, 'stills', `${name}.json`);
    if (existsSync(file) && !process.argv.includes('--fresh')) { count(name, JSON.parse(readFileSync(file, 'utf8'))); continue; }
    const format = formatFor(config, size);
    const context = await browser.newContext({ viewport: format.viewport, deviceScaleFactor: Number(arg('dpr', '0.5')), reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' });
    if (visit === 'back') await context.addInitScript(() => { try { window.localStorage.setItem('visited', String(Date.now())); } catch {} });
    const page = await context.newPage();
    const row = { kind, size, mode, visit, address: `/?${mode === 'low' ? 'level=low' : ''}#/now?kind=${kind}`, pageErrors: [], consoleErrors: [], consoleWarnings: [], outside: [], failed: [], notes: [] };
    page.on('pageerror', (error) => row.pageErrors.push(String(error).slice(0, 400)));
    page.on('console', (message) => { if (message.type() === 'error') row.consoleErrors.push(message.text().slice(0, 400)); else if (message.type() === 'warning') row.consoleWarnings.push(message.text().slice(0, 300)); });
    page.on('requestfailed', (request) => row.failed.push(`${request.url().slice(0, 200)} ${request.failure()?.errorText ?? ''}`));
    page.on('request', (request) => { const url = request.url(); if (!/^(data|blob|about):/.test(url) && !url.startsWith(`${origin}/`)) row.outside.push(url.slice(0, 200)); });
    await context.route((url) => !(/^(data|blob|about):/.test(url.href) || url.href.startsWith(`${origin}/`)), (route) => route.abort());
    try {
      const query = mode === 'low' ? '?level=low' : '';
      const t0 = Date.now();
      await page.goto(`${origin}/${query}#/now?kind=${kind}`, { waitUntil: 'load' });
      await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
      await page.evaluate(() => window.drawn.ready);
      row.readyS = (Date.now() - t0) / 1000;
      // A visitor's own clock: real time. --visit=back (the default): a visitor who was here within 30 minutes, so no opening plays;
      // the page is at rest once 12 more frames are drawn and 6 s have passed (60 s at most). --visit=first: the opening is waited out.
      let opened = 0;
      if (visit === 'first') {
        while (Date.now() - t0 < 150000 && (await page.evaluate(() => window.drawn.info().opening !== null))) { await page.waitForTimeout(500); opened += 0.5; }
        row.openingEndedS = (Date.now() - t0) / 1000;
        await page.waitForTimeout(5000);
      } else {
        const f0 = await page.evaluate(() => window.drawn.info().framesDrawn);
        const t1 = Date.now();
        while (Date.now() - t1 < 60000) {
          const f = await page.evaluate(() => window.drawn.info().framesDrawn);
          if (f - f0 >= 12 && Date.now() - t1 >= 6000) break;
          await page.waitForTimeout(500);
        }
        row.restS = (Date.now() - t0) / 1000;
        row.openingAtRest = await page.evaluate(() => window.drawn.info().opening);
      }
      row.opened = opened;
      const info = await page.evaluate(() => { const i = window.drawn.info(); const pick = {}; for (const k of Object.keys(i)) { const v = i[k]; if (v === null || typeof v !== 'object') pick[k] = v; } return { pick, keys: Object.keys(i), world: i.world ?? null, last: i.last ?? null, standInParts: i.standInParts ?? i.world?.standInParts ?? i.last?.standInParts ?? null, level: i.level ?? null, reducedMotion: i.reducedMotion ?? null, layout: i.layout ?? i.format?.layout ?? null }; });
      row.info = { standInParts: info.standInParts, level: info.level, reducedMotion: info.reducedMotion, layout: info.layout, keys: info.keys, pick: info.pick };
      row.text = (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 700);
      const jpg = await page.screenshot({ type: 'jpeg', quality: 72, timeout: 120000 });
      writeFileSync(join(OUT, 'stills', `${name}.jpg`), jpg);
    } catch (error) { row.notes.push(`SWEEP ERROR: ${String(error).slice(0, 500)}`); }
    await context.close();
    writeFileSync(file, JSON.stringify(row, null, 1));
    count(name, row);
    console.log(`[${since()} s] ${name}: pageErrors ${row.pageErrors.length}, console errors ${row.consoleErrors.length}, failed ${row.failed.length}, outside ${row.outside.length}, stand-ins ${JSON.stringify(row.info?.standInParts ?? null)}, level ${row.info?.level}, notes ${row.notes.length}`);
  }
});
console.log(`visitor-sweep: ${tally.pages} pages, ${tally.faulty.length} with a page error, a console error, a failed request, an outside call or a fault of the sweep's own${tally.faulty.length ? `: ${tally.faulty.join(', ')}` : ''}`);
process.exitCode = tally.faulty.length > 0 ? 1 : 0;
