/**
 * A failed optional import must not hold the forecast open. Only an actual
 * reconnect can start another attempt, and only while this page owns it.
 * The caller can keep drawing the forecast while the import is in flight.
 */
export function startGraphicsLoad<T>(
  load: () => Promise<T>,
  current: () => boolean,
  ready: (value: T) => void,
  unavailable: (reason: unknown) => void,
  events: EventTarget = window,
): () => void {
  let stopped = false
  let reconnected = false

  function stop() {
    stopped = true
    events.removeEventListener('online', reconnect)
  }

  function reconnect() {
    events.removeEventListener('online', reconnect)
    if (stopped || !current()) return
    reconnected = true
    void attempt()
  }

  async function attempt() {
    let value: T
    try {
      value = await load()
    } catch (reason) {
      if (stopped || !current()) return
      if (!reconnected) events.addEventListener('online', reconnect)
      unavailable(reason)
      return
    }
    if (!stopped && current()) ready(value)
  }

  if (current()) void attempt()
  return stop
}
