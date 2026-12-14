// The rings at the feet of what stands in the sea (kit/spec/MOTION.md 7.4; the lead's rulings of Dec 7, 9:24 PM MT):
// one more stamp of the rain's ring maker, the feet read off the stage's frame, steady, two packets a beat, and
// nothing that reads a clock.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import config from '../config/showcase.json';
import { MOTION } from '../src/world/shared/motion';
import { feetOf, footSpentS, footSquare, footStamps, footStampsMost, pillarsUp, type Foot } from '../src/world/water/feet';
import { fallSeen } from '../src/world/water/field';
import { CROWN_FRAG, RING_FRAG } from '../src/world/water/shaders';
import { RING_STRIDE } from '../src/world/water/rings';
import { FEET, HOLLOW, RINGS } from '../src/world/water/settings';

const loopS = MOTION.loopBars * MOTION.beatsPerBar * config.motion.liveBeatSeconds;
const rim = config.camera.heroes.pillars.widthM / 2;
const seven: Foot[] = Array.from({ length: 7 }, (_, i) => ({ x: (i - 3) * 0.2, z: 0, r: rim }));
const stampsAt = (feet: readonly Foot[], loop: number): number[][] => {
  const out = new Float32Array(footStampsMost() * RING_STRIDE), n = footStamps(feet, loop, loopS, MOTION.S, out, FEET.reachM.desktop);
  return Array.from({ length: n }, (_, i) => Array.from(out.slice(i * RING_STRIDE, (i + 1) * RING_STRIDE)));
};

