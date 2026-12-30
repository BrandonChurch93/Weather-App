import type { Address } from '../../app/address';
import { readLayerAtStep, readRainAtStep, readTempAtStep, readStepShown } from '../../data/fieldDoor';
import { cellHeld, FIELD_RAIN_MOST_MMH, parseFieldsIndex, parseFieldsMeta, stepHourMs, type FieldGrid, type LayerRead } from '../../data/fields';
import { shippedPictureAddress, shippedReader, SHOWCASE_DAY } from '../../data/shipped';
import { landGrid, rectangleOf, texelOf, type GridRectangle } from '../../world/land/projection';

type Layer = Address['layer'];
export interface Base { grid: FieldGrid; box: GridRectangle; lines: ImageData }

export function locate(base: Pick<Base, 'grid' | 'box'>, lat: number, lon: number) {
  const p = landGrid(base.grid, lat, lon);
  return texelOf(base.box, 1, 1, p.x, p.y);
}

// The same signed-distance coast, state borders and lake edges as the full map.
// Keep a single reduced copy; the canvas never scales with device pixel ratio.
/**
 * The lines at half their size, as pixels. Where the browser can, the picture is decoded and halved off the page's
 * thread (`createImageBitmap`), and only the finished half is laid on a canvas the page reads. MEASURED Dec 28, 2026
 * (a software-drawn browser, phone size): the picture drawn straight to the canvas and read back held the page for
 * 375 to 548 ms in one task as the readings came in; this way about 10 ms, and the pixels are the same to the byte.
 */
async function halfLines(address: string): Promise<ImageData> {
  const read = (source: CanvasImageSource, width: number, height: number): ImageData => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('No land');
    context.drawImage(source, 0, 0, width, height);
    return context.getImageData(0, 0, width, height);
  };
  if (typeof createImageBitmap === 'function') {
    try {
      const whole = await createImageBitmap(await (await fetch(address)).blob());
      const width = Math.round(whole.width / 2), height = Math.round(whole.height / 2);
      const half = await createImageBitmap(whole, { resizeWidth: width, resizeHeight: height, resizeQuality: 'low' });
      whole.close();
      // A browser that did not halve it hands the whole picture back: the canvas halves it then, as before.
      const lines = read(half, width, height);
      half.close();
      return lines;
    } catch {
      // Below: the way every browser knows.
    }
  }
  const image = new Image();
  image.src = address;
  await image.decode();
  return read(image, Math.round(image.width / 2), Math.round(image.height / 2));
}

async function loadBase(): Promise<Base> {
  // Read beside the page, not at the host's root: the app is served from a folder.
  const [sheet, lines] = await Promise.all([fetch(new URL('land/land.json', document.baseURI).href).then(r => r.json()), halfLines(new URL('land/lines.png', document.baseURI).href)]);
  const { grid, layers } = parseFieldsMeta(await shippedReader(sheet.cutBy.meta));
  if (!layers.temp) throw new Error('No land');
  return { grid, box: rectangleOf(layers.temp), lines };
}

let base: Promise<Base> | undefined;
export function geography() {
  return base ??= loadBase().catch(error => { base = undefined; throw error; });
}

export async function weather(layer: Layer, ms: number, step: number, showcase: boolean, kind: string | null) {
  const prefix = SHOWCASE_DAY + '/fields/';
  // In Live mode only the source's guarded field door may supply weather.
  const json = async (path: string) => showcase ? shippedReader(prefix + path) : null;
  const bytes = async (path: string) => {
    const url = showcase ? await shippedPictureAddress(prefix + path) : null;
    if (!url) return null;
    const response = await fetch(url);
    return response.ok ? new Uint8Array(await response.arrayBuffer()) : null;
  };
  if (layer === 'rain') return readRainAtStep(ms, step, json, bytes);
  if (layer === 'temperature') return readTempAtStep(ms, step, json, bytes);
  if (layer === 'wind' && kind && showcase) {
    const picture = await readStepShown('wind', stepHourMs(ms, step), json, bytes);
    if (!picture) return null;
    const forecast = parseFieldsIndex(await json('index.json')).forecast;
    return forecast ? { picture, meta: parseFieldsMeta(await json(forecast.meta)) } : null;
  }
  return readLayerAtStep(layer, ms, step, json, bytes);
}

// Colour stops follow the interface legend. Wind is the magnitude of both
// components, never the gust channel. Missing cells retain the base land.
const temperature = [[63,113,213], [69,169,208], [195,205,148], [240,164,85], [220,84,62]];
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/**
 * THE MAP'S PICTURE IS PAINTED ONCE FOR WHAT IT IS PAINTED FROM. The Map's page is made anew at each coming of the Map
 * and at each minute of the place's clock, and each time it painted its land bare and then, the field read, its land
 * with the field: every pixel of the picture worked out again on the page's thread, in the frames of the change of
 * view. MEASURED Dec 29, 2026 (software drawing, 390 by 844 at 3, 820 by 1180 and 1440 by 900, the canvas's draws left
 * out, a picture of 1024 by 603): the bare land 9 to 14 ms in the tick of the tap, the land with its field 20 to 34 ms
 * some 140 to 360 ms after it, at every coming of the Map (3 of 3 on the phone, 1 of 1 on each of the others).
 * What is painted turns on the land (`base`), the layer's name, the field's grid, the layer's numbers and the field's
 * picture alone, so the last picture painted bare and the last painted with a field are kept, each with what it was
 * painted from, and a painting from the same is those bytes laid again: the same to the byte (tests/light-map.test.ts).
 * A field's picture is the same where it is the same object or holds the same bytes (a field read again is decoded
 * again). Two pictures are kept, about 2.5 MB each at that size.
 */
interface Painted { base: Base; layer: Layer; of: string; picture: LayerRead['picture'] | null; out: Uint8ClampedArray; ok: boolean }
let paintedBare: Painted | null = null, paintedField: Painted | null = null;
const samePicture = (a: LayerRead['picture'], b: LayerRead['picture']): boolean => {
  if (a === b) return true;
  if (a.width !== b.width || a.height !== b.height || a.channels !== b.channels || a.data.length !== b.data.length) return false;
  for (let i = 0; i < a.data.length; i++) if (a.data[i] !== b.data[i]) return false;
  return true;
};

export function paint(base: Base, layer: Layer, field: LayerRead | null, out: Uint8ClampedArray) {
  const of = field ? JSON.stringify([field.meta.grid, field.meta.layers[layer === 'temperature' ? 'temp' : layer] ?? null]) : '';
  const kept = field ? paintedField : paintedBare;
  if (kept && kept.base === base && kept.out.length === out.length && (!field || (kept.layer === layer && kept.of === of && samePicture(kept.picture!, field.picture)))) {
    out.set(kept.out);
    return kept.ok;
  }
  const ok = paintWhole(base, layer, field, out);
  const painted: Painted = { base, layer, of, picture: field ? field.picture : null, out: out.slice(), ok };
  if (field) paintedField = painted; else paintedBare = painted;
  return ok;
}

function paintWhole(base: Base, layer: Layer, field: LayerRead | null, out: Uint8ClampedArray) {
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
