// Named settings of src/ui/type/: the numbers of kit/spec/SCREENS.md,
// section 8, that no config key names, and the few this folder chose where
// the kit gives none.

/** The one family. The name the @font-face rule and every role use. */
export const FONT_FAMILY = 'Inter';
/** What follows it in the stack. Never seen in a captured frame: the app waits for the font. */
export const FONT_FALLBACK = 'system-ui, sans-serif';
/** The font file as the page asks for it (Vite serves `public/` from the root). */
export const FONT_PUBLIC_PATH = '/fonts/InterVariable.woff2';
/** The weights the file's variable axis covers. */
export const FONT_WEIGHT_RANGE = [100, 900] as const;

/** The CSS variable the frame sets: the scale s of section 2. */
export const SCALE_VARIABLE = '--s';
/** The CSS variable the frame may set: f of R44, the device's base text size divided by 16 px. */
export const TEXT_SIZE_VARIABLE = '--f';
/** R44: f is held between these. */
export const TEXT_SIZE_FACTOR = { min: 1, max: 1.3 } as const;
/** The CSS variable the frame may set to shrink the hero numeral to fit a value of three characters (1 is full size). */
export const HERO_FIT_VARIABLE = '--hero-fit';
/** On iPhone the hero numeral does not go under this, CSS px. */
export const HERO_FLOOR_IPHONE_PX = 88;

/** Every piece of type carries one soft shadow: 1 px down, 14 px of blur, rgb(4, 6, 22) at 60%. */
export const TYPE_SHADOW = { downPx: 1, blurPx: 14, rgb: [4, 6, 22], share: 0.6 } as const;

/**
 * The ring's words stand on the sky itself, where a cloud sheet can run pale behind them (row 183): over the one
 * soft shadow each wears the same near shadow twice, 8 px of blur at 80%, no offset. It may not get heavier.
 */
export const RING_NEAR_SHADOW = { blurPx: 8, share: 0.8, times: 2 } as const;

/**
 * The near ground of a word (kit/spec/SCREENS.md 8, the third of the three means, the type's own; faults 121, 125 and
 * 378): in a kind whose whole sky is pale behind the type, where the scene's shade at its depth still leaves the words
 * under 3 to 1, every word of the screens of the place wears, over its one soft shadow, a wide weak shadow by its own
 * size (of an em, no offset), and every share of white is read as white. The large numeral does not wear it (a wide
 * shadow of a numeral that size is drawn in squares by the browser, and a close one reads as a stain on the fog, the
 * lead's word of Dec 11, 2026, 5:09 PM MT): it stands on `NEAR_VEIL`. MEASURED on fog at noon with the veil: no word
 * under 3 to 1, the lowest 3.29 on Desktop, 3.29 on iPad, 3.14 on iPhone (35 of 57, 21 of 67 and 18 of 55 were under).
 */
export const NEAR_SHADOW = { blurEm: 0.7, share: 0.55, times: 3 } as const;
/**
 * The veil behind the large numeral in those kinds: one oval of the shadow's colour, `share` at its strongest, wider
 * than the numeral's own box by `sideEm` on each side and `upEm` above and below (of the numeral's em), level to 42%
 * of the way out and gone by its rim in seven even steps (`stops`: the way out, the share of `share`). No box and no
 * edge (SCREENS 8, "Never a hard box"): at 1 to 1 the eye finds no line where it ends.
 */
export const NEAR_VEIL = {
  share: 0.15,
  sideEm: 1.1,
  upEm: 0.65,
  stops: [[0, 1], [0.42, 1], [0.52, 0.92], [0.62, 0.72], [0.72, 0.47], [0.82, 0.24], [0.92, 0.08], [1, 0]],
} as const;
/**
 * The band behind the hero's line under the numeral ("Feels like 56° · High 60° · Low 50°") in those kinds. The line
 * is long and its words stand apart, so between them a shadow by the word's size is weak; where the vapour's bank
 * crosses it the line fell under 3 to 1 (MEASURED Dec 11, 2026 on main 9a6f5cf5, Fog at noon on iPad: 2.74, ground
 * 0.333; four layers of the shadow in place of three gave 2.88). One band of the shadow's colour, `share` at its
 * strongest, wider than the line by `sideEm` on each side and `upEm` above and below (of the line's em): it comes in
 * over `sideEm` at each end and over the upper and lower `fade` of its height. No box and no edge (SCREENS 8).
 * MEASURED with it: iPad Fog 0 words under 3 to 1, the lowest 3.29.
 */
export const NEAR_LINE_VEIL = { share: 0.15, sideEm: 1.5, upEm: 0.6, fade: 0.32 } as const;
/** The kinds whose words wear the near ground. */
export const NEAR_KINDS: readonly string[] = ['fog'];
/**
 * The screens whose words wear it in those kinds: Now, and Places. Under fog the reading pages and the Week stand on a
 * dark ground already (the judge's lowest there is 10.7 to 1), and their shares of white keep their order. Places
 * stood on clear air under fog until the sky gave it the kind's own (Dec 11, 2026): on that pale sky the top line
 * fell under 3 to 1 (MEASURED by the judge on the sky's head db66a910: "Quiet everywhere." 2.77, "Edit" 2.83, the tab
 * pill's words 2.61 to 2.91 on Desktop and iPad).
 */
