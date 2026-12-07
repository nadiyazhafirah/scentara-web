// Racik pintar: menyesuaikan formula dengan bahasa sehari-hari ("lebih manis", "lebih segar", ...)
// dan membuat gambaran hasil (karakter aroma, waktu pakai, daya tahan, sebaran).
// Semua dihitung dari komposisi formula, tanpa AI, jadi selalu bisa dipakai. Hasilnya perkiraan.
import type { Formula, Lapisan, NoteFormula } from "./types";

export type Karakter = "segar" | "bunga" | "manis" | "hangat" | "lembut";

export const NAMA_KARAKTER: Record<Karakter, string> = {
  segar: "Segar", bunga: "Bunga", manis: "Manis", hangat: "Hangat & kayu", lembut: "Lembut",
};
export const WARNA_KARAKTER: Record<Karakter, string> = {
  segar: "#7cc8a0", bunga: "#e98aa6", manis: "#e9b964", hangat: "#a8744a", lembut: "#b8a6dc",
};
const SIFAT: Record<Karakter, string> = { segar: "segar", bunga: "floral", manis: "manis", hangat: "hangat", lembut: "lembut" };

const KATA: Record<Karakter, string[]> = {
  segar: ["lemon", "bergamot", "mandarin", "jeruk", "grapefruit", "mint", "teh hijau", "ozon", "sea salt", "laut", "daun", "neroli",
    "juniper", "pinus", "nipis", "pandan", "hijau", "pir", "kapulaga", "timun", "aquatic"],
  bunga: ["mawar", "melati", "lavender", "lily", "iris", "geranium", "cempaka", "chamomile", "neroli", "heliotrope", "bunga",
    "sambac", "osmanthus", "tuberose", "sedap malam", "kenanga", "peony", "magnolia"],
  manis: ["vanila", "tonka", "karamel", "praline", "madu", "cokelat", "stroberi", "plum", "kelapa", "amber", "heliotrope", "gula",
    "buah", "pir", "kopi", "persik", "apel", "manis"],
  hangat: ["oud", "cendana", "cedar", "vetiver", "patchouli", "kayu", "kopi", "saffron", "labdanum", "kemenyan", "moss", "driftwood",
    "cemara", "amber", "pepper", "lada", "kapulaga", "tembakau", "kulit", "cengkeh"],
  lembut: ["musk", "iris", "teh putih", "chamomile", "ambergris", "kasmir", "bedak", "powder", "lily", "kapas"],
};
const CADANGAN: Record<Lapisan, Karakter> = { top: "segar", heart: "bunga", base: "hangat" };

/** Karakter sebuah bahan dari namanya. Bahan yang tidak dikenali mengikuti lapisannya. */
export function karakterBahan(nama: string, lap: Lapisan): Karakter[] {
  const n = nama.toLowerCase();
  const k = (Object.keys(KATA) as Karakter[]).filter((x) => KATA[x].some((w) => n.includes(w)));
  return k.length ? k : [CADANGAN[lap]];
}

type NoteLap = NoteFormula & { lap: Lapisan };
const semuaNote = (f: Formula): NoteLap[] => [
  ...f.top_notes.map((n) => ({ ...n, lap: "top" as const })),
  ...f.heart_notes.map((n) => ({ ...n, lap: "heart" as const })),
  ...f.base_notes.map((n) => ({ ...n, lap: "base" as const })),
];

/** Porsi tiap karakter (jumlah = 1). */
export function profilAroma(f: Formula): Record<Karakter, number> {
  const p: Record<Karakter, number> = { segar: 0, bunga: 0, manis: 0, hangat: 0, lembut: 0 };
  for (const n of semuaNote(f)) {
    const k = karakterBahan(n.bahan, n.lap);
    k.forEach((x) => (p[x] += (Number(n.persen) || 0) / k.length));
  }
  const total = Object.values(p).reduce((a, b) => a + b, 0) || 1;
  (Object.keys(p) as Karakter[]).forEach((x) => (p[x] /= total));
  return p;
}

