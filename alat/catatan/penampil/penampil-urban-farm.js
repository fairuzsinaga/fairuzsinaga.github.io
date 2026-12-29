/* Maket 3D Urban Farm, digambar lewat kode (sumber dari Desain #78). Hasil bundelnya js/penampil-urban-farm.js; lihat package.json.
   Ukuran mengikuti gambar kerja kebun (cm). Sumbu: x barat->timur, z utara->selatan, y tinggi.
   Antarmuka Maket.buat() sama dengan penampil-glb.js, jadi js/catatan.js tidak perlu tahu bedanya. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, InstancedMesh, MeshLambertMaterial, LineBasicMaterial, LineSegments,
  BufferGeometry, Float32BufferAttribute, BoxGeometry, CylinderGeometry, SphereGeometry, ConeGeometry, TubeGeometry, CurvePath, LineCurve3,
  Box3, Raycaster, Vector2, HemisphereLight, DirectionalLight, Color, Vector3, Matrix4, Quaternion, Euler, Spherical, DoubleSide
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const c = (v) => v / 100;
const W = 800, H = 600;
const V = (x, y, z) => new Vector3(c(x - W / 2), c(y), c(z - H / 2));

// Warna maket: netral, hijau teredam, dan petrol sebagai satu-satunya aksen.
const WARNA = {
  terang: { papan: '#ffffff', tanah: '#cdd6d4', rangka: '#aab7b8', kayu: '#c9c2b4', pot: '#5d6b6c', daun: '#74977f', sawi: '#9dbb9d', cabai: '#b5654f', terong: '#6c5a80',
    tandon: '#0e4f58', pipa: '#2f8791', meja: '#ffffff', panel: '#0e4f58', listrik: '#14201f', plastik: '#b9d3d6', orang: '#8d9b9c', garis: '#8fa0a1', pucat: '#e9eded', titik: '#3fb3c0', langit: '#ffffff', bawah: '#c3cdcd', sinar: 1.75, sekitar: 1.6 },
  gelap: { papan: '#3a4a4d', tanah: '#1e2a2c', rangka: '#7f9194', kayu: '#8f8878', pot: '#141c1d', daun: '#5f8a6d', sawi: '#86a986', cabai: '#c27a63', terong: '#86739c',
    tandon: '#4f9ba6', pipa: '#8fcbd3', meja: '#c4cfd0', panel: '#8fcbd3', listrik: '#e8eeee', plastik: '#5d7f85', orang: '#a3b3b4', garis: '#5f7276', pucat: '#33423f', titik: '#d6f3f6', langit: '#dfeaea', bawah: '#1b2627', sinar: 1.9, sekitar: 1.35 }
};

const BARIS = [100, 160, 220, 280], POLY = Array.from({ length: 10 }, (_, i) => 75 + 50 * i);
const MEJA = [[570, 20], [570, 340]], PIPA_X = [580, 600, 620, 640, 660];

/* titik: letak pin. pusat+jarak: arah kamera saat dipilih. kena: kotak sentuh [x1,y1,z1,x2,y2,z2] dalam cm.
   alur: jalur yang dilewati titik bergerak untuk memperlihatkan cara kerjanya. */
export const BAGIAN = {
  tanaman: { titik: [250, 118, 400], pusat: [235, 50, 385], jarak: 7, kena: [[195, 0, 250, 305, 112, 550]], kena2: [[75, 0, 50, 305, 112, 550]] },
  tetes: { titik: [326, 12, 572], pusat: [318, 4, 565], jarak: 6.6, kena: [[240, 0, 562, 412, 14, 582], [392, 0, 440, 412, 14, 582]],
    alur: [[[417, 8, 440], [402, 5, 452], [402, 5, 572], [250, 5, 572], [250, 5, 262]]], alur2: [[[417, 8, 440], [402, 5, 452], [402, 5, 572], [250, 5, 572], [250, 5, 60]], [[250, 5, 572], [130, 5, 572], [130, 5, 60]]] },
  tandon: { titik: [440, 108, 430], pusat: [440, 45, 430], jarak: 6, kena: [[406, 0, 396, 474, 92, 464]], kena2: [[406, 0, 396, 474, 92, 464], [591, 0, 271, 649, 86, 329]] },
  panel: { titik: [314, 168, 300], pusat: [330, 120, 310], jarak: 5.4, kena: [[298, 112, 280, 326, 158, 320]] },
  uji: { titik: [395, 146, 385], pusat: [395, 105, 390], jarak: 5.2, kena: [[380, 104, 370, 410, 136, 400]] },
  listrik: { titik: [440, 178, 8], pusat: [440, 120, 30], jarak: 6, kena: [[397, 95, -6, 487, 176, 18]],
    alur: [[[440, 160, 8], [440, 210, 8], [313, 210, 8], [313, 210, 296], [313, 150, 296]]] },
  hidroponik: { titik: [620, 128, 460], pusat: [620, 80, 300], jarak: 9.5, tahap: 2, kena: [[568, 0, 20, 680, 112, 260], [568, 0, 340, 680, 112, 592]],
    alur: [[[649, 12, 300], [677, 12, 300], [677, 12, 13], [677, 98, 13], [580, 98, 13]], [[649, 12, 300], [677, 12, 300], [677, 12, 587], [677, 98, 587], [580, 98, 587]]] },
  saringan: { titik: [437, 82, 530], pusat: [440, 35, 530], jarak: 5.4, tahap: 2, kena: [[407, 0, 517, 468, 64, 543]],
    alur: [[[420, 5, 640], [420, 5, 543]], [[466, 5, 530], [478, 5, 530], [478, 5, 592], [562, 5, 592], [562, 5, 325], [594, 5, 312]]] }
};

