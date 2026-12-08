import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// A pipeline stands through a step of level and through a change of the page's pixel ratio (`relevel`, fault 149).
// What its making fixes by either is set again there, so a pipeline that was stepped draws what one made fresh draws.
describe('a step of level or of pixel ratio on a standing pipeline', () => {
  const src = readFileSync(join(__dirname, '../src/world/pipeline.ts'), 'utf8');
  const relevel = src.slice(src.indexOf('  function relevel('), src.indexOf('  function drawPart('));

  it('hands the rain its level and the pixel ratio in force again (the floor of a mark, the veil by level)', () => {
    expect(relevel).toContain('relevelRain(rainOwn, { minDrawPx: config.camera.minDrawPx, pixelRatio: pr, layout, level });');
    // After the ratio in force is set: the floor is the layout's device px over it.
    expect(relevel.indexOf('relevelRain(')).toBeGreaterThan(relevel.indexOf('pr = passRatio('));
  });
});
