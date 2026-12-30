import test from 'node:test'
import assert from 'node:assert/strict'
import {
  newGame,
  safeState,
  transfer,
  account,
  rng,
  turn,
  grid,
  spec,
  route,
  sites,
  roadNode,
  onLand,
  clock,
  drive,
  poi,
  story,
  race,
  dist,
} from '../src/core.js'
import { album, lapDuration } from '../src/pier.js'
import { Game, readSlot } from '../src/game.js'
globalThis.localStorage = (() => {
  let a = {}
  return { getItem: (k) => a[k] || null, setItem: (k, v) => (a[k] = v), clear: () => (a = {}) }
})()
function setup() {
  localStorage.clear()
  let events = []
  const g = new Game(
    { blocked: () => false, seats: [] },
    { cops: [], ped: [], traffic: [], update: () => 99 },
    (...e) => events.push(e),
  )
  g.events = events
  g.advance = (sec, input = {}) => {
    for (let j = 0; j < sec * 60; j++) g.tick(1 / 60, { x: 0, z: 0, yaw: 0, ...input }, false)
  }
  return g
}
test('date wrapping and short angle', () => {
  assert.equal(clock(24 * 60 + 105), '01:45')
  assert.ok(Math.abs(turn(6.2, 0.1)) < 0.2)
})
test('all 441 destination pairs stay on connected roads between access points', () => {
  for (let a of sites)
    for (let b of sites) {
      let path = route(a, b)
      for (let i = 2; i < path.length - 1; i++) {
        let p = path[i - 1],
          q = path[i]
        assert.ok(p.x === q.x || p.z === q.z)
        for (let j = 0; j < 20; j++)
          assert.ok(onLand(p.x + ((q.x - p.x) * j) / 20, p.z + ((q.z - p.z) * j) / 20), a.id + ' > ' + b.id)
      }
    }
})
test('wallet conservation and invalid amounts', () => {
  const p = newGame().people[0]
  for (let i of [-1, 0, Infinity, NaN, 20000, 1.1]) assert.equal(transfer(p, i, true), false)
  assert.equal(transfer(p, 80, true), true)
  assert.equal(p.cash, 1170)
  assert.equal(transfer(p, 60, false), true)
  assert.equal(p.cash + p.bank, 1900)
  assert.equal(account(p, -2000, 'Test'), false)
})
test('acceleration, fuel, drag, drift and brake for each chassis', () => {
  for (let i = 0; i < 3; i++) {
    let c = newGame().cars[0]
    c.type = i
    for (let j = 0; j < 400; j++) Object.assign(c, drive(c, 1, 0, false, 0, 1 / 60))
    assert.equal(c.speed, spec[i].top)
    assert.ok(c.fuel < 100)
    drive(c, 1, 1, true, 0.8, 0.02)
    assert.ok(c.angle !== c.a)
    for (let j = 0; j < 500; j++) drive(c, 0, 0, true, 0, 1 / 60)
    assert.equal(c.speed, 0)
    drive(c, -1, 0, false, 0, 1 / 60)
    assert.ok(c.speed < 0)
    c.damage = 100
    c.speed = 0
    drive(c, 1, 0, false, 0, 0.1)
    assert.equal(c.speed, 0)
  }
})
test('profiles, slot isolation and malformed save refusal', () => {
  let g = setup()
  g.save(1)
  g.switch()
  g.p.notes = 'tes'
  g.save(2)
  assert.equal(readSlot(1).active, 0)
  assert.equal(readSlot(2).people[1].notes, 'tes')
  assert.ok(!safeState({}))
  localStorage.setItem('kaizo-sagara-v1-1', 'oops')
  assert.equal(readSlot(1), null)
})
test('entry, drive, safe stop, collision, exit and swim', () => {
  let g = setup()
  g.interact()
  assert.equal(g.p.car, 0)
  g.advance(1, { z: 1 })
  assert.ok(g.car.speed > 9)
  g.world.blocked = () => true
  g.advance(0.1, { z: 1 })
  assert.ok(g.car.damage > 2)
  g.world.blocked = () => false
  g.advance(1, { brake: true })
  g.interact(true)
  assert.equal(g.p.car, null)
  Object.assign(g.p, { x: 51, z: 30 })
  g.advance(0.1)
  assert.ok(g.swim)
})
test('story order, two endings, independent rewards, wanted cooldown', () => {
  for (const action of ['safe', 'raw']) {
    let g = setup()
    for (let q of story) {
      if (g.p.id !== q.person) g.switch()
      Object.assign(g.p, grid(poi[q.at].x, poi[q.at].z))
      assert.equal(g.interactable()[0], 'story')
      g.finishStory(action)
      if (g.state.stage === 2) {
        assert.equal(g.state.wanted, 2)
        g.advance(11)
        assert.equal(g.state.wanted, 0)
      }
    }
    assert.equal(g.state.stage, 4)
    assert.equal(g.p.cash, 1910 + (action === 'safe' ? 0 : 260))
    assert.equal(g.state.people[1].cash, 1600)
    assert.equal(g.state.ending, action === 'safe' ? 'Saksi terlindungi' : 'Siaran mentah')
  }
})
test('job boundaries, race expiry and delivery', () => {
  let g = setup()
  g.job('delivery')
  let cash = g.p.cash
  g.p.x = poi.clinic.x
  g.p.z = poi.clinic.z
  g.advance(0.1)
  assert.equal(g.p.cash, cash + 235)
  g.restore(newGame())
  g.interact(true)
  function set(loc) {
    for (let o of [g.car, g.p]) Object.assign(o, grid(loc.x, loc.z))
  }
  set(race[0])
  g.job('race')
  g.advance(91)
  assert.equal(g.state.job, null)
  assert.equal(g.state.best, null)
  g.job('race')
  for (let pt of race.slice(1)) {
    set(pt)
    g.advance(0.1)
  }
  assert.ok(g.state.best > 0)
  assert.equal(g.p.cash, 1700)
})
test('taxi follows road network, bills once and stops', () => {
  let g = setup()
  g.state.route = poi.port
  g.callTaxi()
  assert.ok(g.taxi)
  g.advance(45)
  assert.equal(g.taxi, null)
  assert.equal(g.p.cash, 1205)
  assert.ok(dist(g.p, poi.port) < 17)
})
test('game-time cycle, incoming call, battery and weather', () => {
  let g = setup()
  g.state.time = 1439
  g.advance(33)
  assert.ok(g.incoming)
  g.advance(70)
  assert.equal(g.state.day, 2)
  assert.equal(g.state.climate, 1)
  assert.equal(g.p.calls.length, 1)
  assert.ok(g.p.battery < 89)
})
test('five-level cap, capture and recovery', () => {
  let g = setup()
  g.heat(9)
  assert.equal(g.state.wanted, 5)
  g.people.update = () => 2
  g.advance(5)
  assert.equal(g.p.cash, 1130)
  assert.equal(g.state.wanted, 0)
  assert.equal(g.p.x, poi.court.x)
})
test('launch at the dock, steer, stay at sea, exit and swim', () => {
  const g = setup()
  g.p.x = 39
  g.p.z = 44
  g.interact()
  assert.equal(g.car.type, 4)
  g.advance(1.2, { z: 1, x: 1 })
  assert.ok(g.p.x > 42)
  g.advance(2, { brake: true })
  g.interact(true)
  g.advance(0.1)
  assert.ok(g.swim)
  assert.equal(g.p.car, null)
})
test('vehicle reserved for the other active profile', () => {
  const g = setup(),
    c = g.state.cars.find((c) => c.type === 4)
  g.p.x = 39
  g.p.z = 44
  g.interact()
  g.switch()
  assert.equal(g.available(c), false)
  g.switch()
  g.interact(true)
  assert.equal(g.available(c), true)
})
import { LocalSession, inputPacket } from '../src/session.js'
test('offline control session checks sender and sequence and strips private data', () => {
  let g = setup(),
    s = new LocalSession(g),
    cmd = inputPacket(0, 1, { x: 33, z: 0, yaw: 0, cash: 7777 })
  assert.equal(cmd.x, 1)
  assert.ok(!('cash' in cmd))
  assert.equal(s.accept({ ...cmd, actor: 1 }), false)
  assert.ok(s.accept(cmd))
  assert.ok(!s.accept(cmd))
  assert.throws(() => s.accept({ ...cmd, seq: 2, x: NaN }))
  let data = s.snapshot()
  assert.equal(data.vehicles.length, g.state.cars.length)
  assert.ok(!('messages' in data.actors[0]))
})
test('fixed steps agree across different frame rates', () => {
  let run = (rate) => {
    let s = new LocalSession(setup())
    for (let i = 0; i < rate; i++) s.advance(1 / rate, { x: 0, z: 1, yaw: 0 })
    return s.snapshot()
  }
  for (let rate of [30, 45, 60, 90]) assert.deepEqual(run(rate).actors, run(60).actors)
})

