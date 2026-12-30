import { LocalSession } from './session.js'
import { Game } from './game.js'
import { View } from './view.js'
import { UI } from './ui.js'
import { Sound } from './audio.js'
import { bind } from './input.js'
import { el } from './icons.js'
function boot() {
  let ui, G
  const sound = new Sound(),
    v = new View(el('scene'))
  function emit(type, value) {
    if (type === 'fx') sound.fx(value)
    else if (type === 'toast') ui?.toast(value)
    else if (type === 'complete') ui?.toast(value, true)
    else if (type === 'show') ui.show(value)
    else if (type === 'close') ui.close()
    else if (type === 'swap') {
      ui.toast(G.p.name + '  •  ' + (G.p.id ? 'Mekanik' : 'Kurir'), true)
      v.node.animate(
        [
          { filter: 'brightness(1.9) blur(6px)', transform: 'scale(1.24)' },
          { filter: 'none', transform: 'scale(1)' },
        ],
        { duration: 470 },
      )
    } else if (type === 'resetView' || type === 'restore') {
      if (G) {
        v.reset(G)
        v.size(G.state.settings)
        ui?.mobile()
      }
    }
  }
  G = new Game(v.world, v.people, emit)
  ui = new UI(G, v, sound)
  v.size(G.state.settings)
  if (G.state.seconds > 0) v.reset(G)
  const sample = bind(ui),
    session = new LocalSession(G)
  let prev = 0,
    lastPanel = '',
    redraw = true,
    manual = false
  function render(dt = 0) {
    v.draw(G, ui, dt)
    ui.update()
  }
  function step(dt, inp) {
    session.advance(dt, inp, v.low)
  }
  function frame(now) {
    requestAnimationFrame(frame)
    if (document.hidden || manual) return
    let delta = Math.max(0, (now - prev) / 1000),
      s = G.state.settings
    if (delta < 1 / s.limit - 0.001) return
    prev = now
    let dt = Math.min(0.09, delta),
      inp = sample(dt)
    sound.tick(G, v.yaw, ui.paused)
    if (ui.paused && lastPanel === ui.panel && !redraw && ui.panel !== 'story') return
    if (!ui.paused) {
      step(dt, inp)
      v.adaptive(delta, s)
    }
    render(dt)
    lastPanel = ui.panel
    redraw = false
  }
  const save = () => {
    if (!G.taxi) G.save(0, true)
  }
  window.addEventListener('resize', () => {
    v.size(G.state.settings)
    redraw = true
    ui.mobile()
  })
  window.addEventListener('pagehide', save)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      save()
      ui.clearInput()
      sound.tick(G, v.yaw, true)
    } else prev = performance.now()
  })
  v.node.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    save()
    ui.toast('Grafis dimuat ulang. Progres disimpan.')
  })
  v.node.addEventListener('webglcontextrestored', () => location.reload())
  if (__TEST__) {
    window.qa = {
      G,
      v,
      ui,
      sound,
      sample,
      step,
      render,
      manual(x = true) {
        manual = x
      },
    }
    manual = new URLSearchParams(location.search).has('manual')
  }
  G.people.update(G.state, G.p, 0, v.low)
  render()
  el('splash').hidden = true
  prev = performance.now()
  requestAnimationFrame(frame)
}
try {
  boot()
} catch (e) {
  console.error(e)
  el('splash').innerHTML =
    '<div class="logo">KAIZO</div><div>WebGL 2 diperlukan</div><p style="padding:20px;letter-spacing:0;text-align:center">Buka dengan Chrome, Firefox, Edge, atau Safari dan aktifkan akselerasi grafis.</p><button class="btn" onclick="location.reload()">Coba lagi</button>'
}
