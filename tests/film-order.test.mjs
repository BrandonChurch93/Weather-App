// The order pin of the film tool, run for real (the lead's order of Dec 7, 2026, after Preview 05: nine shots' frames
// were not the frames a fresh page draws, and the run ended with exit 0). A small partial recording of two shots
// (the street alone, and one that shows the app; stand-in drawer, every 100th frame) must pin both and end clean; the
// same run again over a recorded frame that is not the fresh page's must stop with exit 1 and name the shot, the
// frame and both hashes, in the log and in the pin's record.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { ROOT } from '../tools/lib/facts.mjs';

const WORDS = ['--preview', '96', '--what', 'Order Pin Test', '--shots', '1,5', '--every', '100', '--standins'];
// The tool's own lines of a run, without the browser's (`[pid=...]`): a red run then shows its STOPPED line, not the browser's bus lines.
const own = (text) => String(text ?? '').split('\n').filter((line) => !/^\[pid=\d+\]/.test(line)).join('\n');
const tool = (...more) => spawnSync(process.execPath, ['tools/film.mjs', ...WORDS, ...more], { cwd: ROOT, encoding: 'utf8', timeout: 600000, maxBuffer: 1 << 26 });
const sha = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
const PREVIEWS = join(ROOT, 'out', 'work', 'previews');
const mine = () => (existsSync(PREVIEWS) ? readdirSync(PREVIEWS).filter((name) => name.includes(' - Preview 96 - Order Pin Test')) : []);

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

test('the order pin passes a run whose frames are the fresh page\'s, and stops one whose frame is not', { timeout: 900000 }, () => {
  takeTurn();
  const status = tool('--status');
  assert.equal(status.status, 0, status.stderr);
  const frames = join(ROOT, /recorded under (\S+)/.exec(status.stdout)[1]);
  assert.match(frames, /preview-96-every-100$/);
  try {
    const first = tool('--fresh', '--foreground');
    assert.equal(first.status, 0, `the first run ends clean:\n${own(first.stdout).slice(-3000)}\n${own(first.stderr).slice(-2000)}`);
    const said = first.stdout;
    // The cue check is over, on its own page, before the first shot is recorded.
    assert.ok(said.indexOf('cues: ') > -1 && said.indexOf('cues: ') < said.indexOf('shot 1 '), 'the cue check is said before shot 1');
    const pinFile = join(PREVIEWS, mine().find((name) => name.endsWith(' - order pin.json')));
    const pins = JSON.parse(readFileSync(pinFile, 'utf8'));
    assert.deepEqual(pins.pins.map((pin) => pin.shot), [1, 5]);
    assert.equal(pins.stoppedOn, null);
    for (const pin of pins.pins) {
      assert.equal(pin.same, true, `shot ${pin.shot}, frame ${pin.frame}`);
      assert.equal(pin.recorded, sha(join(ROOT, pin.recordedFile)));
      assert.equal(pin.fresh, sha(join(ROOT, pin.freshFile)));
      assert.equal(pin.recorded, pin.fresh);
      assert.ok(said.includes(`order pin: shot ${pin.shot}, frame ${pin.frame}: byte for byte the frame a fresh page draws`), `the log names shot ${pin.shot}'s pin`);
    }
    // Shot 1 is the street alone; shot 5 shows the app, and its pin is on a frame that does.
    assert.equal(pins.pins[0].showsTheApp, false);
    assert.equal(pins.pins[1].showsTheApp, true);
    // The run's own record keeps the pins.
    const record = JSON.parse(readFileSync(join(PREVIEWS, mine().find((name) => name.endsWith('.json') && !name.endsWith(' - order pin.json'))), 'utf8'));
    assert.deepEqual(record.orderPin.pins.map((pin) => [pin.shot, pin.frame, pin.recorded]), pins.pins.map((pin) => [pin.shot, pin.frame, pin.recorded]));
    assert.deepEqual(record.pageErrors, []);
    const film = join(PREVIEWS, mine().find((name) => name.endsWith('.mp4')));
    const madeAt = statSync(film).mtimeMs;

    // A recorded frame that is not the fresh page's: another frame of the same shot stands in its place.
    const pinned = pins.pins[1];
    const other = readdirSync(join(frames, 'shot-05')).filter((name) => name.endsWith('.jpg')).map((name) => join(frames, 'shot-05', name)).find((file) => sha(file) !== pinned.recorded);
    assert.ok(other, 'shot 5 has a second frame that is another picture');
    copyFileSync(other, join(ROOT, pinned.recordedFile));
    const second = tool('--foreground');
    assert.equal(second.status, 1, `the second run stops red:\n${own(second.stdout).slice(-3000)}`);
    const wrong = sha(other);
    assert.ok(second.stdout.includes(`STOPPED: ORDER PIN: shot 5 (${pinned.starts_on}), frame ${pinned.frame}: the recorded frame is ${wrong} and the same frame drawn on a fresh page is ${pinned.fresh}.`), own(second.stdout).slice(-2000));
    const stopped = JSON.parse(readFileSync(pinFile, 'utf8'));
    assert.deepEqual(stopped.stoppedOn, { shot: 5, frame: pinned.frame, recorded: wrong, fresh: pinned.fresh });
    // Shot 1 was pinned again and passed; nothing was made after the stop.
    assert.deepEqual(stopped.pins.map((pin) => [pin.shot, pin.same]), [[1, true], [5, false]]);
    assert.equal(statSync(film).mtimeMs, madeAt, 'no film is made after the stop');
  } finally {
    rmSync(frames, { recursive: true, force: true });
    for (const name of mine()) rmSync(join(PREVIEWS, name), { recursive: true, force: true });
    giveTurn();
  }
});
