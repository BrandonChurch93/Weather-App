// The devices' mirror picture in the desk's top (`src/film/mirror.ts`).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { deskFront, mirrorCss, mirrorSoft } from '../src/film/mirror';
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

  // Restated Dec 12, 2026: the picture was held to 0.45 at the most ("faint"). MEASURED on the key, the iPad's mirror
  // picture near the desk's front edge is as bright as the lower part of its screen; it is never the whole of it.
  it('the picture is never as bright as the thing itself, and ends on the desk seen at rest', () => {
    expect(strength).toBeGreaterThan(0.1);
    expect(strength).toBeLessThanOrEqual(0.9);
    // Restated Dec 12, 2026: the pictures end on the desk's front edge (`DESK_ROOM.front`), which is seen at rest.
    expect(DESK_ROOM.surface.y + DESK_ROOM.front.depth).toBeLessThan(1080);
    expect(reach).toBeGreaterThan(DESK_ROOM.front.depth);
  });

  it('the desk ends toward the camera: a dark box below its front edge, and no mirror picture past it', () => {
    const { depth, colour, soft } = DESK_ROOM.front;
    const surface = { x: -100, y: 880, width: 3000, height: 1400 };
    const made = deskFront(surface, 1)!;
    expect(made.rect).toEqual({ x: -100, y: 880 + depth - soft, width: 3000, height: 1400 - depth + soft });
    expect(made.css).toContain(`rgba(${colour},0) 0px,rgba(${colour},1) ${soft}px`);
    // Carried by the camera: the edge is twice as far from the far edge on a desk pushed to twice its size.
    expect(deskFront({ ...surface, y: 600 }, 2)!.rect.y).toBe(600 + 2 * (depth - soft));
    expect(deskFront({ ...surface, height: 50 }, 1)).toBeNull();
    // The key: about 96 px at the key's scale, 1.27 times that at ours; dark below.
    expect(depth).toBeGreaterThanOrEqual(100);
    expect(depth).toBeLessThanOrEqual(140);
    expect(colour.split(',').map(Number).every((part) => part <= 8)).toBe(true);
    // A box on the line 892 with the desk ending at 1002: its picture is cut 110 px below the line, still seen there.
    const css = mirrorCss({ x: 0, y: 492, width: 200, height: 400 }, 892, 1, 1002);
    expect(css).toContain(`rgba(0,0,0,0) ${400 - 110}px,rgba(0,0,0,${(strength * (1 - 110 / reach) ** 2).toFixed(4)}) ${400 - 110}px`);
    // And a box whose picture would begin past the edge has none.
    expect(mirrorCss({ x: 0, y: 0, width: 200, height: 100 }, 250, 1, 300)).toBe('');
    // The softening box ends a little past the edge.
    const softened = mirrorSoft(surface, [{ x: 200, y: 877, width: 100, height: 15 }], 1, 1002)!;
    expect(softened.rect.y + softened.rect.height).toBe(1002 + DESK_ROOM.front.soft);
    expect(softened.rect.y + softened.rect.height).toBeGreaterThan(1002);
  });

  it('the pushed camera scales the reach with the desk', () => {
    const css = mirrorCss({ x: 0, y: 0, width: 200, height: 400 }, 400, 1.5);
    expect(css).toContain(`rgba(0,0,0,0) ${400 - reach * 1.5}px`);
  });

  it('the mirror pictures are softened below the lowest foot, over the whole desk, coming in with no line', () => {
    const { soft } = DESK_ROOM.mirror;
    expect(soft).toBeGreaterThanOrEqual(2);
    expect(soft).toBeLessThanOrEqual(16);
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

  it('the order on the desk: the screens\' light, then the stand and the feet, then the desk\'s front, then the devices', () => {
    // Dec 12, 2026: the screens' light was drawn over the stand, whose lower third went pale, most in the strike.
    const layer = readFileSync('src/film/layer.ts', 'utf8');
    const light = layer.indexOf("'desk-light'");
    const stand = layer.indexOf("'monitor-stand'");
    const front = layer.indexOf("'desk-front'");
    const soft = layer.indexOf("'desk-mirror-soft'");
    expect(light).toBeGreaterThan(0);
    expect(stand).toBeGreaterThan(light);
    expect(front).toBeGreaterThan(stand);
    expect(soft).toBeGreaterThan(front);
  });

  it('stills can lay the panes of an earlier recording, so the mirror is proved with lit panes (--panes-of)', () => {
    const tool = readFileSync('tools/film.mjs', 'utf8');
    expect(tool).toMatch(/const VALUES = \[[^\]]*'panes-of'/);
    expect(tool).toContain("const PANES_OF = stillsWanted && arg('panes-of') ? resolve(arg('panes-of')) : null;");
    expect(tool).toContain("file = join(PANES_OF ?? PANES, path.slice('/panes/'.length));");
  });

  // Dec 12, 2026, MEASURED on the key: one flat dark slab on a plate hardly wider than it, the plate lying on the
  // desk in front of its far edge.
  it('the monitor stands on the desk: its plate lies in front of the far edge, hardly wider than the slab', () => {
    const { neck, foot } = DESK_ROOM.stand;
    expect(foot.y).toBeGreaterThan(DESK_ROOM.surface.y);
    expect(foot.y + foot.height).toBeLessThan(DESK_ROOM.surface.y + DESK_ROOM.front.depth / 2);
    expect(neck.y + neck.height).toBeGreaterThanOrEqual(foot.y);
    expect(neck.y + neck.height).toBeLessThanOrEqual(foot.y + foot.height);
    expect(foot.width - neck.width).toBeLessThanOrEqual(16);
    // Dec 12, 2026, MEASURED on the key (seen from a little left): the plate is flush with the slab on the left and
    // stands out about 8 key px on the right; under it lies one dark pool, so the slab is mirrored from the plate's
    // own lower edge (it stands down to that edge, behind the plate).
    expect(foot.x).toBe(neck.x);
    expect(foot.width).toBeGreaterThan(neck.width);
    expect(neck.y + neck.height).toBe(foot.y + foot.height);
  });
});