/* ---------- alat gambar ---------- */
function acak(n) { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); }

/** Rumpun daun dari segitiga lipat: tingkat = [tinggi, panjang, lebar, jumlah, dongak] */
function rumpun(tingkat) {
  const p = [], w = [];
  tingkat.forEach(([y, L, l, n, d], t) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + t * 0.7, r = L * (0.88 + 0.2 * acak(i + t * 9));
      const cs = Math.cos(a), sn = Math.sin(a), T = (u, s, h) => [u * cs - s * sn, y + h, u * sn + s * cs];
      const A = T(0.02, 0, 0), K = T(r * 0.5, l / 2, r * d * 0.7), R = T(r * 0.5, -l / 2, r * d * 0.7), M = T(r * 0.55, 0, r * d * 0.7 - l * 0.22), U = T(r, 0, r * d * 0.45);
      const terang = i % 2 ? 1 : 0.84;
      [[A, K, M], [A, M, R], [K, U, M], [M, U, R]].forEach((s) => s.forEach((v) => { p.push(...v); w.push(terang, terang, terang); }));
    }
  });
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(p, 3));
  g.setAttribute('color', new Float32BufferAttribute(w, 3));
  g.computeVertexNormals();
  return g;
}

function buat(wadah, opsi = {}) {
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  const kanvas = renderer.domElement;
  kanvas.setAttribute('aria-hidden', 'true');
  wadah.appendChild(kanvas);

  const adegan = new Scene();
  const kamera = new PerspectiveCamera(28, 1, 0.1, 80);
  const langit = new HemisphereLight('#fff', '#ccc', 1.7);
  const surya = new DirectionalLight('#fff', 2);
  surya.position.set(5.5, 9, 3.5);
  surya.castShadow = true;
  surya.shadow.mapSize.set(2048, 2048);
  Object.assign(surya.shadow.camera, { left: -6.5, right: 6.5, top: 6.5, bottom: -6.5, near: 1, far: 22 });
  surya.shadow.bias = -0.0006; surya.shadow.normalBias = 0.02; surya.shadow.radius = 4;
  adegan.add(langit, surya);

  /* bahan per bagian, supaya bagian lain bisa memudar saat satu dipilih */
  let tema = opsi.gelap ? 'gelap' : 'terang';
  const bahan = new Map();
  function B(bagian, warna, x = {}) {
    const k = bagian + '|' + warna + '|' + (x.opacity || 1) + (x.vertexColors ? 'v' : '');
    if (!bahan.has(k)) {
      const m = new MeshLambertMaterial({ transparent: !!x.opacity, depthWrite: !x.opacity, ...x });
      bahan.set(k, { m, bagian, warna, campur: 0 });
    }
    return bahan.get(k).m;
  }

  /** gabungkan mesh berbahan sama supaya jumlah gambar per bingkai kecil */
  function satukan(o) {
    const per = new Map(), g = new Group(); o.updateMatrixWorld(true);
    o.traverse((n) => { if (n.isMesh) { const q = n.geometry.index ? n.geometry.toNonIndexed() : n.geometry; q.applyMatrix4(n.matrixWorld); if (!per.has(n.material)) per.set(n.material, []); per.get(n.material).push(q); } });
    per.forEach((q, m) => g.add(new Mesh(mergeGeometries(q), m)));
    return g;
  }
  /* objek per tahap: 1 = selalu ada, 2 = hanya kebun penuh, 'p' = hanya prototipe */
  const susun = [], instan = [], atap = [];
  function taruh(o, tahap = 1, tunda = 0, kasat = {}) {
    if (!kasat.tembus) o = satukan(o);
    o.traverse((n) => { if (n.isMesh) { n.castShadow = !kasat.tembus; n.receiveShadow = !kasat.tembus; } });
    adegan.add(o); susun.push({ o, tahap, tunda });
    if (kasat.atap) atap.push(o);
    return o;
  }
  const mesh = (g, m, x, y, z) => { const o = new Mesh(g, m); o.position.copy(V(x, y, z)); return o; };
  const balok = (m, x, y, z, w, h, d) => mesh(new BoxGeometry(c(w), c(h), c(d)), m, x + w / 2, y + h / 2, z + d / 2);
  const tabung = (m, x, y, z, r, h, r2 = r) => mesh(new CylinderGeometry(c(r2), c(r), c(h), 28), m, x, y + h / 2, z);
  function batang(m, a, b, t = 5) {
    const A = V(...a), Z = V(...b), o = new Mesh(new BoxGeometry(c(t), c(t), A.distanceTo(Z)), m);
    o.position.copy(A).lerp(Z, 0.5); o.lookAt(Z); return o;
  }
  function pipa(m, titik, r = 2.2) {
    const g = new Group();
    for (let i = 1; i < titik.length; i++) {
      const j = new CurvePath(); j.add(new LineCurve3(V(...titik[i - 1]), V(...titik[i])));
      g.add(new Mesh(new TubeGeometry(j, 1, c(r), 8), m));
      const s = new Mesh(new SphereGeometry(c(r), 8, 6), m); s.position.copy(V(...titik[i])); g.add(s);
    }
    return g;
  }
  function bidang(m, titik) {
    const g = new BufferGeometry(), q = titik.map((t) => V(...t));
    g.setAttribute('position', new Float32BufferAttribute([q[0], q[1], q[2], q[0], q[2], q[3]].flatMap((v) => v.toArray()), 3));
    g.computeVertexNormals(); return new Mesh(g, m);
  }
  const grup = (...o) => { const g = new Group(); g.add(...o); return g; };
  /** anggota: { x, z, y, putar, k, tahap, tunda, lokal } */
  function banyak(geo, m, anggota) {
    const o = new InstancedMesh(geo, m, anggota.length);
    o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
    adegan.add(o); instan.push({ o, anggota });
  }

  function bangun() {
    // alas dan lahan
    taruh(balok(B('alas', 'papan'), -45, -16, -45, 890, 12, 690));
    taruh(balok(B('alas', 'tanah'), 0, -5, 0, 800, 5, 600));
    // rencana letak yang belum dibangun
    const garis = [], kotak = (x, z, w, d) => { const y = 0.6, s = [[x, z], [x + w, z], [x + w, z + d], [x, z + d]]; s.forEach((a, i) => { const b = s[(i + 1) % 4]; garis.push(...V(a[0], y, a[1]).toArray(), ...V(b[0], y, b[1]).toArray()); }); };
    kotak(80, 50, 220, 500); MEJA.forEach(([x, z]) => kotak(x, z, 100, 240)); kotak(400, 150, 60, 120); kotak(590, 270, 60, 60);
    const gg = new BufferGeometry(); gg.setAttribute('position', new Float32BufferAttribute(garis, 3));
    const lm = new LineBasicMaterial(); bahan.set('garis', { m: lm, bagian: 'alas', warna: 'garis', campur: 0 });
    adegan.add(new LineSegments(gg, lm));

    // 40 polybag: 12 prototipe dulu, sisanya menyusul
    const tanam = [];
    BARIS.forEach((x, i) => POLY.forEach((z, j) => {
      const awal = x >= 220 && z >= 275;
      tanam.push({ x, z, y: 0, putar: acak(i * 10 + j) * 6.3, k: 0.92 + 0.16 * acak(i + j * 7), tahap: awal ? 1 : 2, tunda: awal ? 0 : 0.05 + 0.4 * acak(i * 3 + j), terong: z >= 425 });
    }));
    const T = 'tanaman';
    banyak(new CylinderGeometry(c(12), c(10), c(24), 16).translate(0, c(12), 0), B(T, 'pot'), tanam.map((a) => ({ ...a, k: 1 })));
    banyak(rumpun([[c(38), c(30), c(13), 7, 0.28], [c(58), c(28), c(12), 7, 0.34], [c(76), c(22), c(10), 6, 0.5], [c(90), c(14), c(7), 5, 1]]), B(T, 'daun', { vertexColors: true, side: DoubleSide }), tanam.filter((a) => !a.terong));
    banyak(rumpun([[c(36), c(31), c(18), 6, 0.2], [c(56), c(30), c(18), 6, 0.28], [c(76), c(23), c(14), 5, 0.45], [c(90), c(14), c(9), 4, 1]]), B(T, 'daun', { vertexColors: true, side: DoubleSide }), tanam.filter((a) => a.terong));
    banyak(new CylinderGeometry(c(1), c(1.4), c(72), 6).translate(0, c(58), 0), B(T, 'kayu'), tanam);
    const buah = (terong, n, geo, warna, r) => banyak(geo, B(T, warna), tanam.filter((a) => a.terong === terong).flatMap((a, i) => Array.from({ length: n }, (_, q) => {
      const s = q / n * 6.3 + i; return { ...a, lokal: new Vector3(Math.cos(s) * r, c(40 + 34 * acak(q * 5 + i)), Math.sin(s) * r) };
    })));
    buah(false, 7, new ConeGeometry(c(2.2), c(11), 6).rotateX(Math.PI), 'cabai', c(21));
    buah(true, 4, new SphereGeometry(c(5), 10, 8).scale(1, 1.9, 1), 'terong', c(20));
    // jalur tetes
    taruh(pipa(B('tetes', 'pipa'), [[417, 8, 440], [402, 3, 452], [402, 3, 572], [250, 3, 572], [250, 3, 262]]));
    taruh(pipa(B('tetes', 'pipa'), [[250, 3, 262], [250, 3, 60]]), 2, 0.1);
    taruh(pipa(B('tetes', 'pipa'), [[250, 3, 572], [130, 3, 572], [130, 3, 60]]), 2, 0.1);

    // tandon
    const tandon = (x, z, r, h) => grup(tabung(B('tandon', 'tandon'), x, 0, z, r, h), tabung(B('tandon', 'tandon'), x, h, z, r * 0.94, 5, r * 0.55), tabung(B('tandon', 'pipa'), x, h + 5, z, r * 0.34, 5));
    taruh(tandon(440, 430, 34, 80)); taruh(tandon(620, 300, 29, 76), 2, 0.3);
    taruh(grup(tabung(B('saringan', 'pipa'), 420, 0, 530, 11, 60), tabung(B('saringan', 'pipa'), 455, 0, 530, 11, 60)), 2, 0.3);
    taruh(pipa(B('saringan', 'pipa'), [[420, 3, 640], [420, 3, 540]]), 2, 0.35);
    taruh(pipa(B('saringan', 'pipa'), [[466, 3, 530], [478, 3, 530], [478, 3, 592], [562, 3, 592], [562, 3, 325], [594, 3, 312]]), 2, 0.35);

    // panel 12 V, alat uji air, kotak 220 V
    const R = B('rangka', 'rangka'), P = B('panel', 'panel');
    taruh(balok(R, 296, 0, 296, 7, 210, 7), 'p'); taruh(balok(P, 304, 120, 286, 15, 30, 28));
    taruh(grup(balok(R, 392, 0, 371, 7, 210, 7), balok(B('uji', 'panel'), 388, 115, 379, 14, 12, 13)));
    taruh(balok(P, 556, 120, 292, 10, 14, 15), 2, 0.4);
    taruh(grup(balok(R, 400, 0, -3, 5, 175, 5), balok(R, 475, 0, -3, 5, 175, 5)), 'p');
    taruh(grup(balok(R, 397, 95, 0, 90, 80, 2), balok(B('listrik', 'listrik'), 425, 130, 2, 30, 30, 13)));
    taruh(pipa(B('listrik', 'panel'), [[440, 160, 8], [440, 210, 8], [313, 210, 8], [313, 210, 296], [313, 150, 296]], 0.9));

    // atap sementara prototipe
    const K = B('rangka', 'kayu');
    taruh(grup(...[[190, 252], [190, 548], [300, 252], [300, 548]].map(([x, z]) => balok(K, x - 3, 0, z - 3, 6, x === 190 ? 203 : 220, 6))), 'p');
    const plastik = B('rangka', 'plastik', { opacity: 0.34, side: DoubleSide });
    taruh(grup(bidang(plastik, [[160, 200, 250], [360, 230, 250], [360, 230, 550], [160, 200, 550]]), batang(K, [160, 200, 250], [360, 230, 250], 3), batang(K, [160, 200, 550], [360, 230, 550], 3)), 'p', 0, { atap: true, tembus: true });

    // meja hidroponik
    const Hd = 'hidroponik', sawi = [];
    MEJA.forEach(([x, z], n) => {
      const g = new Group();
      [4, 118, 232].forEach((d) => g.add(balok(R, x, 0, z + d, 5, 88, 5), balok(R, x + 95, 0, z + d, 5, 88, 5), balok(R, x, 86, z + d, 100, 5, 5)));
      PIPA_X.forEach((px) => { const p = mesh(new CylinderGeometry(c(4.6), c(4.6), c(240), 14).rotateX(Math.PI / 2), B(Hd, 'meja'), px, 95.5, z + 120); g.add(p); for (let i = 0; i < 12; i++) sawi.push({ x: px, y: 99, z: z + 10 + 20 * i, putar: acak(px + i) * 6, k: 0.85 + 0.3 * acak(px * i + n), tahap: 2, tunda: 0.3 + 0.3 * acak(i + px) }); });
      const u = z < 300 ? z - 7 : z + 247;
      g.add(pipa(B(Hd, 'pipa'), [[649, 10, 300], [677, 10, 300], [677, 10, u], [677, 96, u], [580, 96, u]]));
      taruh(g, 2, 0.15 + n * 0.1);
    });
    // meja semai
    taruh(grup(...[[402, 152], [455, 152], [402, 265], [455, 265]].map(([x, z]) => balok(R, x, 0, z, 3, 76, 3)), balok(B(Hd, 'meja'), 400, 76, 150, 60, 4, 120)), 2, 0.2);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) sawi.push({ x: 411 + j * 19, y: 80, z: 162 + i * 19, putar: i + j, k: 0.62, tahap: 2, tunda: 0.5 });
    banyak(rumpun([[0, c(11), c(8), 6, 0.45], [c(1), c(7), c(6), 5, 1.1]]), B(Hd, 'sawi', { vertexColors: true, side: DoubleSide }), sawi);

    // rangka dan atap kebun penuh
    [0, 300, 570, 800].forEach((x, i) => {
      const t = (z, h) => balok(R, Math.min(x, 793), 0, Math.min(z, 593), 7, h, 7);
      taruh(grup(t(0, 246), t(297, 338), t(600, 216)), 2, i * 0.05);
    });
    taruh(grup(balok(R, 390, 0, 0, 6, 246, 6), balok(R, 490, 0, 0, 6, 246, 6)), 2, 0.1);
    const rusuk = [];
    [-30, 3, 303, 573, 797, 830].forEach((x) => rusuk.push(batang(R, [x, 238, -40], [x, 349, 330], 4), batang(R, [x, 300, 300], [x, 209, 640], 4)));
    [[0, 250], [300, 340], [300, 300], [600, 220]].forEach(([z, y]) => rusuk.push(batang(R, [-30, y, z], [830, y, z], 5)));
    taruh(grup(bidang(plastik, [[-30, 238, -40], [830, 238, -40], [830, 349, 330], [-30, 349, 330]]), bidang(plastik, [[-30, 300, 300], [830, 300, 300], [830, 209, 640], [-30, 209, 640]]), ...rusuk), 2, 0.35, { atap: true, tembus: true });

    // orang 1,65 m sebagai pembanding ukuran
    const O = B('rangka', 'orang');
    const px = 745, pz = 60, bahu = mesh(new CylinderGeometry(c(18), c(13), c(56), 20).scale(1, 1, 0.58), O, px, 106, pz);
    taruh(grup(tabung(O, px - 7, 0, pz, 5, 80, 6.5), tabung(O, px + 7, 0, pz, 5, 80, 6.5), bahu, tabung(O, px - 20, 70, pz, 3.5, 62, 4.5), tabung(O, px + 20, 70, pz, 3.5, 62, 4.5), mesh(new SphereGeometry(c(10.5), 18, 14), O, px, 150, pz)));
  }
  bangun();

  // titik aliran: memperlihatkan arah air atau listrik saat bagiannya dipilih
  const TITIK = 26, aliran = new InstancedMesh(new SphereGeometry(c(5), 12, 10), new MeshLambertMaterial(), TITIK);
  aliran.visible = false; aliran.frustumCulled = false; adegan.add(aliran);
  function alirkan(id) {
    gerak = gerak.filter((x) => x.id !== 'alir'); aliran.visible = false;
    const b = id && BAGIAN[id], jalur = b && ((st.tahap === 2 && b.alur2) || b.alur);
    if (!jalur || tenang) return;
    const ruas = jalur.map((j) => { const q = j.map((t) => V(...t)), l = [0]; for (let i = 1; i < q.length; i++) l.push(l[i - 1] + q[i].distanceTo(q[i - 1])); return { q, l, n: l[l.length - 1] }; });
    const total = ruas.reduce((x, r) => x + r.n, 0), v = new Vector3(), jumlah = ruas.map((r) => Math.max(2, Math.floor(TITIK * r.n / total)));
    const lama = 7000, laju = 1.1;
    mulai('alir', lama, (u) => {
      aliran.visible = u < 1; let k = 0;
      const pudar = Math.min(1, u * 12, (1 - u) * 12);
      ruas.forEach((r, a) => { for (let i = 0; i < jumlah[a] && k < TITIK; i++) {
        const d = (u * lama / 1000 * laju + i / jumlah[a] * r.n) % r.n; let j = 1; while (r.l[j] < d) j++;
        v.copy(r.q[j - 1]).lerp(r.q[j], (d - r.l[j - 1]) / (r.l[j] - r.l[j - 1]));
        aliran.setMatrixAt(k++, m4.makeScale(pudar, pudar, pudar).setPosition(v));
      } });
      for (; k < TITIK; k++) aliran.setMatrixAt(k, m4.makeScale(0, 0, 0));
      aliran.instanceMatrix.needsUpdate = true;
    });
  }

  /* ---------- keadaan ---------- */
  const st = { tahap: opsi.tahap || 1, maju: opsi.tahap === 2 ? 1 : 0, atap: true, pilih: null };
  const m4 = new Matrix4(), pos = new Vector3(), qt = new Quaternion(), sk = new Vector3(), eu = new Euler();
  const pegas = (t) => { t = Math.min(1, Math.max(0, t)); return t === 0 ? 0 : t === 1 ? 1 : 1 + 1.9 * Math.pow(t - 1, 3) + 0.9 * Math.pow(t - 1, 2); };
  const ukuranMuncul = (tahap, tunda) => tahap === 1 ? 1 : tahap === 2 ? pegas((st.maju - tunda) / 0.45) : 1 - Math.min(1, st.maju / 0.3);
  function tata() {
    susun.forEach(({ o, tahap, tunda }) => { const s = ukuranMuncul(tahap, tunda); o.scale.y = Math.max(s, 0.0001); o.visible = s > 0.001 && (st.atap || !atap.includes(o)); });
    instan.forEach(({ o, anggota }) => {
      anggota.forEach((a, i) => {
        const s = Math.max(0.0001, ukuranMuncul(a.tahap, a.tunda) * a.k);
        qt.setFromEuler(eu.set(0, a.putar, 0)); pos.copy(V(a.x, a.y, a.z));
        if (a.lokal) pos.add(new Vector3().copy(a.lokal).multiplyScalar(s).applyQuaternion(qt));
        o.setMatrixAt(i, m4.compose(pos, qt, sk.setScalar(s)));
      });
      o.instanceMatrix.needsUpdate = true;
    });
    renderer.shadowMap.needsUpdate = true;
  }
  const w1 = new Color(), w2 = new Color();
  function warnai() {
    const p = WARNA[tema];
    bahan.forEach((b) => { w1.set(p[b.warna]); if (b.bagian !== 'alas') w1.lerp(w2.set(p.pucat), b.campur * 0.86); b.m.color.copy(w1); });
    aliran.material.color.set(p.titik); aliran.material.emissive.set(p.titik).multiplyScalar(0.35);
    langit.color.set(p.langit); langit.groundColor.set(p.bawah); langit.intensity = p.sekitar; surya.intensity = p.sinar;
  }

  /* ---------- kamera ---------- */
  const kendali = new OrbitControls(kamera, kanvas);
  kendali.enablePan = false; kendali.enableDamping = !tenang; kendali.dampingFactor = 0.09;
  kendali.minPolarAngle = 0.12; kendali.maxPolarAngle = 1.5; kendali.minDistance = 2.2; kendali.maxDistance = 30; kendali.rotateSpeed = 0.75;
  kanvas.style.touchAction = 'pan-y'; // satu jari ke atas/bawah tetap menggulir halaman
  const ARAH = { theta: 0.78, phi: 1.02 };
  function pas(tahap, arah = ARAH) {
    tahap = opsi.bingkai || tahap; // bingkai tetap dipakai saat merender gambar pengganti
    const lahan = [[-45, -10, -45], [845, -10, -45], [-45, -10, 645], [845, -10, 645]];
    const k = lahan.concat(tahap === 2 ? [[-30, 238, -40], [830, 238, -40], [-30, 209, 640], [830, 209, 640], [-30, 349, 330], [830, 349, 330]] : [[160, 205, 250], [160, 205, 550], [360, 235, 250], [440, 215, 5], [745, 165, 60]]);
    const target = V(400, tahap === 2 ? 120 : 60, 300);
    const maju = new Vector3().setFromSpherical(new Spherical(1, arah.phi, arah.theta)).negate();
    const kanan = new Vector3().crossVectors(maju, new Vector3(0, 1, 0)).normalize(), atas = new Vector3().crossVectors(kanan, maju);
    const tv = Math.tan(kamera.fov * Math.PI / 360) * 0.9, th = Math.tan(kamera.fov * Math.PI / 360) * kamera.aspect * 0.88;
    let d = 0;
    for (let kali = 0; kali < 2; kali++) {
    let lo = 1e9, hi = -1e9; d = 0;
    for (let i = 0; i < k.length; i++) {
      const v = V(...k[i]).sub(target), z = v.dot(maju);
      d = Math.max(d, Math.abs(v.dot(kanan)) / th - z, Math.abs(v.dot(atas)) / tv - z);
      lo = Math.min(lo, v.dot(atas)); hi = Math.max(hi, v.dot(atas));
    }
    if (!kali) target.addScaledVector(atas, (lo + hi) / 2 * 0.85);
    }
    return { target, jarak: d, ...arah };
  }
  function letak(p) { kendali.target.copy(p.target); kamera.position.setFromSpherical(new Spherical(p.jarak, p.phi, p.theta)).add(p.target); kamera.lookAt(p.target); }
  function kini() { const s = new Spherical().setFromVector3(kamera.position.clone().sub(kendali.target)); return { target: kendali.target.clone(), jarak: s.radius, phi: s.phi, theta: s.theta }; }

  /* ---------- gambar hanya bila ada yang berubah ---------- */
  let gerak = [], minta = 0, sentuh = false, lepas = false;
  function mulai(id, lama, langkah) {
    gerak = gerak.filter((g) => g.id !== id);
    if (tenang) { langkah(1); minta || (minta = requestAnimationFrame(bingkai)); return; }
    gerak.push({ id, awal: performance.now(), lama, langkah }); gambar();
  }
  function gambar() { if (!minta && !lepas) minta = requestAnimationFrame(bingkai); }
  function bingkai(t) {
    minta = 0;
    gerak = gerak.filter((g) => { const u = Math.min(1, Math.max(0, (t - g.awal) / g.lama)); g.langkah(u); return u < 1; });
    const goyang = kendali.update();
    renderer.render(adegan, kamera);
    if (opsi.padaTitik) opsi.padaTitik(titik());
    if (gerak.length || goyang) gambar();
  }
  const halus = (u) => 1 - Math.pow(1 - u, 3);
  function terbang(ke, lama = 900) {
    const a = kini(); let dt = ke.theta - a.theta; dt -= Math.round(dt / (2 * Math.PI)) * 2 * Math.PI;
    mulai('kamera', lama, (u) => { const e = halus(u); letak({ target: a.target.clone().lerp(ke.target, e), jarak: a.jarak + (ke.jarak - a.jarak) * e, phi: a.phi + (ke.phi - a.phi) * e, theta: a.theta + dt * e }); });
  }
  function titik() {
    const r = {}, l = kanvas.clientWidth, t = kanvas.clientHeight;
    Object.entries(BAGIAN).forEach(([id, b]) => { const v = V(...b.titik).project(kamera); r[id] = { x: (v.x + 1) / 2 * l, y: (1 - v.y) / 2 * t, ada: v.z < 1 && (!b.tahap || st.maju > 0.6) }; });
    return r;
  }

  /** bagian apa yang ada di titik layar ini? Memakai kotak sentuh supaya benda kecil tetap mudah dikenai. */
  const sinar = new Raycaster(), kotakUji = new Box3(), kena = new Vector3();
  function bagianDi(x, y) {
    sinar.setFromCamera(new Vector2(x / kanvas.clientWidth * 2 - 1, 1 - y / kanvas.clientHeight * 2), kamera);
    let hasil = null, dekat = Infinity;
    Object.entries(BAGIAN).forEach(([id, b]) => {
      if (b.tahap && st.maju < 0.6) return;
      ((st.maju > 0.6 && b.kena2) || b.kena).forEach((k) => {
        kotakUji.setFromPoints([V(k[0], k[1], k[2]), V(k[3], k[4], k[5])]).expandByScalar(0.03);
        if (sinar.ray.intersectBox(kotakUji, kena)) { const d = kena.distanceTo(kamera.position); if (d < dekat) { dekat = d; hasil = id; } }
      });
    });
    return hasil;
  }

  function ukur() {
    const l = wadah.clientWidth, t = wadah.clientHeight; if (!l || !t) return;
    kamera.aspect = l / t; kamera.updateProjectionMatrix(); renderer.setSize(l, t);
    if (!sentuh && !st.pilih && !gerak.some((g) => g.id === 'kamera')) letak(pas(st.tahap));
    renderer.shadowMap.needsUpdate = true; renderer.render(adegan, kamera); gambar();
  }
  const pengamat = new ResizeObserver(ukur); pengamat.observe(wadah);
  kendali.addEventListener('start', () => { sentuh = true; gerak = gerak.filter((g) => g.id !== 'kamera'); });
  kendali.addEventListener('change', gambar);
  kanvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (opsi.padaGagal) opsi.padaGagal(); });

  const api = {
    tahap(n) {
      if (n === st.tahap) return; st.tahap = n; sentuh = false;
      if (st.pilih && !(BAGIAN[st.pilih].tahap > n)) api.pilih(null, true);
      const a = st.maju, b = n === 2 ? 1 : 0;
      mulai('tahap', n === 2 ? 1700 : 800, (u) => { st.maju = a + (b - a) * u; tata(); });
      if (!st.pilih) terbang(pas(n), 1300);
    },
    atap(ada) { st.atap = ada; tata(); gambar(); },
    pilih(id, diam) {
      if (id && BAGIAN[id].tahap === 2 && st.tahap !== 2) { st.pilih = id; api.tahap(2); }
      st.pilih = id;
      const awal = new Map(); bahan.forEach((b, k) => awal.set(k, b.campur));
      mulai('warna', 420, (u) => { bahan.forEach((b, k) => { const t = id && b.bagian !== id ? 1 : 0; b.campur = awal.get(k) + (t - awal.get(k)) * u; }); warnai(); });
      alirkan(id);
      if (diam) return;
      if (id) { const b = BAGIAN[id], s = kini(); const jarak = b.jarak * Math.max(1, 1.25 / kamera.aspect), theta = Math.abs(s.theta) < 1.6 ? s.theta : ARAH.theta, target = V(...b.pusat);
        // sisakan ruang untuk tooltip: di bawah (ponsel) atau di kanan (layar lebar); nilainya bagian dari setengah layar
        const ruang = opsi.ruang ? opsi.ruang() : { bawah: 0, kanan: 0 }, t = jarak * Math.tan(kamera.fov * Math.PI / 360);
        target.y -= ruang.bawah * t / Math.sin(1.08);
        target.add(new Vector3(Math.cos(theta), 0, -Math.sin(theta)).multiplyScalar(ruang.kanan * t * kamera.aspect));
        terbang({ target, jarak, phi: 1.08, theta }); }
      else { sentuh = false; terbang(pas(st.tahap)); }
    },
    zoom(f) { const s = kini(); sentuh = true; terbang({ ...s, jarak: Math.min(24, Math.max(2.4, s.jarak * f)) }, 320); },
    putar(dt, dp) { const s = kini(); sentuh = true; terbang({ ...s, theta: s.theta + dt, phi: Math.min(1.5, Math.max(0.15, s.phi + dp)) }, 260); },
    ulang() { sentuh = false; if (st.pilih) api.pilih(null); else terbang(pas(st.tahap)); },
    tema(gelap) { tema = gelap ? 'gelap' : 'terang'; warnai(); gambar(); },
    bagianDi, ukur, info: () => ({ ...renderer.info.render, tahap: st.tahap, maju: st.maju, pilih: st.pilih, mengalir: aliran.visible, kamera: kini(), menggambar: !!minta }),
    buang() { lepas = true; cancelAnimationFrame(minta); pengamat.disconnect(); kendali.dispose(); renderer.dispose(); kanvas.remove(); }
  };
  warnai(); tata(); ukur();
  if (opsi.padaSiap) opsi.padaSiap();
  return api;
}
window.Maket = { buat };
