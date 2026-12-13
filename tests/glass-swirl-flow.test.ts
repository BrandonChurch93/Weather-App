// THE SWIRL'S OWN FLOW AND THE LOOP'S SEAM (fault row 584; the lead's order D1165 of Dec 13, 2026, items 2 and 3).
// kit/03-METHOD.md's `loop-closes` compares a frame with the frame two bars later; the seam a visitor sees is the
// STEP from the loop's last frame to its first (479 to 480 at 240 frames a bar). Before this the swirl stood in its
// body's frame and the body's turn (the rays', 30 degrees a loop) snapped it back at the seam: MEASURED on main
// 1076d4dd, Nampa sunny, Desktop 1408x792 at pixel ratio 1, in the ball: 4,321 px over 24 of 255 at 479 to 480
// against 33 and 53 on its neighbours. Held here on the numbers the text runs by and on the text itself; the drawn
// count is tests/world-loop-step.mjs's. What the swirl alone left at the seam was the body's four seed bubbles, which
// the body's turn carried round and back (Desktop, reduced motion: 190 px at the seam, 137 of them the bubbles' old and
// new places); where the swirl flows they stand with it (uSmallBubbleStill). MEASURED then, Desktop: 71 at the seam
// against 63 and 75.
import { describe, expect, it } from 'vitest';
import type { ShaderMaterial, WebGLRenderer } from 'three';
import { dressGlass, publishGlass } from '../src/world/glass/dress';
import { glassFrag } from '../src/world/glass/shaders';
import { FIRE_SWIRL } from '../src/world/glass/settings';
import { MOTION } from '../src/world/shared/motion';

const FRAMES = 480; // one loop, at the film's 240 frames a bar
const barsAt = (frame: number): number => (frame * MOTION.loopBars) / FRAMES;
const RUN = FIRE_SWIRL.flow / (FIRE_SWIRL.arms[0] * FIRE_SWIRL.twist[0]); // e-folds of the radius a loop
const fract = (x: number): number => x - Math.floor(x), mod = (x: number, y: number): number => x - y * Math.floor(x / y);
// The text's own chance (shaders.ts, fireHash) and its law of a thread's strength, restated in numbers.
const fireHash = (x0: number): number => { let x = fract(x0 * 0.1031); x *= x + 33.33; return fract((x + x) * x); };
const strength = (slr: number, id: number, c: number, share: number): number => {
  const vp = Math.max(Math.floor(RUN * FIRE_SWIRL.along + 0.5), 1);
  const v = slr * FIRE_SWIRL.along + id * 7.31 - share * vp, vc = mod(Math.floor(v), vp), t = fract(v);
  const a = fireHash(id * 12.9898 + vc * 78.233 + c * 1.85), b = fireHash(id * 12.9898 + mod(vc + 1, vp) * 78.233 + c * 1.85);
  return a + (b - a) * t * t * (3 - 2 * t);
};
const shareAt = (frame: number): number => fract(barsAt(frame) / MOTION.loopBars);

