import { T, V, box, group, model, glow, oval, rod, bake, tex } from './art.js'
import { PI, clamp, move, route, dist, rng, X, Z } from './core.js'
import { drawMap } from './map.js'

// All driving marks and particles live in fixed-size pools shared by every vehicle.
export function drivingEffects(scene) {
  const rand = rng(5180),
    pose = new T.Object3D()
  const shape = new T.Shape()
  shape.moveTo(-0.79, -0.31)
  shape.lineTo(0, 0.24)
  shape.lineTo(0.79, -0.31)
  shape.lineTo(0.79, 0.04)
  shape.lineTo(0, 0.63)
  shape.lineTo(-0.79, 0.04)
  shape.closePath()
  const guides = new T.InstancedMesh(
    new T.ShapeGeometry(shape).rotateX(-PI * 0.5),
    new T.MeshBasicMaterial({
      color: 0xffdd70,
      transparent: true,
      opacity: 0.81,
      side: T.DoubleSide,
      depthWrite: false,
    }),
    24,
  )
  guides.frustumCulled = false
  guides.count = 0
  const trail = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1).rotateX(-PI * 0.5),
    new T.MeshBasicMaterial({ color: '#211d29', transparent: true, opacity: 0.63, depthWrite: false }),
    288,
  )
  trail.frustumCulled = false
  trail.count = 0
  scene.add(trail, guides)
  const puffs = [],
    cloud = tex(64, 64, (k) => {
      const gr = k.createRadialGradient(32, 32, 0, 32, 32, 32)
      gr.addColorStop(0, '#fff')
      gr.addColorStop(0.53, '#ffffff86')
      gr.addColorStop(1, '#fff0')
      k.fillStyle = gr
      k.fillRect(0, 0, 64, 64)
    })
  for (let i = 0; i < 28; i++) {
    const m = new T.Sprite(new T.SpriteMaterial({ map: cloud, transparent: true, depthWrite: false }))
    m.visible = false
    puffs.push(m)
    scene.add(m)
  }
  let lastCar,
    oldPoints = null,
    marks = 0,
    count = 0,
    smokeAt = 0,
    lastTime = -1,
    previousRoute,
    previousStart
  function update(G, dt, low) {
    const car = G.car,
      t = G.state.seconds,
      goal = G.target
    if (t < lastTime) {
      marks = trail.count = 0
      for (const p of puffs) p.visible = false
      oldPoints = null
      smokeAt = 0
    }
    if (!car || car !== lastCar) oldPoints = null
    lastTime = t
    lastCar = car
    const speed = Math.abs(car?.speed || 0)
    const boat = car?.type === 4,
      steep = G.braking && speed > 5.5,
      beach = car && car.x > 16.7
    for (const p of puffs)
      if (p.visible) {
        const a = (t - p.userData.t) * 1.49
        if (a > 1 || a < 0) {
          p.visible = false
          continue
        }
        p.position.y += dt * p.userData.lift
        p.position.x += dt * p.userData.drift
        p.material.opacity = (1 - a) * p.userData.max
        p.scale.setScalar(0.28 + a * 1.62)
      }
    if (car && !boat && (steep || (beach && speed > 4.1) || (speed > 11 && G.wet > 0.27))) {
      const bike = car.type === 5,
        rear = move(car, car.a, bike ? -0.74 : -1.4)
      const ps = bike ? [rear] : [-1, 1].map((j) => move(rear, car.a + PI / 2, j * 0.91))
      const h = car.x > 7.73 && car.x < 16.52 ? 0.126 : beach ? 0.022 : -0.013
      for (const [i, p] of ps.entries()) {
        const a = oldPoints?.[i]
        if (a && steep && !beach) {
          const L = dist(a, p)
          if (L > 0.007 && L < 5.8 && a.h === h) {
            pose.position.set((p.x + a.x) / 2, h, (p.z + a.z) / 2)
            pose.rotation.set(0, Math.atan2(p.x - a.x, p.z - a.z), 0)
            pose.scale.set(bike ? 0.131 : 0.216, 1, L + 0.032)
            pose.updateMatrix()
            trail.setMatrixAt(marks++ % 288, pose.matrix)
            trail.count = Math.min(288, marks)
            trail.instanceMatrix.needsUpdate = true
          }
        }
        p.h = h
        if (t > smokeAt) {
          const q = puffs[count++ % puffs.length]
          q.visible = true
          q.position.set(p.x, h + 0.13, p.z)
          q.material.color.set(beach ? '#e7b67d' : G.wet > 0.25 ? '#c0dbfb' : '#e8e7db')
          q.material.opacity = 0
          q.userData = { t, max: steep ? 0.61 : 0.35, lift: 0.58 + rand(), drift: rand() * 1.44 - 0.72 }
        }
      }
      if (t > smokeAt) smokeAt = t + (low ? 0.094 : 0.041)
      oldPoints = ps
    } else oldPoints = null
    guides.count = 0
    if (!car || boat || !goal || G.inside) return
    if (!previousStart || goal !== previousRoute?.at(-1) || dist(car, previousStart) > 2.5) {
      previousStart = { x: car.x, z: car.z }
      previousRoute = route(previousStart, goal)
    }
    const path = previousRoute
    guides.material.color.set(G.state.route ? '#66ffe1' : '#ffda61')
    guides.material.opacity = 0.71 + Math.sin(t * 3) * 0.117
    for (let i = 1; i < path.length; i++) {
      let a = path[i - 1],
        b = path[i],
        l = dist(a, b)
      if (!((a.x === b.x && X.includes(a.x)) || (a.z === b.z && Z.includes(a.z)))) continue
      const heading = Math.atan2(b.x - a.x, a.z - b.z)
      for (let d = 3; d < l && guides.count < 24; d += 6) {
        const c = move(move(b, heading, -d), heading + PI / 2, 1.98)
        if (dist(c, car) > 118 || dist(c, car) < 5) continue
        pose.position.set(c.x, 0.036, c.z)
        pose.rotation.set(0, -heading, 0)
        pose.scale.setScalar(0.92)
        pose.updateMatrix()
        guides.setMatrixAt(guides.count++, pose.matrix)
      }
    }
    guides.instanceMatrix.needsUpdate = true
  }
  return { update }
}

