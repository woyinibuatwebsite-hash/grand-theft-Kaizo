import { drivingEffects } from './motion.js'
import { vehicleWeather } from './coupe.js'
import { film } from './film.js'
import { replayFrame } from './racing.js'
import { T, V, place, group, model, glow, dispose, box } from './art.js'
import { clamp, move, dist, mix, turn, PI, sites, story } from './core.js'
import { buildCoast } from './coast.js'
import { roomScene } from './room.js'
import { skyWorld } from './sky.js'
import { carMesh, launchMesh, bikeMesh, person } from './models.js'
import { citizens } from './citizens.js'
export class View {
  constructor(node) {
    this.node = node
    this.renderer = new T.WebGLRenderer({
      canvas: node,
      antialias: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    })
    let r = this.renderer
    r.shadowMap.type = T.PCFShadowMap
    r.shadowMap.enabled = true
    this.film = film(r)
    this.scene = new T.Scene()
    this.cam = new T.PerspectiveCamera(62, 1, 0.045, 1430)
    this.room = roomScene()
    this.world = buildCoast(this.scene)
    this.sky = skyWorld(this.scene)
    this.world.street.prepare(this.scene)
    this.effects = drivingEffects(this.scene)
    this.people = citizens(this.scene, this.world)
    this.cars = new Map()
    this.humans = new Map()
    this.yaw = -0.091
    this.pitch = 0.055
    this.mode = 0
    this.aim = 0
    this.fps = 60
    this.lastLook = -2
    this.sunlight = new T.SpotLight('#fff1bf', 0, 44, 0.53, 0.57, 1.33)
    this.scene.add(this.sunlight, this.sunlight.target)
    this.ambient = new T.PointLight('#ffb570', 0, 24, 1.3)
    this.scene.add(this.ambient)
    this.suri = person(this.scene, 2, 5)
    this.ghost = group(this.scene)
    const ghostPaint = new T.MeshBasicMaterial({
      color: 0x52faff,
      transparent: true,
      opacity: 0.31,
      depthWrite: false,
    })
    box(this.ghost, ghostPaint, 0, 0.54, 0, 1.93, 0.69, 4.4)
    box(this.ghost, ghostPaint, 0, 1.08, 0, 1.52, 0.54, 2.44)
    for (let j of [-1, 1]) box(this.ghost, glow('#81ffff'), j * 0.62, 0.68, 2.21, 0.52, 0.052, 0.031)
    this.jets = group(this.scene)
    for (const j of [-1, 1]) {
      const m = model(this.jets, new T.ConeGeometry(0.107, 1.24, 10), glow('#68faff'), j * 0.734, 0.3, 2.85)
      m.rotation.x = PI / 2
    }
    this.gate = group(this.scene)
    for (let sign of [-1, 1]) {
      box(this.gate, glow('#6cffe7'), sign * 6, 2.17, 0, 0.168, 4.23, 0.18)
      box(this.gate, glow('#ffcf55'), sign * 5.3, 4.23, 0, 1.6, 0.298, 0.283)
    }
    this.marker = group(this.scene)
    let torus = model(this.marker, new T.TorusGeometry(1.35, 0.067, 6, 36), glow('#ffdf66'), 0, 0.175, 0)
    torus.rotation.x = PI / 2
    let hint = group(this.marker, 0, 2.3, 0)
    box(hint, glow('#ffdf66'), 0, 0, 0, 0.536, 0.536, 0.536, 0, PI / 4, 0.31)
    this.hint = hint
    this.portals = sites
      .filter((s) => s.inside)
      .map((s) => {
        let r = model(this.scene, new T.TorusGeometry(0.82, 0.039, 5, 24), glow('#61ebdd'), s.x, 0.16, s.z)
        r.rotation.x = PI / 2
        return r
      })
    this.scale = Math.min(devicePixelRatio, innerWidth < 900 ? 1.17 : 1.25)
    this.low = false
    this.samples = []
    this.GoalPos = V()
  }
  reset(g) {
    this.yaw = g.ride ? -1.04 : g.here.a || 0
    this.pitch = g.ride ? 0.255 : g.car ? 0.159 : 0.065
    this.mode = 0
    this.lastLook = -2
  }
  look(dx, dy, g) {
    const v = 0.0037 * g.state.settings.sense
    this.yaw += dx * v
    this.pitch = clamp(this.pitch + dy * v, -0.44, 1.14)
    this.lastLook = g.state.seconds
  }
  size(settings) {
    const w = innerWidth,
      h = innerHeight,
      device = Math.min(devicePixelRatio || 1, 2),
      q = settings.quality
    let scale =
      q === 'Tinggi' ? Math.min(device, 1.6) : q === 'Sedang' ? 1 : q === 'Rendah' ? 0.68 : this.scale
    scale = Math.min(scale, Math.sqrt((q === 'Tinggi' ? 2850000 : 1800000) / (w * h)))
    this.low = scale < 0.82 || q === 'Rendah'
    this.cam.aspect = w / h
    let width = Math.floor(w * scale),
      height = Math.floor(h * scale)
    if (width !== this.node.width || height !== this.node.height)
      this.renderer.setSize(width, height, false)
    let sh = settings.shadows && q !== 'Rendah' && (q !== 'Auto' || scale > 0.69)
    if (sh !== this.renderer.shadowMap.enabled) {
      this.renderer.shadowMap.enabled = sh
      this.scene.traverse((o) => {
        if (o.material) o.material.needsUpdate = true
      })
    }
  }
  adaptive(dt, settings) {
    if (settings.quality !== 'Auto' || document.hidden || dt <= 0) return
    // React early to sustained stalls without treating one shader compilation as a slow device.
    this.samples.push(Math.min(dt, 0.18))
    const stalls =
      this.samples.length >= 12 && this.samples.slice(-12).filter((t) => t > 0.074).length >= 10
    if (stalls || this.samples.length >= 45) {
      let fps = this.samples.length / this.samples.reduce((a, v) => a + v)
      this.fps = Math.round(fps)
      let old = this.scale
      if (stalls) this.scale = Math.max(0.58, Math.min(0.78, this.scale - 0.14))
      else if (fps < Math.min(30, settings.limit * 0.82)) this.scale = Math.max(0.58, this.scale - 0.1125)
      else if (fps > settings.limit * 0.91)
        this.scale = Math.min(innerWidth < 900 ? 1.33 : 1.13, this.scale + 0.052)
      if (old !== this.scale) this.size(settings)
      this.samples = []
    }
  }
  syncCars(g, pov, dt) {
    let list = g.state.cars.concat(g.taxi ? [g.taxi] : [])
    for (let [id, m] of this.cars)
      if (
        !list.includes(m.c) ||
        m.paint !== m.c.paint ||
        (m.c.type === 5 && m.outfit !== g.state.people[m.c.owner].outfit)
      ) {
        dispose(m.root)
        this.cars.delete(id)
      }
    for (let c of list) {
      let m = this.cars.get(c.id),
        show = dist(c, g.p) < (this.low ? 72 : 134)
      if (!show) {
        if (m) m.root.visible = false
        continue
      }
      if (!m) {
        m =
          c.type === 5
            ? bikeMesh(this.scene, c, g.state.people[c.owner].outfit)
            : (c.type === 4 ? launchMesh : carMesh)(this.scene, c)
        if (c.type === 5) m.outfit = g.state.people[c.owner].outfit
        m.c = c
        m.paint = c.paint
        this.cars.set(c.id, m)
      }
      let current = c === g.car || c === g.taxi
      m.root.visible = true
      m.setPose(g.state.seconds, current ? g.steer : 0, current && g.braking, current && pov)
    }
  }
  draw(g, ui, dt) {
    const { state: s, p, car, inside } = g,
      h = g.here,
      driving = car || g.taxi,
      t = s.seconds,
      settings = s.settings
    const { cam, renderer, scene, room } = this
    let photo = ui.app === 'camera',
      selfie = photo && ui.selfie && !driving,
      cinema = this.mode === 2 && !photo
    const sceneTalk = ui.panel === 'story' && !inside,
      caller = sceneTalk && story[s.stage]?.speaker === 'Suri'
    let pov = (this.mode === 1 || photo) && !selfie && !sceneTalk
    let sceneNow = inside ? room : scene
    if (inside) room.userData.visit(inside)
    if (driving && t - this.lastLook > 1.15 && Math.abs(driving.speed) > 1 && !photo) {
      this.yaw += turn(this.yaw, driving.a) * clamp(dt * (g.taxi ? 6 : 3.75))
      this.pitch = mix(this.pitch, 0.156, clamp(dt * 1.77))
    }
    if (!inside) this.syncCars(g, pov, dt)
    if (g.ride) this.world.wheel.update(t, g.ride)
    for (let q of s.people) {
      let current = q === p,
        m = this.humans.get(q.id)
      if (!m || m.outfit !== q.outfit) {
        if (m) dispose(m.root)
        m = person(scene, q.id, q.outfit)
        m.outfit = q.outfit
        this.humans.set(q.id, m)
      }
      let parent = inside && current ? room : scene
      if (m.root.parent !== parent) parent.add(m.root)
      m.root.visible = current ? !driving && !pov && !caller : q.car == null && dist(q, p) < 70
      if (!m.root.visible) continue
      let o = current ? h : q
      let height = inside && current ? 0.024 : Math.abs(o.x) < 7.7 || o.x > 16.5 ? 0.006 : 0.119
      m.root.position.set(o.x, height + (current ? (g.swim ? -0.96 : g.y) : 0), o.z)
      m.root.rotation.y = -o.a
      if (g.ride && current) {
        const cabin = this.world.wheel.cabin
        m.root.visible = !pov
        m.root.position.copy(cabin.localToWorld(V(0, -1.112, 0.04)))
        m.root.rotation.y = -this.yaw
      }
      if (current) m.pose(g.walk, g.pace, g.y > 0.07 && !g.swim, g.crouch, !!ui.app, g.swim, !!g.seat)
      else m.pose(t, 0)
    }
    const mobileVert = cam.aspect < 0.9
    let a = cinema ? this.yaw + 0.38 * t : this.yaw,
      tilt = cinema ? 0.29 + 0.114 * Math.sin(t) : this.pitch
    let bike = driving?.type === 5
    let r = driving ? (cinema ? 10 : bike ? 4.98 : 6.38) : cinema ? 4.13 : inside ? 2.73 : 3.7
    if (mobileVert) r *= driving ? 1.23 : 1.12
    let centerY = driving
      ? 1.23
      : 1.325 + g.y * 0.63 - (g.swim ? 0.92 : 0) - (g.crouch ? 0.29 : 0) - (g.seat ? 0.32 : 0)
    if (selfie) {
      a = h.a + PI
      r = 1.02
      centerY = 1.6
      tilt = 0.123
    }
    let fov = photo
      ? 53 / (ui.zoom || 1)
      : settings.fov + (mobileVert ? 8 : 0) + (driving ? clamp(Math.abs(driving.speed) * 0.195, 0, 8) : 0)
    this.zoomBoost = mix(this.zoomBoost || 0, car?.boosting ? 8 : 0, clamp(dt * 5))
    cam.fov = fov + (photo ? 0 : this.zoomBoost)
    cam.updateProjectionMatrix()
    if (pov) {
      let eye = driving ? this.cars.get(driving.id) : null
      let start = bike ? move(h, h.a, 0.036) : driving ? move(move(h, h.a, 0.115), h.a - PI / 2, 0.394) : h
      let eyeY = eye ? eye.h + 0.326 : centerY + 0.28
      if (driving && !photo) {
        tilt = clamp(tilt * 0.58, -0.21, 0.32)
        a = h.a + clamp(turn(h.a, a), -1.38, 1.38)
      }
      let b = move(start, a, 3)
      cam.position.set(start.x, eyeY, start.z)
      cam.lookAt(b.x, eyeY - Math.tan(tilt) * 3, b.z)
    } else {
      let focus = h
      if (sceneTalk) {
        if (caller) {
          const pt = sites.find((k) => k.id === story[s.stage].at)
          focus = { x: pt.x, z: pt.z - 1.48 }
          a = Math.atan2(focus.x - h.x, h.z - focus.z) - 0.22
        } else a = h.a + PI - 0.37
        r = 1.47
        centerY = 1.296
        tilt = 0.052
      }
      let end
      for (let d = 0.17; d <= r + 0.18; d += 0.17) {
        let b = move(focus, a, -Math.min(d, r) * Math.cos(tilt))
        let y = Math.max(0.273, centerY + Math.min(d, r) * Math.sin(tilt))
        if (
          inside
            ? Math.abs(b.x) > 6.64 || Math.abs(b.z) > 6.06 || y > 4.34
            : this.world.blocked(b.x, b.z, 0.155, y)
        )
          break
        end = V(b.x, y, b.z)
      }
      cam.position.copy(end || V(h.x, centerY + 0.41, h.z + 0.04))
      cam.lookAt(focus.x, centerY, focus.z)
    }
    if (g.ride) {
      const cab = this.world.wheel.cabin.localToWorld(V(0, 0.438, 0))
      const phi = cinema ? a : this.yaw
      if (pov) {
        const to = move(cab, phi, 3)
        cam.position.copy(cab)
        cam.lookAt(to.x, cab.y - 3 * Math.tan(tilt), to.z)
      } else if (selfie) {
        const pos = move(cab, this.yaw, 0.854)
        cam.position.set(pos.x, cab.y + 0.11, pos.z)
        cam.lookAt(cab.x, cab.y - 0.082, cab.z)
      } else {
        const pos = move(cab, phi, cinema ? -8.51 : -4.47)
        cam.position.set(pos.x, cab.y + 4 * Math.tan(tilt), pos.z)
        cam.lookAt(cab.x, cab.y - 0.39, cab.z)
      }
    }
    let mood
    cam.updateMatrixWorld()
    if (!inside) {
      const dest = story[s.stage],
        at = sites.find((o) => o.id === dest?.at)
      this.suri.root.visible = !!at && dest.speaker === 'Suri' && dist(p, at) < 54
      if (this.suri.root.visible) {
        let a = this.suri.root
        a.position.set(at.x, 0.12, at.z - 1.48)
        a.rotation.y = Math.atan2(a.position.x - p.x, a.position.z - p.z)
        this.suri.pose(t + (sceneTalk ? performance.now() * 0.001 : 0), 0, false, false, sceneTalk)
      }
      this.jets.visible = !!car?.boosting && !pov
      if (this.jets.visible) {
        this.jets.position.set(car.x, 0, car.z)
        this.jets.rotation.y = -car.a
        for (const [i, m] of this.jets.children.entries()) {
          m.position.set(
            (i ? 1 : -1) * (bike ? 0.24 : 0.734),
            bike ? 0.572 : 0.298,
            (bike ? 0.714 : 2.3) + 0.54,
          )
          m.scale.y = 0.96 + 0.1 * Math.sin(t * 45 + i)
        }
      }
      const best = s.records[s.track],
        ghost = s.job?.kind === 'race' && replayFrame(best, g.track.time - s.job.left)
      this.ghost.visible = !!ghost && dist(ghost, p) > 3
      if (this.ghost.visible) {
        this.ghost.position.set(ghost.x, 0.05, ghost.z)
        this.ghost.rotation.y = -ghost.a
        this.ghost.scale.set(best.chassis === 5 ? 0.31 : 1, 1, best.chassis === 5 ? 0.51 : 1)
      }
      this.gate.visible = s.job?.kind === 'race' && !!g.target && !s.route
      if (this.gate.visible) {
        this.gate.position.set(g.target.x, 0, g.target.z)
        const prev = g.track.points[s.job.lap - 1]
        this.gate.rotation.y = Math.abs(prev.x - g.target.x) > Math.abs(prev.z - g.target.z) ? PI / 2 : 0
      }
      mood = this.sky.update(p, s.time, t, s.climate, dt, cam)
      const { night, wet } = mood
      vehicleWeather(mood)
      g.wet = wet
      this.world.update(p, t, night, wet, this.low, s.found, mood.sunset, g.ride)
      let lamp = this.sunlight,
        lit = driving && (night > 0.26 || driving.lights)
      lamp.intensity = lit ? 188 : 0
      lamp.castShadow = false
      if (lit) {
        let z = move(h, h.a, 2.27),
          t = move(h, h.a, 16)
        lamp.position.set(z.x, 0.782, z.z)
        lamp.target.position.set(t.x, 0.05, t.z)
      }
      this.ambient.intensity = night * 34
      this.ambient.position.set(h.x + 3, 5, h.z + 1)
      for (let m of this.portals) m.visible = dist(m.position, p) < 40
      const b = g.target
      this.marker.visible = !!b && dist(h, b) < 47 && dist(h, b) > 1.6
      if (b) {
        this.marker.position.set(b.x, 0, b.z)
        this.hint.rotation.y = t * 1.69
        this.hint.position.y = 2.42 + 0.16 * Math.sin(t * 2.4)
      }
    }
    if (!inside) {
      this.effects.update(g, dt, this.low)
      if (pov && driving) {
        const model = this.cars.get(driving.id)
        if (model?.dash) {
          model.dash.mirror.visible = !this.low
          model.dash.show(g, model.root, scene, renderer, this.low)
        }
      }
    }
    if (!inside) this.world.street.reflect(renderer, scene, cam, mood, t, settings.quality, this.low)
    this.film.render(
      sceneNow,
      cam,
      mood,
      this.low,
      car?.boosting ? 0.88 : clamp((Math.abs(car?.speed || 0) - 26) / 50),
      sceneTalk ? 1.5 : selfie ? 1.08 : 0,
    )
  }
  capture() {
    let c = document.createElement('canvas')
    let w = this.node.width,
      h = this.node.height,
      k = Math.min(1, 600 / Math.max(w, h))
    c.width = w * k
    c.height = h * k
    c.getContext('2d').drawImage(this.node, 0, 0, c.width, c.height)
    return c.toDataURL('image/jpeg', 0.69)
  }
}
