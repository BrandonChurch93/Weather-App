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
// Those three pages are in real time, so their motion goes on by no more than the cap a frame (fault 139; MOTION 2.1,
// A page that was not being drawn; src/app/hold.ts, `liveAdvance`): on a card whose frame takes seconds the opening's
// 8 beats take 80 frames and more. The first page runs its opening whole and carries the pin: no frame's motion time
// is more than the cap past the frame before, and the opening took the frames the cap asks. The two pages whose land
// is late judge the hold; when it has ended they end the opening by a key (MOTION 9.3) and wait for the land and its
// chips as the first does. The land's lateness is counted from the frame the page began to hold for it: under the cap
// that frame comes after 1 s of motion, which on a slow card is many seconds after the file was asked for.
// A record goes to out/work/live-move/live-move.json with a still of each arrival.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { withApp } from '../tools/lib/browser.mjs';
import { ROOT } from '../tools/lib/facts.mjs';
import { CAP_SECONDS, byMotion, ranOut } from './by-motion.mjs';
import { ownHostHeld, ownHostOnly } from './motion-steps.mjs';

/**
 * THE PARTS (the lead's order of Dec 9, 2026, 5:03 PM MT). Whole, this file takes 796 s on a machine with no graphics card
 * (MEASURED), and a gate that runs in turns asks for it in parts:
 *   node tests/live-move.mjs --part <name>   the cases of that part alone, in the file's own order; it prints the cases it runs
 *   node tests/live-move.mjs --parts         prints the parts with their cases and the proof below, and runs nothing
 * With neither word the file runs whole, exactly as before: every case, in this order, the same lines printed. No expectation
 * differs by part. CASES is every case of the file in the order it runs them, by the name its lines carry (a case is opened
 * below by `runs(name)`); PARTS shares them out. `tap-map` and `link-tonight` are one part and cannot be two: the link is
 * followed on the page the tap left at the Map, so alone it would be another move. THE PROOF that the parts together are the
 * whole list, none twice and none missing, is `partsProof`: it is made on every run, part or whole, before a browser is
 * opened, and the file stops if it does not hold. A case named here that the run never opened fails it at its end.
 *
 * MEASURED once on a machine with no graphics card, on tree 35's build, each part alone, in seconds (Dec 9, 2026): a 153, b 99,
 * d 129, e 143. Part c (opened-map) is one case, a page at 1408 by 792 watched in real time, and it is over a turn of 172 s
 * alone (cut at 170 s; 268 s when let run whole): it runs as an announced hold of its own, not in a turn. The reason is the
 * rig's time for a frame at that size: d and e are the same page at a quarter of the pixels.
 */
