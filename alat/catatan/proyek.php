<?php
/* Membaca satu berkas catatan.md. Bentuknya dijelaskan di alat/catatan/BACA-SAYA.md dan contoh.md. */
declare(strict_types=1);

const PEMILIK = 'Fairuz';
const EMAIL = 'fairuzirgawan77@gmail.com';
const ALAMAT_SITUS = 'https://fairuzdaily.my.id';
const TAHAP_STATUS = ['Ide', 'Dirancang', 'Prototipe', 'Berjalan', 'Selesai'];
const MAKS_GLB = 25 * 1024 * 1024;

/* Maket yang digambar lewat kode. Proyek biasa cukup menaruh berkas .glb di foldernya. */
const MAKET = [
    'urban-farm' => [
        'skrip' => 'penampil-urban-farm.js',
        'poster' => ['img/catatan/urban-farm-1.webp', 'img/catatan/urban-farm-1-gelap.webp'],
        'poster2' => ['img/catatan/urban-farm-2.webp', 'img/catatan/urban-farm-2-gelap.webp'],
        'og' => 'img/catatan/urban-farm-og.jpg',
        'tahap' => ['Prototipe', 'Kebun penuh'],
        'atap' => true,
        'bagian' => ['tanaman', 'tetes', 'tandon', 'panel', 'uji', 'listrik', 'hidroponik', 'saringan'],
    ],
];

class CatatanSalah extends RuntimeException {}

