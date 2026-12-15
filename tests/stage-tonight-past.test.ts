// TONIGHT'S TUBE IS CUT BY THE WINDOW'S OWN SIDES (LAB, Dec 15, 2026, the stage's builder; lab only, not passed).
// The tube's run was the picture's width and a share over. A window wider for its height than its layout's picture shows the
// fitted picture with room either side, and on main b29e9fffa both ends of the tube stood in that room, in mid air (seen at
// 768 x 1024, 820 x 1180, 600 x 800 and 2560 x 1080). MOTION 12.6 has the tube cut by both edges. The run now reaches past what
// the window sees, and past a seen side the line eases level with no corner (src/scenes/tonight/index.ts).
// The numbers are read from the settings and the staged frame, never typed.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { cameraConfig, metresPerPx, screenRest } from '../src/scenes/camera';
import { OVERRUN_SHARE, PIECE_M } from '../src/scenes/tonight/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const moment = Date.parse(config.showcase.moment);
const RAD_PER_DEG = Math.PI / 180;
/** Windows wider for their height than their layout's picture, px wide by px high. */
const WIDE: readonly (readonly [Layout, number, number])[] = [['iphone', 768, 1024], ['iphone', 820, 1180], ['iphone', 600, 800], ['desktop', 2560, 1080], ['ipad', 1600, 834]];

function tonight(layout: Layout, width: number, height: number, values: SceneValues | null = null): WorldFrame {
  return stageFrame({
    address: parseAddress('/tonight', config),
    format: { layout, width, height, pixelRatio: config.sizes[layout].pixelRatio, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: moment,
    place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -420 },
    values,
    config,
  });
}
const ribbon = (frame: WorldFrame): WorldObject[] => frame.objects.filter((object) => object.part === 'ribbon');
const mPerPxOf = (layout: Layout): number => metresPerPx(config, layout, screenRest(config, 'tonight', layout).distanceM);
/** The column of the window a point of the world at the ribbon's distance stands at, px. */
const columnOf = (frame: WorldFrame, layout: Layout, x: number): number => frame.camera.axisX + (x / mPerPxOf(layout)) * (frame.camera.focalPx / cameraConfig(config).focalPx[layout]);
/** A piece's two ends along the run, metres: its middle and half its length along its own turn. */
const endsOf = (piece: WorldObject): readonly [number, number] => {
  const half = (Math.cos(piece.at.rotation[2] * RAD_PER_DEG) * PIECE_M) / 2;
  return [piece.at.position[0] - half, piece.at.position[0] + half];
};
/** The turn between each piece and the next, degrees, with the column of the picture the joint stands at. */
const turnsOf = (layout: Layout, pieces: WorldObject[]): { column: number; turn: number }[] =>
  pieces.slice(1).map((piece, index) => ({ column: screenRest(config, 'tonight', layout).axisX + endsOf(piece)[0] / mPerPxOf(layout), turn: Math.abs(piece.at.rotation[2] - pieces[index].at.rotation[2]) }));