const CASES = ['tap-map', 'link-tonight', 'tap-map-land-in-the-move', 'opened-map', 'opened-map-land-1500-ms-late', 'opened-map-land-20000-ms-late'];
const PARTS = {
  a: ['tap-map', 'link-tonight'],
  b: ['tap-map-land-in-the-move'],
  c: ['opened-map'],
  d: ['opened-map-land-1500-ms-late'],
  e: ['opened-map-land-20000-ms-late'],
};
const partsProof = () => {
  const shared = Object.values(PARTS).flat();
  const twice = shared.filter((name, i) => shared.indexOf(name) !== i);
  const missing = CASES.filter((name) => !shared.includes(name));
  const unknown = shared.filter((name) => !CASES.includes(name));
  return { holds: twice.length === 0 && missing.length === 0 && unknown.length === 0 && new Set(CASES).size === CASES.length, twice, missing, unknown, count: shared.length };
};
const PART = process.argv.includes('--part') ? process.argv[process.argv.indexOf('--part') + 1] ?? '' : null;
{
  const proof = partsProof();
  if (!proof.holds) {
    console.error(`live-move: the parts are not the whole list: twice ${JSON.stringify(proof.twice)}, missing ${JSON.stringify(proof.missing)}, unknown ${JSON.stringify(proof.unknown)}`);
    process.exit(1);
  }
  if (process.argv.includes('--parts')) {
    for (const [name, cases] of Object.entries(PARTS)) console.log(`live-move: part ${name}: ${cases.join(', ')}`);
    console.log(`live-move: ${Object.keys(PARTS).length} parts hold ${proof.count} cases, the file's ${CASES.length}, none twice and none missing`);
    process.exit(0);
  }
  if (PART !== null && !Object.hasOwn(PARTS, PART)) {
    console.error(`live-move: no part named "${PART}"; the parts are ${Object.keys(PARTS).join(', ')}`);
    process.exit(1);
  }
  if (PART !== null) console.log(`live-move: part ${PART} runs ${PARTS[PART].join(', ')}`);
}
/** The cases this run is asked for: a part's, or every one. */
const ASKED = new Set(PART === null ? CASES : PARTS[PART]);
const BEGAN_MS = Date.now();
const opened = new Set();
/** Whether the case runs here. A part says when each of its cases begins, in seconds of the run; the whole run prints nothing more than it did. */
const runs = (name) => {
  if (!CASES.includes(name)) throw new Error(`live-move: no case named ${name} in CASES`);
  if (!ASKED.has(name)) return false;
  if (!opened.has(name)) {
    opened.add(name);
    if (PART !== null) console.log(`live-move: case ${name} begins at ${Math.round((Date.now() - BEGAN_MS) / 1000)} s`);
  }
  return true;
};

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
/** Fault 176: the share of the move from Now to the Map at which a page's kept land is let through. */
const LAND_IN_MOVE_AT_SHARE = 0.25;
/** The most same steps the two pages take until the land stands whole on both (a step draws one frame). */
const LAND_STEPS_MOST = 60;
const OPENED_WATCH_MS = 2500;
/**
 * The most beats of the page's motion such a page is waited for until its opening is over and its land whole (`byMotion`
 * of tests/by-motion.mjs): the opening's 8 beats, and the land's body, made in frames drawn (some 33 of them after its
 * file is in, 6.6 beats under the cap), with as much again to spare. The wall is read only for a page that draws no frame.
 */
