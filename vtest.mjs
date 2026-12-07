import puppeteer from 'puppeteer-core'
const sleep = (ms) => new Promise(r => setTimeout(r, ms))
const URL = process.env.URL || 'http://127.0.0.1:8911/'
const b = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--autoplay-policy=no-user-gesture-required'],
})
const p = await b.newPage()
await p.setViewport({ width: 1440, height: 900 })
await p.goto(URL, { waitUntil: 'domcontentloaded' })
await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto' })
await sleep(3500)

// 滚到短片那一幕（第 5 个 .story）
const pos = await p.evaluate(() => {
  const stories = [...document.querySelectorAll('.story')]
  const s = stories[4]
  const y = window.scrollY + s.getBoundingClientRect().top + s.offsetHeight * 0.5
  window.scrollTo({ top: y, behavior: 'instant' })
  return { top: y, count: stories.length }
})
await sleep(2500)

const state = await p.evaluate(async () => {
  const v = document.querySelector('.film-frame video')
  if (!v) return { ok: false, why: 'no video element' }
  const r = v.getBoundingClientRect()
  const cx = r.left + r.width / 2
  const cy = r.top + r.height / 2
  const top = document.elementFromPoint(cx, cy)
  if (v.readyState < 1) await new Promise(res => {
    v.addEventListener('loadedmetadata', res, { once: true })
    setTimeout(res, 6000)
  })
  return {
    ok: true,
    rect: { w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top) },
    topEl: top ? top.tagName + '.' + (top.className || '') : null,
    hitIsVideo: top === v,
    readyState: v.readyState,
    duration: Number.isFinite(v.duration) ? +v.duration.toFixed(2) : null,
    paused: v.paused,
  }
})
console.log('STATE', JSON.stringify(state))

// 真的用鼠标点一下画面中央
const box = await p.evaluate(() => {
  const r = document.querySelector('.film-frame video').getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
})
await p.mouse.click(box.x, box.y)
await sleep(1500)
const after = await p.evaluate(() => {
  const v = document.querySelector('.film-frame video')
  return { paused: v.paused, t: +v.currentTime.toFixed(2) }
})
console.log('AFTER_CLICK', JSON.stringify(after))
await p.screenshot({ path: '.shots2/14-film-click.png' })
await b.close()
