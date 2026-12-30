import * as T from 'three'
import { PI, TAU, rng } from './core.js'
export { T }
export const V = (...v) => new T.Vector3(...v),
  C = (c) => new T.Color(c)
const cache = new Map(),
  forms = new Map()
export function mat(c, lit = true) {
  if (c?.isMaterial) return c
  const k = c + '|' + lit
  if (!cache.has(k))
    cache.set(
      k,
      lit
        ? new T.MeshStandardMaterial({ color: c, roughness: 0.72 })
        : new T.MeshBasicMaterial({ color: c }),
    )
  return cache.get(k)
}
export const glow = (c) => mat(c, false)
export function place(parent, obj, x = 0, y = 0, z = 0) {
  obj.position.set(x, y, z)
  parent?.add(obj)
  return obj
}
export function group(p, ...xyz) {
  return place(p, new T.Group(), ...xyz)
}
export function model(p, g, c, x, y, z) {
  let m = new T.Mesh(g, mat(c))
  place(p, m, x, y, z)
  m.receiveShadow = true
  m.castShadow = !m.material.isMeshBasicMaterial
  return m
}
function form(key, f) {
  if (!forms.has(key)) forms.set(key, f())
  return forms.get(key)
}
export function box(p, c, x, y, z, w, h, d, ry = 0, rz = 0, rx = 0) {
  const o = model(
    p,
    form('box', () => new T.BoxGeometry()),
    c,
    x,
    y,
    z,
  )
  o.scale.set(w, h, d)
  o.rotation.set(rx, ry, rz)
  return o
}
export function cyl(p, c, x, y, z, r, h, rt = r, n = 10) {
  const k = 'c' + n + '/' + (rt / r).toFixed(2)
  const o = model(
    p,
    form(k, () => new T.CylinderGeometry(rt / r, 1, 1, n)),
    c,
    x,
    y,
    z,
  )
  o.scale.set(r, h, r)
  return o
}
export function oval(p, c, x, y, z, w, h, d, n = 10) {
  const o = model(
    p,
    form('s' + n, () => new T.SphereGeometry(1, n, Math.max(5, (n / 2) | 0))),
    c,
    x,
    y,
    z,
  )
  o.scale.set(w, h, d)
  return o
}
export function rod(p, c, a, b, r, rt = r, n = 8) {
  const u = V(...a),
    v = V(...b),
    m = u.clone().lerp(v, 0.5)
  let o = cyl(p, c, ...m.toArray(), r, u.distanceTo(v), rt, n)
  o.quaternion.setFromUnitVectors(V(0, 1, 0), v.sub(u).normalize())
  return o
}
export function polygon(p, c, verts) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(verts.flat(), 3))
  g.computeVertexNormals()
  return model(p, g, c, 0, 0, 0)
}
export function skin(p, c, rows, n = 12) {
  // [height, half width, half depth, centre Z, centre X]
  let a = [],
    indices = []
  rows.forEach(([y, w, d, z = 0, x = 0], j) => {
    for (let i = 0; i < n; i++) {
      let h = (i * TAU) / n,
        idx = j * n + i,
        o = j * n + ((i + 1) % n)
      a.push(x + Math.sin(h) * w, y, z + Math.cos(h) * d)
      if (j) indices.push(idx - n, o - n, idx, o - n, o, idx)
    }
  })
  for (let i = 1; i < n - 1; i++) {
    let t = (rows.length - 1) * n
    indices.push(0, i + 1, i, t, t + i, t + i + 1)
  }
  let g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(a, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return model(p, g, c, 0, 0, 0)
}
export function tex(w, h, fn) {
  const node = document.createElement('canvas')
  node.width = w
  node.height = h
  fn(node.getContext('2d'), w, h)
  const t = new T.CanvasTexture(node)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
const labels = new Map()
export function label(p, txt, x, y, z, w, h, fg = '#fff6cd', bg = '#102437', yaw = 0, face = 'bold') {
  let key = [txt, fg, bg, face].join()
  if (!labels.has(key)) {
    let m = new T.MeshBasicMaterial({
      map: tex(512, 128, (ctx) => {
        if (bg) {
          ctx.fillStyle = bg
          ctx.fillRect(0, 0, 512, 128)
        }
        ctx.font = face + ' 88px Arial, sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillStyle = fg
        ctx.fillText(txt, 256, 70, 485)
      }),
      transparent: !bg,
      side: T.DoubleSide,
      alphaTest: 0.03,
    })
    labels.set(key, m)
  }
  const o = model(
    p,
    form('sheet', () => new T.PlaneGeometry(1, 1)),
    labels.get(key),
    x,
    y,
    z,
  )
  o.rotation.y = yaw
  o.scale.set(w, h, 1)
  o.receiveShadow = false
  return o
}
let shadow
export function blob(p, x, z, w, d, y = 0.026) {
  if (!shadow)
    shadow = new T.MeshBasicMaterial({
      map: tex(128, 128, (k) => {
        let g = k.createRadialGradient(64, 64, 8, 64, 64, 64)
        g.addColorStop(0, 'rgba(25,13,41,.62)')
        g.addColorStop(0.65, 'rgba(26,15,46,.4)')
        g.addColorStop(1, 'rgba(20,10,30,0)')
        k.fillStyle = g
        k.fillRect(0, 0, 128, 128)
      }),
      transparent: true,
      depthWrite: false,
    })
  let o = model(
    p,
    form('sheet', () => new T.PlaneGeometry(1, 1)),
    shadow,
    x,
    y,
    z,
  )
  o.rotation.x = -PI / 2
  o.scale.set(w, d, 1)
  o.receiveShadow = false
  return o
}
const batchMats = [
  new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, side: T.DoubleSide }),
  new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
]
// Merge rigid, untextured meshes once in local coordinates. Retain textured decals and joints.
export function bake(p, shadows = true) {
  p.updateWorldMatrix(true, true)
  const inv = p.matrixWorld.clone().invert()
  let batches = [[], []]
  p.traverse((o) => {
    if (
      o.isMesh &&
      !o.material.map &&
      !o.material.transparent &&
      !o.material.vertexColors &&
      !o.material.isShaderMaterial &&
      !o.userData.keep
    )
      batches[+!!o.material.isMeshBasicMaterial].push(o)
  })
  batches.forEach((batch, j) => {
    if (batch.length === 0) return
    let a = [],
      b = [],
      cc = [],
      idx = [],
      m = new T.Matrix4(),
      nm = new T.Matrix3(),
      v = V()
    for (let o of batch) {
      const g = o.geometry,
        { position, normal } = g.attributes,
        c = o.material.color,
        k = a.length / 3
      m.multiplyMatrices(inv, o.matrixWorld)
      nm.getNormalMatrix(m)
      for (let i = 0; i < position.count; i++) {
        v.fromBufferAttribute(position, i).applyMatrix4(m)
        a.push(v.x, v.y, v.z)
        v.fromBufferAttribute(normal, i).applyNormalMatrix(nm)
        b.push(v.x, v.y, v.z)
        cc.push(c.r, c.g, c.b)
      }
      if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(k + g.index.getX(i))
      else for (let i = 0; i < position.count; i++) idx.push(k + i)
      o.removeFromParent()
    }
    let g = new T.BufferGeometry()
    for (let [name, arr] of [
      ['position', a],
      ['normal', b],
      ['color', cc],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(arr, 3))
    g.setIndex(idx)
    let o = model(p, g, batchMats[j], 0, 0, 0)
    o.castShadow = shadows && !j
    o.receiveShadow = !j
    o.userData.baked = true
  })
  return p
}
export function dispose(p) {
  p.traverse((o) => {
    if (o.userData.baked) o.geometry.dispose()
  })
  p.removeFromParent()
}
export function grain(c, tiling = 4, grid = 0) {
  let rand = rng(479),
    map = tex(256, 256, (k) => {
      let a = k.createImageData(256, 256)
      for (let i = 0; i < a.data.length; i += 4) {
        let v = 215 + rand() * 40
        a.data.set([v, v, v, 255], i)
      }
      k.putImageData(a, 0, 0)
      if (grid) {
        k.strokeStyle = 'rgba(0,0,0,.26)'
        k.lineWidth = 2
        for (let i = 0; i < 256; i += 256 / grid)
          for (let j = 0; j < 256; j += 256 / grid) k.strokeRect(i, j, 256 / grid, 256 / grid)
      }
    })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(tiling, tiling)
  return new T.MeshStandardMaterial({ color: c, map, roughness: 0.8 })
}
