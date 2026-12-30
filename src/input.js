import { el } from './icons.js'
import { clamp } from './core.js'
export function bind(ui) {
  let { view, game } = ui,
    keys = new Set(),
    pad = { x: 0, z: 0, id: null },
    pointer = {},
    holds = new Map(),
    old = []
  let hotkeys = {
    KeyC: 'cam',
    KeyF: 'use',
    KeyE: 'vehicle',
    KeyP: 'app:home',
    KeyM: 'map',
    KeyX: 'swap',
    KeyH: 'horn',
    KeyB: 'crouch',
    KeyL: 'light',
    KeyQ: 'left',
    KeyR: 'right',
    KeyT: 'radio',
    Space: 'jump',
  }
  function clear() {
    keys.clear()
    holds.clear()
    pointer = {}
    pad = { x: 0, z: 0, id: null }
    el('stick').style.transform = ''
    document.querySelectorAll('.hit').forEach((n) => n.classList.remove('hit'))
  }
  ui.clearInput = clear
  window.addEventListener('blur', clear)
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.code === 'Escape') {
      e.preventDefault()
      if (!e.repeat) ui.app || ui.panel ? ui.close() : ui.show('pause')
      return
    }
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return
    ui.sound.start()
    if (ui.app || ui.panel) {
      if (!e.repeat && ((e.code === 'KeyP' && ui.app) || (e.code === 'KeyM' && ui.panel === 'map')))
        ui.close()
      else if (!e.repeat && e.code === 'Space' && ui.app === 'camera') {
        e.preventDefault()
        ui.action('snap')
      }
      return
    }
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault()
    keys.add(e.code)
    if (!e.repeat && hotkeys[e.code]) ui.action(hotkeys[e.code])
  })
  document.addEventListener('keyup', (e) => keys.delete(e.code))
  function stick(e) {
    let r = el('pad').getBoundingClientRect(),
      x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2
    let k = Math.max(r.width * 0.38, Math.hypot(x, y))
    pad.x = x / k
    pad.z = -y / k
    el('stick').style.transform =
      'translate(' + pad.x * r.width * 0.305 + 'px,' + -pad.z * r.width * 0.305 + 'px)'
  }
  document.addEventListener('pointerdown', (e) => {
    ui.sound.start()
    let target = e.target.closest('[data-hold]')
    if (target) {
      target.setPointerCapture(e.pointerId)
      holds.set(e.pointerId, target)
      target.classList.add('hit')
    } else if (e.target.closest('#pad')) {
      el('pad').setPointerCapture(e.pointerId)
      pad.id = e.pointerId
      stick(e)
    } else if (e.target === el('scene')) {
      if (ui.app && ui.app !== 'camera') {
        ui.close()
        return
      }
      e.target.setPointerCapture(e.pointerId)
      pointer = { id: e.pointerId, x: e.clientX, y: e.clientY }
    }
  })
  document.addEventListener('pointermove', (e) => {
    if (e.pointerId === pad.id) stick(e)
    if (e.pointerId === pointer.id) {
      view.look(e.clientX - pointer.x, e.clientY - pointer.y, game)
      pointer.x = e.clientX
      pointer.y = e.clientY
    }
  })
  for (let name of ['pointerup', 'pointercancel', 'lostpointercapture'])
    document.addEventListener(name, (e) => {
      if (holds.has(e.pointerId)) {
        holds.get(e.pointerId).classList.remove('hit')
        holds.delete(e.pointerId)
      }
      if (pointer.id === e.pointerId) pointer = {}
      if (pad.id === e.pointerId) {
        pad = { x: 0, z: 0, id: null }
        el('stick').style.transform = ''
      }
    })
  el('scene').oncontextmenu = (e) => e.preventDefault()
  document.addEventListener('submit', (e) => e.preventDefault())
  el('apps').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.id === 'text') ui.action('send')
  })
  let swipe
  el('device').addEventListener('pointerdown', (e) => (swipe = e.clientX))
  el('device').addEventListener('pointerup', (e) => {
    if (e.clientX - swipe > 120 && e.target.tagName !== 'INPUT')
      ui.app === 'home' ? ui.close() : ui.open('home')
  })
  return (dt) => {
    let down = (...codes) =>
      +codes.some((k) => keys.has(k) || Array.from(holds.values()).some((e) => e.dataset.hold === k))
    let x = pad.x + down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft')
    const gas = down('KeyW', 'ArrowUp'),
      rev = down('KeyS', 'ArrowDown')
    let z = (game.car && (gas || rev) ? 0 : pad.z) + gas - rev
    let boost = !!down('KeyN', 'ShiftLeft', 'ShiftRight')
    let brake = !!down('Space'),
      run = !!down('ShiftLeft', 'ShiftRight') || Math.hypot(pad.x, pad.z) > 0.87
    let gp
    try {
      gp = navigator.getGamepads?.()[0]
    } catch {}
    if (gp) {
      const pressed = (n) => gp.buttons[n]?.pressed,
        axis = (n) => (Math.abs(gp.axes[n]) > 0.14 ? gp.axes[n] : 0)
      if (pressed(9) && !old[9]) ui.paused ? ui.close() : ui.show('pause')
      else if (pressed(1) && !old[1]) ui.app || ui.panel ? ui.close() : ui.open('home')
      else if (!ui.paused && !ui.app) {
        if (pressed(0) && !old[0]) game.jump()
        if (pressed(2) && !old[2]) game.interact()
        if (pressed(3) && !old[3]) game.switch()
        if (pressed(5) && !old[5]) ui.action('cam')
        x += axis(0)
        z -= axis(1)
        z += (gp.buttons[7]?.value || 0) - (gp.buttons[6]?.value || 0)
        if (axis(2) || axis(3)) view.look(axis(2) * dt * 720, axis(3) * dt * 480, game)
        brake = brake || pressed(0)
        run = run || pressed(10)
        boost = boost || pressed(4)
      }
      old = gp.buttons.map((b) => b.pressed)
    }
    if (ui.app || ui.paused) {
      x = z = 0
      brake = true
    }
    return { x: clamp(x, -1, 1), z: clamp(z, -1, 1), brake, run, boost, yaw: view.yaw, phone: !!ui.app }
  }
}
