import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CLOUD_LOBES, GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';

// Fault 76 of the First look (kit/FAULTS.md: stray marks, a pale vertical streak and a grey spike). Their causes by
// runs of Dec 5, 2026 (the glass alone, vapour off, one term left out a build):
// - the pale slanted cone with a sharp tip in the body's middle, and a dark upright notch under the same point: the
//   hollow's sky light and the face's light read the face's direction across the view ray, which has no direction
//   where a face is seen head-on;
// - the pale upright bar in the dome: the inner rim's line of the dome at its right foot, which lies inside the
//   shoulder, its neighbour in the back row.
// And the lit rim's tint, asked by the small icons' builder for the hour ring's tube.

describe('no stray mark stands in the clear body', () => {
  const large = glassFrag(0, true, 'shell', true, { vapour: 'lift', arrival: true });

  it('inside the second line the face\'s direction across the view ray carries its own length: nothing at the head-on point, whole at the outline', () => {
    expect(large).toContain('vec3 Nh = Ns * mix(1.0, length(N - V * dot(N, V)), smoothstep(uLineSecond.x, uLineSecond.x + uLineSecond.y, place));');
    expect(large).toContain('float dn = max(-Nh.y, 0.0);');
    expect(large).toContain('look = wallLook(V, Nh, place);');
    expect(large).not.toContain('look = wallLook(V, Ns, place);');
    expect(large).not.toContain('float dn = max(-Ns.y, 0.0);');
  });

  it('a back lobe\'s rim is not drawn inside its neighbour of the back row; the dome\'s right foot lies inside the shoulder', () => {
    const rim = GLASS.innerRim;
    expect(rim.backBeside.length).toBeGreaterThan(0);
    for (const i of rim.backBeside) {
      expect(CLOUD_LOBES[i]).toBeDefined();
      expect([...rim.front, ...rim.back]).not.toContain(i);
      expect(large).toContain(`{ vec3 c = uLobe[${i}].xyz - ql; back *= smoothstep(0.0, ${rim.widthM}, length(c - vl * dot(c, vl)) - uLobe[${i}].w); }`);
    }
    const [dome] = rim.back.map((i) => CLOUD_LOBES[i]), [shoulder] = rim.backBeside.map((i) => CLOUD_LOBES[i]);
    const rightFoot = [dome[0] + dome[3], dome[1]]; // the dome's own outline at its right, where the bar stood
    expect(Math.hypot(rightFoot[0] - shoulder[0], rightFoot[1] - shoulder[1])).toBeLessThan(shoulder[3]);
    const leftFoot = [dome[0] - dome[3], dome[1]]; // its left foot is outside the shoulder: that line may stand
    expect(Math.hypot(leftFoot[0] - shoulder[0], leftFoot[1] - shoulder[1])).toBeGreaterThan(shoulder[3]);
  });

  it('a dress may tint its lit rim; where it names none the tint is none, in every glass', () => {
    expect(GLASS.rimTint).toEqual([1, 1, 1]);
    for (const src of [large, glassFrag(0, false, 'solid', false), glassFrag(0, false, 'solid', false, { small: true })]) {
      expect(src).toContain('uniform vec3 uRimTint;');
      expect(src).toContain('  lines *= uRimTint;');
    }
    const dress = readFileSync('src/world/glass/dress.ts', 'utf8'), pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(dress).toContain('if (opts.rimTint !== undefined) own.uRimTint = { value: new THREE.Vector3(...opts.rimTint) };');
    expect(pipeline).toContain('uRimTint: { value: new THREE.Vector3(...GLASS.rimTint) },');
  });

  it('a dress may dim its lit rim where the face turns from the sun; where it names none nothing is dimmed, in every glass', () => {
    expect(GLASS.rimFacing).toEqual([0, 0]);
    for (const src of [large, glassFrag(0, false, 'solid', false), glassFrag(0, false, 'solid', false, { small: true })]) {
      expect(src).toContain('uniform vec2 uRimFacing;');
      // share 0 gives mix(1.0, x, 0.0), which is 1.0: the lines are times one
      expect(src).toContain('  lines *= mix(1.0, max(uRimFacing.y, dot(N, L.sunDir)), uRimFacing.x);');
    }
    const dress = readFileSync('src/world/glass/dress.ts', 'utf8'), pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(dress).toContain('if (opts.rimFacing !== undefined) own.uRimFacing = { value: new THREE.Vector2(opts.rimFacing.share, opts.rimFacing.floor) };');
    expect(pipeline).toContain('uRimFacing: { value: new THREE.Vector2(...GLASS.rimFacing) },');
  });
  // Row 318 (Dec 10, 2026; the storm cloud's close view at a stroke, frame 1321): the under wall's bent read landed on the
  // lit land more than 0.3 of the frame away and stood as two dotted white rows and a dash, 46 pixels. Drawn back to the
  // share it read the rain as pale streaks instead; not taken, the sky of the line above stays and no mark does.
  it('the wall\'s bent read is not taken where it would land further from its pixel than a named share of the frame', () => {
    expect(GLASS.farHold).toBe(0.3);
    expect(large).toContain(`if(dot(dor, V) > 0.0 && inFrame(uvr) && length(uvr - suv) < ${GLASS.farHold.toFixed(2)}) seen = texture2D(uBehind, uvr).rgb;`);
    expect(large).not.toContain('if(dot(dor, V) > 0.0 && inFrame(uvr)) seen = texture2D(uBehind, uvr).rgb;');
    expect(large.indexOf('vec3 seen = env(dor);')).toBeLessThan(large.indexOf('length(uvr - suv) < 0.30'));
  });
  // Row 322 (the same view and frame): the body's far read landed on the sea at the bolt's foot, a third of the frame
  // below, and stood in the under wall as a coloured lens of 119 strongly coloured pixels. Its landing is drawn back to
  // the same share of the frame, once, before the read.
  it('the body\'s far read lands no further from its pixel than the same share of the frame', () => {
    expect(large).toContain(`{ vec2 lo = uv - suv; uv = suv + lo * min(1.0, ${GLASS.farHold.toFixed(2)} / max(length(lo), 1e-6)); }\n    if(inFrame(uv)){`);
    expect(large.match(/min\(1\.0, 0\.30 \/ max\(length\(lo\), 1e-6\)\)/g)?.length).toBe(1);
  });
});
