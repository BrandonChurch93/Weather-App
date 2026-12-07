// The level a live page draws at, on the page (src/app/level.ts, src/app/levelProbe.ts, the seam `setLevel` and
// `level` of src/capture/drawn.ts; kit/03-METHOD.md part 16; fault 147, the lead's order of Dec 6, 2026, 7:10 PM MT).
// The rule's own tests are tests/level-rule.test.ts. Not part of `npm run test` (a browser). Three runs:
//   node tests/level-probe.mjs            the seam, the words of the address, the probe, capture forced. Exit 0 when all hold.
//   node tests/level-probe.mjs --step     what ONE forced step of level makes in its frame, by the page's own counter
//                                         (pipelines made, programs, geometries, textures). Exit 0 only when a step makes
//                                         nothing (METHOD part 16: "a change of level makes nothing new"). It fails
//                                         today: that is fault 149, and this line is its mend's proof.
//   node tests/level-probe.mjs --cells    the nine cells of the budget table (three sizes, three levels): the triangles
//                                         and the draw calls of a frame by the page's own counter (`renderer.info.render`,
//                                         read by the world after each frame) against `tiers.budgets`. Exit 0 when every
//                                         cell is within its two numbers.
// Every page here is live and runs in the machine's own time; each address names its view, and each page is fresh.
// `data=showcase` keeps a page on fixed data, so it asks no host but its own.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readJson } from '../tools/lib/facts.mjs';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';

const OUT = join(ROOT, 'out', 'work', 'level-probe');
mkdirSync(OUT, { recursive: true });
const config = readJson('config/showcase.json');
const floors = config.tiers.floorFps;
const LEVELS = ['high', 'medium', 'low'];
const SIZES = ['desktop', 'ipad', 'iphone'];
/**
 * The data every live address here reads: the day that ships (`data=showcase`), which holds a warned storm, so
 * Storm stands with its tower and its rod, whose meshes are by level. (The set of `kind=thunderstorm` holds none:
 * its Storm address is the Map's, fault 151.) Fixed data: the page asks no host but its own.
 */