import { tracks, replayFrame, scoreDrift } from '../src/racing.js'
test('legacy garages receive one motorbike per profile and nitro survives reload', () => {
  const g = setup()
  g.restore(newGame())
  for (const p of g.state.people)
    assert.equal(p.vehicleIds.filter((id) => g.state.cars[id].type === 5).length, 1)
  Object.assign(g.p, grid(11.65, 54))
  g.interact(true)
  assert.equal(g.car.type, 5)
  g.advance(0.4, { z: 1, boost: true })
  assert.ok(g.car.speed > 10 && g.car.boost < 100)
  const fuel = g.car.boost
  g.save(2, true)
  g.restore(readSlot(2))
  assert.equal(g.car.boost, fuel)
  g.advance(0.1)
  assert.ok(g.car.boost > fuel)
  assert.equal(g.p.vehicleIds.length, 2)
})
test('three races pay once and keep separate replays', () => {
  const g = setup()
  g.interact(true)
  let cash = g.p.cash
  for (const [key, t] of Object.entries(tracks)) {
    const place = (o) => {
      for (const q of [g.car, g.p]) Object.assign(q, grid(o.x, o.z))
    }
    place(poi.race)
    g.job(key)
    g.advance(0.2)
    for (const pt of t.points.slice(1)) {
      place(pt)
      g.advance(0.2)
    }
    cash += t.pay
    assert.equal(g.p.cash, cash)
    assert.equal(g.state.job, null)
    const record = g.state.records[key]
    assert.equal(replayFrame(record, 0.05).x, poi.race.x)
    assert.equal(replayFrame(record, record.time + 1), null)
  }
  assert.equal(Object.keys(g.state.records).length, 3)
})
test('clean drift pays and crash cancels bonus', () => {
  const g = setup(),
    car = g.state.cars[0]
  const slide = () => scoreDrift(g, { ...car, a: 0.59, angle: 0, speed: 19 }, 0.6, true, false)
  const cash = g.p.cash
  slide()
  scoreDrift(g, car, 0.1, false, true)
  assert.equal(g.p.cash, cash)
  slide()
  scoreDrift(g, { ...car, speed: 11 }, 0.7, false, false)
  assert.ok(g.p.cash > cash)
})

