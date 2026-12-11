// The door by which the world's drawers read a map field (kit/spec/DATA.md 6.5, 8.6): the Map's picture layers (cloud,
// temperature, wind) are drawn in the world, not in the values, so their pictures do not pass through `source.values`.
// Until Dec 11, 2026 the drawers read the shipped made day alone, and a Live page drew no layer at all. Now:
//   - the shipped made day's field where the instant shown is its own (a made page: no call leaves the site);
//   - else, on a Live page, the data repository's field, by the source's own guarded calls (the ceiling of D55 and the
//     host's rest count for these as for every other call). The source opens the door when it is made for a Live
//     address and leaves it shut for a made one, so capture and the showcase never call out.
// A first form: the door is the page's one, opened once; a page that changes from made to Live without a new load keeps it shut.
import { decodePng, parseFieldsIndex, readLayerNow, type LayerRead, type MapLayer, type Picture, type ReadFieldBytes, type ReadFieldJson } from './fields';

export interface FieldDoor {
  json: ReadFieldJson;
  bytes: ReadFieldBytes;
}

let door: FieldDoor | null = null;

/** The source's: opens the door on a Live page (its guarded readers of the data repository), or shuts it with null. */
export function openFieldDoor(next: FieldDoor | null): void {
  door = next;
}
/** The door as it stands: null on a made page and before any source is made. */
export const fieldDoor = (): FieldDoor | null => door;

/** One map layer at the instant shown (`readLayerNow`): the shipped day's, else the data repository's through the open door. */
export async function readLayerShown(layer: MapLayer, instantMs: number, shippedJson: ReadFieldJson, shippedBytes: ReadFieldBytes): Promise<LayerRead | null> {
  const made = await readLayerNow(layer, instantMs, shippedJson, shippedBytes);
  if (made !== null || door === null) return made;
  return readLayerNow(layer, instantMs, door.json, door.bytes);
}

const stepPicture = async (layer: MapLayer, hourMs: number, json: ReadFieldJson, bytes: ReadFieldBytes): Promise<Picture | null> => {
  try {
    const raw = await json('index.json');
    if (raw === null || raw === undefined) return null;
    const file = parseFieldsIndex(raw).forecast?.[layer].find((one) => one.validMs === hourMs);
    const got = file ? await bytes(file.path) : null;
    return got ? await decodePng(got) : null;
  } catch {
    return null;
  }
};

/** The forecast picture of one layer valid at an hour: the shipped day's, else the data repository's through the open door. Null with none. */
export async function readStepShown(layer: MapLayer, hourMs: number, shippedJson: ReadFieldJson, shippedBytes: ReadFieldBytes): Promise<Picture | null> {
  const made = await stepPicture(layer, hourMs, shippedJson, shippedBytes);
  if (made !== null || door === null) return made;
  return stepPicture(layer, hourMs, door.json, door.bytes);
}
