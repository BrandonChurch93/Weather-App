// node --test tests/tools-fall-words.test.mjs
// The fall's two words past a move's end (tools/lib/fall-words.mjs; the lead's ruling of 7:55 PM MT, Dec 10, 2026,
// (e)): the settings are read from the source's own lines and a line that no longer reads is an error; the words said
// in a list of objects; the first instant neither is said; and tests/motion-held.mjs gives way for such moves only,
// its old line kept word for word for every other. No browser opens here.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { ROOT } from '../tools/lib/facts.mjs';
import { fallFreeAtBars, fallSettings, fallWordsSaid } from '../tools/lib/fall-words.mjs';

const FALL = fallSettings();

test('the settings are the source\'s own lines, read now', () => {
  assert.equal(FALL.words.length, 2);
  for (const word of FALL.words) assert.match(word, /^born(Stopped|Started)Beats$/);
  assert.notEqual(FALL.words[0], FALL.words[1]);
  // Each number is found in its own file as the file says it, not held here.
  assert.ok(readFileSync(join(ROOT, 'src/motion/settings.ts'), 'utf8').includes(`export const FALL_AFTER_BEATS = ${FALL.afterBeats};`));
  assert.ok(readFileSync(join(ROOT, 'src/core/settings.ts'), 'utf8').includes(`export const BEATS_PER_BAR = ${FALL.beatsPerBar};`));
  assert.ok(FALL.afterBeats > 0 && FALL.beatsPerBar > 0);
});

test('a line that no longer reads is an error that names the file and the setting, never a number of the tool\'s', () => {
  const root = mkdtempSync(join(tmpdir(), 'fall-words-'));
  try {
    for (const folder of ['src/scenes', 'src/motion', 'src/core']) mkdirSync(join(root, folder), { recursive: true });
    writeFileSync(join(root, 'src/scenes/settings.ts'), "export const BORN_STOPPED_VALUE = 'stoppedBeats';\nexport const BORN_STARTED_VALUE = 'startedBeats';\n");
    writeFileSync(join(root, 'src/motion/settings.ts'), 'export const FALL_AFTER_BEATS = 2.5;\n');
    writeFileSync(join(root, 'src/core/settings.ts'), 'export const BEATS_PER_BAR = 3;\n');
    assert.deepEqual(fallSettings(root), { words: ['stoppedBeats', 'startedBeats'], afterBeats: 2.5, beatsPerBar: 3 });
    writeFileSync(join(root, 'src/motion/settings.ts'), 'export const FALL_AFTER_BEATS = LONGEST_FALL_BEATS;\n');
    assert.throws(() => fallSettings(root), /^Error: src\/motion\/settings\.ts: FALL_AFTER_BEATS is not read there any more/);
    writeFileSync(join(root, 'src/motion/settings.ts'), 'export const FALL_AFTER_BEATS = 4;\n');
    writeFileSync(join(root, 'src/scenes/settings.ts'), "export const BORN_STOPPED_VALUE = 'stoppedBeats';\n");
    assert.throws(() => fallSettings(root), /^Error: src\/scenes\/settings\.ts: BORN_STARTED_VALUE is not read there any more/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('the words said in a frame\'s objects: each object and word that holds a number, zero too', () => {
  const [stopped, started] = FALL.words;
  const objects = [
    { id: 'world.sky', values: { phase: 0 } },
    { id: 'world.rain', values: { born: 0, [stopped]: 0 } },
    { id: 'world.snow', values: { born: 1, [started]: 2 } },
    { id: 'now.plate.0', values: {} },
    { id: 'odd', values: { [started]: null, [stopped]: '2' } },
    { id: 'bare' },
  ];
  assert.deepEqual(fallWordsSaid(objects, FALL.words), [`world.rain.${stopped} = 0`, `world.snow.${started} = 2`]);
  assert.deepEqual(fallWordsSaid(objects.slice(3), FALL.words), []);
  assert.deepEqual(fallWordsSaid(null, FALL.words), []);
  assert.deepEqual(fallWordsSaid(undefined, FALL.words), []);
});

test('the first instant neither word is said is the end plus FALL_AFTER_BEATS, in bars', () => {
  assert.equal(fallFreeAtBars(4, { afterBeats: 4, beatsPerBar: 4 }), 5);
  assert.equal(fallFreeAtBars(3.5, { afterBeats: 2, beatsPerBar: 4 }), 4);
  assert.equal(fallFreeAtBars(4, FALL), 4 + FALL.afterBeats / FALL.beatsPerBar);
});

test('motion-held gives way for a move whose end frame still says a word, and for no other', () => {
  const file = readFileSync(join(ROOT, 'tests', 'motion-held.mjs'), 'utf8');
  // The old line, word for word, once, and under the one condition that no word is said.
  const old = 'check(arrived.hash === frames[frames.length - 1].hash, `${label}: the end is the arrived address drawn alone at ${endAt} bars, pixel for pixel`);';
  assert.equal(file.split(old).length - 1, 1);
  assert.ok(file.includes(`      if (said.length === 0) {\n        ${old}\n      } else {`));
  assert.ok(file.includes('const said = fallWordsSaid(frames[frames.length - 1].handed, FALL.words);'));
  // Past the end: neither word is said there, and the picture is the arrived address alone at that same instant.
  assert.ok(file.includes('const freeAt = fallFreeAtBars(endAt, FALL);'));
  assert.ok(file.includes('check(still.length === 0 && free.motionTime === freeAt && free.calls > 0,'));
  assert.ok(file.includes('check(arrivedFree.hash === free.hash,'));
  // The numbers come from the source, and the file types none of them.
  assert.ok(file.includes('const FALL = fallSettings();'));
  assert.ok(!/FALL_AFTER_BEATS\s*=\s*\d/.test(file));
  // The count of the moves that gave way is printed beside the file's own last line.
  assert.ok(file.includes('console.log(`motion held: "pixel for pixel" was asked ${FALL.afterBeats} beats past the end for ${gaveWay.length} of ${record.length} moves'));
});
