import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';

// The large cloud's lines near the sun on the picture go warm (the lead's eye, Dec 11, 2026, 4:41 PM MT: "the lines
// are white-blue, not warm"), and the fold's own light comes back as a curl on the wall's own lines in a notch
// (the lead's ruling of Dec 6, 2026, 2:26 AM MT: a curl along the outline, never a straight stick).

describe('the large cloud\'s lines go warm toward the sun', () => {
  const large = glassFrag(0, true, 'shell', true, { vapour: 'lift', arrival: true });

  it('its numbers are named settings: a share under 1, a span that rises, a gain that only adds', () => {
    const warm = GLASS.lineWarm;
    expect(warm.share).toBeGreaterThan(0);
    expect(warm.share).toBeLessThanOrEqual(1);
    expect(warm.span[0]).toBeLessThan(warm.span[1]);
    expect(warm.gain).toBeGreaterThanOrEqual(0);
  });

  it('the hue is the sun\'s at the line\'s own brightness, by the view ray, and off where light() is dark', () => {
    expect(large).toContain('float through = uLineWarm.x * smoothstep(uLineWarm.y, uLineWarm.z, dot(V, L.sunDir)) * smoothstep(0.0, uLineHueDark, sn);');
    expect(large).toContain('lines = mix(lines, dot(lines, LUMA) * sunNow / max(sn, 1e-6), through) * (1.0 + uLineWarm.w * through);');
  });

  it('the fold\'s own light stands on the wall\'s own lines and no deeper than the wall is seen', () => {
    expect(large).toContain('lines += sunNow * (uSunLine.x * uFoldOwn.x * foldOwn * min(skyShare, 1.0));');
    expect(GLASS.fold.own.toM[1]).toBeLessThan(0.02);
  });
});
