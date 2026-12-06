// A LOOK'S OWN ENTRY, never the app's: it gives the part `map-slab` the land's drawer before the app starts, so the
// built app draws the land in place of the stage's box on the Map (the stage hangs the land with its own lines; this is
// how a look sees it before that). The land lies by the stage's ONE function, `mapGroundOfPlane` (src/scenes/map/chips.ts),
// handed the baked grid's points in the grid's plane: no number of the stage is copied and no fit is made here.
// Built only by scripts/land/look.mjs, into a folder outside the repo.
import meta from '../../data/showcase/day/fields/now/2026061902/meta.json';
import { loadConfig } from '../../src/core/config';
import { parseFieldsMeta } from '../../src/data/fields';
import { mapGroundOfPlane, mapStagingOf } from '../../src/scenes/map/chips';
import { registerPart } from '../../src/world/index';
import { landPart, planeOfGrid, rectangleOf, type LandLay, type LandReading } from '../../src/world/land/index';
import { LAND_READING, TOP_PICTURE } from '../../src/world/land/settings';

const fields = parseFieldsMeta(meta);
const layer = Object.values(fields.layers)[0]!;
const rectangle = rectangleOf(layer);
const config = loadConfig();
const lays = new Map<string, LandLay>();

/** The stage's laying of a layout: a point of the grid (cells) to the grid's plane (the data's numbers), then the stage's one function. */
function stageLay(layout: Parameters<typeof mapGroundOfPlane>[1]): LandLay {
  return (gridX, gridY) => {
    const plane = planeOfGrid(fields.grid, gridX, gridY);
    const at = mapGroundOfPlane(config, layout, plane.east, plane.north);
    return [at[0], at[2]];
  };
}

const land = { asked: [] as string[], settle: null as Promise<unknown> | null };
(window as unknown as { __land: typeof land }).__land = land;

const asked = new URLSearchParams(location.search);
const tried = asked.get('dress');

// THE PICTURE ON THE TOP is the glass's own now (its `slabTop`, handed by the land's drawer). `top=plain` draws the top with
// no picture, to compare; `line=[r,g,b,share,inner,outer]` tries another light and width for the lines.
const lineTry = asked.get('line');

// THE TRIALS OF THE RELIEF'S KIND (the lead's ruling of 8:53 AM, Dec 6: looks, no gate). `relief=A`, `B` or `C`, or a reading as
// json. A: a wider band (the ground softened a little less the ground under a far wider bell). B: A with the crests' own lines
// found and drawn as a narrow lip on a soft flank. C: B with every piece of a crest shorter than `shorterTexels` (28 texels, about 74 km), or nowhere strong, left out.
// With no `relief` the land is the settings' own (C with each crest judged against the ground near it).
const BAND = { narrowTexels: 4, wideTexels: 24, share: 1, floorM: 60, kneeM: 150 };
const CREST = { findTexels: 2, floorM: 30, least: 0.8, full: 14, shorterTexels: 0, strong: 0, lipM: 100, lipTexels: 0.7, flankM: 40, flankTexels: 2 };
const RELIEFS: Record<string, Partial<LandReading>> = {
  A: { band: BAND },
  B: { band: { ...BAND, crest: CREST } },
  C: { band: { ...BAND, crest: { ...CREST, shorterTexels: 28, strong: 0.6 } } },
  first: { band: undefined },                                // the first kind: ridges over a broad base
  flat: { baseShare: 0, band: { ...BAND, share: 0 } },       // no relief at all: the lines alone
};
const reliefTry = asked.get('relief'), linesTry = asked.get('lines');
const trial = {
  ...(reliefTry ? { reading: { ...LAND_READING, ...(RELIEFS[reliefTry] ?? (JSON.parse(reliefTry) as Partial<LandReading>)) } } : {}),
  ...(linesTry ? { lines: { ...TOP_PICTURE, ...(JSON.parse(linesTry) as object) } } : {}),
};
const drawer = landPart({
  ...(reliefTry || linesTry ? { trial } : {}),
  ...(asked.get('top') === 'plain' ? { plain: true } : {}),
  ...(lineTry ? { line: JSON.parse(lineTry) as number[] } : {}),
  ...(tried ? { dress: JSON.parse(tried) } : {}),
  ...(new URLSearchParams(location.search).get('body') === 'whole' ? { whole: true } : {}),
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
    if (!lay) { lay = stageLay(mapStagingOf(frame.format, config)); lays.set(key, lay); }
    return { key, lay };
  },
});
registerPart('map-slab', (context) => {
  const part = drawer(context);
  // The Map's own slab alone: the piece under the Storm page is not built, and this look does not draw it.
  return { ...part, draw(pass) { part.draw({ ...pass, objects: pass.objects.filter((object) => object.id === 'map.slab') }); } };
});
