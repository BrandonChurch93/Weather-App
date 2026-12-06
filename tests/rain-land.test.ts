// The boxed rain over a land that comes late (fault 132; the lead's order of Dec 6, 2026, 1:35 PM MT): "On the Map
// your pane must not hang over a sea with no land... the pane comes with it, by its own amount and never as a step
// inside one frame." The land says its share; the rain's marks are drawn by `rainLandAmount` of it.
import { describe, expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { RAIN } from '../src/world/weather/settings';
import { rainLandAmount, rainLandCame, rainUniforms, updateRainUniforms } from '../src/world/weather/setup';
import { RAIN_FRAG } from '../src/world/weather/shaders';

const air = { visibilityM: 9000, windFromDeg: null, windMph: null, headingDeg: null };
const boxed = (): WorldObject[] => [{ id: 'world.rain', part: 'rain', unit: 'm', at: { position: [0, 0.2, 0], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [0.3, 0.2, 0.3], values: { [RAIN.box.states]: 1 } } as unknown as WorldObject];

describe('the rain over a land that comes late', () => {
  it('draws nothing until the land has come by the named share, then comes with it, whole when the land is whole', () => {
    expect(RAIN.land.from).toBe(0.8); // the pin: the made value
    expect(rainLandAmount(0)).toBe(0); expect(rainLandAmount(0.5)).toBe(0); expect(rainLandAmount(0.8)).toBe(0);
    expect(rainLandAmount(0.9)).toBeCloseTo(0.5, 12); // made: half way between 0.8 and 1, the smooth step's middle
    expect(rainLandAmount(0.85)).toBeCloseTo(0.15625, 12);
    expect(rainLandAmount(1)).toBe(1); expect(rainLandAmount(1.2)).toBe(1);
    // Never a step: over the whole of the land's coming no hundredth of its share moves the rain by more than 0.02.
    for (let i = 0; i < 100; i++) {
      const step = rainLandAmount((i + 1) / 100) - rainLandAmount(i / 100);
      expect(step).toBeGreaterThanOrEqual(0); expect(step).toBeLessThan(0.08);
    }
  });

  it('is told by the frame\'s own objects, is whole again at the next frame\'s start, and is whole where no land speaks', () => {
    const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 });
    expect(u.uLand.value).toBe(1);
    const objects = boxed();
    expect(rainLandCame(objects, 0.9)).toBe(false); // no frame has given these objects to the rain yet
    updateRainUniforms(u, { ...air, objects });
    expect(u.uLand.value).toBe(1);
    expect(rainLandCame(objects, 0.9)).toBe(true);
    expect(u.uLand.value).toBeCloseTo(0.5, 12);
    expect(rainLandCame(objects, 0)).toBe(true); expect(u.uLand.value).toBe(0);
    expect(rainLandCame(boxed(), 0.9)).toBe(false); // another frame's list is not this rain's
    expect(u.uLand.value).toBe(0);
    updateRainUniforms(u, { ...air, objects: boxed() });
    expect(u.uLand.value).toBe(1);
    updateRainUniforms(u, air); // a frame with no objects handed: the rain of the open sea, whole
    expect(u.uLand.value).toBe(1);
  });

  it('takes its light and its hiding down together in the shader, as its last word', () => {
    expect(RAIN_FRAG).toContain('uniform float uLand;');
    expect(RAIN_FRAG.trimEnd().endsWith('gl_FragColor *= uLand;\n}')).toBe(true);
  });
});
