# First look on the unit `rainbow`

The first judged round of a unit after the floor round (`kit/08-BUILD-ORDER.md`, First look; `kit/PROGRESS.md`, Rounds). Held Dec 5, 2026, Mountain Time.

- Judged revision: `95d7d6bf`, the source of main `871525e0`. On it the unit `rainbow` has 11 built rows and no stand-in.
- Drawn by `npm run unit -- rainbow`, measured by `npm run measure -- rainbow`, packed by `npm run pack -- rainbow`.
- Two fresh critics, A and B, were each handed the same files and nothing else: the note `NOTE.txt`, the four views as pictures A and B (one is ours, the other the approved picture of that view; which is which was not told), the two sheets of pairs and the two sheets of still frames of motion. Neither watched motion.

## What is here

- `NOTE.txt`: the note both critics were handed, word for word.
- `report-a.md`, `report-b.md`: the two reports, word for word.
- `pack/LISTING.txt`: every file of the pack with its SHA-256 and size (46,238,715 bytes in all).
- `pack/README.md`, `pack/notes/`: the pack's own notes (the unit's rows, its sheet, its fault lines, its stand-ins).
- `pack/judge/pairs/`, `pack/judge/motion/`: the four sheets as the critics saw them.
- `pack/key.json`: which of A and B is ours in each view. It was kept from both critics until both reports were in.
- `stills/`: the four views of ours as drawn (`desktop`, `ipad`, `iphone`, `closeup`), each with the words it was drawn from.
- `unit.json`, `unit.log`, `measure.json`: the drawing's record and the measures.

## What is left out

- The 40 wholes and full-size tiles of `pack/judge/stills/` (44,854,230 bytes). They can be drawn again by `npm run pack -- rainbow` on `95d7d6bf` and checked against the SHA-256 of each in `pack/LISTING.txt`.

## Where the faults went

- `kit/FAULTS.md`, scene Now, numbers 64 and after. Severity by rule 41 of `kit/shared/quality-bar.md`: Severe when both critics found it at small size, Major when both found it only at full size, Minor when one of the two found it.
