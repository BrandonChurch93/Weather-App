// `one-light` (kit/03-METHOD.md, part 4), the source form: the sky hands out one light and only one. Both doors
// (ENV per ray and ENV_PANO from the panorama) build `light()` from the same five uniforms (the sun's colour and direction and the three fills), and `setSky` writes
// every colour among them, so a flat magenta written there is the only light any reader has.
// The drawn form (every object and the water turn magenta) is the todo at the foot; it needs the `light` view of
// kit/04-LOOK.md section 9 and a draw read back.
import { describe, expect, it } from 'vitest';
import { ENV, ENV_PANO } from '../src/world/light/env';
import { setSky, skyUniforms } from '../src/world/sky';

const ONE = 'Light light(vec3 p, vec3 n){ return Light(uSunCol * uSunShare, uSunDir, uZenithLight, uHorizonLight, uSeaUp, uSunShare); }';
const count = (text: string, part: string) => text.split(part).length - 1;

describe('one-light', () => {
  for (const [name, glsl] of [['ENV', ENV], ['ENV_PANO', ENV_PANO]] as const) {
    it(`${name} has one light(), made of the one light's uniforms and nothing else`, () => {
      expect(count(glsl, 'Light light(')).toBe(1);
      expect(count(glsl, ONE)).toBe(1);
      expect(count(glsl, 'struct Light')).toBe(1);
      // No colour of its own: every vec3 uniform it declares belongs to the one light or to the sea's depth.
      const declared = [...glsl.matchAll(/uniform\s+vec3\s+([^;]+);/g)].flatMap((m) => m[1].split(',').map((s) => s.trim()));
      expect(declared.sort()).toEqual(['uBreakDir', 'uBreakShape', 'uDeep', 'uHaze', 'uHorizonLight', 'uSeaUp', 'uSunBand', 'uSunCol', 'uSunDir', 'uSunShare', 'uZenithLight']);
      // uSunBand is the same sun where it meets the sky's own cloud; no reader but that cloud may use it.
      expect(count(glsl, 'uSunBand')).toBe(name === 'ENV' ? 2 : 1);
    });
  }

  it('setSky writes every colour of the light, so one write changes every reader', () => {
    const u = skyUniforms();
    expect(Object.keys(u).sort()).toEqual(['uBreakDir', 'uBreakShape', 'uHaze', 'uHorizonLight', 'uSeaUp', 'uSunBand', 'uSunCol', 'uSunShare', 'uZenithLight']);
    setSky(u, { sunDirection: [0, 0.13, -0.99], sunAltitudeDeg: 7.5, loop01: 0 });
    for (const name of Object.keys(u)) {
      const v = u[name].value as number[];
      expect(v.length).toBe(3);
      expect(v.every((x) => Number.isFinite(x))).toBe(true);
      // The colours are all above zero; the break's centre is a direction and may point any way.
      if (name !== 'uBreakDir') expect(v.every((x) => x > 0)).toBe(true);
    }
  });

  it.todo('the drawn form: with light() swapped for a flat magenta test light every object and the water turn magenta; needs the light view and a draw read back');
});
