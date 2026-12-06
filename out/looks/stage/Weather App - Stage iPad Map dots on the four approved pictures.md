# The iPad Map's dots on the four approved pictures

MEASURED Dec 5, 2026, 6:00 PM MT, by machine on `references/approved/screens/ipad/` 09 to 12 (2388 by 1668 px, halved to CSS px): the centre of each chip's white disc, to about 0.5 px. Atlanta's on 09 is the storm's lilac dot (D150).

| City | 09 Map Rain | 10 Map Temperature | 11 Map Wind | 12 Map Cloud | Ours, every layer |
| --- | --- | --- | --- | --- | --- |
| New York | 1031.0, 397.5 | 1019.5, 382.0 | 1022.5, 381.0 | 1020.0, 394.0 | x 1034.3 (the screens' builder's measure) |
| Chicago | 777.5, 404.5 | 767.0, 389.0 | not found | 769.5, 401.0 | x 779.4 (the screens' builder's measure) |
| Denver | 449.5, 438.0 | 440.5, 423.5 | 435.5, 422.0 | 446.0, 434.5 | not measured here |
| Atlanta | 888, 536 (the storm's dot) | 865.0, 524.0 | 866.0, 520.5 | 867.0, 531.0 | not measured here |

The pictures differ among themselves: New York stands 11.5 px apart in x and 16.5 px in y across the four. MOTION 12.7 holds every dot within 0.5 px of one spot on all four layers, so one picture rules.

RULED by the lead, Dec 5, 2026, 6:02 PM MT: picture 09 rules the iPad Map's view (Rain is the layer the Map opens on). The view is fitted to 09 (`LAND_ON_STAGE` in `src/scenes/map/settings.ts`; the bar and the table are in `tests/map-cities.test.ts`). The dots of 10, 11 and 12 are a difference of the pictures, not of the view.
