# The interface's recipe

The craft of the unit `interface`: glass panels, the type over them and over the sky, and the controls. Kept by the frame's builder. Each claim says MEASURED, STATED or UNKNOWN.

## What makes the look

A part of a screen is type and nothing else. The glass under it is drawn by the canvas, never by the page.

1. A screen names its parts. `ScreenPart` in `src/ui/screens/contract.ts` (line 339): a name, a place (`at`, in the reference frame's px), its content (type and page elements, never a canvas), and its type's box for the shade (`block`, `PartBlock`, line 396; `limit`, line 409).
2. The page draws each part. `PartView` in `src/ui/frame/PartView.tsx`, called by `Frame` in `src/ui/frame/Frame.tsx`: placement, the opening's arrival (`arrivedShare`, `src/ui/frame/opening.ts`), a move's share, hover and press.
3. The interface hands the canvas its glass, one list a frame. `faceOf` in `src/ui/frame/face.ts`: the shared controls' panels (`interfacePanels`, `src/ui/frame/panels.ts`: the tab pill and its lit pill, the Back pill, the search field, the dim behind Search) and a screen's own (`screenPanels`, `src/ui/screens/icons.ts`). Pure functions: no DOM, no clock, no timer, so a frame staged for the canvas and the frame on the page cannot differ.
4. The canvas draws the glass. `createPanelDrawer` in `src/world/panels/index.ts`, the part `interface-panels`, in the pass `over`: after the whole scene, before the glow and the last pass, so a panel takes the frame's exposure, grade and grain as the picture does.
5. The type's ground. Where type stands on the sky, the scene is shaded softly under its box: `shadeBlocksOf` in `src/ui/frame/shade.ts` hands the stage one box a part, from `block`.

## The settings that matter

All in `src/world/panels/settings.ts`. A kind of weather sets nothing: the glass reads the scene behind it, so it follows the hour and the kind by itself.

| Setting | What it does |
| --- | --- |
| `SOFT.levels` 3, `SOFT.sigmaPx` 18, `SOFT.reach` 4 | The scene behind a panel is read from three smaller copies (a half, a quarter, an eighth); the last is blurred by a bell 18 CSS px wide. |
| `SOFT.ceiling` 64 | The brightest a texel may be in a copy, so one burning texel does not flood a panel. |
| `LOOKS.rest.keep` 0.9 | The share of the soft scene kept under the tint. Lower is darker, flatter glass. |
| `LOOKS.rest.tint` | The blue grey lift over the whole panel. |
| `LOOKS.rest.sheen`, `sheenFallPx` 11.5, `sheenShape` 2 | The light under the upper edge and how fast it falls. |
| `LOOKS.rest.inner` 0.3, `innerFallPx` 11 | A fainter glow of the sheen inside the whole rim. |
| `LOOKS.rest.rim` 0.76, `rimLeast` 0.12 | The lit line: its brightness on the upper arc, and the share of that on the sides and the foot. |
| `LOOKS.rest.shadow`, `SHADOW.dropPx` 6, `softPx` 14, `dark` 0.13 | The soft shadow a panel lays on the scene. |
| `LOOKS.rest.bend`, `reach`, `RIM.bendPx` 7, `RIM.reachPx` 9 | The picture behind is read outward at the very edge, as a rounded edge of glass shows it. A negative `bend` reads it from inside the outline (the quiet glass of Search's list). |
| `RIM.linePx` 1, `arcFrom` 0.26, `arcTo` 0.5, `byLight` 0.25, `ceiling` 0.92 | The line's width, where on the arc it is whole, how much it follows the light, and its cap under the glow's threshold. |
| `LOOKS.hover`, `LOOKS.pressed`, `LOOKS.chosen` | The states: hover and pressed brighten the tint and the rim only; `chosen` is the lit tab. |
| `LOOKS_BY_PANEL` | A look for one panel by its id (`search-list`, `search-row-lit`). |
| `PANELS_BY` in `src/ui/frame/settings.ts` | `canvas` or `page`: who draws the glass. `page` is the named fallback, a flat fill. |

MEASURED, in the file's own comments: the rest look is fitted to the approved Desktop 01 Now (the search field's column at x 2600 and the lit tab), the quiet looks to the approved Desktop 15 Search.

## What was tried and failed

- The page's own fill as the glass (a flat fill, or the page's blur of what lies under it). STATED: the page cannot read the canvas's light, so such glass takes no exposure, grade or grain with the picture. It stays only as the named fallback of D214, where the canvas draws no panels.
- The outward bend on Search's list. Failed, MEASURED on Desktop 15 at frame 600: the humidity drop beside the list stood in its foot as a glow of 71, 61, 83 where the approved picture is a flat 8, 20, 46. The quiet glass reads from inside its own outline instead (`QUIET_BEND` -4).
- Small icons on a panel. Failed: the icons are drawn in the pass before the panels, so an icon on a panel lies under its glass as a smear. The interface holds such icons back (row `icons-on-panels`) until the icons have a pass after `over`.
- A page's layer for the chips of the Map before the land has come. Failed, MEASURED Dec 6, 2026: 4 to 27 frames of chips on bare sea on a page opened at the Map. The chips follow the land's share now (`src/ui/frame/land.ts`).
- One wide box a part for type over the sky. It judges a run of type against ground the run does not stand on; tight boxes a run are owed to the judge.

## Cost

UNKNOWN. The panels' pass has not been timed alone in ms on this machine. STATED from the design: three smaller copies of the frame and one blur a frame whatever the count of panels, then one quad a panel.

## How another unit takes it

By import, never by copy.

- Glass under a new part of a screen: add its rectangle to the screen's `screenPanels` (`src/ui/screens/icons.ts`) as an `InterfacePanel` (`src/ui/frame/panels.ts`): `id`, `rect` in CSS px of the frame, `radius`, `kind` (`glass` or `dim`), `brightness`, `state` (`rest`, `hover`, `pressed`, `chosen`), `phase`. The canvas draws it with no other change.
- A look of its own: one row in `LOOKS_BY_PANEL` by the panel's id.
- Type on the sky: give the part a `block` (and a `limit` where it must stay narrow) in its `ScreenPart`; the shade is laid by the stage from `shadeBlocksOf`.
- Something that stands on the Map's land: name it so that `standsOnLand` (`src/ui/frame/land.ts`) knows it; it is then drawn only where the land is whole, and comes by the type's fade.
- A touch on glass: `touch.read(name)` of the screen's props gives the shares of hover and press; `lookDrawn` (`src/world/panels/index.ts`) mixes the looks.
