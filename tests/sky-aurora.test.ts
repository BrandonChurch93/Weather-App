// The northern lights and the dark shoreline (src/world/sky/constants.ts AURORA, SHORE; kit/spec/MOTION.md 3.25):
// terms of the one sky for the kind `northern_lights`, nothing in any other kind.
import { describe, expect, it } from 'vitest';
import { auroraGain } from '../src/world/sky/air';
import { AURORA, AURORA_MAP, MILKY, SHORE } from '../src/world/sky/constants';
import { AURORA_CURTAINS } from '../src/world/sky/shaders';
import { SKY, setSky, skyUniforms } from '../src/world/sky';

const state = (kind: string, aurora?: number) => {
  const u = skyUniforms();
  setSky(u, { sunDirection: [0, -0.5, 0.866], sunAltitudeDeg: -30, loop01: 0, kind, aurora });
  return u.uAurora.value as number[];
};

describe('the northern lights', () => {
  it('the strength follows the aurora number as MOTION 3.25 Data says: 0.5 at 30, 2 at 100, 1.14 at the set\'s 60', () => {
    expect(auroraGain(30)).toBeCloseTo(0.5, 9);
    expect(auroraGain(100)).toBeCloseTo(2, 9);
    expect(auroraGain(60)).toBeCloseTo(1.14, 2);
    expect(auroraGain(0)).toBe(0.5);
    expect(auroraGain(140)).toBe(2);
    expect(auroraGain()).toBe(auroraGain(AURORA.a));
    expect(auroraGain(null)).toBe(auroraGain(AURORA.a));
  });

  it('the curtains and the shore stand in the kind `northern_lights` and in no other', () => {
    const own = state('northern_lights');
    expect(own[0]).toBeCloseTo(AURORA.level * auroraGain(AURORA.a), 12);
    expect(own[1]).toBeCloseTo(Math.sin((SHORE.highDeg * Math.PI) / 180), 12);
    expect(state('northern_lights', 100)[0]).toBeCloseTo(AURORA.level * 2, 12);
    // The holder's third is the Milky Way's share (MILKY): 1 in its two kinds, 0 in every other.
    for (const kind of ['clear_night', 'stars', 'full_moon', 'sunny', 'cloudy', 'rainbow', 'fog']) expect(state(kind), kind).toEqual([0, 0, MILKY.kinds.includes(kind) ? 1 : 0]);
    expect(own[2]).toBe(0);
  });

  it('the lower edge stands where the oxygen ends and the sheets stand north of the eye, nearest first', () => {
    expect(AURORA.baseKm).toBe(100);
    expect(AURORA.edgeKm).toBeLessThan(AURORA.greenKm / 5);
    expect(AURORA.topKm[0]).toBeGreaterThan(AURORA.greenKm); // heights over the lower edge: the top begins over the green's own height
    expect([...AURORA.farKm]).toEqual([...AURORA.farKm].sort((a, b) => a - b));
    // The three steps toward a sheet close only while the sheet's slope along its length stays under 1.
    const slope = AURORA.bendKm / AURORA.bendOverKm + (2 * Math.PI * AURORA.foldKm) / AURORA.rayTileKm;
    expect(slope).toBeLessThan(1.25);
  });

  it('the program adds them once, behind the sky\'s cloud, only where the kind has them, and what moves returns at the loop\'s end', () => {
    // In the sky's body, so the far draw and the panorama (the sea's mirror, the glass) have them alike.
    expect(SKY).toContain('if(uAurora.x > 0.0) night += skyAurora(up) * (1.0 - cloud.a * uNightCloud.x);');
    expect(SKY).toContain('if(uAurora.y > 0.0){ float shore = skyShore(up); foot *= shore; night *= shore; }');
    // The shore is dark land, not a black bar: its top comes up over a share of the ridge's own height and a good
    // share of the light behind still shows (SHORE.edgeShare, SHORE.keep).
    expect(SKY).toContain(`smoothstep(ridge * ${(1 - SHORE.edgeShare).toFixed(1)}, ridge, up.y)`);
    expect(SHORE.edgeShare).toBeGreaterThanOrEqual(0.4);
    expect(SHORE.edgeShare).toBeLessThan(1);
    expect(SHORE.keep).toBeGreaterThanOrEqual(0.3);
    expect(SHORE.keep).toBeLessThanOrEqual(0.6);
    expect(SKY.split('skyAurora(up)').length - 1).toBe(1);
    expect(SKY).toContain('if(uAurora.y > 0.0) night *= step(uAurora.y, up.y);');
    // The curtains are worked in their own map and the sky reads it: one read, and no curtain worked a pixel of the frame.
    expect(SKY).not.toContain('skyCurtain');
    expect(SKY.split('uAuroraMap').length - 1).toBe(2);
    expect(SKY).toContain('uniform sampler2D uAuroraMap;');
    expect(SKY).toContain('texture(uAuroraMap, vec2(across, up.y)).rgb');
    expect(AURORA_CURTAINS.split('skyCurtain(h, y / run, -h.y,').length - 1).toBe(AURORA.farKm.length);
    expect(AURORA.leanBy.length).toBe(AURORA.farKm.length);
    // Each sheet has its share of the purple top, 0 to 1 (the far sheet's is small: its top stands low over the line).
    expect(AURORA.topShare.length).toBe(AURORA.farKm.length);
    for (const share of AURORA.topShare) { expect(share).toBeGreaterThanOrEqual(0); expect(share).toBeLessThanOrEqual(1); }
    // The farthest sheet's lower edge stands under one degree: no dark block between the curtains and the line.
    const far = AURORA.farKm[AURORA.farKm.length - 1]!;
    expect((Math.atan((AURORA.baseKm - (far * far) / (2 * AURORA.earthKm)) / far) * 180) / Math.PI).toBeLessThan(1);
    const body = AURORA_CURTAINS.slice(AURORA_CURTAINS.indexOf('vec3 skyCurtain('), AURORA_CURTAINS.indexOf('void main(){'));
    // Time enters as the loop's share alone: one whole turn of the folds and one whole tile of the rays a loop.
    expect(body).toContain('float turn = 6.28318530718 * uLoop');
    expect(body).toContain(' - turn)');
    expect(body).toContain(' - uLoop + fi');
    expect(body.split(' - uLoop + fi').length - 1).toBe(2);
    expect(body.split('uLoop').length - 1).toBe(3);
  });

  it('the map holds every bearing a sheet can stand at, and its size is the cost of the curtains whatever the frame', () => {
    // A sheet is drawn where the cosine of the bearing less its lean times the sine is 0.05 or more (skyCurtain).
    const edge = (AURORA_MAP.spanDeg * Math.PI) / 180;
    for (const lean of AURORA.leanBy) for (const b of [-edge, edge]) expect(Math.cos(b) - lean * Math.sin(b), `lean ${lean} at ${b}`).toBeLessThan(0.05);
    expect(AURORA_MAP.spanDeg).toBeLessThan(180);
    expect(AURORA_MAP.width * AURORA_MAP.height).toBeLessThanOrEqual(1024 * 512);
    expect(SKY).toContain(`safeAtan(up.x, -up.z) / ${String((2 * AURORA_MAP.spanDeg * Math.PI) / 180)} + 0.5`);
  });
});
