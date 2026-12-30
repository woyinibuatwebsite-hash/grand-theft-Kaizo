import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { sites, rings, story } from '../src/core.js'
execFileSync(process.execPath, ['build.mjs', '--qa'])
const url = new URL('../dist/test.html?manual', import.meta.url).href
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
})
let failures = []
try {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 844, height: 390 } })
  page.setDefaultTimeout(90000)
  page.on('pageerror', (e) => failures.push(e.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') failures.push(msg.text())
  })
  await page.goto(url, { timeout: 90000 })
  await page.waitForFunction(() => window.qa && document.querySelector('#splash').hidden)
  const check = async (name) => {
    assert.equal(failures.length, 0, failures.join('\n'))
    console.log('OK', name)
  }
  const click = (key) =>
    page.evaluate((k) => {
      const b = Array.from(document.querySelectorAll('button[data-do]')).find(
        (e) => e.dataset.do === k && e.getBoundingClientRect().width > 0,
      )
      if (!b) throw Error('Missing action: ' + k + ' on ' + qa.ui.panel + ' / ' + qa.ui.app)
      b.click()
    }, key)
  await check('boot, WebGL context and first frame')
  const missing = await page.evaluate(
    ({ sites, rings }) => [...sites, ...rings].filter((v) => qa.G.world.blocked(v.x, v.z, 0.29)),
    { sites, rings },
  )
  assert.deepEqual(missing, [])
  await check('all portals and collectibles clear of colliders')
  await page.locator('#action').tap()
  assert.equal(await page.evaluate(() => qa.G.p.car), 0)
  const cdp = await page.context().newCDPSession(page)
  await page.evaluate(() => qa.ui.update())
  let gas = await page.locator('[data-hold="KeyW"]').boundingBox()
  assert.ok(gas)
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: gas.x + 20, y: gas.y + 20 }],
  })
  assert.equal(await page.evaluate(() => qa.sample(0.01).z), 1)
  await page.evaluate(() => qa.step(0.85, qa.sample(0.02)))
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  assert.ok(await page.evaluate(() => qa.G.car.speed > 5))
  await page.keyboard.press('c')
  assert.equal(await page.evaluate(() => qa.v.mode), 1)
  await page.evaluate(() => qa.step(1, { x: 0, z: 0, yaw: 0, brake: true }))
  await page.keyboard.press('e')
  assert.equal(await page.evaluate(() => qa.G.p.car), null)
  const stick = await page.locator('#pad').boundingBox()
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: stick.x + 50, y: stick.y + 16 }],
  })
  assert.ok(await page.evaluate(() => qa.sample(0.1).z > 0.5))
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await check('touch entry, pedals and joystick, keyboard view and exit')
  await page.keyboard.press('p')
  await page.locator('[data-do="app:bank"]').first().tap()
  await click('cash:1')
  await click('wire')
  assert.deepEqual(
    await page.evaluate(() => [qa.G.p.cash, qa.G.p.bank, qa.G.state.people[1].bank]),
    [1150, 650, 750],
  )
  await click('app:home')
  await click('app:messages')
  await page.locator('#text').fill('cuaca?')
  await click('send')
  assert.ok(await page.evaluate(() => qa.G.p.messages.at(-1).text.includes('Cerah')))
  await click('app:home')
  await click('app:calls')
  await click('dial:0')
  await click('app:calls')
  await click('app:home')
  await click('app:camera')
  await click('zoom')
  await click('flip')
  await click('snap')
  await click('app:gallery')
  assert.ok(await page.evaluate(() => qa.G.p.photos[0].img.startsWith('data:image/jpeg')))
  await click('post:0')
  await click('like:0')
  await click('app:home')
  await click('app:garage')
  await click('paint:1')
  await click('app:home')
  await click('app:market')
  await click('wear:2')
  await click('kit')
  assert.deepEqual(
    await page.evaluate(() => [qa.G.p.outfit, qa.G.p.kit, qa.G.state.cars[0].paint]),
    [2, 2, 1],
  )
  await click('app:home')
  await click('app:notes')
  await page.locator('#notes').fill('Di utara.')
  await click('app:home')
  await click('app:clock')
  await click('alarm')
  await click('app:home')
  await click('app:options')
  await click('wall')
  await click('app:home')
  await click('app:radio')
  await click('radio')
  await page.waitForFunction(() => qa.sound.radio.currentTime > 0)
  await click('radio')
  await click('app:home')
  await click('app:weather')
  await click('app:home')
  await click('app:news')
  await click('app:home')
  await click('app:work')
  await click('job:delivery')
  assert.equal(await page.evaluate(() => qa.G.state.job.kind), 'delivery')
  await page.keyboard.press('p')
  await click('app:work')
  await click('cancelJob')
  await click('app:home')
  await click('app:map')
  await click('go:garage')
  await page.keyboard.press('p')
  await click('app:taxi')
  await click('taxi')
  assert.equal(await page.evaluate(() => !!qa.G.taxi), true)
  await page.evaluate(() => qa.step(8, { x: 0, z: 0, yaw: 0 }))
  assert.equal(await page.evaluate(() => !!qa.G.taxi), false)
  await page.keyboard.press('p')
  await click('app:calculator')
  for (let n of ['2', '+', '4', '×', '6', '=']) await click('num:' + n)
  assert.equal(await page.evaluate(() => qa.ui.num), '36')
  await click('app:home')
  await click('app:search')
  await page.locator('#query').fill('Vila')
  assert.equal(await page.locator('.result:visible').count(), 1)
  await click('app:home')
  await click('app:inbox')
  await click('app:home')
  await click('app:calls')
  await click('app:dialer')
  for (let n of [1, 0, 3]) await click('key:' + n)
  await click('checkCode')
  assert.equal(await page.evaluate(() => qa.ui.contact), 'Bengkel')
  await click('app:home')
  await click('app:gallery')
  await click('attach:0')
  assert.equal(
    await page.evaluate(() => qa.G.state.people[1].messages.at(-1).img.startsWith('data:image/jpeg')),
    true,
  )
  await click('app:home')
  await click('app:options')
  await click('unlockMode')
  await click('close')
  await page.keyboard.press('p')
  assert.equal(await page.evaluate(() => qa.ui.app), 'lock')
  for (let n of [2, 0, 4, 8]) await click('key:' + n)
  await click('checkCode')
  assert.equal(await page.evaluate(() => qa.ui.app), 'home')
  await click('app:options')
  await click('unlockMode')
  await click('close')
  await check('calculator, local search, inbox, dialer, photo attachment, lock and PIN')
  await check('16 phone tiles, profile feed, radio playback, debit, messages, taxi')
  await page.keyboard.press('Escape')
  await click('save')
  await click('write:1')
  await click('close')
  await page.keyboard.press('x')
  assert.equal(await page.evaluate(() => qa.G.p.name), 'Raka')
  await page.keyboard.press('Escape')
  await click('save')
  await click('load:1')
  assert.deepEqual(await page.evaluate(() => [qa.G.p.name, qa.G.p.notes, qa.G.p.photos.length]), [
    'Nara',
    'Di utara.',
    1,
  ])
  await check('manual save, character switching, reload and phone state')
  const result = await page.evaluate(
    ({ sites, story }) => {
      let { G, ui, v, step } = qa,
        assert = (q, t) => {
          if (!q) throw Error(t)
        },
        input = { x: 0, z: 0, yaw: 0 }
      let s0 = JSON.stringify(G.state)
      let jumpTo = (p) => {
        G.p.x = p.x
        G.p.z = p.z
        G.p.car = null
      }
      let traffic = G.people.traffic.map((c) => [c.x, c.z]),
        people = G.people.ped.map((c) => [c.x, c.z])
      step(1, input)
      assert(
        G.people.traffic.some((c, i) => c.x !== traffic[i][0] || c.z !== traffic[i][1]),
        'traffic',
      )
      assert(
        G.people.ped.some((c, i) => c.x !== people[i][0] || c.z !== people[i][1]),
        'NPC',
      )
      let count = 0
      jumpTo({ x: 39, z: 44 })
      G.interact()
      assert(G.car?.type === 4, 'launch')
      step(0.4, { ...input, z: 1 })
      qa.render(0.02)
      step(0.5, { ...input, brake: true })
      G.interact(true)
      step(0.1, input)
      assert(G.swim, 'swim')
      G.state.stage = 4
      for (let door of sites.filter((q) => q.inside)) {
        jumpTo(door)
        G.interact()
        assert(G.inside?.id === door.id, 'enter ' + door.id)
        G.roomPos.x = -4.9
        G.roomPos.z = 2
        G.interact()
        assert(document.querySelector('.panel h2')?.textContent, 'service ' + door.id)
        ui.close()
        G.roomPos.x = 0
        G.roomPos.z = 5.2
        G.interact()
        assert(G.inside === null, 'exit ' + door.id)
        count++
      }
      G.restore(JSON.parse(s0))
      for (let i = 0; i < story.length; i++) {
        const q = story[i]
        if (q.person !== G.p.id) G.switch()
        jumpTo(sites.find((x) => x.id === q.at))
        G.interact()
        assert(ui.panel === 'story', 'mission ' + i)
        ui.action('finish:safe')
        assert(G.state.stage === i + 1, 'chapter ' + i)
        if (i === 1) {
          step(1, input)
          assert(G.state.wanted === 2 && G.people.cops[1].live, 'pursuit')
          jumpTo({ x: 6, z: -384 })
          step(11, input)
          assert(!G.state.wanted, 'evade')
        }
      }
      assert(G.state.ending === 'Saksi terlindungi', 'ending')
      G.state.climate = 3
      G.state.autoWeather = false
      G.state.time = 1350
      qa.render(1)
      assert(G.wet > 0.9, 'rain')
      G.save(0, true)
      return count
    },
    { sites, story },
  )
  await check(result + ' indoor services, NPCs, traffic, mission triggers, chase, rain and night')
  const outing = await page.evaluate(() => {
    const { G, ui, v } = qa
    const stored = structuredClone(G.state)
    G.state.settings.quality = 'Rendah'
    v.size(G.state.settings)
    Object.assign(G.state, { climate: 0, wanted: 0, job: null, rang: true })
    Object.assign(G.p, { x: 12, z: -91, car: null, hp: 56, battery: 100, lock: false })
    const cash = G.p.cash
    G.interact()
    if (!G.ride) throw Error('Pier ticket')
    qa.step(17, { x: 0, z: 0, yaw: 0 })
    function shoot() {
      ui.open('camera')
      qa.render(0.1)
      ui.action('snap')
      ui.close()
    }
    shoot()
    G.interact()
    for (let [x, z] of [
      [9, -21],
      [3, 355],
    ]) {
      Object.assign(G.p, { x, z })
      v.yaw = Math.PI / 2
      v.pitch = -0.4
      shoot()
    }
    Object.assign(G.p, { x: -15, z: 240 })
    G.interact()
    if (G.inside?.kind !== 'cafe') throw Error('Cafe')
    qa.render(0.05)
    Object.assign(G.roomPos, { x: -4.9, z: 2 })
    G.interact()
    const dish = document.querySelector('[data-do="dish:1"]')
    if (!dish?.textContent.includes('Roti bakar')) throw Error('Cafe menu')
    dish.click()
    const result = [G.p.stamps, G.p.cash - cash, G.p.hp]
    ui.close()
    G.restore(stored)
    G.save(0, true)
    return result
  })
  assert.deepEqual(outing, [['pier', 'start', 'harbor'], 710, 71])
  await check('Ferris wheel, all three photo subjects, rewards and cafe purchase')
  await page.reload({ timeout: 90000 })
  assert.equal(await page.evaluate(() => qa.G.state.stage), 4)
  await check('autosave after page reload')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.evaluate(() => {
    qa.ui.mobile()
    qa.ui.update()
  })
  let fits = await page.evaluate(() =>
    [...document.querySelectorAll('#hud button')].every((e) => {
      let b = e.getBoundingClientRect()
      return !b.width || (b.left >= 0 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1)
    }),
  )
  assert.ok(fits)
  await check('portrait control bounds')
} finally {
  await browser.close()
}
