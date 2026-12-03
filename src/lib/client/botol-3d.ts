"use client";
// Botol parfum 3D realistis dengan Three.js: kaca bening yang membiaskan cahaya, cairan berlapis
// sesuai warna aroma, pipa semprot, tutup logam/kaca, dan label nama.
// Pemakaian:  const b = buatBotol3D(elemen);  b.update({ bentuk, ukuran, warna, tutup, nama, lapisan });
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { LapisanCairan, StateBotol } from "@/lib/shared/types";

const SKALA_UKURAN: Record<number, number> = { 10: 0.62, 30: 0.8, 50: 0.9, 100: 1 };

// ---------- Bentuk badan botol ----------
function persegiBulat(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
const putar = (titik: [number, number][], segmen = 64) => new THREE.LatheGeometry(titik.map(([x, y]) => new THREE.Vector2(x, y)), segmen);
const ekstrusi = (w: number, h: number, r: number, tebal: number, bevel: number) =>
  new THREE.ExtrudeGeometry(persegiBulat(w, h, r), { depth: tebal, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 12 });

function tutupKubah() {
  const pts: [number, number][] = [[0, 0], [0.5, 0], [0.5, 0.16]];
  for (let i = 0; i <= 12; i++) {
    const a = ((i / 12) * Math.PI) / 2;
    pts.push([0.5 * Math.cos(a), 0.16 + 0.42 * Math.sin(a)]);
  }
  return putar(pts);
}

interface DefBentuk {
  body: () => THREE.BufferGeometry;
  cap: () => THREE.BufferGeometry;
  /** Cincin emas di bawah tutup. */
  collar?: boolean;
  /** Posisi label, pecahan tinggi badan. */
  labelY: number;
}
const BENTUK: Record<string, DefBentuk> = {
  "kotak-lebar": { body: () => ekstrusi(1.5, 0.95, 0.1, 0.66, 0.06), cap: () => new THREE.BoxGeometry(0.82, 0.58, 0.58), collar: true, labelY: 0.5 },
  "oval-kristal": {
    body: () => new THREE.SphereGeometry(0.72, 64, 48).scale(1, 1.18, 0.5),
    cap: () => putar([[0, 0], [0.22, 0], [0.34, 0.3], [0.24, 0.62], [0, 0.62]], 8), labelY: 0.42,
  },
  "persegi-tinggi": {
    body: () => ekstrusi(0.78, 1.95, 0.06, 0.5, 0.05),
    cap: () => putar([[0, 0], [0.2, 0], [0.2, 0.32], [0.28, 0.42], [0.28, 0.52], [0, 0.52]]), labelY: 0.4,
  },
  "ramping-kotak": { body: () => ekstrusi(0.62, 1.7, 0.05, 0.42, 0.04), cap: () => new THREE.BoxGeometry(0.5, 0.42, 0.42), labelY: 0.4 },
  "bulat-pipih": { body: () => new THREE.CylinderGeometry(0.78, 0.78, 0.42, 72).rotateX(Math.PI / 2), cap: () => new THREE.BoxGeometry(0.32, 0.3, 0.3), labelY: 0.5 },
  "silinder-klasik": {
    body: () => putar([[0, 0], [0.4, 0], [0.42, 0.04], [0.42, 1.32], [0.36, 1.42], [0, 1.44]]),
    cap: () => new THREE.CylinderGeometry(0.25, 0.25, 0.78, 48), labelY: 0.45,
  },
  "silinder-pendek": { body: () => putar([[0, 0], [0.58, 0], [0.62, 0.05], [0.62, 0.72], [0.56, 0.8], [0, 0.8]]), cap: tutupKubah, labelY: 0.48 },
  "silinder-bola": {
    body: () => putar([[0, 0], [0.36, 0], [0.38, 0.04], [0.38, 1.52], [0.32, 1.6], [0, 1.6]]),
    cap: () => new THREE.SphereGeometry(0.38, 48, 32), labelY: 0.45,
  },
  "bahu-kerucut": {
    body: () => putar([[0, 0], [0.6, 0], [0.64, 0.05], [0.64, 0.6], [0.6, 0.66], [0.26, 1.02], [0.18, 1.06], [0, 1.06]]),
    cap: () => new THREE.CylinderGeometry(0.27, 0.27, 0.62, 48), collar: true, labelY: 0.3,
  },
};

/** Letakkan geometri: alas di y=0, tengah di x=0 dan z=0. */
function diLantai(geo: THREE.BufferGeometry) {
  geo.computeBoundingBox();
  const b = geo.boundingBox!;
  geo.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
  geo.computeBoundingBox();
  geo.computeVertexNormals();
  return geo;
}

function teksturLabel(teks: string) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#fffaf3";
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = "#b8925a";
  g.lineWidth = 6;
  g.strokeRect(14, 14, 484, 228);
  g.fillStyle = "#3a2c24";
  g.textAlign = "center";
  g.textBaseline = "middle";
  let size = 92;
  do {
    g.font = `italic 600 ${size}px "Playfair Display", Georgia, serif`;
    size -= 4;
  } while (g.measureText(teks).width > 440 && size > 24);
  g.fillText(teks, 256, 120);
  g.font = '500 26px "Poppins", sans-serif';
  g.fillStyle = "#8a6aa8";
  g.fillText("SCENTARA", 256, 205);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function teksturGradasi(atas: string, bawah: string) {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 256;
  const g = c.getContext("2d")!;
  const grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, atas);
  grd.addColorStop(1, bawah);
  g.fillStyle = grd;
  g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function teksturBayangan() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(40,30,30,.38)");
  grd.addColorStop(0.5, "rgba(40,30,30,.12)");
  grd.addColorStop(1, "rgba(40,30,30,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// Tutup: warna pilihan menentukan jenis bahan (logam, plastik mengilap, atau kaca bening)
interface BahanTutup { metalness: number; roughness: number; color: string; clearcoat?: number; transmission?: number; thickness?: number }
const JENIS_TUTUP: Record<string, BahanTutup> = {
  "#b8925a": { metalness: 1, roughness: 0.18, color: "#d9b26a" }, // emas
  "#c0c0c0": { metalness: 1, roughness: 0.12, color: "#e4e6ea" }, // perak
  "#9c5b3b": { metalness: 1, roughness: 0.22, color: "#c27a52" }, // tembaga
  "#2b2420": { metalness: 0, roughness: 0.12, clearcoat: 1, color: "#141212" }, // hitam mengilap
  "#f5f1ea": { metalness: 0, roughness: 0.35, clearcoat: 0.6, color: "#f3eee6" }, // gading
  "#dfe7ec": { metalness: 0, roughness: 0.02, transmission: 1, thickness: 0.8, color: "#ffffff" }, // kaca bening
};

interface LapisTampil { key: string; color: string; h: number; target: number; mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial> | null }

export interface Botol3D {
  update(state: StateBotol): void;
  resetView(): void;
  /** Render diam menjadi gambar PNG (untuk kartu katalog, pilihan bentuk, keranjang). */
  capture(state: StateBotol, w: number, h: number): string;
  dispose(): void;
}

export function buatBotol3D(wadah: HTMLElement, { interaktif = true, latar = "#f4eefb" } = {}): Botol3D {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: !interaktif });
  renderer.setPixelRatio(interaktif ? Math.min(window.devicePixelRatio, 2) : 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  wadah.replaceChildren(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.02).texture;

  // Latar studio: kubah bergradasi (ikut terlihat lewat kaca sehingga pembiasan terasa nyata)
  const bg = new THREE.Color(latar);
  const atas = bg.clone().lerp(new THREE.Color("#ffffff"), 0.55);
  const kubah = new THREE.Mesh(
    new THREE.SphereGeometry(30, 32, 16),
    new THREE.MeshBasicMaterial({ map: teksturGradasi("#" + atas.getHexString(), "#" + bg.getHexString()), side: THREE.BackSide, toneMapped: false }),
  );
  kubah.position.y = 1;
  scene.add(kubah);
  scene.background = bg;
  renderer.setClearColor(bg, 1);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  camera.position.set(2.2, 1.8, 5.4);

  // Pencahayaan softbox: cahaya utama dengan bayangan, cahaya pinggir untuk kilau tepi kaca
  const utama = new THREE.DirectionalLight(0xffffff, 1.6);
  utama.position.set(2.5, 6, 3.5);
  utama.castShadow = true;
  utama.shadow.mapSize.set(1024, 1024);
  utama.shadow.radius = 6;
  Object.assign(utama.shadow.camera, { left: -2, right: 2, top: 3, bottom: -1 });
  utama.shadow.bias = -0.0005;
  const pinggir = new THREE.DirectionalLight(0xffffff, 1.1);
  pinggir.position.set(-4, 3, -3);
  scene.add(utama, pinggir, new THREE.AmbientLight(0xffffff, 0.25));

  // Lantai: bayangan kontak lembut + bayangan dari cahaya utama
  const lantai = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: teksturBayangan(), transparent: true, depthWrite: false }));
  lantai.rotation.x = -Math.PI / 2;
  lantai.position.y = 0.002;
  const lantaiBayangan = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.ShadowMaterial({ opacity: 0.12 }));
  lantaiBayangan.rotation.x = -Math.PI / 2;
  lantaiBayangan.receiveShadow = true;
  scene.add(lantai, lantaiBayangan);

  let kontrol: OrbitControls | null = null;
  if (interaktif) {
    const k = new OrbitControls(camera, renderer.domElement);
    k.enableDamping = true;
    k.enablePan = false;
    k.minDistance = 3;
    k.maxDistance = 9;
    k.maxPolarAngle = Math.PI * 0.55;
    k.target.set(0, 1.05, 0);
    k.autoRotate = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    k.autoRotateSpeed = 1.4;
    renderer.domElement.addEventListener("pointerdown", () => (k.autoRotate = false));
    kontrol = k;
  }

  // ----- Material -----
  const kaca = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: 0.03, transmission: 1, thickness: 0.9, ior: 1.52,
    attenuationColor: new THREE.Color("#ffffff"), attenuationDistance: 0.9, specularIntensity: 1,
    clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.3,
  });
  // Cairan dibuat tidak tembus cahaya: objek transmission di balik kaca transmission tidak ikut tergambar
  const bahanCairan = (warna: string) =>
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(warna).lerp(new THREE.Color(0xffffff), 0.12), sheen: 0.4, roughness: 0.08, metalness: 0,
      clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.9, emissive: new THREE.Color(warna).multiplyScalar(0.18), side: THREE.DoubleSide,
      clippingPlanes: [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)],
    });
  const bahanTutup = new THREE.MeshPhysicalMaterial({ color: 0xd9b26a, metalness: 1, roughness: 0.18, envMapIntensity: 1.5 });
  const bahanCincin = new THREE.MeshPhysicalMaterial({ color: 0xd9b26a, metalness: 1, roughness: 0.2, envMapIntensity: 1.5 });
  const bahanLeher = new THREE.MeshPhysicalMaterial({ color: 0xdfe2e6, metalness: 1, roughness: 0.15, envMapIntensity: 1.4 });
  const bahanPipa = new THREE.MeshPhysicalMaterial({ color: 0xb9c2ca, roughness: 0.2, metalness: 0, clearcoat: 0.5 });
  const bahanLabel = new THREE.MeshStandardMaterial({ roughness: 0.55, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 });

  const akar = new THREE.Group();
  scene.add(akar);
  let sekarang: StateBotol = {};
  let botol: THREE.Group | null = null;

  // ----- Lapisan cairan dengan animasi isi -----
  let geoCairan: THREE.BufferGeometry | null = null;
  let dasarCairan = 0, puncakCairan = 1, tinggiBadan = 1;
  let grupLapisan: THREE.Group | null = null;
  let aliran: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshPhysicalMaterial> | null = null;
  let tampil: LapisTampil[] = [];
  let warnaPolos = "#e8a15c";
  let isiTarget = 1, isiTampil = 1;

  /** Cari permukaan depan badan botol pada ketinggian label. */
  function depanZ(geo: THREE.BufferGeometry, y: number, cadangan: number) {
    const pos = geo.attributes.position;
    let z = -Infinity;
    for (let i = 0; i < pos.count; i++) if (Math.abs(pos.getY(i) - y) < 0.08 && Math.abs(pos.getX(i)) < 0.15) z = Math.max(z, pos.getZ(i));
    return Number.isFinite(z) ? z : cadangan;
  }

  function bangun(state: StateBotol) {
    if (botol) {
      botol.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
      akar.remove(botol);
    }
    const def = BENTUK[state.bentuk ?? ""] ?? BENTUK["kotak-lebar"];
    botol = new THREE.Group();

    const geoBadan = diLantai(def.body());
    const bb = geoBadan.boundingBox!;
    const H = bb.max.y, W = bb.max.x - bb.min.x, D = bb.max.z;
    const badan = new THREE.Mesh(geoBadan, kaca);
    badan.renderOrder = 2;

    // Cairan di dalam kaca tebal: dinding dan alas kaca dibuat tebal seperti botol asli
    geoCairan = geoBadan.clone();
    geoCairan.translate(0, -H / 2, 0).scale(0.84, 0.88, 0.74).translate(0, H / 2, 0);
    dasarCairan = H * 0.14;
    puncakCairan = H * 0.14 + H * 0.8 * 0.9;
    tinggiBadan = H;
    grupLapisan = new THREE.Group();
    aliran = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 1, 16), new THREE.MeshPhysicalMaterial({ roughness: 0.1, clearcoat: 1 }));
    aliran.visible = false;
    grupLapisan.add(aliran);
    tampil.forEach((l) => {
      l.mesh?.material.dispose();
      l.mesh = null;
    });

    // Leher logam dan pipa semprot tipis sampai dekat dasar
    const tinggiLeher = 0.22;
    const leher = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.155, tinggiLeher, 48), bahanLeher);
    leher.position.y = H + tinggiLeher / 2 - 0.02;
    leher.castShadow = true;
    const kurva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, H + 0.05, 0), new THREE.Vector3(0.02, H * 0.6, 0.01), new THREE.Vector3(0.06, dasarCairan + 0.04, 0.02),
    ]);
    const pipa = new THREE.Mesh(new THREE.TubeGeometry(kurva, 24, 0.022, 10), bahanPipa);

    const geoTutup = diLantai(def.cap());
    const tutup = new THREE.Mesh(geoTutup, bahanTutup);
    tutup.position.y = H + tinggiLeher - 0.04;
    tutup.castShadow = true;
    if (def.collar) {
      const cb = geoTutup.boundingBox!, r = Math.min(cb.max.x, cb.max.z) * 0.62;
      const cincin = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.1, 48), bahanCincin);
      cincin.position.y = tutup.position.y;
      cincin.castShadow = true;
      tutup.position.y += 0.08;
      botol.add(cincin);
    }
    botol.add(grupLapisan, pipa, badan, leher, tutup);

    // Label di depan badan botol
    const nama = state.nama?.trim();
    if (nama) {
      const lw = Math.min(W * 0.62, 0.78), lh = lw / 2;
      const ly = H * def.labelY;
      bahanLabel.map?.dispose();
      bahanLabel.map = teksturLabel(nama.slice(0, 18));
      bahanLabel.needsUpdate = true;
      const label = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), bahanLabel);
      label.position.set(0, ly, depanZ(geoBadan, ly, D) + 0.012);
      botol.add(label);
    }
    akar.add(botol);
  }

  function aturLapisan(list: LapisanCairan[], isi = 1) {
    isiTarget = Math.max(0, Math.min(1, isi));
    const target = list.length ? list : isiTarget > 0 ? [{ key: "_isi", color: warnaPolos, porsi: 1 }] : [];
    const total = target.reduce((t, l) => t + l.porsi, 0) || 1;
    const baru: LapisTampil[] = target.map((l) => {
      const lama = tampil.find((d) => d.key === l.key);
      const item = lama ?? { key: l.key, color: l.color, h: 0, target: 0, mesh: null };
      item.color = l.color;
      item.target = l.porsi / total;
      return item;
    });
    // Lapisan yang dihapus tetap di tempatnya sambil menyusut
    tampil.forEach((d, i) => {
      if (!baru.includes(d)) {
        d.target = 0;
        baru.splice(Math.min(i, baru.length), 0, d);
      }
    });
    tampil = baru;
  }

  function animasikanLapisan(instan = false) {
    if (!grupLapisan || !geoCairan) return;
    const k = akar.scale.y;
    const f = instan ? 1 : 0.05;
    let y = dasarCairan;
    isiTampil += (isiTarget - isiTampil) * f;
    const rentang = (puncakCairan - dasarCairan) * isiTampil;
    for (const d of tampil) {
      d.h += (d.target - d.h) * f;
      if (!d.mesh) {
        d.mesh = new THREE.Mesh(geoCairan, bahanCairan(d.color));
        d.mesh.renderOrder = 1;
        d.mesh.castShadow = true;
        grupLapisan.add(d.mesh);
      }
      const m = d.mesh.material;
      m.color.lerp(new THREE.Color(d.color), instan ? 1 : 0.15);
      m.emissive.copy(m.color).multiplyScalar(0.12);
      const puncak = y + d.h * rentang;
      const [bawah, atas] = m.clippingPlanes!;
      bawah.constant = -y * k; // tampilkan bagian di atas y
      atas.constant = puncak * k + (d === tampil[tampil.length - 1] ? 0 : 0.002); // dan di bawah puncak
      d.mesh.visible = d.h > 0.002;
      y = puncak;
    }
    // Aliran tuang dari leher botol saat ada aroma yang sedang bertambah
    const tumbuh = instan ? null : tampil.filter((d) => d.target - d.h > 0.012).sort((a, b) => b.target - b.h - (a.target - a.h))[0];
    if (tumbuh && aliran) {
      aliran.visible = true;
      aliran.material.color.set(tumbuh.color);
      aliran.scale.y = Math.max(0.01, tinggiBadan - y);
      aliran.position.y = (tinggiBadan + y) / 2;
    } else if (aliran) aliran.visible = false;
    // Buang lapisan yang sudah habis menyusut
    tampil = tampil.filter((d) => {
      if (d.target === 0 && d.h < 0.003) {
        d.mesh?.material.dispose();
        if (d.mesh) grupLapisan!.remove(d.mesh);
        return false;
      }
      return true;
    });
  }

  function aturTutup(hex = "#b8925a") {
    const j = JENIS_TUTUP[hex.toLowerCase()] ?? { metalness: 0.9, roughness: 0.2, color: hex };
    const transmission = j.transmission ?? 0;
    if (bahanTutup.transmission > 0 !== transmission > 0) bahanTutup.needsUpdate = true;
    Object.assign(bahanTutup, { metalness: j.metalness, roughness: j.roughness, clearcoat: j.clearcoat ?? 0, transmission, thickness: j.thickness ?? 0 });
    bahanTutup.color.set(j.color);
    // Cincin emas tetap emas; untuk tutup perak/kaca/hitam cincin ikut perak
    bahanCincin.color.set(["#c0c0c0", "#dfe7ec", "#2b2420"].includes(hex.toLowerCase()) ? "#e4e6ea" : "#d9b26a");
  }

  function update(state: StateBotol) {
    const s = { bentuk: "kotak-lebar", ukuran: 50, warna: "#e8a15c", tutup: "#b8925a", nama: "", lapisan: [] as LapisanCairan[], ...state };
    if (s.bentuk !== sekarang.bentuk || s.nama !== sekarang.nama) bangun(s);
    warnaPolos = s.warna;
    aturLapisan(s.lapisan, s.isi ?? 0.8); // sisakan ruang kaca bening di atas cairan, seperti botol asli
    // Kaca hampir bening dengan sedikit warna; sedikit kebiruan agar tepinya tampak seperti kaca asli
    kaca.attenuationColor.copy(new THREE.Color(s.warna).lerp(new THREE.Color(0xd4e0e4), s.lapisan.length ? 0.45 : 0.75));
    aturTutup(s.tutup);
    const k = SKALA_UKURAN[s.ukuran] ?? 0.9;
    akar.scale.setScalar(k);
    lantai.scale.setScalar(k);
    sekarang = s;
  }

  function ubahUkuran(w = wadah.clientWidth, h = wadah.clientHeight || 340) {
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = h + "px";
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  /** Bingkai kamera agar seluruh botol terlihat (untuk gambar katalog). */
  function bingkai() {
    const box = new THREE.Box3().setFromObject(akar);
    const c = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
    const pas = Math.max(size.y, size.x / camera.aspect) / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const jarak = pas * 1.28 + size.z;
    camera.position.set(c.x + jarak * 0.28, c.y + size.y * 0.18, c.z + jarak);
    camera.lookAt(c.x, c.y - size.y * 0.02, c.z);
  }

  let pengamat: ResizeObserver | null = null;
  if (interaktif) {
    pengamat = new ResizeObserver(() => ubahUkuran());
    pengamat.observe(wadah);
    ubahUkuran();
    renderer.setAnimationLoop(() => {
      kontrol?.update();
      animasikanLapisan();
      renderer.render(scene, camera);
    });
  }

  return {
    update,
    resetView() {
      if (!kontrol) return;
      camera.position.set(2.2, 1.8, 5.4);
      kontrol.target.set(0, 1.05, 0);
      kontrol.autoRotate = true;
    },
    capture(state, w, h) {
      ubahUkuran(w, h);
      update({ ...state, ukuran: 100 });
      animasikanLapisan(true);
      bingkai();
      renderer.render(scene, camera);
      return renderer.domElement.toDataURL("image/png");
    },
    dispose() {
      renderer.setAnimationLoop(null);
      pengamat?.disconnect();
      kontrol?.dispose();
      renderer.dispose();
      pmrem.dispose();
    },
  };
}

// ---------- Gambar statis realistis: dibuat satu per satu lalu disimpan di memori ----------
const studio = new Map<string, Botol3D>(); // satu renderer per warna latar
const cache = new Map<string, string>();
let antrean: Promise<unknown> = Promise.resolve();

export function fotoBotol(state: StateBotol, { w = 360, h = 480, latar = "#f4eefb" } = {}): Promise<string> {
  const kunci = JSON.stringify([state, w, h, latar]);
  const ada = cache.get(kunci);
  if (ada) return Promise.resolve(ada);
  const kerja = antrean.then(async () => {
    const sudah = cache.get(kunci);
    if (sudah) return sudah;
    if (!studio.has(latar)) {
      const el = document.createElement("div");
      el.style.cssText = "position:fixed;left:-10000px;top:0;width:10px;height:10px;pointer-events:none";
      document.body.append(el);
      studio.set(latar, buatBotol3D(el, { interaktif: false, latar }));
    }
    await new Promise((r) => setTimeout(r, 0)); // beri jeda agar halaman tetap responsif
    const url = studio.get(latar)!.capture(state, w, h);
    cache.set(kunci, url);
    return url;
  });
  antrean = kerja.catch(() => {});
  return kerja;
}
