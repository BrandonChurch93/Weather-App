// LAB (kit/FAULTS.md rows 277 and 204): Wind's arrow as glass (src/world/stage/settings.ts, `ARROW`; geometry.ts, `bladeMesh` and
// `arrowBody`). Held here: the blade is a closed body of fourteen pieces inside its box, each piece facing out; the head is the blade with
// a stub of the shaft into its notch; the shaft narrows from tail to head and carries its boss at the hub the stage hands; the stage's
// hub is the whole arrow's middle. What the drawer draws is not held here (no card under test).
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { arrowBody, bladeMesh, triangles } from '../src/world/stage/geometry';
import { ARROW, ROD } from '../src/world/stage/settings';

const config = loadConfig();
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;

function arrowOf(layout: (typeof LAYOUTS)[number]) {
  const address = parseAddress('/wind?mode=capture', config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final' as const, capture: true, diagnostic: null };
  const frame = stageFrame({ address, format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
  const find = (id: string) => frame.objects.find((object) => object.id === id)!;
  return { shaft: find('wind.arrow'), head: find('wind.arrow.head') };
}

/** Every edge of the mesh, with corners welded by place, and how many pieces hold it. */
function edgeCounts(mesh: { positions: ArrayLike<number>; indices: ArrayLike<number> }): number[] {
  const name = (i: number) => [0, 1, 2].map((k) => mesh.positions[i * 3 + k].toFixed(7)).join(',');
  const counts = new Map<string, number>();
  for (let t = 0; t < mesh.indices.length; t += 3) for (let k = 0; k < 3; k += 1) {
    const key = [name(mesh.indices[t + k]), name(mesh.indices[t + ((k + 1) % 3)])].sort().join('|');
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.values()];
}

describe('LAB: the blade of Wind\'s arrow', () => {
  const wide = 0.06, long = 0.08, deep = 0.008, mesh = bladeMesh(wide, long, deep);

  it('is a closed body of fourteen pieces inside its box, its tip at the top and a barb at each lower corner', () => {
    expect(triangles(mesh)).toBe(14);
    expect(edgeCounts(mesh).every((count) => count === 2)).toBe(true);
    const P = mesh.positions;
    let top = -Infinity, low = Infinity, far = 0, thick = 0;
    for (let v = 0; v < P.length; v += 3) { top = Math.max(top, P[v + 1]); low = Math.min(low, P[v + 1]); far = Math.max(far, Math.abs(P[v])); thick = Math.max(thick, Math.abs(P[v + 2])); }
    expect(top).toBeCloseTo(long / 2, 6);
    expect(low).toBeCloseTo(-long / 2, 6);
    expect(far).toBeCloseTo(wide / 2, 6);
    expect(thick).toBeCloseTo(deep / 2, 6);
  });

  it('has every piece wound to face the way its corners\' normals do, each normal one long', () => {
    const P = mesh.positions, N = mesh.normals, I = mesh.indices;
    for (let t = 0; t < I.length; t += 3) {
      const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3];
      const u = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], v = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]];
      const own = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      for (const corner of [a, b, c]) {
        expect(Math.hypot(N[corner], N[corner + 1], N[corner + 2])).toBeCloseTo(1, 5);
        expect(own[0] * N[corner] + own[1] * N[corner + 1] + own[2] * N[corner + 2]).toBeGreaterThan(0);
      }
    }
  });
});

describe('LAB: the two bodies of Wind\'s arrow', () => {
  it('the head is the blade as wide and as long as its box, with a stub of the shaft from its foot into its notch', () => {
    for (const layout of LAYOUTS) {
      const { head } = arrowOf(layout);
      expect(typeof head.values[ROD.tipValue]).toBe('number');
      const mesh = arrowBody(head.box, true, 0.5, ROD.sides), P = mesh.positions;
      let top = -Infinity, low = Infinity, far = 0;
      for (let v = 0; v < P.length; v += 3) { top = Math.max(top, P[v + 1]); low = Math.min(low, P[v + 1]); far = Math.max(far, Math.abs(P[v])); }
      expect(top, layout).toBeCloseTo(head.box[1] / 2, 6);
      expect(low, layout).toBeCloseTo(-head.box[1] / 2, 6);
      expect(far, layout).toBeCloseTo(head.box[0] / 2, 6);
      expect(triangles(mesh), layout).toBeGreaterThan(14);
    }
  });

  it('the shaft narrows from its tail to the head and is widest at the boss, which stands at the hub the stage hands: the whole arrow\'s middle', () => {
    for (const layout of LAYOUTS) {
      const { shaft, head } = arrowOf(layout);
      const hub = Number(shaft.values[ARROW.hubValue]), long = shaft.box[1], thick = shaft.box[0];
      // The hub: half the whole arrow from the shaft's tail, as a share of the shaft.
      expect(hub, layout).toBeCloseTo((long + head.box[1]) / 2 / long, 12);
      const mesh = arrowBody(shaft.box, false, hub, ROD.sides), P = mesh.positions;
      let far = 0, at = 0, top = -Infinity, low = Infinity;
      for (let v = 0; v < P.length; v += 3) { if (Math.abs(P[v]) > far) { far = Math.abs(P[v]); at = P[v + 1]; } top = Math.max(top, P[v + 1]); low = Math.min(low, P[v + 1]); }
      expect(far, layout).toBeCloseTo((thick * ARROW.boss.wide) / 2, 6);
      expect(Math.abs(at - long * (hub - 0.5)), layout).toBeLessThan(thick);
      expect(top, layout).toBeCloseTo(long / 2, 6);
      expect(low, layout).toBeCloseTo(-long / 2, 6);
      expect(ARROW.shaft.tip).toBeLessThan(ARROW.shaft.foot);
    }
  });

  it('wears the rod\'s dress with its faces bent by their own radius, a long reach, no colour of its own and the pillars\' warm line', () => {
    expect(ARROW.part).toBe('wind-arrow');
    expect(ROD.parts).toContain(ARROW.part);
    // `clear` is a lab word of the dress that allows no dark streak: the arrow does not wear it.
    expect('clear' in ARROW.dress).toBe(false);
    expect(ARROW.dress.floorM).toBeLessThan(0.001);
    expect(ARROW.dress.reachM).toBeGreaterThanOrEqual(1);
    expect(ARROW.dress.absorbPerM).toEqual([0, 0, 0]);
    expect(ARROW.dress.rimTint).toEqual(ROD.domed.rimTint);
  });
});
