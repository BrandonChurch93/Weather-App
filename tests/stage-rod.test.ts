// The Storm page's rod, the stage's first built body (src/world/stage/; the lead's grant of Dec 6, 2026, 3:08 PM MT;
// kit/spec/MOTION.md 8.3 and 12.8; kit/spec/SCREENS.md section 4 and R28). Held here: the body is a closed mesh that looks
// outward and stands inside its staged box but for its collars; the marks the stage hands are the marks the Storm page's
// type is placed by; the part has a built drawer and its row says so.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { cameraConfig } from '../src/scenes/camera';
import { rodMarkShares } from '../src/scenes/storm';
import { ROD_WIDTH_M } from '../src/scenes/storm/settings';
import { rodMarks } from '../src/ui/screens/group3/storm';
import { builtParts } from '../src/world';
import { rodMesh, rodProfile, triangles } from '../src/world/stage/geometry';
import { marksOf, rodDress, rodKey, rodShape } from '../src/world/stage';
import { ROD } from '../src/world/stage/settings';

const config = loadConfig();
const HEIGHT = cameraConfig(config).heroes.rod.heightM;
const RADIUS = ROD_WIDTH_M / 2;
const SHOWCASE_TOP_FT = 50000; // kit/spec/SCREENS.md section 4: the showcase storm's top
const FIVE = rodMarkShares(SHOWCASE_TOP_FT);

describe('the rod: its marks', () => {
  it('the showcase rod carries five marks, the round heights and the top at the rod\'s own top', () => {
    expect(FIVE).toEqual([0.2, 0.4, 0.6, 0.8, 1]);
  });

  it('are the marks the Storm page writes, for every top tried', () => {
    for (const top of [50000, 42000, 38000, 51000, 53999, 54000, 14000, 13999, 9000, 600]) {
      const written = rodMarks({ text: `${top} ft`, spoken: '', raw: top } as never).map((mark) => mark.ft / top).sort((a, b) => a - b);
      expect(rodMarkShares(top), `top ${top}`).toEqual(written);
    }
  });

  it('no top, no marks', () => {
    for (const top of [undefined, null, 'high', 0, -5, Number.NaN]) expect(rodMarkShares(top)).toEqual([]);
  });

  it('the stage hands the marks on the rod as `values.marks`, and none while no value states the top', () => {
    const address = parseAddress('/storm?mode=capture', config);
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final' as const, capture: true, diagnostic: null };
      const at = (values: unknown) => stageFrame({ address, format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: values as never, config }).objects.filter((object) => object.part === 'rod');
      const bare = at(null);
      expect(bare.map((rod) => rod.id), layout).toEqual(['storm.rod']);
      expect(marksOf(bare[0])).toEqual([]);
      const told = at({ get: (name: string) => (name === 'storm.top' ? { text: '50,000 ft', spoken: '', raw: SHOWCASE_TOP_FT } : undefined), ids: () => [] });
      expect(marksOf(told[0]), layout).toEqual(FIVE);
      expect(told[0].box).toEqual([ROD_WIDTH_M, HEIGHT, ROD_WIDTH_M]);
      expect(rodKey(told[0])).not.toBe(rodKey(bare[0]));
    }
  });
});

describe('the rod: its body', () => {
  const mesh = rodMesh(RADIUS, HEIGHT, FIVE);
  const P = mesh.positions, N = mesh.normals, I = mesh.indices;

  it('is one closed mesh: every edge is shared by two triangles, once each way', () => {
    const edges = new Map<string, number>();
    for (let t = 0; t < I.length; t += 3) {
      for (const [a, b] of [[I[t], I[t + 1]], [I[t + 1], I[t + 2]], [I[t + 2], I[t]]]) {
        expect(a).not.toBe(b);
        edges.set(`${a}>${b}`, (edges.get(`${a}>${b}`) ?? 0) + 1);
      }
    }
    for (const [edge, count] of edges) {
      const [a, b] = edge.split('>');
      expect(count, edge).toBe(1);
      expect(edges.get(`${b}>${a}`), edge).toBe(1);
    }
    expect(triangles(mesh)).toBe(I.length / 3);
  });

  it('looks outward: every face and every vertex normal points away from the body', () => {
    let volume = 0;
    for (let t = 0; t < I.length; t += 3) {
      const [a, b, c] = [I[t], I[t + 1], I[t + 2]].map((v) => [P[3 * v], P[3 * v + 1], P[3 * v + 2]]);
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const face = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      volume += (a[0] * face[0] + a[1] * face[1] + a[2] * face[2]) / 6;
      for (const v of [I[t], I[t + 1], I[t + 2]]) expect(face[0] * N[3 * v] + face[1] * N[3 * v + 1] + face[2] * N[3 * v + 2]).toBeGreaterThan(0);
    }
    // The volume of a plain rod of this radius and height, within the roundings and the collars.
    const plain = Math.PI * RADIUS * RADIUS * HEIGHT;
    expect(volume).toBeGreaterThan(plain * 0.97);
    expect(volume).toBeLessThan(plain * 1.03);
    for (let v = 0; v < N.length; v += 3) expect(Math.hypot(N[v], N[v + 1], N[v + 2])).toBeCloseTo(1, 5);
  });

  it('stands inside its staged box, its foot and top on the box\'s, and only the collars stand out of it', () => {
    let low = Infinity, high = -Infinity, widest = 0;
    for (let v = 0; v < P.length; v += 3) { low = Math.min(low, P[v + 1]); high = Math.max(high, P[v + 1]); widest = Math.max(widest, Math.hypot(P[v], P[v + 2])); }
    expect(low).toBeCloseTo(-HEIGHT / 2, 6);
    expect(high).toBeCloseTo(HEIGHT / 2, 6);
    expect(widest).toBeCloseTo(RADIUS * (1 + ROD.collarOutShare), 6);
    const out = rodProfile(RADIUS, HEIGHT, FIVE).filter(([r]) => r > RADIUS + 1e-9);
    expect(out.length).toBe(FIVE.length * (ROD.collarSteps - 1));
    // A collar is centred on its mark, but the top's is held under the top's rounding.
    const tall = RADIUS * ROD.collarTallShare;
    for (const share of FIVE.slice(0, -1)) {
      const y = -HEIGHT / 2 + HEIGHT * share;
      expect(out.some(([, h]) => Math.abs(h - y) <= tall / 2), `mark ${share}`).toBe(true);
    }
    expect(Math.max(...out.map(([, h]) => h))).toBeLessThan(HEIGHT / 2 - RADIUS * ROD.topRoundShare);
    expect(rodProfile(RADIUS, HEIGHT, []).every(([r]) => r <= RADIUS + 1e-12)).toBe(true);
  });

  it('is dressed as clear solid glass bent by its own radius, and can form', () => {
    expect(rodDress(RADIUS)).toEqual({ body: 'solid', grade: 'full', floorM: RADIUS, arrival: { radiusM: RADIUS } });
    expect(mesh.radius).toBe(RADIUS);
  });
});

