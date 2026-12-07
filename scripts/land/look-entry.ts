// A LOOK'S OWN ENTRY, never the app's: it leaves a look's trials where the look's build of the world reads them
// (scripts/land/look.mjs lays them over what the stage gives the land's drawer on the part `map-slab`). The land is hung
// by the world's own line; nothing is registered here. Built only by scripts/land/look.mjs, into a folder outside the repo.
import { type LandGiven, type LandReading } from '../../src/world/land/index';
import { LAND_READING, TOP_PICTURE } from '../../src/world/land/settings';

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
// `mesh=n`: the mesh's coarse step in texels of the country picture (a finer picture keeps the same lattice by a larger step);
// `fine=k`: a set `k` times as fine as the settings' is read by the same kilometres: every width of the reading that carries the
// broad shape goes by `k` (the base, the wide band, the mesh's and the coast's softening, the shortest crest, the ground near a
// crest, the lines' bell and the shore's line), and the widths that carry the grain stay in texels (the narrow band, the crests'
// finding, lip and flank), which is where a finer set shows. For the look of the phone's relief (the lead's ask B of Dec 6).
const fineTry = Number(asked.get('fine') ?? 0), meshTry = Number(asked.get('mesh') ?? 0);
const byFine = (k: number): { reading: LandReading; lines: typeof TOP_PICTURE; stepTexels: number } => {
  const r = LAND_READING, band = r.band, crest = band.crest;
  return {
    reading: { ...r, baseTexels: r.baseTexels * k, ridgeOverTexels: r.ridgeOverTexels * k, meshTexels: r.meshTexels * k, coastTexels: r.coastTexels * k,
      band: { ...band, wideTexels: band.wideTexels * k, crest: { ...crest, shorterTexels: crest.shorterTexels * k, near: { ...crest.near, texels: crest.near.texels * k } } } } as LandReading,
    lines: { ...TOP_PICTURE, bellTexels: TOP_PICTURE.bellTexels * k, shoreAtTexels: TOP_PICTURE.shoreAtTexels * k } as unknown as typeof TOP_PICTURE,
    stepTexels: 8 * k,
  };
};
const reliefTry = asked.get('relief'), linesTry = asked.get('lines');
const trial = {
  ...(fineTry > 0 ? byFine(fineTry) : {}),
  ...(meshTry > 0 ? { stepTexels: meshTry } : {}),
  ...(reliefTry ? { reading: { ...LAND_READING, ...(RELIEFS[reliefTry] ?? (JSON.parse(reliefTry) as Partial<LandReading>)) } } : {}),
  ...(linesTry ? { lines: { ...TOP_PICTURE, ...(JSON.parse(linesTry) as object) } } : {}),
};
const nightTry = asked.get('night');
const look: Partial<LandGiven> = {
  ...(reliefTry || linesTry || fineTry > 0 || meshTry > 0 ? { trial: trial as LandGiven['trial'] } : {}),
  ...(asked.get('top') === 'plain' ? { plain: true } : {}),
  ...(lineTry ? { line: JSON.parse(lineTry) as number[] } : {}),
  ...(tried ? { dress: JSON.parse(tried) } : {}),
  ...(asked.get('body') === 'whole' ? { whole: true } : {}),
  // `come=0.5`: the land drawn at that share of its coming (the land that comes late), standing still.
  ...(asked.get('come') ? { comeShare: Number(asked.get('come')) } : {}),
  // `grow=0`: the country's own body with its lines not yet grown in (the frame that follows the first body's).
  ...(asked.get('grow') ? { growShare: Number(asked.get('grow')) } : {}),
  // `cut=none`: the land not cut at the waterline, to compare.
  ...(asked.get('cut') === 'none' ? { uncut: true } : {}),
  // `first=only`: the small first body in place of the country's own; `first=none`: no first body.
  ...(asked.get('first') === 'only' || asked.get('first') === 'none' ? { first: asked.get('first') as 'only' | 'none' } : {}),
  // `night=off`: no edge of night (the land lit alike, as before it); `night={...}`: other numbers of `NIGHT`.
  ...(nightTry === 'off' ? { underSun: undefined } : nightTry ? { night: JSON.parse(nightTry) } : {}),
  // `towns={...}`: other numbers of `TOWNS`.
  ...(asked.get('towns') ? { towns: JSON.parse(asked.get('towns')!) } : {}),
};
(globalThis as unknown as { __landLook: Partial<LandGiven> }).__landLook = look;
// `storm={"given":{"set":{...},"dress":{...},"levelAt":[x,z]}}`: a look's trials laid over what the Storm stage gives the storm's piece.
// `level=medium` or `level=low`: the frame as that level would draw it (scripts/land/look.mjs, THE LEVEL).
// `standins=off`: the stand-ins' rows are not drawn (whose a thing in a frame is: the land's or a stand-in's).
if (asked.get('standins') === 'off') (globalThis as unknown as { __lookNoStandIns: boolean }).__lookNoStandIns = true;
if (asked.get('level')) (globalThis as unknown as { __lookLevel: string }).__lookLevel = asked.get('level')!;
(globalThis as unknown as { __landStorm: unknown }).__landStorm = asked.get('storm') ? JSON.parse(asked.get('storm')!) : {};
// THE CLOUDS' TRIALS (`clouds={...}`): numbers laid over the settings' (MAP_CLOUDS) by the look's build of src/world/land/clouds.ts.
(globalThis as unknown as { __cloudLook: unknown }).__cloudLook = asked.get('clouds') ? JSON.parse(asked.get('clouds')!) : undefined;
// `empty=1`: every dress of the glass is made on its mesh with every number at 0, its door walked, then filled (scripts/land/look.mjs, A DRESS MADE EMPTY).
if (asked.get('empty')) (globalThis as unknown as { __lookEmpty: boolean }).__lookEmpty = true;
// AN ARRIVAL SET BY HAND (`arrive={"*":{...}}` or by a body's id): what the Map's clouds hear in a look.
(globalThis as unknown as { __lookArrival: unknown }).__lookArrival = asked.get('arrive') ? JSON.parse(asked.get('arrive')!) : undefined;
// `warm=n`: the work ahead does its slice in one frame of `n` (a frame with a slice beside frames without); `frames=1`: every
// frame's time by the machine's own clock is left on the page with the slices done by then (scripts/land/slices.mjs).
(globalThis as unknown as { __landWarmEvery: number }).__landWarmEvery = Number(asked.get('warm') ?? 1);
if (asked.get('frames')) {
  const frames: { t: number; slices: number }[] = [];
  (globalThis as unknown as { __landFrames: typeof frames }).__landFrames = frames;
  const tick = (): void => { frames.push({ t: performance.now(), slices: ((globalThis as unknown as { __landSlices?: unknown[] }).__landSlices ?? []).length }); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
