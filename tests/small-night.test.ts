// The night bodies at the sculpture's size (src/world/small/night.ts; the lead's plan of the seats, D300): the glass
// crescents and the small stars of the night kinds, drawn by the small icons' folder. On numbers: the drawers are
// registered, each body is a closed outward mesh inside its budget and inside its staged box, its dress is the one
// glass with no light of its own, and its row of parts/PARTS.json says built.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { openEdges, volume } from '../src/world/family/geometry';
import { builtParts } from '../src/world';
import { KIND_BODIES } from '../src/motion/travellers';
import { arrivalDress, DOOR_GRADES } from '../src/world/small/arrival';
import { programName } from '../src/world/small/door';
import { leavingDress, NIGHT_PARTS, nightDress, nightMesh, nightSpanM, twinkles } from '../src/world/small/night';
import { ARRIVAL, CRESCENT_SWIRL, CROSSING, NIGHT_BODIES, NIGHT_EVENTS, SILVER_DUST, STAR_WAVE } from '../src/world/small/settings';
import { staged } from './camera-shared';
import { readJson } from './helpers';

/** kit/03-METHOD.md: the showcase sculpture's budget, and a small body's. */
const LARGE = { triangles: 120_000 }, SMALL = { triangles: 1_200 };
const UNIT: Record<string, string> = { 'northern-lights-crescent': 'northern_lights', 'clear-night-crescent': 'clear_night', 'clear-night-small-stars': 'clear_night', 'partly-cloudy-night-crescent': 'partly_cloudy_night', 'partly-cloudy-night-small-stars': 'partly_cloudy_night', 'full-moon-sphere': 'full_moon', 'full-moon-small-stars': 'full_moon', 'stars-star': 'stars', 'stars-small-stars': 'stars' };
const rows = readJson<{ parts: { name: string; unit: string; state: string; file: string; says: string }[] }>('parts/PARTS.json').parts;
const bounds = (positions: Float32Array) => { const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < positions.length; i++) { lo[i % 3] = Math.min(lo[i % 3], positions[i]); hi[i % 3] = Math.max(hi[i % 3], positions[i]); } return { lo, hi }; };

