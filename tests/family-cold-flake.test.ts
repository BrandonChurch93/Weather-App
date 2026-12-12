// THE FORM OF I32'S LARGE FLAKE (the lead's fault row of Dec 11, 2026, 7:03 PM MT: "the approved cuts are glossy glass with vapour; ours are thin pale matte outlines"; the approved cut Free cold
// 512x512). Until Dec 12, 2026 Cold's flake was I20's small flake drawn large: arms falling from 0.12 to 0.06 of half its height, one pair of twigs an arm, a matte pale body. Held here: at the
// medium scale the cut's form (FLAKE.large: arms as wide at the tip as at the hub, two pairs of twigs an arm, the short pair nearer the hub) in the ribbons' gloss; at the small scale the make it
// had (the cut's form stood there as broken outlines); I20's and I21's own flakes are as they were; the mesh is closed and stays inside its own height.
import { describe, expect, it } from 'vitest';
import { flakeMesh, openEdges } from '../src/world/family/geometry';
import { dressOf, iconPieces } from '../src/world/family/index';
import { COLD, FLAKE, GLOSS } from '../src/world/family/settings';

const SPAN = 0.05, H = SPAN * COLD.flakeShare, L = H / 2, G = FLAKE.large;
const box = (positions: ArrayLike<number>) => { let x = 0, y = 0; for (let n = 0; n < positions.length; n += 3) { x = Math.max(x, Math.abs(positions[n])); y = Math.max(y, Math.abs(positions[n + 1])); } return { x, y }; };
const flake = (scale: 'medium' | 'small') => iconPieces('I32', SPAN, scale, 'one').find((piece) => piece.name === 'flakes')!;

describe('I32\'s large flake: the cut\'s form', () => {
  it('fat even arms and two pairs of twigs, the short pair nearer the hub; fatter than I20\'s make', () => {
    expect(G.tipShare / G.footShare).toBeGreaterThan(0.85);
    expect(G.footShare).toBeGreaterThan((FLAKE.footShare + FLAKE.tipShare) / 2);
    expect(G.twigs).toHaveLength(2);
    expect(G.twigs[0][0]).toBeLessThan(G.twigs[1][0]);
    expect(G.twigs[0][1]).toBeLessThan(G.twigs[1][1]);
    // A twig is thinner than its arm and never reaches past the arm's own tip.
    expect(G.twigShare).toBeLessThan(G.tipShare);
    for (const [at, long] of G.twigs) expect(at + long * Math.cos((FLAKE.twigDeg * Math.PI) / 180)).toBeLessThan(1);
  });

  it('the medium mesh is the cut\'s form, closed, inside its own height; the small mesh is the make it had; I20\'s flake is as it was', () => {
    const medium = flakeMesh(H, 'medium', true), small = flakeMesh(H, 'small', true), plain = flakeMesh(H, 'medium');
    for (const mesh of [medium, small, plain]) expect(openEdges(mesh)).toBe(0);
    for (const mesh of [medium, plain]) expect(box(mesh.positions).y).toBeLessThanOrEqual(L * 1.0001);
    // The make it had: its arms' round ends, `heft` times as thick, stand a little past the height, as they did.
    expect(box(small.positions).y).toBeLessThanOrEqual(L * (1 + FLAKE.tipShare));
    // More tubes at the medium scale (an arm and four twigs an arm); the make it had is I20's small arms with the medium twigs.
    expect(medium.positions.length).toBeGreaterThan(plain.positions.length);
    expect(small.positions.length / (1 + 2 * FLAKE.twigs.medium.length)).toBe(flakeMesh(H, 'small').positions.length);
    expect(iconPieces('I32', SPAN, 'medium', 'one').find((piece) => piece.name === 'flakes')!.mesh.positions.length).toBe(medium.positions.length);
    expect(flake('small').mesh.positions.length).toBe(small.positions.length);
  });

  it('wears the ribbons\' gloss at the medium scale alone', () => {
    const medium = dressOf(flake('medium'), 'medium') as { tube?: unknown; blur?: number }, small = dressOf(flake('small'), 'small') as { tube?: unknown };
    expect(medium.tube).toEqual(GLOSS.ribbon.tube);
    expect(small.tube).toBeUndefined();
  });
});
