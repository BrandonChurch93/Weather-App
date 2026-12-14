// THE SUN'S RAYS AT THE LOOP'S SEAM (fault row 584; the lead's ruling D1188 of Dec 13, 2026, 9:28 AM MT; kit/spec/MOTION.md line 751: "Rays are built alike and evenly spaced so the turn
// closes."). The ring turns one ray spacing a loop and begins again; with rays of unequal reach and bend the figure stepped from the loop's last frame to its first (MEASURED on main 4b1a69d0,
// Desktop 1408x792, /?kind=sunny, pixels over 24 of 255 within the rays: 627 from frame 478 to 479, 2,851 from 479 to 480). Held here, for the icon's sun at both sizes, the row's and every
// kind's: the rays are alike, each the one reach of its own list (the reach of the sun's box), and THE STEP FROM FRAME 479 TO FRAME 480 IS NO LARGER THAN ITS NEIGHBOURS' (478 to 479, 480 to 481). Not held here: that
// frames 0 and 480 are equal, which they were all along.
import { describe, expect, it } from 'vitest';
import { sunBallFacing, sunBallMesh, sunMesh, sunRaysMesh, sunReach, triangleCount, type FamilyMesh, type SunShape } from '../src/world/family/geometry';
import { loopAt, raysTurn } from '../src/world/family/motion';
import { KIND_SUNS, SUN } from '../src/world/family/settings';
import { MOTION } from '../src/world/shared/motion';

/** True frames to a loop: 2 bars of 4 beats, 60 frames a beat (kit/spec/MOTION.md 2.1). */
const LOOP_FRAMES = 480;
const barsOf = (frame: number): number => (frame / LOOP_FRAMES) * MOTION.loopBars;

/** The ring as the drawer turns it at a true frame: for each ray, its points in the sun's plane. */
function ringAt(mesh: FamilyMesh, rays: number, frame: number): number[][] {
  const t = raysTurn(loopAt(barsOf(frame)), rays), c = Math.cos(t), s = Math.sin(t), each = mesh.positions.length / rays, out: number[][] = [];
  for (let r = 0; r < rays; r++) {
    const ray: number[] = [];
    for (let v = r * each; v < (r + 1) * each; v += 3) ray.push(c * mesh.positions[v] - s * mesh.positions[v + 1], s * mesh.positions[v] + c * mesh.positions[v + 1], mesh.positions[v + 2]);
    out.push(ray);
  }
  return out;
}

/** The farthest any point of the figure moves from one frame to the next, metres. A ray is met by the ray that stands nearest where it stood: itself inside a loop, the next one round where the loop begins again. */
function step(mesh: FamilyMesh, rays: number, frame: number): number {
  const a = ringAt(mesh, rays, frame), b = ringAt(mesh, rays, frame + 1), seam = loopAt(barsOf(frame + 1)) < loopAt(barsOf(frame)) ? 1 : 0;
  let far = 0;
  for (let r = 0; r < rays; r++) { const from = a[r], to = b[(r - seam + rays) % rays]; for (let v = 0; v < from.length; v += 3) far = Math.max(far, Math.hypot(to[v] - from[v], to[v + 1] - from[v + 1], to[v + 2] - from[v + 2])); }
  return far;
}

const SUNS: readonly (readonly [string, number, SunShape, 'medium' | 'small'])[] = [
  ['the icon\'s sun', SUN.rays, {}, 'medium'], ['the icon\'s sun, small', SUN.rays, {}, 'small'], ['the row\'s small sun', SUN.rays, SUN.rowSmall, 'small'],
  ...(Object.keys(KIND_SUNS) as (keyof typeof KIND_SUNS)[]).map((kind) => [`the kind sun of ${kind}`, SUN.kindRays, { rays: SUN.kindRays, rayBelly: 0, ...KIND_SUNS[kind].shape } as SunShape, 'medium'] as const),
];

