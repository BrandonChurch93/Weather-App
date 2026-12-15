// THE HOUR RING STAYS DARK BY NIGHT (LAB, Dec 14, 2026, the lead's D1930). The ring's tube and its lit core name the
// glass's arrival option `night: 0` (tests/glass-night-keep.test.ts), and the ring's own hours in a move hand 0 as the
// fourth number of their `form`, so their vapour is not paled by the night's line; a hand's forming or leaving body
// hands none and takes the whole. The lines are in the small icons' file (src/world/small/index.ts): foreign lines
// written in the world's head and named in its mail. Held on that file's text.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const ring = readFileSync(new URL('../src/world/small/index.ts', import.meta.url), 'utf8');

describe('the hour ring keeps its night dress through a move', () => {
  it('the tube and its lit core name 0 of the night\'s paler vapour', () => {
    expect(ring.split('arrival: { ...RING_SMOOTH.tube, night: 0 }')).toHaveLength(3);
  });

  it('the ring\'s own hours hand 0 as the fourth number of their form; the draw passes it to every arrival of the body', () => {
    expect(ring.split('[arrives.glass, arrives.vapour, arrives.opacity, 0] : STANDS')).toHaveLength(2);
    expect(ring.split('const ringNight = form?.[3];')).toHaveLength(2);
    expect(ring.split(', ringNight);')).toHaveLength(5);
  });
});
