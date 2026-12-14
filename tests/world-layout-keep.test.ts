// LAB (the lead's D1552, road 1; not a head): the seam keeps each layout's pipeline once made. The seam itself is run
// here over a maker that draws nothing, as tests/world-height.test.ts runs it. What the lab reds there, by intent:
// its two-step letting go (the seam lets nothing go at a step now) and the list of the seam's own lets (no `old`).
// The pixels are read on the built app by lab scripts (a page stepped through the three sizes beside fresh pages).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createFramePipeline, KEPT_REST_PX } from '../src/world/pipeline';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { world: { sculptureWidthM: number; sculptureLowM: number } };
const format = { layout: 'ipad', pixelRatio: 2, tier: 'high', capture: false, width: 1194, height: 834 };
const frameOf = (more: object = {}) => ({ format: { ...format, ...more }, objects: [] });
const PHONE = { layout: 'iphone', width: 393, height: 852 }, DESK = { layout: 'desktop', width: 1408, height: 792 };

function seam() {
  const said: string[] = [];
  let made = 0;
  const pipeline = createFramePipeline({ renderer: {}, config, seed: 1 } as never, ((opts: { layout: string }) => {
    const mine = `${made++} ${opts.layout}`;
    return {
      resize: (w: number, h: number) => { said.push(`${mine} size ${w}x${h}`); }, relevel: (level: string, ratio: number) => { said.push(`${mine} level ${level} ${ratio}`); },
      runFrame: () => { said.push(`${mine} draws`); }, drawPart: () => {}, info: () => ({}), dispose: (last?: boolean) => { said.push(`${mine} let go ${last}`); },
    };
  }) as never);
  return { said, draw: (more: object = {}) => pipeline.run(frameOf(more) as never, {} as never, []), dispose: () => pipeline.dispose(), info: () => pipeline.info() as { made: number; format: string } };
}

describe('LAB: each layout keeps its pipeline once made (D1552, road 1)', () => {
  it('a step back to a layout already met makes nothing and lets nothing go; the one left rests small and stands at the frame again', () => {
    const one = seam();
    one.draw(); one.draw(PHONE); one.draw(); one.draw(PHONE); one.draw(DESK); one.draw();
    expect(one.info().made).toBe(3); // three layouts, three pipelines, six frames
    expect(one.info().format).toBe('ipad|false');
    expect(one.said.filter((line) => line.includes('let go'))).toEqual([]);
    const rest = `size ${KEPT_REST_PX}x${KEPT_REST_PX}`;
    expect(one.said).toEqual([
      '0 ipad level high 2', '0 ipad size 1194x834', '0 ipad draws',
      `0 ipad ${rest}`, '1 iphone level high 2', '1 iphone size 393x852', '1 iphone draws',
      `1 iphone ${rest}`, '0 ipad level high 2', '0 ipad size 1194x834', '0 ipad draws',
      `0 ipad ${rest}`, '1 iphone level high 2', '1 iphone size 393x852', '1 iphone draws',
      `1 iphone ${rest}`, '2 desktop level high 2', '2 desktop size 1408x792', '2 desktop draws',
      `2 desktop ${rest}`, '0 ipad level high 2', '0 ipad size 1194x834', '0 ipad draws',
    ]);
  });

  it('a kept pipeline is handed the level and the pixel ratio of the frame it is stood for, not the ones it rested with', () => {
    const one = seam();
    one.draw(); one.draw(PHONE); one.draw({ tier: 'low', pixelRatio: 1 });
    expect(one.said.slice(-3)).toEqual(['0 ipad level low 1', '0 ipad size 1194x834', '0 ipad draws']);
  });

  it('the seam\'s end lets every kept pipeline go whole, once', () => {
    const one = seam();
    one.draw(); one.draw(PHONE); one.draw(DESK); one.draw(PHONE);
    one.dispose();
    expect(one.said.filter((line) => line.includes('let go'))).toEqual(['0 ipad let go undefined', '1 iphone let go undefined', '2 desktop let go undefined']);
    one.dispose();
    expect(one.said.filter((line) => line.includes('let go')).length).toBe(3);
  });

  it('the rest is small: a resting pipeline holds its targets at 16 px a side', () => {
    expect(KEPT_REST_PX).toBe(16);
  });
});
