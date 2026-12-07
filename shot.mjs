import puppeteer from 'puppeteer-core'
import fs from 'node:fs'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const URL = 'http://127.0.0.1:5178/'
const OUT = './.shots'
fs.mkdirSync(OUT, { recursive: true })

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: [
    '--enable-unsafe-swiftshader',
    '--use-angle=swiftshader',
    '--hide-scrollbars',
    '--disable-gpu-sandbox',
    '--font-render-hinting=none',
  ],
})

const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })

const errors = []
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message))

await page.goto(URL, { waitUntil: 'networkidle0', timeout: 60000 })
await sleep(2600)

const go = async (sel, top = 0) => {
  await page.evaluate(
    (s, t) => {
      const el = document.querySelector(s)
      if (!el) return
      const y = el.getBoundingClientRect().top + window.scrollY + t
      window.scrollTo({ top: y, behavior: 'instant' })
    },
    sel,
    top
  )
  await sleep(1500)
}

// 01 hero
await page.screenshot({ path: `${OUT}/01-hero.png` })

// 02 模型区（整块元素截图，避免视口裁切）
await go('#model', -10)
await sleep(2200)
const stageEl = await page.$('.stage')
await stageEl.screenshot({ path: `${OUT}/02-model.png` })

// 03 点选一个人 —— 在画布上试几个位置，直到说明卡出现
const box = await page.evaluate(() => {
  const el = document.querySelector('.canvas-shell')
  const r = el.getBoundingClientRect()
  return { x: r.left, y: r.top, w: r.width, h: r.height }
})

let picked = false
const cx = box.x + box.w / 2
const cy = box.y + box.h / 2
const probes = [
  [cx, cy + 120],
  [cx - 150, cy + 90],
  [cx + 150, cy + 90],
  [cx - 190, cy + 30],
  [cx + 190, cy + 30],
  [cx - 90, cy + 170],
  [cx + 90, cy + 170],
  [cx, cy + 190],
]
for (const [px, py] of probes) {
  await page.mouse.click(px, py)
  await sleep(420)
  const ok = await page.evaluate(() => {
    const el = document.querySelector('.inspect-card .kv')
    return !!el
  })
  if (ok) {
    picked = true
    break
  }
}
await sleep(500)
await page.evaluate(() => window.getSelection()?.removeAllRanges())
await stageEl.screenshot({ path: `${OUT}/03-picked.png` })

// 04 把气候推到一边倒
await page.evaluate(() => {
  const inp = document.querySelector('#climate')
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
  setter.call(inp, '87')
  inp.dispatchEvent(new Event('input', { bubbles: true }))
  inp.dispatchEvent(new Event('change', { bubbles: true }))
})
await sleep(1800)
await stageEl.screenshot({ path: `${OUT}/04-lopsided.png` })

const readState = await page.evaluate(() => {
  const big = document.querySelector('.readout .big')?.textContent
  const speak = document.querySelector('.readout span')?.textContent
  const bars = [...document.querySelectorAll('.bar-row .val')].map((e) => e.textContent)
  return { big, speak, bars }
})

// 05 拆解
await go('#parts', -30)
await page.screenshot({ path: `${OUT}/05-parts.png` })

// 06 视频带
await go('#film', -10)
await page.screenshot({ path: `${OUT}/06-film.png` })

// 07 曲线
await go('#curve', -30)
await page.screenshot({ path: `${OUT}/07-curve.png` })

// 08 表态实验：选 B，再选“折中”
await go('#try', -30)
await sleep(600)
await page.evaluate(() => {
  const btns = [...document.querySelectorAll('.stance-left .vote button')]
  btns[1]?.click()
})
await sleep(900)
await page.evaluate(() => {
  const btns = [...document.querySelectorAll('.stance-right .vote button')]
  btns[1]?.click()
})
await sleep(700)
await page.screenshot({ path: `${OUT}/08-stance.png` })

// 09 边界 + 页脚
await go('#limit', -30)
await page.screenshot({ path: `${OUT}/09-limit.png` })

await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
await sleep(900)
await page.screenshot({ path: `${OUT}/10-footer.png` })

/* ---------------- 移动端 ---------------- */
const m = await browser.newPage()
await m.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await m.goto(URL, { waitUntil: 'networkidle0' })
await sleep(2500)
await m.screenshot({ path: `${OUT}/11-mobile-hero.png` })

await m.evaluate(() => {
  const el = document.querySelector('#model')
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 10, behavior: 'instant' })
})
await sleep(2200)
await m.screenshot({ path: `${OUT}/12-mobile-model.png` })

const overflow = await m.evaluate(() => ({
  docW: document.documentElement.scrollWidth,
  winW: window.innerWidth,
}))

console.log(
  JSON.stringify(
    { picked, readState, overflow, errors: errors.slice(0, 8), errorCount: errors.length },
    null,
    2
  )
)

await browser.close()
