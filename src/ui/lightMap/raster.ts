import type { Address } from '../../app/address';
import { readLayerAtStep, readRainAtStep, readTempAtStep, readStepShown } from '../../data/fieldDoor';
import { parseFieldsIndex, parseFieldsMeta, stepHourMs, type FieldGrid, type LayerRead } from '../../data/fields';
import { shippedPictureAddress, shippedReader, SHOWCASE_DAY } from '../../data/shipped';
import { landGrid, rectangleOf, texelOf, type GridRectangle } from '../../world/land/projection';
import { paintWhole } from './paintWhole';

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
  const of = paintedOf(layer, field);
  const kept = keptPaint(base, layer, field, of, out.length);
  if (typeof kept !== 'string') {
    out.set(kept.out);
    return kept.ok;
  }
  return paintAnew(base, layer, field, of, out);
}

/**
 * Round 42 (root's Order 7, Dec 30, 2026, 7:48 AM MT): `paint` in its three parts, as it was, for the Map's worker
 * (./offPage.ts) to share the two kept pictures with the page. What a field is painted from beyond its picture and the
 * land: its grid and its layer's numbers, as words (`''` bare). Worked out once for each ask: every field read comes
 * new from the field door (src/data/fieldDoor.ts), so a key kept by the field object would never be met again.
 */
export function paintedOf(layer: Layer, field: LayerRead | null): string {
  return field ? JSON.stringify([field.meta.grid, field.meta.layers[layer === 'temperature' ? 'temp' : layer] ?? null]) : '';
}

/**
 * The picture kept for these, or why none is (each miss is told by the first part of what it is painted from that is
 * not the kept picture's): 'nothing kept', 'land', 'size', 'layer', 'grid or scale', 'picture'.
 */
export function keptPaint(base: Base, layer: Layer, field: LayerRead | null, of: string, length: number): { out: Uint8ClampedArray; ok: boolean } | string {
  const kept = field ? paintedField : paintedBare;
  if (!kept) return 'nothing kept';
  if (kept.base !== base) return 'land';
  if (kept.out.length !== length) return 'size';
  if (field) {
    if (kept.layer !== layer) return 'layer';
    if (kept.of !== of) return 'grid or scale';
    if (!samePicture(kept.picture!, field.picture)) return 'picture';
  }
  return kept;
}

/** Keeps `out` as the picture painted from these: as it is, not copied (the worker's answer is the page's own). */
export function keepPaint(base: Base, layer: Layer, field: LayerRead | null, of: string, out: Uint8ClampedArray, ok: boolean): void {
  const painted: Painted = { base, layer, of, picture: field ? field.picture : null, out, ok };
  if (field) paintedField = painted; else paintedBare = painted;
}

/** Paints the picture on the page's thread and keeps a copy of it: `paint` where nothing kept will do. */
export function paintAnew(base: Base, layer: Layer, field: LayerRead | null, of: string, out: Uint8ClampedArray): boolean {
  const ok = paintWhole(base, layer, field, out);
  keepPaint(base, layer, field, of, out.slice(), ok);
  return ok;
}
