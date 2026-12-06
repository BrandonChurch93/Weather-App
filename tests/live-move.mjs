// The live path of a move, in a browser (MOTION 9, law M11), on the built app:
//   node tests/live-move.mjs            (uses dist/; add --build to build first)
// A tap on the tab pill and a link to another screen each start a move at the
// frame they land on; the move is named, its share runs from the start to the
// end, the interface is told the same move (`data-move`), and when it has ended
// the picture is the arrived address alone: the same pixels a live page opened
// at that address draws at the same instant.
// The twin is a live page, not a capture page: the world draws a live page at its own level and a capture page at
// `final` (`info().tier`, 48 against 96 steps of vapour on this machine), so those two are never one picture
// (MEASURED Dec 5, 2026: they differ before any move). The browser's time is stepped by hand on both pages
// (Playwright's clock), so both stand on one world time and one motion time.
// Before a page's pixels are read for that comparison the check waits for what the page's world asked (fault 132,
// the lead's order of Dec 6, 2026, 1:09 PM MT): a part that asks for a file and draws nothing without it (the Map's
// land) says so in its readout (`info().world.parts[name]`: `asked`, `read`, `failed`, `draws`), the wait ends when
// every part asked has its answer, then both pages are stepped once more by one same step, which draws, and the
// pixels are read. The capture has this wait in the runtime (`settledDraw` of src/capture/drawn.ts over the world's
// `settled()`); a live page hands the check no such promise, so the check reads the parts' readouts, in real time
// (the page's own time stands still while it waits). For each page it prints the wait in ms and how many of its
// frames were drawn with a part in the frame and not drawn; a wait over SETTLE_LIMIT_MS fails by a line of its own.
// The chips follow the land (fault 128, the lead's order of Dec 6, 2026, 1:32 PM MT; src/ui/frame/land.ts): each
// frame read also counts what stands on the land on the page (chips, their dots, a chip that leaves, the storm
// pointers), and no frame drawn without the land may hold one. The chips come by a fade of 1 beat from the frame the
// land is whole, so after the wait both pages take two same steps, the second past that fade, and the second is read.
// A page opened at the Map holds its first picture until the scene is whole (src/app/hold.ts): three pages more are
// opened alone at the Map in real time, with the frame gate as a visitor has it, the land as served, 1.5 s late and
// later than the longest hold. Each prints how long it was held, the frames it showed and how many of them had no land.
// A record goes to out/work/live-move/live-move.json with a still of each arrival.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { withApp } from '../tools/lib/browser.mjs';
import { ROOT } from '../tools/lib/facts.mjs';
import { ownHostHeld, ownHostOnly } from './motion-steps.mjs';

if (process.argv.includes('--build')) {
  const build = spawnSync(process.execPath, ['tools/build.mjs'], { cwd: ROOT, stdio: 'inherit' });
  if (build.status !== 0) process.exit(build.status ?? 1);
}