const OPENED_MOST_BEATS = 24;
const OPENED_LATE_MS = [0, 1500, 20000];
/** The window of the two pages whose land is late, px: half Desktop's each way. */
const LATE_W = 704;
const LATE_H = 396;
/** How long a hold that has begun is given to end, and the file to be let through, ms of the wall: both are the wall's own (the longest hold is 4 beats of real time; the file is made late by the wall). */
const OPENED_HOLD_BY_MS = 300000;
/** The kind every address of this run carries: fixed data, so the page asks no host for the weather. */
const KIND = 'rainbow';
const failures = [];
const record = { moves: [] };
const check = (ok, text) => {
  if (!ok) failures.push(text);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`);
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
  const START = new Date('2026-12-04T19:00:00Z');
  /**
   * A live page at an address, its time stepped by hand. `landKept`: the land's files (`land/`) are kept back until
   * `letLand()` is called, so that a check says at which point of a move the land's making begins (fault 176).
   */
  const openLive = async (address, landKept = false) => {
    const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    // Held (the lead's ruling, Dec 6, 2026, 1:31 AM MT): a line of the gate reaches no outside host, so that its
    // result is repeatable. Every address here carries a kind (KIND), which stands the page on fixed data; a page
    // that asks another host than its own fails the run at the end. MEASURED before, on live data: 50 asks a run
    // of api.weather.gov and brandonchurch93.github.io.
    await ownHostOnly(page, origin);
    let letLand = () => undefined;
    const landLet = new Promise((done) => { letLand = done; });
    if (landKept) await page.route('**/land/**', async (route) => {
      await landLet;
      await route.fallback().catch(() => undefined);
    });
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
        const slab = info.world?.parts?.['map-slab'] ?? null;
        const landBody = slab && inFrame.includes('map-slab') && slab.draws > 0 ? (slab.first === true ? 'first' : 'own') : 'none';
        return { without, landBody, onLand: document.querySelectorAll(`[data-interface] ${onLand}`).length, hash, move: info.move, opening: info.opening !== null, bars: info.motionTime, world: info.worldTime, address: info.address, tier: info.tier, route: face?.dataset.route ?? null, told: face?.dataset.move ?? null, toldShare: face?.dataset.moveShare === undefined ? null : Number(face.dataset.moveShare), toldBars: face?.dataset.bars === undefined ? null : Number(face.dataset.bars) };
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
    /**
     * Steps the page's time on and says how the land stands in the frame drawn at it. `stands`: not in the frame, or
     * drawn in it, come (`share` at 1) and its lines grown (`grow` at 1). `body`: which of the land's two bodies the
     * frame shows, the small first one or the country's own (`first`), or none. The land's bodies are made in frames
     * drawn, a few slices a frame (src/world/land/index.ts), so a page comes to them by frames and not by a wait.
     */
    const stands = async (ms) => {
      await page.clock.fastForward(ms);
      passed += ms;
      return page.evaluate((land) => {
        const info = window.drawn.info();
        const part = info.world?.parts?.[land] ?? null;
        if (!part || !(info.world?.last?.builtParts ?? []).includes(land)) return { stands: true, body: 'none' };
        return { stands: part.draws > 0 && (part.share ?? 1) >= 1 && (part.grow ?? 1) >= 1, body: part.draws > 0 ? (part.first === true ? 'first' : 'own') : 'none' };
      }, LAND);
    };
    /** How the land's read stands in the page's readout: asked for, and come. */
    const landRead = () => page.evaluate((land) => {
      const part = window.drawn.info().world?.parts?.[land] ?? null;
      return { asked: part?.asked === true, read: part?.read === true };
    }, LAND);
    return { page, context, problems, step, stands, settle, first, letLand, landRead, passed: () => passed };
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

  const onFirst = ASKED.has('tap-map') || ASKED.has('link-tonight');
  const live = onFirst ? await openLive(`/now?kind=${KIND}`) : null;
  /** One beat of the live page's time, from the page itself (`info().barSeconds`, four beats to a bar). */
  let beatMs = live === null ? 0 : (await live.page.evaluate(() => window.drawn.info().barSeconds)) * 250;
  // Past the opening of a first visit (2 bars), so the move is the only thing that plays.
  if (live !== null) {
    live.at = await live.step(beatMs * 10);
    check(!live.at.opening && live.at.move === null, `the live page stands past its opening with no move (bar ${live.at.bars})`);
  }

  /**
   * Plays one move on a live page (`one`, the first page where none is given) and holds its end against the address
   * alone. `landAtShare`: the page's land was kept back (`openLive`'s `landKept`); it is let through at the first frame
   * whose move's share has reached it, and the page waits there for the read, so that the land's making begins inside the move.
   */
  const play = async (name, start, route, one = live, landAtShare = null) => {
    const from = one.at.route;
    await start();
    // Half beats while the move runs, 24 at most.
    const frames = [];
    let landIn = null;
    for (let i = 0; i < 24; i += 1) {
      frames.push(await one.step(beatMs / 2));
      const frame = frames[frames.length - 1];
      if (landAtShare !== null && landIn === null && frame.move !== null && frame.move.share >= landAtShare) {
        const before = await one.landRead();
        one.letLand();
        const wait = await one.settle();
        landIn = { at: frames.length - 1, share: frame.move.share, before, after: await one.landRead(), ms: wait.ms };
      }
      if (frames.some((frame) => frame.move !== null) && frames[frames.length - 1].move === null) break;
    }
    if (landAtShare !== null) {
      // Fault 176: the Map's land was built sunk where its making began inside the move from Now to the Map.
      const next = landIn === null ? null : frames[landIn.at + 1] ?? null;
      check(landIn !== null && landIn.before.asked && !landIn.before.read, `${name}: the land's files are asked for and kept back until the move's share has reached ${landAtShare} (${landIn === null ? 'never let through' : `share ${landIn.share.toFixed(3)}, asked ${landIn.before.asked}, come ${landIn.before.read}`})`);
      check(landIn !== null && landIn.after.read && next !== null && next.move !== null, `${name}: the land's read comes inside the move, and the move goes on after it (${landIn === null ? 'no' : `come ${landIn.after.read} after ${landIn.ms} ms, the next frame's share ${next?.move ? next.move.share.toFixed(3) : 'none'}`})`);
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
    const arrived = await one.step(beatMs / 2);
    one.at = arrived;
    check(arrived.told === null && arrived.move === null, `${name}: the interface is told no move once it has ended`);
    check(arrived.route === route, `${name}: the interface stands on ${route}`);
    // The same address alone: a live page opened at it, stepped to the same instant.
    const twin = await openLive(arrived.address);
    const twinFrames = [...twin.first, await twin.step(one.passed() - twin.passed())];
    // Each page waits for what its world asked; then one same step draws both once more, and those pixels are read.
    const liveWait = await settled(name, 'the live page', one, frames);
    const twinWait = await settled(name, 'the twin', twin, twinFrames);
    // The land's bodies are made in frames drawn: both pages take the same short steps until the land stands on both,
    // by the same body (the small first one on both, or the country's own on both).
    let landSteps = 0;
    let land = [];
    for (let stood = false; !stood && landSteps < LAND_STEPS_MOST; landSteps += 1) {
      land = [await one.stands(beatMs / 4), await twin.stands(beatMs / 4)];
      stood = land.every((one) => one.stands) && land[0].body === land[1].body;
    }
    console.log(`     ${name}: ${landSteps} same steps of a quarter beat until the land stands on both pages by the same body (live: ${land[0]?.body}, alone: ${land[1]?.body})`);
    check(landSteps < LAND_STEPS_MOST, `${name}: the land stands on both pages by the same body within ${LAND_STEPS_MOST} steps (${landSteps})`);
    // The first same step shows each page its land whole, and the chips of a page that had none begin to come from
    // it (1 beat); the second same step ends past that, and is the one read.
    const whole = [await one.step(beatMs / 2), await twin.step(beatMs / 2)];
    const read = await one.step(beatMs * 1.5);
    const alone = await twin.step(beatMs * 1.5);
    one.at = read;
    check(whole.every((frame) => frame.without.length === 0), `${name}: the step after the wait is drawn with every part in it on both pages`);
    check(read.onLand === alone.onLand && (route !== 'map' || read.onLand > 0), `${name}: the pages read hold the same chips, dots and pointers (${read.onLand} live, ${alone.onLand} alone)`);
    check(read.told === null && read.move === null && read.route === route, `${name}: the live page still stands on ${route} with no move where its pixels are read`);
    check(read.landBody === alone.landBody, `${name}: the frames read show the land by the same body (live: ${read.landBody}, alone: ${alone.landBody})`);
    check(read.without.length === 0 && alone.without.length === 0, `${name}: the frames read are drawn with every part in them (live without ${read.without.join(', ') || 'none'}, alone without ${alone.without.join(', ') || 'none'})`);
    await one.page.screenshot({ path: join(OUT, `${name}-arrived.png`), type: 'png' });
    await twin.page.screenshot({ path: join(OUT, `${name}-alone.png`), type: 'png' });
    check(alone.bars === read.bars && alone.world === read.world && alone.tier === read.tier, `${name}: the twin stands on the same instant (bar ${alone.bars} and ${read.bars}, ${alone.world} and ${read.world}, ${alone.tier})`);
    check(alone.hash === read.hash, `${name}: after the move the pixels are the address alone (${read.hash.slice(0, 12)} live, ${alone.hash.slice(0, 12)} alone)`);
    record.moves.push({ name, move: moving[0]?.move.name ?? null, framesInMove: moving.length, firstShare: shares[0] ?? null, lastShare: shares[shares.length - 1] ?? null, address: read.address, bars: read.bars, tier: read.tier, live: read.hash, alone: alone.hash, waited: { live: liveWait, twin: twinWait } });
    for (const problem of twin.problems) check(false, problem);
    await twin.context.close();
  };

  // The tap is made without a pointer in the frame: a mouse over the frame moves the camera (the pointer's answer,
  // MOTION 12.10, `view.point`), and the twin has no pointer.
  if (runs('tap-map')) await play('tap-map', () => live.page.getByRole('button', { name: 'Map', exact: true }).first().evaluate((button) => button.click()), 'map');
  if (runs('link-tonight')) await play('link-tonight', () => live.page.evaluate((kind) => {
    window.location.hash = `#/tonight?kind=${kind}`;
  }, KIND), 'tonight');
  if (live !== null) {
    for (const problem of live.problems) check(false, problem);
    await live.context.close();
  }

  // ---- Fault 176: the same tap on a page whose land's files come at about a quarter of the move, so that the land's
  // making begins inside the move from Now to the Map. It ends on the pixels of the Map opened alone, as every move does.
  if (runs('tap-map-land-in-the-move')) {
    const late = await openLive(`/now?kind=${KIND}`, true);
    // A part without the first page reads the beat here, as the first page's is read: it is the build's, the same on every page.
    if (live === null) beatMs = (await late.page.evaluate(() => window.drawn.info().barSeconds)) * 250;
    late.at = await late.step(beatMs * 10);
    check(!late.at.opening && late.at.move === null, `the page whose land is kept back stands past its opening with no move (bar ${late.at.bars})`);
    await play('tap-map-land-in-the-move', () => late.page.getByRole('button', { name: 'Map', exact: true }).first().evaluate((button) => button.click()), 'map', late, LAND_IN_MOVE_AT_SHARE);
    for (const problem of late.problems) check(false, problem);
    await late.context.close();
  }

  // ---- A page opened alone at the Map, in real time, with the frame gate a visitor has (fault 128, B).
  // Each frame the browser shows is read before the page's own tick: what stands then is what the last tick left.
  const openedAlone = async (lateMs) => {
    const name = `opened-map${lateMs > 0 ? `-land-${lateMs}-ms-late` : ''}`;
    // The two pages whose land is late judge the hold and the frames' order, not a picture: they are drawn at a quarter of
    // the pixels (LATE_W by LATE_H), so that a frame of this rig takes a quarter of the time. The first page stays Desktop's.
    const context = await browser.newContext({ viewport: lateMs > 0 ? { width: LATE_W, height: LATE_H } : { width: W, height: H }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await ownHostOnly(page, origin);
    const problems = [];
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(`console: ${message.text()}`);
    });
    page.on('pageerror', (error) => problems.push(`page: ${error}`));
    // The land's files come `lateMs` after the page began to hold for them (or, where it never holds, after the wait for the hold has run out).
    let holds = () => undefined;
    const holding = new Promise((done) => { holds = done; });
    let heldSeenAt = null;
    let fileLetAt = null;
    if (lateMs > 0) await page.route('**/land/**', async (route) => {
      await holding;
      await new Promise((done) => setTimeout(done, Math.max(0, heldSeenAt + lateMs - Date.now())));
      fileLetAt ??= Date.now();
      await route.fallback().catch(() => undefined);
    });
    await page.addInitScript(([onLand, land]) => {
      window.__shown = [];
      // A look before each tick of the page: what the tick before left on the screen.
      const look = () => {
        const drawn = window.drawn;
        const info = drawn && drawn.info ? drawn.info() : null;
        if (info && info.framesDrawn > 0) {
          const part = info.world?.parts?.[land] ?? null;
          const hold = drawn.openingHold ? drawn.openingHold() : null;
          const opening = info.opening ?? null;
          // A chip, dot or pointer a visitor can see: its own opacity through every box over it.
          let chipsSeen = 0;
          let most = 0;
          const all = document.querySelectorAll(`[data-interface] ${onLand}`);
          for (const one of all) {
            let opacity = 1;
            for (let at = one; at && at !== document.documentElement; at = at.parentElement) {
              const style = getComputedStyle(at);
              opacity *= style.visibility === 'hidden' ? 0 : Number(style.opacity);
            }
            if (opacity > 0.01) chipsSeen += 1;
            most = Math.max(most, opacity);
          }
          window.__shown.push({
            at: performance.now(), frames: info.framesDrawn, seen: document.getElementById('root').style.visibility !== 'hidden', held: hold ? hold.held : null, ended: hold ? (hold.endedBy ?? null) !== null : null,
            // The blue has begun to open on the sky and the water (or the opening is over).
            open: opening === null || opening.sky > 0, beats: opening ? opening.beats : null, lengthBeats: opening ? opening.lengthBeats : null,
            // Motion time in bars and world time, of the frame drawn last.
            bars: info.motionTime, world: Date.parse(info.worldTime), barSeconds: info.barSeconds,
            inFrame: (info.world?.last?.builtParts ?? []).includes(land), draws: part ? part.draws : null, share: part && typeof part.share === 'number' ? part.share : null,
            canDraw: part ? part.read === true || part.firstRead === true || Boolean(part.failed) : null,
            onLand: all.length, chipsSeen, opacity: most,
          });
        }
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    }, [ON_LAND, LAND]);
    await page.goto(`${origin}${leveled(`/index.html#/map?kind=${KIND}`)}`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
    await page.evaluate(() => window.drawn.ready);
    let keyed = false;
    if (lateMs > 0) {
      // The page begins to hold at the frame that first holds the land (beat 2 of the opening): waited for by the page's
      // motion. The lateness is counted from the look that first sees the hold (or, where it never holds, from the wait's end).
      await byMotion(page, () => { const read = window.drawn.openingHold ? window.drawn.openingHold() : null; return read === null || read.held || read.heldSeconds > 0 || read.ranOut; });
      heldSeenAt = Date.now();
      holds();
      // The hold is over (the land could draw, or the longest hold ran out), the file has been let through, and two frames more are shown: the key ends the opening.
      const over = await page.waitForFunction(() => {
        const hold = window.drawn.openingHold();
        const shown = window.__shown;
        if (hold.held || shown.length === 0) return false;
        window.__afterHold ??= shown[shown.length - 1].frames;
        return shown[shown.length - 1].frames >= window.__afterHold + 2;
      }, null, { timeout: OPENED_HOLD_BY_MS, polling: 100 }).then(() => true, () => false);
      // The page whose hold ran out is watched until the file has been let through and a frame more is shown, so its frames without the land are seen.
      if (over) await page.waitForFunction((land) => {
        const part = window.drawn.info().world?.parts?.[land];
        const shown = window.__shown;
        if (!part || !(part.read === true || part.firstRead === true || Boolean(part.failed)) || shown.length === 0) return false;
        window.__afterFile ??= shown[shown.length - 1].frames;
        return shown[shown.length - 1].frames >= window.__afterFile + 1;
      }, LAND, { timeout: OPENED_HOLD_BY_MS, polling: 100 }).catch(() => undefined);
      await page.keyboard.press('Shift');
      keyed = true;
    }
    // Until the opening is over and the land stands whole with its chips whole on it: by the page's motion, not by the wall.
    const cameBy = await byMotion(page, (land) => { const info = window.drawn.info(); return (info.opening ?? null) === null && (info.world?.parts?.[land]?.share ?? (info.world?.parts?.[land]?.read === true ? 1 : 0)) >= 1; }, LAND, OPENED_MOST_BEATS);
    const came = cameBy.ok;
    const wholeBy = await byMotion(page, () => { const last = window.__shown[window.__shown.length - 1]; return Boolean(last) && last.onLand > 0 && last.opacity === 1; });
    const whole = wholeBy.ok;
    await page.waitForTimeout(OPENED_WATCH_MS);
    const { shown, hold, longest } = await page.evaluate(() => ({ shown: window.__shown, hold: window.drawn.openingHold ? window.drawn.openingHold() : null, longest: window.drawn.info().barSeconds }));
    await page.screenshot({ path: join(OUT, `${name}.png`), type: 'png' });
    // One row a frame drawn (the looks between two frames see the same picture): the frames a visitor saw.
    const frames = shown.filter((one, at) => one.seen && (at === 0 || one.frames !== shown[at - 1].frames || !shown[at - 1].seen));
    // The land's own count of its draws in the frame drawn last.
    const drew = (one) => one.draws !== null && one.draws > 0;
    // The blue open on a sea whose land's file has not come: what the hold is for.
    const bare = frames.filter((one) => one.open && one.inFrame && one.canDraw === false);
    // The blue open, the file in, and no land drawn yet: the land's own (its body is made a slice a frame).
    const making = frames.filter((one) => one.open && one.inFrame && one.canDraw === true && !drew(one));
    // A chip a visitor can see in a frame whose land is not whole: in the frame and not all there, or left out of it by the opening (the icon's blue).
    const chipped = frames.filter((one) => (one.inFrame ? (one.share ?? (one.canDraw ? 1 : 0)) < 1 : one.beats !== null) && one.chipsSeen > 0);
    const blue = frames.filter((one) => !one.open);
    const hidden = shown.filter((one) => !one.seen);
    const last = shown[shown.length - 1] ?? null;
    // THE PIN (fault 139): motion time from one look to the next, in seconds. No step is more than the cap; the one step back is the hold's, to the picture before.
    const steps = shown.slice(1).map((one, at) => ({ frames: one.frames, by: (one.bars - shown[at].bars) * one.barSeconds })).filter((one) => one.by !== 0);
    const most = steps.reduce((top, one) => Math.max(top, one.by), 0);
    const over = steps.filter((one) => one.by > CAP_SECONDS + 1e-6);
    const back = steps.filter((one) => one.by < 0);
    // The frames drawn while the opening ran, and the frames its beats ask under the cap.
    const openingFrames = new Set(shown.filter((one) => one.beats !== null).map((one) => one.frames)).size;
    const lengthBeats = shown.find((one) => one.lengthBeats !== null)?.lengthBeats ?? null;
    const asked = lengthBeats === null ? null : Math.floor((lengthBeats * (longest / 4)) / CAP_SECONDS + 1e-6);
    // The picture's world time against the wall: a frame is drawn in the tick after the look before it, so that look's time is the wall at its draw.
    const drawnAt = shown.map((one, at) => (at > 0 && one.frames !== shown[at - 1].frames ? { wall: shown[at - 1].at, world: one.world } : null)).filter(Boolean);
    const worldBehind = drawnAt.length > 1 ? Math.round((drawnAt[drawnAt.length - 1].wall - drawnAt[0].wall) - (drawnAt[drawnAt.length - 1].world - drawnAt[0].world)) : null;
    console.log(`     ${name}: motion time went on by ${Math.round(most * 1000)} ms at the most from one frame to the next over ${steps.length} steps (the cap is ${Math.round(CAP_SECONDS * 1000)} ms), ${back.length} back; the opening ran ${openingFrames} frames${keyed ? ', ended by a key' : ''}; the picture's world time is ${worldBehind} ms behind the wall at the last frame, counted from the second`);
    console.log(`     ${name}: held ${hold ? `${Math.round(hold.heldSeconds * 1000)} ms over ${hold.ticks} ticks for ${JSON.stringify(hold.lacking)}${hold.ranOut ? ', the longest hold ran out' : ''}, the page's clock ${Math.round(hold.behindSeconds * 1000)} ms behind the wall` : 'never (the page has no hold)'}`);
    console.log(`     ${name}: ${frames.length} frames shown: ${blue.length} of the blue alone, ${bare.length} with the blue open and the land's file not come, ${making.length} with the file in and no land drawn yet, ${chipped.length} with a chip seen and the land not whole; ${hidden.length} looks with the page not shown`);
    check(came, `${name}: the opening ended and the land stands whole (${came ? `yes, ${cameBy.frames} frames and ${cameBy.beats.toFixed(1)} beats of motion into the wait` : ranOut(cameBy, OPENED_MOST_BEATS)})`);
    check(whole, `${name}: when the land stands the chips come, and stand whole (${last ? `${last.onLand} at opacity ${last.opacity}` : 'none'})`);
    check(hold !== null, `${name}: the page says how its opening was held (\`window.drawn.openingHold()\`)`);
    check(chipped.length === 0, `${name}: no chip, dot or pointer is seen in a frame whose land is not whole or not there (${chipped.length} of ${frames.length} frames shown)`);
    // How the hold ended, in the page's own word (`endedBy` of src/app/hold.ts): on the land, at the longest hold, or ended at once by the page
    // itself (the picture before the frame lacked the land too). `!ranOut` alone was true of the last as of the first (the lead's order of Dec 7, 2026, 8:01 AM MT).
    if (lateMs > 0) check(hold !== null && (hold.endedBy === 'land' || hold.endedBy === 'limit'), `${name}: the hold ended on the land or at the longest hold, not at once by the page itself (it says: ${hold ? hold.endedBy ?? 'never held' : 'no hold'})`);
    if (hold !== null && hold.endedBy === 'land') {
      check(bare.length === 0, `${name}: no frame shown has the blue open on a sea whose land's file has not come (${bare.length} of ${frames.length} shown)`);
      check(hold.heldSeconds * 1000 >= lateMs * 0.8, `${name}: the opening held for the land's file (${Math.round(hold.heldSeconds * 1000)} ms held, the file let through ${lateMs} ms after the page was seen to hold)`);
    }
    if (hold !== null && hold.endedBy === 'limit') {
      // The longest hold is 4 beats, a bar of the live page (`info().barSeconds`): the page goes on without the land, with no chip until it comes.
      // A hold ends at a tick of the page, and a page that draws a frame takes no tick: it goes on at its first tick after the longest hold.
      const busiest = shown.reduce((most, one, at) => (at === 0 ? 0 : Math.max(most, one.at - shown[at - 1].at)), 0) / 1000;
      check(hold.heldSeconds >= longest && hold.heldSeconds <= longest + busiest + 0.5, `${name}: the page goes on without the land at its first tick after the longest hold (${hold.heldSeconds.toFixed(2)} s held, ${longest} s the longest, ${busiest.toFixed(2)} s the page's longest time between two ticks)`);
      // The frames shown between the hold's end and the file's coming are the ones that can show the sea without the land. A page whose frame
      // takes seconds may show none there (the file is in before its next frame is shown): nothing to show is not a failure (the lead's order of
      // Dec 7, 2026, 8:01 AM MT). A quick page must show some, as before; and on every page no such frame is shown before the hold's end.
      const between = frames.filter((one) => one.ended === true && one.canDraw === false);
      const openBetween = between.filter((one) => one.open && one.inFrame);
      // A quick page: the file came more than three of the page's longest times between two ticks after the hold's end, so it drew frames there.
      const gapMs = lateMs - hold.heldSeconds * 1000;
      const quick = gapMs > 3 * busiest * 1000;
      check(bare.length === openBetween.length && (!quick || bare.length > 0), `${name}: from then it shows the sea without the land until the land has come, and never before (${bare.length} frames with the blue open and no land, ${openBetween.length} of them after the hold's end; ${between.length} frames were shown between the hold's end and the file's coming, ${Math.round(gapMs)} ms apart${quick ? '' : ': a page this slow may have none to show'})`);
    }
    check(steps.length > 0 && over.length === 0, `${name}: no frame's motion time is more than the cap past the frame before (${over.length} of ${steps.length} steps over ${Math.round(CAP_SECONDS * 1000)} ms${over.length > 0 ? `: ${over.slice(0, 4).map((one) => `frame ${one.frames} by ${Math.round(one.by * 1000)} ms`).join(', ')}` : ''})`);
    check(back.length <= 1 && back.every((one) => -one.by <= CAP_SECONDS + 1e-6) && (back.length === 0 || (hold !== null && hold.heldSeconds > 0)), `${name}: motion time never goes back but by the hold's one step to the picture before (${back.length} back${back.length > 0 ? `, by ${Math.round(-back[0].by * 1000)} ms` : ''})`);
    if (!keyed) check(asked !== null && openingFrames >= asked - 1, `${name}: the opening ran whole under the cap (${openingFrames} frames drawn while it ran; ${lengthBeats} beats at ${Math.round(CAP_SECONDS * 1000)} ms a frame ask ${asked})`);
    if (lateMs > 0) check(heldSeenAt !== null && fileLetAt !== null && fileLetAt - heldSeenAt >= lateMs, `${name}: the land's file was let through ${fileLetAt !== null && heldSeenAt !== null ? fileLetAt - heldSeenAt : 'no'} ms after the page was seen to hold`);
    check(lateMs > longest * 1000 ? hold !== null && hold.ranOut : hold !== null && !hold.ranOut, `${name}: ${lateMs > longest * 1000 ? 'the hold ran out' : 'the hold ended on the land'}`);
    for (const problem of problems) check(false, `${name}: ${problem}`);
    record.opened = [...(record.opened ?? []), { name, lateMs, hold, shown: frames.length, blueAlone: blue.length, openWithoutFile: bare.length, fileInNoLand: making.length, notShown: hidden.length, chipNoLand: chipped.length, atEnd: last, frames, capSeconds: CAP_SECONDS, mostStepSeconds: most, steps: steps.length, stepsOver: over.length, stepsBack: back.length, openingFrames, openingFramesAsked: asked, keyed, worldBehindMs: worldBehind }];
    await context.close();
  };
  for (const lateMs of OPENED_LATE_MS) if (runs(`opened-map${lateMs > 0 ? `-land-${lateMs}-ms-late` : ''}`)) await openedAlone(lateMs);
});

{
  const held = ownHostHeld();
  record.askedOutside = held.asked;
  check(held.ok, held.text);
}
for (const name of ASKED) if (!opened.has(name)) check(false, `the case ${name} is named in CASES and the run never opened it`);
record.failures = failures;
// A part writes its own record beside the whole run's, which keeps its name.
writeFileSync(join(OUT, PART === null ? 'live-move.json' : `live-move.part-${PART}.json`), `${JSON.stringify(record, null, 2)}\n`);
if (failures.length > 0) {
  console.error(`live-move: ${failures.length} failed`);
  process.exit(1);
}
if (PART !== null) console.log(`live-move: part ${PART} held (${PARTS[PART].join(', ')}), ${Math.round((Date.now() - BEGAN_MS) / 1000)} s`);
else console.log(`live-move: ${record.moves.length} moves played live and ended on the pixels of the address alone`);
