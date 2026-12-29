<?php /* Butuh: $u, $proyek, $draf (true di halaman pratinjau) */ ?>
    <section class="pembuka wadah">
      <h1>Catatan Saya</h1>
      <div class="pembuka__isi">
        <p class="pembuka__ajak">Baru sebatas ide, belum tentu semuanya jadi.</p>
        <p>Di sini saya menyimpan <span class="rapat-kata">hal-hal</span> yang ingin saya buat: gambarnya, alasannya, dan cerita selama mengerjakannya. Kalau ada yang menarik perhatianmu, atau kamu pernah mencoba hal serupa, saya senang mendengarnya.</p>
      </div>
    </section>

    <section class="wadah" aria-label="Daftar catatan">
<?php if ($proyek): ?>
      <ul class="daftar-entri">
<?php foreach ($proyek as $p): $m = $p['maket']; $ke = ($draf && !$p['draf'] ? '../catatan/' : '') . $p['slug'] . '/'; ?>
        <li class="entri">
          <div class="entri__gambar">
<?php if ($m): ?>
            <div class="lapis-a"><img class="hanya-terang" src="<?= $u . $m['poster'][0] ?>" width="1338" height="986" alt=""><img class="hanya-gelap" src="<?= $u . $m['poster'][1] ?>" width="1338" height="986" alt=""></div>
<?php if ($m['poster2']): ?>
            <div class="lapis-b"><img class="hanya-terang" src="<?= $u . $m['poster2'][0] ?>" width="1338" height="986" alt=""><img class="hanya-gelap" src="<?= $u . $m['poster2'][1] ?>" width="1338" height="986" alt=""></div>
<?php endif ?>
<?php elseif ($p['sampul']): ?>
            <div class="lapis-a foto-sampul"><img src="<?= e($ke . str_replace('.webp', '-kecil.webp', $p['sampul'])) ?>" alt=""></div>
<?php endif ?>
          </div>
          <div class="entri__isi"><h2><a href="<?= e($ke) ?>"><?= e($p['judul']) ?></a></h2><p><?= teks($p['ringkasan']) ?></p><?php if ($p['ai']): ?><p class="kecil entri__ai">Rancangan dibuat AI</p><?php endif ?></div>
          <div class="entri__status"><?php tampilkan('status', $p) ?></div>
          <p class="entri__kapan kecil"><?php if ($p['draf']): ?><b class="tanda-draf">Draf</b> <?php endif ?>Diperbarui <time datetime="<?= e($p['diperbarui']) ?>"><?= e(tanggal($p['diperbarui'])) ?></time></p>
        </li>
<?php endforeach ?>
      </ul>
<?php if (count($proyek) === 1): ?>
      <p class="daftar-sisa kecil">Baru satu ini. Yang lain menyusul.</p>
<?php endif ?>
<?php else: ?>
      <p class="daftar-kosong">Catatan pertama masih saya siapkan. Mampir lagi nanti.</p>
<?php endif ?>
    </section>
