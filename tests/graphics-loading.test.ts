import { readFileSync } from 'node:fs'
import { transformSync } from 'rolldown/utils'
import { describe, expect, it, vi } from 'vitest'

// Run the actual ref callback with a controlled chunk promise. No DOM, network,
// WebGL or real timers: completion order is the input to each test.
const source = readFileSync(new URL('../src/app/main.tsx', import.meta.url), 'utf8')

function block(pattern: RegExp) {
  const match = source.match(pattern)
  if (!match) throw new Error('Missing startup block: ' + pattern)
  return match[0]
}

const ref = block(/^([ \t]*)const onCanvas\b[\s\S]*?^\1\}/m)
  .replace(/import\(['"]\.\/graphics\/runtime['"]\)/, 'load()')
const readiness = block(/^([ \t]*)let \w*[Rr]eady\b[^\n]*\n[\s\S]*?^\1window\.drawn = \{ ready \}[^\n]*/m)
const fixture = transformSync('graphics-loading.ts', readiness + '\n' + ref, { lang: 'ts' }).code

// Exercise the production startup paths together. Only I/O, creation of the
// renderer and the actual paint are stubs. In particular the reference token,
// release order, restore generation and recorder promise are the app's own.
function startup(visitor = true, savedPlace: object | null = null) {
  const library = deferred<object>()
  const legacy = deferred<object | null>()
  const fonts = deferred()
  const data = deferred()
  const warm = deferred()
  const step = deferred()
  const events: string[] = []
  const io = {
    load: vi.fn(() => library.promise),
    lookup: vi.fn(() => legacy.promise),
    error: vi.fn(),
    render: vi.fn(() => events.push('render')),
    restoreLocation: vi.fn((_place: object) => events.push('restore')),
    writeWarm: vi.fn(() => events.push('write')),
    warmUp: vi.fn(() => { events.push('warm'); return warm.promise }),
    typeFontReady: vi.fn(() => fonts.promise),
    source: { load: vi.fn(() => data.promise) },
    cleanup: vi.fn(() => events.push('cleanup')),
    dispose: vi.fn(() => events.push('runtime')),
    release: vi.fn(() => events.push('owner')),
  }
  const release = block(/function releaseVisitorGraphics\(\)[\s\S]*?function visitorFallback\(\)[\s\S]*?\n  \}/)
  const start = block(/(?:async function|const) loadStartupLocation\b[\s\S]*?if \(visitor\) void loadStartupLocation\(\);?/)
  const warmBlock = block(/(?:async function|function|const) warmFirst\b[\s\S]*?(?=\blet steppedMet\b)/)
  const inputs = block(/Promise\.all\(\[typeFontReady\(\), visitor \? Promise\.resolve\(\) : source\.load\(address\)\]\)[\s\S]*?\.then\(resolveReady,[\s\S]*?resolveReady\(\)\)\);?/)
  const code = transformSync('graphics-startup.ts', [readiness, release, ref, start, warmBlock, inputs].join('\n'), { lang: 'ts' }).code
  const run = new Function('visitor', 'io', 'savedPlace', 'stepped', `
    const window = {}, console = { error: io.error };
    const { load, lookup: lookupPlace, render, restoreLocation, writeWarm, warmUp, typeFontReady, source } = io;
    const address = { mode: visitor ? 'live' : 'capture' };
    let runtime = null, graphics = undefined, canvasMount = undefined, cleanupRuntime = undefined;
    let canvasGlass = true, noPicture = 'pending', panelScroll = {}, visitorFrameReady = false;
    let restoringLocation = true, currentPlace = null, disposed = false, choosing = true;
    let locationGeneration = 0;
    const legacyId = 'old-choice';
    function initializeCanvas() {
      runtime = { dispose: io.dispose };
      graphics = { dispose: io.release };
      cleanupRuntime = io.cleanup;
      window.drawn.frame = () => {};
      visitorFrameReady = true;
    }
    ${code}
    return {
      onCanvas, visitorFallback, ready: window.drawn.ready,
      supersede() { locationGeneration++ },
      leave() { disposed = true },
      select(place) { currentPlace = place },
      closePicker() { choosing = false },
      state() { return { canvasGlass, noPicture, graphics, runtime, cleanupRuntime, canvasMount,
        panelScroll, visitorFrameReady, restoringLocation, drawn: window.drawn } }
    };
  `)
  return { ...run(visitor, io, savedPlace, step.promise), io, events, library, legacy, data, fonts, warm, step }
}

describe('forecast and capture startup', () => {
  it('restores a saved place before the renderer, without a legacy lookup or a capture fetch', () => {
    const place = { id: 'meridian' }
    const app = startup(true, place)
    expect(app.events).toEqual(['render', 'restore'])
    expect(app.io.lookup).not.toHaveBeenCalled()
    expect(app.io.restoreLocation).toHaveBeenCalledWith(place)
    expect(app.io.source.load).not.toHaveBeenCalled()
    expect(app.io.load).not.toHaveBeenCalled()
  })

  it('keeps the forecast usable when the graphics download fails before a lookup finishes', async () => {
    const app = startup()
    const place = { id: 'boise' }
    app.onCanvas({})
    expect(app.io.lookup).toHaveBeenCalledWith('old-choice')
    app.library.reject(new TypeError('offline'))
    await flush()
    await flush()
    expect(app.state()).toMatchObject({ canvasGlass: false, noPicture: null, canvasMount: undefined, visitorFrameReady: false })
    expect(app.events).toEqual(['render', 'render'])
    app.legacy.resolve(place)
    await flush()
    await flush()
    expect(app.io.restoreLocation).toHaveBeenCalledWith(place)
    expect(app.state().restoringLocation).toBe(false)
  })

  it('reopens the picker if the saved id cannot be loaded', async () => {
    const app = startup()
    app.legacy.reject(new Error('place unavailable'))
    await flush()
    await flush()
    expect(app.io.restoreLocation).not.toHaveBeenCalled()
    expect(app.events).toEqual(['render', 'render'])
    expect(app.state().restoringLocation).toBe(false)
  })

  it.each(['supersede', 'leave', 'select', 'closePicker'] as const)('ignores late lookup after %s', async (action) => {
    const app = startup()
    app[action]({ id: 'new-choice' })
    app.legacy.resolve({ id: 'old-choice' })
    await flush()
    await flush()
    expect(app.io.restoreLocation).not.toHaveBeenCalled()
    expect(app.events).toEqual(['render'])
  })

  it('releases an attached scene exactly once and clears the old frame API before fallback', async () => {
    const app = startup()
    app.onCanvas({})
    app.library.resolve({})
    await flush()
    expect(app.state().visitorFrameReady).toBe(true)
    app.visitorFallback()
    expect(app.events).toEqual(['render', 'cleanup', 'runtime', 'owner', 'render'])
    expect(app.state()).toMatchObject({ runtime: null, graphics: undefined, canvasMount: undefined, cleanupRuntime: undefined,
      panelScroll: null, visitorFrameReady: false, canvasGlass: false, noPicture: null })
    expect(app.state().drawn).toEqual({ ready: app.ready })
    app.onCanvas(null)
    expect(app.io.dispose).toHaveBeenCalledTimes(1)
    expect(app.io.release).toHaveBeenCalledTimes(1)
  })

  it('still releases the scene and its owner if listener cleanup throws', async () => {
    const app = startup()
    app.onCanvas({})
    app.library.resolve({})
    await flush()
    app.io.cleanup.mockImplementationOnce(() => { throw new Error('cleanup failed') })
    expect(() => app.visitorFallback()).toThrow('cleanup failed')
    expect(app.io.dispose).toHaveBeenCalledTimes(1)
    expect(app.io.release).toHaveBeenCalledTimes(1)
    expect(app.state().drawn).toEqual({ ready: app.ready })
    expect(app.state().visitorFrameReady).toBe(false)
  })

  it('waits for fonts, capture data and warm-up, not for a visitor location or a painted frame', async () => {
    const app = startup(false)
    const done = vi.fn()
    void app.ready.then(done)
    expect(app.io.lookup).not.toHaveBeenCalled()
    expect(app.io.source.load).toHaveBeenCalledWith({ mode: 'capture' })
    app.data.resolve()
    await flush()
    expect(app.io.writeWarm).not.toHaveBeenCalled()
    app.fonts.resolve()
    await flush()
    await flush()
    expect(app.events).toEqual(['render', 'write', 'warm'])
    expect(done).not.toHaveBeenCalled()
    app.warm.resolve()
    await app.ready
    expect(done).toHaveBeenCalledTimes(1)
    expect(app.state().visitorFrameReady).toBe(false)
  })

  it.each(['fonts', 'data', 'warm'] as const)('rejects capture readiness on %s failure', async (stage) => {
    const app = startup(false)
    const error = new Error(stage)
    if (stage !== 'fonts') app.fonts.resolve()
    if (stage !== 'data') app.data.resolve()
    if (stage === 'warm') { await flush(); await flush() }
    app[stage].reject(error)
    await expect(app.ready).rejects.toBe(error)
    expect(app.io.warmUp).toHaveBeenCalledTimes(stage === 'warm' ? 1 : 0)
  })
})

function deferred<T = void>() {
  let resolve!: (value: T) => void
  let reject!: (error: Error) => void
  const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no })
  return { promise, resolve, reject }
}

