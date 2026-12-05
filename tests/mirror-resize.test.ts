// The sea's mirror through a size move, on drawn frames (asked by the lead, D143): `resize()` makes the mirror's
// target again at its new size and asks once for its smaller copies, and from then `mirrorCopies()` alone builds
// them after the mirror's last draw. If either were missed the water would read stale or empty copies after a move.
// The default run holds the order in the pipeline's text; the drawn proof is still owed (see the last case).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const src = readFileSync(join(__dirname, '..', 'src/world/pipeline.ts'), 'utf8');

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

  // MEASURED Dec 5, 2026: a page in capture keeps its size (after a move of the window the canvas stays as it was,
  // the same pixels, the same format), so a move drawn in capture proves nothing. The drawn proof needs the live page
  // with its frame held still, which the app does not offer yet.
  it.todo('a live page moved to a new size draws the water under the sculpture as a fresh page at that size does (drawn, for --full)');
});
