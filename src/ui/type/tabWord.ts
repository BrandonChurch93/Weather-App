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
  { picture: 'Desktop 01', lit: 'Now', words: { Now: [138.5, 138.4], Map: [152.7, 152.5], Places: [192.7, 192.7] } },
  { picture: 'Desktop 09', lit: 'Map', words: { Now: [138.5, 137.8], Map: [154.0, 152.8], Places: [192.8, 192.6] } },
  { picture: 'iPad 01', lit: 'Now', words: { Now: [138.7, 138.3], Map: [152.7, 152.4], Places: [192.8, 192.6] } },
  { picture: 'iPad 09', lit: 'Map', words: { Now: [138.4, 137.8], Map: [153.9, 152.7], Places: [192.8, 192.6] } },
] as const;
