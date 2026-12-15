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
import { MOON_STAR_FIT_SHARE, MOON_STAR_SEEN_WIDTHS, MOON_STAR_SIZE_SHARE, MOON_STARS, MOON_STARS_NEARER_SHARE, MOON_STARS_PHONE } from '../src/scenes/instruments.settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { builtParts } from '../src/world';
import { rodDress, starBodyLight, starCore, starDress } from '../src/world/stage';
import { starBody, triangles } from '../src/world/stage/geometry';
import { ROD, STAR } from '../src/world/stage/settings';

const config = loadConfig();
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;

function stagedFrame(layout: (typeof LAYOUTS)[number]) {
  const address = parseAddress('/moon?mode=capture', config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final' as const, capture: true, diagnostic: null };
  return stageFrame({ address, format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
}

const staged = (layout: (typeof LAYOUTS)[number]): readonly WorldObject[] => stagedFrame(layout).objects;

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

  it('the stage hands the layout\'s own table of cubes (three on every layout), each its own turn of the loop, evenly spaced', () => {
    for (const layout of LAYOUTS) {
      const table = layout === 'iphone' ? MOON_STARS_PHONE : MOON_STARS;
      const stars = staged(layout).filter((object) => object.part === STAR.part);
      expect(stars.length, layout).toBe(table.length);
      stars.forEach((star, index) => {
        expect(star.box[0], layout).toBe(star.box[1]);
        expect(star.values.phase, layout).toBeCloseTo(index / table.length, 12);
      });
    }
    expect(MOON_STARS.length).toBe(3);
    expect(MOON_STARS_PHONE.length).toBe(3);
  });

  it('the three stand nearer the camera than the ball\'s front face, by one share at every phase and on both tables (the lead\'s ruling of Dec 12, 2026, 5:28 PM MT)', () => {
    expect(MOON_STARS_NEARER_SHARE).toBe(0.6);
    for (const layout of LAYOUTS) {
      const objects = staged(layout);
      const ball = objects.find((object) => object.part === 'moon-ball')!;
      const stars = objects.filter((object) => object.part === STAR.part);
      expect(stars.length, layout).toBe(3);
      for (const star of stars) {
        expect(star.at.position[2] - ball.at.position[2], layout).toBeCloseTo(MOON_STARS_NEARER_SHARE * ball.box[0], 9);
        expect(star.at.position[2], layout).toBeGreaterThan(ball.at.position[2] + ball.box[0] / 2);
        // Its real size is the table's (SP35): nearer, it is wider on the frame than at the ball's front face, by under 7 percent.
        // Its real size is one on the three layouts (SP35): the picture's width at the front face, times the one share (D649).
        expect(star.box[0] / ball.box[0], layout).toBeCloseTo(MOON_STAR_SEEN_WIDTHS[star.values.index as number]! * MOON_STAR_SIZE_SHARE, 9);
      }
    }
  });

  it('iPhone\'s three are the one table\'s stars at their one real size, in their own places (kit/spec/MOTION.md line 1523)', () => {
    const boxes = (layout: (typeof LAYOUTS)[number]) => staged(layout).filter((object) => object.part === STAR.part).map((object) => object.box[0]);
    const phone = boxes('iphone');
    for (const layout of LAYOUTS) boxes(layout).slice(0, MOON_STARS.length).forEach((side, index) => expect(side, `${layout} ${index}`).toBeCloseTo(phone[index]!, 12));
    MOON_STARS.forEach((star, index) => {
      expect(MOON_STARS_PHONE[index]!.width, `${index}`).toBe(star.width);
      expect([MOON_STARS_PHONE[index]!.across, MOON_STARS_PHONE[index]!.up], `${index}`).not.toEqual([star.across, star.up]);
    });
  });
});

describe('the Moon\'s stars: the body', () => {
  const half = 0.05, mesh = starBody(half), P = mesh.positions, N = mesh.normals, I = mesh.indices;

  it('is a cut star in one mesh: 112 flat pieces with corners of their own, as many before as behind, each wound to the side its normals face', () => {
    expect(STAR.points).toBe(8);
    // A point has four facets (two sides of its ridge, before and behind); a facet is the outline's wedge, the face and the heart's
    // small face, and on the ridge's lit side the ridge's wedge: one side of each ridge is lit.
    expect(triangles(mesh)).toBe(STAR.points * 4 * 3 + STAR.points * 2);
    expect(triangles(mesh)).toBe(112);
    expect(P.length / 3).toBe(3 * triangles(mesh));
    let before = 0, behind = 0;
    for (let t = 0; t < I.length; t += 3) {
      expect([I[t], I[t + 1], I[t + 2]]).toEqual([t, t + 1, t + 2]);
      const [a, b, c] = [I[t], I[t + 1], I[t + 2]].map((v) => [P[3 * v], P[3 * v + 1], P[3 * v + 2]]);
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const side = Math.sign(u[0] * w[1] - u[1] * w[0]);
      expect(side).not.toBe(0);
      if (side > 0) before += 1; else behind += 1;
      // No normal of a piece looks through the star's plane to the other side (the outline's is in the plane at the outline itself).
      for (const v of [I[t], I[t + 1], I[t + 2]]) expect(side * N[3 * v + 2]).toBeGreaterThanOrEqual(0);
      // A piece stands on its own side of the plane.
      for (const corner of [a, b, c]) expect(side * corner[2]).toBeGreaterThanOrEqual(0);
    }
    expect(before).toBe(behind);
    for (let v = 0; v < N.length; v += 3) expect(Math.hypot(N[v], N[v + 1], N[v + 2])).toBeCloseTo(1, 5);
  });

  it('the cut\'s words: thin lines, faces that turn, a small lifted heart, the lit side up and to the left', () => {
    const { line, face, heart } = STAR;
    expect(line.edge).toBeLessThan(0.5);
    expect(line.ridge).toBeLessThan(0.5);
    expect(line.edge + line.ridge).toBeLessThan(1);
    expect(line.light[0]).toBeLessThan(0);
    expect(line.light[1]).toBeGreaterThan(0);
    expect(line.turn[0]).toBeGreaterThan(line.turn[1]);
    for (const lean of [...face.lit, ...face.shade]) { expect(lean).toBeGreaterThan(line.graze); expect(lean).toBeLessThan(1); }
    expect(face.lit[0]).not.toBe(face.lit[1]);
    expect(face.shade[0]).not.toBe(face.shade[1]);
    expect(heart.share).toBeLessThan(0.5);
    expect(heart.lift).toBeGreaterThan(0);
    expect(heart.lift).toBeLessThan(0.1);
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
    // The heart's small face stands a hair over the heart.
    expect(deep).toBeCloseTo(half * STAR.wide * STAR.deep * (1 + STAR.heart.lift), 6);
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

  it('nearer, a star is seen within 2 percent of the width it had at the ball\'s front face, on each layout (the lead\'s ruling D649 of Dec 12, 2026, 6:07 PM MT)', () => {
    expect([MOON_STAR_SIZE_SHARE, MOON_STAR_FIT_SHARE]).toEqual([0.959, 0.5]);
    for (const layout of LAYOUTS) {
      const frame = stagedFrame(layout);
      const ball = frame.objects.find((object) => object.part === 'moon-ball')!;
      const eyeM = frame.camera.position[2] - ball.at.position[2];
      for (const star of frame.objects.filter((object) => object.part === STAR.part)) {
        // Seen width, a share of the ball's in the ball's own plane: the real side drawn back along the camera's line.
        const seen = (star.box[0] / ball.box[0]) * (eyeM / (frame.camera.position[2] - star.at.position[2]));
        const was = MOON_STAR_SEEN_WIDTHS[star.values.index as number]! * (eyeM / (eyeM - MOON_STAR_FIT_SHARE * ball.box[0]));
        expect(Math.abs(seen / was - 1), `${layout} star ${String(star.values.index)}: ${(seen / was).toFixed(4)}`).toBeLessThan(0.02);
      }
    }
  });

  it('LAB (row 504): the body holds one soft wide light, steady, far wider and far dimmer than the heart\'s bead, at the star\'s middle', () => {
    const wide = 0.04, light = starBodyLight(wide);
    expect(light).toEqual({ at: [0, 0, 0], radiusM: wide * STAR.body.radius, amount: STAR.body.amount });
    expect([STAR.body.radius, STAR.body.amount]).toEqual([0.3, 1.5]);
    expect(STAR.body.radius).toBeGreaterThan(10 * STAR.core.radius);
    expect(STAR.body.amount).toBeLessThan(STAR.core.amount / 10);
    expect(readFileSync(join(process.cwd(), 'src/world/stage/index.ts'), 'utf8')).toContain('starBodyLight(rod.box[0]), ...twinkleFlare(');
  });

  it('the heart is a small bead: half the radius it had, the amount kept (the lead\'s ruling of Dec 12, 2026, 5:28 PM MT)', () => {
    expect([STAR.core.radius, STAR.core.amount]).toEqual([0.0075, 30]);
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
