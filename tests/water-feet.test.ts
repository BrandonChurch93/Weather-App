// The rings at the feet of what stands in the sea (kit/spec/MOTION.md 7.4; the lead's rulings of Dec 7, 9:24 PM MT):
// one more stamp of the rain's ring maker, the feet read off the stage's frame, steady, two packets a beat, and
// nothing that reads a clock.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import config from '../config/showcase.json';
import { MOTION } from '../src/world/shared/motion';
import { feetOf, footSpentS, footStamps, footStampsMost, type Foot } from '../src/world/water/feet';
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
    expect(text).toContain('put(f, FEET.lifeS, 2);'); // the hollow's stamp: at the end of its class's life, its ring draws nothing
    expect(text).toContain('uLife: { value: new Vector3(FEET.lifeS, FEET.lifeS, FEET.lifeS) }');
    expect(text).not.toMatch(/Material\(/); // no second material, no second mechanism (D88)
  });

  it('is drawn by its own condition, read once a frame, beside the rain\'s', () => {
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline).toContain("if (part === 'water' && rainHere) r.render(pass.name === 'stamp' ? sRing : sCrown, c);"); // the rain's branch as it stood
    expect(pipeline.split('feetRings.stand(').length - 1).toBe(1);
    expect(pipeline.indexOf('feetHere = feetRings.stand(frame.objects);')).toBeGreaterThan(pipeline.indexOf("rainHere = frame.objects.some((object) => object.part === 'rain');"));
    expect(pipeline).toContain("if (part === 'water' && feetHere && pass.name === 'stamp') r.render(sFeet, c);");
    expect(pipeline).toContain('feetRings.dispose();');
  });
});
