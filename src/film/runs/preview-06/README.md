# Preview 06, Real Pipeline: the record of the run

Recorded Dec 9, 2026, Mountain Time, in the film seat's own sandbox, by `node tools/film.mjs --preview 6 --what "Real Pipeline" --panes --prompt --foreground`.

- Tree: 0769ea71 (tree 34, frozen), recorded from 8ff5dfb5, which is a52b3d9f merged with it. Film build b708bc60235f.
- First part, 6:29:49 to 9:03:42 AM: shots 1 to 11 recorded on one page. It stopped red on the order pin of shot 11 (hot), film frame 5006: fault 329.
- Second part, 9:05:27 to 10:00:49 AM, with `--pins-noted` (decision D394): the frames of shots 1 to 11 kept, shots 12 to 20 recorded on a page begun at shot 12.
- The end: RED WITH PINS NOTED. 20 pins taken, 19 equal to the fresh page byte for byte, 1 noted (shot 11).
- The files: 3,300 frames, 110.000 s, 23,158,573 bytes; With Prompt 3,759 frames, 125.300 s, 22,262,023 bytes. They are never committed.

Files here: `record.json` (the tool's record), `order-pin.json` (all 20 pins), `order-pin-first-part.json` (the pins when it stopped), the two logs of the two parts, and `tool-log.txt` (the tool's own log of both).

The second part ran before the tool wrote its red last line; that line and exit 3 serve every later run.