const porsiLapisan = (f: Formula, lap: Lapisan) => {
  const semua = semuaNote(f), total = semua.reduce((t, n) => t + (Number(n.persen) || 0), 0) || 1;
  return semua.filter((n) => n.lap === lap).reduce((t, n) => t + (Number(n.persen) || 0), 0) / total;
};

export interface Gambaran {
  profil: [Karakter, number][];
  kesan: string;
  waktu: string[];
  tahan: { teks: string; nilai: number };
  sebaran: { teks: string; nilai: number };
}

/** Gambaran hasil yang jujur: semuanya perkiraan dari komposisi dan jenis parfum. */
export function gambaranHasil(f: Formula): Gambaran {
  const p = profilAroma(f);
  const urut = (Object.entries(p) as [Karakter, number][]).sort((a, b) => b[1] - a[1]);
  const utama = urut.filter(([, v]) => v >= 0.18).slice(0, 2);
  const kesan = (utama.length ? utama : urut.slice(0, 1)).map(([k]) => SIFAT[k]).join(" dan ");

  const waktu = new Set<string>();
  if (p.segar + p.bunga * 0.5 >= 0.35) ["Siang hari", "Kantor & kuliah"].forEach((w) => waktu.add(w));
  if (p.hangat + p.manis >= 0.45) ["Malam hari", "Acara spesial"].forEach((w) => waktu.add(w));
  if (p.bunga >= 0.25) waktu.add("Kencan");
  if (p.lembut >= 0.15 || waktu.size < 2) waktu.add("Sehari-hari");

  // Daya tahan: dari jenis parfum, digeser sedikit oleh porsi base (awet) dan top (cepat menguap)
  const [a0, b0] = (f.konsentrasi?.ketahanan.match(/\d+/g) ?? ["4", "6"]).map(Number);
  let a = a0, b = b0 ?? a0 + 2;
  const base = porsiLapisan(f, "base"), top = porsiLapisan(f, "top");
  if (base >= 0.4) { a += 1; b += 1; }
  if (top >= 0.4) { a = Math.max(1, a - 1); b = Math.max(a + 1, b - 1); }

  // Sebaran: kadar minyak wangi + porsi bahan yang tajam (kayu, rempah, manis pekat)
  const skor = Math.min(1, (f.konsentrasi?.persen ?? 15) / 25 * 0.75 + (p.hangat + p.manis * 0.5) * 0.35 - p.lembut * 0.15);
  const sebaran = skor >= 0.62 ? "Kuat, tercium dari jarak dekat" : skor >= 0.38 ? "Sedang, sekitar satu lengan" : "Dekat kulit";

  return {
    profil: urut,
    kesan: `Dominan ${kesan}`,
    waktu: [...waktu].slice(0, 4),
    tahan: { teks: `${a}-${b} jam`, nilai: Math.min(1, b / 12) },
    sebaran: { teks: sebaran, nilai: Math.max(0.12, skor) },
  };
}

export interface Arah {
  id: string;
  label: string;
  naik?: Karakter;
  turun?: Karakter[];
  tambah?: { bahan: string; lap: Lapisan };
}

export const ARAH: Arah[] = [
  { id: "manis", label: "Lebih manis", naik: "manis", turun: ["segar"], tambah: { bahan: "Vanila", lap: "base" } },
  { id: "segar", label: "Lebih segar", naik: "segar", turun: ["manis", "hangat"], tambah: { bahan: "Bergamot", lap: "top" } },
  { id: "bunga", label: "Lebih floral", naik: "bunga", tambah: { bahan: "Melati", lap: "heart" } },
  { id: "hangat", label: "Lebih hangat", naik: "hangat", turun: ["segar"], tambah: { bahan: "Kayu Cendana", lap: "base" } },
  { id: "lembut", label: "Lebih lembut", naik: "lembut", turun: ["hangat"], tambah: { bahan: "Musk Putih", lap: "base" } },
  { id: "awet", label: "Lebih tahan lama" },
];

const MAKS_NOTE = 45;

