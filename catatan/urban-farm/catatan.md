---
judul: Urban Farm
ringkasan: Kebun sayur di rumah dengan penyiraman otomatis yang bisa dipantau dari ponsel.
status: Dirancang
model: maket:urban-farm
ai: Ide dan kebutuhannya dari saya. Riset, gambar, model 3D, dan draf tulisannya dihasilkan AI. Belum pernah dirakit dan belum diperiksa ahlinya, jadi jangan langsung ditiru, terutama bagian listriknya.
---

## Tujuan
Saya ingin punya kebun yang sudah memakai otomatisasi, kondisinya bisa saya pantau, dan alatnya saya rakit sendiri. Yang penting buat saya, rancangan ini benar-benar bisa diterapkan.

Panennya saya harapkan cukup untuk dapur sendiri, dan kalau berlebih bisa dibagi ke tetangga.

Prototipenya saya anggap berhasil kalau tanamannya tumbuh sampai panen pertama, dan penyiramannya jalan dua minggu berturut-turut tanpa saya siram sendiri.

## Latar belakang
Sehari-hari saya membuat aplikasi, jadi hampir semua yang saya kerjakan ada di layar. Saya ingin mencoba membuat sesuatu yang hasilnya bisa dipegang, bahkan dimakan.

Pilihannya jatuh ke sawi, cabai, terong, dan sayuran sejenis. Menyiram tanaman gampang terlewat kalau sedang sibuk, jadi saya penasaran apakah bagian itu bisa dikerjakan alat, sementara saya memantaunya dari ponsel.

Saya belum tahu ini akan berhasil atau tidak. Karena itu saya mulai dari 12 polybag dulu, merakitnya sendiri, dan mencatat prosesnya di sini.

## Rencana
Saya mulai dari prototipe 12 polybag cabai dan terong. Kalau itu sudah jalan, baru diperluas menjadi kebun penuh dengan meja hidroponik untuk sayur daun.

### Prototipe
- Tanaman: 12 polybag cabai dan terong
- Cara siram: Irigasi tetes
- Status: Belum dirakit

### Kebun penuh
- Tanaman: 28 cabai, 12 terong, 120 lubang sayur daun
- Cara siram: Irigasi tetes dan hidroponik DFT
- Syarat: Prototipe sudah jalan

## Model 3D
Maket ini mengikuti ukuran gambar kerja 29 Desember 2026: lahan 8 x 6 m. Masih konsep, jadi bisa berubah setelah prototipe dicoba.

### tanaman: Cabai dan terong
Apa: Tanaman dalam polybag. Mulai dari 12, nanti menjadi 40.
Cara: Sensor di media tanam mengukur kelembapannya. Penyiraman terjadwal pagi dan sore, dan dilewati bila medianya masih basah.

### tetes: Selang tetes
Apa: Selang kecil yang membawa larutan pupuk ke setiap polybag.
Cara: Pompa mendorong larutan lewat saringan halus ke selang. Di ujungnya, tiap polybag mendapat tetesan pelan, jadi airnya sempat meresap.

### tandon: Tandon pupuk
Apa: Tempat air yang sudah dicampur pupuk. Larutan untuk tanaman buah dan sayur daun dipisah.
Cara: Pompanya terendam di dalam. Dua pelampung memberi tahu tandon penuh atau hampir habis, dan pompa terkunci sebelum airnya habis.

### panel: Panel kontrol 12 V
Apa: Otak kebun ini: komputer kecil bernama ESP32.
Cara: Panel membaca semua sensor, lalu menyalakan atau mematikan pompa. Datanya dikirim lewat WiFi supaya bisa dilihat dari ponsel.

### uji: Alat uji air
Apa: Pengukur keasaman (pH), kepekatan pupuk (EC), dan suhu air.
Cara: Ambil sedikit air ke gelas uji, lalu celupkan sensornya. Hasilnya muncul di layar pemantau bersama sarannya. Kadar besi tetap perlu diuji di lab.

### listrik: Kotak listrik 220 V
Apa: Satu-satunya tempat listrik rumah masuk, sengaja jauh dari air.
Cara: Di dalamnya, 220 V diubah menjadi 12 V, dan hanya 12 V yang masuk ke kebun. Ada pengaman yang memutus listrik bila arusnya bocor.

### hidroponik: Meja hidroponik
Apa: Dua meja, 120 lubang untuk sayur daun. Dibangun di tahap kedua.
Cara: Pompa mengalirkan larutan ke pipa tanpa henti. Air menggenang tipis di sekitar akar, lalu kembali ke tandon.

### saringan: Saringan air sumur
Apa: Dua tabung penyaring sebelum air masuk ke tandon. Dibangun di tahap kedua.
Cara: Air sumur melewati lapisan penyaring yang menahan besi, karena besi bisa menyumbat selang tetes. Dipakai bila hasil uji air memang membutuhkannya.

## Catatan perjalanan
### Berikutnya: Uji air dan ukur lahan
Uji air sumur bor, lalu pastikan ukuran dan arah lahan.

### 2026-12-29: Dari keinginan jadi gambar
Saya mulai menyusun konsepnya: metode tanam, daftar alat, lalu gambar kebunnya. Keputusan pertama saya adalah mengerjakan prototipe dulu. Toren sudah ada dan airnya jernih, tetapi belum diuji di lab.

## Galeri
Semuanya gambar buatan AI, bukan foto.

- prototipe.webp: Gambar kerja prototipe 12 polybag
- tampak.webp: Tampak depan dan samping
- alur-air.webp: Alur air dari sumur sampai tanaman
- dashboard.webp: Rancangan layar pemantau, datanya masih contoh

## Pelajaran
- Air jernih belum tentu aman untuk tanaman. Besi yang terlarut tidak kelihatan, jadi air sumur bor perlu diuji dulu.
- Sawi dan cabai butuh larutan nutrisi yang berbeda. Karena itu tandonnya saya pisah.
- Listrik 220 V sebaiknya jauh dari air. Pekerjaannya dilakukan atau diperiksa tukang listrik.

## Ajakan
### Pernah mencoba yang serupa?
Saya masih belajar, dan kebun ini belum terbukti apa-apa. Kalau kamu pernah menanam cabai di polybag, merakit penyiraman otomatis, atau mengurus air sumur bor yang banyak besinya, saya ingin dengar pengalamanmu, termasuk yang gagal. Kalau kamu baru mau mulai juga, ceritakan saja rencanamu. Siapa tahu kita bisa saling bantu.

> Ada satu hal yang kamu harap sudah tahu sebelum mulai berkebun?
