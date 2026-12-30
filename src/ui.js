import { subjectFor } from './pier.js'
import { el, esc, put, icon, btn, line, row, hint, field, skyIcon, money } from './icons.js'
import { appAction, renderApp, slider } from './apps.js'
import { dist, clamp, clock, district, weather, sites, poi, story, spec, newGame } from './core.js'
import { V } from './art.js'
import { drawMap } from './map.js'
import { readSlot } from './game.js'
const button = (k, n, label, shortcut, cls = 'orb') =>
  '<button title="' +
  label +
  '" aria-label="' +
  label +
  '" class="' +
  cls +
  '" data-do="' +
  k +
  '">' +
  icon(n, 22) +
  (shortcut ? '<kbd>' + shortcut + '</kbd>' : '') +
  '</button>'
const press = (k, n, label, m = false) =>
  '<button aria-label="' +
  label +
  '" data-hold="' +
  k +
  '" class="' +
  (m ? 'major' : '') +
  '">' +
  icon(n, m ? 28 : 21) +
  '</button>'
function select(k, t, v, list) {
  return (
    '<label class="row">' +
    t +
    '<select data-key="' +
    k +
    '">' +
    list.map((x) => '<option ' + (v === x ? 'selected' : '') + '>' + x + '</option>').join('') +
    '</select></label>'
  )
}
export class UI {
  constructor(game, view, sound) {
    this.game = game
    this.view = view
    this.sound = sound
    this.app = ''
    this.panel = ''
    this.timer = 0
    this.zoom = 1
    this.selfie = false
    this.last = 0
    put('menu', icon('pause', 20, true))
    document.addEventListener('click', (e) => {
      let b = e.target.closest('[data-do]')
      if (b) {
        this.sound.start()
        this.sound.fx('click')
        this.action(b.dataset.do)
      }
      if (e.target === el('screen')) this.close()
    })
    document.addEventListener('input', (e) => {
      let t = e.target,
        k = t.dataset.key,
        s = this.game.state
      if (t.id === 'query') {
        for (let b of el('apps').querySelectorAll('.result'))
          b.hidden = !b.textContent.toLowerCase().includes(t.value.trim().toLowerCase())
      }
      if (t.id === 'notes') this.game.p.notes = t.value
      if (!k) return
      let v = t.type === 'checkbox' ? t.checked : t.value
      if (k === 'bright') {
        el('device').style.filter = 'brightness(' + v + ')'
        this.game.p.bright = +v
      } else if (k === 'time') s.time = +v * 60
      else if (k === 'weather') {
        s.autoWeather = v === 'Otomatis'
        if (!s.autoWeather) s.climate = weather.indexOf(v)
        else s.nextWeather = s.seconds + 90
      } else s.settings[k] = typeof s.settings[k] === 'number' ? Number(v) : v
      this.view.size(s.settings)
      this.mobile()
      if (el('worldTime')) el('worldTime').textContent = clock(s.time)
    })
    this.mobile()
  }
  mobile() {
    this.touch =
      matchMedia('(pointer:coarse)').matches ||
      navigator.maxTouchPoints > 0 ||
      this.game.state.settings.touch
    el('game').classList.toggle('mobile', this.touch)
  }
  get paused() {
    return !!this.panel
  }
  toast(text, win = false) {
    let n = el('notice')
    clearTimeout(this.timer)
    n.textContent = text
    n.className = 'show' + (win ? ' win' : '')
    this.timer = setTimeout(() => (n.className = ''), win ? 3100 : 2900)
  }
  close() {
    this.unlocked = false
    this.app = ''
    this.panel = ''
    this.refresh()
  }
  open(app) {
    if (app === 'map') return this.show('map')
    if (this.game.p.battery <= 0) return this.toast('Baterai habis • Isi daya di rumah atau mobil pribadi')
    if (this.game.p.lock && !this.unlocked && !this.app && app === 'home') app = 'lock'
    if (app === 'dialer' || app === 'lock') this.code = ''
    if (app === 'camera') {
      this.selfie = false
      this.zoom = 1
    }
    this.panel = ''
    this.app = app
    this.refresh()
  }
  show(panel) {
    this.unlocked = false
    this.app = ''
    this.panel = { home: 'residence', radio: 'station' }[panel] || panel
    this.refresh()
  }
  refresh() {
    let G = this.game,
      g = G.state,
      p = G.p,
      ph = !!this.app,
      k = this.panel,
      cam = this.app === 'camera'
    this.clearInput?.()
    el('hud').hidden = ph || !!k
    el('screen').hidden = !k
    el('device').hidden = !ph || cam
    el('cameraUI').hidden = !cam
    if (cam) {
      put(
        'cameraUI',
        '<span id="subject"></span>' +
          button('app:home', 'close', 'Tutup kamera') +
          btn('zoom', this.zoom + '×', '', 'orb') +
          btn('snap', '<span aria-label="Jepret"></span>', '', 'shutter') +
          (!G.car ? button('flip', 'flip', 'Balik kamera') : '') +
          button('app:gallery', 'gallery', 'Galeri'),
      )
      return
    }
    if (ph) {
      let home = this.app === 'home' || this.app === 'lock',
        page = renderApp(this)
      el('device').className = home ? 'home' + (p.wall ? ' alt' : '') : ''
      el('device').style.filter = 'brightness(' + (p.bright ?? 1) + ')'
      el('apps').innerHTML =
        (home
          ? ''
          : row('<h2>' + page.title + '</h2>', button('app:home', 'apps', 'Menu HP', '', 'round'))) + page.h
      el('apps').scrollTop = this.app === 'messages' ? 99999 : 0
      put(
        'phoneNav',
        this.app === 'lock'
          ? button('close', 'close', 'Tutup HP', '', '')
          : button(home ? 'close' : 'app:home', 'back', 'Kembali', '', '') +
              button('app:home', 'home', 'Beranda HP', '', '') +
              button('close', 'close', 'Tutup HP', '', ''),
      )
      this.phoneTime()
      return
    }
    if (!k) return
    let title = '',
      body = '',
      s = g.settings,
      map = k === 'map',
      dialog = k === 'story'
    el('screen').className = dialog ? 'dialog' : ''
    switch (k) {
      case 'pause':
        title = 'Jeda'
        body =
          hint('Hari ' + g.day + ' • ' + clock(g.time) + ' • ' + p.name + ' di ' + district(p)) +
          btn('close', 'Lanjutkan', 'play', 'btn primary') +
          '<div class="cols">' +
          [
            ['map', 'Peta', 'map'],
            ['app:work', 'Misi', 'flag'],
            ['save', 'Simpan & muat', 'save'],
            ['options', 'Pengaturan', 'options'],
            ['help', 'Kontrol', 'game'],
            ['app:bag', 'Tas', 'bag'],
          ]
            .map(([k, t, n]) => btn(k, t, n, 'tile'))
            .join('') +
          '</div>' +
          row(
            btn('recover', 'Kembali ke rumah', 'home'),
            document.fullscreenEnabled ? btn('full', 'Layar penuh', 'full') : '',
          )
        break
      case 'help':
        title = 'Kontrol'
        body =
          [
            'WASD / panah  •  Jalan, gas, rem, arah',
            'Geser layar / mouse  •  Putar kamera',
            'Shift  •  Lari     /     Spasi  •  Lompat, rem tangan',
            'F  •  Interaksi     /     E  •  Naik atau turun',
            'C  •  Kamera     /     X  •  Beralih tokoh',
            'P  •  Ponsel     /     M  •  Peta     /     Esc  •  Jeda',
            'B  •  Merunduk     /     H  •  Klakson     /     L  •  Lampu',
            'Q dan R  •  Sein     /     T  •  Radio',
            'Shift / N / LB • Nitro saat gas. Di HP tahan tombol panah ganda. Geser mobil dengan rem tangan saat berbelok, lalu luruskan untuk bonus drift.',
            'Bianglala • Pergi ke loket lewat Peta. Buka Kamera di puncak untuk menyelesaikan foto Album Teluk.',
            'Ponsel → Kerja • Pilih balapan. M di peta menandai motor pribadi.',
            'Perahu Arus • Cek ikon B di peta, dekati pantai dan naik seperti mobil.',
            'Sentuh • Tarik stik sampai tepi untuk lari. Saat menyetir, geser stik atau tahan pedal panah. Ketuk tombol kuning untuk interaksi.',
            'Gamepad • Stik kiri bergerak, kanan kamera, A lompat atau rem tangan, X interaksi, Y ganti tokoh, B HP, Start jeda. Menu pakai sentuh atau mouse.',
          ]
            .map((x) => '<p>' + x + '</p>')
            .join('') + btn('pause', 'Kembali', 'back')
        break
      case 'recover':
        title = 'Pulang ke rumah?'
        body =
          '<p>Keluar dari kendaraan, hentikan pekerjaan aktif, dan kembali ke pintu rumah. Mobil tetap di lokasi terakhir. Saat dikejar, biaya penangkapan berlaku.</p>' +
          btn('goHome', 'Pulang', 'home', 'btn primary')
        break
      case 'options':
        title = 'Pengaturan'
        body =
          select('quality', 'Grafis', s.quality, ['Auto', 'Rendah', 'Sedang', 'Tinggi']) +
          select('limit', 'Batas FPS', s.limit, [30, 45, 60, 90]) +
          slider('fov', 'Sudut pandang', 49, 88, 1, s.fov) +
          slider('sense', 'Sensitivitas', 0.33, 2.5, 0.05, s.sense) +
          slider('sound', 'Efek suara', 0, 1, 0.05, s.sound) +
          slider('music', 'Volume radio', 0, 1, 0.05, s.music) +
          '<h3>Dunia • <span id="worldTime">' +
          clock(g.time) +
          '</span></h3>' +
          select('weather', 'Cuaca', g.autoWeather ? 'Otomatis' : weather[g.climate], [
            'Otomatis',
            ...weather,
          ]) +
          slider('time', 'Jam kota', 0, 23.95, 0.05, g.time / 60) +
          [
            ['shadows', 'Bayangan • sedang dan tinggi'],
            ['touch', 'Tampilkan tombol sentuh di PC'],
            ['sub', 'Teks percakapan warga'],
          ]
            .map(
              ([key, v]) =>
                '<label class="row">' +
                v +
                '<input type="checkbox" data-key="' +
                key +
                '" ' +
                (s[key] ? 'checked' : '') +
                '></label>',
            )
            .join('') +
          btn('pause', 'Selesai', 'ok', 'btn primary')
        break
      case 'save':
        title = 'Simpan & muat'
        body =
          hint('Tersimpan di browser ini. Slot otomatis diperbarui setiap 17 detik aktif.') +
          [0, 1, 2, 3]
            .map((i) => {
              let d = readSlot(i)
              return (
                '<h3>' +
                (i ? 'Slot ' + i : 'Otomatis') +
                '</h3>' +
                hint(
                  d
                    ? d.people[d.active].name +
                        ' • ' +
                        clock(d.time) +
                        ' • Cerita ' +
                        d.stage +
                        '/4  •  ' +
                        money(d.people[d.active].cash)
                    : 'Belum dipakai',
                ) +
                row(
                  i ? btn('write:' + i, d ? 'Timpa' : 'Simpan', 'save') : '',
                  d ? btn('load:' + i, 'Muat', 'play') : '',
                )
              )
            })
            .join('') +
          btn('new', 'Permainan baru', 'reset')
        break
      case 'new':
        title = 'Mulai ulang?'
        body =
          hint('Slot otomatis akan diganti. Slot 1–3 tetap aman.') +
          btn('restart', 'Mulai dari awal', 'reset', 'btn primary')
        break
      case 'story': {
        let q = story[g.stage]
        title = q.name
        body =
          '<h3 class="gold">' +
          q.speaker +
          '</h3><p>' +
          q.line +
          '</p>' +
          (g.stage === 3
            ? row(
                btn('finish:safe', 'Samarkan saksi', '', 'btn primary'),
                btn('finish:raw', 'Siaran mentah +$260'),
              )
            : btn('finish:ok', 'Lanjut  •  +$' + q.pay, 'ok', 'btn primary'))
        break
      }
      case 'map':
        title = 'Sagara Bay'
        body =
          hint(
            'Ketuk peta untuk pasang pin. K untuk mobil, M untuk motor, B untuk perahu, kuning untuk koin dan misi.',
          ) +
          '<div class="mapgrid"><canvas id="atlas" width="500" height="760"></canvas><div class="poilist">' +
          line('goal', 'Ikuti misi', 'flag') +
          line('app:taxi', 'Pesan taksi', 'taxi') +
          sites
            .slice()
            .sort((a, b) => dist(a, p) - dist(b, p))
            .map((o) =>
              line('go:' + o.id, o.name, 'pin', '<small>' + Math.round(dist(o, p)) + ' m</small>'),
            )
            .join('') +
          '</div></div>' +
          row(
            hint('Tujuan • ' + esc(G.target?.name || 'Belum dipilih')),
            btn('unpin', 'Hapus pin', 'close'),
          )
        break
      default: {
        let page = renderApp(this)
        title = page.title
        body = page.h
      }
    }
    el('screen').innerHTML =
      '<div class="panel ' +
      (map ? 'mapbox' : '') +
      '">' +
      row('<h2>' + title + '</h2>', button('close', 'close', 'Tutup', '', 'round')) +
      body +
      '</div>'
    if (map) {
      const a = el('atlas'),
        resolve = drawMap(a, G, this.view.yaw, true)
      a.onclick = (e) => {
        let r = a.getBoundingClientRect(),
          b = resolve((e.clientX - r.x) / r.width, (e.clientY - r.y) / r.height)
        if (b) {
          g.route = b
          this.close()
          G.say('GPS  •  ' + b.name)
        } else this.toast('Pilih titik di daratan')
      }
    }
  }
  action(key) {
    let [k, a] = key.split(':'),
      G = this.game,
      p = G.p,
      g = G.state,
      c = G.car,
      v = this.view
    switch (k) {
      case 'close':
        this.close()
        break
      case 'app':
        this.open(a)
        break
      case 'map':
      case 'options':
      case 'help':
      case 'save':
      case 'new':
      case 'pause':
      case 'recover':
        this.show(k)
        break
      case 'write':
        G.save(+a)
        this.refresh()
        break
      case 'load': {
        let s = readSlot(+a)
        if (s) {
          G.restore(s)
          this.close()
          this.toast('Slot dimuat')
        }
        break
      }
      case 'restart':
        G.restore(newGame())
        G.save(0, true)
        this.close()
        break
      case 'goHome': {
        let b = poi[p.id ? 'base' : 'loft']
        if (g.wanted) G.bail('Tertangkap')
        if (c) {
          c.speed = 0
          c.pilot = null
        }
        Object.assign(p, { x: b.x, z: b.z, a: 0, car: null })
        g.job = g.route = null
        G.restore(g)
        this.close()
        break
      }
      case 'go':
        g.route = poi[a]
        this.close()
        G.say('GPS  •  ' + g.route.name)
        break
      case 'unpin':
        g.route = null
        this.close()
        break
      case 'goal':
        g.route = null
        this.close()
        if (!g.job && story[g.stage] && p.id !== story[g.stage].person) G.switch()
        else if (G.target) this.toast('GPS aktif • ' + G.target.name)
        else this.toast('Cerita selesai • Buka Kerja di HP')
        break
      case 'use':
        G.interact()
        break
      case 'vehicle':
        G.interact(true)
        break
      case 'swap':
        G.switch()
        break
      case 'jump':
        G.jump()
        break
      case 'crouch':
        G.crouch = !G.crouch
        break
      case 'cam':
        v.mode = (v.mode + 1) % 3
        this.toast(['Orang ketiga', c ? 'Kokpit' : 'Orang pertama', 'Sinematik'][v.mode])
        break
      case 'horn':
        if (c) this.sound.fx('horn')
        break
      case 'light':
        if (c) {
          c.lights = !c.lights
          this.toast('Lampu ' + (c.lights ? 'menyala' : 'otomatis'))
        }
        break
      case 'left':
      case 'right':
        if (c) {
          let n = k === 'left' ? -1 : 1
          c.blink = c.blink === n ? 0 : n
          this.toast(c.blink ? 'Sein ' + (n < 0 ? 'kiri' : 'kanan') : 'Sein mati')
        }
        break
      case 'finish':
        G.finishStory(a)
        this.close()
        break
      case 'full':
        ;(document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen()
        ).catch(() => G.say('Layar penuh tidak tersedia'))
        break
      default:
        appAction(this, k, a)
    }
  }
  phoneTime() {
    let p = this.game.p,
      g = this.game.state
    put(
      'phoneTop',
      '<span>' + clock(g.time) + '</span><i></i>' + icon('signal', 14) + Math.ceil(p.battery) + '%',
    )
    if (el('appTime')) el('appTime').textContent = clock(g.time)
  }
  update() {
    const G = this.game,
      g = G.state,
      p = G.p,
      c = G.car || G.taxi,
      d = G.target,
      v = this.view
    if (this.app) {
      if (this.app === 'camera') {
        const site = subjectFor(G, v, this.selfie)
        put('subject', site ? (p.stamps.includes(site.id) ? '✓ ' : '+$125  •  ') + site.name : '')
      }
      if (!p.battery) {
        this.close()
        G.say('Baterai habis • Isi di rumah atau mobil')
      } else this.phoneTime()
      return
    }
    if (this.panel) return
    el('hud').classList.toggle('dash', !!(c && v.mode === 1 && c.type !== 4 && c.type !== 5))
    let [title, desc] = G.objective,
      o = G.interactable()
    const phase = G.ride
      ? 'WISATA'
      : G.inside
        ? 'INTERIOR'
        : g.route
          ? 'NAVIGASI'
          : g.job
            ? 'KONTRAK'
            : g.stage === 4
              ? 'SAGARA BAY'
              : 'MISI CERITA  /  0' + (g.stage + 1)
    put(
      'task',
      '<small>' +
        icon(g.route ? 'nav' : 'flag', 14) +
        phase +
        '</small><b>' +
        esc(G.inside?.name || title) +
        '</b><span>' +
        esc(G.inside ? 'Dekati perabot atau pintu keluar' : desc) +
        '</span>',
    )
    put('cash', '<em>$</em>' + money(p.cash).slice(1))
    put('clock', icon(skyIcon(g), 17) + clock(g.time) + '<span>·</span>' + p.name.toUpperCase())
    put(
      'wanted',
      g.wanted
        ? (G.bust > 0
            ? 'Tertangkap ' + Math.ceil(4 - G.bust) + ' '
            : g.escape > 0
              ? 'Lolos ' + Math.ceil(8 + g.wanted - g.escape) + ' '
              : '') + Array.from({ length: 5 }, (_, i) => icon('star', 16, i < g.wanted)).join('')
        : '',
    )
    put(
      'status',
      '<span style="color:#5bf4bb">' +
        icon('heart', 14, true) +
        '</span><i><b style="width:' +
        p.hp +
        '%;background:#5bf4bb"></b></i><span style="color:#6dc8ff">' +
        icon('armor', 14, true) +
        '</span><i><b style="width:' +
        p.armor +
        '%;background:#6dc8ff"></b></i>',
    )
    put('road', (G.inside?.name || district(p)) + '<small>Sagara Bay</small>')
    put(
      'action',
      o ? '<kbd>F</kbd>' + icon(o[0] === 'car' || o[0] === 'exitCar' ? 'car' : 'hand', 18) + o[1] : '',
    )
    put(
      'speed',
      c
        ? '<div class="rpm"><i style="width:' +
            Math.round(
              Math.min(
                1,
                0.08 +
                  (Math.abs(c.speed) > 54 ? 9 : Math.abs(c.speed) % 9) / 10 +
                  0.07 * Number(!!c.boosting),
              ) * 100,
            ) +
            '%"></i></div><em>' +
            (c.speed < -0.2 ? 'R' : Math.min(6, 1 + Math.floor(c.speed / 9))) +
            '</em> <b>' +
            String(Math.round(Math.abs(c.speed) * 3.6)).padStart(3, '0') +
            '</b> <span>KM/H</span><small>' +
            (c.type === 4
              ? 'ARUS 22 • LAUT'
              : Math.ceil(c.fuel) + '% BBM · ' + Math.floor(100 - c.damage) + '% KONDISI') +
            '</small>' +
            (c.type === 4
              ? ''
              : '<div class="nitro"><i style="width:' +
                Math.round(c.boost) +
                '%"></i><strong>' +
                (G.drift
                  ? 'DRIFT  ' + Math.floor(G.drift.points) + ' PT'
                  : c.locked
                    ? 'ISI ULANG'
                    : c.boosting
                      ? 'BOOST'
                      : this.touch
                        ? 'NITRO'
                        : 'SHIFT • NITRO') +
                '</strong></div>')
        : '',
    )
    put(
      'quick',
      button('swap', 'swap', 'Ganti tokoh', 'X') +
        button('cam', 'camera', 'Ubah kamera', 'C') +
        button('map', 'map', 'Peta', 'M') +
        button('app:home', 'phone', 'Ponsel', 'P'),
    )
    put(
      'touch',
      G.ride
        ? button('app:camera', 'camera', 'Foto panorama')
        : c
          ? button('horn', 'volume', 'Klakson') +
            (c.type === 4 ? '' : press('KeyN', 'boost', 'Nitro')) +
            press('Space', 'stop', 'Rem tangan') +
            press('KeyS', 'down', 'Rem atau mundur', true) +
            press('KeyW', 'up', 'Gas', true)
          : button('crouch', 'step', 'Merunduk') +
            button('jump', 'jump', 'Lompat') +
            button('vehicle', 'car', 'Naik kendaraan'),
    )
    put('call', G.incoming ? icon('calls') + 'Suri • Jawab' : '')
    if (Math.abs(g.seconds - this.last) > 0.084 || this.last === 0) {
      drawMap(el('minimap'), G, v.yaw)
      this.last = g.seconds
    }
    let pin = el('pin')
    pin.hidden = !d || G.inside || dist(p, d) < 5.9
    if (!pin.hidden) {
      let b = V(d.x, 3.86, d.z).project(v.cam),
        behind = b.z > 1
      let left = behind ? (b.x > 0 ? 3 : 97) : clamp(50 + b.x * 50, 5, 95)
      pin.style.left = left + '%'
      pin.style.top = (behind ? 54 : clamp(50 - b.y * 50, 31, 72)) + '%'
      pin.style.color = g.route ? '#66ffea' : '#ffdb59'
      put('pin', '<span>' + Math.round(dist(p, d)) + ' m</span><i></i>')
    }
  }
}
