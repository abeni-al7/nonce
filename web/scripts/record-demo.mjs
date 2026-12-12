// Records the demo video from a running site:
//   node scripts/record-demo.mjs [url] [out-dir]
// Writes a .webm; docs/media holds the mp4 and gif made from it with ffmpeg.

import { chromium } from 'playwright'

const url = (process.argv[2] ?? 'https://nonce-csp.vercel.app/').replace(/\/$/, '')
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
await page.goto(url + '/?e=shop')
await page.evaluate(() => document.fonts.ready)
await page.locator('.verdict').waitFor()
await pause(3400)

// The door list, and why the click handlers get in.
await scrollTo(page, '#door')
await pause(2400)
await page.locator('#door .guest').nth(4).click()
await pause(900)
await scrollTo(page, '#door-path')
await pause(3200)

// The gatecrashers, and the CDN the policy trusts.
await scrollTo(page, '#attempts')
await pause(2600)
await page.locator('#attempts .guest').nth(7).click()
await pause(900)
await scrollTo(page, '#door-path')
await pause(3200)

// The strict policy, replayed on the same page.
await scrollTo(page, '#strict')
await pause(3200)
await page.getByRole('button', { name: 'Show it at the door' }).click()
await pause(3400)
await scrollTo(page, '#attempts')
await pause(2600)

// Two policies: the report-only rollout.
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }))
await pause(800)
await page.getByRole('button', { name: 'Examples' }).click()
await pause(1300)
await page.getByRole('button', { name: /report-only rollout/ }).click()
await page.locator('.verdict').waitFor()
await pause(2400)
await scrollTo(page, '#door')
await pause(3400)
await scrollTo(page, '#findings')
await pause(3600)

await context.close()
await browser.close()
console.log(`video written to ${out}`)
