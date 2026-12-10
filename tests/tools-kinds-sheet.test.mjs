// The kinds' sheets (npm run kinds-sheet; tools/lib/kinds-sheet.mjs). Fault 320, Dec 9, 2026: the tool held all 75
// stills in memory as PNG data addresses and handed each sheet to the browser as ONE page text; at the iPad sheet
// (25 stills of 2388 by 1668) the browser closed. And every label under ours read "stand-in", true of no built kind.
// Now: each still is a file with its record (kept when the record still matches, drawn in turns with a log), a
// sheet's page names its pictures by their own addresses, each cell's label names its frame, and each sheet's own
// label says the build's mark (code hash and commit).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '../tools/lib/facts.mjs';
import {
  FRAME, SIZES, approvedLabel, cellPx, desktopSheets, jobsOf, oneMark, oursLabel, sheetLabel, sliceOf, smallLabel, smallSheet, stillName,
} from '../tools/lib/kinds-sheet.mjs';

const config = JSON.parse(readFileSync(join(ROOT, 'config', 'showcase.json'), 'utf8'));
const kinds = Object.keys(config.kinds);
const mark = { codeHash: 'bedd6f88b8241111', commit: 'd9feae16aaaaaaaa', whole: true };
const rowOf = (kind) => ({ kind, picture: `Picture of ${kind}`, standIn: { x0: 400, x1: 1000, y0: 100, y1: 500 }, pictureBox: { x0: 410, x1: 990, y0: 110, y1: 490 }, horizon: { standIn: 640, picture: kind === 'fog' ? null : 650 } });
const cellOf = (name) => `../cells/${name}.png`;

test('the whole run is the 25 kinds on the three sizes: 75 stills, each a file with its record, at frame 0, a fresh page each', () => {
  const slice = sliceOf({}, kinds);
  assert.equal(slice.whole, true);
  assert.deepEqual(slice.sizes, SIZES);
  assert.equal(FRAME, 0);
  const jobs = jobsOf(config, slice, '/work/kinds-sheet');
  assert.equal(jobs.length, 75);
  assert.equal(new Set(jobs.map((job) => job.png)).size, 75);
  const one = jobs.find((job) => job.what === 'still ipad snow');
  assert.deepEqual(one.draw, { size: 'ipad', scale: 2, route: '', query: 'kind=snow' });
  assert.equal(one.frame, 0);
  assert.equal(one.ownPage, true);
  assert.equal(one.png, join('/work/kinds-sheet', 'stills', 'ipad-snow.png'));
  assert.equal(one.record, join('/work/kinds-sheet', 'stills', 'ipad-snow.json'));
  assert.equal(jobs.find((job) => job.what === 'still iphone fog').draw.scale, 3);
  assert.equal(stillName('desktop', 'clear_night'), 'desktop-clear_night');
});

test('a slice names its kinds and sizes, keeps the config\'s order, and is not the whole; a name not known stops the run', () => {
  const slice = sliceOf({ kinds: 'fog,snow', sizes: 'iphone,desktop' }, kinds);
  assert.deepEqual(slice.kinds, ['snow', 'fog']);
  assert.deepEqual(slice.sizes, ['desktop', 'iphone']);
  assert.equal(slice.whole, false);
  assert.equal(jobsOf(config, slice, '/w').length, 4);
  assert.equal(sliceOf({ kinds: kinds.join(','), sizes: 'desktop,ipad,iphone' }, kinds).whole, true);
  assert.throws(() => sliceOf({ kinds: 'snow,sleet' }, kinds), /sleet/);
  assert.throws(() => sliceOf({ sizes: 'watch' }, kinds), /watch/);
  assert.throws(() => sliceOf({ kinds: '' }, kinds), /no kind/i);
});

test('ours is called ours, never a stand-in, and every cell\'s label names its frame', () => {
  assert.equal(oursLabel('snow', 0), 'snow: ours, frame 0 (green: its box, horizon)');
  assert.equal(smallLabel('snow', 0), 'snow, frame 0');
  assert.equal(approvedLabel('Snow'), 'approved: Snow (magenta: read by eye)');
  const sheets = desktopSheets(kinds.map(rowOf), { cellOf, desktop: config.sizes.desktop, mark });
  const small = smallSheet('ipad', kinds, { cellOf, frame: config.sizes.ipad, mark });
  for (const sheet of [...sheets, small]) assert.doesNotMatch(sheet.html, /stand-in/);
  for (const kind of kinds) {
    assert.ok(sheets.some((sheet) => sheet.html.includes(`>${kind}: ours, frame 0 (`)), `${kind} on a Desktop sheet`);
    assert.ok(small.html.includes(`>${kind}, frame 0<`), `${kind} on the iPad sheet`);
  }
});

