// The Storm page's tower, the stage's second built body (src/world/stage/tower.ts; the lead's words of Dec 6, 2026, 3:29 PM
// and 4:50 PM MT; kit/spec/MOTION.md 8.3). Held here: the stage hands three pieces and the drawer reads them; each piece
// stands at its staged box (the dish taller by its own named share); the cloud inside is a short list of masses inside
// the glass; the dress is the glass's own with its vapour, its inner light and its forming; the balls are divided less
// at a small size's lower levels (fault 144); the part has a built drawer and its row says so.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { builtParts } from '../src/world';
import { LIGHTNING } from '../src/world/light/lightning';
import { TOWER } from '../src/world/stage/settings';
import { towerDress, towerFill, towerKey, towerLess, towerLobes, towerMesh, towerPieces, type TowerPiece } from '../src/world/stage/tower';

const config = loadConfig();
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
const VAPOUR_MOST = 8; // the vapour's own most lobes a box (its word of Dec 6, 2026: no more than its `NL`)

function staged(layout: (typeof LAYOUTS)[number], tier: 'final' | 'high' | 'medium' | 'low' = 'final') {
  const address = parseAddress('/storm?mode=capture', config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier, capture: tier === 'final', diagnostic: null };
  const frame = stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config });
  return { frame, pieces: towerPieces(frame.objects.filter((object) => object.part === 'storm-sculpture')) };
}
const named = (pieces: readonly TowerPiece[], name: TowerPiece['name']) => pieces.find((piece) => piece.name === name)!;
function bounds(positions: ArrayLike<number>) {
  let left = Infinity, right = -Infinity, low = Infinity, high = -Infinity;
  for (let v = 0; v < positions.length; v += 3) { left = Math.min(left, positions[v]); right = Math.max(right, positions[v]); low = Math.min(low, positions[v + 1]); high = Math.max(high, positions[v + 1]); }
  return { left, right, low, high };
}

describe('the tower: its pieces', () => {
  it('the stage hands the anvil, the column and the dish on every layout, and the drawer reads all three', () => {
    for (const layout of LAYOUTS) {
      const { frame, pieces } = staged(layout);
      expect(frame.objects.filter((object) => object.part === 'storm-sculpture').length, layout).toBe(3);
      expect(pieces.map((piece) => piece.name).sort(), layout).toEqual(['base', 'top', 'tower']);
    }
  });

  it('the dish alone is taller than its staged box, upward from the box\'s under side', () => {
    for (const layout of LAYOUTS) {
      const { frame, pieces } = staged(layout);
      for (const object of frame.objects.filter((one) => one.part === 'storm-sculpture')) {
        const piece = named(pieces, object.values[TOWER.pieceValue] as TowerPiece['name']);
        expect(piece.lowM).toBeCloseTo(object.at.position[1] - object.box[1] / 2, 12);
        expect(piece.tallM).toBeCloseTo(object.box[1] * (piece.name === 'base' ? TOWER.base.tallShare : 1), 12);
        expect(piece.wideM).toBe(object.box[0]);
      }
    }
  });

  it('an object that names no piece is left out, and a changed box is a new key', () => {
    const { frame, pieces } = staged('desktop');
    const objects = frame.objects.filter((object) => object.part === 'storm-sculpture');
    expect(towerPieces([{ ...objects[0], values: {} }])).toEqual([]);
    expect(towerKey(pieces)).not.toBe(towerKey(pieces.map((piece) => ({ ...piece, wideM: piece.wideM * 1.01 }))));
  });
});

