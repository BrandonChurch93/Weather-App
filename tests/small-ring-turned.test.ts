// THE HOURS TURNED: THE RING KEEPS THE HOURS OF THE TIME NOW (kit/spec/MOTION.md 9.5: "The ring's glass does not turn
// and the hours keep their clock positions"). While the hand turns the hours the frame's instant is the sky's; the ring
// reads its own (the seam `SceneInput.ring`), which the runtime hands as the time now (`ringTurnedBack`).
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { ringTurnedBack } from '../src/capture/drawn';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { KIND_VALUE, SHOWCASE_KIND } from '../src/scenes/settings';
import { RING_PART_NAME } from '../src/world/small/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const HOUR_MS = 3600000, NOW = Date.parse(config.showcase.moment);
const CODES = ['I01', 'I03', 'I06', 'I07', 'I09', 'I12', 'I17', 'I27', 'I25', 'I02', 'I12', 'I06', 'I05', 'I11'];
const values = { get: (name: string) => { const hour = /^hour\[(\d+)\]\.icon$/.exec(name); return hour ? { raw: CODES[Number(hour[1]) % CODES.length]! } : name === KIND_VALUE ? { raw: SHOWCASE_KIND } : undefined; }, count: () => 0, ids: () => [] };
/** iPhone Now staged with the sky `skyHours` on from now, the ring's instant as the runtime hands it (`handed`) or the frame's (main before). */
function staged(skyHours: number, handed: boolean): WorldFrame {
  const size = config.sizes.iphone, worldMs = NOW + skyHours * HOUR_MS, ms = handed ? ringTurnedBack(null, worldMs, skyHours) : null;
  return stageFrame({ address: parseAddress('/', config), format: { layout: 'iphone', width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null }, motionBars: 0, worldMs, place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 }, values: values as never, ...(ms === null ? {} : { ring: { worldMs: ms, utcOffsetMinutes: -360, values: values as never } }), ...(skyHours === 0 ? {} : { hourTouched: 12 }), config });
}
/** The code that stands at each of the twelve clock positions. */
const codesOf = (frame: WorldFrame): (string | null)[] => frame.objects.filter((object) => object.part === RING_PART_NAME && typeof object.values.hour === 'number').sort((a, b) => (a.values.hour as number) - (b.values.hour as number)).map((object) => (object.values.code as string | null) ?? null);

describe('the hours turned', () => {
  it('no hours turned and no move: the ring is asked nothing more', () => {
    expect(ringTurnedBack(null, NOW, 0)).toBeNull();
    expect(ringTurnedBack(NOW + 5, NOW + 7, 0)).toBe(NOW + 5);
  });
  it('hours turned: the ring\'s instant is the time now, in a move too', () => {
    expect(ringTurnedBack(null, NOW + 3 * HOUR_MS, 3)).toBe(NOW);
    expect(ringTurnedBack(null, NOW + 1.25 * HOUR_MS, 1.25)).toBe(NOW);
    expect(ringTurnedBack(NOW + 3 * HOUR_MS + 40, NOW + 3 * HOUR_MS, 3)).toBe(NOW + 40);
  });
  it('each hour keeps its clock position with the sky 3 hours on', () => {
    const rest = codesOf(staged(0, true));
    expect(rest).toHaveLength(12);
    expect(new Set(rest).size).toBeGreaterThan(6);
    expect(codesOf(staged(3, true))).toEqual(rest);
    // Main before (the ring read from the frame's instant): every hour stood 3 hours round the clock from its own.
    const before = codesOf(staged(3, false));
    expect(before).not.toEqual(rest);
    expect(before.map((_, at) => before[(at + 3) % 12])).toEqual(rest);
  });
});
