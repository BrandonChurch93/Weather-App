// The Sun's tube: its image in the water is drawn at a share (the lead's D937 of Dec 13, 2026). The times at the arch's feet stand on
// the feet's image in the water; at the whole the type judge read them over their ink's limit on main `35741145` (five lines on four
// turns of nine). The share is the forming's opacity in the sea's pass alone: every other pass draws the whole body.
import { describe, expect, it } from 'vitest';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { imageShare } from '../src/world/stage';
import { ARCH } from '../src/world/stage/settings';

describe('the Sun\'s tube: its image in the water at a share', () => {
  it('the share is less than the whole and more than half', () => {
    expect(ARCH.image.tube).toBeLessThan(0.7); // at 0.7 "8:30 PM" on Desktop at 7:42 PM stood on 0.140 of a limit of 0.141
    expect(ARCH.image.tube).toBeGreaterThan(0.5); // the picture's image of the foot is plain to see
  });

  it('the sea\'s pass draws the share, every other pass the whole', () => {
    expect(GLASS_PASSES[0]).toBe('mirror');
    expect(imageShare('mirror', ARCH.image.tube)).toBe(ARCH.image.tube);
    for (const pass of ['glass-back', 'glass', 'over-glass', 'behind', 'front']) expect(imageShare(pass, ARCH.image.tube), pass).toBe(1);
  });

  it('a body that names no share is drawn whole in the sea too', () => {
    expect(imageShare('mirror', 1)).toBe(1);
  });
});
