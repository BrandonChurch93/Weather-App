import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldEvent } from '../src/core/frame';
import { GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';
import * as THREE from 'three';
import { BOLT, boltGrown, boltLines, boltShare, channelLights, createBolt, crossingAt, flashLine, forkClearM, strikeFoot, strikeLights } from '../src/world/light/bolt';
import { eventsOfFrame } from '../src/motion/events';
import { LIGHTNING, closeCut, flashGapBeats, flashTimetable, flashesKept, flashesOf, flashShare, lightningLights, lightningShare, strokesOf, type FlashBody } from '../src/world/light/lightning';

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
    // The foot's place has its own name (the water reads the bolt's image round it): under the foot's light, on the water.
    const strikes = flashesOf({ motionBars: 5.5, events: [event(LIGHTNING.strike, 5.5)] }, SEED, BEATS_PER_BAR, BEAT_S);
    expect(strikeFoot(strikes, BODY)).toEqual([foot.centreM[0], BODY.waterY, foot.centreM[2]]);
    expect(strikeFoot(glow, BODY)).toBeNull();
    expect(strikeFoot([], BODY)).toBeNull();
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

  it('a near view takes less of the stroke: whole up to `near.area` of the frame, the square root of that over the cloud\'s share above; never more than whole, never under nothing (fault 318, law M10)', () => {
    expect(closeCut(LIGHTNING.near.area)).toBe(1);
    expect(closeCut(LIGHTNING.near.area / 4)).toBe(1); // a far view: the Now page's cloud, the week's
    expect(closeCut(0)).toBe(1);
    expect(closeCut(LIGHTNING.near.area * 4)).toBeCloseTo(0.5, 12); // four times the area, half the light
    expect(closeCut(1)).toBeCloseTo(Math.sqrt(LIGHTNING.near.area), 12); // the cloud fills the frame
    expect(closeCut(1e9)).toBeGreaterThan(0);
    for (let share = 0.01; share < 2; share += 0.01) expect(closeCut(share + 0.01)).toBeLessThanOrEqual(closeCut(share)); // never brighter nearer
    expect(LIGHTNING.near.area).toBeGreaterThan(0);
    expect(LIGHTNING.near.area).toBeLessThanOrEqual(1);
  });

  it('the pipeline enters the flash through light() alone and the glass reads it from light() alone; with no flash the glass reads nothing', () => {
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline).toContain('flashes = flashesOf(frame, seed, MOTION.beatsPerBar, config.motion.liveBeatSeconds);');
    expect(pipeline).toContain('cloudWallU.uNearLine.value.set(bolts.length > 0 ? GLASS.nearLine.lines : 0, bolts.length > 0 ? GLASS.nearLine.hoop : 0);');
    // The nearness cut (fault 318) is on the cloud's own lights, its bolt and its channel, by one share; the tower's stroke keeps its own (`towerLights`, below).
    expect(pipeline).toContain('const bolts = sculptureHere ? lightningLights(flashes, flashBody, strokeShare) : [];');
    expect(pipeline).toContain('const strokeShare = lightningShare(exposureOf(LIGHTNING.fitSunDeg), postMat.uniforms.uExposure.value) * closeCut(');
    expect(pipeline.split('* strokeShare').length - 1).toBe(2); // the bolt and the channel's lights
    expect(pipeline.split('closeCut(').length - 1).toBe(1);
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
  // The forks' count is the lead's ruling D300 of Dec 6, 2026, 2:40 PM MT (five or more, by the picture; it stands in place of D3's 2 to 4).
  it('one main channel unbroken from the core to the water, and five or more side forks that die out, one or two of them large', () => {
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
      const big = sides.filter((side) => side.share[0] === BOLT.largeShare).length;
      expect(big).toBeGreaterThanOrEqual(BOLT.large[0]);
      expect(big).toBeLessThanOrEqual(BOLT.large[1]);
      large.add(big);
      for (const side of sides) {
        expect(main.points).toContainEqual(side.points[0]); // it leaves the channel
        expect(side.share[side.share.length - 1]).toBe(0); // and dies out
        expect(Math.min(...side.points.map((point) => point[1]))).toBeGreaterThanOrEqual(FOOT[1] - 1e-9); // never under the water
      }
    }
    expect(BOLT.forks[0]).toBeGreaterThanOrEqual(5);
    expect(Math.min(...forks)).toBeGreaterThanOrEqual(5);
    expect(forks.size).toBeGreaterThan(1); // not one count for every flash
    expect([...large].sort()).toEqual([1, 2]);
  });

  // The lead's ruling of Dec 6, 2026, 2:40 PM MT (b): the forks hugged the channel and it read as a frayed rope.
  it('a fork leaves at 30 to 50 degrees, runs out no farther than a third of the channel, stays clear of the channel by a distance that rises with its run, and crosses no other fork', () => {
    expect([...BOLT.leanDeg]).toEqual([30, 50]);
    expect(Math.max(...BOLT.largeLength, ...BOLT.fineLength)).toBeLessThanOrEqual(0.34);
    // The clear distance rises by the least lean's own sine (a fork that goes straight is not moved: no level jog), to a share of the channel's length.
    expect(BOLT.forkClear.rise).toBeCloseTo(Math.sin((BOLT.leanDeg[0] * Math.PI) / 180), 12);
    expect(BOLT.forkClear.most).toBeGreaterThan(0);
    let moved = 0, asked = 0;
    const length = Math.hypot(TOP[0] - FOOT[0], TOP[1] - FOOT[1], TOP[2] - FOOT[2]);
    for (const startBars of STARTS) {
      const [main, ...sides] = boltLines(SEED, startBars, TOP, FOOT), last = main.points.length - 1;
      const mainX = (y: number) => { const at = Math.min(1, Math.max(0, (TOP[1] - y) / (TOP[1] - FOOT[1]))) * last, lo = Math.min(last - 1, Math.floor(at)); return main.points[lo][0] + (main.points[lo + 1][0] - main.points[lo][0]) * (at - lo); };
      for (const side of sides) {
        const end = side.points.length - 1, tip = side.points[end], sign = Math.sign(tip[0] - mainX(tip[1]));
        expect(sign).not.toBe(0);
        for (let i = 1; i <= end; i++) {
          const clear = forkClearM(Math.hypot(side.points[i][0] - side.points[0][0], side.points[i][1] - side.points[0][1]), length), off = sign * (side.points[i][0] - mainX(side.points[i][1]));
          expect(clear).toBeGreaterThan(0);
          expect(off).toBeGreaterThanOrEqual(clear - 1e-9);
          asked += 1; if (off < clear + 1e-9) moved += 1;
        }
        expect(Math.hypot(tip[0] - side.points[0][0], tip[1] - side.points[0][1])).toBeLessThanOrEqual(0.34 * length + BOLT.forkClear.most * length);
        // No fork crosses another, as the eye sees them.
        expect(crossingAt(side.points, [main, ...sides.filter((other) => other !== side)])).toBe(side.points.length);
      }
    }
    // The forks run by their own way: fewer than half of their points are set out by the clear distance.
    expect(moved / asked).toBeLessThan(0.5);
  });

  // The lead's rulings of Dec 6, 2026, 2:20 and 2:40 PM MT (b, f): the core swells and thins with a knot at a turn; the crown is written and off.
  it('the core\'s width varies along the way by the seed, and the crown at the heart is off by its named switch', () => {
    const lines = boltLines(SEED, 5.5, TOP, FOOT), main = lines[0];
    expect(Math.min(...main.wide)).toBeGreaterThanOrEqual(BOLT.vary.least - 1e-12);
    expect(Math.max(...main.wide)).toBeLessThanOrEqual(1 + BOLT.vary.knot + 1e-12);
    expect(Math.max(...main.wide) / Math.min(...main.wide)).toBeGreaterThan(1.5); // not an even tube
    for (const side of lines.slice(1)) expect(Math.max(...side.wide)).toBeLessThanOrEqual(BOLT.forkWide[0] * (1 + BOLT.vary.knot) + 1e-12); // every fork is finer than the channel can be
    expect(BOLT.crown.drawn).toBe(false);
    expect(lines.every((line) => line.along.some((along) => along > 0))).toBe(true); // no crawler: each of them stands at the heart's own share, 0
    expect(lines.length).toBeLessThanOrEqual(1 + BOLT.forks[1]);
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

  // The lead's order of Dec 6, 2026, 12:25 PM MT: the channel itself enters light() as falling places along its own
  // line, so the strokes beside it, the belly and the water take it by the one light().
  it('the channel enters light() as places on its own line: the bolt\'s colour, the strokes\' share, only as far as it has run', () => {
    const main = boltLines(SEED, 5.5, TOP, FOOT)[0], length = Math.hypot(TOP[0] - FOOT[0], TOP[1] - FOOT[1], TOP[2] - FOOT[2]);
    const lights = channelLights(SEED, 5.5, TOP, FOOT, 1, 1);
    expect(lights.length).toBe(BOLT.light.places);
    for (const light of lights) {
      expect(main.points.some((p) => p[0] === light.centreM[0] && p[1] === light.centreM[1] && p[2] === light.centreM[2])).toBe(true);
      expect(light.radiusM).toBeCloseTo(BOLT.light.radius * length, 12);
      LIGHTNING.rgb.forEach((v, k) => expect(light.colour[k]).toBeCloseTo(v * BOLT.light.share, 12));
    }
    // Top to foot, each lower than the one before, between the heart in the cloud and the foot's own light.
    const ys = lights.map((light) => light.centreM[1]);
    for (let n = 1; n < ys.length; n++) expect(ys[n]).toBeLessThan(ys[n - 1]);
    expect(ys[0]).toBeLessThan(TOP[1]);
    expect(ys[ys.length - 1]).toBeGreaterThan(FOOT[1]);
    // Neighbours stand no further apart than about two radii along the line: the eye reads a line of light, not beads.
    expect((BOLT.light.span[1] - BOLT.light.span[0]) / BOLT.light.places).toBeLessThanOrEqual(2 * BOLT.light.radius + 1e-9);
    // The flash's own rise and fall: the light is the strokes' share times the hour's, and none when the channel is dark.
    expect(channelLights(SEED, 5.5, TOP, FOOT, 0.7, 1)[0].colour[0]).toBeCloseTo(LIGHTNING.rgb[0] * 0.7 * BOLT.light.share, 12);
    expect(channelLights(SEED, 5.5, TOP, FOOT, 0, 1)).toEqual([]);
    // On its first frame the channel has run half way: only the places it has reached give light.
    const half = channelLights(SEED, 5.5, TOP, FOOT, 1, boltGrown(0));
    expect(half.length).toBeGreaterThan(0);
    expect(half.length).toBeLessThan(lights.length);
    expect(half).toEqual(lights.slice(0, half.length));
    // The same flash gives the same places, and they fit beside the week's suns and the ring in light()'s places.
    expect(channelLights(SEED, 5.5, TOP, FOOT, 1, 1)).toEqual(lights);
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline).toContain('if (strike && from) bolts.push(...channelLights(');
  });

  // The lead's order of Dec 6, 2026, 10:05 AM MT, b: a white core in a violet sheath, where ours was a thin pale even
  // line that began in the open inside the dark body.
  it('a white core in a violet sheath, both by the frame\'s height, and the light rises from nothing at the heart', () => {
    const bolt = createBolt();
    const line = bolt.scene.children[0] as THREE.Mesh, material = line.material as THREE.ShaderMaterial, u = material.uniforms;
    const strike = { seed: SEED, startBars: 5.5, top: TOP, foot: FOOT, share: 1, grown: 1, exposure: 1, widthPx: 2816, heightPx: 1584 };
    bolt.set(strike);
    // The sheath is many times the core's width, and both grow with the frame (a hairline on the close-up otherwise).
    expect(u.uHalfPx.value).toBeCloseTo((BOLT.glowPx / 2) * (1584 / BOLT.glowAtPx), 12);
    expect(u.uBolt.value.z).toBeCloseTo(BOLT.corePx / BOLT.glowPx, 12);
    expect(BOLT.glowPx / BOLT.corePx).toBeGreaterThan(10);
    bolt.set({ ...strike, widthPx: 1920, heightPx: 1080 });
    expect(u.uHalfPx.value).toBeCloseTo(BOLT.glowPx / 2, 12);
    // The core is near white and the sheath violet (blue over green, and red over green), and dimmer than the core.
    expect(Math.min(...BOLT.core) / Math.max(...BOLT.core)).toBeGreaterThan(0.85);
    expect(BOLT.glow[2]).toBeGreaterThan(BOLT.glow[0]);
    expect(BOLT.glow[0]).toBeGreaterThan(BOLT.glow[1]);
    expect(Math.max(...BOLT.glow) * BOLT.glowShare).toBeLessThan(Math.min(...BOLT.core));
    // The sheath falls slowly across (a power, by the guard), and the whole rises from nothing over the first share of the way.
    expect(material.fragmentShader).toContain('safePow(1.0 - across, uFall.x) / (1.0 + uFall.y * across * across) * uBolt.w');
    expect([u.uFall.value.x, u.uFall.value.y, u.uVary.value]).toEqual([BOLT.glowBow, BOLT.glowTail, 1]);
    bolt.mirrored(true); // the image in the water keeps its own fall and an even width
    expect([u.uFall.value.x, u.uFall.value.y, u.uVary.value]).toEqual([BOLT.image.bow, 0, 0]);
    bolt.mirrored(false);
    expect([u.uFall.value.x, u.uFall.value.y, u.uVary.value]).toEqual([BOLT.glowBow, BOLT.glowTail, 1]);
    expect(material.fragmentShader).toContain('smoothstep(0.0, ' + BOLT.root.toFixed(3) + ', vLook.z)');
    expect(BOLT.root).toBeGreaterThan(0);
    expect(BOLT.root).toBeLessThan(BOLT.rootAt[0]); // every fork leaves the channel where it is at its full light
    // The ribbon's heading is taken over several pieces each way, so the wide sheath does not fold over itself at a kink.
    expect(BOLT.across).toBeGreaterThan(1);
    const dir = line.geometry.getAttribute('aDir'), main = boltLines(SEED, 5.5, TOP, FOOT)[0].points, at = 20;
    const before = main[at - BOLT.across], after = main[at + BOLT.across], len = Math.hypot(after[0] - before[0], after[1] - before[1], after[2] - before[2]);
    expect(dir.getX(at * 2) / Math.hypot(dir.getX(at * 2), dir.getY(at * 2), dir.getZ(at * 2))).toBeCloseTo((after[0] - before[0]) / len, 5);
    bolt.dispose();
  });

  // The lead's ruling of Dec 7, 2026, 10:18 PM MT, on the frame's count of 18 buffers at the first strike: each lit
  // frame set five new attributes (the key holds the strike's top, which rides the hover) and ended none of the old.
  it('a strike makes no buffer: the channel\'s five are made once at the most a strike can ask, filled in place, and only what was written is drawn', () => {
    const bolt = createBolt();
    const geometry = (bolt.scene.children[0] as THREE.Mesh).geometry;
    const names = ['position', 'aDir', 'aLook', 'aPart'], held = [...names.map((name) => geometry.getAttribute(name)), geometry.index] as THREE.BufferAttribute[];
    const most = (1 + BOLT.forks[1]) * ((1 << BOLT.splits) + 1) * 4;
    expect(held.map((one) => one.count)).toEqual([most, most, most, most, most * 3]);
    const strike = { seed: SEED, startBars: 5.5, top: TOP, foot: FOOT, share: 1, grown: 1, exposure: 1, widthPx: 2816, heightPx: 1584 };
    const versions = () => held.map((one) => one.version);
    const before = versions();
    bolt.set(strike);
    const pieces = (lines: ReturnType<typeof boltLines>) => lines.reduce((sum, line) => sum + (line.points.length - 1) * 2 * 6, 0);
    expect(geometry.drawRange).toEqual({ start: 0, count: pieces(boltLines(SEED, 5.5, TOP, FOOT)) });
    expect(versions()).toEqual(before.map((v) => v + 1));
    // The hover moves the top on every lit frame: built again, into the same five.
    const moved: [number, number, number] = [TOP[0], TOP[1] + 0.003, TOP[2]];
    bolt.set({ ...strike, top: moved });
    for (let i = 0; i < held.length; i++) expect([...names.map((name) => geometry.getAttribute(name)), geometry.index][i]).toBe(held[i]);
    expect(versions()).toEqual(before.map((v) => v + 2));
    expect(geometry.drawRange.count).toBe(pieces(boltLines(SEED, 5.5, moved, FOOT)));
    // No strike of the seeds tried asks for more than the buffers hold (a longer list would throw in the fill).
    for (let n = 0; n < 200; n++) expect(pieces(boltLines(SEED + n, n * 0.25, TOP, FOOT))).toBeLessThanOrEqual(most * 3);
    expect(BOLT.crown.drawn).toBe(false); // drawn, its lines are counted in `most` by the drawer; this test's count is the channel's and forks' alone
    // The pipeline hands both of the strike's meshes to the card at its making (tests/world-warm-part.test.ts pins the line).
    expect(readFileSync('src/world/light/bolt.ts', 'utf8')).not.toContain('new THREE.Float32BufferAttribute(position');
    bolt.dispose();
  });

  // The lead's order of Dec 6, 2026, 10:05 AM MT, c: a bright splash at the foot and a long image down the water.
  it('the glare at the foot is lit only once the channel has reached the water, and the mirror\'s pass alone takes the wider, brighter image', () => {
    const bolt = createBolt();
    const [line, glare] = bolt.scene.children as THREE.Mesh[];
    const lineU = (line.material as THREE.ShaderMaterial).uniforms, glareU = (glare.material as THREE.ShaderMaterial).uniforms;
    const strike = { seed: SEED, startBars: 5.5, top: TOP, foot: FOOT, share: 0.8, exposure: 1, widthPx: 2816, heightPx: 1584 };
    bolt.set({ ...strike, grown: boltGrown(0) });
    expect(glareU.uFootLook.value.x).toBe(0); // half way down: no glare yet
    bolt.set({ ...strike, grown: 1 - 3e-14 }); // what the second frame's clock gives (MEASURED at frame 1321)
    expect(glareU.uFootLook.value.x).toBe(0.8);
    expect([glareU.uFootAt.value.x, glareU.uFootAt.value.y, glareU.uFootAt.value.z]).toEqual(FOOT);
    const seen = { half: lineU.uHalfPx.value, light: lineU.uBolt.value.x, glow: lineU.uBolt.value.w, glare: glareU.uFootLook.value.x, size: glareU.uFootSize.value.clone() };
    bolt.mirrored(true);
    expect(lineU.uHalfPx.value).toBeCloseTo((BOLT.image.glowPx / 2) * (1584 / BOLT.glowAtPx), 12);
    expect(lineU.uBolt.value.z).toBe(BOLT.image.core);
    expect(lineU.uBolt.value.x).toBeCloseTo(seen.light * BOLT.image.gain, 12);
    expect(glareU.uFootLook.value.x).toBeCloseTo(seen.glare * BOLT.image.footGain, 12);
    expect(glareU.uFootSize.value.y).toBeCloseTo(seen.size.y * BOLT.image.footTall, 12);
    // The water's ask of Dec 6, 2026, 2:20 PM MT: the glare at its own width in the mirror's pass, at five times its light.
    expect(glareU.uFootSize.value.x).toBeCloseTo(seen.size.x * BOLT.image.footWide, 12);
    expect([BOLT.image.footWide, BOLT.image.footGain, BOLT.image.footTall]).toEqual([1, 5, 8]);
    bolt.mirrored(false);
    expect([lineU.uHalfPx.value, lineU.uBolt.value.x, lineU.uBolt.value.w, glareU.uFootLook.value.x]).toEqual([seen.half, seen.light, seen.glow, seen.glare]);
    expect(glareU.uFootSize.value.equals(seen.size)).toBe(true);
    // A dark strike draws nothing and lights nothing.
    bolt.set(null);
    expect(bolt.lit).toBe(false);
    bolt.dispose();
    // The pipeline asks for the image in the mirror's pass and for no other.
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline).toContain("bolt.mirrored(pass.name === 'mirror'); r.render(bolt.scene, c);");
    expect(pipeline.split('bolt.mirrored(').length - 1).toBe(1);
    // The glare falls from its own middle and is the bolt's light: no lamp beside the channel's.
    expect(BOLT.foot.from).toBeLessThan(1);
    expect(BOLT.foot.bow).toBeGreaterThan(1);
  });
});

