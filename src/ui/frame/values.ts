// STAND-IN (`values-slot` in parts/PARTS.json). Until the value map of
// src/data/ is merged, the slot the screens read their values through is
// empty: every value is absent and its part hides.
import type { Address } from '../../app/address';
import type { Values } from '../screens/contract';

export const STAND_IN_VALUES = true;

export function emptyValues(address: Address): Values {
  return {
    get: () => undefined,
    count: () => 0,
    ids: () => [],
    mode: address.data,
    state: address.state,
  };
}
