type Cancel = () => void
type After = (seconds: number, run: () => void) => Cancel

interface PlaybackState {
  step: number
  max: number
  bare: boolean
  offline: boolean
  loading: boolean
  go: (step: number) => void
}

// The clock may have already queued a frame when it is cancelled. Invalidate
// its ticket before cancellation, and consume it before calling navigation.
export function createPlayback(after: After, changed: (playing: boolean) => void) {
  let state: PlaybackState | undefined
  let playing = false
  let disposed = false
  let ticket = 0
  let cancel: Cancel | undefined

  function invalidate() {
    ticket++
    cancel?.()
    cancel = undefined
  }

  function pause() {
    invalidate()
    if (!playing) return
    playing = false
    changed(false)
  }

  function schedule() {
    if (!playing || !state || state.loading || cancel) return
    const current = ++ticket
    cancel = after(1.2, () => {
      if (current !== ticket || !state) return
      ticket++
      cancel = undefined
      state.go(state.step >= state.max ? 0 : state.step + 1)
    })
  }

  return {
    update(next: PlaybackState) {
      if (disposed) return
      const prior = state
      state = next
      if (next.bare || next.offline || next.max < 1) return pause()
      if (next.loading || next.step !== prior?.step || next.max !== prior.max) invalidate()
      schedule()
    },
    toggle() {
      if (playing) return pause()
      if (!state || state.bare || state.offline || state.max < 1) return
      playing = true
      changed(true)
      schedule()
    },
    scrub(step: number) {
      if (!state || state.bare || !Number.isFinite(step)) return
      pause()
      state.go(Math.max(0, Math.min(state.max, Math.round(step))))
    },
    now() {
      if (!state) return
      pause()
      state.go(0)
    },
    dispose() {
      disposed = true
      playing = false
      state = undefined
      invalidate()
    },
  }
}

interface Painting<T> {
  selection: string
  painted: { current: string | null }
  bare: boolean
  offline: boolean
  clear: () => void
  load: () => Promise<T>
  /** Drawn or not; or, round 42 (./offPage.ts), later, null where a newer picture was asked before this one was drawn. */
  draw: (value: T) => boolean | null | Promise<boolean | null>
  report: (state: 'bare' | 'offline' | 'loading' | 'forecast' | 'missing') => void
}

// One request belongs to one committed selection. Its layout-effect cleanup
// retires both the debounce and any in-flight read, including late failures.
export function requestPainting<T>(after: After, job: Painting<T>): Cancel {
  const { painted, selection, bare, offline, clear, load, draw, report } = job
  if (bare || painted.current !== selection) {
    painted.current = null
    clear()
  }
  if (bare || offline) {
    report(bare ? 'bare' : 'offline')
    return () => {}
  }

  report('loading')
  let active = true
  let started = false
  const cancel = after(0.08, async () => {
    if (!active || started) return
    started = true
    let ok = false
    try {
      const value = await load()
      if (!active) return
      const now = draw(value)
      const drawn = now instanceof Promise ? await now : now
      if (!active || drawn === null) return
      ok = drawn
    } catch {
      if (!active) return
    }
    if (ok) painted.current = selection
    else {
      painted.current = null
      clear()
    }
    report(ok ? 'forecast' : 'missing')
  })
  return () => {
    if (!active) return
    active = false
    cancel()
  }
}
