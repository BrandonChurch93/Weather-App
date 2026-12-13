// Smoke's embers (kit/spec/MOTION.md 3.14) as one part: "20 to 40 embers in the air, rising and drifting at 0.3 to
// 1.0 m/s, each living 1 to 3 s"; "embers rise, wander, flicker and die"; "embers are slots"; under reduced motion
// "half the embers"; the check "embers do not rise in straight lines". Each is a crumb of the smoke sun's own coal
// through the family's own dress (the lead's ruling of Dec 7, 2026, 1:05 PM MT): nothing of that dress is pinned here
// but that it is the export's own.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { kindSunBody } from '../src/world/family/settings';
import { emberAt, emberBody, embersShown } from '../src/world/weather/parts';
import { EMBERS } from '../src/world/weather/settings';
import { slotsAlone } from '../src/world/weather/slots';
import type { SnowBox } from '../src/world/weather/snow';

const LOOP_S = 8, STEPS = 960, DT = LOOP_S / STEPS;
const seed = JSON.parse(readFileSync('config/showcase.json', 'utf8')).seed as number;
const slots = slotsAlone(seed, EMBERS.count.high, EMBERS.slots, undefined, 'smoke.embers');
// The stage's box of smoke's Now (world.embers): 1.143 m wide, 0.381 m deep, its top 0.179 m over the water.
const box: SnowBox = { x: 0, z: -0.381, w: 1.143, d: 0.381, top: 0.179 };
const text = readFileSync('src/world/weather/parts.ts', 'utf8');

