// The judging tools (npm run unit, sheet, pack, crops, compare): the rows they
// read, the frames a motion sheet takes, and that a sheet, a crop and a
// comparison made twice from the same pictures are the same bytes. No browser
// is opened here: the pictures are made in the test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ROOT, readJson, sha256 } from '../tools/lib/facts.mjs';
import { readRows, sheetFramesOf } from '../tools/lib/judged.mjs';

const config = readJson('config/showcase.json');
const temp = mkdtempSync(join(tmpdir(), 'judged-'));
const rowsOf = (change) => {
  const rows = { unit: 'rainbow', fps: config.film.fps, stills: [
    { id: 'desktop', size: 'desktop', frame: 10, key: 'desktop-01', compare: 'camera' },
    { id: 'ipad', size: 'ipad', frame: 10, key: 'ipad-01', compare: 'camera' },
    { id: 'iphone', size: 'iphone', frame: 10, key: 'iphone-01', compare: 'camera' },
    { id: 'closeup', size: 'desktop', frame: 10, key: 'showcase-rainbow', compare: 'look' },
  ], clip: { size: 'desktop', frames: 660, parts: [{ name: 'bow.shoot', firstFrame: 0, frames: 180 }, { name: 'loop', firstFrame: 180, frames: 480 }] } };
  change?.(rows);
  const file = join(temp, `rows-${sha256(JSON.stringify(rows)).slice(0, 8)}.json`);
  writeFileSync(file, JSON.stringify(rows));
  return file;
};

test('judged rows: a whole set is read and its absent fields are filled', () => {
  const rows = readRows('rainbow', rowsOf(), config);
  assert.equal(rows.stills.length, 4);
  assert.equal(rows.stills[0].scale, config.sizes.desktop.pixelRatio);
  assert.equal(rows.stills[3].compare, 'look');
  assert.equal(rows.clip.firstFrame, 0);
  assert.equal(rows.provisional, false);
});

test('judged rows: the rows committed for a unit are read', () => {
  for (const name of readdirSync(join(ROOT, 'tools', 'judged')).filter((file) => file.endsWith('.json'))) {
    assert.doesNotThrow(() => readRows(name.replace(/\.json$/, ''), null, config), name);
  }
});

test('judged rows: a wrong row stops the tool', () => {
  assert.throws(() => readRows('rainbow', rowsOf((rows) => { rows.fps = 30; }), config), /film\.fps/);
  assert.throws(() => readRows('rainbow', rowsOf((rows) => { rows.stills.pop(); }), config), /stills are owed/);
  assert.throws(() => readRows('rainbow', rowsOf((rows) => { rows.stills[0].frame = null; }), config), /whole number/);
  assert.throws(() => readRows('rainbow', rowsOf((rows) => { rows.stills[1].key = 'no-such-key'; }), config), /approved key/);
  assert.throws(() => readRows('rainbow', rowsOf((rows) => { rows.stills[2].query = 'mode=live'; }), config), /mode or size/);
  assert.throws(() => readRows('rainbow', rowsOf((rows) => { rows.clip.parts[1].firstFrame = 181; }), config), /no gap/);
  assert.throws(() => readRows('rainbow', rowsOf((rows) => { rows.clip.frames = 661; }), config), /parts hold/);
  assert.throws(() => readRows('rainbow', rowsOf((rows) => { rows.stills[0].scale = 3; }), config), /scale/);
  assert.throws(() => readRows('no-such-unit', rowsOf(), config), /No unit named/);
});

test('motion sheet: the frames are evenly spaced in each part and hold its first and last frame', () => {
  const rows = readRows('rainbow', rowsOf(), config);
  const frames = sheetFramesOf(rows.clip);
  for (const part of rows.clip.parts) {
    assert.ok(frames.includes(part.firstFrame) && frames.includes(part.firstFrame + part.frames - 1), part.name);
  }
  assert.equal(frames.length, 16);
  const loop = frames.filter((frame) => frame >= 180);
  const steps = loop.slice(1).map((frame, at) => frame - loop[at]);
  assert.ok(Math.max(...steps) - Math.min(...steps) <= 1, `steps ${steps}`);
});

// Pictures made here: nine pairs, each a flat colour with one bright box, so a crop and a difference are known.
const python = (...args) => execFileSync('python3', args, { cwd: ROOT, encoding: 'utf8' });
const pictures = join(temp, 'pictures');
mkdirSync(pictures);
python('-c', `
import sys
from PIL import Image, ImageDraw
for n in range(9):
    for who, shade in (('ours', 40), ('approved', 90)):
        im = Image.new('RGB', (320, 180), (shade, 20 * n, 120))
        ImageDraw.Draw(im).rectangle([160, 90, 319, 179], fill=(250, 250, 250))
        im.save(sys.argv[1] + f'/{who}-{n}.png')
`, pictures);
const pairs = Array.from({ length: 9 }, (_, n) => ['--pair', join(pictures, `ours-${n}.png`), join(pictures, `approved-${n}.png`)]).flat();
const bytesOf = (folder, ends) => readdirSync(folder).filter((file) => file.endsWith(ends)).sort().map((file) => sha256(readFileSync(join(folder, file))));

