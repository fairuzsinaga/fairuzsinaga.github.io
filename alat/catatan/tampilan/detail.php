<?php
/* Butuh: $u, $p, $kanonik */
$maket = $p['maket'];
$jenis = $maket ? 'maket' : ($p['glb'] ? 'glb' : 'tidak');
$ketSampul = array_column($p['galeri'], 'keterangan', 'besar')[$p['sampul']] ?? '';
$subjek = 'Catatan Saya: ' . $p['judul'];
?>
    <section class="wadah judul-proyek">
      <div class="judul-proyek__atas"><a class="kembali" href="../"><?= ikon('kiri') ?> Catatan Saya</a><?php if ($p['ai']): ?><a class="tanda-ai" href="#ai">Rancangan dibuat AI</a><?php endif ?></div>
      <h1><?= e($p['judul']) ?></h1>
      <p><?= e($p['ringkasan']) ?></p>
      <div class="judul-proyek__status"><?php tampilkan('status', $p) ?></div>
    </section>

<?php if ($jenis !== 'tidak' || $p['sampul']): ?>
    <section class="wadah penampil" id="model" data-keadaan="<?= $jenis === 'tidak' ? 'belum' : 'memuat' ?>" data-jenis="<?= $jenis ?>"
      <?php if ($jenis === 'maket'): ?>data-skrip="<?= $u . 'js/' . $maket['skrip'] ?>"<?php elseif ($jenis === 'glb'): ?>data-skrip="<?= $u ?>js/penampil-glb.js" data-berkas="<?= e($p['glb']) ?>"<?php endif ?>
      aria-label="Model 3D <?= e($p['judul']) ?>">
      <div class="panggung" id="panggung">
<?php if ($maket): ?>
        <div class="panggung__poster poster-maket"><img class="hanya-terang" src="<?= $u . $maket['poster'][0] ?>" width="1338" height="986" alt="Gambar maket <?= e($p['judul']) ?>"><img class="hanya-gelap" src="<?= $u . $maket['poster'][1] ?>" width="1338" height="986" alt="Gambar maket <?= e($p['judul']) ?>"></div>
<?php elseif ($p['sampul']): ?>
        <div class="panggung__poster poster-maket"><img src="<?= e($p['sampul']) ?>" alt="<?= e($ketSampul ?: 'Gambar ' . $p['judul']) ?>"></div>
<?php endif ?>
<?php if ($jenis !== 'tidak'): ?>
        <div class="panggung__kanvas" id="kanvas" tabindex="0" role="group" aria-label="Model 3D. Tombol panah untuk memutar, tambah dan kurang untuk zoom, 0 untuk kembali ke posisi awal."></div>
<?php if ($maket && $p['bagian']): ?>
        <div class="pin-lapis" id="pin"><?php foreach ($p['bagian'] as $i => $b): ?><button type="button" class="pin" data-bagian="<?= e($b['kunci']) ?>" aria-label="<?= $i + 1 ?>, <?= e($b['nama']) ?>" aria-describedby="penjelas" hidden><?= $i + 1 ?></button><?php endforeach ?></div>
<?php endif ?>
<?php if ($maket && count($maket['tahap']) > 1): ?>
        <fieldset class="tahapan alat-3d"><legend class="khusus-pembaca">Tahap yang ditampilkan</legend>
<?php foreach ($maket['tahap'] as $i => $t): ?>
          <label><input type="radio" name="tahap" value="<?= $i + 1 ?>"<?= $i ? '' : ' checked' ?>><span><?= e($t) ?></span></label>
<?php endforeach ?>
        </fieldset>
<?php endif ?>
<?php if ($maket && $maket['atap']): ?>
        <button type="button" class="alat alat--teks alat-3d" id="atap" aria-pressed="true">Atap</button>
<?php endif ?>
        <div class="alat-kanan alat-3d">
          <button type="button" class="alat" id="dekat" aria-label="Perbesar"><?= ikon('tambah') ?></button>
          <button type="button" class="alat" id="jauh" aria-label="Perkecil"><?= ikon('kurang') ?></button>
          <button type="button" class="alat" id="ulang" aria-label="Kembali ke posisi awal"><?= ikon('ulang') ?></button>
          <button type="button" class="alat" id="penuh" aria-label="Layar penuh" aria-pressed="false"><?= ikon('penuh', 'masuk') . ikon('kecil', 'keluar') ?></button>
        </div>
        <p class="petunjuk alat-3d" id="petunjuk"><?= $maket && $p['bagian'] ? 'Geser modelnya atau pilih angka' : 'Geser untuk memutar modelnya' ?></p>
