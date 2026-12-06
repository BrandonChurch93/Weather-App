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
const reliefTry = asked.get('relief'), linesTry = asked.get('lines');
const trial = {
  ...(reliefTry ? { reading: { ...LAND_READING, ...(RELIEFS[reliefTry] ?? (JSON.parse(reliefTry) as Partial<LandReading>)) } } : {}),
  ...(linesTry ? { lines: { ...TOP_PICTURE, ...(JSON.parse(linesTry) as object) } } : {}),
};
const nightTry = asked.get('night');
const look: Partial<LandGiven> = {
  ...(reliefTry || linesTry ? { trial } : {}),
  ...(asked.get('top') === 'plain' ? { plain: true } : {}),
  ...(lineTry ? { line: JSON.parse(lineTry) as number[] } : {}),
  ...(tried ? { dress: JSON.parse(tried) } : {}),
  ...(asked.get('body') === 'whole' ? { whole: true } : {}),
  // `night=off`: no edge of night (the land lit alike, as before it); `night={...}`: other numbers of `NIGHT`.
  ...(nightTry === 'off' ? { underSun: undefined } : nightTry ? { night: JSON.parse(nightTry) } : {}),
};
(globalThis as unknown as { __landLook: Partial<LandGiven> }).__landLook = look;