const flush = () => new Promise<void>(resolve => queueMicrotask(resolve))

function attach(visitor: boolean) {
  const chunks: ReturnType<typeof deferred<object>>[] = []
  const load = vi.fn(() => {
    const chunk = deferred<object>()
    chunks.push(chunk)
    return chunk.promise
  })
  const initializeCanvas = vi.fn()
  const visitorFallback = vi.fn()
  const preloader = { end: vi.fn() }
  const coverLeft = vi.fn()
  const app = new Function('visitor', 'load', 'initializeCanvas', 'visitorFallback', 'preloader', 'coverLeft', [
    '"use strict";',
    'const window = {};',
    'let runtime, disposed = false, canvasMount;',
    'const releaseVisitorGraphics = () => { canvasMount = null; runtime = undefined };',
    fixture,
    'return { onCanvas, ready: window.drawn.ready, dispose() { disposed = true } };',
  ].join('\n'))(visitor, load, initializeCanvas, visitorFallback, preloader, coverLeft) as {
    onCanvas: (canvas: object | null) => void
    ready: Promise<void>
    dispose: () => void
  }
  const ready = vi.fn()
  void app.ready.then(() => ready('resolved'), error => ready('rejected', error))
  return { ...app, chunks, load, initializeCanvas, visitorFallback, preloader, coverLeft, settled: ready }
}

