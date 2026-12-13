import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';
import { MOON_BALL } from '../src/world/family/settings';

// The Moon screen's ball (the lead's row of Dec 12, 2026, 5:28 PM MT, and its ruling D672 of 6:30 PM MT on the lab
// sheet): the picture in the ball stood upside down, the horizon's image over the ball's middle. The approved ball
// holds a small upright picture of a wide field. The dress's seenWide bends the leaving sight away from the ball's
// middle; no reach did that. No pixel is read here; the stills are in the LAND mail.

const dress = readFileSync(new URL('../src/world/glass/dress.ts', import.meta.url), 'utf8');
const plain = glassFrag(1, false, 'solid', false, { small: true });
const wide = glassFrag(1, false, 'solid', false, { small: true, wide: true });

describe('a ball that holds a wide upright picture (seenWide)', () => {
  it('bends the leaving sight away from the middle by its own number, a ball only', () => {
    expect(wide).toContain('uniform float uSeenWide;\n');
    expect(wide).toContain('  vec3 dsee = isSlab ? dout : safeNormalize(V + uSeenWide * (V - dout));\n');
    expect(wide).toContain('  vec2 uvs = proj(P2 + dsee * (isSlab ? uSlabReach : uOwnReach));\n');
    expect(wide).toContain('  vec3 trans = inFrame(uvs) ? texture2D(uBehind, uvs).rgb : beyond(uvs, dsee);\n');
    expect(wide.split('uSeenWide').length - 1).toBe(2);
  });

  it('reads the picture well inside the frame and the soft sky and the sea toward the side, never the picture turned over', () => {
    expect(GLASS.wideJoin).toBe(0.15);
    expect(GLASS.wideSoft).toBe(3);
    expect(wide).toContain('  if(!isSlab) trans = mix(envLod(dsee, 3.0), trans, smoothstep(0.0, 0.15, min(min(uvs.x, 1.0 - uvs.x), min(uvs.y, 1.0 - uvs.y))));\n');
  });

  it('stands only in the program of a dress that names it: every other text is the same to the letter', () => {
    expect(plain).not.toContain('uSeenWide');
    expect(plain).not.toContain('dsee');
    const read = '  vec2 uvs = proj(P2 + dout * (isSlab ? uSlabReach : uOwnReach));\n  vec3 trans = inFrame(uvs) ? texture2D(uBehind, uvs).rgb : beyond(uvs, dout);\n';
    expect(plain.split(read).length - 1).toBe(1);
    const own = wide.slice(wide.indexOf('  vec3 dsee = '), wide.indexOf('#endif', wide.indexOf('  vec3 dsee = ')));
    expect(wide.replace('uniform float uSeenWide;\n', '').replace(own, read)).toBe(plain);
    expect(glassFrag(1, false, 'solid', false, {})).not.toContain('uSeenWide');
    expect(dress).toContain('if (opts.seenWide !== undefined && opts.seenWide > 0) own.uSeenWide = { value: opts.seenWide };');
    expect(dress).toContain('...(small && opts.seenWide !== undefined && opts.seenWide > 0 ? { wide: true } : {})');
  });

  it('the Moon screen\'s ball wears it, with a far reach', () => {
    expect(MOON_BALL.screen.ball.seenWide).toBe(1);
    expect(MOON_BALL.screen.ball.reachM).toBe(30);
  });
});
