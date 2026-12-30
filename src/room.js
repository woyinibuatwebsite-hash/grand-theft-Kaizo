import { T, group, box, oval, cyl, label, rod, bake, glow, mat, tex, model } from './art.js'
import { PI, clamp } from './core.js'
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
  const art = tex(512, 256, (k) => {
    let a = k.createLinearGradient(0, 0, 0, 256)
    a.addColorStop(0, '#554385')
    a.addColorStop(0.6, '#ff9362')
    a.addColorStop(1, '#0d857b')
    k.fillStyle = a
    k.fillRect(0, 0, 512, 256)
    k.fillStyle = '#ffe68a'
    k.beginPath()
    k.arc(338, 130, 55, 0, 7)
    k.fill()
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 512; j++) {
        k.fillStyle = ['#6d5371', '#3f455a', '#1e2d45'][i]
        k.fillRect(j, 149 + i * 32 + Math.sin(j / 58 + i * 2) * 21 + Math.cos(j / 21) * 8, 1, 200)
      }
  })
  model(g, new T.PlaneGeometry(5.01, 2.42), new T.MeshBasicMaterial({ map: art }), 0, 2.42, -6.09)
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
  return scene
}
