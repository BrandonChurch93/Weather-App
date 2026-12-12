// The Sun at night (kit/spec/SCREENS.md, Sun: "The glass sun stands on the arch at the share of the day that has passed; at
// night it rests under the water line at the foot it will rise from"). From sunset to sunrise the values give the next sunrise
// and the last sunset (check 21), so the set is before the rise. Found on a Live page at 1:17 AM, Dec 12, 2026: the sun stood at
// the top of its path, as with no value at all. A first form: the water hides nothing, so at night no sun is staged.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import type { WorldFormat, WorldFrame, WorldObject } from '../src/core/frame';
import { createSource } from '../src/data/source';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';

const ROOT = join(__dirname, '..');
const config = loadConfig();
const MOMENT = Date.parse(config.showcase.moment);
const HOUR_MS = 3_600_000;

const staged = (values: unknown, worldMs: number): WorldFrame => {
  const at = config.sizes.desktop;
  const format: WorldFormat = { layout: 'desktop', width: at.width, height: at.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return stageFrame({ address: parseAddress('/sun?size=desktop', config), format, motionBars: 0, worldMs, place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: values as never, config });
};
const sunOf = (frame: WorldFrame): WorldObject | undefined => frame.objects.find((one) => one.id === 'sun.arch.sun');
const archOf = (frame: WorldFrame): WorldObject[] => frame.objects.filter((one) => one.part === 'arch');
const valuesOf = (rise: number, set: number) => ({ get: (name: string) => (name === 'sun.rise' ? { raw: rise, text: '' } : name === 'sun.set' ? { raw: set, text: '' } : undefined), ids: () => [] });

describe('Sun: at night the glass sun rests under the water line, so none is staged', () => {
  it('after sunset and before sunrise no sun stands and the arch does; by day and with no value as before', () => {
    // Evening: the last sunset 2 h ago, the next sunrise in 7 h. Small hours: the last sunset 8 h ago, the next sunrise in 1 h.
    for (const [setAgo, riseIn] of [[2, 7], [8, 1]] as const) {
      const frame = staged(valuesOf(MOMENT + riseIn * HOUR_MS, MOMENT - setAgo * HOUR_MS), MOMENT);
      expect(sunOf(frame)).toBeUndefined();
      expect(frame.objects.some((one) => one.part === 'arch-sun')).toBe(false);
      expect(archOf(frame).length).toBe(archOf(staged(null, MOMENT)).length);
    }
    const day = sunOf(staged(valuesOf(MOMENT - 3 * HOUR_MS, MOMENT + 9 * HOUR_MS), MOMENT))!;
    expect((day.values as { share: number | null }).share).toBeCloseTo(0.25, 9);
    expect(day.at.position[1] - day.box[1] / 2).toBeGreaterThan(0);
    const none = sunOf(staged(null, MOMENT))!;
    expect((none.values as { share: number | null }).share).toBe(null);
    expect(none.at.position[1]).toBeGreaterThan(day.at.position[1]);
  });

  it.skipIf(!existsSync(join(ROOT, 'data', 'showcase', 'day', 'manifest.json')))('the made day: on the arch at 7:42 PM, none at 11:00 PM and at 3:00 AM', async () => {
    const at = async (query: string) => {
      const address = parseAddress(`/sun?mode=capture${query}`, config);
      const source = createSource(config, address, {
        shipped: async (file) => (existsSync(join(ROOT, file)) ? JSON.parse(readFileSync(join(ROOT, file), 'utf8')) : null),
        shippedBytes: async (file) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null),
      });
      await source.load(address);
      return sunOf(staged(source.values(address, MOMENT, null), MOMENT));
    };
    const evening = (await at(''))!;
    expect((evening.values as { share: number }).share).toBeGreaterThan(0.93);
    expect((evening.values as { share: number }).share).toBeLessThan(0.96);
    expect(evening.at.position[1] - evening.box[1] / 2).toBeGreaterThan(0);
    // The address's own clock (`time=`), as a visitor or the film sets it: the values then give the night's two times.
    for (const clock of ['23:00', '03:00']) expect(await at(`&time=${clock}`), clock).toBeUndefined();
  });
});
