// The search field's focus ring: after a key that moves the focus, and not after a press or a page opened at Search.
//
// A text field matches `:focus-visible` however it took the focus, so the keyboard's ring (white, 2 px thick, 2 px
// clear) stood round the field after a tap too, and round the field of a page opened by Search's address. SEEN Dec 12,
// 2026 (the lead's eye, on the head that gives that field the focus): the ring heavier and whiter than the thin edge
// and soft halo of approved 15, which is a field in use by a press. So the ring is worn where the last thing the
// visitor did before the field took the focus was a key of `RING_KEYS`; the halo of a field in use says the rest.

/** The keys that move the focus or press the control in focus. A letter typed is not one: it goes into the field. */
export const RING_KEYS: readonly string[] = ['Tab', 'Enter', ' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

/** The last thing a visitor did on the page: a key by its name, a press, or nothing yet. */
export type LastAct = { type: 'keydown'; key: string } | { type: 'pointerdown' } | null;

/** Whether a field that takes the focus now wears the keyboard's ring. */
export const ringAfter = (last: LastAct): boolean => last !== null && last.type === 'keydown' && RING_KEYS.includes(last.key);

let last: LastAct = null;
let watched = false;

/** Listens once, on the way down, so a control that stops a key or a press still counts. Under the cover neither is heard (src/app/main.tsx stops them first). */
export function watchActs(target: Pick<Window, 'addEventListener'> | null): void {
  if (watched || target === null) return;
  watched = true;
  target.addEventListener('keydown', (event) => { last = { type: 'keydown', key: (event as KeyboardEvent).key }; }, true);
  target.addEventListener('pointerdown', () => { last = { type: 'pointerdown' }; }, true);
}

/** Whether the field that takes the focus at this instant wears the ring. */
export const ringNow = (): boolean => ringAfter(last);
