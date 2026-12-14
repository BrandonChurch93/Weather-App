// The Haze band where the hour ring stands (iPad and iPhone; the lead's D1736, 2, D1756, D1760 and the lead's word of
// Dec 14, 2026, 8:11 AM MT). Held here: on Desktop the band's object says nothing of the ring; on iPad and iPhone it
// names the ring's two side seats on its card (`gap`), and that place, seen through the frame's camera, is the ring's
// side to within a px; the clearing has a reach; and the part's text leaves the band out about that place.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { BAND } from '../src/scenes/haze/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { HAZE_FRAG } from '../src/world/haze';
import { HAZE } from '../src/world/haze/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const camera = config.camera as unknown as { focalPx: Record<Layout, number>; ring: Record<Layout, { seen: { radiusPx: number } | null }> };
const now = (layout: Layout): WorldFrame => {
  const format: WorldFormat = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return stageFrame({ address: parseAddress('/?kind=haze', config), format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
};
const band = (frame: WorldFrame) => frame.objects.find((object) => object.part === HAZE.part)!;

describe('haze-ring-band', () => {
  it('on Desktop, where no hour ring stands, the band says nothing of one', () => {
    expect(band(now('desktop')).values.gap).toBeUndefined();
  });

  it.each(['ipad', 'iphone'] as const)('on %s the band names the ring\'s two side seats on its card, and that place is the ring\'s side as the camera sees it', (layout) => {
    const frame = now(layout), object = band(frame), gap = object.values.gap as unknown as number[];
    expect(gap).toHaveLength(4);
    const depth = frame.camera.position[2] - object.at.position[2];
    const seenPx = (frame.camera.focalPx * gap[0]! * object.box[0]) / depth;
    const ringPx = camera.ring[layout].seen!.radiusPx * (frame.camera.focalPx / camera.focalPx[layout]);
    expect(Math.abs(seenPx - ringPx)).toBeLessThan(1);
    // The clearing's reach across, px of the frame: the row's share of the ring's radius.
    expect((frame.camera.focalPx * object.box[0]) / gap[2]! / depth).toBeCloseTo(BAND.ring[0] * ringPx, 0);
    // The band's share outside the ball, where the ring stands: a share, less than the open frame's whole. Across the body: a share, the whole at most.
    // Restated Dec 14, 2026, 9:19 AM MT (the lead's D1788: nearer the picture's disc): before, both were under 1; the draw across the body is now whole.
    expect(object.values.share).toBeGreaterThan(0); expect(object.values.share).toBeLessThan(1);
    expect(object.values.disc).toBeGreaterThan(0); expect(object.values.disc).toBeLessThanOrEqual(1);
    // It stands inside the card, and its reach up is the same length as its reach across.
    expect(Math.abs(gap[1]!)).toBeLessThan(HAZE.tall / 2);
    expect(object.box[1] / gap[3]!).toBeCloseTo(object.box[0] / gap[2]!, 6);
  });

  it('where the ring stands the band\'s line through the disc is level, and the glass about the body keeps a share of its own', () => {
    // The draw across the disc reads the band at the disc's own middle all the way across: one height, so a level line.
    expect(HAZE_FRAG).toContain('if (uDisc.w > 0.0 && uGap.z > 0.0) x -= (gl_FragCoord.x - uDisc.x) * dFdx(x);');
    expect(HAZE_FRAG).toContain(`mix(${HAZE.disc.most} * (uGap.z > 0.0 ? ${HAZE.ringGlass} : 1.0), ${HAZE.disc.body.most}, body)`);
    expect(HAZE.ringGlass).toBeGreaterThan(0); expect(HAZE.ringGlass).toBeLessThan(1);
  });

  it('the part\'s text leaves the band out about that place, from the setting\'s share of the reach outward, and only where a reach is told', () => {
    expect(HAZE_FRAG).toContain('uniform vec4 uBand, uDisc, uGap;');
    expect(HAZE_FRAG).toContain(`if (uGap.z > 0.0) fade *= smoothstep(${HAZE.seat}, 1.0, length((vec2(abs(vUv.x - 0.5), (vUv.y - 0.5) * uBand.y) - uGap.xy) * uGap.zw));`);
  });
});