export const NEAR_ROUTES: readonly string[] = ['now', 'places'];
/**
 * A screen of `NEAR_ROUTES` named here wears the near ground on these parts alone (and on the frame's own words, which
 * name no part): on Places the top line, which stands on the sky. A screen not named wears it on every part.
 */
export const NEAR_SKY_PARTS: Readonly<Record<string, RegExp>> = { places: /^(headline|own:edit)$/ };
/**
 * The other parts of such a screen that wear a close shadow in those kinds, their shares of white kept
 * (`NEAR_CELL_SHADOW`): a place's words on Places, which stand on the water under the plate, where the plate's own
 * mirror image runs pale (MEASURED on db66a910, Desktop: "1:00 PM" 1.55 on a ground of 0.579).
 */
export const NEAR_KEPT_PARTS: Readonly<Record<string, RegExp>> = { places: /^cell:/ };
/**
 * That close shadow: over the one soft shadow, 6 px of blur at 90% three times, no offset, by the layout's scale and
 * not by the word's size, so the place's large name wears no wider a rim than its small time. MEASURED on Desktop
 * Places under fog (the sky's head db66a910), "1:00 PM": none 1.55; this 3.47; the week row's shadow
 * (`NEAR_ROW_SHADOW`) 6.09 with a dark stain round "Denver"; 5 px at 80% twice 2.67; the fog words' own wide shadow
 * with the shares kept 2.39.
 */
export const NEAR_CELL_SHADOW = { blurPx: 6, share: 0.9, times: 3 } as const;
/**
 * The week row's near ground: in a kind whose sea runs rough, a white crest or the light's path on the water passes
 * behind a day's words (MEASURED on Desktop: the third day's name at 1.36 to 1 under hurricane, 1.63 under windy, 2.67
 * under blizzard; on iPhone the first day's low at 1.27 under windy, 2.16 under tornado). The crests move, so every day
 * of the row wears, over its one soft shadow, a wide shadow by its own size and a close one (`NEAR_ROW_SHADOW`); the
 * shares of white keep their order (a day not lit stays dimmer).
 */
export const NEAR_ROW_SHADOW = { wide: { blurEm: 0.4, share: 0.9, times: 4 }, close: { blurPx: 6, share: 0.9, times: 2 } } as const;
export const NEAR_ROW_KINDS: readonly string[] = ['hurricane', 'windy', 'blizzard', 'tornado'];
/**
 * The kinds whose days on Now wear half that rim on every layout (`NEAR_SHORT_LIGHT_SHADOW`, the readings' lighter
 * one on a phone on its side; the lead's D1387 and D1491, Dec 13, 2026). Dust: its sea stands pale under the row, as
 * the approved picture has it (STATED by WATER: the picture's band under our Desktop boxes is over the limit in 12 of
 * 21 runs), so the sea does not give way and the words wear a close shadow of their own. No approved picture shows a
 * week row. MEASURED by tests/type-ground.mjs on main 14579702 at 1 PM, 7:40 PM and 10 PM, frames 870, 900 and 930,
 * Desktop, iPad and iPhone, the ground under a line against its limit: 15 of 567 lines over (at 1 PM Desktop frame 870
 * "SAT" 0.179 of 0.141; iPad frame 900 "60°" 0.110 and "62°" 0.123 of 0.109; iPhone frame 900 "SUN" 0.158 and "MON"
 * 0.248 of 0.141, "59°" and "54°" 0.116 of 0.109). With the half rim 0 of 567, the nearest iPad "60°" 0.079 of 0.109.
 * One step lighter (the warning line's one close shadow) left iPhone "MON" at 0.145 of 0.141. A fixed strength by the
 * kind, not by need.
 */
export const NEAR_ROW_LIGHT_KINDS: readonly string[] = ['dust'];
/**
 * A unit inside a box of that near ground (a reading on Now on a phone on its side, `NEAR_SHORT_KINDS`): the wide
 * shadow by the unit's own size reaches half as far as its number's, and a pale band of the horizon shows at the
 * unit's edge. MEASURED live on main 304ddf4d under Hurricane at 640x360, text size 1.15: "mph" 3.94 to 1 (ground
 * 0.136). So the unit's wide shadow is this many em by its own size, about its number's reach; the layers and the
 * shares are the row's. MEASURED there in three trials: 0.8 em 4.82 to 1 (ground 0.096), 0.6 em 4.53, eight wide
 * layers at 0.4 em 4.15. Wider cures it, heavier does not.
 */
