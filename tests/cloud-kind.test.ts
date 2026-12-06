// SETTINGS BY KIND, UNIFORMS, ONE PROGRAM (the lead's orders of 6:24 AM and 2:54 PM MT, Dec 6). A kind's row is read
// by name into uniforms; the program's text holds none of a kind's numbers; `rainbow` sets none of the optional ones,
// so it draws by VAPOUR's own; and the plain-number model reads every number of the row (a test that passes because
// the model does not see a setting is a failing line).
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { VAPOUR, VAPOUR_FRAG, kindSet, vapourUniforms, updateVapourUniforms } from '../src/world/vapour/index';
import type { VapourKind } from '../src/world/vapour/index';
import { makeVapourModel, type ModelLight } from '../src/world/vapour/model';
import { GLASS } from '../src/world/glass/settings';
import { SEED, box, lightOfTheMoment, lobes, model } from './cloud-shared';

const OPTIONAL = ['sunGain', 'sunFloor', 'skyGain', 'skyShade', 'zenithShare', 'horizonShare', 'seaShare', 'shadeDepth', 'lightFront'] as const;
const L = lightOfTheMoment();
const scene = (kind: string) => ({ seed: SEED, lobes, lobeK: GLASS.smoothK, widthM: box.x1 - box.x0, lowM: box.y0, heightM: box.y1 - box.y0, kind });
/** The sum of the model's march over a small grid of rays through the body. */
const sumOf = (kind: string, light: ModelLight): number => {
  const m = makeVapourModel(scene(kind)); let sum = 0;
  for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) {
    const c = m.march([m.middle[0] + (i - 2.5) * 0.3 * m.half[0], m.middle[1] + (j - 1.5) * 0.3 * m.half[1], box.z1], [0, 0, -1], 24, 0.5, 0, light);
    sum += c[0] + c[1] + c[2];
  }
  return sum;
};
const withKind = <T>(row: VapourKind, work: (name: string) => T): T => {
  const name = '__test_kind'; VAPOUR.kinds[name] = row;
  try { return work(name); } finally { delete VAPOUR.kinds[name]; }
};

