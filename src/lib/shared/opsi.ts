// Pilihan kadar, botol, dan aturan harga (dipakai server & browser).
// Jenis parfum dan bahan bisa diubah admin; daftar di bawah ini hanya isi awal.
import type { Bahan, BahanDipilih, BentukBotol, HargaRacik, HasilHarga, Jenis, LevelKadar, UkuranBotol } from "./types";

export const JENIS_BAWAAN: Jenis[] = [
  { id: "edc", nama: "Eau de Cologne (EDC)", kadar: "5-8%", persen: 7, ketahanan: "2-3 jam", faktor: 0.85 },
  { id: "edt", nama: "Eau de Toilette (EDT)", kadar: "10-15%", persen: 12, ketahanan: "3-5 jam", faktor: 1 },
  { id: "edp", nama: "Eau de Parfum (EDP)", kadar: "15-20%", persen: 18, ketahanan: "5-8 jam", faktor: 1.3 },
  { id: "extrait", nama: "Extrait de Parfum", kadar: "20-30%", persen: 25, ketahanan: "8-12 jam", faktor: 1.7 },
];

export const BAHAN_BAWAAN: Bahan[] = [
  { id: "bergamot", nama: "Bergamot", lapisan: "top", warna: "#c8d64a" },
  { id: "lemon", nama: "Lemon", lapisan: "top", warna: "#f4dc3c" },
  { id: "mandarin", nama: "Jeruk Mandarin", lapisan: "top", warna: "#f59a2f" },
  { id: "pinkpepper", nama: "Pink Pepper", lapisan: "top", warna: "#e8708c" },
  { id: "mint", nama: "Daun Mint", lapisan: "top", warna: "#6fd0a8" },
  { id: "neroli", nama: "Neroli", lapisan: "top", warna: "#f7e3a8" },
  { id: "jeruknipis", nama: "Jeruk Nipis", lapisan: "top", warna: "#a8d65a" },
  { id: "grapefruit", nama: "Grapefruit", lapisan: "top", warna: "#f28a6b" },
  { id: "kapulaga", nama: "Kapulaga", lapisan: "top", warna: "#9bb06a" },
  { id: "saffron", nama: "Saffron", lapisan: "top", warna: "#d9682b" },
  { id: "juniper", nama: "Juniper", lapisan: "top", warna: "#5f7fa8" },
  { id: "pinus", nama: "Pinus", lapisan: "top", warna: "#3f7a52" },
  { id: "daunhijau", nama: "Daun Hijau", lapisan: "top", warna: "#7cc26a" },
  { id: "daunpandan", nama: "Daun Pandan", lapisan: "top", warna: "#4fa35a" },
  { id: "ozonic", nama: "Ozonic Accord", lapisan: "top", warna: "#9fd3e8" },
  { id: "seasalt", nama: "Sea Salt", lapisan: "top", warna: "#7fb7d9" },
  { id: "pir", nama: "Pir", lapisan: "top", warna: "#d8dc7a" },
  { id: "plum", nama: "Plum", lapisan: "top", warna: "#7a3b6b" },
  { id: "stroberi", nama: "Stroberi", lapisan: "top", warna: "#e2475d" },
  { id: "mawar", nama: "Mawar", lapisan: "heart", warna: "#e0506f" },
  { id: "melati", nama: "Melati", lapisan: "heart", warna: "#f2e6b8" },
  { id: "lavender", nama: "Lavender", lapisan: "heart", warna: "#a184d9" },
  { id: "kopi", nama: "Kopi", lapisan: "heart", warna: "#6b4226" },
  { id: "tehhijau", nama: "Teh Hijau", lapisan: "heart", warna: "#8dbf5e" },
  { id: "kayumanis", nama: "Kayu Manis", lapisan: "heart", warna: "#b5612a" },
  { id: "mawardamask", nama: "Mawar Damask", lapisan: "heart", warna: "#d23d6a" },
  { id: "mawarhitam", nama: "Mawar Hitam", lapisan: "heart", warna: "#6e1f3a" },
  { id: "melatisambac", nama: "Melati Sambac", lapisan: "heart", warna: "#f5efcf" },
  { id: "cempaka", nama: "Cempaka", lapisan: "heart", warna: "#f2c46b" },
  { id: "lilyvalley", nama: "Lily of the Valley", lapisan: "heart", warna: "#e9f2df" },
  { id: "lily", nama: "Lily", lapisan: "heart", warna: "#f6dce4" },
  { id: "iris", nama: "Iris", lapisan: "heart", warna: "#8f86c9" },
  { id: "geranium", nama: "Geranium", lapisan: "heart", warna: "#e3829a" },
  { id: "chamomile", nama: "Chamomile", lapisan: "heart", warna: "#f1dc8a" },
  { id: "heliotrope", nama: "Heliotrope", lapisan: "heart", warna: "#c7a6d6" },
  { id: "tehputih", nama: "Teh Putih", lapisan: "heart", warna: "#ede6cf" },
  { id: "daunteh", nama: "Daun Teh", lapisan: "heart", warna: "#9a8a4e" },
  { id: "tehhitam", nama: "Teh Hitam", lapisan: "heart", warna: "#7a4a2a" },
  { id: "kopiarabika", nama: "Kopi Arabika", lapisan: "heart", warna: "#8a5634" },
  { id: "kelapamuda", nama: "Kelapa Muda", lapisan: "heart", warna: "#f4f1e4" },
  { id: "praline", nama: "Praline", lapisan: "heart", warna: "#c58a52" },
  { id: "petrichor", nama: "Petrichor Accord", lapisan: "heart", warna: "#8e9a8f" },
  { id: "rosemary", nama: "Rosemary", lapisan: "heart", warna: "#6f9a76" },
  { id: "cemara", nama: "Cemara", lapisan: "heart", warna: "#4e7a55" },
  { id: "vanila", nama: "Vanila", lapisan: "base", warna: "#f0d48f" },
  { id: "oud", nama: "Oud", lapisan: "base", warna: "#4a2a22" },
  { id: "cendana", nama: "Kayu Cendana", lapisan: "base", warna: "#c9965f" },
  { id: "musk", nama: "Musk", lapisan: "base", warna: "#e6d6e2" },
  { id: "amber", nama: "Amber", lapisan: "base", warna: "#e08a12" },
  { id: "patchouli", nama: "Patchouli", lapisan: "base", warna: "#5c6a35" },
  { id: "tonka", nama: "Tonka Bean", lapisan: "base", warna: "#a06a3a" },
  { id: "karamel", nama: "Karamel", lapisan: "base", warna: "#c9822e" },
  { id: "cedarwood", nama: "Cedarwood", lapisan: "base", warna: "#a57a52" },
  { id: "vetiver", nama: "Vetiver", lapisan: "base", warna: "#7d8c55" },
  { id: "labdanum", nama: "Labdanum", lapisan: "base", warna: "#a5561f" },
  { id: "ambergris", nama: "Ambergris Accord", lapisan: "base", warna: "#b9c7c9" },
  { id: "muskputih", nama: "Musk Putih", lapisan: "base", warna: "#f3eef2" },
  { id: "moss", nama: "Moss", lapisan: "base", warna: "#56703f" },
  { id: "driftwood", nama: "Driftwood", lapisan: "base", warna: "#a39a88" },
  { id: "kemenyan", nama: "Kemenyan", lapisan: "base", warna: "#8c6b4f" },
];

