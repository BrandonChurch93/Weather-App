// A WORD FOR THE GLASS (`share`, a visitor's page's own way since the lead's call of Dec 29, 2026, 2:45 PM MST; `?glass=light`
// a check's word; `?glass=own` a visitor's page with no word, to compare: `visitorGlassWord`). The lead's order of
// Dec 29, 2026, 1:16 PM MST. WITH NO WORD WRITTEN nothing here is read but one name of the page's own that nobody wrote,
// every text is the text it was and every draw is drawn as it was; a capture and the film never write the name.
// The page writes the word once, where it starts (src/app/main.tsx, a visitor's page alone), before any glass is made.
//
// WHY. STATED by the lead's log of a rented Tesla T4 (Dec 29, 2026, a first visit, nothing kept): the card makes each
// glass program in 0.6 to 0.75 s whatever the dress asks of it, and the large cloud's four in 1.1 to 3.5 s each; 42 of
// a visit's 64 programs are glass. MEASURED the same day on a software-drawn browser (each program's text handed to
// the card alone and drawn once): the same programs in 0.22 to 1.7 s, the T4's times about 2.2 times these, program by
// program. What a glass program costs is how MANY there are, far more than what each one draws: stubbing any one part
// of a small body's text takes off a tenth at the most. So the word takes programs away, and leaves every body's own
// glass as it is:
//   share  NO PICTURE IS MEANT TO CHANGE. The small clouds' soft masses are counted in the text (2, 4, 7 or 8 of
//          them: a program for each count). With the word a body of 8 or fewer hands the text 8, the rest of them
//          masses of no size far from the body, so those bodies share one program.
//   light  `share`, and NO GLASS BODY HAS AN IMAGE IN THE SEA: the mirror's draw of the dressed bodies and of the large
//          cloud is left out (a program each, 12 of a cloudy visit's), but a body cut at the water's line, whose
//          mirror draws that line. This one changes the picture: it is Brandon's to say yes or no to.

export type GlassWord = 'light' | 'share';

/** The word in the address, if one is there. */
export function glassWordAsked(search: string): GlassWord | null {
  const found = /[?&]glass=(light|share)(?:&|#|$)/.exec(search);
  return found ? (found[1] as GlassWord) : null;
}

/**
 * THE WORD A VISITOR'S PAGE WRITES (the lead's call of Dec 29, 2026, 2:45 PM MST: `share` is the visitor's way; `light`
 * stays behind its address). `share` unless the address says otherwise: `?glass=light` the lighter glass, a check's
 * alone; `?glass=own` no word at all, each count of masses a program of its own as before, to compare the two.
 * `share` was MEASURED the same on every pixel of the 30 frames of the capture comparison with the word forced there
 * (Dec 29, 2026); a capture and the film write no word and are as they were.
 */
export function visitorGlassWord(search: string): GlassWord | null {
  if (/[?&]glass=own(?:&|#|$)/.test(search)) return null;
  return glassWordAsked(search) ?? 'share';
}

/** The word the page wrote where it started; none on a page that wrote none. */
export function glassWord(): GlassWord | null {
  const word = (globalThis as { __glassWord?: string }).__glassWord;
  return word === 'light' || word === 'share' ? word : null;
}

/** Whether the glass bodies' images in the sea are left out (`light`). */
export function noGlassInSea(): boolean {
  return glassWord() === 'light';
}

/** The count of soft masses the bodies of few masses share under the word. */
export const SHARED_MASSES = 8;
/** A mass of no size far from any body: nothing of it reaches a pixel (shaders.ts, milkBody: its share is the exponent of minus its distance squared over its size squared). */
const NO_MASS: readonly [number, number, number, number] = [0, 1e6, 0, 1e-4];

/** A body's soft masses as the text is handed them: under either word a list of `SHARED_MASSES` or fewer is filled to that count with masses of no size; with no word, and a longer list, the list itself. */
export function sharedMasses(lobes: readonly (readonly [number, number, number, number])[]): readonly (readonly [number, number, number, number])[] {
  if (glassWord() === null || lobes.length === 0 || lobes.length >= SHARED_MASSES) return lobes;
  return [...lobes, ...Array.from({ length: SHARED_MASSES - lobes.length }, () => NO_MASS)];
}
