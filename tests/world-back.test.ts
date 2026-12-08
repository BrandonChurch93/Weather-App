// The second glass cloud of Cloudy (MOTION 3.3; the row `cloudy-back-cloud`; src/world/glass/back.ts). It is the
// large cloud's own mesh drawn a second time through the glass's own dress, a body with dark slate masses inside.
// Pinned here: the mesh handed on is the cloud's own, the masses stand inside the body and are darker than a pale
// body's, the pipeline draws it as a built part in the glass's passes, and it has no shader or lamp of its own.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BACK, backDress, backMesh } from '../src/world/glass/back';
import { CAP } from '../src/world/glass/cap';

const pipeline = readFileSync('src/world/pipeline.ts', 'utf8'), source = readFileSync('src/world/glass/back.ts', 'utf8');

describe('the second cloud of Cloudy', () => {
  it('takes the cloud\'s own triangles: three points a face where no index is named, the index where one is', () => {
    const positions = [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 0], normals = positions.map(() => 0), radius = [1, 1, 1, 1, 1, 1];
    const plain = backMesh(positions, normals, radius, null);
    expect(Array.from(plain.indices)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(Array.from(plain.positions)).toEqual(positions);
    expect(Array.from(backMesh(positions, normals, radius, [2, 1, 0]).indices)).toEqual([2, 1, 0]);
  });

  it('is dressed as a solid body at the light grade with its masses inside it, in the body\'s own metres', () => {
    const H = 0.4, MIDDLE = 0.5, dress = backDress(H, MIDDLE);
    expect(dress.body).toBe('solid'); expect(dress.grade).toBe('light');
    expect(dress.milk!.lobes.length).toBe(BACK.masses.length);
    dress.milk!.lobes.forEach((lobe, i) => {
      expect(lobe[0]).toBeCloseTo(BACK.masses[i][0] * H, 12); expect(lobe[1]).toBeCloseTo(MIDDLE + BACK.masses[i][1] * H, 12); expect(lobe[3]).toBeCloseTo(BACK.masses[i][3] * H, 12);
      expect(Math.abs(BACK.masses[i][1]) + BACK.masses[i][3]).toBeLessThan(1); // a mass's middle stands inside the body's height
    });
    // a dark slate: its fill is well under a pale body's (the cap of snow's), and the sun adds little
    BACK.fill.forEach((share, i) => expect(share * BACK.bright).toBeLessThanOrEqual(CAP.fill[i] * CAP.bright * 0.25));
    expect(BACK.sun).toBeLessThan(CAP.sun);
    expect(BACK.cover).toBeGreaterThan(0.9); expect(BACK.cover).toBeLessThanOrEqual(1);
  });

  it('is drawn by the pipeline as a built part in the glass\'s passes, at the object\'s place and as wide as its box', () => {
    expect(pipeline).toContain("'cloudy-back-cloud': ['mirror', 'glass-back', 'glass'],");
    expect(pipeline).toContain("if (part === 'cloudy-back-cloud' && pass.objects.length > 0) {");
    expect(pipeline).toContain('const share = (object.box[0] * object.at.scale[0]) / W;');
    expect(pipeline).toContain('backCloud.draw({ name: pass.name, camera: c }, capModel);');
    expect(pipeline).toContain('backDress(cloudH, cloudCy)); }');
  });

  it('has no shader text, no lamp and no colour of its own (D63: it is lit by light() alone)', () => {
    for (const word of ['gl_FragColor', 'uniform ', 'THREE.', 'emissive', '0x', 'rgb']) expect(source).not.toContain(word);
  });
});
