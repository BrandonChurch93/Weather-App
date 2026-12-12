// The opening's blue, laid by the world behind the glass (the lead's ruling D578, OP01 (1); src/world/stage/opening.ts): the
// frame's word, the colour it is made for, the light for an exposure, and where the drawer stands among the world's parts.
import { describe, expect, it } from 'vitest';
import { OPENING_BLUE } from '../src/motion/settings';
import { openingBlueOf, openingLight } from '../src/world/stage/opening';
import { OPENING_LAID } from '../src/world/stage/settings';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readJson } from './helpers';

const readText = (path: string): string => readFileSync(join(ROOT, path), 'utf8');

const blueOf = (blue: number, colour: readonly [number, number, number] = [...OPENING_BLUE]) => openingBlueOf({ opening: { blue, colour } });

describe("the opening's blue behind the glass", () => {
  it("is made for the icon's deep blue and for no other colour", () => {
    expect([...OPENING_LAID.colour]).toEqual([...OPENING_BLUE]);
    expect(blueOf(1)).toBe(1);
    expect(blueOf(0.4)).toBe(0.4);
    // Another colour is not this drawer's: the runtime lays it over the picture as before.
    expect(blueOf(1, [0x0b, 0x1f, 0x4b])).toBe(0);
  });

  it('lays nothing where no opening runs or no blue stands', () => {
    expect(openingBlueOf({})).toBe(0);
    expect(openingBlueOf({ opening: null })).toBe(0);
    expect(blueOf(0)).toBe(0);
    expect(blueOf(-1)).toBe(0);
    expect(blueOf(Number.NaN)).toBe(0);
    expect(blueOf(3)).toBe(1);
  });

  it("gives the card the measured light over the frame's exposure, so the picture is one blue at every hour", () => {
    expect(openingLight(1)).toEqual([...OPENING_LAID.scene]);
    const night = openingLight(4), noon = openingLight(0.5);
    for (let channel = 0; channel < 3; channel += 1) {
      expect(night[channel]! * 4).toBeCloseTo(OPENING_LAID.scene[channel]!, 12);
      expect(noon[channel]! * 0.5).toBeCloseTo(OPENING_LAID.scene[channel]!, 12);
    }
    // A deep blue: the blue channel leads and no channel is nothing.
    expect(OPENING_LAID.scene[2]).toBeGreaterThan(OPENING_LAID.scene[1]);
    expect(OPENING_LAID.scene[1]).toBeGreaterThan(OPENING_LAID.scene[0]);
    expect(OPENING_LAID.scene[0]).toBeGreaterThan(0);
  });

  it('is the last part the world registers, in the pass behind, and the world says when it laid the blue', () => {
    const world = readText('src/world/index.ts');
    const registrations = [...world.matchAll(/^register\w*\(.*$/gm)].map((found) => found[0]);
    expect(registrations.at(-1)).toBe('registerPart(OPENING_LAID.part, createOpeningBlueDrawer);');
    expect(OPENING_LAID.pass).toBe('behind');
    expect(world).toContain('openingBlueDrawn: ');
    // The runtime reads that word before it lays the blue itself.
    expect(readText('src/capture/drawn.ts')).toContain('info.openingBlueDrawn === true');
  });

  it("draws with three.js's own plain material, has its door, and reads no clock and no chance", () => {
    const text = readText('src/world/stage/opening.ts');
    expect(text).toContain('new MeshBasicMaterial(');
    expect(text).toContain('warmBuffers(');
    expect(text).not.toMatch(/ShaderMaterial|gl_FragColor|Math\.random|Date\.now|performance\.now/);
  });

  it('is a built part in the register', () => {
    const { parts } = readJson<{ parts: { name: string; state: string; file: string | null }[] }>('parts/PARTS.json');
    const row = parts.find((part) => part.name === OPENING_LAID.part);
    expect(row?.state).toBe('built');
    expect(row?.file).toBe('src/world/stage/opening.ts');
  });
});
