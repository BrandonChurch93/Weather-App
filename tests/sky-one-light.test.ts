// `one-light` (kit/03-METHOD.md, part 4), the source form: the sky hands out one light and only one. Both doors
// (ENV per ray and ENV_PANO from the panorama) build `light()` from the same five uniforms (the sun's colour and direction and the three fills), and `setSky` writes
// every colour among them, so a flat magenta written there is the only light any reader has.
// The drawn form (every object and the water turn magenta) is the todo at the foot; it needs the `light` view of
// kit/04-LOOK.md section 9 and a draw read back.
import { describe, expect, it } from 'vitest';
import { ENV, ENV_PANO } from '../src/world/light/env';
import { setSky, skyUniforms } from '../src/world/sky';
import { nearUniforms, setNear } from '../src/world/light/bodies';
import { NEAR } from '../src/world/light/settings';

const ONE = 'Light light(vec3 p, vec3 n){ return Light(uSunCol * uSunShare, uSunDir, uZenithLight, uHorizonLight, uSeaUp, uSunShare, lightNear(p, n), uSunSeen * uSunShare); }';
const count = (text: string, part: string) => text.split(part).length - 1;

describe('one-light', () => {
  for (const [name, glsl] of [['ENV', ENV], ['ENV_PANO', ENV_PANO]] as const) {
    it(`${name} has one light(), made of the one light's uniforms and nothing else`, () => {
      expect(count(glsl, 'Light light(')).toBe(1);
      expect(count(glsl, ONE)).toBe(1);
      expect(count(glsl, 'struct Light')).toBe(1);
      // No colour of its own: every vec3 uniform it declares belongs to the one light or to the sea's depth.
      const declared = [...glsl.matchAll(/uniform\s+vec3\s+([^;]+);/g)].flatMap((m) => m[1].split(',').map((s) => s.trim()));
      // (and the clear day's authored blue, two shares by channel of what is seen of a clear kind's air: tests/sky-clear-day.test.ts).
      // (and the sheet at twilight, shares by channel of the clear zenith's light: tests/sky-deck-dusk.test.ts).
      // (and the sheet as it is seen, an authored share by channel of a kind's overcast: tests/sky-deck-dusk.test.ts).
      // (and a day sheet's relief and band, authored shares of the same sheet: tests/sky-deck-relief.test.ts).
      // (and the clear day's far banks, how much of them and the layout's share and turn: tests/sky-day-heaps.test.ts).
      // (and the wide part of a kind's own glow, the same light as its streak: tests/sky-own-glow.test.ts).
      // (and the low sun's colour in the open sky, the sun's bearing and the kind's share at this sun height: tests/sky-low-sun-colour.test.ts).
      // (and the far wall of dust and of smoke, authored gains by channel on the seen sky, its lean and its grain: tests/sky-wall.test.ts).
      // (and the wall's own late light under dust and smoke, the air's many-times light by the row's shares: tests/sky-swallow.test.ts).
      // (and a heavy deck's under edge and the deck's own share by channel over it, authored by the kind: tests/sky-deck-relief.test.ts).
      // (and the warm light in the middle of a kind's sky and its place, a painted light of the approved picture in the seen sky alone: tests/sky-sun-glow.test.ts).
      // (and the dusk's blue on the night's part through the fall after sunset, a share by channel with a mean of 1, LAB: tests/sky-night.test.ts).
      expect(declared.sort()).toEqual(['uAurora', 'uBreakDir', 'uBreakShape', 'uClearDay', 'uClearDayLow', 'uDeckBand', 'uDeckDusk', 'uDeckHeavy', 'uDeckLate', 'uDeckRelief', 'uDeckSeen', 'uDeckTint', 'uDeep', `uGlowCol[${NEAR.count}]`, 'uHaze', 'uHazeOwn', 'uHeaps', 'uHorizonLight', 'uLowGlow', 'uLowGlowGain', 'uLowGlowHide', 'uLowGlowOwn', 'uLowGlowWide', 'uLowSun', 'uNightCloud', 'uNightHue', 'uSeaUp', 'uSunBand', 'uSunCol', 'uSunDir', 'uSunGlow', 'uSunGlowAt', 'uSunGlowNear', 'uSunSeen', 'uSunShare', 'uWallDark', 'uWallGrain', 'uWallLean', 'uWallLight', 'uWallMid', 'uWallOwn', 'uZenithLight']);
      // The small lights' places are counted by the setting, in both lists and in each loop that sums them (three: the
      // faced reading, the round one, tests/rain-near-round.test.ts, and the one that gives the way and how far for the
      // vapour, tests/cloud-near-way.test.ts), and no place is dropped: six, the ring's two named lights and the week's
      // four suns (Q45).
      expect(NEAR.count).toBeGreaterThanOrEqual(6);
      expect(count(glsl, `uniform vec4 uGlowAt[${NEAR.count}];`)).toBe(1);
      expect(count(glsl, `uniform vec3 uGlowCol[${NEAR.count}];`)).toBe(1);
      expect(count(glsl, `for(int i = 0; i < ${NEAR.count}; i++){`)).toBe(3);
      // uSunBand is the same sun where it meets the sky's own cloud; no reader but that cloud may use it.
      expect(count(glsl, 'uSunBand')).toBe(name === 'ENV' ? 2 : 1);
    });
  }

  it('setSky writes every colour of the light, so one write changes every reader', () => {
    const all = skyUniforms();
    // The soft shade's holders ride with them (tests/sky-shade.test.ts); the light's own are the rest.
    // The ozone's share on a line of sight is one number by the sun's height, and the clear day's authored blue is a
    // share by channel of what is seen: neither is a colour of the light (tests/sky-clear-day.test.ts).
    // The dusk's share of the ground is one number by the sun's height too (tests/sky-dusk.test.ts).
    // The settled night's share met from above is one number by the kind and the sun's height (tests/sky-night.test.ts).
    // The sun through the deck's sheet is a share of the one light's own sun at the layer, one number by the kind and
    // the sun's height (tests/sky-deck-sheet.test.ts).
    // The sky's turn is the cosine and the sine of one angle, no colour (tests/sky-turn.test.ts).
    // The far wall's gains, lean and grain are authored numbers by the kind, no colour of the light (tests/sky-wall.test.ts).
    // The low sun's colour is a bearing and a share by the kind and the sun's height, no colour of the light (tests/sky-low-sun-colour.test.ts).
    // The sky's slow loop is a share of the loop, no colour of the light (tests/sky-reduced.test.ts).
    // The share of a day sheet's band kept at the frame's right is an authored number by the kind, no colour of the light (tests/sky-deck-relief.test.ts).
    // A heavy deck's under edge and the deck's own share by channel over it are authored numbers by the kind, no colour of the light (tests/sky-deck-relief.test.ts).
    // The sheet's late light is what an overcast lacks of its own grey as the sun falls, 0, 0, 0 by day and in a clear kind, no colour of the one light (tests/sky-deck-late.test.ts).
    // How far the sheet is drawn to its own luminance at sunset is a share by the kind and the sun's height, no colour of the light (tests/sky-deck-grey.test.ts).
    // The warm light in the middle of a kind's sky is a painted light by the kind and its place a direction, no colour of the one light (tests/sky-sun-glow.test.ts).
    // How much of its high sun's sheet a kind has is a share by the kind and the sun's height, no colour of the light (tests/sky-deck-high.test.ts).
    // What the air's twilight is shown by through a kind's fall after sunset is a share by the kind and the sun's height, no colour of the light (tests/sky-air-held.test.ts).
    // How much of the held air is shown as its own grey on the horizon is a share by the kind and the sun's height, no colour of the light (tests/sky-air-held.test.ts).
    const u = Object.fromEntries(Object.entries(all).filter(([name]) => !name.startsWith('uSoftShade') && !name.startsWith('uSunGlow') && name !== 'uSkySlow' && name !== 'uNightHue' && name !== 'uLowSun' && name !== 'uSkyFrame' && name !== 'uSkyTurn' && name !== 'uOzoneSeen' && name !== 'uDusk' && name !== 'uNightHeld' && name !== 'uAirHeld' && name !== 'uAirLow' && name !== 'uDeckThrough' && name !== 'uDeckLit' && name !== 'uDeckLean' && name !== 'uDeckHeavy' && name !== 'uDeckTint' && name !== 'uDeckDusk' && name !== 'uDeckLate' && name !== 'uDeckGrey' && name !== 'uDeckSeen' && name !== 'uDeckWhole' && name !== 'uDeckRelief' && name !== 'uDeckBand' && name !== 'uHeaps' && name !== 'uCirrus' && name !== 'uNightBroken' && !name.startsWith('uClearDay') && !name.startsWith('uWall')));
    expect(Object.keys(u).sort()).toEqual(['uAurora', 'uBreakDir', 'uBreakShape', 'uHaze', 'uHazeOwn', 'uHorizonLight', 'uLowGlow', 'uLowGlowGain', 'uLowGlowHide', 'uLowGlowOwn', 'uLowGlowWide', 'uNightCloud', 'uSeaUp', 'uSunBand', 'uSunCol', 'uSunSeen', 'uSunShare', 'uZenithLight']);
    setSky(all, { sunDirection: [0, 0.13, -0.99], sunAltitudeDeg: 7.5, loop01: 0 });
    for (const name of Object.keys(u)) {
      const v = u[name].value as number[];
      expect(v.length).toBe(3);
      expect(v.every((x) => Number.isFinite(x))).toBe(true);
      // The colours are all above zero; the break's centre is a direction and may point any way, and the authored
      // low glow is a place and a gain, off where no layout is given.
      // The haze's own many-times light is entered only in the kinds whose weather is the air (Q38): 0 here.
      if (name === 'uHazeOwn') { expect(v.every((x) => x === 0)).toBe(true); continue; }
      if (name !== 'uAurora' && name !== 'uBreakDir' && name !== 'uLowGlow' && name !== 'uLowGlowGain' && name !== 'uLowGlowHide' && name !== 'uLowGlowOwn' && name !== 'uLowGlowWide' && name !== 'uNightCloud') expect(v.every((x) => x > 0)).toBe(true);
    }
  });

  it('carries the small lights of the scene in the same light(), dark until written', () => {
    for (const glsl of [ENV, ENV_PANO]) {
      expect(count(glsl, 'vec3 lightNear(vec3 p, vec3 n){')).toBe(1);
      // The inverse square counted from the surface of the ball, never nearer than the surface.
      expect(glsl).toContain('float d = max(length(to), r);');
      expect(glsl).toContain('uGlowCol[i] * (r * r / max(d * d, 1e-8)) * max(dot(n, safeNormalize(to)), 0.0)');
    }
    const u = nearUniforms();
    expect(u.uGlowAt.value).toEqual(new Array(NEAR.count * 4).fill(0));
    expect(u.uGlowCol.value).toEqual(new Array(NEAR.count * 3).fill(0));
    const one = { centreM: [1, 2, 3], radiusM: 0.5, colour: [0.59, 0.09, 0.005] } as const;
    setNear(u, [one, one, one, one, one]);
    expect(u.uGlowAt.value.length).toBe(NEAR.count * 4);
    expect(u.uGlowAt.value.slice(0, 4)).toEqual([1, 2, 3, 0.5]);
    expect(u.uGlowCol.value.slice(9, 12)).toEqual([0.59, 0.09, 0.005]);
    setNear(u, [one]);
    expect(u.uGlowAt.value.slice(4)).toEqual(new Array((NEAR.count - 1) * 4).fill(0));
    expect(u.uGlowCol.value.slice(3)).toEqual(new Array((NEAR.count - 1) * 3).fill(0));
  });

  it.todo('the drawn form: with light() swapped for a flat magenta test light every object and the water turn magenta; needs the light view and a draw read back');
});
