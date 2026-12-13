import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { KIND_SUNS, SUN } from '../src/world/family/settings';
import { sunBallOf } from '../src/world/light/sun-ball';
import { MOTION } from '../src/world/shared/motion';

// The sun's ball beside a cloud, handed to the vapour's builder in the pipeline's `vapourFrame.sunBall` (the lead's
// ruling, Dec 12, 2026). No pixel is read: the numbers are the frame's own and the family's shape.

const read = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const shape = { rows: ['partly-cloudy-sun'], widthShare: 1.22, at: [0, 0, 0], ballShare: 0.3 };
const sun = { part: 'partly-cloudy-sun', at: { position: [0.3, 1.9, -0.2], scale: [2, 2, 2] }, box: [0.25, 0.25, 0.25] };
const cloud = { part: 'glass', at: { position: [0, 1.5, 0], scale: [1, 1, 1] }, box: [2, 1, 0.5] };

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
/** Now in a kind as the stage hands it on a size, at a share of the loop. */
const frameOf = (kind: string, size: 'desktop' | 'ipad' | 'iphone', loop = 0): WorldFrame => {
  const at = config.sizes[size];
  const format: WorldFormat = { layout: size, width: at.width, height: at.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return stageFrame({ address: parseAddress(`/now?size=${size}&kind=${kind}`, config), format, motionBars: loop * MOTION.loopBars, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
};
/** The two suns as the pipeline reads them (its `SHOULDER_SUNS`, pinned by text below). */
const SHOULDER_SUNS = [KIND_SUNS.partly_cloudy, KIND_SUNS.showers].map((K) => ({ rows: K.rows, widthShare: K.widthShare, at: K.at, ballShare: K.shape.ballShare ?? SUN.ballShare }));
const ballOf = (frame: WorldFrame) => sunBallOf(frame.objects, SHOULDER_SUNS, frame.objects.find((object) => object.part === 'glass'));

describe('the sun\'s ball beside a cloud', () => {
  it('stands where the frame stands the sun\'s object, with the family\'s ball in its width', () => {
    const ball = sunBallOf([cloud, sun], [shape], cloud)!;
    expect(ball.part).toBe('partly-cloudy-sun');
    expect(ball.centreM).toEqual([0.3, 1.9, -0.2]);
    expect(ball.radiusM).toBeCloseTo(0.5 * 1.22 * 0.3, 12);
    // In the sculpture's box: x over half its width, y over half its height, z over half its depth, the radius over half its height.
    expect(ball.inBox![0]).toBeCloseTo(0.3, 12);
    expect(ball.inBox![1]).toBeCloseTo(0.8, 12);
    expect(ball.inBox![2]).toBeCloseTo(-0.8, 12);
    expect(ball.inBox![3]).toBeCloseTo(0.366, 12);
  });

  it('goes with the object from frame to frame, and with the shape\'s own shift in boxes', () => {
    const risen = { ...sun, at: { ...sun.at, position: [0.3, 1.95, -0.2] } };
    expect(sunBallOf([risen], [shape])!.centreM[1]).toBeCloseTo(1.95, 12);
    expect(sunBallOf([sun], [{ ...shape, at: [0.1, -0.2, 0] }])!.centreM).toEqual([0.3 + 0.05, 1.9 - 0.1, -0.2]);
  });

  it('is placed in the sculpture as it stands: risen by its own hover and turned by its own turn', () => {
    const rest = sunBallOf([cloud, sun], [shape], cloud)!.inBox!;
    const risen = sunBallOf([cloud, sun], [shape], cloud, { liftM: 0.01, turnRad: 0 })!.inBox!;
    expect(risen[1]).toBeCloseTo(rest[1] - 0.01 / 0.5, 12); // the cloud rose 0.01 m under a sun that did not: the sun is lower in its box by that over half its height
    expect([risen[0], risen[2], risen[3]]).toEqual([rest[0], rest[2], rest[3]]);
    // A quarter turn of the sculpture about its upright (three's Y turn: its +x goes to the world's -z): a sun at the world's +x of its middle stands at the sculpture's own +z.
    const side = { ...sun, at: { ...sun.at, position: [0.5, 1.5, 0] } };
    const turned = sunBallOf([cloud, side], [shape], cloud, { liftM: 0, turnRad: Math.PI / 2 })!.inBox!;
    expect(turned[0]).toBeCloseTo(0, 12);
    expect(turned[2]).toBeCloseTo(0.5 / 0.25, 12);
    // The world's place is the sun's own and is not moved by how the cloud stands.
    expect(sunBallOf([cloud, sun], [shape], cloud, { liftM: 0.01, turnRad: 0.3 })!.centreM).toEqual([0.3, 1.9, -0.2]);
  });

  it('is null in a frame with no such sun, and names no box where the frame has no sculpture', () => {
    expect(sunBallOf([cloud], [shape], cloud)).toBeNull();
    expect(sunBallOf([sun], [shape])!.inBox).toBeNull();
  });

  it('on the stage\'s own frames: a ball in Partly Cloudy and in Showers on every size, none in a kind with no sun beside its cloud', () => {
    for (const size of ['desktop', 'ipad', 'iphone'] as const) {
      for (const [kind, part] of [['partly_cloudy', 'partly-cloudy-sun'], ['showers', 'showers-sun']] as const) {
        const frame = frameOf(kind, size), ball = ballOf(frame)!, sun = frame.objects.find((object) => object.part === part)!;
        expect(ball, `${kind} ${size}`).not.toBeNull();
        expect(ball.part).toBe(part);
        expect(ball.centreM).toEqual([...sun.at.position]); // the family draws the ball on the object's own place (its shift is 0 boxes)
        expect(ball.radiusM).toBeCloseTo(sun.box[0] * sun.at.scale[0] * 1.22 * 0.3, 12);
        expect(ball.radiusM).toBeGreaterThan(0);
        // Behind the cloud and above its middle, its middle within the sculpture's box across and up, its ball smaller than the sculpture is tall.
        const [bx, by, bz, br] = ball.inBox!;
        expect(Math.abs(bx), `${kind} ${size} across`).toBeLessThan(1);
        expect(by, `${kind} ${size} up`).toBeGreaterThan(0); expect(by).toBeLessThan(1.5);
        expect(bz, `${kind} ${size} behind`).toBeLessThan(0);
        expect(br).toBeGreaterThan(0.1); expect(br).toBeLessThan(1);
      }
      for (const kind of ['cloudy', 'sunny', 'rain', 'tornado', 'clear_night']) expect(ballOf(frameOf(kind, size)), `${kind} ${size}`).toBeNull();
    }
  });

  it('rides the sun\'s own hover: the stage moves the object\'s place through the loop and the ball\'s middle is that place', () => {
    const ys = [0, 0.125, 0.25, 0.5, 0.75].map((loop) => ballOf(frameOf('partly_cloudy', 'desktop', loop))!.centreM[1]);
    expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(0.001); // metres: it rises and sinks
    for (const loop of [0, 0.125, 0.25, 0.5, 0.75]) {
      const frame = frameOf('partly_cloudy', 'desktop', loop);
      expect(ballOf(frame)!.centreM).toEqual([...frame.objects.find((object) => object.part === 'partly-cloudy-sun')!.at.position]);
    }
  });

  it('is handed by the pipeline for the two suns that stand beside a cloud, and read by no draw of the world\'s', () => {
    const pipeline = read('src/world/pipeline.ts');
    expect(pipeline).toContain('const SHOULDER_SUNS = [KIND_SUNS.partly_cloudy, KIND_SUNS.showers].map(');
    expect(pipeline).toContain('sunBall: sunBallOf(frame.objects, SHOULDER_SUNS, glass, cloudStood((((frame.motionBars / MOTION.loopBars) % 1) + 1) % 1))');
    // The cloud's rise and turn handed with it are the two lines the cloud's own model is written by, at the same share of the loop.
    expect(pipeline).toContain('const cloudStood = (loop: number) => ({ liftM: hover.x * Math.sin(2 * Math.PI * (loop + hover.y)), turnRad: rad(MOTION.turnDeg) * Math.sin(2 * Math.PI * (loop + hover.y - 0.25)) });');
    expect(pipeline).toContain('const p = (((bars / MOTION.loopBars) % 1) + 1) % 1;');
    expect(pipeline).toContain('const hv = hover.x * Math.sin(2 * Math.PI * (p + hover.y));');
    expect(pipeline).toContain('const turn = rad(MOTION.turnDeg) * Math.sin(2 * Math.PI * (p + hover.y - 0.25));');
    expect(pipeline.split('sunBall').length - 1).toBe(5); // the two imports' line and note, the note at the cloud's rise, the hand-over (its name and its maker): nothing else reads it
    expect(KIND_SUNS.partly_cloudy.rows).toEqual(['partly-cloudy-sun']);
    expect(KIND_SUNS.showers.rows).toEqual(['showers-sun']);
  });
});
