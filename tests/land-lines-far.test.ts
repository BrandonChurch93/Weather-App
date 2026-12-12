// HOW FAR THE TOP'S LINES CAN SAY "NO LINE NEAR" (src/world/land/settings.ts, TOP_PICTURE.bellTexels; fault 177's tail,
// Dec 7, 2026). The lines' picture is a bell about each line in 255 steps, and the glass reads the distance to the line
// back from it (src/world/glass/shaders.ts, SLAB_TOP_NORMAL): the farthest it can say is the bell times the root of
// ln 255 texels. Where a pixel of the frame holds more texels than that (a grazing view on a coarse frame), a point far
// from every line reads as within a line's width and the whole top is lit as a line. What this guards: the number is
// not brought back under the reach a phone's low level needs on the move to the Map.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TOP_PICTURE } from '../src/world/land/settings';
import { ROOT } from './land-shared';

describe('how far the top\'s lines can say that no line is near', () => {
  it('the bell is 2.4 texels: a point far from every line is no line until a pixel of the frame holds over 5.6 texels', () => {
    expect(TOP_PICTURE.bellTexels).toBe(2.4);
    const reachTexels = TOP_PICTURE.bellTexels * Math.sqrt(Math.log(255));
    // The line is none beyond linePx[1] pixels of its middle: the most texels a pixel may hold before the floor of the picture reads as a line.
    expect(reachTexels / TOP_PICTURE.linePx[1]).toBeGreaterThan(5.6);
    // At 1.2 the reach was 2.82 texels: under what a phone's frame at ratio 1 holds at the far half of the land (MEASURED on the look, not here).
    expect(1.2 * Math.sqrt(Math.log(255))).toBeLessThan(2.83);
  });

  it('the glass reads the distance as the picture is made: the bell\'s number, the floor of 1 in 255, texels to a pixel', () => {
    const glass = readFileSync(join(ROOT, 'src/world/glass/shaders.ts'), 'utf8');
    // The keeper's restatement, Dec 12, 2026: the reading is kept by name (`stBell`), and where it is the picture's lowest steps no line is
    // drawn, so a land that holds more texels to a pixel than the reach (under 362 pixels wide at ratio 1) is not lit white as one.
    expect(glass).toContain('float stBell = texture2D(uSlabTopLines, stUv).r;');
    expect(glass).toContain('float stFar = uSlabTopBell.x * sqrt(-log(max(stBell, 1.0 / 255.0))) / max(stPerPx, 1e-4);');
    expect(glass).toContain('slabTopLineAt = (1.0 - smoothstep(uSlabTopPx.x, uSlabTopPx.y, stFar)) * stTop * smoothstep(1.0 / 255.0, 2.0 / 255.0, stBell);');
    // Under this many texels to a pixel the new factor is 1 wherever the line had any share (the bell at 2 in 255, over the line's outer px).
    expect(TOP_PICTURE.bellTexels * Math.sqrt(Math.log(255 / 2)) / TOP_PICTURE.linePx[1]).toBeGreaterThan(5.28);
  });
});
