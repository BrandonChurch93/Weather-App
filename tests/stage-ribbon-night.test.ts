// Tonight's ribbon where the night holds no sunrise (row 533, the lead's D905 of Dec 13, 2026): a dress has one colour for its own
// lights, and the ribbon's was the sunrise's gold, so at Utqiagvik in December a gold bead walked a tube that holds no gold (MOTION
// 7.3 gives gold to the sunrise alone). The tube is then dressed with the bead's night colour (`RIBBON.bead.rgb`).
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { ribbonBead, ribbonGlow, ribbonGold } from '../src/world/stage';
import { RIBBON } from '../src/world/stage/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];

/** Tonight's frame with these raw values beside one of the ribbon's own (the forecast came) and an icon for every hour. */
function tonight(layout: Layout, raws: Record<string, number | string>): WorldFrame {
  const size = config.sizes[layout];
  const values: SceneValues = { get: (name) => (name in raws ? { raw: raws[name] } : name === 'now.temp' ? { raw: 20 } : /^hour\[(\d+)\]\.icon$/.test(name) ? { raw: 'I06' } : undefined), count: () => 0, ids: () => [] };
  return stageFrame({
    address: parseAddress('/tonight', config),
    format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'utqiagvik-ak', latDeg: 71.2906, lonDeg: -156.7886, heightM: 3, utcOffsetMinutes: -540 },
    values,
    config,
  });
}
const sunriseOf = (frame: WorldFrame) => frame.objects.find((object) => object.part === RIBBON.glow.part);
const piecesOf = (frame: WorldFrame) => frame.objects.filter((object) => object.part === RIBBON.part);
const hoursOf = (frame: WorldFrame) => frame.objects.filter((object) => object.part === RIBBON.bead.hours);

describe('Tonight\'s ribbon: the colour of its own lights where the night holds no sunrise', () => {
  it('the bead\'s night colour is a pale blue, not the gold, and each of its three is a share', () => {
    const [r, g, b] = RIBBON.bead.rgb, [gr, , gb] = RIBBON.glow.rgb;
    for (const one of RIBBON.bead.rgb) { expect(one).toBeGreaterThan(0); expect(one).toBeLessThanOrEqual(1); }
    expect(b).toBeGreaterThan(g);
    expect(g).toBeGreaterThan(r);
    expect(gr).toBeGreaterThan(gb); // the gold is the other way round
    expect(r).toBeGreaterThan(0.3); // pale: no deep blue
    expect(r).toBeLessThan(0.55); // at 0.55 0.7 1 the bead read grey white on the night tube
  });

  it('the gold is the tube\'s where a sunrise stands on the run, and not where none is handed or it is held at the run\'s end', () => {
    expect(ribbonGold(undefined)).toBe(false);
    expect(ribbonGold({ values: { held: true } })).toBe(false);
    expect(ribbonGold({ values: { held: false } })).toBe(true);
    expect(ribbonGold({ values: {} })).toBe(true);
  });

  it('a polar night: no gold on the tube, the bead walks on, and the tube is not the gold\'s', () => {
    for (const layout of LAYOUTS) {
      const frame = tonight(layout, { 'sun.next': 'sunrise' });
      const sunrise = sunriseOf(frame), pieces = piecesOf(frame), hours = hoursOf(frame);
      expect(pieces.length, layout).toBeGreaterThan(0);
      expect(hours.length, layout).toBeGreaterThan(0);
      expect(ribbonGold(sunrise), layout).toBe(false);
      expect(ribbonGlow(pieces, sunrise, 0), layout).toEqual([]);
      expect(ribbonBead(pieces, hours, 0.3), layout).toHaveLength(1);
    }
  });

  it('a night with a sunrise 9 hours on: the tube is the gold\'s and the gold stands on it', () => {
    for (const layout of LAYOUTS) {
      const frame = tonight(layout, { 'sun.next': 'sunrise', 'sun.rise': Date.parse(config.showcase.moment) + 9 * 3600000 });
      const sunrise = sunriseOf(frame);
      expect(ribbonGold(sunrise), layout).toBe(true);
      expect(ribbonGlow(piecesOf(frame), sunrise, 0).length, layout).toBeGreaterThan(0);
    }
  });
});
