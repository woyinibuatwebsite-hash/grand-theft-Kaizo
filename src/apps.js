import { dishPrices, menuFor } from './room.js'
import { album, subjectFor } from './pier.js'
import { tracks } from './racing.js'
import { miniApp, miniAction } from './handset.js'
import { el, esc, put, icon, btn, line, row, hint, field, skyIcon, money } from './icons.js'
import {
  dist,
  clamp,
  clock,
  district,
  transfer,
  account,
  poi,
  story,
  spec,
  clothes,
  paint,
  weather,
} from './core.js'
const apps = [
  ['calls', 'Telepon', '#29b86b'],
  ['messages', 'Pesan', '#087ae6'],
  ['map', 'Peta', '#19a292'],
  ['camera', 'Kamera', '#525975'],
  ['gallery', 'Galeri', '#ed5999'],
  ['news', 'Kabar', '#904fd8'],
  ['bank', 'Bank', '#378d98'],
  ['work', 'Kerja', '#ee8a34'],
  ['garage', 'Garasi', '#2860c1'],
  ['market', 'Toko', '#ea556b'],
  ['taxi', 'Taksi', '#c99121'],
  ['radio', 'Radio', '#ee445f'],
  ['weather', 'Cuaca', '#399edd'],
  ['notes', 'Catatan', '#b78531'],
  ['clock', 'Alarm', '#7971cd'],
  ['options', 'Setelan', '#555d71'],
]
const titles = {
  home: 'Sagara OS',
  shop: 'Toko',
  depot: 'Gudang',
  clinic: 'Klinik',
  court: 'Kantor kota',
  cafe: 'Kedai Surya',
  flat: 'Vila Layar',
  biz: 'Koperasi',
  residence: 'Tempat tinggal',
  wardrobe: 'Pakaian',
  station: 'Radio Laguna',
  talk: 'Panggilan',
  social: 'Arus',
  bag: 'Tas',
  ...Object.fromEntries(apps.map(([a, b]) => [a, b])),
}
const itemNames = ['Samudra', 'Terakota', 'Indigo', 'Matahari', 'Karbon', 'Sakura']
const describe = (key) =>
  ({
    0: 'Suri punya petunjuk di Kios Ombak.',
    1: 'Buka segel di gudang delapan.',
    2: 'Kembali ke bengkel setelah lolos dari patroli.',
    3: 'Datang ke studio Laguna. Putuskan nasib saksi.',
    4: 'Kasus kapal ditutup. Masih ada sprint dan paket di teluk.',
  })[key]
const swatch = (colors, key, filter = () => true) =>
  '<div class="row wrap">' +
  colors
    .map((c, i) =>
      filter(i)
        ? '<button class="swatch" style="background:' +
          c +
          '" title="' +
          (key === 'wear' ? itemNames[i] : c) +
          '" data-do="' +
          key +
          ':' +
          i +
          '"></button>'
        : '',
    )
    .join('') +
  '</div>'
