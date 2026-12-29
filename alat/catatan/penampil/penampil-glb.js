/* Penampil untuk berkas .glb yang diunggah. Antarmukanya sama dengan maket: Maket.buat(wadah, opsi). */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Box3, Vector3, Spherical, PMREMGenerator, DirectionalLight, AnimationMixer, Timer,
  Mesh, PlaneGeometry, ShadowMaterial, ACESFilmicToneMapping
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const ARAH = { theta: 0.78, phi: 1.12 };

function buat(wadah, opsi) {
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  const kanvas = renderer.domElement;
  kanvas.setAttribute('aria-hidden', 'true');
  wadah.appendChild(kanvas);

  const adegan = new Scene(), kamera = new PerspectiveCamera(30, 1, 0.01, 100);
  const pmrem = new PMREMGenerator(renderer), ruang = new RoomEnvironment();
  adegan.environment = pmrem.fromScene(ruang, 0.04).texture;
  const surya = new DirectionalLight('#fff', 1.6);
  surya.castShadow = true; surya.shadow.mapSize.set(2048, 2048); surya.shadow.radius = 4;
  adegan.add(surya, surya.target);

  const kendali = new OrbitControls(kamera, kanvas);
  kendali.enablePan = false; kendali.enableDamping = !tenang; kendali.dampingFactor = 0.09; kendali.rotateSpeed = 0.75;
  kendali.minPolarAngle = 0.1; kendali.maxPolarAngle = 1.62;
  kanvas.style.touchAction = 'pan-y'; // satu jari ke atas/bawah tetap menggulir halaman

  let model = null, pusat = new Vector3(), jari = 1, animasi = null, minta = 0, gerak = null, sentuh = false, lepas = false;
  const jam = new Timer();

  function jarakPas() {
    const v = kamera.fov * Math.PI / 360;
    return jari / Math.sin(Math.min(v, Math.atan(Math.tan(v) * kamera.aspect))) * 1.04;
  }
  function letak(p) { kendali.target.copy(pusat); kamera.position.setFromSpherical(new Spherical(p.jarak, p.phi, p.theta)).add(pusat); kamera.lookAt(pusat); }
  function kini() { const s = new Spherical().setFromVector3(kamera.position.clone().sub(kendali.target)); return { jarak: s.radius, phi: s.phi, theta: s.theta }; }
  function gambar() { if (!minta && !lepas) minta = requestAnimationFrame(bingkai); }
  function bingkai(t) {
    minta = 0;
    if (gerak) {
      const u = Math.min(1, Math.max(0, (t - gerak.awal) / gerak.lama)), e = 1 - Math.pow(1 - u, 3), a = gerak.dari, b = gerak.ke;
      letak({ jarak: a.jarak + (b.jarak - a.jarak) * e, phi: a.phi + (b.phi - a.phi) * e, theta: a.theta + (b.theta - a.theta) * e });
      if (u === 1) gerak = null;
    }
    jam.update(t);
    if (animasi) { animasi.update(Math.min(0.1, jam.getDelta())); renderer.shadowMap.needsUpdate = true; }
    const goyang = kendali.update();
    renderer.render(adegan, kamera);
    if (gerak || goyang || (animasi && terlihat)) gambar();
  }
  function terbang(ke, lama) {
    if (!model) return;
    const dari = kini(); let dt = ke.theta - dari.theta; dt -= Math.round(dt / (2 * Math.PI)) * 2 * Math.PI;
    gerak = { dari, ke: { ...ke, theta: dari.theta + dt }, awal: performance.now(), lama: tenang ? 1 : lama }; gambar();
  }
  function ukur() {
    const l = wadah.clientWidth, t = wadah.clientHeight; if (!l || !t) return;
    kamera.aspect = l / t; kamera.updateProjectionMatrix(); renderer.setSize(l, t);
    if (model) { if (!sentuh && !gerak) letak({ jarak: jarakPas(), ...ARAH }); renderer.render(adegan, kamera); gambar(); }
  }

  // Animasi di dalam berkas berhenti saat panggung tidak terlihat.
  let terlihat = true;
  const jaga = new IntersectionObserver((m) => { terlihat = m[0].isIntersecting; if (terlihat) gambar(); });
  jaga.observe(wadah);
  const pengamat = new ResizeObserver(ukur);

  function pasang(gltf) {
    model = gltf.scene;
    const kotak = new Box3().setFromObject(model), ukuran = kotak.getSize(new Vector3());
    jari = ukuran.length() / 2;
    if (!Number.isFinite(jari) || jari <= 0) throw new Error('Model kosong');
    kotak.getCenter(pusat);
    kamera.near = jari / 100; kamera.far = jari * 60;
    kendali.minDistance = jari * 0.35; kendali.maxDistance = jari * 14;
    model.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } if (o.isLight || o.isCamera) o.visible = false; });
    surya.position.copy(pusat).add(new Vector3(1.1, 1.9, 0.8).multiplyScalar(jari)); surya.target.position.copy(pusat);
    Object.assign(surya.shadow.camera, { left: -jari * 1.5, right: jari * 1.5, top: jari * 1.5, bottom: -jari * 1.5, near: jari * 0.1, far: jari * 6 });
    surya.shadow.normalBias = jari * 0.004; surya.shadow.camera.updateProjectionMatrix();
    const lantai = new Mesh(new PlaneGeometry(jari * 8, jari * 8), new ShadowMaterial({ opacity: 0.16 }));
    lantai.rotation.x = -Math.PI / 2; lantai.position.set(pusat.x, kotak.min.y - jari * 0.002, pusat.z); lantai.receiveShadow = true;
    adegan.add(model, lantai);
    if (gltf.animations.length && !tenang) { animasi = new AnimationMixer(model); gltf.animations.forEach((a) => animasi.clipAction(a).play()); }
    renderer.shadowMap.needsUpdate = true;
    pengamat.observe(wadah); ukur();
    if (opsi.padaSiap) opsi.padaSiap();
  }

  const batal = new AbortController();
  (async () => {
    const r = await fetch(opsi.berkas, { signal: batal.signal, credentials: 'same-origin' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const total = +r.headers.get('Content-Length') || 0, potong = [], baca = r.body.getReader(); let n = 0;
    for (;;) {
      const { done, value } = await baca.read(); if (done) break;
      potong.push(value); n += value.length;
      if (total && opsi.padaMaju) opsi.padaMaju(Math.min(1, n / total));
    }
    const isi = await new Blob(potong).arrayBuffer(); if (lepas) return;
    const gltf = await new GLTFLoader().parseAsync(isi, ''); if (lepas) return;
    pasang(gltf);
  })().catch((e) => { if (!lepas) { console.error('Model 3D:', e); if (opsi.padaGagal) opsi.padaGagal(); } });

  kendali.addEventListener('start', () => { sentuh = true; gerak = null; });
  kendali.addEventListener('change', gambar);
  kanvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (!lepas && opsi.padaGagal) opsi.padaGagal(); });

  return {
    zoom(f) { const s = kini(); sentuh = true; terbang({ ...s, jarak: Math.min(kendali.maxDistance, Math.max(kendali.minDistance, s.jarak * f)) }, 320); },
    putar(dt, dp) { const s = kini(); sentuh = true; terbang({ ...s, theta: s.theta + dt, phi: Math.min(1.6, Math.max(0.12, s.phi + dp)) }, 260); },
    ulang() { sentuh = false; terbang({ jarak: jarakPas(), ...ARAH }, 900); },
    tema() { gambar(); },
    info: () => ({ ...renderer.info.render, kamera: kini(), menggambar: !!minta }),
    buang() {
      lepas = true; batal.abort(); cancelAnimationFrame(minta); pengamat.disconnect(); jaga.disconnect(); kendali.dispose();
      adegan.traverse((o) => { if (o.geometry) o.geometry.dispose(); [].concat(o.material || []).forEach((m) => { Object.values(m).forEach((x) => x && x.isTexture && x.dispose()); m.dispose(); }); });
      ruang.dispose(); pmrem.dispose(); renderer.dispose(); kanvas.remove();
    }
  };
}
window.Maket = { buat };
