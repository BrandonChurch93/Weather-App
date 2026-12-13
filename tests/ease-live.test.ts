// A changed answer on a Live page (src/data/easeLive.ts): the raw numbers the stage reads go from the old answer to
// the new one over EASE_MS; the words are the new answer's at once. Held here: nothing moves in one frame, a compass
// bearing goes round by the shorter way, a first arrival and a change of place are not eased, a made page is never
// eased, and every raw number the stage reads off the values is on the list.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { EASED, EASE_MS, between, createEaser } from '../src/data/easeLive';
import { createSource } from '../src/data/source';
import { AIR_FROM_VALUES } from '../src/scenes/now/settings';

type Got = { text: string; spoken: string; raw: string | number | boolean | null };
const slot = (raws: Record<string, number | string>) => Object.freeze({ get: (name: string): Got | undefined => (name in raws ? { text: `${raws[name]}`, spoken: `${raws[name]}`, raw: raws[name]! } : undefined), mode: 'live' });

describe('a changed answer on a Live page', () => {
  // Restated Dec 12, 2026: this test's example was the needle's number (pres.value: 29.9 to 30.1, a step under 0.2 * 0.09).
  // The needle now moves itself (MOTION 6.3, needle.tap) and pres.value is out of EASED; the same is held on the water's number.
  it('the water\'s number goes from the old answer to the new over EASE_MS, never in one frame, and the words are the new at once', () => {
    const ease = createEaser();
    expect(ease(slot({ 'hum.value': 40 }), 1000, 'denver-co').get('hum.value')?.raw).toBe(40);
    const next = slot({ 'hum.value': 60 });
    const seen: number[] = [];
    for (let ms = 5000; ms <= 5000 + EASE_MS; ms += 100) {
      const got = ease(next, ms, 'denver-co').get('hum.value')!;
      expect(got.text).toBe('60');
      seen.push(got.raw as number);
    }
    expect(seen[0]).toBe(40);
    expect(seen[seen.length - 1]).toBe(60);
    for (let i = 1; i < seen.length; i += 1) {
      expect(seen[i]!).toBeGreaterThanOrEqual(seen[i - 1]!);
      expect(seen[i]! - seen[i - 1]!).toBeLessThan(20 * 0.09);
    }
    // Settled: the slot handed back is the source's own again.
    expect(ease(next, 5000 + EASE_MS + 1, 'denver-co')).toBe(next);
  });

  it('the needle\'s number is the new answer in the frame it comes: the needle moves itself (MOTION 6.3, needle.tap)', () => {
    const ease = createEaser();
    expect(EASED['pres.value']).toBeUndefined();
    expect(ease(slot({ 'pres.value': 29.9 }), 1000, 'denver-co').get('pres.value')?.raw).toBe(29.9);
    const next = slot({ 'pres.value': 30.1 });
    expect(ease(next, 5000, 'denver-co')).toBe(next);
    expect(ease(next, 5000, 'denver-co').get('pres.value')?.raw).toBe(30.1);
  });

  it('a bearing goes round by the shorter way: 350 to 10 passes through north, not through south', () => {
    expect(between(350, 10, 0.5, 'turn')).toBeCloseTo(0, 6);
    expect(between(10, 350, 0.5, 'turn')).toBeCloseTo(0, 6);
    expect(between(90, 180, 0.5, 'turn')).toBeCloseTo(135, 6);
    expect(between(0, 100, 0, 'line')).toBe(0);
    expect(between(0, 100, 1, 'line')).toBe(100);
  });

  it('a second change mid-way starts from where the number stands', () => {
    const ease = createEaser();
    ease(slot({ 'hum.value': 20 }), 0, 'denver-co');
    ease(slot({ 'hum.value': 60 }), 1000, 'denver-co');
    const half = ease(slot({ 'hum.value': 60 }), 1000 + EASE_MS / 2, 'denver-co').get('hum.value')!.raw as number;
    expect(half).toBeCloseTo(40, 6);
    const turned = ease(slot({ 'hum.value': 30 }), 1000 + EASE_MS / 2, 'denver-co').get('hum.value')!.raw as number;
    expect(turned).toBeCloseTo(40, 6);
  });

  it('a first arrival, a change of place, a value that is no number and a name off the list are handed as they are', () => {
    const ease = createEaser();
    const first = slot({ 'wind.deg': 270 });
    expect(ease(first, 0, 'denver-co')).toBe(first);
    const other = slot({ 'wind.deg': 90, 'now.condition': 'Clear' });
    expect(ease(other, 100, 'miami-fl')).toBe(other);
    const words = slot({ 'wind.deg': 90, 'now.condition': 'Rain' });
    expect(ease(words, 200, 'miami-fl')).toBe(words);
  });

  it('every raw number the stage reads off the values is eased, but the needle\'s, which moves itself', () => {
    const read = [...Object.entries(AIR_FROM_VALUES).filter(([field]) => field !== 'snowWord').flatMap(([, names]) => [...names]), 'wind.deg', 'hum.value'];
    for (const name of read) expect(EASED[name], name).toBeDefined();
  });

  it('a made page is never eased: the same slot comes back frame after frame', async () => {
    const config = loadConfig();
    const address = parseAddress('/?mode=capture', config);
    const source = createSource(config, address, { shipped: async () => null, shippedBytes: async () => null });
    const a = source.values(address, 1000);
    expect(source.values(address, 1016)).toBe(a);
  });
});
