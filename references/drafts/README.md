# references/drafts/ : working pictures and records

Written Dec 4, 2026, 7:55 PM MT.

Nothing in this folder is approved by Brandon. Nothing in it is a target for a critic. It is read only: never edit, re-save or re-encode a file here. The approved pictures are in `references/approved/` and nowhere else.

Labels: MEASURED = read or measured from the files. STATED = written in the planner's records, not checked again. UNKNOWN = not found.

Three folders:

| Folder | Files | What it holds |
|---|---|---|
| `pictures/` | 6 | Working pictures the kit names: the street stills, the home screen, two app icon candidates, a sheet with six close views, a spare rainbow piece |
| `layouts/` | 102 | The type record of the 48 approved screens: the page each was shot from, its plate, the font |
| `reports/` | 9 | The planner's four planning reports, three framing readings and two working scripts |

## pictures/

Every file was copied bit for bit from the planner's working folder (MEASURED). Each is a working picture, not a target.

| File | What it shows | How it was made | Where the kit names it |
|---|---|---|---|
| `Weather App - Film Stills The Street - 3056x3688.jpg` | Two frames of the film's street: a walker raises a phone showing the home screen, then the app after one tap | STATED: two frames stacked by a script; each is one generated street photograph with a screen laid into the empty phone. The second frame's screen is an earlier phone layout, NOT the approved `iphone-01`. Image model: UNKNOWN | The film's parts `street` and `home` (`kit/spec/FILM.md`). Brandon never spoke of it |
| `Weather App - Home Screen iPhone - 1179x2556.png` | An iPhone home screen of dark glass icons with no labels, the app icon the one thing in colour, status bar at 7:42 | STATED: a generated plate over a flat guide, with the app icon and the status bar set over it in a browser. Image model: UNKNOWN | The film's part `home`; the installed app (`kit/spec/SCREENS.md`, section 11) |
| `Weather App - App Icon Cloud - 2048x2048.png` | App icon candidate: a glass cloud alone | STATED: generated in the planning chat, Round 15. Image model: UNKNOWN | The app icon. A candidate only |
| `Weather App - App Icon Cloud and Rainbow - 2048x2048.png` | App icon candidate: the glass cloud with a rainbow. This is the one on the home screen picture | STATED: generated in the planning chat, Round 16, an edit of a Round 15 take; it has a faint tail the planner accepted | The app icon. A candidate only: the app's own icon is the build's render of its glass cloud |
| `Weather App - The Clock in Every Weather - 4404x4579.jpg` | A sheet of 10 desktops and 10 phones of an earlier layout, and six close views of the glass weather (rain and rainbow, rain under the cloud, storm, sun, snow, northern lights) | STATED: a planner's sheet; the six close views were generated for the film's close-ups (model `seedream_5`, as its job file names it). The 20 screens are an earlier direction that Brandon's later choice replaced | Kept only for the six close views (the film's part `closeups`) |
| `Weather App - Free rainbow - 512x512.png` | A cut-free glass rainbow piece on a clear background | UNKNOWN. MEASURED: it lay beside the 60 approved cut-free pieces, but it is on no sheet Brandon saw and on none of the 48 screens | The spare rainbow piece. Not one of the 60 in `references/approved/icons/free/` |