test('a sheet\'s page names its pictures by their own addresses: no picture\'s bytes are in the page\'s text', () => {
  const sheets = desktopSheets(kinds.map(rowOf), { cellOf, desktop: config.sizes.desktop, mark });
  assert.deepEqual(sheets.map((sheet) => sheet.name), ['desktop-1', 'desktop-2', 'desktop-3']);
  const small = ['ipad', 'iphone'].map((size) => smallSheet(size, kinds, { cellOf, frame: config.sizes[size], mark }));
  for (const sheet of [...sheets, ...small]) {
    assert.doesNotMatch(sheet.html, /data:image/);
    assert.ok(sheet.html.length < 40000, `${sheet.name}: ${sheet.html.length} characters of page text`);
  }
  assert.ok(sheets[0].html.includes('src="../cells/desktop-sunny.png"'));
  assert.ok(sheets[0].html.includes('src="../cells/approved-sunny.png"'));
  assert.equal((sheets[0].html.match(/<img /g) ?? []).length, 20);
  assert.equal((sheets[2].html.match(/<img /g) ?? []).length, 10);
  assert.equal((small[0].html.match(/<img /g) ?? []).length, 25);
  assert.ok(small[1].html.includes('src="../cells/iphone-fog.png"'));
});

test('each sheet\'s own label says the build\'s mark, code hash and commit, and its frame; a mark not whole says so', () => {
  assert.equal(sheetLabel('ipad', 0, mark), 'kinds sheet ipad: ours at frame 0; code bedd6f88b824, commit d9feae16');
  assert.match(sheetLabel('ipad', 0, { ...mark, whole: false }), /NOT WHOLE$/);
  const sheets = desktopSheets(kinds.map(rowOf), { cellOf, desktop: config.sizes.desktop, mark });
  const small = smallSheet('iphone', kinds, { cellOf, frame: config.sizes.iphone, mark });
  for (const sheet of [...sheets, small]) assert.ok(sheet.html.includes(`>${sheetLabel(sheet.name, 0, mark)}<`), sheet.name);
});

test('the sheets keep their sizes: Desktop 1200 wide in pairs of two, iPad five across, iPhone nine across, each with its label\'s strip', () => {
  const px = cellPx(config);
  assert.deepEqual(px.desktop, { w: 300, h: 169 });
  assert.deepEqual(px.ipad, { w: 240, h: 168 });
  assert.deepEqual(px.iphone, { w: 133, h: 288 });
  const sheets = desktopSheets(kinds.map(rowOf), { cellOf, desktop: config.sizes.desktop, mark });
  assert.deepEqual(sheets.map((sheet) => [sheet.width, sheet.height]), [[1200, 169 * 5 + 16], [1200, 169 * 5 + 16], [1200, 169 * 3 + 16]]);
  const ipad = smallSheet('ipad', kinds, { cellOf, frame: config.sizes.ipad, mark });
  assert.deepEqual([ipad.width, ipad.height], [1200, 168 * 5 + 16]);
  const iphone = smallSheet('iphone', kinds, { cellOf, frame: config.sizes.iphone, mark });
  assert.deepEqual([iphone.width, iphone.height], [133 * 9, 288 * 3 + 16]);
  // A slice's sheet is as tall as its kinds ask.
  const two = desktopSheets(['snow', 'fog'].map(rowOf), { cellOf, desktop: config.sizes.desktop, mark });
  assert.deepEqual([two.length, two[0].height], [1, 169 + 16]);
  // Fog's picture has no horizon read: no line is drawn for it.
  assert.equal((two[0].html.match(/height:1px/g) ?? []).length, 6);
});

test('the stills of one run are of ONE build: its mark is the sheets\'; two builds, or a still with no mark, stop the run', () => {
  const record = (codeHash, commit) => ({ what: 'still desktop snow', build: { codeHash, commit, whole: true } });
  assert.deepEqual(oneMark([record('aaa', 'c1'), record('aaa', 'c1')]), { codeHash: 'aaa', commit: 'c1', whole: true });
  assert.throws(() => oneMark([record('aaa', 'c1'), record('bbb', 'c1')]), /2 builds/);
  assert.throws(() => oneMark([record('aaa', 'c1'), { what: 'still ipad fog' }]), /still ipad fog/);
  assert.throws(() => oneMark([]), /no still/i);
});

test('the tool itself: no picture is handed as a data address, the stills go through the shared drawer, and the old word is gone', () => {
  const text = readFileSync(join(ROOT, 'tools', 'kinds-sheet.mjs'), 'utf8');
  assert.doesNotMatch(text, /data:image/);
  assert.doesNotMatch(text, /setContent/);
  assert.match(text, /drawFrames\(/);
  assert.doesNotMatch(text.replace(/^\/\/.*$/gm, ''), /stand-in \(green/);
});
