import { describe, expect, it, vi } from 'vitest'
import { placeSelection } from '../src/app/location/selection'

type Place = { id: string }

function pending() {
  let resolve!: (value: Place | null) => void
  let reject!: (error: Error) => void
  const result = new Promise<Place | null>((yes, no) => { resolve = yes; reject = no })
  return { result, resolve, reject }
}

function fixture() {
  const first = pending()
  const lookup = vi.fn(async (id: string): Promise<Place | null> => ({ id }))
    .mockReturnValueOnce(first.result)
  const select = vi.fn()
  const retry = vi.fn()
  const requestDevice = vi.fn()
  const state = { url: '#/places', epoch: 0, generation: 0, disposed: false }
  const choose = placeSelection<Place>({
    lookup, select, retry, requestDevice,
    isCurrent: () => {
      const { url, epoch, generation } = state
      return () => !state.disposed && state.url === url &&
        state.epoch === epoch && state.generation === generation
    },
  })
  return { first, lookup, select, retry, requestDevice, state, choose }
}

describe('visitor place selection', () => {
  it('waits for the lookup and selects just the resolved place', async () => {
    const { first, choose, select, retry } = fixture()
    const done = choose('seattle-wa')
    expect(select).not.toHaveBeenCalled()
    expect(retry).not.toHaveBeenCalled()
    first.resolve({ id: 'seattle-wa' })
    await done
    expect(select.mock.calls).toEqual([[{ id: 'seattle-wa' }]])
    expect(retry).not.toHaveBeenCalled()
  })

  it.each(['missing', 'rejected'])('offers another choice for a %s lookup', async reason => {
    const { first, choose, select, retry } = fixture()
    const done = choose('missing')
    if (reason === 'missing') first.resolve(null)
    else first.reject(new Error('offline'))
    await done
    expect(retry).toHaveBeenCalledTimes(1)
    expect(select).not.toHaveBeenCalled()
  })

  it.each(['success', 'failure'])('ignores a superseded %s', async outcome => {
    const { first, choose, select, retry } = fixture()
    const older = choose('seattle-wa')
    await choose('meridian-id')
    if (outcome === 'success') first.resolve({ id: 'seattle-wa' })
    else first.reject(new Error('offline'))
    await older
    expect(select.mock.calls).toEqual([[{ id: 'meridian-id' }]])
    expect(retry).not.toHaveBeenCalled()
  })

  it.each([
    ['navigation', { url: '#/map' }],
    ['picker cancellation', { epoch: 1 }],
    ['a new location generation', { generation: 1 }],
    ['disposal', { disposed: true }],
  ] as const)('discards a result after %s', async (_reason, change) => {
    const { first, choose, state, select, retry } = fixture()
    const done = choose('seattle-wa')
    Object.assign(state, change)
    first.resolve({ id: 'seattle-wa' })
    await done
    expect(select).not.toHaveBeenCalled()
    expect(retry).not.toHaveBeenCalled()
  })

  it('does not reopen a dismissed picker when its lookup fails', async () => {
    const { first, choose, state, retry, select } = fixture()
    const done = choose('seattle-wa')
    state.epoch++
    first.reject(new Error('offline'))
    await done
    expect(retry).not.toHaveBeenCalled()
    expect(select).not.toHaveBeenCalled()
  })

  it('requests the device in the same gesture and invalidates a pending city', async () => {
    const { first, choose, requestDevice, lookup, select, retry } = fixture()
    const older = choose('seattle-wa')
    const here = choose('here')
    expect(requestDevice).toHaveBeenCalledTimes(1)
    expect(lookup.mock.calls).toEqual([['seattle-wa']])
    first.resolve({ id: 'seattle-wa' })
    await Promise.all([older, here])
    expect(select).not.toHaveBeenCalled()
    expect(retry).not.toHaveBeenCalled()
  })
})
