// music-private: the film's track is not tracked by git here, now or in any commit this clone holds.
// Run with: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
const config = JSON.parse(readFileSync(join(ROOT, 'config', 'showcase.json'), 'utf8'));
const SOUND = /\.(wav|wave|mp3|flac|m4a|aac|aif|aiff|ogg|opus)$/i;
// A sound file of any use is larger than this; only larger tracked files are hashed.
const HASH_OVER_BYTES = 1024 * 1024;

const tracked = git('ls-files', '-z').split('\0').filter(Boolean);

test('nothing under audio/private is tracked', () => {
  assert.deepEqual(tracked.filter((p) => p === 'audio/private' || p.startsWith('audio/private/')), []);
});

test('no sound file is tracked, and the track named by music.file is not', () => {
  assert.deepEqual(tracked.filter((p) => SOUND.test(p)), []);
  assert.ok(!tracked.includes(config.music.file), config.music.file);
});

test('no tracked file is the track by its sha256', () => {
  for (const p of tracked) {
    let size = 0;
    try { size = statSync(join(ROOT, p)).size; } catch { continue; }
    if (size <= HASH_OVER_BYTES) continue;
    const sum = createHash('sha256').update(readFileSync(join(ROOT, p))).digest('hex');
    assert.notEqual(sum, config.music.sha256, p);
  }
});

test('git ignores audio/private and the track', () => {
  // With no index, so that the answer is the same where audio/private is a folder, a link or absent.
  assert.doesNotThrow(() => git('check-ignore', '-q', '--no-index', 'audio/private'));
  assert.doesNotThrow(() => git('check-ignore', '-q', '--no-index', `audio/${config.music.file.split('/').pop()}`));
  let inside = true;
  try { git('check-ignore', '-q', '--no-index', config.music.file); } catch (err) { inside = /beyond a symbolic link/.test(String(err.stderr || err.message)); }
  assert.ok(inside, `${config.music.file} is not ignored`);
});

test('no commit this clone holds ever carried a sound file or anything under audio/private', () => {
  const paths = [...new Set(git('log', '--all', '--name-only', '--format=', '-z').split('\0').map((p) => p.trim()).filter(Boolean))];
  assert.deepEqual(paths.filter((p) => SOUND.test(p) || p === 'audio/private' || p.startsWith('audio/private/')), []);
});

test('no object this clone holds is as large as a track', () => {
  // The smallest sound file worth hiding is far larger than any text file here; a blob over the limit is named.
  const big = git('cat-file', '--batch-all-objects', '--batch-check=%(objecttype) %(objectsize) %(objectname)')
    .split('\n').map((l) => l.split(' ')).filter(([type, size]) => type === 'blob' && Number(size) > 5 * HASH_OVER_BYTES);
  for (const [, size, name] of big) {
    const sum = createHash('sha256').update(execFileSync('git', ['cat-file', 'blob', name], { cwd: ROOT, maxBuffer: 256 * 1024 * 1024 })).digest('hex');
    assert.notEqual(sum, config.music.sha256, `blob ${name} of ${size} bytes is the track`);
  }
});
