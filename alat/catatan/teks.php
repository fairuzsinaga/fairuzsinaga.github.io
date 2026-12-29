<?php
declare(strict_types=1);

function e(?string $t): string
{
    return htmlspecialchars($t ?? '', ENT_QUOTES | ENT_SUBSTITUTE | ENT_HTML5, 'UTF-8');
}

/** Penanda [ISI: ...] tampil sebagai kotak "Perlu diisi" di pratinjau draf. Masukannya harus sudah lewat e(). */
function tandai_isi(string $aman): string
{
    return preg_replace('/\[ISI:\s*(.*?)\]/su', '<span class="isi-nanti"><b>Perlu diisi</b> $1</span>', $aman);
}

function teks(string $t): string
{
    return tandai_isi(nl2br(e($t), false));
}

function paragraf(string $t, string $kelasPertama = ''): string
{
    $h = '';
    foreach (preg_split("/\n{2,}/", $t, -1, PREG_SPLIT_NO_EMPTY) as $i => $p) {
        $k = $i === 0 && $kelasPertama ? ' class="' . $kelasPertama . '"' : '';
        $h .= "<p$k>" . teks($p) . '</p>';
    }
    return $h;
}

function tanggal(string $t): string
{
    $bulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    [$th, $b, $h] = array_map('intval', explode('-', $t));
    return $h . ' ' . $bulan[$b - 1] . ' ' . $th;
}

function tanggal_sah(string $t): bool
{
    return preg_match('/^(\d{4})-(\d{2})-(\d{2})$/D', $t, $m) === 1 && checkdate((int) $m[2], (int) $m[3], (int) $m[1]);
}

function ikon(string $n, string $kelas = ''): string
{
    $d = [
        'kiri' => '<path d="M19 12H5M11 6l-6 6 6 6"/>', 'kanan' => '<path d="M5 12h14M13 6l6 6-6 6"/>',
        'tambah' => '<path d="M12 5v14M5 12h14"/>', 'kurang' => '<path d="M5 12h14"/>',
        'ulang' => '<path d="M4 12a8 8 0 1 0 2.6-5.9L4 8.5M4 4v4.5h4.5"/>', 'tutup' => '<path d="M6 6l12 12M18 6 6 18"/>',
        'penuh' => '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', 'kecil' => '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
        'obrolan' => '<path d="M4 5h16v11H11l-4 4v-4H4z"/>', 'menu' => '<path d="M4 7h16M4 12h16M4 17h16"/>',
        'bulan' => '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/>',
        'matahari' => '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    ][$n];
    return '<svg class="' . trim("ik $kelas") . '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' . $d . '</svg>';
}

function tampilkan(string $berkas, array $data = []): void
{
    extract($data, EXTR_SKIP);
    require __DIR__ . "/tampilan/$berkas.php";
}
