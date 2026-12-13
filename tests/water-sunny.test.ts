import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { curtainsRead } from '../src/world/water/curtains';
import { WATER } from '../src/world/water/settings';
import { backgroundFrag } from '../src/world/water/shaders';
import { DUST_SEA, FOOT_SEA, RAINBOW_SEA, SMOKE_SEA, SUNNY_SEA, seaCloseTimes, seaDeepAfterDark, seaDeepFarTimes, seaDeepTimes, seaFallOverTimes } from '../src/world/water/sunny';
import { STORM, seaStorm, stormBodyShare } from '../src/world/water/storm';

const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
const KINDS = Object.keys(JSON.parse(readFileSync('config/showcase.json', 'utf8')).kinds as Record<string, unknown>);

describe('the sea of sunny: the blue, by kind', () => {
  it('is the kind the set names', () => {
    expect(KINDS).toContain(SUNNY_SEA.kind);
  });
  it('gives every other kind the sea\'s own deep colour and fall, and no kind a darker sea', () => {
    for (const kind of [...KINDS, null]) {
      if (kind !== SUNNY_SEA.kind && kind !== DUST_SEA.kind && kind !== SMOKE_SEA.kind) expect(seaDeepTimes(kind)).toEqual([1, 1, 1]);
      for (const layout of LAYOUTS) {
        if (kind !== RAINBOW_SEA.kind && kind !== SMOKE_SEA.kind) expect(seaDeepFarTimes(kind, layout)).toEqual([0, 0, 0]);
        // Restated Dec 11, 2026 (the foot of the frame, FOOT_SEA): was `toBe(1)` for every such kind on every layout. A storm's sea keeps 1 on
        // every layout; iPad and iPhone keep 1 for all; on Desktop a kind with no sea of its own (and no kind at all) takes FOOT_SEA's.
        if (kind !== SUNNY_SEA.kind && kind !== RAINBOW_SEA.kind && kind !== DUST_SEA.kind && kind !== SMOKE_SEA.kind) expect(seaFallOverTimes(kind, layout)).toBe(seaStorm(kind) > 0 ? 1 : FOOT_SEA.fallOverTimes[layout]);
      }
    }
    expect(FOOT_SEA.fallOverTimes.ipad).toBe(1); expect(FOOT_SEA.fallOverTimes.iphone).toBe(1); expect(FOOT_SEA.fallOverTimes.desktop).toBeGreaterThan(1);
    for (const storm of ['windy', 'blizzard', 'hurricane', 'tornado']) for (const layout of LAYOUTS) expect(seaFallOverTimes(storm, layout)).toBe(1);
    for (const times of SUNNY_SEA.deepTimes) expect(times).toBeGreaterThan(1);
    expect(SUNNY_SEA.fallOverTimes).toBeGreaterThan(1);
    expect(seaDeepTimes(SUNNY_SEA.kind)).toEqual(SUNNY_SEA.deepTimes);
    for (const layout of LAYOUTS) expect(seaFallOverTimes(SUNNY_SEA.kind, layout)).toBe(SUNNY_SEA.fallOverTimes);
  });
  it('is bluer than the sea\'s own: the blue rises most, then the green, then the red', () => {
    const [r, g, b] = SUNNY_SEA.deepTimes;
    expect(b).toBeGreaterThan(g);
    expect(g).toBeGreaterThan(r);
  });
  it('widens the fall of the sky\'s share through the one write of the fall and leaves the sky\'s height alone on a layout\'s own screen, to the bit', () => {
    for (const layout of LAYOUTS) {
      expect(curtainsRead(SUNNY_SEA.kind, layout, 0)).toEqual({ skyLow: WATER.skyLow[layout], fallOver: WATER.steepFall[layout][1] * SUNNY_SEA.fallOverTimes, farLift: 1, skyLift: WATER.skyLift[layout] });
    }
    expect(seaCloseTimes(SUNNY_SEA.kind, 0)).toEqual([1, 1, 1]);
  });
  it('with the camera close reads the sky higher with no fall and raises the close swell, by the nearness alone, and in no other kind', () => {
    const to = SUNNY_SEA.close;
    for (const layout of LAYOUTS) {
      const whole = curtainsRead(SUNNY_SEA.kind, layout, 1), part = curtainsRead(SUNNY_SEA.kind, layout, 0.3);
      expect(whole.skyLow).toBeCloseTo(to.skyLow, 12);
      expect(whole.fallOver).toBeCloseTo(to.fallOver, 12);
      expect(part.skyLow).toBeCloseTo(WATER.skyLow[layout] + 0.3 * (to.skyLow - WATER.skyLow[layout]), 12);
      expect(part.fallOver).toBeGreaterThan(curtainsRead(SUNNY_SEA.kind, layout, 0).fallOver);
      expect(part.fallOver).toBeLessThan(whole.fallOver);
      for (const read of [whole, part]) { expect(read.farLift).toBe(1); expect(read.skyLift).toBe(WATER.skyLift[layout]); }
    }
    expect(to.skyLow).toBeGreaterThan(Math.max(...LAYOUTS.map((layout) => WATER.skyLow[layout])));
    expect(to.fallFrom).toBe(0);
    expect(to.swellGain).toBeGreaterThan(1);
    expect(to.swellLonger).toBeGreaterThan(1);
    expect(seaCloseTimes(SUNNY_SEA.kind, 1)).toEqual([to.fallFrom, to.swellGain, to.swellLonger]);
    const part = seaCloseTimes(SUNNY_SEA.kind, 0.3);
    expect(part[0]).toBeCloseTo(0.7, 12);
    expect(part[1]).toBeCloseTo(1 + 0.3 * (to.swellGain - 1), 12);
    expect(part[2]).toBeCloseTo(1 + 0.3 * (to.swellLonger - 1), 12);
    for (const kind of KINDS) if (kind !== SUNNY_SEA.kind) for (const close of [0, 0.3, 1]) expect(seaCloseTimes(kind, close)).toEqual([1, 1, 1]);
    const line = "{ const close = closeOf(cam.position.x, cam.position.z, standM), [fallFrom, swellGain, swellLonger] = acrossKinds(frame.air, (kind) => seaCloseTimes(kind, close)), swell = bgMat.uniforms.uSwell.value as THREE.Vector4; (bgMat.uniforms.uSteep.value as THREE.Vector2).x = byLayout((l) => [WATER.steepFall[l][0]])[0] * fallFrom; swell.x = WATER.closeSwell.timesLonger * swellLonger; swell.y = WATER.closeSwell.gain * swellGain; }";
    expect(pipeline.split(line).length - 1).toBe(1);
  });
  it('lets a kind\'s own deep colour fall back toward the sea\'s own after dark, and passes the day\'s numbers as they are', () => {
    const day = [...DUST_SEA.deepTimes, 0, 0, 0];
    expect(seaDeepAfterDark(day, 1)).toBe(day); // by day: the same numbers, to the bit
    expect(seaDeepAfterDark(day, 0)).toEqual([1, 1, 1, 0, 0, 0]); // no light at all: the sea's own colour
    const smoke = [...SMOKE_SEA.deepTimes, ...SMOKE_SEA.deepFarTimes], half = seaDeepAfterDark(smoke, 0.5);
    for (let i = 0; i < 3; i++) { expect(half[i]).toBeCloseTo((1 + smoke[i]) / 2, 12); expect(half[i + 3]).toBeCloseTo(smoke[i + 3] / 2, 12); expect(half[i] + half[i + 3]).toBeCloseTo(1, 12); } // Smoke's two still sum to the sea's own where it lies flat to the eye
    expect(seaDeepAfterDark([1, 1, 1, 0, 0, 0], 0.3)).toEqual([1, 1, 1, 0, 0, 0]); // a kind with no colour of its own is not moved
    const night = seaDeepAfterDark(day, stormBodyShare(-18)); // deep night: Dust's red under a fifth over the sea's own
    expect(night[0]).toBeLessThan(1.5); expect(night[0]).toBeGreaterThan(1); expect(stormBodyShare(STORM.body.fitSunDeg)).toBe(1);
    expect(pipeline.split('{ const times = seaOwnAtNight(seaDeepAfterDark(acrossKinds(frame.air, (kind) => seaOwnAtDusk(kind, [...seaDeepTimes(kind), ...byLayout((l) => seaDeepFarTimes(kind, l))], warmDusk)), byAlt(stormBodyShare)), acrossKinds(frame.air, (kind) => seaNightTimes(kind)), byAlt(warmNightShare)), deep = envU.uDeep.value;').length - 1).toBe(1);
  });
  it('sets the deep colour on the sea\'s own uniform, once a frame, from the shared one, which it does not write', () => {
    const line = '{ const times = seaOwnAtNight(seaDeepAfterDark(acrossKinds(frame.air, (kind) => seaOwnAtDusk(kind, [...seaDeepTimes(kind), ...byLayout((l) => seaDeepFarTimes(kind, l))], warmDusk)), byAlt(stormBodyShare)), acrossKinds(frame.air, (kind) => seaNightTimes(kind)), byAlt(warmNightShare)), deep = envU.uDeep.value; (bgMat.uniforms.uDeep.value as THREE.Vector3).set(deep.x * times[0], deep.y * times[1], deep.z * times[2]); bgMat.uniforms.uDeepFar.value.set(deep.x * times[3], deep.y * times[4], deep.z * times[5]); }';
    expect(pipeline.split(line).length - 1).toBe(1); // RESTATED Dec 12, 2026: the six numbers pass through seaOwnAtNight last, a warm kind's night colour (./water/dusk.ts); Dec 11, 2026: restated, the six numbers now pass through seaDeepAfterDark with the night's share; restated again the same day, a warm kind's pass through seaOwnAtDusk first
    expect(pipeline.split('bgMat.uniforms.uDeep.').length - 1).toBe(1);
    expect(pipeline.split('seaDeepTimes').length - 1).toBe(2); // the import and this line
    // The sea's own object, named after the shared ones in the background material's uniforms, so it is not the sky's and the bodies'.
    const made = pipeline.slice(pipeline.indexOf('uniforms: { ...envU, uMirrorDepth:'));
    expect(made.slice(0, made.indexOf('\n'))).toContain(', uDeep: { value: v3(WATER.deep) }');
    expect(made.slice(0, made.indexOf('\n'))).toContain(', uDeepFar: { value: v3([0, 0, 0]) }');
    expect(pipeline.split('uDeepFar').length - 1).toBe(2); // made, and set on this line
    // After the frame's state (which sets the shared colour) and in the frame's own run.
    expect(pipeline.indexOf(line)).toBeGreaterThan(pipeline.indexOf('    state(frame.motionBars,'));
  });
});