describe("smoke's embers", () => {
  it('rise and drift at 0.3 to 1.0 m/s, live 1 to 3 s and stand 20 to 40 in the air, whatever the wind', () => {
    for (const across of [0, 0.7, 1, -1]) {
      let air = 0, least = Infinity, most = 0;
      for (const slot of slots) {
        const lifeS = emberAt(slot, 0, LOOP_S, box, across).lifeS;
        expect(lifeS).toBeGreaterThanOrEqual(1); expect(lifeS).toBeLessThanOrEqual(3);
        let last = emberAt(slot, 0, LOOP_S, box, across);
        for (let i = 1; i <= STEPS; i++) {
          const now = emberAt(slot, i / STEPS, LOOP_S, box, across);
          if (now.wideM > 0) air += 1;
          if (now.wideM > 0 && last.wideM > 0 && now.ageS > last.ageS) {
            const speed = Math.hypot(now.x - last.x, now.y - last.y, now.z - last.z) / DT;
            least = Math.min(least, speed); most = Math.max(most, speed);
          }
          last = now;
        }
      }
      expect(least).toBeGreaterThanOrEqual(0.3); expect(most).toBeLessThanOrEqual(1);
      expect(air / STEPS).toBeGreaterThanOrEqual(20); expect(air / STEPS).toBeLessThanOrEqual(40);
    }
  });

  it('never rise in a straight line: every whole life bends off its own chord', () => {
    for (const across of [0, 1]) for (const slot of slots) {
      const lifeS = emberAt(slot, 0, LOOP_S, box, across).lifeS, path: number[][] = [];
      for (let i = 0; i <= 60; i++) {
        const now = emberAt(slot, slot.birth + ((i / 60) * lifeS * 0.999) / LOOP_S, LOOP_S, box, across);
        path.push([now.x, now.y, now.z]);
      }
      const a = path[0]!, b = path[60]!, ab = [b[0]! - a[0]!, b[1]! - a[1]!, b[2]! - a[2]!], long = Math.hypot(...ab);
      const off = Math.max(...path.map((p) => {
        const ap = [p[0]! - a[0]!, p[1]! - a[1]!, p[2]! - a[2]!], t = (ap[0]! * ab[0]! + ap[1]! * ab[1]! + ap[2]! * ab[2]!) / (long * long);
        return Math.hypot(ap[0]! - t * ab[0]!, ap[1]! - t * ab[1]!, ap[2]! - t * ab[2]!);
      }));
      expect(off).toBeGreaterThan(0.02);
    }
  });

  it('are slots: the same again a loop on, born again at the same phase, flickering and gone at the end of a life', () => {
    for (const slot of slots) {
      for (const loop of [0, 0.37, 0.93]) {
        const a = emberAt(slot, loop, LOOP_S, box, 1), b = emberAt(slot, loop + 1, LOOP_S, box, 1), c = emberAt(slot, loop - 1, LOOP_S, box, 1);
        for (const key of ['x', 'y', 'z', 'wideM', 'ageS', 'lifeS'] as const) { expect(b[key]).toBeCloseTo(a[key], 9); expect(c[key]).toBeCloseTo(a[key], 9); }
      }
      expect(emberAt(slot, 0.37, LOOP_S, box, 1)).toEqual(emberAt(slot, 0.37, LOOP_S, box, 1));
      const born = emberAt(slot, slot.birth, LOOP_S, box, 1), lifeS = born.lifeS, at = (ageS: number) => emberAt(slot, slot.birth + ageS / LOOP_S, LOOP_S, box, 1);
      expect(born.ageS).toBeCloseTo(0, 9);
      const wides = Array.from({ length: 40 }, (_, i) => at((i / 40) * lifeS * (1 - EMBERS.dieShare)).wideM);
      expect(Math.min(...wides)).toBeGreaterThan(0); expect(Math.max(...wides) / Math.min(...wides)).toBeGreaterThan(1.2);
      expect(at(lifeS * 0.999).wideM).toBeLessThan(Math.min(...wides) * 0.01);
    }
  });

  it('are born no lower than the share EMBERS.bornOver of the box, so none lights the water by a level', () => {
    // The lead's ruling of Dec 7, 2026, 2:54 PM MT: the reckoning (an ember gives the water under one level of 255,
    // so nothing is entered in light()) holds only while no ember stands near the water; this is its condition.
    expect(EMBERS.bornOver).toBeGreaterThanOrEqual(0.2);
    let most = 0;
    for (const across of [0, 1, -1]) for (const slot of slots) for (let i = 0; i < STEPS; i++) {
      const now = emberAt(slot, i / STEPS, LOOP_S, box, across);
      if (now.wideM <= 0) continue;
      expect(now.y).toBeGreaterThanOrEqual(box.top * EMBERS.bornOver - 1e-9);
      most = Math.max(most, (now.wideM / 2 / now.y) ** 2);
    }
    // (radius / distance)^2 to the water: 0.0039 measured; at 0.01 the water's green would still take under 0.04 level.
    expect(most).toBeLessThan(0.01);
  });

  it('shows 20 to 40 at high, never more at a lower level, half under the reduced word', () => {
    expect(EMBERS.count.high).toBeGreaterThanOrEqual(20); expect(EMBERS.count.high).toBeLessThanOrEqual(40);
    expect(EMBERS.count.medium).toBeLessThanOrEqual(EMBERS.count.high); expect(EMBERS.count.low).toBeLessThanOrEqual(EMBERS.count.medium);
    expect(embersShown('final', 1, false)).toBe(EMBERS.count.high);
    for (const tier of ['high', 'medium', 'low'] as const) {
      expect(embersShown(tier, 1, false)).toBe(EMBERS.count[tier]);
      expect(embersShown(tier, 1, true)).toBe(EMBERS.count[tier] / 2);
      expect(embersShown(tier, 0.5, false)).toBe(EMBERS.count[tier] / 2);
      expect(embersShown(tier, 3, false)).toBe(EMBERS.count[tier]);
    }
  });

  it("goes as the smoke sun's body goes: its share is the family's own at every sun height, and none is drawn with it gone (fault row 515)", () => {
    for (const deg of [40, 5, 0, -1, -2, -3, -4.1, -6, -12, -40]) expect(emberBody(deg)).toBe(kindSunBody('smoke', deg));
    expect(emberBody(undefined)).toBe(kindSunBody('smoke', undefined));
    expect(emberBody(20)).toBe(1);
    const drawer = text.slice(text.indexOf('export function createEmbersDrawer'), text.indexOf('/** Gives the weather'));
    expect(drawer).toContain('const body = bySun(pass, emberBody);');
    expect(drawer).toContain('if (!(body > 0)) { shown = 0; return; }');
    expect(drawer).toContain('k = Math.min(now.wideM / one.wideM, 1) * body;');
  });

  it("wears the family's own dress of the smoke sun and carries no colour, lamp or shader text of its own", () => {
    expect(text).toContain("kindSunDress('smoke', EMBERS.sunM, fire)");
    expect(text).toContain('{ ...sun.dress, edgeCoverPx: EMBERS.edgeCoverPx }');
    const names: string[] = [];
    const walk = (value: unknown, name: string): void => {
      names.push(name);
      if (value && typeof value === 'object' && !Array.isArray(value)) for (const [key, inner] of Object.entries(value)) walk(inner, key);
    };
    walk(EMBERS, 'EMBERS');
    expect(names.filter((name) => /rgb|colou?r|tint|glow|lamp|light|amber/i.test(name))).toEqual([]);
    const drawer = text.slice(text.indexOf('export function createEmbersDrawer'), text.indexOf('/** Gives the weather'));
    expect(drawer.length).toBeGreaterThan(200);
    expect(drawer).not.toMatch(/ShaderMaterial|gl_FragColor|Color\(|PointLight|0x[0-9a-f]{6}/i);
  });
});
