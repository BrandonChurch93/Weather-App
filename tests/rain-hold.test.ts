// The rain's hold (the lead's order, Dec 5, 2026; kit/spec/MOTION.md 9.1, 9.2, law M11): `world.rain` stays staged
// `FALL_HELD_BEATS` after a weather with rain ends, and the held object carries what the rain's drawer reads
// (`rainBirths`): `born` 0 and `bornStoppedBeats`, so the drops born before the stop fall out and none is born after.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import type { SceneInput } from '../src/scenes/contract';
import { BORN_STARTED_VALUE, BORN_STOPPED_VALUE, BORN_VALUE, FALL_HELD_BEATS, FIRST_PLACE_AT } from '../src/scenes/settings';
import { rainBirths } from '../src/world/weather/births';
import { MOTION } from '../src/world/shared/motion';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const RAIN_ID = 'world.rain';
const RAINS = 'rainbow';
const DRY = 'sunny';
const LOOP_S = 16;
const SIZES = ['desktop', 'ipad', 'iphone'] as const;

const frameOf = (address: string, more: Partial<SceneInput> = {}, size: (typeof SIZES)[number] = 'desktop'): WorldFrame => {
  const parsed = parseAddress(address, config);
  return stageFrame({
    address: parsed,
    format: { layout: size, width: config.sizes[size].width, height: config.sizes[size].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values: null,
    config,
    ...more,
  });
};
const rainOf = (frame: WorldFrame) => frame.objects.find((object) => object.id === RAIN_ID);

describe("the rain's hold", () => {
  it('a dry kind stages no rain, and a kind with rain stages it whole', () => {
    expect(rainOf(frameOf(`/?kind=${DRY}`))).toBeUndefined();
    const rain = rainOf(frameOf(`/?kind=${RAINS}`))!;
    expect(rain.values[BORN_VALUE]).toBe(1);
    expect(rain.values[BORN_STOPPED_VALUE]).toBeUndefined();
    expect(rain.values[BORN_STARTED_VALUE]).toBeUndefined();
  });

  it('the rain stays staged through the hold after its weather ends, on every screen that shows rain and every layout, as the rainy kind staged it', () => {
    for (const size of SIZES) {
      // A screen whose approved picture shows no rain falling holds none (the lead's ruling narrowing D47, `RAIN_FALLS_ON`).
      for (const route of ['tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'places', 'map?layer=temperature']) {
        const sign = route.includes('?') ? '&' : '?';
        expect(rainOf(frameOf(`/${route}${sign}kind=${RAINS}`, {}, size)), `${size} /${route}`).toBeUndefined();
        expect(rainOf(frameOf(`/${route}${sign}kind=${DRY}`, { weatherEnded: { kind: RAINS, beats: 0.5 } }, size)), `${size} /${route} held`).toBeUndefined();
      }
      for (const route of ['', 'map', 'storm']) {
        const was = rainOf(frameOf(`/${route}?kind=${RAINS}`, {}, size))!;
        for (const beats of [0, 0.5, 1, FALL_HELD_BEATS - 0.01]) {
          const held = rainOf(frameOf(`/${route}?kind=${DRY}`, { weatherEnded: { kind: RAINS, beats } }, size));
          expect(held, `${size} /${route} at ${beats} beats`).toBeDefined();
          expect(held!.values[BORN_VALUE]).toBe(0);
          expect(held!.values[BORN_STOPPED_VALUE]).toBe(beats);
          expect(held!.at).toEqual(was.at);
          expect(held!.box).toEqual(was.box);
          expect(held!.part).toBe(was.part);
        }
      }
    }
  });

  it('the hold ends at its beats, and nothing is held with nothing said or for a kind the config does not have', () => {
    for (const beats of [FALL_HELD_BEATS, FALL_HELD_BEATS + 0.01, 8]) expect(rainOf(frameOf(`/?kind=${DRY}`, { weatherEnded: { kind: RAINS, beats } }))).toBeUndefined();
    expect(rainOf(frameOf(`/?kind=${DRY}`, { weatherEnded: null }))).toBeUndefined();
    expect(rainOf(frameOf(`/?kind=${DRY}`, { weatherEnded: { kind: 'no_such_kind', beats: 0.5 } }))).toBeUndefined();
    expect(rainOf(frameOf(`/?kind=${DRY}`, { weatherEnded: { kind: DRY, beats: 0.5 } }))).toBeUndefined();
  });

  it('the held rain adds nothing else to the frame and takes nothing from it', () => {
    const dry = frameOf(`/?kind=${DRY}`);
    const held = frameOf(`/?kind=${DRY}`, { weatherEnded: { kind: RAINS, beats: 0.5 } });
    expect(held.objects.filter((object) => object.id !== RAIN_ID)).toEqual(dry.objects);
    expect(held.camera).toEqual(dry.camera);
    expect(held.air).toEqual(dry.air);
  });

  it('a rain the kind in view holds itself is the view\'s own: one object, whole, not stopped', () => {
    const frame = frameOf(`/?kind=${RAINS}`, { weatherEnded: { kind: RAINS, beats: 0.5 } });
    expect(frame.objects.filter((object) => object.id === RAIN_ID)).toHaveLength(1);
    expect(rainOf(frame)!.values[BORN_VALUE]).toBe(1);
    expect(rainOf(frame)!.values[BORN_STOPPED_VALUE]).toBeUndefined();
  });

  it('the beats since the weather in view began are written on its rain, and on no other object', () => {
    const frame = frameOf(`/?kind=${RAINS}`, { weatherStartedBeats: 0.75 });
    expect(rainOf(frame)!.values[BORN_STARTED_VALUE]).toBe(0.75);
    expect(rainOf(frame)!.values[BORN_VALUE]).toBe(1);
    expect(frame.objects.filter((object) => BORN_STARTED_VALUE in object.values).map((object) => object.id)).toEqual([RAIN_ID]);
  });

  it("the rain's drawer reads the held object's beats: the births stopped that long ago", () => {
    const held = rainOf(frameOf(`/?kind=${DRY}`, { weatherEnded: { kind: RAINS, beats: 0.5 } }))!;
    const beatS = LOOP_S / (MOTION.loopBars * MOTION.beatsPerBar);
    expect(rainBirths(held, { loopSeconds: LOOP_S }).stoppedS).toBeCloseTo(0.5 * beatS, 9);
    const began = rainOf(frameOf(`/?kind=${RAINS}`, { weatherStartedBeats: 0.75 }))!;
    expect(rainBirths(began, { loopSeconds: LOOP_S }).startedS).toBeCloseTo(0.75 * beatS, 9);
  });
});