describe('the rings at the feet of what stands in the sea', () => {
  it('reads the feet off the frame: the parts named, in the frame\'s order, by their place and half their box\'s width as it stands', () => {
    const at = (x: number, z: number, wide = 1) => ({ position: [x, 0, z] as const, scale: [wide, 1, wide] as const });
    const none = [0, 0, 0] as const;
    const frame = [
      { part: 'rain', at: at(0, 0), box: none }, { part: 'pillars', at: at(-0.2, 0.1), box: [0.1, 0.3, 0.1] as const },
      { part: 'water', at: at(0, 0), box: none }, { part: 'pillars', at: at(0.4, 0, 0.8), box: [0.1, 0.2, 0.1] as const },
    ];
    const feet = feetOf(frame);
    expect(feet.map((f) => [f.x, f.z])).toEqual([[-0.2, 0.1], [0.4, 0]]);
    expect(feet[0]!.r).toBeCloseTo(0.05, 9); expect(feet[1]!.r).toBeCloseTo(0.04, 9);
    expect(feetOf([{ part: 'rain', at: at(0, 0), box: none }])).toEqual([]);
    expect(feetOf(Array.from({ length: 9 }, () => frame[1]!)).length).toBe(FEET.most);
    expect(FEET.most).toBe(7); // This Week's seven days
  });

  it('reads the detail pages\' sculptures: a ring\'s point aside of its box, a drop, and the two ends of the arch', () => {
    const at = (x: number, z: number) => ({ position: [x, 0.4, z] as const, scale: [1, 1, 1] as const });
    const ring = feetOf([{ part: 'instrument-ring', at: at(0.1, -0.2), box: [0.66, 0.7, 0.07] as const, values: { asideM: 0.05 } }]);
    expect(ring).toEqual([{ x: 0.1 + 0.05, z: -0.2, r: FEET.rimM['instrument-ring'], far: true, hangs: true }]); // the point's rim, not half the ring's width
    const drop = feetOf([{ part: 'drop', at: at(0, 0), box: [0.4, 0.73, 0.4] as const, values: {} }]);
    expect(drop[0]!.r).toBe(FEET.rimM.drop); expect(drop[0]!.hangs).toBe(true);
    const piece = (index: number, x: number) => ({ part: 'arch', at: at(x, 0), box: [0.05, 0.04, 0.04] as const, values: { index, of: 5 } });
    const tick = { part: 'arch', at: at(0.3, 0), box: [0.01, 0.02, 0.01] as const, values: { tick: 0, of: 5 } };
    const arch = feetOf([piece(0, 0.8), piece(1, 0.79), tick, piece(2, 0), piece(3, -0.79), piece(4, -0.8)]);
    expect(arch.map((f) => f.x)).toEqual([0.8, -0.8]); // the legs' ends alone: no piece of the bow, no tick
    expect(arch[0]!.r).toBeCloseTo(0.02, 9); // half the piece's depth: its length lies along the line
    expect(arch.every((f) => f.far === true && f.hangs === false)).toBe(true); // it stands in the sea: the far packet and the dark
    const pillar = feetOf([{ part: 'pillars', at: at(0, 0), box: [0.1, 0.3, 0.1] as const }])[0]!;
    expect([pillar.far, pillar.hangs]).toEqual([false, false]);
  });

  it('gives a far foot its own packet: farther, longer, and no hollow under a point that hangs', () => {
    const hang: Foot = { x: 0.25, z: 0, r: 0.012, far: true, hangs: true }, stand: Foot = { x: -0.25, z: 0, r: 0.02, far: true, hangs: false };
    const reach = FEET.reachM.desktop * FEET.point.reachTimes;
    expect(footSpentS(hang.r, reach, true)).toBeGreaterThan(footSpentS(hang.r, FEET.reachM.desktop)); // it outlives a pillar's
    expect(footSpentS(hang.r, reach, true) / MOTION.S).toBeLessThan(loopS); // and still has one copy alive at most
    for (let k = 0; k <= 96; k++) {
      const stamps = stampsAt([hang, stand], k / 96);
      expect(stamps.length).toBeLessThanOrEqual(footStampsMost());
      const of = (f: Foot) => stamps.filter((s) => s[0] === Math.fround(f.x));
      expect(of(hang).filter((s) => s[3] === 2).length).toBe(0); expect(of(stand).filter((s) => s[3] === 2).length).toBe(1);
      for (const f of [hang, stand]) { expect(of(f).filter((s) => s[3] === 1.5).length).toBeGreaterThanOrEqual(1); expect(of(f).filter((s) => s[3] === 1).length).toBe(0); }
    }
    // The copy holds its own bold switch: the program is the rain's, and a size over RINGS.bold.fromMm would ring boldly with the rain's value.
    expect(readFileSync('src/world/water/feet.ts', 'utf8')).toContain('uBold: { value: 0 }');
  });

  it('draws the feet in a square of their own where no rain stands: about the feet, wide enough for every reach', () => {
    expect(footSquare([], FEET.reachM.desktop)).toEqual([0, 0, RINGS.squareM]);
    expect(footSquare(seven, FEET.reachM.desktop)).toEqual([0, 0, RINGS.squareM]); // This Week's pillars: the rain's square, about the axis, as before
    // The Sun's arch on Desktop: both feet stand outside the rain's square (1.04 m behind the axis).
    const legs: Foot[] = [{ x: 0.801, z: -1.04, r: 0.051, far: true }, { x: -0.77, z: -1.04, r: 0.045, far: true }];
    const [x, z, side] = footSquare(legs, FEET.reachM.desktop), reach = FEET.reachM.desktop * FEET.point.reachTimes;
    expect([x, z]).toEqual([0.016, -1.04]); // the feet's middle, to the millimetre (0.0155 rounds up)
    for (const f of legs) expect(Math.max(Math.abs(f.x - x), Math.abs(f.z - z)) + reach).toBeLessThanOrEqual((side * FEET.squareEdge) / 2 + 1e-9);
    expect(side).toBeGreaterThan(RINGS.squareM);
    // The pipeline reads the feet's square for the sea only while no rain is in the frame.
    expect(readFileSync('src/world/pipeline.ts', 'utf8')).toContain('ringRect.z = RINGS.squareM; if (!rain || feetRings.glide.share > 0) ringRect.copy(feetRings.square);'); // restated (D1411, D1449): the square is the feet's from the frame its glide begins
  });

  it('stamps every foot at every share of the loop: its hollow, and a packet always spreading', () => {
    for (let k = 0; k <= 480; k++) {
      const stamps = stampsAt(seven, k / 480);
      expect(stamps.length).toBeLessThanOrEqual(footStampsMost());
      seven.forEach((f) => {
        const own = stamps.filter((s) => s[0] === Math.fround(f.x));
        expect(own.filter((s) => s[3] === 2).length).toBe(1); // the hollow, once
        expect(own.filter((s) => s[3] === 1).length).toBeGreaterThanOrEqual(1); // steady: never a frame with no packet
      });
    }
  });

  it('sends two packets a beat, each born on the rim, and none outlives the loop', () => {
    expect(FEET.perLoop).toBe(2 * MOTION.loopBars * MOTION.beatsPerBar);
    for (const reachM of Object.values(FEET.reachM)) {
      expect(footSpentS(rim, reachM) / MOTION.S).toBeLessThan(loopS); // so a packet has one copy alive at most
      expect(footSpentS(rim, reachM)).toBeGreaterThan((loopS / FEET.perLoop) * MOTION.S); // and the next is born before it is spent
    }
    // The youngest packet's front stands on the rim.
    const young = stampsAt([seven[0]!], 0).filter((s) => s[3] === 1).sort((a, b) => a[2]! - b[2]!)[0]!;
    expect(RINGS.frontStartM + RINGS.speedMS * young[2]!).toBeCloseTo(rim, 5);
  });

  it('closes the loop and reads no clock: the same feet and the same share give the same stamps', () => {
    expect(stampsAt(seven, 0.3125)).toEqual(stampsAt(seven, 0.3125));
    // The share just under 1 is the share 0 but for one frame's ageing: no packet is lost or born twice at the seam.
    const a = stampsAt(seven, 0).filter((s) => s[3] === 1).length, b = stampsAt(seven, 1 - 1e-9).filter((s) => s[3] === 1).length;
    expect(Math.abs(a - b)).toBeLessThanOrEqual(seven.length); // a foot's packet is born on the seam at most
    const ages = (loop: number) => stampsAt([seven[3]!], loop).filter((s) => s[3] === 1).map((s) => s[2]!).sort((x, y) => x - y);
    const period = 1 / FEET.perLoop;
    expect(ages(0.1).length).toBe(ages(0.1 + period).length); // one packet's period on: the same picture
    ages(0.1).forEach((age, i) => expect(ages(0.1 + period)[i]).toBeCloseTo(age, 5));
    const text = readFileSync('src/world/water/feet.ts', 'utf8');
    for (const word of ['Math.random', 'Date.now', 'performance.now']) expect(text).not.toContain(word);
  });

  it('no two feet ring in step', () => {
    const all = stampsAt(seven, 0.2);
    const youngest = seven.map((f) => Math.min(...all.filter((s) => s[0] === Math.fround(f.x) && s[3] === 1).map((s) => s[2]!)));
    expect(new Set(youngest.map((v) => v.toFixed(4))).size).toBe(seven.length);
  });

  it('is the ring maker\'s own stamp: the hollow stands about the rim, and its ring is spent', () => {
    expect(FEET.dark.reachM).toBeGreaterThan(rim); // the dark shows outside the glass
    expect(FEET.dark.depth).toBeLessThanOrEqual(HOLLOW.depth); // never darker than a landing's
    expect(FEET.lifeS / FEET.dark.fillS).toBeLessThan(0.001); // it does not fill
    const text = readFileSync('src/world/water/feet.ts', 'utf8');
    expect(text).toContain('ringMat.clone()'); // the rain's ring's own two texts, so its own program
    expect(text).toContain('if (f.hangs !== true) put(f, FEET.lifeS, HOLLOW);'); // the hollow's stamp: at the end of its class's life, its ring draws nothing
    expect(text).toContain('uLife: { value: new Vector3(FEET.lifeS, P.lifeS, FEET.lifeS) }');
    expect(text).not.toMatch(/Material\(/); // no second material, no second mechanism (D88)
  });

  it('is drawn by its own condition, read once a frame, beside the rain\'s', () => {
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline).toContain("if (part === 'water' && rainHere) r.render(pass.name === 'stamp' ? sRing : sCrown, c);"); // the rain's branch as it stood
    expect(pipeline.split('feetRings.stand(').length - 1).toBe(1);
    expect(pipeline.indexOf('feetHere = feetRings.stand(frame.objects, frame.reducedMotion === true);')).toBeGreaterThan(pipeline.indexOf("rainHere = frame.objects.some((object) => object.part === 'rain');"));
    expect(pipeline).toContain("if (part === 'water' && feetHere && pass.name === 'stamp') r.render(sFeet, c);");
    expect(pipeline).toContain('feetRings.dispose();');
  });
});

