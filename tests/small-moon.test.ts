// The crescent's one make (src/world/small/moon.ts): what a drawer outside the small icons' folder asks for, and what
// this folder's own three uses go through.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { openEdges, volume } from '../src/world/family/geometry';
import { crescentMake, piecesOf, type Moment } from '../src/world/small';
import { crescentBody } from '../src/world/small/moon';
import { MOON, MOON_SHAPES } from '../src/world/small/settings';

const SPAN = 0.02;

describe('the small things: the crescent for another drawer', () => {
  it('the same input gives the same mesh and dress, and nothing of it reads a clock', () => {
    const a = crescentMake(SPAN, 'medium'), b = crescentMake(SPAN, 'medium');
    expect([...a.mesh.positions]).toEqual([...b.mesh.positions]);
    expect([...a.mesh.indices]).toEqual([...b.mesh.indices]);
    expect(a.dress).toEqual(b.dress);
    expect(a.at).toEqual(b.at);
    expect(readFileSync(join(__dirname, '../src/world/small/moon.ts'), 'utf8')).not.toMatch(/Math\.random|Date\.now|performance\.now/);
  });
  it('it is the Moon page title\'s make as it is: a closed body, outward, with the title\'s dress and no light of its own', () => {
    for (const scale of ['small', 'medium'] as const) {
      const made = crescentMake(SPAN, scale), title = crescentBody(SPAN, scale, 'title', MOON_SHAPES.title.size);
      expect(openEdges(made.mesh)).toBe(0);
      expect(volume(made.mesh)).toBeGreaterThan(0);
      expect([...made.mesh.positions]).toEqual([...title.mesh().positions]);
      expect(made.dress).toEqual(title.dress);
      expect(made.dress.inner).toBeUndefined();
      expect(made.at).toEqual(MOON.at);
    }
  });
  it('this folder\'s own title glyph is the same body, mirrored', () => {
    const pieces = piecesOf('clear-night', SPAN, 'small', 30, 'title')!, own = pieces[0].mesh(), made = crescentMake(SPAN, 'small');
    expect(pieces[0].pose({ loop: 0, px: 30, windMph: 0 } as Moment)).toMatchObject({ x: MOON.at[0], y: MOON.at[1], z: MOON.at[2] });
    expect([...own.positions]).toEqual([...made.mesh.positions]);
    const turned = crescentMake(SPAN, 'small', true);
    expect(turned.at[0]).toBe(-MOON.at[0]);
    expect(Math.min(...turned.mesh.positions.filter((_, i) => i % 3 === 0))).toBeCloseTo(-Math.max(...made.mesh.positions.filter((_, i) => i % 3 === 0)));
    expect(turned.dress.milk!.lobes.map((lobe) => -lobe[0])).toEqual(made.dress.milk!.lobes.map((lobe) => lobe[0]));
    expect(openEdges(turned.mesh)).toBe(0);
    expect(volume(turned.mesh)).toBeGreaterThan(0);
  });
  it('the file takes nothing from the family\'s drawer, so that drawer may import it with no cycle', () => {
    const text = readFileSync(join(__dirname, '../src/world/small/moon.ts'), 'utf8'), from = [...text.matchAll(/from '([^']+)'/g)].map((m) => m[1]);
    expect(from.sort()).toEqual(['../family/geometry', '../family/settings', '../glass/dress', './geometry', './settings']);
    for (const file of ['geometry.ts', 'settings.ts']) expect(readFileSync(join(__dirname, '../src/world/small', file), 'utf8')).not.toMatch(/from '\.\.\/family'|from '\.\.\/family\/index'|from '\.\/index'|from '\.'/);
  });
});
