// The haze's band (src/world/haze/; kit/spec/MOTION.md 3.13): a dark band across the middle sky that creeps sideways
// in two layers, 1% and 0.5% of the frame's width a beat. Held here: the loop closes, the layers creep at the kit's
// speeds, the card has no edge a visitor can see, the wind and the visibility say what the kit says they say, the
// part is registered and its row is no stand-in.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { builtParts } from '../src/world';
import { HAZE } from '../src/world/haze/settings';
import { HAZE_FRAG, bandAt, cardFade, creepOf, layerAt, thickOf, windOf } from '../src/world/haze';
import { MOTION } from '../src/world/shared/motion';

const BEATS = MOTION.loopBars * MOTION.beatsPerBar;
const places = (): [number, number][] => { const list: [number, number][] = []; for (let x = -1.5; x <= 1.5; x += 0.05) for (let y = -1.6; y <= 1.6; y += 0.1) list.push([x, y]); return list; };

describe('haze-band', () => {
  it('the loop closes: the band at the loop\'s end is the band at its start, at every place and every wind', () => {
    for (const wind of [1, 1.5, 2]) for (const [x, y] of places()) expect(bandAt(x, y, 1, wind)).toBeCloseTo(bandAt(x, y, 0, wind), 12);
  });

  it('the two layers creep 1% and 0.5% of the frame\'s width a beat (MOTION 3.13), and twice that in the most wind', () => {
    expect(HAZE.layers.map((layer) => creepOf(layer, 1) / BEATS)).toEqual([0.01, 0.005]);
    expect(HAZE.layers.map((layer) => creepOf(layer, 1, windOf(40)) / BEATS)).toEqual([0.02, 0.01]);
    // Early in the loop a layer is its own shape moved by its creep, to within the little the second read adds.
    const layer = HAZE.layers[0]!, loop = 0.05;
    for (const [x, y] of places()) expect(bandAt(x, y, loop) - bandAt(x - creepOf(layer, loop), y, 0)).toBeLessThan(0.02);
  });

  it('nothing jumps: from one frame of 60 a second to the next the cover changes by under 1 part in 500', () => {
    const frames = 60 * 8;
    let most = 0;
    for (let i = 0; i < frames; i += 7) for (const [x, y] of places()) most = Math.max(most, Math.abs(bandAt(x, y, (i + 1) / frames) - bandAt(x, y, i / frames)));
    expect(most).toBeLessThan(0.002);
  });

  it('the cover is a share, it is a band (most in the stage\'s box, little a box above and below), and it is dark', () => {
    let inside = 0, above = 0, below = 0, n = 0;
    for (let x = -1.5; x <= 1.5; x += 0.05) { inside += bandAt(x, 0, 0); above += bandAt(x, 1.5, 0); below += bandAt(x, -1.5, 0); n += 1; }
    for (const [x, y] of places()) { const c = bandAt(x, y, 0.3); expect(c).toBeGreaterThanOrEqual(0); expect(c).toBeLessThanOrEqual(1); }
    expect(inside / n).toBeGreaterThan(0.5);
    expect(above / n).toBeLessThan(0.12);
    expect(below / n).toBeLessThan(0.05);
    expect(Math.max(...HAZE.left)).toBeLessThan(0.5);
    // A layer's head is firmer than its foot (lab cell F1, Dec 14, 2026; it was the other way about, 1.5 under 2.6 and
    // 1.1 under 1.6): the same distance below the middle line keeps more than above it, as the approved picture's band does.
    for (const layer of HAZE.layers) expect(layer.fallUp).toBeGreaterThan(layer.fallDown);
    expect(layerAt(HAZE.layers[0]!, 0, 10)).toBeLessThan(1e-9);
  });

  it('no edge of the card is seen: the cover kept is none on its four edges and whole in its middle', () => {
    for (let t = 0; t <= 1; t += 0.05) { expect(cardFade(0, t)).toBe(0); expect(cardFade(1, t)).toBe(0); expect(cardFade(t, 0)).toBe(0); expect(cardFade(t, 1)).toBe(0); }
    expect(cardFade(0.5, 0.5)).toBe(1);
    // The stage's box is whole inside the card's faded top and foot.
    expect((1 - HAZE.edgeFade) * HAZE.tall).toBeGreaterThan(1);
  });

  it('the wind sets the creep, x 1 to x 2; the visibility sets the density', () => {
    expect([windOf(null), windOf(undefined), windOf(0), windOf(3), windOf(4.5), windOf(6), windOf(30)]).toEqual([1, 1, 1, 1, 1.5, 2, 2]);
    expect([thickOf(null), thickOf(1000), thickOf(HAZE.thickM)]).toEqual([1, 1, 1]);
    expect(thickOf(HAZE.clearM)).toBeCloseTo(HAZE.clearShare, 12);
    expect(thickOf(10000)).toBeGreaterThan(HAZE.clearShare);
    expect(thickOf(10000)).toBeLessThan(1);
    expect(bandAt(0, 0, 0, 1, thickOf(HAZE.clearM))).toBeLessThan(bandAt(0, 0, 0, 1, 1));
  });

  it('the day\'s draw of the text takes light away and adds none (the night\'s second draw: tests/haze-night.test.ts), reads no texture, and holds no bare pow, normalize, asin, acos or atan', () => {
    expect(HAZE_FRAG).toContain('mix(vec3(1.0), vec3(');
    expect(HAZE_FRAG).not.toMatch(/sampler|texture\(/);
    expect(HAZE_FRAG).not.toMatch(/\b(pow|normalize|asin|acos|atan)\(/);
  });

  it('the part is built: registered with the world, and its row of parts/PARTS.json is no stand-in', () => {
    expect(builtParts()).toContain(HAZE.part);
    const row = (JSON.parse(readFileSync('parts/PARTS.json', 'utf8')) as { parts: { name: string; state: string; file: string }[] }).parts.find((part) => part.name === HAZE.part)!;
    expect([row.state, row.file]).toEqual(['built', 'src/world/haze/index.ts']);
  });
});
