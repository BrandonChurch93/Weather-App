// The Moon page's sentence (kit/spec/DATA.md 3.11, the night sky outlook; SCREENS 4, `moon.outlook`), from the moon's
// own events: its next set and next rise as the page shows them (looked for 36 hours on), and the clock of the place.
//
// The first sentence says what the moon does next, in the words of the approved picture ("Sets before midnight."):
//
//   the moon is up     the next set    this morning | this afternoon | before midnight | after midnight | not this night: "Up all night."
//   the moon is down   the next rise   this morning | this afternoon | before midnight | after midnight | not this night: "Down all night."
//
// "This morning" is before noon of the clock's own day; "this afternoon" from that noon to 6 PM; "before midnight" from
// 6 PM to the midnight that ends the day; "after midnight" from that midnight to the noon after it, and only while the
// sun is down (a moon that sets after sunrise was up all night). Between midnight and 4 AM the night in progress is the
// one spoken of, so an event of the afternoon or later is "not this night". With no event in reach (a polar moon that
// circles above the horizon or stays under it) the moon is up or down "all night" by where it stands now.
//
// The second sentence, "Stars after.", follows a set only, and only when the caller finds the sky clear from that set
// until 4 AM (the kit's rule: every hour's icon I06 or I07).

/** What the sentence is made from. Instants in ms; a null event is one out of reach. */
export interface MoonNight {
  /** The clock's local hour, 0 to 23. */
  hour: number;
  /** Noon and 6 PM of the clock's local day, the midnight that ends that day, and the noon after it. */
  noonMs: number;
  eveningMs: number;
  midnightMs: number;
  nextNoonMs: number;
  moonsetMs: number | null;
  moonriseMs: number | null;
  /** The sun is under the horizon at that set, at that rise. Read for an event after midnight only. */
  moonsetDark: boolean;
  moonriseDark: boolean;
  /** The moon's altitude now in degrees: read only when neither event is in reach. */
  altitudeDeg: number;
}

export const MOON_WORDS = {
  set: { morning: 'Sets this morning.', afternoon: 'Sets this afternoon.', before: 'Sets before midnight.', after: 'Sets after midnight.', none: 'Up all night.' },
  rise: { morning: 'Rises this morning.', afternoon: 'Rises this afternoon.', before: 'Rises before midnight.', after: 'Rises after midnight.', none: 'Down all night.' },
  stars: 'Stars after.',
} as const;

/** The night in progress ends at this local hour: before it, "all night" is the rest of this night. */
const NIGHT_ENDS_HOUR = 4;

/** The moon is up when its next event is a set; with no event in reach, when it stands above the horizon. */
export function moonIsUp(night: MoonNight): boolean {
  const { moonsetMs: set, moonriseMs: rise } = night;
  if (set !== null && rise !== null) return set < rise;
  if (set !== null) return true;
  if (rise !== null) return false;
  return night.altitudeDeg > 0;
}

/** The first sentence, and the set it speaks of when it names one this night (the instant "Stars after." is judged from). */
export function moonSentence(night: MoonNight): { words: string; setMs: number | null } {
  const up = moonIsUp(night);
  const words = up ? MOON_WORDS.set : MOON_WORDS.rise;
  const event = up ? night.moonsetMs : night.moonriseMs;
  const dark = up ? night.moonsetDark : night.moonriseDark;
  const inProgress = night.hour < NIGHT_ENDS_HOUR;
  let said: string = words.none;
  if (event !== null && event < night.noonMs) said = words.morning;
  else if (event !== null && event < night.eveningMs && !inProgress) said = words.afternoon;
  else if (event !== null && event < night.midnightMs && !inProgress) said = words.before;
  else if (event !== null && event < night.nextNoonMs && !inProgress && dark) said = words.after;
  return { words: said, setMs: up && said !== words.none ? event : null };
}