describe('the small things: the night bodies at the sculpture\'s size', () => {
  it('every night part has a drawer, a unit and a row that says built by this file', () => {
    expect(NIGHT_PARTS).toEqual(Object.keys(UNIT));
    for (const part of NIGHT_PARTS) {
      expect(builtParts()).toContain(part);
      const row = rows.find((one) => one.name === part)!;
      expect(row.unit).toBe(UNIT[part]);
      expect(row.state).toBe('built');
      expect(row.file).toBe('src/world/small/night.ts');
      expect(row.says).toMatch(/lacks/i);
    }
  });
  it('the file reads no clock and no chance, and names no light of its own but the small stars\' for twinkle and the large star\'s for its wave', () => {
    const text = readFileSync(join(__dirname, '../src/world/small/night.ts'), 'utf8');
    expect(text).not.toMatch(/Math\.random|Date\.now|performance\.now/);
    for (const part of NIGHT_PARTS) {
      const dress = nightDress(NIGHT_BODIES[part]);
      expect(dress.body).toBe('solid');
      expect(dress.grade).toBe('full');
      expect(dress.fire).toBeUndefined();
      // Restated Dec 12, 2026 (was: no dress names `inner`): the small stars hold the light of `twinkle`, dark at rest (settings: NIGHT_EVENTS; tests/small-night-events.test.ts),
      // and the large star of `stars` the light of its wave (settings: STAR_WAVE; tests/small-night-wave.test.ts).
      expect(dress.inner, part).toEqual(twinkles(NIGHT_BODIES[part]!) ? { own: NIGHT_EVENTS.twinkle.own } : part === STAR_WAVE.part ? { own: STAR_WAVE.own } : part === SILVER_DUST.part ? { own: SILVER_DUST.own } : part === CRESCENT_SWIRL.part ? { own: CRESCENT_SWIRL.own } : undefined); // restated Dec 12, 2026: the clear night's crescent names the lights of its dust (tests/small-dust.test.ts), the northern lights' crescent those of its swirl (tests/small-swirl.test.ts)
    }
  });
  it('a change of hero between two night bodies (fault 313): one text a body whole or leaving, the leaving body whole in form and melting by its level, the old part drawn first', () => {
    // Every night body names the glass's plain arrival, so the leaving body's blend is no text of its own (the lead's term: 0 more programs).
    for (const part of NIGHT_PARTS) expect(nightDress(NIGHT_BODIES[part]).arrival, part).toEqual({ plain: true, disc: [0, CROSSING.from] });
    expect(CROSSING.from).toBeGreaterThan(0);
    expect(CROSSING.from).toBeLessThan(1);
    expect(CROSSING.grow).toBeGreaterThan(0);
    expect(KIND_BODIES.pairs.length).toBeGreaterThan(0);
    for (const [was, will] of KIND_BODIES.pairs) {
      // The leaving body is drawn by the arriving part's drawer after its own: that drawer must come later in a frame.
      expect(NIGHT_PARTS.indexOf(was), was).toBeGreaterThanOrEqual(0);
      expect(NIGHT_PARTS.indexOf(will), will).toBeGreaterThan(NIGHT_PARTS.indexOf(was));
      const body = NIGHT_BODIES[was], rest = nightDress(body), clouded = arrivalDress(rest, DOOR_GRADES[1], 1, 100);
      let before = 1;
      for (let here = 1; here <= ARRIVAL.levels; here += 1) {
        const dress = leavingDress(body, 1, 100, { glass: 0, here });
        // The door's own text of a clouded body (./door.ts: a program is made by what a dress names), and not thinned from its outline.
        expect(programName({ opts: dress, pieced: false }), `${was} ${here}`).toBe(programName({ opts: clouded, pieced: false }));
        expect(dress.edgeCoverPx).toBe(rest.edgeCoverPx);
        expect(dress.blur).toBeCloseTo(1 - (1 - (rest.blur ?? 0)) * (here / ARRIVAL.levels), 12);
        expect(dress.blur!).toBeLessThanOrEqual(before);
        before = dress.blur!;
      }
      expect(before).toBeCloseTo(rest.blur ?? 0, 12);
      expect(leavingDress(body, 1, 100, { glass: ARRIVAL.levels, here: ARRIVAL.levels })).toEqual(rest);
    }
  });
  it('each body is closed, outward, the same on every make, and inside its budget', () => {
    for (const part of NIGHT_PARTS) {
      const body = NIGHT_BODIES[part], a = nightMesh(body, 0.3), b = nightMesh(body, 0.3);
      expect([...a.positions]).toEqual([...b.positions]);
      expect(openEdges(a), part).toBe(0);
      expect(volume(a), part).toBeGreaterThan(0);
      expect(a.indices.length / 3, part).toBeLessThanOrEqual(part.endsWith('small-stars') ? SMALL.triangles : LARGE.triangles);
    }
  });
  it('each staged body stands inside its staged box on the three layouts', () => {
    for (const part of NIGHT_PARTS) for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const frame = staged(`/now?kind=${UNIT[part]}`, layout), objects = frame.objects.filter((object) => object.part === part);
      expect(objects.length, `${part} ${layout}`).toBeGreaterThan(0);
      for (const [index, object] of objects.entries()) {
        const body = NIGHT_BODIES[part], spanM = nightSpanM(object, body, index), { lo, hi } = bounds(nightMesh(body, spanM).positions);
        const halfW = (object.box[0] * object.at.scale[0]) / 2, halfH = (object.box[1] * object.at.scale[1]) / 2, room = spanM * ROOM;
        if (body.form === 'star') {
          // A star stands about its box's middle at its own size (the stage's star boxes are all of one size; the picture's stars are not), never over three times its box (the stars' third small star stands 2.4 times its box by its picture).
          expect(spanM).toBeCloseTo(Math.min(halfW, halfH) * 2 * body.span * (body.sizes?.[index] ?? 1), 9);
          expect(body.middle).toEqual([0, 0]);
          expect(hi[1] - lo[1], `${part} ${layout} size`).toBeLessThanOrEqual(6 * Math.min(halfW, halfH));
          continue;
        }
        expect(spanM).toBeCloseTo((body.form === 'crescent' ? halfH : Math.min(halfW, halfH)) * 2 * body.span, 9);
        expect(lo[0] + body.middle[0] * spanM, `${part} ${layout} left`).toBeGreaterThanOrEqual(-halfW - room);
        expect(hi[0] + body.middle[0] * spanM, `${part} ${layout} right`).toBeLessThanOrEqual(halfW + room);
        expect(lo[1] + body.middle[1] * spanM, `${part} ${layout} foot`).toBeGreaterThanOrEqual(-halfH - room);
        expect(hi[1] + body.middle[1] * spanM, `${part} ${layout} top`).toBeLessThanOrEqual(halfH + room);
      }
    }
  });
  it('a crescent fills its box: its body reaches within a tenth of the box\'s height of each side', () => {
    for (const part of NIGHT_PARTS) {
      const body = NIGHT_BODIES[part];
      if (body.form !== 'crescent') continue;
      const { lo, hi } = bounds(nightMesh(body, 1).positions);
      expect(hi[1] - lo[1], part).toBeGreaterThan(0.9);
      expect(hi[1] - lo[1], part).toBeLessThan(1 + 2 * ROOM);
    }
  });
});
/** The share of a body's span it may stand outside its staged box by: the picture's body is no true disc and the stage's box is read by eye. */
const ROOM = 0.03;