<?php if ($maket && $p['bagian']): ?>
        <div class="penjelas" id="penjelas" hidden>
          <p class="penjelas__judul"><b id="penjelas-nomor"></b><strong id="penjelas-nama"></strong></p>
          <button type="button" class="penjelas__tutup" id="penjelas-tutup" aria-label="Tutup penjelasan" hidden><?= ikon('tutup') ?></button>
          <dl><dt>Apa ini</dt><dd id="penjelas-apa"></dd><dt>Cara kerjanya</dt><dd id="penjelas-cara"></dd></dl>
        </div>
<?php endif ?>
<?php endif ?>
        <div class="kabar-model" role="status">
          <div class="kabar kabar--memuat"><p>Menyiapkan model 3D</p><div class="kemajuan"><i id="kemajuan"></i></div></div>
          <div class="kabar kabar--gagal"><p><strong>Model 3D gagal dimuat.</strong><?php if ($maket || $p['sampul']): ?> Yang tampil sekarang versi gambarnya.<?php endif ?></p><button type="button" class="tombol tombol--garis" id="coba">Coba lagi</button></div>
          <div class="kabar kabar--belum"><p><strong>Model 3D belum dibuat.</strong> Sementara ini gambarnya dulu.</p></div>
        </div>
      </div>
<?php if ($maket && $p['bagian']): ?>
      <ol class="bagian-model" id="bagian">
<?php foreach ($p['bagian'] as $i => $b): ?>
        <li><button type="button" data-bagian="<?= e($b['kunci']) ?>" aria-pressed="false"><b><?= $i + 1 ?></b><span class="nama"><?= e($b['nama']) ?></span></button><p class="apa"><?= tandai_isi(e($b['apa'])) ?></p><p class="cara"><?= tandai_isi(e($b['cara'])) ?></p></li>
<?php endforeach ?>
      </ol>
<?php endif ?>
<?php if ($p['modelKet']): ?>
      <p class="kecil catatan-model"><?= tandai_isi(nl2br(e($p['modelKet']), false)) ?></p>
<?php endif ?>
    </section>
<?php endif ?>

<?php if ($p['ai']): ?>
    <section class="wadah" aria-label="Tentang pemakaian AI"><div class="catatan-ai" id="ai"><p><strong>Rancangan ini dibuat dengan AI.</strong> <?= tandai_isi(nl2br(e($p['ai']), false)) ?></p></div></section>
<?php endif ?>
<?php if ($p['tujuan']): ?>
    <section class="wadah baris"><h2>Tujuan</h2><div class="baca"><?= paragraf($p['tujuan'], 'utama-teks') ?></div></section>
<?php endif ?>
<?php if ($p['latar']): ?>
    <section class="wadah baris"><h2>Latar belakang</h2><div class="baca"><?= paragraf($p['latar']) ?></div></section>
<?php endif ?>
<?php if ($p['rencana'] || $p['tahap']): ?>
    <section class="wadah baris"><h2>Rencananya</h2>
      <div>
        <div class="baca"><?= paragraf($p['rencana']) ?></div>
<?php if ($p['tahap']): ?>
        <div class="dua-tahap">
<?php foreach ($p['tahap'] as $i => $t): ?>
          <div><h3><?= e($t['nama']) ?></h3><dl><?php foreach ($t['rincian'] as [$label, $r]): ?><div><dt<?= $label === null ? ' class="khusus-pembaca"' : '' ?>><?= e($label ?? 'Rincian') ?></dt><dd><?= teks($r) ?></dd></div><?php endforeach ?></dl>
<?php if (isset($maket['tahap'][$i])): ?>
            <button type="button" class="ke-model" data-ke-tahap="<?= $i + 1 ?>" hidden>Lihat di model <?= ikon('kanan') ?></button>
<?php endif ?></div>
<?php endforeach ?>
        </div>
<?php endif ?>
      </div>
    </section>
<?php endif ?>
<?php if ($p['perjalanan'] || $p['berikutnya']): ?>
    <section class="wadah baris"><h2>Catatan perjalanan</h2>
      <ol class="linimasa">
<?php if ($p['berikutnya']): ?>
        <li class="nanti"><p class="kecil">Berikutnya</p><h3><?= tandai_isi(e($p['berikutnya']['judul'])) ?></h3><?= paragraf($p['berikutnya']['isi']) ?></li>
<?php endif ?>
<?php foreach ($p['perjalanan'] as $j): ?>
        <li><p class="kecil"><time datetime="<?= e($j['tanggal']) ?>"><?= e(tanggal($j['tanggal'])) ?></time></p><h3><?= tandai_isi(e($j['judul'])) ?></h3><?= paragraf($j['isi']) ?></li>
<?php endforeach ?>
      </ol>
    </section>
<?php endif ?>
<?php if ($p['galeri']): ?>
    <section class="wadah galeri-bagian" id="galeri"><h2>Galeri</h2>