/** Geser komposisi formula ke satu arah. Total tetap 100%. */
export function sesuaikanFormula(f: Formula, idArah: string): Formula {
  const arah = ARAH.find((x) => x.id === idArah);
  if (!arah) return f;
  const notes = semuaNote(f).map((n) => ({ ...n, persen: Number(n.persen) || 0 }));

  for (const n of notes) {
    const k = karakterBahan(n.bahan, n.lap);
    let x = 1;
    if (arah.id === "awet") x = n.lap === "base" ? 1.3 : n.lap === "top" ? 0.8 : 1;
    else {
      if (arah.naik && k.includes(arah.naik)) x *= 1.6;
      else if (arah.turun?.some((t) => k.includes(t))) x *= 0.8;
    }
    n.persen *= x;
  }
  // Karakter itu masih tipis (atau belum ada): tambahkan satu bahan khasnya
  if (arah.naik && arah.tambah) {
    const total = notes.reduce((t, n) => t + n.persen, 0) || 1;
    const porsi = notes.filter((n) => karakterBahan(n.bahan, n.lap).includes(arah.naik!)).reduce((t, n) => t + n.persen, 0) / total;
    const sudahAda = notes.some((n) => n.bahan.toLowerCase() === arah.tambah!.bahan.toLowerCase());
    if (porsi < 0.15 && !sudahAda && notes.filter((n) => n.lap === arah.tambah!.lap).length < 5)
      notes.push({ bahan: arah.tambah.bahan, persen: total * 0.1, lap: arah.tambah.lap, alasan: `Ditambahkan supaya racikan terasa ${arah.label.toLowerCase()}.` });
  }

  // Normalkan ke 100 dengan satu bahan maksimal 45%: bahan yang melewati batas dipotong,
  // kelebihannya dibagi ke bahan lain sesuai porsinya (diulang sampai tidak ada yang lewat).
  // Bila bahannya terlalu sedikit untuk mencapai 100% di bawah batas, batas tidak dipakai.
  const batas = notes.length * MAKS_NOTE >= 100 ? MAKS_NOTE : 100;
  let bebas = notes;
  let sisa = 100;
  while (bebas.length) {
    const jumlah = bebas.reduce((t, n) => t + n.persen, 0) || 1;
    const lewat = bebas.filter((n) => (n.persen / jumlah) * sisa > batas);
    if (!lewat.length) {
      bebas.forEach((n) => (n.persen = (n.persen / jumlah) * sisa));
      break;
    }
    lewat.forEach((n) => (n.persen = batas));
    sisa -= batas * lewat.length;
    bebas = bebas.filter((n) => !lewat.includes(n));
  }
  // Bulatkan 1 desimal; selisih pembulatan masuk ke bahan terbesar yang masih di bawah batas
  notes.forEach((n) => (n.persen = Math.round(n.persen * 10) / 10));
  const selisih = Math.round((100 - notes.reduce((t, n) => t + n.persen, 0)) * 10) / 10;
  if (selisih) {
    const calon = notes.filter((n) => n.persen + selisih <= batas);
    const terbesar = (calon.length ? calon : notes).reduce((a, b) => (b.persen > a.persen ? b : a));
    terbesar.persen = Math.round((terbesar.persen + selisih) * 10) / 10;
  }

  const ambil = (lap: Lapisan): NoteFormula[] => notes.filter((n) => n.lap === lap).map(({ bahan, persen, alasan }) => ({ bahan, persen, alasan }));
  return {
    ...f,
    top_notes: ambil("top"),
    heart_notes: ambil("heart"),
    base_notes: ambil("base"),
    penyesuaian: [...(f.penyesuaian ?? []), arah.label],
  };
}

/** Harga paket sampel: 3 botol kecil × 2 ml. Dipotong dari pesanan botol penuh berikutnya. */
export const HARGA_SAMPEL = 35000;
export const ISI_SAMPEL_ML = 2;
export const JUMLAH_VARIAN_SAMPEL = 3;

/** Tiga versi untuk paket sampel: formula sekarang + dua arah pilihan. */
export function varianSampel(f: Formula, arah: [string, string]) {
  return [
    { label: "Versi utama", formula: f },
    ...arah.map((id) => ({ label: ARAH.find((a) => a.id === id)?.label ?? id, formula: sesuaikanFormula(f, id) })),
  ];
}
