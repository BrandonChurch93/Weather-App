// A LOOK'S OWN ENTRY, never the app's: it leaves a look's trials where the look's build of the world reads them
// (scripts/land/look.mjs lays them over what the stage gives the land's drawer on the part `map-slab`). The land is hung
// by the world's own line; nothing is registered here. Built only by scripts/land/look.mjs, into a folder outside the repo.
import { type LandGiven } from '../../src/world/land/index';
import { TOP_PICTURE } from '../../src/world/land/settings';

const asked = new URLSearchParams(location.search);
const tried = asked.get('dress');

// THE PICTURE ON THE TOP is the glass's own now (its `slabTop`, handed by the land's drawer). `top=plain` draws the top with
// no picture, to compare; `line=[r,g,b,share,inner,outer]` tries another light and width for the lines.
const lineTry = asked.get('line');

// THE TRIALS OF THE RELIEF'S KIND (`relief=`) and of a finer set (`fine=`) are gone with the reading the page made (the
// lead's ruling of Dec 7, 2026, 5:13 AM MT): the app reads the reading's baked files alone, so another reading is baked
// for (scripts/land/read.mjs) before it is looked at.
// `mesh=n`: the mesh's coarse step in texels of the country picture; `lines={...}`: other numbers of the top's lines.
const meshTry = Number(asked.get('mesh') ?? 0);
const linesTry = asked.get('lines');
const trial = {
  ...(meshTry > 0 ? { stepTexels: meshTry } : {}),
  ...(linesTry ? { lines: { ...TOP_PICTURE, ...(JSON.parse(linesTry) as object) } } : {}),
};
const nightTry = asked.get('night');
const look: Partial<LandGiven> = {
  ...(linesTry || meshTry > 0 ? { trial: trial as LandGiven['trial'] } : {}),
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
// `noback=1`, `backclear=[r,g,b,a]`, `behindclear=[r,g,b,a]`: what a cloud's front reads behind it (scripts/land/look.mjs).
{
  const g = globalThis as unknown as { __lookNoBack?: boolean; __lookBackClear?: number[]; __lookBehindClear?: number[] };
  if (asked.get('noback')) g.__lookNoBack = true;
  // `cdress={...}`: options of the glass's dress laid over what the clouds ask of it (scripts/land/look.mjs).
  if (asked.get('cdress')) (globalThis as unknown as { __lookCloudDress: unknown }).__lookCloudDress = JSON.parse(asked.get('cdress')!);
  if (asked.get('backclear')) g.__lookBackClear = JSON.parse(asked.get('backclear')!) as number[];
  if (asked.get('behindclear')) g.__lookBehindClear = JSON.parse(asked.get('behindclear')!) as number[];
}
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
