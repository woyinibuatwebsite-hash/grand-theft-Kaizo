// A transport-free, single active player simulation boundary.
// The caller supplies elapsed time. Input messages cannot specify simulation time,
// world position, vehicle stats, inventory, mission rewards, or a new balance.
import { clamp } from './core.js'
const tick = 1 / 60
export function inputPacket(actor, seq, raw) {
  if (![raw.x, raw.z, raw.yaw].every(Number.isFinite)) throw new TypeError('Invalid movement')
  return {
    actor,
    seq,
    x: clamp(raw.x, -1, 1),
    z: clamp(raw.z, -1, 1),
    yaw: raw.yaw,
    run: !!raw.run,
    brake: !!raw.brake,
    boost: !!raw.boost,
    phone: !!raw.phone,
  }
}
export class LocalSession {
  constructor(game) {
    this.game = game
    this.seq = 0
    this.frame = 0
    this.acc = 0
    this.last = -1
  }
  accept(packet) {
    if (packet.actor !== this.game.p.id || !Number.isSafeInteger(packet.seq) || packet.seq <= this.last)
      return false
    this.held = inputPacket(packet.actor, packet.seq, packet)
    this.last = packet.seq
    return true
  }
  advance(dt, raw, low = false) {
    if (!Number.isFinite(dt) || dt < 0) throw new RangeError('Invalid time')
    this.accept(inputPacket(this.game.p.id, ++this.seq, raw))
    this.acc += dt
    while (this.acc + 1e-8 >= tick) {
      this.game.tick(tick, this.held, low)
      this.acc -= tick
      this.frame++
    }
  }
  snapshot() {
    let { people, cars, day, time, climate, stage, wanted, active } = this.game.state
    const pose = (o) => ({ id: o.id, x: o.x, z: o.z, a: o.a })
    return {
      version: 1,
      frame: this.frame,
      ack: this.last,
      active,
      day,
      time,
      climate,
      stage,
      wanted,
      actors: people.map((p) => ({ ...pose(p), car: p.car, outfit: p.outfit })),
      vehicles: cars.map((c) => ({
        ...pose(c),
        speed: c.speed,
        type: c.type,
        paint: c.paint,
        damage: c.damage,
      })),
    }
  }
}
