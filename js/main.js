(function () {
  'use strict';
  var akar = document.documentElement;
  var $ = function (id) { return document.getElementById(id); };
  var semua = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var simpan = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var baca = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };

  /* ---------- Bahasa ---------- */
  var ID = { copy_done: 'Alamat tersalin', copy_fail: 'Gagal menyalin. Blok alamatnya secara manual.' };
  var bahasa = 'id';
  var sasaran = [];
  [['data-i18n', null], ['data-i18n-label', 'aria-label'], ['data-i18n-alt', 'alt']].forEach(function (j) {
    semua('[' + j[0] + ']').forEach(function (el) {
      sasaran.push({ el: el, kunci: el.getAttribute(j[0]), atribut: j[1], id: j[1] ? el.getAttribute(j[1]) : el.textContent });
    });
  });
  function kata(k) { return (bahasa === 'en' ? window.TEKS_EN : ID)[k]; }
  function pasangBahasa(b) {
    bahasa = b === 'en' && window.TEKS_EN ? 'en' : 'id';
    akar.lang = bahasa;
    sasaran.forEach(function (s) {
      var isi = bahasa === 'en' && window.TEKS_EN[s.kunci] ? window.TEKS_EN[s.kunci] : s.id;
      if (s.atribut) s.el.setAttribute(s.atribut, isi); else s.el.textContent = isi;
    });
    semua('[data-angka]').forEach(function (el) {
      el.textContent = Number(el.dataset.angka).toLocaleString(bahasa);
    });
    semua('[data-lang]').forEach(function (t) { t.setAttribute('aria-pressed', String(t.dataset.lang === bahasa)); });
    document.dispatchEvent(new Event('bahasa'));
  }
  var tombolBahasa = semua('[data-lang]');
  if (tombolBahasa.length) {
    tombolBahasa.forEach(function (t) {
      t.addEventListener('click', function () { simpan('lang', t.dataset.lang); pasangBahasa(t.dataset.lang); });
    });
    pasangBahasa(baca('lang'));
  }

  /* ---------- Tema ---------- */
  var tema = $('tema');
  function tandaiTema() { tema.setAttribute('aria-pressed', String(akar.classList.contains('dark'))); }
  tema.addEventListener('click', function () {
    var ganti = function () {
      simpan('theme', akar.classList.toggle('dark') ? 'dark' : 'light');
      tandaiTema();
    };
    if (!document.startViewTransition || tenang) { ganti(); return; }
    // Tema baru menyebar sebagai lingkaran dari tombolnya.
    var r = tema.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    akar.classList.add('ganti-tema');
    var alih = document.startViewTransition(ganti);
    alih.ready.then(function () {
      akar.animate({ clipPath: ['circle(0 at ' + x + 'px ' + y + 'px)', 'circle(' + Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 560, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(function () {});
    alih.finished.finally(function () { akar.classList.remove('ganti-tema'); });
  });
  tandaiTema();

  /* ---------- Menu ponsel ---------- */
  var menu = $('menu'), buka = $('buka-menu');
  function aturMenu(terbuka) {
    menu.classList.toggle('terbuka', terbuka);
    buka.setAttribute('aria-expanded', String(terbuka));
  }
  buka.addEventListener('click', function () { aturMenu(!menu.classList.contains('terbuka')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) aturMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('terbuka')) { aturMenu(false); buka.focus(); }
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('#nav')) aturMenu(false); });

  /* ---------- Navigasi: garis saat digulir, tanda bagian aktif ---------- */
  var nav = $('nav');
  var garisi = function () { nav.classList.toggle('bergaris', scrollY > 8); };
  addEventListener('scroll', garisi, { passive: true });
  requestAnimationFrame(garisi);
  if ('IntersectionObserver' in window) {
    var pengamat = new IntersectionObserver(function (daftar) {
      daftar.forEach(function (d) {
        var a = menu.querySelector('a[href$="#' + d.target.id + '"]');
        if (!a) return;
        if (d.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }, { rootMargin: '-45% 0px -54%' });
    semua('main > section[id]').forEach(function (s) { pengamat.observe(s); });
  }

  /* ---------- Gerak ---------- */
  // Judul terungkap per kata. Dipanggil lagi saat bahasa berganti.
  function pecahJudul() {
    semua('.terungkap').forEach(function (el) {
      var kataKata = el.textContent.trim().split(/ +/);
      el.textContent = '';
      kataKata.forEach(function (k, i) {
        var luar = document.createElement('span'), dalam = document.createElement('span');
        luar.className = 'kata';
        dalam.textContent = k;
        dalam.style.setProperty('--k', i);
        luar.append(dalam);
        el.append(luar, i < kataKata.length - 1 ? ' ' : '');
      });
    });
  }
  if (!tenang) {
    pecahJudul();
    document.addEventListener('bahasa', pecahJudul);
  }

  // Isi muncul saat terlihat. Gambarnya baru bergerak saat titik sinyal sampai (lihat Alur).
  var barang = semua('.karya > li, .utama > li');
  var putar = function (el) {
    if (!el.classList.contains('putar')) { el.classList.add('putar'); return; }
    if (tenang || !el.getAnimations) return;
    el.querySelectorAll('svg *').forEach(function (x) {
      x.getAnimations().forEach(function (an) { an.currentTime = 0; an.play(); });
    });
  };
  if ('IntersectionObserver' in window && !tenang) {
    var penonton = new IntersectionObserver(function (daftar) {
      daftar.forEach(function (d) {
        if (d.isIntersecting) { d.target.classList.add('terlihat'); penonton.unobserve(d.target); }
      });
    }, { rootMargin: '0px 0px -8%' });
    barang.forEach(function (el) { el.classList.add('gerak'); penonton.observe(el); });
  } else barang.forEach(function (el) { el.classList.add('terlihat', 'putar'); });

  // Sorotan yang meluncur dari satu baris ke baris lain.
  semua('.karya').forEach(function (ul) {
    var s = document.createElement('li');
    s.className = 'geser'; s.setAttribute('aria-hidden', 'true'); s.setAttribute('role', 'presentation');
    ul.append(s);
    ul.addEventListener('pointerover', function (e) {
      var li = e.target.closest('.karya > li');
      if (e.pointerType === 'touch' || !li || li === s) return;
      s.style.setProperty('--y', li.offsetTop + 'px');
      s.style.setProperty('--t', li.offsetHeight + 'px');
      if (!s.classList.contains('ada')) { s.style.transition = 'none'; void s.offsetWidth; s.style.transition = ''; }
      s.classList.add('ada');
    });
    ul.addEventListener('pointerleave', function () { s.classList.remove('ada'); });
  });

  /* ---------- Alur: satu titik sinyal menghubungkan tumpukan, teknologi, projek, dan kontak ---------- */
  var alur = $('alur');
  if (alur) {
    var utama = document.querySelector('main'), kontak = document.querySelector('.kontak');
    var titik, pelari, ruas = [], pemicu = [], total = 0, kini = 0, jalan = 0, akhir = 0, panel = [];
    var kotak = function (el) {
      var r = el.getBoundingClientRect(), m = utama.getBoundingClientRect();
      return { kiri: r.left - m.left, kanan: r.right - m.left, atas: r.top - m.top, tengahX: r.left - m.left + r.width / 2, tengahY: r.top - m.top + r.height / 2, l: r.width, t: r.height };
    };
    var susunAlur = function () {
      var x, y;
      alur.textContent = ''; ruas = []; pemicu = []; panel = []; total = 0;
      var ke = function (nx, ny, el) {
        var p = Math.abs(nx - x) + Math.abs(ny - y);
        if (p > 0.5) {
          var luar = document.createElement('span'), dalam = document.createElement('i'), datar = Math.abs(nx - x) > Math.abs(ny - y);
          luar.className = datar ? 'datar' : 'tegak';
          luar.style.left = Math.min(x, nx) + 'px'; luar.style.top = Math.min(y, ny) + 'px';
          luar.style[datar ? 'width' : 'height'] = p + 'px';
          dalam.style.transformOrigin = nx < x ? 'right' : 'left top';
          luar.append(dalam); alur.append(luar);
          ruas.push({ el: dalam, datar: datar, dari: total, p: p, x: x, y: y, nx: nx, ny: ny, isi: -1 });
          total += p;
        }
        x = nx; y = ny;
        if (el) pemicu.push({ di: total, el: el });
      };
      // Titik awal: sudut depan lapisan terbawah.
      var gb = kotak($('tumpuk')), sk = Math.min(gb.l / 432, gb.t / 490);
      var kol = semua('.tek').map(function (el) { return { el: el, k: kotak(el) }; });
      var kiri = kotak(document.querySelector('.stack')), tepi = Math.min(20, kiri.kiri / 2), xl = kiri.kiri - tepi, xr = kiri.kanan + tepi;
      x = gb.tengahX; y = gb.atas + (gb.t - 490 * sk) / 2 + 473 * sk;
      var y1 = kol[0].k.atas;
      ke(x, y1);
      kol.filter(function (c) { return Math.abs(c.k.atas - y1) < 4; }).reverse().forEach(function (c) { ke(Math.min(x, c.k.tengahX), y1, c.el); });
      ke(xl, y1);
      kol.filter(function (c) { return c.k.atas - y1 >= 4; }).forEach(function (c) { ke(xl, c.k.atas, c.el); });
      // Projek utama: berkelok lewat belakang panel.
      var pn = semua('.utama > li').map(function (el) { return { el: el, k: kotak(el.querySelector('.adegan')) }; });
      if (pn.length === 4 && Math.abs(pn[0].k.atas - pn[1].k.atas) < 4) {
        ke(xl, pn[0].k.tengahY);
        [pn[0], pn[1]].forEach(function (c) { ke(c.k.tengahX, pn[0].k.tengahY, c.el); });
        ke(xr, pn[0].k.tengahY); ke(xr, pn[2].k.tengahY);
        [pn[3], pn[2]].forEach(function (c) { ke(c.k.tengahX, pn[2].k.tengahY, c.el); });
        ke(xl, pn[2].k.tengahY);
      } else pn.forEach(function (c) { ke(xl, c.k.tengahY, c.el); });
      panel = pemicu.filter(function (p) { return p.el.parentNode.classList.contains('utama'); });
      // Daftar aplikasi lain.
      var ls = semua('.karya > li:not(.geser)').map(function (el) { return { el: el, k: kotak(el) }; });
      if (ls.length) {
        var xk = ls[0].k.kiri > kiri.kiri + 50 ? ls[0].k.kiri - 28 : xl;
        ke(xl, ls[0].k.atas); ke(xk, ls[0].k.atas);
        ls.forEach(function (c) { ke(xk, c.k.tengahY, c.el); });
      }
      ke(x, kotak(kontak).atas, kontak);
      kontak.style.setProperty('--ax', x + 'px');
      titik = document.createElement('b'); pelari = document.createElement('b'); pelari.className = 'pelari';
      alur.append(titik, pelari);
      taruh(pelari, 0);
    };
    var letak = function (n) {
      for (var i = 0; i < ruas.length; i++) {
        var r = ruas[i];
        if (n <= r.dari + r.p || i === ruas.length - 1) {
          var f = Math.min(1, Math.max(0, (n - r.dari) / r.p));
          return [r.x + (r.nx - r.x) * f, r.y + (r.ny - r.y) * f];
        }
      }
    };
    var taruh = function (el, n) { var p = letak(n); el.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)'; };
    var gambarAlur = function () {
      ruas.forEach(function (r) {
        var f = Math.min(1, Math.max(0, (kini - r.dari) / r.p));
        if (f === r.isi) return;
        r.isi = f;
        r.el.style.transform = r.datar ? 'scaleX(' + f + ')' : 'scaleY(' + f + ')';
      });
      taruh(titik, kini);
      pemicu.forEach(function (p) {
        if (!p.sudah && kini >= p.di - 0.5) {
          p.sudah = true;
          if (p.el.classList.contains('tek')) p.el.classList.add('teraliri');
          else if (!p.el.classList.contains('putar')) putar(p.el);
          titik.classList.toggle('usai', p.el === kontak);
        }
      });
    };
    var tuju = function () {
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) return total;
      var batas = innerHeight * 0.76 - utama.getBoundingClientRect().top, n = 0;
      for (var i = 0; i < ruas.length; i++) {
        var r = ruas[i];
        if (r.ny <= batas) n = r.dari + r.p;
        else { if (!r.datar && r.y < batas) n = r.dari + (batas - r.y); break; }
      }
      return n;
    };
    var langkah = function (t) {
      var dt = Math.min(50, t - akhir) / 1000; akhir = t;
      var target = Math.max(kini, tuju());
      kini = target - kini < 0.5 ? target : kini + (target - kini) * (1 - Math.exp(-dt * 5));
      gambarAlur();
      jalan = kini < target ? requestAnimationFrame(langkah) : 0;
    };
    var mulaiAlur = function () { if (!jalan && total) { akhir = performance.now(); jalan = requestAnimationFrame(langkah); } };
    var pasangAlur = function () {
      var bagian = total ? kini / total : 0;
      susunAlur();
      kini = tenang ? total : bagian * total;
      gambarAlur();
      if (!tenang) mulaiAlur();
    };
    if (tenang) alur.classList.add('diam');
    else {
      akar.classList.add('beralur');
      addEventListener('scroll', mulaiAlur, { passive: true });
    }
    // Ukur ulang saat tata letak berubah (ukuran jendela, bahasa, huruf selesai dimuat).
    if ('ResizeObserver' in window) {
      var tunggu;
      new ResizeObserver(function () { cancelAnimationFrame(tunggu); tunggu = requestAnimationFrame(pasangAlur); }).observe(utama);
    } else { pasangAlur(); addEventListener('resize', pasangAlur); }

    // Satu projek memicu projek berikutnya: sinyal berlari lewat garis yang sama.
    var berlari = false;
    var picu = function (el) {
      putar(el);
      var i = panel.findIndex(function (p) { return p.el === el; }), a = panel[i], b = panel[i + 1];
      if (tenang || berlari || i < 0 || !b || !b.el.classList.contains('putar')) return;
      berlari = true;
      var t0 = performance.now() + 500, lama = 900;
      var lari = function (t) {
        var f = Math.min(1, Math.max(0, (t - t0) / lama)), e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
        pelari.classList.toggle('ada', f > 0 && f < 1);
        taruh(pelari, a.di + (b.di - a.di) * e);
        if (f < 1) requestAnimationFrame(lari);
        else { berlari = false; putar(b.el); }
      };
      requestAnimationFrame(lari);
    };
    barang.forEach(function (li) {
      li.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch' && li.classList.contains('putar')) picu(li); });
      li.addEventListener('click', function () { if (li.classList.contains('putar')) picu(li); });
    });
  }

  // Tumpukan: lapisan yang dipilih terbuka, lapisan di atasnya terangkat.
  var tumpuk = $('tumpuk');
  if (tumpuk) {
    var lapisan = semua('.lapis'), kolom = semua('.tek'), tur = [];
    var buka1 = function (n) {
      lapisan.forEach(function (l) {
        var i = Number(l.dataset.lapis);
        l.style.setProperty('--geser', n > 0 && i < n ? '-58px' : '0px');
        l.classList.toggle('aktif', i === n);
      });
      kolom.forEach(function (k, i) { k.classList.toggle('aktif', i === n); });
      tumpuk.style.setProperty('--dari', n > 0 ? '-58px' : '0px');
      tumpuk.style.setProperty('--panjang', n > 0 ? n * 66 + 58 : 0);
      tumpuk.classList.toggle('berjejak', n >= 0);
    };
    var hentikanTur = function () { tur.forEach(clearTimeout); tur = []; tumpuk.classList.remove('rapat'); };
    lapisan.concat(kolom).forEach(function (el) {
      var n = Number(el.dataset.lapis);
      el.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') { hentikanTur(); buka1(n); } });
      el.addEventListener('click', function () { hentikanTur(); buka1(n); });
    });
    [tumpuk, document.querySelector('.stack')].forEach(function (w) {
      w.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') buka1(-1); });
    });
    // Tumpukan condong mengikuti kursor; lapisan atas bergerak paling jauh.
    if (!tenang && matchMedia('(hover: hover)').matches) {
      var tx = 0, ty = 0, cx = 0, cy = 0, condong = 0, hero = $('hero');
      var ikuti = function () {
        cx += (tx - cx) * 0.09; cy += (ty - cy) * 0.09;
        tumpuk.style.setProperty('--mx', cx.toFixed(3)); tumpuk.style.setProperty('--my', cy.toFixed(3));
        condong = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.004 ? requestAnimationFrame(ikuti) : 0;
      };
      var arahkan = function (x, y) { tx = x; ty = y; if (!condong) condong = requestAnimationFrame(ikuti); };
      hero.addEventListener('pointermove', function (e) {
        var r = tumpuk.getBoundingClientRect(), jepit = function (n) { return Math.max(-1, Math.min(1, n)); };
        arahkan(jepit((e.clientX - r.left - r.width / 2) / 500), jepit((e.clientY - r.top - r.height / 2) / 350));
      });
      hero.addEventListener('pointerleave', function () { arahkan(0, 0); });
    }
    // Pembuka: menyusun diri, lalu tiap lapisan diperkenalkan sekali (sekitar 4 detik).
    if (!tenang) {
      tumpuk.classList.add('rapat');
      tur.push(setTimeout(function () { tumpuk.classList.remove('rapat'); }, 200));
      [0, 1, 2, 3, -1].forEach(function (n, i) { tur.push(setTimeout(buka1, 1100 + i * 680, n)); });
    }
  }

  /* ---------- Salin email ---------- */
  var salin = $('salin');
  if (salin) {
    var jeda;
    salin.addEventListener('click', function () {
      var alamat = $('email').href.replace('mailto:', '');
      var kabari = function (kunci) {
        salin.textContent = $('kabar').textContent = kata(kunci);
        clearTimeout(jeda);
        jeda = setTimeout(function () {
          $('kabar').textContent = '';
          pasangBahasa(bahasa);
        }, 2400);
      };
      (navigator.clipboard ? navigator.clipboard.writeText(alamat) : Promise.reject())
        .then(function () { kabari('copy_done'); }, function () { kabari('copy_fail'); });
    });
  }

  var cetak = $('cetak');
  if (cetak) cetak.addEventListener('click', function () { window.print(); });
  var tahun = $('tahun');
  if (tahun) tahun.textContent = new Date().getFullYear();
})();