export const NEAR_ROW_UNIT_WIDE_EM = 0.8;
/** The parts that wear it: the days of the week row on Now. */
export const NEAR_ROW_PARTS = /^day:\d+$/;
/**
 * The low of a day on a phone on its side under these kinds: the row stands low on the sea there, and the white line
 * of a breaking wave passes behind it. The low is the row's dimmest word (74% white), so it falls first. MEASURED in
 * capture on main f21aa1e8 at text size 1, every 10th frame of the sea's round of 480: Blizzard at 560 x 320, a week
 * row word under 3 to 1 in 5 frames of 48 ("17°" 2.03 at frame 340, ground 0.369 of 0.109); Windy at 3 PM in 2
 * ("62°" 2.62 at frame 350); Hurricane at 667 x 375 in 1 ("80°" 2.78 at frame 370); every one a low. Tornado: none
 * under 4.5 in 48. So the low there wears the row's shadow with this many close layers in place of two. MEASURED at
 * those frames: with 8 on the low alone, Blizzard 3.22, 4.32 and 4.01 where it read 2.03, 2.54 and 2.81; Windy 4.63
 * where 2.62; Hurricane 5.15 where 2.78; no word under 3. Eight on every word of the row gave the same figures, so
 * the highs and the day names keep their rim. On main 304ddf4d's build, the same sea: with 6, Blizzard frame 340 read
 * 2.75; a wider shadow did not cure it (0.8 em on the low: Windy 2.69 where 2.62). The white line is the water's;
 * this is what type can do under it.
 */
export const NEAR_ROW_DEEP_CLOSE_TIMES = 8;
export const NEAR_ROW_DEEP_KINDS: readonly string[] = ['hurricane', 'windy', 'blizzard'];
/**
 * The week row on a phone held on its side (the Short layout), in a kind whose low sun lights the ground: there the
 * row stands along the foot of the page, on the ground's lit band, and a day's words fall on the glow itself. MEASURED
 * live on main 26482ba8, words under 3 to 1: Hot at 852 x 393 "SUN" 1.80 and "59°" 2.05, at 667 x 375 "MON" 1.93,
 * "SUN" 2.58, "59°" 2.81, "74°" 2.85, at 560 x 320 "THU" 1.96, "FRI" 2.89 (text size 1; the same words at 1.3); Dust
 * at 852 x 393 "55°" 2.69, at 667 x 375 at text size 1.3 "55°" 2.02. No other kind of the 25 had a day under 3 to 1
 * there. On that layout a day under these kinds wears the week row's near ground (`NEAR_ROW_SHADOW`); iPhone, iPad
 * and Desktop keep the bare row, where it stands on darker ground (but for the kinds of `NEAR_ROW_LIGHT_KINDS`).
 */
export const NEAR_SHORT_ROW_KINDS: readonly string[] = ['hot', 'dust'];
/**
 * Of those, the kinds whose days wear half the rim (`NEAR_SHORT_LIGHT_SHADOW`, the readings' lighter one): the full
 * rim reads heavy over a warm ground, so it stays only where the half fails. MEASURED live in two trials, the lowest
 * day word over 26 pages of the half rim (Hot 14, Dust 12) and 20 of the full (Hot 14, Dust 6), 560 x 320 to 932 x 430 at text size 1 and 1.3: Dust with
 * the half rim 3.64 ("55°" at 740 x 360), no word under 3; Hot with the half rim "59°" 2.65 and 2.73 at 932 x 430 and
 * 2.94 at 852 x 393, with the full rim 3.47 at 932 x 430 and 3.91 at 852 x 393. So Hot keeps the full rim.
 */
export const NEAR_SHORT_ROW_LIGHT_KINDS: readonly string[] = ['dust'];
/**
 * The same near ground on the four readings of Now on a phone held on its side (the Short layout): there the readings
 * stand in the left column at the horizon's own height, and in a kind whose horizon runs pale or lit a reading's words
 * stand on that band, which the scene's shade at its depth leaves too light. MEASURED by the judge on main d881decf,
 * frame 600, words under 3 to 1 among the readings: at 852 x 393 Tornado 9 (the lowest "in" 1.75), Snow 3, Ice 2,
 * Hurricane 2; at 667 x 375 Tornado 9 (the lowest "in" 1.42), Snow 4, Ice 4, Hurricane 3, Rainbow 1, Heavy rain 1;
 * at 560 x 320 Tornado 10, Ice 6, Hurricane 1. On iPhone, iPad and Desktop no reading of those kinds stood under 3 to 1.
 * The shares of white keep their order, as in the week row.
 * Windy and Blizzard joined Dec 14, 2026 (the words a visitor reads): there the sea's moving light passes behind the
 * readings' small units. MEASURED on live pages of main 304ddf4d at 560 x 320, text size 1, one page read 12 times
 * 1.5 s apart: Windy at 3 PM "PM" and "in" under 4.5 to 1 in 2 of 12 each (the least 3.56), and single takes at "in"
 * 2.14 and "PM" 2.92; Blizzard "in" 2.78 in 1 of 12 and "PM" 3.90. With this ground on the readings and the unit's
 * wide shadow (`NEAR_ROW_UNIT_WIDE_EM`) no reading stood under 4.5 in 12 of 12, Windy at 560 x 320, 640 x 360 and
 * 852 x 393 (the least 5.08), Blizzard at 560 x 320. Both kinds' days rows wear the full rim, so their readings do:
 * every kind of `NEAR_ROW_KINDS` now has its readings on this layout on the row's ground.
 */
