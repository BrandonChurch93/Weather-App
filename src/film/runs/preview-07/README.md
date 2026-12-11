# Preview 07, Real Pipeline: the record of the run

Recorded Dec 11, 2026, Mountain Time, in the film seat's own sandbox, by `node tools/film.mjs --preview 7 --what "Real Pipeline" --panes --prompt --pins-noted --foreground`, on Brandon's word of 12:19 AM for a low resolution render of the whole film.

- Tree: 939550c6 (tree 37, "Take 238"), src and config exactly as that commit, not on main. The tool and its test as on agent/film 93cdca39, laid over uncommitted. Film build 68526ac73deb.
- First start, 12:27:03 to 12:27:58 AM: stopped inside the cue check ("Target page, context or browser has been closed"), exit 1, nothing recorded. Cause unknown.
- The run, 12:34:04 to 3:36:25 AM (10,939.9 s): cues 29 of 29, Part 0 by the skill synthetic-query-typing 2.0.1, both panes (549 frames each), shots 1 to 20 on one page, no stop.
- The end: RED WITH PINS NOTED (`--pins-noted`, decision D394), exit 3. 20 pins taken, 19 equal to the fresh page byte for byte, 1 noted: shot 20 (closeups:back), film frame 6180, 74 of 518,400 pixels differ by 4 levels of 255 at most, box x 480 to 487, y 368 to 479.
- The files: 3,300 frames, 110.000 s, 22,745,254 bytes, sha256 3ff268277a342c1a; With Prompt 3,759 frames, 125.300 s, 22,226,114 bytes, sha256 9dc459c5b44e0d66. They are never committed.
- The opening (shot 1) stands as it is in the tree (decision D398 a, fault 339): not mended, not recorded again, no label.

Files here: `record.json` (the tool's record), `order-pin.json` (all 20 pins), `tool-log.txt` (the tool's own log), `log-the-run-pins-noted.txt` (what the run printed), `log-first-start-stopped-in-the-cue-check.txt` (the first start).