describe('the swirl inside a ball of fire flows by itself and closes at the loop\'s seam', () => {
  it('runs a whole count of the strengths\' steps a loop, one arm spacing', () => {
    expect(FIRE_SWIRL.flow).toBe(1);
    expect(RUN).toBeCloseTo(4 / 3, 12);
    expect(RUN * FIRE_SWIRL.along).toBeCloseTo(4, 9); // `vp`: 4 steps, so a run of one loop lands each strength on its own place
  });

  it('steps from frame 479 to frame 480 no further than between their neighbours', () => {
    let seam = 0, before = 0, after = 0, closes = 0;
    for (const c of [0, 2]) for (let id = 0; id < 27; id += 1) for (let n = 0; n <= 280; n += 1) {
      const slr = -2.8 + n * 0.01; // from the knot's edge (0.06 of the radius) to the rim
      const at = (frame: number) => strength(slr, id, c, shareAt(frame));
      before = Math.max(before, Math.abs(at(479) - at(478))); seam = Math.max(seam, Math.abs(at(480) - at(479))); after = Math.max(after, Math.abs(at(481) - at(480)));
      closes = Math.max(closes, Math.abs(at(480) - at(0)), Math.abs(strength(slr, id, c, 1) - strength(slr, id, c, 0)));
    }
    expect(closes).toBeLessThan(1e-9); // kit/03-METHOD.md, loop-closes: two bars later is the same
    // A frame is 1 / 120 of a step of the strengths; the eased mix of two chances moves by at most 1.5 times that share of their difference.
    expect(before).toBeGreaterThan(0.004); expect(before).toBeLessThan(0.0126);
    expect(after).toBeGreaterThan(0.004); expect(after).toBeLessThan(0.0126);
    expect(seam).toBeLessThanOrEqual(1.05 * Math.max(before, after)); // THE SEAM: no larger than its neighbours' steps
  });

  it('is given the loop\'s share at each draw by the pass\'s frame, and none where a dress names no swirl', () => {
    const drawn: ShaderMaterial[] = [];
    const renderer = { autoClear: true, render(scene: { children: { material: ShaderMaterial }[] }) { drawn.push(scene.children[0]!.material); } };
    const card = renderer as unknown as WebGLRenderer;
    const tetra = { positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1]), normals: new Float32Array([-1, -1, -1, 1, 0, 0, 0, 1, 0, 0, 0, 1]), indices: new Uint32Array([0, 2, 1, 0, 1, 3, 0, 3, 2, 1, 2, 3]), radius: 1 };
    const fire = { rgb: [4, 3, 2], radiusM: 1, bodyShare: 0.4, skinShare: 0, skinTimes: 1, low: 0, reach: 1, root: 0, rootReach: 1, climb: 0, glint: 0, glintPower: 1, dome: 0, ballRim: 0, ballRimThin: 1, coreReach: 0.5, coreLeast: 0.1 };
    const swirl = { amount: 16, threads: [27, 65], white: 0.45, ridge: 4 };
    const one = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    publishGlass(card, {});
    try {
      const dress = dressGlass(card, tetra, { body: 'solid', grade: 'light', small: true, fire: { ...fire, swirl } } as never);
      const flowAt = (frame?: { motionBars: number; reducedMotion?: boolean }): [number, number] => {
        drawn.length = 0;
        expect(dress.draw({ name: 'glass', camera: {} as never, ...(frame ? { frame } : {}) }, one)).toBe(true);
        const flow = drawn[0]!.uniforms.uFireSwirlFlow!.value as { x: number; y: number };
        return [flow.x, flow.y];
      };
      expect(flowAt({ motionBars: barsAt(0) })).toEqual([0, RUN]);
      expect(flowAt({ motionBars: barsAt(240) })).toEqual([0.5, RUN]);
      expect(flowAt({ motionBars: barsAt(479) })[0]).toBeCloseTo(479 / 480, 12);
      expect(flowAt({ motionBars: barsAt(480) })).toEqual([0, RUN]); // the loop's last step lands on its start
      expect(flowAt({ motionBars: barsAt(600) })[0]).toBeCloseTo(0.25, 12);
      // Reduced motion: half speed, over two loops (kit/spec/MOTION.md 2.4), as the vapour's loop.
      expect(flowAt({ motionBars: barsAt(480), reducedMotion: true })).toEqual([0.5, RUN]);
      expect(flowAt({ motionBars: barsAt(960), reducedMotion: true })).toEqual([0, RUN]);
      // A pass with no frame draws the loop's start.
      expect(flowAt()).toEqual([0, RUN]);
      dress.dispose();
      // The seed bubbles stand with a swirl that flows, and by the model where no swirl is named.
      const bubbles = { at: [[0.1, 0.2, 0, 0.05]], gain: 1, fill: 0.2, rim: 0.5, tight: 40 };
      const still = (opts: object): number => { const d = dressGlass(card, tetra, { body: 'solid', grade: 'light', small: true, bubbles, ...opts } as never); drawn.length = 0; expect(d.draw({ name: 'glass', camera: {} as never }, one)).toBe(true); const v = drawn[0]!.uniforms.uSmallBubbleStill!.value as number; d.dispose(); return v; };
      expect(still({ fire: { ...fire, swirl } })).toBe(1);
      expect(still({ fire })).toBe(0);
      expect(still({ reachM: 0.3 })).toBe(0); // a small body with no fire
      // No swirl named: no run, and the share is left at 0 whatever the frame, so the text runs as it did before, to the bit.
      const bare = dressGlass(card, tetra, { body: 'solid', grade: 'light', small: true, fire } as never);
      drawn.length = 0;
      expect(bare.draw({ name: 'glass', camera: {} as never, frame: { motionBars: barsAt(479) } }, one)).toBe(true);
      const none = drawn[0]!.uniforms.uFireSwirlFlow!.value as { x: number; y: number };
      expect([none.x, none.y]).toEqual([0, 0]);
      bare.dispose();
    } finally { publishGlass(card, null); }
  });

  it('stands in the world\'s axes with its core, and its strengths and sparks repeat every run (the text)', () => {
    const own = { floorM: 0.1, small: true, body: 0, fire: true } as const, fired = glassFrag(0, false, 'solid', false, own), plain = glassFrag(0, false, 'solid', false, { ...own, fire: false });
    expect(fired).toContain('uniform vec4 uFireSwirl, uFireSwirlTint; uniform vec2 uFireSwirlFlow;');
    expect(plain).not.toContain('uFireSwirlFlow');
    // The place: the world's axes at the body's own size where the swirl flows, the body's frame where it does not.
    expect(fired).toContain('vec2 sq0 = (uFireSwirlFlow.y > 0.0 ? fcd.xy * length(modelMatrix[0].xyz) : (fcd * mat3(modelMatrix)).xy) / fRa; bool flows = uFireSwirlFlow.y > 0.0;');
    // The core stands unturned with it.
    expect(fired).toContain('uFireCoreAt * (fRb * length(modelMatrix[0].xyz)), max(uFireEdge.y, uFireSwirlFlow.y > 0.0 ? 1.0 : 0.0)));');
    // The run, in whole steps; the strengths and the sparks by the step's place within the run.
    expect(fired).toContain(`float vp = max(floor(uFireSwirlFlow.y * ${FIRE_SWIRL.along.toFixed(1)} + 0.5), 1.0); float qp = max(floor(uFireSwirlFlow.y * n * ${FIRE_SWIRL.sparks.along} + 0.5), 1.0);`);
    expect(fired).toContain(`float v = slr * ${FIRE_SWIRL.along.toFixed(1)} + id * 7.31 - uFireSwirlFlow.x * vp; float vc = flows ? mod(floor(v), vp) : floor(v); float vi = id * 12.9898 + vc * 78.233 + c * 1.85;`);
    expect(fired).toContain('float s = mix(fireHash(vi), fireHash(flows ? id * 12.9898 + mod(vc + 1.0, vp) * 78.233 + c * 1.85 : vi + 78.233), smoothstep(0.0, 1.0, fract(v)));');
    expect(fired).toContain(`float q = slr * n * ${FIRE_SWIRL.sparks.along} + id * 3.7 - uFireSwirlFlow.x * qp;`);
    expect(fired).toContain('fireHash((flows ? mod(floor(q), qp) : floor(q)) * 37.7 + id * 91.3 + c)');
    // The seed bubbles: at the body's place and size in the world's axes where they stand still (a mirrored model keeps its side up), by the model where not.
    const bubbled = glassFrag(0, false, 'solid', false, { ...own, bubbles: true });
    expect(bubbled).toContain('uniform vec4 uSmallBubble[4]; uniform vec4 uSmallBubbleLook; uniform float uSmallBubbleStill;');
    expect(bubbled).toContain('vec3 c = (uSmallBubbleStill > 0.5 ? modelMatrix[3].xyz + uSmallBubble[i].xyz * vec3(unit, unit * sign(determinant(mat3(modelMatrix))), unit) : (modelMatrix * vec4(uSmallBubble[i].xyz, 1.0)).xyz) - P;');
  });
});
