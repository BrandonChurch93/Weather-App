// The Map's cloud banks (src/world/cloud-banks/): white sheets over the slab on the Cloud layer, where the day's
// cloud field says the sky is covered. Held here: the sheet lies on the field's own rectangle, a clear sky draws
// nothing, a higher sheet never stands where a lower one does not, the loop closes, nothing jumps, the scene hands
// the part its object on the Cloud layer alone, and the part is registered and its row is no stand-in.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { builtParts } from '../src/world';
import { BANKS } from '../src/world/cloud-banks/settings';
import { BANKS_FRAG, bankOf, banksLandOf, coverBytes, inlandOf, spread, driftOf, grainAt, grainNow, gridAt, loopOf, sheetLattice, sheetOf, shellsOf } from '../src/world/cloud-banks';
import { decodePng, parseFieldsMeta } from '../src/data/fields';
import { RIDES_THE_SLAB } from '../src/scenes/map/settings';
import { crossOf } from '../src/world/land/cross';
import { MOTION } from '../src/world/shared/motion';

const meta = parseFieldsMeta(JSON.parse(readFileSync('data/showcase/day/fields/now/2026061902/meta.json', 'utf8')));
const layer = meta.layers.cloud!;
const places = (): [number, number][] => { const list: [number, number][] = []; for (let x = 0; x <= 1; x += 0.04) for (let y = 0; y <= 0.6; y += 0.04) list.push([x, y]); return list; };

