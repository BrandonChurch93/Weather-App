// Nothing seen inside the Moon's clear ball is a stand-in's. The ball reads the one picture behind it and bends it, so a
// stand-in drawn there was seen turned over, on the wrong side of the ball and small (the lead's ruling of Dec 8, 2026,
// 11:36 AM MT, on the lab look of the same morning). Since the lead's ruling of 6:36 PM MT the same day the three stars are
// BUILT glass, drawn after the ball (tests/stage-star.test.ts). Held here: on every layout the objects of the Moon's page
// that are seen inside the ball's outline are the three stars, each a built part's with a built row, and the stars have no
// line left in the stand-in's tables.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { builtParts } from '../src/world';
import { PART_COLOURS } from '../src/world/standin/settings';

const config = loadConfig();
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
const rows = (JSON.parse(readFileSync(join(__dirname, '..', 'parts/PARTS.json'), 'utf8')) as { parts: { name: string; state: string }[] }).parts;

describe('inside the Moon\'s clear ball', () => {
  it('no stand-in stands: every object seen inside the ball\'s outline is a built part\'s', () => {
    for (const layout of LAYOUTS) {
      const address = parseAddress('/moon?mode=capture', config);
      const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final' as const, capture: true, diagnostic: null };
      const frame = stageFrame({ address, format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
      const ball = frame.objects.find((object) => object.id === 'moon.ball')!;
      const [eyeX, eyeY, eyeZ] = frame.camera.position, [ballX, ballY, ballZ] = ball.at.position;
      const inside = frame.objects.filter((object) => {
        if (object === ball) return false;
        // Where the eye's line to the object's middle crosses the ball's own plane.
        const [x, y, z] = object.at.position, share = (eyeZ - ballZ) / (eyeZ - z);
        return z > ballZ - ball.box[2] && Math.hypot(eyeX + (x - eyeX) * share - ballX, eyeY + (y - eyeY) * share - ballY) < ball.box[0] / 2;
      });
      // Three stars, and a fourth on iPhone (`MOON_STARS_PHONE`).
      expect(inside.map((object) => object.part), layout).toEqual(Array.from({ length: layout === 'iphone' ? 4 : 3 }, () => 'moon-stars'));
      for (const object of inside) {
        expect(builtParts(), `${layout} ${object.id}`).toContain(object.part);
        expect(rows.find((row) => row.name === object.part)?.state, `${layout} ${object.id}`).toBe('built');
      }
    }
  });

  it('the stars have no entry left in the stand-in\'s tables', () => {
    expect(Object.keys(PART_COLOURS)).not.toContain('moon-stars');
  });
});
