<?php
/* Pembuat halaman menu Catatan Saya. Situsnya tetap statis; PHP hanya dipakai di laptop.
   Jalankan dari folder situs: php alat/catatan.php <perintah> */
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }

define('AKAR', getenv('CATATAN_AKAR') ?: dirname(__DIR__));
ini_set('memory_limit', '1G'); // foto ponsel 50 megapiksel butuh beberapa ratus MB saat dikecilkan
date_default_timezone_set('Asia/Jakarta');
mb_internal_encoding('UTF-8');
// Peringatan PHP membatalkan pembuatan, supaya tidak ikut tertulis ke halaman.
set_error_handler(function (int $no, string $t, string $f, int $b): bool {
    if (!(error_reporting() & $no)) return false;
    throw new ErrorException($t, 0, $no, $f, $b);
});
require __DIR__ . '/catatan/teks.php';
require __DIR__ . '/catatan/proyek.php';

const BANTUAN = <<<'T'
Perintah:
  baru <nama>    Membuat draf baru di draf/<nama>/ dari kerangka
  buat           Membuat ulang semua halaman: draf dan yang sudah terbit
  lihat          Sama dengan buat, lalu membukanya di http://localhost:8079
  terbit <nama>  Memindahkan draf ke catatan/<nama>/ setelah isinya lengkap
  tarik <nama>   Mengembalikan catatan yang sudah terbit menjadi draf

"terbit" hanya mengubah folder ini. Halamannya baru bisa dibaca orang setelah situsnya Anda kirim ke server.

T;

function folder_nama(string $jenis, ?string $nama): string
{
    if ($nama === null || !preg_match('/^[a-z0-9]+(-[a-z0-9]+)*$/D', $nama)) berhenti('Tulis nama foldernya dengan huruf kecil, angka, dan tanda hubung. Contoh: rak-buku');
    return AKAR . "/$jenis/$nama";
}

function berhenti(string $t): never
{
    fwrite(STDERR, $t . "\n");
    exit(1);
}

/** @return list<array> yang terakhir diperbarui lebih dulu */
function baca_semua(string $jenis): array
{
    $h = [];
    foreach (glob(AKAR . "/$jenis/*/catatan.md") ?: [] as $f) $h[] = baca_proyek(dirname($f)) + ['draf' => $jenis === 'draf', 'folder' => dirname($f)];
    usort($h, fn ($a, $b) => [$b['diperbarui'], $a['slug']] <=> [$a['diperbarui'], $b['slug']]);
    return $h;
}

function tulis(string $f, callable $isi): void
{
    ob_start();
    try {
        $isi();
    } catch (Throwable $e) {
        ob_end_clean();
        throw $e;
    }
    $html = str_replace("\r\n", "\n", ob_get_clean());
    if (is_file($f) && file_get_contents($f) === $html) return;
    if (!is_dir(dirname($f))) mkdir(dirname($f), 0777, true);
    if (file_put_contents($f, $html) === false) throw new RuntimeException("Gagal menulis $f");
    echo '  ditulis: ' . substr($f, strlen(AKAR) + 1) . "\n";
}

function buat_semua(): void
{
    $terbit = baca_semua('catatan');
    $draf = baca_semua('draf');
    foreach ($terbit as $p) if ($k = kurang_untuk_terbit($p)) throw new CatatanSalah("catatan/{$p['slug']} sudah terbit, tetapi:\n  - " . implode("\n  - ", $k));
    foreach (array_merge($terbit, $draf) as $p) {
        $kanonik = ALAMAT_SITUS . "/catatan/{$p['slug']}/";
        $og = $p['maket'] ? ALAMAT_SITUS . '/' . $p['maket']['og'] : ($p['sampul'] ? $kanonik . $p['sampul'] : null);
        tulis("{$p['folder']}/index.html", function () use ($p, $kanonik, $og): void {
            $u = '../../';
            tampilkan('kepala', ['u' => $u, 'judul' => $p['judul'], 'uraian' => $p['ringkasan'], 'kanonik' => $kanonik, 'og' => $og, 'jenisOg' => 'article', 'draf' => $p['draf'], 'aktif' => 'true', 'keDaftar' => '../']);
            tampilkan('detail', ['u' => $u, 'p' => $p, 'kanonik' => $kanonik]);
            tampilkan('kaki', ['u' => $u, 'detail' => true]);
        });
    }
    $daftar = function (array $isi, bool $draf): callable {
        return function () use ($isi, $draf): void {
            tampilkan('kepala', ['u' => '../', 'judul' => 'Catatan Saya', 'uraian' => 'Hal-hal yang ingin saya buat: gambarnya, alasannya, dan cerita selama mengerjakannya.', 'kanonik' => ALAMAT_SITUS . '/catatan/', 'og' => null, 'jenisOg' => 'website', 'draf' => $draf, 'aktif' => 'page', 'keDaftar' => './']);
            tampilkan('daftar', ['u' => '../', 'proyek' => $isi, 'draf' => $draf]);
            tampilkan('kaki', ['u' => '../', 'detail' => false]);
        };
    };
    tulis(AKAR . '/catatan/index.html', $daftar($terbit, false));
    $semua = array_merge($terbit, $draf);
    usort($semua, fn ($a, $b) => [$b['diperbarui'], $a['slug']] <=> [$a['diperbarui'], $b['slug']]);
    tulis(AKAR . '/draf/index.html', $daftar($semua, true));
    tulis(AKAR . '/sitemap.xml', function () use ($terbit): void {
        $a = array_merge(['', 'resume.html'], $terbit ? ['catatan/'] : [], array_map(fn ($p) => "catatan/{$p['slug']}/", $terbit));
        echo "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n";
        foreach ($a as $x) echo '  <url><loc>' . ALAMAT_SITUS . "/$x</loc></url>\n";
        echo "</urlset>\n";
    });
    foreach ($draf as $p) {
        echo "  draf {$p['slug']}: " . (kurang_untuk_terbit($p) ? 'belum bisa terbit. ' . implode(' ', kurang_untuk_terbit($p)) : 'siap terbit.') . "\n";
    }
}