export const LAPISAN: readonly ("top" | "heart" | "base")[] = ["top", "heart", "base"];

export const BOTTLE_SHAPES: BentukBotol[] = [
  { id: "kotak-lebar", nama: "Kotak Lebar", tambahan: 0 },
  { id: "oval-kristal", nama: "Oval Kristal", tambahan: 25000 },
  { id: "persegi-tinggi", nama: "Persegi Tinggi", tambahan: 15000 },
  { id: "ramping-kotak", nama: "Ramping Kotak", tambahan: 10000 },
  { id: "bulat-pipih", nama: "Bulat Pipih", tambahan: 15000 },
  { id: "silinder-klasik", nama: "Silinder Klasik", tambahan: 0 },
  { id: "silinder-pendek", nama: "Silinder Pendek", tambahan: 20000 },
  { id: "silinder-bola", nama: "Silinder Tutup Bola", tambahan: 20000 },
  { id: "bahu-kerucut", nama: "Bahu Kerucut", tambahan: 15000 },
];

export const BOTTLE_SIZES: UkuranBotol[] = [
  { ml: 10, nama: "10 ml (travel)", dasar: 45000 },
  { ml: 30, nama: "30 ml", dasar: 95000 },
  { ml: 50, nama: "50 ml", dasar: 145000 },
  { ml: 100, nama: "100 ml", dasar: 245000 },
];

