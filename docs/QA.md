# Catatan uji rilis 1.0

Pengujian dilakukan dengan Node.js 24, Chromium headless dan WebGL 2 melalui SwiftShader di Linux. Mode ponsel menggunakan emulasi sentuh di Chromium. Perangkat Android, iOS, GPU diskret, Mac, dan kontroler fisik belum diuji. Tidak ada jaminan 60 FPS atau kompatibilitas dengan semua browser.

## Menjalankan tes

Dari akar proyek, gunakan Node.js dan Chromium yang terpasang lokal. Ganti lokasi Chromium pada contoh jika diperlukan.

```sh
npm ci
npm run build
npm test
CHROME_PATH=/usr/bin/chromium npm run qa
CHROME_PATH=/usr/bin/chromium npm run smoke
```

Uji QA membuat dist/test.html dengan akses inspeksi sementara. Build produksi index.html tidak menyertakan akses pengujian tersebut. Uji smoke memakai index.html dengan koneksi jaringan dinonaktifkan.

## Hasil

| Skenario | Hasil dan cakupan |
| --- | --- |
| Uji logika Node.js | 15 dari 15 lulus |
| Waktu dan pergerakan | Pergantian hari, sudut, akumulator langkah tetap pada laju input 30, 45, 60, dan 90 Hz |
| GPS | 441 pasangan tujuan. Ruas antara titik masuk dan keluar jaringan tetap di daratan atau jembatan |
| Kendaraan | Akselerasi tiga mobil, pengereman, mundur, bahan bakar, kerusakan, tabrakan dasar, penggunaan perahu dan berenang |
| Progres | Empat pemicu cerita, dua akhir, pergantian tokoh, bayaran terpisah, paket, batas waktu dan urutan balapan |
| Patroli | Batas lima tingkat, pengejaran, keluar dari pencarian dan penalti tertangkap |
| Transaksi dan save | Saldo tidak negatif, konservasi nilai transfer, data rusak, pemisahan slot, catatan dan foto setelah dimuat |
| Sesi | Batas sumbu, urutan paket, tokoh aktif, snapshot publik lokal |
| Browser sentuh | Masuk mobil lewat tombol aksi, tekanan pedal, stik virtual, perubahan kamera dengan keyboard dan keluar kendaraan |
| Browser ponsel dalam game | Navigasi 16 ikon utama, panggilan teks, pesan, pengiriman foto, suka, pencarian lokal, PIN, kalkulator, tema, alarm, beli jaket, cat, bank, kerja, taksi dan pemutaran musik |
| Browser kota | Semua 21 tujuan dan 6 koin bebas dari collider statis pada titik pusat. Semua 13 pintu dapat dimasuki, membuka layanan dan ditinggalkan |
| Browser dunia | Perubahan posisi warga dan kendaraan, perahu, kejaran, mode hujan dan malam, pemicu misi dan reload otomatis |
| Batas kontrol | Tombol HUD berada di dalam viewport potret 390 × 844. Input sentuh diuji pada lanskap 844 × 390 |
| Build produksi | Tanpa jaringan, halaman terbuka, karakter masuk kendaraan, kecepatan bertambah lewat input W, ponsel dan jeda bisa dibuka. Tidak ada permintaan HTTP atau galat halaman dalam skenario ini |

Uji integrasi memakai kombinasi sentuhan nyata yang disimulasikan browser, tombol keyboard, klik DOM, dan perpindahan posisi terprogram untuk memeriksa pemicu di seluruh kota. Uji ini tidak menjalankan perjalanan penuh antarsemua titik secara manual. Waktu tempuh lomba, setiap belokan AI, semua kombinasi pilihan menu, beban memori jangka panjang dan seluruh kondisi perangkat belum diukur. Pemeriksaan visual mencakup tampilan awal, kabin, peta, ponsel, perahu, ruangan, dialog, malam dan hujan.

## Uji cepat setelah perubahan

1. Mulai permainan baru dan berjalan di trotoar menuju Kios Ombak. Dekati Suri dan pilih aksi cerita. Pastikan uang bertambah dan misi meminta pergantian tokoh.
2. Beralih ke Raka, pesan taksi ke Gudang Ranu dan lanjutkan dengan berjalan kaki. Setelah dialog, cek indikator patroli. Pastikan pemain bisa melanjutkan setelah lolos atau tertangkap.
3. Buka pengaturan, pilih badai dan atur pukul 22.00. Tutup menu dan amati jalanan, lampu, langit serta audio hujan.
4. Ambil foto, kirim ke grup dan isi catatan. Simpan ke slot manual, ganti karakter, muat kembali dan cocokkan isi ponsel.
5. Turun ke tepi pantai, naik perahu, lalu berhenti dan berenang kembali ke daratan.