test('sheet: nine pairs make two sheets of at most eight, none over the size a reviewer reads, the same bytes twice', () => {
  const run = () => python('tools/sheet.py', 'pairs', ...pairs, '--name', 'test-tools-judged');
  const lines = run().trim().split('\n');
  assert.equal(lines.length, 2);
  for (const line of lines) {
    const [, width, height] = /(\d+)x(\d+)/.exec(line);
    assert.ok(Number(width) <= 1568 && Number(height) <= 1568, line);
  }
  const folder = join(ROOT, 'out', 'work', 'sheets');
  const record = JSON.parse(readFileSync(join(folder, 'test-tools-judged-01.json'), 'utf8'));
  assert.equal(record.pairs.length, 8);
  const first = [...bytesOf(folder, '.jpg'), ...bytesOf(folder, '.json')];
  run();
  assert.deepEqual([...bytesOf(folder, '.jpg'), ...bytesOf(folder, '.json')], first);
  for (const file of readdirSync(folder).filter((name) => name.startsWith('test-tools-judged'))) rmSync(join(folder, file));
});

test('crops: the same share of the frame is cut at full size from both pictures', () => {
  python('tools/crops.py', '--still', join(pictures, 'ours-1.png'), '--approved', join(pictures, 'approved-1.png'), '--region', 'box=0.5,0.5,1,1', '--name', 'test-tools-judged');
  const folder = join(ROOT, 'out', 'work', 'crops', 'test-tools-judged');
  const record = JSON.parse(readFileSync(join(folder, 'crops.json'), 'utf8'));
  assert.deepEqual(record.crops.map((crop) => [crop.of, crop.size, crop.boxPx]), [['ours', [160, 90], [160, 90, 320, 180]], ['approved', [160, 90], [160, 90, 320, 180]]]);
  // The bright box is in both pictures at that place, so the two crops are one picture.
  assert.equal(sha256(readFileSync(join(folder, 'box-ours.png'))), sha256(readFileSync(join(folder, 'box-approved.png'))));
  rmSync(folder, { recursive: true });
});

test('compare: a picture beside itself measures nothing, beside another it measures the known cells, the same bytes twice', () => {
  const folder = join(ROOT, 'out', 'work', 'compare');
  python('tools/compare.py', '--still', join(pictures, 'ours-2.png'), '--approved', join(pictures, 'ours-2.png'), '--name', 'test-tools-judged-same', '--grid', '2x2');
  assert.equal(JSON.parse(readFileSync(join(folder, 'test-tools-judged-same.json'), 'utf8')).worstCellDE, 0);
  const run = () => python('tools/compare.py', '--still', join(pictures, 'ours-2.png'), '--approved', join(pictures, 'approved-2.png'), '--name', 'test-tools-judged', '--grid', '2x2');
  run();
  const record = JSON.parse(readFileSync(join(folder, 'test-tools-judged.json'), 'utf8'));
  // The lower right cell is the bright box in both; the other three differ, and ours is the darker.
  assert.equal(record.cellList[3].dE, 0);
  assert.ok(record.cellList[0].dE > 5 && record.cellList[0].dL < 0);
  const first = sha256(readFileSync(join(folder, 'test-tools-judged.jpg'))) + sha256(readFileSync(join(folder, 'test-tools-judged.json')));
  run();
  assert.equal(sha256(readFileSync(join(folder, 'test-tools-judged.jpg'))) + sha256(readFileSync(join(folder, 'test-tools-judged.json'))), first);
  for (const file of readdirSync(folder).filter((name) => name.startsWith('test-tools-judged'))) rmSync(join(folder, file));
});

test('judged rows: a "before" step may set a cue, and a call the page does not have is refused', () => {
  const cue = { call: 'setCues', args: [[{ name: 'bow.shoot', atBars: 0, lengthBeats: null, instant: 'launch', on: 'rainbow' }]] };
  const rows = readRows('rainbow', rowsOf((all) => {
    all.clip.before = [cue];
    for (const still of all.stills) still.before = [cue];
  }), config);
  assert.deepEqual(rows.clip.before, [cue]);
  assert.deepEqual(rows.stills[3].before, [cue]);
  assert.throws(() => readRows('rainbow', rowsOf((all) => {
    all.clip.before = [{ call: 'evaluate', args: [] }];
  }), config), /before/);
});

test('judged rows: read from the config once the unit\'s stills there have frames, else from tools/judged', () => {
  const before = readRows('rainbow', null, config);
  assert.equal(before.from, 'tools/judged');
  assert.equal(before.file, 'tools/judged/rainbow.json');
  const written = structuredClone(config);
  const unit = written.units.find((entry) => entry.id === 'rainbow');
  unit.stills = unit.stills.map((still, at) => ({ ...still, id: ['desktop', 'ipad', 'iphone', 'closeup'][at], size: ['desktop', 'ipad', 'iphone', 'desktop'][at], frame: 240 }));
  unit.clip = { ...unit.clip, size: 'desktop', frames: 600 };
  const rows = readRows('rainbow', null, written);
  assert.equal(rows.from, 'config');
  assert.equal(rows.file, 'config/showcase.json, units[rainbow]');
  assert.equal(rows.provisional, false);
  assert.equal(rows.clip.frames, 600);
  assert.equal(rows.stills[0].shows, unit.stills[0].shows);
  // A file given by --rows is read whatever the config holds.
  assert.equal(readRows('rainbow', 'tools/judged/rainbow.json', written).from, 'the file given by --rows');
});