<?php if ($p['galeriKet']): ?>
      <p class="kecil galeri-ket"><?= tandai_isi(e($p['galeriKet'])) ?></p>
<?php endif ?>
      <ul class="galeri">
<?php foreach ($p['galeri'] as $i => $g): ?>
        <li><button type="button" data-foto="<?= $i ?>"><img src="<?= e($g['kecil']) ?>" data-besar="<?= e($g['besar']) ?>" width="<?= (int) $g['l'] ?>" height="<?= (int) $g['t'] ?>" loading="lazy" alt="<?= e($g['keterangan']) ?>"><span aria-hidden="true"><?= e($g['keterangan']) ?></span></button></li>
<?php endforeach ?>
      </ul>
    </section>
<?php endif ?>
<?php if ($p['pelajaran']): ?>
    <section class="wadah baris"><h2>Pelajaran sejauh ini</h2>
      <ul class="pelajaran">
<?php foreach ($p['pelajaran'] as $b): $x = preg_split('/(?<=[.!?])\s+/u', $b, 2); ?>
        <li><strong><?= tandai_isi(e($x[0])) ?></strong><?= isset($x[1]) ? ' ' . tandai_isi(e($x[1])) : '' ?></li>
<?php endforeach ?>
      </ul>
    </section>
<?php endif ?>

    <section class="obrolan" id="obrolan">
      <div class="wadah obrolan__isi">
        <div>
          <h2><?= e($p['ajakan']['judul']) ?></h2>
          <?= paragraf($p['ajakan']['teks']) ?>
          <button type="button" class="tombol tombol--garis" id="salin-tautan" data-tautan="<?= e($kanonik) ?>">Salin tautan halaman</button>
        </div>
        <div>
          <p class="tanpa-js">Tulis ke <a href="mailto:<?= EMAIL ?>?subject=<?= rawurlencode($subjek) ?>"><?= EMAIL ?></a>. Komentar tampil di sini setelah saya baca.</p>
          <form class="formulir" id="formulir" data-email="<?= EMAIL ?>" data-subjek="<?= e($subjek) ?>">
            <div class="isian"><label for="nama">Nama</label><input id="nama" name="nama" autocomplete="name" maxlength="60" required aria-describedby="nama-salah"><p class="salah" id="nama-salah" hidden>Isi namamu dulu, nama panggilan juga boleh.</p></div>
            <div class="isian"><label for="pesan"><?= e($p['ajakan']['pertanyaan']) ?></label><textarea id="pesan" name="pesan" rows="4" maxlength="1500" required placeholder="Tulis pengalaman, saran, atau pertanyaanmu" aria-describedby="pesan-salah"></textarea><p class="salah" id="pesan-salah" hidden>Pesannya masih kosong.</p></div>
            <div class="formulir__kaki"><button class="tombol" id="kirim">Kirim lewat email</button><p class="kecil">Komentar tampil setelah saya baca. Alamat emailmu tidak ikut ditampilkan.</p></div>
          </form>
          <div class="terkirim" id="terkirim" tabindex="-1" hidden><h3>Tinggal tekan kirim di aplikasi emailmu.</h3><p>Kalau aplikasinya tidak terbuka, salin pesanmu dan kirim ke <a href="mailto:<?= EMAIL ?>"><?= EMAIL ?></a>.</p><div class="terkirim__aksi"><button type="button" class="tombol" id="salin-pesan">Salin pesan</button><button type="button" class="tombol tombol--garis" id="tulis-lagi">Ubah pesan</button></div></div>
<?php if ($p['komentar']): ?>
          <ol class="komentar" id="komentar">
<?php foreach ($p['komentar'] as $k): ?>
            <li><p class="kecil"><b><?= e($k['nama']) ?></b> <time datetime="<?= e($k['tanggal']) ?>"><?= e(tanggal($k['tanggal'])) ?></time></p><?= paragraf($k['pesan']) ?>
<?php if ($k['balasan']): ?>
              <ol><?php foreach ($k['balasan'] as $b): ?><li><p class="kecil"><b><?= e($b['nama']) ?></b> <?php if ($b['nama'] === PEMILIK): ?><span class="penulis">penulis</span> <?php endif ?><time datetime="<?= e($b['tanggal']) ?>"><?= e(tanggal($b['tanggal'])) ?></time></p><?= paragraf($b['pesan']) ?></li><?php endforeach ?></ol>
<?php endif ?></li>
<?php endforeach ?>
          </ol>
<?php else: ?>
          <div class="komentar-kosong" id="komentar-kosong"><?= ikon('obrolan') ?><p>Belum ada obrolan di sini. Kamu boleh jadi yang pertama.</p></div>
<?php endif ?>
        </div>
      </div>
    </section>
