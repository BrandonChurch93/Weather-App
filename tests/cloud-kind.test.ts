// SETTINGS BY KIND, UNIFORMS, ONE PROGRAM (the lead's orders of 6:24 AM and 2:54 PM MT, Dec 6). A kind's row is read
// by name into uniforms; the program's text holds none of a kind's numbers; `rainbow` sets none of the optional ones,
// so it draws by VAPOUR's own; and the plain-number model reads every number of the row (a test that passes because
// the model does not see a setting is a failing line).
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readFileSync } from 'node:fs';
import { VAPOUR, VAPOUR_FRAG, LAMP_RGB, kindSet, vapourUniforms, updateVapourUniforms, setVapourProgram } from '../src/world/vapour/index';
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
    expect(VAPOUR.kinds.rainbow.slope).toBeUndefined(); expect(row.slope).toBe(VAPOUR.slopeShade); // the slope's strength: VAPOUR's own, as every kind that names none
    expect(kindSet(undefined)).toEqual(row); expect(kindSet('no such kind')).toEqual(row);
  });

  it('the uniforms carry the kind\'s whole row, by name, at the build and at every frame', () => {
    const ctx = { seed: SEED, widthM: box.x1 - box.x0, lowM: box.y0, heightM: box.y1 - box.y0 };
    const u = vapourUniforms({ ...ctx, kind: 'rainbow' });
    const read = () => {
      const k = u.uVKind.value as THREE.Vector4, g = u.uVGain.value as THREE.Vector3, f = u.uVFill.value as THREE.Vector4, l = u.uVLit.value as THREE.Vector3;
      return { dense: k.x, darkBase: k.y, fill: k.z, bright: k.w, sunGain: g.x, sunFloor: g.y, skyGain: g.z, skyShade: u.uVShade.value, zenithShare: f.x, horizonShare: f.y, seaShare: f.z, shadeDepth: f.w, lightFront: l.x, near: l.y, slope: l.z, haze: u.uVHaze.value, milk: u.uVMilk.value, air: u.uVAir.value, grain: u.uVGrain.value, clear: u.uVClear.value, lamp: (u.uVLampCol.value as THREE.Vector4).w }; // the lamp's share: its colour is the family's sun's times the share
    };
    expect(read()).toEqual(kindSet('rainbow'));
    for (const name of Object.keys(VAPOUR.kinds)) { updateVapourUniforms(u, { kind: name }); expect(read()).toEqual(kindSet(name)); }
    withKind({ dense: 2, darkBase: 0.5, fill: 1.1, bright: 0.7, sunGain: 1.5, sunFloor: 0.01, skyGain: 0.3, skyShade: 0.2, zenithShare: 90, horizonShare: 3, seaShare: 0.5, shadeDepth: 1.2, lightFront: 0.3, near: 4, slope: 3, haze: 0.5, milk: 0.25, air: 0.3, grain: 0.2, clear: 0.6, lamp: 0.5 }, (name) => {
      updateVapourUniforms(u, { kind: name }); expect(read()).toEqual(kindSet(name));
      expect(read()).toEqual({ dense: 2, darkBase: 0.5, fill: 1.1, bright: 0.7, sunGain: 1.5, sunFloor: 0.01, skyGain: 0.3, skyShade: 0.2, zenithShare: 90, horizonShare: 3, seaShare: 0.5, shadeDepth: 1.2, lightFront: 0.3, near: 4, slope: 3, haze: 0.5, milk: 0.25, air: 0.3, grain: 0.2, clear: 0.6, lamp: 0.5 });
    });
    updateVapourUniforms(u, { kind: 'rainbow' }); expect(read()).toEqual(kindSet('rainbow')); // and back: nothing of the other kind is left
    // BETWEEN TWO KINDS (Dec 11, 2026): the air's words of a move. Each number stands between the two rows by the share: the old kind's row to the
    // bit at 0, the new one's at 1, no step where the air's kind changes hands at the half; the same two kinds are no move, and none handed is the kind alone.
    const from = kindSet('cloudy'), to = kindSet('thunderstorm'), keys = Object.keys(from) as (keyof typeof from)[];
    updateVapourUniforms(u, { kind: 'cloudy', between: { from: 'cloudy', to: 'thunderstorm', share: 0 } }); expect(read()).toEqual(from);
    updateVapourUniforms(u, { kind: 'thunderstorm', between: { from: 'cloudy', to: 'thunderstorm', share: 1 } });
    for (const key of keys) expect(read()[key], key).toBeCloseTo(to[key], 5);
    const before = (() => { updateVapourUniforms(u, { kind: 'cloudy', between: { from: 'cloudy', to: 'thunderstorm', share: 0.4999 } }); return read(); })();
    const after = (() => { updateVapourUniforms(u, { kind: 'thunderstorm', between: { from: 'cloudy', to: 'thunderstorm', share: 0.5 } }); return read(); })();
    for (const key of keys) {
      expect(after[key], key).toBeCloseTo(from[key] + (to[key] - from[key]) * 0.5, 5);
      expect(Math.abs(after[key] - before[key]), key).toBeLessThanOrEqual(Math.abs(to[key] - from[key]) * 0.001); // the air's kind changed hands between the two: no number stepped
    }
    updateVapourUniforms(u, { kind: 'fog', between: { from: 'fog', to: 'fog', share: 0.5 } }); expect(read()).toEqual(kindSet('fog'));
    updateVapourUniforms(u, { kind: 'fog', between: { from: null, to: null } }); expect(read()).toEqual(kindSet('fog'));
    updateVapourUniforms(u, { kind: 'rainbow', between: null }); expect(read()).toEqual(kindSet('rainbow'));
    (u.uVapourNoise.value as THREE.Texture).dispose(); (u.uVBlue.value as THREE.Texture).dispose();
  });

  it('the slope by kind: snow and ice take none, blizzard half, thunderstorm and the tower none, every other kind VAPOUR\'s own (the lead\'s rulings of 2:14 and 3:09 PM MT, Dec 8, 2026)', () => {
    const own = ['snow', 'ice', 'blizzard', 'thunderstorm', 'storm-tower'];
    expect(kindSet('snow').slope).toBe(0); expect(kindSet('ice').slope).toBe(0); expect(kindSet('blizzard').slope).toBe(4);
    expect(kindSet('thunderstorm').slope).toBe(0); expect(kindSet('storm-tower').slope).toBe(0);
    for (const name of Object.keys(VAPOUR.kinds)) if (!own.includes(name)) { expect(VAPOUR.kinds[name].slope).toBeUndefined(); expect(kindSet(name).slope).toBe(8); }
    // Snow, ice and blizzard had no row and drew by rainbow's: each is rainbow's row but for the slope, and for the right lobes' haze, of which rainbow keeps a share and the thunderstorm takes three (Dec 12, 2026).
    expect(kindSet('rainbow').haze).toBe(0.27); expect(kindSet('thunderstorm').haze).toBe(3); // the storm's mass reaches the right wall
    // Restated Dec 12, 2026 (the rain's bodies stand dark; old: every kind but rainbow and thunderstorm named no haze): rain takes five and heavy rain eight, so their masses fill the glass.
    expect(kindSet('rain').haze).toBe(5); expect(kindSet('heavy_rain').haze).toBe(8);
    // Restated Dec 12, 2026, 1:02 PM MT (order 278, full soft bodies; old: only rainbow, thunderstorm, rain and heavy rain named a haze, and snow, ice and blizzard were rainbow's row but for slope and haze): cloudy, snow, ice and blizzard take three, and each of the four is a dense even body with the rays' grain.
    const full = ['cloudy', 'snow', 'ice', 'blizzard'];
    // Restated Dec 12, 2026, 1:24 PM MT (order 278: Fog's body full and even, Partly Cloudy and Showers with rows of their own; old: fog named no haze, the two had no row).
    expect(kindSet('fog').haze).toBe(3); expect(kindSet('partly_cloudy').haze).toBe(0.6); expect(kindSet('showers').haze).toBe(0.6); expect(kindSet('partly_cloudy_night').haze).toBe(2); // restated 1:38 PM MT, Dec 12, 2026 (old: 2 and 2, the night's kind none)
    for (const name of Object.keys(VAPOUR.kinds)) if (!['rainbow', 'thunderstorm', 'rain', 'heavy_rain', 'fog', 'partly_cloudy', 'showers', 'partly_cloudy_night', ...full].includes(name)) { expect(VAPOUR.kinds[name].haze).toBeUndefined(); expect(kindSet(name).haze).toBe(1); }
    for (const name of full) { const k = kindSet(name); expect(k.haze).toBe(3); expect(k.dense).toBeGreaterThanOrEqual(2.5); expect(k.milk).toBe(0.8); expect(k.grain).toBe(0.4); }
    // THE SUN READS THROUGH (1:50 PM MT, Dec 12, 2026; the lead's order of 1:40 PM): the two kinds whose cloud stands before the sun thin their bodies away toward its lobe; no other kind does, so every other body is as it was.
    for (const name of Object.keys(VAPOUR.kinds)) expect(kindSet(name).clear, name).toBe(name === 'partly_cloudy' || name === 'showers' ? 0.95 : 0);
    expect(VAPOUR.clearWay[0]).toBeLessThan(VAPOUR.clearWay[1]); expect(kindSet('partly_cloudy').sunGain).toBe(VAPOUR.sunGain); expect(kindSet('showers').sunGain).toBe(VAPOUR.sunGain); // the sun's gain is not raised
    for (const name of Object.keys(VAPOUR.kinds)) { const g = kindSet(name).grain; expect(g).toBeGreaterThanOrEqual(0); expect(g).toBeLessThanOrEqual(1); } // a share of one step
    // The model sees the number: rainbow's body with the whole haze and no slope's shade is not rainbow's; snow's, ice's and blizzard's are their own (restated Dec 12, 2026, 1:02 PM MT; old: snow's and ice's were that body to the bit).
    const w = VAPOUR as { slopeShade: number }; const kept = VAPOUR.slopeShade;
    const rainbow = sumOf('rainbow', L), blizzard = sumOf('blizzard', L);
    w.slopeShade = 0; let none: number; try { none = withKind({ ...VAPOUR.kinds.rainbow, haze: 1 }, (whole) => sumOf(whole, L)); } finally { w.slopeShade = kept; }
    expect(sumOf('snow', L)).not.toBe(none); expect(sumOf('ice', L)).not.toBe(none);
    expect(rainbow).not.toBe(none); expect(blizzard).not.toBe(none); expect(blizzard).not.toBe(rainbow);
  });

  it('the one program reads the kind\'s numbers as uniforms: its text holds the reads, and is one text for every kind', () => {
    expect(VAPOUR_FRAG).toContain('uniform vec4 uVFill; uniform vec3 uVLit; uniform float uVHaze, uVMilk, uVAir;'); // the third: the slope's strength by kind (the lead's ruling of 3:09 PM MT, Dec 8, 2026)
    expect(VAPOUR_FRAG).toContain('vec3 fill = Lt.zenith * fk.x * mix(0.6, 1.0, h) + Lt.horizon * fk.y + Lt.seaUp * fk.z * (1.0 - h);');
    expect(VAPOUR_FRAG).toContain('float tau = max(tau6 * sigma * fk.w +'); // never under 0: the slope toward the light may take shade away (cloud-lit)
    expect(VAPOUR_FRAG).toContain('vec3 ld = safeNormalize(safeNormalize(lb) - lit.x * rd);');
    expect(VAPOUR_FRAG).toContain('vec3 L = Lt.sun * reach * (uVGain.x * phase + uVGain.y) + Lsky;');
    expect(VAPOUR_FRAG).not.toMatch(/uVInner|uVAmb/);
  });

  // THE FLASH'S BLOCK IS COMPILED ONLY FOR A FRAME WHOSE `near` IS OVER 0 (the lead's rulings of 3:29 and 3:46 PM MT,
  // Dec 6): this renderer pays for a branch on a uniform whether it is taken or not, so the read stands behind a define.
  const START = '#ifdef VAPOUR_NEAR\n';
  const blockOf = (text: string) => { const a = text.indexOf(START), b = text.indexOf('#endif', a); return { a, b, block: text.slice(a + START.length, b), rest: text.slice(0, a) + text.slice(b + 6) }; };
  it('the text built for near 0 holds none of the flash\'s reads: they stand once, inside the define', () => {
    const { a, b, block, rest } = blockOf(VAPOUR_FRAG);
    expect(a).toBeGreaterThan(0); expect(b).toBeGreaterThan(a);
    expect(VAPOUR_FRAG.match(/^.*#.*VAPOUR_NEAR.*$/gm)).toEqual(['#ifdef VAPOUR_NEAR']); // one block, and no other line of the compiler's that names the define
    expect(block).not.toMatch(/#if|#else/); // no nesting: the block ends at its own #endif
    // What the compiler keeps without the define: no read of light()'s nearby lights, of the share, of the side step.
    expect(rest).not.toMatch(/= lightNearWay\(|light\([^;]*\)\.nearby|lit\.y|\bLn\b|\bnA\b|\bnB\b|\bgw\b|\btn\b/); // (the light's own text holds the function; the vapour's march calls it nowhere else)
    // And with it, the read is the scene's own lights in ONE loop: no lamp of the vapour's own, no read of light() beside it.
    expect(block).toContain('vec3 Ln = lightNearWay(ro + rd * t, gw, far);');
    expect(block.split('lightNearWay(').length - 1).toBe(1);
    expect(block).not.toMatch(/light\(|lightNear\(|lightNearRound\(|uGlow/);
    expect(block).toMatch(/L \+= Ln \* \(lit\.y \* exp\(-tn \* sigma \* [0-9.]+\) \* \(1\.0 \+ [0-9.]+ \* exp\(-fh \* fh\) \+ [0-9.]+ \* exp\(-fw \* fw\)\)\);/);
    expect(VAPOUR_FRAG.indexOf('vec3 lightNearWay(vec3 p, out vec3 way, out float far){')).toBeGreaterThan(-1);
    expect(VAPOUR_FRAG.indexOf('vec3 lightNearWay(vec3 p, out vec3 way, out float far){')).toBeLessThan(a); // defined before the march reads it
    expect(block).not.toMatch(/uniform /); // it brings no uniform of its own
  });

  it('the define flips only where near crosses 0, and touches nothing else of a material', () => {
    const mats = [new THREE.ShaderMaterial({ defines: { OTHER: 2 } }), new THREE.ShaderMaterial(), null, undefined];
    const live = mats.filter((m): m is THREE.ShaderMaterial => !!m);
    const state = () => live.map((m) => ({ version: m.version, defines: { ...m.defines } }));
    const rest = (m: THREE.ShaderMaterial) => JSON.stringify({ ...m.toJSON(), defines: undefined, version: undefined, uuid: undefined });
    const before = live.map(rest);
    const plain = state();
    for (const kind of [undefined, 'rainbow', 'no such kind', ...Object.keys(VAPOUR.kinds).filter((k) => kindSet(k).near === 0 && kindSet(k).lamp === 0)]) { setVapourProgram(mats, { kind }); expect(state(), String(kind)).toEqual(plain); } // restated 2:26 PM MT, Dec 12, 2026 (old: near === 0 alone): a kind with a share of the vapour's own lamp carries its own define
    withKind({ ...VAPOUR.kinds.rainbow, near: 3 }, (name) => {
      setVapourProgram(mats, { kind: name });
      const on = state();
      expect(on.map((s) => s.version)).toEqual(plain.map((s) => s.version + 1)); // one mark for a new program each
      expect(on[0].defines).toEqual({ OTHER: 2, VAPOUR_NEAR: 1 }); expect(on[1].defines).toEqual({ VAPOUR_NEAR: 1 });
      for (let n = 0; n < 5; n++) setVapourProgram(mats, { kind: name }); // a held kind: nothing flips
      expect(state()).toEqual(on);
      VAPOUR.kinds.__other = { ...VAPOUR.kinds.rainbow, near: 9 }; try { setVapourProgram(mats, { kind: '__other' }); } finally { delete VAPOUR.kinds.__other; }
      expect(state()).toEqual(on); // another kind with a share: the same program
      setVapourProgram(mats, { kind: 'rainbow', kinds: ['rainbow', name] }); // a frame of two kinds, one over 0: the block stays in
      expect(state()).toEqual(on);
      setVapourProgram(mats, { kind: 'rainbow' });
      const off = state();
      expect(off.map((s) => s.version)).toEqual(plain.map((s) => s.version + 2));
      expect(off.map((s) => s.defines)).toEqual(plain.map((s) => s.defines)); // back as it stood
    });
    expect(live.map(rest)).toEqual(before); // nothing of a material but the define and the mark
    // Thunderstorm is the kind that takes the flash today.
    expect(kindSet('thunderstorm').near).toBeGreaterThan(0);
    live.forEach((m) => m.dispose());
  });

  // THE VAPOUR'S OWN LAMP (the lead's ruling of 2:08 PM MT, Dec 12, 2026; written 2:27 PM MT): the glass sun behind Partly Cloudy's and Showers' cloud, built inside the vapour's
  // own files. One block of its own under its own define, so the flash's block and every kind without a share are as they were.
  it('the lamp stands in one block under its own define, held only by the two kinds whose cloud stands before the sun', () => {
    for (const name of Object.keys(VAPOUR.kinds)) expect(kindSet(name).lamp > 0, name).toBe(name === 'partly_cloudy' || name === 'showers');
    expect(VAPOUR_FRAG.match(/^.*#.*VAPOUR_LAMP.*$/gm)).toEqual(['#ifdef VAPOUR_LAMP']);
    const a = VAPOUR_FRAG.indexOf('#ifdef VAPOUR_LAMP\n'), b = VAPOUR_FRAG.indexOf('#endif', a), block = VAPOUR_FRAG.slice(a, b), rest = VAPOUR_FRAG.slice(0, a) + VAPOUR_FRAG.slice(b);
    expect(block).toContain('L = mix(L, uVLampCol.rgb * (1.0 + '); expect(block).toContain('min((uVLamp.w > 0.0 ? uVLampCol.a : 0.0) * exp(-dl * dl'); /* restated 3:37 PM MT, Dec 12, 2026 (old: 'min(uVLampCol.a * exp(-dl * dl'): no ball in the frame, no lamp */ expect(block).not.toMatch(/texture\(|vapourDensityL\(/); // the fibres by the density read above: no read of its own but the shade's coarse steps expect(block).not.toMatch(/#if[^d]|#else|uniform |lightNear|light\(/); // no read of light(), no uniform declared inside
    expect(rest.split('uVLampCol').length - 1).toBe(1); expect(rest.split('uVLamp.').length - 1).toBe(0); // outside the block: the one declaring line, and no read
    expect(LAMP_RGB[0]).toBeGreaterThan(LAMP_RGB[1]); expect(LAMP_RGB[1]).toBeGreaterThan(LAMP_RGB[2]); // warm: the family's sun through its amber
    const mats = [new THREE.ShaderMaterial(), new THREE.ShaderMaterial({ defines: { OTHER: 2 } })];
    setVapourProgram(mats, { kind: 'cloudy' }); expect(mats.map((m) => m.defines)).toEqual([{}, { OTHER: 2 }]);
    setVapourProgram(mats, { kind: 'partly_cloudy' }); expect(mats.map((m) => m.defines)).toEqual([{ VAPOUR_LAMP: 1 }, { OTHER: 2, VAPOUR_LAMP: 1 }]);
    const held = mats.map((m) => m.version); setVapourProgram(mats, { kind: 'showers' }); expect(mats.map((m) => m.version)).toEqual(held); // the other sun kind: the same program
    setVapourProgram(mats, { kind: 'cloudy', kinds: ['partly_cloudy', 'cloudy'] }); expect(mats.map((m) => m.version)).toEqual(held); // through a move: the block stays in
    setVapourProgram(mats, { kind: 'cloudy' }); expect(mats.map((m) => m.defines)).toEqual([{}, { OTHER: 2 }]);
    mats.forEach((m) => m.dispose());
  });

  // ITS PLACE (the lead's order of 3:13 PM MT, Dec 12, 2026, (1); written 3:37 PM MT): the frame's own sun ball, read from WORLD's vapourFrame.sunBall and not a number of the vapour's.
  it('the lamp stands where the frame stands the sun ball, and gives nothing in a frame without one', () => {
    const u = vapourUniforms({ seed: SEED, widthM: box.x1 - box.x0, lowM: box.y0, heightM: box.y1 - box.y0, kind: 'partly_cloudy' }); const at = () => (u.uVLamp.value as THREE.Vector4).toArray();
    expect(at()[3]).toBeLessThan(0); // before any frame: no ball
    updateVapourUniforms(u, { kind: 'partly_cloudy', sunBall: { centreM: [0.0731, 0.4879, -0.1638], radiusM: 0.1003 } });
    expect(at()).toEqual([0.0731, 0.4879, -0.1638, 0.1003]);
    updateVapourUniforms(u, { kind: 'partly_cloudy', sunBall: { centreM: [0.0731, 0.4845, -0.1638], radiusM: 0.1003 } }); expect(at()[1]).toBe(0.4845); // it goes with the hover
    updateVapourUniforms(u, { kind: 'rain', sunBall: null }); expect(at()[3]).toBeLessThan(0);
    updateVapourUniforms(u, { kind: 'rain' }); expect(at()[3]).toBeLessThan(0);
    expect((VAPOUR.lamp as Record<string, unknown>).at).toBeUndefined(); // no place of the vapour's own stands
    expect(VAPOUR_FRAG).toContain('vec3 cl = (uInvModel * vec4(uVLamp.xyz, 1.0)).xyz, el = (uInvModel * vec4(cameraPosition, 1.0)).xyz;');
  });

  it('the seam is two set lines in the pipeline: the door\'s with the kind, the frame\'s beside the uniforms\' own', () => {
    const text = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
    expect(text.split('setVapourProgram(').length - 1).toBe(2);
    expect(text).toContain('  function warm(kind?: string): boolean {\n    setVapourProgram([glassMat, halfMarchMat, halfKeyMat, glassMirrorMat, vapMat], { kind });\n');
    expect(text).toContain('    updateVapourUniforms(vapOwn, vapourFrame);\n    setVapourProgram([glassMat, halfMarchMat, halfKeyMat, glassMirrorMat, vapMat], vapourFrame);\n');
    // The frame's line hands the move's two kinds and its share (the air's own words), so the row glides and the program holds both kinds' needs through the move.
    expect(text).toContain('kinds: [airBetween.kindFrom ?? undefined, airBetween.kindTo ?? undefined], between: { from: airBetween.kindFrom, to: airBetween.kindTo, share: airBetween.kindShare }');
    expect(text.split('VAPOUR_NEAR').length - 1).toBe(0); // the pipeline names no define of the vapour's
  });

  it("tornado's cloud has a row of its own (the lead's word of 8:31 PM MT, Dec 7): the model's march is darker by it than by thunderstorm's and than by rainbow's, which a kind with no row takes; no share of the small lights, so no second program", () => {
    expect(VAPOUR.kinds.tornado).toBeDefined();
    expect(kindSet('tornado').near).toBe(0);
    expect(kindSet('no such kind')).toEqual(kindSet('rainbow'));
    const tornado = sumOf('tornado', L), storm = sumOf('thunderstorm', L), pale = sumOf('rainbow', L);
    expect(tornado).toBeGreaterThan(0);
    expect(tornado).toBeLessThan(storm * 0.6);
    expect(tornado).toBeLessThan(pale * 0.6);
  });

  it("fog's cloud has a row of its own (the lead's ruling of 3:08 AM MT, Dec 9, 2026): heavy rain's body with its light at 0.05, so the model's march is far darker by it than by heavy rain's and than by rainbow's, which it took with no row; no share of the small lights, so no second program", () => {
    // Restated Dec 12, 2026 (old: toEqual({ ...VAPOUR.kinds.heavy_rain, bright: 0.05, air: 0.45 }), and fog under a fifth of heavy rain's march): fog keeps heavy rain's body AS IT WAS on Dec 9; heavy rain's own row is denser and as dark since.
    // Restated Dec 12, 2026, 1:26 PM MT (order 278, a full even body; old: toEqual({ dense: 2.2, darkBase: 0.6, fill: 1.2, bright: 0.05, air: 0.45 })): denser, the right lobes' haze, even, with the rays' grain; its light and its air as they were.
    expect(VAPOUR.kinds.fog).toEqual({ dense: 3.5, darkBase: 0.6, fill: 1.2, bright: 0.05, air: 0.45, haze: 3, milk: 0.85, grain: 0.4 });
    expect(kindSet('fog').near).toBe(0);
    const fog = sumOf('fog', L), heavy = sumOf('heavy_rain', L), pale = sumOf('rainbow', L);
    expect(fog).toBeGreaterThan(0);
    expect(heavy).toBeGreaterThan(0);
    expect(fog).toBeLessThan(pale * 0.2);
  });

  // THE RAIN'S BODIES STAND DARK (order 278, Dec 12, 2026; pictures Rain and Heavy Rain).
  it("the rain's bodies stand dark and whole: heavy rain's march is darker than rain's, rain's darker than cloudy's and rainbow's, each denser than cloudy's and with more of the right lobes' haze; neither takes a share of the small lights", () => {
    const k = VAPOUR.kinds, heavy = sumOf('heavy_rain', L), rain = sumOf('rain', L), cloudy = sumOf('cloudy', L), pale = sumOf('rainbow', L);
    expect(heavy).toBeGreaterThan(0);
    expect(heavy).toBeLessThan(rain); expect(rain).toBeLessThan(cloudy); expect(rain).toBeLessThan(pale * 0.5);
    expect(k.heavy_rain.bright).toBeLessThan(k.rain.bright); expect(k.rain.bright).toBeLessThan(k.cloudy.bright);
    expect(k.heavy_rain.dense).toBeGreaterThan(k.rain.dense); expect(k.rain.dense).toBeGreaterThan(k.cloudy.dense);
    expect(kindSet('heavy_rain').haze).toBeGreaterThan(kindSet('rain').haze); expect(kindSet('rain').haze).toBeGreaterThan(1);
    expect(kindSet('rain').near).toBe(0); expect(kindSet('heavy_rain').near).toBe(0); // no second program
    expect(k.heavy_rain.sunGain).toBeUndefined(); expect(k.rain.sunGain).toBeUndefined(); // the sun's gain is not raised
  });

  // THE BANK'S EDGE (order 278, Dec 12, 2026; KINDS' find on the close view of Fog).
  it("the fog's bank is thin enough that its edge fades and dark by its light: denser than no free haze, under the density at which a line stood under it, and with less light than the fog's own cloud", () => {
    const bank = VAPOUR.kinds['fog-bank']!;
    expect(bank.dense).toBeLessThan(2.5); expect(bank.dense).toBeGreaterThan(VAPOUR.kinds['hot-haze']!.dense); // 2.5 and over drew a line under the bank (settings.ts, THE LINE UNDER THE BANK)
    expect(bank.bright).toBeLessThan(VAPOUR.kinds.fog!.bright); expect(bank.bright).toBeGreaterThan(0);
    expect(bank.air).toBe(1.4); expect(bank.sunGain).toBeUndefined(); // by night as it was; the sun's gain is not raised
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
    // The body shades the light on its way: with the shade counted twice the same light gives less, and with none, more.
    const shade = VAPOUR.nearShade; const w = VAPOUR as { nearShade: number };
    try { w.nearShade = shade * 2; expect(withKind({ ...VAPOUR.kinds.rainbow, near: 1 }, (name) => sumOf(name, flash))).toBeLessThan(one);
      w.nearShade = 0; expect(withKind({ ...VAPOUR.kinds.rainbow, near: 1 }, (name) => sumOf(name, flash))).toBeGreaterThan(one); } finally { w.nearShade = shade; }
    expect(withKind({ ...VAPOUR.kinds.rainbow, near: 2 }, (name) => sumOf(name, L))).toBe(base); // and no light in light(): nothing, whatever the share
    // The heart and the halo (two bells round the light's own place) are seen by the model: each changed alone changes the march.
    const h = VAPOUR as unknown as { nearHeart: [number, number]; nearHalo: [number, number] }; const heart = VAPOUR.nearHeart, halo = VAPOUR.nearHalo;
    try { h.nearHeart = [heart[0] * 2, heart[1]]; expect(withKind({ ...VAPOUR.kinds.rainbow, near: 1 }, (name) => sumOf(name, flash))).toBeGreaterThan(one);
      h.nearHeart = [heart[0], heart[1]]; h.nearHalo = [halo[0] * 2, halo[1]]; expect(withKind({ ...VAPOUR.kinds.rainbow, near: 1 }, (name) => sumOf(name, flash))).toBeGreaterThan(one);
      h.nearHalo = [halo[0], halo[1] * 0.5]; expect(withKind({ ...VAPOUR.kinds.rainbow, near: 1 }, (name) => sumOf(name, flash))).toBeLessThan(one);
      // The halo's width as ruled at 3:08 AM MT, Dec 9, 2026 (fault 298): a quarter of the refit's 0.45, and the model's march is dimmer by it than at 0.45.
      expect(halo).toEqual([28, 0.1125]);
      h.nearHalo = [halo[0], 0.45]; expect(withKind({ ...VAPOUR.kinds.rainbow, near: 1 }, (name) => sumOf(name, flash))).toBeGreaterThan(one);
    } finally { h.nearHeart = heart as [number, number]; h.nearHalo = halo as [number, number]; }
  });
});