export const NEAR_SHORT_KINDS: readonly string[] = ['tornado', 'snow', 'ice', 'hurricane', 'rainbow', 'heavy_rain', 'windy', 'blizzard'];
/**
 * Of those kinds, the ones whose days row and small line beside the readings are bare (not in `NEAR_ROW_KINDS`): there
 * the full rim read heavier than the type above and below it (the lead's word, D684, Dec 12, 2026), so the four
 * readings wear a lighter rim, half the week row's (`NEAR_SHORT_LIGHT_SHADOW`), all four alike. Tornado and Hurricane,
 * whose days row wears the full rim, keep it (Windy and Blizzard, of the same days row, joined them later).
 * MEASURED by the judge in a trial on the readings' head, frame 600, the
 * lowest reading word: at 667 x 375 Snow 3.62, Ice 3.78, Rainbow 5.34, Heavy rain 5.64; under Tornado the same half
 * rim read 3.02 there and 2.93 at 560 x 320, which is why Tornado keeps the full one. A rim by need (each reading by
 * its own ground) was tried and left: two rimmed and two bare readings read as two weights of type in one block.
 */
export const NEAR_SHORT_LIGHT_KINDS: readonly string[] = ['snow', 'ice', 'rainbow', 'heavy_rain'];
export const NEAR_SHORT_LIGHT_SHADOW = { wide: { blurEm: 0.4, share: 0.9, times: 2 }, close: { blurPx: 6, share: 0.9, times: 1 } } as const;
/** The layout it is for, and the parts that wear it there: the readings on Now. */
export const NEAR_SHORT_LAYOUT = 'short';
export const NEAR_SHORT_PARTS = /^reading:[a-z]+$/;
/**
 * The same near ground on the small line under the large numeral ("Feels like 74° · H 82° L 60°") on a phone held on
 * its side, in a kind whose low light stands behind that line on the smallest of those frames. MEASURED by the judge
 * at 560 x 320 under Tornado, frame 600: the line at 2.34 to 1 on a ground of 0.357 (main d881decf, and the readings'
 * head on main 80977ca5 alike); at 667 x 375 and 852 x 393 it stands over 3 to 1. The line alone wears it
 * (`.nearLine .line`): the numeral and the condition keep their one soft shadow.
 */
export const NEAR_SHORT_LINE_KINDS: readonly string[] = ['tornado'];
/** The part whose line wears it in the Short layout: the hero on Now. */
export const NEAR_SHORT_LINE_PARTS = /^hero$/;
/**
 * The warning's label line on a phone on its side under a kind whose sky stands pale behind the left column and whose
 * small line wears none (so not one of `NEAR_SHORT_LINE_KINDS`). With the one close shadow (`NEAR_WARNING_SHADOW`),
 * MEASURED live on main 4b7d0fe1 under Hurricane at text size 1.3: "HURRICANE WARNING" 2.94 to 1 at 560 x 320 on a
 * ground of 0.257, 3.18 at 667 x 375: at that text size the line stands right of the column, between the hours and
 * the days, and crosses the kind's glass icon. Under these kinds the line wears three close shadows there
 * (`NEAR_CELL_SHADOW`): 5.69 at 560 x 320 (the ground 0.098) and 6.32 at 667 x 375. The readings' half rim was tried
 * and read 5.60 and 6.39 with a wide halo round one line of small capitals; the close one has none, so it is taken.
 * At text size 1 the line stands in the column on dark ground (9.97 at 560 x 320) and the three change little.
 */
export const NEAR_SHORT_WARNING_KINDS: readonly string[] = ['hurricane'];
/**
 * Desktop under these kinds: a pale band of cloud lies along the horizon, and the readings and the warning's second
 * line stand in front of it. MEASURED by tests/type-ground.mjs on main f21aa1e8 under Hurricane at frames 0, 120, 240,
 * 360, 480, 600, 900 and 1200, the same six lines over their limit at every frame: "in" 3.33 to 3.41 to 1 (ground
 * 0.171 to 0.178 of 0.109), "PM" 3.49 to 3.57, "Dew point 79°" 3.81 to 4.00, "SUNSET" 4.23 to 4.34, "PRESSURE" 4.39
 * to 4.44, "Until 11:00 PM EDT" 3.75 to 4.39. So on that layout the readings wear the week row's rim
 * (`NEAR_ROW_SHADOW`) and the warning three close shadows (`NEAR_CELL_SHADOW`), each as it does on a phone on its
 * side under this kind (`NEAR_SHORT_KINDS`, `NEAR_SHORT_WARNING_KINDS`). The half rim was tried first: on a live page
 * at 1440 x 900 "Falling", on the palest strip of the band, stood at 4.27 to 1 in six looks of six under it, at 4.43
 * under three close shadows, and at 4.91 under the row's rim; at 1366 x 768 "Dew point 79°" stood at 4.37 under the
 * row's rim. Both are second lines (ink 0.74), so the box also wears the deep close layers a day's low has on a phone
 * on its side (`NEAR_ROW_DEEP_CLOSE_TIMES`, the rule `.nearRowDeep .secondLine`): "Falling" 6.60, "Dew point 79°"
 * 5.30. No rule of CSS is new. A fixed strength by the kind, not by need.
 * Ice (Dec 14, 2026): the horizon's pale glow stands behind the same column. MEASURED on live pages of main 4ea4271f
 * at text size 1, two looks each: at 1440 x 900 "In 10 min" 2.59 to 1 and 11 words under 4.5; at 1300 x 650 "in" 2.54
 * and "PRESSURE" 2.61; at 1366 x 768 "mph" 2.81 and "SUNRISE" 2.97. The half rim left "in" at 3.48 and "mph" at 3.41,
 * the row's rim alone "mph" at 3.84, so the kind wore what Hurricane wears. On the pale Ice sky that rim read as a
 * dark blot behind every word, heaviest on the second lines (the lead's D1892), so Ice wears a lighter one
 * (`NEAR_DESKTOP_LIGHT_KINDS`).
 */
