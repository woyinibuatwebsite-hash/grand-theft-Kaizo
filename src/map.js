import { X, Z, dist, route, sites, rings, roadNode, onLand, poi, grid, district } from './core.js'
const points = [
  [-424, -423, 464, 548],
  [-424, 163, 464, 260],
]
export function drawMap(c, g, yaw, big = false) {
  let ctx = c.getContext('2d'),
    w = c.width,
    h = c.height,
    p = g.p,
    goal = g.target
  const k = big ? Math.min(w / 570, h / 930) : w / (g.car ? 251 : 197)
  const origin = big ? { x: -193, z: 0 } : p
  const x = (n) => (n - origin.x) * k + w / 2,
    y = (n) => (n - origin.z) * k + h / 2
  const rect = (a, b, d, e, fill) => {
    ctx.fillStyle = fill
    ctx.fillRect(x(a), y(b), d * k, e * k)
  }
  ctx.fillStyle = '#174b62'
  ctx.fillRect(0, 0, w, h)
  let land = '#2d3443',
    green = '#2c514a',
    road = '#8899a7'
  for (let [a, b, d, e] of points) {
    rect(a, b, d, e, land)
    rect(a, b, 130, e, green)
    rect(16, b, 24, e, '#9d846c')
  }
  for (let n of X) rect(n - 7.8, -389, 15.6, 778, road)
  for (let n of Z) rect(-387, n - 7.8, 391, 15.6, road)
  for (let b of g.world.solids)
    if (b.w > 5 && b.d > 4) rect(b.x - b.w, b.z - b.d, 2 * b.w, 2 * b.d, '#1b2333')
  if (!big) {
    for (let n of X) rect(n - 0.39, -389, 0.78, 778, '#2e3b54')
    for (let n of Z) rect(-387, n - 0.39, 391, 0.78, '#2e3b54')
    for (const n of g.people.traffic)
      if (dist(n, p) < 137) rect(n.x - 1.81, n.z - 1.81, 3.63, 3.63, '#263042')
    for (let n of Z) for (let j = -40; j <= 42; j += 8) rect(14.1, n + j, 1.71, 2.08, '#0f362d')
    rect(22, -83, 17, 11, '#5e514b')
    rect(17, -77, 17, 2.01, '#d1ad82')
    const fade = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.498)
    fade.addColorStop(0, '#a9fff945')
    fade.addColorStop(1, '#a9fff900')
    ctx.beginPath()
    ctx.moveTo(w / 2, h / 2)
    ctx.arc(w / 2, h / 2, w * 0.5, yaw - 2.23, yaw - 0.91)
    ctx.closePath()
    ctx.fillStyle = fade
    ctx.fill()
  }
  function dot(p, r, color, edge = '#182232', t = '') {
    ctx.fillStyle = color
    ctx.strokeStyle = edge
    ctx.beginPath()
    ctx.arc(x(p.x), y(p.z), r, 0, 7)
    ctx.fill()
    ctx.lineWidth = big ? 3 : 2
    ctx.stroke()
    if (t) {
      ctx.fillStyle = '#11192a'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = 'bold ' + r * 1.4 + 'px sans-serif'
      ctx.fillText(t, x(p.x), y(p.z) + 1)
    }
  }
  if (goal) {
    let v = route(p, goal)
    ctx.lineCap = ctx.lineJoin = 'round'
    ctx.beginPath()
    v.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](x(p.x), y(p.z)))
    ctx.lineWidth = big ? 9 : 11
    ctx.strokeStyle = '#222133'
    ctx.stroke()
    ctx.lineWidth = big ? 6 : 7
    ctx.strokeStyle = g.state.route ? '#69fff0' : '#ffce50'
    ctx.stroke()
  }
  if (big) {
    ctx.font = 'bold 16px Body,sans-serif'
    ctx.fillStyle = '#a8acb9'
    ctx.textAlign = 'center'
    for (let [xx, zz] of [
      [-336, -205],
      [-141, -311],
      [-325, 13],
      [-186, 299],
      [-140, 83],
    ])
      ctx.fillText(district({ x: xx, z: zz }).toUpperCase(), x(xx), y(zz))
  }
  for (let s of sites)
    if (big || dist(s, p) < (g.car ? 114 : 96))
      dot(
        s,
        big ? 11 : 12,
        s.kind === 'race'
          ? '#ff6478'
          : s.kind === 'home'
            ? '#9ae5ff'
            : s.kind === 'garage'
              ? '#ffac64'
              : '#ebf4ed',
        '#354357',
        { home: 'H', garage: 'G', clinic: '+', race: 'R', biz: '$', flat: 'H' }[s.kind] || '•',
      )
  for (let c of g.state.cars)
    if ((c.owner === p.id || c.type === 4) && c.id !== p.car)
      dot(
        c,
        big ? 10 : 8,
        c.type === 4 ? '#f2a974' : '#56f8e0',
        '#232f42',
        big ? (c.type === 4 ? 'B' : c.type === 5 ? 'M' : 'K') : '',
      )
  if (big)
    rings.forEach((s, i) => {
      if (!g.state.found.includes(i)) dot(s, 5, '#fee398')
    })
  for (let c of g.people.cops) if (c.live) dot(c, 8, '#fb405b', '#77b9ff')
  if (goal) dot(goal, big ? 15 : 11, g.state.route ? '#62ffe0' : '#ffcf52', '#192431', '!')
  ctx.save()
  ctx.translate(x(p.x), y(p.z))
  ctx.rotate(yaw)
  ctx.beginPath()
  ctx.moveTo(0, -19)
  ctx.lineTo(14, 16)
  ctx.lineTo(0, 10)
  ctx.lineTo(-14, 16)
  ctx.closePath()
  ctx.fillStyle = '#58f4e3'
  ctx.strokeStyle = '#14242e'
  ctx.lineWidth = 4
  ctx.stroke()
  ctx.fill()
  ctx.restore()
  return (u, v) => {
    let a = origin.x + ((u - 0.5) * w) / k,
      b = origin.z + ((v - 0.5) * h) / k
    let near = sites
      .filter((s) => dist(s, grid(a, b)) < 15)
      .sort((s, t) => dist(s, grid(a, b)) - dist(t, grid(a, b)))[0]
    return (
      near ||
      (onLand(a, b) && {
        ...(g.world.blocked(a, b, 0.48) ? roadNode(grid(a, b)) : grid(a, b)),
        name: 'Pin pribadi',
      })
    )
  }
}
