// A CHECK'S WORD FOR THE SKY NOW (`?sky=cloudy`; the lead's ask of Dec 29, 2026, 2:45 PM MST: "a way to force a
// big-cloud sky on the visitor's page", so what the glass's words save can be measured under the large cloud whatever
// the weather is on the day of the check). NOT A VISITOR'S PAGE WITHOUT THE WORD: with no word nothing here is read
// but one name of the page's own that nobody wrote; a capture and the film never write it.
// The page writes the word once, where it starts (src/app/main.tsx, a visitor's page alone), before any value is made.
//
// WHAT IT CHANGES: the condition NOW alone, where the values are made (./values.ts): the station's record's icon (or,
// with no record, the forecast's period's) is read as the source's "mostly cloudy" (`bkn`) of the same day or night,
// and its words as "Mostly Cloudy". Nothing that is fetched or kept is changed, and no other reading: the page under
// the word shows a sky that is not the place's, so it is a check's address and never a link a visitor is given.

export type SkyWord = 'cloudy';

/** The word in the address, if one is there. */
export function skyWordAsked(search: string): SkyWord | null {
  return /[?&]sky=cloudy(?:&|#|$)/.test(search) ? 'cloudy' : null;
}

/** The word the page wrote where it started; none on a page that wrote none. */
export function skyWord(): SkyWord | null {
  return (globalThis as { __skyWord?: string }).__skyWord === 'cloudy' ? 'cloudy' : null;
}

/** The words of the sky under the word. */
export const SKY_WORDS = 'Mostly Cloudy';

/** An icon's address read as the source's mostly cloudy sky of the same day or night (day where it says neither). */
export function cloudyIcon(icon: string | null): string {
  const found = icon === null ? null : /^(.*\/icons\/[a-z]+\/(?:day|night)\/)/.exec(icon);
  return `${found ? found[1] : 'https://api.weather.gov/icons/land/day/'}bkn?size=medium`;
}
