import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { WARM_DUSK, isWarmKind, warmDuskShare } from '../src/world/water/dusk';
import { seaStormLook } from '../src/world/water/storm';
import { DUST_SEA, SMOKE_SEA, SUNNY_SEA, seaOwnAtDusk } from '../src/world/water/sunny';

const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
const KINDS = Object.keys(JSON.parse(readFileSync('config/showcase.json', 'utf8')).kinds as Record<string, unknown>);

describe('the warm kinds\' own colour at dusk (KINDS, Dec 11, 2026: Dust\'s sea tan-gold under a navy dusk sky)', () => {
  it('names kinds the showcase has: dust and smoke', () => {
    for (const kind of WARM_DUSK.kinds) expect(KINDS).toContain(kind);
    expect(KINDS.filter(isWarmKind).sort()).toEqual(['dust', 'smoke']);
    expect(isWarmKind(null)).toBe(false);
  });
  it('stands whole by day, to the bit, and is gone with the sun on the line', () => {
    for (const deg of [WARM_DUSK.fromDeg, 20, 69.5, 90, Number.NaN]) expect(warmDuskShare(deg)).toBe(1);
    for (const deg of [WARM_DUSK.byDeg, -2.3, -18]) expect(warmDuskShare(deg)).toBe(0);
    expect(warmDuskShare((WARM_DUSK.fromDeg + WARM_DUSK.byDeg) / 2)).toBeCloseTo(0.5, 12);
    let last = 0;
    for (let deg = WARM_DUSK.byDeg; deg <= WARM_DUSK.fromDeg; deg += 0.25) { const s = warmDuskShare(deg); expect(s).toBeGreaterThanOrEqual(last); last = s; } // no step back on the way up
  });
  it('takes a warm kind\'s storm body with it and leaves its share, its foam and every other kind\'s body as they are', () => {
    expect(seaStormLook('dust', 1)).toEqual(seaStormLook('dust'));
    const dusk = seaStormLook('dust', 0), day = seaStormLook('dust');
    expect(dusk).toEqual([day[0], 0, 0, 0, day[4]]);
    for (const kind of KINDS.filter((k) => !isWarmKind(k))) expect(seaStormLook(kind, 0), kind).toEqual(seaStormLook(kind));
  });
  it('lets a warm kind\'s six numbers fall back to the sea\'s own and passes every other kind\'s as they are', () => {
    const dust = [...DUST_SEA.deepTimes, 0, 0, 0], smoke = [...SMOKE_SEA.deepTimes, ...SMOKE_SEA.deepFarTimes], sunny = [...SUNNY_SEA.deepTimes, 0, 0, 0];
    expect(seaOwnAtDusk('dust', dust, 1)).toBe(dust); // by day: the same numbers, to the bit
    expect(seaOwnAtDusk('dust', dust, 0)).toEqual([1, 1, 1, 0, 0, 0]);
    seaOwnAtDusk('smoke', smoke, 0).forEach((t, i) => expect(t).toBeCloseTo(i < 3 ? 1 : 0, 12)); // Smoke's far lift is under nothing by day: nothing times it is a signed zero
    expect(seaOwnAtDusk('sunny', sunny, 0)).toBe(sunny); // not a warm kind: not moved at any hour
    expect(seaOwnAtDusk(null, sunny, 0)).toBe(sunny);
  });
  it('is read once a frame in the pipeline, by the sun\'s height, for the body and for the deep colour', () => {
    expect(pipeline.split('const warmDusk = byAlt(warmDuskShare)').length - 1).toBe(1);
    expect(pipeline.split('seaStormLook(kind, warmDusk)').length - 1).toBe(1);
    expect(pipeline.split('seaOwnAtDusk(kind, [...seaDeepTimes(kind), ...byLayout((l) => seaDeepFarTimes(kind, l))], warmDusk)').length - 1).toBe(1);
  });
});