describe('the tower: its bodies', () => {
  for (const layout of LAYOUTS) {
    const { pieces } = staged(layout);
    const top = named(pieces, 'top'), column = named(pieces, 'tower'), base = named(pieces, 'base');

    it(`${layout}: the anvil is as wide as its staged box and stands on the box's under side`, () => {
      const at = bounds(towerMesh(top, pieces).positions);
      expect(at.right - at.left).toBeGreaterThan(top.wideM * 0.97);
      expect(at.right - at.left).toBeLessThan(top.wideM * 1.03);
      expect(at.low).toBeGreaterThan(top.lowM - top.tallM * 0.05);
      expect(at.low).toBeLessThan(top.lowM + top.tallM * 0.25);
      // Its top stands at the box's top within its uneven balls' rise.
      expect(at.high).toBeGreaterThan(top.lowM + top.tallM * 0.8);
      expect(at.high).toBeLessThan(top.lowM + top.tallM * 1.25);
    });

    it(`${layout}: the column stands on the dish's floor, runs into the anvil and is widest at its foot`, () => {
      const lobes = towerLobes(column, pieces).lobes, at = bounds(towerMesh(column, pieces).positions);
      const floor = base.lowM + base.tallM * (1 - TOWER.base.sunkShare);
      expect(at.low).toBeGreaterThan(floor - column.tallM * 0.03);
      expect(at.low).toBeLessThan(floor + column.tallM * 0.03);
      expect(at.high).toBeGreaterThan(top.lowM);
      expect(at.high).toBeLessThan(top.lowM + top.tallM);
      expect(at.right - at.left).toBeGreaterThan(column.wideM * TOWER.column.wideShare * 0.97);
      expect(at.right - at.left).toBeLessThan(column.wideM * TOWER.column.wideShare * 1.03);
      expect(lobes.length).toBe(TOWER.column.levels * TOWER.column.around);
      // The foot's ring reaches further out than a ring half way up.
      const reach = (level: number) => Math.max(...lobes.slice(level * TOWER.column.around, (level + 1) * TOWER.column.around).map((lobe) => Math.hypot(lobe[0], lobe[2]) + lobe[3]));
      expect(reach(0)).toBeGreaterThan(reach(Math.floor(TOWER.column.levels / 2)) * 1.15);
      expect(reach(TOWER.column.levels - 1)).toBeGreaterThan(reach(Math.floor(TOWER.column.levels / 2)) * 1.05);
    });

    it(`${layout}: the dish is as wide and as tall as its piece, turned about the axis`, () => {
      const at = bounds(towerMesh(base, pieces).positions);
      expect(at.right - at.left).toBeCloseTo(base.wideM, 6);
      expect(at.low).toBeCloseTo(base.lowM, 6);
      expect(at.high).toBeCloseTo(base.lowM + base.tallM, 6);
    });

    it(`${layout}: every normal is one long and every ball is whole (its corners a whole count of triangles)`, () => {
      for (const piece of pieces) {
        const mesh = towerMesh(piece, pieces);
        expect(mesh.indices.length % 3).toBe(0);
        expect(mesh.positions.length).toBe(mesh.normals.length);
        for (let v = 0; v < mesh.normals.length; v += 3) expect(Math.hypot(mesh.normals[v], mesh.normals[v + 1], mesh.normals[v + 2])).toBeCloseTo(1, 4);
      }
    });
  }
});

describe('the tower: the cloud inside and the dress', () => {
  it('the fill is a short list of large masses inside the glass, never the glass\'s own balls', () => {
    for (const layout of LAYOUTS) {
      const { pieces } = staged(layout);
      const top = named(pieces, 'top'), column = named(pieces, 'tower');
      const anvil = towerFill(top, pieces), up = towerFill(column, pieces);
      expect(anvil.length).toBe(TOWER.inside.anvil.count);
      expect(up.length).toBe(TOWER.inside.column.count);
      expect(anvil.length + up.length).toBeGreaterThan(VAPOUR_MOST - 1 - 1);
      expect(Math.max(anvil.length, up.length)).toBeLessThanOrEqual(VAPOUR_MOST);
      for (const [x, y, z, r] of anvil) { expect(Math.abs(x) + r).toBeLessThan(top.wideM / 2); expect(y - r).toBeGreaterThan(top.lowM); expect(y + r).toBeLessThan(top.lowM + top.tallM); expect(z).toBe(0); }
      for (const [x, y, z, r] of up) { expect([x, z]).toEqual([0, 0]); expect(r).toBeLessThan((column.wideM * TOWER.column.wideShare) / 2); expect(y).toBeGreaterThan(column.lowM); expect(y).toBeLessThan(top.lowM); }
      expect(towerFill(named(pieces, 'base'), pieces)).toEqual([]);
      expect(towerLobes(top, pieces).lobes.length).toBeGreaterThan(anvil.length * 4);
    }
  });

  it('the bubbles are solid glass at the full grade with the dress\'s own vapour, the lightning\'s own inner light and a forming; the dish has no vapour', () => {
    const { pieces } = staged('desktop');
    for (const name of ['top', 'tower'] as const) {
      const dress = towerDress(named(pieces, name), pieces);
      expect(dress.body).toBe('solid');
      expect(dress.grade).toBe('full');
      expect(dress.milk?.lobes).toEqual(towerFill(named(pieces, name), pieces));
      expect(dress.milk?.bright).toBe(TOWER.inside.bright);
      expect(dress.inner).toEqual({ own: LIGHTNING.rgb });
      expect(dress.arrival).toEqual({});
      expect(dress.absorbPerM).toEqual(TOWER.glass.absorbPerM);
      expect(dress.rimTint).toEqual([TOWER.linesLevel, TOWER.linesLevel, TOWER.linesLevel]);
    }
    const dish = towerDress(named(pieces, 'base'), pieces);
    expect(dish.body).toBe('solid');
    expect(dish.milk).toBeUndefined();
    expect(dish.inner).toBeUndefined();
    expect(dish.arrival).toEqual({});
    expect(dish.absorbPerM).toEqual(TOWER.base.absorbPerM);
  });
});

