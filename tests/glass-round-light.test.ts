// A ROUND LINE of light inside a dressed body (GlassInnerLight.round; src/world/glass/shaders.ts, GLEAM_ROUND). Asked
// for Pressure's hub (kit/spec/MOTION.md 6.3: "Rings of light travel across the ribs of the centre disc"): the glass
// held eight lights and no ring, and a ring laid of eight bands read as an octagon (the lead's look of Dec 12, 2026).
// It is compiled only for a dress whose `inner` names `round`; every other dress has the text it had.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';

type V3 = readonly [number, number, number];
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
/** The shader's own sum for one round line, line for line (GLEAM_ROUND): the sight from `ro` along the unit `rd`. */
function roundAt(ro: V3, rd: V3, at: V3, u: V3, v: V3, radius: number, amount: number): number {
  const gc = add(at, ro, -1), gn = cross(u, v);
  let gd = dot(rd, gn); gd = Math.abs(gd) > 1e-9 ? gd : 1e-9;
  const gp = add([rd[0] * (dot(gc, gn) / gd), rd[1] * (dot(gc, gn) / gd), rd[2] * (dot(gc, gn) / gd)], gc, -1);
  const ga = dot(gp, u) / Math.max(dot(u, u), 1e-12), gb = dot(gp, v) / Math.max(dot(v, v), 1e-12);
  const gl = Math.sqrt(ga * ga + gb * gb), gt = gl > 1e-6 ? [ga / gl, gb / gl] : [1, 0];
  let gq = add(add(gc, u, gt[0]), v, gt[1]);
  gq = add(gq, rd, -Math.max(dot(gq, rd), 0));
  return amount * Math.exp(-dot(gq, gq) / (radius * radius));
}

describe('a round line of light', () => {
  const dress = readFileSync('src/world/glass/dress.ts', 'utf8');
  const lit = glassFrag(1, false, 'solid', false, { small: true, body: 0, gleam: GLASS.innerMost });
  const round = glassFrag(1, false, 'solid', false, { small: true, body: 0, gleam: GLASS.innerMost, gleamRound: true });

  it('is in the text only of a dress that names it, and leaves every other line as it was', () => {
    expect(lit).not.toContain('uGleam[i].w < 0.0');
    expect(lit).not.toContain('continue;');
    const from = round.indexOf('    if(uGleam[i].w < 0.0){'), to = round.indexOf('      continue;\n    }\n', from);
    expect(from).toBeGreaterThan(round.indexOf('if(i >= uGleamCount) break;')); expect(to).toBeGreaterThan(from);
    expect(round.slice(0, from) + round.slice(to + '      continue;\n    }\n'.length)).toBe(lit);
    expect(glassFrag(1, false, 'solid', false, { small: true, body: 0, gleamRound: true })).not.toContain('uGleam'); // only with lights
  });

  it('writes no colour and reads no light: a bell about the round, added to the same sum', () => {
    const own = round.slice(round.indexOf('    if(uGleam[i].w < 0.0){'), round.indexOf('      continue;\n    }\n'));
    for (const word of ['vec3(', 'sunNow', 'L.', 'texture2D', 'pow(', 'normalize(', 'atan(', 'acos(', 'asin(']) expect(own).not.toContain(word);
    expect(own).toContain('sum += uGleamAlong[i].w * exp(-dot(gq, gq) / (uGleam[i].w * uGleam[i].w));');
    expect(own).toContain('vec2 gt = gl > 1e-6 ? vec2(ga, gb) / gl : vec2(1.0, 0.0);'); // at the very middle no point of light stands
  });

  it('is whole all round a circle and 1/e of it one soft radius inside or outside, at every angle', () => {
    const R = 0.05, soft = 0.004, rd: V3 = [0, 0, -1];
    for (let k = 0; k < 64; k += 1) {
      const a = (2 * Math.PI * (k + 0.37)) / 64, c = Math.cos(a), s = Math.sin(a);
      const at = (r: number): number => roundAt([r * c, r * s, 1], rd, [0, 0, 0], [R, 0, 0], [0, R, 0], soft, 1);
      expect(at(R)).toBeCloseTo(1, 9);
      expect(at(R + soft)).toBeCloseTo(1 / Math.E, 9);
      expect(at(R - soft)).toBeCloseTo(1 / Math.E, 9);
      expect(at(0)).toBeLessThan(1e-9); // dark in the middle: a line, not a disc
    }
  });

  it('stands where it is put: moved, turned to the sight and squeezed to an ellipse it is whole on its own line', () => {
    const at: V3 = [0.3, -0.2, 0.1], u: V3 = [0.03, 0, 0.01], v: V3 = [0, 0.05, 0]; // at right angles, not of one length
    const tilt = Math.hypot(0.2, 1), rd: V3 = [0.2 / tilt, 0, -1 / tilt];
    for (let k = 0; k < 32; k += 1) {
      const a = (2 * Math.PI * k) / 32, on = add(add(at, u, Math.cos(a)), v, Math.sin(a));
      expect(roundAt(add(on, rd, -0.7), rd, at, u, v, 0.003, 0.5)).toBeCloseTo(0.5, 9);
    }
    expect(roundAt(add(at, rd, -0.7), rd, at, u, v, 0.003, 0.5)).toBeLessThan(1e-9);
  });

  it('takes two places of the dress\'s list, the second adding nothing, and is refused by a dress that names none', () => {
    expect(dress).toContain('gleamAt[i].set(spot.x, spot.y, spot.z, -light.radiusM * scale);'); // the mark: a radius under 0
    expect(dress).toContain('gleamAt[i + 1].set(spot.x, spot.y, spot.z, 0); gleamAlong[i + 1].set(0, 0, 0, 0);');
    expect(dress).toContain('const places = list.reduce((sum, light) => sum + (light.round ? 2 : 1), 0);');
    expect(dress).toContain('if (places > GLASS.innerMost) throw new Error(');
    expect(dress).toContain("if (!opts.inner.round && list.some((light) => light.round)) throw new Error('GlassDress.inner: a round line, and the dress named no `inner.round`');");
    expect(dress).toContain('...(opts.inner?.round ? { gleamRound: true } : {}),');
    expect(dress).toContain('gleamCount.value = i;');
  });
});
