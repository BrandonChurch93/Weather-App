// TODAY's plate at night (fault 87, the lead's order of Dec 6, 2026, 12:38 AM MT, by Q51): the row asks `I06` there
// (`moonRule`) and the family builds no moon of its own, so the plate stood empty. Fault 92 (the lead's order of 1:31 AM
// MT): `moonRule` gives I37, I38 or I39 (half, gibbous, full) on a clear night with the moon up and 35% lit or more, so
// those three take this stand-in too: one crescent for all four moons, whatever the moon's phase.
//
// STAND-IN, named `today-night-moon`: the crescent drawn on the plate is the Moon page's title crescent, made by the
// small icons' builder (`crescentMake`, src/world/small/moon.ts, agreed Dec 6, 2026, 12:25 AM MT), not the row's own
// I06 of icons/platform. It is glass of the one kind (a small solid with a pale rim of vapour, no `inner`, no lamp:
// D91) and it is lit by light() alone. It goes when the row's own I06 is built.
import { crescentMake } from '../small/moon';
import type { GlassDressOptions } from '../glass/dress';
import type { FamilyMesh, Scale } from './geometry';

export const STAND_IN_TODAY_NIGHT_MOON = true;

/** The codes the stand-in answers to (the four moons of `moonRule`), and its size and place on the plate as shares of the icon's span. */
// `spanShare`: the title's crescent stands taller than the icon's span, so it is made smaller to stand clear of the plate's top.
// `rim`, `rimThin`: the title's dress carries a rim of vapour set for the Moon page's own light; on the plate at night light() gives that vapour next to nothing and it covered
// the crescent near black (the stills of Dec 6, 2026, 12:44 to 12:50 AM MT: its light times 4 and times 40 changed nothing, larger masses made it darker). So the stand-in is
// the crescent as CLEAR glass with pale rim lines, lit by light() alone: no vapour, no inner light, no lamp (D91). It is NOT the cream of the ring's moons: see the report.
export const NIGHT_MOON = { codes: ['I06', 'I37', 'I38', 'I39'] as readonly string[], spanShare: 0.62, at: [0, 0.04, 0], rim: 60, rimThin: 4 } as const;

export type NightMoon = { mesh: FamilyMesh; dress: GlassDressOptions; at: readonly [number, number, number] };

/** The stand-in's body for an icon `spanM` wide: one mesh, about its own origin, `at` in metres from the icon's middle. Not cheap enough for every frame: keep it by a key. */
export function nightMoon(spanM: number, scale: Scale): NightMoon {
  const made = crescentMake(spanM * NIGHT_MOON.spanShare, scale);
  const { milk: _vapour, ...clear } = made.dress;
  const dress: GlassDressOptions = { ...clear, rim: NIGHT_MOON.rim, rimThin: NIGHT_MOON.rimThin };
  return { mesh: made.mesh, dress, at: [(made.at[0] + NIGHT_MOON.at[0]) * spanM, (made.at[1] + NIGHT_MOON.at[1]) * spanM, (made.at[2] + NIGHT_MOON.at[2]) * spanM] };
}
