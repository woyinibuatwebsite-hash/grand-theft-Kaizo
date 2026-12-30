import { T, group, model, skin, rod, oval, cyl, box, tex, label, bake } from './art.js'
import { PI, TAU, clamp } from './core.js'

const prints = []
function embroidery(female) {
  const id = female ? 1 : 0
  if (prints[id]) return prints[id]
  const map = tex(512, 512, (k) => {
    k.save()
    k.beginPath()
    k.arc(256, 246, 188, 0, TAU)
    k.clip()
    const gr = k.createLinearGradient(0, 36, 0, 435)
    gr.addColorStop(0, '#ffcd68')
    gr.addColorStop(0.49, '#ff6641')
    gr.addColorStop(1, '#c93268')
    k.fillStyle = gr
    k.fillRect(0, 0, 512, 512)
    for (let j = 0; j < 8; j++) k.clearRect(0, 201 + j * 29, 512, 4 + j * 1.8)
    for (const [x, y, sc] of [
      [340, 191, 0.75],
      [162, 141, 1.17],
    ]) {
      k.save()
      k.translate(x, y)
      k.scale(sc, sc)
      k.fillStyle = '#141c36'
      k.beginPath()
      k.moveTo(-3, 0)
      k.quadraticCurveTo(41, 106, 21, 244)
      k.lineTo(58, 244)
      k.quadraticCurveTo(47, 80, 3, 0)
      k.fill()
      for (let j = 0; j < 10; j++) {
        k.rotate(TAU / 10)
        k.beginPath()
        k.moveTo(0, 0)
        k.quadraticCurveTo(62, -41, 96, 0)
        k.quadraticCurveTo(71, -16, 0, 0)
        k.fill()
      }
      k.restore()
    }
    k.restore()
    k.textAlign = 'center'
    k.font = 'italic 900 84px sans-serif'
    k.lineWidth = 14
    k.strokeStyle = '#1b2337'
    k.strokeText(female ? 'LAGUNA' : 'KAWI', 256, 381, 498)
    k.fillStyle = '#fcf3c9'
    k.fillText(female ? 'LAGUNA' : 'KAWI', 256, 381, 498)
    k.font = 'bold 33px sans-serif'
    k.fillText(female ? 'R I D E R S' : 'M O T O R S', 256, 469, 305)
  })
  return (prints[id] = new T.MeshStandardMaterial({
    map,
    alphaTest: 0.38,
    roughness: 0.91,
    side: T.DoubleSide,
  }))
}
const badge = new T.PlaneGeometry(0.292, 0.259, 16, 12)
const pos = badge.attributes.position
for (let j = 0; j < pos.count; j++) {
  let x = pos.getX(j),
    y = pos.getY(j)
  pos.setZ(j, 0.151 - Math.pow(x, 2) * 1.82 - 0.41 * y * y)
}
badge.computeVertexNormals()
export function jacket(torso, hood, accent, female) {
  const ink = '#172135',
    copper = '#e6a14f'
  model(torso, badge, embroidery(female), 0, 0.296, 0)
  skin(
    torso,
    hood,
    [
      [0.072, 0.164, 0.12],
      [0.092, 0.191, 0.142],
      [0.113, 0.193, 0.143],
      [0.132, 0.184, 0.134],
      [0.143, 0.182, 0.133],
    ],
    24,
  )
  for (const s of [-1, 1]) {
    rod(torso, accent, [s * 0.209, 0.432, 0.059], [s * 0.089, 0.485, 0.11], 0.012)
    rod(torso, hood, [s * 0.195, 0.437, 0.048], [s * 0.079, 0.496, 0.09], 0.014)
    box(torso, ink, s * 0.105, 0.247, -0.122, 0.106, 0.016, 0.014, 0, s * 0.71)
    for (let k = 0; k < 3; k++)
      box(torso, copper, s * 0.033, 0.183 + k * 0.061, -0.146, 0.009, 0.011, 0.012)
  }
  skin(
    torso,
    accent,
    [
      [0.491, 0.11, 0.091],
      [0.504, 0.129, 0.114],
      [0.515, 0.113, 0.106],
      [0.56, 0.087, 0.089],
    ],
    20,
  )
  skin(
    torso,
    hood,
    [
      [0.518, 0.113, 0.11],
      [0.532, 0.109, 0.108],
      [0.546, 0.098, 0.103],
    ],
    20,
  )
  for (let i = 0; i < 3; i++) {
    const y = 0.072 + i * 0.012
    cyl(torso, i === 1 ? accent : ink, 0, y, 0, 0.18, 0.012, 0.179, 22).scale.z = 0.143
  }
  // Slung utility bag with stitched front pocket, webbing and buckle.
  const pack = group(torso, 0.043, 0.071, 0.147)
  pack.rotation.z = -0.119
  skin(
    pack,
    ink,
    [
      [-0.079, 0.118, 0.042],
      [-0.052, 0.15, 0.061],
      [0.047, 0.143, 0.061],
      [0.07, 0.134, 0.047],
    ],
    16,
  )
  box(pack, '#364259', 0.006, -0.009, 0.056, 0.181, 0.069, 0.028)
  box(pack, copper, 0.052, -0.004, 0.074, 0.054, 0.022, 0.006)
  box(pack, '#121923', 0, 0.032, 0.062, 0.247, 0.011, 0.009)
  box(pack, accent, -0.082, 0.019, 0.07, 0.01, 0.031, 0.008)
  for (let i of [-1, 1]) box(pack, '#111a2a', i * 0.104, -0.073, 0.024, 0.024, 0.089, 0.019)
  rod(torso, ink, [0.126, 0.098, 0.131], [0.185, 0.177, 0.071], 0.022)
  rod(torso, ink, [-0.083, 0.108, 0.143], [-0.183, 0.188, 0.059], 0.022)
}
export function tailor(s, arm, fore, upper, lower, hood, accent, cloth, flesh) {
  const seam = '#57627a'
  skin(
    arm,
    accent,
    [
      [-0.299, 0.06, 0.06, 0.019, 0.016],
      [-0.252, 0.073, 0.074, 0.018, 0.014],
      [-0.239, 0.079, 0.083, 0.017, 0.013],
      [-0.218, 0.073, 0.075, 0.016, 0.012],
      [-0.185, 0.078, 0.076, 0.01, 0.009],
      [-0.049, 0.088, 0.088, 0.006],
    ],
    14,
  )
  skin(
    fore,
    accent,
    [
      [-0.227, 0.05, 0.061, -0.02],
      [-0.195, 0.066, 0.066, -0.019],
      [-0.163, 0.062, 0.069, -0.014],
      [-0.135, 0.072, 0.07, -0.011],
      [-0.119, 0.069, 0.065, -0.011],
      [-0.094, 0.077, 0.071, -0.006],
      [-0.029, 0.075, 0.072],
    ],
    14,
  )
  cyl(fore, hood, 0, -0.218, -0.022, 0.061, 0.052)
  cyl(fore, accent, 0, -0.221, -0.022, 0.062, 0.009)
  if (s < 0) {
    cyl(fore, '#191f2c', 0, -0.255, -0.022, 0.052, 0.031)
    box(fore, '#ce9c65', s * 0.054, -0.258, -0.029, 0.022, 0.05, 0.037)
    box(fore, '#303443', s * 0.066, -0.258, -0.029, 0.003, 0.043, 0.032)
  }
  for (let i = 0; i < 4; i++) {
    const z = -0.067 + i * 0.019,
      l = i === 3 ? 0.028 : 0.045
    rod(fore, flesh, [s * 0.012, -0.322, z], [-s * 0.005, -0.326 - l, z + 0.001], 0.012, 0.009)
  }
  skin(
    upper,
    cloth,
    [
      [-0.401, 0.067, 0.081, -0.014],
      [-0.341, 0.077, 0.096],
      [-0.309, 0.072, 0.089],
      [-0.144, 0.101, 0.112],
      [-0.035, 0.099, 0.113],
    ],
    16,
  )
  rod(upper, seam, [s * 0.088, -0.059, 0.047], [s * 0.077, -0.329, 0.006], 0.004)
  box(upper, '#34394f', s * 0.004, -0.102, 0.113, 0.121, 0.111, 0.017, 0, s * 0.074)
  box(upper, seam, s * 0.004, -0.081, 0.123, 0.121, 0.009, 0.009, 0, s * 0.074)
  box(upper, '#282d42', s * 0.106, -0.212, -0.017, 0.037, 0.139, 0.13)
  box(upper, '#e6b05e', s * 0.129, -0.203, -0.029, 0.009, 0.029, 0.016)
  for (let i = 0; i < 3; i++) {
    const y = -0.186 - i * 0.044
    cyl(lower, cloth, 0, y, 0.018, 0.075 - 0.003 * i, 0.048, 0.069 - 0.003 * i, 16).rotation.z =
      s * (0.13 - i * 0.12)
  }
  const shoe = '#feeece'
  skin(
    lower,
    '#dfd7c7',
    [
      [-0.454, 0.072, 0.138, -0.048],
      [-0.438, 0.077, 0.143, -0.047],
      [-0.42, 0.073, 0.135, -0.046],
      [-0.387, 0.077, 0.129, -0.047],
      [-0.335, 0.061, 0.066, 0.002],
    ],
    18,
  )
  for (let i = 0; i < 4; i++)
    box(lower, shoe, 0, -0.357 - i * 0.006, -0.06 - i * 0.021, 0.098, 0.009, 0.008, 0, 0, i * 0.063)
  box(lower, hood, 0, -0.378, 0.079, 0.095, 0.067, 0.011)
  box(lower, shoe, 0, -0.368, 0.085, 0.068, 0.011, 0.006)
}
export function visage(head, pony, female, flesh, hair, id) {
  const eyes = group(head, 0, 0.116, -0.117),
    lips = group(head, 0, 0.047, -0.117)
  const c = female ? '#722e32' : '#61312d'
  for (let s of [-1, 1]) {
    const socket = group(eyes, s * 0.043, 0, 0)
    socket.rotation.y = -s * 0.31
    oval(socket, '#361e22', 0, 0.0025, 0, 0.024, 0.011, 0.008, 12)
    oval(socket, '#e2ccb6', 0, -0.0007, -0.001, 0.022, 0.009, 0.009, 14)
    oval(socket, '#311e22', 0, 0, -0.008, 0.009, 0.009, 0.005, 16)
    oval(socket, '#f1ddd2', -0.002, 0.002, -0.013, 0.002, 0.002, 0.002, 8)
    rod(head, hair, [s * 0.019, 0.14, -0.123], [s * 0.051, 0.146, -0.113], 0.004, 0.006)
    rod(head, hair, [s * 0.051, 0.146, -0.113], [s * 0.074, 0.137, -0.097], 0.006, 0.002)
    rod(lips, c, [0, 0.004, -0.003], [s * 0.027, 0.003, 0.003], 0.004, 0.002)
    oval(head, '#7f442c', s * 0.008, 0.08, -0.14, 0.004, 0.002, 0.003)
    if (female) {
      const ring = model(
        head,
        new T.TorusGeometry(0.022, 0.0027, 5, 16),
        '#f0bb76',
        s * 0.112,
        0.062,
        0.004,
      )
      ring.rotation.y = s * 0.69
      for (let j = 0; j < 5; j++) {
        const t = j * 0.003
        rod(
          head,
          j % 2 ? hair : '#512731',
          [s * (0.072 + t), 0.24, -0.065],
          [s * (0.112 + t), 0.116, -0.073 + t],
          0.009,
          0.007,
        )
        rod(
          head,
          hair,
          [s * (0.112 + t), 0.116, -0.073 + t],
          [s * (0.094 + t), 0.022, -0.078 + t],
          0.007,
          0.001,
        )
      }
    }
  }
  oval(lips, female ? '#b25153' : '#874338', 0, -0.001, -0.003, 0.024, 0.005, 0.005, 14)
  if (female) {
    for (let i = 0; i < 11; i++) {
      let a = (TAU * i) / 11,
        x = 0.057 * Math.cos(a),
        z = 0.053 * Math.sin(a)
      skin(
        pony,
        ['#351c24', '#522c2b', '#452525', '#2a1720'][i % 4],
        [
          [-0.374 + 0.038 * Math.sin(a), 0.003, 0.007, 0.161 + z * 0.48, x * 0.51 + 0.046],
          [-0.299, 0.019, 0.019, 0.178 + z * 0.87, x * 0.92 + 0.036],
          [-0.248, 0.025, 0.021, 0.136 + z, x + 0.009],
          [-0.137, 0.026, 0.024, 0.113 + z, x],
          [-0.05, 0.02, 0.027, 0.105 + z, x],
          [0.02, 0.019, 0.016, 0.061 + z * 0.53, x * 0.48],
        ],
        7,
      )
    }
    rod(pony, '#dc9957', [0, 0.02, 0.059], [0, 0.02, 0.091], 0.065, 0.064)
  } else {
    for (let i = 0; i < 24; i++) {
      const x = 0.093 * Math.sin(i * 7.8),
        z = 0.086 * Math.cos(i * 4.75)
      oval(head, i % 3 ? '#2c2028' : '#482c25', x, 0.238 + (i % 4) * 0.013, z, 0.036, 0.042, 0.039)
    }
  }
  bake(eyes)
  bake(lips)
  return (t, speaking) => {
    eyes.scale.y = 1 - 0.956 * Math.pow(Math.max(0, Math.cos(t * 1.47 + id * 2.66 + 1.58)), 220)
    lips.scale.y = speaking ? 1.6 + 0.67 * Math.sin(t * 15.8) + 0.37 * Math.sin(t * 6.9) : 1
  }
}
