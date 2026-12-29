# Menambah catatan baru

Situsnya statis. PHP hanya dipakai di laptop untuk membuat halamannya. Semua perintah dijalankan dari folder situs.

## Langkahnya

1. `php alat/catatan.php baru rak-buku` membuat `draf/rak-buku/`.
2. Isi `draf/rak-buku/catatan.md`. Kerangkanya sudah ada, tinggal mengganti bagian `[ISI: ...]`.
3. Taruh gambar di `draf/rak-buku/gambar/`, lalu tulis di bagian Galeri: `- rak.jpg: Rak dari depan`.
4. Bila punya model 3D, taruh berkas `.glb` di `draf/rak-buku/` dan tulis namanya di baris `model:`.
5. `php alat/catatan.php lihat`, lalu buka http://localhost:8079/draf/. Setelah mengubah isi, hentikan (Ctrl+C) dan jalankan lagi.
6. `php alat/catatan.php terbit rak-buku` bila sudah siap. Perintah ini menolak selama masih ada `[ISI: ...]`.
7. Commit dan kirim situsnya ke server. Sebelum langkah ini, orang lain belum bisa membacanya.

Mengubah yang sudah terbit: sunting `catatan/<nama>/catatan.md`, jalankan `php alat/catatan.php buat`, lalu kirim ulang.
Menarik kembali: `php alat/catatan.php tarik <nama>`, kirim ulang, dan hapus foldernya di server. Versi lama tetap ada di riwayat git.

## Yang perlu diingat

- Folder `draf/` tidak ikut git, karena repo ini publik. Artinya draf hanya ada di laptop ini; cadangkan sendiri.
- Foto JPG dan PNG diubah ke WebP tanpa data lokasi GPS. Aslinya dipindah ke `draf/.asli/`.
- Catatan perjalanan memakai judul bertanggal: `### 2026-12-29: Judulnya`. Yang terbaru otomatis di atas.
- Status: Ide, Dirancang, Prototipe, Berjalan, Selesai. Tulis `jeda: ya` bila sedang berhenti.
- Isi `ai:` bila rancangannya dibuat AI. Labelnya muncul di daftar dan di halamannya.

## Model 3D

Ekspor sebagai glTF Binary (`.glb`), paling besar 25 MB, tekstur ditanam di dalamnya, tanpa kompresi Draco, Meshopt, atau KTX2.
Urban Farm memakai maket yang digambar lewat kode (`model: maket:urban-farm`). Sumbernya di `alat/catatan/penampil/`; setelah mengubahnya, jalankan `npm install` dan `npm run build` di folder itu.

## Komentar

Pengunjung menulis di halaman, lalu pesannya terbuka di aplikasi email mereka dan dikirim ke Anda. Bila setuju menampilkannya, tempel di bagian paling bawah `catatan.md`, lalu jalankan `buat`:

    ## Obrolan
    ### 2026-12-31: Nama pengirim
    Isi komentarnya.
    #### 2027-01-01: Fairuz
    Balasan Anda.