describe('the rod: fewer faces and points by size and level (fault 144)', () => {
  const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;

  it('whole in every capture and at Desktop\'s `high` and `medium`; fewer where it stands narrow, fewest at a small size\'s `low`', () => {
    for (const layout of LAYOUTS) expect(rodShape({ layout, tier: 'final' }), layout).toBe(ROD);
    for (const tier of ['high', 'medium']) {
      expect(rodShape({ layout: 'desktop', tier })).toBe(ROD);
      for (const layout of ['ipad', 'iphone']) expect(rodShape({ layout, tier }), layout).toBe(ROD.less.fewer);
    }
    expect(rodShape({ layout: 'desktop', tier: 'low' })).toBe(ROD.less.fewer);
    for (const layout of ['ipad', 'iphone']) expect(rodShape({ layout, tier: 'low' }), layout).toBe(ROD.less.fewest);
  });

  it('each lesser rod is still one closed mesh as wide and as tall as the whole one, with a collar at each mark', () => {
    for (const shape of [ROD.less.fewer, ROD.less.fewest]) {
      const mesh = rodMesh(RADIUS, HEIGHT, FIVE, shape), P = mesh.positions, I = mesh.indices;
      const edges = new Map<string, number>();
      for (let t = 0; t < I.length; t += 3) for (const [a, b] of [[I[t], I[t + 1]], [I[t + 1], I[t + 2]], [I[t + 2], I[t]]]) edges.set(`${a}>${b}`, (edges.get(`${a}>${b}`) ?? 0) + 1);
      for (const [edge, count] of edges) {
        const [a, b] = edge.split('>');
        expect(count, edge).toBe(1);
        expect(edges.get(`${b}>${a}`), edge).toBe(1);
      }
      let low = Infinity, high = -Infinity, widest = 0;
      for (let v = 0; v < P.length; v += 3) { low = Math.min(low, P[v + 1]); high = Math.max(high, P[v + 1]); widest = Math.max(widest, Math.hypot(P[v], P[v + 2])); }
      expect(low).toBeCloseTo(-HEIGHT / 2, 6);
      expect(high).toBeCloseTo(HEIGHT / 2, 6);
      expect(widest).toBeGreaterThan(RADIUS * (1 + ROD.collarOutShare * 0.8));
      expect(rodProfile(RADIUS, HEIGHT, FIVE, shape).filter(([r]) => r > RADIUS + 1e-9).length).toBe(FIVE.length * (shape.collarSteps - 1));
    }
  });

  it('the counts: the whole rod, the fewer and the fewest (a frame draws the rod in three passes)', () => {
    expect(triangles(rodMesh(RADIUS, HEIGHT, FIVE))).toBe(3680);
    expect(triangles(rodMesh(RADIUS, HEIGHT, FIVE, ROD.less.fewer))).toBe(1536);
    expect(triangles(rodMesh(RADIUS, HEIGHT, FIVE, ROD.less.fewest))).toBe(800);
  });
});

describe('the rod: its row', () => {
  it('has a built drawer, and parts/PARTS.json says built and names the drawer\'s file', () => {
    expect(builtParts()).toContain('rod');
    const row = (JSON.parse(readFileSync(join(__dirname, '..', 'parts/PARTS.json'), 'utf8')) as { parts: { name: string; state: string; file: string }[] }).parts.find((part) => part.name === 'rod');
    expect(row?.state).toBe('built');
    expect(row?.file).toBe('src/world/stage/index.ts');
  });
});
