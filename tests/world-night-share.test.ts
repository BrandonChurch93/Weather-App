// THE NIGHT SHARE (GLASS.night, uNight): a light of a fixed level falls as the exposure rises, so it is not blown white
// after dark. WATER's stills of Dec 11, 2026, 7:20 PM MT: Windy's vapour on Now and the hurricane's bands on the Map at
// 22:00 were white slabs (the exposure 12 times the dusk's the level was fit on).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { exposureOf } from '../src/world/sky/air';
import { SHEET_FRAG } from '../src/world/vapour/sheet';

const pipeline = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
const sheet = readFileSync(new URL('../src/world/vapour/sheet.ts', import.meta.url), 'utf8');
const share = (sunDeg: number): number => Math.min(1, exposureOf(GLASS.night.fitSunDeg) / exposureOf(sunDeg)) ** GLASS.night.fall;

describe('the night share of a fixed light', () => {
  it('is one from the fit upward and falls faster than the exposure rises under it', () => {
    expect(share(GLASS.night.fitSunDeg)).toBe(1);
    expect(share(40)).toBe(1);
    const night = share(-18);
    expect(night).toBeLessThan(exposureOf(GLASS.night.fitSunDeg) / exposureOf(-18)); // dimmer after the exposure than at dusk
    expect(night * exposureOf(-18)).toBeGreaterThan(0.1 * exposureOf(GLASS.night.fitSunDeg)); // and still seen
    for (let deg = 7; deg >= -18; deg--) expect(share(deg)).toBeLessThanOrEqual(share(deg + 1));
  });
  it('is written each frame into the glass\'s own uniforms, from the post\'s exposure', () => {
    expect(pipeline).toContain('uNight: { value: 1 },');
    expect(pipeline).toContain('glassU.uNight.value = Math.min(1, exposureOf(GLASS.night.fitSunDeg) / postMat.uniforms.uExposure.value) ** GLASS.night.fall;');
    // the pillar's wisp falls by its own, lesser power: it stays a light in its jar after dark
    expect(pipeline).toContain('glassU.uNightWisp.value = Math.min(1, exposureOf(GLASS.night.fitSunDeg) / postMat.uniforms.uExposure.value) ** GLASS.night.wisp;');
    expect(GLASS.night.wisp).toBeLessThan(GLASS.night.fall);
    expect(sheet).toContain('u.uNight = ((!own && frame.uNightWisp) || frame.uNight)!;'); // the wisp alone: the one row that is not own
  });
  it('is read by the vapour\'s sheet: its level times the share', () => {
    expect(SHEET_FRAG).toContain(' * uTone * uNight * topOne(');
  });
});
