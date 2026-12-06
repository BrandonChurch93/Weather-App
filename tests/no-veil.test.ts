// The test `no-veil` (kit/04-LOOK.md, 6): the glow never veils the frame or the hero's glass.
// The default run holds a closed form: the glow's mean rise over the frame, for the two flares the glass carries,
// stays under `look.bloom.maxVeil`. Under `npm run test -- --full` (or by name with TEST_FULL=1) the pixels are read:
// the built app's frame 600 on desktop drawn with the glow and with it left out (`diag=no-glow`), set side by side.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GLASS, CLOUD_LOBES } from '../src/world/glass/settings';
import { BLOOM_BLUR_FRAG, NO_GLOW_VIEW, glowMeanRise } from '../src/world/light/bloom';
import { POST_FRAG } from '../src/world/light/post';

const ROOT = join(__dirname, '..');
const FULL = process.env.TEST_FULL === '1';
const config = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as {
  look: { bloom: { threshold: number; strength: number; radiusShare: number; maxVeil: number } };
  camera: { now: { desktop: { box: { x0: number; x1: number; y0: number; y1: number }; distanceM: number } }; focalPx: { desktop: number } };
  capture?: unknown;
};
const look = config.look.bloom;
// The desktop picture: 1408 x 792 CSS px drawn at two px to the CSS px (the approved picture's 2816 x 1584).
const DESKTOP = { width: 1408, height: 792, pixelRatio: 2 };
// The brightest a sun the stage hands on has been MEASURED at the opening scene, in display white (its red part,
// printed by the sky's builder: 3.010 before the low sun was reddened). The flares are held at twice that.
const SUN_MOST = 3.01, HEADROOM = 2;
// The picture's own two flares, measured on the approved screens (Dec 6, 2026): the white core of each (every channel
// over 200), its bounding box in pixels, and the frame. By the measure the test holds the glass's cores to (two
// ellipses, a share of the frame): iPad 36 by 102 and 34 by 85 of 2388 by 1668, 1.29 thousandths; iPhone 42 by 100
// and 70 by 104 of 1179 by 2556, 2.99 thousandths. The bound is the larger of the picture's two, not a trial's figure.
const PICTURE_CORES = {
  ipad: { boxes: [[36, 102], [34, 85]], frame: [2388, 1668] },
  iphone: { boxes: [[42, 100], [70, 104]], frame: [1179, 2556] },
} as const;
const pictureCoreShare = (of: { boxes: readonly (readonly [number, number])[]; frame: readonly [number, number] }): number => of.boxes.reduce((sum, [w, h]) => sum + Math.PI * (w / 2) * (h / 2), 0) / (of.frame[0] * of.frame[1]);
const CORE_FRAME_MOST = Math.max(pictureCoreShare(PICTURE_CORES.ipad), pictureCoreShare(PICTURE_CORES.iphone)); // the most of the frame the two flares' whole bounds may take together
const LUMA = [0.2126, 0.7152, 0.0722] as const;

function readImage(file: string): { width: number; height: number; rgb: Buffer } {
  const probe = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file]).toString().trim().split(',');
  const width = Number(probe[0]), height = Number(probe[1]);
  const rgb = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', file, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: width * height * 3 + 1024 });
  return { width, height, rgb };
}

