// TONIGHT'S TUBE ON THE NIGHT'S TEMPERATURE LINE (kit/spec/MOTION.md 7.3, Numbers and data and Tests: "The tube is lowest at the
// hour with the lowest temperature and its heights keep the order of the temperatures"). Held here: the rule itself
// (src/scenes/tonight/line.ts), the stage's tube and hours by it, and that the showcase night stands on the pictures' line.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { tubeLine, tubeTempNames } from '../src/scenes/tonight/line';
import { HOUR_POINTS, TITLE_HOURS, TUBE_ROWS, TUBE_TEMPS } from '../src/scenes/tonight/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
type Layout = (typeof LAYOUTS)[number];
/** Nights unlike the showcase's: cooling all night, warming all night, a warm middle, a flat one, a wide one, one a degree off the pictures'. */
const nights = (layout: Layout): number[][] => {
  const n = TUBE_TEMPS[layout].length, at = (f: (i: number) => number) => Array.from({ length: n }, (_, i) => f(i));
  return [at((i) => 80 - 3 * i), at((i) => 31 + 2.5 * i), at((i) => 50 + 12 * Math.sin((Math.PI * i) / (n - 1))), at(() => 44), at((i) => -10 + 9 * i), TUBE_TEMPS[layout].map((t, i) => t + (i === 1 ? 1 : 0))];
};
function staged(layout: Layout, temps: readonly number[] | null): WorldFrame {
  const names = tubeTempNames(layout);
  const size = config.sizes[layout];
  return stageFrame({
    address: parseAddress('/tonight', config),
    format: { layout, width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 },
    values: temps === null ? null : { get: (name: string) => { const at = names.indexOf(name as (typeof names)[number]); return at < 0 ? undefined : { text: '', spoken: '', raw: temps[at] }; }, count: () => 0, ids: () => [] },
    config,
  } as Parameters<typeof stageFrame>[0]);
}
/** The tube's height at x, metres: between the two pieces it lies between. */
function heightAt(frame: WorldFrame, x: number): number {
  const pieces = frame.objects.filter((object) => object.part === 'ribbon').sort((a, b) => a.at.position[0] - b.at.position[0]);
  let k = 0;
  while (k < pieces.length - 2 && x > pieces[k + 1].at.position[0]) k += 1;
  const [a, b] = [pieces[k].at.position, pieces[k + 1].at.position];
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
}
/** The most a straight piece's chord stands off the smooth line it is laid along, metres (a piece is 0.045 m long). */
const CHORD_M = 5e-4;
const hoursOf = (frame: WorldFrame) => frame.objects.filter((object) => object.part === 'hour-sculptures');

