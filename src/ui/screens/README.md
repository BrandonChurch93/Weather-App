# Adding a screen

Written Dec 5, 2026 (Mountain Time). A screen is one file: `src/ui/screens/<route>.tsx`. The 14 routes are in `src/app/address.ts` (`now`, `tonight`, `week`, `wind`, `humidity`, `pressure`, `sun`, `moon`, `map`, `storm`, `warning`, `search`, `places`, `sources`). Each already has a flat stand-in here. You replace the stand-in of your route and touch nothing else of the frame.

## The one rule

A screen is a function. It receives `ScreenProps` and returns a flat list of named parts. The frame draws them. Everything it needs is in `contract.ts`; import types from there and from nowhere else in `src/ui/frame/`, `src/ui/layout/` or `src/app/`.

```tsx
import type { ScreenDefinition, ScreenPart } from './contract';
import { copy } from '../copy';

const screen: ScreenDefinition = {
  route: 'wind',
  title: copy.wind.title,
  standIn: false,
  parts({ frame, values, nav }) {
    const speed = values.get('wind.speed');
    const parts: ScreenPart[] = [];
    if (frame.layout === 'desktop') {
      parts.push({ name: 'place', at: { x: 50, y: 126 }, content: <PlaceLine /> });
      if (speed) parts.push({ name: 'hero', at: { x: 50, y: 170 }, content: <Reading value={speed} /> });
    }
    // ... ipad, iphone, short
    return parts;
  },
};
export default screen;
```

## What you receive

- `frame`: the layout name (`desktop`, `ipad`, `iphone`, `short`, `glance`), the scale `s`, the frame's `W` and `H`, the four `insets`, the `margin`, `top` (where top things sit, R02), `area` (the part of the frame the interface may use), `bands` (the iPhone bands, with the ring radius), and `x()`, `y()`, `px()`.
- `address`: the route and every query. Read only.
- `nav`: `go(route, change)`, `set(change)`, `back()`, `openSearch()`, `closeSearch()`, `href(route, change)`. Nothing else changes what is on screen. A screen keeps no state of its own that an address should hold.
- `values`: `values.get('now.temp')` gives `{ text, spoken, raw }` or `undefined`. The names are those of `kit/spec/DATA.md` 3.12. When a value is `undefined` its part is left out of the list: no dash, no zero, no empty box.
- `time`: motion time in bars and world time in minutes (today the value at the address; it does not yet tick with each frame). Never read a clock, and never call `Math.random` (the tests fail the build on both).
- `reducedMotion`.

## Naming parts

Each part has a `name`. The same name is the same part in every layout: that is how the place block, the hero, a reading, an hour, a day, a fact, the headline, a chip or a cell travels to its new place when the frame changes size (R05). Use the names of `PartName`; for a part only your screen has, use `own:<name>`. No two parts of one screen share a name. A part with no place in a layout is left out of the list for that layout; the frame fades it.

## Placing parts

Type the numbers as `kit/spec/SCREENS.md` writes them: CSS px of the reference frame of the layout in view, from its top left. Say which edge the block is nearest with `from`, and the frame keeps it there on a larger frame and multiplies by `s`:

- `{ x: 50, y: 126 }` is fixed to the left and the top.
- `{ x: 1058, y: 126, from: ['right', 'top'] }` is fixed to the right margin.
- `{ x: 50, y: 715, from: ['left', 'bottom'] }` is fixed to the bottom.
- `{ x: 704, y: 300, from: ['centre', 'top'], hang: ['centre', 'top'] }` is centred on the centre line.

For the iPhone bands and the Short layout, work in CSS px of the frame with `space: 'frame'`, using `frame.bands`, `frame.x()`, `frame.y()` and `frame.px()`.

Sizes of type and of what a part holds are yours: multiply reference sizes by `frame.s` (`frame.px(15)`).

## Controls

A part that is one control takes `press` and `spoken`; the frame makes it a button with a touch target of at least 44 x 44 px, the focus ring, Enter and Space. A part that holds several controls uses `Press` from `src/ui/controls/Press.tsx` inside its `content`. Parts that share arrow keys share a `group`.

## Not yours

The tab pill, the Back pill, the search field and button, and the bottom row of the reading pages are the frame's, on every screen. The words are in `src/ui/copy.ts` and the type roles in `src/ui/type/`. The 3D picture is the world's: a screen returns page elements only, and lays a named page control over each 3D control.

## A stand-in

A stand-in carries `export const STAND_IN = true`, `standIn: true`, and an entry in `parts/PARTS.json`. When you replace one: remove the flag, set `standIn: false`, and change its entry's `state` to `built` with the file's new sha256. `npm run test -- stand-ins` tells you if the two disagree.

## Checking

`npm run test` runs everything. For the frame alone: `node tests/every-address.mjs --build` builds the app, opens every address on the three reference frames in capture, fails on a console error, a missing shared control or a touch target under 44 x 44 px, and writes a still each under `out/work/addresses/`. Your screen's still is `out/work/addresses/<size>-<number>-<route>.png`.

## Added Dec 5, 2026 (additive; nothing above changed)

- `props.state`: the state of `kit/spec/SCREENS.md` 5 in force. `state.words` are the exact words for your screen, one string to a line, and `state.slot` says where the table puts them (`condition`, `headline`, `hero`, `line`, `list`, `end-line`). `state.note` is the data note of R49 for your screen, without the raised dot. `state.bare` is true when your numbers are hidden. Write no state words of your own; the frame takes them from the copy table.
- `title: true` on the one part that holds your screen's title. When the screen opens, the frame puts focus there. You do not set `tabIndex`.
- `values.updated(of)`, `values.down`, `values.locationOn` are optional members the value map may fill; the frame reads them for `state`, a screen does not need to.
- `props.time` is the time of the frame being drawn in capture, and follows the app's one clock live.
- `values.recorded` and `values.instantMs` are optional members the value source fills (asked for by the value map's builder): the id of the recorded day in play, or null, and the world instant the values are for. A screen reads `values.recorded` to write "Recorded" where SCREENS 6 rows 9 and 36 say so; `values.mode` stays `'live' | 'showcase'`.
- Under `state=no-storm` the frame draws the Map at a Storm or Warning address; your screen is not called.
