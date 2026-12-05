# Use: the ways in to the 16 screens (fault 6, answer A5)

Sources: `kit/spec/SCREENS.md` section 2 (the table of routes, lines 75 to 93), section 3 (tab pill, Back, search field, bottom row), section 4 (line 176: hover, pressed), Now's taps (lines 248 to 254, R12, R14, R50), the Map (R24, R25, line 444), Storm (line 506), Places (lines 591, 592, R35, R51), section 9 (focus). Main is `1078edc2` with this push on top. Each line of "main draws" is marked MEASURED (read from the built page at rest, frame 600, on the three sizes) or STATED (read from the code).

## What SCREENS says a control looks like at rest

- A glass shape: the tab pill (three inner pills), the Back pill ("‹ Now"), the search field (Desktop, iPad) and the round search button (iPhone), the Map's layer row and time bar, a chip's label, a Places cell.
- A word with an underline: only the lit word of the reading pages' bottom row (2 px). The other four words are plain type at 74% white.
- A plain word with a 44 px target: "Edit" (R35), "Sources" (R51), "Cancel" (iPhone Search), "Add" (R13).
- Hover: "On Desktop a control under the pointer brightens its type to full white; a pressed control dims to 80%" (line 176). "Nothing depends on hover" (line 858).
- Focus: a white ring 2 px thick, keyboard only (section 9).
- SCREENS names no arrow, no chevron and no underline for any control of the content. So by SCREENS' own words the hours, the week row, the readings, the warning lines and the Storm heading have no mark at rest on a touch size; on Desktop their only mark is the brightening under the pointer.

## The 16 screens

MEASURED on the built page at rest, three sizes: every control below marked "no shape" is a real page button with a spoken name that says where it leads ("Next hours. Opens Tonight.", "Humidity, 71 percent. Opens Humidity.", "Today, rain, high 84, low 57. Opens This week.", "Severe Thunderstorm Warning, Atlanta, Georgia, Until 11 PM EDT"), and has no ground, no edge, no shadow and no underline of its own. The tab pill's lit word, the Back pill, the search button and the lit word of the layer row and of the bottom row do have one.

| No. | Screen | The way in that SCREENS gives | Sizes | Pressable at rest by SCREENS' words | What the critic could not find |
|---|---|---|---|---|---|
| 1 | Now | opening the app; the "Now" word of the tab pill; a Places cell; a Search row; the selected chip on the Map; a sideways swipe (iPad, iPhone, R50) | all | yes: the tab pill is glass with inner pills | found |
| 2 | Tonight | the hours as one control: the hours list (Desktop), the ring with its labels (iPad, iPhone), by a tap | list on Desktop; ring on iPad and iPhone | no shape. Desktop: type brightens under the pointer. Touch: nothing at rest | not found: the hours list and the ring do not read as controls |
| 3 | This week | the week row, one control a day | all | no shape, as above | not found: the week row does not read as a control |
| 4 | Wind | the WIND reading on Now; the bottom row's "Wind" | reading: Desktop and iPad each on its own; iPhone the four readings as one control 140 x 94 (R14) that opens the page last opened | reading: no shape. Bottom row: words, the lit one underlined | not found: the four readings |
| 5 | Humidity | the HUMIDITY reading; the bottom row | as 4 | as 4 | as 4 |
| 6 | Pressure | the PRESSURE reading; the bottom row | as 4 | as 4 | as 4 |
| 7 | Sun | the SUNSET or SUNRISE reading; the bottom row | as 4 | as 4 | as 4 |
| 8 | Moon | "the bottom row only" (routes, row 8) | all | the bottom row's words read as a row of choices once a reading page is open | not found from Now: SCREENS gives none from Now; Moon is two taps away (a reading, then "Moon") |
| 9 | Map, rain | the "Map" word of the tab pill; "Rain" in the layer row | all | yes: glass pill, glass row | found |
| 10 | Map, temperature | "Temperature" in the layer row | all | yes | found |
| 11 | Map, wind | "Wind" in the layer row | all | yes | found |
| 12 | Map, cloud | "Cloud" in the layer row | all | yes | found |
| 13 | Storm | a storm cell or the storm chip on the Map; on iPhone "after panning to it or tapping a storm pointer" (R25: a violet dot and the city's name at the map's edge nearest the storm); the headline block on Places when a saved place is under a warning (line 592); the warning line on Now when the place in view is under a warning (R12) | chip and cell: Desktop, iPad (Atlanta is in view); iPhone: the pointer or a pan; Places and Now: all | chip: a glass label with a violet dot and a leader. Pointer: a violet dot and a name. Places headline and Now's line: plain type, no shape | not found on the iPhone Map: see below, R25 is not drawn |
| 14 | Warning | "the warning line on Storm": the heading block is one control (line 506) | all | no shape: three lines of type with a violet dot | not found on any size |
| 15 | Search | the search field (Desktop, iPad); the round button (iPhone); the "/" key | all | yes: glass field, glass button | found |
| 16 | Places | the "Places" word of the tab pill; the Back pill of the Sources page | all | yes | found |

