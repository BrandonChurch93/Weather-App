// Whether the device gives its position: the value source's `locationOn` in Live (src/data/source.ts), read at each
// `values()`. Two things say so, and the last one to speak is believed:
//   - the browser's own permission for the position, read once when the page opens and heard whenever it changes;
//   - what the visitor's last "Use my location" came to (a position, or none), for a browser that keeps the
//     permission at "ask" after a yes that holds for this visit only, or that has no way to ask the permission.
// Nothing here asks the device for its position: that happens only when the visitor asks (R31).

/** The browser's permission as far as this reads it: `state` is `granted`, `denied` or `prompt`. */
export interface PermissionLike {
  state: string;
  addEventListener?(type: 'change', heard: () => void): void;
}

export interface LocationWatch {
  /** True while the device gives its position. */
  on(): boolean;
  /** The visitor asked for the position: whether one came. */
  answered(given: boolean): void;
}

/**
 * `query` asks the browser's permission (null where the browser cannot be asked: only the visitor's ask then
 * speaks). `changed` is called each time the answer of `on()` has changed, never for a word that leaves it as it was.
 */
export function createLocationWatch(query: (() => Promise<PermissionLike>) | null, changed: () => void): LocationWatch {
  let on = false;
  let asked = false;
  const set = (next: boolean) => {
    if (next === on) return;
    on = next;
    changed();
  };
  const heard = (state: string, first: boolean) => {
    if (state === 'granted') set(true);
    else if (state === 'denied') set(false);
    // "Ask": the device gives nothing until it is asked. Read first after the visitor's own ask was answered, it says nothing new.
    else if (!(first && asked)) set(false);
  };
  if (query) {
    query().then(
      (permission) => {
        heard(permission.state, true);
        permission.addEventListener?.('change', () => heard(permission.state, false));
      },
      () => undefined,
    );
  }
  return {
    on: () => on,
    answered(given) {
      asked = true;
      set(given);
    },
  };
}
