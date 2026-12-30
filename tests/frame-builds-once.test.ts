// WHAT A LIVE FRAME MUST NOT BUILD ANEW (MEASURED Dec 28, 2026, on a page whose draws were left out so the page's own time
// is read alone): the Map's cloud was built whole for nearly every frame of a change of view, each build a long task and
// each kept for good; a night body's mesh was built for every width a move passes; the suns' lights built every sunny
// icon's meshes three times a frame to read one number; a zone's clock was formatted many times a frame for one second.
// Each is now made once, and what is handed is what was handed before: these tests hold both halves.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

const made = vi.hoisted(() => ({ meshes: [] as { positions: Float32Array; normals: Float32Array; radius: Float32Array; indices: Uint32Array }[], widths: [] as number[], gone: 0 }));
vi.mock('../src/world/glass/dress', () => ({
  GLASS_PASSES: ['glass-back', 'glass', 'glass-over'],
  GLASS_OVER_PASS: 'glass-over',
  dressGlass: (_renderer: unknown, mesh: (typeof made.meshes)[number], opts: { arrival: { radiusM: number } }) => {
    made.meshes.push(mesh); made.widths.push(opts.arrival.radiusM);
    return { draw: () => true, arrival: () => undefined, rimTimes: () => undefined, milkLight: () => undefined, inner: () => undefined, warmBuffers: () => false, dispose: () => { made.gone += 1; } };
  },
}));

import type { WorldObject } from '../src/core/frame';
import { zoneParts } from '../src/data/units';
import { mapCloudMesh, mapCloudPart } from '../src/world/land/clouds';
import { MAP_CLOUDS } from '../src/world/land/settings';
import { nightMesh } from '../src/world/small/night';
import { NIGHT_BODIES } from '../src/world/small/settings';