describe('the guard: a flash that starts within 3 beats (or 1.1 s) of the one before is not drawn (D12, law M10; the lead\'s order of Dec 6, 2026, 9:06 AM MT)', () => {
  const SCHEDULE_BEATS = 32, STEP_BARS = 1 / 16; // the 8-bar timetable, read every quarter beat (a flash's event runs 2 beats)
  /** The flashes drawn over one round of a kind's natural timetable: their starts (beats) and every stroke's time (seconds). */
  const drawnOver = (seed: number, kind: string, beatS: number, reducedMotion = false): { starts: number[]; peaks: number[]; running: number[] } => {
    const starts = new Map<number, number[]>(), running = new Set<number>();
    for (let motionBars = 0; motionBars < SCHEDULE_BEATS / BEATS_PER_BAR; motionBars += STEP_BARS) {
      const events = eventsOfFrame({ seed, kind, motionBars, moves: [], cues: null, reducedMotion }) as unknown as WorldEvent[];
      for (const one of events) if (one.name === LIGHTNING.glow || one.name === LIGHTNING.strike) running.add(((one.startBars * BEATS_PER_BAR) % SCHEDULE_BEATS + SCHEDULE_BEATS) % SCHEDULE_BEATS);
      for (const flash of flashesOf({ motionBars, events, air: { kind } }, seed, BEATS_PER_BAR, beatS)) {
        const beat = ((flash.startBars * BEATS_PER_BAR) % SCHEDULE_BEATS + SCHEDULE_BEATS) % SCHEDULE_BEATS;
        starts.set(beat, flash.strokes.map((stroke) => beat * beatS + stroke.atS));
      }
    }
    const order = [...starts.keys()].sort((a, b) => a - b);
    return { starts: order, peaks: order.flatMap((beat) => starts.get(beat)!), running: [...running].sort((a, b) => a - b) };
  };

  it('of a round\'s starts the kept ones stand the gap apart, round the round; the gap is 3 beats, or 1.1 s where 3 beats are shorter', () => {
    expect(LIGHTNING.gap).toEqual({ beats: 3, leastS: 1.1 });
    expect(flashGapBeats(1)).toBe(3);
    expect(flashGapBeats(0.5)).toBe(3); // 1.5 s: the beats are the longer
    expect(flashGapBeats(0.25)).toBeCloseTo(4.4, 12); // 3 beats are 0.75 s: 1.1 s holds
    expect(flashesKept([0, 12, 13, 17, 22, 29], 32, 3)).toEqual([0, 12, 17, 22, 29]); // the showcase seed's timetable of thunderstorm: beat 13 is not drawn
    expect(flashesKept([13, 12, 14, 15, 16], 32, 3)).toEqual([12, 15]); // the one before is the DRAWN one before
    expect(flashesKept([0, 10, 12, 30], 32, 3)).toEqual([0, 10]); // 12 within 3 of 10; 30 within 3 of the next round's 0
    expect(flashesKept([1, 30], 32, 3)).toEqual([1, 30]); // exactly 3 beats apart round the round: both stand
    expect(flashesKept([5], 32, 3)).toEqual([5]);
    expect(flashesKept([], 32, 3)).toEqual([]);
  });

  it('of two events running in one frame the later is not drawn where it starts within the gap, whatever brought them', () => {
    for (const by of ['schedule', 'cue', 'move'] as const) {
      const two = [event(LIGHTNING.glow, 3.25, { by }), event(LIGHTNING.strike, 3, { by })];
      expect(flashesOf({ motionBars: 3.25, events: two }, SEED, BEATS_PER_BAR, BEAT_S).map((flash) => flash.startBars)).toEqual([3]);
      expect(flashesOf({ motionBars: 3.25, events: [two[0]] }, SEED, BEATS_PER_BAR, BEAT_S).map((flash) => flash.startBars)).toEqual([3.25]); // alone in the frame and on no timetable: drawn
    }
    // RESTATED Dec 13, 2026, by the keeper (fault 119's own mend, src/motion/eventLines.ts, `FLASH`): the runtime's schedule now keeps the gap itself, so the showcase's
    // timetable starts no flash within 3 beats of another and the guard drops none of them at a beat of 1 s. It was: the glow of beat 13 ran and was not drawn
    // (timetable 0, 12, 13, 17, 22, 29; tornado 15, 17, 27 with 17 not drawn). The glow of beat 13 is drawn on every frame of its life.
    for (const motionBars of [3.25, 3.5, 3.6, 3.74]) {
      const events = [event(LIGHTNING.glow, 3.25)];
      expect(flashesOf({ motionBars, events, air: { kind: 'thunderstorm' } }, SEED, BEATS_PER_BAR, BEAT_S).map((flash) => flash.startBars)).toEqual([3.25]);
    }
    expect(flashTimetable(SEED, 'thunderstorm')).toEqual({ startBeats: [0, 13, 17, 20, 24, 29], loopBeats: 32 });
    // The lead's reading (9:26, kit/spec/MOTION.md 2.1), pinned on the showcase's seed through the runtime's own events: fewer than 3 beats apart is within, exactly 3 stands
    // (17 and 20; 29 and the next round's 0): every flash of thunderstorm and of tornado is drawn.
    expect(flashTimetable(SEED, 'tornado')).toEqual({ startBeats: [17, 23, 27], loopBeats: 32 });
    expect(drawnOver(SEED, 'thunderstorm', BEAT_S)).toMatchObject({ running: [0, 13, 17, 20, 24, 29], starts: [0, 13, 17, 20, 24, 29] });
    expect(drawnOver(SEED, 'tornado', BEAT_S)).toMatchObject({ running: [17, 23, 27], starts: [17, 23, 27] });
    // The guard still stands where 3 beats are shorter than 1.1 s (the schedule knows no tempo): at a beat of 0.3 s the gap is 3.67 beats, and of the same timetable 20 and 29 are not drawn (the strike of beat 20 among them: the guard's own order, as it was).
    expect(flashesKept(flashTimetable(SEED, 'thunderstorm').startBeats, 32, flashGapBeats(0.3))).toEqual([0, 13, 17, 24]);
    expect(flashTimetable(SEED, 'rainbow').startBeats).toEqual([]);
    expect(flashTimetable(SEED, null).startBeats).toEqual([]);
  });

  it('over the 8-bar timetable no two drawn flashes start within 3 beats, no stroke comes within 2 beats of a flash\'s last, and no window of 1 s holds more than 3 peaks', () => {
    let left = 0, seen = 0;
    for (const kind of ['thunderstorm', 'tornado']) {
      for (const beatS of [1, 0.5, 0.3]) {
        for (let n = 0; n < 24; n++) {
          const seed = SEED + n * 7919, { starts, peaks, running } = drawnOver(seed, kind, beatS), gap = flashGapBeats(beatS);
          expect(running.length).toBeGreaterThan(0);
          expect(starts.length).toBeGreaterThan(0); // the guard never leaves a round with no flash
          seen += running.length; left += running.length - starts.length;
          for (const beat of starts) expect(running).toContain(beat); // nothing drawn that the runtime did not start
          const round = SCHEDULE_BEATS * beatS;
          for (let i = 0; i < starts.length && starts.length > 1; i++) {
            const next = i + 1 < starts.length ? starts[i + 1] : starts[0] + SCHEDULE_BEATS;
            expect(next - starts[i]).toBeGreaterThanOrEqual(gap - 1e-9); // D12, first half
            expect((next - starts[i]) * beatS).toBeGreaterThanOrEqual(LIGHTNING.gap.leastS - 1e-9);
            const last = starts[i] * beatS + (LIGHTNING.strokes.length - 1) * LIGHTNING.apartS; // a flash's last stroke at the latest
            if (beatS >= 0.5) expect(next * beatS - last).toBeGreaterThanOrEqual(2 * beatS - 1e-9); // D12, second half, where 2 beats are no shorter than a flash
          }
          // M10 (D6): every stroke is a peak; a window of one second, begun on any peak, holds 3 at the most, round the round.
          const twice = [...peaks, ...peaks.map((at) => at + round)];
          for (const from of peaks) expect(twice.filter((at) => at >= from - 1e-9 && at < from + 1 - 1e-9).length).toBeLessThanOrEqual(3);
        }
      }
    }
    expect(left).toBeGreaterThan(0); // the guard had work to do on these timetables
    expect(left).toBeLessThan(seen / 2); // and most flashes stand
  });

  it('reduced motion: the runtime starts no flash, so none is drawn (proved on the functions; fault 117: not on a page yet)', () => {
    const { starts, running } = drawnOver(SEED, 'thunderstorm', BEAT_S, true);
    expect(running).toEqual([]);
    expect(starts).toEqual([]);
  });
});

