// The bell jars of Places (src/world/land/domes.ts; kit/spec/MOTION.md 7.5 and 12.6, approved 16): the family's lathe by
// import, a jar as wide and as high as the stage's box, closed, its faces counter-clockwise with their normals outward.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { domeMesh } from '../src/world/land/domes';
import { DOMES } from '../src/world/land/settings';
import { builtParts } from '../src/world';

// The stage's box of a jar (src/scenes/places/index.ts): the config's width and the setting's share of it, metres.
const WIDTH = 0.84, HEIGHT = 0.84 * 1.655;

describe('the bell jars of Places', () => {
  const mesh = domeMesh(WIDTH, HEIGHT);
  const P = mesh.positions, N = mesh.normals, I = mesh.indices;

  it('a jar fills its box about the box\'s middle: a straight wall as wide as the box under a half ball', () => {
    let low = Infinity, high = -Infinity, wide = 0;
    for (let v = 0; v < P.length; v += 3) { low = Math.min(low, P[v + 1]!); high = Math.max(high, P[v + 1]!); wide = Math.max(wide, Math.hypot(P[v]!, P[v + 2]!)); }
    // The face under the foot lies in the plate, `footShare` of the radius under the box.
    expect(low).toBeCloseTo(-HEIGHT / 2 - (WIDTH / 2) * DOMES.footShare, 6);
    expect(high).toBeCloseTo(HEIGHT / 2, 6);
    expect(wide).toBeCloseTo(WIDTH / 2, 6);
    // Under the half ball's foot every ring of the wall is at the full radius; over it each point lies on the ball.
    const foot = HEIGHT / 2 - WIDTH / 2;
    for (let v = 0; v < P.length; v += 3) {
      const r = Math.hypot(P[v]!, P[v + 2]!), y = P[v + 1]!;
      if (y > foot + 1e-6) expect(Math.hypot(r, y - foot)).toBeCloseTo(WIDTH / 2, 5);
      else if (y > -HEIGHT / 2 + 1e-6) expect(r).toBeCloseTo(WIDTH / 2, 6);
    }
  });

  it('it is open under its foot alone (every edge is shared by two faces, once each way, but the lowest ring\'s, which have one face each), with unit normals that look outward and faces counter-clockwise', () => {
    const edges = new Map<string, number>();
    let open = 0;
    for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) { const key = `${I[t + e]} ${I[t + ((e + 1) % 3)]}`; edges.set(key, (edges.get(key) ?? 0) + 1); }
    for (const [key, count] of edges) {
      expect(count, key).toBe(1);
      const [from, to] = key.split(' ').map(Number) as [number, number];
      const rim = P[from * 3 + 1]! < -HEIGHT / 2 - 1e-9 && P[to * 3 + 1]! < -HEIGHT / 2 - 1e-9;
      if (rim) open++;
      expect(edges.get(key.split(' ').reverse().join(' ')), key).toBe(rim ? undefined : 1);
    }
    expect(open).toBe(DOMES.steps);
    for (let v = 0; v < N.length; v += 3) expect(Math.hypot(N[v]!, N[v + 1]!, N[v + 2]!)).toBeCloseTo(1, 5);
    for (let t = 0; t < I.length; t += 3) {
      const [a, b, c] = [I[t]! * 3, I[t + 1]! * 3, I[t + 2]! * 3];
      const u = [P[b]! - P[a]!, P[b + 1]! - P[a + 1]!, P[b + 2]! - P[a + 2]!], w = [P[c]! - P[a]!, P[c + 1]! - P[a + 1]!, P[c + 2]! - P[a + 2]!];
      const face = [u[1]! * w[2]! - u[2]! * w[1]!, u[2]! * w[0]! - u[0]! * w[2]!, u[0]! * w[1]! - u[1]! * w[0]!];
      const middle = [(P[a]! + P[b]! + P[c]!) / 3, (P[a + 1]! + P[b + 1]! + P[c + 1]!) / 3, (P[a + 2]! + P[b + 2]! + P[c + 2]!) / 3];
      // Outward: away from the jar's axis on the wall and the ball, downward under the foot.
      const out = middle[1]! < -HEIGHT / 2 + 1e-9 ? [0, -1, 0] : [middle[0]!, Math.max(0, middle[1]! - (HEIGHT / 2 - WIDTH / 2)), middle[2]!];
      expect(face[0]! * out[0]! + face[1]! * out[1]! + face[2]! * out[2]!, `face ${t / 3}`).toBeGreaterThan(0);
      for (const v of [a, b, c]) expect(N[v]! * face[0]! + N[v + 1]! * face[1]! + N[v + 2]! * face[2]!, `face ${t / 3}`).toBeGreaterThan(0);
    }
  });

  it('a jar is the triangles its settings say, and five are far under the stage\'s share', () => {
    expect(I.length / 3).toBe(DOMES.steps * (2 * DOMES.arc + 1));
    expect((5 * I.length) / 3).toBeLessThan(10000);
  });

  it('the part `domes` has a drawer, and the drawer holds no text of its own and no form but the family\'s lathe', () => {
    expect(builtParts()).toContain('domes');
    const text = readFileSync('src/world/land/domes.ts', 'utf8');
    expect(text).toMatch(/import \{ lathe \} from '\.\.\/family\/geometry'/);
    expect(text).toMatch(/dressGlass\(/);
    expect(text).not.toMatch(/glsl|gl_Position|gl_FragColor|ShaderMaterial/);
  });

  it('a jar leaves and comes by an eased share: the rim, far over white, is not plain on the last frame before it is gone', () => {
    // Dec 12, 2026, Places to Now: by the bare share the jars not chosen stood plain at 0.067 (instant 116 of 240) and were gone at 120.
    expect(DOMES.ease).toBeGreaterThanOrEqual(2);
    expect(0.067 ** DOMES.ease).toBeLessThan(0.005);
    expect(1 ** DOMES.ease).toBe(1);
    expect(readFileSync('src/world/land/domes.ts', 'utf8')).toContain('Math.max(a.vapour, a.glass) ** DOMES.ease * a.opacity');
  });
});