describe('deferred graphics attachment', () => {
  it('returns to the forecast immediately; loading the chunk alone never signals a finished frame', async () => {
    const page = attach(true)
    const canvas = {}
    expect(page.onCanvas(canvas)).toBeUndefined()
    await flush()
    expect(page.load).toHaveBeenCalledOnce()
    expect(page.initializeCanvas).not.toHaveBeenCalled()
    expect(page.settled).not.toHaveBeenCalled()
    const module = {}
    expect(page.preloader.end).not.toHaveBeenCalled();
    expect(page.coverLeft).not.toHaveBeenCalled();
    expect(page.visitorFallback).not.toHaveBeenCalled();
    page.chunks[0].resolve(module)
    await flush()
    expect(page.preloader.end).not.toHaveBeenCalled();
    expect(page.coverLeft).not.toHaveBeenCalled();
    expect(page.visitorFallback).not.toHaveBeenCalled();
    expect(page.initializeCanvas).toHaveBeenCalledOnce()
    expect(page.initializeCanvas.mock.calls[0]).toContain(canvas)
    expect(page.initializeCanvas.mock.calls[0]).toContain(module)
    expect(page.settled).not.toHaveBeenCalled()
  })

  it.each([true, false])('ignores stale results on a same-node remount (visitor %s)', async visitor => {
    const page = attach(visitor)
    const canvas = {}
    page.onCanvas(canvas)
    page.onCanvas(null)
    page.onCanvas(canvas)
    page.chunks[0].resolve({})
    await flush()
    expect(page.initializeCanvas).not.toHaveBeenCalled()
    const current = {}
    page.chunks[1].resolve(current)
    await flush()
    expect(page.initializeCanvas).toHaveBeenCalledOnce()
    expect(page.initializeCanvas.mock.calls[0]).toContain(current)
    expect(page.visitorFallback).not.toHaveBeenCalled()
    expect(page.preloader.end).not.toHaveBeenCalled()
    expect(page.coverLeft).not.toHaveBeenCalled()
  })

  it.each([true, false])('ignores a superseded failure even after replacement wins (visitor %s)', async visitor => {
    const page = attach(visitor)
    const current = {}
    page.onCanvas({})
    page.onCanvas(current)
    page.chunks[1].resolve({})
    await flush()
    page.chunks[0].reject(new Error('obsolete fetch'))
    await flush()
    expect(page.initializeCanvas).toHaveBeenCalledOnce()
    expect(page.initializeCanvas.mock.calls[0]).toContain(current)
    expect(page.visitorFallback).not.toHaveBeenCalled()
    expect(page.preloader.end).not.toHaveBeenCalled()
    expect(page.coverLeft).not.toHaveBeenCalled()
    expect(page.settled).not.toHaveBeenCalled()
  })

  for (const action of ['detach', 'dispose'] as const) {
    it.each([true, false])('ignores late success and failure after ' + action + ' (visitor %s)', async visitor => {
      for (const success of [false, true]) {
        const page = attach(visitor)
        page.onCanvas({})
        if (action === 'detach') page.onCanvas(null)
        else page.dispose()
        if (success) page.chunks[0].resolve({})
        else page.chunks[0].reject(new Error('late failure'))
        await flush()
        page.onCanvas(null)
        expect(page.load).toHaveBeenCalledOnce()
        expect(page.initializeCanvas).not.toHaveBeenCalled()
        expect(page.visitorFallback).not.toHaveBeenCalled()
        expect(page.preloader.end).not.toHaveBeenCalled()
        expect(page.coverLeft).not.toHaveBeenCalled()
        expect(page.settled).not.toHaveBeenCalled()
      }
    })
  }

  it('keeps the visitor on the forecast fallback if the scene chunk is unavailable offline', async () => {
    const page = attach(true)
    page.onCanvas({})
    page.chunks[0].reject(new TypeError('Failed to fetch dynamically imported module'))
    await flush()
    expect(page.initializeCanvas).not.toHaveBeenCalled()
    expect(page.visitorFallback).toHaveBeenCalledOnce()
    expect(page.preloader.end).not.toHaveBeenCalled()
    expect(page.coverLeft).not.toHaveBeenCalled()
    expect(page.settled).not.toHaveBeenCalled()
  })

  it('rejects capture readiness with the original error rather than recording the fallback', async () => {
    const report = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      const page = attach(false)
      page.onCanvas({})
      const offline = new TypeError('offline')
      page.chunks[0].reject(offline)
      await expect(page.ready).rejects.toBe(offline)
      expect(page.initializeCanvas).not.toHaveBeenCalled()
      expect(page.visitorFallback).not.toHaveBeenCalled()
    expect(page.preloader.end).toHaveBeenCalledTimes(1);
    expect(page.preloader.end).toHaveBeenCalledWith(0);
    expect(page.coverLeft).toHaveBeenCalledTimes(1);
    expect(page.preloader.end.mock.invocationCallOrder[0]).toBeLessThan(page.coverLeft.mock.invocationCallOrder[0]!);
    expect(page.coverLeft.mock.invocationCallOrder[0]).toBeLessThan(page.settled.mock.invocationCallOrder[0]!);
      expect(report).toHaveBeenCalledTimes(1)
      expect(report).toHaveBeenCalledWith('Could not load the weather graphics runtime', offline)
      expect(report.mock.calls[0][1]).toBe(offline)
    } finally {
      report.mockRestore()
    }
  })
})