describe('no-veil: the glow does not veil the frame', () => {
  it('keeps the mean of what it cuts: each bell is normalised and the three copies share the strength', () => {
    expect(BLOOM_BLUR_FRAG).toContain('gl_FragColor = vec4(sum / wsum, 1.0);');
    expect(POST_FRAG).toContain('* (uBloom / 3.0);');
    expect(glowMeanRise(look, 0, 100)).toBe(0);
    expect(glowMeanRise(look, 0.5, look.threshold)).toBe(0); // nothing under the threshold glows
    expect(glowMeanRise(look, 0.01, look.threshold + 1)).toBeCloseTo(look.strength * 0.01, 12);
  });

  it('rises by less than the look\'s maxVeil over the frame for the glass\'s two flares, by a closed form', () => {
    // A flare's core: an ellipse in the rim, its half angle of the largest lobe's outline long and its reach into
    // the wall deep, a long tail whose mean over the ellipse is 1 / (1 + tight) of its middle, at the core's gain
    // of the brightest sun, with headroom.
    const pxPerM = (config.camera.focalPx.desktop * DESKTOP.pixelRatio) / config.camera.now.desktop.distanceM;
    const lobeM = Math.max(...CLOUD_LOBES.map((lobe) => lobe[3]));
    const alongPx = lobeM * pxPerM * (GLASS.sunCore.halfDeg * Math.PI / 180), deepPx = GLASS.sunCore.reach * GLASS.wallM * GLASS.wallPool.low * (1 + GLASS.wallPool.swell) * pxPerM;
    const corePx = Math.PI * alongPx * deepPx;
    const framePx = DESKTOP.width * DESKTOP.height * DESKTOP.pixelRatio * DESKTOP.pixelRatio;
    const bell = 1 / (1 + GLASS.sunCore.tight);
    const rise = glowMeanRise(look, (2 * corePx * bell) / framePx, GLASS.sunCore.gain * SUN_MOST * HEADROOM);
    expect(rise).toBeGreaterThan(0);
    expect(rise).toBeLessThan(look.maxVeil);
    // and a core is a small thing: its whole bound (the tail to nothing, far wider than what clips pale) no more of
    // the frame than the picture's own two white cores take (PICTURE_CORES: 1.29 thousandths on iPad, 2.99 on iPhone).
    // Until the rim on iPad and iPhone (Dec 6, 2026) the bound was a thousandth and the core stood at 0.95 of it, a
    // thin line 6 to 11 px wide where the picture's is 12 to 25.
    expect(pictureCoreShare(PICTURE_CORES.ipad)).toBeCloseTo(1.29e-3, 5); expect(pictureCoreShare(PICTURE_CORES.iphone)).toBeCloseTo(2.99e-3, 5);
    expect((2 * corePx) / framePx).toBeLessThan(CORE_FRAME_MOST);
  });

  it.skipIf(!FULL)('the same on a drawn frame: with the glow and without it, the frame\'s mean and the hero\'s glass (pixels, desktop, frame 600)', () => {
    const still = (name: string, more: string[]) => execFileSync(process.execPath, [join(ROOT, 'tools/still.mjs'), '--size', 'desktop', '--frame', '600', '--out', name, ...more], { cwd: ROOT, stdio: 'pipe' });
    still('no-veil-on', []); still('no-veil-off', ['--diag', NO_GLOW_VIEW]);
    const on = readImage(join(ROOT, 'out/work/stills/no-veil-on.png')), off = readImage(join(ROOT, 'out/work/stills/no-veil-off.png'));
    expect(on.width).toBe(off.width); expect(on.height).toBe(off.height);
    const k = on.width / DESKTOP.width, box = config.camera.now.desktop.box;
    const lum = (image: { rgb: Buffer }, at: number) => (image.rgb[at]! * LUMA[0] + image.rgb[at + 1]! * LUMA[1] + image.rgb[at + 2]! * LUMA[2]) / 255;
    let sum = 0, most = 0; const heroOn: number[] = [], heroOff: number[] = [];
    for (let y = 0; y < on.height; y++) for (let x = 0; x < on.width; x++) {
      const at = (y * on.width + x) * 3, a = lum(on, at), b = lum(off, at);
      sum += a - b; most = Math.max(most, a - b);
      if (x >= box.x0 * k && x < box.x1 * k && y >= box.y0 * k && y < box.y1 * k) { heroOn.push(a); heroOff.push(b); }
    }
    const middle = (values: number[]) => values.sort((p, q) => p - q)[Math.floor(values.length / 2)]!;
    const meanRise = sum / (on.width * on.height), heroRise = middle(heroOn) - middle(heroOff);
    // the glow is there (the flares' halos), and it is no veil: the frame's mean and the middle of the hero's glass
    expect(most).toBeGreaterThan(0.1);
    expect(meanRise).toBeGreaterThan(0);
    expect(meanRise).toBeLessThan(look.maxVeil);
    expect(Math.abs(heroRise)).toBeLessThan(look.maxVeil);
  }, 240000);
});
