// `no-random`: no Math.random anywhere in src/, and no random stream read
// while drawing (the streams are sealed before the first frame).
import { describe, expect, it } from 'vitest';
import { findInCode, sources } from './helpers';

describe('no-random', () => {
  it('src/ is scanned', () => expect(sources().length).toBeGreaterThan(8));
  it('no Math.random in src/', () => {
    expect(findInCode(/Math\s*\.\s*random|crypto\s*\.\s*getRandomValues|randomUUID/)).toEqual([]);
  });
  it('the runtime seals the random streams before the first frame is drawn', () => {
    const runtime = sources().find((file) => file.path === 'src/capture/drawn.ts');
    expect(runtime?.text).toMatch(/sealRandom\(\)/);
  });
});