describe('the sun\'s rays are built alike, so the ring\'s turn closes (D1188, fault row 584)', () => {
  it('every ray takes the reach of its sun\'s box: on each of the four sides the longer of the two rays nearest it at the loop\'s middle, the mean of the four (D1214 item 2 (b): tip to tip as it stood)', () => {
    // The icon's list: top 1 (of 1, 0.93), right 0.94 (of 0.94, 0.92), bottom 0.97 (of 0.97, 0.93), left 0.96 (of 0.92, 0.96).
    expect(sunReach()).toBeCloseTo((1 + 0.94 + 0.97 + 0.96) / 4, 12);
    // The week row's lone sun (its top ray 0.95): top 0.95.
    expect(sunReach(SUN.rays, { 0: 0.95 })).toBeCloseTo((0.95 + 0.94 + 0.97 + 0.96) / 4, 12);
    // A kind's sun (its side rays 1 and 0.99): top 1, right 1, bottom 0.97, left 0.99.
    expect(sunReach(SUN.kindRays, KIND_SUNS.sunny.shape.reach)).toBeCloseTo((1 + 1 + 0.97 + 0.99) / 4, 12);
    // Not the mean of the whole list (0.9475), which stood 3 to 4 in 100 narrower tip to tip, and not the longest.
    expect(sunReach()).toBeGreaterThan(0.9475); expect(sunReach()).toBeLessThan(1);
  });

  it.each(SUNS)('%s: each ray is the first one turned by whole ray spacings', (_name, rays, shape, scale) => {
    const mesh = sunRaysMesh(1, scale, 1, shape), each = mesh.positions.length / rays;
    expect(Number.isInteger(each / 3)).toBe(true);
    for (let r = 1; r < rays; r++) {
      const t = (-2 * Math.PI * r) / rays, c = Math.cos(t), s = Math.sin(t);
      for (let v = 0; v < each; v += 3) {
        const x = mesh.positions[v], y = mesh.positions[v + 1], at = r * each + v;
        expect(Math.hypot(mesh.positions[at] - (c * x - s * y), mesh.positions[at + 1] - (s * x + c * y), mesh.positions[at + 2] - mesh.positions[v + 2])).toBeLessThan(1e-6);
      }
    }
  });

  it.each(SUNS)('%s: the step from frame 479 to frame 480 is no larger than the steps from 478 to 479 and from 480 to 481', (_name, rays, shape, scale) => {
    const mesh = sunRaysMesh(1, scale, 1, shape), before = step(mesh, rays, 478), seam = step(mesh, rays, 479), after = step(mesh, rays, 480);
    expect(before).toBeGreaterThan(0);
    expect(after).toBeCloseTo(before, 6);
    expect(seam).toBeLessThanOrEqual(Math.max(before, after) + 1e-6);
    // And the ring does turn across the seam as it does inside the loop: the seam's step is a frame's turn, not a standing still.
    expect(seam).toBeGreaterThan(before - 1e-6);
  });

  // The ball is one mesh with the rays and the drawer turns the whole, so the ball's cut must close under one ray spacing too: its lathe's axis lies toward the eye (`sunBallFacing`). Standing
  // on its poles it did not close, and FRI's rim stepped at the seam (MEASURED Desktop 1408x792, / at 7:42 PM, FRI's sun, px over 24, 478-479 / 479-480 / 480-481: 66 / 97 / 65, then 66 / 61 / 64).
  it.each(SUNS)('%s: the whole sun, ball and rays, is the same cut after one ray spacing\'s turn', (_name, rays, shape, scale) => {
    const mesh = sunMesh(1, scale, 1, shape), t = (2 * Math.PI) / rays, c = Math.cos(t), s = Math.sin(t);
    // Every point of the turned sun stands within a millionth of the width of a point of the sun as it stood (cells of a ten-thousandth, the 27 about a point searched).
    const cell = (v: number): number => Math.floor(v * 1e4), stood = new Map<string, number[]>();
    for (let v = 0; v < mesh.positions.length; v += 3) {
      const at = `${cell(mesh.positions[v])},${cell(mesh.positions[v + 1])},${cell(mesh.positions[v + 2])}`;
      stood.set(at, [...(stood.get(at) ?? []), v]);
    }
    let astray = 0;
    for (let v = 0; v < mesh.positions.length; v += 3) {
      const x = c * mesh.positions[v] - s * mesh.positions[v + 1], y = s * mesh.positions[v] + c * mesh.positions[v + 1], z = mesh.positions[v + 2];
      let met = false;
      for (let i = -1; i <= 1 && !met; i++) for (let j = -1; j <= 1 && !met; j++) for (let k = -1; k <= 1 && !met; k++) {
        for (const w of stood.get(`${cell(x) + i},${cell(y) + j},${cell(z) + k}`) ?? []) if (Math.hypot(mesh.positions[w] - x, mesh.positions[w + 1] - y, mesh.positions[w + 2] - z) < 1e-6) { met = true; break; }
      }
      if (!met) astray++;
    }
    expect(astray).toBe(0);
  });

  it('the ball laid toward the eye is the ball it was: as many triangles, as wide, its poles on the line to the eye', () => {
    for (const scale of ['medium', 'small'] as const) {
      const was = sunBallMesh(1, scale), now = sunBallFacing(1, scale);
      expect(triangleCount(now)).toBe(triangleCount(was));
      let far = 0, deep = 0;
      for (let v = 0; v < now.positions.length; v += 3) { far = Math.max(far, Math.hypot(now.positions[v], now.positions[v + 1])); deep = Math.max(deep, Math.abs(now.positions[v + 2])); }
      expect(far).toBeCloseTo(SUN.ballShare, 6);
      expect(deep).toBeCloseTo(SUN.ballShare, 6);
    }
  });
});
