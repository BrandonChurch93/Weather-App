// Q26 (Dec 5, 2026): on the film page the Map's stamp read the same hour at every step of the shot, because the
// film asked for the move into the Map on every later frame and `setMove` puts the interface on the address the move
// arrived at. Once a move is over the film gives the instant's address by `setAddress` alone. Read here on the film
// page itself (stand-in drawer: the interface is the app's own), at three frames of the map shot that stand on
// three steps of its hours.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { test } from 'node:test';
import { launch } from '../tools/lib/browser.mjs';
import { ROOT } from '../tools/lib/facts.mjs';

const FILM_BUILD = join(ROOT, 'out', 'work', 'film-build');
// Dec 11, 2026: a step of the Map's hours is a move (the table's hour-to-hour, one beat), and the film hands one for
// every step (src/film/moves.ts, `stepMoveSince`). The interface stands on the step asked from the move's first frame
// (MEASURED by the land's seat on its head 478b3201). The three frames stand late in their steps' beats (steps 1, 4
// and 6), and a move is held on them: what is pinned is the stamp, not the absence of a move.
const FRAMES = [3115, 3215, 3285];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.bin': 'application/octet-stream' };

// The film's tests that build the film's page write one folder (out/work/film-build), and each opens a browser. Node
// runs the test files side by side, so they take turns: the turn is a folder, made whole or not at all, with the
// holder's process number in it. A turn left by a run that died (no such process) is taken over.
const TURN = join(ROOT, 'out', 'work', 'film-tests.turn');
function takeTurn() {
  mkdirSync(join(ROOT, 'out', 'work'), { recursive: true });
  for (;;) {
    try {
      mkdirSync(TURN);
      writeFileSync(join(TURN, 'pid'), String(process.pid));
      return;
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
    }
    let held = true;
    try {
      const holder = Number(readFileSync(join(TURN, 'pid'), 'utf8'));
      try { process.kill(holder, 0); } catch (error) { held = error.code !== 'ESRCH'; }
    } catch {
      // No number in it yet (the holder is writing it), or the turn was just given back: look again.
      try { held = Date.now() - statSync(TURN).mtimeMs < 10000; } catch { continue; }
    }
    if (held) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500);
    else {
      // One taker only: the dead turn is moved aside in one step, and the one whose move went through removes it.
      const aside = `${TURN}.${process.pid}`;
      try { renameSync(TURN, aside); rmSync(aside, { recursive: true, force: true }); } catch { /* another took it over */ }
    }
  }
}
const giveTurn = () => rmSync(TURN, { recursive: true, force: true });

test('the map shot reads its own hour at each step: three frames, three stamps', { timeout: 600000 }, async () => {
  takeTurn();
  try {
    execFileSync('node', ['tools/film.mjs', '--build-only', '--standins'], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });
    await mapSteps();
  } finally {
    giveTurn();
  }
});

async function mapSteps() {
  const server = createServer((request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname));
    let file = join(FILM_BUILD, path);
    if (path.startsWith('/data/recorded/')) {
      file = join(ROOT, path);
      if (!existsSync(file) || statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    } else if (!file.startsWith(FILM_BUILD) || !existsSync(file) || statSync(file).isDirectory()) file = join(FILM_BUILD, 'film.html');
    response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    createReadStream(file).pipe(response);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { browser } = await launch();
  try {
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 0.5 });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    await page.goto(`http://127.0.0.1:${server.address().port}/film.html?mode=capture&size=desktop`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.drawn && typeof window.drawn.film === 'function'), null, { timeout: 180000 });
    await page.evaluate(() => window.drawn.ready);
    const read = async (frame) => page.evaluate(async (n) => {
      await window.drawn.frame(n);
      const app = document.getElementById('film-app');
      const texts = [...app.querySelectorAll('*')].filter((one) => one.children.length === 0 && one.textContent.trim() !== '').map((one) => one.textContent.trim());
      return { stamp: texts.find((text) => /^(FORECAST|NOW|RADAR)\b/.test(text)) ?? null, texts, move: window.drawn.info().move, address: window.drawn.filmState(n).address };
    }, frame);
    // In the shot's own order, then again in another order: a frame's stamp is a function of its number.
    const inOrder = [];
    for (const frame of FRAMES) inOrder.push(await read(frame));
    const again = [];
    for (const frame of [FRAMES[2], FRAMES[0], FRAMES[1]]) again.push(await read(frame));
    assert.deepEqual(errors, [], 'the page threw nothing');
    const steps = inOrder.map((one) => new URL(one.address, 'http://x').searchParams.get('step'));
    assert.equal(new Set(steps).size, 3, `the three frames stand on three steps of the hours: ${steps.join(', ')}`);
    for (const one of inOrder) {
      assert.ok(one.stamp, `the Map's stamp is on the page at ${one.address}`);
    }
    const stamps = inOrder.map((one) => one.stamp);
    assert.equal(new Set(stamps).size, 3, `three different hours on the stamp: ${stamps.join(' | ')}`);
    assert.deepEqual([again[1].stamp, again[2].stamp, again[0].stamp], stamps, 'the same stamps in another order');
    // The chips ride the step too: where a chip carries a number, the chips of two steps are not all the same.
    const chips = inOrder.map((one) => one.texts.filter((text) => /\d/.test(text) && !/\b(AM|PM)\b/.test(text) && !/^[A-Z][a-z]+day,/.test(text)));
    if (chips.some((list) => list.length > 0)) assert.equal(new Set(chips.map((list) => list.join('|'))).size > 1, true, `the chips change with the step: ${chips.map((list) => list.join(' ')).join(' | ')}`);
  } finally {
    await browser.close();
    server.close();
  }
}
