// This week's pillars follow the highs (kit/spec/SCREENS.md, This week: "Pillar height follows the high. Test: for any
// two days, the pillar of the warmer high is not shorter."). src/data/weekHeights.ts holds the rule, read off the
// approved Desktop picture; src/scenes/week/index.ts stands the pillars by it from the values' own `day[k].high`.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { createSource, type SourceValues } from '../src/data/source';
import { PILLAR_LEAST_SHARE, pillarShares } from '../src/data/weekHeights';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { HEIGHT_SHARES } from '../src/scenes/week/settings';

const ROOT = join(__dirname, '..');
const config = loadConfig();
const DAY_MS = Date.parse(config.showcase.moment);
const DAYS = 7;

async function weekOf(query: string): Promise<SourceValues> {
  const address = parseAddress(`/week?mode=capture${query}`, config);
  const source = createSource(config, address, {
    shipped: async (file) => (existsSync(join(ROOT, file)) ? JSON.parse(readFileSync(join(ROOT, file), 'utf8')) : null),
    shippedBytes: async (file) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null),
  });
  await source.load(address);
  return source.values(address, DAY_MS, null);
}
const staged = (values: unknown): WorldFrame => {
  const at = config.sizes.desktop;
  const format: WorldFormat = { layout: 'desktop', width: at.width, height: at.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return stageFrame({ address: parseAddress('/week?size=desktop', config), format, motionBars: 0, worldMs: DAY_MS, place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: values as never, config });
};
const heightsOf = (frame: WorldFrame): number[] => frame.objects.filter((one) => one.part === 'pillars').map((one) => one.box[1]);
const valuesOf = (highs: readonly (number | null)[]) => ({ get: (name: string) => { const found = /^day\[(\d+)\]\.high$/.exec(name); const high = found ? highs[Number(found[1])] : null; return typeof high === 'number' ? { raw: high, text: `${high}°` } : undefined; }, ids: () => [] });

describe('This week: the pillars follow the highs', () => {
  it('the rule gives the approved picture\'s shares from the made day\'s highs, to the 0.02 they were measured to', () => {
    const shares = pillarShares([84, 86, 88, 91, 85, 74, 79])!;
    shares.forEach((share, day) => expect(Math.abs(share - HEIGHT_SHARES[day]!)).toBeLessThanOrEqual(0.02));
  });

  it('a warmer day is never shorter, equal highs stand alike, the warmest stands whole and none under the least', () => {
    const weeks = [[36, 36, 39, 50, 44, 50, 50], [10, 95, 40, 60, 60, -5, 72], [70, 70, 70, 70, 70, 70, 70], [51, 50, 50, 50, 50, 50, 50], [80, null, 60, 61, null, 90, 75]];
    for (const week of weeks) {
      const shares = pillarShares(week)!;
      expect(Math.max(...shares)).toBe(1);
      expect(Math.min(...shares)).toBeGreaterThanOrEqual(PILLAR_LEAST_SHARE - 1e-9);
      week.forEach((a, i) => week.forEach((b, j) => {
        if (a === null || b === null) return;
        if (a > b) expect(shares[i]!).toBeGreaterThanOrEqual(shares[j]!);
        if (a === b) expect(shares[i]!).toBe(shares[j]!);
      }));
    }
    // The real week this was found on (Denver, Dec 12, 2026): Thursday at 50 stood shortest beside Tuesday at 50 standing tallest.
    const real = pillarShares([36, 36, 39, 50, 44, 50, 50])!;
    expect(real[3]).toBe(1);
    expect(real[5]).toBe(1);
    expect(real[0]).toBeLessThan(real[2]!);
    // One degree apart is a small step, not the whole range.
    expect(pillarShares([51, 50, 50, 50, 50, 50, 50])![1]).toBeGreaterThan(0.95);
    // A week further apart than the picture's 17 degrees: its coolest day stands at the least.
    expect(Math.min(...pillarShares([10, 95, 40, 60, 60, -5, 72])!)).toBeCloseTo(PILLAR_LEAST_SHARE, 9);
    expect(pillarShares([null, null, undefined])).toBeNull();
  });

  it('the stage stands the pillars by the values\' highs; with no values the picture\'s shares, as before', () => {
    const before = heightsOf(staged(null)), tallest = Math.max(...before);
    expect(before.length).toBe(DAYS);
    before.forEach((height, day) => expect(height / tallest).toBeCloseTo(HEIGHT_SHARES[day]!, 9));
    const real = [36, 36, 39, 50, 44, 50, 50];
    const frame = staged(valuesOf(real)), heights = heightsOf(frame);
    expect(Math.max(...heights)).toBeCloseTo(tallest, 9);
    real.forEach((a, i) => real.forEach((b, j) => { if (a > b) expect(heights[i]!).toBeGreaterThan(heights[j]!); if (a === b) expect(heights[i]!).toBe(heights[j]!); }));
    // Each icon stands over its own pillar's top, as before.
    const icons = frame.objects.filter((one) => one.part === 'small-icons');
    icons.forEach((icon, day) => { expect(icon.at.position[1]).toBeGreaterThan(heights[day]!); expect((icon.values as { overTopM?: number }).overTopM).toBe(heights[day]); });
  });

  it.skipIf(!existsSync(join(ROOT, 'data', 'showcase', 'day', 'manifest.json')))('the made day stands as its picture, to the 0.02 it was measured to', async () => {
    const values = await weekOf('');
    const highs = Array.from({ length: DAYS }, (_, day) => Number(values.get(`day[${day}].high`)?.raw));
    expect(highs.map((high) => Math.round(high))).toEqual([84, 86, 88, 91, 85, 74, 79]);
    const heights = heightsOf(staged(values)), tallest = Math.max(...heights);
    heights.forEach((height, day) => expect(Math.abs(height / tallest - HEIGHT_SHARES[day]!)).toBeLessThanOrEqual(0.02));
  });
});
