// Captures the states the finish review looks at:
//   node scripts/capture.mjs [url] [out-dir]

import { chromium } from 'playwright'

const url = (process.argv[2] ?? 'http://localhost:5210/').replace(/\/$/, '')
const out = process.argv[3] ?? '.impeccable/review'
const errors = []
const browser = await chromium.launch()

async function page(width, height, path = '/', wait = '.verdict') {
  const p = await browser.newPage({ viewport: { width, height } })
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await p.goto(url + path)
  // Element shots scroll the page; keep the sticky header from painting over them.
  await p.addStyleTag({ content: '.topbar { position: static !important; }' })
  await p.evaluate(() => document.fonts.ready)
  await p.locator(wait).waitFor({ timeout: 20000 })
  await p.waitForTimeout(400)
  return p
}

const shot = (p, name, opts = {}) => p.screenshot({ path: `${out}/${name}.png`, ...opts })

const d = await page(1440, 900, '/?e=shop')
await shot(d, 'desktop')
await shot(d, 'desktop-full', { fullPage: true })
await d.locator('#door').screenshot({ path: `${out}/desktop-door.png` })
await d.locator('#door .guest').nth(4).click()
await d.waitForTimeout(300)
await d.locator('#door').screenshot({ path: `${out}/desktop-door-open.png` })
await d.locator('#attempts .guest').nth(7).click()
await d.waitForTimeout(300)
await d.locator('#attempts').screenshot({ path: `${out}/desktop-attempts-open.png` })
await d.getByRole('button', { name: 'Strict policy' }).click()
await d.waitForTimeout(400)
await d.locator('#door').screenshot({ path: `${out}/desktop-strict-door.png` })
await d.locator('#strict').screenshot({ path: `${out}/desktop-strict.png` })
await d.evaluate(() => window.scrollTo(0, 0))
await d.getByRole('button', { name: 'Examples' }).click()
await shot(d, 'desktop-examples')
await d.keyboard.press('Escape')

for (const [id, name] of [
  ['strict', 'desktop-strict-example'],
  ['rollout', 'desktop-rollout'],
  ['meta', 'desktop-meta'],
]) {
  const p = await page(1440, 900, `/?e=${id}`)
  await shot(p, name, { fullPage: true })
  await p.close()
}

const r = await page(1440, 900, '/?e=rollout')
await r.locator('#door .guest').nth(0).click()
await r.waitForTimeout(300)
await r.locator('#door').screenshot({ path: `${out}/desktop-rollout-door.png` })

const empty = await page(1440, 900, '/')
await empty.locator('#policy-input').fill('')
await empty.waitForTimeout(300)
await shot(empty, 'desktop-empty', { fullPage: true })

const bad = await page(1440, 900, '/')
await bad.locator('#page-input').fill('page shop.example\nscript\nwidget https://x.example/\nimg /a.png')
await bad.waitForTimeout(300)
await bad.locator('.col-left').screenshot({ path: `${out}/desktop-problems.png` })

const t = await page(1024, 768, '/?e=shop')
await shot(t, 'tablet', { fullPage: true })
const m = await page(390, 844, '/?e=shop')
await shot(m, 'mobile')
await shot(m, 'mobile-full', { fullPage: true })
const mr = await page(390, 844, '/?e=rollout')
await mr.locator('#door').screenshot({ path: `${out}/mobile-rollout-door.png` })
await mr.close()
const mobileOverflow = await m.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

await browser.close()
console.log(JSON.stringify({ errors, mobileOverflow }))
