// The thread by night (the lead's order of Dec 6, 2026, 10:35 AM MT): where the light shows no body the picture's
// thread is one unbroken stroke, wide and bright below with a blunt end, thinning and fading to nothing upward, and
// the threads are fewer and thicker and differ in light. No lamp and no tint: it is the thread's own light, read
// through light() as the thread's is. By day every line gives the value it gave.
import { describe, expect, it } from 'vitest';
import { RAIN } from '../src/world/weather/settings';
import { rainUniforms } from '../src/world/weather/setup';
import { RAIN_FRAG, RAIN_VERT } from '../src/world/weather/shaders';

describe('the thread where the light shows no body', () => {
  const night = RAIN.lead.night;

  it('is every number a named setting, handed to the shader as it stands', () => {
    const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 });
    expect(u.uNight.value.toArray()).toEqual([night.wide, night.taper, night.fade, night.shown]);
    expect(u.uNightB.value.toArray()).toEqual([night.lightBy[0], night.lightBy[1], night.light]);
    expect(night.wide).toBeGreaterThan(1); // thicker than the line by day
    expect(night.taper).toBeGreaterThan(0);
    expect(night.taper).toBeLessThanOrEqual(1); // the taper is over the thread's own length
    expect(night.fade).toBeGreaterThan(0);
    expect(night.fade).toBeLessThanOrEqual(1);
    expect(night.shown).toBeGreaterThan(0);
    expect(night.shown).toBeLessThanOrEqual(1); // fewer threads, never more than the list's
    expect(night.lightBy[0]).toBeGreaterThan(0);
    expect(night.lightBy[0]).toBeLessThan(1); // the threads differ in light
  });

  it('is a full streak with no body at all, and by day every line gives the value it gave', () => {
    expect(RAIN_FRAG).toContain('float night = step(0.999, leadL) * (1.0 - vKind.x) * (1.0 - step(1e-6, dropLight)); float nightGo = night * letGo;');
    // each of its lines is a mix by night or nightGo, or a product with (1.0 - night): at 0 the old value stands
    expect(RAIN_FRAG).toContain('uNight.x * rise, nightGo)');
    expect(RAIN_FRAG).toContain('riseL, nightGo)');
    expect(RAIN_FRAG).toContain('smoothstep(0.0, mix(hb, endR, night), h)');
    expect(RAIN_FRAG).toContain('* mix(1.0, uNightB.z * mix(uNightB.x, 1.0, safePow(fract(vInfo.z * 17.3 + 0.29), uNightB.y)), night);');
  });

  it('is one unbroken stroke: no parts and no gaps on it', () => {
    expect(RAIN_FRAG).toContain('smoothstep(0.0, 0.3, vLead.x) * (1.0 - swell) * (1.0 - night));');
    expect(RAIN_FRAG.match(/vLead\.x \* \(1\.0 - night\)/g)).toHaveLength(2); // a part's width and its shape
  });

  it('tapers in width and in light from its wide low end to nothing at its top, with no bead set on its end', () => {
    expect(RAIN_FRAG).toContain('float rise = smoothstep(0.0, uNight.y, down), riseL = smoothstep(0.0, uNight.z, down);');
    expect(RAIN_FRAG).toContain('float endR = uNight.x * max(vHead.y, pxW);'); // the end falls over the stroke's own half width: blunt
    expect(RAIN_FRAG).not.toContain('endOn');
    expect(RAIN_FRAG).not.toMatch(/\buEnd\b/);
  });

  it('adds no colour of its own', () => {
    const own = RAIN_FRAG.slice(RAIN_FRAG.indexOf('float night ='), RAIN_FRAG.indexOf('float lit = mix(uShade.w'));
    expect(own).not.toMatch(/vec3\s+\w+\s*=\s*vec3\(/); // no colour made here
  });

  it('is fewer threads by the drop\'s own seed, from birth to landing, and only where the light shows no body', () => {
    expect(RAIN_VERT).toContain('live *= 1.0 - noBody * step(1e-4, lead) * (1.0 - bead) * step(uNight.w, fract(aSlot2.z * 13.7 + 0.61));');
    expect(RAIN_VERT).toContain('float bare = noBody * step(uFoot.w, lead) * step(0.35, back);');
  });

  it('stands inside the cut card with its soft edge', () => {
    // in half widths of the line: the stroke's half width where the line's light is exp(-9) of its middle's
    const outer = 3 * night.wide;
    expect(outer).toBeLessThan(RAIN.lead.cardBare); // half a card of cardBare widths is cardBare half widths
    // a line narrower than a pixel is drawn core.floorPx of a pixel wide whatever its width by night (the floor's law
    // is per pixel): on the desktop's mirror a pixel is one floor
    expect(3 * RAIN.lead.core.floorPx).toBeLessThan(0.5 * RAIN.lead.cardBareFloors);
  });
});