// Shared live dashboard. Only the currently occupied interior is visible.
let dash
function devices() {
  if (dash) return dash
  const texture = tex(384, 192, () => {}),
    dial = tex(256, 96, () => {})
  const mirror = new T.WebGLRenderTarget(384, 112, { colorSpace: T.SRGBColorSpace })
  const cam = new T.PerspectiveCamera(36, 384 / 112, 0.08, 240)
  const screen = new T.MeshBasicMaterial({ map: texture }),
    gauge = new T.MeshBasicMaterial({ map: dial })
  const glass = new T.MeshBasicMaterial({ map: mirror.texture })
  const atlas = document.createElement('canvas')
  atlas.width = atlas.height = 256
  const canvas = texture.image,
    k = canvas.getContext('2d'),
    q = dial.image.getContext('2d')
  let last = -2,
    prev = null
  function show(G, root, scene, renderer, low) {
    const c = G.car || G.taxi,
      t = G.state.seconds
    if (prev === c && Math.abs(t - last) < (low ? 0.21 : 0.089)) return
    prev = c
    last = t
    drawMap(atlas, G, c.a)
    k.fillStyle = '#0a1322'
    k.fillRect(0, 0, 384, 192)
    k.drawImage(atlas, 0, 0, 192, 192)
    k.fillStyle = '#67ffda'
    k.font = 'bold 24px sans-serif'
    k.fillText('SAGARA', 209, 39)
    k.fillStyle = '#ffcf60'
    k.font = 'bold 38px sans-serif'
    k.fillText(G.target ? Math.round(dist(c, G.target)) + ' m' : 'GPS', 208, 94, 170)
    k.font = 'bold 21px sans-serif'
    k.fillStyle = '#dbe1fc'
    k.fillText(G.target?.name || 'Laguna 87.2', 208, 133, 164)
    k.fillStyle = '#44cdbb'
    k.fillRect(208, 161, 1.56 * c.fuel, 6)
    q.fillStyle = '#0e1425'
    q.fillRect(0, 0, 256, 96)
    q.font = 'italic bold 59px sans-serif'
    q.fillStyle = '#e4f9fb'
    q.fillText(String(Math.round(Math.abs(c.speed) * 3.6)).padStart(3, '0'), 12, 69)
    q.font = 'bold 23px sans-serif'
    q.fillStyle = '#74dfcd'
    q.fillText('KM/H', 120, 68)
    q.font = 'bold 46px sans-serif'
    q.fillStyle = '#ffb358'
    q.fillText(c.speed < -0.2 ? 'R' : Math.min(6, 1 + Math.floor(c.speed / 9)), 212, 64)
    texture.needsUpdate = dial.needsUpdate = true
    if (low) return
    cam.position.set(c.x, 1.34, c.z)
    const rear = move(c, c.a, -16)
    cam.lookAt(rear.x, 1.06, rear.z)
    const auto = renderer.shadowMap.autoUpdate
    try {
      root.visible = false
      renderer.shadowMap.autoUpdate = false
      renderer.setRenderTarget(mirror)
      renderer.render(scene, cam)
    } finally {
      renderer.shadowMap.autoUpdate = auto
      root.visible = true
      renderer.setRenderTarget(null)
    }
  }
  dash = { show, screen, gauge, glass }
  return dash
}
export function cockpit(p, steering, h) {
  const { screen, gauge, glass, show } = devices(),
    trim = group(p),
    mirror = group(p, -0.097, h + 0.445, -0.805)
  box(trim, '#151c27', 0, h + 0.081, -0.699, 0.314, 0.174, 0.052)
  const lcd = model(p, new T.PlaneGeometry(0.294, 0.146), screen, 0, h + 0.084, -0.67)
  lcd.rotation.y = 0
  model(p, new T.PlaneGeometry(0.231, 0.082), gauge, -0.391, h + 0.089, -0.748)
  box(mirror, '#171621', 0, 0, 0, 0.349, 0.113, 0.039)
  const m = model(mirror, new T.PlaneGeometry(0.33, 0.096), glass, 0, 0, 0.021)
  m.scale.x = -1
  m.material.side = T.DoubleSide
  for (const j of [-1, 1]) {
    rod(trim, '#181b2a', [j * 0.885, h, -1.081], [j * 0.652, h + 0.48, -0.361], 0.052, 0.07)
    for (let i = 0; i < 10; i++)
      box(trim, '#101725', 0.229 + i * 0.021, h + 0.071, -0.733, 0.01, 0.086, 0.024)
    const hand = group(steering, 0.152 * j, 0.024, 0.009)
    oval(hand, '#181e2a', 0, 0, 0, 0.038, 0.056, 0.039)
    for (let k = 0; k < 4; k++) {
      oval(hand, '#393743', j * 0.006, -0.034 + k * 0.02, -0.017, 0.033, 0.013, 0.039)
    }
    oval(hand, '#383a43', -j * 0.026, 0.017, 0.011, 0.027, 0.03, 0.017)
    rod(hand, '#24283a', [0, -0.02, 0.013], [j * 0.038, -0.063, 0.091], 0.038, 0.047)
    rod(hand, '#d3c8ae', [j * 0.038, -0.063, 0.09], [j * 0.14, -0.305, 0.34], 0.053, 0.071)
    box(hand, '#eea867', 0, -0.024, 0.046, 0.053, 0.014, 0.009)
    bake(hand)
  }
  bake(trim)
  return { mirror, show }
}
