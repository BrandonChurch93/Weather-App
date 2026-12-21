import assert from 'node:assert/strict'

// DOM visibility does not catch a pointer-transparent, opaque layer over the text.
// Compare the browser's composited image with an otherwise identical frame where
// only the subject is hidden. Never use the hidden frame in a visitor recording.
async function compare(page, target, sky = false) {
  const rect = await target.boundingBox()
  assert.ok(rect && rect.width > 0 && rect.height > 0, 'Paint subject needs a layout box')
  const size = page.viewportSize()
  const x = Math.max(0, Math.floor(rect.x))
  const y = Math.max(0, Math.floor(rect.y))
  const width = Math.min(size.width, Math.ceil(rect.x + rect.width)) - x
  const height = Math.min(size.height, Math.ceil(rect.y + rect.height)) - y
  assert.ok(width > 0 && height > 0, 'Paint subject is outside the viewport')
  const options = { scale: 'css', caret: 'hide', clip: { x, y, width, height } }
  const original = await page.screenshot(options)
  await target.evaluate(el => el.setAttribute('data-paint-probe', ''))
  let hidden
  try {
    hidden = await page.screenshot({ ...options,
      style: '[data-paint-probe], [data-paint-probe] * { visibility: hidden !important }' })
  } finally {
    await target.evaluate(el => el.removeAttribute('data-paint-probe'))
  }
  return page.evaluate(async ({ images, sky }) => {
    const decode = async encoded => {
      const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0))
      const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(image, 0, 0)
      image.close()
      return ctx.getImageData(0, 0, canvas.width, canvas.height)
    }
    const [a, b] = await Promise.all(images.map(decode))
    if (a.width !== b.width || a.height !== b.height) throw Error('Layout changed during paint check')
    let painted = 0, tested = 0, left = 0, right = 0
    const bins = new Uint32Array(256)
    for (let y = 0; y < a.height; y++) {
      for (let x = 0; x < a.width; x++) {
        // Keep foreground cards and controls from passing a blank-sky test.
        if (sky && x >= a.width * .035 && x < a.width * .965) continue
        const i = 4 * (a.width * y + x)
        const r = a.data[i], g = a.data[i + 1], blue = a.data[i + 2]
        const delta = Math.max(Math.abs(r - b.data[i]), Math.abs(g - b.data[i + 1]),
          Math.abs(blue - b.data[i + 2]))
        const bright = Math.max(r, g, blue)
        const dark = Math.min(r, g, blue)
        tested++
        bins[bright]++
        if (sky ? bright >= 28 && bright - dark >= 12 && delta >= 10 :
          dark >= 155 && r + g + blue - b.data[i] - b.data[i + 1] - b.data[i + 2] >= 200) {
          painted++
          if (x < a.width / 2) left++
          else right++
        }
      }
    }
    const quantile = q => {
      let count = 0
      return bins.findIndex(n => (count += n) >= q * tested)
    }
    return { width: a.width, height: a.height, painted, tested, left, right,
      range: quantile(.9) - quantile(.1), fraction: Number((painted / tested).toFixed(4)) }
  }, { images: [original, hidden].map(b => b.toString('base64')), sky })
}

export async function assertReadingPainted(page, target, name) {
  const m = await compare(page, target)
  assert.ok(m.painted >= 16 && m.fraction >= .009, name + ' has no readable ink: ' + JSON.stringify(m))
  return m
}

export async function assertForecastPainted(page, period) {
  const sky = page.locator('[data-light-route="forecast"]')
  await sky.waitFor({ state: 'visible' })
  const m = await compare(page, sky, true)
  const { width, height } = page.viewportSize()
  assert.ok(m.width >= width * .95 && m.height >= height * .95 &&
    m.left >= m.tested * .25 && m.right >= m.tested * .25 && m.range >= 8,
    period + ' sky is missing, flat or covered: ' + JSON.stringify(m))
  const reading = page.locator('[data-forecast="' + period + '"] strong').first()
  return { sky: m, reading: await assertReadingPainted(page, reading, period + ' temperature') }
}

export async function assertCurrentPainted(page) {
  await page.evaluate(() => document.fonts.ready.then(() => true))
  // Locate the large reading, not a second copy in an hourly or weekly row.
  const temperature = await page.evaluateHandle(() => {
    const nodes = Array.from(document.querySelectorAll('body *')).filter(el => {
      const box = el.getBoundingClientRect()
      return box.width && box.height && !el.closest('svg, [aria-hidden="true"] svg') &&
        /^[−+-]?\d{1,3}\s*°(?:[FC])?$/.test(el.textContent.trim()) &&
        parseFloat(getComputedStyle(el).fontSize) >= 40
    })
    return nodes.sort((a, b) => parseFloat(getComputedStyle(b).fontSize) -
      parseFloat(getComputedStyle(a).fontSize) || a.childElementCount - b.childElementCount)[0]
  })
  assert.ok(temperature.asElement(), 'No large current temperature in the weather view')
  try {
    return await assertReadingPainted(page, temperature.asElement(), 'Current temperature')
  } finally {
    await temperature.dispose()
  }
}