describe('Tonight\'s tube on the night\'s temperature line (MOTION 7.3)', () => {
  it('reads NOW and the hours the page writes', () => {
    expect(tubeTempNames('desktop')).toEqual(['now.temp', 'hour[2].temp', 'hour[4].temp', 'hour[6].temp', 'hour[8].temp', 'hour[10].temp', 'hour[12].temp', 'hour[14].temp', 'hour[16].temp']);
    expect(tubeTempNames('iphone')).toEqual(['now.temp', 'hour[5].temp', 'hour[8].temp', 'hour[11].temp', 'hour[14].temp']);
  });

  it('the showcase night, and a night with a temperature missing, stand on the pictures\' own line', () => {
    for (const layout of LAYOUTS) {
      const picture = TUBE_ROWS[layout];
      for (const temps of [TUBE_TEMPS[layout], TUBE_TEMPS[layout].map((t, i) => (i === 0 ? t + 0.004 : t)), TUBE_TEMPS[layout].map((t, i) => (i === 2 ? null : t)), []]) {
        const line = tubeLine(layout, temps);
        expect(line.under, layout).toEqual(picture.under);
        expect([line.left, line.right], layout).toEqual([picture.left, picture.right]);
        expect(line.lift.every((lift) => lift === 0), layout).toBe(true);
      }
    }
  });

  it('any other night: lowest at its coolest hour, no warmer hour lower, equal hours level, inside the pictures\' band', () => {
    for (const layout of LAYOUTS) {
      const picture = TUBE_ROWS[layout], low = Math.max(...picture.under), top = Math.min(...picture.under);
      for (const temps of nights(layout)) {
        const line = tubeLine(layout, temps), coolest = Math.min(...temps);
        temps.forEach((temp, i) => {
          if (temp === coolest) expect(line.under[i], `${layout} ${temps}`).toBeCloseTo(low, 9);
          expect(line.under[i], `${layout} ${temps}`).toBeGreaterThanOrEqual(top - 1e-9);
          expect(line.under[i], `${layout} ${temps}`).toBeLessThanOrEqual(low + 1e-9);
          temps.forEach((other, j) => {
            // Rows count down the frame: the warmer hour's row is not the greater.
            if (temp > other) expect(line.under[i], `${layout} ${temps}`).toBeLessThanOrEqual(line.under[j]);
            if (temp === other) expect(line.under[i], `${layout} ${temps}`).toBeCloseTo(line.under[j], 9);
          });
        });
      }
    }
  });

  it('a night that is not flat is not drawn flat, and a degree lifts the tube by no more than the pictures\' own', () => {
    for (const layout of LAYOUTS) {
      const picture = TUBE_ROWS[layout], shown = TUBE_TEMPS[layout];
      const most = (Math.max(...picture.under) - Math.min(...picture.under)) / (Math.max(...shown) - Math.min(...shown));
      for (const temps of nights(layout)) {
        const line = tubeLine(layout, temps), spread = Math.max(...temps) - Math.min(...temps), rise = Math.max(...line.under) - Math.min(...line.under);
        if (spread === 0) { expect(rise, layout).toBe(0); continue; }
        expect(rise, `${layout} ${temps}`).toBeGreaterThan(8);
        expect(rise / spread, `${layout} ${temps}`).toBeLessThanOrEqual(most + 1e-9);
      }
    }
  });

  it('an hour\'s label rides with its tube and stops at its ceiling', () => {
    for (const layout of LAYOUTS) {
      const tops = HOUR_POINTS[layout].map((point) => point[1]), highest = Math.min(...tops);
      for (const temps of nights(layout)) {
        const line = tubeLine(layout, temps);
        line.lift.forEach((lift, i) => {
          expect(lift, layout).toBeCloseTo(TUBE_ROWS[layout].under[i] - line.under[i], 9);
          expect(tops[i] - lift, `${layout} ${temps} hour ${i}`).toBeGreaterThanOrEqual((i < TITLE_HOURS[layout] ? tops[i] : highest) - 1e-9);
        });
      }
    }
  });

  it('the stage lays the tube by it: lowest under the coolest hour, the hours\' heights in the order of their temperatures', () => {
    for (const layout of LAYOUTS) {
      for (const temps of nights(layout).filter((night) => Math.max(...night) > Math.min(...night))) {
        const frame = staged(layout, temps), hours = hoursOf(frame);
        expect(hours).toHaveLength(temps.length);
        const heights = hours.map((hour) => heightAt(frame, hour.at.position[0]));
        expect(temps[heights.indexOf(Math.min(...heights))], `${layout} ${temps}`).toBe(Math.min(...temps));
        temps.forEach((temp, i) => temps.forEach((other, j) => { if (temp > other + 1e-6) expect(heights[i], `${layout} ${temps} ${i} over ${j}`).toBeGreaterThan(heights[j] - CHORD_M); }));
      }
    }
  });

  it('the stage on the showcase night, and with no values, is the pictures\' as before', () => {
    for (const layout of LAYOUTS) {
      const none = staged(layout, null), showcase = staged(layout, TUBE_TEMPS[layout]);
      expect(showcase.objects.filter((object) => object.part !== 'hour-sculptures').map((object) => [object.id, object.at.position]), layout).toEqual(none.objects.filter((object) => object.part !== 'hour-sculptures').map((object) => [object.id, object.at.position]));
      expect(hoursOf(showcase).map((hour) => hour.at.position), layout).toEqual(hoursOf(none).map((hour) => hour.at.position));
    }
  });
});
