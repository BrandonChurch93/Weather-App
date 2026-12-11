// tools/clip.mjs, the one clip command (the lead's order of 10:43 AM MT, Dec 9, 2026): stills in, an mp4 (h264,
// yuv420p, even sizes, a rate that divides 60) and a strip out; panes side by side; the frame number and the mark under
// the picture; a budget and a second run that lays out nothing again; a pane that lacks a frame is red and said.
// The stills here are made by ffmpeg itself (flat colours of odd sizes): no browser and nothing of the product.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const TOOL = join(dirname(fileURLToPath(import.meta.url)), '..', 'tools', 'clip.mjs');
const has = (tool) => spawnSync(tool, ['-version'], { stdio: 'ignore' }).status === 0;
const skip = has('ffmpeg') && has('ffprobe') ? false : 'ffmpeg or ffprobe is not on the path of this machine';
const root = mkdtempSync(join(tmpdir(), 'clip-test-'));
after(() => rmSync(root, { recursive: true, force: true }));

function stills(folder, frames, sizeOf, colour = 'red', prefix = 'k') {
  mkdirSync(join(root, folder), { recursive: true });
  for (const frame of frames) {
    const [w, h] = sizeOf(frame);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', `color=c=${colour}:s=${w}x${h}`, '-frames:v', '1', join(root, folder, `${prefix}${String(frame).padStart(3, '0')}.png`)]);
  }
  return join(root, folder);
}
function clip(name, args) {
  const run = spawnSync(process.execPath, [TOOL, '--out', join(root, 'out', name), '--work', join(root, 'work', name), ...args], { encoding: 'utf8' });
  const lines = run.stdout.trim().split('\n');
  return { status: run.status, out: run.stdout, last: lines[lines.length - 1], err: run.stderr };
}
function film(name) {
  const read = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries', 'stream=codec_name,pix_fmt,width,height,r_frame_rate,nb_read_frames', '-of', 'json', join(root, 'out', `${name}.mp4`)], { encoding: 'utf8' });
  return JSON.parse(read).streams[0];
}
const sizeOfPicture = (file) => execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file], { encoding: 'utf8' }).trim().split(',').map(Number);

test('one pane of stills whose size changes: h264, yuv420p, even sizes, 15 a second, every frame, a strip, a record', { skip }, () => {
  // A window that grows: odd sizes, 4 frames apart (every 4th frame of 60 a second at 15 a second is real speed).
  const folder = stills('grow', [100, 104, 108, 112, 116, 120], (frame) => [201 + frame, 121], 'red');
  writeFileSync(join(folder, 'mark.txt'), 'code abcdef012345, commit 1234abcd\n');
  const run = clip('grow', ['--pane', folder, '--label', 'as it stands']);
  assert.equal(run.status, 0, run.out + run.err);
  assert.match(run.last, /^CLIP grow: 6 of 6 frames \(100 to 120; 0 reused, 6 laid out, 0 NOT DRAWN\), 1 pane, \d+ x \d+, h264 yuv420p, 15 a second, 6 frames = 0\.40 s, every 4th frame of 60 a second: real speed; mp4 [\d,]+ B as written .*; exit 0$/);
  const read = film('grow');
  assert.equal(read.codec_name, 'h264');
  assert.equal(read.pix_fmt, 'yuv420p');
  assert.equal(read.r_frame_rate, '15/1');
  assert.equal(Number(read.nb_read_frames), 6);
  assert.equal(read.width % 2, 0);
  assert.equal(read.height % 2, 0);
  assert.equal(read.width, 322, 'the pane is as wide as the widest still (321), made even');
  assert.ok(read.height > 122, 'the words stand under the picture, not on it');
  const record = JSON.parse(readFileSync(join(root, 'out', 'grow.json'), 'utf8'));
  assert.equal(record.ended, true);
  assert.equal(record.panes[0].mark, 'code abcdef012345, commit 1234abcd');
  assert.equal(record.panes[0].markFrom, 'mark.txt');
  assert.equal(record.speed, 1);
  assert.deepEqual(record.frames.list, [100, 104, 108, 112, 116, 120]);
  const [stripW, stripH] = sizeOfPicture(join(root, 'out', 'grow-strip.jpg'));
  assert.ok(stripW <= 1200 && stripW % 2 === 0 && stripH % 2 === 0, `the strip is ${stripW} x ${stripH}`);
  assert.equal(record.strip.cells, 6);
});

