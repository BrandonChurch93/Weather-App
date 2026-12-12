// The devices' mirror picture in the desk's top (`src/film/mirror.ts`).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { mirrorCss, mirrorSoft } from '../src/film/mirror';
import { DESK_ROOM } from '../src/film/settings';

describe('the desk mirrors what stands on it', () => {
  const { strength, reach } = DESK_ROOM.mirror;

  it('a box on the line is seen again right below it, strongest at the line and gone at the reach', () => {
    const css = mirrorCss({ x: 100, y: 500, width: 300, height: 400 }, 900, 1);
    expect(css).toContain('-webkit-box-reflect:below 0px ');
    // Gone `reach` px above the box's lower edge; at full strength on that edge.
    expect(css).toContain(`rgba(0,0,0,0) ${400 - reach}px`);
    expect(css).toContain(`rgba(0,0,0,${strength.toFixed(4)}) 400px`);
  });

  it('a box that ends above the line is seen twice that far below its own edge, and fainter', () => {
    const css = mirrorCss({ x: 0, y: 0, width: 200, height: 100 }, 130, 1);
    expect(css).toContain('below 60px ');
    const last = Number(/rgba\(0,0,0,([0-9.]+)\) 100px/.exec(css)![1]);
    expect(last).toBeGreaterThan(0);
    expect(last).toBeLessThan(strength);
  });

  it('nothing is drawn for a box that ends farther above the line than the reach (the monitor)', () => {
    expect(mirrorCss({ x: 0, y: 0, width: 200, height: 100 }, 100 + reach, 1)).toBe('');
    expect(mirrorCss({ x: 0, y: 0, width: 200, height: 100 }, 100 + 2 * reach, 2)).toBe('');
  });

  it('the picture is faint and ends on the desk seen at rest', () => {
    expect(strength).toBeGreaterThan(0.1);
    expect(strength).toBeLessThanOrEqual(0.45);
    expect(DESK_ROOM.surface.y + 12 + reach).toBeLessThanOrEqual(1080);
  });

  it('the pushed camera scales the reach with the desk', () => {
    const css = mirrorCss({ x: 0, y: 0, width: 200, height: 400 }, 400, 1.5);
    expect(css).toContain(`rgba(0,0,0,0) ${400 - reach * 1.5}px`);
  });

  it('the mirror pictures are softened below the lowest foot, over the whole desk, coming in with no line', () => {
    const { soft } = DESK_ROOM.mirror;
    expect(soft).toBeGreaterThanOrEqual(2);
    expect(soft).toBeLessThanOrEqual(8);
    const surface = { x: -100, y: 880, width: 3000, height: 1400 };
    const feet = [{ x: 200, y: 890, width: 100, height: 15 }, { x: 900, y: 872, width: 244, height: 20 }];
    const made = mirrorSoft(surface, feet, 1)!;
    // Below the lowest foot (905), never over a device.
    expect(made.rect.y).toBeGreaterThan(905);
    expect(made.rect.y).toBeLessThan(905 + soft);
    expect(made.rect.x).toBe(surface.x);
    expect(made.rect.width).toBe(surface.width);
    expect(made.rect.height).toBe(reach + 2 * soft);
    expect(made.css).toContain(`backdrop-filter:blur(${soft}px);`);
    expect(made.css).toContain(`rgba(0,0,0,0) 0px,rgba(0,0,0,1) ${2 * soft}px`);
    // Pushed by the camera, the blur grows with the desk.
    expect(mirrorSoft(surface, feet, 2)!.css).toContain(`backdrop-filter:blur(${2 * soft}px);`);
    expect(mirrorSoft(surface, [], 1)).toBeNull();
  });

  it('stills can lay the panes of an earlier recording, so the mirror is proved with lit panes (--panes-of)', () => {
    const tool = readFileSync('tools/film.mjs', 'utf8');
    expect(tool).toMatch(/const VALUES = \[[^\]]*'panes-of'/);
    expect(tool).toContain("const PANES_OF = stillsWanted && arg('panes-of') ? resolve(arg('panes-of')) : null;");
    expect(tool).toContain("file = join(PANES_OF ?? PANES, path.slice('/panes/'.length));");
  });
});