export const NEAR_DESKTOP_KINDS: readonly string[] = ['hurricane', 'ice'];
/**
 * The kinds of `NEAR_DESKTOP_KINDS` whose readings wear the half rim (`NEAR_SHORT_LIGHT_SHADOW`, the rule
 * `.nearShort .type`) in place of the row's, with their two dim words, the unit and the second line, at
 * `NEAR_DESKTOP_LIGHT_WHITE` of white in place of 0.74. Two thirds of the row's rim with the units in its full layers
 * was built first (the lead's D1892) and passed, but with the letters hidden each word still stood on a dark smudge,
 * most behind the second lines: MEASURED there the numbers read 8.5 to 14.6 to 1 and the labels 8.3 to 9.9, and only
 * the dim words stood near 4.5 ("in" 4.75, "Dew point 29°" 4.80). So the dim words are lifted by their own ink and
 * the ground is darkened by half as much. MEASURED by an overlay sheet on live pages of that build at text size 1,
 * four looks each, with the two at 0.96 of white: no word under 4.5 at 1300 x 650 ("in" 4.62), 1366 x 768 ("mph"
 * 4.58) and 1440 x 900. The share is 1 and not 0.96 because the kit's inks are a fixed list of shares of white
 * (tests/type.test.ts) and white is on it; 0.88, the next one down, would leave "mph" under the mark by arithmetic.
 */
export const NEAR_DESKTOP_LIGHT_KINDS: readonly string[] = ['ice'];
export const NEAR_DESKTOP_LIGHT_WHITE = 1;
/**
 * The small words of the same kinds on Desktop that stood under 4.5 beside those readings (the lead's D1886 (b)):
 * the line under the numeral ("Feels like 25° ...", 4.06 to 1 at 1366 x 768, 4.29 at 1300 x 650) and an hour's
 * chance of rain ("70%", 4.02 at 1300 x 650). Inside a `.nearSmall` box those two wear the half rim
 * (`NEAR_SHORT_LIGHT_SHADOW`, by the rule `.nearShort .type`'s own layers); no other word of the box is touched.
 * MEASURED by an overlay sheet on live pages at text size 1, four looks: no word under 4.5 at both sizes.
 */
export const NEAR_DESKTOP_SMALL_PARTS = /^(hero|hour:\d+)$/;
/** The layout whose readings and warning wear it. */
export const NEAR_DESKTOP_LAYOUT = 'desktop';
/**
 * The warning's words on Now ("Tornado Warning", "Until 5:45 PM MDT"): they stand at the horizon's height, where a low
 * light can lie behind them. MEASURED by the judge on Desktop under Tornado, frame 600 (main 08267f0e and the batch
 * tip 8b04a336 alike): the second line at 2.99 to 1 on a ground of 0.301, the first at 4.99; under Hurricane the second
 * at 3.32. With one close shadow over the one soft shadow (`NEAR_WARNING_SHADOW`) the second line reads 4.38 under
 * Tornado and 4.39 under Hurricane; the readings' half rim read 7.04 there and stood as a dark halo round two lines
 * of plain type, so the lighter one is taken. It is by the part and not by the kind: a live warning can stand under
 * any sky, and the showcase shows one under two kinds only. Both lines wear it, and iPhone's one label line, so the
 * part reads as one weight. Fog's own near ground comes first, as for every part on Now. On a phone on its side the
 * label line stands between the small line under the numeral and the readings; in a kind of `NEAR_SHORT_LINE_KINDS`
 * both of those wear the week row's shadow there, and so does it (MEASURED at 560 x 320 under Tornado, frame 600: with
 * the one close shadow "TORNADO WARNING" read 2.54 to 1 on a ground of 0.310).
 */
