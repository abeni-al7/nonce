// Records the demo video from a running site:
//   node scripts/record-demo.mjs [url] [out-dir]
// Writes a .webm; docs/media holds the mp4 and gif made from it with ffmpeg.

import { chromium } from 'playwright'

const url = (process.argv[2] ?? 'https://cardinal-metrics.vercel.app/').replace(/\/$/, '')
const out = process.argv[3] ?? 'demo-out'
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
const scrollTo = (page, selector) =>
  page.evaluate((s) => {
    const el = document.querySelector(s)
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 72, behavior: 'smooth' })
  }, selector)

const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: out, size: { width: 1440, height: 900 } } })
const page = await context.newPage()
await page.goto(url + '/?e=checkout')
await page.evaluate(() => document.fonts.ready)
await page.locator('.verdict').waitFor()
await pause(3400)

// The fleet multiplies every count at once.
await page.locator('#fleet-targets').fill('120')
await pause(2400)
await page.locator('#fleet-targets').fill('40')
await pause(1200)

// The cabinet, and the drawer that holds most of the series.
await scrollTo(page, '.cabinet-panel')
await pause(2600)
await scrollTo(page, '.drawer-open')
await pause(3400)

// A per-customer gauge.
await scrollTo(page, '.cabinet-panel')
await pause(900)
await page.getByRole('button', { name: /cart_items/ }).click()
await pause(1200)
await scrollTo(page, '.drawer-open')
await pause(3000)

// The rules, replayed in place.
await scrollTo(page, '.cabinet-panel')
await pause(900)
await page.getByRole('tab', { name: 'After the rules' }).click()
await pause(3600)
await scrollTo(page, '.rules')
await pause(3800)

// A multi-tenant page.
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }))
await pause(800)
await page.getByRole('button', { name: 'Examples' }).click()
await pause(1300)
await page.getByRole('button', { name: /multi-tenant job runner/ }).click()
await page.locator('.verdict').waitFor()
await pause(2600)
await scrollTo(page, '.findings-panel')
await pause(3800)

await context.close()
await browser.close()
console.log(`video written to ${out}`)