/** @return array isi proyek; melempar CatatanSalah berisi semua masalah sekaligus */
function baca_proyek(string $folder): array
{
    $slug = basename($folder);
    $salah = [];
    if (!preg_match('/^[a-z0-9]+(-[a-z0-9]+)*$/D', $slug)) $salah[] = 'Nama folder hanya boleh huruf kecil, angka, dan tanda hubung.';
    $s = (string) @file_get_contents("$folder/catatan.md");
    if ($s === '') throw new CatatanSalah("$slug: catatan.md tidak ada atau kosong.");
    if (!mb_check_encoding($s, 'UTF-8')) throw new CatatanSalah("$slug: simpan catatan.md sebagai UTF-8.");
    $s = str_replace(["\r\n", "\r", "\u{FEFF}"], ["\n", "\n", ''], $s);
    $s = preg_replace('/<!--.*?-->\n?/s', '', $s); // komentar untuk diri sendiri tidak ikut tampil
    if (!preg_match('/^\s*---\n(.*?)\n---[ \t]*(?:\n|$)(.*)$/s', $s, $m)) throw new CatatanSalah("$slug: bagian kepala di antara dua garis --- tidak ditemukan.");

    $kepala = ['judul' => '', 'ringkasan' => '', 'status' => '', 'jeda' => '', 'model' => '', 'sampul' => '', 'ai' => ''];
    foreach (explode("\n", $m[1]) as $b) {
        if (trim($b) === '') continue;
        [$k, $v] = array_map('trim', explode(':', $b, 2) + ['', '']);
        if (!array_key_exists($k, $kepala)) { $salah[] = "Baris kepala \"$k\" tidak dikenal."; continue; }
        $kepala[$k] = $v;
    }

    $p = ['slug' => $slug, 'judul' => $kepala['judul'], 'ringkasan' => $kepala['ringkasan'], 'status' => $kepala['status'] ?: 'Ide', 'jeda' => $kepala['jeda'] === 'ya', 'ai' => $kepala['ai'],
        'tujuan' => '', 'latar' => '', 'rencana' => '', 'tahap' => [], 'berikutnya' => null, 'perjalanan' => [], 'pelajaran' => [],
        'ajakan' => ['judul' => 'Pernah mencoba yang serupa?', 'teks' => 'Kalau kamu punya pengalaman, saran, atau pertanyaan, saya senang mendengarnya.', 'pertanyaan' => 'Apa yang ingin kamu ceritakan atau tanyakan?'],
        'maket' => null, 'glb' => '', 'modelKet' => '', 'bagian' => [], 'galeriKet' => '', 'galeri' => [], 'sampul' => '', 'komentar' => []];
    if ($p['judul'] === '') $salah[] = 'judul belum diisi.';
    if (!in_array($p['status'], TAHAP_STATUS, true)) { $salah[] = "status \"{$p['status']}\" tidak dikenal. Pilihannya: " . implode(', ', TAHAP_STATUS) . '.'; $p['status'] = 'Ide'; }

    $model = $kepala['model'];
    if (str_starts_with($model, 'maket:')) {
        $p['maket'] = MAKET[substr($model, 6)] ?? null;
        if (!$p['maket']) $salah[] = "Maket \"$model\" tidak ada.";
    } elseif ($model !== '') {
        if (!preg_match('/^[\w-]+\.glb$/D', $model)) $salah[] = "model \"$model\" harus berupa nama berkas .glb di folder ini.";
        elseif ($x = periksa_glb("$folder/$model")) $salah[] = "$model $x";
        else $p['glb'] = $model;
    }

    foreach (belah($m[2], 2) as [$judul, $isi]) {
        [$awal, $anak] = [trim(preg_split('/^### /m', $isi, 2)[0]), belah($isi, 3)];
        switch (mb_strtolower($judul)) {
            case '': if (trim($isi) !== '') $salah[] = 'Ada tulisan sebelum judul bagian pertama (##).'; break;
            case 'tujuan': $p['tujuan'] = trim($isi); break;
            case 'latar belakang': $p['latar'] = trim($isi); break;
            case 'rencana':
                $p['rencana'] = $awal;
                foreach ($anak as [$n, $r]) if ($n !== '') $p['tahap'][] = ['nama' => $n, 'rincian' => array_map(fn ($b) => pasangan($b), butir($r))];
                break;
            case 'catatan perjalanan':
                foreach ($anak as [$n, $r]) {
                    if ($n === '') continue;
                    [$t, $j] = pasangan($n);
                    if (mb_strtolower((string) $t) === 'berikutnya') { $p['berikutnya'] = ['judul' => $j, 'isi' => trim($r)]; continue; }
                    if ($t === null || !tanggal_sah($t)) { $salah[] = "Catatan perjalanan \"$n\" harus diawali tanggal, contohnya: ### 2026-12-29: Judulnya"; continue; }
                    $p['perjalanan'][] = ['tanggal' => $t, 'judul' => $j, 'isi' => trim($r)];
                }
                usort($p['perjalanan'], fn ($a, $b) => $b['tanggal'] <=> $a['tanggal']);
                break;
            case 'pelajaran': $p['pelajaran'] = butir($isi); break;
            case 'ajakan':
                foreach ($anak as [$n, $r]) {
                    if ($n === '') continue;
                    $p['ajakan']['judul'] = $n;
                    if (preg_match('/^> ?(.+)$/m', $r, $q)) $p['ajakan']['pertanyaan'] = trim($q[1]);
                    $p['ajakan']['teks'] = trim(preg_replace('/^>.*$/m', '', $r)) ?: $p['ajakan']['teks'];
                }
                break;
            case 'model 3d':
                $p['modelKet'] = $awal;
                foreach ($anak as [$n, $r]) {
                    if ($n === '') continue;
                    [$kunci, $nama] = pasangan($n);
                    if (!in_array($kunci, $p['maket']['bagian'] ?? [], true)) { $salah[] = "Bagian model \"$n\" tidak dikenal."; continue; }
                    $x = array_column(array_map('pasangan', array_filter(array_map('trim', explode("\n", $r)))), 1, 0);
                    if (empty($x['Apa']) || empty($x['Cara'])) $salah[] = "Bagian model \"$nama\" perlu baris Apa: dan Cara:.";
                    $p['bagian'][] = ['kunci' => $kunci, 'nama' => $nama, 'apa' => $x['Apa'] ?? '', 'cara' => $x['Cara'] ?? ''];
                }
                break;
            case 'galeri':
                $p['galeriKet'] = trim(preg_replace('/^- .*$/m', '', $isi));
                foreach (butir($isi) as $b) {
                    [$n, $ket] = pasangan($b);
                    if ($n === null || $ket === '') { $salah[] = "Gambar \"$b\" perlu keterangan, contohnya: - denah.webp: Denah dari atas"; continue; }
                    $g = gambar_siap($folder, $n);
                    if (!$g) { $salah[] = "Gambar gambar/$n tidak ada atau tidak bisa dibaca."; continue; }
                    $p['galeri'][] = $g + ['keterangan' => $ket];
                }
                break;
            case 'obrolan':
                foreach ($anak as [$n, $r]) {
                    if ($n === '') continue;
                    [$t, $nama] = pasangan($n);
                    if ($t === null || !tanggal_sah($t) || $nama === '') { $salah[] = "Komentar \"$n\" harus berbentuk: ### 2026-12-31: Nama"; continue; }
                    $k = ['tanggal' => $t, 'nama' => $nama, 'pesan' => trim(preg_split('/^#### /m', $r, 2)[0]), 'balasan' => []];
                    foreach (belah($r, 4) as [$bn, $br]) {
                        if ($bn === '') continue;
                        [$bt, $bnama] = pasangan($bn);
                        if ($bt === null || !tanggal_sah($bt) || $bnama === '') { $salah[] = "Balasan \"$bn\" harus berbentuk: #### 2026-12-31: " . PEMILIK; continue; }
                        $k['balasan'][] = ['tanggal' => $bt, 'nama' => $bnama, 'pesan' => trim($br)];
                    }
                    $p['komentar'][] = $k;
                }
                break;
            default: $salah[] = "Bagian \"## $judul\" tidak dikenal.";
        }
    }

    if ($kepala['sampul'] !== '') {
        $p['sampul'] = array_column($p['galeri'], 'besar', 'asal')[$kepala['sampul']] ?? '';
        if ($p['sampul'] === '') $salah[] = "sampul \"{$kepala['sampul']}\" harus salah satu gambar di bagian Galeri.";
    } else $p['sampul'] = $p['galeri'][0]['besar'] ?? '';
    $p['diperbarui'] = $p['perjalanan'][0]['tanggal'] ?? date('Y-m-d', (int) filemtime("$folder/catatan.md"));
    // Jumlah penanda dihitung dari seluruh berkas, jadi tidak ada bagian yang terlewat.
    $p['belum'] = preg_match_all('/\[\s*ISI\b/iu', $m[1] . $m[2]);

    if ($salah) throw new CatatanSalah("$slug:\n  - " . implode("\n  - ", array_unique($salah)));
    return $p;
}

