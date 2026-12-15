import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BOW } from '../src/world/light/settings';
import { BOW_FRAG, bowEdge, standsBefore } from '../src/world/light/bow';

// The launch of `bow.shoot` (kit/spec/MOTION.md 3.6 and section 11): on the launch beat a point of light kindles
// where the bow's circle passes behind the edge of the glass, and the bow runs out head first. What the numbers and
// the shader's text can say without a drawn frame is held here; the drawn frames are measured by
// lab/glass/bow-proof.mjs.
const ball = (x: number, y: number, z: number) => Math.hypot(x, y, z) - 1; // a ball of glass, 1 m, at the origin
const eye = [0, 0, 5] as const;
// A circle of 2 m behind the ball, its centre 1.5 m under the ball's: its top is behind the ball, its side is free.
const onCircle = (angle: number) => [2 * Math.sin(angle), -1.5 + 2 * Math.cos(angle), -1] as const;

describe('where the bow launches', () => {
  it('a shape stands before a point behind it, and not before a point beside it or before it', () => {
    expect(standsBefore(ball, eye, [0, 0, -3])).toBe(true);
    expect(standsBefore(ball, eye, [0, 0.9, -3])).toBe(true);
    expect(standsBefore(ball, eye, [0, 3, -3])).toBe(false);
    expect(standsBefore(ball, eye, [0, 0, 2])).toBe(false);
  });

  it('the edge is the first cover met walking back from the end, to a ten-thousandth of a radian', () => {
    for (const at of [0.2, 0.41, 0.62, 1.1]) {
      const found = bowEdge((angle) => angle < at, 1.5);
      expect(found).toBeGreaterThanOrEqual(at);
      expect(found - at).toBeLessThan(1e-4);
    }
    // Cover that returns nearer the top does not move it: the edge is the one nearest the end.
    expect(bowEdge((angle) => angle < 0.2 || (angle > 0.5 && angle < 0.8), 1.5)).toBeCloseTo(0.8, 3);
  });

  it('an end that is covered gives the end, and a circle covered nowhere gives the written angle', () => {
    expect(bowEdge(() => true, 1.2)).toBe(1.2);
    expect(bowEdge(() => false, 1.5)).toBe(BOW.edgeAngleRad);
    expect(bowEdge(() => false, 0.3)).toBe(0.3);
  });

  it('behind a ball the edge is where the sight line touches the ball', () => {
    const found = bowEdge((angle) => standsBefore(ball, eye, onCircle(angle)), Math.PI / 2);
    // The sight line's nearest distance to the ball's centre, there: the ball's radius, within the hit's margin and 2 mm of the 1 m.
    const [px, py, pz] = onCircle(found);
    const dx = px - eye[0], dy = py - eye[1], dz = pz - eye[2], length = Math.hypot(dx, dy, dz);
    const along = -(eye[0] * dx + eye[1] * dy + eye[2] * dz) / length;
    const nearest = Math.hypot(eye[0] + (dx * along) / length, eye[1] + (dy * along) / length, eye[2] + (dz * along) / length);
    expect(Math.abs(nearest - 1)).toBeLessThan(BOW.edge.hitM + 2e-3);
    expect(standsBefore(ball, eye, onCircle(found - 0.01))).toBe(true);
    expect(standsBefore(ball, eye, onCircle(found + 0.01))).toBe(false);
  });
});

// Section 11's band for a lit pixel of the bow, as the lead ruled on Dec 5, 2026, 5:51 PM MT where MOTION's lines
// differ, and again at 7:33 PM MT: the head is HEAD_BAND_WIDTHS band widths wide at a tenth of its peak, and its own
// bell may reach HEAD_REACH_BAND_WIDTHS band widths wide on the same circle, plus MARGIN_PX; the band
// behind the head the band, plus MARGIN_PX. The glass's and the water's images of the bow are not counted.
const HEAD_BAND_WIDTHS = 1.5;
const HEAD_REACH_BAND_WIDTHS = 2.2;
const END_AT_MOST = 0.02; // of the head's peak, at the end of its reach
const MARGIN_PX = 2;
const HEAD_WITHIN = 0.15; // either way, at a tenth of the head's peak on the whole drawing

