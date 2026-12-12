// The gauge marks on Humidity's drop (kit/spec/MOTION.md 6.2; the picture Desktop 05 Humidity): strokes etched on the
// glass at the left, one each 2.5% of the marked height the stage reads the humidity on, a long one each 10%. They are
// the glass's own text (src/world/glass/shaders.ts, SMALL_MARKS), compiled only for a dress that names `marks`, and they
// write no colour of their own: a stroke takes a share of the body's colour and shows the dome's light of light().
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DROP } from '../src/world/glass/drop';
import { glassFrag } from '../src/world/glass/shaders';
import { LAB_DROP_WATER } from '../src/scenes/instruments.settings';

const read = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

describe('the gauge marks on the drop', () => {
  it('stand on the marked height: from 10% to 100% of it, one each 2.5%, a long one each 10%', () => {
    const M = DROP.marks, span = LAB_DROP_WATER.fullShare - LAB_DROP_WATER.floorShare;
    expect(M.from).toBeCloseTo(LAB_DROP_WATER.floorShare + 0.1 * span, 4);
    expect(M.to).toBeCloseTo(LAB_DROP_WATER.fullShare, 4);
    expect(((M.to - M.from) / M.gaps) / span).toBeCloseTo(0.025, 4);
    expect(M.gaps % M.every).toBe(0); // the lowest and the highest stroke are long ones
    expect((M.every * (M.to - M.from)) / M.gaps / span).toBeCloseTo(0.1, 4);
  });

  it('stand on the left of the face turned to the eye, a long stroke longer than a short one', () => {
    const M = DROP.marks;
    expect(M.startDeg).toBeLessThan(0);
    expect(M.startDeg).toBeGreaterThan(-90);
    expect(M.shortDeg).toBeGreaterThan(0);
    expect(M.longDeg).toBeGreaterThan(M.shortDeg);
    expect(M.startDeg + M.longDeg).toBeLessThan(0); // no stroke crosses the middle
    expect(DROP.dress.marks).toEqual(DROP.marks);
  });

  it('are in the glass\'s text only for a dress that names them, and take no colour of their own', () => {
    const plain = glassFrag(0, false, 'solid', true, { small: true }), marked = glassFrag(0, false, 'solid', true, { small: true, marks: true });
    expect(plain).not.toContain('uMark');
    expect(plain).not.toContain('mkOn');
    expect(marked).toContain('uniform vec4 uMarks; uniform vec4 uMarkAt; uniform vec4 uMarkLook;');
    expect(marked).toContain('if(uMarks.z > 0.0){');
    expect(marked).toContain('col = mix(col, mkPale, mkOn);');
    const own = marked.slice(marked.indexOf('if(uMarks.z > 0.0){'), marked.indexOf('mkPale = skyLight('));
    expect(own).not.toMatch(/vec3\(\s*[0-9.]+\s*,\s*[0-9.]+\s*,\s*[0-9.]+\s*\)/);
    expect(marked).toContain('mkPale = skyLight(vec3(0.0, 1.0, 0.0), V) * uMarkLook.z;'); // the light of the dome alone: dark when that is
  });

  it('are placed by the dress on the mesh\'s own height, from its lowest point', () => {
    const dress = read('src/world/glass/dress.ts');
    expect(dress).toContain('own.uMarks = { value: new THREE.Vector4(low + m.from * (high - low), low + m.to * (high - low), m.gaps, m.every) };');
  });
});
