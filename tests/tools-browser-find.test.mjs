// Where the tools look for a browser (tools/lib/browser.mjs, `browserCandidates`), on a machine that is handed in:
// no browser is opened and no folder of this machine is read. The Mac's folders are as READ in playwright-core
// 1.65.2 (EXECUTABLE_PATHS and the cache under ~/Library/Caches); NOT RUN on a Mac.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { browserCandidates } from '../tools/lib/browser.mjs';

/** A machine of folders named here: `tree` maps a folder to the names in it. */
const machine = (platform, tree, env = {}) => ({
  env, home: '/home/x', platform, has: (path) => path in tree, names: (folder) => tree[folder] ?? [],
});
const first = (candidates, there) => candidates.find((path) => there.includes(path));

test('on Linux the newest build under ~/.cache/ms-playwright is tried before a system browser', () => {
  const cache = '/home/x/.cache/ms-playwright';
  const candidates = browserCandidates(machine('linux', { [cache]: ['chromium-999', 'chromium-1255', 'ffmpeg-1011', 'chromium_headless_shell-1255'] }));
  const newest = join(cache, 'chromium-1255', 'chrome-linux64', 'chrome');
  const older = join(cache, 'chromium-999', 'chrome-linux64', 'chrome');
  assert.ok(candidates.indexOf(newest) >= 0 && candidates.indexOf(newest) < candidates.indexOf(older), 'builds are ordered by their number, not as words');
  assert.ok(candidates.indexOf(older) < candidates.indexOf('/usr/bin/chromium'));
  assert.ok(!candidates.some((path) => path.includes('headless_shell') || path.includes('ffmpeg')));
  assert.ok(!candidates.some((path) => path.includes('Library')), 'a Mac folder of browsers is not looked for on Linux');
});

test('on a Mac the folder is ~/Library/Caches/ms-playwright, and the build is found on either chip and by either name', () => {
  const cache = '/home/x/Library/Caches/ms-playwright';
  const candidates = browserCandidates(machine('darwin', { [cache]: ['chromium-1255'] }));
  const arm = join(cache, 'chromium-1255', 'chrome-mac-arm64', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing');
  const intel = join(cache, 'chromium-1255', 'chrome-mac-x64', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing');
  const old = join(cache, 'chromium-1255', 'chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium');
  for (const path of [arm, intel, old]) assert.ok(candidates.includes(path), path);
  const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  assert.equal(first(candidates, [chrome, arm]), arm, "Playwright's own build is taken before the Chrome a person installed");
  assert.equal(first(candidates, [chrome]), chrome);
});

test('CHROMIUM_PATH is first, and PLAYWRIGHT_BROWSERS_PATH takes the place of the home folders', () => {
  const candidates = browserCandidates(machine('darwin', { '/elsewhere': ['chromium-7'], '/home/x/Library/Caches/ms-playwright': ['chromium-9'] },
    { CHROMIUM_PATH: '/my/chrome', PLAYWRIGHT_BROWSERS_PATH: '/elsewhere' }));
  assert.equal(candidates[0], '/my/chrome');
  assert.ok(candidates.some((path) => path.startsWith(join('/elsewhere', 'chromium-7'))));
  assert.ok(!candidates.some((path) => path.includes('chromium-9')));
});

test('a machine with no folder of browsers is offered the system ones alone', () => {
  const candidates = browserCandidates(machine('linux', {}));
  assert.deepEqual(candidates, [
    '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ]);
});
