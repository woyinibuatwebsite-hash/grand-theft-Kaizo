import { T, group, box, oval, cyl, label, rod, bake, glow, mat, tex, model } from './art.js'
import { PI, clamp } from './core.js'
export const dishPrices = [10, 15, 25]
export const menuFor = (site) =>
  site?.id === 'start'
    ? ['Es kelapa', 'Jus mangga', 'Pisang madu']
    : site?.kind === 'cafe'
      ? ['Kopi susu', 'Roti bakar', 'Nasi pandan']
      : []
export const furnishings = [
  { x: -3.9, z: -3.5, name: 'Sofa', id: 'sit' },
  { x: 4.5, z: -3.4, name: 'Meja kerja', id: 'desk' },
  { x: 5.28, z: 2, id: 'cabinet', name: 'Lemari' },
  { x: -4.9, z: 2, id: 'service', name: 'Konter' },
  { x: 0, z: 5.32, id: 'exit', name: 'Keluar' },
]
export function roomScene() {
  let scene = new T.Scene(),
    g = group(scene),
    dark = '#1b293f',
    oak = '#ac6542',
    gold = '#ffbc5d',
    beige = '#f8e2c3'
  scene.background = new T.Color('#212b3d')
  let light = new T.PointLight('#ffd29c', 26, 17, 1.6)
  light.position.set(-0.35, 3.87, -1)
  scene.add(light, new T.HemisphereLight('#fff2df', '#ffd8c0', 1.836))
  box(g, beige, 0, 4.69, 0, 15, 0.198, 13)
  for (let j = 0; j < 32; j++)
    box(g, j % 2 ? '#be8766' : '#b58059', 0, -0.083, -6.2 + 0.4 * j, 14, 0.163, 0.393)
  box(g, '#14626a', 0, 0.023, 0.08, 6, 0.035, 4.8)
  for (let s of [-1, 1]) {
    box(g, '#ecd4b9', 7 * s, 2.3, 0, 0.3, 4.7, 13)
    box(g, s > 0 ? '#376974' : '#196176', 0, 2.3, 6.4 * s, 14, 4.6, 0.254)
    box(g, dark, 0, 0.168, 6.22 * s, 14, 0.34, 0.12)
    box(g, dark, 6.81 * s, 0.168, 0, 0.14, 0.34, 13)
    box(g, gold, 2.88 * s, 0.057, 0.08, 0.046, 0.015, 4.7)
    for (let j = 0; j < 6; j++) box(g, oak, s * (3.9 + 0.43 * j), 2.33, -6.17, 0.206, 4.6, 0.19)
  }
  box(g, '#764b39', 0, 1.61, 6.199, 2.41, 3.22, 0.209)
  box(g, gold, 0.88, 1.46, 6.035, 0.121, 0.27, 0.154)
  label(g, 'KELUAR', 0, 3.52, 6.143, 1.62, 0.43, '#fff', '#148566', PI)
  box(g, dark, 0, 2.42, -6.2, 5.33, 2.66, 0.19)
  box(g, '#d16a4c', -3.9, 0.37, -4.24, 4.01, 0.66, 1.48)
  box(g, '#de7755', -3.9, 0.91, -4.89, 4.01, 1.06, 0.364)
  for (let s of [-1, 1]) {
    box(g, '#ffc88f', -3.9 + s * 1.78, 0.69, -4.26, 0.49, 0.85, 1.55)
    box(g, beige, -3.9 + s * 1.05, 1.01, -4.41, 0.795, 0.711, 0.369, 0, 0.19 * s)
  }
  cyl(g, oak, -3.61, 0.56, -2.17, 1.02, 0.124, 1.02, 18)
  cyl(g, dark, -3.61, 0.26, -2.17, 0.17, 0.52)
  box(g, oak, 4.5, 0.91, -4.78, 3.94, 0.167, 1.73)
  for (let s of [-1, 1]) box(g, dark, 4.5 + s * 1.62, 0.44, -4.78, 0.211, 0.89, 1.55)
  box(g, dark, 4.5, 1.66, -5, 1.74, 0.951, 0.1)
  box(g, glow('#63b9cf'), 4.5, 1.66, -4.94, 1.63, 0.825, 0.05)
  label(g, 'KAIZO', 4.5, 1.66, -4.891, 1.37, 0.35, '#173342', null)
  box(g, dark, 4.5, 1.17, -5, 0.232, 0.353, 0.191)
  box(g, beige, 4.5, 1.02, -4.35, 1.21, 0.073, 0.426)
  box(g, dark, 6.19, 1.652, 2, 1.1, 3.32, 3.31)
  for (let s of [-1, 1]) {
    box(g, oak, 5.61, 1.65, 2 + s * 0.811, 0.183, 3.11, 1.569)
    box(g, gold, 5.49, 1.62, 2 + s * 0.144, 0.126, 0.597, 0.06)
  }
  box(g, oak, -6.01, 0.59, 2, 1.5, 1.18, 3.55)
  box(g, beige, -6.01, 1.213, 2, 1.62, 0.14, 3.73)
  for (let j of [1.76, 2.9]) {
    box(g, dark, -6.52, j, 2, 0.599, 0.087, 3.53)
    for (let i = 0; i < 7; i++)
      box(g, [beige, '#de7755', '#14626a'][i % 3], -6.46, j + 0.31, 2 + (i - 3) * 0.43, 0.269, 0.53, 0.268)
  }
  for (let s of [-1, 1]) {
    cyl(g, dark, s * 3, 4.316, 0, 0.055, 1.023)
    cyl(g, oak, s * 3, 3.859, 0, 0.605, 0.583, 0.229)
    cyl(g, glow('#ffe2ab'), s * 3, 3.554, 0, 0.561, 0.043)
    cyl(g, beige, 3 * s, 0.46, 5.24, 0.466, 0.879, 0.581)
    for (let j = 0; j < 6; j++)
      oval(
        g,
        j % 2 ? '#3a8056' : '#296c56',
        3 * s + Math.sin(j) * 0.34,
        1.53,
        5.24 + Math.cos(j) * 0.23,
        0.198,
        0.96,
        0.26,
        7,
      ).rotation.z = -Math.sin(j) * 0.56
  }
  bake(g)
  const venues = new Map()
  let visible
  scene.userData.visit = (site) => {
    if (!venues.has(site.id)) venues.set(site.id, venueKit(scene, site))
    const next = venues.get(site.id)
    if (visible === next) return
    if (visible) visible.visible = false
    visible = next
    visible.visible = true
  }
  return scene
}

