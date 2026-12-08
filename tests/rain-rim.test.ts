// The rain never draws over the front of the glass, and takes the sun only through light().
// The default run holds both on the shader's text and the named settings. Under `npm run test -- --full` (or by name)
// the pixels are read: a still of the built app at the plain address, frame 600, and the cloud's lower rim in it.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ENV_PANO } from '../src/world/light/env';
import { GLASS } from '../src/world/glass/settings';
import { undersideY, type Lobe } from '../src/world/glass/shape';
import { RAIN } from '../src/world/weather/settings';
import { rainUniforms } from '../src/world/weather/setup';
import { RAIN_FRAG, RAIN_VERT } from '../src/world/weather/shaders';
import { buildSlots, slotsAlone } from '../src/world/weather/slots';

const ROOT = join(__dirname, '..');
const FULL = process.env.TEST_FULL === '1';
// Columns of the rim (of about 580 read) the reader may call crossed. Where a thread ends against the rim's own soft
// bright lip the reader cannot tell the two apart. MEASURED on stills of this work at frame 600: 1, 2 and 8 columns,
// each one looked at enlarged and none a thread over the glass. A thread drawn up to its bead crosses in dozens.
const RIM_MISREAD_MOST = 12;

describe('the rain under the glass', () => {
  it('draws every live mark at the far end of depth, with the depth test on, so none shows over glass', () => {
    // every mark of a rain in the open (turned is 0 there); a boxed rain's marks that have turned keep their own depth (fault 184, tests/rain-coat.test.ts)
    expect(RAIN_VERT).toMatch(/if \(live > 0\.5 && turned < 0\.5\) gl_Position\.z = gl_Position\.w \* \(1\.0 - uBehindAll\);/);
    expect(RAIN.behindAll).toBeGreaterThan(0);
    expect(RAIN.behindAll).toBeLessThan(1e-3);
    expect(rainUniforms({ shutterS: 1 / 120, minDrawPx: 1, focalPx: 1000 }).uBehindAll.value).toBe(RAIN.behindAll);
    const line = readFileSync(join(ROOT, 'src/world/pipeline.ts'), 'utf8').split('\n').find((text) => text.includes('const rainMat ='));
    expect(line).toBeDefined();
    expect(line).not.toMatch(/depthTest:\s*false/);
    expect(line).toMatch(/depthWrite:\s*false/);
  });

  it('takes the sun only through light(): its sun term is a product with light().sun, so it is 0 when that is 0', () => {
    const own = RAIN_FRAG.replace(ENV_PANO, '');
    expect(own).not.toMatch(/uSunCol/);
    expect(own).toMatch(/Light sunLight = light\(/);
    const uses = own.match(/sunLight\.sun\b/g) ?? [];
    // Three uses: the marks' own sun, the brown the dark half of a drop's lens keeps, and the one drop's rim, glint
    // and brown (the lead's order of Dec 6, 4:20 AM MT). Each is a product with it.
    expect(uses.length).toBe(3);
    expect((own.match(/sunLight\.sun \* /g) ?? []).length).toBe(3);
    expect(own).toMatch(/\+ sunLight\.sun \* lit \* \(mix\(uDropDir\.w \* dropLit, uDropDir\.z, wedge\) \+ uDrop\.w \* dropRim \+ uBeadGlint\.w \* dropGlint\)/);
    expect(own).toMatch(/col \+= sunLight\.sun \* /);
    expect(own).toMatch(/\+ sunLight\.sun \* lit \* uLensB\.x \* coreHid/);
  });

  it('keeps the seeded slots as the one source: the same seed gives the same list, and every birth is a share of the loop', () => {
    const lobes: Lobe[] = [[0, 0.4, 0, 0.3]];
    const a = buildSlots(7, 400, lobes, GLASS.smoothK, RAIN, 9.81, 0.5), b = buildSlots(7, 400, lobes, GLASS.smoothK, RAIN, 9.81, 0.5);
    expect(Array.from(a.a)).toEqual(Array.from(b.a));
    expect(Array.from(a.b)).toEqual(Array.from(b.b));
    for (const slot of a.list) { expect(slot.birth).toBeGreaterThanOrEqual(0); expect(slot.birth).toBeLessThan(1); }
    const other = buildSlots(8, 400, lobes, GLASS.smoothK, RAIN, 9.81, 0.5);
    expect(Array.from(other.a)).not.toEqual(Array.from(a.a));
  });

  it.skipIf(!FULL)('reads no thread crossing the cloud\'s lower rim in the built app (pixels, desktop, frame 600)', async () => {
    execFileSync(process.execPath, [join(ROOT, 'tools/still.mjs'), '--size', 'desktop', '--frame', '600', '--out', 'rain-rim'], { cwd: ROOT, stdio: 'pipe' });
    const reader: string = join(ROOT, 'tests/rain-measure.mjs');
    const { readImage, rimCrossings } = await import(/* @vite-ignore */ reader) as { readImage: (file: string) => unknown; rimCrossings: (image: unknown) => { read: number; crossing: number } };
    const rim = rimCrossings(readImage(join(ROOT, 'out/work/stills/rain-rim.png')));
    expect(rim.read).toBeGreaterThan(400);
    expect(rim.crossing).toBeLessThanOrEqual(RIM_MISREAD_MOST);
  }, 120000);
});

describe('the slots alone (Q50)', () => {
  it('are the one source of the slot list: with the cloud underside handed in they are buildSlots, number for number', () => {
    const lobes: Lobe[] = [[0, 0.4, 0, 0.3]];
    const built = buildSlots(7, 400, lobes, GLASS.smoothK, RAIN, 9.81, 0.5);
    const alone = slotsAlone(7, 400, RAIN, (x, z) => undersideY(lobes, GLASS.smoothK, x, z));
    expect(alone.length).toBe(400);
    alone.forEach((s, i) => {
      expect(built.list[i]).toMatchObject({ birth: s.birth, x: s.x, z: s.z, sizeMm: s.sizeMm, beadY: s.y });
      expect(built.b[i * 4 + 1]).toBe(Math.fround(s.seedA)); expect(built.b[i * 4 + 2]).toBe(Math.fround(s.seedB));
    });
  });
  it('need no sculpture: every place serves, the height is 0, the births run through the loop, the same seed gives the same list', () => {
    const a = slotsAlone(7, 400, RAIN), b = slotsAlone(7, 400, RAIN);
    expect(a).toEqual(b);
    expect(slotsAlone(8, 400, RAIN)).not.toEqual(a);
    a.forEach((s, i) => {
      expect(s.y).toBe(0); expect(s.birth).toBeGreaterThanOrEqual(i / 400); expect(s.birth).toBeLessThan((i + 1) / 400);
      expect(s.sizeMm).toBeGreaterThanOrEqual(0.5); expect(s.sizeMm).toBeLessThanOrEqual(5);
      expect(Math.hypot((s.x - (RAIN.areaMidM?.[0] ?? 0)) / (RAIN.areaM[0] / 2), (s.z - (RAIN.areaMidM?.[1] ?? 0)) / (RAIN.areaM[1] / 2))).toBeLessThanOrEqual(1 + 1e-9);
    });
  });
});
