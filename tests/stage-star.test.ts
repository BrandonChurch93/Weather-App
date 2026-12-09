// The Moon's glass stars (kit/spec/MOTION.md 6.5; the lead's ruling of Dec 8, 2026, 6:36 PM MT: the stars built, in place of
// three stand-in boxes). Held here: the part is built, in the stage's file, and drawn after the family's ball; the stage hands
// three boxes, each its own turn of the loop; the body is a closed star of eight points as wide as its box, by the measured
// reaches; the dress is the pillars' with a light of its own; the heart brightens once a loop by the kit's share.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import type { WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { MOON_STARS, MOON_STARS_PHONE } from '../src/scenes/instruments.settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { builtParts } from '../src/world';
import { rodDress, starCore, starDress } from '../src/world/stage';
import { starBody, triangles } from '../src/world/stage/geometry';
import { ROD, STAR } from '../src/world/stage/settings';

const config = loadConfig();
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;

function staged(layout: (typeof LAYOUTS)[number]): readonly WorldObject[] {
  const address = parseAddress('/moon?mode=capture', config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final' as const, capture: true, diagnostic: null };
  return stageFrame({ address, format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config }).objects;
}

describe('the Moon\'s stars: the part', () => {
  it('is built, its row names the stage\'s file, and it is drawn after the ball it stands in', () => {
    const rows = (JSON.parse(readFileSync(join(__dirname, '..', 'parts/PARTS.json'), 'utf8')) as { parts: { name: string; state: string; file: string }[] }).parts;
    const row = rows.find((one) => one.name === STAR.part);
    expect(STAR.part).toBe('moon-stars');
    expect(row?.state).toBe('built');
    expect(row?.file).toBe('src/world/stage/index.ts');
    const built = builtParts();
    expect(built).toContain(STAR.part);
    expect(built.indexOf(STAR.part)).toBeGreaterThan(built.indexOf('moon-ball'));
  });

  it('the stage hands the layout\'s own table of cubes (three, and four on iPhone), each its own turn of the loop, evenly spaced', () => {
    for (const layout of LAYOUTS) {
      const table = layout === 'iphone' ? MOON_STARS_PHONE : MOON_STARS;
      const stars = staged(layout).filter((object) => object.part === STAR.part);
      expect(stars.length, layout).toBe(table.length);
      stars.forEach((star, index) => {
        expect(star.box[0], layout).toBe(star.box[1]);
        expect(star.values.phase, layout).toBeCloseTo(index / table.length, 12);
        expect(star.at.rotation, layout).toEqual(table[index]!.turn ?? [0, 0, 0]);
      });
    }
    expect(MOON_STARS.length).toBe(3);
    expect(MOON_STARS_PHONE.length).toBe(4);
  });

  it('iPhone\'s three are the one table\'s stars at their one real size, in their own places (kit/spec/MOTION.md line 1523)', () => {
    const boxes = (layout: (typeof LAYOUTS)[number]) => staged(layout).filter((object) => object.part === STAR.part).map((object) => object.box[0]);
    const phone = boxes('iphone');
    for (const layout of LAYOUTS) boxes(layout).slice(0, MOON_STARS.length).forEach((side, index) => expect(side, `${layout} ${index}`).toBeCloseTo(phone[index]!, 12));
    MOON_STARS.forEach((star, index) => {
      expect(MOON_STARS_PHONE[index]!.width, `${index}`).toBe(star.width);
      expect(MOON_STARS_PHONE[index]!.turn, `${index}`).toBeUndefined();
      expect([MOON_STARS_PHONE[index]!.across, MOON_STARS_PHONE[index]!.up], `${index}`).not.toEqual([star.across, star.up]);
    });
    // The fourth: smaller than every one of the three, and not facing the camera.
    const fourth = MOON_STARS_PHONE[3]!;
    for (const star of MOON_STARS) expect(fourth.width).toBeLessThan(star.width);
    expect(fourth.turn).toBeDefined();
  });
});

describe('the Moon\'s stars: the body', () => {
  const half = 0.05, mesh = starBody(half), P = mesh.positions, N = mesh.normals, I = mesh.indices;

  it('is eight closed cones in one mesh: every edge shared by two triangles, once each way, every face outward', () => {
    expect(STAR.points).toBe(8);
    expect(triangles(mesh)).toBe(128);
    const edges = new Map<string, number>();
    for (let t = 0; t < I.length; t += 3) {
      const [a, b, c] = [I[t], I[t + 1], I[t + 2]].map((v) => [P[3 * v], P[3 * v + 1], P[3 * v + 2]]);
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const face = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      for (const v of [I[t], I[t + 1], I[t + 2]]) expect(face[0] * N[3 * v] + face[1] * N[3 * v + 1] + face[2] * N[3 * v + 2]).toBeGreaterThan(0);
      for (const [from, to] of [[I[t], I[t + 1]], [I[t + 1], I[t + 2]], [I[t + 2], I[t]]]) edges.set(`${from}>${to}`, (edges.get(`${from}>${to}`) ?? 0) + 1);
    }
    for (const [edge, count] of edges) {
      const [a, b] = edge.split('>');
      expect(count, edge).toBe(1);
      expect(edges.get(`${b}>${a}`), edge).toBe(1);
    }
    for (let v = 0; v < N.length; v += 3) expect(Math.hypot(N[v], N[v + 1], N[v + 2])).toBeCloseTo(1, 5);
  });

  it('is as wide as its box, taller than wide by the measured reaches, and flatter than its points are wide', () => {
    let left = 0, right = 0, up = 0, down = 0, deep = 0, diagonal = 0;
    for (let v = 0; v < P.length; v += 3) {
      left = Math.min(left, P[v]); right = Math.max(right, P[v]); up = Math.max(up, P[v + 1]); down = Math.min(down, P[v + 1]); deep = Math.max(deep, Math.abs(P[v + 2]));
      // A point of a diagonal: its tip is the farthest corner within 1 degree of 45.
      if (Math.abs(Math.abs(P[v]) - Math.abs(P[v + 1])) < half * 0.02) diagonal = Math.max(diagonal, Math.hypot(P[v], P[v + 1]));
    }
    expect(right).toBeCloseTo(half, 6);
    expect(left).toBeCloseTo(-half, 6);
    expect(up).toBeCloseTo(half * STAR.up, 6);
    expect(down).toBeCloseTo(-half * STAR.down, 6);
    expect(diagonal).toBeCloseTo(half * STAR.diagonal, 6);
    expect(deep).toBeCloseTo(half * STAR.wide * STAR.deep, 6);
    expect(STAR.up).toBeGreaterThan(1);
    expect(STAR.down).toBeGreaterThan(1);
    expect(STAR.diagonal).toBeLessThan(1);
    expect(STAR.wideDiagonal).toBeLessThan(STAR.wide);
    expect(mesh.radius).toBeCloseTo(half * STAR.wide * STAR.deep, 9);
  });
});

describe('the Moon\'s stars: the dress and the heart', () => {
  it('the dress is the pillars\' with the star\'s own words over it, its forming told by the longest reach, and a light of its own', () => {
    const half = 0.05, dress = starDress(half);
    expect(dress).toMatchObject({ ...rodDress(half * STAR.wide * STAR.deep), ...ROD.domed, ...STAR.dress, arrival: { radiusM: half * Math.max(STAR.up, STAR.down, 1) }, inner: { own: STAR.core.rgb } });
    expect(dress.body).toBe('solid');
  });

  it('the heart brightens by 15 percent once a loop at the star\'s own turn, never dims under its rest, and the loop closes', () => {
    expect(STAR.core.swell).toBe(0.15);
    for (const phase of [0, 1 / 3, 2 / 3]) {
      expect(starCore(phase, phase)).toBeCloseTo(STAR.core.amount * (1 + STAR.core.swell), 9);
      expect(starCore(phase + 0.5, phase)).toBe(STAR.core.amount);
      expect(starCore(phase + 1, phase)).toBeCloseTo(starCore(phase, phase), 9);
      for (let step = 0; step <= 240; step += 1) expect(starCore(step / 240, phase)).toBeGreaterThanOrEqual(STAR.core.amount);
    }
    // One star at a time: at a star's turn the two others stand at rest.
    expect(starCore(0, 1 / 3)).toBeCloseTo(STAR.core.amount, 2);
    expect(starCore(0, 2 / 3)).toBeCloseTo(STAR.core.amount, 2);
  });
});