/** Yang harus beres sebelum boleh terbit. @return list<string> */
function kurang_untuk_terbit(array $p): array
{
    $k = [];
    if ($p['ringkasan'] === '') $k[] = 'ringkasan belum diisi.';
    if ($p['tujuan'] === '') $k[] = 'Bagian "## Tujuan" belum diisi.';
    if ($p['belum']) $k[] = "Masih ada {$p['belum']} penanda [ISI: ...]. Lengkapi atau hapus dulu.";
    return $k;
}

/** Memecah teks menurut judul "##", "###", atau "####". @return list<array{0: string, 1: string}> */
function belah(string $t, int $tingkat): array
{
    $h = [];
    foreach (preg_split('/^(?=#{' . $tingkat . '} )/m', $t) as $b) {
        if (preg_match('/^#{' . $tingkat . '} (.*)(?:\n|$)/', $b, $m)) $h[] = [trim($m[1]), substr($b, strlen($m[0]))];
        else $h[] = ['', $b];
    }
    return $h;
}

/** "Label: isi" menjadi [label, isi]; tanpa titik dua menjadi [null, isi]. */
function pasangan(string $t): array
{
    $x = explode(':', $t, 2);
    return isset($x[1]) && !str_starts_with($t, '[') ? [trim($x[0]), trim($x[1])] : [null, trim($t)];
}

/** @return list<string> isi baris-baris yang diawali "- " */
function butir(string $t): array
{
    preg_match_all('/^- (.+)$/m', $t, $m);
    return array_map('trim', $m[1]);
}

/** Memeriksa berkas GLB 2.0 yang berdiri sendiri. @return string|null alasan ditolak */
function periksa_glb(string $f): ?string
{
    if (!is_file($f)) return 'tidak ada di folder ini.';
    $ukuran = filesize($f);
    if ($ukuran > MAKS_GLB) return 'lebih dari 25 MB, terlalu berat untuk ponsel. Kecilkan dulu.';
    $h = fopen($f, 'rb');
    $kepala = (string) fread($h, 20);
    if (strlen($kepala) < 20 || substr($kepala, 0, 4) !== 'glTF') return 'bukan berkas GLB. Ekspor sebagai "glTF Binary (.glb)".';
    $k = unpack('Vversi/Vpanjang/Vjson', substr($kepala, 4, 12));
    if ($k['versi'] !== 2) return 'memakai versi glTF lama. Ekspor ulang sebagai glTF 2.0.';
    if ($k['panjang'] !== $ukuran || substr($kepala, 16, 4) !== 'JSON' || $k['json'] < 2 || $k['json'] > $ukuran - 20) return 'tidak utuh. Coba ekspor ulang.';
    $j = json_decode((string) fread($h, $k['json']), true);
    fclose($h);
    if (!is_array($j) || empty($j['meshes'])) return 'tidak berisi model 3D.';
    foreach (array_merge($j['buffers'] ?? [], $j['images'] ?? []) as $x) {
        if (isset($x['uri']) && !str_starts_with($x['uri'], 'data:')) return 'merujuk ke berkas lain. Ekspor dengan tekstur ditanam di dalamnya.';
    }
    $asing = array_intersect($j['extensionsRequired'] ?? [], ['KHR_draco_mesh_compression', 'EXT_meshopt_compression', 'KHR_meshopt_compression', 'KHR_texture_basisu']);
    return $asing ? 'memakai kompresi yang belum didukung (' . implode(', ', $asing) . '). Ekspor ulang tanpa kompresi.' : null;
}

