// The Map's chips while the map is moved (kit/spec/SCREENS.md, section 4, Moving the map): "the chips are worked
// out again when the view has rested for half a beat, and change by a fade". While the view moves, the placing
// that stood goes on standing and every chip follows its dot; half a beat of motion time after the view last
// changed the chips are placed again, and what differs changes by a fade. A pure step from the state before, the
// view and the motion time, so a test and the page take the same steps.

import { formOf, heldChips, placeChips, sameForm, type ChipFade, type ChipForm, type ChipsInput, type PlacedChip } from './chips';
import { BEATS_PER_BAR } from './mapPlaces';

/** Section 4: the view has rested when it has not changed for this long, in beats. */
export const CHIP_REST_BEATS = 0.5;
/** START: no page of the kit gives the fade's length; Search's results change by a half beat cross-fade (MOTION 8.1). */
export const CHIP_FADE_BEATS = 0.5;

export interface ChipsHeld {
  /** What makes the placing new at once, with no rest and no fade: the layout, the frame's size, the layer, the step, the place in view. */
  key: string;
  /** The view last seen, as the address writes it. */
  view: string;
  /** The motion time the view last changed, bars; null while it rests. */
  movedAt: number | null;
  /** The placing that stands. */
  forms: readonly ChipForm[];
  /** The motion time of the last change after a rest, bars, and what came and left with it. */
  changedAt: number | null;
  fresh: readonly string[];
  left: readonly ChipForm[];
}

export interface ChipsNow {
  held: ChipsHeld;
  chips: PlacedChip[];
  fade: ChipFade;
}

const NO_FADE: ChipFade = { share: 1, fresh: [], leaving: [] };

/** The chips of this frame, and the state to hand back with the next one. `prev` is null on a first frame. */
export function chipsNow(prev: ChipsHeld | null, input: ChipsInput, key: string, view: string, bars: number): ChipsNow {
  if (prev === null || prev.key !== key) {
    const chips = placeChips(input);
    return { held: { key, view, movedAt: null, forms: chips.map(formOf), changedAt: null, fresh: [], left: [] }, chips, fade: NO_FADE };
  }
  let held = prev;
  let chips: PlacedChip[];
  if (view !== prev.view) {
    // The view moves: the placing stands, the dots follow.
    held = { ...prev, view, movedAt: bars };
    chips = heldChips(input, held.forms);
  } else if (prev.movedAt !== null) {
    const rested = (bars - prev.movedAt) * BEATS_PER_BAR;
    if (rested >= CHIP_REST_BEATS || rested < 0) {
      chips = placeChips(input);
      const forms = chips.map(formOf);
      held = {
        key,
        view,
        movedAt: null,
        forms,
        changedAt: bars,
        fresh: forms.filter((form) => !prev.forms.some((old) => sameForm(old, form))).map((form) => form.id),
        left: prev.forms.filter((old) => !forms.some((form) => sameForm(old, form))),
      };
    } else {
      chips = heldChips(input, held.forms);
    }
  } else {
    // At rest: the values may change under the chips, and the placing follows them at once.
    chips = placeChips(input);
    const forms = chips.map(formOf);
    if (forms.length !== prev.forms.length || forms.some((form, at) => !sameForm(form, prev.forms[at]!))) held = { ...prev, forms };
  }
  const since = held.changedAt === null ? null : (bars - held.changedAt) * BEATS_PER_BAR;
  const share = since === null || since < 0 || since >= CHIP_FADE_BEATS ? 1 : since / CHIP_FADE_BEATS;
  if (share >= 1) {
    if (held.changedAt !== null && held.movedAt === null) held = { ...held, changedAt: null, fresh: [], left: [] };
    return { held, chips, fade: NO_FADE };
  }
  return { held, chips, fade: { share, fresh: held.fresh, leaving: heldChips(input, held.left) } };
}
