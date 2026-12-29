<?php /* Butuh: $u (jalan ke akar situs), $judul, $uraian, $kanonik, $og, $jenisOg, $draf, $aktif, $keDaftar */ ?><!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= e($judul) ?> | Fairuz Irgawan Sinaga</title>
  <meta name="description" content="<?= e($uraian) ?>">
<?php if ($draf): ?>
  <meta name="robots" content="noindex, nofollow">
<?php else: ?>
  <link rel="canonical" href="<?= e($kanonik) ?>">
  <meta property="og:type" content="<?= e($jenisOg) ?>">
  <meta property="og:site_name" content="Fairuz Irgawan Sinaga">
  <meta property="og:locale" content="id_ID">
  <meta property="og:url" content="<?= e($kanonik) ?>">
  <meta property="og:title" content="<?= e($judul) ?>">
  <meta property="og:description" content="<?= e($uraian) ?>">
  <meta property="og:image" content="<?= e($og ?? ALAMAT_SITUS . '/img/og.jpg') ?>">
  <meta name="twitter:card" content="summary_large_image">
<?php endif ?>
  <meta name="theme-color" content="#fafbfb">
  <link rel="icon" href="<?= $u ?>favicon.ico" sizes="32x32">
  <link rel="icon" href="<?= $u ?>img/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="<?= $u ?>img/apple-touch-icon.png">
  <link rel="preload" href="<?= $u ?>fonts/instrument-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
<?php foreach (['tokens', 'style', 'catatan'] as $c): ?>
  <link rel="stylesheet" href="<?= $u ?>css/<?= $c ?>.css">
<?php endforeach ?>
  <script>
    (function (d) {
      d.classList.add('js');
      var t; try { t = localStorage.getItem('theme'); } catch (e) {}
      if (t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches) d.classList.add('dark');
    })(document.documentElement);
  </script>
</head>
<body>
  <a class="lewati" href="#isi">Langsung ke isi</a>

  <header class="nav" id="nav">
    <div class="wadah nav__isi">
      <a class="nav__merek" href="<?= $u ?>index.html">Fairuz Irgawan Sinaga</a>
      <nav aria-label="Utama">
        <ul class="nav__daftar" id="menu">
          <li><a href="<?= $u ?>index.html#stack">Tech stack</a></li>
          <li><a href="<?= $u ?>index.html#built">Aplikasi</a></li>
          <li><a href="<?= $keDaftar ?>" aria-current="<?= $aktif ?>">Catatan Saya</a></li>
          <li><a href="<?= $u ?>resume.html">Resume</a></li>
          <li><a href="<?= $u ?>index.html#contact">Kontak</a></li>
        </ul>
      </nav>
      <div class="nav__alat">
        <button class="nav__tombol" type="button" id="tema" aria-pressed="false" aria-label="Mode gelap"><?= ikon('bulan', 'ikon-bulan') . ikon('matahari', 'ikon-matahari') ?></button>
        <button class="nav__tombol nav__menu" type="button" id="buka-menu" aria-expanded="false" aria-controls="menu" aria-label="Menu"><?= ikon('menu') ?></button>
      </div>
    </div>
  </header>
<?php if ($draf): ?>
  <aside class="pita" aria-label="Status halaman"><div class="wadah"><strong>Pratinjau draf, belum terbit</strong></div></aside>
<?php endif ?>

  <main id="isi">