export const NEAR_WARNING_SHADOW = { blurPx: 6, share: 0.9, times: 1 } as const;
/** The part that wears it on Now. */
export const NEAR_WARNING_PARTS = /^own:warning$/;
/**
 * The facts of a reading page and of Storm on a phone held on its side: they stand along the foot, on the scene's low
 * light, and their small words fell just under 3 to 1. MEASURED by the judge on the tip of batch 8b (8b04a336), frame
 * 600, 45 pages of the Short layout: at 667 x 375 Humidity "%" 2.74, Pressure "in" 2.85, Moon "PM" 2.92, Sun "AM"
 * 2.94, Wind "mph" 2.99; at 560 x 320 Storm "ft" 2.90, Sun "LAST LIGHT" 2.97, Humidity "VISIBILITY" 3.00; at
 * 852 x 393 the Wind chart's "5" 2.98. On that layout those parts wear the warning's one close shadow
 * (`NEAR_WARNING_SHADOW`), the lightest of the near grounds, under every kind; the shares of white keep their order.
 */
export const NEAR_SHORT_FACT_ROUTES: readonly string[] = ['wind', 'humidity', 'pressure', 'sun', 'moon', 'storm'];
/** The parts that wear it there: the facts, and the chart's words. */
export const NEAR_SHORT_FACT_PARTS = /^(fact:\d+|own:chart)$/;

/**
 * The patch behind a word (fault 367): in a kind whose sky carries bright curtains that move behind the type, a word of
 * the hours or of the readings on Now stands on a patch of the shadow's colour, `share` at its strongest: the word's own
 * box and `outEm` of its em around it, over which it ends in nothing, its corners rounded by `roundEm`. No box and no
 * edge (SCREENS 8). The ring's own shadow is not touched (`RING_NEAR_SHADOW` may not get heavier), and the shares of
 * white keep their order. MEASURED under northern lights on the build before it, at five moments of the curtains
 * (frames 0, 300, 600, 900 and 1500): on iPad the hour's "17°" at 2.42 to 1 at its worst (the ground 0.384) and
 * under 3 at two of the five; on iPhone "mph" at 2.92. With a patch of 16% the same "17°" read 3.37, with 22% 3.86.
 */
export const NEAR_PATCH = { share: 0.2, outEm: 0.6, roundEm: 0.5 } as const;
export const NEAR_PATCH_KINDS: readonly string[] = ['northern_lights'];
/** The parts that wear it: the hours (the ring's and Desktop's list), NOW on the ring, and the readings. */
export const NEAR_PATCH_PARTS = /^(hour:\d+|reading:[a-z]+|own:now-mark)$/;

/**
 * The hours under a blizzard (row 499; the words a visitor reads): the sky's pale band stands behind the hours at the
 * ring's sides and the snow's light lies over it. Under this kind an hour's words alone stand on the patch of
 * `NEAR_PATCH` at its full share; the readings and NOW keep what they wear. MEASURED on iPad Now (1194 x 834, frame
 * 600) on the build before it: 6 words under 4.5 to 1, the worst "100%" of the 3 o'clock hour at 3.33 (the ground
 * 0.152) and "8 PM" at 3.46. With the light patch (0.1) 4 words under 4.5, the worst 3.94 (0.121); with this one
 * none, the worst 4.72 (0.092: 0.61 of the ground before). No cut of the sky's pale band, and the ring's own shadow
 * is not touched. Desktop does not wear it: its hours are a list on glass at the right, every word there over 4.5 to 1
 * without it, and with it the judge's still showed hours 2 to 7 of the list on a ground a third darker for no gain
 * (MEASURED Dec 13, 2026, frame 600: "2 PM" 0.0243 to 0.0166).
 */
export const NEAR_PATCH_HOUR_KINDS: readonly string[] = ['blizzard'];

/**
 * The light patch behind an hour (the words a visitor reads, each at 3 to 1 or more): under an overcast sky the pale
 * band of the horizon stands behind the hours at the ring's sides, and one hour's name read at the line itself or
 * under it. An hour's words on Now stand on the same patch as `NEAR_PATCH` at `share` of the shadow's colour, light
 * enough that the horizon behind it keeps its form. MEASURED on iPad under cloudy on the build before it, at frames
 * 0, 300, 600, 900 and 1500: "8 PM" at 3.02, 2.85, 3.00, 2.95 and 3.03 to 1 (the ground 0.247 to 0.267), at the
 * high and at the low level alike. Under ice the same band stands behind the morning's hours at the ring's other
 * side: MEASURED on iPad at frames 300, 900, 1500 and 600: "8 AM" at 2.91, 3.05, 3.17 and 3.20 to 1.
 */
export const NEAR_PATCH_LIGHT = { share: 0.1 } as const;
export const NEAR_PATCH_LIGHT_KINDS: readonly string[] = ['cloudy', 'ice'];
/** The parts that wear it: the hours (the ring's and Desktop's list). */
export const NEAR_PATCH_LIGHT_PARTS = /^hour:\d+$/;