## Where SCREENS asks for a mark and main does not draw it

1. The storm pointer on the Map (R25): "when a warned storm lies outside the view, a storm pointer stands at the edge of the map nearest to it: a violet dot and the city name". It is the iPhone Map's way in to Storm (routes, row 13; section 12, row 5). MEASURED: the iPhone Map at rest holds three chips (Denver, Phoenix, Dallas) and no control that names Atlanta or its storm; the headline alone says "Storms over Atlanta.". R25 carries its own fallback ("left out; the storm is then reached by panning or from Places"); no ruling I know of took the fallback, so I read the pointer as owed. It is on my ground (the Map's page parts; the motion's hand already takes "a storm pointer tapped", `src/motion/mapHand.ts` line 247, STATED from its comment). Not built in this order; I start it next unless you rule the fallback.
2. The warning line on Now (R12): "when the place in view is inside a warning, the note's slot holds the warning instead: a violet bar, 'Severe Thunderstorm Warning', then 'Until 11:00 PM EDT'. On iPhone it is one label line under the feels line: a violet dot and 'SEVERE THUNDERSTORM WARNING'. It is a control and opens Storm." MEASURED: Now for Atlanta (`/now?place=atlanta-ga`) on all three sizes holds no "Severe Thunderstorm Warning" and no "Until 11:00 PM"; its controls are the same fifteen (thirteen on iPhone) as Denver's.. It cannot be built rightly on my ground alone: a screen cannot tell that the place in view is inside a warning. STATED from `src/data/load.ts` line 713: `storm.*` falls back to the first storm for any place, so Denver's Now reads Atlanta's `storm.event` too; the data keeps each place's warnings (`src/data/values.ts` line 120) and hands the screens no name for them. Owed first: a row of the values' contract that names the warning of the place in view (its storm id, or nothing). With that row the line is an hour's work on Now's three layouts.
3. The hover look on Desktop (line 176: a control under the pointer brightens its type to full white; pressed dims to 80%). UNKNOWN whether main draws it for the content's controls: not measured in this order (the pointer's state is the runtime's to hand, not the screens').

## Where SCREENS asks for none: the smallest mark, for your ruling

Nothing below is built. The last column is STATED from the pictures and the layout's numbers except where it says MEASURED. Each mark is type the app already has; none moves a part of an approved picture.

One rule would serve all of them: a line of type that is a control and has no glass ends with the mark "›" (the Back pill's "‹" turned), in that line's own size, at 54% white, one word space after the line's last word.

| Control | Opens | The mark proposed | Where it stands | Why it stays inside the pictures |
|---|---|---|---|---|
| Storm's heading block | Warning | "›" after "SEVERE THUNDERSTORM WARNING" | the label line's end | MEASURED on approved Desktop 13 and iPhone 13: the label line has clear room to its right; no part moves |
| Now's warning line (R12) | Storm | "›" after the event words | the line's end | no picture shows this line (section 12, row 21) |
| Places' headline under a warning | Storm | "›" after the headline's last word | the headline's end | the headline stands alone on its line on all three sizes |
| The four readings, Desktop and iPad | Wind, Humidity, Pressure, Sun | "›" after each label ("WIND ›") | four marks | the labels have room to their right on both sizes |
| The four readings, iPhone (one control, R14) | the page last opened | one "›" after the first label only | one mark | one control, one mark |
| The hours list, Desktop | Tonight | one "›" at the list's right edge on the first row's line | x 1346 to 1358 of 1408 | the dots end at x 1299; the list's right edge is 1358 |
| The ring, iPad and iPhone | Tonight | one "›" after the lit hour's label ("8 PM ›") | at the point of light | the ring itself stays bare; the label has room on its outer side |
| The week row | This week | one "›" after the last day's label ("WED ›") | one mark for the row | seven marks would crowd the row; one says the row leads on |
| Moon | (from Now) | none | | SCREENS gives no way from Now ("the bottom row only"); a fifth reading is not in any picture. Covered by the rule; I propose no change |

Smaller still, with no ink at all: keep the pictures as they are and rule that the critic's finding stands as SCREENS' own choice, with the Desktop hover and the pressed look as the only marks. I do not propose that for the warning lines: Warning has one way in on every size and it is three lines of plain type.
