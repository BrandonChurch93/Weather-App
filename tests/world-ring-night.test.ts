// THE HOUR RING STAYS DARK BY NIGHT (LAB, Dec 14, 2026, the lead's D1930). The ring's tube and its lit core name the
// glass's arrival option `night: 0` (tests/glass-night-keep.test.ts), so the tube is not paled by the night's line.
// ONE LAW FOR EVERY BODY (the lead's D1950): an hour, a week's cloud, a list's hour wears the paler night grey only
// while it is vapour, forming or leaving alike, wherever it stands; no row hands a figure of its own, so no draw
// hands `arrival()` a fourth number. The two lines are in the small icons' file (src/world/small/index.ts): foreign
// lines written in the world's head and named in its mail. Held on that file's text.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const ring = readFileSync(new URL('../src/world/small/index.ts', import.meta.url), 'utf8');

describe('the hour ring keeps its night dress through a move', () => {
  it('the tube and its lit core name 0 of the night\'s paler vapour', () => {
    expect(ring.split('arrival: { ...RING_SMOOTH.tube, night: 0 }')).toHaveLength(3);
  });

  it('no row hands a figure of its own: no hour, no week\'s body and no list\'s hour names a share of the night\'s grey', () => {
    expect(ring).not.toContain('ringNight');
    expect(ring.split('night: 0')).toHaveLength(3);
    expect(ring.split('[arrives.glass, arrives.vapour, arrives.opacity] : STANDS')).toHaveLength(2);
  });
});
