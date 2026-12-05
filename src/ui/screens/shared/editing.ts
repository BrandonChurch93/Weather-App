// STAND-IN (ruling D86). Places' edit state belongs in the address: `/places?edit=1`, absent means not editing,
// read as `editing` and changed by a setter that writes the address with `replace`. Until the frame gives the
// two, this small store stands behind the same two names: `editing` and `setEditing`. When the frame has them,
// `editing` reads the address, `setEditing` calls the store's setter, `useEditing` is `editing`, and this
// file's store goes. A reload forgets the stand-in's state; the address will not.
import { useSyncExternalStore } from 'react';
import type { ScreenProps } from '../contract';

let on = false;
const told = new Set<() => void>();
const listen = (changed: () => void): (() => void) => {
  told.add(changed);
  return () => void told.delete(changed);
};

/** True while Places is being edited. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function editing(_props: Pick<ScreenProps, 'address'>): boolean {
  return on;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function setEditing(_props: Pick<ScreenProps, 'nav'>, to: boolean): void {
  if (on === to) return;
  on = to;
  told.forEach((changed) => changed());
}

/** `editing` for a piece that must be drawn again when it changes: the stand-in tells no one else. */
export function useEditing(props: Pick<ScreenProps, 'address'>): boolean {
  const read = (): boolean => editing(props);
  return useSyncExternalStore(listen, read, read);
}