export function renderApp(u) {
  const G = u.game,
    g = G.state,
    p = G.p,
    k = u.app || u.panel,
    c = G.garageCar(),
    s = g.settings,
    other = g.people[1 - p.id],
    q = story[g.stage],
    d = G.target
  let extra = miniApp(u, k)
  if (extra) return extra
  let h = '',
    title = titles[k] || k
  let v = icon(skyIcon(g), 28),
    conditions = weather[g.climate] + ' • ' + [29, 27, 25, 23, 24][g.climate] + '°C'
  const specials = () =>
    menuFor(G.inside)
      .map((name, j) =>
        line('dish:' + j, name + ' • +' + dishPrices[j] + ' HP', 'heart', money(dishPrices[j])),
      )
      .join('')
  const info = () => '<div class="big">' + money(p.cash) + '</div>' + hint('Uang tunai • ' + p.name)
  switch (k) {
    case 'home':
      h =
        '<div>' +
        row('<div class="big" id="appTime">' + clock(g.time) + '</div>', v) +
        '<p style="color:white">' +
        district(p) +
        '  •  ' +
        weather[g.climate] +
        '</p></div>' +
        '<div class="appgrid">' +
        apps
          .map(([id, name, color]) =>
            btn('app:' + id, '<i style="--color:' + color + '">' + icon(id) + '</i>' + name, '', ''),
          )
          .join('') +
        '</div>' +
        line('app:messages', 'Suri dan ' + other.name, 'messages') +
        line('app:bag', 'Isi tas', 'bag') +
        line('app:social', 'Arus • Profil & foto', 'heart') +
        line('app:calculator', 'Kalkulator', 'apps') +
        line('app:search', 'Cari tempat', 'locate') +
        line('app:inbox', 'Kotak masuk', 'messages')
      break
    case 'calls': {
      let friends = ['Suri', other.name, 'Bengkel']
      h += line('app:dialer', 'Papan angka', 'apps')
      if (G.incoming) h += line('answer', 'Jawab panggilan Suri', 'calls')
      h +=
        friends.map((b, i) => line('dial:' + i, b, 'calls', icon('contacts', 18))).join('') +
        '<h3>Riwayat</h3>' +
        (p.calls.length
          ? p.calls
              .slice(0, 10)
              .map((b) => hint(esc(b)))
              .join('')
          : hint('Panggilan masuk dan keluar akan muncul di sini.'))
      break
    }
    case 'talk':
      h =
        '<div class="big">' +
        esc(u.contact) +
        '</div>' +
        hint('Tersambung • Percakapan teks') +
        '<div class="msg">' +
        esc(
          u.contact === 'Bengkel'
            ? 'Servis panggilan tersedia di menu Garasi.'
            : u.contact === 'Suri'
              ? describe(g.stage)
              : 'Gue di ' + district(other) + '. ' + describe(g.stage),
        ) +
        '</div>' +
        line(
          u.contact === 'Bengkel' ? 'app:garage' : u.contact === 'Suri' ? 'goal' : 'findFriend',
          u.contact === 'Bengkel' ? 'Pesan servis' : 'Lihat posisi di GPS',
          'nav',
        ) +
        btn('app:calls', 'Tutup panggilan', 'calls')
      break
    case 'messages':
      h =
        hint('Grup dermaga • Suri, ' + other.name + ' dan kamu') +
        p.messages
          .map(
            (m) =>
              '<div class="msg ' +
              (m.from === p.name ? 'self' : '') +
              '"><strong>' +
              esc(m.from) +
              '</strong>' +
              esc(m.text) +
              (m.img ? '<img src="' + m.img + '">' : '') +
              '</div>',
          )
          .join('') +
        row(btn('reply:0', 'Di mana?'), btn('reply:1', 'Cuaca?')) +
        '<div class="field">' +
        field('text', 'Ketik pesan...') +
        btn('send', 'Kirim', '', 'btn primary') +
        '</div>'
      break
    case 'bank':
      h =
        '<div><small class="eyebrow">Saldo rekening</small><div class="big accent">' +
        money(p.bank) +
        '</div></div>' +
        hint('Tunai ' + money(p.cash) + ' • Simulasi dalam game') +
        field('sum', 'Nominal', '100', 'number') +
        row(btn('cash:1', 'Setor', 'down'), btn('cash:0', 'Tarik', 'up')) +
        line('wire', 'Kirim ke ' + other.name, 'transfer') +
        '<h3>Riwayat</h3>' +
        p.ledger
          .slice(0, 12)
          .map((r) =>
            row(
              hint(esc(r.note) + (r.bank ? ' • Bank' : ' • Tunai')),
              '<b class="' +
                (r.amount > 0 ? 'accent' : '') +
                '">' +
                (r.amount >= 0 ? '+' : '−') +
                money(Math.abs(r.amount)) +
                '</b>',
            ),
          )
          .join('')
      break
    case 'news':
      h =
        line('app:social', 'Arus • Buka linimasa', 'heart') +
        g.news.map((s) => '<div class="line">' + esc(s) + '</div>').join('') +
        hint('Cuaca saat ini • ' + conditions)
      break
    case 'social':
      h =
        '<h3>@' +
        p.name.toLowerCase() +
        ' • Sagara Bay</h3>' +
        line('app:gallery', 'Bagikan foto', 'gallery') +
        [
          ...g.people.flatMap((p) => p.posts.map((t) => ({ ...t, owner: p.name }))),
          ...g.news.map((s) => ({ text: s, owner: 'Laguna', key: s })),
        ]
          .map(
            (b, i) =>
              '<div class="msg"><strong>' +
              esc(b.owner) +
              '</strong>' +
              (b.img ? '<img src="' + b.img + '">' : '') +
              esc(b.text) +
              '</div>' +
              btn('like:' + i, p.likes.includes(b.key) ? 'Disukai • Batal' : 'Suka', 'heart'),
          )
          .join('')
      break
    case 'radio':
      h =
        '<div class="eyebrow">FM 87.2 • Musik orisinal</div><div class="big">Laguna</div><p>Golden Current • 00:48</p>' +
        btn(
          'radio',
          u.sound.playing ? 'Jeda lagu' : 'Putar lagu',
          u.sound.playing ? 'pause' : 'play',
          'btn primary',
        ) +
        slider('music', 'Musik', 0, 1, 0.05, s.music) +
        line('go:radio', 'Studio Radio Laguna', 'nav')
      break
    case 'gallery':
      h =
        line('app:camera', 'Ambil foto', 'camera') +
        hint(p.photos.length + ' / 6 • Foto tertua diganti bila penuh') +
        p.photos
          .map(
            (b, i) =>
              '<img alt="Foto ' +
              (i + 1) +
              '" src="' +
              b.img +
              '">' +
              hint(esc(b.where)) +
              row(btn('post:' + i, 'Arus'), btn('attach:' + i, 'Kirim'), btn('remove:' + i, 'Hapus')),
          )
          .join('')
      break
    case 'market':
    case 'shop':
      h =
        info() +
        specials() +
        line('snack', 'Nasi bungkus • +30 HP', 'heart', '$30') +
        line('kit', 'P3K • Simpan di tas', 'bag', '$55') +
        line('armor', 'Pelindung • +50', 'armor', '$100') +
        line('app:bag', 'Isi tas', 'bag') +
        '<h3>Koleksi jaket</h3>' +
        hint('Pilih warna • $85 untuk jaket baru') +
        swatch(clothes, 'wear') +
        '<h3>Properti</h3>' +
        ['flat', 'biz']
          .map((id) =>
            line(
              'go:' + id,
              poi[id].name,
              'pin',
              p.owns.includes(id) ? 'Milikmu' : id === 'flat' ? '$900' : '$1.400',
            ),
          )
          .join('') +
        line('app:garage', 'Beli kendaraan', 'car')
      break
    case 'bag':
      h =
        '<h3>' +
        p.name +
        '  •  ' +
        Math.ceil(p.hp) +
        ' HP</h3>' +
        line('heal', 'Gunakan P3K', 'heart', p.kit + ' tersisa') +
        line('app:wardrobe', 'Ganti jaket', 'wardrobe') +
        hint('Properti pribadi') +
        p.owns.map((id) => line('go:' + id, poi[id].name, 'pin')).join('') +
        hint('Koin teluk ' + g.found.length + '/6  •  Kepercayaan ' + g.bond)
      break
    case 'wardrobe':
      h =
        hint('Pakai koleksi pribadi') +
        swatch(clothes, 'wear', (i) => p.wear.includes(i)) +
        line('app:market', 'Beli pakaian', 'wardrobe')
      break
    case 'work':
      h =
        '<small class="eyebrow">Cerita • ' +
        Math.min(4, g.stage + 1) +
        '/4</small><h3>' +
        esc(q?.name || g.ending) +
        '</h3><p>' +
        describe(g.stage) +
        '</p>' +
        (q ? line('goal', q.person === p.id ? 'Lacak misi' : 'Ganti ke ' + other.name, 'flag') : '') +
        (g.job
          ? line('cancelJob', 'Batalkan kerjaan', 'close')
          : line('job:delivery', 'Kurir cepat • +$235', 'package') +
            '<h3>Balap waktu</h3>' +
            hint(
              'Pilih lintasan, lalu berhenti di garis start dengan mobil atau motor. Bayangan biru memutar rekor terbaikmu.',
            ) +
            Object.entries(tracks)
              .map(
                ([id, t]) =>
                  line('job:' + id, t.title, g.track === id ? 'flag' : 'car', '+$' + t.pay) +
                  hint(
                    t.points.length -
                      1 +
                      ' gerbang • ' +
                      t.time +
                      ' dtk' +
                      (g.records[id] ? ' • Rekor ' + g.records[id].time.toFixed(2) + ' dtk' : ''),
                  ),
              )
              .join('')) +
        hint('Koleksi • ' + g.found.length + ' dari 6 koin teluk') +
        '<h3>Album Teluk • ' +
        p.stamps.length +
        '/3</h3>' +
        hint('Foto tiap lokasi sekali untuk $125. Lengkapi seri untuk bonus $375.') +
        album
          .map(
            (o) =>
              line(
                'go:' + o.id,
                o.name,
                p.stamps.includes(o.id) ? 'ok' : 'camera',
                p.stamps.includes(o.id) ? 'Selesai' : 'GPS',
              ) + hint(o.hint),
          )
          .join('')
      break
    case 'garage': {
      h =
        info() +
        (u.panel && G.car ? line('leaveCar', 'Turun dari kendaraan', 'car') : '') +
        '<h3>' +
        spec[c.type].name +
        '</h3>' +
        hint('Bensin ' + Math.ceil(c.fuel) + '%  •  Kondisi ' + Math.floor(100 - c.damage) + '%') +
        line('repair', 'Servis & isi penuh', 'garage', u.panel ? '$60' : '$120') +
        hint('Cat ulang • $50') +
        swatch(paint, 'paint') +
        '<h3>Garasi pribadi</h3>' +
        p.vehicleIds
          .map((id) =>
            line('summon:' + id, spec[g.cars[id].type].name, 'car', p.car === id ? 'Aktif' : 'Panggil'),
          )
          .join('') +
        '<h3>Dealer</h3>' +
        spec
          .slice(0, 3)
          .map((c, i) =>
            !p.vehicleIds.some((id) => g.cars[id].type === i)
              ? line('buycar:' + i, c.name, 'car', money(c.price))
              : '',
          )
          .join('') +
        hint('Servis berlaku untuk kendaraan aktif atau pembelian terakhir.')
      break
    }
    case 'taxi':
      h =
        hint('Tujuan mengikuti penanda GPS aktif.') +
        '<h3>' +
        esc(d?.name || 'Pilih tujuan di peta') +
        '</h3>' +
        line('map', 'Atur tujuan', 'nav') +
        (d ? btn('taxi', 'Pesan • $45', 'taxi', 'btn primary') : '')
      break
    case 'weather':
      h =
        '<div>' +
        icon(skyIcon(g), 48) +
        '<div class="big">' +
        conditions +
        '</div></div>' +
        hint(district(p) + ' • Hari ' + g.day + ' • ' + (g.autoWeather ? 'Dinamis' : 'Manual')) +
        line('options', 'Atur cuaca dan waktu', 'sun')
      break
    case 'clock':
      h =
        '<div class="big" id="appTime">' +
        clock(g.time) +
        '</div>' +
        hint('Alarm mengikuti jam di dalam game.') +
        field('alarm', '', clock(p.alarm ?? g.time + 60), 'time') +
        btn('alarm', 'Pasang alarm', 'clock', 'btn primary') +
        (p.alarm == null ? '' : line('alarmOff', 'Hapus alarm ' + clock(p.alarm), 'close'))
      break
    case 'notes':
      h =
        '<textarea placeholder="Tulis catatan..." id="notes" maxlength="1600">' +
        esc(p.notes) +
        '</textarea>' +
        hint('Tersimpan saat kamu mengetik.')
      break
    case 'options':
      h =
        line('unlockMode', p.lock ? 'Matikan PIN' : 'Aktifkan PIN • 2048', 'phone') +
        hint('Tema latar • ' + (p.wall ? 'Laut' : 'Senja')) +
        line('wall', 'Ganti wallpaper', 'sunset') +
        slider('bright', 'Kecerahan', 0.45, 1.2, 0.05, p.bright ?? 1) +
        slider('sound', 'Suara', 0, 1, 0.05, s.sound) +
        line('options', 'Pengaturan game', 'options')
      break
    case 'flat':
    case 'biz':
    case 'residence':
      if (!p.owns.includes(G.inside.id)) {
        let owner = other.owns.includes(G.inside.id)
        h = owner
          ? hint('Milik ' + other.name)
          : line('property', 'Beli ' + G.inside.name, 'home', k === 'biz' ? '$1.400' : '$900')
      } else
        h =
          k === 'biz'
            ? hint('Bagi hasil $95 setiap 90 detik permainan aktif, masuk rekening.')
            : line('rest', 'Tidur 6 jam • Pulih penuh', 'moon') +
              line('app:wardrobe', 'Ganti jaket', 'wardrobe')
      break
    case 'clinic':
      h = line('doctor', 'Pulihkan kesehatan', 'heart', '$55') + line('kit', 'Beli P3K', 'bag', '$55')
      break
    case 'cafe':
      h =
        specials() +
        line('snack', 'Nasi bungkus • +30 HP', 'heart', '$30') +
        line('job:delivery', 'Kerja kurir', 'package')
      break
    case 'station':
      h = line('app:radio', 'Putar siaran', 'radio') + line('app:news', 'Kabar kota', 'news')
      break
    case 'court':
      h =
        hint('Tercatat atas nama ' + p.name) +
        p.owns.map((id) => line('go:' + id, poi[id].name, 'pin')).join('') +
        line('app:bank', 'Periksa rekening', 'bank')
      break
    case 'depot':
      h = line('job:delivery', 'Ambil paket', 'package') + line('app:work', 'Lihat tugas', 'work')
      break
  }
  return { title, h }
}
export function slider(k, t, a, b, step, v) {
  return (
    '<label class="row">' +
    t +
    '<input type="range" data-key="' +
    k +
    '" min="' +
    a +
    '" max="' +
    b +
    '" step="' +
    step +
    '" value="' +
    v +
    '"></label>'
  )
}
export function appAction(u, k, a) {
  const G = u.game,
    p = G.p,
    g = G.state,
    c = G.garageCar(),
    i = Number(a),
    other = g.people[1 - p.id]
  let amount = Number(el('sum')?.value)
  switch (k) {
    case 'dial':
      u.contact = ['Suri', other.name, 'Bengkel'][i]
      p.calls.unshift('Keluar • ' + u.contact)
      p.calls = p.calls.slice(0, 12)
      u.open('talk')
      G.emit('fx', 'notify')
      return true
    case 'answer':
      u.contact = 'Suri'
      p.calls.unshift('Masuk • Suri')
      G.incoming = null
      u.open('talk')
      return true
    case 'reply':
    case 'send': {
      const msg = k === 'reply' ? (i ? 'Cuaca?' : 'Di mana?') : el('text').value.trim()
      if (!msg) return true
      p.messages.push({ from: p.name, text: msg })
      let text = /cuaca|hujan/i.test(msg)
        ? weather[g.climate] + ' di ' + district(p) + '.'
        : /mobil|kendaraan/i.test(msg)
          ? 'Mobil bisa dipanggil dari Garasi.'
          : describe(g.stage)
      G.notify(text, 'Suri')
      other.messages.push({ from: p.name, text: msg })
      break
    }
    case 'cash':
      if (!transfer(p, amount, !!i)) G.say('Cek nominal dan saldo')
      else G.say('Transaksi berhasil')
      break
    case 'wire':
      if (
        !Number.isSafeInteger(amount) ||
        amount < 1 ||
        !account(p, -amount, 'Kirim ke ' + other.name, true)
      )
        G.say('Cek nominal dan saldo')
      else {
        account(other, amount, 'Dari ' + p.name, true)
        G.notify(money(amount) + ' masuk dari ' + p.name + '.', 'Bank', other)
        G.say('Terkirim ke ' + other.name)
      }
      break
    case 'like': {
      let key = [...g.people.flatMap((p) => p.posts.map((t) => t.key)), ...g.news][i]
      p.likes = p.likes.includes(key) ? p.likes.filter((v) => v !== key) : [key, ...p.likes].slice(0, 26)
      break
    }
    case 'post': {
      let b = p.photos[i]
      if (p.posts.some((v) => v.key === b.key)) {
        G.say('Foto sudah dibagikan')
        break
      }
      p.posts.unshift({ ...b, text: b.where })
      p.posts = p.posts.slice(0, 3)
      u.open('social')
      return true
    }
    case 'attach': {
      let b = p.photos[i],
        m = { from: p.name, text: 'Foto • ' + b.where, img: b.img }
      for (let profile of [p, other]) {
        for (let a of profile.messages) if (a.img) delete a.img
        profile.messages.push({ ...m })
        profile.messages = profile.messages.slice(-28)
      }
      G.notify('Foto diterima. Lokasi tersimpan di percakapan.', 'Suri')
      u.open('messages')
      return true
    }
    case 'remove':
      p.photos.splice(i, 1)
      break
    case 'snap': {
      const subject = subjectFor(G, u.view, u.selfie)
      if (p.photos.length === 6) p.photos.pop()
      p.photos.unshift({
        where: (subject?.name || district(p)) + ' • ' + clock(g.time),
        img: u.view.capture(),
        key: p.id + '-' + Date.now(),
      })
      if (!G.stampPhoto(subject)) G.say('Foto tersimpan di Galeri')
      G.emit('fx', 'click')
      G.save(0, true)
      break
    }
    case 'zoom':
      u.zoom = u.zoom === 1 ? 1.5 : u.zoom === 1.5 ? 2 : 1
      break
    case 'flip':
      u.selfie = !u.selfie
      break
    case 'radio':
      u.sound.toggle()
      break
    case 'wall':
      p.wall = 1 - p.wall
      break
    case 'alarm': {
      let t = el('alarm').value.split(':').map(Number)
      if (t.length === 2) {
        p.alarm = t[0] * 60 + t[1]
        G.say('Alarm ' + clock(p.alarm))
      }
      break
    }
    case 'alarmOff':
      p.alarm = null
      break
    case 'heal':
      if (p.kit < 1 || p.hp >= 100) G.say('Cek HP dan stok P3K')
      else {
        p.kit--
        p.hp = Math.min(100, p.hp + 55)
        G.say('P3K dipakai')
      }
      break
    case 'kit':
      if (G.pay(-55, 'P3K')) {
        p.kit++
        G.say('P3K di tas • ' + p.kit)
      }
      break
    case 'dish': {
      const dish = menuFor(G.inside)[i],
        price = dishPrices[i]
      if (!dish || !Number.isInteger(i) || !price) break
      if (p.hp >= 100) G.say('HP penuh')
      else if (G.pay(-price, dish)) {
        p.hp = clamp(p.hp + price, 0, 100)
        G.say(dish + ' • HP ' + Math.ceil(p.hp))
      }
      break
    }
    case 'snack':
    case 'doctor':
      if (p.hp >= 100) G.say('HP penuh')
      else if (G.pay(k === 'snack' ? -30 : -55, 'Pemulihan')) {
        p.hp = clamp(p.hp + (k === 'snack' ? 30 : 100), 0, 100)
        G.say('HP ' + Math.ceil(p.hp))
      }
      break
    case 'armor':
      if (p.armor >= 100) G.say('Pelindung penuh')
      else if (G.pay(-100, 'Pelindung')) {
        p.armor = Math.min(100, p.armor + 50)
        G.say('Pelindung ' + p.armor)
      }
      break
    case 'wear':
      if (!p.wear.includes(i)) {
        if (!G.pay(-85, itemNames[i])) return true
        p.wear.push(i)
      }
      p.outfit = i
      G.say('Jaket ' + itemNames[i])
      break
    case 'job':
      G.job(a)
      u.close()
      return true
    case 'cancelJob':
      g.job = null
      G.say('Kerjaan dibatalkan')
      break
    case 'taxi':
      G.callTaxi()
      return true
    case 'leaveCar':
      u.close()
      G.interact(true)
      return true
    case 'repair':
      if (c.damage === 0 && c.fuel === 100) G.say('Kendaraan sudah prima')
      else if (G.pay(u.panel ? -60 : -120, 'Servis')) {
        c.fuel = 100
        c.damage = 0
        G.say('Kendaraan siap dipakai')
      }
      break
    case 'paint':
      if (c.paint !== i && G.pay(-50, 'Cat kendaraan')) {
        c.paint = i
        G.say('Cat diganti')
      }
      break
    case 'summon':
      G.callCar(i)
      u.close()
      return true
    case 'buycar':
      G.buyCar(i)
      break
    case 'property':
      if (
        G.inside &&
        !p.owns.includes(G.inside.id) &&
        G.pay(G.inside.kind === 'biz' ? -1400 : -900, G.inside.name)
      ) {
        p.owns.push(G.inside.id)
        G.say('Properti dibeli')
      }
      break
    case 'rest':
      g.time += 360
      if (g.time >= 1440) {
        g.day++
        g.time -= 1440
      }
      p.hp = 100
      p.battery = 100
      G.say('Bangun • ' + clock(g.time))
      u.close()
      return true
    case 'findFriend':
      g.route = { x: other.x, z: other.z, name: other.name }
      u.close()
      return true
    default:
      return miniAction(u, k, a)
  }
  u.refresh()
  return true
}
