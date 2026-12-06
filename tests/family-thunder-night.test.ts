// I19 (Thunderstorm at night) on a plate: the lead's ruling of Dec 6, 2026, 10:14 AM MT, 4 (iii): "I19 at 2 draws (crescent and bolt one mesh 1,368, dark cloud 3,380, together 4,748 of 6,000): YES.
// A third draw: NO". METHOD line 244: a medium object is 6,000 triangles and 2 draws at the most.
import { describe, expect, it } from 'vitest';
import { dressOf, iconPieces, makeOf } from '../src/world/family';
import { triangleCount } from '../src/world/family/geometry';
import { GLASS } from '../src/world/glass/settings';
import { BOLT, BUDGET, BUILT_CODES, NIGHT_CLOUD, PLACES, PLATE_CODES, THUNDER_NIGHT } from '../src/world/family/settings';

const SPAN = 0.05;

describe('family-thunder-night: I19, the crescent and the bolt as one draw, the dark cloud the other', () => {
  it('is the family\'s on a plate and is not handed to the small things\' drawer', () => {
    expect((PLATE_CODES as readonly string[]).includes('I19')).toBe(true);
    expect(makeOf('I19')).toBe('built');
    expect((BUILT_CODES as readonly string[]).includes('I19')).toBe(false);
  });

  it('is two draws inside the table\'s triangles: the crescent and the bolt one mesh of two pieces, drawn first, then the dark cloud', () => {
    for (const scale of ['medium', 'small'] as const) {
      const pieces = iconPieces('I19', SPAN, scale, 'one');
      expect(pieces.map((piece) => piece.name)).toEqual(['moon-bolt', 'cloud']);
      expect(pieces.reduce((sum, piece) => sum + piece.draws, 0)).toBe(2);
      expect(pieces.reduce((sum, piece) => sum + piece.draws, 0)).toBeLessThanOrEqual(BUDGET.medium.draws);
      const [first] = pieces, [moon] = iconPieces('I09', SPAN, scale), [, bolt] = iconPieces('I17', SPAN, scale);
      // The mesh names a piece for every vertex: the crescent's are 0, the bolt's 1, and no third.
      expect(first.mesh.piece).toBeDefined();
      expect(new Set(first.mesh.piece!)).toEqual(new Set([0, 1]));
      expect(triangleCount(first.mesh)).toBe(triangleCount(moon.mesh) + triangleCount(bolt.mesh));
      expect(triangleCount(first.mesh)).toBe(2 * NIGHT_CLOUD.moon[scale].stations * NIGHT_CLOUD.moon[scale].around + 24);
    }
    const medium = iconPieces('I19', SPAN, 'medium');
    expect(triangleCount(medium[0].mesh)).toBe(1368);
    expect(triangleCount(medium[1].mesh)).toBe(3380);
    expect(medium.reduce((sum, piece) => sum + triangleCount(piece.mesh), 0)).toBe(4748);
    expect(4748).toBeLessThanOrEqual(BUDGET.medium.triangles);
    // The small is two draws as well, over METHOD's one for a small (the lead's ruling, 4 (ii): a cost entered against the table); its triangles are inside the small's.
    expect(iconPieces('I19', SPAN, 'small').reduce((sum, piece) => sum + triangleCount(piece.mesh), 0)).toBeLessThanOrEqual(BUDGET.small.triangles);
  });

  it('is one dress for the two pieces: the crescent\'s (I09\'s glass moon, its own light kept) with the bolt\'s pale body, each piece told its share of that body', () => {
    for (const scale of ['medium', 'small'] as const) {
      const [first, cloud] = iconPieces('I19', SPAN, scale), [moon] = iconPieces('I09', SPAN, scale), [, bolt] = iconPieces('I17', SPAN, scale);
      const dress = dressOf(first, scale), moons = dressOf(moon, scale), bolts = dressOf(bolt, scale);
      expect(dress.pieceLook).toBe(true);
      expect(moons.pieceLook).toBeUndefined(); expect(bolts.pieceLook).toBeUndefined(); expect(dressOf(cloud, scale).pieceLook).toBeUndefined();
      // The parts in the mesh's order, each at a place the icon names, each with a look.
      expect(first.parts!.map((part) => part.place)).toEqual(['moon', 'bolt']);
      expect(first.parts!.map((part) => part.look)).toEqual([[0, 1], [1, 1]]);
      expect(THUNDER_NIGHT.looks.moon[0]).toBe(0); // the crescent is clear glass: none of the bolt's pale body
      expect(THUNDER_NIGHT.looks.bolt[0]).toBe(1); // the bolt keeps its pale body whole
      // The crescent's dress, line for line, but for the body.
      for (const key of ['body', 'grade', 'floorM', 'reachM', 'blur', 'rim', 'rimThin', 'tube', 'arrival', 'edgeCoverPx'] as const) expect(dress[key], key).toEqual(moons[key]);
      // But the two the lead's note of 12:08 PM MT names (bright on its rim and dim within): less of the sky's mirror on its face and less of its own light within than I09's.
      expect(dress.sheen).toBe(THUNDER_NIGHT.moon.sheen); expect(dress.sheen!).toBeLessThan(moons.sheen!);
      expect(THUNDER_NIGHT.moon.lightShare).toBeLessThan(NIGHT_CLOUD.glass.lightShare);
      // The bolt's pale body: I17's, its one mass where the bolt stands in the icon's own space.
      const { lobes, sigmaPerM, tileM, ...same } = dress.milk!, { lobes: theirs, sigmaPerM: _s, tileM: _t, ...bolts17 } = bolts.milk!;
      expect(same).toEqual(bolts17);
      expect(lobes).toHaveLength(1); expect(theirs).toHaveLength(1);
      const at = PLACES.I19.bolt;
      expect(lobes[0].slice(0, 3)).toEqual([at[0] * SPAN, at[1] * SPAN, at[2] * SPAN]);
      expect(lobes[0][3] / tileM).toBeCloseTo(theirs[0][3] / bolts.milk!.tileM, 12);
      expect(sigmaPerM).toBeGreaterThan(0);
      // Its own light within: the moon's bands, no more than the glass's list holds.
      expect(first.inner!.lights(1).length).toBe(moon.inner!.lights(1).length);
      expect(first.inner!.lights(1).length).toBeLessThanOrEqual(GLASS.innerMost);
      // The cloud is I17's dark one, whole.
      expect(cloud.opacity).toBeUndefined();
      expect(cloud.milk!.bright).toBe(iconPieces('I17', SPAN, scale)[0].milk!.bright);
    }
  });

  it('stands inside the icon\'s span: the crescent behind the cloud\'s upper right, the bolt under the cloud\'s middle with its head in the cloud\'s foot', () => {
    const at = PLACES.I19, [first, cloud] = iconPieces('I19', 1, 'medium');
    expect(at.moon[2]).toBeLessThan(at.cloud[2]);
    expect(at.moon[0]).toBeGreaterThan(at.cloud[0]); expect(at.moon[1]).toBeGreaterThan(at.cloud[1]);
    expect(at.bolt[1]).toBeLessThan(at.cloud[1]);
    // The whole icon's box, from the meshes at their places, at a span of 1.
    let left = Infinity, right = -Infinity, foot = Infinity, top = -Infinity, cloudFoot = Infinity, boltTop = -Infinity;
    const box = (mesh: { positions: Float32Array; piece?: Float32Array }, place: (n: number) => readonly [number, number, number], each?: (y: number, n: number) => void) => {
      for (let v = 0; v < mesh.positions.length / 3; v++) {
        const n = mesh.piece ? mesh.piece[v] : 0, p = place(n), x = mesh.positions[v * 3] + p[0], y = mesh.positions[v * 3 + 1] + p[1];
        left = Math.min(left, x); right = Math.max(right, x); foot = Math.min(foot, y); top = Math.max(top, y); each?.(y, n);
      }
    };
    box(first.mesh, (n) => (n === 0 ? at.moon : at.bolt), (y, n) => { if (n === 1) boltTop = Math.max(boltTop, y); });
    box(cloud.mesh, () => at.cloud, (y) => { cloudFoot = Math.min(cloudFoot, y); });
    expect(left).toBeGreaterThanOrEqual(-0.5); expect(right).toBeLessThanOrEqual(0.5);
    expect(foot).toBeGreaterThanOrEqual(-0.5 - 1e-6); expect(top).toBeLessThanOrEqual(0.5);
    expect(boltTop).toBeGreaterThan(cloudFoot);
    expect(boltTop - cloudFoot).toBeLessThan(0.16);
    // The bolt is I17's own height at I17's own place under the icon's middle, so the two tips stand at the same height over the plate (the lead's note of 12:08 PM MT).
    expect(THUNDER_NIGHT.boltShare).toBe(BOLT.heightShare); expect(at.bolt[1]).toBe(PLACES.I17.bolt[1]);
  });
});
