// The Haze band where the hour ring stands (iPad and iPhone; the lead's D1736, 2, D1756, D1760, D1788 and D1806, 4).
// Held here: on Desktop the band's object says nothing of the ring; on iPad and iPhone it says the ring stands, and
// there the part draws the band across the ball alone; the line through the disc is level on every layout.
// Added Dec 14, 2026, 10:48 AM MT (D1806, 4, the creep): the wisps in the cut.
// Restated Dec 14, 2026, 10:20 AM MT (the lead's D1806, 4: the level veil beside the ball read as a shadow across the
// ring; keep it inside the disc's width or drop it). Before: the band named the ring's two side seats on its card
// (`gap`, four numbers, the ring's side to within a px), a `share` outside the ball and a `disc` share, and the text
// held `uniform vec4 uBand, uDisc, uGap;` and the clearing's line `if (uGap.z > 0.0) fade *= smoothstep(...)`.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { HAZE_FRAG } from '../src/world/haze';
import { HAZE } from '../src/world/haze/settings';
import { MOTION } from '../src/world/shared/motion';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const now = (layout: Layout): WorldFrame => {
  const format: WorldFormat = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return stageFrame({ address: parseAddress('/?kind=haze', config), format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
};
const band = (frame: WorldFrame) => frame.objects.find((object) => object.part === HAZE.part)!;

describe('haze-ring-band', () => {
  it('on Desktop, where no hour ring stands, the band says nothing of one', () => {
    expect(band(now('desktop')).values.ring).toBeUndefined();
  });

  it.each(['ipad', 'iphone'] as const)('on %s the band says the hour ring stands', (layout) => {
    expect(band(now(layout)).values.ring).toBe(1);
  });

  it('the band\'s line through the disc is level, and the glass about the body keeps a share of its own where the ring stands', () => {
    // The draw across the disc reads the band at the disc's own middle all the way across: one height, so a level line.
    expect(HAZE_FRAG).toContain('if (uDisc.w > 0.0) x -= (gl_FragCoord.x - uDisc.x) * dFdx(x);');
    expect(HAZE_FRAG).toContain(`mix(${HAZE.disc.most} * uGlass, ${HAZE.disc.body.most}, body)`);
    expect(HAZE.ringGlass).toBeGreaterThan(0); expect(HAZE.ringGlass).toBeLessThan(1);
  });

  it('a wisp slides across the cut under the line at the near layer\'s own speed, one a loop at every wind', () => {
    // The lead's D1806, 4: the creep "must read at real speed in a clip". The cut reads the band at the disc's middle, so
    // nothing of the band slid across the disc. The wisp's phase stands still where the place across the disc is the
    // near layer's creep times the wind times the loop's share (the kit's 1% of the width a beat), and its wave is as
    // long as that creep in a loop, so the last frame of a loop is its first. It deepens and eases the cut by a share
    // of the cut itself and of what the cut leaves: none over the line, so the line stays level, and less where the cut is deep.
    const creep = HAZE.layers[0]!.creep * MOTION.loopBars * MOTION.beatsPerBar;
    expect(HAZE_FRAG).toContain(`cover *= (1.0 + ${HAZE.disc.wisp.share} * (${HAZE.disc.wisp.over} - cover) * sin(6.2831853 * (((vUv.x - 0.5) * uBand.x - x) / (${creep} * uBand.w) - loop) + `);
    expect(HAZE.disc.wisp.share).toBeGreaterThan(0); expect(HAZE.disc.wisp.share).toBeLessThanOrEqual(0.2);
  });

  it('the part\'s text holds no clearing of the ring\'s: the band is not drawn outside the ball there', () => {
    expect(HAZE_FRAG).toContain('uniform vec4 uBand, uDisc; uniform float uThick, uNight, uDrop, uGlass;');
    expect(HAZE_FRAG).not.toContain('uGap');
  });
});
