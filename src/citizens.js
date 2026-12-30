import {
  grid,
  PI,
  rng,
  clamp,
  dist,
  move,
  X,
  Z,
  roadNode,
  route,
  turn,
  nearest,
  playerCar,
  onLand,
  river,
} from './core.js'
import { carMesh, person } from './models.js'
import { V, group, box, glow, oval, rod, bake } from './art.js'
export const names = [
  'Rin',
  'Tono',
  'Dara',
  'Adi',
  'Tari',
  'Deni',
  'Yuni',
  'Imam',
  'Yuli',
  'Rio',
  'Jani',
  'Bima',
]
const sayings = [
  'Pernah lihat enam koin emas di sekeliling teluk?',
  'Kalau mau nyebrang kali, lewat jembatan aja.',
  'Gerimis gini paling pas makan di Kedai Surya.',
  'Radio Laguna lagi cari bukti soal kapal yang hilang.',
  'Pasang GPS dari ponsel. Taksi bisa jemput di jalan.',
  'Sprint dimulai di selatan kios, dekat lampu merah.',
  'Harga vila di utara udah naik lagi.',
  'Di rumah lo bisa istirahat sekalian isi daya.',
]
export function citizens(scene, coast) {
  const rand = rng(594),
    ped = [],
    traffic = [],
    cops = []
  for (let i = 0; i < 22; i++) {
    let mesh = person(scene, i % 4, i % 6, true)
    mesh.root.visible = false
    ped.push({
      name: names[i % 12],
      i,
      mesh,
      x: 1000,
      z: 1000,
      wait: 0,
      flee: 0,
      seen: false,
      y: 0,
      phase: rand() * 5,
    })
  }
  function reset(n, p, first) {
    let side = rand() > 0.5 ? 1 : -1
    let bx = nearest(p.x + (rand() - 0.5) * 114, X),
      bz = nearest(p.z + (rand() - 0.5) * 140, Z)
    let offset = 9.5 + rand() * 2.78
    n.vertical = !!(first || bx === 0 || rand() > 0.43)
    n.x = n.vertical ? bx + side * offset : clamp(p.x + rand() * 114 - 57, -374, -18)
    n.z = n.vertical ? clamp(p.z + rand() * 148 - 74, -384, 384) : bz + side * offset
    if (first) {
      n.x = [11.95, -11.11, 9.48, 12.24][n.i]
      n.z = [32, 31, 14, -11][n.i]
    } else if (dist(n, p) < 15) n.z += 31
    n.dir = rand() < 0.5 ? 1 : -1
    n.seen = false
    n.wait = rand() * 1.42
    n.flee = 0
    n.spawned = true
  }
  for (let i = 0; i < 40; i++) {
    const vertical = i % 2 === 0,
      sign = i % 4 < 2 ? 1 : -1
    const lane = vertical ? X[(i >> 2) % 5] : Z[(i >> 2) % 9]
    let off = rand() * 660 - 339
    const car = playerCar(
      i + 50,
      i === 4 ? 3 : i % 3,
      vertical ? lane + sign * 2.34 : -178 + off * 0.55,
      vertical ? off : lane + sign * 2.34,
      i % 7,
      -2,
      (vertical ? 0 : PI / 2) + (sign < 0 ? PI : 0),
    )
    car.vertical = vertical
    car.sign = sign
    car.lane = lane
    car.cruise = 8 + rand() * 6
    car.stop = 0
    if (i === 0) car.z = 38
    if (i === 20) car.z = -49
    if (i === 4 || i === 24) {
      car.lane = 0
      car.x = 2.34
      car.z = i === 4 ? 200 : 126
    }
    if (i === 2) car.z = 7
    car.mesh = carMesh(scene, car, true)
    traffic.push(car)
  }
  for (let i = 0; i < 4; i++) {
    let c = playerCar(200 + i, 3, 0, 0, 4, -2)
    c.live = false
    c.mesh = carMesh(scene, c, true)
    c.mesh.root.visible = false
    cops.push(c)
  }
  let heli = group(scene),
    rotor = group(heli)
  oval(heli, '#1b2a42', 0, 0, 0, 1.2, 1.3, 2.4)
  oval(heli, '#527482', 0, 0.04, -1.27, 1.14, 1.08, 1.36)
  rod(heli, '#19355d', [0, 0, 1.5], [0, 0.45, 6], 0.6, 0.16)
  box(heli, '#30588d', 0, 0.92, 5.85, 0.11, 1.65, 0.85)
  for (let s of [-1, 1]) {
    box(heli, '#222634', s * 1.1, -1.51, 0, 0.09, 0.102, 3.8)
    rod(heli, '#222634', [0, -0.6, 0], [s * 1.1, -1.52, 0], 0.084)
  }
  box(rotor, '#232a3e', 0, 1.57, 0, 10, 0.062, 0.28)
  box(rotor, '#232a3e', 0, 1.57, 0, 0.28, 0.062, 10)
  heli.visible = false
  function chat(n) {
    const s = n.seen
      ? 'Eh, ketemu lagi! Jaga diri di jalan.'
      : sayings[(n.i + Math.floor(rand() * 4)) % sayings.length]
    n.seen = true
    n.wait = 4.8
    return n.name + '  /  ' + s
  }
  let prev = 0
  function update(g, p, dt, low) {
    const t = g.seconds,
      night = g.time < 360 || g.time >= 1260
    for (let n of ped) {
      if (n.i >= (night ? 9 : low ? 13 : 22)) {
        n.mesh.root.visible = false
        continue
      }
      if (dist(n, p) > 102) reset(n, p, n.i < 4 && !n.spawned && t < 1)
      let d = dist(n, p),
        walking = n.wait <= 0
      if (d < 5 && p.car != null && Math.abs(g.cars[p.car].speed) > 6) n.flee = 2
      n.flee -= dt
      n.wait -= dt
      const speed = n.flee > 0 ? 4.5 : walking ? 1.07 + (n.i % 4) * 0.18 + (g.climate >= 2 ? 0.71 : 0) : 0
      n.a = (n.vertical ? 0 : PI / 2) + (n.dir < 0 ? PI : 0)
      let b = move(n, n.a, speed * dt)
      if (
        !onLand(b.x, b.z) ||
        coast.blocked(b.x, b.z, 0.54) ||
        Math.abs(b.z) > 396 ||
        b.x < -395 ||
        b.x > 16
      ) {
        n.dir *= -1
        n.wait = 0.41
        if (coast.blocked(n.x, n.z, 0.25) || !onLand(n.x, n.z)) n.x = 999
      } else if (d > 0.87) Object.assign(n, b)
      if (walking && rand() < dt * 0.067) n.wait = 1 + rand() * 3
      n.phase += dt * (speed > 0 ? 4.3 + speed * 2 : 0.87)
      let m = n.mesh
      m.root.visible = d < (low ? 41 : 73)
      if (m.root.visible) {
        m.root.position.set(n.x, 0.119, n.z)
        m.root.rotation.y = -n.a
        m.pose(n.phase, speed * 1.59, false, false, !walking && n.i % 2 === 0)
      }
    }
    for (let c of traffic) {
      const { vertical: v, sign: s, lane } = c
      const axis = v ? 'z' : 'x',
        limits = v ? [-380, 380] : [-382, -2],
        k = c[axis],
        dir = v ? -s : s
      let stop = c.stop > 0
      c.stop -= dt
      let inter = nearest(k, v ? Z : X),
        delta = (inter - k) * dir
      if (delta > 10.9 && delta < 16)
        stop = stop || coast.green(v ? lane : inter, v ? inter : lane, t) !== v
      for (let b of traffic)
        if (
          b !== c &&
          b.vertical === v &&
          b.lane === lane &&
          b.sign === s &&
          (b[axis] - k) * dir > 0 &&
          (b[axis] - k) * dir < 6.3
        )
          stop = true
      if (dist(p, c) < 8 && dist(move(c, c.a, 3.4), p) < 3.92) stop = true
      c.speed = clamp(c.speed + (stop ? -19 : 4.9) * dt, 0, c.cruise * (g.climate === 3 ? 0.71 : 1))
      c[axis] += c.speed * dir * dt
      c.travel = (c.travel || 0) + c.speed * dt
      if (c[axis] < limits[0] || c[axis] > limits[1]) {
        c[axis] = clamp(c[axis], ...limits)
        c.sign = -s
        c.a += PI
        c[v ? 'x' : 'z'] = lane - s * 2.34
      }
      c.mesh.root.visible = dist(p, c) < (low ? 88 : 152)
      if (c.mesh.root.visible) c.mesh.setPose(t, 0, stop)
    }
    let nearestCop = Infinity
    for (let [i, c] of cops.entries()) {
      if (i >= g.wanted) {
        c.mesh.root.visible = c.live = false
        continue
      }
      if (!c.live) {
        let b = roadNode(p)
        if (X.includes(b.x)) b.z = clamp(b.z + (b.z > 300 ? -1 : 1) * (43 + 17 * i), -384, 384)
        else b.x = clamp(b.x + (b.x > -130 ? -1 : 1) * (47 + 17 * i), -384, 0)
        Object.assign(c, b)
        c.live = true
        c.speed = 0
        c.next = 0
      }
      let d = dist(p, c)
      if (d < nearestCop) nearestCop = d
      if (t >= c.next || !c.to || dist(c, c.to) < 1.5) {
        c.next = t + 0.67
        c.to = d < 24 ? p : route(c, p).find((v) => dist(v, c) > 2.3) || p
      }
      let a = Math.atan2(c.to.x - c.x, c.z - c.to.z)
      c.a += turn(c.a, a) * clamp(dt * 6)
      c.speed = d < 3.1 ? 0 : Math.min(c.speed + dt * 7.5, 10 + g.wanted * 3)
      let b = move(c, c.a, c.speed * dt)
      if (!coast.blocked(b.x, b.z, 0.77) && onLand(b.x, b.z)) Object.assign(c, b)
      else {
        c.a += dt * 4
        c.next = 0
        c.speed = 2
      }
      c.mesh.root.visible = d < 134
      c.mesh.setPose(t)
    }
    heli.visible = g.wanted >= 4
    if (heli.visible) {
      heli.position.set(p.x + 21 * Math.sin(t * 0.44), 17, p.z + 21 * Math.cos(t * 0.44))
      heli.rotation.y = t * 0.44
      rotor.rotation.y = t * 31
    }
    return nearestCop
  }
  return { ped, chat, traffic, cops, update }
}