// Permanent service positions stay consistent. Venue kits are allocated on the first visit.
function venueKit(scene, site) {
  const g = group(scene),
    kind = site.kind,
    steel = '#2c3850',
    gold = '#e9a549',
    paper = '#f2ddc2'
  const theme =
    {
      home: site.id === 'base' ? '#235961' : '#193955',
      garage: '#263a4a',
      radio: '#512a44',
      cafe: '#542c24',
      shop: site.id === 'start' ? '#0f6964' : '#692850',
      clinic: '#16707d',
      flat: '#293848',
      biz: '#354346',
      depot: '#5b483a',
      court: '#293b51',
    }[kind] || steel
  const light = new T.PointLight(
    ['cafe', 'home', 'flat'].includes(kind) ? '#ff975e' : '#90d9ff',
    10.7,
    9,
    1.5,
  )
  light.position.set(-4.45, 3.52, 1.68)
  g.add(light)
  const wall = group(g, 0, 0, -6.022)
  box(wall, theme, 0, 2.293, 0, 5.32, 3.84, 0.11)
  box(wall, glow('#ffdb99'), 0, 3.92, 0.092, 5.28, 0.033, 0.05)
  label(wall, site.sign, 0, 3.447, 0.103, 3.934, 0.793, '#fff4cf', null, 0, 'italic bold')
  const counter = group(g, -5.9, 1.31, 2)
  box(counter, steel, 0.392, 0.167, 1.14, 0.28, 0.316, 0.569)
  box(counter, glow('#5bfcc0'), 0.545, 0.193, 1.14, 0.017, 0.159, 0.385)
  label(counter, 'SAGARA', 0.561, 0.193, 1.14, 0.35, 0.112, '#032338', null, PI / 2)
  if (kind === 'garage') {
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 1.188
      model(wall, new T.TorusGeometry(0.399, 0.133, 12, 26), '#121928', x, 2.294, 0.296)
      cyl(wall, '#54576a', x, 2.294, 0.315, 0.346, 0.108, 0.346, 24).rotation.x = PI / 2
      for (let j = 0; j < 6; j++) box(wall, '#cdcec8', x, 2.294, 0.397, 0.068, 0.65, 0.047, 0, (j * PI) / 6)
      box(wall, ['#cf4e33', '#3f5877', '#ce6336', '#264048'][i], x, 0.61, 0.308, 1.135, 1.137, 0.51)
      for (let k = 1; k <= 4; k++) box(wall, steel, x, k * 0.22 + 0.125, 0.585, 0.863, 0.058, 0.064)
    }
    for (const i of [-1, 1])
      for (let j = 0; j < 3; j++)
        cyl(g, '#1d1e2a', 6.02 * i, 0.152 + j * 0.283, -5.6, 0.475, 0.232, 0.474, 28)
  } else if (kind === 'radio') {
    for (let j = 0; j < 38; j++) {
      const h = 0.066 + 1.06 * Math.abs(Math.cos(j * 2.27) * Math.cos(j * 0.25))
      box(wall, glow(j % 5 ? '#fa7089' : '#f6bd67'), (j - 18.5) * 0.123, 2.19, 0.16, 0.071, h, 0.092)
    }
    for (let s of [-1, 1]) {
      box(g, steel, 4.5 + s * 1.351, 1.481, -5, 0.57, 1.035, 0.49)
      for (let j = 0; j < 2; j++)
        cyl(
          g,
          j ? '#141825' : '#a39879',
          4.5 + s * 1.351,
          1.297 + j * 0.423,
          -4.719,
          0.183,
          0.112,
          0.186,
          20,
        ).rotation.x = PI / 2
    }
    for (let i = 0; i < 13; i++)
      for (let j = 0; j < 4; j++)
        box(
          g,
          j % 2 ? '#eb625c' : '#255069',
          3.229 + i * 0.179,
          1.09,
          -4.252 + 0.071 * j,
          0.102,
          0.039,
          0.038,
        )
    rod(g, steel, [3.1, 1, -4.872], [3.25, 2.357, -4.282], 0.024)
    rod(g, steel, [3.25, 2.357, -4.282], [3.87, 1.95, -4.11], 0.026)
    oval(g, '#191922', 3.87, 1.927, -4.11, 0.118, 0.164, 0.129)
  } else if (kind === 'shop' && site.id === 'store') {
    rod(wall, gold, [-2.369, 2.771, 0.414], [2.369, 2.771, 0.414], 0.043)
    for (let i = 0; i < 6; i++) {
      let shirt = group(wall, (i - 2.5) * 0.764, 2.496, 0.414)
      let color = ['#17857a', '#d94a2d', '#456ea2', '#f3b03c', '#1f2334', '#dd719e'][i]
      cyl(shirt, gold, 0, 0.187, 0, 0.014, 0.231)
      box(shirt, color, 0, -0.369, 0, 0.52, 0.886, 0.179)
      for (let s of [-1, 1]) box(shirt, color, s * 0.258, -0.318, 0, 0.152, 0.751, 0.173, 0, s * 0.16)
      box(shirt, paper, 0, -0.12, 0.101, 0.197, 0.035, 0.021)
      box(shirt, gold, -0.096, -0.271, 0.102, 0.087, 0.083, 0.033)
    }
  } else if (kind === 'cafe' || site.id === 'start') {
    const menu = menuFor(site)
    for (let j = 0; j < 3; j++) {
      label(wall, menu[j].toUpperCase(), -0.311, 2.629 - j * 0.489, 0.129, 2.71, 0.417, '#ffedc3', null)
      label(wall, '$' + dishPrices[j], 1.667, 2.629 - j * 0.489, 0.128, 0.711, 0.405, '#ffa560', null)
    }
    for (let j = 0; j < 5; j++) {
      const q = group(counter, 0.03, 0, -1.422 + j * 0.443)
      cyl(q, paper, 0, 0.191, 0, 0.119, 0.37, 0.155, 14)
      cyl(q, '#e98d4c', 0, 0.165, 0, 0.14, 0.119, 0.158, 14)
      cyl(q, steel, 0, 0.385, 0, 0.168, 0.031)
      cyl(q, '#f5a54f', 0, 0.471, 0, 0.017, 0.181)
    }
    box(wall, '#a46446', 0, 0.61, 0.34, 4.914, 1.203, 0.547)
    box(wall, '#f5e2be', 0, 1.267, 0.34, 5.018, 0.128, 0.713)
  } else if (kind === 'clinic') {
    for (let i of [0, 1])
      box(wall, glow('#fdfff1'), 0, 2.023, 0.177, i ? 0.388 : 1.37, i ? 1.37 : 0.388, 0.097)
    for (let j = 0; j < 5; j++) {
      box(counter, paper, 0.133, 0.174, -1.304 + j * 0.439, 0.221, 0.314, 0.302)
      box(counter, '#dd4c64', 0.254, 0.174, -1.304 + j * 0.439, 0.017, 0.12, 0.299)
    }
  } else if (kind === 'home' || kind === 'flat') {
    box(wall, steel, 0, 1.938, 0.164, 4.42, 1.991, 0.177)
    const screen = tex(768, 320, (k, w, h) => {
      const sky = k.createLinearGradient(0, 0, 0, h)
      sky.addColorStop(0, '#4b3284')
      sky.addColorStop(0.46, '#fb8075')
      sky.addColorStop(0.69, '#ffb57e')
      sky.addColorStop(1, '#116588')
      k.fillStyle = sky
      k.fillRect(0, 0, w, h)
      k.fillStyle = '#ffe3ac'
      k.beginPath()
      k.arc(530, 178, 69, 0, 7)
      k.fill()
      for (let j = 0; j < 55; j++) {
        const top = 148 + Math.sin(j * 16.3) * 47 + Math.cos(j * 0.25) * 29
        k.fillStyle = j % 2 ? '#172442' : '#30335a'
        k.fillRect(j * 16, top, 20, h - top)
        k.fillStyle = '#ffca91'
        for (let y = top + 15; y < h; y += 11)
          if (Math.sin(j + y * 5) > 0.02) k.fillRect(j * 16 + 3, y, 9, 4)
      }
      k.fillStyle = '#142b43'
      k.fillRect(0, 240, w, h)
      for (let j = 0; j < 135; j++) {
        k.fillStyle = j % 2 ? '#f7958379' : '#694b8979'
        k.fillRect((j * 283) % w, 244 + ((j * 117) % 74), 7 + (j % 48), 1 + (j % 3))
      }
    })
    model(
      wall,
      new T.PlaneGeometry(4.144, 1.789),
      new T.MeshBasicMaterial({ map: screen }),
      0,
      1.941,
      0.271,
    )
    box(wall, '#965f42', 0, 0.444, 0.422, 5.117, 0.773, 0.82)
    for (let j = 0; j < 5; j++) box(wall, theme, (j - 2) * 1.003, 0.459, 0.848, 0.961, 0.677, 0.056)
    cyl(g, '#b88144', -3.61, 0.887, -2.17, 0.17, 0.513, 0.129)
    for (let i = -2; i <= 2; i++)
      rod(
        g,
        '#418555',
        [-3.61, 1.128, -2.17],
        [-3.61 + i * 0.145, 1.563 - 0.147 * Math.abs(i), -2.17 + 0.174 * Math.sin(i)],
        0.039,
        0.061,
      )
  } else {
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 0.81
      for (let j = 0; j < 3; j++) {
        box(wall, '#a87951', x, 0.554 + j * 0.771, 0.477, 0.746, 0.732, 0.73)
        box(wall, paper, x, 0.554 + j * 0.771, 0.849, 0.238, 0.196, 0.024)
        box(wall, '#393444', x, 0.554 + j * 0.771, 0.864, 0.15, 0.035, 0.018)
      }
    }
  }
  for (let s of [-1, 1])
    box(wall, glow(kind === 'clinic' ? '#8affed' : '#ffbc73'), s * 2.55, 2.245, 0.079, 0.048, 3.25, 0.08)
  bake(g)
  return g
}
