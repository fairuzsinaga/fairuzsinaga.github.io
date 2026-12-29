/* Halaman detail Catatan Saya: penampil 3D, galeri, dan obrolan. Tema dan menu ditangani main.js. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var semua = function (s, d) { return Array.prototype.slice.call((d || document).querySelectorAll(s)); };
  var kabar = $('kabar');

  if ($('kanvas')) penampil();
  function penampil() {
  var bagianModel = $('model'), panggung = $('panggung'), kanvas = $('kanvas');
  var bagian = $('bagian'), maket = null, dipilih = null, tahap = 1, dekat = false;

  /* ---------- keadaan penampil: memuat, siap, gagal, belum ---------- */
  function keadaan(k) {
    bagianModel.dataset.keadaan = k;
    if (bagian) semua('button', bagian).forEach(function (b) { b.disabled = k !== 'siap'; });
    semua('[data-ke-tahap]').forEach(function (b) { b.hidden = k !== 'siap'; });
  }
  function maju(n) { $('kemajuan').style.setProperty('--maju', n); }

  function muat() {
    keadaan('memuat'); maju(0.15);
    if (window.Maket) return bangun();
    var s = document.createElement('script');
    s.src = bagianModel.dataset.skrip;
    s.onload = function () { maju(0.3); requestAnimationFrame(bangun); };
    s.onerror = function () { s.remove(); keadaan('gagal'); };
    document.head.appendChild(s);
  }
  function bangun() {
    var gagal = function () { buang(); keadaan('gagal'); };
    try {
      maket = window.maket = window.Maket.buat(kanvas, {
        berkas: bagianModel.dataset.berkas, tahap: tahap, gelap: document.documentElement.classList.contains('dark'),
        padaTitik: pin.length ? letakPin : null,
        ruang: function () { return { bawah: kartu.matches && penjelas ? Math.max(0, penjelas.offsetHeight - 122) / panggung.clientHeight : 0, kanan: kartu.matches ? 0 : 0.3 }; },
        padaMaju: function (n) { maju(0.3 + 0.6 * n); },
        padaSiap: function () { maju(1); keadaan('siap'); },
        padaGagal: gagal
      });
    } catch (e) { gagal(); }
  }
  function buang() { if (maket) { maket.buang(); maket = null; } kanvas.replaceChildren(); }
  /* ---------- pin dan daftar bagian ---------- */
  var pin = semua('.pin');
  var letak = {}, tampil = [];
  function letakPin(t) {
    var l = panggung.clientWidth, h = panggung.clientHeight; letak = t; tampil = [];
    // Pin yang dipilih didahulukan; pin yang bertumpuk disembunyikan sampai modelnya didekati.
    pin.slice().sort(function (a, b) { return (b.dataset.bagian === dipilih) - (a.dataset.bagian === dipilih); }).forEach(function (p) {
      var o = t[p.dataset.bagian], ada = o.ada && o.x > 16 && o.y > 16 && o.x < l - 16 && o.y < h - 16 &&
        !tampil.some(function (q) { return Math.hypot(q.x - o.x, q.y - o.y) < 27; });
      if (ada) { tampil.push(o); p.style.transform = 'translate(' + o.x.toFixed(1) + 'px,' + o.y.toFixed(1) + 'px)'; }
      if (p.hidden === ada) p.hidden = !ada;
    });
    letakPenjelas();
  }

  /* ---------- tooltip: apa ini dan cara kerjanya ---------- */
  var penjelas = $('penjelas'), kartu = matchMedia('(max-width: 47.99rem)'), disorot = null, jeda = 0;
  function letakPenjelas() {
    if (!penjelas || penjelas.hidden || kartu.matches) return;
    var o = letak[penjelas.dataset.untuk]; if (!o) return;
    var l = panggung.clientWidth, h = panggung.clientHeight, w = penjelas.offsetWidth, t = penjelas.offsetHeight;
    var x = o.x + 28 + w < l - 76 ? o.x + 28 : o.x - 28 - w, y = o.y - 40;
    if (penjelas.dataset.untuk === dipilih) x = l - w - 80; // yang dipilih menepi ke kanan supaya bendanya tidak tertutup
    x = Math.max(16, Math.min(x, l - w - 16)); y = Math.max(16, Math.min(y, h - t - 16));
    penjelas.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
  }
  function jelaskan() {
    if (!penjelas) return;
    var id = disorot || dipilih, tetap = !!id && id === dipilih;
    pin.forEach(function (p) { p.classList.toggle('disorot', p.dataset.bagian === id); });
    panggung.classList.toggle('dijelaskan', !!id);
    if (!id) { penjelas.hidden = true; penjelas.dataset.untuk = ''; return; }
    if (penjelas.dataset.untuk !== id) {
      var li = bagian.querySelector('[data-bagian="' + id + '"]').parentNode;
      $('penjelas-nomor').textContent = li.querySelector('b').textContent;
      $('penjelas-nama').textContent = li.querySelector('.nama').textContent;
      $('penjelas-apa').textContent = li.querySelector('.apa').textContent;
      $('penjelas-cara').textContent = li.querySelector('.cara').textContent;
      penjelas.dataset.untuk = id;
    }
    $('penjelas-tutup').hidden = !tetap; penjelas.hidden = false; letakPenjelas();
  }
  function sorot(id, tunda) {
    clearTimeout(jeda);
    jeda = setTimeout(function () { if (disorot !== id) { disorot = id; jelaskan(); } }, tunda);
  }
  pin.forEach(function (p) {
    p.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') sorot(p.dataset.bagian, 60); });
    p.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') sorot(null, 220); });
    p.addEventListener('focus', function () { if (p.matches(':focus-visible')) sorot(p.dataset.bagian, 0); });
    p.addEventListener('blur', function () { sorot(null, 0); });
  });
  if (penjelas) {
  penjelas.addEventListener('pointerenter', function () { clearTimeout(jeda); });
  penjelas.addEventListener('pointerleave', function () { sorot(null, 220); });
  $('penjelas-tutup').onclick = function () { batal(); kanvas.focus({ preventScroll: true }); };
  }
  function batal() { disorot = null; clearTimeout(jeda); if (dipilih) pilih(dipilih); else jelaskan(); }

  // benda di model juga bisa ditunjuk atau disentuh langsung
  function diModel(e) { var k = kanvas.getBoundingClientRect(); return maket && maket.bagianDi && penjelas ? maket.bagianDi(e.clientX - k.left, e.clientY - k.top) : null; }
  var tekan = null, antre = 0;
  kanvas.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || antre) return;
    antre = requestAnimationFrame(function () {
      antre = 0; if (e.buttons) { sorot(null, 0); return; }
      var id = diModel(e); kanvas.classList.toggle('menunjuk', !!id); sorot(id, id ? 90 : 220);
    });
  });
  kanvas.addEventListener('pointerleave', function () { sorot(null, 220); });
  kanvas.addEventListener('pointerdown', function (e) { tekan = { x: e.clientX, y: e.clientY }; });
  kanvas.addEventListener('pointerup', function (e) {
    var t = tekan; tekan = null;
    if (!t || Math.hypot(e.clientX - t.x, e.clientY - t.y) > 6) return;
    var id = diModel(e); if (id && id !== dipilih) pilih(id);
  });
  function tandaiPilihan() {
    if (bagian) semua('li', bagian).forEach(function (li) {
      var b = li.querySelector('button'), ya = b.dataset.bagian === dipilih;
      li.classList.toggle('aktif', ya); b.setAttribute('aria-pressed', String(ya));
    });
    pin.forEach(function (p) { p.setAttribute('aria-pressed', String(p.dataset.bagian === dipilih)); });
    disorot = null; clearTimeout(jeda); jelaskan();
  }
  function pilih(id) {
    if (!maket || !maket.pilih || !bagian || !bagian.querySelector('[data-bagian="' + id + '"]')) return;
    dipilih = dipilih === id ? null : id;
    tandaiPilihan(); maket.pilih(dipilih); usaiPetunjuk(); // kartu diisi dulu supaya kamera tahu tingginya
    if (maket.info().tahap !== tahap) setTahap(maket.info().tahap, true); // bagian yang hanya ada di tahap berikutnya
    if (dipilih) {
      kabar.textContent = $('penjelas-nama').textContent + '. ' + $('penjelas-apa').textContent + ' Cara kerjanya: ' + $('penjelas-cara').textContent;
      if (!layarPenuh() && panggung.getBoundingClientRect().top < 72) panggung.scrollIntoView({ block: 'start' });
    }
  }
  function setTahap(n, dariPilihan) {
    tahap = n; semua('[name="tahap"]').forEach(function (r) { r.checked = +r.value === n; });
    if (!maket) return;
    if (dipilih && !dariPilihan) { dipilih = null; maket.pilih(null); tandaiPilihan(); }
    if (!dariPilihan && maket.tahap) maket.tahap(n);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-bagian]'); if (b) pilih(b.dataset.bagian);
    var t = e.target.closest('[data-ke-tahap]');
    if (t) { panggung.scrollIntoView({ block: 'center' }); kanvas.focus({ preventScroll: true }); setTimeout(function () { setTahap(+t.dataset.keTahap); }, 450); }
  });
  semua('[name="tahap"]').forEach(function (r) { r.addEventListener('change', function () { setTahap(+r.value); }); });

  /* ---------- alat ---------- */
  function pakai(f) { return function () { if (maket) f(); }; }
  $('dekat').onclick = pakai(function () { maket.zoom(0.75); });
  $('jauh').onclick = pakai(function () { maket.zoom(1.33); });
  $('ulang').onclick = pakai(function () { dipilih = null; tandaiPilihan(); maket.ulang(); });
  if ($('atap')) $('atap').onclick = pakai(function () { var b = $('atap'), ada = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(ada)); maket.atap(ada); });
  $('coba').onclick = function () { buang(); dipilih = null; tandaiPilihan(); muat(); };
  function usaiPetunjuk() { $('petunjuk').classList.add('usai'); }
  kanvas.addEventListener('pointerdown', function () { dekat = true; usaiPetunjuk(); });
  panggung.addEventListener('pointerleave', function () { dekat = false; });
  // Roda tetikus menggulir halaman sampai model diklik, supaya gulir tidak tersangkut.
  panggung.addEventListener('wheel', function (e) { if (!(dekat || e.ctrlKey || layarPenuh())) e.stopImmediatePropagation(); }, { capture: true, passive: true });
  kanvas.addEventListener('keydown', function (e) {
    if (!maket) return;
    var a = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] }[e.key];
    if (a) maket.putar(a[0], a[1]);
    else if (e.key === '+' || e.key === '=') maket.zoom(0.8);
    else if (e.key === '-') maket.zoom(1.25);
    else if (e.key === '0') $('ulang').click();
    else if (e.key === 'Escape' && (dipilih || disorot)) batal();
    else return;
    e.preventDefault(); usaiPetunjuk();
  });

  /* layar penuh; iPhone tidak mendukungnya untuk elemen biasa, jadi dipakai lapisan tetap */
  function layarPenuh() { return document.fullscreenElement === panggung || panggung.classList.contains('penuh'); }
  function tandaiPenuh() { var p = layarPenuh(); $('penuh').setAttribute('aria-pressed', String(p)); $('penuh').setAttribute('aria-label', p ? 'Keluar dari layar penuh' : 'Layar penuh'); }
  function lapisan(ada) { panggung.classList.toggle('penuh', ada); document.body.style.overflow = ada ? 'hidden' : ''; tandaiPenuh(); }
  $('penuh').onclick = function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (panggung.classList.contains('penuh')) lapisan(false);
    else if (panggung.requestFullscreen) panggung.requestFullscreen().catch(function () { lapisan(true); });
    else lapisan(true);
  };
  document.addEventListener('fullscreenchange', tandaiPenuh);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panggung.classList.contains('penuh')) lapisan(false); });
  new MutationObserver(function () { if (maket) maket.tema(document.documentElement.classList.contains('dark')); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  keadaan('memuat');
  new IntersectionObserver(function (m, o) { if (m[0].isIntersecting) { o.disconnect(); muat(); } }, { rootMargin: '200px' }).observe(panggung);
  }

  /* ---------- galeri ---------- */
  var foto = $('foto'), gambar = semua('.galeri img'), ke = 0;
  function buka(i) {
    ke = (i + gambar.length) % gambar.length;
    var g = gambar[ke]; $('foto-gambar').src = g.dataset.besar; $('foto-gambar').alt = g.alt;
    $('foto-judul').textContent = g.alt + ' (' + (ke + 1) + ' dari ' + gambar.length + ')';
    if (!foto.open) foto.showModal();
  }
  semua('[data-foto]').forEach(function (b) { b.onclick = function () { buka(+b.dataset.foto); }; });
  $('foto-lalu').onclick = function () { buka(ke - 1); };
  $('foto-lanjut').onclick = function () { buka(ke + 1); };
  $('foto-tutup').onclick = function () { foto.close(); };
  foto.addEventListener('click', function (e) { if (e.target === foto) foto.close(); });
  foto.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') buka(ke - 1); if (e.key === 'ArrowRight') buka(ke + 1); });

  /* ---------- obrolan: situs ini statis, jadi komentar dikirim lewat aplikasi email pengunjung ---------- */
  var form = $('formulir');
  form.noValidate = true;
  function periksa(id) {
    var kosong = !$(id).value.trim();
    $(id).setAttribute('aria-invalid', String(kosong)); $(id + '-salah').hidden = !kosong;
    return !kosong;
  }
  function pesan() { return $('pesan').value.trim() + '\n\nDari: ' + $('nama').value.trim() + '\nUntuk halaman: ' + $('salin-tautan').dataset.tautan; }
  function terkirim(ya) { form.hidden = ya; $('terkirim').hidden = !ya; }
  ['nama', 'pesan'].forEach(function (id) { $(id).addEventListener('input', function () { if ($(id).getAttribute('aria-invalid') === 'true') periksa(id); }); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var a = periksa('nama'), b = periksa('pesan');
    if (!a || !b) { $(a ? 'pesan' : 'nama').focus(); return; }
    location.href = 'mailto:' + form.dataset.email + '?subject=' + encodeURIComponent(form.dataset.subjek) + '&body=' + encodeURIComponent(pesan().replace(/\n/g, '\r\n'));
    terkirim(true); $('terkirim').focus();
  });
  $('tulis-lagi').onclick = function () { terkirim(false); $('pesan').focus(); };

  function salin(b, isi, berhasil, gagal) {
    var semula = b.dataset.semula || (b.dataset.semula = b.textContent);
    var usai = function (t) { b.textContent = t; kabar.textContent = t; clearTimeout(b.jeda); b.jeda = setTimeout(function () { b.textContent = semula; }, 2000); };
    if (!navigator.clipboard) return usai(gagal);
    navigator.clipboard.writeText(isi).then(function () { usai(berhasil); }, function () { usai(gagal); });
  }
  $('salin-tautan').onclick = function () { salin(this, this.dataset.tautan, 'Tautan tersalin', 'Tautan tidak bisa disalin'); };
  $('salin-pesan').onclick = function () { salin(this, pesan(), 'Pesan tersalin', 'Pesan tidak bisa disalin'); };
})();