// The half of a move from a rain to a kind with none (fault of the near sea's one-frame step, the lead's rulings
// D1411 and D1449, Dec 13, 2026): the feet's rings begin when the pillar's crown breaks the water and grow with it,
// the rain's rings and crowns fade with the leaving fall and are gone before the half, and the rings' square glides
// over frames instead of jumping in one.
describe('the sea at the half of a move away from a rain', () => {
  const leaving = (vapour: number, opacity = 1, glass = 0) => ({ arrival: { way: 'unform', opacity, glass, vapour } });
  const pillar = (y: number, h = 2) => ({ part: 'pillars', at: { position: [0, y, 0] as [number, number, number], scale: [1, 1, 1] as [number, number, number] }, box: [1, h, 1] as [number, number, number] });

  it('keeps the marks of a rain that is not leaving whole, to the bit', () => {
    expect(fallSeen(undefined)).toBe(1);
    expect(fallSeen({})).toBe(1);
    expect(fallSeen({ arrival: { way: 'form', opacity: 0.2, glass: 0.1, vapour: 0.1 } })).toBe(1);
    expect(fallSeen({ arrival: { opacity: 0.2, glass: 0.1 } })).toBe(1);
  });

  it('fades the marks of a leaving rain with its fall: whole while it stands, gone before it is', () => {
    const [none, whole] = FEET.fallSeen;
    expect(none).toBeGreaterThan(0); expect(whole).toBeGreaterThan(none); expect(whole).toBeLessThan(1);
    expect(fallSeen(leaving(1))).toBe(1);
    expect(fallSeen(leaving(whole))).toBe(1);
    expect(fallSeen(leaving(none))).toBe(0);
    expect(fallSeen(leaving(none / 2))).toBe(0); // gone while a little of the fall still stands, so before the half
    let last = 0;
    for (let i = 0; i <= 20; i++) { const now = fallSeen(leaving(i / 20)); expect(now).toBeGreaterThanOrEqual(last); last = now; }
    expect(fallSeen(leaving(1, 0.05))).toBe(0); // by the fall's opacity too
    expect(fallSeen(leaving(0, 1, 1))).toBe(1); // a fall that still stands in the glass counts as standing
  });

  it('reads how far the pillars stand over the water: none under it, whole on it, the tallest one', () => {
    expect(pillarsUp([])).toBeNull();
    expect(pillarsUp([{ ...pillar(0), part: 'rain' }])).toBeNull();
    expect(pillarsUp([pillar(-1)])).toBe(0);
    expect(pillarsUp([pillar(0)])).toBeCloseTo(0.5, 12);
    expect(pillarsUp([pillar(1)])).toBe(1);
    expect(pillarsUp([pillar(3)])).toBe(1);
    expect(pillarsUp([pillar(-1), pillar(-0.5)])).toBeCloseTo(0.25, 12);
  });

  it('glides the square before the feet are whole, and draws the fade by one value in the rings and the crowns', () => {
    expect(FEET.rise.squareUp).toBeGreaterThan(0); expect(FEET.rise.fullUp).toBeGreaterThan(FEET.rise.squareUp); expect(FEET.rise.fullUp).toBeLessThanOrEqual(1);
    expect(RING_FRAG).toContain('uniform float uRingSeen;');
    expect(CROWN_FRAG).toContain('uniform float uFallSeen;');
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline).toContain('uFallSeen: ringMat.uniforms.uRingSeen,');
    expect(pipeline).toContain('ringMat.uniforms.uRingSeen.value = fallSeen(rain);');
  });
});
