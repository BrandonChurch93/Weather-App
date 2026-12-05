// The live path of a move, in a browser (MOTION 9, law M11), on the built app:
//   node tests/live-move.mjs            (uses dist/; add --build to build first)
// A tap on the tab pill and a link to another screen each start a move at the
// frame they land on; the move is named, its share runs from the start to the
// end, the interface is told the same move (`data-move`), and when it has ended
// the picture is the arrived address alone: the same pixels a capture page draws
// for that address at the same world time and motion time.
// A record goes to out/work/live-move/live-move.json with a still of each arrival.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { withApp } from '../tools/lib/browser.mjs';
import { ROOT } from '../tools/lib/facts.mjs';

if (process.argv.includes('--build')) {
  const build = spawnSync(process.execPath, ['tools/build.mjs'], { cwd: ROOT, stdio: 'inherit' });
  if (build.status !== 0) process.exit(build.status ?? 1);
}

const OUT = join(ROOT, 'out', 'work', 'live-move');
mkdirSync(OUT, { recursive: true });
const W = 1408;
const H = 792;
const failures = [];
const record = { moves: [] };
const check = (ok, text) => {
  if (!ok) failures.push(text);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`);
};

await withApp(async ({ browser, origin }) => {
  const open = async (url) => {
    const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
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

  const live = await open('/index.html#/');
  const capture = await open(`/index.html?mode=capture&size=${W}x${H}#/`);
  // Every frame the live page draws is written down: the runtime's move and the interface's.
  await live.page.evaluate(() => {
    window.__frames = [];
    const step = () => {
      const info = window.drawn.info();
      const face = document.querySelector('[data-interface]');
      window.__frames.push({ move: info.move, bars: info.motionTime, route: face?.dataset.route ?? null, told: face?.dataset.move ?? null, toldShare: face?.dataset.moveShare ?? null });
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  await live.page.waitForFunction(() => window.__frames.length > 3);

  const play = async (name, start, route) => {
    const before = await live.page.evaluate(() => window.__frames.length);
    await start();
    // The move has been seen, and has ended.
    await live.page.waitForFunction((from) => {
      const seen = window.__frames.slice(from);
      return seen.some((frame) => frame.move !== null) && seen[seen.length - 1].move === null;
    }, before, { timeout: 120000 }).catch(() => undefined);
    const frames = await live.page.evaluate((from) => window.__frames.slice(from), before);
    const moving = frames.filter((frame) => frame.move !== null);
    const shares = moving.map((frame) => frame.move.share);
    const rising = shares.every((share, i) => i === 0 || share >= shares[i - 1]);
    check(moving.length > 0, `${name}: a move plays (${moving.length} frames in it${moving[0] ? `, "${moving[0].move.name}"` : ''})`);
    check(rising, `${name}: its share only rises (${shares.length ? `${shares[0].toFixed(3)} to ${shares[shares.length - 1].toFixed(3)}` : 'no frames'})`);
    check(frames.length > 0 && frames[frames.length - 1].move === null, `${name}: the move ends`);
    check(moving.some((frame) => frame.told === frame.move.name), `${name}: the interface is told the same move while it runs`);
    // The interface is drawn after the picture, so it hears of the end a frame later.
    const quiet = await live.page.waitForFunction(() => document.querySelector('[data-interface]')?.dataset.move === undefined, null, { timeout: 5000 }).then(() => true, () => false);
    check(quiet, `${name}: the interface is told no move once it has ended`);
    check(frames.length > 0 && frames[frames.length - 1].route === route, `${name}: the interface stands on ${route}`);

    // The picture after the move: one frame, its times and its pixels read together.
    const arrived = await live.page.evaluate(async () => {
      for (let tries = 0; tries < 20; tries += 1) {
        const info = window.drawn.info();
        const hash = await window.drawn.pixelHash();
        const after = window.drawn.info();
        if (after.framesDrawn === info.framesDrawn && info.move === null) return { info, hash };
      }
      return null;
    });
    check(arrived !== null, `${name}: one arrived frame was read whole`);
    if (arrived === null) return;
    await live.page.screenshot({ path: join(OUT, `${name}-arrived.png`), type: 'png' });
    // The same address alone, in capture, at the same two times.
    const alone = await capture.page.evaluate(async ([address, world, bars]) => {
      await window.drawn.setAddress(address, world, bars);
      return { hash: await window.drawn.pixelHash(), info: window.drawn.info() };
    }, [`${arrived.info.address}${arrived.info.address.includes('?') ? '&' : '?'}size=${W}x${H}`, arrived.info.worldTime, arrived.info.motionTime]);
    await capture.page.screenshot({ path: join(OUT, `${name}-alone.png`), type: 'png' });
    check(alone.hash === arrived.hash, `${name}: after the move the pixels are the address alone (${arrived.hash.slice(0, 12)} live, ${alone.hash.slice(0, 12)} alone)`);
    record.moves.push({ name, move: moving[0]?.move.name ?? null, framesInMove: moving.length, firstShare: shares[0] ?? null, lastShare: shares[shares.length - 1] ?? null, address: arrived.info.address, bars: arrived.info.motionTime, live: arrived.hash, alone: alone.hash, liveTier: arrived.info.format?.tier ?? null, aloneTier: alone.info.format?.tier ?? null });
  };

  // The tap is made without a pointer in the frame: a mouse over the frame moves the camera (the pointer's answer,
  // MOTION 12.10, `view.point`), and then the live picture is rightly not the address alone.
  await play('tap-map', () => live.page.getByRole('button', { name: 'Map', exact: true }).first().evaluate((button) => button.click()), 'map');
  await play('link-tonight', () => live.page.evaluate(() => {
    window.location.hash = '#/tonight';
  }), 'tonight');
  for (const problem of [...live.problems, ...capture.problems]) check(false, problem);
  await live.context.close();
  await capture.context.close();
});

record.failures = failures;
writeFileSync(join(OUT, 'live-move.json'), `${JSON.stringify(record, null, 2)}\n`);
if (failures.length > 0) {
  console.error(`live-move: ${failures.length} failed`);
  process.exit(1);
}
console.log(`live-move: ${record.moves.length} moves played live and ended on the pixels of the address alone`);
