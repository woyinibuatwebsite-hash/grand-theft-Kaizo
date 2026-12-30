import {
  T,
  group,
  box,
  oval,
  cyl,
  rod,
  polygon,
  bake,
  tex,
  place,
  grain,
  glow,
  model,
  label,
  blob,
  mat,
  V,
} from './art.js'
import { X, Z, PI, TAU, sites, rings, rng, clamp, dist, nearest, river } from './core.js'
const concrete = '#e7d6c4',
  iron = '#38415a',
  wood = '#a76043',
  white = '#fff5db'
const walls = ['#e3bcab', '#ffddaa', '#e5e2ce', '#e0988c', '#bce1db', '#def1f1', '#f6ce91', '#f6b8a2']
const signs = [
  'SOLAR',
  'KAIZO',
  'LUNA',
  'PALMA',
  'RAYA',
  'CINEMA',
  'NOVA',
  'DELI',
  'SELAT',
  'KOPI',
  'SWIM',
  'OASIS',
  'PANTAI',
  'SENJA',
]
const pop = ['#ef615e', '#0d8d99', '#2c3454', '#db6282', '#e79041', '#38788d']
const leafs = ['#277655', '#2e9a68', '#488752', '#277355', '#52a352', '#25675a']
export function buildCoast(scene) {
  const root = group(scene),
    rand = rng(2967),
    pick = (a) => a[(rand() * a.length) | 0],
    solids = [],
    chunks = [],
    seats = [],
    lamps = [],
    signals = [],
    sails = []
  const asphalt = grain('#424353', 10),
    pave = grain('#c8bcae', 3, 5),
    sand = grain('#ffe0af', 4),
    lawn = grain('#76a36c', 4)
  let facade = []
  for (let i = 0; i < 5; i++) {
    let map = tex(512, 512, (k, w, h) => {
      k.fillStyle = ['#8096a9', '#4e7291', '#405673', '#39647a', '#658b97'][i]
      k.fillRect(0, 0, w, h)
      for (let j = 0; j < 12; j++)
        for (let l = 0; l < 8; l++) {
          let x = l * 64,
            y = j * 43
          k.fillStyle =
            rand() < 0.09 ? '#ffe0a7' : rand() < 0.32 ? 'rgba(22,28,53,.42)' : 'rgba(230,213,201,.15)'
          k.fillRect(x + 2, y, 60, 40)
          k.fillStyle = '#232e4d66'
          k.fillRect(x, y, 64, 5)
          k.fillRect(x, y, 3, 42)
          k.fillStyle = '#fff3d483'
          k.fillRect(x, y + 38, 64, i % 2 ? 4 : 2)
          k.fillRect(x + 3, y, 1.5, 42)
          if (rand() < 0.33) k.fillRect(x + 4, y + 4, rand() * 28, 34)
        }
    })
    facade.push(new T.MeshStandardMaterial({ map, emissiveMap: map, roughness: 0.33, metalness: 0.09 }))
  }
  const poolMap = tex(128, 128, (k) => {
    let gr = k.createRadialGradient(64, 64, 1, 64, 64, 64)
    gr.addColorStop(0, '#ffeeac')
    gr.addColorStop(0.52, 'rgba(255,180,91,.35)')
    gr.addColorStop(1, 'rgba(250,156,80,0)')
    k.fillStyle = gr
    k.fillRect(0, 0, 128, 128)
  })
  const poolMat = new T.MeshBasicMaterial({
    map: poolMap,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  const neon = new T.SpriteMaterial({
    map: poolMap,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const pools = new T.PlaneGeometry(12.4, 12.4)
  function block(x, z, w, d, h = 40) {
    solids.push({ x, z, w: w / 2, d: d / 2, h })
  }
  function chunk(x, z, range, callback, shadow = true) {
    let g = group(root, x, 0, z)
    callback(g)
    bake(g, shadow)
    chunks.push({ x, z, g, range })
    return g
  }
  // Palm crowns have an arched spine, folded edges and separated tips.
  function palm(g, x, z, h = 8) {
    let a = rand() * 6,
      dx = Math.sin(a) * 0.63,
      dz = Math.cos(a) * 0.63
    let p = group(g, x, 0, z)
    rod(p, '#936047', [0, 0, 0], [dx * 0.29, h * 0.48, dz * 0.29], h * 0.038, h * 0.026)
    rod(p, '#ac7151', [dx * 0.29, h * 0.48, dz * 0.29], [dx, h, dz], h * 0.026, h * 0.017)
    for (let i = 0; i < 7; i++)
      cyl(
        p,
        i % 2 ? '#694a3a' : '#81583f',
        dx * (0.45 + (0.55 * i) / 7),
        h * (0.63 + i * 0.052),
        dz * (0.45 + (0.55 * i) / 7),
        h * (0.026 - i * 0.0009),
        0.089,
        h * 0.019,
        6,
      )
    for (let j = 0; j < 12; j++) {
      let b = a + j * 2.39,
        r = h * (0.31 + rand() * 0.176),
        up = (j % 4) * 0.076,
        verts = []
      let pt = (f, k, y) => [
        dx + r * f * Math.cos(b) + Math.sin(b) * k,
        h + h * ((up + 0.18) * f - 0.38 * f * f + y),
        dz + r * f * Math.sin(b) - Math.cos(b) * k,
      ]
      for (let s of [-1, 1])
        for (let i = 0; i < 7; i++) {
          let f = i / 7,
            e = (i + 1) / 7,
            w = (q) => s * Math.sin(q * PI) ** 0.55 * h * 0.052
          let a = pt(f, 0, 0),
            b = pt(e, 0, 0),
            c = pt(f + 0.077, w(f), -0.045),
            d = pt(e + 0.05, w(e), -0.053)
          verts.push(a, b, d, a, d, c)
        }
      polygon(p, pick(leafs), verts)
    }
    oval(p, '#555c39', dx, h - 0.12, dz, 0.32, 0.51, 0.32, 6)
  }
  function tree(g, x, z, s = 1) {
    cyl(g, '#715749', x, 1.8 * s, z, 0.24 * s, 3.6 * s, 0.16 * s, 6)
    for (let j = 0; j < 4; j++)
      oval(
        g,
        pick(leafs),
        x + Math.sin(2 * j) * s,
        (3.64 + rand() * 1.8) * s,
        z + Math.cos(2 * j) * s,
        1.9 * s,
        2.43 * s,
        1.8 * s,
        6,
      )
  }
  function bench(g, x, z, yaw = 0) {
    let p = group(g, x, 0, z)
    p.rotation.y = yaw
    for (let s of [-1, 1]) box(p, iron, s * 0.757, 0.32, 0, 0.095, 0.49, 0.529)
    for (let i = 0; i < 4; i++) box(p, wood, 0, 0.563, i * 0.143 - 0.222, 2.06, 0.073, 0.134)
    for (let i = 0; i < 2; i++) box(p, wood, 0, 0.79 + 0.179 * i, -0.257, 2.06, 0.15, 0.077)
    seats.push({ x: x + g.position.x, z: z + g.position.z, a: PI - yaw })
  }
  function lamp(g, x, z, s) {
    cyl(g, iron, x, 3.13, z, 0.084, 6.26, 0.052, 7)
    cyl(g, iron, x, 0.41, z, 0.158, 0.77, 0.122)
    rod(g, iron, [x, 5.78, z], [x + s * 0.78, 6.72, z], 0.067)
    box(g, iron, x + s * 1.13, 6.74, z, 0.86, 0.092, 0.282)
    box(g, glow('#fff4c3'), x + s * 1.13, 6.68, z, 0.715, 0.066, 0.235)
    let lampSet = group(g, x + s * 1.13, 0, z)
    let pool = model(lampSet, pools, poolMat, 0, 0.152, 0)
    pool.rotation.x = -PI / 2
    pool.castShadow = false
    let halo = place(lampSet, new T.Sprite(neon), 0, 6.63, 0)
    halo.scale.set(3.14, 2.29, 1)
    lamps.push({ g: lampSet, x: g.position.x + x, z: g.position.z + z })
  }
  function building(x, z, w, d, h, s = null, bay = false) {
    block(x, z, w, d, h)
    let wall = pick(walls),
      awning = pick(pop),
      high = h > 31,
      hotel = bay && h > 12
    chunk(x, z, 520, (g) => {
      box(g, wall, 0, h / 2, 0, w, h, d)
      box(g, concrete, 0, h + 0.17, 0, w + 0.78, 0.36, d + 0.76)
      if (high || hotel) {
        box(g, pick(walls), 0, h + 0.987, 0, w * 0.61, 1.62, d * 0.68)
        box(g, iron, 0, h + 1.978, 0, 5, 1.38, 3.09)
      }
      if (high) {
        box(g, pick(facade), 0, h * 0.5 + 2, 0, w + 0.16, h - 5, d + 0.16)
        for (let u of [-1, 1])
          for (let v of [-1, 1])
            box(g, wall, u * (w * 0.5 - 0.52), h / 2, v * (d * 0.5 - 0.52), 1.48, h + 1, 1.48)
        for (let y = 8; y < h - 1; y += 10) box(g, wall, 0, y, 0, w + 0.62, 0.36, d + 0.62)
        if (rand() < 0.4) {
          cyl(g, iron, 0, h + 5, 0, 0.14, 8)
          cyl(g, glow('#f23254'), 0, h + 9, 0, 0.21, 0.52)
        }
      } else {
        for (let y = 5.7; y < h - 0.56; y += 3.4) {
          box(g, '#547384', 0, y, 0, w + 0.08, 1.71, d + 0.08)
          if (hotel || rand() < 0.36) {
            box(g, concrete, 0, y - 0.99, 0, w + 1.35, 0.27, d + 1.32)
            box(g, awning, 0, y - 0.43, 0, w + 1.38, 0.075, d + 1.36)
          }
        }
        for (let u = -0.45; u <= 0.47; u += 0.148) {
          box(g, wall, 0, h / 2, u * d, w + 0.17, h, 0.47)
          box(g, wall, u * w, h / 2, 0, 0.46, h, d + 0.17)
        }
      }
      box(g, '#24364e', 0, 1.69, 0, w + 0.14, 3.12, d + 0.14)
      box(g, wall, 0, 3.74, 0, w + 0.5, 1.13, d + 0.5)
      for (let f of [-1, 1])
        for (let v of [-1, 1]) box(g, concrete, f * w * 0.48, 1.84, v * d * 0.48, 0.99, 3.78, 0.99)
    })
    chunk(x, z, 143, (g) => {
      for (let f of [-1, 1]) {
        let side = group(g, f * w * 0.5, 0, 0)
        side.rotation.y = (f * PI) / 2
        for (let i = -d * 0.47; i < d * 0.5; i += 3.05) {
          box(side, '#dee0ce', i, 1.58, 0.111, 0.107, 3.12, 0.125)
          box(side, '#75919a', i + 1.44, 1.38, 0.09, 2.68, 2.27, 0.03)
          box(side, '#4c6071', i + 1.44, 0.704, 0.11, 2.68, 0.934, 0.044)
        }
        box(side, awning, 0, 3.15, 0.774, d - 0.89, 0.15, 1.91, 0, 0, 0.207)
        box(side, awning, 0, 2.89, 1.718, d - 0.87, 0.313, 0.074)
        if (bay || s)
          for (let j = -d * 0.44; j < d * 0.44; j += 1.49) {
            box(side, white, j, 3.19, 0.774, 0.58, 0.124, 1.91, 0, 0, 0.207)
            box(side, white, j, 2.89, 1.764, 0.58, 0.315, 0.053)
          }
        if (f === 1 || rand() < 0.5)
          label(
            side,
            s?.sign || pick(signs),
            0,
            3.959,
            0.292,
            Math.min(9, d - 0.9),
            1.19,
            '#fff2d4',
            awning,
          )
        if (f === 1 && s) {
          box(side, '#141b2e', 0, 1.45, 0.218, 1.94, 2.9, 0.172)
          box(side, '#d5f0e8', 0, 1.39, 0.322, 0.048, 2.77, 0.064)
          for (let q of [-1, 1]) box(side, glow('#91ffe2'), q * 0.98, 1.54, 0.355, 0.06, 2.98, 0.063)
        }
      }
      if (bay) {
        let txt = s?.id === 'loft' ? 'HOTEL' : pick(['SOL', 'AZUR', 'WAVE', 'PALM'])
        let sx = w * 0.5 + 1.03,
          sz = d * 0.38
        box(g, '#252545', sx, 8.39, sz, 1.68, 7.4, 0.62)
        for (let j of [-1, 1]) box(g, glow('#ff6080'), sx + 0.802 * j, 8.39, sz + 0.33, 0.061, 7.28, 0.063)
        for (let i = 0; i < txt.length; i++)
          label(g, txt[i], sx, 11.13 - i * 1.339, sz + 0.343, 1.38, 1.55, '#ffdd9b', null)
        for (let y = 4.6; y < h; y += 6.8) box(g, glow('#ff967b'), 0, y, 0, w + 0.36, 0.079, d + 0.36)
      }
    })
  }
  // Each block has sidewalk cuts, a service alley and distinct land use.
  for (let i = 0; i < X.length - 1; i++)
    for (let j = 0; j < Z.length - 1; j++) {
      let x = X[i] + 48,
        z = Z[j] + 48,
        bay = i === 3,
        rural = i === 0,
        dock = z > 192 && i < 3
      for (let dz of z === 144 ? [-33.5, 33.5] : [0]) {
        let d = z === 144 ? 13 : 80
        chunk(x, z + dz, 310, (g) => {
          box(g, pave, 0, 0.005, 0, 80.58, 0.211, d + 0.49)
          box(g, rural || z === 144 || dock ? lawn : '#b89c8a', 0, 0.084, 0, 71, 0.06, d - 7)
          if (z === 144 || rural) for (let l = -29; l <= 29; l += 14) tree(g, l, 0, rand() + 0.92)
        })
      }
      if (z === 144) continue
      let s = sites.find((s) => s.inside && s.x === x + 33 && Math.abs(s.z - z) < 46)
      if (rural) {
        if (s) building(s.x - 9, s.z, 16, 20, 8, s)
        chunk(x, z, 240, (g) => {
          for (let i = 0; i < 13; i++) tree(g, rand() * 54 - 29, rand() * 64 - 32, rand() + 0.92)
          for (let i = 0; i < 5; i++) box(g, '#466345', -14 + i * 4, 0.48, -16, 1.98, 0.72, 26)
          if (z < 0) {
            cyl(g, concrete, -19, 6, -20, 2.43, 12)
            cyl(g, '#ad4b48', -19, 13, -20, 2.74, 2, 0.18)
          }
          bench(g, -4, 30)
        })
        continue
      }
      if (dock) {
        let sx = x + 33,
          sz = s?.z || z + 13
        building(sx - 15, sz, 28, 31, 9, s)
        chunk(x, z, 280, (g) => {
          for (let k = 0; k < 5; k++)
            for (let l = 0; l < 3; l++) {
              let cx = -31 + k * 6,
                cz = -22 + l * 18
              box(g, pick(pop), cx, 1.83, cz, 4, 3.61, 13)
              block(x + cx, z + cz, 4, 13, 3.7)
              for (let q = -5; q < 6; q += 2) box(g, iron, cx, 1.83, cz + q, 4.17, 3.68, 0.145)
            }
          box(g, '#e98c3f', -14, 10, 27, 2.24, 20, 2.24)
          box(g, '#e98c3f', 0, 19, 27, 41, 1.14, 1.38)
          rod(g, iron, [-14, 24, 27], [20, 19, 27], 0.16)
          rod(g, iron, [-14, 24, 27], [-14, 18, 27], 0.27)
          rod(g, iron, [16, 19, 27], [16, 7, 27], 0.1)
        })
        continue
      }
      let center = !bay && z < -96
      for (let u of [-1, 1])
        for (let v of [-1, 1]) {
          let w = 23 + rand() * 9,
            d = 21 + rand() * 10
          let match = u === 1 && s && Math.sign(s.z - z || 1) === v ? s : null
          let cx = u === 1 ? x + 34 - w / 2 : x - 34 + w / 2,
            cz = z + v * 17.8
          if (match) {
            cx = match.x - 1 - w / 2
            cz = match.z
            d = 24
          } else if (u === 1 && s) {
            d = 15
            cz = z + v * 27
          }
          let h = center ? 32 + rand() * 56 : bay ? 11 + rand() * 17 : 7 + rand() * 16
          if (bay && z === 48 && u > 0) h = match ? 17 : 11
          building(cx, cz, w, d, h, match, bay && u === 1)
        }
      chunk(x, z, 152, (g) => {
        for (let s of [-1, 1]) {
          for (let k of [-27, -6, 23]) {
            if (s === 1 && sites.some((b) => Math.abs(b.z - z - k) < 3 && Math.abs(b.x - x - 33) < 2))
              continue
            if (bay || k > 0) palm(g, 37 * s, k, 6.6 + rand() * 4.45)
            else tree(g, 37 * s, k, 0.93)
          }
          lamp(g, 39 * s, 13, s)
          bench(g, 5, 37 * s, s < 0 ? 0 : PI)
        }
      })
    }
  // Continuous collision surface on the road network. Road texture uses world-scale UVs.
  const roadGeo = new T.PlaneGeometry(864, 864)
  let road = place(root, new T.Mesh(roadGeo, asphalt), -192, -0.026, 0)
  road.rotation.x = -PI / 2
  road.receiveShadow = true
  asphalt.map.repeat.set(126, 126)
  // Cut the road into land slabs around the channel.
  road.scale.set(464 / 864, 548 / 864, 1)
  road.position.z = -149
  let south = road.clone()
  south.scale.y = 260 / 864
  south.position.z = 293
  root.add(south)
  for (let x of X)
    for (let z of Z) {
      chunk(
        x,
        z,
        223,
        (g) => {
          for (let k of [0, 1]) {
            let r = group(g)
            r.rotation.y = k ? PI / 2 : 0
            let next = k ? x < 0 : z < 384
            if (!next) continue
            if (z === 96 && !k) {
              box(r, asphalt, 0, -0.2, 48, 16.6, 0.36, 44)
              for (let s of [-1, 1]) {
                box(r, concrete, s * 8, 0.44, 48, 0.28, 0.95, 39)
                for (let m = 1; m < 6; m++) box(r, iron, s * 8, 1, 24 + 8 * m, 0.19, 1.91, 0.23)
                for (let h of [1.24, 1.79]) box(r, '#3f8287', s * 8, h, 48, 0.138, 0.124, 40)
                block(x + s * 8, 144, 0.28, 39, 1.9)
              }
            }
            for (let s of [-1, 1]) {
              box(r, '#efc872', s * 0.144, -0.009, 48, 0.098, 0.012, 74)
              box(r, '#efe5d1', s * 7.4, -0.008, 48, 0.125, 0.012, 73)
              for (let q = 16; q <= 82; q += 6) box(r, '#e5dbce', s * 4.45, -0.005, q, 0.1, 0.013, 2.3)
              for (let e of [9.6, 86.4])
                for (let i = 0; i < 6; i++)
                  box(r, '#efebe5', s * (i * 1.18 + 0.64), -0.008, e, 0.609, 0.017, 2.08)
              box(r, '#ecece6', s * 2.21, -0.007, s > 0 ? 11.48 : 84.52, 4.34, 0.016, 0.193)
            }
          }
        },
        false,
      )
      if (x === -384 || z === 384 || z === -384) continue
      chunk(x, z, 116, (g) => {
        for (let s of [-1, 1]) {
          cyl(g, iron, s * 7.98, 2.61, s * 8.19, 0.076, 5.22)
          box(g, iron, s * 5.23, 5.128, s * 8.19, 5.54, 0.108, 0.104)
          box(g, iron, s * 2.66, 4.794, s * 8.19, 0.497, 1.23, 0.368)
        }
      })
      let sig = group(root, x, 0, z),
        red = new T.MeshBasicMaterial(),
        green = new T.MeshBasicMaterial()
      for (let s of [-1, 1]) {
        oval(sig, red, s * 2.66, 5.08, s * 8.432, 0.146, 0.146, 0.085, 6)
        oval(sig, green, s * 2.66, 4.49, s * 8.432, 0.146, 0.146, 0.085, 6)
      }
      signals.push({ x, z, sig, red, green })
    }
  // Seafront, kiosks, bathing huts, arcade wheel, island chain.
  for (let z = -384; z <= 384; z += 48) {
    if (z === 144) continue
    let size = [96, 192].includes(z) ? 53 : 48.05,
      off = z === 96 ? 2.5 : z === 192 ? -2.5 : 0
    chunk(0, z + off, 290, (g) => {
      box(g, pave, 12.1, 0.003, 0, 8.81, 0.212, size)
      box(g, sand, 28.31, -0.13, 0, 23.6, 0.262, size)
      box(g, '#f2d9bd', 7.79, 0.072, 0, 0.21, 0.139, size)
      box(g, '#be6f51', 15.8, 0.131, 0, 0.646, 0.057, size)
      for (let q of [-17, 0, 17]) {
        if ((z === -48 && q === 17) || (z === 0 && q === -17)) continue
        palm(g, 14.92, q, 7.1 + rand() * 3.28)
        cyl(g, concrete, 14.92, 0.173, q, 1.02, 0.215, 1.02, 12)
        cyl(g, '#82614b', 14.92, 0.281, q, 0.843, 0.015, 0.843, 12)
      }
      lamp(g, 8.34, -10, -1)
      bench(g, 14.11, 8, -PI / 2)
      for (let i = 0; i < 7; i++) {
        let x = 20 + rand() * 16,
          k = rand() * 42 - 21,
          col = pick(pop)
        cyl(g, wood, x, 1.124, k, 0.041, 2.32)
        cyl(g, col, x, 2.32, k, 1.688, 0.673, 0.1, 12)
        cyl(g, white, x, 2.454, k, 1.398, 0.478, 0.15, 12)
        cyl(g, col, x, 2.565, k, 1.113, 0.304, 0.172, 12)
        box(g, i % 2 ? white : col, x + 0.266, 0.033, k + 1.21, 1.89, 0.057, 0.81, 0.088)
      }
      if (z % 96 === 0) {
        let p = group(g, 23, 0, -7)
        for (let j of [-1, 1]) for (let s of [-1, 1]) cyl(p, wood, j * 1.422, 1, s * 1.54, 0.117, 2.37)
        box(p, concrete, 0, 2, 0, 4.8, 0.36, 4.8)
        box(p, '#4a9da7', 0, 3.16, 0, 3.23, 2.39, 3.21)
        box(p, '#243b52', 0, 3.59, 0, 3.26, 0.83, 3.26)
        box(p, '#f07556', 0, 4.448, 0, 4.89, 0.229, 4.819, 0, 0.061)
        label(p, 'LIFEGUARD', 0, 2.711, 1.64, 2.92, 0.708)
        block(23, z + off - 7, 3, 3, 4.5)
      }
    })
  }
  chunk(16, -21, 210, (g) => {
    block(16, -21, 5, 8, 4)
    box(g, '#218887', 0, 1.43, 0, 5, 2.81, 8)
    box(g, iron, -2.5, 1.928, 0, 0.15, 1.19, 6)
    box(g, wood, -2.78, 1.255, 0, 0.719, 0.174, 6.3)
    box(g, '#ef9052', 0, 3.13, 0, 6.9, 0.61, 9)
    label(g, 'OMBAK', -3.47, 3.142, 0, 5, 0.71, '#fff2c8', '#cc5c41', -PI / 2)
  })
  let wheel = group(root, 35, 17, -74)
  wheel.rotation.y = -0.48
  chunk(35, -74, 380, (g) => {
    for (let s of [-1, 1]) for (let k of [-1, 1]) rod(g, white, [0, 17, 0], [s * 7, 0, k * 4], 0.36)
    box(g, '#fb926a', 0, 0.73, 0, 18, 1.42, 9)
    block(35, -74, 17, 9, 1.5)
  })
  for (let i = 0; i < 32; i++) {
    const a = (i * TAU) / 32,
      b = ((i + 1) * TAU) / 32,
      pt = (q, r, z = 0) => [Math.cos(q) * r, Math.sin(q) * r, z]
    for (let s of [-1, 1]) rod(wheel, i % 2 ? white : '#ff7951', pt(a, 15, s), pt(b, 15, s), 0.16)
    rod(wheel, '#ffeec2', pt(a, 14), [0, 0, 0], 0.081)
    rod(wheel, glow('#ff9c86'), pt(a, 13.91), pt(b, 13.91), 0.131)
    if (i % 2 === 0) oval(wheel, pick(pop), ...pt(a, 15), 1.064, 0.961, 1.291, 8)
  }
  oval(wheel, '#d74767', 0, 0, 0, 2, 2, 1.7)
  bake(wheel)
  chunk(25, 355, 530, (g) => {
    cyl(g, white, 0, 13, 0, 4.4, 26, 2.1, 16)
    cyl(g, '#db4c36', 0, 13, 0, 3.84, 10, 2.88, 16)
    cyl(g, iron, 0, 26, 0, 3.7, 0.61)
    cyl(g, glow('#ffe09d'), 0, 27.96, 0, 2, 3.63)
    cyl(g, '#ce5141', 0, 30, 0, 3, 2, 0.2)
    block(25, 355, 8, 8, 30)
  })
  for (let i = 0; i < 16; i++) {
    let x = 61 + rand() * 102,
      z = -396 + rand() * 776
    const g = chunk(x, z, 300, (p) => {
      box(p, white, 0, 0.19, 0, 3.81, 1.348, 9)
      box(p, iron, 0, 0.413, 0, 3.847, 0.21, 9.155)
      cyl(p, white, 0, 6, 0, 0.089, 13)
      polygon(p, i % 2 ? '#eb8756' : white, [
        [0, 12, 0],
        [0, 1.56, 0],
        [0, 1.56, 4],
        [0, 11, -0.36],
        [0, 1.56, -3.9],
        [0, 1.56, -0.36],
      ])
    })
    sails.push(g)
  }
  chunk(
    0,
    0,
    1700,
    (g) => {
      for (let i = 0; i < 73; i++) {
        let a = rand() * TAU,
          r = 630 + rand() * 211
        let x = -120 + Math.sin(a) * r,
          z = Math.cos(a) * r
        let h = (x > 50 ? 13 : 24) + rand() * (x > 50 ? 39 : 183)
        cyl(g, pick(['#426776', '#597490', '#586b84', '#476f75']), x, h * 0.42 - 10, z, 113, h, 14, 7)
      }
      for (let i = 0; i < 36; i++) {
        const h = 12 + rand() * 74
        box(
          g,
          pick(['#566782', '#68708a', '#5a7b91']),
          100 + rand() * 215,
          h * 0.5 - 1,
          -490 - rand() * 44,
          17 + rand() * 22,
          h,
          17,
        )
      }
    },
    false,
  )
  let pickups = rings.map(({ x, z }) => {
    let g = group(root, x, 1.19, z)
    model(g, new T.TorusGeometry(0.484, 0.068, 6, 24), glow('#ffe156'), 0, 0, 0)
    box(g, glow('#ffce47'), 0, 0, 0, 0.391, 0.391, 0.094, 0, PI / 4)
    return g
  })
  // Index colliders by 32 m cells for movement, chase and camera queries.
  const bins = new Map()
  const key = (x, z) => Math.floor(x / 32) + ':' + Math.floor(z / 32)
  for (let o of solids)
    for (let x = o.x - o.w - 5; x < o.x + o.w + 38; x += 32)
      for (let z = o.z - o.d - 5; z < o.z + o.d + 38; z += 32) {
        let k = key(x, z)
        if (!bins.has(k)) bins.set(k, [])
        bins.get(k).push(o)
      }
  function blocked(x, z, r = 0.29, y = 0) {
    return (
      bins
        .get(key(x, z))
        ?.some((o) => o.h > y && Math.abs(x - o.x) < o.w + r && Math.abs(z - o.z) < o.d + r) || false
    )
  }
  const green = (x, z, t) => (t + (x + z) / 96 + 800) % 16 < 8
  let last = -2
  function update(p, t, night, rain, low, found) {
    wheel.rotation.z = 0.093 * t
    for (let i = 0; i < sails.length; i++) sails[i].position.y = 0.13 * Math.cos(t + i)
    for (let [i, g] of pickups.entries()) {
      g.visible = !found.includes(i)
      g.rotation.y = t * 2
      g.position.y = 1.23 + 0.14 * Math.sin(2 * t)
    }
    if (Math.abs(t - last) < 0.14) return
    last = t
    for (let c of chunks) c.g.visible = dist(c, p) < c.range * (low ? 0.74 : 1)
    for (let { x, z, sig, red, green: go } of signals) {
      sig.visible = Math.hypot(x - p.x, z - p.z) < 120
      if (sig.visible) {
        let ok = green(x, z, t)
        red.color.set(ok ? '#532f38' : '#ff3b43')
        go.color.set(ok ? '#33ffb1' : '#1c4742')
      }
    }
    asphalt.roughness = 0.84 - 0.65 * rain
    poolMat.opacity = (0.19 + rain * 0.15) * night
    neon.opacity = night * 0.81
    for (let l of lamps) l.g.visible = night > 0.1 && dist(l, p) < (low ? 46 : 80)
    for (let m of facade) {
      m.emissive.setRGB(0.33, 0.19, 0.098).multiplyScalar(night * 0.9)
      m.emissiveMap = m.map
    }
  }
  return { root, blocked, solids, green, update, seats }
}
