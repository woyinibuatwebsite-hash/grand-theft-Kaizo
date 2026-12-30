// Fixed in-world code, not an authentication service. No external calls or data.
import { btn, hint, row, icon, esc, el } from './icons.js'
import { clock, weather, story, sites, district } from './core.js'
export function calc(a, op, b) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 'Error'
  const n = op === '×' ? a * b : op === '÷' ? a / b : op === '−' ? a - b : a + b
  return Number.isFinite(n) ? String(Number(n.toPrecision(11))) : 'Error'
}
function pad(chars, k) {
  return (
    '<div class="keys">' +
    chars
      .map((ch) => btn(k + ':' + ch, ch, '', 'btn' + (/^[÷×−+=]$/.test(ch) ? ' primary' : '')))
      .join('') +
    '</div>'
  )
}
export function miniApp(u, k) {
  const g = u.game.state,
    p = u.game.p,
    partner = g.people[1 - p.id]
  if (k === 'calculator') {
    return {
      title: 'Kalkulator',
      h:
        '<div class="display">' +
        (u.lhs != null ? '<small>' + esc(u.lhs) + ' ' + esc(u.op) + '</small>' : '') +
        esc(u.num || '0') +
        '</div>' +
        pad(['C', '±', '%', '÷', 7, 8, 9, '×', 4, 5, 6, '−', 1, 2, 3, '+', 0, '.', '⌫', '='], 'num'),
    }
  }
  if (k === 'lock' || k === 'dialer') {
    let lock = k === 'lock',
      value = u.code || ''
    return {
      title: lock ? 'Terkunci' : 'Papan angka',
      h:
        hint(
          lock ? 'PIN fiktif perangkat • 2048' : '101 Suri  /  102 ' + partner.name + '  /  103 Bengkel',
        ) +
        '<div class="display">' +
        (lock ? '●'.repeat(value.length) + '–'.repeat(4 - value.length) : esc(value) || '–') +
        '</div>' +
        pad([1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '⌫'], 'key') +
        btn('checkCode', lock ? 'Buka' : 'Panggil', lock ? 'ok' : 'calls', 'btn primary'),
    }
  }
  if (k === 'search') {
    return {
      title: 'Cari tempat',
      h:
        '<input type="search" id="query" placeholder="Cari nama lokasi…" maxlength="50">' +
        sites
          .map(
            (b) =>
              '<button class="line result" data-do="go:' +
              b.id +
              '">' +
              icon('pin', 16) +
              b.name +
              '</button>',
          )
          .join(''),
    }
  }
  if (k === 'inbox') {
    return {
      title: 'Kotak masuk',
      h: [
        '<h3>Tim Laguna</h3>',
        hint(story[g.stage]?.verb || 'Kasus ditutup • ' + g.ending),
        btn('goal', 'Lacak', 'flag'),
        '<h3>Info kota</h3>',
        hint('Hari ' + g.day + ' • ' + weather[g.climate] + ' di ' + district(p)),
        ...g.news.slice(0, 5).map((s) => hint(esc(s))),
        '<h3>Pesan terbaru</h3>',
        ...p.messages
          .slice(-4)
          .reverse()
          .map((m) => hint(esc(m.from) + ' • ' + esc(m.text))),
      ].join(''),
    }
  }
}
export function miniAction(u, k, a) {
  const p = u.game.p
  if (k === 'unlockMode') {
    p.lock = !p.lock
    u.toast(p.lock ? 'PIN aktif • 2048' : 'PIN dimatikan')
  } else if (k === 'key') {
    if (a === 'C') u.code = ''
    else if (a === '⌫') u.code = (u.code || '').slice(0, -1)
    else u.code = ((u.code || '') + a).slice(0, u.app === 'lock' ? 4 : 3)
  } else if (k === 'checkCode') {
    if (u.app === 'lock') {
      if (u.code === '2048') {
        u.unlocked = true
        u.open('home')
        return true
      }
      u.toast('PIN salah • Kode game 2048')
    } else {
      if (['101', '102', '103'].includes(u.code)) {
        u.action('dial:' + (Number(u.code) - 101))
        return true
      }
      u.toast('Nomor tidak terdaftar')
    }
    u.code = ''
  } else if (k === 'num') {
    if (a === 'C' || u.num === 'Error') {
      u.num = ''
      u.lhs = null
      u.op = ''
      u.just = false
    } else if ('÷×−+='.includes(a)) {
      if (u.lhs != null && u.num !== '') u.num = calc(+u.lhs, u.op, +u.num)
      if (a === '=' || u.num === 'Error') {
        u.lhs = null
        u.op = ''
        u.just = true
      } else {
        u.op = a
        u.lhs = u.num || u.lhs || '0'
        u.num = ''
        u.just = false
      }
    } else if (a === '⌫') {
      u.num = (u.num || '').slice(0, -1)
    } else if (a === '±' || a === '%') {
      u.num = String((+u.num || 0) * (a === '±' ? -1 : 0.01))
    } else {
      if (!u.num || u.just) u.num = ''
      u.just = false
      if ((a !== '.' || !u.num.includes('.')) && u.num.length < 12) u.num += a === '.' && !u.num ? '0.' : a
    }
  } else return false
  u.refresh()
  return true
}
