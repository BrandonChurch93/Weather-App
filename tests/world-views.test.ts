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
