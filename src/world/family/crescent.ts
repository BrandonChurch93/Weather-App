// The moons' own light (a moon is a light, as the sun is: the lead's ruling of Dec 6, 2026, 1:31 AM MT, on D91): the glass's own `inner` light with a colour of its own
// (`NIGHT_MOON.light`), no lamp, no pass, no second glass, and it throws nothing on the plate or the sea.
//
// HISTORY: this file held the stand-in `today-night-moon` (faults 87 and 92): the Moon page's title crescent (the small icons' builder's `crescentMake`) drawn on TODAY's plate for
// all four moons of `moonRule`. I06 left it Dec 6, 2026, 6:50 AM MT (settings.ts, MOON); I37, I38 and I39 left it Dec 6, 2026, 5:50 PM MT (settings.ts, MOON_BALL), and the
// stand-in's body and its flag went with them. What stays here is what the built moons read: the light's colour and fit, and the first crescent's rim.
import type { GlassDressOptions, GlassInnerLight } from '../glass/dress';
import type { FamilyMesh } from './geometry';

/** The four moons of `moonRule` (the crescent, the half, the gibbous, the full), and the light and the rim the stand-in was fit with, which the built moons keep. */
// `rim`, `rimThin`: the clear rim's bright line.
// `light`: the moon's own light, by eye on the night row at the pairs' size (it was dark blue on dark blue and hardly seen), four rounds of stills, Dec 6, 2026, 1:50 to 1:55 AM MT:
// the brightest pixel of the crescent on Desktop's night row stands at 223, 223, 222 of 255 (none at 250 or over: no burn), a milk white with a darker rim where the bells end. `rgb`: its colour, linear, before exposure, at the
// sun height `fitSunDeg` (deep night, where the picture's exposure is at its most); at another height it is given so that light times exposure stays what it was fit at, `most`
// times at the most (index.ts, moonShare). `bands`: how many bands of light lie end to end on the crescent's middle line, over `sweep` of its way from horn to horn; `radius`: a
// band's soft radius, a share of the crescent's half thickness there; `amount`: of `rgb` at the middle, falling to `horn` of it at the last band.
export const NIGHT_MOON = {
  codes: ['I06', 'I37', 'I38', 'I39'] as readonly string[], rim: 60, rimThin: 4,
  light: { rgb: [0.32, 0.312, 0.292], fitSunDeg: -18, most: 4, bands: 8, sweep: 0.9, radius: 0.5, amount: 1, horn: 0.7 },
} as const;

export type NightMoon = { mesh: FamilyMesh; dress: GlassDressOptions; at: readonly [number, number, number]; /** A body with a light of its own: its lights at a share of the fitted amount. */ lights?: (share: number) => GlassInnerLight[]; /** The most times its fitted light it may be given toward dusk (none: `NIGHT_MOON.light.most`). */ most?: number };
