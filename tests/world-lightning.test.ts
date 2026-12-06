import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldEvent } from '../src/core/frame';
import { GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';
import { BOLT, boltGrown, boltLines, boltShare } from '../src/world/light/bolt';
import { LIGHTNING, flashShare, flashesOf, lightningLights, lightningShare, strokesOf, type FlashBody } from '../src/world/light/lightning';

// Lightning through light() (the lead's order of Dec 6, 2026, 6:33 AM MT; kit/spec/MOTION.md 3.8 and M10; METHOD, One
// sky, one light). A flash is a running event of the frame; src/world/light/lightning.ts turns it into light()'s
// nearby lights, and the pipeline enters them at the frame's start. With no event running there is no light.

const SEED = 20260618, BEATS_PER_BAR = 4, BEAT_S = 1;
const event = (name: string, startBars: number, more: Partial<WorldEvent> = {}): WorldEvent => ({ name, share: 0, startBars, strength: 1, by: 'schedule', fade: false, ...more }) as WorldEvent;
const BODY: FlashBody = { middle: [0, 0.4, 0], widthM: 0.6, heightM: 0.4, waterY: 0 };
const STARTS = Array.from({ length: 64 }, (_, n) => n * 0.25);

describe('a flash is 2 or 3 strokes inside 0.35 s (MOTION 3.8, the planner\'s ruling for M10)', () => {
  it('the strokes are 100%, 70% and 45% in order, 0.12 s apart, and the same start and seed give the same strokes', () => {
    const counts = new Set<number>();
    for (const startBars of STARTS) {
      const strokes = strokesOf(SEED, LIGHTNING.glow, startBars);
      counts.add(strokes.length);
      expect(strokes.length).toBeGreaterThanOrEqual(2);
      expect(strokes.length).toBeLessThanOrEqual(3); // never more than 3 strokes in a second: a flash has at most 3
      expect(strokes.map((stroke) => stroke.share)).toEqual([1, 0.7, 0.45].slice(0, strokes.length));
      expect(strokes[0].atS).toBe(0); // the first stroke is the event's start, on its beat
      for (let k = 1; k < strokes.length; k++) expect(strokes[k].atS - strokes[k - 1].atS).toBeCloseTo(0.12, 12); // D5: 0.12 s apart
      expect(strokes[strokes.length - 1].atS + LIGHTNING.fadeS).toBeLessThanOrEqual(0.35);
      expect(strokesOf(SEED, LIGHTNING.glow, startBars)).toEqual(strokes);
    }
    expect([...counts].sort()).toEqual([2, 3]); // both lengths occur over a schedule's starts
  });

  it('each stroke is full on the frame it begins and gone 0.1 s later; then the afterglow fades over one beat; dark before and after', () => {
    const strokes = strokesOf(SEED, LIGHTNING.glow, 4.25), last = strokes[strokes.length - 1], afterS = LIGHTNING.afterglow.beats * BEAT_S;
    expect(flashShare(strokes, -1 / 60, afterS)).toBe(0);
    expect(flashShare(strokes, 0, afterS)).toBe(1);
    expect(flashShare(strokes, 0.05, afterS)).toBeCloseTo(0.5, 9);
    expect(flashShare(strokes, 0.0999, afterS)).toBeCloseTo(LIGHTNING.afterglow.share, 2); // the stroke is gone: the afterglow alone
    strokes.forEach((stroke) => expect(flashShare(strokes, stroke.atS, afterS)).toBe(stroke.share));
    const end = last.atS + LIGHTNING.fadeS;
    expect(flashShare(strokes, end, afterS)).toBeCloseTo(LIGHTNING.afterglow.share, 9);
    expect(flashShare(strokes, end + afterS / 2, afterS)).toBeCloseTo(LIGHTNING.afterglow.share / 4, 9); // it falls by a square
    expect(flashShare(strokes, end + afterS, afterS)).toBeCloseTo(0, 12);
    expect(flashShare(strokes, end + afterS + 5, afterS)).toBe(0);
    // Never over the full light, and after the last stroke it only falls.
    let before = Infinity;
    for (let s = end; s <= end + afterS; s += 1 / 60) { const now = flashShare(strokes, s, afterS); expect(now).toBeLessThanOrEqual(before); before = now; }
    for (let s = 0; s <= 2; s += 1 / 240) expect(flashShare(strokes, s, afterS)).toBeLessThanOrEqual(1);
    // The event is 2 beats long (the keeper's line): the flash and its afterglow end inside it.
    expect(end + afterS).toBeLessThanOrEqual(2 * BEAT_S);
  });
});

describe('the frame\'s flashes become light()\'s nearby lights, and nothing else', () => {
  it('no event of lightning running: no flash, no light (the frame is drawn as it was)', () => {
    expect(flashesOf({ motionBars: 2.5 }, SEED, BEATS_PER_BAR, BEAT_S)).toEqual([]);
    expect(flashesOf({ motionBars: 2.5, events: [] }, SEED, BEATS_PER_BAR, BEAT_S)).toEqual([]);
    expect(flashesOf({ motionBars: 2.5, events: [event('gust', 2.25), event('bow.shoot', 2), event('drip', 2.5)] }, SEED, BEATS_PER_BAR, BEAT_S)).toEqual([]);
    expect(flashesOf({ motionBars: 2.5, events: [event(LIGHTNING.glow, 2.5, { waiting: true } as Partial<WorldEvent>)] }, SEED, BEATS_PER_BAR, BEAT_S)).toEqual([]);
    expect(lightningLights([], BODY)).toEqual([]);
  });

  it('a glow is one light inside the cloud, full on its first frame; a strike adds its foot over the water; an event of no strength gives none', () => {
    const glow = flashesOf({ motionBars: 4.25, events: [event(LIGHTNING.glow, 4.25)] }, SEED, BEATS_PER_BAR, BEAT_S);
    expect(glow.map((flash) => [flash.name, flash.share, flash.sinceS])).toEqual([[LIGHTNING.glow, 1, 0]]);
    // D2: the flash's own place, sources and path are the same on every frame of it: no source moves between strokes.
    const later = flashesOf({ motionBars: 4.25 + 0.2 / (BEATS_PER_BAR * BEAT_S), events: [event(LIGHTNING.glow, 4.25)] }, SEED, BEATS_PER_BAR, BEAT_S);
    expect([later[0].spot, later[0].sources, later[0].heading, later[0].strokes]).toEqual([glow[0].spot, glow[0].sources, glow[0].heading, glow[0].strokes]);
    expect(Math.hypot(...glow[0].heading)).toBeCloseTo(1, 12);
    expect(LIGHTNING.path.length).toBeLessThanOrEqual(0.1); // short enough that the eye reads one place
    expect(LIGHTNING.white).toBe(240 / 255); // D13: the level called white
    const lights = lightningLights(glow, BODY);
    expect(lights.length).toBe(glow[0].sources); // the sources share the flash's light
    expect(lights.reduce((sum, light) => sum + light.colour[2], 0)).toBeCloseTo(LIGHTNING.rgb[2], 12);
    expect(lights[0].radiusM).toBeCloseTo(LIGHTNING.heart.radius * BODY.widthM, 12);
    // Inside the body's box, whatever the seeded spot: the heart's place and its spread are shares of the body.
    for (const startBars of STARTS) {
      const [at] = lightningLights(flashesOf({ motionBars: startBars, events: [event(LIGHTNING.glow, startBars)] }, SEED, BEATS_PER_BAR, BEAT_S), BODY);
      expect(Math.abs(at.centreM[0] - BODY.middle[0])).toBeLessThan(BODY.widthM / 4);
      expect(Math.abs(at.centreM[1] - BODY.middle[1])).toBeLessThan(BODY.heightM / 4);
      expect(Math.abs(at.centreM[2] - BODY.middle[2])).toBeLessThan(BODY.widthM / 4);
    }
    const strike = lightningLights(flashesOf({ motionBars: 5.5, events: [event(LIGHTNING.strike, 5.5)] }, SEED, BEATS_PER_BAR, BEAT_S), BODY);
    const foot = strike[strike.length - 1];
    expect(strike.length).toBeGreaterThanOrEqual(2);
    expect(strike.length).toBeLessThanOrEqual(LIGHTNING.path.most + 1); // light() carries them all: METHOD's four at the most
    expect(foot.centreM[1]).toBeCloseTo(BODY.waterY + LIGHTNING.foot.upM, 12);
    expect(foot.colour[2]).toBeCloseTo(LIGHTNING.rgb[2] * LIGHTNING.foot.share, 12);
    // 0.05 s on: half the light. Between the strokes' end and the afterglow's: a little. After the event's light: none entered.
    const half = lightningLights(flashesOf({ motionBars: 4.25 + 0.05 / (BEATS_PER_BAR * BEAT_S), events: [event(LIGHTNING.glow, 4.25)] }, SEED, BEATS_PER_BAR, BEAT_S), BODY);
    expect(half.reduce((sum, light) => sum + light.colour[0], 0)).toBeCloseTo(LIGHTNING.rgb[0] / 2, 6);
    expect(lightningLights(flashesOf({ motionBars: 4.25 + 1.9 / (BEATS_PER_BAR * BEAT_S), events: [event(LIGHTNING.glow, 4.25)] }, SEED, BEATS_PER_BAR, BEAT_S), BODY)).toEqual([]);
    expect(lightningLights(flashesOf({ motionBars: 4.25, events: [event(LIGHTNING.glow, 4.25, { strength: 0 })] }, SEED, BEATS_PER_BAR, BEAT_S), BODY)).toEqual([]);
  });

  it('the light is fit at deep night and never more than `most` times itself at another hour', () => {
    expect(lightningShare(3, 3)).toBe(1);
    expect(lightningShare(3, 6)).toBe(0.5);
    expect(lightningShare(3, 0.01)).toBe(LIGHTNING.most);
  });

  it('the pipeline enters the flash through light() alone and the glass reads it from light() alone; with no flash the glass reads nothing', () => {
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline).toContain('flashes = flashesOf(frame, seed, MOTION.beatsPerBar, config.motion.liveBeatSeconds);');
    expect(pipeline).toContain('cloudWallU.uNearLine.value.set(bolts.length > 0 ? GLASS.nearLine.lines : 0, bolts.length > 0 ? GLASS.nearLine.hoop : 0);');
    const large = glassFrag(0, true, 'shell', true, { vapour: 'lift', arrival: true });
    expect(large).toContain('if(uNearLine.x > 0.0) lines += light(Wp, -N).nearby * (uNearLine.x * skyShare);');
    expect(large).toContain('if(uNearLine.y > 0.0) nearRim = vec4(Wp, uNearLine.y);');
    expect(large).toContain('if(nearRim.w > 0.0) rimLight += (light(nearRim.xyz, nW).nearby + light(nearRim.xyz, -nW).nearby) * nearRim.w;');
    expect(large.split('uNearLine').length - 1).toBe(6); // its note is none of these: the uniform, and the two guarded reads
    expect(large).toContain('uniform vec2 uNearLine;\n#endif'); // under OWN_SHAPE == 1: the large cloud's alone
    // No lamp of its own: the lightning's file writes no shader and no uniform.
    const own = readFileSync('src/world/light/lightning.ts', 'utf8');
    expect(/uniform|gl_FragColor|THREE/.test(own)).toBe(false);
    expect(GLASS.nearLine.lines).toBeGreaterThan(0);
  });

  it('the sky\'s line on the wall keeps its whole self with the sun over the horizon: the night\'s share begins under it', () => {
    const night = GLASS.nearLine.night;
    expect(night.sunDeg[1]).toBeLessThan(0);
    expect(night.sunDeg[0]).toBeLessThan(night.sunDeg[1]);
    expect(night.share).toBeGreaterThan(0); // never dead between flashes
    expect(night.share).toBeLessThan(1);
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline).toContain('cloudWallU.uSkyLine.value.x = GLASS.skyLine.gain * (1 - (1 - night.share) * (1 - dayShare));');
  });
});

