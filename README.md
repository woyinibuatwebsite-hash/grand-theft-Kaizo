# KAIZO — Sagara Bay

Nara bekerja sebagai kurir. Sore itu, Suri memanggilnya ke Kios Ombak dan menyerahkan sebuah manifes kapal yang seharusnya sudah tenggelam. Raka, seorang mekanik di Bukit Kawi, mengenali nomor segel petinya. Keduanya punya satu malam untuk menentukan rekaman mana yang layak disiarkan di Radio Laguna.

**Prototipe 3D pemain tunggal** dengan antarmuka bahasa Indonesia. Seluruh karakter, lokasi, cerita, dan model dibuat untuk dunia Sagara Bay. Game menggunakan Three.js dan WebGL 2 dengan gaya visual low-poly.

[Main di browser](https://grand-theft-kaizo.vercel.app/)

## Tur baru di Sagara Bay

- **Jalan Laguna saat senja.** Dari titik awal, lihat ke kanan untuk melihat matahari di atas laut. Jalan kaki menuju Kios Ombak melewati lampu gantung, hotel, deretan toko dan pepohonan. Untuk menguji pantulan gedung di permukaan basah, pilih **Jeda → Pengaturan**, ubah **Grafis** ke **Tinggi**, **Jam kota** ke sekitar 19.00 dan **Cuaca** ke **Badai**. Kembalikan cuaca ke Otomatis untuk melanjutkan siklusnya.
- **Kabin Kestrel GT.** Masuk ke mobil merah lalu tekan C sekali atau ketuk tombol kamera. Peta di dasbor mengikuti arah mobil, panel menunjukkan gigi dan kecepatan, dan spion menampilkan jalan di belakang. Garis panah kuning di jalan mengikuti rute aktif. Mode Rendah mengurangi beban dengan mematikan spion, pantulan langsung dan sebagian efek layar.
- **Album Teluk.** Buka **Ponsel → Kerja**, gulir ke Album Teluk dan pilih tujuan untuk GPS. Bidik papan OMBAK dari trotoar, panorama dari bianglala dan bagian merah mercusuar dari pasir. Gunakan kamera belakang di ponsel dan tunggu nama objek tampil sebelum memotret. Tiap foto unik memberi $125 dan seri lengkap memberi tambahan $375. Cap disimpan per tokoh, termasuk setelah foto terhapus dari galeri.
- **Bianglala Teluk.** Dekati loket sambil berjalan kaki saat bebas dari pengejaran dan pekerjaan. Tekan F atau ketuk tombol naik. Tiket seharga $25 berlaku satu putaran 36 detik. Pemandangan memenuhi syarat foto saat kamera berada di atas 20 meter. Pilih aksi turun untuk kembali lebih awal. Save di tengah putaran dilanjutkan dari loket.
- **Makan di kota.** Datangi konter di Kios Ombak atau Kedai Surya. Hidangan pada papan menu dijual seharga $10, $15 atau $25 dan memulihkan HP sesuai harga. Saat HP penuh, uang tetap utuh.

## Langsung main

1. Unduh arsip proyek, ekstrak, lalu buka **index.html** di browser dengan WebGL 2. File itu sudah memuat game, model prosedural, font, ikon, dan musik.
2. Di HP, gunakan orientasi lanskap. Jika aplikasi pengelola file hanya menampilkan teks atau pratinjau, buka berkas di browser. Kontrol sentuh muncul otomatis pada perangkat yang mendukungnya.
3. Ikuti penanda kuning sejauh 77 m di tepi pantai menuju **Kios Ombak**. Dekati Suri dengan berjalan kaki. Pilih aksi di bawah layar atau tekan **F**.
4. Setelah dialog pertama, ganti ke **Raka**. Buka Peta untuk melihat jalur menuju gudang. Jika ingin menjelajah dulu, misi akan menunggu.

Build berjalan luring. Jika browser membatasi penyimpanan untuk berkas lokal, jalankan dari server statis di folder proyek dan gunakan alamat yang sama setiap bermain.

```sh
python3 -m http.server 8080
```

Lalu buka [localhost di port 8080](http://localhost:8080). Tidak ada akun, token akses, database, atau layanan pihak ketiga yang wajib disiapkan.

## Kontrol

| Aksi | Keyboard dan mouse | Layar sentuh |
| --- | --- | --- |
| Bergerak dan berlari | WASD atau panah, tahan Shift | Tarik stik kiri hingga tepi untuk berlari |
| Arah pandang | Klik dan seret area dunia | Geser area dunia |
| Interaksi | F | Ketuk petunjuk aksi |
| Naik atau turun | E, saat kendaraan berhenti | Tombol mobil atau aksi kontekstual |
| Lompat, merunduk | Spasi, B | Ikon panah naik dan jejak kaki |
| Gas, rem, mundur, kemudi | W, S, tahan S, A dan D | Pedal panah, stik kiri |
| Rem tangan, klakson | Spasi, H | Kotak dan pengeras suara |
| Lampu, sein, radio | L, Q dan R, T | Radio ada di HP. Lampu otomatis saat gelap |
| Ganti kamera atau tokoh | C, X | Ikon kamera atau dua orang |
| Ponsel dan peta | P, M | Ikon ponsel dan peta |
| Ambil foto | P → Kamera → Spasi | Ketuk tombol rana |
| Jeda, tutup menu | Esc | Ikon jeda atau silang |

Pemetaan dasar gamepad memakai stik kiri untuk bergerak, stik kanan untuk kamera, A untuk lompat atau rem tangan, X untuk interaksi, Y untuk berpindah tokoh, B untuk ponsel, RB untuk kamera dan Start untuk jeda. Menu memakai mouse atau layar sentuh. Dukungan ini belum diuji dengan kontroler fisik.

## Menjelajah teluk

- **Peta** menampilkan 21 tujuan, lima jembatan, lokasi kendaraan, dan enam koin. Pilih tujuan di daftar atau ketuk daratan. Pilih **Ikuti misi** untuk memulihkan jalur cerita. Jarak di HUD adalah jarak lurus. Garis peta mengikuti jaringan jalan dan menghubungkan ruas terakhir ke tujuan.
- **Kendaraan** mencakup Kestrel GT, Luma SX, Batu 4×4 dan motor Raiden R7. Panggil kendaraan milikmu lewat Garasi saat berjalan kaki di tempat aman. Servis dan isi ulang di bengkel lebih murah daripada lewat HP. Kendaraan tanpa pemilik yang diambil dari jalan dapat memicu pengejaran.
- **Perahu** terlihat sebagai tanda B di peta. Di titik Perahu Arus, berjalan ke tepi air dan naik seperti ke mobil. Gunakan gas dan kemudi untuk menjelajah sepanjang pantai timur. Berhenti lalu turun untuk berenang.
- **Cerita** punya empat tahap dan dua akhir. Pergantian tokoh perlu dilakukan di luar gedung saat aman dan berhenti. Saat dikejar, jauhkan diri dari patroli sampai penghitung lolos selesai. Jika tertangkap, kamu kembali ke kantor kota dan kena denda terbatas pada uang tunai yang tersedia.
- **Kerja** menawarkan paket kurir dan Sprint Teluk. Bawa mobil ke titik start sprint, berhenti, lalu pilih aksi. Lewati enam gerbang dalam 90 detik. Koin, kurir dan balapan menambah uang profil aktif.
- **Interior** ditandai lingkaran hijau di depan pintu. Dekati meja layanan di kiri, komputer di belakang, lemari di kanan, sofa atau pintu keluar. Di properti sendiri kamu bisa tidur enam jam. Koperasi yang dibeli menyetor bagi hasil ke bank setiap 90 detik simulasi.
- **Ponsel** tetap membiarkan waktu berjalan. Geser vertikal untuk melihat pintasan tambahan. Nomor 101, 102 dan 103 menghubungkanmu ke Suri, rekanmu dan bengkel lewat dialog teks. PIN opsional dalam game adalah 2048. Isi ulang daya di interior atau mobil pribadi.
- **Kamera HP** bisa beralih ke swafoto saat jalan kaki. Foto diambil dari dunia 3D tanpa HUD dan disimpan di galeri lokal. Kirim foto ke percakapan atau bagikan di linimasa Arus dalam permainan.
- **Audio** mulai aktif setelah interaksi pertama. Putar Golden Current lewat Radio Laguna. Musik dan efek punya kontrol volume sendiri.

## Simpan, muat dan performa

Game menyimpan otomatis setiap 17 detik simulasi di luar perjalanan taksi, setelah tahap cerita tertentu, dan ketika halaman ditinggalkan. Buka **Jeda → Simpan & muat** untuk memakai tiga slot manual. Permainan baru mengganti slot otomatis. Simpan manual dahulu jika ingin mempertahankan cerita lama.

Progres melekat pada penyimpanan browser dan alamat tempat game dibuka. Pergantian browser atau alamat, mode privat, penghapusan data situs dan batas ruang penyimpanan bisa memengaruhi save. Sesi di dalam ruangan dilanjutkan dari luar pintu. Posisi pejalan kaki dan arus lalu lintas dibuat ulang. Galeri menyimpan enam foto terbaru per tokoh. Kapasitas slot bergantung pada kuota browser.

Coba **Jeda → Pengaturan → Rendah** dan batas 30 FPS untuk perangkat yang lambat. Mode Auto menyesuaikan resolusi. Pengaturan FPS adalah batas atas. Jika tersangkut, pilih **Jeda → Kembali ke rumah**. Tindakan ini membatalkan pekerjaan aktif.

## Sumber dan pengembangan

Node.js 22 atau 24 dan npm bisa dipakai untuk membangun kembali game. Instalasi awal memerlukan akses registri npm.

```sh
npm ci
npm run build
npm test
```

Untuk uji browser, set variabel lingkungan CHROME_PATH ke lokasi berkas Chromium di komputer penguji. [Lihat catatan pengujian dan keterbatasan](docs/QA.md).

| Lokasi | Isi |
| --- | --- |
| index.html | Build produksi mandiri yang dihasilkan dari sumber |
| build.mjs dan package-lock.json | Pemaketan esbuild, penyematan aset dan versi dependensi |
| src/main.js, session.js, input.js | Loop permainan, simulasi 60 langkah per detik dan input |
| src/core.js, game.js | Aturan, misi, posisi tujuan, transaksi dan save |
| src/art.js, models.js, wardrobe.js, coupe.js | Model karakter dan kendaraan, geometri, material serta animasi |
| src/boulevard.js, street.js, film.js | Arsitektur pesisir, pantulan jalan, pengolahan cahaya dan kedalaman |
| src/motion.js, pier.js, racing.js | Dasbor, jejak ban, arah GPS, bianglala, sasaran foto dan balapan |
| src/coast.js, sky.js, room.js | Kota, shader cuaca, laut, pencahayaan, interior dan tabrakan |
| src/citizens.js, view.js | NPC, lalu lintas, patroli dan kamera |
| src/ui.js, ui.css, shell.html, icons.js | HUD, kontrol dan menu |
| src/apps.js, handset.js, map.js | Ponsel, misi, transaksi dan GPS |
| assets/laguna.mp3, src/audio.js | Musik orisinal dan efek Web Audio |
| tests | Uji logika, interaksi browser dan build final |
| LICENSES.txt | Lisensi pustaka, font dan ikon yang disertakan |

## Ruang lingkup rilis

**Sudah dapat dimainkan** — dua tokoh dengan uang, pesan, pakaian, kendaraan, dan properti terpisah. Cerita dan reputasi hubungan dibagi. Kota pesisir memiliki 13 pintu yang dapat dimasuki, mobil, motor dan perahu, lalu lintas, polisi hingga lima tingkat, siklus 24 jam, lima kondisi cuaca, dan aktivitas yang membayar hadiah.

**Masih disederhanakan** — seluruh interior memakai denah dasar yang sama dengan dekorasi dan layanan berbeda. NPC mengikuti rutinitas lokal, berhenti, merespons cuaca dan bisa diajak bicara. AI lalu lintas berjalan di lajur tetap. Patroli dapat mengejar dan menangkap pemain. Fisika mobil memakai gerak arcade, traksi, inersia, rem, kerusakan berbasis angka, dan deteksi tabrakan sederhana. Beberapa dekorasi bisa ditembus. Cuaca dan air memakai shader. Pegunungan dan gedung jauh menjadi latar. Ponsel punya 16 ikon utama dan fitur tambahan, percakapan teks terprogram, satu lagu dan simulasi layanan lokal. Foto serta transaksi tidak pernah dikirim ke internet.

**Belum diimplementasikan** — skala produksi AAA atau UE5, ragdoll, motion capture, lip sync, deformasi kendaraan, pesawat yang bisa dikendarai, persenjataan dan pertempuran, semua distrik dan seluruh 60 fitur ponsel dalam spesifikasi, aplikasi video, suara dialog, dan jaringan multiplayer. Tidak ada server permainan atau anti-cheat. [Catatan arsitektur](docs/ARCHITECTURE.md) menjelaskan pemisahan sesi lokal dan pekerjaan yang masih diperlukan.

## Update Raiden

Dekati motor hijau di kanan Nara atau panggil Raiden R7 di Ponsel → Garasi. Gunakan E atau tombol kendaraan. Tahan gas dan Shift, N, LB, atau panah ganda di HP untuk nitro. Nitro terisi lagi saat dilepas. Untuk mendapat bonus drift mobil, tahan rem tangan saat menikung lalu luruskan tanpa menabrak.

Pilih Sprint Teluk, Sirkuit Neon atau Lintas Pelabuhan lewat Ponsel → Kerja. Bawa mobil atau motor ke R, berhenti dan tekan F. Bayangan biru menunjukkan jejak rekor pribadi per lintasan dan tidak punya tabrakan. Rekor dan kendaraan disimpan di browser. Save lama otomatis mendapat motor untuk tiap tokoh.
