// The level a live page draws at, on the page (src/app/level.ts, src/app/levelProbe.ts, the seam `setLevel` and
// `level` of src/capture/drawn.ts; kit/03-METHOD.md part 16; fault 147, the lead's order of Dec 6, 2026, 7:10 PM MT).
// The rule's own tests are tests/level-rule.test.ts. Not part of `npm run test` (a browser). Three runs:
//   node tests/level-probe.mjs            the seam, the words of the address, the probe, capture forced. Exit 0 when all hold.
//   node tests/level-probe.mjs --step     the rule's own step on a page; then what ONE forced step of level makes on a
//                                         settled page: the pipelines the world says it made, and the programs,
//                                         textures, buffers and targets the card was asked to make (counted in the
//                                         page, things made and not things alive). Exit 0 only when a step makes
//                                         nothing (METHOD part 16: "a change of level makes nothing new"). It fails
//                                         today: that is fault 149, and this line is its mend's proof.
//   node tests/level-probe.mjs --cells    the nine cells of the budget table (three sizes, three levels): the most
//                                         triangles and draw calls of a frame, of the frames read through the opening
//                                         and three past it, by the page's own counter (`renderer.info.render`, read
//                                         by the world after each frame) against `tiers.budgets`. Exit 0 when every
//                                         cell is within its two numbers. Storm's screen, or `--routes=storm,now,map`.
// Every page here is live and runs in the machine's own time; each address names its view, and each page is fresh.
// `data=showcase` keeps a page on fixed data, so it asks no host but its own.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readJson } from '../tools/lib/facts.mjs';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { BEATS_PER_BAR, MOVE_MOST_BEATS, STALL_MS } from './by-motion.mjs';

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
/** The cells' screens: Storm, or the ones named (`--routes=storm,now,map`). */
const ROUTES = (process.argv.find((word) => word.startsWith('--routes='))?.slice('--routes='.length) ?? 'storm').split(',').filter(Boolean);
/** The cells: the frames read past the opening's end. */
const FRAMES_PAST_OPENING = 3;
const run = process.argv.includes('--step') ? 'step' : process.argv.includes('--cells') ? 'cells' : 'page';
const failures = [];
const record = { run };
const check = (ok, text) => {
  if (!ok) failures.push(text);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`);
};
const sha = (data) => createHash('sha256').update(data).digest('hex');

/**
 * What the card is asked to make, counted in the page before any script of the app runs: the four counts of
 * kit/03-METHOD.md part 16 (shader programs, textures, buffers, targets), each a count of things MADE and never of
 * things alive, so a part thrown away and built again is seen. `targets` are framebuffers.
 */
function countMade() {
  const made = { programs: 0, textures: 0, buffers: 0, targets: 0 };
  window.__made = made;
  const count = (name, key) => {
    const own = WebGL2RenderingContext.prototype[name];
    WebGL2RenderingContext.prototype[name] = function counted(...args) {
      made[key] += 1;
      return own.apply(this, args);
    };
  };
  count('createProgram', 'programs');
  count('createTexture', 'textures');
  count('createBuffer', 'buffers');
  count('createFramebuffer', 'targets');
  // The programs made, in the order made, each told by its FRAGMENT shader's text: the library's own
  // `#define SHADER_TYPE` and `#define SHADER_NAME` (the name is empty where a material carries none, as the
  // world's do: MEASURED Dec 6, 2026, nine of nine), and the first uniforms the text declares after the library's
  // own three, so a count has its owners beside it.
  const names = [];
  window.__madeNames = names;
  const kinds = new WeakMap();
  const createShader = WebGL2RenderingContext.prototype.createShader;
  WebGL2RenderingContext.prototype.createShader = function typed(type) {
    const shader = createShader.call(this, type);
    if (shader) kinds.set(shader, type);
    return shader;
  };
  const shaderSource = WebGL2RenderingContext.prototype.shaderSource;
  const LIBRARY = ['viewMatrix', 'cameraPosition', 'isOrthographic', 'modelMatrix', 'modelViewMatrix', 'projectionMatrix', 'normalMatrix'];
  WebGL2RenderingContext.prototype.shaderSource = function named(shader, source) {
    if (kinds.get(shader) === 0x8b30) {
      const text = String(source);
      const type = /#define SHADER_TYPE (\S+)/.exec(text)?.[1] ?? 'no type';
      const name = /#define SHADER_NAME ([^\s]+)/.exec(text.replace(/#define SHADER_NAME *\n/, ''))?.[1] ?? 'no name';
      const uniforms = [...text.matchAll(/\buniform\s+(?:(?:highp|mediump|lowp)\s+)?\w+\s+(\w+)/g)].map((found) => found[1]).filter((one) => !LIBRARY.includes(one));
      names.push(`${type} (${name}; ${uniforms.length} uniforms: ${uniforms.slice(0, 6).join(' ') || 'none'})`);
    }
    return shaderSource.call(this, shader, source);
  };
}

