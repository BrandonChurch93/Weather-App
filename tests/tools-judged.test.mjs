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
import { configHasRows, readRows, sheetFramesOf } from '../tools/lib/judged.mjs';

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

test('judged rows: every unit of the config is read from the config, and no file in tools/judged stands beside it', () => {
  for (const unit of config.units) assert.equal(readRows(unit.id, null, config).from, 'config', unit.id);
  // The config is the one table (kit/07-QUALITY-BAR.md, Judged stills and frames): a unit it covers has no file here.
  const beside = readdirSync(join(ROOT, 'tools', 'judged')).filter((file) => file.endsWith('.json') && configHasRows(config.units.find((entry) => entry.id === file.replace(/\.json$/, ''))));
  assert.deepEqual(beside, []);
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

test('crops: a region against the whole is ours magnified by a whole number beside the approved picture whole; a region without the word is as it was, to the byte', () => {
  const folder = join(ROOT, 'out', 'work', 'crops', 'test-tools-judged-against');
  const read = () => JSON.parse(readFileSync(join(folder, 'crops.json'), 'utf8')).crops;
  // Without the word: the test above's region, and the same two files a second region's presence does not change.
  python('tools/crops.py', '--still', join(pictures, 'ours-1.png'), '--approved', join(pictures, 'approved-1.png'), '--region', 'box=0.5,0.5,1,1', '--name', 'test-tools-judged-against');
  const plain = read();
  const plainBytes = ['box-ours.png', 'box-approved.png'].map((name) => sha256(readFileSync(join(folder, name))));
  assert.deepEqual(plain.map((crop) => Object.keys(crop)), [['region', 'of', 'share', 'boxPx', 'size', 'file'], ['region', 'of', 'share', 'boxPx', 'size', 'file']]);
  // With the word on a second region, an eighth of the frame each way (40 by 22 px of 320 by 180): 8 times is the largest whole number that keeps it inside 320 by 180.
  python('tools/crops.py', '--still', join(pictures, 'ours-1.png'), '--approved', join(pictures, 'approved-1.png'), '--region', 'box=0.5,0.5,1,1', '--region', 'cell=0.5,0.5,0.625,0.625,whole', '--name', 'test-tools-judged-against');
  const both = read();
  assert.deepEqual(both.filter((crop) => crop.region === 'box'), plain);
  assert.deepEqual(['box-ours.png', 'box-approved.png'].map((name) => sha256(readFileSync(join(folder, name)))), plainBytes);
  const cell = Object.fromEntries(both.filter((crop) => crop.region === 'cell').map((crop) => [crop.of, crop]));
  assert.deepEqual([cell.ours.boxPx, cell.ours.size, cell.ours.magnified, cell.ours.against], [[160, 90, 200, 112], [320, 176], 8, 'whole']);
  assert.deepEqual([cell.approved.boxPx, cell.approved.size, cell.approved.whole, cell.approved.against], [[0, 0, 320, 180], [320, 180], true, 'whole']);
  // The pixels are kept: every 8 by 8 block of ours is one colour, and it is the crop's own pixel.
  const blocks = python('-c', `
import sys
from PIL import Image
big = Image.open(sys.argv[1]).convert('RGB'); src = Image.open(sys.argv[2]).convert('RGB').crop((160, 90, 200, 112))
print(all(big.getpixel((x, y)) == src.getpixel((x // 8, y // 8)) for x in range(big.size[0]) for y in range(big.size[1])))`, join(folder, 'cell-ours.png'), join(pictures, 'ours-1.png'));
  assert.equal(String(blocks).trim().split('\n').pop(), 'True');
  // The rows take the word and nothing else in its place, and only on a still with an approved picture.
  const withRegion = (region, compare = 'camera') => rowsOf((rows) => { rows.stills[0].regions = [region]; if (compare === 'none') { rows.stills[0].compare = 'none'; delete rows.stills[0].key; } });
  assert.equal(readRows('rainbow', withRegion({ name: 'cell', box: [0, 0, 0.5, 0.5], against: 'whole' }), config).stills[0].regions[0].against, 'whole');
  assert.throws(() => readRows('rainbow', withRegion({ name: 'cell', box: [0, 0, 0.5, 0.5], against: 'half' }), config), /against/);
  assert.throws(() => readRows('rainbow', withRegion({ name: 'cell', box: [0, 0, 0.5, 0.5], against: 'whole' }, 'none'), config), /against/);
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
  // The judged list is written (Dec 5, 2026): the committed config holds the rows, so the frames are taken out here to read the older place.
  const unwritten = structuredClone(config);
  for (const still of unwritten.units.find((entry) => entry.id === 'rainbow').stills) still.frame = null;
  // With no frames in the config the older place is looked in; no file is there now, and the tool says so.
  assert.throws(() => readRows('rainbow', null, unwritten), /not in config\/showcase\.json .* not at tools\/judged\/rainbow\.json/);
  assert.equal(readRows('rainbow', null, config).from, 'config');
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
  // The film's page, named on the unit in the config or on each of its rows.
  for (const where of ['unit', 'rows']) {
    const film = structuredClone(config);
    const desk = film.units.find((entry) => entry.id === 'desk');
    if (where === 'unit') desk.page = 'film';
    else {
      delete desk.page;
      desk.clip = { ...desk.clip, page: 'film' };
    }
    desk.stills = desk.stills.map((still, at) => ({ ...still, id: `view-${at}`, size: '960x540', frame: 3300 + at, ...(where === 'rows' ? { page: 'film' } : {}) }));
    const read = readRows('desk', null, film);
    assert.deepEqual([read.from, read.page, read.stills[0].page, read.stills[0].scale], ['config', 'film', 'film', 0.5]);
  }
  // A file given by --rows is read whatever the config holds.
  assert.equal(readRows('rainbow', rowsOf(), written).from, 'the file given by --rows');
});

test('judged rows: a move, a part at its own address, stepped words and the newer "before" calls are read', async () => {
  const { drawOfFrame, partOf, stepAt } = await import('../tools/lib/judged.mjs');
  const move = { from: '/', to: '/week', startedAtBars: 0 };
  const rows = readRows('week', rowsOf((made) => {
    made.unit = 'week';
    made.stills = made.stills.map((still) => ({ ...still, key: undefined, compare: 'none', before: [{ call: 'setHand', args: [null] }, { call: 'setReducedMotion', args: [true] }, { call: 'touch.hover', args: ['now.plate.3', 0.5] }] }));
    made.stills[3].notDrawableYet = 'no close-up view of the pillars exists';
    made.clip = { size: 'desktop', route: 'map', frames: 960, parts: [
      { name: 'rise', firstFrame: 0, frames: 240, move, route: 'week' }, { name: 'wind', firstFrame: 240, frames: 240, query: 'layer=wind' },
      { name: 'bar', firstFrame: 480, frames: 240, steps: { word: 'step', from: 0, to: 24 } }, { name: 'loop', firstFrame: 720, frames: 240 }] };
  }), config);
  assert.equal(rows.page, 'app');
  assert.equal(rows.stills[3].notDrawable, 'no close-up view of the pillars exists');
  // A row without the newer words is held as it was: no new field, so the key it is reused by is the one it had.
  assert.deepEqual(Object.keys(readRows('rainbow', rowsOf(), config).stills[0]), ['id', 'shows', 'size', 'route', 'query', 'scale', 'before', 'frame', 'key', 'compare', 'regions']);
  const { clip } = rows;
  assert.deepEqual([drawOfFrame(clip, 0).move, drawOfFrame(clip, 0).route, drawOfFrame(clip, 300).query, drawOfFrame(clip, 300).route], [move, 'week', 'layer=wind', 'map']);
  assert.equal(drawOfFrame(clip, 0), drawOfFrame(clip, 239), 'the frames of one part share one way of drawing, so one page');
  assert.equal(drawOfFrame(clip, 800), clip, 'a part with nothing of its own is drawn as the clip');
  assert.deepEqual([480, 600, 719].map((frame) => stepAt(partOf(clip, frame), frame)), [0, 12, 24]);
  for (const bad of [(made) => { made.stills[0].before = [{ call: 'frame', args: [1] }]; }, (made) => { made.stills[0].move = { from: 'week', to: '/', startedAtBars: 0 }; },
    (made) => { made.clip.parts[0].steps = { word: 'step', from: 0 }; }, (made) => { made.stills[0].count = 'prompt'; }, (made) => { made.stills[0].size = '960x540'; }]) {
    assert.throws(() => readRows('rainbow', rowsOf(bad), config));
  }
});

test('judged rows: the film\'s rows are read, a still outside the clip is said and not refused, and only the film\'s units take them', () => {
  // The film's rows as the config holds them (the lead's judged list, Dec 5, 2026).
  for (const unit of ['street', 'stage', 'desk']) {
    const rows = readRows(unit, null, config);
    assert.equal(rows.page, 'film');
    assert.ok(rows.stills.every((still) => still.page === 'film' && still.before.length === 0));
    assert.deepEqual([rows.clip.size, rows.clip.scale], ['960x540', 0.5]);
  }
  const desk = readRows('desk', null, config);
  assert.deepEqual(desk.stills.map((still) => [still.frame, Boolean(still.outsideClip), still.key, still.compare]), [[3321, false, 'film-desk', 'look'], [3840, false, 'film-desk', 'look'], [4200, true, 'film-desk', 'look'], [4265, true, 'film-desk', 'look']]);
  const prompt = readRows('stage', null, config).stills[0];
  assert.deepEqual([prompt.count, prompt.frame], ['prompt', 270]);
  assert.match(prompt.outsideClip, /prompt frame 270 of 447/);
  const film = (change) => rowsOf((made) => {
    Object.assign(made, { unit: 'desk', page: 'film', stills: made.stills.map((still, at) => ({ id: still.id, size: '960x540', frame: 3300 + at })), clip: { size: '960x540', firstFrame: 3291, frames: 686 } });
    change?.(made);
  });
  assert.equal(readRows('desk', film(), config).stills[0].scale, 0.5);
  assert.equal(readRows('desk', film((made) => { made.page = { address: '/film.html?mode=capture&size=desktop' }; }), config).page, 'film');
  for (const bad of [(made) => { made.unit = 'rainbow'; }, (made) => { made.stills[0].size = 'desktop'; }, (made) => { made.stills[0].before = [{ call: 'setCues', args: [[]] }]; },
    (made) => { made.stills[0].frame = 6600; }, (made) => { Object.assign(made.stills[0], { count: 'prompt', frame: 447 }); }, (made) => { made.clip.frames = 99999; }]) {
    assert.throws(() => readRows(JSON.parse(readFileSync(film(bad), 'utf8')).unit, film(bad), config));
  }
});

test('the round\'s line: the record under the heading Rounds, not the first line that holds the name', async () => {
  const { roundLine } = await import('../tools/lib/rounds.mjs');
  const log = (rounds) => `# Progress\n\nThe order: R4 blockout is run next.\n- R4 blockout is planned\n\n## Rounds\n\n${rounds}\n\n## Final scores\n\n- R4 blockout would not count here\n`;
  assert.equal(roundLine(log('none'), 'R4 blockout'), null);
  assert.equal(roundLine(log('- R3 other\n- R4 blockout, floor, Dec 5: logged'), 'R4 blockout'), '- R4 blockout, floor, Dec 5: logged');
  assert.equal(roundLine(log('  R4 blockout named in a sentence'), 'R4 blockout'), null);
  assert.equal(roundLine('- R4 blockout with no heading', 'R4 blockout'), null);
});

test('the loop check\'s reading: the largest difference of 255 and the count of pixels over 3', () => {
  const made = execFileSync('python3', ['-c', `
import sys
sys.dont_write_bytecode = True
from PIL import Image
a = Image.new('RGB', (40, 20), (10, 10, 10)); b = a.copy()
for x in range(40): b.putpixel((x, 0), (12, 10, 13))
for x in range(5): b.putpixel((x, 5), (10, 60, 10))
a.save(sys.argv[1]); b.save(sys.argv[2])`, join(temp, 'loop-a.png'), join(temp, 'loop-b.png')], { cwd: ROOT });
  assert.equal(made.length, 0);
  const read = (a, b) => JSON.parse(execFileSync('python3', ['tools/lib/loopdiff.py', join(temp, a), join(temp, b)], { cwd: ROOT, encoding: 'utf8' }));
  assert.deepEqual(read('loop-a.png', 'loop-b.png'), { largestOf255: 50, pixelsOver3: 5, pixelsDiffer: 45, pixels: 800 });
  assert.deepEqual(read('loop-a.png', 'loop-a.png'), { largestOf255: 0, pixelsOver3: 0, pixelsDiffer: 0, pixels: 800 });
});
