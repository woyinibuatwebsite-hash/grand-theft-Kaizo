// Smoke the shipped file without the testing bridge, without a network or local server.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
})
try {
  const page = await browser.newPage({ viewport: { width: 760, height: 440 }, offline: true })
  page.setDefaultTimeout(90000)
  let failures = []
  page.on('pageerror', (e) => failures.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') failures.push(m.text())
  })
  page.on('request', (req) => {
    if (/^https?:/.test(req.url())) failures.push('External request')
  })
  await page.goto(new URL('../index.html', import.meta.url).href)
  await page.waitForFunction(() => document.getElementById('splash').hidden)
  assert.ok(await page.evaluate(() => !window.qa))
  await page.keyboard.press('f')
  await page.waitForFunction(() => document.getElementById('speed').textContent.includes('KM/H'))
  await page.keyboard.down('w')
  await page.waitForFunction(() => parseInt(document.querySelector('#speed b').textContent) > 0)
  await page.keyboard.up('w')
  await page.keyboard.press('p')
  await page.waitForFunction(() => !document.getElementById('device').hidden)
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await page.waitForFunction(() => document.querySelector('.panel h2')?.textContent === 'Jeda')
  assert.deepEqual(failures, [])
  console.log('OK • shipping HTML offline • boot, vehicle entry, live acceleration, phone and pause')
} finally {
  await browser.close()
}
