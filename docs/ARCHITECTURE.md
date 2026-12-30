# Arsitektur Kaizo

## Simulasi lokal

Satu Game memegang state serializable untuk dua profil dan satu kota. LocalSession menerima input gerak tokoh aktif dari adaptor keyboard, pointer atau gamepad. Nomor urut meningkat, nilai non-finit ditolak, dan sumbu dibatasi ke rentang −1 sampai 1. Jam simulasi berasal dari loop lokal. Akumulator memproses langkah 1/60 detik, terpisah dari pengaturan batas render.

Game.tick menangani perubahan waktu, mesin kendaraan, perpindahan karakter, pertemuan dengan dunia, aktivitas dan progres. Pengendali UI meneruskan aksi interaksi, pergantian, dan pilihan cerita. Operasi menu seperti transaksi dan pembelian masih berjalan di klien. Tampilan dan efek suara mengikuti perubahan state. Menu jeda dan dialog menghentikan simulasi. HP membiarkan dunia berjalan dengan kontrol gerak dilepas.

## Dunia dan aset

Satuan koordinat berupa meter dengan utara di arah Z negatif. Daratan utama membentang sekitar 463 × 846 meter, diselingi kanal. Jaringan membentuk lima jalan vertikal dan sembilan horizontal. GPS memproyeksikan titik ke ruas terdekat, membandingkan lintasan melalui simpang lalu menghubungkan kedua ujung rute ke posisi sebenarnya. Segmen jalan kaki terakhir tidak melakukan pencarian jalur mengelilingi setiap hambatan.

Seed menentukan tata kota, pohon dan detail bangunan. Merger geometri menyatukan bagian kaku per blok. Jarak kamera membatasi objek yang dirender. Indeks spasial berbasis sel 32 meter membatasi pemeriksaan tabrakan. Komponen langit dan air memakai GLSL. Penyimpanan geometri tetap di memori browser, tanpa streaming dunia dari server.

Satu denah interior dipakai bergantian. Saat pertama kali masuk, identitas pintu menentukan dekorasi, lampu, menu dan layanan yang dimuat. Kunjungan berikutnya menggunakan kembali objek yang sama. Karakter terdiri dari kelompok geometri dengan sendi bahu, siku, pinggul dan lutut. Controller pose mengubah sudut sendi, tinggi tubuh dan aksesori. Kendaraan memakai bagian badan, roda, setir dan lampu yang digerakkan secara terpisah.

## Kamera dan grafis

View memperbarui karakter, kendaraan, kamera, dan posisi kabin bianglala dari waktu simulasi. Lokasi panorama ditentukan oleh tinggi kamera selama putaran. Dua lokasi foto lain memakai jarak dan proyeksi pusat subjek ke bingkai kamera belakang. Pengujian ini tidak memeriksa penghalang di antara pemain dan subjek.

Spion memakai kamera kedua di posisi mobil. Saat aspal basah atau saat kualitas Tinggi, kamera yang dicerminkan terhadap jalan membuat tekstur pantulan dengan resolusi terbatas. Permukaan yang memakainya disembunyikan selama pembaruan. Hasil render utama dan data kedalaman diproses di film.js untuk bayangan kontak, pijar, perubahan fokus dan warna. Mode Rendah melewati pass tambahan yang berat. Mode Auto menilai durasi frame untuk menyesuaikan resolusi dan beban efek.

## Penyimpanan

Versi save pertama memakai kunci kaizo-sagara-v1-0 sampai kaizo-sagara-v1-3. Setiap slot memuat kedua profil, catatan, foto dan cap Album Teluk, kendaraan, progres cerita, uang, properti, kondisi dunia, opsi dan pekerjaan aktif. Pembacaan menangani JSON rusak dan memeriksa struktur dasar. Pembatasan kuota dari browser memunculkan peringatan. Suara yang sedang diputar, kamera, animasi, rute taksi sementara, interior aktif, posisi kabin bianglala, polisi individual dan NPC sementara tidak dimasukkan ke save.

## Batas multiplayer

LocalSession.snapshot menghasilkan representasi ringkas bernomor versi berisi tokoh, kendaraan, cuaca, waktu, misi dan tingkat pengejaran. Foto, percakapan, saldo dan catatan pribadi tidak termasuk dalam representasi itu. Pengujian memeriksa nomor urut, pembatasan sumbu, penolakan pengirim yang keliru dan pemisahan data profil.

Seluruh sesi saat ini ada di satu perangkat dengan satu tokoh aktif. Belum ada koneksi jaringan. Validasi input lokal tidak membentuk batas keamanan.

Untuk mode kooperatif kelak, pisahkan aturan dunia dari Three.js dan pindahkan simulasi, tabrakan, kepemilikan, saldo serta keputusan misi ke proses server. Petakan setiap koneksi terautentikasi ke tokoh dan sesi, validasi seluruh aksi di server, lalu kirim snapshot sesuai wilayah pemain. Klien memerlukan interpolasi, rekonsiliasi, penanganan koneksi terputus dan sinkronisasi ulang. Uji dengan dua perangkat, pembaruan terlambat, paket hilang dan konflik kepemilikan sebelum mengaktifkan mode online.