describe('the tower: its triangles by size and level (fault 144)', () => {
  const count = (layout: (typeof LAYOUTS)[number], tier: 'final' | 'high' | 'medium' | 'low') => {
    const { pieces } = staged(layout), less = towerLess({ layout, tier });
    return pieces.reduce((sum, piece) => sum + towerMesh(piece, pieces, less).indices.length / 3, 0);
  };

  it('no ball is divided less in capture or at `high`; at `medium` and `low` the size\'s own row', () => {
    for (const layout of LAYOUTS) for (const tier of ['final', 'high'] as const) expect(towerLess({ layout, tier })).toEqual(TOWER.less.none);
    for (const layout of LAYOUTS) for (const tier of ['medium', 'low'] as const) expect(towerLess({ layout, tier })).toEqual(TOWER.less[layout][tier]);
    expect(TOWER.less.desktop.medium).toEqual(TOWER.less.none);
  });

  it('the counts, whole and at the lower levels', () => {
    const whole = { desktop: count('desktop', 'final'), ipad: count('ipad', 'final'), iphone: count('iphone', 'final') };
    for (const layout of LAYOUTS) expect(count(layout, 'high'), layout).toBe(whole[layout]);
    const lower = Object.fromEntries(LAYOUTS.map((layout) => [layout, { medium: count(layout, 'medium'), low: count(layout, 'low') }]));
    expect(whole).toEqual(WHOLE);
    expect(lower).toEqual(LOWER);
    for (const layout of LAYOUTS) expect(lower[layout].low).toBeLessThanOrEqual(lower[layout].medium);
    expect(lower.ipad.low).toBeLessThan(whole.ipad * 0.55);
    expect(lower.iphone.medium).toBeLessThan(whole.iphone * 0.55);
    for (const layout of LAYOUTS) for (const tier of ['medium', 'low'] as const) expect(TOWER.detail.tower - TOWER.less[layout][tier].tower, `${layout} ${tier}`).toBeGreaterThanOrEqual(1);
  });
});
// The tower's mesh as counted on Dec 6, 2026 (the report's numbers; a frame draws it in three passes): every ball whole,
// and at `medium` and `low`.
const WHOLE = { desktop: 35752, ipad: 35752, iphone: 31272 };
const LOWER = { desktop: { medium: 35752, low: 17852 }, ipad: { medium: 22752, low: 17852 }, iphone: { medium: 15332, low: 13232 } };

describe('the tower: its row', () => {
  it('has a built drawer, drawn before the rod, and parts/PARTS.json says built and names the drawer\'s file', () => {
    const built = builtParts();
    expect(built).toContain('storm-sculpture');
    expect(built.indexOf('storm-sculpture')).toBeLessThan(built.indexOf('rod'));
    const row = (JSON.parse(readFileSync(join(__dirname, '..', 'parts/PARTS.json'), 'utf8')) as { parts: { name: string; state: string; file: string; says: string }[] }).parts.find((part) => part.name === 'storm-sculpture');
    expect(row?.state).toBe('built');
    expect(row?.file).toBe('src/world/stage/tower.ts');
    expect(row?.says).toMatch(/first version/i);
  });
});
