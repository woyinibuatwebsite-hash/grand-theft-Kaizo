import { playerCar, race, grid, poi, dist, mix, turn, clamp } from './core.js'

export const tracks = {
  race: { title: 'Sprint Teluk', points: race, time: 90, pay: 450 },
  neon: {
    title: 'Sirkuit Neon',
    points: [
      poi.race,
      grid(0, 0),
      grid(0, -192),
      grid(-192, -192),
      grid(-192, -96),
      grid(-96, -96),
      grid(-96, 96),
      poi.race,
    ],
    time: 110,
    pay: 780,
  },
  harbor: {
    title: 'Lintas Pelabuhan',
    points: [
      poi.race,
      grid(0, 288),
      grid(-288, 288),
      grid(-288, 192),
      grid(-192, 192),
      grid(-192, 96),
      grid(-96, 96),
      poi.race,
    ],
    time: 120,
    pay: 990,
  },
}
export function upgradeSave(s) {
  // Keep all existing car references, including cars bought before the update.
  for (const p of s.people) {
    if (p.vehicleIds.some((id) => s.cars[id]?.type === 5)) continue
    const id = s.cars.length,
      [x, z, a] = p.id ? [-298, 45, 0] : [11.65, 53.42, -0.54]
    s.cars.push(playerCar(id, 5, x, z, p.id ? 3 : 1, p.id, a))
    p.vehicleIds.unshift(id)
  }
  s.records ??= {}
  if (s.best && !s.records.race) s.records.race = { time: s.best }
  if (!tracks[s.track]) s.track = 'race'
  for (const car of s.cars) {
    car.boosting = false
    car.boost ??= 100
  }
}
export function recordFrame(job, car, elapsed) {
  // 10 Hz, centimetres and milliradians. No input, profile or location data leaves this device.
  const samples = (job.samples ??= [])
  if (samples.length / 3 > Math.floor(elapsed * 10)) return
  const a = car.a
  samples.push(
    Math.round(car.x * 100),
    Math.round(car.z * 100),
    Math.round(Math.atan2(Math.sin(a), Math.cos(a)) * 1000),
  )
}
export function replayFrame(record, elapsed) {
  const a = record?.samples
  if (!a?.length || elapsed > record.time || elapsed < 0) return null
  const x = elapsed * 10,
    i = Math.min(Math.floor(x) * 3, a.length - 3),
    j = Math.min(i + 3, a.length - 3),
    f = x - Math.floor(x)
  return {
    x: mix(a[i], a[j], f) / 100,
    z: mix(a[i + 1], a[j + 1], f) / 100,
    a: a[i + 2] / 1000 + turn(a[i + 2] / 1000, a[j + 2] / 1000) * f,
  }
}
export function scoreDrift(game, c, dt, brake, hit) {
  const slip = Math.abs(turn(c.angle, c.a))
  if (hit || c.type === 4 || c.type === 5) {
    game.drift = null
    return
  }
  if (brake && c.speed > 8 && slip > 0.24 && slip < 1.55) {
    const d = (game.drift ??= { points: 0, duration: 0, settle: 0 })
    d.duration += dt
    d.settle = 0
    d.points += c.speed * slip * dt * 8 * (1 + Math.min(d.duration, 3) * 0.5)
  } else if (game.drift) {
    const d = game.drift
    d.settle += dt
    if (d.settle > 0.62) {
      if (d.duration > 0.3 && slip < 0.3 && c.speed > 3) {
        const cash = clamp(Math.floor(d.points / 5), 1, 150)
        game.pay(cash, 'Drift')
        game.say('Drift  ' + Math.floor(d.points) + ' PT   +$' + cash)
      }
      game.drift = null
    }
  }
}
