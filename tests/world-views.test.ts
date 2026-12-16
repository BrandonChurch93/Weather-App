import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { POST_FRAG, RAW_FRAG, RAW_VIEW } from '../src/world/light/post';
import { NO_GLOW_VIEW } from '../src/world/light/bloom';
import { BUILT_PARTS, LAYER_VIEWS } from '../src/world/pipeline';

// The views the tests of kit/spec/MOTION.md read (kit/04-LOOK.md, 9. Diagnostic views; kit/03-METHOD.md, the
// readouts): `raw` and the layers drawn alone. The pixels are measured on the page (lab/glass/views-proof.mjs);
// here is what holds without one.
describe('the views raw and layer-weather', () => {
  const look = readFileSync('kit/04-LOOK.md', 'utf8');
  const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');

  it('are named as kit/04-LOOK.md names them', () => {
    expect(RAW_VIEW).toBe('raw');
    expect(look).toContain('| `raw` | The frame before the tone curve, the grade, glow and grain |');
    for (const name of LAYER_VIEWS.keys()) expect(look).toContain(`\`${name}\``);
    expect([...LAYER_VIEWS.keys()]).toContain('layer-weather');
  });

  it('layer-weather is the part rain alone; every layer names parts this pipeline draws', () => {
    expect(LAYER_VIEWS.get('layer-weather')).toEqual(['rain']);
    for (const parts of LAYER_VIEWS.values()) for (const part of parts) expect(Object.keys(BUILT_PARTS)).toContain(part);
  });

  it('raw has no glow, no tone curve, no grade, no grain and no dither; the taken last pass keeps them all', () => {
    for (const word of ['uBloom', 'AgXToneMapping', 'uSat', 'uContrast', 'uGrainSd', 'uDither', 'uSeedFrame', 'hashf']) {
      expect(RAW_FRAG).not.toContain(word);
      expect(POST_FRAG).toContain(word);
    }
    expect(RAW_FRAG).toContain('uExposure');
  });

  // The suns' deeper orange (the lead's ruling of Dec 8, 2026, 10:30 PM MT, term iv): the curve's outer floor of 0 is
  // gone, so a fire's body may hand it a blue under 0. What must still hold is held here by the text: the mark for a
  // not-a-number stands first, on the frame's own light, and nothing between it and the curve can take a light of 0
  // or more under 0 (the glow is added, and its three copies are what the glow's own passes wrote, never under 0).
  // That the mark still paints is proven in a browser on every run of tests/no-magenta.mjs.
  it('the last pass marks a not-a-number before anything else, and hands the curve the light as it stands', () => {
    const rows = POST_FRAG.split('\n').map((row) => row.trim()).filter((row) => row !== '' && !row.startsWith('//'));
    const from = rows.indexOf('vec3 c = texture2D(uTex, vUv).rgb * uExposure;');
    expect(from).toBeGreaterThan(0);
    expect(rows.slice(from + 1, from + 4)).toEqual([
      'if(!(c.r == c.r && c.g == c.g && c.b == c.b)) c = vec3(1.0, 0.0, 1.0); // a not-a-number shows magenta',
      'c += (texture2D(uBloom1, vUv).rgb + texture2D(uBloom2, vUv).rgb + texture2D(uBloom3, vUv).rgb) * (1.0 - uBed * (1.0 - min(1.0, max(0.0, 2.0 * texture2D(uBloomBed, vUv).r - 1.0) + 2.5 * texture2D(uBloomNear, vUv).r))) * (uBloom / 3.0);',
      'c = AgXToneMapping(c);',
    ]);
    expect(POST_FRAG.split('AgXToneMapping(').length).toBe(2); // the curve is asked once
    expect(RAW_FRAG).toContain('if(!(c.r == c.r && c.g == c.g && c.b == c.b)) c = vec3(1.0, 0.0, 1.0); // a not-a-number shows magenta');
    expect(RAW_FRAG).toContain('c = clamp(c, vec3(0.0), vec3(1.0));'); // the plain pass keeps its own floor and ceiling
  });

  it('only the words known here change what is drawn: an unknown word draws the taken frame', () => {
    // Every read of the view word in the pipeline is one of these three: the layer's parts, raw, no-glow.
    const reads = pipeline.split('\n').filter((line) => line.includes('frame.format.diagnostic') || /\bview\b ===|\bview\b !==/.test(line));
    expect(reads.map((line) => line.trim())).toEqual([
      'const view = frame.format.diagnostic;',
      'const layer = view === null ? undefined : LAYER_VIEWS.get(view);',
      `postMat.uniforms.uBloom.value = glow && frame.format.diagnostic !== NO_GLOW_VIEW ? glow.strength : 0;`,
      'const plain = view === RAW_VIEW || layer !== undefined;',
    ]);
    expect(LAYER_VIEWS.get('toString')).toBeUndefined();
    expect(LAYER_VIEWS.get(NO_GLOW_VIEW)).toBeUndefined();
    expect(LAYER_VIEWS.get(RAW_VIEW)).toBeUndefined();
  });
});