Four of these six carry a C2PA record inside the file that names "Perplexity Computer" (the street stills, both app icons, the clock sheet). They are kept as they are. A copy the build publishes is encoded again with no metadata (`kit/06-ASSETS.md`, The maker's record inside the pictures (C2PA)).

## layouts/

Each approved screen is a generated plate with real browser type set over it. These files are the record of that type: every size, weight, colour and position, in CSS px.

| Part | Files | What it is |
|---|---|---|
| `html/<key id>.html` | 48 | The page each approved screen was shot from (`html/desktop-01.html` made `desktop-01`). Only its file paths were changed, so that it opens from this folder |
| `plates/<key id>.<ext>` | 48 | The picture each page loads behind the type. A plate shared by two screens is copied once for each |
| `fonts/InterVariable.ttf`, `fonts/LICENSE.txt` | 2 | The Inter font the pages load, and its licence, the SIL Open Font License 1.1 |
| `assets/` | 3 | Three other pictures the pages load: the Places strips for desktop and iPad, and the iPhone Storm and Warning picture |
| `V2-STYLE.md` | 1 | The planner's style notes for these pages. A record, not a rule: `kit/spec/SCREENS.md` owns type and spacing |

- The pages load the cut-free pieces from `references/approved/icons/free/`; they are not copied here.
- To see a page as it was shot, open it in a window of 1408 by 792 at device scale 2 (desktop), 1194 by 834 at scale 2 (iPad) or 393 by 852 at scale 3 (iPhone).
- MEASURED Dec 4, 2026, 6:01 PM MT: each of the 48 pages, rendered by headless Chrome at those sizes, gives a picture identical to its approved PNG, pixel for pixel.
- The three Search pages (`desktop-15`, `ipad-15`, `iphone-15`) load the approved Now screen as their plate, so those three plates carry type.
- These pages are a record to measure from. The build does not ship them and does not copy their code: the app's type is built as `kit/spec/SCREENS.md` says. Where a page and `kit/spec/SCREENS.md` differ, SCREENS wins.

## reports/

The planner's records. They explain why the kit says what it says. Where a report and a kit file differ, the kit file wins.

| File | Lines | What it is |
|---|---|---|
| `Weather App - Lessons From Earlier Builds.md` | 487 | What earlier builds of Brandon's got wrong and right |
| `Weather App - Data Map.md` | 407 | The weather sources, called and measured on Dec 4, 2026 |
| `Weather App - Screen Inventory.md` | 583 | Every word and number on the 48 pictures |
| `Weather App - Film Plan.md` | 153 | The film's story, in Brandon's words and the planner's |
| `FRAMING-desktop.md`, `FRAMING-ipad.md`, `FRAMING-iphone.md` | 66, 60, 54 | What the 48 pictures show, measured by eye on a grid: horizon rows and the box of each hero, in CSS px |
| `camera.py` | 93 | The planner's working sheet for `kit/spec/MOTION.md`, section 12: the camera figures worked out from the measured boxes |
| `grid.py` | 31 | Draws a labelled grid of CSS px over a crop of a picture; the framing readings were made with it |

- `camera.py` and `grid.py` are a record and not a build tool: the build writes its own solver and proves it against the table of `kit/spec/MOTION.md`, 12.2.
- They run from this folder. `python3 camera.py` prints the three Now cameras; `python3 camera.py others` prints the other screens. Neither reads a file. `grid.py` takes the picture as its first argument, for example from the kit root: `python3 references/drafts/reports/grid.py "references/approved/screens/desktop/Weather App - Desktop 01 Now - 2816x1584.png" 2 440 110 900 400 3 10 /tmp/grid.jpg`. It needs Python with Pillow.
- Paths inside the reports are the planner's own and many are not in this repo. `layouts/`, `overnight/`, `tools/`, `research/` and `kit-draft/` are the planner's working folders: `kit-draft/Weather-App/` is this repo's root, and `kit-draft/drafts/refs-tools/grid.py` is `grid.py` here. In "Lessons From Earlier Builds", a path that begins `kit/`, `docs/`, `config/`, `src/` or `tools/` is a file of the earlier build named on that line, never a file of this repo.
- The Film Plan is the first plan of the film, of Dec 3 and 4, 2026: nine parts numbered 0 to 8, each with a rough share of the length, and no desk scene among the parts. The kit's cut has ten parts (`film.parts`). `kit/spec/FILM.md` owns the film and `cut/cues.json` says when each part happens.
- Two reports hold the word "Perplexity" in their text (the names of earlier repos, and the film's typed prompt). That is right for a record; nothing of it goes into the app.
