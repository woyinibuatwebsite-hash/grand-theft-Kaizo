import radioURL from '../assets/laguna.mp3'
import { dist, clamp } from './core.js'
export class Sound {
  constructor() {
    this.playing = false
    this.radio = new Audio(radioURL)
    this.radio.loop = true
    this.radio.volume = 0.23
  }
  start() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume()
      return
    }
    try {
      let ctx = (this.ctx = new AudioContext()),
        bus = (this.bus = ctx.createGain())
      bus.gain.value = 0.3
      bus.connect(ctx.destination)
      let buffer = (this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate))
      let data = buffer.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      this.motor = this.voice('triangle', 48, 0)
      this.hum = this.voice('sawtooth', 69, 0)
      this.siren = this.voice('sine', 760, 0)
      this.tires = this.voice('noise', 640, 0)
      this.surf = this.voice('noise', 500, 0.016)
      this.rain = this.voice('noise', 2300, 0)
      this.burst = this.voice('noise', 900, 0)
      this.street = this.voice('sawtooth', 49, 0)
    } catch {
      this.ctx = null
    }
  }
  voice(type, f, v) {
    let ctx = this.ctx,
      noise = type === 'noise',
      o = noise ? ctx.createBufferSource() : ctx.createOscillator(),
      fil = ctx.createBiquadFilter()
    if (noise) {
      o.buffer = this.noise
      o.loop = true
      fil.frequency.value = f
    } else {
      o.frequency.value = f
      o.type = type
      fil.frequency.value = type === 'sawtooth' ? 176 : 3450
    }
    let gn = ctx.createGain(),
      pan = ctx.createStereoPanner()
    gn.gain.value = v
    o.connect(fil)
    fil.connect(gn)
    gn.connect(pan)
    pan.connect(this.bus)
    o.start()
    return { o, gn, pan, f: noise ? fil.frequency : o.frequency }
  }
  fx(type) {
    if (!this.ctx) return
    const config = {
      notify: ['sine', 910, 0.094, 0.16, 1450],
      click: ['sine', 633, 0.041, 0.05, 505],
      step: ['noise', 311, 0.16, 0.125, 128],
      splash: ['noise', 1530, 0.082, 0.26, 590],
      crash: ['noise', 987, 0.47, 0.56, 53],
      door: ['noise', 355, 0.41, 0.22, 58],
      horn: ['sawtooth', 270, 0.26, 0.36, 264],
      reward: ['triangle', 534, 0.093, 0.32, 1074],
    }
    let [wave, f, v, d, to] = config[type] || config.click
    let { o, f: hz, gn, pan } = this.voice(wave, f, v),
      now = this.ctx.currentTime
    hz.exponentialRampToValueAtTime(to, now + d)
    gn.gain.exponentialRampToValueAtTime(0.0001, now + d)
    o.stop(now + d + 0.02)
    o.onended = () => {
      o.disconnect()
      gn.disconnect()
      pan.disconnect()
    }
  }
  toggle() {
    if (this.playing) {
      this.radio.pause()
      this.playing = false
    } else {
      this.playing = true
      this.radio.play().catch(() => (this.playing = false))
    }
  }
  tick(g, yaw, muted) {
    const settings = g.state.settings
    this.radio.volume = muted ? 0 : settings.music
    if (!this.ctx) return
    const now = this.ctx.currentTime,
      c = g.car || g.taxi,
      t = g.state.seconds
    this.bus.gain.setTargetAtTime(muted ? 0 : settings.sound, now, 0.037)
    const set = (m, f, v, b = 0) => {
      m.f.setTargetAtTime(f, now, 0.061)
      m.gn.gain.setTargetAtTime(v, now, 0.064)
      m.pan.pan.value = b
    }
    const v = Math.abs(c?.speed || 0),
      r = c?.type === 5 ? 71 + (v % 10) * 8 + v * 1.77 : 38 + (v % 9) * 5.3 + v * 1.09
    set(this.burst, 815 + v * 19, c?.boosting ? 0.106 : 0)
    set(this.motor, r, c ? 0.15 : 0)
    set(this.hum, r * 1.497, c ? 0.066 : 0)
    set(this.tires, 517 + v * 35, c ? (g.braking && v > 4 ? 0.124 : 0.0013 * v) : 0)
    set(
      this.surf,
      295 + Math.sin(t) * 93,
      g.inside ? 0.006 : 0.009 + clamp((g.p.x + 55) / 100) * (0.045 + 0.019 * Math.sin(t * 0.8)),
      Math.cos(yaw) * 0.67,
    )
    set(this.rain, 2250, (g.inside ? 0.017 : 0.055) * g.wet)
    set(
      this.siren,
      680 + 195 * Math.sin(t * 5.4),
      g.state.wanted ? 0.059 * clamp(1 - g.copDistance / 110) : 0,
    )
    let d = 100,
      a
    for (let q of g.people.traffic) {
      let f = dist(q, g.p)
      if (f < d) {
        d = f
        a = q
      }
    }
    if (a)
      set(
        this.street,
        72 + a.speed * 2.4,
        g.inside ? 0 : 0.058 * clamp(1 - d / 31),
        Math.sin(Math.atan2(a.x - g.p.x, g.p.z - a.z) - yaw),
      )
    else set(this.street, 69, 0)
  }
}
