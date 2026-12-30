// THE MAP'S PICTURE, WORKED OUT PIXEL BY PIXEL: moved whole from ./raster.ts in round 42 (root's Order 7, Dec 30, 2026,
// 7:48 AM MT), not written again, so the page (./raster.ts, `paint`) and the Map's worker (./paint.worker.ts) paint
// with the one function and the same bytes come of the same numbers.
import type { Address } from '../../app/address';
import { cellHeld, FIELD_RAIN_MOST_MMH, type FieldGrid, type LayerRead } from '../../data/fields';
import type { Base } from './raster';

type Layer = Address['layer'];

// Colour stops follow the interface legend. Wind is the magnitude of both
// components, never the gust channel. Missing cells retain the base land.
const temperature = [[63,113,213], [69,169,208], [195,205,148], [240,164,85], [220,84,62]];
const clamp = (v: number) => Math.max(0, Math.min(1, v));

export function paintWhole(base: Base, layer: Layer, field: LayerRead | null, out: Uint8ClampedArray) {
  const { lines: { width, height, data }, box } = base;
  const key = layer === 'temperature' ? 'temp' : layer;
  const def = field?.meta.layers[key];
  const grid = field?.meta.grid;
  // Do not silently stretch a field from an incompatible projection.
  const aligned = grid && (Object.keys(base.grid) as (keyof FieldGrid)[]).every(k => Math.abs(grid[k] - base.grid[k]) < 1e-6);
  const dx = (box.east - box.west) / width, dy = (box.north - box.south) / height;
  let samples = 0;
  for (let i = 0; i < data.length; i += 4) {
    const coast = Math.min(data[i] - 128, 128 - data[i + 2]);
    if (coast < -12) { out[i + 3] = 0; continue; }
    const x = (i / 4) % width, y = Math.floor(i / 4 / width);
    const light = 1 - y / height;
    let r = 27 + light * 32, g = 51 + light * 43, b = 88 + light * 48;
    if (def && field && aligned && coast >= 0) {
      const col = Math.round((box.west + (x + .5) * dx - def.centreOfFirstCell) / def.stride);
      const row = Math.round((box.north - (y + .5) * dy - def.centreOfFirstCell) / def.stride);
      const v = cellHeld(key, def, field.picture, col, row);
      if (v !== null && (key !== 'rain' || (v >= 0 && v <= FIELD_RAIN_MOST_MMH))) {
        samples++;
        if (key === 'temp') {
          const t = 4 * clamp((v - 20) / 85), j = Math.min(3, Math.floor(t)), a = temperature[j], c = temperature[j + 1];
          r = a[0] + (c[0] - a[0]) * (t - j);
          g = a[1] + (c[1] - a[1]) * (t - j);
          b = a[2] + (c[2] - a[2]) * (t - j);
        } else if (key === 'rain') {
          if (v > 0) {
            const t = clamp(Math.sqrt(v / 16));
            r = 102 + 122 * t; g = 149 + 64 * t; b = 255;
          }
        } else {
          const north = key === 'wind' ? cellHeld(key, def, field.picture, col, row, 1) : 0;
          if (north === null) samples--;
          else {
            const t = key === 'cloud' ? clamp(v / 100) : clamp(Math.hypot(v, north) / 30);
            r += (233 - r) * t; g += (245 - g) * t; b += (255 - b) * t;
          }
        }
      }
    }
    const edge = clamp(1 - Math.abs(coast) / 20);
    const state = clamp(1 - data[i + 1] / 38);
    const contrast = r + g > 320 ? -95 : 87;
    out[i] = r + edge * 133 + state * contrast;
    out[i + 1] = g + edge * 148 + state * contrast;
    out[i + 2] = b + edge * 155 + state * contrast;
    out[i + 3] = 255 * clamp((coast + 12) / 15);
  }
  return samples > 0;
}