const OUT = join(ROOT, 'out', 'work', 'live-move');
mkdirSync(OUT, { recursive: true });
const W = 1408;
const H = 792;
/** The first frames of a hand-stepped live page (see openLive): how many, and one frame of a browser in ms. */
const FIRST_FRAMES = 2;
const FIRST_FRAME_MS = 20;
/** The longest a page's world may wait for what it asked, ms of real time, and how often the check looks. */
const SETTLE_LIMIT_MS = 20000;
const SETTLE_LOOK_MS = 50;
/** What stands on the Map's land, on the page: the chips, a chip that leaves, the storm pointers, and each dot. */
const ON_LAND = '[data-part^="chip:"], [data-part^="own:chip-leaving:"], [data-part^="own:storm-pointer:"], [data-chip-dot]';
/** The land's part in the world's readout. */
const LAND = 'map-slab';
/** A page opened alone at the Map in real time: how long it is watched after the land has come, ms, and how late the land's files are made. */
const OPENED_WATCH_MS = 2500;
const OPENED_LATE_MS = [0, 1500, 7000];
/** The kind every address of this run carries: fixed data, so the page asks no host for the weather. */
const KIND = 'rainbow';
const failures = [];
const record = { moves: [] };
const check = (ok, text) => {
  if (!ok) failures.push(text);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`);
};

await withApp(async ({ browser, origin }) => {
  const START = new Date('2026-12-04T19:00:00Z');
  const openLive = async (address) => {
    const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    // Held (the lead's ruling, Dec 6, 2026, 1:31 AM MT): a line of the gate reaches no outside host, so that its
    // result is repeatable. Every address here carries a kind (KIND), which stands the page on fixed data; a page
    // that asks another host than its own fails the run at the end. MEASURED before, on live data: 50 asks a run
    // of api.weather.gov and brandonchurch93.github.io.
    await ownHostOnly(page, origin);
    const problems = [];
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(`console: ${message.text()}`);
    });
    page.on('pageerror', (error) => problems.push(`page: ${error}`));
    await page.clock.install({ time: START });
    await page.clock.pauseAt(new Date(START.getTime() + 1000));
    // `debug=shaders`: this is the one check in which a live page tells a broken program (three's checks are off
    // on a live page otherwise, src/core/renderer.ts).
    // `gate=off`: the page's time is stepped here, and every step must draw (src/app/frameGate.ts holds a tick back
    // while the card is still drawing, which under a stepped clock would lose the step).
    await page.goto(`${origin}/index.html?debug=shaders&gate=off#${address}`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
    await page.evaluate(() => window.drawn.ready);
    let passed = 0;
    /** Steps the page's time on and reads the frame drawn at it: the runtime's move and the interface's. */
    const step = async (ms) => {
      await page.clock.fastForward(ms);
      passed += ms;
      return page.evaluate(async (onLand) => {
        const hash = await window.drawn.pixelHash();
        const info = window.drawn.info();
        const face = document.querySelector('[data-interface]');
        // The parts that ask for a file, were in this frame and were not drawn in it: their own count of the frame's draws is 0.
        const inFrame = info.world?.last?.builtParts ?? [];
        const without = Object.entries(info.world?.parts ?? {}).filter(([name, part]) => part !== null && typeof part === 'object' && 'asked' in part && inFrame.includes(name) && part.draws === 0).map(([name]) => name);
        return { without, onLand: document.querySelectorAll(`[data-interface] ${onLand}`).length, hash, move: info.move, opening: info.opening !== null, bars: info.motionTime, world: info.worldTime, address: info.address, tier: info.tier, route: face?.dataset.route ?? null, told: face?.dataset.move ?? null, toldShare: face?.dataset.moveShare === undefined ? null : Number(face.dataset.moveShare), toldBars: face?.dataset.bars === undefined ? null : Number(face.dataset.bars) };
      }, ON_LAND);
    };
    // The live opening counts from the second frame a live page draws (src/capture/settings.ts,
    // OPENING_COUNTS_AFTER_FRAMES = 1, D197), so that what the page costs before its first picture is no beat of
    // the opening. A browser draws those two frames 16 ms apart. A page whose time is stepped by hand draws one
    // frame a step (`fastForward` fires a due timer once), so its first two frames are drawn here, one short step
    // each, on the live page and on its twin alike; the long steps after them are counted by the opening as they
    // are in a browser. MEASURED on the eighteenth join's tree, Dec 5, 2026: with no short step, and with one, the
    // second frame was the long step's, the opening counted from it, and a twin drew the opening's first picture
    // (the same hash at /map and at /tonight).
    const first = [];
    for (let i = 0; i < FIRST_FRAMES; i += 1) first.push(await step(FIRST_FRAME_MS));
    /**
     * Waits, in real time, until every part of the page's world that asked for a file has its answer (come or failed).
     * Gives the wait in ms, the parts still waiting where the limit ran out, and the parts whose read failed.
     */
    const settle = async () => {
      const began = Date.now();
      for (;;) {
        const { waiting, failed } = await page.evaluate(() => {
          const parts = Object.entries(window.drawn.info().world?.parts ?? {}).filter(([, part]) => part !== null && typeof part === 'object' && part.asked === true);
          return { waiting: parts.filter(([, part]) => part.read !== true && !part.failed).map(([name]) => name), failed: parts.filter(([, part]) => Boolean(part.failed)).map(([name, part]) => `${name}: ${part.failed}`) };
        });
        const ms = Date.now() - began;
        if (waiting.length === 0 || ms > SETTLE_LIMIT_MS) return { ms, waiting, failed };
        await new Promise((done) => setTimeout(done, SETTLE_LOOK_MS));
      }
    };
    return { page, context, problems, step, settle, first, passed: () => passed };
  };
  /** How a page's frames were drawn, in words: how many of them had a part in the frame that was not drawn, and which. */
  const withoutWords = (frames) => {
    const bare = frames.filter((frame) => frame.without.length > 0);
    return `${bare.length} of ${frames.length} frames drawn without${bare.length > 0 ? ` ${[...new Set(bare.flatMap((frame) => frame.without))].join(', ')}` : ' a part it asked for'}`;
  };
  /** The wait before a page's pixels are read (fault 132): printed, and failed by its own line where it ran over the limit or a read failed. */
  const settled = async (name, who, one, frames) => {
    const wait = await one.settle();
    console.log(`     ${name}: ${who} waited ${wait.ms} ms for what its world asked; ${withoutWords(frames)}`);
    check(wait.waiting.length === 0, `${name}: ${who} has what its world asked within ${SETTLE_LIMIT_MS / 1000} s (${wait.waiting.length === 0 ? `${wait.ms} ms` : `still waiting for ${wait.waiting.join(', ')} after ${wait.ms} ms`})`);
    check(wait.failed.length === 0, `${name}: nothing ${who}'s world asked for failed to come${wait.failed.length > 0 ? ` (${wait.failed.join('; ')})` : ''}`);
    // The chips follow the land: a frame drawn without it holds no chip, dot or pointer.
    const bare = frames.filter((frame) => frame.without.includes(LAND));
    const chipped = bare.filter((frame) => frame.onLand > 0);
    check(chipped.length === 0, `${name}: ${who} draws no chip, dot or pointer in a frame drawn without the land (${bare.length} such frames of ${frames.length}${chipped.length > 0 ? `; ${chipped.length} of them hold ${chipped.map((frame) => frame.onLand).join(', ')}` : ''})`);
    return { ms: wait.ms, without: frames.filter((frame) => frame.without.length > 0).length, frames: frames.length, bareWithChips: chipped.length };
  };

  const live = await openLive(`/now?kind=${KIND}`);
  /** One beat of the live page's time, from the page itself (`info().barSeconds`, four beats to a bar). */
  const beatMs = (await live.page.evaluate(() => window.drawn.info().barSeconds)) * 250;
  // Past the opening of a first visit (2 bars), so the move is the only thing that plays.
  let at = await live.step(beatMs * 10);
  check(!at.opening && at.move === null, `the live page stands past its opening with no move (bar ${at.bars})`);

  const play = async (name, start, route) => {
    const from = at.route;
    await start();
    // Half beats while the move runs, 24 at most.
    const frames = [];
    for (let i = 0; i < 24; i += 1) {
      frames.push(await live.step(beatMs / 2));
      if (frames.some((frame) => frame.move !== null) && frames[frames.length - 1].move === null) break;
    }
    const moving = frames.filter((frame) => frame.move !== null);
    const shares = moving.map((frame) => frame.move.share);
    const rising = shares.every((share, i) => i === 0 || share >= shares[i - 1]);
    check(moving.length > 1, `${name}: a move plays (${moving.length} frames in it${moving[0] ? `, "${moving[0].move.name}"` : ''})`);
    check(rising, `${name}: its share only rises (${shares.length ? `${shares[0].toFixed(3)} to ${shares[shares.length - 1].toFixed(3)}` : 'no frames'})`);
    check(frames[frames.length - 1].move === null, `${name}: the move ends`);
    // The interface is drawn in the picture's own frame (D114): every frame of the move tells it the same move at the same share.
    const together = frames.filter((frame) => frame.told === (frame.move?.name ?? null) && frame.toldShare === (frame.move?.share ?? null) && frame.toldBars === frame.bars);
    check(together.length === frames.length, `${name}: the interface holds the picture's own move, share and bar in ${together.length} of ${frames.length} frames`);
    // D120: the interface stands on the address the move leaves until its half, and on the one it arrives at from there.
    const leaving = moving.filter((frame) => frame.move.share < 0.5);
    const arriving = moving.filter((frame) => frame.move.share >= 0.5);
    check(leaving.length > 0 && leaving.every((frame) => frame.route === from), `${name}: the interface stands on ${from} in the move's first half (${leaving.length} frames: ${[...new Set(leaving.map((frame) => frame.route))].join(', ')})`);
    check(arriving.length > 0 && arriving.every((frame) => frame.route === route), `${name}: the interface stands on ${route} in its second half (${arriving.length} frames: ${[...new Set(arriving.map((frame) => frame.route))].join(', ')})`);
    const arrived = await live.step(beatMs / 2);
    at = arrived;
    check(arrived.told === null && arrived.move === null, `${name}: the interface is told no move once it has ended`);
    check(arrived.route === route, `${name}: the interface stands on ${route}`);
    // The same address alone: a live page opened at it, stepped to the same instant.
    const twin = await openLive(arrived.address);
    const twinFrames = [...twin.first, await twin.step(live.passed() - twin.passed())];
    // Each page waits for what its world asked; then one same step draws both once more, and those pixels are read.
    const liveWait = await settled(name, 'the live page', live, frames);
    const twinWait = await settled(name, 'the twin', twin, twinFrames);
    // The first same step shows each page its land whole, and the chips of a page that had none begin to come from
    // it (1 beat); the second same step ends past that, and is the one read.
    const whole = [await live.step(beatMs / 2), await twin.step(beatMs / 2)];
    const read = await live.step(beatMs * 1.5);
    const alone = await twin.step(beatMs * 1.5);
    at = read;
    check(whole.every((frame) => frame.without.length === 0), `${name}: the step after the wait is drawn with every part in it on both pages`);
    check(read.onLand === alone.onLand && (route !== 'map' || read.onLand > 0), `${name}: the pages read hold the same chips, dots and pointers (${read.onLand} live, ${alone.onLand} alone)`);
    check(read.told === null && read.move === null && read.route === route, `${name}: the live page still stands on ${route} with no move where its pixels are read`);
    check(read.without.length === 0 && alone.without.length === 0, `${name}: the frames read are drawn with every part in them (live without ${read.without.join(', ') || 'none'}, alone without ${alone.without.join(', ') || 'none'})`);
    await live.page.screenshot({ path: join(OUT, `${name}-arrived.png`), type: 'png' });
    await twin.page.screenshot({ path: join(OUT, `${name}-alone.png`), type: 'png' });
    check(alone.bars === read.bars && alone.world === read.world && alone.tier === read.tier, `${name}: the twin stands on the same instant (bar ${alone.bars} and ${read.bars}, ${alone.world} and ${read.world}, ${alone.tier})`);
    check(alone.hash === read.hash, `${name}: after the move the pixels are the address alone (${read.hash.slice(0, 12)} live, ${alone.hash.slice(0, 12)} alone)`);
    record.moves.push({ name, move: moving[0]?.move.name ?? null, framesInMove: moving.length, firstShare: shares[0] ?? null, lastShare: shares[shares.length - 1] ?? null, address: read.address, bars: read.bars, tier: read.tier, live: read.hash, alone: alone.hash, waited: { live: liveWait, twin: twinWait } });
    for (const problem of twin.problems) check(false, problem);
    await twin.context.close();
  };

  // The tap is made without a pointer in the frame: a mouse over the frame moves the camera (the pointer's answer,
  // MOTION 12.10, `view.point`), and the twin has no pointer.
  await play('tap-map', () => live.page.getByRole('button', { name: 'Map', exact: true }).first().evaluate((button) => button.click()), 'map');
  await play('link-tonight', () => live.page.evaluate((kind) => {
    window.location.hash = `#/tonight?kind=${kind}`;
  }, KIND), 'tonight');
  for (const problem of live.problems) check(false, problem);
  await live.context.close();

  // ---- A page opened alone at the Map, in real time, with the frame gate a visitor has (fault 128, B).
  // Each frame the browser shows is read before the page's own tick: what stands then is what the last tick left.
  const openedAlone = async (lateMs) => {
    const name = `opened-map${lateMs > 0 ? `-land-${lateMs}-ms-late` : ''}`;
    const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await ownHostOnly(page, origin);
    const problems = [];
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(`console: ${message.text()}`);
    });
    page.on('pageerror', (error) => problems.push(`page: ${error}`));
    if (lateMs > 0) await page.route('**/land/**', async (route) => {
      await new Promise((done) => setTimeout(done, lateMs));
      await route.fallback().catch(() => undefined);
    });
    await page.addInitScript(([onLand, land]) => {
      window.__shown = [];
      const look = () => {
        const drawn = window.drawn;
        const info = drawn && drawn.info ? drawn.info() : null;
        if (info && info.framesDrawn > 0) {
          const part = info.world?.parts?.[land] ?? null;
          const hold = drawn.openingHold ? drawn.openingHold() : null;
          window.__shown.push({
            at: performance.now(), frames: info.framesDrawn, seen: document.getElementById('root').style.visibility !== 'hidden', held: hold ? hold.held : null,
            inFrame: (info.world?.last?.builtParts ?? []).includes(land), drawn: part ? part.draws > 0 : null, read: part ? part.read === true : null,
            onLand: document.querySelectorAll(`[data-interface] ${onLand}`).length, opacity: Number(getComputedStyle(document.querySelector('[data-interface] [data-part^="chip:"]') ?? document.body).opacity),
          });
        }
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    }, [ON_LAND, LAND]);
    await page.goto(`${origin}/index.html#/map?kind=${KIND}`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
    await page.evaluate(() => window.drawn.ready);
    const came = await page.waitForFunction((land) => window.drawn.info().world?.parts?.[land]?.read === true, LAND, { timeout: SETTLE_LIMIT_MS + lateMs }).then(() => true, () => false);
    await page.waitForTimeout(OPENED_WATCH_MS);
    const { shown, hold, longest } = await page.evaluate(() => ({ shown: window.__shown, hold: window.drawn.openingHold ? window.drawn.openingHold() : null, longest: window.drawn.info().barSeconds }));
    await page.screenshot({ path: join(OUT, `${name}.png`), type: 'png' });
    // The frames a visitor saw: the page shown. Of them, those whose picture had the land in the frame and not drawn.
    const seen = shown.filter((one) => one.seen);
    const bare = seen.filter((one) => one.inFrame && one.drawn === false);
    const chipped = shown.filter((one) => one.seen && one.read === false && one.onLand > 0);
    const hidden = shown.filter((one) => !one.seen);
    const firstSeenAfterHold = hidden.length > 0 ? seen.find((one) => one.at > hidden[hidden.length - 1].at) ?? null : seen[0] ?? null;
    const last = shown[shown.length - 1] ?? null;
    console.log(`     ${name}: held ${hold ? `${Math.round(hold.heldSeconds * 1000)} ms over ${hold.ticks} ticks${hold.ranOut ? ', the longest hold ran out' : ''}` : 'never (the page has no hold)'}; ${seen.length} frames shown, ${bare.length} of them without the land, ${hidden.length} looks with the page not shown; ${chipped.length} frames shown with a chip and no land; at the end ${last ? last.onLand : 0} chips, dots and pointers at opacity ${last ? last.opacity : 'none'}`);
    check(came, `${name}: the land came (${came ? 'read' : `not within ${(SETTLE_LIMIT_MS + lateMs) / 1000} s`})`);
    check(hold !== null, `${name}: the page says how its first picture was held (\`window.drawn.openingHold()\`)`);
    if (hold !== null && !hold.ranOut) {
      check(bare.length === 0, `${name}: no frame is shown without the land (${bare.length} of ${seen.length} shown)`);
      check(firstSeenAfterHold !== null && firstSeenAfterHold.drawn === true && firstSeenAfterHold.onLand > 0 && firstSeenAfterHold.opacity === 1, `${name}: the first frame shown has the land and its chips whole (${firstSeenAfterHold ? `${firstSeenAfterHold.onLand} at opacity ${firstSeenAfterHold.opacity}` : 'no frame shown'})`);
    }
    if (hold !== null && hold.ranOut) {
      // The longest hold is 4 beats, a bar of the live page (`info().barSeconds`): the page goes on without the land, with no chip until it comes.
      check(Math.abs(hold.heldSeconds - longest) < 0.5, `${name}: the page goes on without the land when the longest hold has run out (${hold.heldSeconds.toFixed(2)} s held, ${longest} s the longest)`);
      check(bare.length > 0 && chipped.length === 0, `${name}: from then it shows the scene without the land, and no chip, dot or pointer until the land has come (${bare.length} frames without the land, ${chipped.length} of them with one)`);
      check(last !== null && last.drawn === true && last.onLand > 0 && last.opacity === 1, `${name}: when the land has come the chips come, and stand whole (${last ? `${last.onLand} at opacity ${last.opacity}` : 'none'})`);
      const fading = seen.filter((one) => one.onLand > 0 && one.opacity < 1).length;
      console.log(`     ${name}: ${fading} frames shown with the chips part come`);
    }
    check(lateMs > longest * 1000 ? hold !== null && hold.ranOut : hold !== null && !hold.ranOut, `${name}: ${lateMs > longest * 1000 ? 'the hold ran out' : 'the hold ended on the land'}`);
    for (const problem of problems) check(false, `${name}: ${problem}`);
    record.opened = [...(record.opened ?? []), { name, lateMs, hold, shown: seen.length, withoutLand: bare.length, notShown: hidden.length, chipNoLand: chipped.length, atEnd: last }];
    await context.close();
  };
  for (const lateMs of OPENED_LATE_MS) await openedAlone(lateMs);
});

{
  const held = ownHostHeld();
  record.askedOutside = held.asked;
  check(held.ok, held.text);
}
record.failures = failures;
writeFileSync(join(OUT, 'live-move.json'), `${JSON.stringify(record, null, 2)}\n`);
if (failures.length > 0) {
  console.error(`live-move: ${failures.length} failed`);
  process.exit(1);
}
console.log(`live-move: ${record.moves.length} moves played live and ended on the pixels of the address alone`);
