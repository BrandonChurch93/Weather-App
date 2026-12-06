// A LOOK'S OWN ENTRY, never the app's: it gives the part `map-slab` the land's drawer before the app starts, so the
// built app draws the slab in place of the stage's box. The laying used here is a STAND-IN for the stage's one function
// (the stage hangs the land with its own): a flat fit, by least squares, of the stage's present `mapGround` over the
// land, so no number of the stage is copied. Built only by scripts/land/look.mjs, into a folder outside the repo.
import meta from '../../data/showcase/day/fields/now/2026061902/meta.json';
import { loadConfig } from '../../src/core/config';
import { parseFieldsMeta } from '../../src/data/fields';
import { mapGround, mapStagingOf } from '../../src/scenes/map/chips';
import { registerPart } from '../../src/world/index';
import { landPart, landPlace, rectangleOf, type LandLay } from '../../src/world/land/index';

const fields = parseFieldsMeta(meta);
const layer = Object.values(fields.layers)[0]!;
const rectangle = rectangleOf(layer);
const config = loadConfig();
const lays = new Map<string, LandLay>();

/** The flat function nearest the stage's `mapGround` over the grid's rectangle: x and z each a + b gridX + c gridY. */
function fit(layout: Parameters<typeof mapGround>[1]): LandLay {
  const rows: [number, number, number, number][] = [];
  for (let j = 0; j <= 8; j++) for (let i = 0; i <= 12; i++) {
    const gx = 150 + (i / 12) * 1540, gy = 120 + (j / 8) * 860;
    const place = landPlace(fields.grid, gx, gy);
    const at = mapGround(config, layout, place.latitude, place.longitude);
    rows.push([gx, gy, at[0], at[2]]);
  }
  const n = rows.length;
  const mean = (k: number) => rows.reduce((sum, row) => sum + row[k]!, 0) / n;
  const mx = mean(0), my = mean(1);
  let sxx = 0, sxy = 0, syy = 0;
  for (const row of rows) { sxx += (row[0] - mx) ** 2; sxy += (row[0] - mx) * (row[1] - my); syy += (row[1] - my) ** 2; }
  const det = sxx * syy - sxy * sxy;
  const solve = (k: 2 | 3): [number, number, number] => {
    const mk = mean(k);
    let sxk = 0, syk = 0;
    for (const row of rows) { sxk += (row[0] - mx) * (row[k] - mk); syk += (row[1] - my) * (row[k] - mk); }
    const b = (sxk * syy - syk * sxy) / det, c = (syk * sxx - sxk * sxy) / det;
    return [mk - b * mx - c * my, b, c];
  };
  const x = solve(2), z = solve(3);
  return (gx, gy) => [x[0] + x[1] * gx + x[2] * gy, z[0] + z[1] * gx + z[2] * gy];
}

const land = { asked: [] as string[], settle: null as Promise<unknown> | null };
(window as unknown as { __land: typeof land }).__land = land;

const tried = new URLSearchParams(location.search).get('dress');

registerPart('map-slab', landPart({
  ...(tried ? { dress: JSON.parse(tried) } : {}),
  read(path) {
    land.asked.push(path);
    const got = fetch(path).then(async (answer) => {
      if (!answer.ok) throw new Error(`${path}: ${answer.status}`);
      return new Uint8Array(await answer.arrayBuffer());
    });
    land.settle = Promise.all([land.settle, got.catch(() => null)]);
    return got;
  },
  fields: () => ({ grid: fields.grid, rectangle }),
  laying(frame) {
    const key = frame.format.layout;
    let lay = lays.get(key);
    if (!lay) { lay = fit(mapStagingOf(frame.format, config)); lays.set(key, lay); }
    return { key, lay };
  },
}));