/**
 * The hours and NOW under Windy (the words a visitor reads, each at 4.5 to 1 or more): the sky's bright curl stands
 * inside the ring behind NOW, and its pale band behind the hours of Desktop's list. MEASURED by the judge on main
 * 037f69a6 at 3 PM: iPhone NOW on a ground of 0.219 at frame 64 and 0.202 at frame 600, the limit 0.183 (3.90 and 4.17
 * to 1). Under this kind an hour's words and NOW on Now wear the ring's own shadow with `times` close layers of `blurEm`
 * over it: one rule for both, no patch and no box, the weather not dimmed. With it NOW stands on 0.116 at frame 64 and
 * Desktop's "5 PM" on 0.039 (before 0.080). The light patch read 0.176 for NOW and stood as a smudge on the curl; the
 * readings' half rim read 0.089 and is heavier than needed, so the lighter one is taken. The ring's own shadow is not
 * touched (`RING_NEAR_SHADOW` may not get heavier): the rule is by the kind, and it says "!important" because the
 * ring's words carry their shadow on the word itself.
 */
export const NEAR_RING_SHADOW = { blurEm: 0.4, share: 0.9, times: 1 } as const;
export const NEAR_RING_KINDS: readonly string[] = ['windy'];
/**
 * The hours on iPad under Ice (Dec 14, 2026): the name of the 8 o'clock hour stands on the horizon's bright line at the
 * ring's left. MEASURED on a live page of main 4ea4271f at 1194 x 834, text size 1: "8 AM" 2.85 to 1 in two looks of
 * two on its light patch (`NEAR_PATCH_LIGHT`), and 2.88 by tests/type-ground.mjs at frame 240. Under this kind on that
 * layout an hour's words keep the light patch and wear the ring's class over it (`NEAR_RING_SHADOW`): "8 AM" 3.41. The
 * full patch read 3.42 alone and 4.14 with that class, twelve dark patches round the ring; the week row's rim on the
 * ring's words read over 4.5 and the chance of rain under each hour stood grey in the still. Under 4.5 still: a fault
 * row, not a pass. No rule of CSS is new.
 */
export const NEAR_RING_PATCH_KINDS: readonly string[] = ['ice'];
export const NEAR_RING_PATCH_LAYOUT = 'ipad';
/** The parts that wear it on Now: the hours (the ring's and Desktop's list) and NOW on the ring. */
export const NEAR_RING_PARTS = /^(hour:\d+|own:now-mark)$/;

/** Space between a value and its unit, CSS px in the reference frame; 1 px for "%". */
/** The gap before a small unit after its number, px of the reference frame: 3 on the Desktop and iPad pictures, 2 on the iPhone pictures (iPhone 01, 04 to 08, 13, 14). */
export const UNIT_GAP_PX = { desktop: 3, ipad: 3, iphone: 2 } as const;
export const UNIT_GAP_PERCENT_PX = 1;

/**
 * The large value on a reading page (D49), one rule for the five pages, fitted
 * to the fifteen approved pictures together. Its figures are proportional, as
 * the pictures set them; every other figure stays tabular.
 * The letters are pulled together by this share of the size.
 */
export const READING_TRACKING_EM = { desktop: -0.035, ipad: -0.035, iphone: -0.035 } as const;
/**
 * The weight of the unit beside the large value. SCREENS 8 gives the reading 300 and its unit a size and a share of
 * white; the pictures set the unit heavier than the number. MEASURED on Desktop 04 to 08: "mph", "%", "in" and "PM"
 * at weight 420; at 300 they carried 22 to 27% less ink than the pictures'.
 */
export const READING_UNIT_WEIGHT = 420;
/**
 * Space between the large value and its unit, CSS px in the reference frame. MEASURED on Desktop, iPad and iPhone 04,
 * 06 and 07 ("9 mph", "29.92 in", "8:30 PM"): the unit starts 9.6 px after the number's box on Desktop and iPad and
 * 7.4 px on iPhone, of which the number's own tracking takes 2.1 and 1.6.
 */
export const READING_UNIT_GAP_PX = { desktop: 7.5, ipad: 7.5, iphone: 5.8 } as const;
/**
 * Space between the large value and "%". MEASURED on Desktop, iPad and iPhone 05 and 08 ("71%", "16%"): "%" starts
 * 3.6 px after the number's box on Desktop and iPad and 2.8 px on iPhone, of which the tracking takes 2.1 and 1.6.
 * A small value's "%" keeps `UNIT_GAP_PERCENT_PX`.
 */
export const READING_PERCENT_GAP_PX = { desktop: 1.5, ipad: 1.5, iphone: 1.2 } as const;

/**
 * Letters pulled together where SCREENS 8 names no spacing and the approved pictures have one (the pictures win on
 * look). A share of the size, the same on Desktop, iPad and iPhone. MEASURED on the sixteen Desktop pictures against
 * the app at one address and frame: without them "Denver, Colorado" on Desktop 01 runs 4.6 px wider than the
 * picture's, "Light rain" 5.0 px, "This week" on Desktop 03 4.5 px (the headline role), "Storms over Atlanta." on Desktop 16 5.7 px,
 * a written sentence 1.2 to 2.3 px. The hero numeral and the labels keep the spacing SCREENS 8 gives them.
 */
export const PICTURE_TRACKING_EM = { headline: -0.018, title: -0.012, condition: -0.018, value: -0.006, sentence: -0.004, body: -0.003 } as const;
/** The temperature in a Places cell (Desktop 16, iPad 16, iPhone 16): the title's size at weight 400, pulled together by this share. */
export const PLACES_TEMP_TRACKING_EM = -0.02;

