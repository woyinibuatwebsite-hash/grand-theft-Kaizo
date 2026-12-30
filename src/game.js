import { lapDuration, album } from './pier.js'
import { tracks, upgradeSave, recordFrame, scoreDrift } from './racing.js'
import {
  newGame,
  safeState,
  clamp,
  turn,
  move,
  dist,
  rings,
  story,
  spec,
  playerCar,
  transfer,
  account,
  drive,
  district,
  sites,
  poi,
  route,
  roadNode,
  onLand,
  inBounds,
  weather,
  clock,
  grid,
  PI,
} from './core.js'
import { furnishings } from './room.js'
const pref = 'kaizo-sagara-v1-'
export function readSlot(i) {
  try {
    const s = JSON.parse(localStorage.getItem(pref + i))
    return safeState(s) ? s : null
  } catch {
    return null
  }
}
export class Game {
  constructor(world, people, emit) {
    this.world = world
    this.people = people
    this.emit = emit
    this.restore(readSlot(0) || newGame())
  }
  get p() {
    return this.state.people[this.state.active]
  }
  get car() {
    return this.state.cars[this.p.car]
  }
  get here() {
    return this.inside ? this.roomPos : this.p
  }
  get track() {
    return tracks[this.state.track] || tracks.race
  }
  get target() {
    if (this.ride) return null
    const g = this.state
    if (g.route) return g.route
    if (g.job) return g.job.kind === 'race' ? this.track.points[g.job.lap] : poi[g.job.to]
    let q = story[g.stage]
    return q && q.person === g.active ? poi[q.at] : null
  }
  get objective() {
    if (this.ride)
      return [
        'Bianglala Teluk',
        'Kamera HP • Sisa ' + Math.ceil(lapDuration - this.ride.elapsed) + ' detik',
      ]
    const g = this.state,
      q = story[g.stage]
    if (g.route) return ['GPS', g.route.name || 'Pin pribadi']
    if (g.job)
      return g.job.kind === 'race'
        ? [
            this.track.title,
            g.job.lap + ' / ' + (this.track.points.length - 1) + '  •  ' + Math.ceil(g.job.left) + ' detik',
          ]
        : ['Kurir cepat', 'Antar ke ' + poi[g.job.to].name]
    if (!q) return ['Jelajah bebas', 'Koin teluk  ' + g.found.length + ' / 6']
    return [q.name, g.active === q.person ? q.verb : 'Ganti ke ' + g.people[q.person].name]
  }
  restore(s) {
    upgradeSave(s)
    this.drift = null
    this.ride = null
    for (const p of s.people) p.stamps ??= []
    this.state = s
    this.inside = null
    this.seat = null
    this.taxi = null
    this.crouch = false
    this.swim = false
    this.y = 0
    this.vy = 0
    this.walk = 0
    this.pace = 0
    this.steer = 0
    this.braking = false
    this.wet = 0
    this.bust = 0
    this.accident = 0
    this.incoming = null
    this.roomPos = grid(0, 3.4)
    this.saveClock = 0
    this.copDistance = Infinity
    for (let c of this.people.cops) c.live = false
    this.emit('restore')
  }
  save(slot = 0, quiet = false) {
    try {
      const data = JSON.stringify(this.state)
      localStorage.setItem(pref + slot, data)
      if (!quiet) this.say('Tersimpan • ' + (slot ? 'Slot ' + slot : 'Otomatis'))
      this.saveError = false
      return true
    } catch {
      if (!this.saveError || !quiet) this.say('Gagal menyimpan. Izinkan penyimpanan atau hapus foto.')
      this.saveError = true
      return false
    }
  }
  say(text) {
    this.emit('toast', text)
  }
  notify(text, from = 'Suri', p = this.p) {
    p.messages.push({ text, from })
    p.messages = p.messages.slice(-28)
    if (p === this.p) {
      this.say(from + '  /  ' + text)
      this.emit('fx', 'notify')
    }
  }
  news(text) {
    this.state.news.unshift(text)
    this.state.news.length = Math.min(this.state.news.length, 12)
  }
  pay(amount, note, p = this.p) {
    if (!account(p, amount, note)) {
      this.say('Uang tunai kurang')
      return false
    }
    this.emit('fx', amount >= 0 ? 'reward' : 'click')
    return true
  }
  heat(n = 1) {
    let g = this.state
    g.wanted = clamp(g.wanted + n, 0, 5)
    g.escape = 0
    this.news('Patroli dikerahkan ke ' + district(this.p) + '. Tingkat ' + g.wanted + '.')
    this.say('Patroli mengejar • Jaga jarak untuk lolos')
  }
  bail(reason) {
    let g = this.state,
      p = this.p
    this.taxi = null
    this.seat = null
    this.inside = null
    this.y = 0
    this.vy = 0
    this.swim = false
    if (this.car) {
      this.car.speed = 0
      this.car.pilot = null
    }
    let dest = reason === 'Tertangkap' ? poi.court : poi.clinic
    p.car = null
    p.x = dest.x
    p.z = dest.z
    p.hp = 100
    p.armor = 0
    this.pay(-Math.min(p.cash, 120), reason)
    g.wanted = 0
    g.escape = 0
    this.bust = 0
    g.job = null
    this.say(reason + '  •  ' + dest.name)
    this.emit('resetView')
  }
  jump() {
    if (!this.ride && !this.car && !this.y && !this.seat && !this.swim && !this.inside && !this.taxi) {
      this.vy = 5.6
      this.crouch = false
      this.emit('fx', 'step')
    }
  }
  switch() {
    if (
      this.ride ||
      this.taxi ||
      this.inside ||
      this.state.wanted ||
      Math.abs(this.car?.speed || 0) > 2 ||
      this.state.job
    )
      return this.say('Berhenti di luar, selesaikan kerjaan atau lolos dulu.')
    if (this.car) this.car.speed = 0
    this.state.active = 1 - this.state.active
    this.incoming = null
    this.seat = null
    this.crouch = false
    this.state.route = null
    this.y = this.vy = 0
    this.swim = !onLand(this.p.x, this.p.z)
    this.emit('swap')
    this.emit('resetView')
    this.save(0, true)
  }
  nearest(a, items, r, filter = () => true) {
    let best
    for (let o of items) {
      let d = dist(a, o)
      if (d < r && filter(o)) {
        best = o
        r = d
      }
    }
    return best
  }
  available(c) {
    return (c.owner < 0 || c.owner === this.p.id) && !this.state.people.some((p) => p.car === c.id)
  }
  nearCar() {
    return this.nearest(this.p, this.state.cars, 3.78, (c) => this.available(c))
  }
  interactable() {
    let p = this.p,
      g = this.state
    if (this.ride) return ['endRide', 'Turun di loket']
    if (this.taxi) return ['cancelTaxi', 'Turun taksi']
    if (this.seat) return ['stand', 'Berdiri']
    if (this.inside) {
      let o = this.nearest(this.here, furnishings, 2.18)
      if (!o) return null
      return [o.id, o.id === 'service' ? this.inside.name : o.name, o]
    }
    if (this.car && Math.abs(this.car.speed) > 2.2) return null
    const s = this.nearest(p, sites, this.car ? 6.9 : 3.34)
    if (s?.kind === 'race' && !g.job && this.car && this.car.type !== 4)
      return ['race', 'Mulai ' + this.track.title, s]
    if (s?.kind === 'garage' && this.car) return ['garage', 'Servis kendaraan', s]
    if (this.car) return ['exitCar', 'Keluar • ' + spec[this.car.type].name]
    let q = story[g.stage]
    if (s && s.id === q?.at && g.active === q.person) return ['story', q.verb, s]
    if (s?.id === 'pier') return ['ride', 'Naik bianglala • $25']
    if (s?.inside) return ['enter', 'Masuk • ' + s.name, s]
    let c = this.nearCar()
    if (c) return ['car', 'Kemudikan ' + spec[c.type].name, c]
    let bench = this.nearest(p, this.world.seats, 1.99)
    if (bench) return ['sit', 'Duduk di bangku', bench]
    let n = this.nearest(p, this.people.ped, 2.5, (n) => n.mesh.root.visible)
    if (n) return ['talk', 'Sapa ' + n.name, n]
    if (s?.kind === 'race') return ['race', 'Sprint • Bawa kendaraan', s]
    if (s) return ['visit', 'Jelajahi ' + s.name, s]
    return null
  }
  interact(vehicleOnly = false) {
    let p = this.p,
      g = this.state,
      o = this.interactable()
    if (vehicleOnly && !this.ride && !this.taxi && !this.inside && !this.seat) {
      let c = this.nearCar()
      if (this.car && Math.abs(this.car.speed) < 2.2) o = ['exitCar']
      else if (!this.car && c) o = ['car', '', c]
    }
    if (!o) return this.say(this.car ? 'Berhenti dulu' : 'Dekati kendaraan, pintu, bangku atau warga')
    let [kind, , obj] = o
    switch (kind) {
      case 'ride':
        if (g.wanted || g.job) return this.say('Selesaikan pengejaran atau pekerjaan dulu')
        if (!this.pay(-25, 'Bianglala')) return
        this.ride = { elapsed: 0 }
        this.y = this.vy = this.pace = 0
        this.crouch = false
        this.emit('resetView')
        this.say('Geser untuk melihat kota • Buka kamera HP di puncak')
        break
      case 'endRide':
        this.endRide()
        break
      case 'cancelTaxi':
        this.endTaxi()
        break
      case 'car':
        if (!this.available(obj)) return
        p.car = obj.id
        obj.pilot = p.id
        Object.assign(p, { x: obj.x, z: obj.z, a: obj.a })
        this.crouch = false
        this.vy = this.y = 0
        this.swim = false
        this.emit('fx', 'door')
        this.emit('resetView')
        if (obj.owner === -1) this.heat()
        if (obj.damage >= 100 || !obj.fuel) this.say('Ponsel → Garasi → Servis panggilan')
        break
      case 'exitCar': {
        let c = this.car,
          exit
        for (let a of [PI / 2, -PI / 2, PI, 0]) {
          let b = move(c, c.a + a, Math.abs(a) === PI / 2 ? 1.75 : 3.1)
          if ((c.type === 4 ? inBounds(b.x, b.z) : onLand(b.x, b.z)) && !this.world.blocked(b.x, b.z)) {
            exit = b
            break
          }
        }
        if (!exit) return this.say('Pintu terhalang')
        c.speed = 0
        c.pilot = null
        c.boosting = false
        this.drift = null
        p.car = null
        Object.assign(p, exit)
        this.emit('fx', 'door')
        this.emit('resetView')
        break
      }
      case 'race':
        if (this.car) this.job(g.track)
        else this.say('Naik kendaraan lalu berhenti di garis start')
        break
      case 'enter':
        if (g.wanted) return this.say('Lolos dari patroli dulu')
        this.inside = obj
        this.roomPos = grid(0, 3.14)
        this.roomPos.a = 0
        this.vy = this.y = 0
        this.emit('fx', 'door')
        this.emit('resetView')
        break
      case 'exit':
        this.inside = null
        this.emit('fx', 'door')
        this.emit('resetView')
        break
      case 'sit':
        this.seat = obj
        this.here.a = obj.a ?? PI
        Object.assign(this.here, grid(obj.x, obj.z))
        break
      case 'stand':
        this.seat = null
        break
      case 'cabinet':
        this.emit('show', 'wardrobe')
        break
      case 'desk':
        this.emit('show', 'work')
        break
      case 'garage':
        this.emit('show', 'garage')
        break
      case 'service':
        this.emit('show', this.inside.kind)
        break
      case 'talk':
        if (g.settings.sub) this.say(this.people.chat(obj))
        else this.say(obj.name + ' • Percakapan disembunyikan')
        break
      case 'visit':
        this.say(obj.name + ' • Coba ambil foto dari sini')
        break
      case 'story':
        if (g.wanted) return this.say('Lolos dari patroli dulu')
        this.emit('show', 'story')
        break
    }
  }
  finishStory(branch) {
    const g = this.state,
      q = story[g.stage],
      p = this.p
    if (!q || q.person !== p.id || dist(p, poi[q.at]) > 3.55 || g.wanted) return
    g.stage++
    g.route = null
    this.pay(q.pay, q.name)
    if (g.stage === 2) this.heat(2)
    if (g.stage === story.length) {
      g.ending = branch === 'safe' ? 'Saksi terlindungi' : 'Siaran mentah'
      g.bond += branch === 'safe' ? 3 : -1
      if (branch !== 'safe') this.pay(260, 'Eksklusif')
      this.news(
        branch === 'safe'
          ? 'Kesaksian anonim membongkar penggelapan. Pasokan klinik kembali.'
          : 'Rekaman bocor. Dewan diperiksa, para saksi meninggalkan kota.',
      )
      this.notify(
        branch === 'safe'
          ? 'Gue senang kita nunggu. Ayah pasti juga.'
          : 'Kita dapat uangnya. Tapi Suri harus pindah malam ini.',
        'Raka',
      )
    } else {
      g.bond++
      let next = story[g.stage]
      this.notify(next.verb + '. Cek GPS.', g.stage === 2 ? 'Suri' : p.name, g.people[next.person])
      this.news(
        [
          '',
          'Manifes kapal yang hilang ditemukan di Laguna.',
          'Gudang Ranu ditutup sementara oleh patroli.',
          'Siaran khusus dijadwalkan di Radio Laguna.',
        ][g.stage],
      )
    }
    this.emit('complete', q.name + '  +$' + q.pay)
    this.save(0, true)
  }
  endRide() {
    this.ride = null
    this.emit('resetView')
    this.say('Kembali di loket Bianglala Teluk')
  }
  stampPhoto(s) {
    if (!s || !album.includes(s) || this.p.stamps.includes(s.id)) return false
    this.p.stamps.push(s.id)
    const count = this.p.stamps.length,
      done = count === album.length
    const bonus = done ? 500 : 125
    this.pay(bonus, 'Album Teluk')
    this.emit('complete', 'Album Teluk  ' + count + '/3  +$' + bonus)
    if (done) this.news('Tiga sudut Sagara dalam foto karya ' + this.p.name + ' terbit di buletin kota.')
    return true
  }
  job(kind) {
    if (this.ride) return this.say('Turun dari bianglala dulu')
    let g = this.state
    if (g.job) return this.say('Selesaikan kerjaan aktif dulu')
    const track = tracks[kind]
    if (track) g.track = kind
    if (
      track &&
      (!this.car || this.car.type === 4 || dist(this.p, poi.race) > 7 || Math.abs(this.car.speed) > 2.2)
    ) {
      g.route = poi.race
      this.say(track.title + ' • Berhenti di garis start')
      return
    }
    g.route = null
    g.job = track
      ? { kind: 'race', lap: 1, left: track.time, samples: [], chassis: this.car.type }
      : { kind: 'delivery', to: dist(this.p, poi.clinic) > 128 ? 'clinic' : 'cafe' }
    if (track) {
      const c = this.car,
        next = track.points[1]
      c.a = c.angle = this.p.a = Math.atan2(next.x - c.x, c.z - next.z)
      c.speed = 0
      this.emit('resetView')
    }
    this.say(
      track
        ? track.title + ' • ' + (track.points.length - 1) + ' gerbang / ' + track.time + ' dtk'
        : 'Paket diterima • Antar ke titik biru',
    )
  }
  garageCar() {
    return this.car || this.state.cars[this.p.vehicleIds.at(-1)]
  }
  callCar(id) {
    const c = this.state.cars[id],
      p = this.p
    if (
      !c ||
      c.owner !== p.id ||
      this.ride ||
      this.car ||
      this.inside ||
      this.taxi ||
      this.swim ||
      this.state.wanted
    )
      return this.say('Panggil saat berjalan kaki di luar dan aman.')
    let b = roadNode(p),
      a = Math.abs(b.x - p.x) > Math.abs(b.z - p.z) ? 0 : PI / 2
    let loc
    for (let i of [4, -4, 9, -9, 14, -14, 0]) {
      const v = move(b, a, i)
      if (
        onLand(v.x, v.z) &&
        !this.world.blocked(v.x, v.z, 1.36) &&
        !this.state.cars.some((d) => d !== c && dist(v, d) < 5)
      ) {
        loc = v
        break
      }
    }
    if (!loc) return this.say('Ruang parkir penuh')
    Object.assign(c, loc, { a, angle: a, speed: 0 })
    this.state.route = { ...loc, name: spec[c.type].name }
    this.say(spec[c.type].name + ' menunggu di GPS')
  }
  buyCar(type) {
    const p = this.p,
      g = this.state
    if (p.vehicleIds.some((i) => g.cars[i].type === type)) return this.say('Sudah ada di garasi')
    if (!this.pay(-spec[type].price, spec[type].name)) return
    let id = g.cars.length,
      c = playerCar(id, type, -294, 233 + (id % 6) * 6, 4, p.id)
    g.cars.push(c)
    p.vehicleIds.push(id)
    this.say('Tersimpan di garasi • Panggil lewat HP')
  }
  callTaxi() {
    let p = this.p,
      g = this.state,
      to = this.target
    if (
      !to ||
      this.ride ||
      this.car ||
      this.inside ||
      g.wanted ||
      this.taxi ||
      this.swim ||
      g.job?.kind === 'race'
    )
      return this.say('Pilih tujuan saat jalan kaki dan bebas patroli.')
    const path = route(p, to).slice(1, -1)
    if (!path.length || dist(p, to) < 25) return this.say('Tujuan sudah dekat')
    if (!this.pay(-45, 'Taksi')) return
    let a = path.shift()
    Object.assign(p, a)
    this.seat = null
    this.taxi = playerCar(777, 1, a.x, a.z, 3, -3)
    this.taxi.way = path
    this.taxi.stop = to
    this.emit('close')
    this.emit('resetView')
  }
  endTaxi() {
    this.taxi = null
    this.emit('resetView')
    this.say('Perjalanan selesai')
  }
  tick(dt, input, low) {
    const g = this.state,
      p = this.p,
      c = this.car
    g.seconds += dt
    g.time += dt * 1.23
    if (g.time >= 1440) {
      g.time -= 1440
      g.day++
    }
    if (g.autoWeather && g.seconds >= g.nextWeather) {
      g.nextWeather = g.seconds + 94
      g.climate = (g.climate + 1) % 5
      this.news('Prakiraan terbaru • ' + weather[g.climate])
      this.say('Cuaca • ' + weather[g.climate])
    }
    let { x, z, yaw, run, brake, phone } = input
    p.battery = clamp(
      p.battery + dt * (this.inside || c?.owner === p.id ? 0.94 : phone ? -0.119 : -0.008),
      0,
      100,
    )
    if (p.alarm != null && Math.floor(g.time) === p.alarm) {
      this.say('Alarm • ' + clock(p.alarm))
      p.alarm = null
      this.emit('fx', 'notify')
    }
    if (g.seconds > 32 && !g.rang) {
      g.rang = true
      this.incoming = { name: 'Suri', end: g.seconds + 14 }
      this.emit('fx', 'notify')
    }
    if (this.incoming && g.seconds > this.incoming.end) {
      p.calls.unshift('Tak terjawab • Suri')
      this.incoming = null
    }
    if (g.seconds >= g.income) {
      g.income = g.seconds + 90
      for (let q of g.people)
        if (q.owns.includes('biz')) {
          account(q, 95, 'Bagi hasil', true)
          this.notify('$95 masuk ke rekening.', 'Koperasi', q)
        }
    }
    this.steer = c ? this.steer + (x - this.steer) * Math.min(1, dt * (x ? 14 : 20)) : x
    if (!c) this.drift = null
    this.braking = brake || (c && c.speed * z < 0)
    this.accident -= dt
    if (this.ride) {
      this.ride.elapsed += dt
      if (this.ride.elapsed >= lapDuration) this.endRide()
    } else if (this.taxi) {
      let b = this.taxi.way[0]
      if (!b) this.endTaxi()
      else {
        let a = Math.atan2(b.x - p.x, p.z - b.z),
          s = 27,
          step = Math.min(dist(p, b), dt * s)
        Object.assign(p, move(p, a, step), { a })
        Object.assign(this.taxi, grid(p.x, p.z), { a, speed: s })
        if (dist(p, b) < 0.15) this.taxi.way.shift()
      }
    } else if (c) {
      let b = drive(c, z, this.steer, brake, this.wet, dt, input.boost)
      const bike = c.type === 5
      let hit =
        this.state.cars.find(
          (k) =>
            c !== k &&
            dist(b, k) < (bike ? 0.77 : 1.145) + (k.type === 5 ? 0.77 : 1.145) &&
            dist(b, k) < dist(c, k),
        ) || this.people.traffic.find((k) => dist(b, k) < (bike ? 1.97 : 2.65) && dist(b, k) < dist(c, k))
      const offRoad = c.type === 4 ? b.x < 41.6 || b.x > 137 || Math.abs(b.z) > 419 : !onLand(b.x, b.z)
      const crash = offRoad || hit || this.world.blocked(b.x, b.z, bike ? 0.62 : 1.28)
      scoreDrift(this, c, dt, brake, crash)
      if (crash) {
        c.boosting = false
        const v = Math.abs(c.speed)
        if (this.accident <= 0 && v > 3.8 && c.type !== 4) {
          this.accident = 0.7
          c.damage = clamp(c.damage + v * 0.84, 0, 100)
          let harm = v * 0.46
          p.hp -= Math.max(0, harm - p.armor)
          p.armor = Math.max(0, p.armor - harm)
          this.emit('fx', 'crash')
          if (hit && v > 6) {
            this.heat()
            if (hit.mesh) hit.stop = 2.4
          } else this.say('Benturan • Kondisi ' + Math.round(100 - c.damage) + '%')
        }
        c.speed *= -0.21
        c.angle = c.a
      } else Object.assign(c, b)
      Object.assign(p, grid(c.x, c.z), { a: c.a })
      this.pace = 0
    } else if (!this.seat) {
      let h = this.here,
        speed = Math.min(1, Math.hypot(x, z)) * (this.swim ? 3.75 : this.crouch ? 1.93 : run ? 8.45 : 4.28)
      this.pace = speed
      this.vy -= 14 * dt
      this.y += this.vy * dt
      if (this.y <= 0) {
        this.y = this.vy = 0
      }
      if (speed > 0.01) {
        let a = yaw + Math.atan2(x, z),
          b = move(h, a, speed * dt)
        h.a += turn(h.a, a) * Math.min(1, dt * 16)
        const ok = (x, z) =>
          this.inside
            ? Math.abs(x) < 6.33 &&
              Math.abs(z) < 5.93 &&
              !(x < -1.7 && z < -3.69) &&
              !(x > 2.1 && z < -3.68) &&
              !(x > 5.22 && Math.abs(z - 2) < 1.98) &&
              !(x < -4.99 && Math.abs(z - 2) < 2.11) &&
              !(Math.hypot(x + 3.61, z + 2.17) < 1.04)
            : inBounds(x, z) &&
              !this.world.blocked(x, z, 0.29, this.y) &&
              !g.cars.some((k) => dist(k, { x, z }) < 1.22 && dist(k, { x, z }) < dist(k, h))
        if (ok(b.x, h.z)) h.x = b.x
        if (ok(h.x, b.z)) h.z = b.z
      }
      this.swim = !this.inside && !onLand(p.x, p.z)
      let phase = this.walk
      this.walk += dt * (speed > 0 ? 6 + speed * 0.95 : 1.77)
      if (!this.y && speed > 0 && Math.floor(phase / PI) !== Math.floor(this.walk / PI))
        this.emit('fx', this.swim ? 'splash' : 'step')
    }
    this.copDistance = this.people.update(g, p, dt, low)
    if (g.wanted) {
      let d = this.copDistance
      g.escape = clamp(g.escape + (d > 24 ? dt : -dt * 0.72), 0, 15)
      this.bust = clamp(this.bust + (d < 4.2 && Math.abs(c?.speed || 0) < 3 ? dt : -dt * 2), 0, 4)
      if (this.bust >= 4) this.bail('Tertangkap')
      else if (g.escape >= 8 + g.wanted) {
        g.wanted = 0
        g.escape = 0
        this.bust = 0
        this.say('Aman • Pencarian berakhir')
        this.news('Patroli mengakhiri pencarian di ' + district(p))
      }
    }
    if (p.hp <= 0) this.bail('Perawatan')
    if (!this.inside) {
      if (g.route && dist(p, g.route) < 4.65) {
        g.route = null
        this.say('Sampai di tujuan')
      }
      rings.forEach((v, i) => {
        if (!g.found.includes(i) && dist(p, v) < 2.17) {
          g.found.push(i)
          this.pay(105, 'Koin')
          this.say('Koin teluk  ' + g.found.length + ' / 6   +$105')
        }
      })
      const job = g.job
      if (job) {
        if (job.kind === 'race') {
          const track = this.track,
            elapsed = track.time - job.left
          if (c) recordFrame(job, c, elapsed)
          job.left -= dt
          if (job.left <= 0) {
            g.job = null
            this.say('Waktu habis • Coba lagi di garis start')
          } else if (c && dist(c, track.points[job.lap]) < 9) {
            job.lap++
            this.emit('fx', 'notify')
            if (job.lap === track.points.length) {
              const time = track.time - job.left,
                best = !g.records[g.track] || time < g.records[g.track].time
              if (best) g.records[g.track] = { time, samples: job.samples, chassis: job.chassis }
              if (g.track === 'race') g.best = g.records.race.time
              this.pay(track.pay, track.title)
              g.job = null
              this.emit(
                'complete',
                (best ? 'Rekor baru' : 'Finis') + ' • ' + time.toFixed(2) + ' dtk  +$' + track.pay,
              )
              this.save(0, true)
            }
          }
        } else if (dist(p, poi[job.to]) < 6) {
          this.pay(235, 'Kurir')
          g.job = null
          this.emit('complete', 'Paket diantar  +$235')
          this.news('Kiriman tiba di ' + poi[job.to].name + '.')
        }
      }
    }
    this.saveClock += dt
    if (this.saveClock > 17 && !this.taxi) {
      this.save(0, true)
      this.saveClock = 0
    }
  }
}
