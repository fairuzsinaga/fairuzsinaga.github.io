  </main>

  <footer class="kaki">
    <div class="wadah kaki__isi">
      <span>© <span id="tahun"><?= date('Y') ?></span> Fairuz Irgawan Sinaga</span>
      <ul>
        <li><a href="mailto:fairuzirgawan77@gmail.com">Email</a></li>
        <li><a href="https://github.com/fairuzsinaga">GitHub</a></li>
        <li><a href="https://www.linkedin.com/in/fairuzirgawansinaga/">LinkedIn</a></li>
      </ul>
    </div>
  </footer>
<?php if ($detail): ?>
  <dialog class="foto" id="foto" aria-labelledby="foto-judul">
    <div class="foto__kepala"><p id="foto-judul"></p>
      <button type="button" class="alat" id="foto-lalu" aria-label="Gambar sebelumnya"><?= ikon('kiri') ?></button><button type="button" class="alat" id="foto-lanjut" aria-label="Gambar berikutnya"><?= ikon('kanan') ?></button><button type="button" class="alat" id="foto-tutup" aria-label="Tutup"><?= ikon('tutup') ?></button></div>
    <div class="foto__isi" tabindex="0"><img id="foto-gambar" alt=""></div>
  </dialog>
  <p class="khusus-pembaca" role="status" id="kabar"></p>
<?php endif ?>
  <script src="<?= $u ?>js/main.js"></script>
<?php if ($detail): ?>
  <script src="<?= $u ?>js/catatan.js"></script>
<?php endif ?>
</body>
</html>
