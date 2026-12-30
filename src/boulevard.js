import { T, group, box, cyl, rod, polygon, tex, glow, model, label, oval, V, place } from './art.js'
import { rng, TAU, PI, clamp } from './core.js'

// The colour and cutout of each leaf are made once. Bent fronds share one draw per crown.
export function promenade() {
  const prng = rng(83471),
    leaves = tex(512, 256, (k) => {
      k.lineCap = 'round'
      const path = (color, w, ...q) => {
        k.beginPath()
        k.moveTo(q[0], q[1])
        k.bezierCurveTo(...q.slice(2))
        k.lineWidth = w
        k.strokeStyle = color
        k.stroke()
      }
      for (let j of [-1, 1]) {
        for (let i = 0; i < 68; i++) {
          let f = i / 69,
            x = 6 + f * 483,
            l = (0.62 + prng() * 0.37) * Math.sin(0.04 + f * 3.05) ** 0.54
          let y = 128 + j * l * 124,
            end = Math.min(510, x + l * (42 + 42 * f + prng() * 24))
          let hue = 91 + prng() * 49,
            c = 19 + prng() * 22
          k.beginPath()
          k.moveTo(x, 127)
          k.bezierCurveTo(x + 3, 128 + j * l * 55, end - 36, y, end, y + j * prng() * 5)
          k.bezierCurveTo(end - 27, y - j * 11, x + 10, 128 + j * l * 39, x + 10, 129)
          k.fillStyle = 'hsl(' + hue + ',43%,' + c + '%)'
          k.fill()
          path('rgba(207,240,140,.29)', 1.3, x + 2, 128, x + 10, 128 + j * l * 44, end - 36, y, end, y)
        }
      }
      path('#8a9540', 4, 0, 128, 170, 129, 338, 127, 503, 128)
    })
  const wind = { value: 0 },
    gust = { value: 1 }
  const foliage = new T.MeshStandardMaterial({
    map: leaves,
    side: T.DoubleSide,
    alphaTest: 0.41,
    roughness: 0.84,
    vertexColors: true,
  })
  function breeze(shader) {
    Object.assign(shader.uniforms, { uWind: wind, uGust: gust })
    shader.vertexShader =
      'uniform float uWind,uGust;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
   #include <begin_vertex>
   float phase=uWind*1.17+position.z*.76+modelMatrix[3].z*.17;
   transformed.x+=uGust*uv.x*uv.x*(.102*sin(phase)+.03*sin(phase*3.12));
   transformed.y+=uGust*uv.x*uv.x*.075*cos(phase+position.x*.63);
  `,
      )
  }
  foliage.onBeforeCompile = breeze
  const shadow = new T.MeshDepthMaterial({
    map: leaves,
    side: T.DoubleSide,
    alphaTest: 0.41,
    depthPacking: T.RGBADepthPacking,
  })
  shadow.onBeforeCompile = breeze
  const bark = tex(128, 512, (k, w, h) => {
    k.fillStyle = '#89674f'
    k.fillRect(0, 0, w, h)
    for (let j = -1; j < 28; j++) {
      let y = 20 * j
      let gr = k.createLinearGradient(0, y, 0, y + 22)
      gr.addColorStop(0, '#503b33')
      gr.addColorStop(0.16, '#815948')
      gr.addColorStop(0.86, '#b59373')
      gr.addColorStop(1, '#4b3430')
      k.fillStyle = gr
      k.beginPath()
      for (let i = 0; i <= w; i += 4) k.lineTo(i, y + Math.sin(i * 0.124 + j) * 2.5 + prng() * 2)
      k.lineTo(w, y + 27)
      k.lineTo(0, y + 27)
      k.fill()
    }
    for (let i = 0; i < 4500; i++) {
      k.fillStyle = i % 2 ? '#2b1f2040' : '#edbc8b42'
      k.fillRect(prng() * w, prng() * h, 1 + prng() * 4, prng() * 4)
    }
  })
  bark.wrapT = T.RepeatWrapping
  bark.repeat.y = 1.9
  const skin = new T.MeshStandardMaterial({ map: bark })
  const trunkMesh = new T.CylinderGeometry(0.013, 0.029, 1, 10, 10)
  function palm(g, x, z, h, dx, dz) {
    let mast = model(g, trunkMesh, skin, x + dx * 0.5, h * 0.5, z + dz * 0.5)
    mast.scale.set(h, h, h)
    mast.quaternion.setFromUnitVectors(V(0, 1, 0), V(dx, h, dz).normalize())
    const points = [],
      uv = [],
      index = [],
      color = []
    const a = prng() * TAU,
      reach = Math.min(4.8, h * 0.53)
    for (let i = 0; i < 19; i++) {
      const b = a + i * 2.399 + prng() * 0.17,
        cs = Math.cos(b),
        sn = Math.sin(b)
      const n = i / 19,
        r = reach * (0.69 + prng() * 0.35) * (1 - 0.25 * Math.pow(n, 5))
      const fold = 0.54 + prng() * 0.38,
        up = 0.21 + 1.18 * n
      const base = points.length / 3
      for (let j = 0; j <= 8; j++) {
        let f = j / 8,
          s = r * f,
          y = h + r * (up * f - (0.84 + 0.22 * n) * f * f)
        for (let k = -1; k <= 1; k++) {
          let side = k * fold * (1 - 0.12 * f)
          points.push(cs * s + sn * side, y - Math.abs(side) * (0.34 + 0.14 * f), sn * s - cs * side)
          uv.push(f, (k + 1) * 0.5)
          const light = (0.49 + 0.62 * f) * (0.65 + n * 0.74)
          color.push(light * 1.08, light, light * 0.965)
        }
        if (!j) continue
        for (let k = 0; k < 2; k++) {
          const v = base + j * 3 + k
          index.push(v - 3, v - 2, v, v, v - 2, v + 1)
        }
      }
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setAttribute('color', new T.Float32BufferAttribute(color, 3))
    geo.setIndex(index)
    geo.computeVertexNormals()
    const crown = model(g, geo, foliage, x + dx, 0, z + dz)
    crown.customDepthMaterial = shadow
    for (let n = 0; n < 5; n++)
      oval(
        g,
        n % 2 ? '#786039' : '#574730',
        x + dx + 0.2 * Math.cos(n * 2.4),
        h - 0.17 - prng() * 0.19,
        z + dz + 0.21 * Math.sin(n * 2.4),
        0.14,
        0.22,
        0.14,
        6,
      )
  }
  const tint = ['#ffc177', '#4cdddc', '#ff7899', '#c18aff']
  const paneMaterials = []
  // Two atlases of windows with aluminium framing, blinds, curtains and lit interiors.
  function windows(idx) {
    let w = 1024,
      h = 512
    const map = tex(w, h, (k) => {
      k.fillStyle = '#213953'
      k.fillRect(0, 0, w, h)
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 4; j++) {
          k.save()
          k.translate(128 * i, 128 * j)
          const bright = prng() > 0.55,
            glass = k.createLinearGradient(0, 0, 0, 126)
          glass.addColorStop(0, bright ? '#476080' : '#223656')
          glass.addColorStop(0.5, bright ? '#779aa6' : '#3e5777')
          glass.addColorStop(1, bright ? '#d9a48b' : '#6d6574')
          k.fillStyle = glass
          k.fillRect(1, 0, 125, 128)
          k.fillStyle = '#0c1d32a3'
          k.fillRect(0, 0, 128, 11)
          k.fillRect(0, 0, 6, 128)
          if (prng() < 0.6) {
            const m = prng() * 45 + 9
            k.fillStyle = '#dccabbba'
            k.fillRect(9, 12, m, 118)
            k.fillStyle = '#3739594f'
            for (let l = 13; l < m + 9; l += 7) k.fillRect(l, 12, 3, 118)
          }
          if (prng() < 0.55) {
            let m = prng() * 67 + 18
            k.fillStyle = '#dbc7beaf'
            k.fillRect(7, 9, 121, m)
            for (let l = 10; l < m + 9; l += 5) {
              k.fillStyle = '#281f3c40'
              k.fillRect(7, l, 121, 1)
            }
          }
          k.fillStyle = '#1e2a40'
          k.fillRect(74, 0, 5, 128)
          k.fillRect(0, 32, 128, 4)
          k.fillStyle = '#ddc9b4'
          k.fillRect(5, 0, 2, 128)
          k.fillRect(77, 0, 2, 128)
          k.fillStyle = '#15213980'
          k.fillRect(5, 117, 121, 11)
          k.restore()
        }
    })
    const emissive = tex(512, 256, (k) => {
      k.fillStyle = '#080d1a'
      k.fillRect(0, 0, 512, 256)
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 8; i++) {
          let x = i * 64,
            y = j * 64
          if (prng() < 0.5) continue
          k.fillStyle = ['#ffd392', '#ed8a5a', '#997876', '#ffe9b8', '#86bcdd'][Math.floor(prng() * 5)]
          k.fillRect(x + 4, y + 6, 58, 53)
          k.fillStyle = '#201e35da'
          k.fillRect(x + 36, y, 3, 64)
          k.fillRect(x, y + 16, 64, 3)
          k.fillRect(x + 4, y + 41, 11 + prng() * 24, 18)
          if (prng() < 0.67) {
            k.fillStyle = '#52384457'
            for (let q = 5; q < 27; q += 4) k.fillRect(x + q, y + 7, 2, 51)
          }
        }
    })
    const m = new T.MeshStandardMaterial({
      map,
      emissiveMap: emissive,
      emissive: '#ffffff',
      emissiveIntensity: 0.13,
      roughness: 0.26,
      metalness: 0.18,
    })
    paneMaterials.push(m)
    return m
  }
  const pane = [windows(0), windows(1)]
  const shopGlass = []
  for (let n = 0; n < 4; n++) {
    const texture = tex(1024, 192, (k, w, h) => {
      let gr = k.createLinearGradient(0, 0, 0, h)
      gr.addColorStop(0, '#14213d')
      gr.addColorStop(0.73, '#564056')
      gr.addColorStop(1, '#242c40')
      k.fillStyle = gr
      k.fillRect(0, 0, w, h)
      for (let i = 0; i < 9; i++) {
        const x = i * 114
        k.fillStyle = '#151c2a'
        k.fillRect(x + 3, 38, 109, 126)
        for (let row = 0; row < 4; row++) {
          for (let j = 0; j < 8; j++) {
            const h = 7 + prng() * 13
            k.fillStyle = prng() > 0.4 ? tint[(j + i + n + row) % 4] : '#897375'
            k.fillRect(x + 8 + j * 12.8, 62 + row * 30 - h, 9, h)
          }
          k.fillStyle = '#a88766'
          k.fillRect(x + 4, 62 + row * 30, 107, 4)
          k.fillStyle = '#ffc88a'
          k.fillRect(x + 4, 66 + row * 30, 107, 1)
        }
        k.fillStyle = '#f5b579'
        k.fillRect(x + 16, 18, 82, 4)
        k.fillStyle = '#293b54ce'
        k.fillRect(x, 6, 114, 186)
        if (i % 3 === n % 3) {
          k.fillStyle = tint[n]
          k.fillRect(x + 21, 31, 78, 111)
          k.fillStyle = '#252237'
          k.beginPath()
          k.arc(x + 60, 71, 29, 0, TAU)
          k.fill()
          k.font = 'bold italic 22px sans-serif'
          k.fillText(['BAY', 'SURF', 'KZ', 'CITY'][n], x + 36, 80, 49)
          k.fillRect(x + 35, 113, 51, 3)
          k.fillRect(x + 45, 124, 31, 2)
        }
        k.fillStyle = '#d7ecff22'
        k.beginPath()
        k.moveTo(x + 69, 0)
        k.lineTo(x + 119, 0)
        k.lineTo(x + 28, 192)
        k.lineTo(x - 21, 192)
        k.fill()
        k.fillStyle = '#131e2c'
        k.fillRect(x, 0, 6, 192)
        k.fillRect(x, 24, w, 5)
        k.fillStyle = '#f5ddae'
        k.fillRect(x + 6, 0, 1, 192)
      }
    })
    const m = new T.MeshStandardMaterial({
      map: texture,
      roughness: 0.28,
      metalness: 0.11,
      emissiveMap: texture,
      emissive: 0xffffff,
    })
    shopGlass.push(m)
  }
  const trims = ['#a0ffe6', '#ff929c', '#fec080', '#85cfff']
  function frontage(g, x, z, w, d, h, s, bay) {
    const idx = Math.abs(Math.floor(z / 11)) % 4
    const a = glow(trims[idx]),
      sub = glow(trims[(idx + 2) % 4]),
      dark = '#26334a',
      wall = '#edddd0'
    const mat = pane[idx % 2],
      floors = Math.min(4, Math.floor((h - 3) / 3.4))
    if (h < 32 && floors > 0) {
      const face = box(g, mat, 0, 4 + floors * 1.7, 0, w + 0.129, 3.4 * floors, d + 0.129)
      face.castShadow = false
      for (let i = 0; i < floors; i++) {
        const level = 4.13 + 3.4 * i
        box(g, dark, 0, level + 0.035, 0, w + 0.22, 0.15, d + 0.22)
        box(g, wall, 0, level + 0.31, 0, w + 0.37, 0.38, d + 0.37)
        box(g, wall, 0, level + 2.96, 0, w + 0.31, 0.64, d + 0.31)
      }
    }
    if (!bay && !s) return
    const edge = w * 0.5
    for (let f of [-1, 1]) {
      let front = group(g, 0, 0, f * d * 0.5)
      if (f < 0) front.rotation.y = PI
      box(front, shopGlass[idx], 0, 1.63, 0.123, w - 0.61, 2.84, 0.06).castShadow = false
      box(front, wall, 0, 3.28, 0.46, w + 0.14, 0.27, 1.09)
      box(front, a, 0, 3.315, 1.018, w + 0.14, 0.088, 0.073)
      for (let j = -0.45; j < 0.5; j += 0.145) box(front, wall, j * w, 1.65, 0.183, 0.159, 3.13, 0.3)
      if (!bay) continue
      for (let i = 0; i < floors; i++) {
        let y = 4.44 + i * 3.4
        box(front, dark, 0, y, 0.81, w + 0.67, 0.08, 0.08)
        box(front, a, 0, y + 0.099, 0.81, w + 0.68, 0.056, 0.07)
        for (let j = 0; j <= 22; j++)
          box(front, '#404959', w * (j / 22 - 0.5), y + 0.54, 0.76, 0.042, 1.036, 0.048)
        box(front, '#5a595c', 0, y + 1.05, 0.763, w + 0.15, 0.079, 0.079)
      }
    }
    let front = group(g, edge, 0, 0)
    front.rotation.y = PI * 0.5
    box(front, shopGlass[(idx + 1) % 4], 0, 1.51, 0.141, d - 0.38, 2.81, 0.061).castShadow = false
    box(front, a, 0, 2.704, 1.77, d - 0.61, 0.061, 0.067)
    if (!bay) return
    for (let f of [-1, 1]) {
      let u = f * (edge - 1.29)
      box(g, wall, u, h * 0.53, d * 0.5 + 0.583, 1.53, h + 0.46, 1.635)
      for (let q of [-0.43, 0, 0.43])
        box(g, q ? a : sub, u + q, h * 0.55, d * 0.5 + 1.42, 0.099, h * 0.864, 0.09)
    }
    let delta = h > 16 ? 0 : 1.66
    for (let n = 0; n < 3; n++) {
      let rise = 0.61 + n * 0.49
      box(g, wall, w * 0.12, h + rise, 0, w * (0.75 - n * 0.118), 0.62, d + 0.52)
      box(
        g,
        n === 1 ? sub : a,
        w * 0.12,
        h + rise + 0.157,
        0,
        w * (0.75 - n * 0.118) + 0.065,
        0.096,
        d + 0.62,
      )
    }
    const cap = group(g, w * 0.163, h + 1.83 + delta * 0.21, d * 0.5 + 0.17)
    box(cap, dark, 0, 0.41, 0, w * 0.475, 2.36, 0.4)
    for (let k of [-1, 1]) box(cap, sub, 0, 0.41 + 1.06 * k, 0.206, w * 0.475, 0.083, 0.096)
    label(
      cap,
      s?.id === 'loft' ? 'AZURE' : s?.id === 'garage' ? 'PISTON' : ['MARÉ', 'SOLANA', 'PALM', 'KAI'][idx],
      0,
      0.39,
      0.234,
      w * 0.442,
      1.97,
      trims[idx],
      null,
      0,
      'italic 900',
    )
  }
  function planter(g, x, z, rad = 1) {
    let p = group(g, x, 0.13, z)
    cyl(p, '#f5dab9', 0, 0.136, 0, rad, 0.249, rad * 0.93, 18)
    cyl(p, '#9b614f', 0, 0.28, 0, 0.903 * rad, 0.051, 0.9 * rad, 18)
    for (let i = 0; i < 15; i++) {
      const a = i * 2.399,
        rx = Math.sin(a) * rad * 0.71,
        rz = Math.cos(a) * rad * 0.71
      let g2 = group(p, rx, 0.261, rz)
      g2.rotation.y = a
      for (let n = 0; n < 4; n++) {
        let peak = 0.31 + prng() * 0.46,
          side = 0.243 * (n - 1.49),
          l = 0.19 + prng() * 0.234
        polygon(g2, ['#266146', '#46905f', '#739943', '#39765b'][n], [
          [0, 0, 0],
          [side - 0.08, peak * 0.7, l * 0.44],
          [side, peak * 0.78, l * 0.35],
          [side - 0.08, peak * 0.7, l * 0.44],
          [side * 1.22, peak, l],
          [side, peak * 0.78, l * 0.35],
          [0, 0, 0],
          [side, peak * 0.78, l * 0.35],
          [side + 0.069, peak * 0.7, l * 0.44],
          [side + 0.069, peak * 0.7, l * 0.44],
          [side, peak * 0.78, l * 0.35],
          [side * 1.22, peak, l],
        ])
      }
      if (i % 3 === 0)
        for (let j = 0; j < 3; j++)
          oval(
            g2,
            j === 0 ? '#ffad53' : '#cc4260',
            j * 0.089,
            0.62 + prng() * 0.168,
            0.147,
            0.082,
            0.083,
            0.064,
            5,
          )
    }
  }
  function update(t, night, rain, dusk) {
    wind.value = t
    gust.value = 1 + rain * 2.2
    for (const m of paneMaterials) m.emissiveIntensity = 0.08 + night * 0.88 + dusk * 0.28
    for (const m of shopGlass) m.emissiveIntensity = 0.27 + night * 0.86 + dusk * 0.3
  }
  return { update, palm, frontage, planter }
}

export function towers(chunk, facade) {
  const rng2 = rng(912)
  // Skyline behind the beach hotels, with terraced roofs and an asymmetrical spire.
  for (const [x, z, h, w, n] of [
    [-65, -64, 64, 17, 0],
    [-27, -127, 81, 20, 1],
    [-64, -153, 106, 19, 2],
    [-29, -228, 72, 21, 0],
    [-68, -243, 93, 18, 1],
    [-32, -337, 102, 22, 2],
    [-73, -320, 79, 16, 0],
    [-68, 213, 68, 20, 2],
    [-28, 318, 82, 16, 1],
  ]) {
    chunk(x, z, 520, (g) => {
      let m = facade[(n + 2) % facade.length],
        trim = ['#cbcbd9', '#ffddd0', '#63718b'][n],
        col = glow(['#e88bcf', '#ffe7b2', '#5ae8fa'][n])
      let step = Math.floor((h - 17) / 3)
      for (let j = 0; j < 3; j++) {
        const level = 17 + j * step,
          r = w - j * 1.13
        box(g, m, 0, level + step * 0.5, 0, r, step + 0.08, r * 0.86)
        box(g, trim, 0, level + step, 0, r + 0.72, 0.87, r * 0.86 + 0.47)
        for (let i of [-1, 1]) {
          box(g, trim, i * r * 0.47, level + step * 0.5, 0, 1.45, step, r * 0.86 + 0.62)
          box(g, col, i * r * 0.468, level + step * 0.51, r * 0.43 + 0.35, 0.175, step, 0.144)
          box(g, trim, i * 0.196 * r, level + step * 0.5, 0, 0.348, step, r * 0.86 + 0.21)
        }
        if (n !== 1)
          for (let k = 0; k < step; k += 3.3) box(g, trim, 0, level + k, 0, r + 0.78, 0.23, r * 0.86 + 0.87)
      }
      box(g, trim, 0, h + 0.2, 0, w * 0.75, 2, w * 0.63)
      for (let k = 0; k < 5; k++) {
        const r = w * (0.78 - 0.088 * k)
        box(g, '#29394e', -0.37 * k, h + 1.11 + k * 0.74, 0, r, 0.744, r * 0.85)
        box(g, col, -0.37 * k, h + 1.3 + k * 0.74, 0, r + 0.04, 0.192, r * 0.85 + 0.15)
      }
      let ht = 7 + rng2() * 17
      for (let s of [-1, 1]) {
        cyl(g, '#455167', s * 2, h + ht * 0.5, 0, 0.22, ht, 0.066)
        oval(g, glow('#ff4b80'), s * 2, h + ht, 0, 0.27, 0.304, 0.27)
      }
    })
  }
}
export function cabanas(g, z) {
  const rand = rng(1055 + z)
  for (let j = 0; j < 3; j++) {
    const x = 18 + rand() * 4,
      k = j * 13 - 17 + rand() * 5
    const chair = group(g, x, 0, k)
    chair.rotation.y = -PI / 2 + rand() * 0.46
    for (let i = 0; i < 6; i++) {
      const c = i % 2 ? '#f7f1dd' : j % 2 ? '#208377' : '#dd624f'
      box(chair, c, (i - 2.5) * 0.115, 0.354, -0.399, 0.117, 0.054, 1.26)
      box(chair, c, (i - 2.5) * 0.115, 0.636, 0.506, 0.117, 0.05, 0.839, 0, 0, -0.768)
    }
    for (let s of [-1, 1]) {
      rod(chair, '#90634d', [s * 0.37, 0.35, -1.04], [s * 0.37, 0.35, 0.26], 0.041)
      rod(chair, '#e1ddcb', [s * 0.37, 0.34, 0.21], [s * 0.37, 0.965, 0.834], 0.032)
      for (let f of [-1, 1])
        rod(chair, '#8e644c', [s * 0.37, 0.36, -0.32 + f * 0.66], [s * 0.37, 0.01, -0.32 + f * 0.48], 0.033)
    }
  }
}
