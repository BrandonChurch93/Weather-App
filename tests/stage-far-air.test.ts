// HOT'S HAZE AND COLD'S SEA SMOKE, the far boxes (the lead's ruling of Dec 8, 2026, 5:23 and 5:26 AM MT, on the vapour's four
// sheets). As handed before, Hot's streak lay on the near water left of centre and on iPhone crossed the hour ring's lower left;
// Cold's bar ran behind the ring and the crystal across iPhone's frame. Hot's haze is now a far box as the smoke is: 20 m away,
// from 0.28 degrees under the horizon to 2.2 over it; Cold's smoke stays 60 m away, from 0.6 under to 3.2 over. Both 100 degrees
// wide, straight ahead, 0.06 of their distance deep. One line a box, by the ruled numbers and not by the settings' own.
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

describe('the far air of Hot and of Cold', () => {
  it('Hot\'s haze: 100 degrees wide, 0.28 under the horizon to 2.2 over it, 20 m away, 0.06 of that deep', () => { expect(boxOf('hot', 'world.haze')).toEqual(far(100, -0.28, 2.2, 20, 0.06).map((n) => Number(n.toFixed(9)))); });
  it('Cold\'s sea smoke: 100 degrees wide, 0.6 under the horizon to 3.2 over it, 60 m away, 0.06 of that deep', () => { expect(boxOf('cold', 'world.sea-smoke')).toEqual(far(100, -0.6, 3.2, 60, 0.06).map((n) => Number(n.toFixed(9)))); });
});
