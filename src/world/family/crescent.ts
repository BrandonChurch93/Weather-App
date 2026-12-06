// TODAY's plate at night (fault 87, the lead's order of Dec 6, 2026, 12:38 AM MT, by Q51): the row asks `I06` there
// (`moonRule`) and the family builds no moon of its own, so the plate stood empty. Fault 92 (the lead's order of 1:31 AM
// MT): `moonRule` gives I37, I38 or I39 (half, gibbous, full) on a clear night with the moon up and 35% lit or more, so
// those three take this stand-in too: one crescent for all four moons, whatever the moon's phase.
//
// STAND-IN, named `today-night-moon`: the crescent drawn on the plate is the Moon page's title crescent, made by the
// small icons' builder (`crescentMake`, src/world/small/moon.ts, agreed Dec 6, 2026, 12:25 AM MT), not the row's own
// I06 of icons/platform. It is glass of the one kind, a small solid, and it holds a light of its own: the picture
// (`icon-I06`) is a milk-white crescent lit from within, with a clear rim, and a moon is a light, as the sun is (the
// lead's ruling of Dec 6, 2026, 1:31 AM MT, on D91: "one inner light, not a second lamp" speaks of the sun's rays). The
// light is the glass's own `inner` light with a colour of its own (`NIGHT_MOON.light`), no lamp, no pass, no second
// glass, and it throws nothing on the plate or the sea. It goes when the row's own I06 is built.
import { crescentMake } from '../small/moon';
import type { GlassDressOptions, GlassInnerLight } from '../glass/dress';
import type { FamilyMesh, Scale } from './geometry';
import { ARRIVAL } from './settings';

export const STAND_IN_TODAY_NIGHT_MOON = true;

/** The codes the stand-in answers to (the four moons of `moonRule`), and its size and place on the plate as shares of the icon's span. */
// `spanShare`: the title's crescent stands taller than the icon's span, so it is made smaller to stand clear of the plate's top (0.62 to 0.74 with the light: the picture's
// crescent is 0.57 of its plate's width high, MEASURED on `icon-I06`, 290 of 510 px; ours was 0.44).
// `rim`, `rimThin`: the clear rim's bright line. `vapour`: whether the title's rim of vapour is kept (it is set for the Moon page's own light; on the plate at night light() gives it
// next to nothing and it covers the crescent near black: the stills of Dec 6, 2026, 12:44 to 12:50 AM MT).
// `light`: the moon's own light, by eye on the night row at the pairs' size (it was dark blue on dark blue and hardly seen), four rounds of stills, Dec 6, 2026, 1:50 to 1:55 AM MT:
// the brightest pixel of the crescent on Desktop's night row stands at 223, 223, 222 of 255 (none at 250 or over: no burn), a milk white with a darker rim where the bells end. `rgb`: its colour, linear, before exposure, at the
// sun height `fitSunDeg` (deep night, where the picture's exposure is at its most); at another height it is given so that light times exposure stays what it was fit at, `most`
// times at the most (index.ts, moonShare). `bands`: how many bands of light lie end to end on the crescent's middle line, over `sweep` of its way from horn to horn; `radius`: a
// band's soft radius, a share of the crescent's half thickness there; `amount`: of `rgb` at the middle, falling to `horn` of it at the last band.
export const NIGHT_MOON = {
  codes: ['I06', 'I37', 'I38', 'I39'] as readonly string[], spanShare: 0.74, at: [0, 0.04, 0], rim: 60, rimThin: 4, vapour: false,
  light: { rgb: [0.32, 0.312, 0.292], fitSunDeg: -18, most: 4, bands: 8, sweep: 0.9, radius: 0.5, amount: 1, horn: 0.7 },
} as const;

/** How far short of its neighbour a band ends, in soft radii: where two bells `exp(-d * d / (r * r))` sum to 1, d = r * sqrt(ln 2). */
const JOIN = Math.sqrt(Math.LN2);

