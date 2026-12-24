import assert from 'node:assert/strict'
import { test } from 'node:test'
import { runnerImport } from 'vite'

// runnerImport has no CSS-module cache. The keyboard handler needs no styles.
const styles = '\0places-test-styles'
const skipStyles = {
  name: 'places-test-styles',
  enforce: 'pre',
  resolveId(id) { if (id.endsWith('.module.css')) return styles },
  load(id) { if (id === styles) return 'export default {}' },
}
const { module: { editKey } } = await runnerImport('./src/ui/screens/places.tsx', { plugins: [skipStyles] })
const ids = ['here', 'albany', 'salem']
const held = 1

test('Delete removes the focused saved place once per key press', () => {
  assert.deepEqual(editKey('Delete', false, 'albany', ids, held), { act: 'remove' })
  const remaining = ids.filter(id => id !== 'albany')
  assert.equal(editKey('Delete', false, 'salem', remaining, held, true), 'none')
  assert.deepEqual(editKey('Delete', false, 'salem', remaining, held, false), { act: 'remove' })
})

test('Delete cannot remove a protected place or a stale selection', () => {
  assert.equal(editKey('Delete', false, 'here', ids, held), null)
  assert.equal(editKey('Delete', false, 'missing', ids, held), null)
})

test('repeated Alt+Arrow moves a saved place but respects the protected prefix and list end', () => {
  assert.deepEqual(editKey('ArrowRight', true, 'albany', ids, held, true), { act: 'move', index: 2 })
  assert.equal(editKey('ArrowLeft', true, 'albany', ids, held, true), 'none')
  assert.equal(editKey('ArrowRight', true, 'salem', ids, held, true), 'none')
})
