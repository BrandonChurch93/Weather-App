// The Sun page's sun on its arch (the stage's row `arch-sun`, kit/spec/SCREENS.md section 4): a first form in place of the stand-in's flat yellow ball (Brandon's order of Dec 11, 2026: the
// missing parts first). It is the family's one built sun as Sunny wears it, at the stage's box.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { registerFamilyParts } from '../src/world/family';
import { ARCH_SUN, KIND_SUNS } from '../src/world/family/settings';
import { MOVES, PART_COLOURS, SHAPES } from '../src/world/standin/settings';
import { readJson } from './helpers';

const config = loadConfig();

describe('family-arch-sun: the sun on the Sun page\'s arch', () => {
  it('is the family\'s to draw: the row is registered once, and the stand-in holds no colour, shape or move for it', () => {
    const names: string[] = [];
    registerFamilyParts((name) => { names.push(name); });
    expect(ARCH_SUN.row).toBe('arch-sun');
    expect(names.filter((name) => name === ARCH_SUN.row).length).toBe(1);
    for (const table of [MOVES, PART_COLOURS, SHAPES]) expect(ARCH_SUN.row in table).toBe(false);
  });
  it('is no kind\'s row: it wears Sunny\'s sun and Sunny\'s rows stay Sunny\'s', () => {
    expect(ARCH_SUN.kind).toBe('sunny');
    for (const kind of Object.values(KIND_SUNS)) expect(kind.rows).not.toContain(ARCH_SUN.row);
    expect(ARCH_SUN.widthShare).toBeGreaterThan(0.9); expect(ARCH_SUN.widthShare).toBeLessThan(1.2);
  });
  it('the Sun page stages one box of that row on every layout, a cube', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const address = parseAddress('/sun', config);
      const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null };
      const frame = stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config });
      const suns = frame.objects.filter((object) => object.part === ARCH_SUN.row);
      expect(suns.length, layout).toBe(1);
      expect(suns[0].box[0]).toBeGreaterThan(0); expect(suns[0].box[1]).toBe(suns[0].box[0]);
    }
  });
  it('the register says built, by the family\'s file', () => {
    const row = readJson<{ parts: { name: string; state: string; file: string }[] }>('parts/PARTS.json').parts.find((part) => part.name === ARCH_SUN.row)!;
    expect(row.state).toBe('built'); expect(row.file).toBe('src/world/family/index.ts');
  });
});