/**
 * Menyiapkan gambar/<nama>: versi besar (1800 px) dan kecil (900 px) dalam WebP.
 * Foto JPG/PNG ditulis ulang tanpa metadata (termasuk lokasi GPS), dan aslinya dipindah ke draf/.asli yang tidak ikut repo.
 * @return array{asal: string, besar: string, kecil: string, l: int, t: int}|null
 */
function gambar_siap(string $folder, string $nama): ?array
{
    if (!preg_match('/^([\w-]+)\.(webp|jpe?g|png)$/iD', $nama, $m) || str_ends_with($m[1], '-kecil')) return null;
    $dasar = "$folder/gambar/{$m[1]}";
    $sumber = "$folder/gambar/$nama";
    $asli = is_file($sumber) && strtolower($m[2]) !== 'webp';
    if ($asli || !is_file("$dasar.webp") || !is_file("$dasar-kecil.webp") || ada_metadata("$dasar.webp")) {
        if (!is_file($sumber)) $sumber = "$dasar.webp";
        $g = is_file($sumber) ? @imagecreatefromstring((string) file_get_contents($sumber)) : false;
        if (!$g) return null;
        if (preg_match('/\.jpe?g$/i', $sumber) && function_exists('exif_read_data')) {
            $putar = [3 => 180, 6 => 270, 8 => 90][@exif_read_data($sumber)['Orientation'] ?? 1] ?? 0;
            if ($putar) $g = imagerotate($g, $putar, 0);
        }
        $besar = perkecil($g, 1800);
        if ($asli) {
            $ke = AKAR . '/draf/.asli/' . basename($folder);
            if (!is_dir($ke)) mkdir($ke, 0777, true);
            $tujuan = "$ke/$nama";
            for ($i = 2; is_file($tujuan); $i++) $tujuan = "$ke/$i-$nama";
            if (!rename($sumber, $tujuan)) throw new RuntimeException("Gagal memindah $sumber");
            echo "  Foto asli dipindah: $tujuan\n";
        }
        if (!imagewebp($besar, "$dasar.webp", 84) || !imagewebp(perkecil($besar, 900), "$dasar-kecil.webp", 80)) throw new RuntimeException("Gagal menulis $dasar.webp");
    }
    [$l, $t] = getimagesize("$dasar.webp");
    return ['asal' => $nama, 'besar' => "gambar/{$m[1]}.webp", 'kecil' => "gambar/{$m[1]}-kecil.webp", 'l' => $l, 't' => $t];
}

function ada_metadata(string $webp): bool
{
    $s = (string) file_get_contents($webp);
    for ($i = 12, $n = strlen($s); $i + 8 <= $n; $i += 8 + $u + ($u & 1)) {
        $u = unpack('V', substr($s, $i + 4, 4))[1];
        if (in_array(substr($s, $i, 4), ['EXIF', 'XMP '], true)) return true;
    }
    return false;
}

function perkecil(GdImage $g, int $maks): GdImage
{
    [$l, $t] = [imagesx($g), imagesy($g)];
    $s = min(1, $maks / max($l, $t));
    [$bl, $bt] = [max(1, (int) round($l * $s)), max(1, (int) round($t * $s))];
    $h = imagecreatetruecolor($bl, $bt);
    imagealphablending($h, false);
    imagesavealpha($h, true);
    imagecopyresampled($h, $g, 0, 0, 0, 0, $bl, $bt, $l, $t);
    return $h;
}