await withApp(async ({ browser, origin }) => {
  /** A fresh live page of the day that ships. `query` stands before the `#`; the route after it. */
  const openLive = async (size, query, route, scale = 1) => {
    const preset = config.sizes[size];
    const context = await browser.newContext({ viewport: { width: preset.width, height: preset.height }, deviceScaleFactor: scale });
    const page = await context.newPage();
    await page.addInitScript(countMade);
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
        pipelines: pipeline ? pipeline.made : null, targetsResized: pipeline ? pipeline.targetsResized ?? null : null, standIns: info.standIns, hold: window.drawn.openingHold ? window.drawn.openingHold() : null,
        shown: document.getElementById('root').style.visibility !== 'hidden',
        made: { ...window.__made }, opening: (info.opening ?? null) !== null, bars: info.motionTime,
      };
    });
    /** Waits until `done(read)` holds; the last read, and whether it held. */
    const until = async (done, ms = WAIT_MS) => {
      const from = Date.now();
      let last = await read();
      // `done` is asked ONCE of each read: it may keep a count of its own from read to read.
      let held = done(last);
      while (!held && Date.now() - from < ms) {
        await new Promise((resolve) => setTimeout(resolve, ASK_MS));
        last = await read();
        held = done(last);
      }
      return { last, held, ms: Date.now() - from };
    };
    /**
     * The same wait, bound by the page's OWN MOTION and not by the wall: for a wait that is over only when the
     * opening is (tests/by-motion.mjs has the rule and its reason, fault 139). Live, a frame carries the opening on
     * by no more than the cap, so its 8 beats are 80 frames at the least, and on a card whose frame takes seconds
     * that is more minutes of the wall than `WAIT_MS`: MEASURED Dec 7, 2026, on `bd064ccd`, Desktop's Storm drew
     * 54 frames in 240 s and the wait ran out with the opening still on. It gives up when the page's motion has
     * gone on by more than `beats` since the wait began, or when the page has drawn no frame for `STALL_MS`.
     */
    const untilByMotion = async (done, beats = MOVE_MOST_BEATS) => {
      const from = Date.now();
      const first = await read();
      let last = first;
      let frameAt = from;
      let stalled = false;
      // `done` is asked ONCE of each read, as above.
      let held = done(last);
      while (!held) {
        if ((last.bars - first.bars) * BEATS_PER_BAR > beats) break;
        if (Date.now() - frameAt > STALL_MS) { stalled = true; break; }
        await new Promise((resolve) => setTimeout(resolve, ASK_MS));
        const one = await read();
        if (one.frames !== last.frames) frameAt = Date.now();
        last = one;
        held = done(last);
      }
      return { last, held, ms: Date.now() - from, beats: (last.bars - first.bars) * BEATS_PER_BAR, frames: last.frames - first.frames, stalled };
    };
    return { page, context, problems, address, read, until, untilByMotion, close: () => context.close() };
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

    // 2. Capture is forced as ever where its address names no level: its tier is `final`. A level named in a capture's
    // address (a builder's word; the film names none) is the tier drawn, at the capture's own pixel ratio, the same bytes each time.
    const format = formatFor(config, 'desktop');
    const stills = {};
    for (const word of ['', 'level=low', 'level=low&again=1']) {
      const app = await openCapture(browser, origin, format, word.replace('&again=1', ''), 'storm');
      await app.page.evaluate(() => window.drawn.frame(600));
      const shot = await app.page.screenshot();
      const info = await app.page.evaluate(() => ({ tier: window.drawn.info().tier, pixelRatio: window.drawn.info().format.pixelRatio, level: window.drawn.level() }));
      stills[word] = { sha: sha(shot), ...info, errors: app.errors.length, outside: app.outside.length };
      writeFileSync(join(OUT, `capture-storm-${word === '' ? 'plain' : word === 'level=low' ? 'level-low' : 'level-low-again'}.png`), shot);
      await app.close();
    }
    check(stills[''].tier === 'final' && stills['level=low'].tier === 'low' && stills['level=low'].level.drawnAt === 'low', `capture, Storm at frame 600: the tier is final with no word and low with \`level=low\` in the address (${stills[''].tier}, ${stills['level=low'].tier})`);
    check(stills[''].pixelRatio === stills['level=low'].pixelRatio, `capture: the same pixel ratio with and without the word (${stills[''].pixelRatio}, ${stills['level=low'].pixelRatio})`);
    check(stills['level=low'].sha === stills['level=low&again=1'].sha, `capture: a still at low is the same bytes a second time (${stills['level=low'].sha.slice(0, 12)}, ${stills['level=low&again=1'].sha.slice(0, 12)})`);
    console.log(`note capture: the still at low ${stills[''].sha === stills['level=low'].sha ? 'is the same bytes as' : 'differs from'} the still with no word (${stills[''].sha.slice(0, 12)}, ${stills['level=low'].sha.slice(0, 12)})`);
    check(Object.values(stills).reduce((sum, still) => sum + still.errors + still.outside, 0) === 0, 'capture: no error and no call outside');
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
    const KINDS = ['pipelines', 'programs', 'textures', 'buffers', 'targets'];
    const madeAt = (one) => ({ pipelines: one.pipelines, ...one.made });
    const less = (b, a) => Object.fromEntries(KINDS.map((kind) => [kind, b[kind] - a[kind]]));
    const told = (made) => KINDS.map((kind) => `${made[kind]} ${kind}`).join(', ');

    // A. The rule's own step on a page: it starts at `high` in place of the probe's pick and steps by the rule. On a
    //    machine that draws under every floor (this one has no graphics chip) it steps down after the rule's time.
    {
      const app = await openLive('desktop', 'level=from-high', 'storm');
      let before = { last: await app.read(), held: false };
      const stepped = await app.until((one) => {
        if (one.level.steps.length === 0) { before = { last: one, held: one.frames >= 1 }; return false; }
        return one.tier === one.level.level && one.frames >= before.last.frames + 1;
      });
      check(before.held && before.last.level.level === 'high' && before.last.level.stepsOn === true && before.last.tier === 'high', `${app.address}: the page draws at high and steps by the rule (${before.last.level.level}, frame ${before.last.frames} at ${before.last.tier}, steps on ${before.last.level.stepsOn})`);
      const step = stepped.last.level.steps[0];
      check(stepped.held && step !== undefined && step.from === 'high' && step.to === 'medium', `${app.address}: the rule stepped (${step ? `${step.from} to ${step.to} at ${step.atSeconds.toFixed(1)} s, ${step.rate} frames in the second before` : 'no step'}) and a frame was drawn at the new level (${stepped.last.tier})`);
      check(app.problems.length === 0, `${app.address}: no error and no call outside (${app.problems[0] ?? 'none'})`);
      record.ruleStep = { before: before.last, after: stepped.last };
      await app.close();
    }

    // B. What ONE forced step makes, on a page that has settled: the address names `high` (no step by the rule),
    //    the opening has ended, and three frames in a row have made nothing. Then the level is stepped by hand
    //    (`window.drawn.stepLevel`, a page whose address names its level) and two frames are drawn at it.
    {
      const SETTLED_FRAMES = 3;
      const app = await openLive('desktop', 'level=high', 'storm');
      let quiet = { frames: -1, made: null, run: 0 };
      /** Each frame read on the way, with what had been made by then: the record of how the page came to rest. */
      const trail = [];
      const settled = await app.untilByMotion((one) => {
        if (one.frames === quiet.frames) return false;
        const now = madeAt(one);
        const same = quiet.made !== null && !one.opening && KINDS.every((kind) => now[kind] === quiet.made[kind]);
        quiet = { frames: one.frames, made: now, run: same ? quiet.run + 1 : 0 };
        trail.push({ frame: one.frames, opening: one.opening, ...now });
        return quiet.run >= SETTLED_FRAMES;
      });
      const a = settled.last;
      const lastMade = trail.findLast((row, at) => at > 0 && KINDS.some((kind) => row[kind] !== trail[at - 1][kind]));
      check(settled.held && a.tier === 'high', `${app.address}: the page settled at high: ${SETTLED_FRAMES} frames in a row made nothing, the opening over (frame ${a.frames}, ${trail.length} frames read; the last frame that made a thing was ${lastMade?.frame ?? 'none'}; in all so far ${told(madeAt(a))})`);
      await app.page.evaluate(() => window.drawn.stepLevel('medium'));
      const namesOf = () => app.page.evaluate(() => window.__madeNames.slice());
      const namedBefore = (await namesOf()).length;
      const after = await app.until((one) => one.tier === 'medium' && one.frames >= a.frames + 2);
      const b = after.last;
      check(after.held && b.level.runtime === 'medium', `${app.address}: stepped by hand to medium, and two frames drawn at it (frame ${b.frames}, drawn at ${b.tier})`);
      const made = less(madeAt(b), madeAt(a));
      console.log(`     before the step, a frame at high: ${a.triangles} triangles and ${a.calls} calls; alive ${a.level.counts.programs} programs, ${a.level.counts.geometries} geometries, ${a.level.counts.textures} textures`);
      console.log(`     after it, a frame at medium:      ${b.triangles} triangles and ${b.calls} calls; alive ${b.level.counts.programs} programs, ${b.level.counts.geometries} geometries, ${b.level.counts.textures} textures`);
      console.log(`     MADE across the step: ${told(made)}`);
      const programNames = (await namesOf()).slice(namedBefore);
      console.log(`     the programs made across the step, each by its fragment shader's type, name and first uniforms (${programNames.length}): ${programNames.join(', ') || 'none'}`);
      check(made.pipelines === 0, `a step of level makes no pipeline (${made.pipelines} made; src/world/pipeline.ts, \`madeFor\` and \`createFramePipeline\`)`);
      check(made.buffers === 0, `a step of level builds no mesh (${made.buffers} buffers made; ${b.level.counts.geometries - a.level.counts.geometries} geometries more alive)`);
      check(made.programs === 0, `a step of level makes no program (${made.programs} made)`);
      check(made.textures === 0, `a step of level makes no texture (${made.textures} made)`);
      check(made.targets === 0, `a step of level makes no target (${made.targets} made)`);
      // The storage re-made: the sized targets handed a new size (the world's own count, `info().world.pipeline.targetsResized`;
      // the card makes each one's storage again and nothing else). Counted here, across the step and across the step back.
      const resized = Number.isFinite(a.targetsResized) && Number.isFinite(b.targetsResized) ? b.targetsResized - a.targetsResized : null;
      check(resized !== null && resized >= 0, `the storage re-made across the step is counted: ${resized === null ? 'the world gives no count' : `${resized} targets handed a new size (${a.targetsResized} before, ${b.targetsResized} after)`}`);
      // The step back: the level the page came from is drawn again, and what that makes is told beside it.
      await app.page.evaluate(() => window.drawn.stepLevel('high'));
      const back = await app.until((one) => one.tier === 'high' && one.frames >= b.frames + 2);
      const madeBack = less(madeAt(back.last), madeAt(b));
      const resizedBack = Number.isFinite(back.last.targetsResized) && Number.isFinite(b.targetsResized) ? back.last.targetsResized - b.targetsResized : null;
      console.log(`     MADE across the step back to high: ${told(madeBack)}; storage re-made: ${resizedBack ?? 'no count'} targets handed a new size`);
      const programNamesBack = (await namesOf()).slice(namedBefore + programNames.length);
      console.log(`     the programs made across the step back (${programNamesBack.length}): ${programNamesBack.join(', ') || 'none'}`);
      check(back.held && KINDS.every((kind) => madeBack[kind] === 0), `a step back to a level already drawn makes nothing (${told(madeBack)})`);
      check(app.problems.length === 0, `${app.address}: no error and no call outside (${app.problems[0] ?? 'none'})`);
      record.step = { before: a, after: b, made, resized, programNames, back: back.last, madeBack, resizedBack, programNamesBack, trail };
      await app.close();
    }
  }

  if (run === 'cells') {
    const cells = [];
    for (const route of ROUTES) for (const size of SIZES) {
      for (const level of LEVELS) {
        const app = await openLive(size, `size=${size}&level=${level}`, route);
        // The cell is the MOST of the frames read, from the first to `FRAMES_PAST_OPENING` frames past the opening's
        // end: the opening brings the parts in one by one, so its first frames are light and say nothing of the rest.
        const most = { triangles: 0, calls: 0, atTriangles: 0, atCalls: 0, read: 0 };
        let seen = -1;
        let past = 0;
        const { last, held } = await app.untilByMotion((one) => {
          if (one.frames === seen || one.triangles === null) return false;
          seen = one.frames;
          most.read += 1;
          if (one.triangles > most.triangles) { most.triangles = one.triangles; most.atTriangles = one.frames; }
          if (one.calls > most.calls) { most.calls = one.calls; most.atCalls = one.frames; }
          past = one.opening ? 0 : past + 1;
          return past >= FRAMES_PAST_OPENING;
        });
        const budget = config.tiers.budgets[size][level];
        const within = held && last.tier === level && last.layout === size && most.triangles <= budget.maxTriangles && most.calls <= budget.maxDrawCalls;
        check(within, `${app.address}: ${size} ${level}, at most ${most.triangles} triangles of ${budget.maxTriangles} (frame ${most.atTriangles}), ${most.calls} draw calls of ${budget.maxDrawCalls} (frame ${most.atCalls}); ${most.read} frames read to frame ${last.frames}, ${held ? `${FRAMES_PAST_OPENING} past the opening` : 'the opening NOT over'}, drawn at ${last.tier} in ${last.layout}`);
        if (app.problems.length > 0) check(false, `${app.address}: ${app.problems[0]}`);
        cells.push({ route, size, level, address: app.address, triangles: most.triangles, calls: most.calls, atTriangles: most.atTriangles, atCalls: most.atCalls, framesRead: most.read, lastFrame: last.frames, maxTriangles: budget.maxTriangles, maxDrawCalls: budget.maxDrawCalls, within });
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
