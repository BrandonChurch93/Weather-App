// The glare and the road (npm run glare): the check on the approved pictures, a made still whose glare and road are
// known, a still with neither, and what the tool refuses. No browser is opened here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ROOT } from '../tools/lib/facts.mjs';

const run = (args) => spawnSync('python3', ['tools/glare.py', ...args], { cwd: ROOT, encoding: 'utf8' });
const near = (have, want, words) => assert.ok(Math.abs(have - want) < 1e-6, `${words}: ${have}, not ${want}`);
const PLACE = ['--fire', '1400,700', '--shell', '1100,1699,400,999', '--horizon', '1310'];

// A frame 2,816 by 1,584: a sky of 50 with a glare of 100 at the shell's rim falling by e each radius (radius 300 about
// 1400, 700), a sea of 40, and, when asked, a road of 200 from x 1000 to 1799 from the horizon to the foot.
const make = (file, glare, road) => execFileSync('python3', ['-c', `
import numpy as np
from PIL import Image
y, x = np.mgrid[0:1584, 0:2816]
d = np.hypot(x - 1400, y - 700) / 300
level = 50 + (100 * np.exp(-(d - 1)) if ${glare ? 'True' : 'False'} else 0 * d)
level = np.where(y >= 1310, 40.0, level)
if ${road ? 'True' : 'False'}:
    level = np.where((y >= 1310) & (x >= 1000) & (x < 1800), 200.0, level)
Image.fromarray(np.stack([level] * 3, axis=-1).round().astype('uint8')).save(${JSON.stringify(file)})
`]);

test('glare: the check holds the approved Hot and Sunny pictures\' rings and roads', () => {
  const out = run([]);
  assert.equal(out.status, 0, out.stdout + out.stderr);
  assert.equal(out.stdout.trim().split('\n').at(-1), 'glare check: 20 of 20 held');
});

test('glare: a made glare is read ring by ring, the same in all four quarters, and a made road by its width', () => {
  const temp = mkdtempSync(join(tmpdir(), 'glare-'));
  try {
    const still = join(temp, 'made.png');
    const json = join(temp, 'made.json');
    make(still, true, true);
    const out = run([still, ...PLACE, '--json', json]);
    assert.equal(out.status, 0, out.stderr);
    const got = JSON.parse(readFileSync(json, 'utf8')).still;
    assert.equal(got.radius, 300);
    for (const quarter of ['right', 'up', 'left', 'down']) {
      const rows = got.quarters[quarter];
      // the first ring's median lies at about 1.13 radii: 50 + 100 / e^0.13 = 138
      assert.ok(Math.abs(rows[0][2] - 138) < 3, `${quarter}: first ring ${rows[0][2]}`);
      for (let i = 1; i < rows.length; i += 1) assert.ok(rows[i][2] < rows[i - 1][2], `${quarter}: ring ${i} does not fall`);
      // a ring one radius out holds 1/e of the first ring's excess (the quarter down ends before that)
      if (quarter === 'down') continue;
      const ratio = (rows[4][2] - 50) / (rows[0][2] - 50);
      assert.ok(Math.abs(ratio - Math.exp(-1)) < 0.03, `${quarter}: one radius out ${ratio}`);
    }
    // the right quarter reaches (2816 - 1400) / 300 = 4.72 radii; up reaches 700 / 300 = 2.33: rings 1.00 to 2.00 only
    assert.equal(got.quarters.up.length, 5);
    assert.equal(got.quarters.up.at(-1)[0], 2);
    assert.ok(got.quarters.right.length > got.quarters.up.length);
    // down ends 20 rows above the horizon, (1310 - 20 - 700) / 300 = 1.97 radii: rings 1.00 to 1.50
    assert.equal(got.quarters.down.length, 3);
    // the road is 800 px wide; the middle 90 in 100 of its light is 720 px, x 1040 to 1759
    for (const band of [got.road.top, got.road.foot]) {
      assert.ok(Math.abs(band.left - 1040) <= 2, `left ${band.left}`);
      assert.ok(Math.abs(band.right - 1759) <= 2, `right ${band.right}`);
      near(band.sides, 40, 'sides');
    }
    const own = got.boxes["THE STILL'S OWN ROAD BOX"];
    near(own.mean, 200, 'own box');
    assert.equal(own.bright, 0);
    assert.match(out.stdout, /ROAD at the horizon \(rows 1320-1349\): x 10[34]\d to 17[56]\d = 7[12]\d px/);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test('glare: a still with no glare and no road says so, and is read inside the picture\'s road box', () => {
  const temp = mkdtempSync(join(tmpdir(), 'glare-'));
  try {
    const still = join(temp, 'plain.png');
    const json = join(temp, 'plain.json');
    make(still, false, false);
    const out = run([still, ...PLACE, '--against', 'hot', '--json', json]);
    assert.equal(out.status, 0, out.stderr);
    const all = JSON.parse(readFileSync(json, 'utf8'));
    assert.equal(all.still.road.top.left, null);
    assert.equal(all.still.road.foot.left, null);
    assert.equal((out.stdout.match(/NO ROAD/g) ?? []).length, 2);
    for (const quarter of ['right', 'up', 'left', 'down']) {
      const [plain, first, within, half] = all.still.falls[quarter];
      near(plain, 50, 'plain');
      near(first, 50, 'first');
      assert.equal(within, 1);
      assert.equal(half, null);
    }
    // the picture comes first with its own road box, and the still is read inside that same box
    assert.ok(out.stdout.indexOf('THE APPROVED PICTURE, Showcase Hot') < out.stdout.indexOf('THE STILL ('));
    assert.deepEqual(all.still.boxes["THE PICTURE'S ROAD BOX"].box, all.picture.boxes["THE PICTURE'S ROAD BOX"].box);
    near(all.still.boxes["THE PICTURE'S ROAD BOX"].mean, 40, 'in the picture\'s box');
    assert.equal(all.still.boxes["THE STILL'S OWN ROAD BOX"], undefined);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test('glare: a still without its places, a wrong count of numbers, an unknown word or picture is refused with exit 2', () => {
  assert.equal(run(['package.json']).status, 2);
  assert.equal(run(['package.json', '--fire', '1,2', '--shell', '1,2,3', '--horizon', '5']).status, 2);
  assert.equal(run(['no-such-file.png', ...PLACE]).status, 2);
  assert.equal(run(['package.json', ...PLACE, '--against', 'fog']).status, 2);
  assert.equal(run(['package.json', ...PLACE, '--wide']).status, 2);
  assert.equal(run(['a.png', 'b.png', ...PLACE]).status, 2);
});