// The lead's order of Dec 6, 2026, 7:08 PM MT: the lightning's places of light() are entered for the Storm tower's
// strike too, with the tower's own boxes as the body, so that vapour marched inside the tower has a heart.
describe('the Storm tower\'s strike enters light() in the lightning\'s places (MOTION 8.3)', () => {
  const TOWER_BODY: FlashBody = { middle: [0.3, 1.1, -0.2], widthM: 1.2, heightM: 0.3, waterY: 0.2 };
  const strikeAt = (frame: number) => flashesOf({ events: [event(LIGHTNING.strike, 2)], motionBars: 2 + frame / 60 / (BEATS_PER_BAR * BEAT_S) }, SEED, BEATS_PER_BAR, BEAT_S);

  it('a strike gives the heart on the body\'s axis, the foot on the level the channel ends on, and the channel\'s own places between them: the Now cloud\'s formulas, no seeded place', () => {
    const flashes = strikeAt(3), lights = strikeLights(SEED, flashes, TOWER_BODY, 1), h = LIGHTNING.heart;
    const heart: [number, number, number] = [TOWER_BODY.middle[0] + h.at[0] * TOWER_BODY.widthM, TOWER_BODY.middle[1] + h.at[1] * TOWER_BODY.heightM, TOWER_BODY.middle[2] + h.at[2] * TOWER_BODY.widthM];
    expect(lights.length).toBe(2 + BOLT.light.places);
    heart.forEach((v, k) => expect(lights[0].centreM[k]).toBeCloseTo(v, 12)); // the flash's own seeded place is left out
    expect(lights[0].radiusM).toBeCloseTo(h.radius * TOWER_BODY.widthM, 12);
    expect(lights[1].centreM[1]).toBeCloseTo(TOWER_BODY.waterY + LIGHTNING.foot.upM, 12);
    expect(lights[1].centreM[0]).toBeCloseTo(heart[0], 12);
    // The same lights as the Now cloud's own functions give for a flash that stands on the axis.
    const onAxis = flashes.map((flash) => ({ ...flash, spot: [0, 0, 0] as [number, number, number], sources: 1 }));
    expect(lights.slice(0, 2)).toEqual(lightningLights(onAxis, TOWER_BODY, 1));
    expect(lights.slice(2)).toEqual(channelLights(SEED, 2, heart, [heart[0], TOWER_BODY.waterY, heart[2]], boltShare(flashes[0].strokes, flashes[0].sinceS), boltGrown(flashes[0].sinceS)));
    for (const light of lights.slice(2)) { expect(light.centreM[1]).toBeLessThan(heart[1]); expect(light.centreM[1]).toBeGreaterThan(TOWER_BODY.waterY); }
    // The hour's share scales every light alike; none where it is nothing.
    const half = strikeLights(SEED, flashes, TOWER_BODY, 0.5);
    half.forEach((light, n) => light.colour.forEach((v, k) => expect(v).toBeCloseTo(lights[n].colour[k] * 0.5, 12)));
    expect(strikeLights(SEED, flashes, TOWER_BODY, 0)).toEqual([]);
  });

  it('no strike, no light: a glow alone and a frame with no event enter nothing; the same strike gives the same lights', () => {
    const glow = flashesOf({ events: [event(LIGHTNING.glow, 2)], motionBars: 2 }, SEED, BEATS_PER_BAR, BEAT_S);
    expect(glow.length).toBe(1);
    expect(strikeLights(SEED, glow, TOWER_BODY, 1)).toEqual([]);
    expect(strikeLights(SEED, [], TOWER_BODY, 1)).toEqual([]);
    expect(strikeLights(SEED, strikeAt(3), TOWER_BODY, 1)).toEqual(strikeLights(SEED, strikeAt(3), TOWER_BODY, 1));
  });

  it('the pipeline enters them from the tower\'s own boxes, with no tower nothing, and the Now cloud\'s own lines stand as they were', () => {
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline).toContain("const TOWER_PART = 'storm-sculpture';");
    expect(pipeline).toContain("import { towerPieces } from './stage/tower';");
    expect(pipeline).toContain('bolts.push(...towerLights(frame.objects.filter((object) => object.part === TOWER_PART), flashes, seed, lightningShare(exposureOf(LIGHTNING.fitSunDeg), postMat.uniforms.uExposure.value)));');
    // The tower's body has its own name since the flash's line reads it too (towerBody): the same boxes, the same four numbers, nothing with no tower.
    expect(pipeline).toContain('return anvil && column && at ? { middle: [at[0], anvil.lowM + anvil.tallM / 2, at[2]], widthM: anvil.wideM, heightM: anvil.tallM, waterY: column.lowM } : null;');
    expect(pipeline).toContain('  const body = towerBody(objects);\n  return body ? strikeLights(seed, flashes, body, exposureShare) : [];');
    // After the Now cloud's own lights and before the count the frame opens its places by.
    const now = pipeline.indexOf('if (strike && from) bolts.push(...channelLights('), tower = pipeline.indexOf('bolts.push(...towerLights('), count = pipeline.indexOf('boltsLit = bolts.length;');
    expect(now).toBeGreaterThan(-1);
    expect(tower).toBeGreaterThan(now);
    expect(count).toBeGreaterThan(tower);
  });
});

