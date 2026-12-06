# The film's own bodies: one-page plan

Film builder, Dec 5, 2026, 3:41 PM MT. For the lead. Nothing here is built. Limits read from `config/showcase.json`: `work.takesPerAsset` 4, `film.street.maxClips` 3. Sources: `kit/03-METHOD.md`, 17. The film machinery; `kit/spec/FILM.md`, The street: fallback and proof shot.

## Today (MEASURED on head `4da986e8`, `src/film/layer.ts`)

| Body | Today | Frames |
| --- | --- | --- |
| Walker | Not drawn | 0 to 548, 6309 to 6599 |
| Hand and thumb | Not drawn; a touch is a ring of light | 549 to 2056, 6034 to 6309 |
| Phone's body | Flat box `#0a0a0c`, corner 12% of its width | 0 to 2056, 6034 to 6309 |
| Monitor, iPad, phone on the desk, the desk | Flat boxes `#12151b`, a neck and a foot, a flat desk | 3291 to 4388 |

The walker and the hand are absent by Ruling 1, which is FILM's named fallback ("the street is told with the phone alone", "No hand: the phone is held by nothing"). The phone's body and the desk are stand-ins under either reading.

## What each is, by the kit

| Body | Kind | How | Takes |
| --- | --- | --- | --- |
| Phone's body | 3D | One closed form built in code in `src/film/` (rounded slab, glass front, metal band), drawn in the film's own canvas, facing the camera squarely; the app's pane is its screen as today; the film's drops stay on its glass | none; 1 form |
| Monitor, iPad, phone on the desk, the desk | 3D, matched to the approved Desk Scene picture | Three forms and a desk top in the same canvas; the three panes laid by frame number as today; the screens' glow read from each pane. Named fallback if the 3D desk does not match the picture: a photograph, the approved picture as a plate with the three screens laid in by their four corners | none; the plate is the approved file, unchanged |
| Hand and thumb | Photograph, cut into layers (fingers behind the phone, thumb in front) | One stiff hand carried by the phone's rect, 549 to 2056 and 6034 to 6240; a tap is a small turn of the thumb about its base on `home:tap` 1029, `hand:close` 1509, `hand:turn` 1577, `hand:now` 1646 | up to 4 of the hand photograph |
| Walker | Generated video, clip 1, the walk | Bars 1 to 4, frames 0 to 548, 35 mm, 2.5 m behind, shoulder height, started from the build's street plate; turned once into numbered frames; the film's rain stays its own on its cues | up to 4 |
| The soft street behind the phone | Generated video, clip 2 | Bars 5 to 15, frames 549 to 2056, blurred, behind the 3D phone and the hand | up to 4 |
| The last look at the bow | Generated video, clip 3 | Bar 46 and the ring-out, frames 6171 to 6599; the bow stays the film's own, where the app said | up to 4 |

Totals: 3 clips, which is `film.street.maxClips`, street shots only; 1 photograph asset (the hand); 4 forms in 3D; at most 4 takes of each generated asset, 16 takes in all.

## Order of work

1. The phone's body in 3D. It is in the film under the fallback too, so no ruling is needed. It mends the black slab of critic A's fault 2 on its own.
2. The desk's three devices and desk top in 3D against the approved picture, one still at frame 3600 beside the picture; the plate fallback if two tries do not match.
3. Only if Ruling 1 is lifted: the hand photograph (the kit's test is 3 tries by the build's judges, then the ripple stays), then clips 1, 3, 2.

## UNKNOWN

- Whether a layered still hand passes as a real hand (the kit's own UNKNOWN; the proof shot is 6.866 s to 19.438 s).
- Whether a clip started from the street plate keeps the plate's light to its last frame.
- Whether the approved picture's screens face the camera squarely enough for type to be read; if not, the 3D desk keeps the monitor square and the picture is matched in light and layout only.
