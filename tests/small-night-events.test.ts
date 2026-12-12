// The night bodies' events (src/world/small/night.ts; settings: NIGHT_EVENTS): `twinkle` on the small stars and `glint`
// on the rim of the full moon and of the clear night's crescent. On numbers: how much light an event holds along its
// length, which star a scheduled twinkle lights and the order a cued one lights them in, and where a glint's star
// stands (on the rim, inside its stretch, running the way of its table). The film's cues desk:stars and
// closeups:glint fire these names on these kinds.
import { describe, expect, it } from 'vitest';
import { programName } from '../src/world/small/door';
import { glintWear } from '../src/world/small/index';
import { eventLevel, glintsOn, nightDress, nightEvent, twinkleLevels, twinkleLight, twinkles, turnLevel } from '../src/world/small/night';
import { CRESCENT_SWIRL, NIGHT_BODIES, NIGHT_EVENTS, SILVER_DUST, STAR_WAVE } from '../src/world/small/settings';
import { readJson } from './helpers';

const event = (name: string, share: number, by = 'schedule', more: Record<string, unknown> = {}) => ({ name, share, startBars: 2.5, strength: 1, by, ...more });

describe('the night bodies events', () => {
  it('an event is dark at both ends and whole at its peak', () => {
    expect(eventLevel(0, 1 / 3)).toBe(0);
    expect(eventLevel(1 / 3, 1 / 3)).toBeCloseTo(1, 9);
    expect(eventLevel(1, 1 / 3)).toBe(0);
    expect(eventLevel(-1, 1 / 3)).toBe(0);
    expect(eventLevel(2, 1 / 3)).toBe(0);
    for (let share = 0; share <= 1; share += 0.05) { const level = eventLevel(share, 1 / 3); expect(level).toBeGreaterThanOrEqual(0); expect(level).toBeLessThanOrEqual(1); }
  });

  it('the small stars catch twinkle and hold a light of their own; the other bodies do not', () => {
    const stars = Object.entries(NIGHT_BODIES).filter(([, body]) => twinkles(body)).map(([part]) => part);
    expect(stars.length).toBeGreaterThan(0);
    for (const part of stars) expect(part.endsWith('-small-stars')).toBe(true);
    // Restated Dec 12, 2026: the large star of `stars` holds the light of its wave too (settings: STAR_WAVE).
    // Restated again Dec 12, 2026: the clear night's crescent holds the lights of its dust (settings: SILVER_DUST).
    for (const [part, body] of Object.entries(NIGHT_BODIES)) expect(nightDress(body).inner !== undefined, part).toBe(twinkles(body) || part === STAR_WAVE.part || part === SILVER_DUST.part || part === CRESCENT_SWIRL.part); // restated a third time Dec 12, 2026: the northern lights' crescent holds its swirl's (settings: CRESCENT_SWIRL)
  });

  it('a scheduled twinkle lights one star, the same one every frame of the event', () => {
    const at = (share: number) => twinkleLevels([event('twinkle', share)], 4);
    const peak = at(NIGHT_EVENTS.twinkle.peak), lit = peak.findIndex((level) => level > 0);
    expect(peak.filter((level) => level > 0)).toHaveLength(1);
    expect(peak[lit]).toBeCloseTo(1, 9);
    for (const share of [0.1, 0.5, 0.9]) { const levels = at(share); expect(levels.findIndex((level) => level > 0)).toBe(lit); expect(levels.filter((level) => level > 0)).toHaveLength(1); }
    expect(at(0).every((level) => level === 0)).toBe(true);
    expect(twinkleLevels(undefined, 4)).toEqual([0, 0, 0, 0]);
    expect(twinkleLevels([event('twinkle', 0.3)], 0)).toEqual([]);
    expect(twinkleLevels([event('twinkle', 0.3, 'schedule', { waiting: true })], 4)).toEqual([0, 0, 0, 0]);
    expect(twinkleLevels([event('glint', 0.3)], 4)).toEqual([0, 0, 0, 0]);
  });

  it('a cued twinkle lights every star in turn, each whole once and in order', () => {
    const count = 4, peaks: number[] = [];
    for (let index = 0; index < count; index += 1) {
      let best = 0, where = 0;
      for (let step = 0; step <= 1000; step += 1) { const level = twinkleLevels([event('twinkle', step / 1000, 'cue')], count)[index]!; if (level > best) { best = level; where = step / 1000; } }
      expect(best).toBeCloseTo(1, 2);
      expect(where).toBeCloseTo((index + 1) / (count + 1), 2);
      peaks.push(where);
    }
    expect([...peaks].sort((a, b) => a - b)).toEqual(peaks);
    expect(twinkleLevels([event('twinkle', 0, 'cue')], count).every((level) => level === 0)).toBe(true);
    expect(twinkleLevels([event('twinkle', 1, 'cue')], count).every((level) => level === 0)).toBe(true);
    expect(turnLevel(0.5, 0, 1)).toBeCloseTo(1, 9);
  });

  it('a lit star light stands at its star and grows with its level', () => {
    const low = twinkleLight([0.1, 0.2, 0], 2, 0.25), high = twinkleLight([0.1, 0.2, 0], 2, 1);
    expect(high.at).toEqual([0.1, 0.2, 0]);
    expect(high.radiusM).toBeGreaterThan(low.radiusM);
    expect(high.amount).toBeCloseTo(NIGHT_EVENTS.twinkle.amount, 9);
    expect(low.amount).toBeCloseTo(NIGHT_EVENTS.twinkle.amount / 4, 9);
    expect(high.radiusM).toBeCloseTo(2 * NIGHT_EVENTS.twinkle.radius[1], 9);
  });

  it('a glint stands on the rim of the full moon and of the clear night crescent, inside its stretch, and runs along it', () => {
    for (const [part, where] of Object.entries(NIGHT_EVENTS.glint.on)) {
      expect(NIGHT_BODIES[part], part).toBeDefined();
      const places = [0.1, NIGHT_EVENTS.glint.peak, 0.9].map((share) => glintsOn([event('glint', share)], part, where.rim)[0]!);
      const degs = places.map((one) => { expect(Math.hypot(one.x, one.y)).toBeCloseTo(where.rim, 9); return (Math.atan2(one.y, one.x) * 180) / Math.PI; });
      const low = Math.min(where.fromDeg, where.toDeg), high = Math.max(where.fromDeg, where.toDeg) + where.runDeg;
      for (const deg of degs) { const turned = deg < low - 1e-6 ? deg + 360 : deg; expect(turned).toBeGreaterThanOrEqual(low - 1e-6); expect(turned).toBeLessThanOrEqual(high + 1e-6); }
      expect(places[1]!.on).toBeCloseTo(1, 9);
      expect(places[0]!.on).toBeLessThan(1);
      expect(places[2]!.on).toBeLessThan(places[1]!.on);
      expect(glintsOn([event('glint', 0)], part, where.rim)[0]!.on).toBe(0);
    }
    expect(glintsOn([event('glint', 0.3)], 'stars-small-stars', 0.5)).toEqual([]);
    expect(glintsOn(undefined, 'full-moon-sphere', 0.5)).toEqual([]);
    expect(glintsOn([event('twinkle', 0.3)], 'full-moon-sphere', 0.5)).toEqual([]);
    const turned = glintsOn([event('glint', 0.3)], 'full-moon-sphere', 0.5, 90)[0]!, straight = glintsOn([event('glint', 0.3)], 'full-moon-sphere', 0.5)[0]!;
    expect(turned.x).toBeCloseTo(-straight.y, 9);
    expect(turned.y).toBeCloseTo(straight.x, 9);
  });

  it('an event a cue addresses to a screen own objects is not a night body event', () => {
    expect(nightEvent(event('glint', 0.3, 'cue', { on: 'full_moon' }), 'glint')).toBe(true);
    expect(nightEvent(event('glint', 0.3, 'cue', { on: 'tonight, hour sculptures' }), 'glint')).toBe(false);
    expect(glintsOn([event('glint', 0.3, 'cue', { on: 'tonight, hour sculptures' })], 'full-moon-sphere', 0.5)).toEqual([]);
    expect(twinkleLevels([event('twinkle', 0.3, 'cue', { on: 'tonight, hour sculptures' })], 4)).toEqual([0, 0, 0, 0]);
  });

  it('the glint star is one program at every width, the one the door warms', () => {
    const warmed = programName({ opts: glintWear(1), pieced: false });
    for (const starM of [0.02, 0.137, 3.3]) expect(programName({ opts: glintWear(starM), pieced: false })).toBe(warmed);
    expect(glintWear(1).inner).toBeDefined();
  });

  it('the film fires these names on these kinds', () => {
    const cues = readJson<{ cues: { id: string; fires?: string; on?: string }[] }>('cut/CUTLIST.json').cues;
    const stars = cues.find((cue) => cue.id === 'desk:stars'), glint = cues.find((cue) => cue.id === 'closeups:glint');
    expect(stars?.fires).toBe('twinkle');
    expect(glint?.fires).toBe('glint');
  });
});
