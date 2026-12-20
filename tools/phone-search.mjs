// Run against the built visitor app, not the film player or a mocked search index.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { formatFor, waitReady, withApp } from './lib/browser.mjs'
import { ROOT, readJson } from './lib/facts.mjs'

const viewport = formatFor(await readJson('config/showcase.json'), 'iphone').viewport
const out = resolve(process.env.PHONE_SEARCH_OUT || join(ROOT, 'out/work/phone-search'))
await mkdir(out, { recursive: true })

await withApp(async ({ browser, origin }) => {
  const context = await browser.newContext({
    viewport, isMobile: true, hasTouch: true, deviceScaleFactor: 1, reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  const errors = []
  const local = url => new URL(url).origin === new URL(origin).origin
  const field = page.locator('input[type="search"]:not([data-early-keys])')
  const rows = page.locator('[data-part][data-group="rows"]:not([data-under] *):has(button)')
  const said = page.locator('[data-said-row]')
  const screenshot = name => page.screenshot({ path: join(out, name + '.png') })
  const clean = () => assert.deepEqual(errors, [], 'browser errors or failed local requests')
  page.setDefaultTimeout(60_000)
  page.on('pageerror', err => errors.push(err.stack || err.message))
  page.on('console', msg => {
    if (msg.type() === 'error' && (!msg.location().url || local(msg.location().url))) errors.push(msg.text())
  })
  page.on('requestfailed', req => {
    if (local(req.url())) errors.push([req.url(), req.failure()?.errorText])
  })
  page.on('response', res => {
    if (local(res.url()) && res.status() >= 400) errors.push([res.url(), res.status()])
  })
  await context.route('**/*', route => local(route.request().url()) ? route.continue() : route.abort())
  await context.addInitScript(() => localStorage.setItem('visited', '1'))

  async function openSearch(expectLocation = false) {
    await page.locator('[data-part="search-field"]:not([data-under] *) button').tap()
    await field.waitFor({ state: 'visible' })
    await field.tap()
    assert.equal(await field.inputValue(), '')
    const location = rows.filter({ hasText: /use my location/i })
    if (expectLocation) await location.first().waitFor()
    else assert.equal(await location.count(), 0)
  }
  async function type(query) {
    await field.press('ControlOrMeta+a')
    await page.keyboard.type(query)
    assert.equal(await field.inputValue(), query)
  }
  async function results() {
    const boxes = await rows.evaluateAll(elements => elements.map(el => {
      const button = el.querySelector('button')
      const { x, y, width, height } = button.getBoundingClientRect()
      const hit = document.elementFromPoint(x + width / 2, y + height / 2)
      return { name: button.getAttribute('aria-label') || el.innerText, x, y, width, height,
        hittable: !!hit && button.contains(hit) && !button.disabled }
    }))
    assert.ok(boxes.length > 0 && boxes.length <= 6, JSON.stringify(boxes))
    for (const [i, box] of boxes.entries()) {
      const { x, y, width, height, hittable } = box
      assert.ok(hittable && width >= 44 && height >= 44 && x >= 0 && y >= 0 &&
        x + width <= viewport.width + 0.5 && y + height <= viewport.height + 0.5, JSON.stringify(box))
      if (i) assert.ok(y >= boxes[i - 1].y + boxes[i - 1].height - 0.5, 'overlapping touch targets')
    }
    return boxes
  }
  async function move(key, expected) {
    await field.press(key)
    await page.waitForFunction(name => document.querySelector('[data-said-row]')?.textContent?.includes(name), expected)
    const [focus, start, end, length] = await field.evaluate(el =>
      [document.activeElement === el, el.selectionStart, el.selectionEnd, el.value.length])
    assert.deepEqual([focus, start, end], [true, length, length], 'arrows moved focus or the insertion point')
  }
  async function arrived(city) {
    await field.waitFor({ state: 'hidden' })
    const url = new URL(page.url())
    assert.equal(url.searchParams.get('place'), `${city.toLowerCase()}-id`)
    assert.equal(url.hash || url.pathname, url.hash ? '#/' : '/')
    console.log('Selected:', city, url.href)
    await page.waitForFunction(name => {
      const frame = document.querySelector('[data-interface]')
      if (frame?.dataset.route !== 'now') return false
      const text = frame.innerText.toLowerCase().replace(/\s+/g, ' ')
      if (!text.includes(name.toLowerCase())) return false
      const has83 = /\b83\s*°/.test(text)
      const sunny = /\bsunny\b/.test(text)
      const missing = text.includes('no weather for this place right now')
        || text.includes('trying again') || text.includes('forecast unavailable')
      if (name === 'Nampa') return has83 && sunny && !missing
      return name === 'Boise' && missing && !has83 && !sunny
    }, city)
    clean()
    console.log('Now:', city, new URL(page.url()).hash)
  }

  try {
    await page.goto(origin + '/?level=low&data=showcase#/now')
    await waitReady(page, { seconds: 120, errors })
    await openSearch()
    await type('Portland')
    await rows.nth(1).waitFor()
    const list = await results()
    const names = list.map(row => row.name.split('\n')[0].trim())
    assert.match(names[0], /Portland/i)
    await move('ArrowDown', names[0])
    await move('ArrowUp', names[0])
    for (const name of names.slice(1)) await move('ArrowDown', name)
    await move('ArrowDown', names.at(-1))
    await screenshot('arrow-limit')
    await type('zzzxqzx')
    await rows.first().waitFor({ state: 'detached' })
    assert.equal((await said.allTextContents()).join('').trim(), '')
    await field.press('Enter')
    assert.equal(await field.inputValue(), 'zzzxqzx', 'empty results should not navigate')
    await screenshot('no-match')
    await type('Nampa')
    await rows.first().waitFor()
    assert.match((await results())[0].name, /Nampa/i)
    await move('ArrowDown', 'Nampa')
    await screenshot('keyboard-search')
    await field.press('Enter')
    await arrived('Nampa')
    await screenshot('keyboard-now')
    await openSearch()
    await type('Boise')
    // Recents remain visible while the new search settles. Wait for the first
    // result itself, not just for a row left over from the Nampa visit.
    await rows.first().getByRole('button', { name: /Boise,?\s+Idaho/i }).waitFor()
    const [first] = await results()
    assert.match(first.name, /Boise/i)
    await screenshot('touch-search')
    await page.touchscreen.tap(first.x + first.width / 2, first.y + first.height / 2)
    await arrived('Boise')
    await screenshot('touch-now')
    clean()
    console.log('Phone search passed:', { viewport, names, out })
  } catch (error) {
    console.error({ errors, url: page.url(), state: await page.locator('[data-interface]').first().evaluate(el =>
      [el.dataset, el.innerText.slice(0, 500)]).catch(() => null) })
    await screenshot('failure').catch(() => {})
    throw error
  } finally {
    await context.close()
  }
})
