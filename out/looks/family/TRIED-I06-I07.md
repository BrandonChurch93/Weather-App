# I06 and I07: what was tried and what each gave

For the world's builder, who takes the question next (the lead's word, Dec 6, 2026, 8:08 AM MT): can the moon's form and
the stars' facets be had from `light()` with the glass as it stands? Written by the family's builder. Every row is a still
looked at by eye on Desktop (2816 px wide, the icon about 125 px across on its plate), once on the night row
(`diag=night&kind=clear_night`) and once on the Showcase's dusk, beside `references/approved/icons/platform` I06 and I07.
The codes were forced onto the row's plates in a lab page; the numbers taken are in `settings.ts` (`MOON`, `STARS`).

## What the pictures have and ours do not

- I06: clear glass with a pearl body inside; a soft roll (brighter along the outer curve, greyer toward the hollow); a rosy
  cast; a clear rim about a tenth of the width with thin bright lines; clear horn tips; a long warm glint down the left edge.
  Ours: a flat, even white shape with a thin outline and a soft grey rim band.
- I07: broad faceted silver-blue points with a ridge down each, bright and dark faces, a small white point with a flare.
  Ours: dashed outlines round a white point; no faces.

## I06, the moon (the dress is the small solid's; its light is the glass's `inner` light, bands along the crescent)

| Trial | Numbers | What it gave |
| --- | --- | --- |
| first drawing | the stand-in's light (`radius` 0.5, `amount` 1, `most` 4), mesh 48 by 14, `depthShare` 0.17, `rim` 60 | eight straight bands read as a mottle on the curve; grey at dusk; a heavy white outline |
| m2 | `depthShare` 0.24, mesh 72 by 24, `radius` 0.7, `amount` 0.9, `most` 64 | smooth even white, as bright at dusk; flat to the outline; no rim |
| A | `radius` 0.55, `amount` 1.6 | a slight mottle; a little fall toward the rim |
| B | `depthShare` 0.3, `radius` 0.6, `amount` 2.5 | too bright; a halo outside the body at night |
| C | `radius` 0.5, `amount` 1.8, `tube` { inShare 0.14, amount 20, wideShare 0.05 } | a rim line reads; two loud white hoops at dusk |
| D | `radius` 0.45, `amount` 2.2, no tube | bright middle falling to the rim; no rim line |
| E | C with `rgb` [0.34, 0.31, 0.28], `tube` { 0.18, 12, 0.05 } | warmer; a wider rim band; the outline still heavy |
| F | `amount` 1.5, `tube` { 0.12, 30, 0.035 } | one thin loud line |
| J | E with `rim` 20, tube amount 6 | quieter outline |
| K, taken | `rim` 10, `tube` { 0.18, 4, 0.08 }, `amount` 1.6, `horn` 0.45 | a thin outline, a soft rim band, even body; still flat |

Not tried on the moon: `sheen`, `glint`, `rimTint`, `absorbPerM`, `bubbles`, a `blur` other than 0.4, a `milk` body in
place of the inner light. Why it is flat, as I read the glass: the inner light is a sum of bells in the body's own frame
times one minus Fresnel, with no term for where a face looks, so it carries no roll; and at night `light()` gives the
body's own shading next to nothing.

## I07, the stars (one clear small solid, one draw; a point of light in each by the glass's `inner` light)

| Trial | Numbers | What it gave |
| --- | --- | --- |
| first drawing | `wide` 0.034, `deep` 0.7, `blur` 0.4, `rim` 9, `rimThin` 4 | not seen at night; thin dark points with bright specks at dusk |
| | `sheen` 6, `rim` 20 | no gain |
| | `sheen` 14, `rim` 30, `edgeCoverPx` 0.75, `glint` { 1200, 60 } | faint outlines at night; thin and dark at dusk |
| C | `blur` 0.7, `rim` 60, `rimThin` 2, `edgeCoverPx` 0.75 | bright dashed points; no body |
| D | `blur` 0.9, `rim` 120, `rimThin` 1.5, `edgeCoverPx` 0 | a white haze round the group at dusk |
| E | C with `wide` 0.068, `deep` 0.5 | bodies read, as dark grey shapes at dusk |
| F | `wide` 0.09, `deep` 0.4, `blur` 0.5, `rim` 30, `rimThin` 3 | clearer; stubby |
| G | `wide` 0.068, `blur` 0.3, `rim` 60 | clear, with an outline |
| H | `wide` 0.075, `deep` 0.6, `blur` 0.15, `rim` 100, `rimThin` 3, `edgeCoverPx` 0.5, `sheen` 10 | clear glass with an outline; stubby beside the picture |
| L, taken | H with `wide` 0.05, `wideDiagonal` 0.03, `deep` 0.7, `edgeCoverPx` 0.25 | slimmer; dashed outline; two faces a point at most |
| M | `wide` 0.04, `edgeCoverPx` 0 | haze at dusk again |
| the point | `radius` 0.016, `amount` 4 | too big |
| the point, taken | `radius` 0.011, `amount` 6, `most` 64 | a white core about 8 percent of the star's short width, by eye |

`wide` at the picture's measure is 0.034 (a point 4 px at its root on the row); 0.05 is a named step away from it until the
star has a body (the lead's ruling, 8:08 AM MT). Not tried on the stars: hard (unsmoothed) normals for a ridge and faces
(the meshes are round by the lead's D113), `absorbPerM`, `rimTint`, `bubbles`.

MEASURED at the numbers taken: I06 medium 3,456 triangles, small 320; I07 medium 1,920, small 800; one draw each.
Night, I06: brightest pixel 235 of 255. Night, I07: 4 pixels at 250 or over, all in the points. Dusk, I07: 88 pixels at
250 or over, specks of 1 to 2 px along the outlines.
