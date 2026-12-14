// The shade's box while the mover stages (src/capture/drawn.ts, `shadeSeat`; fault row 595, the lead's D1255, Dec 13, 2026). A frame
// staged alone measures the shade's keep-out before the heroes' rise is written; the mover's fold carries the objects with the rise
// on. SKY MEASURED, iPhone to Desktop, sunny: the box handed in a move stood 1.857 px from the rest's own and the world kept what
// it built from it (97,517 px of the page differed from the address opened alone; 0 px with the rise taken off).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { shadeInMove, stageFrame } from '../src/scenes';
import { hoverRest } from '../src/scenes/hover';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const DENVER = { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 };
const DAY_MS = Date.parse(config.showcase.moment);
/** Instants of the motion clock off the loop's whole numbers, so the rise is not 0 at every one of them. */
const BARS = [1.3, 2.9, 4.7, 7.1];

function frameOf(layout: Layout, motionBars: number): WorldFrame {
  const size = config.sizes[layout];
  return stageFrame({
    address: parseAddress('/now?kind=sunny', config),
    format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
    motionBars,
    worldMs: DAY_MS,
    place: DENVER,
    values: null,
    config,
  });
}

describe('the shade\'s box while the mover stages (row 595)', () => {
  it('with the rise taken off, the box of a frame handed as a fold is the box of that frame staged alone, to the last figure', () => {
    for (const layout of LAYOUTS) for (const bars of BARS) {
      const frame = frameOf(layout, bars);
      expect(frame.shade, `${layout} ${bars}`).toBeTruthy();
      const seat = { camera: frame.camera, objects: hoverRest(frame.objects, bars) };
      expect(shadeInMove(frame.shade, frame.format, seat, frame.shade!.depth), `${layout} ${bars}`).toEqual(frame.shade);
    }
  });

  it('the way before: with the rise on, the box is not the rest\'s own at some instant on every layout', () => {
    for (const layout of LAYOUTS) {
      const off = BARS.filter((bars) => {
        const frame = frameOf(layout, bars);
        const keep = shadeInMove(frame.shade, frame.format, frame, frame.shade!.depth)!.keep;
        return JSON.stringify(keep) !== JSON.stringify(frame.shade!.keep);
      });
      expect(off.length, layout).toBeGreaterThan(0);
    }
  });

  it('both callers of shadeInMove in the runtime hand the fold on its rest seat', () => {
    const source = readFileSync(new URL('../src/capture/drawn.ts', import.meta.url), 'utf8');
    expect(source).toContain('({ camera: staged.camera, objects: hoverRest(staged.objects, motionBars) });');
    expect(source.split('shadeInMove(').length - 1).toBe(2);
    expect(source).toContain('shadeInMove(valued.shade ?? late.without.shade, valued.format, shadeSeat(staged), ');
    expect(source).toContain('shadeInMove(arrived.shade ?? aloneOf(mover.shown).shade, arrived.format, shadeSeat(staged), ');
  });
});
