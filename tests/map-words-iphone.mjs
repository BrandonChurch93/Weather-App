// The words of the iPhone Map on the showcase set against the kit's (fault 129, the lead's word of Dec 6, 2026,
// 1:26 PM MT), on the built app:
//   node tests/map-words-iphone.mjs            (uses dist/; add --build to build first)
// kit/spec/SCREENS.md, section 4: on iPhone the Map opens on the Mountain West view, and its title, headline and line
// are that view's on each of the four layers (the approved iPhone 09 to 12). The words are read from the kit's own
// table, not written here. Each layer is drawn in capture on a fresh page with the view named (fault 112).
// THREE LINES ARE THE RULE'S OWN (the lead's ruling D301 f, Dec 6, 2026, 3:46 PM MT; kit/spec/DATA.md 10.8, line 1090:
// "The iPhone lines depend on the opening view that SCREENS.md fixes. If that view makes one of them impossible under
// the rules (Phoenix in view on Temperature, for one), the rule's own output stands and the build lists it under
// "Differs from the picture"."). Our iPhone view is the picture's frame and holds Phoenix, Omaha and Nampa, so the
// lines of temperature, wind and cloud are asked as the rule gives them, and the picture's words are printed beside
// them as the listed difference. This script reads words alone: the chips, the layer's field and the storm cloud of
// fault 129 are not read here. In no line of the gate and not in `npm run test`. Exit 1 while a word differs.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { withApp } from '../tools/lib/browser.mjs';
import { ROOT } from '../tools/lib/facts.mjs';

if (process.argv.includes('--build')) {
  const build = spawnSync(process.execPath, ['tools/build.mjs'], { cwd: ROOT, stdio: 'inherit' });
  if (build.status !== 0) process.exit(build.status ?? 1);
}
const OUT = join(ROOT, 'out', 'work', 'map-words-iphone');
mkdirSync(OUT, { recursive: true });
const FRAME = 240;
const SIZE = [393, 852];

// ---- The kit's words: the title block's iPhone cell, and the Mountain West column of the layers' table.
const kit = readFileSync(join(ROOT, 'kit', 'spec', 'SCREENS.md'), 'utf8').split('\n');
const cells = (line) => line.split('|').slice(1, -1).map((cell) => cell.trim());
const quoted = (cell) => [...cell.matchAll(/"([^"]*)"/g)].map((found) => found[1]);
const head = kit.findIndex((line) => /^\|\s*Layer\s*\|.*Mountain West view/.test(line));
// The Map's own title block: the last such row above the layers' table.
const titleRow = kit.slice(0, Math.max(head, 0)).reverse().find((line) => /^\|\s*Title block\s*\|/.test(line));
if (!titleRow || head < 0) {
  console.error('map-words-iphone: the kit\'s table of the Map\'s words was not found in kit/spec/SCREENS.md');
  process.exit(2);
}
const title = quoted(cells(titleRow).pop())[0];
const want = {};
for (let i = head + 2; i < kit.length && kit[i].startsWith('|'); i += 1) {
  const row = cells(kit[i]);
  const [headline, line] = quoted(row[2]);
  want[row[0].toLowerCase()] = { headline, line };
}
const layers = Object.keys(want);
/** The lines the rule gives on our iPhone view where the picture's cannot be (D301 f; DATA.md 10.8, line 1090). */
const RULED = {
  temperature: '103° in Phoenix. Cooler behind the rain in Denver.',
  wind: 'Strongest east of Denver. 21 mph in Lincoln.', // until Dec 11, 2026: Omaha, in the east 12% of the frame where a chip has no room
  cloud: 'Overcast north of Nampa. Clear southwest of Albuquerque.',
};

const failures = [];
const record = { title, layers: {} };
const check = (ok, text) => {
  if (!ok) failures.push(text);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`);
};
check(layers.length === 4 && typeof title === 'string', `the kit names the iPhone title "${title}" and ${layers.length} layers (${layers.join(', ')})`);

await withApp(async ({ browser, origin }) => {
  for (const layer of layers) {
    const context = await browser.newContext({ viewport: { width: SIZE[0], height: SIZE[1] }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const problems = [];
    page.on('pageerror', (error) => problems.push(String(error)));
    await page.goto(`${origin}/index.html?mode=capture&size=iphone&view=map&layer=${layer}#/map`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
    await page.evaluate(() => window.drawn.ready);
    await page.evaluate((frame) => window.drawn.frame(frame), FRAME);
    const read = await page.evaluate(() => {
      const say = (name) => [...document.querySelectorAll(`[data-interface] [${name}]`)].map((one) => one.textContent.trim());
      // The headline is the child of the block that is neither the stamp nor the line (the block's own text holds all three).
      const headline = [...document.querySelectorAll('[data-interface] [data-map-headline]')].flatMap((block) => [...block.children].filter((one) => !one.hasAttribute('data-map-stamp') && !one.hasAttribute('data-map-line')).map((one) => one.textContent.trim()));
      return { title: say('data-map-title'), headline, line: say('data-map-line'), box: window.drawn.info().mapBox ?? null };
    });
    await page.screenshot({ path: join(OUT, `iphone-map-${layer}.png`), type: 'png' });
    record.layers[layer] = { want: want[layer], ruled: RULED[layer] ?? null, read };
    check(read.title.some((text) => text.startsWith(title)), `${layer}: the title is the view's, "${title}" (drawn: ${JSON.stringify(read.title)})`);
    check(read.headline.length === 1 && read.headline[0] === want[layer].headline, `${layer}: the headline is "${want[layer].headline}" (drawn: ${JSON.stringify(read.headline)})`);
    const line = RULED[layer] ?? want[layer].line;
    const differs = line === want[layer].line ? '' : `; differs from the picture, which says "${want[layer].line}" (DATA.md 10.8, D301 f)`;
    check(read.line.length === 1 && read.line[0] === line, `${layer}: the line is ${differs ? 'the rule\'s own, ' : ''}"${line}" (drawn: ${JSON.stringify(read.line)})${differs}`);
    for (const problem of problems) check(false, `${layer}: ${problem}`);
    await context.close();
  }
});
record.failures = failures;
writeFileSync(join(OUT, 'map-words-iphone.json'), `${JSON.stringify(record, null, 2)}\n`);
if (failures.length > 0) {
  console.error(`map-words-iphone: ${failures.length} failed`);
  process.exit(1);
}
console.log(`map-words-iphone: the iPhone Map says the kit's words on its four layers, ${Object.keys(RULED).length} lines of them the rule's own where the picture's cannot be`);