/** Sebutan kadar berdasarkan persen bahan dalam campuran minyak wangi. */
export const LEVEL_KADAR: LevelKadar[] = [
  { nama: "Aksen", sampai: 10 },
  { nama: "Sedang", sampai: 25 },
  { nama: "Kuat", sampai: 40 },
  { nama: "Dominan", sampai: 100 },
];
export const namaKadar = (persen: number) => (LEVEL_KADAR.find((l) => persen <= l.sampai) ?? LEVEL_KADAR[3]).nama;
export const BATAS_TOTAL = 100;
/** Angka ml dengan koma desimal, mis. 4,7. */
export const angkaMl = (n: number) => String(Math.round(n * 10) / 10).replace(".", ",");
export const BIAYA_UKIR_NAMA = 15000;

/** Nilai awal harga racikan; admin bisa mengubahnya di tab Ongkir & Rekening (contoh, sesuaikan modal). */
export const HARGA_RACIK_BAWAAN: HargaRacik = { bibitPerMl: 8000, alkoholPerMl: 500, jasaRacik: 70000, labelNama: BIAYA_UKIR_NAMA, hargaMinimal: 80000 };

export const jenisBawaan = (list: Jenis[]) => list.find((c) => c.id === "edp") ?? list[0] ?? JENIS_BAWAAN[2];

export interface BahanBersih extends Bahan {
  persen: number;
  levelNama: string;
}

/** Ambil pilihan bahan dari browser, buang yang tidak dikenal, total maksimal 100%. */
export function bersihkanBahan(list: unknown, daftar: Bahan[]): BahanBersih[] {
  if (!Array.isArray(list)) return [];
  const sudah = new Set<string>();
  const hasil: BahanBersih[] = [];
  for (const x of list.slice(0, 8) as Partial<BahanDipilih>[]) {
    const b = daftar.find((y) => y.id === x?.id);
    const persen = Math.round(Number(x?.persen));
    if (!b || !(persen >= 1 && persen <= 100) || sudah.has(b.id)) continue;
    sudah.add(b.id);
    const terpakai = hasil.reduce((t, y) => t + y.persen, 0);
    const boleh = Math.min(persen, BATAS_TOTAL - terpakai);
    if (boleh >= 1) hasil.push({ ...b, persen: boleh, levelNama: namaKadar(boleh) });
  }
  return hasil;
}

export interface InputHarga {
  konsentrasi?: string;
  ukuran?: number | string;
  bentuk?: string;
  namaParfum?: string;
}

/**
 * Harga racikan custom per botol. Semua bahan harganya sama, jadi yang menentukan adalah
 * banyaknya bibit parfum: ukuran × kadar minyak jenis (mis. 50 ml EDP 18% = 9 ml bibit),
 * sisanya alkohol, ditambah jasa racik, tambahan bentuk botol, dan label nama.
 */
export function hitungHarga(
  { konsentrasi = "edp", ukuran = 50, bentuk = "kotak-lebar", namaParfum = "" }: InputHarga,
  jenis: Jenis[],
  tarif: HargaRacik = HARGA_RACIK_BAWAAN,
): HasilHarga {
  const c = jenis.find((x) => x.id === konsentrasi) ?? jenisBawaan(jenis);
  const s = BOTTLE_SIZES.find((x) => x.ml === Number(ukuran)) ?? BOTTLE_SIZES[2];
  const b = BOTTLE_SHAPES.find((x) => x.id === bentuk) ?? BOTTLE_SHAPES[0];
  const mlBibit = (s.ml * Math.min(100, Math.max(0, Number(c.persen) || 0))) / 100;
  const mlAlkohol = s.ml - mlBibit;
  const ukir = String(namaParfum ?? "").trim() ? tarif.labelNama : 0;
  const bibit = Math.round(mlBibit * tarif.bibitPerMl), alkohol = Math.round(mlAlkohol * tarif.alkoholPerMl);
  // Harga minimal (tanpa label nama): kekurangannya masuk ke jasa racik
  const jasa = Math.max(tarif.jasaRacik, (tarif.hargaMinimal ?? 0) - bibit - alkohol - b.tambahan);
  const rincian = [
    { label: `Bibit parfum ${angkaMl(mlBibit)} ml (${c.persen}%)`, harga: bibit },
    { label: `Alkohol ${angkaMl(mlAlkohol)} ml`, harga: alkohol },
    { label: "Jasa racik", harga: jasa },
    { label: `Botol ${b.nama}`, harga: b.tambahan },
    { label: "Label nama custom", harga: ukir },
  ];
  return { rincian, total: rincian.reduce((t, r) => t + r.harga, 0) };
}
