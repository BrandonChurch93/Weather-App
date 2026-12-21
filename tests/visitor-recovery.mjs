// Independent release tests for navigation, location consent, and failed requests.
// Run against a production export. No live connection or real position is used.
import {strict as assert} from 'node:assert'
import {readFile, mkdir, writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {launch} from '../tools/lib/browser.mjs'

const origin = process.env.WEATHER_URL || 'http://127.0.0.1:4187/'
const capture = process.env.WEATHER_SHOTS
const dir = 'data/recorded/20261205T0639Z'
const manifest = JSON.parse(await readFile(join(dir, 'manifest.json'), 'utf8'))
const rows = Object.entries(manifest.files).map(([key, d]) => {
  const url = d.address || d.url || d.href || (/^https?:/.test(key) ? key : d)
  const path = d.path || d.file || d.name || (/^https?:/.test(key) ? d : key)
  return {url: typeof url === 'string' ? url : '', path}
})
const recorded = new Map(rows.filter(r => /^https?:/.test(r.url))
  .map(r => [new URL(r.url).pathname, r.path]))
const points = [...recorded.keys()].filter(p => p.startsWith('/points/43.5'))
const nampaPath = points.find(p => p.includes('-116.56')) || points.find(p => p.includes('-116.5'))
assert(nampaPath, 'Missing Nampa recording: ' + JSON.stringify(rows.slice(0,2)) + ', ' + points)
const getJson = async path => JSON.parse(await readFile(join(dir, recorded.get(path)), 'utf8'))
const point = await getJson(nampaPath)
const key = 'weather.location.v1'
const nav = '[data-visitor-nav] '
const tab = id => nav + '[data-control="tab:' + id + '"]'
const current = id => tab(id) + '[aria-current="page"]'
const picker = '.location-picker'
const search = page => page.getByRole('combobox', {name:/city or ZIP/i})
const locate = page => page.getByRole('button', {name:/Use my location/i})
const body = page => page.locator('body').innerText()
const waitText = (page, re) => page.waitForFunction(([source, flags]) =>
  new RegExp(source,flags).test(document.body.innerText), [re.source, re.flags])
const now = async (page, re = /37°/) => {
  await page.locator(picker).waitFor({state:'hidden'})
  await page.locator(tab('forecast')).waitFor({state:'visible'})
  await waitText(page, re)
}
const choose = async (page, value, re) => {
  await search(page).fill(value)
  await page.getByRole('option',{name:re}).first().click()
}
const store = page => page.evaluate(k => localStorage.getItem(k),key)
const settle = page => page.evaluate(() => new Promise(resolve =>
  requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
const shot = async (page, label) => {
  if (!capture) return
  await mkdir(capture,{recursive:true})
  await page.evaluate(() => document.fonts.ready)
  await settle(page)
  await page.screenshot({path:join(capture, label + '.png'),animations:'disabled'})
}
const launched = await launch()
const browser = launched.browser ?? launched
const results = []
const which = new RegExp(process.env.CASES || '.')
async function run(name, options, test) {
  if (!which.test(name)) return
  const context = await browser.newContext({
    viewport:options.viewport || {width:393, height:852}, serviceWorkers:'block',
    timezoneId:'America/New_York',locale:'en-US', reducedMotion:'no-preference'
  })
  const page = await context.newPage()
  const requests = [], fail = [], missing = new Set()
  const mode = {down:!!options.down, unavailable:options.unavailable}
  page.on('pageerror', e => fail.push(e.message))
  page.setDefaultTimeout(6500)
  try {
    await page.clock.setFixedTime(new Date(manifest.instant))
    await page.addInitScript(({initial, key, permission, error})=>{
      if (!sessionStorage.testStarted) {
        sessionStorage.testStarted = '1'
        for(const [k,v] of Object.entries(initial)) localStorage.setItem(k,v)
      }
      const query = navigator.permissions?.query.bind(navigator.permissions)
      if (query) navigator.permissions.query = q => q.name === 'geolocation' ?
        Promise.resolve({state:permission, addEventListener(){}, removeEventListener(){}}) : query(q)
      window.gpsCalls = 0
      navigator.geolocation.getCurrentPosition = (success, reject) => {
        ++window.gpsCalls
        window.finishGPS = () => success({timestamp:Date.now(),coords:{
          latitude:43.5407,longitude:-116.5635,accuracy:14
        }})
        if (error) queueMicrotask(() => reject({code:error, message:'test location failure'}))
      }
      window.locationTrace = []
      new MutationObserver(() => {
        const data = localStorage.getItem(key)
        if (window.locationTrace.at(-1) !== data) window.locationTrace.push(data)
      }).observe(document,{subtree:true,childList:true,characterData:true})
    },{initial:options.initial||{},key,permission:options.permission||'prompt',error:options.error})
    await context.route('**/*', async route => {
      const url = new URL(route.request().url())
      if (url.origin === new URL(origin).origin) return route.continue()
      const path = url.pathname
      requests.push(url.host + path)
      if (url.hostname !== 'api.weather.gov') return route.abort('failed')
      if (mode.down || (mode.unavailable && mode.unavailable.test(path))) return route.abort('failed')
      let data
      if (path.startsWith('/alerts')) data = {type:'FeatureCollection',features:[]}
      else if (path.startsWith('/points/')) {
        data = structuredClone(point)
        const [lat,lon] = decodeURIComponent(path.split('/')[2]).split(',').map(Number)
        assert(Number.isFinite(lat) && Number.isFinite(lon), 'Expected coordinates in '+path)
        // Keep the recorded BOI grid, but return the point the visitor actually chose.
        data.geometry = {type:'Point',coordinates:[lon,lat]}
        const place = data.properties.relativeLocation
        if (place) {
          place.geometry = structuredClone(data.geometry)
          place.properties.city = lon < -116.5 ? 'Nampa' : 'Meridian'
          place.properties.state = 'ID'
        }
      } else if (recorded.has(path)) data = await getJson(path)
      else {
        missing.add(path)
        return route.abort('failed')
      }
      await route.fulfill({status:200,contentType:'application/geo+json',
        headers:{'access-control-allow-origin':'*'},body:JSON.stringify(data)})
    })
    const load = async (query='') => {
      const u = new URL(origin)
      u.search = query
      await page.goto(u.toString(),{waitUntil:'domcontentloaded'})
    }
    await load(options.query)
    const notes = await test({page,requests,mode,load,context})
    assert.deepEqual(fail,[])
    assert(!requests.some(s => /\/points\/39\.7|denver-co|\/BOU\//i.test(s)), 'Unexpected Denver fetch')
    results.push({name,pass:true,requests:requests.length,notes})
    console.log('PASS',name,notes || '')
  } catch (e) {
    const state = await page.evaluate(k => ({url:location.href,stored:localStorage.getItem(k),
      history:history.length,gps:window.gpsCalls,trace:window.locationTrace,
      tabs:[...document.querySelectorAll('[data-visitor-nav] [data-control]')].map(n=>n.dataset.control),
      visible:document.body.innerText.slice(0,480)}),key).catch(()=>null)
    const info = {name,pass:false,error:e.message.split('\n').slice(0,4),state,
      requests:[...new Set(requests)].slice(0,12),missing:[...missing].slice(0,6),fail}
    console.error('FAIL',JSON.stringify(info))
    results.push(info)
    process.exitCode = 1
  } finally {
    await context.close()
  }
}

try {
  await run('first-visit-no-prefetch',{initial:{inview:'denver-co'}},async ({page,requests})=>{
    await search(page).waitFor()
    await settle(page)
    assert.equal(await page.evaluate(()=>window.gpsCalls),0)
    assert.equal(requests.filter(s=>s.includes('weather.gov')).length,0)
    assert.doesNotMatch(await body(page),/Denver/i)
    await search(page).fill('Meridian')
    const match = page.getByRole('option').first()
    await match.waitFor()
    assert.match(await match.innerText(),/Meridian.*ID/is)
    await search(page).press('ArrowDown')
    assert(await search(page).getAttribute('aria-activedescendant'))
    await search(page).press('Escape')
    assert(await search(page).isVisible())
  })
  for (const [error, reason] of [[1,/Location access is off/i],[2,/location is unavailable/i],[3,/took too long/i]]) {
    await run('permission-error-'+error,{error},async ({page,requests})=>{
      await locate(page).click()
      await waitText(page,reason)
      assert.equal(await store(page),null)
      assert(!requests.some(s=>s.includes('/points/')))
      if (error===1) await shot(page,'Weather App - Location permission declined')
      await choose(page,'83651',/Nampa/i)
      await now(page)
      assert.match(await body(page),/Nampa/i)
      assert.match(await store(page),/83651|nampa-id/)
    })
  }
  await run('late-gps-loses-to-search',{},async ({page,requests})=>{
    await locate(page).click()
    await page.waitForFunction(()=>window.gpsCalls===1)
    await choose(page,'Meridian',/Meridian.*ID/i)
    await now(page)
    const saved = await store(page)
    assert(saved && saved !== JSON.stringify('here'))
    await page.evaluate(()=>window.finishGPS())
    await settle(page)
    assert.equal(await store(page),saved)
    assert.match(await body(page),/Meridian/i)
    assert(!requests.some(s=>s.includes('/points/43.54')))
    assert(!(await page.evaluate(()=>window.locationTrace)).includes(JSON.stringify('here')))
    return saved
  })
  await run('saved-city-and-explicit-url',{},async ({page,load,requests})=>{
    await choose(page,'Meridian',/Meridian.*ID/i)
    await now(page)
    const saved = await store(page)
    await load()
    await now(page)
    assert.match(await body(page),/Meridian/i)
    assert.equal(await store(page),saved)
    const before = requests.length
    await load('place=nampa-id')
    await now(page)
    assert.match(await body(page),/Nampa/i)
    assert.equal(await page.evaluate(()=>window.gpsCalls),0)
    assert(!requests.slice(before).some(s=>s.includes('/points/43.61')))
    return {saved,url:page.url()}
  })
  await run('gps-privacy-and-revocation',{permission:'granted'},async ({page,load})=>{
    await page.waitForFunction(()=>window.gpsCalls===1)
    await page.evaluate(()=>window.finishGPS())
    await now(page)
    assert.equal(await store(page),JSON.stringify('here'))
    const serialized = await page.evaluate(()=>JSON.stringify(localStorage))
    assert.doesNotMatch(serialized,/43\.5407|116\.5635|Nampa/i)
    assert.doesNotMatch(page.url(),/43\.5407|116\.5635/i)
    await page.addInitScript(()=>{
      navigator.permissions.query = async () => ({state:'denied'})
      navigator.geolocation.getCurrentPosition = (_,fail) => fail({code:1})
    })
    await load()
    await search(page).waitFor()
    assert.doesNotMatch(await body(page),/Denver|37°/i)
  })
  await run('failed-start-and-reconnect',{down:true},async ({page,mode,requests,context})=>{
    await choose(page,'83651',/Nampa/i)
    await waitText(page,/unavailable|no connection|offline|could not|try again|couldn.t/i)
    assert(!/37°|Denver/i.test(await body(page)))
    await shot(page,'Weather App - Interrupted connection - Simulated')
    const before = requests.length
    await context.setOffline(true)
    await page.waitForFunction(()=>!navigator.onLine)
    mode.down = false
    await context.setOffline(false)
    await now(page)
    assert(requests.length>before)
    assert.match(await body(page),/Nampa/i)
    await shot(page,'Weather App - Reconnected - Simulated')
  })
  await run('missing-forecast',{unavailable:/\/forecast(?:\/hourly)?\/?$/},async ({page,requests})=>{
    await choose(page,'83651',/Nampa/i)
    await page.locator(tab('forecast')).click()
    await waitText(page,/unavailable|no connection|offline|could not|try again|couldn.t|not available/i)
    const view = await body(page)
    assert(requests.some(url=>/\/gridpoints\/[^/]+\/[^/]+\/forecast(?:\/hourly)?\/?$/.test(url)),
      'A point lookup failure must not count as a missing forecast')
    assert.doesNotMatch(view,/Saturday|46°|Denver/i)
    await shot(page,'Weather App - Missing forecast - Simulated')
  })
  await run('keyboard-history-and-burst',{viewport:{width:1200,height:800}},async ({page})=>{
    await choose(page,'83651',/Nampa/i)
    await now(page)
    const initial = page.url()
    await page.locator(tab('forecast')).focus()
    await page.keyboard.press('Enter')
    await page.locator('[data-forecast="hourly"]').waitFor()
    await page.locator(current('forecast')).waitFor()
    const forecast = page.url()
    await page.goBack()
    await now(page)
    assert.equal(page.url(),initial)
    await page.goForward()
    await page.locator(current('forecast')).waitFor()
    assert.equal(page.url(),forecast)
    await page.evaluate(ids=>{
      for (const id of ids) document.querySelector('[data-visitor-nav] [data-control="tab:'+id+'"]').click()
    },['now','forecast','now','forecast','now','forecast'])
    await settle(page)
    await page.locator(current('forecast')).waitFor()
    assert.equal(await page.locator(nav+'[aria-current="page"]').count(),1)
    await page.locator('[data-forecast="hourly"]').waitFor()
    return {initial,forecast}
  })
} finally {
  await browser.close()
  if (process.env.WEATHER_REPORT) await writeFile(process.env.WEATHER_REPORT,JSON.stringify(results,null,2))
  console.log('Recovery:',results.filter(x=>x.pass).length,'of',results.length)
}
