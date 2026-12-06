# Reviewer's pack: `rainbow`

Everything needed to judge this unit is in this folder. Judge from these files alone.

## `judge/`: the pictures

Each view is given as two pictures, **A** and **B**. One is the built frame and one is the approved picture of that view. Which is which is not told, and it is not the same letter from view to view.

| Folder | The view | How the two stand to each other | Full size |
| --- | --- | --- | --- |
| `judge/stills/1-desktop/` | Desktop Now at the moment | camera match | 2816x1584 px |
| `judge/stills/2-ipad/` | iPad Now at the moment | camera match | 2388x1668 px |
| `judge/stills/3-iphone/` | iPhone Now at the moment | camera match | 1179x2556 px |
| `judge/stills/4-closeup/` | A close-up a hand's width from the glass | look comparison, not a camera match | 2816x1584 px |

- A **camera match**: the two are the same view from the same camera and may be compared place by place.
- A **look comparison, not a camera match**: the approved picture stands at another camera. Compare the look (glass, light, weather, water, sky), never the framing.
- `whole-A.png`, `whole-B.png`: the view whole, scaled so that no edge is over 1568 px. For composition only: do not judge fine detail from them.
- `full-tile-r<row>c<column>-A.png`, `-B.png`: the same view at full size, cut on a fixed grid with nothing scaled. Judge detail from these.
- `full-<name>-A.png`, `-B.png`: a named region at full size, the same share of the frame from both.
- `judge/pairs/pairs-NN.jpg`: A on the left and B on the right at one size, 2 views to a sheet at most.

## `judge/motion/`: the clip as frames

The unit's clip is 600 frames at 60 frames a second (10.00 s): Desktop, `bow.shoot`, then one loop. It is given as sheets of frames in a row, a sheet for each part of the clip (bow.shoot 120 frames, loop 480 frames), evenly spaced, each with its frame number and its time in the clip. The motion was not watched as video: it is judged from these sheets. No approved picture shows motion, so there is nothing beside them.

## `notes/`: what is written of the unit

- `notes/unit-rows.md`: what the unit covers, its approved pictures, its four fixed stills and its clip.
- `notes/unit-sheet.md`: the unit's sheet, every fact of the plan about this unit with where it is written.
- `notes/faults.md`: the faults carried from earlier rounds (4 lines).
- `notes/standins.md`: the count of stand-ins. In this unit: 0.

`LISTING.txt` lists every file with its size and hash.
