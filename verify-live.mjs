import puppeteer from 'puppeteer-core'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const URL = 'https://zujoyn.github.io/spiral-of-silence/'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--hide-scrollbars'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900 })

const errors = []
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message))
page.on('requestfailed', (r) => errors.push('REQFAIL: ' + r.url()))

await page.goto(URL, { waitUntil: 'networkidle0', timeout: 60000 })
await sleep(3000)

const canvasOk = await page.evaluate(() => {
  const c = document.querySelector('.canvas-shell canvas')
  if (!c) return { found: false }
  return { found: true, w: c.width, h: c.height }
})

const videoOk = await page.evaluate(async () => {
  const v = document.querySelector('.video-frame video')
  if (!v) return { found: false }
  return { found: true, src: v.currentSrc || v.src, duration: isNaN(v.duration) ? null : v.duration }
})

await page.screenshot({ path: './.shots/live-hero.png' })

await page.evaluate(() => {
  const el = document.querySelector('#model')
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 10, behavior: 'instant' })
})
await sleep(2500)
const stage = await page.$('.stage')
await stage.screenshot({ path: './.shots/live-model.png' })

await page.evaluate(() => {
  const el = document.querySelector('#film')
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 10, behavior: 'instant' })
})
await sleep(1500)
await page.screenshot({ path: './.shots/live-film.png' })

console.log(JSON.stringify({ canvasOk, videoOk, errors: errors.slice(0, 6), errorCount: errors.length }, null, 2))
await browser.close()
