// THE MAP'S AIR IS STILL (the lead's rulings of Dec 7, 2026, 7:13 PM and 7:18 PM MT; `MAP_WIND_MPH`, src/scenes/map/settings.ts;
// `mapAir`, src/scenes/map/fall.ts). The Map's frame says the wind's speed still so what falls under its cloud is plumb. That
// holds only while nothing else staged on the Map goes by the frame's wind: this file holds every reader in src/ and fails when
// a new one appears, or when the Map stages a part of a reader that is not named here as seen.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FALL_DRIVEN_VALUE, FALL_PARTS, MAP_WIND_MPH } from '../src/scenes/map/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const SIZES = ['desktop', 'ipad', 'iphone'] as const;
/** A line that reads the wind of an air, or calls one of the two laws that do (the rain's lean, the snow's air). */
const READS = /\bair\??\.(windMph|windFromDeg|gustMph)\b|\b(snowAir|rainLean)\(/;
/**
 * Every file of src/ with such a line, and the parts it draws by the FRAME's wind. `onMap`: what the still air does to a part the
 * Map stages. No part: the file reads an air that is not the frame's (a kind's own at its staging, the film's street).
 */
const READERS: Record<string, { parts: string[]; onMap?: string }> = {
  'src/film/street/air.ts': { parts: [] },
  'src/scenes/blizzard/index.ts': { parts: [] },
  // Read against the Map Dec 11, 2026 (Dust's run and grains, built that day): the scene hands the kind's own wind to the two parts it stages on Now alone
  // (src/scenes/dust/index.ts, `own` of `stageNow`); the Map stages neither, which the next test holds.
  'src/scenes/dust/index.ts': { parts: ['dust-run', 'dust-grains'] },
  'src/scenes/fog/index.ts': { parts: [] },
  'src/scenes/windy/index.ts': { parts: [] },
  'src/world/family/index.ts': { parts: ['platforms'] },
  // Read against the Map Dec 11, 2026 (the data's haze band, built that day): the band's drift goes by the wind's speed and never under its written pace
  // (src/world/haze/index.ts, `windOf`), so in the Map's still air it drifts at that pace.
  'src/world/haze/index.ts': { parts: ['haze-band'], onMap: 'the drift at its written pace, the least' },
  'src/world/pipeline.ts': { parts: ['rain'], onMap: 'plumb: the ruling' },
  'src/world/small/index.ts': { parts: ['small-icons'] },
  // Read against the Map Dec 11, 2026: the Map stages the smoke's billows under the kind smoke; in its still air their travel is the least share the smoke's own settings hold it to (src/world/smoke/index.ts, `billowWind`, `windK`), to the side the wind's direction gives.
  'src/world/smoke/index.ts': { parts: ['smoke-billows'], onMap: 'the travel at its least share, by the direction alone, which stays' },
  'src/world/weather/lean.ts': { parts: ['rain'], onMap: 'plumb: the ruling' },
  'src/world/weather/parts.ts': { parts: ['snow', 'smoke-embers'], onMap: 'the snow plumb, as the rain; the embers go by the direction alone, which stays' },
  'src/world/weather/setup.ts': { parts: ['rain'], onMap: 'plumb: the ruling' },
  'src/world/weather/snow.ts': { parts: ['snow'], onMap: 'plumb, as the rain; a driven snow keeps the kind\'s air' },
};
const files = (folder: string): string[] => readdirSync(folder).flatMap((name) => { const path = `${folder}/${name}`; return statSync(path).isDirectory() ? files(path) : /\.tsx?$/.test(name) ? [path] : []; });

function staged(address: string, size: (typeof SIZES)[number]): WorldFrame {
  const parsed = parseAddress(address, config);
  const format = { layout: size, width: config.sizes[size].width, height: config.sizes[size].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return stageFrame({ address: parsed, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config });
}

describe('the Map\'s air is still', () => {
  it('the readers of an air\'s wind in src/ are the ones named here: a new one is read against the Map before it is added', () => {
    expect(files('src').filter((file) => READS.test(readFileSync(file, 'utf8'))).sort()).toEqual(Object.keys(READERS).sort());
  });
  it('on every kind and size the Map stages no part that goes by the frame\'s wind but the ones named as seen; its wind is still, but for a driven fall\'s frame', () => {
    const seen = new Set(Object.values(READERS).filter((one) => one.onMap).flatMap((one) => one.parts));
    const unseen = new Set(Object.values(READERS).flatMap((one) => one.parts).filter((part) => !seen.has(part)));
    for (const kind of Object.keys(config.kinds)) {
      for (const size of SIZES) {
        const map = staged(`/map?kind=${kind}`, size), now = staged(`/?kind=${kind}`, size);
        expect(map.objects.map((object) => object.part).filter((part) => unseen.has(part)), `${kind} ${size}`).toEqual([]);
        const driven = map.objects.some((object) => FALL_PARTS.includes(object.part) && typeof object.values[FALL_DRIVEN_VALUE] === 'number');
        expect(map.air.windMph, `${kind} ${size}`).toBe(driven ? now.air.windMph : MAP_WIND_MPH);
        expect([map.air.windFromDeg, map.air.gustMph], `${kind} ${size}`).toEqual([now.air.windFromDeg, now.air.gustMph]);
      }
    }
    // The one driven fall of today: the blizzard's snow keeps the kind's air on the Map.
    expect(staged('/map?kind=blizzard', 'desktop').air.windMph).toBe(config.kinds.blizzard.windMph);
  });
});