describe('map-cloud-banks', () => {
  it('the sheet lies on the field\'s own rectangle: its corners are the outer edges of the picture\'s corner cells, north row first', () => {
    const last = layer.centreOfFirstCell + layer.stride * (layer.columns - 1), north = layer.centreOfFirstCell + layer.stride * (layer.rows - 1), half = layer.stride / 2;
    expect(gridAt(layer, 0, 0)).toEqual([layer.centreOfFirstCell - half, north + half]);
    expect(gridAt(layer, 1, 1)).toEqual([last + half, layer.centreOfFirstCell - half]);
    // The middle of the picture's first cell (north-west) is the grid's point of that cell.
    expect(gridAt(layer, 0.5 / layer.columns, 0.5 / layer.rows)).toEqual([layer.centreOfFirstCell, north]);
    const lattice = sheetLattice(layer, (x, y) => [x, -y]);
    expect(lattice.positions.length).toBe((BANKS.mesh.across + 1) * (BANKS.mesh.down + 1) * 3);
    expect(lattice.indices.length).toBe(BANKS.mesh.across * BANKS.mesh.down * 6);
    expect(Math.max(...lattice.indices)).toBe((BANKS.mesh.across + 1) * (BANKS.mesh.down + 1) - 1);
    expect([lattice.positions[0], lattice.positions[1], lattice.positions[2]]).toEqual([layer.centreOfFirstCell - half, 0, -(north + half)]);
  });

  it('the cover is the field\'s percent; a cell with no data covers nothing', () => {
    const bytes = coverBytes({ data: Uint8Array.from([0, 50, 100, layer.noData]), channels: 1 }, layer);
    expect([...bytes]).toEqual([0, 128, 255, 0]);
  });

  it('a clear sky draws nothing and a covered one a whole bank, whatever the grain', () => {
    for (const grain of [0, 0.25, 0.5, 0.75, 1]) {
      expect(bankOf(0, grain)).toBe(0);
      expect(bankOf(0.1, grain)).toBeLessThan(0.2);
    }
    // The grain reads about one half (0.3 to 0.7 nearly everywhere): a covered sky is a bank there, half and more.
    for (const grain of [0.3, 0.5, 0.7]) expect(bankOf(1, grain)).toBeGreaterThan(0.5);
    expect(bankOf(1, 0.5)).toBe(1);
    // More cover, never less bank.
    for (const grain of [0.2, 0.5, 0.8]) for (let c = 0; c < 1; c += 0.02) expect(bankOf(c + 0.02, grain)).toBeGreaterThanOrEqual(bankOf(c, grain));
  });

  it('a bank heaps: a higher sheet never stands where a lower one does not, and no bank is no sheet', () => {
    for (const grain of [0, 0.5, 1]) for (let bank = 0; bank <= 1; bank += 0.05) for (let h = 0; h < 1; h += 0.1) expect(sheetOf(bank, h + 0.1, grain)).toBeLessThanOrEqual(sheetOf(bank, h, grain));
    for (const grain of [0, 0.5, 1]) for (let h = 0; h <= 1; h += 0.1) expect(sheetOf(0, h, grain)).toBe(0);
    // A whole bank: its lowest sheet is whole whatever the grain; its highest stands where the grain is high and not where it is low (the top is lumps).
    for (const grain of [0, 0.5, 1]) expect(sheetOf(1, 0, grain)).toBe(1);
    expect(sheetOf(1, 1, 1)).toBe(1);
    expect(sheetOf(1, 1, 0)).toBe(0);
  });

  it('the loop closes: the grain at the loop\'s end is the grain at its start, and reduced motion holds it still', () => {
    for (const [x, y] of places()) expect(grainNow(x, y, 1)).toBeCloseTo(grainNow(x, y, 0), 12);
    for (const [x, y] of places()) expect(grainNow(x, y, 0)).toBeCloseTo(grainAt(x, y), 12);
    expect(loopOf({ motionBars: 1.3, reducedMotion: true } as never)).toBe(0);
    expect(loopOf({ motionBars: MOTION.loopBars + 0.5, reducedMotion: false } as never)).toBeCloseTo(0.5 / MOTION.loopBars, 12);
    expect(driftOf(1)).toEqual([BANKS.drift[0] * MOTION.loopBars * MOTION.beatsPerBar, BANKS.drift[1] * MOTION.loopBars * MOTION.beatsPerBar]);
  });

  it('nothing jumps: from one frame of 60 a second to the next the grain changes by under 1 part in 100', () => {
    const frames = 60 * MOTION.loopBars * MOTION.beatsPerBar;
    let most = 0;
    for (const [x, y] of places()) for (let n = 0; n < frames; n += 7) most = Math.max(most, Math.abs(grainNow(x, y, (n + 1) / frames) - grainNow(x, y, n / frames)));
    expect(most).toBeLessThan(0.01);
  });

  it('the text is the plain numbers: the settings stand in it, and it reads the cover', () => {
    expect(BANKS_FRAG).toContain(`smoothstep(${BANKS.cover.from}, ${BANKS.cover.to}, cover`);
    expect(BANKS_FRAG).toContain('texture2D(uCover, vUv)');
    expect(BANKS_FRAG).toContain('discard');
  });

  it('the scene hands the part its object on the Cloud layer alone, it rides the slab, it is registered and its row is built', () => {
    const scene = readFileSync('src/scenes/map/index.ts', 'utf8');
    expect(scene).toContain(`if (address.layer === '${BANKS.layer}') objects.push(box(UNIT, 'map.banks', '${BANKS.part}'`);
    expect(RIDES_THE_SLAB.parts as readonly string[]).toContain(BANKS.part);
    expect(builtParts()).toContain(BANKS.part);
    const row = (JSON.parse(readFileSync('parts/PARTS.json', 'utf8')) as { parts: { name: string; state: string; file: string | null }[] }).parts.find((part) => part.name === BANKS.part);
    expect(row?.state).toBe('built');
    expect(row?.file).toBe('src/world/cloud-banks/index.ts');
  });
  it('one hour\'s field gives way to the next\'s by a cross, never in one frame: the cover is read between the field before and this one', () => {
    expect(BANKS_FRAG).toContain('mix(texture2D(uBefore, vUv).r, texture2D(uCover, vUv).r, uCross)');
    expect(BANKS.cross.bars).toBeGreaterThan(0);
    // The land's cross, which the drawer steps: whole at once on a capture page, a share at a time on a visitor's.
    const cross = crossOf(BANKS.cross.bars);
    expect(cross(false, 0, true)).toBe(0);
    expect(cross(true, 0.1, true)).toBe(1);
    const live = crossOf(BANKS.cross.bars);
    live(false, 0, false);
    const half = live(true, BANKS.cross.bars / 2, false);
    expect(half).toBeGreaterThan(0);
    expect(half).toBeLessThan(1);
    expect(live(true, BANKS.cross.bars, false)).toBe(1);
  });
  it('at a lower level a visitor\'s page draws fewer sheets and never none; a capture page draws them all', () => {
    expect(shellsOf({ capture: true, tier: 'low' })).toBe(BANKS.shells);
    expect(shellsOf({ capture: false, tier: 'final' })).toBe(BANKS.shells);
    expect(shellsOf({ capture: false, tier: 'high' })).toBe(BANKS.shells);
    expect(shellsOf({ capture: false, tier: 'medium' })).toBeLessThan(BANKS.shells);
    expect(shellsOf({ capture: false, tier: 'low' })).toBeLessThan(shellsOf({ capture: false, tier: 'medium' }));
    expect(shellsOf({ capture: false, tier: 'low' })).toBeGreaterThanOrEqual(2);
  });

  // The lead's word of Dec 11, 2026, 5:09 PM MT: the banks' edge soft, and the banks kept inside the land's outline.
  it('the soft edge: a hard step of the cover is spread over many cells, and a level field is left as it is', () => {
    const width = 60, height = 8, step = new Uint8Array(width * height).map((_, i) => (i % width < 30 ? 0 : 255));
    const soft = spread(step, width, height, 12), row = [...soft.slice(0, width)];
    expect(row[0]).toBe(0);
    expect(row[59]).toBe(255);
    for (let i = 1; i < width; i += 1) expect(row[i]!).toBeGreaterThanOrEqual(row[i - 1]!);
    expect(row.filter((v) => v > 0 && v < 255).length).toBeGreaterThanOrEqual(10);
    expect(Math.max(...row.slice(1).map((v, i) => v - row[i]!))).toBeLessThan(60);
    const level = new Uint8Array(width * height).fill(180);
    expect([...spread(level, width, height, 12)]).toEqual([...level]);
  });
  it('inside the land\'s outline: whole well inland, none out at sea, and a higher sheet stands further inland than a lower one', async () => {
    const sheet = JSON.parse(readFileSync('public/land/land.json', 'utf8')), land = banksLandOf(sheet, await decodePng(new Uint8Array(readFileSync(`public/land/${sheet.first.file}`))))!;
    const at = (u: number, v: number): number => land.data[Math.min(land.height - 1, Math.floor((v * land.height) / land.down)) * land.width + Math.min(land.width - 1, Math.floor((u * land.width) / land.across))]! / 255;
    const kansas = at(0.5, 0.5), pacific = at(0.02, 0.5), northEdge = at(0.5, 0.01);
    expect(inlandOf(kansas, 0)).toBe(1);
    expect(inlandOf(kansas, 1)).toBe(1);
    expect(inlandOf(pacific, 0)).toBe(0);
    expect(inlandOf(northEdge, 0)).toBe(0);
    for (let m = 0; m <= 1; m += 0.05) expect(inlandOf(m, 1)).toBeLessThanOrEqual(inlandOf(m, 0));
    // At a straight coast (one half) the lowest sheet has begun and the highest has not.
    expect(inlandOf(0.5, 0)).toBeGreaterThan(0);
    expect(inlandOf(0.5, 1)).toBe(0);
    expect(land.across).toBeCloseTo(1, 2);
    expect(land.down).toBeCloseTo(1, 2);
    expect(BANKS_FRAG).toContain('texture2D(uLand, vUv * uLandUv)');
    expect(banksLandOf({}, { data: new Uint8Array(4), channels: 4, width: 1, height: 1 })).toBeNull();
  });
});