test('a second run lays out nothing again; a still that changed is laid out again, alone', { skip }, () => {
  const folder = stills('again', [0, 1, 2, 3], () => [160, 90], 'green', 'f');
  const args = ['--pane', folder, '--mark', 'code 000000000000', '--fps', '30'];
  assert.equal(clip('again', args).status, 0);
  const second = clip('again', args);
  assert.equal(second.status, 0, second.out + second.err);
  assert.match(second.last, /4 of 4 frames \(0 to 3; 4 reused, 0 laid out, 0 NOT DRAWN\)/);
  assert.match(second.last, /30 a second, 4 frames = 0\.13 s, every frame of 60 a second: 0\.50 of real speed/);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=blue:s=160x90', '-frames:v', '1', join(folder, 'f002.png')]);
  assert.match(clip('again', args).last, /3 reused, 1 laid out/);
});

test('a budget that runs out: exit 75 with frames owed and no film; the same line again ends it', { skip }, () => {
  const folder = stills('owed', [10, 20, 30], () => [120, 80], 'gray');
  const args = ['--pane', folder, '--mark', 'm'];
  const first = clip('owed', [...args, '--budget', '0']);
  assert.equal(first.status, 75, first.out + first.err);
  assert.match(first.last, /^CLIP owed: OWED 3 of 3 frames .* no mp4 yet: run the same line again; exit 75$/);
  assert.equal(existsSync(join(root, 'out', 'owed.mp4')), false);
  assert.equal(JSON.parse(readFileSync(join(root, 'out', 'owed.json'), 'utf8')).ended, false);
  const second = clip('owed', args);
  assert.equal(second.status, 0, second.out + second.err);
  assert.equal(Number(film('owed').nb_read_frames), 3);
});

test('two panes side by side with a crop, a scale and held frames; a pane with no mark says NOT READ', { skip }, () => {
  const left = stills('left', [5, 6, 7], () => [400, 300], 'navy');
  const right = stills('right', [5, 6, 7], () => [400, 300], 'maroon');
  const run = clip('pair', ['--crop', '100,50,200,120', '--scale', '0.5', '--slow', '2', '--pane', left, '--label', 'as it stands', '--mark', 'code aaaaaaaaaaaa, commit 11111111', '--pane', right, '--label', 'the change']);
  assert.equal(run.status, 0, run.out + run.err);
  const read = film('pair');
  assert.equal(read.width, 100 + 8 + 100, 'two panes of 200 px cut and halved, 8 px between');
  assert.equal(Number(read.nb_read_frames), 6, 'each of 3 frames held 2 frames');
  assert.match(run.last, /every frame of 60 a second, each held 2 frames: 0\.13 of real speed/);
  const record = JSON.parse(readFileSync(join(root, 'out', 'pair.json'), 'utf8'));
  assert.equal(record.panes[1].mark, 'mark NOT READ');
  assert.equal(record.panes[1].markFrom, null);
  assert.deepEqual(record.panes[0].crop, [100, 50, 200, 120]);
});

test('a pane that lacks a frame: the clip is made, the cell is said and the exit is 1; with --gaps it is 0', { skip }, () => {
  const left = stills('whole', [1, 2, 3], () => [100, 60], 'navy');
  const right = stills('holed', [1, 3], () => [100, 60], 'maroon');
  const args = ['--pane', left, '--mark', 'm', '--pane', right, '--mark', 'm', '--label', 'the change'];
  const red = clip('holed', args);
  assert.equal(red.status, 1, red.out + red.err);
  assert.match(red.out, /^NOT DRAWN: pane 2 \(the change\) has no still of frame 2$/m);
  assert.match(red.last, /1 NOT DRAWN \(pane 2 frame 2\).*exit 1$/);
  assert.equal(Number(film('holed').nb_read_frames), 3);
  const let_ = clip('holed', [...args, '--gaps']);
  assert.equal(let_.status, 0);
  assert.match(let_.last, /1 NOT DRAWN \(pane 2 frame 2\).*exit 0$/);
});

