// COLD'S SEA SMOKE, the far box (the vapour's ask and its word of Dec 8, 2026, 5:20 and 5:27 PM MT; the lead's of 5:23 PM: the box is
// the stage's to set). As handed before, the smoke was a level bar from 0 to 2 degrees over the horizon. It stays 60 m away, 100
// degrees wide, straight ahead, and stands from 0.6 degrees under the horizon to 3.2 over it, 0.06 of its distance deep: the tufts'
// top by the crystal's scale on Showcase Cold (src/scenes/cold/settings.ts, `SEA_SMOKE`). By these numbers and not by the setting's own.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const RAD = Math.PI / 180;
/** A far box's width, height and depth in metres: by its width across, its two heights over the horizon and its distance. */
const far = (widthDeg: number, lowDeg: number, highDeg: number, distanceM: number, depthShare: number) => [2 * distanceM * Math.tan((widthDeg / 2) * RAD), distanceM * (Math.tan(highDeg * RAD) - Math.tan(lowDeg * RAD)), distanceM * depthShare];
function boxOf(kind: string, id: string): number[] {
  const address = parseAddress(`/now?mode=capture&kind=${kind}`, config), size = config.sizes.desktop;
  const frame = stageFrame({ address, format: { layout: 'desktop', width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null }, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config } as never);
  return [...frame.objects.find((one) => one.id === id)!.box].map((n) => Number(n.toFixed(9)));
}

describe('the far air of Cold and Hot', () => {
  // RESTATED (the vapour's builder, Dec 11, 2026, under order 278: a line that pins an old number): the box was -0.6 to 3.2 degrees; it is
  // -2.5 to 5.5 (src/scenes/cold/settings.ts, SEA_SMOKE, where the reasons stand). Width, distance and depth are as they were.
  it('Cold\'s sea smoke: 100 degrees wide, 2.5 under the horizon to 5.5 over it, 60 m away, 0.06 of that deep', () => { expect(boxOf('cold', 'world.sea-smoke')).toEqual(far(100, -2.5, 5.5, 60, 0.06).map((n) => Number(n.toFixed(9)))); });
  // HOT'S HAZE (the lead's ruling of Dec 8, 2026, 5:23 and 5:26 AM MT, and its word of 5:36 PM: its own commit behind Cold's).
  // RESTATED the same day: the box was -0.28 to 2.2 degrees; it is -3 to 3 (src/scenes/hot/settings.ts, HAZE).
  // RESTATED Dec 12, 2026 (a line that pins an old number): the box was -3 to 3 degrees; it is -4.5 to 1.8 (the steam on the water under the line).
  it('Hot\'s haze: 100 degrees wide, 4.5 under the horizon to 1.8 over it, 20 m away, 0.06 of that deep', () => { expect(boxOf('hot', 'world.haze')).toEqual(far(100, -4.5, 1.8, 20, 0.06).map((n) => Number(n.toFixed(9)))); });
});
