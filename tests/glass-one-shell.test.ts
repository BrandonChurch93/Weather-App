// The large cloud is ONE shell (lead's ruling D195): its wall is placed by the whole body's outline on the view ray,
// not by each lobe's own turn, so no lobe's wall is drawn inside another lobe; a crease between two lobes carries one
// thin line. Held on the shader's text and on the settings; the same held on a drawn frame is read by
// lab/glass/inner-edges.py and lab/glass/fillet.py against the approved picture and is listed as still to do here.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';

const main = (text: string) => text.slice(text.indexOf('void main(){'));

describe('the large cloud\'s one shell', () => {
  const cloud = glassFrag(0, true), small = glassFrag(0, true, 'shell', false), solid = glassFrag(0, true, 'solid', false);

  it('places the wall by the whole body\'s outline on the view ray', () => {
    expect(cloud).toContain('float shellFace(vec3 q, vec3 V, out vec3 across, out float radius)');
    const m = main(cloud);
    expect(m).toContain('float shellTurn = shellFace(Wp, V, shellOut, shellR);');
    expect(m).toContain('N = safeNormalize(mix(N, safeNormalize(shellOut * shellTurn - V * sqrt(1.0 - shellTurn * shellTurn)), uOneShell.x));');
    // the lines' radius and the face's bend are the shell's, not one lobe's
    expect(m).toContain('float R = mix(lobeRadius(Wp), shellR, uOneShell.x);');
    expect(m).toContain('float Rc = mix(faceRadius(Wp, V, Nown, R), R, uOneShell.x);');
    // the wall's place is read after the shell's face is set
    expect(m.indexOf('float shellTurn')).toBeLessThan(m.indexOf('float R = mix(lobeRadius(Wp)'));
  });

  it('draws no seam\'s wall inside the silhouette, and breaks no pinned line', () => {
    const m = main(cloud);
    const beside = m.indexOf('seamAt = max(seamAt, bodyBeside);'), off = m.indexOf('seamAt *= 1.0 - uOneShell.x;');
    expect(beside).toBeGreaterThan(0);
    expect(off).toBeGreaterThan(beside);
    expect(m.indexOf('outlineCover(')).toBe(-1); // asked by the pipeline's own text only
    expect(glassFrag(0, true, 'shell', true, { outlinePx: 1 }).indexOf('seamAt *= 1.0 - uOneShell.x;')).toBeGreaterThan(0);
  });

  it('gives a crease one thin line of one width, carried as the wall\'s inner lines are', () => {
    const m = main(cloud);
    expect(m).toContain('float fold = smoothstep(0.0, uLobeK * 0.25, foldD.x) * mix(1.0, 1.0 - smoothstep(0.0, uLobeK * uFold.w, foldD.y), uOneShell.x);');
    expect(m).toContain('fold *= mix(1.0, whole, uOneShell.x);');
    expect(m).toContain('sunShare += uFold.z * fold; skyShare += uFold.y * fold;'); // by the one sun and the sky of light(), nothing of its own
    expect(GLASS.fold.thin).toBeGreaterThan(0);
    expect(GLASS.fold.thin).toBeLessThan(0.5);
  });

  it('is the large cloud\'s alone: every use stands under the own shape\'s switch, which a small body and a solid one have off', () => {
    // which lines of the text stand under `#if OWN_SHAPE == 1` (and not under its `#else`)
    const own = (text: string, needle: string): boolean[] => {
      const stack: boolean[] = []; const found: boolean[] = [];
      for (const line of text.split('\n')) {
        const t = line.trim();
        if (t.startsWith('#if')) stack.push(t === '#if OWN_SHAPE == 1');
        else if (t.startsWith('#else') || t.startsWith('#elif')) stack[stack.length - 1] = false;
        else if (t.startsWith('#endif')) stack.pop();
        else if (line.includes(needle)) found.push(stack.includes(true));
      }
      return found;
    };
    for (const needle of ['shellFace(Wp', 'seamAt *= 1.0 - uOneShell.x;', 'shellOut * min(shellTurn', 'uFold.w']) {
      const at = own(main(cloud), needle);
      expect(at.length, needle).toBeGreaterThan(0);
      expect(at.every(Boolean), needle).toBe(true);
    }
    expect(cloud).toContain('#define OWN_SHAPE 1');
    for (const text of [small, solid]) expect(text).toContain('#define OWN_SHAPE 0');
  });

  it('is off for the wall (each lobe keeps its own thick ridge, D221), with a calm middle between lobes, and is handed to the shader once', () => {
    expect(GLASS.oneShell.wall).toBe(0);
    expect(GLASS.fold.sky).toBe(0); // no thin wire along a fold
    expect(GLASS.fold.sun).toBe(0);
    expect(GLASS.oneShell.sheen).toBeGreaterThanOrEqual(0);
    expect(GLASS.oneShell.sheen).toBeLessThanOrEqual(1);
    expect(GLASS.oneShell.side).toBeGreaterThan(0);
    expect(GLASS.oneShell.calm).toBeGreaterThan(0);
    expect(GLASS.oneShell.calm).toBeLessThan(1);
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline.split('uOneShell:').length - 1).toBe(1);
    expect(pipeline).toContain('uOneShell: { value: new THREE.Vector4(GLASS.oneShell.wall, GLASS.oneShell.sheen, GLASS.oneShell.side, GLASS.oneShell.calm) }');
    expect(pipeline).toContain('GLASS.fold.sun, GLASS.fold.thin) }');
  });

  it('keeps a nearer lobe\'s rim whole over the lobes behind, and ends the rim of a lobe that passes behind at the meeting', () => {
    const shell = glassFrag(0, true, 'shell', true);
    expect(GLASS.rimWhole).toBe(1);
    expect(shell).toContain('uniform float uRimWhole;');
    expect(shell).toContain('float rimBehind(vec3 p, vec3 V){');
    expect(shell).toContain('rimBack = rimBehind(Wp, V) * uRimWhole; seamAt = mix(seamAt, rimBack, uRimWhole);');
    expect(shell).toContain(`keep.x *= mix(1.0, ${GLASS.rimCover.line.toFixed(4)}, rimBack);`);
    // Two lobes equally near pass behind neither; only a lobe clearly further back does.
    expect(GLASS.rimCover.nearM[0]).toBeGreaterThan(0);
    expect(GLASS.rimCover.nearM[1]).toBeGreaterThan(GLASS.rimCover.nearM[0]);
    expect(GLASS.rimCover.closeM).toBeGreaterThan(0);
    expect(GLASS.rimCover.line).toBeGreaterThanOrEqual(0);
    expect(GLASS.rimCover.line).toBeLessThanOrEqual(1);
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline.split('uRimWhole:').length - 1).toBe(1);
    // The pass over the scene (the interface's panels) is called once, after the front and before the glow.
    expect(pipeline.split("call('over', rtScene, false);").length - 1).toBe(1);
    expect(pipeline.indexOf("call('over', rtScene, false);")).toBeGreaterThan(pipeline.indexOf("call('front', rtScene, false);"));
  });
});