describe('the channel (METHOD part 6, the bolt; D3)', () => {
  const TOP: [number, number, number] = [0.01, 0.42, 0], FOOT: [number, number, number] = [0.01, 0, 0];
  it('one main channel unbroken from the core to the water, and 2 to 4 side forks that die out, one or two of them large', () => {
    const forks = new Set<number>(), large = new Set<number>();
    for (const startBars of STARTS) {
      const lines = boltLines(SEED, startBars, TOP, FOOT), [main, ...sides] = lines;
      expect(main.points[0]).toEqual(TOP);
      expect(main.points[main.points.length - 1]).toEqual(FOOT);
      expect(main.points.length).toBe(2 ** BOLT.splits + 1);
      expect(main.share.every((share) => share === 1)).toBe(true); // unbroken, at its full light all the way
      for (let i = 1; i < main.points.length; i++) expect(main.points[i][1]).toBeLessThan(main.points[i - 1][1]); // it only falls
      expect(sides.length).toBeGreaterThanOrEqual(BOLT.forks[0]);
      expect(sides.length).toBeLessThanOrEqual(BOLT.forks[1]);
      forks.add(sides.length);
      const big = sides.filter((side) => side.share[0] === 1).length;
      expect(big).toBeGreaterThanOrEqual(BOLT.large[0]);
      expect(big).toBeLessThanOrEqual(BOLT.large[1]);
      large.add(big);
      for (const side of sides) {
        expect(main.points).toContainEqual(side.points[0]); // it leaves the channel
        expect(side.share[side.share.length - 1]).toBe(0); // and dies out
        expect(Math.min(...side.points.map((point) => point[1]))).toBeGreaterThanOrEqual(FOOT[1] - 1e-9); // never under the water
      }
    }
    expect([...forks].sort()).toEqual([2, 3, 4]);
    expect([...large].sort()).toEqual([1, 2]);
  });

  it('bolt-steady: a flash drawn twice has the same path, and two flashes have different paths', () => {
    expect(boltLines(SEED, 5.5, TOP, FOOT)).toEqual(boltLines(SEED, 5.5, TOP, FOOT));
    expect(boltLines(SEED, 5.5, TOP, FOOT)[0].points).not.toEqual(boltLines(SEED, 13.5, TOP, FOOT)[0].points);
    expect(boltLines(SEED, 5.5, TOP, FOOT)[0].points).not.toEqual(boltLines(SEED + 1, 5.5, TOP, FOOT)[0].points);
  });

  it('the channel is lit by the strokes alone, no longer than 0.15 s a stroke, and runs to the water over 2 frames', () => {
    const strokes = strokesOf(SEED, LIGHTNING.strike, 5.5);
    expect(boltShare(strokes, 0)).toBe(1);
    expect(boltShare(strokes, 0.12)).toBe(0.7);
    expect(LIGHTNING.fadeS).toBeLessThanOrEqual(0.15);
    expect(boltShare(strokes, strokes[strokes.length - 1].atS + LIGHTNING.fadeS)).toBeCloseTo(0, 12); // no afterglow on the channel
    expect(boltShare(strokes, strokes[strokes.length - 1].atS + LIGHTNING.fadeS + 0.01)).toBe(0);
    expect(boltShare(strokes, -0.01)).toBe(0);
    expect(boltGrown(0)).toBe(0.5);
    expect(boltGrown(1 / 60)).toBe(1);
    expect(boltGrown(0.2)).toBe(1); // later strokes relight the same channel, whole
  });
});
