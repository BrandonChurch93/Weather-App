// The reader of the drops falling in a frame (./rain-alive.ts; kit/spec/MOTION.md 12.12: in a recorded sweep "the count of
// falling drops never falls to zero"; the lead's ruling of Dec 8, 2026, 2:42 PM MT). Red first on a made record with no
// births: there the reader says 0, and the test MOTION asks (the least over the record is over 0) fails.
import { describe, expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { RAIN } from '../src/world/weather/settings';
import { type AliveFrame, dropsFalling, leastFalling } from './rain-alive';

const LOOP_S = 8;
const object = (part: string, position: readonly [number, number, number], box: readonly [number, number, number], values: Record<string, unknown> = {}): WorldObject =>
  ({ id: `world.${part}`, part, unit: 'm', at: { position, rotation: [0, 0, 0], scale: 1 }, box, values }) as unknown as WorldObject;
const rain = (values: Record<string, unknown> = {}) => object('rain', [0, 0.115, 0], [0.6, 0.23, 0.3], values);
const frame = (objects: WorldObject[], motionBars: number, layout: AliveFrame['layout'] = 'iphone', level: AliveFrame['level'] = 'high'): AliveFrame => ({ objects, layout, level, motionBars, loopSeconds: LOOP_S });
/** A made record: a sweep's frames through one loop and a little more, every twelfth of a bar. */
const record = (objects: WorldObject[], layout: AliveFrame['layout'] = 'iphone', level: AliveFrame['level'] = 'high') => Array.from({ length: 30 }, (_, n) => frame(objects, n / 12, layout, level));

describe('the drops falling in a frame', () => {
  it('says 0 on every frame of a record with no births, so MOTION 12.12\'s test fails there', () => {
    // The births stopped a whole loop ago: every drop that was in the air has landed.
    const none = record([rain({ bornStoppedBeats: 8 })]);
    for (const one of none) expect(dropsFalling(one)).toBe(0);
    expect(leastFalling(none)).toBe(0);
    expect(leastFalling(none) > 0).toBe(false); // the test of 12.12, red on this record
    // A frame that holds no rain object at all counts none.
    expect(dropsFalling(frame([object('glass', [0, 0.3, 0], [0.6, 0.3, 0.3])], 0.5))).toBe(0);
    expect(leastFalling([])).toBe(Infinity);
  });

  it('counts drops on every frame of a rain that is born all along, on every layout and level, and fewer where the level or the rate keeps fewer', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) for (const level of ['high', 'medium', 'low'] as const) {
      expect(leastFalling(record([rain()], layout, level)), `${layout} ${level}`).toBeGreaterThan(0);
    }
    const at = (values: Record<string, unknown>, level: AliveFrame['level'] = 'high') => dropsFalling(frame([rain(values)], 0.5, 'desktop', level));
    expect(at({}, 'low')).toBeLessThan(at({}, 'high')); // the level's share of the count
    expect(at({ rateMmH: 0.5 })).toBeLessThan(at({ rateMmH: RAIN.rate.listMmH })); // a lighter rate keeps fewer slots
    expect(at({ rateMmH: RAIN.rate.listMmH })).toBe(at({})); // the list's own rate is the list
    // Reduced motion keeps half the count falling (law M10), never none.
    const whole = frame([rain()], 0.5, 'desktop'), reduced = { ...whole, reducedMotion: true };
    expect(dropsFalling(reduced)).toBeGreaterThan(0); expect(dropsFalling(reduced)).toBeLessThan(dropsFalling(whole));
  });

  it('thins to none as a stop ages and never before the last drop has landed, and counts a fall that lands nowhere at the sea', () => {
    // Just stopped: the drops in the air finish their fall (MOTION 9.2), so the count is the whole rain's less the ones still hanging.
    const whole = dropsFalling(frame([rain()], 0.5)), justStopped = dropsFalling(frame([rain({ bornStoppedBeats: 0.7 })], 0.5));
    expect(justStopped).toBeGreaterThan(0); expect(justStopped).toBeLessThanOrEqual(whole);
    let last = whole;
    for (const beats of [0.7, 1, 1.5, 2, 3]) { const now = dropsFalling(frame([rain({ bornStoppedBeats: beats })], 0.5)); expect(now).toBeLessThanOrEqual(last); last = now; }
    expect(last).toBe(0); // three beats after the stop the longest fall has landed
    // Begun a moment ago: none has let go yet; begun long ago: the whole rain.
    expect(dropsFalling(frame([rain({ bornStartedBeats: 0.2 })], 0.5))).toBe(0);
    expect(dropsFalling(frame([rain({ bornStartedBeats: 8 })], 0.5))).toBe(whole);
    // Under a funnel with the hour ring the fall lands nothing at the sea (`atSea` false) and still falls: its kept span's drops are counted.
    const fall = object('rain', [0.258, 0.115, 0], [0.084, 0.23, 0.066], { [RAIN.box.spans]: 1, [RAIN.box.share]: 0 });
    const ringed = [fall, object(RAIN.funnel.part, [0, 0.12, 0], [0.09, 0.24, 0.09]), object(RAIN.funnel.ringed.part, [0.2, 0.1, 0.3], [0.3, 0.3, 0.01])];
    expect(leastFalling(record(ringed, 'ipad'))).toBeGreaterThan(0);
    expect(dropsFalling(frame(ringed, 0.5, 'ipad'))).toBeLessThan(dropsFalling(frame([rain()], 0.5, 'ipad'))); // the span keeps a share of the row
    // A rain boxed whole lands on its box's floor and none at the sea: its drops fall through the box and are counted.
    const base = object('x', [0.2, 0.5, -0.1], [0.1, 0.2, 0.06]), boxed = object('rain', [0.2, 0.3, -0.1], [0.14, 0.2, 0.08], { [RAIN.box.share]: 1 });
    expect(leastFalling(record([base, boxed], 'desktop'))).toBeGreaterThan(0);
  });
});
