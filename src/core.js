// Coordinates are in metres. North is -Z and positive heading turns right.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  mix = (a, b, k) => a + (b - a) * k
export const PI = Math.PI,
  TAU = PI * 2,
  turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)),
  dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const move = (p, a, d) => ({ x: p.x + Math.sin(a) * d, z: p.z - Math.cos(a) * d })
export function rng(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export const X = [-384, -288, -192, -96, 0],
  Z = [-384, -288, -192, -96, 0, 96, 192, 288, 384]
export const grid = (x, z) => ({ x, z }),
  nearest = (v, arr) => arr.reduce((a, b) => (Math.abs(v - a) < Math.abs(v - b) ? a : b))
export const river = (z) => z > 125 && z < 163
export const onLand = (x, z) =>
  x >= -423 && x <= 40 && Math.abs(z) < 423 && (!river(z) || Math.abs(x - nearest(x, X)) < 8.1)
export const inBounds = (x, z) => x >= -447 && x <= 138 && Math.abs(z) < 448
export const district = ({ x, z }) =>
  x > 40
    ? 'Selat Safir'
    : river(z)
      ? 'Kali Arus'
      : x < -300
        ? 'Bukit Kawi'
        : z > 206
          ? x < -125
            ? 'Pelabuhan Ranu'
            : 'Taman Selat'
          : x > -45
            ? 'Jalan Laguna'
            : z < -112
              ? 'Pusat Sagara'
              : x < -200
                ? 'Kampung Jati'
                : 'Pasar Senja'
export const clock = (v) =>
  [Math.floor(v / 60) % 24, Math.floor(v) % 60].map((n) => ('0' + n).slice(-2)).join(':')
export const weather = ['Cerah', 'Berawan', 'Gerimis', 'Badai', 'Berkabut']
export const paint = ['#ff372b', '#0bd5c7', '#1e2742', '#ffae13', '#eeeae2', '#934ada', '#ff5d9c']
export const clothes = ['#148e91', '#de4338', '#354477', '#f0ac29', '#232834', '#df71ac']
export const spec = [
  { name: 'Kestrel GT', top: 52, acc: 11, grip: 6, brake: 19, price: 1680 },
  { name: 'Luma SX', top: 38, acc: 8, grip: 8, brake: 17, price: 910 },
  { name: 'Batu 4×4', top: 32, acc: 7, grip: 5.6, brake: 14, price: 1150 },
  { name: 'Sagara Patrol', top: 44, acc: 9, grip: 7, brake: 16, price: 0 },
  { name: 'Arus 22', top: 26, acc: 6.8, grip: 3.4, brake: 9, price: 0 },
  { name: 'Raiden R7', top: 57, acc: 15, grip: 9.2, brake: 22, price: 0 },
]
export const sites = [
  ['start', 'Kios Ombak', 12, -21, 'shop', 'OMBAK'],
  ['loft', 'Studio Nara', -15, 42, 'home', 'AZURE'],
  ['garage', 'Bengkel Timur', -15, -49, 'garage', 'PISTON'],
  ['radio', 'Radio Laguna', -111, -151, 'radio', 'FM 87.2'],
  ['port', 'Gudang Ranu', -207, 238, 'depot', 'RANU 08'],
  ['base', 'Rumah Raka', -303, 51, 'home', 'KAWI'],
  ['store', 'Butik Prisma', -111, 50, 'shop', 'PRISMA'],
  ['clinic', 'Klinik Sagara', -207, -46, 'clinic', 'KLINIK'],
  ['flat', 'Vila Layar', -111, -245, 'flat', 'LAYAR'],
  ['cafe', 'Kedai Surya', -15, 240, 'cafe', 'SURYA'],
  ['court', 'Kantor Kota', -207, -247, 'court', 'SAGARA'],
  ['yard', 'Garasi Barat', -303, -147, 'garage', 'BOLT'],
  ['biz', 'Koperasi Pelaut', -111, 336, 'biz', 'ARUS'],
  ['park', 'Taman Angin', -338, 10, 'park', ''],
  ['pier', 'Bianglala Teluk', 12, -91, 'pier', ''],
  ['race', 'Sprint Teluk', 3, 87, 'race', ''],
  ['hill', 'Kebun Kawi', -377, -333, 'park', ''],
  ['harbor', 'Mercusuar', 13, 355, 'pier', ''],
  ['square', 'Plaza Kaca', -188, -188, 'park', ''],
  ['jetty', 'Muara Utara', 11, 110, 'pier', ''],
  ['dock', 'Perahu Arus', 39, 44, 'dock', ''],
].map(([id, name, x, z, kind, sign]) => ({ id, name, x, z, kind, sign, inside: !!sign }))
export const poi = Object.fromEntries(sites.map((s) => [s.id, s]))
export const rings = [
  grid(-104, -32),
  grid(-328, 206),
  grid(-9, -310),
  grid(-183, 345),
  grid(23, 26),
  grid(-388, 66),
]
export const race = [
  'race',
  grid(2, 192),
  grid(-96, 192),
  grid(-96, 94),
  grid(-96, 0),
  grid(0, 0),
  'race',
].map((v) => poi[v] || v)
export const story = [
  {
    name: 'Paket hilang',
    person: 0,
    at: 'start',
    verb: 'Temui Suri di Kios Ombak',
    speaker: 'Suri',
    line: 'Kapal ayahmu nggak tenggelam, Nar. Ini salinan manifesnya. Ada satu peti berstempel kota. Minta Raka periksa gudang delapan.',
    pay: 160,
  },
  {
    name: 'Gudang delapan',
    person: 1,
    at: 'port',
    verb: 'Cek segel di Gudang Ranu',
    speaker: 'Raka',
    line: 'Nomor segel sama. Mereka bawa obat klinik ke gudang pribadi. Gue ambil kartu rekamannya. Ada mobil patroli di luar!',
    pay: 280,
  },
  {
    name: 'Putus jejak',
    person: 1,
    at: 'garage',
    verb: 'Lolos dari kejaran, ke bengkel',
    speaker: 'Raka',
    line: 'Kartu aman di loker bengkel. Nar, kunci ruang siaran ada di jaket lo. Suri mau kita sebut nama pejabatnya.',
    pay: 340,
  },
  {
    name: 'Siaran terakhir',
    person: 0,
    at: 'radio',
    verb: 'Temui Suri di Radio Laguna',
    speaker: 'Suri',
    line: 'Kalau kita putar semuanya, alamat saksi juga kedengeran. Gimana kalau kita samarkan suara mereka dulu?',
    pay: 500,
  },
]
export function roadNode(p) {
  let x = nearest(p.x, X),
    z = nearest(p.z, Z)
  if (river(p.z) || Math.abs(x - p.x) < Math.abs(z - p.z)) return grid(x, clamp(p.z, -384, 384))
  return grid(clamp(p.x, -384, 0), z)
}
// Shortest rectilinear route on the connected grid, including partial road segments.
export function route(a, b) {
  if (!b) return []
  const u = roadNode(a),
    v = roadNode(b)
  const starts = (p) => (X.includes(p.x) ? Z.map((z) => grid(p.x, z)) : X.map((x) => grid(x, p.z)))
  let paths = []
  if ((u.x === v.x && X.includes(u.x)) || (u.z === v.z && Z.includes(u.z))) paths.push([u, v])
  for (let i of starts(u)) for (let j of starts(v)) paths.push([u, i, grid(i.x, j.z), j, v])
  if (X.includes(u.x) && Z.includes(v.z)) paths.push([u, grid(u.x, v.z), v])
  if (Z.includes(u.z) && X.includes(v.x)) paths.push([u, grid(v.x, u.z), v])
  const len = (p) => p.slice(1).reduce((s, t, i) => s + dist(t, p[i]), 0)
  return [a, ...paths.sort((p, q) => len(p) - len(q) || p.length - q.length)[0], b].filter(
    (p, i, arr) => !i || dist(p, arr[i - 1]) > 0.01,
  )
}
export function playerCar(id, type, x, z, paintIndex, owner = -1, a = 0) {
  return {
    id,
    type,
    x,
    z,
    paint: paintIndex,
    owner,
    a,
    speed: 0,
    damage: 0,
    fuel: 100,
    angle: a,
    lights: false,
    blink: 0,
    boost: 100,
  }
}
export function profile(id) {
  const self = id === 0,
    home = poi[self ? 'loft' : 'base']
  return {
    id,
    name: self ? 'Nara' : 'Raka',
    x: self ? 8.85 : home.x + 1,
    z: self ? 56 : home.z,
    a: 0,
    hp: 100,
    armor: self ? 65 : 80,
    cash: self ? 1250 : 980,
    bank: 650,
    outfit: self ? 0 : 3,
    wear: self ? [0, 4] : [3, 2],
    owns: [home.id],
    kit: 1,
    ledger: [],
    photos: [],
    battery: 89,
    calls: [],
    notes: '',
    messages: [
      {
        from: 'Suri',
        text: self
          ? 'Nar, gue di Kios Ombak. Datang sebelum dermaga tutup.'
          : 'Kalau Nara nelpon, cek Gudang Ranu. Gue temuin dia dulu.',
      },
    ],
    posts: [],
    likes: [],
    wall: 0,
    car: null,
    vehicleIds: [id],
    alarm: null,
  }
}
export function newGame() {
  let cars = [playerCar(0, 0, 6.52, 53.42, 0, 0, -0.043), playerCar(1, 2, -294, 51, 3, 1, PI)]
  for (let i = 0; i < 18; i++)
    cars.push(
      playerCar(
        i + 2,
        i % 3,
        X[i % 5] + (i % 2 ? -6 : 6),
        Z[i % 9] + (i % 2 ? -24 : 26),
        i % 7,
        -1,
        i % 2 ? PI : 0,
      ),
    )
  for (let i = 0; i < 3; i++)
    cars.push(playerCar(cars.length, 4, 42.31, [44, 205, -181][i], i % 2 ? 3 : 1, -3))
  return {
    version: 1,
    time: 17 * 60 + 29,
    day: 1,
    seconds: 0,
    climate: 0,
    autoWeather: true,
    nextWeather: 100,
    active: 0,
    people: [profile(0), profile(1)],
    cars,
    stage: 0,
    bond: 0,
    ending: '',
    wanted: 0,
    escape: 0,
    fines: 0,
    news: ['Radio Laguna kembali mengudara di Sagara Bay.'],
    found: [],
    job: null,
    route: null,
    best: null,
    settings: {
      quality: 'Auto',
      fov: 63,
      sense: 1,
      sound: 0.55,
      music: 0.35,
      sub: true,
      limit: 60,
      shadows: true,
      touch: false,
    },
    income: 0,
  }
}
export function account(p, amount, note, bank = false) {
  let key = bank ? 'bank' : 'cash'
  if (!Number.isFinite(amount) || !Number.isInteger(amount) || p[key] + amount < 0) return false
  p[key] += amount
  p.ledger.unshift({ note, amount, bank })
  p.ledger.length = Math.min(p.ledger.length, 16)
  return true
}
export function transfer(p, n, to) {
  if (!Number.isSafeInteger(n) || n <= 0 || p[to ? 'cash' : 'bank'] < n) return false
  account(p, -n, to ? 'Setor' : 'Tarik', !to)
  account(p, n, to ? 'Setor' : 'Tarik', to)
  return true
}
export function drive(c, gas, steer, handbrake, wet, dt, nitro = false) {
  const sp = spec[c.type],
    braking = c.speed * gas < 0,
    engine = c.damage < 100 && c.fuel > 0
  let force = braking ? sp.brake : engine ? sp.acc * (1 - c.damage * 0.005) : 0
  const bike = c.type === 5
  c.boost ??= 100
  if (c.boost >= 30) c.locked = false
  c.boosting = !!(
    nitro &&
    gas > 0.15 &&
    !braking &&
    !handbrake &&
    engine &&
    c.type !== 4 &&
    !c.locked &&
    c.boost > 0
  )
  c.boost = clamp(c.boost + (c.boosting ? -24 : 6) * dt, 0, 100)
  if (c.boost === 0) c.locked = true
  c.speed += gas * force * dt * (c.boosting ? 1.93 : 1)
  if (!gas || handbrake || !engine)
    c.speed -= Math.sign(c.speed) * Math.min(Math.abs(c.speed), dt * (handbrake ? 13 : 3.6))
  const top = sp.top * (1 - 0.0042 * c.damage)
  c.speed = clamp(
    c.speed,
    -11,
    c.boosting ? top * 1.28 : Math.max(top, c.speed - Math.min(19 * dt, Math.max(0, c.speed - top))),
  )
  const pace = Math.abs(c.speed)
  c.a +=
    ((steer * Math.sign(c.speed) * Math.min(1, pace / 4) * (bike ? 2.84 : c.type === 4 ? 2.15 : 2.46)) /
      (1 + pace * 0.027)) *
    dt *
    (handbrake ? 1.33 : 1)
  c.angle += turn(c.angle, c.a) * Math.min(1, dt * (handbrake && !bike ? 1.65 : sp.grip * (1 - wet * 0.32)))
  c.travel = (c.travel || 0) + c.speed * dt
  if (c.type !== 4) c.fuel = Math.max(0, c.fuel - pace * dt * 0.006)
  return move(c, c.angle, c.speed * dt)
}
export function safeState(s) {
  return (
    s?.version === 1 &&
    [0, 1].includes(s.active) &&
    Array.isArray(s.people) &&
    s.people.length === 2 &&
    s.people.every(
      (p) => Number.isFinite(p.x) && Number.isFinite(p.z) && p.cash >= 0 && Array.isArray(p.photos),
    ) &&
    Array.isArray(s.cars) &&
    s.cars.every((c) => spec[c.type] && Number.isFinite(c.x) && Number.isFinite(c.z)) &&
    s.stage >= 0 &&
    s.stage <= story.length &&
    s.settings?.fov >= 45 &&
    s.settings?.fov <= 100
  )
}
