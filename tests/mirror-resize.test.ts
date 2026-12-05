// The sea's mirror through a size move, on drawn frames (asked by the lead, D143): `resize()` makes the mirror's
// target again at its new size and asks once for its smaller copies, and from then `mirrorCopies()` alone builds
// them after the mirror's last draw. If either were missed the water would read stale or empty copies after a move.
// The default run holds the order in the pipeline's text; under `npm run test -- --full` (or by name with
// TEST_FULL=1) the built app is drawn: a page moved from one size to another against a fresh page at that size, the
// same frame, the same pixels (`lab/glass/mirror-resize.mjs`; it draws the built app in `dist`, as the stills do).
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..');
const FULL = process.env.TEST_FULL === '1';
const src = readFileSync(join(ROOT, 'src/world/pipeline.ts'), 'utf8');

describe('mirror-resize: the mirror\'s smaller copies through a size move', () => {
  it('builds the copies once a frame after the mirror\'s last draw, in the still\'s frame and in the parts\' frame', () => {
    const calls = src.split('\n').filter((line) => /^\s+mirrorCopies\(\);/.test(line));
    expect(calls.length).toBe(2);
    const still = src.slice(src.indexOf('pass(rtMirror, sBow, camMirror, true);'));
    expect(still.indexOf('mirrorCopies();')).toBeGreaterThan(still.indexOf('pass(rtMirror, sRain, camMirror, false);'));
    const parts = src.slice(src.indexOf("call('mirror', rtMirror, true);"));
    expect(parts.indexOf('mirrorCopies();')).toBeGreaterThan(0);
    expect(parts.slice(0, parts.indexOf('mirrorCopies();'))).not.toContain('pass(rtBehind');
  });

  it('asks for the copies again where the mirror is made again at a new size, and leaves the switch off after', () => {
    const resize = src.slice(src.indexOf('function resize('));
    const body = resize.slice(0, resize.indexOf('\n  }\n'));
    expect(body.indexOf('rtMirror.setSize(')).toBeGreaterThan(0);
    expect(body.slice(body.indexOf('rtMirror.setSize('))).toContain('rtMirror.texture.generateMipmaps = true; renderer.initRenderTarget(rtMirror); rtMirror.texture.generateMipmaps = false;');
  });

  it.skipIf(!FULL)('a page moved to a new size draws the same pixels as a fresh page at that size (drawn, capture, frame 600)', () => {
    const run = spawnSync(process.execPath, ['lab/glass/mirror-resize.mjs', '960x600', '800x500', '600'], { cwd: ROOT, encoding: 'utf8' });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    const out = JSON.parse(run.stdout.trim().split('\n').pop() ?? '{}') as { same: boolean; sizesDiffer: boolean; made: { first: number; afterMove: number }; canvas: { afterMove: number[]; fresh: number[] }; errors: string[] };
    expect(out.errors).toEqual([]);
    expect(out.canvas.afterMove).toEqual(out.canvas.fresh);
    expect(out.made.afterMove).toBe(out.made.first); // the pipeline was kept, so `resize()` did the work
    expect(out.sizesDiffer).toBe(true);
    expect(out.same).toBe(true);
  }, 300000);
});