describe('settings by kind: uniforms, one program', () => {
  it('rainbow sets none of the optional numbers, so its whole row is VAPOUR\'s own', () => {
    const row = kindSet('rainbow');
    for (const key of OPTIONAL) { expect(VAPOUR.kinds.rainbow[key]).toBeUndefined(); expect(row[key]).toBe(VAPOUR[key]); }
    expect(row.near).toBe(0);
    expect(kindSet(undefined)).toEqual(row); expect(kindSet('no such kind')).toEqual(row);
  });

  it('the uniforms carry the kind\'s whole row, by name, at the build and at every frame', () => {
    const ctx = { seed: SEED, widthM: box.x1 - box.x0, lowM: box.y0, heightM: box.y1 - box.y0 };
    const u = vapourUniforms({ ...ctx, kind: 'rainbow' });
    const read = () => {
      const k = u.uVKind.value as THREE.Vector4, g = u.uVGain.value as THREE.Vector3, f = u.uVFill.value as THREE.Vector4, l = u.uVLit.value as THREE.Vector2;
      return { dense: k.x, darkBase: k.y, fill: k.z, bright: k.w, sunGain: g.x, sunFloor: g.y, skyGain: g.z, skyShade: u.uVShade.value, zenithShare: f.x, horizonShare: f.y, seaShare: f.z, shadeDepth: f.w, lightFront: l.x, near: l.y };
    };
    expect(read()).toEqual(kindSet('rainbow'));
    for (const name of Object.keys(VAPOUR.kinds)) { updateVapourUniforms(u, { kind: name }); expect(read()).toEqual(kindSet(name)); }
    withKind({ dense: 2, darkBase: 0.5, fill: 1.1, bright: 0.7, sunGain: 1.5, sunFloor: 0.01, skyGain: 0.3, skyShade: 0.2, zenithShare: 90, horizonShare: 3, seaShare: 0.5, shadeDepth: 1.2, lightFront: 0.3, near: 4 }, (name) => {
      updateVapourUniforms(u, { kind: name }); expect(read()).toEqual(kindSet(name));
      expect(read()).toEqual({ dense: 2, darkBase: 0.5, fill: 1.1, bright: 0.7, sunGain: 1.5, sunFloor: 0.01, skyGain: 0.3, skyShade: 0.2, zenithShare: 90, horizonShare: 3, seaShare: 0.5, shadeDepth: 1.2, lightFront: 0.3, near: 4 });
    });
    updateVapourUniforms(u, { kind: 'rainbow' }); expect(read()).toEqual(kindSet('rainbow')); // and back: nothing of the other kind is left
    (u.uVapourNoise.value as THREE.Texture).dispose(); (u.uVBlue.value as THREE.Texture).dispose();
  });

  it('the one program reads the kind\'s numbers as uniforms: its text holds the reads, and is one text for every kind', () => {
    expect(VAPOUR_FRAG).toContain('uniform vec4 uVFill; uniform vec2 uVLit;');
    expect(VAPOUR_FRAG).toContain('vec3 fill = Lt.zenith * fk.x * mix(0.6, 1.0, h) + Lt.horizon * fk.y + Lt.seaUp * fk.z * (1.0 - h);');
    expect(VAPOUR_FRAG).toContain('float tau = tau6 * sigma * fk.w +');
    expect(VAPOUR_FRAG).toContain('vec3 ld = safeNormalize(safeNormalize(lb) - lit.x * rd);');
    expect(VAPOUR_FRAG).toContain('vec3 L = Lt.sun * reach * (uVGain.x * phase + uVGain.y) + Lsky;');
    // The nearby lights are light()'s own, read behind the kind's share: no lamp of the vapour's own.
    expect(VAPOUR_FRAG).toContain('if(lit.y > 0.0){');
    expect(VAPOUR_FRAG).toMatch(/L \+= \(light\(pw, sd\)\.nearby \+ light\(pw, -sd\)\.nearby \+ light\(pw, up\)\.nearby \+ light\(pw, -up\)\.nearby\) \* lit\.y;/);
    expect(VAPOUR_FRAG).not.toMatch(/uVInner|uVAmb/);
  });

  it('the model reads every number of the row: each one changed alone changes the march', () => {
    const base = sumOf('rainbow', L);
    expect(base).toBeGreaterThan(0);
    expect(withKind({ ...VAPOUR.kinds.rainbow }, (name) => sumOf(name, L))).toBe(base); // the same row under another name: the same march
    for (const key of [...OPTIONAL, 'dense', 'darkBase', 'fill', 'bright'] as const) {
      const row = kindSet('rainbow');
      const other = withKind({ ...row, [key]: row[key] > 0 ? row[key] * 1.5 : 0.5, near: 0 }, (name) => sumOf(name, L));
      expect(Math.abs(other - base) / base, key).toBeGreaterThan(1e-5); // the sea's share moves the sum least (2 parts in 10,000): far over the arithmetic's own noise
    }
  });

  it('a nearby light lights the body only by the kind\'s share, and more the larger the share', () => {
    const m = model();
    const flash: ModelLight = { ...L, near: [{ centreM: [m.middle[0], m.middle[1], m.middle[2]], radiusM: 0.05 * (box.x1 - box.x0), colour: [0.105, 0.0875, 0.14] }] };
    const base = sumOf('rainbow', L);
    expect(sumOf('rainbow', flash)).toBe(base); // rainbow takes none: the same march with the light standing in it
    const one = withKind({ ...VAPOUR.kinds.rainbow, near: 1 }, (name) => sumOf(name, flash));
    const two = withKind({ ...VAPOUR.kinds.rainbow, near: 2 }, (name) => sumOf(name, flash));
    expect(one).toBeGreaterThan(base); expect(two - base).toBeCloseTo(2 * (one - base), 6);
    expect(withKind({ ...VAPOUR.kinds.rainbow, near: 2 }, (name) => sumOf(name, L))).toBe(base); // and no light in light(): nothing, whatever the share
  });
});