export type NightMoon = { mesh: FamilyMesh; dress: GlassDressOptions; at: readonly [number, number, number]; /** A stand-in with a light of its own: its lights at a share of the fitted amount. */ lights?: (share: number) => GlassInnerLight[]; /** The most times its fitted light it may be given toward dusk (none: `NIGHT_MOON.light.most`). */ most?: number };

/**
 * The crescent's lights, read from its mesh (no number of the small icons' folder is read here): the crescent is a round body swept along an arc about the mesh's own origin, so its
 * middle line is the arc of the vertices' mean radius between the two horns, and its half thickness at a place is how far the vertices there stand from that arc.
 */
export function moonBands(mesh: FamilyMesh, look: typeof NIGHT_MOON.light = NIGHT_MOON.light): GlassInnerLight[] {
  const p = mesh.positions, n = p.length / 3;
  let cx = 0, cy = 0, radius = 0;
  for (let v = 0; v < n; v++) { cx += p[v * 3]; cy += p[v * 3 + 1]; radius += Math.hypot(p[v * 3], p[v * 3 + 1]); }
  radius /= n;
  // The horns: the vertices' angles about the origin, counted from the side the crescent's weight stands on (its sweep is under a whole turn).
  const mid = Math.atan2(cy, cx), turnOf = (v: number): number => { const d = Math.atan2(p[v * 3 + 1], p[v * 3]) - mid; return d - 2 * Math.PI * Math.round(d / (2 * Math.PI)); };
  let from = 0, to = 0;
  for (let v = 0; v < n; v++) { const d = turnOf(v); if (d < from) from = d; if (d > to) to = d; }
  const centre = (from + to) / 2, half = ((to - from) / 2) * look.sweep, step = (2 * half) / look.bands;
  const lights: GlassInnerLight[] = [];
  for (let k = 0; k < look.bands; k++) {
    const turn = centre - half + (k + 0.5) * step, a = mid + turn, x = Math.cos(a), y = Math.sin(a);
    // The crescent's half thickness at this band: the farthest a vertex within the band's sweep stands from the arc, in the picture's plane.
    let thick = 0;
    for (let v = 0; v < n; v++) if (Math.abs(turnOf(v) - turn) <= step / 2) thick = Math.max(thick, Math.abs(Math.hypot(p[v * 3], p[v * 3 + 1]) - radius));
    const off = look.bands > 1 ? Math.abs((k + 0.5) / look.bands - 0.5) * 2 : 0;
    // Two bands that meet end to end would each give their whole amount at the join, so each ends `JOIN` of its soft radius short of it: there the two bells sum to one amount.
    const soft = Math.max(thick * look.radius, radius * 1e-3), reach = Math.max(0, radius * step * 0.5 - JOIN * soft);
    lights.push({ at: [x * radius, y * radius, 0], radiusM: soft, amount: look.amount * (1 - (1 - look.horn) * off), along: [-y * reach, x * reach, 0] });
  }
  return lights;
}

/** The stand-in's body for an icon `spanM` wide: one mesh, about its own origin, `at` in metres from the icon's middle. Not cheap enough for every frame: keep it by a key. */
export function nightMoon(spanM: number, scale: Scale): NightMoon {
  const made = crescentMake(spanM * NIGHT_MOON.spanShare, scale);
  const { milk, ...clear } = made.dress;
  const dress: GlassDressOptions = { ...clear, ...(NIGHT_MOON.vapour && milk ? { milk } : {}), rim: NIGHT_MOON.rim, rimThin: NIGHT_MOON.rimThin, inner: { own: NIGHT_MOON.light.rgb }, /* May be drawn forming, as the row's other bodies (index.ts). */ arrival: { ...ARRIVAL } };
  const bands = moonBands(made.mesh);
  return {
    mesh: made.mesh, dress, at: [(made.at[0] + NIGHT_MOON.at[0]) * spanM, (made.at[1] + NIGHT_MOON.at[1]) * spanM, (made.at[2] + NIGHT_MOON.at[2]) * spanM],
    lights: (share) => bands.map((light) => ({ ...light, amount: light.amount * share })),
  };
}
