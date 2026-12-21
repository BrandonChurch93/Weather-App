import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { decodePng, parseFieldsMeta, type Picture } from '../src/data/fields';
import { locate, paint } from '../src/ui/lightMap/raster';
import { rectangleOf } from '../src/world/land/projection';

const sheet = JSON.parse(readFileSync('public/land/land.json', 'utf8'));
const meta = parseFieldsMeta(JSON.parse(readFileSync(sheet.cutBy.meta, 'utf8')));
const grid = meta.grid;
const box = rectangleOf(meta.layers.temp);

describe('visitor map', () => {
  it('registers cities, water and the Great Lakes with the actual coastline texture', async () => {
    const { width, height, channels, data } = await decodePng(readFileSync('public/land/lines.png'));
    const land = (lat: number, lon: number) => {
      const { u, v } = locate({ grid, box }, lat, lon);
      const i = (Math.floor(v * height) * width + Math.floor(u * width)) * channels;
      return data[i] > sheet.lines.coast.middle && data[i + 2] < sheet.lines.lake.middle;
    };
    expect(land(39.74, -104.99)).toBe(true);
    expect(land(33.75, -84.39)).toBe(true);
    expect(land(43.5, -87)).toBe(false);
    expect(land(27, -90)).toBe(false);
  });

  it('paints all four shipped layers and drops stale colour on absent data or a mismatched grid', async () => {
    const width = 180, height = 106;
    const lines = { width, height, data: new Uint8ClampedArray(width * height * 4) } as ImageData;
    for (let i = 0; i < lines.data.length; i += 4) { lines.data[i] = 255; lines.data[i + 1] = 255; }
    const base = { grid, box, lines };
    const out = new Uint8ClampedArray(lines.data.length);
    expect(paint(base, 'temperature', null, out)).toBe(false);
    const bare = out.slice();
    const picture = async (file: string): Promise<Picture> => decodePng(readFileSync(file));
    const fields = 'data/showcase/day/fields/';
    const index = JSON.parse(readFileSync(fields + 'index.json', 'utf8'));
    const rain = index.families.rain;
    for (const name of ['temperature', 'wind', 'cloud', 'rain'] as const) {
      const file = name === 'rain' ? fields + rain.files.at(-1).path :
        sheet.cutBy.meta.replace('meta.json', (name === 'temperature' ? 'temp' : name) + '.png');
      const read = { meta: name === 'rain' ? parseFieldsMeta(JSON.parse(readFileSync(fields + rain.meta, 'utf8'))) : meta,
        picture: await picture(file) };
      expect(paint(base, name, read, out)).toBe(true);
      expect(out.some((v, i) => v !== bare[i])).toBe(true);
      expect(paint({ ...base, grid: { ...grid, centralLongitude: grid.centralLongitude + 1 } }, name, read, out)).toBe(false);
      expect(out.every((v, i) => v === bare[i])).toBe(true);
    }
  });
});
