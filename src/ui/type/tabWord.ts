// The words of the tab pill. A departure from the row word of SCREENS section 8 (weight 500, lit 600, 74% of white),
// by the rule that the pictures win on look (SCREENS line 9): on Desktop 01 and 09 and on iPad 01 and 09 the pill's
// three words are full white lit and not lit, and the lit word is hardly heavier than the others. The layer row of
// the Map and the bottom row of the reading pages keep the row word.
//
// MEASURED on the four pictures against the build at 2 px a px, the ink of a word being the sum of its cover of
// white over the pill's own ground (so the lit pill under a word does not count), in px of the frame squared.
// Picture, then the build at these weights:
//   Desktop 01  Now lit 138.5, 138.4   Map 152.7, 152.5       Places 192.7, 192.7
//   Desktop 09  Now 138.5, 137.8       Map lit 154.0, 152.8   Places 192.8, 192.6
//   iPad 01     Now lit 138.7, 138.3   Map 152.7, 152.4       Places 192.8, 192.6
//   iPad 09     Now 138.4, 137.8       Map lit 153.9, 152.7   Places 192.8, 192.6
// Every word is within 1% of its picture. At the row word's 500 and 600 a word not lit has 6% less ink than the
// picture's and the lit word 4 to 5% more; at 560 and 660 the lit word has 12 to 13% more.
//
// The size on iPhone is 13.5 px, not the row word's 13 (the frame's builder, by the lead's leave, Dec 6, 2026).
// MEASURED on iPhone 01 against the build at 3 px a px, on the words alone inside their cells: the first letter's
// height is 9.88, 9.86 and 9.85 px in the picture (Now, Map, Places) and 9.45, 9.45 and 9.44 px at 13 px, with 8 to
// 9% less ink; at 13.5 px Map and Places stand 9.87 and 9.86 px high, 26.7 and 41.3 px wide (the picture: 26.7 and
// 41.3) with 0.8 and 1.0% less ink. Desktop and iPad stay at 15 px: there the same measure gives each word within
// 1.5% of its picture at these weights.

export const TAB_WORD = {
  /** A word not lit. */
  weight: 550,
  /** The lit word. */
  litWeight: 560,
  /** Full white in both states. */
  white: 1,
  litWhite: 1,
} as const;

/** The pictures' ink of each word and the build's at TAB_WORD, as measured (the table over this line). */
export const TAB_WORD_MEASURES = [
  { picture: 'Desktop 01', lit: 'now', words: { now: [138.5, 138.4], map: [152.7, 152.5], places: [192.7, 192.7] } },
  { picture: 'Desktop 09', lit: 'map', words: { now: [138.5, 137.8], map: [154.0, 152.8], places: [192.8, 192.6] } },
  { picture: 'iPad 01', lit: 'now', words: { now: [138.7, 138.3], map: [152.7, 152.4], places: [192.8, 192.6] } },
  { picture: 'iPad 09', lit: 'map', words: { now: [138.4, 137.8], map: [153.9, 152.7], places: [192.8, 192.6] } },
] as const;