/**
 * Ruling D213, item 1: where the ink of the approved pictures differs from the table of SCREENS 8, the type takes the
 * pictures' (the pictures win on look; SCREENS line 9). Each number below was MEASURED on the approved PNGs at their
 * full size (2816, 2388 and 1179 px wide): the share of white by the ink's peak over its ground, (peak - ground) /
 * (255 - ground), the brightest 0.7% of the run's box against its median; the weight by the ink's area against the
 * font's own outlines. By the same measure the date line of Desktop 01 reads 0.760 and 450, "WIND" there 0.850 and
 * 600, a low temperature 0.739 and 490: SCREENS 8's own numbers, so the measure holds. Each raises or keeps the
 * contrast SCREENS 8 asks, but for `LINE_WHITE`, which is held to the limit on the brightest sky by its own test.
 */
/**
 * The spacing of the small capitals labels on iPhone, a share of the size. iPhone 01, 05, 06, 13 and 14 at full size:
 * the ink of "SEVERE THUNDERSTORM WARNING" runs 208.3 px in the pictures and ran 211.3 px at SCREENS 8's 0.06,
 * "LOWEST TONIGHT" 106.0 against 107.3, "NEXT 6 HOURS" 86.7 against 88.0, "HUMIDITY" 58.3 against 59.3: 0.11 px a
 * letter at size 11, which is 0.05 of the size. Desktop and iPad keep SCREENS 8's 0.06, as their pictures do.
 */
export const LABEL_TRACKING_IPHONE_EM = 0.05;

/**
 * The feels line of Now ("Feels like 62° · High 84° · Low 57°"). Desktop 01: white 0.881, weight 480 by the ink;
 * iPad 01: 0.886, 480; iPhone 01: 0.880, 480. SCREENS 8, body: 450 at 76%.
 */
export const FEELS_LINE_INK = { weight: 500, white: 0.88 } as const;
/**
 * The place under a page's title ("Denver, Colorado" on Tonight and This week). Desktop 02 and 03: white 0.877 and
 * 0.880, weight 490; iPad 02 and 03: 0.879 and 0.878, 490; iPhone 02 and 03: 0.877 and 0.878, 480 to 490.
 * SCREENS 8, body: 450 at 76%.
 */
export const PLACE_LINE_INK = { weight: 500, white: 0.88 } as const;
/**
 * The line under the Map's headline. Desktop 09: white 0.879; Desktop 10: 0.877; iPad 10: 0.877 (weight 500 to 510,
 * the weight it has). SCREENS 8, body: 76%.
 */
export const HEADLINE_LINE_WHITE = 0.88;
/**
 * The label that names a reading page ("WIND", "HUMIDITY", "PRESSURE", "SUNSET", "MOON"): white 1.000 on each of the
 * fifteen pictures 04 to 08, weight 590 to 610. SCREENS 8, label: 85%, white only on NOW and TODAY.
 */
export const PAGE_LABEL_WHITE = 1;
/**
 * The `line` role: the line under a reading ("From the west"; 0.876 to 0.879 on the fifteen pictures 04 to 08,
 * weight 480 to 490) and the line that ends the Storm heading ("Until 11:00 PM EDT"; 0.875 to 0.879 on the six
 * pictures 13 and 14, weight 510 to 520). SCREENS 8, line: white.
 */
export const LINE_WHITE = 0.88;
/**
 * A word not lit in a row of words. The layer row of Desktop 10: white 0.816 to 0.819, weight 490; iPad 10: 0.818 to
 * 0.825; iPhone 10: 0.824 to 0.839. The bottom row of the reading pages reads the same 0.82 on the drawings the
 * pictures are made from. SCREENS 8, row word: 74%.
 */
export const ROW_WORD_WHITE = 0.82;
/** The shares of white the pictures set for a whole role, over the table's: read by `typeCss()`. */
export const PICTURE_WHITE = { line: LINE_WHITE, rowWord: ROW_WORD_WHITE } as const;

/** The legibility rule: every text block has at least this contrast against what is behind it. */
export const CONTRAST_FLOOR = 4.5;

/**
 * This folder's choice: the line height of a role for which section 8 gives
 * none, as a share of the size. Section 8 gives one only for the headline.
 */
export const LINE_HEIGHT_DEFAULT = 1.25;
/** This folder's choice: the hero numeral and the reading sit on a line of their own size. */
export const LINE_HEIGHT_NUMERAL = 1;

/**
 * Decision D74 (the eases of D24). A class that sets a share of white writes
 * it as this property and reads its colour by `whiteColour()` of css.ts.
 */
export const TYPE_WHITE_VARIABLE = '--type-white';
/**
 * The two properties a control sets on itself for the type inside it: the
 * share of white its look goes to, and how far it has gone, 0 to 1, drawn
 * from motion time each frame. They are the frame's; unset, type keeps its
 * own share.
 */
export const LOOK_WHITE_VARIABLE = '--look-white';
export const LOOK_VARIABLE = '--look';