// seam (vapour), the lead's ruling of Dec 7, 2026, 3:52 AM MT: the line the frame's brightest flash lies along and the
// light whole on it (`flashLine`, src/world/light/bolt.ts). The two uniforms that carried it to every material, `uFlashLine` and
// `uFlashWhole`, were written each frame and read by no shader text: struck by the lead's order of Dec 9, 2026, 2:24 AM MT. The line itself stands.
describe('the flash\'s line for a body that shows it as one light', () => {
  const at = (name: string, frame: number, start = 2) => flashesOf({ events: [event(name, start)], motionBars: start + frame / 60 / (BEATS_PER_BAR * BEAT_S) }, SEED, BEATS_PER_BAR, BEAT_S);

  it('is nothing where no flash gives light', () => {
    expect(flashLine([], BODY, 1)).toBeNull();
    expect(flashLine(at(LIGHTNING.strike, 3), BODY, 0)).toBeNull(); // the hour leaves nothing of it
    const gone = at(LIGHTNING.glow, 60 * 30);
    expect(lightningLights(gone, BODY)).toEqual([]);
    expect(flashLine(gone, BODY, 1)).toBeNull();
    expect(flashLine(at(LIGHTNING.glow, 0).map((flash) => ({ ...flash, share: 0 })), BODY, 1)).toBeNull();
  });

  it('a strike\'s ends are the channel\'s own, read from what lights it: the heart\'s place and the foot under it', () => {
    const flashes = at(LIGHTNING.strike, 3), line = flashLine(flashes, BODY, 0.5)!;
    // The same two places the pipeline hands the channel (`top` and `foot` of bolt.set): the first of lightningLights for the strike whole, and strikeFoot.
    expect(line.ends[0]).toEqual(lightningLights([{ ...flashes[0], share: 1, sources: 1 }], BODY)[0].centreM);
    expect(line.ends[1]).toEqual(strikeFoot(flashes, BODY));
    // The light whole is the heart's ball's: the flash's share of the lightning's colour by the hour's share.
    line.whole.forEach((v, k) => expect(v).toBeCloseTo(LIGHTNING.rgb[k] * flashes[0].share * 0.5, 12));
    const heart = lightningLights(flashes, BODY, 0.5).slice(0, flashes[0].sources).reduce((sum, light) => sum.map((v, k) => v + light.colour[k]), [0, 0, 0]);
    line.whole.forEach((v, k) => expect(v).toBeCloseTo(heart[k], 12));
    // A body that draws its channel down its own axis: strikeLights' own ends, the seeded place left out.
    const TOWER_BODY: FlashBody = { middle: [0.3, 1.1, -0.2], widthM: 1.2, heightM: 0.3, waterY: 0.2 };
    const tower = flashLine(flashes, TOWER_BODY, 1, true)!, lights = strikeLights(SEED, flashes, TOWER_BODY, 1);
    expect(tower.ends[0]).toEqual(lights[0].centreM);
    expect(tower.ends[1]).toEqual([lights[0].centreM[0], TOWER_BODY.waterY, lights[0].centreM[2]]);
  });

  it('a glow\'s ends are the two ends of its hidden path, about its sources; the brightest flash of the frame is the one', () => {
    const [glow] = at(LIGHTNING.glow, 3);
    // The sources stand evenly on the line, each in the middle of its own share of it, however many the flash has.
    for (const sources of [1, 3, glow.sources]) {
      const flashes = [{ ...glow, sources }], line = flashLine(flashes, BODY, 1)!, lights = lightningLights(flashes, BODY, 1);
      expect(lights.length).toBe(sources);
      lights.forEach((light, n) => { for (let k = 0; k < 3; k++) expect(light.centreM[k]).toBeCloseTo(line.ends[0][k] + (line.ends[1][k] - line.ends[0][k]) * ((n + 0.5) / sources), 9); });
    }
    const line = flashLine([glow], BODY, 1)!;
    expect(Math.hypot(...line.ends[0].map((v, k) => line.ends[1][k] - v))).toBeCloseTo(LIGHTNING.path.length * BODY.widthM, 9);
    const strike = at(LIGHTNING.strike, 3, 2)[0], faint = { ...glow, share: strike.share / 2 };
    expect(flashLine([faint, strike], BODY, 1)).toEqual(flashLine([strike], BODY, 1));
    expect(flashLine([strike, { ...glow, share: strike.share * 2 }], BODY, 1)!.ends).toEqual(flashLine([{ ...glow, share: 1 }], BODY, 1)!.ends);
  });

  it('is carried by no uniform while no shader text reads it', () => {
    for (const file of ['src/world/pipeline.ts', 'src/world/glass/shaders.ts', 'src/world/glass/vapour.ts', 'src/world/light/env.ts']) expect(readFileSync(file, 'utf8')).not.toMatch(/uFlash(Line|Whole)/);
  });
});
