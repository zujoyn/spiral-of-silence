import puppeteer from 'puppeteer-core'
import fs from 'fs'

const OUT = 'D:/buddytest/spiral-of-silence/.shots2'
fs.mkdirSync(OUT, { recursive: true })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const URL = process.env.URL || 'http://127.0.0.1:5178/'

const b = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--hide-scrollbars'],
})
const p = await b.newPage()
p.on('console', (m) => {
  if (m.type() === 'error') console.log('PAGE ERR:', m.text().slice(0, 200))
})
p.on('pageerror', (e) => console.log('PAGE EXC:', String(e).slice(0, 300)))

await p.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })
await p.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 })
await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto' })
await sleep(4200)

const ids = ['intro', 'climate', 'tighten', 'parts', 'film', 'voice', 'you', 'limit']

for (let i = 0; i < ids.length; i++) {
  const id = ids[i]
  await p.evaluate((id) => {
    const el = document.getElementById(id)
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + el.offsetHeight * 0.3, behavior: 'instant' })
  }, id)
  await sleep(2400)
  await p.screenshot({ path: `${OUT}/${String(i + 1).padStart(2, '0')}-${id}.png` })
  console.log('shot', id)
}

// 点一个人（回到 02）
await p.evaluate(() => {
  const el = document.getElementById('climate')
  const top = el.getBoundingClientRect().top + window.scrollY
  window.scrollTo({ top: top + el.offsetHeight * 0.3, behavior: 'instant' })
})
await sleep(2200)
const hit = await p.evaluate(async () => {
  const c = document.querySelector('canvas')
  const r = c.getBoundingClientRect()
  const shot = (fx, fy) => {
    const x = r.left + r.width * fx
    const y = r.top + r.height * fy
    c.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y, pointerId: 1 }))
    c.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: x, clientY: y, pointerId: 1 }))
  }
  const tick = () => new Promise((r) => setTimeout(r, 0))
  for (let fy = 0.3; fy <= 0.8; fy += 0.028) {
    for (let fx = 0.14; fx <= 0.8; fx += 0.028) {
      shot(fx, fy)
      await tick()
      if (document.querySelector('.inspect-card')) return { fx, fy }
    }
  }
  return null
})
console.log('picked at', JSON.stringify(hit))
await sleep(1200)
await p.screenshot({ path: `${OUT}/09-picked.png` })

// 自由观场
await p.evaluate(() => [...document.querySelectorAll('.site-header .text-btn')][0]?.click())
await sleep(2600)
await p.screenshot({ path: `${OUT}/10-explorer.png` })

// 页脚
await p.keyboard.press('Escape')
await sleep(600)
await p.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
await sleep(1600)
await p.screenshot({ path: `${OUT}/11-footer.png` })

// 手机
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
await sleep(1600)
await p.screenshot({ path: `${OUT}/12-m-intro.png` })
await p.evaluate(() => {
  const el = document.getElementById('climate')
  const top = el.getBoundingClientRect().top + window.scrollY
  window.scrollTo({ top: top + el.offsetHeight * 0.3, behavior: 'instant' })
})
await sleep(2200)
await p.screenshot({ path: `${OUT}/13-m-climate.png` })

console.log('done')
await b.close()