test('frames unevenly spaced: the speed says NOT READ, never a number', { skip }, () => {
  const folder = stills('uneven', [1, 2, 6], () => [100, 60], 'olive');
  const run = clip('uneven', ['--pane', folder, '--mark', 'm']);
  assert.equal(run.status, 0, run.out + run.err);
  assert.match(run.last, /frames unevenly spaced \(steps 1, 4\): speed NOT READ/);
  assert.equal(JSON.parse(readFileSync(join(root, 'out', 'uneven.json'), 'utf8')).speed, null);
});

test('a seat keeps the frames it drew: every 5th frame of 60 at 12 a second, every 3rd at 20, are real speed and said so', { skip }, () => {
  // The lead's order of 11:10 AM MT, Dec 9, 2026: the vapour and the sky draw every 5th frame (12 a second).
  const fifth = stills('fifth', [0, 5, 10, 15, 20, 25], () => [160, 90], 'teal');
  const twelve = clip('twelve', ['--pane', fifth, '--mark', 'code 000000000000', '--fps', '12']);
  assert.equal(twelve.status, 0, twelve.out + twelve.err);
  assert.match(twelve.last, /h264 yuv420p, 12 a second, 6 frames = 0\.50 s, every 5th frame of 60 a second: real speed;/);
  assert.equal(film('twelve').r_frame_rate, '12/1');
  assert.equal(Number(film('twelve').nb_read_frames), 6);
  const third = stills('third', [30, 33, 36, 39], () => [160, 90], 'olive');
  const twenty = clip('twenty', ['--pane', third, '--mark', 'code 000000000000', '--fps', '20']);
  assert.equal(twenty.status, 0, twenty.out + twenty.err);
  assert.match(twenty.last, /20 a second, 4 frames = 0\.20 s, every 3rd frame of 60 a second: real speed;/);
  assert.equal(film('twenty').r_frame_rate, '20/1');
  // The same frames at a rate that is not theirs: the true factor, never "real speed".
  const fifteen = clip('fifteen', ['--pane', fifth, '--mark', 'code 000000000000', '--fps', '15']);
  assert.equal(fifteen.status, 0, fifteen.out + fifteen.err);
  assert.match(fifteen.last, /15 a second, 6 frames = 0\.40 s, every 5th frame of 60 a second: 1\.25 of real speed;/);
});

test('--stack: wide thin panes stand one over the other, each with its words under it', { skip }, () => {
  // The lead's yes of 11:16 AM MT, Dec 9, 2026 (the sky's ask: bands 704 wide and 50 high).
  const upper = stills('band-a', [0, 5, 10], () => [200, 30], 'navy');
  const lower = stills('band-b', [0, 5, 10], () => [200, 30], 'maroon');
  const args = ['--pane', upper, '--label', 'as it stands', '--mark', 'code aaaaaaaaaaaa', '--pane', lower, '--label', 'cell B', '--mark', 'code bbbbbbbbbbbb', '--fps', '12'];
  const beside = clip('beside', args);
  const over = clip('over', [...args, '--stack']);
  assert.equal(over.status, 0, over.out + over.err);
  assert.match(over.last, /^CLIP over: 3 of 3 frames \(0 to 10; 0 reused, 3 laid out, 0 NOT DRAWN\), 2 panes one over the other, 200 x \d+, h264 yuv420p, 12 a second/);
  assert.equal(film('beside').width, 408); // 200 + 8 + 200
  assert.equal(film('over').width, 200);
  assert.ok(film('over').height > film('beside').height + 30, `${film('over').height} against ${film('beside').height}`);
  assert.equal(film('over').height % 2, 0);
  assert.ok(existsSync(join(root, 'out', 'over-strip.jpg')));
  assert.equal(JSON.parse(readFileSync(join(root, 'out', 'over.json'), 'utf8')).stack, true);
});

test('what is refused: no pane, a rate that does not divide 60, an option it does not know, one frame alone', { skip }, () => {
  const folder = stills('one', [1], () => [100, 60], 'olive');
  const two = stills('two', [1, 2], () => [100, 60], 'olive');
  assert.equal(clip('none', []).status, 2);
  assert.equal(clip('rate', ['--pane', two, '--fps', '24']).status, 2);
  assert.equal(clip('word', ['--pane', two, '--speed', '2']).status, 2);
  const lone = clip('lone', ['--pane', folder]);
  assert.equal(lone.status, 1);
  assert.match(lone.last, /^CLIP: NOT MADE: Fewer than 2 frames/);
});
