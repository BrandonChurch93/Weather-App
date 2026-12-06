// The bead at a thread's end (the lead's order of Dec 6, 2026, 9:10 AM MT, item b): by night the picture's threads
// are head down and a share of them end in a small bright point. Where the light shows no body, a share of the full
// streaks end in a round point of the thread's own water and colour. No lamp and no tint: it is the thread's own
// light, more of it, and that light is read through light() as the thread's is.
import { describe, expect, it } from 'vitest';
import { RAIN } from '../src/world/weather/settings';
import { rainUniforms } from '../src/world/weather/setup';
import { RAIN_FRAG } from '../src/world/weather/shaders';

describe('the bead at a thread\'s end', () => {
  it('is every number a named setting, handed to the shader as it stands', () => {
    const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 });
    expect(u.uEnd.value.toArray()).toEqual([RAIN.lead.end.share, RAIN.lead.end.wide, RAIN.lead.end.light, RAIN.lead.end.long]);
    expect(RAIN.lead.end.share).toBeGreaterThan(0);
    expect(RAIN.lead.end.share).toBeLessThan(1); // a share of the threads, not every one
    expect(RAIN.lead.end.light).toBeGreaterThan(1); // brighter than its thread
    expect(RAIN.lead.end.long).toBeGreaterThanOrEqual(1); // a head drawn out up its thread, never flattened
  });

  it('stands only on a full streak that falls with its thread, and only where the light shows no body at all', () => {
    expect(RAIN_FRAG).toContain('float endOn = step(fract(vInfo.z * 3.3 + 0.71), uEnd.x) * step(0.999, leadL) * (1.0 - vKind.x) * (1.0 - step(1e-6, dropLight));');
    // with no bead the thread's low end is as it was: mix(hb, endR, 0.0) is hb, and max(hair, 0.0) is hair
    expect(RAIN_FRAG).toContain('smoothstep(0.0, mix(hb, endR, endOn), h)');
    expect(RAIN_FRAG).toContain('float endUp = h - endR;'); // its middle one radius above the thread's low end: the whole head on the card
    expect(RAIN_FRAG).toContain('hair = max(hair, smoothstep(1.3 * endR, 0.7 * endR, length(vec2(px, endUp / mix(1.0, uEnd.w, step(0.0, endUp))))) * endOn * uEnd.z * vHead.z);');
  });

  it('adds no colour of its own: it is the thread\'s light, so the one colour line is the thread\'s', () => {
    const at = RAIN_FRAG.indexOf('float endOn');
    const own = RAIN_FRAG.slice(at, RAIN_FRAG.indexOf('float lit = mix(uShade.w'));
    expect(own).not.toMatch(/vec3\s+\w+\s*=\s*vec3\(/); // no colour made here
    expect(RAIN_FRAG.match(/uEnd\./g)).toHaveLength(4); // its share, its radius, its length, its light: nothing else
  });

  it('stands inside the cut card of a thread with no body, with its soft edge', () => {
    // in half widths of the line as drawn: the point's outer edge, against the cut card's side
    const outer = 1.3 * RAIN.lead.end.wide;
    expect(outer).toBeLessThan(RAIN.lead.cardBare); // the line's own width: half a card of cardBare widths is cardBare half widths
    // a line narrower than a pixel is drawn core.floorPx of a pixel wide: on the desktop's mirror a pixel is one floor
    expect(outer * RAIN.lead.core.floorPx).toBeLessThan(0.5 * RAIN.lead.cardBareFloors);
  });
});