const ROOT = join(__dirname, '..'), read = (file: string): string => readFileSync(join(ROOT, file), 'utf8');
const cloud = (widthM: number, heightM: number): WorldObject => ({ id: 'map.cloud', part: 'map-clouds', unit: 'map', at: { position: [0, 0.6, 0.1], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [widthM, heightM, widthM / 2], values: {} }) as WorldObject;

describe('the Map\'s cloud in a change of view', () => {
  it('is built whole at rest and once more for the widths under it: every width of the move takes a body built whole times the ratio, with its own dress, and is let go when it is no longer asked', () => {
    const drawer = mapCloudPart('cloud')({ renderer: {}, config: { motion: { liveBeatSeconds: 1 } }, seed: 1 } as never);
    const info = (): { kept: number; whole: number } => { const { kept, whole } = drawer.info!() as { kept: number; whole: number }; return { kept, whole }; };
    const frame = (widthM: number, heightM: number): void => { for (const name of drawer.passes!) drawer.draw({ name, objects: [cloud(widthM, heightM)], frame: { motionBars: 0, reducedMotion: false } } as never); };
    // At rest, then the move's widths as they were read on a live page (0.36240 to 0.36017 m, the box's height from 0.217 to 0.240).
    const rest = 0.3624, steps = 20;
    frame(rest, 0.21744);
    expect(info()).toEqual({ kept: 1, whole: 1 });
    let most = 0;
    // The frame after the body at rest builds the body under it whole (src/world/land/clouds.ts, `UNDER`), and no frame after builds one.
    for (let n = 1; n <= steps; n++) { frame(rest + ((0.36017 - rest) * n) / steps, 0.21744 + ((0.24036 - 0.21744) * n) / steps); most = Math.max(most, info().kept); expect(info().whole).toBe(2); }
    // Two bodies built whole and never more than the frame's own and the frame before's beside them.
    expect(most).toBeLessThanOrEqual(4);
    expect(made.meshes.length).toBe(2 + steps);
    // The body under: the widest whose range still meets the range of the body at rest (2% each way).
    expect(made.widths[1]! / made.widths[0]!).toBeCloseTo((0.98 / 1.02) * 1.0005, 9);
    expect((made.widths[1]! / made.widths[0]!) * 1.02).toBeGreaterThan(0.98);
    // Each took a dress made for its own width (the dress's own numbers go by the width).
    expect(made.widths[1 + steps]! / made.widths[0]!).toBeCloseTo(0.36017 / rest, 9);
    // What it is handed is the body the builder makes at that width: to 10 millionths of the width in its places.
    for (const n of [7, steps]) {
      const widthM = rest + ((0.36017 - rest) * n) / steps, built = mapCloudMesh('cloud', widthM, 0.23, MAP_CLOUDS.detail), handed = made.meshes[1 + n]!;
      expect(handed.positions.length).toBe(built.positions.length);
      let apart = 0, turned = 0;
      for (let i = 0; i < built.positions.length; i++) apart = Math.max(apart, Math.abs(built.positions[i]! - handed.positions[i]!));
      for (let i = 0; i < built.normals.length; i++) turned = Math.max(turned, Math.abs(built.normals[i]! - handed.normals[i]!));
      expect(apart / widthM).toBeLessThan(1e-5);
      expect(turned).toBeLessThan(1e-4);
    }
    // Back at rest: the bodies of the move are let go, the one built whole stands, and nothing new is made.
    const before = made.meshes.length;
    frame(rest, 0.21744); frame(rest, 0.21744); frame(rest, 0.21744);
    expect(info()).toEqual({ kept: 2, whole: 2 });
    expect(made.meshes.length).toBe(before);
    expect(made.gone).toBe(steps);
    // A width far from any body built whole is built whole itself, as before.
    frame(0.9, 0.4);
    expect(info().whole).toBe(3);
  });

  it('asks for no body whole in a move as wide as the live page\'s: 4.8% under the body at rest, there and back', () => {
    const drawer = mapCloudPart('cloud')({ renderer: {}, config: { motion: { liveBeatSeconds: 1 } }, seed: 1 } as never);
    const whole = (): number => (drawer.info!() as { whole: number }).whole;
    const frame = (widthM: number): void => { for (const name of drawer.passes!) drawer.draw({ name, objects: [cloud(widthM, 0.3)], frame: { motionBars: 0, reducedMotion: false } } as never); };
    // The body at rest (a frame out of sight), then any frame of the part: the body under it.
    frame(0.501);
    expect(whole()).toBe(1);
    frame(0.501);
    expect(whole()).toBe(2);
    // The widths a move to the Map and a move from it asked for on the live page (0.47716 to 0.50100).
    const from = made.meshes.length;
    for (let n = 0; n <= 24; n++) { frame(0.47716 + ((0.501 - 0.47716) * n) / 24); expect(whole()).toBe(2); }
    for (let n = 24; n >= 0; n--) { frame(0.47716 + ((0.501 - 0.47716) * n) / 24); expect(whole()).toBe(2); }
    expect(made.meshes.length).toBeGreaterThan(from);
    // A width under both is built whole in its frame, as before; it stands just under a whole body, so none is built under it.
    frame(0.47);
    expect(whole()).toBe(3);
    frame(0.47); frame(0.47);
    expect(whole()).toBe(3);
  });

  it('is built whole at every width in capture, so a computed frame never turns on the frames drawn before it', () => {
    const drawer = mapCloudPart('cloud')({ renderer: {}, config: { motion: { liveBeatSeconds: 1 } }, seed: 1 } as never);
    const frame = (widthM: number): void => { for (const name of drawer.passes!) drawer.draw({ name, objects: [cloud(widthM, 0.22)], frame: { motionBars: 0, reducedMotion: false, format: { capture: true } } } as never); };
    for (const widthM of [0.3624, 0.3618, 0.3609, 0.36017]) frame(widthM);
    const { kept, whole } = drawer.info!() as { kept: number; whole: number };
    expect(kept).toBe(4);
    expect(whole).toBe(4);
    expect(read('src/world/small/night.ts')).toContain('if (exact || !built ||');
  });
});

describe('a night body\'s mesh', () => {
  it('is one shape times its width, so a drawer builds it once: places and radii to a millionth of the width, normals and indices the same', () => {
    for (const body of Object.values(NIGHT_BODIES as Record<string, never>)) {
      const from = 0.05, base = nightMesh(body, from);
      for (const spanM of [0.0123, 0.047, 0.4]) {
        const built = nightMesh(body, spanM), k = spanM / from;
        expect(built.positions.length).toBe(base.positions.length);
        let apart = 0, radius = 0;
        for (let i = 0; i < built.positions.length; i++) apart = Math.max(apart, Math.abs(built.positions[i]! - base.positions[i]! * k));
        for (let i = 0; i < built.radius.length; i++) radius = Math.max(radius, Math.abs(built.radius[i]! - base.radius[i]! * k));
        expect(apart / spanM).toBeLessThan(1e-6);
        expect(radius / spanM).toBeLessThan(1e-6);
        expect(Array.from(built.normals)).toEqual(Array.from(base.normals));
        expect(Array.from(built.indices)).toEqual(Array.from(base.indices));
      }
    }
    const source = read('src/world/small/night.ts');
    expect(source).toContain('mesh ??= meshAt(spanM);');
    expect(source).not.toContain('mesh ??= nightMesh(body, spanM);');
  });
});

describe('the suns\' lights', () => {
  it('read the sun\'s width through the kept number and never build an icon\'s pieces in a frame that has it', () => {
    const source = read('src/world/family/index.ts'), from = source.indexOf('export function sunLights('), to = source.indexOf('\n}\n', from);
    const body = source.slice(from, to);
    expect(body).toContain('sunAcrossM(code as PlateCode, span, scale)');
    expect(body).not.toContain('iconPieces(');
    // The kept number is the one `iconPieces` gives: asked once a code, a span and a scale.
    expect(source).toContain("across = iconPieces(code, span, scale).find((piece) => piece.place === 'sun' && piece.fire && piece.acrossM)?.acrossM ?? null;");
  });
});

describe('a zone\'s clock', () => {
  it('is read once a second and a zone: the same parts as the formatter gives, each caller its own copy', () => {
    const at = Date.UTC(2026, 11, 28, 23, 59, 58, 0), zone = 'America/Denver';
    const first = zoneParts(at, zone);
    expect(first).toEqual({ year: 2026, month: 12, day: 28, hour: 16, minute: 59, second: 58, weekday: 'Monday', monthName: 'December', zoneLetters: 'MST' });
    // The same second: the same parts, another object, and a caller that writes on its copy changes no one else's.
    const again = zoneParts(at + 999.5, zone);
    expect(again).toEqual(first);
    expect(again).not.toBe(first);
    again.hour = 99;
    expect(zoneParts(at + 500, zone).hour).toBe(16);
    // The next second, the next day, and another zone are their own.
    expect(zoneParts(at + 1000, zone).second).toBe(59);
    expect(zoneParts(at + 7 * 3600 * 1000 + 2000, zone)).toMatchObject({ day: 29, hour: 0, minute: 0, second: 0 });
    expect(zoneParts(at, 'Pacific/Honolulu')).toMatchObject({ hour: 13, minute: 59, second: 58 });
    // Before 1970 the second is the one the instant lies in.
    expect(zoneParts(-500, 'UTC')).toMatchObject({ year: 1969, hour: 23, minute: 59, second: 59 });
    expect(zoneParts(-1500, 'UTC')).toMatchObject({ second: 58 });
  });
});
