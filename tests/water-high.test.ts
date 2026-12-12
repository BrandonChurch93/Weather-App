// The sea seen from high up (WATER.high): the long set read once more, turned, longer and moved, the two reads
// taking turns by the world's noise, so the tile's repeat does not stand as a grid on Places. In numbers and in the
// shader's text. MEASURED where it was found (Places, Sunny, iPhone at pixel ratio 3): columns 1.6 m apart, half a tile.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { backgroundFrag } from '../src/world/water/shaders';
import { WATER } from '../src/world/water/settings';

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
    expect(src).toContain(`float high = smoothstep(${WATER.high.fromM.toFixed(3)}, ${WATER.high.byM.toFixed(3)}, uCamPos.y);`);
    // sin and cos of one angle: the squares of the two shares add to 1, so the sea's slope in all is kept.
    expect(src).toContain('sl += high * ((slH * turnH) * sin(turnsH) - slA * (1.0 - cos(turnsH)))');
    expect(src).toContain(`- ${WATER.farPatch.turns.toFixed(1)} * uLoop, dot(p.xz, uFarPatch.zw) * `);
    expect(Number.isInteger(WATER.farPatch.turns)).toBe(true);
    // Before the storm's slope and the short crests, which then stand on both reads.
    expect(src.indexOf('if(uCamPos.y > ')).toBeLessThan(src.indexOf('sl += along * (mix(uCrest, uCloseCrest, close)'));
  });
});
