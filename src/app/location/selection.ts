/** Resolve only the most recent explicit choice. A link or history restore is
 * navigation, not permission to replace the visitor's saved location. */
export function placeSelection<T>(options: {
  lookup: (id: string) => Promise<T | null | undefined>;
  select: (place: T) => void;
  requestDevice: () => void;
  retry: () => void;
  isCurrent: () => () => boolean;
}) {
  let latest = 0;
  return async (id: string): Promise<void> => {
    const ticket = ++latest;
    if (id === 'here') {
      options.requestDevice();
      return;
    }
    const current = options.isCurrent();
    let place: T | null | undefined;
    try {
      place = await options.lookup(id);
    } catch {
      // A failed catalogue request must not erase a valid preference.
      place = null;
    }
    if (ticket !== latest || !current()) return;
    if (place == null) options.retry();
    else options.select(place);
  };
}