describe('Tonight: the tube is cut by the window\'s own sides', () => {
  it('on the three approved sizes the run is the picture\'s width and its share over, as it was', () => {
    for (const layout of LAYOUTS) {
      const size = config.sizes[layout], pieces = ribbon(tonight(layout, size.width, size.height));
      const runEnd = (size.width * mPerPxOf(layout) * OVERRUN_SHARE) / 2;
      // A piece's far end is found by halving (`PIECE_HALVINGS`), so its ends are read to a millionth of a metre.
      expect(endsOf(pieces[0])[0], layout).toBeCloseTo(-runEnd, 6);
      expect(endsOf(pieces[pieces.length - 1])[1], layout).toBeLessThanOrEqual(runEnd + 1e-6);
      expect(endsOf(pieces[pieces.length - 1])[1], layout).toBeGreaterThan(runEnd - PIECE_M);
    }
  });
  it('on a window wider than the picture the tube runs past both sides of the window', () => {
    for (const [layout, width, height] of WIDE) {
      const frame = tonight(layout, width, height), pieces = ribbon(frame);
      expect(columnOf(frame, layout, endsOf(pieces[0])[1]), `${width}x${height}`).toBeLessThan(0);
      expect(columnOf(frame, layout, endsOf(pieces[pieces.length - 1])[0]), `${width}x${height}`).toBeGreaterThan(width);
    }
  });
  it('inside the picture the pieces of a wide window are the picture\'s own', () => {
    for (const [layout, width, height] of WIDE) {
      const size = config.sizes[layout], whole = ribbon(tonight(layout, size.width, size.height)), wide = ribbon(tonight(layout, width, height));
      const half = (size.width * mPerPxOf(layout)) / 2;
      const inside = (pieces: WorldObject[]) => pieces.filter((piece) => Math.abs(piece.at.position[0]) < half - PIECE_M);
      // The wide run starts further west, so its joints fall elsewhere along the same line: the heights at one x agree.
      const heightAt = (pieces: WorldObject[], x: number): number => {
        const piece = pieces.find((one) => endsOf(one)[0] <= x && x <= endsOf(one)[1])!;
        return piece.at.position[1] + Math.tan(piece.at.rotation[2] * RAD_PER_DEG) * (x - piece.at.position[0]);
      };
      // A straight piece lies off the bent line by its sag, at most an eighth of its length times its turn; two layings of the
      // same line differ by under two sags.
      const sag = (PIECE_M * Math.max(...turnsOf(layout, whole).map(({ turn }) => turn)) * RAD_PER_DEG) / 8;
      for (const piece of inside(whole)) expect(Math.abs(heightAt(wide, piece.at.position[0]) - piece.at.position[1]), `${width}x${height}`).toBeLessThanOrEqual(2 * sag);
      expect(inside(wide).length, `${width}x${height}`).toBeGreaterThan(0);
    }
  });
  it('no corner: past the picture\'s side no two neighbours turn by more than the sharpest turn inside the picture', () => {
    for (const [layout, width, height] of WIDE) {
      const size = config.sizes[layout], turns = turnsOf(layout, ribbon(tonight(layout, width, height)));
      const inside = turns.filter(({ column }) => column > 0 && column < size.width), past = turns.filter(({ column }) => column <= 0 || column >= size.width);
      expect(past.length, `${width}x${height}`).toBeGreaterThan(0);
      expect(Math.max(...past.map(({ turn }) => turn)), `${width}x${height}`).toBeLessThanOrEqual(Math.max(...inside.map(({ turn }) => turn)));
    }
  });
  it('past a seen side the line comes level: the outermost piece lies flatter than the piece at the picture\'s side', () => {
    for (const [layout, width, height] of WIDE) {
      const size = config.sizes[layout], pieces = ribbon(tonight(layout, width, height)), half = (size.width * mPerPxOf(layout)) / 2;
      const atWest = pieces.find((piece) => endsOf(piece)[1] >= -half)!, atEast = [...pieces].reverse().find((piece) => endsOf(piece)[0] <= half)!;
      expect(Math.abs(pieces[0].at.rotation[2]), `${width}x${height}`).toBeLessThan(Math.abs(atWest.at.rotation[2]));
      expect(Math.abs(pieces[pieces.length - 1].at.rotation[2]), `${width}x${height}`).toBeLessThan(Math.abs(atEast.at.rotation[2]));
    }
  });
  it('a polar night on a wide window: the held glow stands east of every piece, so no gold stands on the longer run', () => {
    const polar: SceneValues = { get: (name) => (name === 'sun.next' ? { raw: 'sunrise' } : name === 'now.temp' ? { raw: 20 } : undefined), count: () => 0, ids: () => [] };
    for (const [layout, width, height] of WIDE) {
      const frame = tonight(layout, width, height, polar), pieces = ribbon(frame), glow = frame.objects.find((object) => object.id === 'tonight.sunrise')!;
      expect(glow.values.held, `${width}x${height}`).toBe(true);
      expect(glow.at.position[0], `${width}x${height}`).toBeGreaterThanOrEqual(endsOf(pieces[pieces.length - 1])[1]);
      expect(columnOf(frame, layout, glow.at.position[0]), `${width}x${height}`).toBeGreaterThan(width);
    }
  });
});
