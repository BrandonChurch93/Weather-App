import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';

// A seam of the large cloud that stands before the mass (the lead's order, Dec 5, 2026): a front lobe before a back
// one reads as one body, with a bright rim and no dark line beside it across the mass. The dark line was the seam's
// wall showing the bare picture behind the body, the inner wall's mirror of the dark sky, and the wall's floor of
// sky light; each falls off by the mass's cover behind the pixel. The pictures are measured on the page
// (lab/glass/arc-still.mjs at frame 240 and at the close-up).
describe('a seam before the mass', () => {
  const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
  const large = glassFrag(0, true, 'shell', true, { vapour: 'lift', arrival: true });
  const other = glassFrag(0, true, 'shell', false);

  it('its three shares are named settings, handed as one value', () => {
    expect(GLASS.seamMass).toEqual({ wall: 1, floor: 1, inner: 1 });
    expect(pipeline).toContain('uSeamMass: { value: new THREE.Vector3(GLASS.seamMass.wall, GLASS.seamMass.floor, GLASS.seamMass.inner) }');
  });

  it('the seam\'s wall shows the mass on the straight ray, in the march, its key and the glass that lifts them', () => {
    expect(large).toContain('if(seamAt > 0.0 || uArrival.x < 1.0){');
    expect(large).toContain('gl_FragColor = marchVapour(Wp, V, uVSteps, ign(gl_FragCoord.xy)); return;');
    expect(large).toContain('gl_FragColor = vec4(length(Wp - cameraPosition) - uVHalfRef, 0.0, 0.0, 1.0); return;');
    expect(large).toContain('seen = seen * (1.0 - wallVap.a * seamAt * uSeamMass.x) + wallVap.rgb * (seamAt * uSeamMass.x);');
    expect(glassFrag(0, true, 'shell', true, { vapour: 'lift' })).toContain('if(seamAt > 0.0){');
  });

  it('the inner wall\'s mirror and the wall\'s floor of sky light fall off by the mass\'s cover', () => {
    expect(large).toContain('F2 *= 1.0 - seamAt * massCover * uSeamMass.z;');
    expect(large).toContain('skyShare -= skyFloor * seamAt * massCover * uSeamMass.y;');
    expect(large.split('massCover = vp.a;').length - 1).toBe(2);
  });

  it('a body that is not the large cloud reads none of it', () => {
    expect(other).not.toContain('uniform vec3 uSeamMass;');
    expect(other).not.toContain('wallVap');
  });
});