const DATA = 'data=showcase';
/** The most a page is waited on, ms of the machine's own time, and how often it is asked. */
const WAIT_MS = 240000;
const ASK_MS = 100;
/** The frames a page has drawn before its counter is read: past the first, where things are made. */
const FRAMES_BEFORE_READ = 3;
const run = process.argv.includes('--step') ? 'step' : process.argv.includes('--cells') ? 'cells' : 'page';
const failures = [];
const record = { run };
const check = (ok, text) => {
  if (!ok) failures.push(text);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`);
};
const sha = (data) => createHash('sha256').update(data).digest('hex');

await withApp(async ({ browser, origin }) => {
  /** A fresh live page of the day that ships. `query` stands before the `#`; the route after it. */
  const openLive = async (size, query, route, scale = 1) => {
    const preset = config.sizes[size];
    const context = await browser.newContext({ viewport: { width: preset.width, height: preset.height }, deviceScaleFactor: scale });
    const page = await context.newPage();
    const problems = [];
    page.on('console', (message) => { if (message.type() === 'error') problems.push(`console: ${message.text()}`); });
    page.on('pageerror', (error) => problems.push(`page: ${error}`));
    page.on('request', (request) => {
      const target = request.url();
      if (!target.startsWith(origin) && !target.startsWith('data:') && !target.startsWith('blob:')) problems.push(`outside call: ${target}`);
    });
    const address = `/index.html?${DATA}${query ? `&${query}` : ''}#/${route}`;
    await page.goto(`${origin}${address}`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready && window.drawn.level), null, { timeout: WAIT_MS });
    const read = () => page.evaluate(() => {
      const info = window.drawn.info();
      const pipeline = info.world?.pipeline ?? null;
      return {
        level: window.drawn.level(), frames: info.framesDrawn, tier: info.tier, pixelRatio: info.format.pixelRatio, layout: info.format.layout,
        triangles: info.world?.last?.triangles ?? null, calls: info.world?.last?.calls ?? null,
        pipelines: pipeline ? pipeline.made : null, standIns: info.standIns, hold: window.drawn.openingHold ? window.drawn.openingHold() : null,
        shown: document.getElementById('root').style.visibility !== 'hidden',
      };
    });
    /** Waits until `done(read)` holds; the last read, and whether it held. */
    const until = async (done, ms = WAIT_MS) => {
      const from = Date.now();
      let last = await read();
      while (!done(last) && Date.now() - from < ms) {
        await new Promise((resolve) => setTimeout(resolve, ASK_MS));
        last = await read();
      }
      return { last, held: done(last), ms: Date.now() - from };
    };
    return { page, context, problems, address, read, until, close: () => context.close() };
  };

  if (run === 'page') {
    // 1. The seam: a level named by the address is the level the runtime reads and the level the frame is drawn at,
    //    and the renderer is fitted to the level's cap on pixel ratio (a device at 2: Desktop's caps are 2, 1.5, 1).
    for (const level of LEVELS) {
      const app = await openLive('desktop', `level=${level}`, 'storm', 2);
      const { last, held } = await app.until((one) => one.frames >= 2);
      const cap = config.tiers.budgets.desktop[level].pixelRatioCap;
      check(held, `${app.address}: the page drew (${last.frames} frames)`);
      check(last.level.level === level && last.level.runtime === level && last.level.drawnAt === level && last.tier === level, `${app.address}: the level named is the level set, read and drawn at (rule ${last.level.level}, runtime ${last.level.runtime}, frame ${last.tier})`);
      check(last.level.by === 'word' && last.level.probe === null && last.level.stepsOn === false, `${app.address}: named by the address, no probe, no steps (by ${last.level.by}, steps ${last.level.stepsOn})`);
      check(last.pixelRatio === Math.min(2, cap), `${app.address}: drawn at the level's cap on pixel ratio, ${Math.min(2, cap)} (${last.pixelRatio})`);
      check(app.problems.length === 0, `${app.address}: no error and no call outside (${app.problems[0] ?? 'none'})`);
      record[`word-${level}`] = last;
      await app.close();
    }

    // 2. Capture is forced as ever: whatever level its address names, its tier is `final` and its still is the same bytes.
    const format = formatFor(config, 'desktop');
    const stills = {};
    for (const word of ['', 'level=low']) {
      const app = await openCapture(browser, origin, format, word, 'storm');
      await app.page.evaluate(() => window.drawn.frame(600));
      const shot = await app.page.screenshot();
      const info = await app.page.evaluate(() => ({ tier: window.drawn.info().tier, pixelRatio: window.drawn.info().format.pixelRatio, level: window.drawn.level() }));
      stills[word] = { sha: sha(shot), ...info, errors: app.errors.length, outside: app.outside.length };
      writeFileSync(join(OUT, `capture-storm-${word === '' ? 'plain' : 'level-low'}.png`), shot);
      await app.close();
    }
    check(stills[''].tier === 'final' && stills['level=low'].tier === 'final' && stills['level=low'].level.drawnAt === 'final', `capture, Storm at frame 600: the tier is final with and without \`level=low\` in the address (${stills[''].tier}, ${stills['level=low'].tier})`);
    check(stills[''].pixelRatio === stills['level=low'].pixelRatio, `capture: the same pixel ratio with and without the word (${stills[''].pixelRatio}, ${stills['level=low'].pixelRatio})`);
    check(stills[''].sha === stills['level=low'].sha, `capture: the still is the same bytes with and without the word (${stills[''].sha.slice(0, 12)}, ${stills['level=low'].sha.slice(0, 12)})`);
    check(stills[''].errors + stills[''].outside + stills['level=low'].errors + stills['level=low'].outside === 0, 'capture: no error and no call outside');
    record.capture = stills;

    // 3. The probe: a page whose address names no level is probed before its first frame, and starts at the level picked.
    {
      const app = await openLive('desktop', '', 'storm');
      const first = await app.read();
      const { last, held, ms } = await app.until((one) => one.frames >= FRAMES_BEFORE_READ);
      const probe = last.level.probe;
      const most = config.tiers.probeFrames / floors.low;
      check(held, `${app.address}: the page drew behind its probe (${last.frames} frames, ${ms} ms)`);
      check(last.level.by === 'probe' && probe !== null, `${app.address}: the level was picked by the probe (by ${last.level.by})`);
      if (probe !== null) {
        const picked = probe.rate >= floors.high ? 'high' : probe.rate >= floors.medium ? 'medium' : 'low';
        check(probe.cut ? probe.frames < config.tiers.probeFrames && probe.seconds >= most : probe.frames === config.tiers.probeFrames, `${app.address}: the probe drew ${probe.frames} of ${config.tiers.probeFrames} frames of the test scene in ${probe.seconds.toFixed(2)} s, ${probe.rate.toFixed(1)} a second${probe.cut ? `, cut at its longest time (${most} s)` : ''}`);
        check(last.level.level === picked && last.level.runtime === picked && last.tier === picked, `${app.address}: the page starts at the level its rate picks, ${picked} (rule ${last.level.level}, runtime ${last.level.runtime}, frame ${last.tier})`);
        // The probe ends before the first frame is drawn: on this machine a cut probe leaves at most its time and one frame of the test scene.
        check(first.frames === 0 || first.level.by === 'probe', `${app.address}: no frame is drawn before the probe ends (${first.frames} frames at the first read, by ${first.level.by})`);
        // While the probe runs the page is not shown and the picture's clock stands: the opening loses no beat to it.
        check(first.level.by === 'probe' || first.shown === false, `${app.address}: the page is not shown while the probe runs (shown ${first.shown} at the first read, by ${first.level.by})`);
        check(last.shown === true && last.hold !== null && last.hold.behindSeconds >= probe.seconds - 0.05, `${app.address}: the picture's clock stood for the probe's ${probe.seconds.toFixed(2)} s and the page is shown after it (${last.hold ? last.hold.behindSeconds.toFixed(2) : 'no'} s behind, shown ${last.shown})`);
      }
      // The product does not step (the stand-in `level-steps`): the level stands, however slow the card.
      const later = await app.until((one) => one.frames >= last.frames + 3);
      check(later.last.level.stepsOn === false && later.last.level.steps.length === 0 && later.last.level.level === last.level.level, `${app.address}: the level picked stands (steps on ${later.last.level.stepsOn}, ${later.last.level.steps.length} steps in ${later.last.frames} frames; rate read ${later.last.level.rate})`);
      check(later.last.pipelines === 1, `${app.address}: one pipeline was made (${later.last.pipelines})`);
      check(app.problems.length === 0, `${app.address}: no error and no call outside (${app.problems[0] ?? 'none'})`);
      record.probe = later.last;
      await app.close();
    }

    // 4. Under `gate=off` (a builder's stepped page) there is no probe: the level is the one the page is made with.
    {
      const app = await openLive('desktop', 'gate=off', 'storm');
      const { last, held } = await app.until((one) => one.frames >= 2);
      check(held && last.level.by === 'forced' && last.level.probe === null && last.level.level === 'high' && last.tier === 'high', `${app.address}: no probe, the level as made (by ${last.level.by}, ${last.level.level}, frame ${last.tier})`);
      record.gateOff = last;
      await app.close();
    }
  }

  if (run === 'step') {
    // One forced step: the page starts at `high` in place of the probe's pick and steps by the rule. On a machine
    // that draws under every floor (this one has no graphics chip) it steps down after the rule's time.
    const app = await openLive('desktop', 'level=from-high', 'storm');
    // The read before the step is the last one that saw no step: the page is asked between its frames, so it is of
    // the last frame drawn at `high`. The read after it is of the first frame drawn at the new level.
    let before = { last: await app.read(), held: false };
    const stepped = await app.until((one) => {
      if (one.level.steps.length === 0) { before = { last: one, held: one.frames >= 1 }; return false; }
      return one.tier === one.level.level && one.frames >= before.last.frames + 1;
    });
    check(before.held && before.last.level.level === 'high' && before.last.level.stepsOn === true && before.last.tier === 'high', `${app.address}: the page draws at high and steps by the rule (${before.last.level.level}, frame ${before.last.frames} at ${before.last.tier}, steps on ${before.last.level.stepsOn})`);
    const step = stepped.last.level.steps[0];
    check(stepped.held && step !== undefined, `${app.address}: the level stepped (${step ? `${step.from} to ${step.to} at ${step.atSeconds.toFixed(1)} s, ${step.rate} frames in the second before` : 'no step'}) and a frame was drawn at it (${stepped.last.tier})`);
    // The read is of ONE step: on a machine so slow that a second step fell before the read, this line says so and the counts below are of both.
    check(stepped.last.level.steps.length === 1, `${app.address}: the counts are read across one step (${stepped.last.level.steps.length} taken at the read)`);
    // What the step made: the counts after the first frame at the new level against the counts of the frame before the step.
    const a = before.last, b = stepped.last;
    const made = {
      pipelines: b.pipelines - a.pipelines,
      programs: b.level.counts.programs - a.level.counts.programs,
      geometries: b.level.counts.geometries - a.level.counts.geometries,
      textures: b.level.counts.textures - a.level.counts.textures,
    };
    console.log(`     before the step: ${a.pipelines} pipeline made, ${a.level.counts.programs} programs, ${a.level.counts.geometries} geometries, ${a.level.counts.textures} textures alive; ${a.triangles} triangles and ${a.calls} calls a frame`);
    console.log(`     after it:        ${b.pipelines} pipelines made, ${b.level.counts.programs} programs, ${b.level.counts.geometries} geometries, ${b.level.counts.textures} textures alive; ${b.triangles} triangles and ${b.calls} calls a frame`);
    check(made.pipelines === 0, `a step of level makes no pipeline (${made.pipelines} made; src/world/pipeline.ts, \`madeFor\`)`);
    check(made.geometries <= 0, `a step of level builds no mesh (${made.geometries} geometries more alive; the tower's and the rod's by level, src/world/stage/)`);
    check(made.programs <= 0, `a step of level makes no program (${made.programs} more alive)`);
    check(made.textures <= 0, `a step of level makes no texture (${made.textures} more alive)`);
    check(app.problems.length === 0, `${app.address}: no error and no call outside (${app.problems[0] ?? 'none'})`);
    record.step = { before: a, after: b, made };
    await app.close();
  }

  if (run === 'cells') {
    const cells = [];
    for (const size of SIZES) {
      for (const level of LEVELS) {
        const app = await openLive(size, `size=${size}&level=${level}`, 'storm');
        const { last, held } = await app.until((one) => one.frames >= FRAMES_BEFORE_READ && one.triangles !== null);
        const budget = config.tiers.budgets[size][level];
        const within = held && last.tier === level && last.layout === size && last.triangles <= budget.maxTriangles && last.calls <= budget.maxDrawCalls;
        check(within, `${app.address}: ${size} ${level}, ${last.triangles} triangles of ${budget.maxTriangles}, ${last.calls} draw calls of ${budget.maxDrawCalls} (frame ${last.frames}, drawn at ${last.tier} in ${last.layout})`);
        if (app.problems.length > 0) check(false, `${app.address}: ${app.problems[0]}`);
        cells.push({ size, level, address: app.address, triangles: last.triangles, calls: last.calls, maxTriangles: budget.maxTriangles, maxDrawCalls: budget.maxDrawCalls, within });
        await app.close();
      }
    }
    record.cells = cells;
  }
});

record.failures = failures;
writeFileSync(join(OUT, `level-probe-${run}.json`), JSON.stringify(record, null, 1));
if (failures.length > 0) {
  console.error(`level-probe (${run}): ${failures.length} failure(s):`);
  for (const line of failures) console.error(`- ${line}`);
  process.exit(1);
}
console.log(`level-probe (${run}): all hold`);