test('wheel admission, early exit, fixed position and full orbit', () => {
  const g = setup()
  Object.assign(g.p, grid(poi.pier.x, poi.pier.z))
  g.interact()
  assert.ok(g.ride)
  assert.equal(g.p.cash, 1225)
  g.advance(1, { z: 1 })
  assert.equal(dist(g.p, poi.pier), 0)
  g.switch()
  assert.equal(g.p.id, 0)
  g.interact()
  assert.equal(g.ride, null)
  g.interact()
  assert.ok(g.ride)
  g.advance(lapDuration + 0.1)
  assert.equal(g.ride, null)
  assert.equal(g.p.cash, 1200)
})
test('wheel denies active pursuit and insufficient cash without a debit', () => {
  const g = setup()
  Object.assign(g.p, grid(poi.pier.x, poi.pier.z))
  g.state.wanted = 1
  g.interact()
  assert.equal(g.ride, null)
  assert.equal(g.p.cash, 1250)
  g.state.wanted = 0
  g.p.cash = 24
  g.interact()
  assert.equal(g.ride, null)
  assert.equal(g.p.cash, 24)
})
test('album pays each stamp once per actor and survives slot restore', () => {
  const g = setup()
  assert.equal(g.stampPhoto(null), false)
  for (const item of album) {
    assert.equal(g.stampPhoto(item), true)
    assert.equal(g.stampPhoto(item), false)
  }
  assert.equal(g.p.cash, 2000)
  assert.equal(g.save(2), true)
  g.restore(readSlot(2))
  assert.deepEqual(
    g.p.stamps,
    album.map((o) => o.id),
  )
  assert.equal(g.stampPhoto(album[0]), false)
  g.switch()
  assert.deepEqual(g.p.stamps, [])
  assert.equal(g.stampPhoto(album[0]), true)
})