// Fault 285 (the lead, Dec 8, 2026, 6:04 and 7:10 PM MT): under Dust and under Smoke the sea stood the deep navy of
// every kind, where the approved showcases have muddy tan water and dark warm water (MOTION 3.15 and 3.14). Each kind
// takes a deep colour of its own, and a reach of the sky's share toward the frame's foot of its own, as Sunny does.
describe('the sea of dust and of smoke: a brown sea, by kind', () => {
  it('are kinds the set names, and neither is another kind\'s', () => {
    for (const sea of [DUST_SEA, SMOKE_SEA]) expect(KINDS).toContain(sea.kind);
    expect(new Set([DUST_SEA.kind, SMOKE_SEA.kind, SUNNY_SEA.kind, RAINBOW_SEA.kind]).size).toBe(4);
  });
  it('turns the navy brown: the red rises most, then the green, and the blue falls by less than half', () => {
    for (const sea of [DUST_SEA, SMOKE_SEA]) {
      const [r, g, b] = sea.deepTimes;
      expect(r).toBeGreaterThan(g);
      expect(g).toBeGreaterThan(1);
      expect(b).toBeLessThanOrEqual(1);
      expect(b).toBeGreaterThan(0.5);
      expect(seaDeepTimes(sea.kind)).toEqual(sea.deepTimes);
      // brown, not navy: the deep colour's red stands over its blue
      expect(WATER.deep[0] * r).toBeGreaterThan(WATER.deep[2] * b);
    }
  });
  it('is muddier under dust than under smoke, whose water is dark', () => {
    for (const i of [0, 1]) expect(DUST_SEA.deepTimes[i]).toBeGreaterThan(SMOKE_SEA.deepTimes[i]); // the red and the green: the mud
  });
  it('carries the sky\'s share toward the frame\'s foot by kind, through the one write of the fall', () => {
    for (const sea of [DUST_SEA, SMOKE_SEA]) {
      expect(sea.fallOverTimes).toBeGreaterThanOrEqual(1);
      for (const layout of LAYOUTS) {
        expect(seaFallOverTimes(sea.kind, layout)).toBe(sea.fallOverTimes);
        for (const close of [0, 0.3, 1]) expect(curtainsRead(sea.kind, layout, close).fallOver).toBe(WATER.steepFall[layout][1] * sea.fallOverTimes);
      }
    }
    // Longer than the layout's own, so the wall's image carries ripples toward the foot; and short enough that the
    // pale wall does not lift the near sea under the type (at 8 the day labels stood over their ink under Smoke).
    for (const sea of [DUST_SEA, SMOKE_SEA]) { expect(sea.fallOverTimes).toBeGreaterThan(1); expect(sea.fallOverTimes).toBeLessThanOrEqual(2); }
  });
  it('holds the far sea of smoke at the sea\'s own colour, so the brown comes in only as the sea steepens toward the eye; dust takes no such hold', () => {
    for (const layout of LAYOUTS) {
      expect(seaDeepFarTimes(DUST_SEA.kind, layout)).toEqual([0, 0, 0]);
      expect(seaDeepFarTimes(SMOKE_SEA.kind, layout)).toEqual(SMOKE_SEA.deepFarTimes);
    }
    // where the sea stands flat to the eye the two sum to the sea's own (a brown far sea put two readings' labels over their ink)
    SMOKE_SEA.deepTimes.forEach((times, i) => expect(times + SMOKE_SEA.deepFarTimes[i]).toBeCloseTo(1, 9));
  });
});

