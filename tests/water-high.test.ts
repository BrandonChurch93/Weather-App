// The sea seen from high up (WATER.high): the long set read once more, turned, longer and moved, the two reads
// taking turns by the world's noise, so the tile's repeat does not stand as a grid on Places. In numbers and in the
// shader's text. MEASURED where it was found (Places, Sunny, iPhone at pixel ratio 3): columns 1.6 m apart, half a tile.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { backgroundFrag } from '../src/world/water/shaders';
import { WATER } from '../src/world/water/settings';
import { STORM, STORM_SLOPE_GLSL } from '../src/world/water/storm';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { camera: { now: Record<string, { heightM: number }>; screens: Record<string, Record<string, { heightM: number | null }>> } };
const LAYOUTS = ['desktop', 'ipad', 'iphone'];

describe("the sea seen from high up (WATER.high)", () => {
  it('the numbers: a window of heights, a turn off both axes, a length no whole share of the tile, a patch wider than a wave', () => {
    const { fromM, byM, turnDeg, timesLonger, patchM, soft, slice } = WATER.high;
    expect(fromM).toBeGreaterThan(0);
    expect(byM).toBeGreaterThan(fromM);
    // Off the tile's axes and off its diagonal: a turn of 0, 45 or 90 degrees lays one grid on the other.
    for (const axis of [0, 45, 90]) expect(Math.abs(turnDeg - axis)).toBeGreaterThan(5);
    // Neither the same length nor a whole number of tiles: the two repeats never meet in step.
    expect(Math.abs(timesLonger - Math.round(timesLonger))).toBeGreaterThan(0.1);
    expect(patchM).toBeGreaterThan(WATER.longestM[0]);
    expect(soft).toBeGreaterThan(0);
    expect(soft).toBeLessThan(0.5);
    // Its own slice of the noise, not the far patches'.
    expect(slice).not.toBe(WATER.farPatch.slice);
  });

  it('Now and every instrument screen stand at or under the window: nothing is read there', () => {
    for (const layout of LAYOUTS) expect(config.camera.now[layout].heightM).toBeLessThanOrEqual(WATER.high.fromM);
    for (const [screen, by] of Object.entries(config.camera.screens)) {
      if (screen === 'places') continue;
      for (const layout of LAYOUTS) {
        const heightM = by[layout]?.heightM;
        if (typeof heightM === 'number') expect(heightM, `${screen} ${layout}`).toBeLessThanOrEqual(WATER.high.fromM);
      }
    }
  });

  it('Places on iPhone, where the grid was found, takes the whole of it', () => {
    expect(config.camera.screens.places.iphone.heightM as number).toBeGreaterThanOrEqual(WATER.high.byM);
  });

  it('the shader: read only above the window, the two reads at one slope in all, the patches moved by whole turns of the loop', () => {
    const src = backgroundFrag(5, [1, 1]);
    expect(src).toContain(`if(uCamPos.y > ${WATER.high.fromM.toFixed(3)}){`);
    expect(src).toContain(`high = smoothstep(${WATER.high.fromM.toFixed(3)}, ${WATER.high.byM.toFixed(3)}, uCamPos.y);`);
    // sin and cos of one angle: the squares of the two shares add to 1, so the sea's slope in all is kept.
    expect(src).toContain('sl += high * ((slH * turnH) * sin(turnsH) - slA * (1.0 - cos(turnsH)))');
    expect(src).toContain(`- ${WATER.farPatch.turns.toFixed(1)} * uLoop, dot(p.xz, uFarPatch.zw) * `);
    expect(Number.isInteger(WATER.farPatch.turns)).toBe(true);
    // Before the storm's slope and the short crests, which then stand on both reads.
    expect(src.indexOf('if(uCamPos.y > ')).toBeLessThan(src.indexOf('sl += along * (mix(uCrest, uCloseCrest, close)'));
  });
});

describe("the storm's swell seen from high up (STORM.high)", () => {
  it('the numbers: a turn well off the swell\'s own and off the long set\'s two, a length no whole share', () => {
    const { turnDeg, timesLonger } = STORM.high;
    for (const other of [STORM.swell.turnDeg, 0, WATER.high.turnDeg, 90 + STORM.swell.turnDeg, STORM.swell.turnDeg - 90]) expect(Math.abs(turnDeg - other)).toBeGreaterThan(10);
    expect(Math.abs(timesLonger - Math.round(timesLonger))).toBeGreaterThan(0.1);
  });

  it('the shader: the second swell is read only from high up, peak and foam with it, the two at one slope in all', () => {
    // Read only where the long set's own second read is (high above 0), and its foam only where it has a share.
    expect(STORM_SLOPE_GLSL).toContain('if(high > 0.0){');
    expect(STORM_SLOPE_GLSL).toContain('if(otherT > 0.0){');
    // The shares: sin and cos of the long set's own angle, the other way round, so their squares add to 1 where high is 1.
    expect(STORM_SLOPE_GLSL).toContain('ownT = mix(1.0, sin(turnsH), high); otherT = high * cos(turnsH);');
    expect(STORM_SLOPE_GLSL).toContain('swT = swT * ownT + (slU * turnU) * otherT;');
    // With the camera low the shares are 1 and 0 and the sum is the old one: the first swell alone.
    expect(STORM_SLOPE_GLSL).toContain('float ownT = 1.0, otherT = 0.0;');
    expect(STORM_SLOPE_GLSL).toContain('vec2 swT = slT * turnT;');
    // The foam falls from both swells by the same shares.
    expect(STORM_SLOPE_GLSL).toContain('fallT = fallT * ownT + (');
    // Its own peak: one read where the pixel lies, as the first swell's.
    expect(STORM_SLOPE_GLSL.split(`* (${STORM.swell.peakM.toFixed(3)} * closeT * gainT / TILE_GAIN_T);`).length - 1).toBe(2);
  });
});
