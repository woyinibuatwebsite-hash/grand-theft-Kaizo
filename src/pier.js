import { PI, TAU, dist, clamp } from './core.js'
import { T, box, group, oval, cyl, label, glow, rod, bake, V } from './art.js'

export const lapDuration = 36
export const rideAngle = (t) => (t * TAU) / lapDuration - PI / 2
export const album = [
  {
    id: 'start',
    name: 'Papan OMBAK',
    hint: 'Arahkan kamera ke papan nama kios dari trotoar.',
    x: 12.52,
    y: 3.14,
    z: -21,
    range: 22,
  },
  { id: 'pier', name: 'Panorama teluk', hint: 'Naiki bianglala dan potret pemandangan di atas 20 m.' },
  {
    id: 'harbor',
    name: 'Menara suar',
    hint: 'Bidik bagian merah mercusuar dari pasir.',
    x: 25,
    y: 13,
    z: 355,
    range: 64,
  },
]
export function subjectFor(game, view, selfie) {
  if (selfie || game.inside) return null
  const camera = view.cam
  for (let s of album) {
    if (s.id === 'pier') {
      if (game.ride && camera.position.y > 20) return s
      continue
    }
    if (game.ride || dist(game.p, s) > s.range || dist(game.p, s) < 1.35) continue
    const center = V(s.x, s.y, s.z).project(camera)
    if (Math.abs(center.x) < 0.67 && Math.abs(center.y) < 0.71 && center.z < 1 && center.z > 0) return s
  }
  return null
}
export function pierWheel(root, chunk, block) {
  const wheel = group(root, 35, 19.58, -74),
    spin = group(wheel),
    cabs = []
  wheel.rotation.y = -0.48
  const metal = '#f5e4ce',
    iron = '#34455b'
  chunk(35, -74, 355, (g) => {
    for (let s of [-1, 1])
      for (let k of [-1, 1]) {
        rod(g, metal, [0, 19.58, 0], [s * 7, 0, k * 4], 0.371)
        rod(g, glow(k === 1 ? '#ff6a92' : '#64e4ee'), [0, 19.54, 0.33], [s * 7, 0, k * 4 + 0.37], 0.068)
        box(g, '#286877', s * 7, 1.21, k * 4, 1.17, 2.42, 1.12)
      }
    box(g, '#db7856', 0, 0.71, 0, 18, 1.4, 9)
    box(g, metal, 0, 1.38, 0, 18.1, 0.14, 9.17)
    block(35, -74, 17, 9, 1.5)
    for (let j = 0; j < 8; j++)
      box(g, '#bc825b', -13 + j * 0.57, 0.08 + j * 0.09, 0, 0.61, 0.16 + j * 0.18, 3.17)
  })
  chunk(14.77, -91, 140, (g) => {
    box(g, '#196672', 0, 1.29, 0, 1.74, 2.4, 3.03)
    box(g, '#232738', 0, 1.83, 0, 1.81, 0.994, 3.1)
    box(g, '#eff6e7', -0.28, 1.29, 0, 2.31, 0.11, 3.19)
    box(g, '#ff8358', 0, 2.69, 0, 2.4, 0.42, 3.63)
    label(g, 'BIANGLALA', -1.215, 2.68, 0, 3.52, 0.488, '#fff5c9', '#bc3551', -PI / 2)
    label(g, 'TIKET', 0, 0.743, 1.532, 1.51, 0.429, '#ffc64e', null)
    for (let j of [-1, 1]) box(g, glow('#6cffe0'), -0.9, 1.32, j * 1.48, 0.064, 2.41, 0.061)
    block(14.77, -91, 1.74, 3.03, 3)
  })
  const pt = (a, r, z = 0) => [r * Math.cos(a), r * Math.sin(a), z]
  for (let i = 0; i < 64; i++) {
    const a = (i * TAU) / 64,
      b = ((i + 1) * TAU) / 64
    const color = glow(['#ff5a82', '#ffb968', '#96fbfc', '#cb94ff'][Math.floor(i / 4) % 4])
    for (let s of [-1, 1]) {
      rod(spin, metal, pt(a, 14.95, s * 0.88), pt(b, 14.95, s * 0.88), 0.102)
      rod(spin, color, pt(a, 15.14, s * 0.865), pt(b, 15.14, s * 0.865), 0.078)
      if (i % 4 === 0) rod(spin, metal, pt(a, 14.95, s * 0.88), [0, 0, s * 0.66], 0.058)
      if (i % 4 === 2) rod(spin, color, pt(a, 14.95, s * 0.88), pt(a + 0.19, 12.9, s * 0.88), 0.043)
    }
    rod(spin, color, pt(a, 12.9), pt(b, 12.9), 0.077)
    if (i % 4) continue
    const cab = group(wheel),
      paint = ['#e24b65', '#147e89', '#f89b36', '#633b86'][(i / 4) % 4]
    box(cab, paint, 0, -1.478, 0, 2.336, 0.49, 2.091)
    box(cab, metal, 0, -1.183, 0, 2.358, 0.094, 2.161)
    box(cab, paint, 0, 0.914, 0, 2.48, 0.145, 2.31)
    for (let s of [-1, 1]) {
      for (let k of [-1, 1]) cyl(cab, iron, s * 1.113, -0.153, k * 0.988, 0.041, 2.112)
      box(cab, metal, s * 1.128, -0.206, 0, 0.059, 0.073, 2.04)
      box(cab, metal, 0, -0.206, s * 0.994, 2.297, 0.073, 0.059)
      box(cab, color, 0, -0.312, s * 0.999, 2.288, 0.052, 0.054)
      box(cab, paint, 0, -0.87, s * 0.976, 2.249, 0.51, 0.054)
    }
    cyl(cab, iron, 0, 1.085, 0, 0.084, 0.31)
    bake(cab)
    cabs.push(cab)
  }
  oval(spin, '#172239', 0, 0, 0, 1.81, 1.81, 1.82, 16)
  bake(spin)
  label(wheel, 'BAY', 0, 0, 1.87, 2.972, 0.97, '#ffe8a4', '#cc4164')
  function update(t, ride) {
    const a = rideAngle(ride ? ride.elapsed : t)
    spin.rotation.z = a
    cabs.forEach((cab, i) => {
      const u = a + (TAU * i) / cabs.length
      cab.position.set(15 * Math.cos(u), 15 * Math.sin(u) - 1.16, 0)
      cab.rotation.z = 0.017 * Math.sin(u * 6)
    })
  }
  return { update, cabin: cabs[0] }
}
