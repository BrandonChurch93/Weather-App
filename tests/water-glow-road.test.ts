import { describe, expect, it } from 'vitest';
import { GLOW_ROAD, GLOW_ROAD_GLSL } from '../src/world/water/glowRoad';
import { backgroundFrag } from '../src/world/water/shaders';
import { sunGlow } from '../src/world/sky/air';
import { WATER } from '../src/world/water/settings';

// Hot's sea stood unlit and brown under the sky's gold light; the approved Showcase Hot holds a gold road of light
// from the line to the frame's foot. A first form: the sea reads the sky's own light along the ray each wave mirrors.
describe('the sea\'s road of light under a kind\'s warm sky light (Hot)', () => {
  const frag = backgroundFrag(WATER.trains);
  it('reads the sky\'s own light along the mirrored ray, into the sky the sea gives back', () => {
    expect(GLOW_ROAD_GLSL).toContain('sky += skySunGlow(rSky)');
    expect(frag).toContain(GLOW_ROAD_GLSL.trim());
    const read = frag.indexOf('vec3 sky = skySpan(rSky, uSkySpan)');
    expect(read).toBeGreaterThan(0);
    expect(frag.indexOf(GLOW_ROAD_GLSL.trim())).toBeGreaterThan(read);
  });
  it('reads nothing where the sky has no such light: the gate is the sky\'s own uniform', () => {
    expect(GLOW_ROAD_GLSL).toContain('if(uSunGlow.x > 0.0)');
    for (const kind of ['sunny', 'rain', 'tornado', 'dust', 'blizzard', 'hurricane', 'fog', null]) expect(sunGlow(kind, 4.5).light, `${kind}`).toEqual([0, 0, 0]);
    expect(sunGlow('hot', 4.5).light[0]!).toBeGreaterThan(0);
    expect(sunGlow('hot', 4.5, 'iphone').light).toEqual([0, 0, 0]);
  });
  it('is a share over 1 at rest and close, and weaker close, where the sea\'s own sparkle trail stands under the sun', () => {
    expect(GLOW_ROAD.gain[0]).toBeGreaterThan(1);
    expect(GLOW_ROAD.gain[1]).toBeGreaterThan(1);
    expect(GLOW_ROAD.gain[1]).toBeLessThan(GLOW_ROAD.gain[0]);
    expect(GLOW_ROAD.gain[0]).toBeLessThanOrEqual(4);
    expect(GLOW_ROAD_GLSL).toContain(`mix(${GLOW_ROAD.gain[0].toFixed(3)}, ${GLOW_ROAD.gain[1].toFixed(3)}, close)`);
  });
});