function pindah(string $dari, string $ke): void
{
    if (!is_file("$dari/catatan.md")) berhenti("Tidak ada catatan di $dari");
    if (file_exists($ke)) berhenti("Sudah ada: $ke. Tidak ada yang dipindah.");
    if (!is_dir(dirname($ke))) mkdir(dirname($ke), 0777, true);
    if (!rename($dari, $ke)) berhenti("Gagal memindah $dari. Tutup program yang sedang membuka foldernya, lalu ulangi.");
}

try {
    foreach (['gd', 'mbstring'] as $x) if (!extension_loaded($x)) berhenti("Ekstensi PHP \"$x\" belum aktif.");
    $nama = $argv[2] ?? null;
    switch ($argv[1] ?? '') {
        case 'baru':
            $f = folder_nama('draf', $nama);
            if (file_exists($f) || file_exists(AKAR . "/catatan/$nama")) berhenti("Catatan \"$nama\" sudah ada.");
            mkdir("$f/gambar", 0777, true);
            copy(__DIR__ . '/catatan/contoh.md', "$f/catatan.md");
            echo "Draf dibuat. Isi $f/catatan.md, lalu jalankan: php alat/catatan.php lihat\n";
            break;
        case 'buat':
            buat_semua();
            echo "Selesai.\n";
            break;
        case 'lihat':
            buat_semua();
            echo "\nBuka http://localhost:8079/draf/ (Ctrl+C untuk berhenti)\n";
            passthru(escapeshellarg(PHP_BINARY) . ' -S localhost:8079 -t ' . escapeshellarg(AKAR));
            break;
        case 'terbit':
            $f = folder_nama('draf', $nama);
            if (!is_file("$f/catatan.md")) berhenti("Tidak ada draf \"$nama\".");
            if ($k = kurang_untuk_terbit(baca_proyek($f))) berhenti("Belum bisa terbit:\n  - " . implode("\n  - ", $k));
            pindah($f, AKAR . "/catatan/$nama");
            // Repo ini publik, jadi catatan pribadi di dalam <!-- --> tidak boleh ikut.
            $md = AKAR . "/catatan/$nama/catatan.md";
            $isi = (string) file_get_contents($md);
            $bersih = preg_replace('/<!--.*?-->(\r?\n)*/s', '', $isi);
            if ($bersih !== $isi) {
                file_put_contents($md, $bersih);
                echo "  Tulisan di dalam <!-- --> dibuang dari catatan.md.\n";
            }
            buat_semua();
            echo "\"$nama\" sudah masuk catatan/. Orang lain baru bisa membacanya setelah situs dikirim ke server.\n";
            break;
        case 'tarik':
            pindah(folder_nama('catatan', $nama), AKAR . "/draf/$nama");
            buat_semua();
            echo "\"$nama\" kembali menjadi draf. Kirim ulang situsnya, dan hapus catatan/$nama di server. Versi lama tetap ada di riwayat git.\n";
            break;
        default:
            echo BANTUAN;
            exit(isset($argv[1]) ? 1 : 0);
    }
} catch (CatatanSalah $e) {
    berhenti("Perlu dibetulkan dulu.\n" . $e->getMessage());
} catch (Throwable $e) {
    berhenti('Gagal: ' . $e->getMessage() . ' (' . basename($e->getFile()) . ':' . $e->getLine() . ')');
}