describe('the head of the bow', () => {
  // The bow's radius as seen at the moment, CSS px (MOTION 3.6, Numbers).
  const SEEN_RADIUS_PX = { desktop: 242, ipad: 118, iphone: 79 };
  it('is a point on the launch beat: under 3 px across its half on every layout (section 11)', () => {
    for (const radius of Object.values(SEEN_RADIUS_PX)) {
      const grownHalf = 0.5 * BOW.head.reachBands * BOW.bandShare * radius;
      expect(grownHalf * BOW.head.pointShare).toBeLessThan(3);
      expect(grownHalf * 2).toBeCloseTo(HEAD_REACH_BAND_WIDTHS * BOW.bandShare * radius, 6); // grown: the bell's reach; 3.6's 1.5 is its width at a tenth of its peak
    }
    expect(BOW.head.grownByLit).toBeGreaterThan(0);
    expect(BOW.head.grownByLit).toBeLessThanOrEqual(0.25); // grown before the band has opened into its colours behind it
  });

  it('never reaches past HEAD_REACH_BAND_WIDTHS band widths on the circle, has no rim there, and the band behind it never past the band', () => {
    expect(BOW.head.widthBands).toBe(HEAD_BAND_WIDTHS);
    expect(BOW.head.reachBands).toBe(HEAD_REACH_BAND_WIDTHS);
    // The head's light is 0 at its reach and beyond: two bells, taken to nothing over the last share of (1 - distance squared),
    // where under END_AT_MOST of the peak is left (no rim, nothing seen is cut).
    expect(BOW_FRAG).toContain('float near = max(0.0, 1.0 - away);');
    expect(BOW_FRAG).toContain('float rim = smoothstep(0.0, uBowHeadLight.w, near);');
    expect(BOW_FRAG).toContain('float glow = exp(-uBowHead.w * away) * rim, core = exp(-uBowHeadCore * away) * rim;');
    const { fall, coreFall, core, glow } = BOW.head;
    expect((glow * Math.exp(-fall) + core * Math.exp(-coreFall)) / (glow + core)).toBeLessThan(END_AT_MOST);
    expect(coreFall).toBeGreaterThan(fall); // the white is at the heart, the gold around it
    // The band is drawn inside the circle's band only, and no wider than its grown share of it.
    expect(BOW_FRAG).toContain('float band = step(0.0, s) * step(s, 1.0) *');
    expect(MARGIN_PX).toBe(2);
    expect(BOW.head.fall).toBeGreaterThan(1); // a light: it falls over its reach, it is no disc
    expect(BOW.head.rimShare).toBeGreaterThan(0);
    expect(BOW.head.rimShare).toBeLessThan(0.5);
    // The lead's ruling of 7:33 PM MT: on the whole drawing, glow on, the head at a tenth of its peak is HEAD_BAND_WIDTHS
    // band widths across the circle within HEAD_WITHIN, soft, and no longer along the circle than the band is wide
    // (measured by lab/glass/bow-head.py on frames 484, 510, 530); so it is drawn shorter along the circle than across.
    expect(HEAD_WITHIN).toBe(0.15);
    expect(BOW.head.alongShare).toBeLessThanOrEqual(1 / HEAD_BAND_WIDTHS);
    expect(readFileSync('lab/glass/bow-head.py', 'utf8')).toMatch(/HEAD_BAND_WIDTHS = 1\.5 .*\nWITHIN = 0\.15 .*\nHALF_FROM, HALF_TO = 0\.7, 1\.0 .*\nEND_AT_MOST = 0\.02 .*\nALONG_AT_MOST = 1\.0 /);
    expect(readFileSync('lab/glass/bow-launch.py', 'utf8')).toMatch(/HEAD_REACH_BAND_WIDTHS = 2\.2 /);
  });

  it.todo('on drawn frames of the three layouts: the first lit pixel within 3 px of the launch\'s place, every lit pixel inside the band allowed (heavy, for --full; measured by lab/glass/bow-proof.mjs and lab/glass/bow-launch.py)');

  it('stands at the lit end counted from the glass\'s edge, and the band behind it widens with it and ends under it', () => {
    expect(BOW_FRAG).toContain('float u = (ang - uBowEdge) / (uBowArc.y - uBowEdge);');
    expect(BOW_FRAG).toContain('vec2 fromHead = vec2((ang - mix(uBowEdge, uBowArc.y, lit)) * mid / uBowHeadLight.z, r - mid);');
    expect(BOW_FRAG).toContain('float grown = mix(uBowHead.y, 1.0, smoothstep(0.0, uBowHead.z, lit));');
    expect(BOW_FRAG).toContain('step(abs(r - mid), 0.5 * uBow.z * uBowArc.z * grown)');
    expect(BOW_FRAG).toContain('float run = lit < 1.0 ? step(0.001, lit) * smoothstep(0.0, uBowHead.x * uBowHeadLight.z * grown, behind) : 1.0;');
    // The old head, a bell along the arc as wide as the band at once (the pale block), is gone.
    expect(BOW_FRAG).not.toContain('exp(-80.0');
  });

  it('leaves the bow at rest as it was: the faded end is still counted from the written angle, to the band\'s end or the quarter turn, whichever is less (with the ring at rest the end is never past it)', () => {
    expect(BOW_FRAG).toContain('float limb = (ang - uBowArc.x) / (min(uBowArc.y, 1.5707964) - uBowArc.x);');
    expect(BOW_FRAG).toContain('float endFade = 1.0 - uBowArc.w * smoothstep(0.8, 1.0, limb);');
  });

  it('the launch\'s place is asked of the glass\'s own shape and the frame\'s camera, only while the bow runs', () => {
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline).toContain('const cloudField = makeSdf(lobes, GLASS.smoothK);');
    expect(pipeline).toContain('if (run.lit < 1) {');
    // Restated Dec 15, 2026 (LAB, the bow sized with its sculpture): the eye is the built cloud's camera where the frame sizes the sculpture; was one line, bowEye.copy(cam.position).applyMatrix4(invModel);
    expect(pipeline).toContain('if (bowSize === 1) bowEye.copy(cam.position); else bowEye.fromArray(toBuilt([cam.position.x, cam.position.y, cam.position.z], sized.low, bowSize));');
    expect(pipeline).toContain('bowEye.applyMatrix4(invModel);');
    expect(pipeline).toContain('} else bowU.uBowEdge.value = BOW.edgeAngleRad;');
  });
});