// The sea of `rainbow` (the lead, Dec 8, 2026, 11:46 AM and 12:19 PM MT): among the plates the look sample's sea
// stood dark and grey beside approved Desktop 01 (25.3 of 255 against 35.2). The near sea gives back more of the
// low sky's band, and the deep colour is lifted toward blue by the sky's own share, so the lift is gone at the
// frame's foot, which stood at the picture's level already. Desktop and iPhone; iPad takes none.
describe('the sea of rainbow: the near sea among the plates, by kind and by layout', () => {
  it('is the kind the set names, and its own numbers on Desktop and iPhone alone', () => {
    expect(KINDS).toContain(RAINBOW_SEA.kind);
    expect(RAINBOW_SEA.fallOverTimes.ipad).toBe(1);
    expect(RAINBOW_SEA.deepFarTimes.ipad).toEqual([0, 0, 0]);
    for (const layout of ['desktop', 'iphone'] as const) {
      expect(RAINBOW_SEA.fallOverTimes[layout]).toBeGreaterThan(1);
      expect(seaFallOverTimes(RAINBOW_SEA.kind, layout)).toBe(RAINBOW_SEA.fallOverTimes[layout]);
      expect(seaDeepFarTimes(RAINBOW_SEA.kind, layout)).toEqual(RAINBOW_SEA.deepFarTimes[layout]);
      for (const close of [0, 0.3, 1]) expect(curtainsRead(RAINBOW_SEA.kind, layout, close).fallOver).toBe(WATER.steepFall[layout][1] * RAINBOW_SEA.fallOverTimes[layout]);
    }
    expect(seaDeepTimes(RAINBOW_SEA.kind)).toEqual([1, 1, 1]); // the frame's foot keeps the sea's own deep colour
    for (const close of [0, 0.3, 1]) expect(curtainsRead(RAINBOW_SEA.kind, 'ipad', close)).toEqual({ skyLow: WATER.skyLow.ipad, fallOver: WATER.steepFall.ipad[1], farLift: 1, skyLift: WATER.skyLift.ipad });
  });
  it('lifts the blue most, then the green, takes from the red, and never turns the deep colour under nothing', () => {
    for (const layout of LAYOUTS) {
      const [r, g, b] = RAINBOW_SEA.deepFarTimes[layout];
      expect(b).toBeGreaterThanOrEqual(g);
      expect(g).toBeGreaterThanOrEqual(0);
      expect(r).toBeLessThanOrEqual(0);
      expect(r).toBeGreaterThan(-1); // the share is 1 at most: the deep colour plus the lift stays over 0
    }
  });
  it('adds the lift in the sea\'s one sum by the sky\'s own share, so it is nothing at the frame\'s foot and in every kind whose lift is 0', () => {
    const src = backgroundFrag(WATER.trains);
    expect(src.split('    col = (uDeep + uDeepFar * steep) * (1.0 - Fs - (F - Fs) * m.a) + sky * (Fs * (1.0 - m.a)) + m.rgb * F;').length - 1).toBe(1);
    expect(src.split('uDeepFar').length - 1).toBe(2); // declared, and read on that line
    expect(WATER.steepLeast).toBe(0); // the share at the frame's foot
  });
});
