// Kuis "Temukan aromamu": pertanyaan, pencocokan dengan katalog, dan saran racikan.
import type { BahanDipilih, Gender, Produk } from "./types";

export type Tag = "segar" | "floral" | "manis" | "kayu" | "rempah" | "laut" | "hijau" | "hangat" | "lembut" | "kopi";
type BobotTag = Partial<Record<Tag, number>>;

export interface PilihanKuis {
  id: string;
  label: string;
  ket?: string;
  ikon?: string;
  tag?: BobotTag;
  konsentrasi?: string;
}

export interface PertanyaanKuis {
  id: string;
  judul: string;
  ket?: string;
  tipe: "satu" | "banyak";
  maks?: number;
  pilihan: PilihanKuis[];
}

export type JawabanKuis = Record<string, string | string[]>;

export const PERTANYAAN: PertanyaanKuis[] = [
  {
    id: "gender", judul: "Parfum ini untuk siapa?", tipe: "satu",
    pilihan: [
      { id: "wanita", label: "Wanita", ikon: "🌸" },
      { id: "pria", label: "Pria", ikon: "🌿" },
      { id: "unisex", label: "Siapa saja", ket: "Unisex", ikon: "✨" },
    ],
  },
  {
    id: "waktu", judul: "Kapan paling sering kamu memakainya?", tipe: "satu",
    pilihan: [
      { id: "kerja", label: "Pagi & kerja", ket: "Rapi, tidak berlebihan", ikon: "☀️", tag: { segar: 2, lembut: 1 } },
      { id: "santai", label: "Jalan santai", ket: "Siang, akhir pekan", ikon: "🧺", tag: { segar: 1, hijau: 1, laut: 1 } },
      { id: "malam", label: "Malam & acara", ket: "Pesta, kencan, undangan", ikon: "🌙", tag: { hangat: 2, kayu: 1, manis: 1 } },
      { id: "harian", label: "Setiap hari", ket: "Nyaman dipakai kapan saja", ikon: "🗓️", tag: { lembut: 2, segar: 1 } },
    ],
  },
  {
    id: "suasana", judul: "Suasana mana yang paling \"kamu banget\"?", tipe: "satu",
    pilihan: [
      { id: "kebun", label: "Pagi di kebun teh", ikon: "🍃", tag: { hijau: 3, segar: 1 } },
      { id: "pantai", label: "Pantai & angin laut", ikon: "🌊", tag: { laut: 3, segar: 1 } },
      { id: "taman", label: "Taman bunga", ikon: "🌷", tag: { floral: 3, lembut: 1 } },
      { id: "kafe", label: "Kafe hangat & kue", ikon: "☕", tag: { manis: 2, kopi: 2, hangat: 1 } },
      { id: "hutan", label: "Hutan pinus berkabut", ikon: "🌲", tag: { kayu: 3, hijau: 1 } },
      { id: "gala", label: "Malam elegan", ikon: "🥂", tag: { hangat: 2, rempah: 1, kayu: 1 } },
    ],
  },
  {
    id: "favorit", judul: "Pilih aroma yang kamu suka", ket: "Boleh lebih dari satu, maksimal 3.", tipe: "banyak", maks: 3,
    pilihan: [
      { id: "jeruk", label: "Jeruk segar", ikon: "🍋", tag: { segar: 2 } },
      { id: "bunga", label: "Bunga", ikon: "🌹", tag: { floral: 2 } },
      { id: "vanila", label: "Vanila & manis", ikon: "🍦", tag: { manis: 2 } },
      { id: "kopi", label: "Kopi", ikon: "☕", tag: { kopi: 2, hangat: 1 } },
      { id: "kayu", label: "Kayu", ikon: "🪵", tag: { kayu: 2 } },
      { id: "laut", label: "Laut", ikon: "🐚", tag: { laut: 2 } },
      { id: "rempah", label: "Rempah", ikon: "🌶️", tag: { rempah: 2 } },
      { id: "teh", label: "Teh & daun", ikon: "🍵", tag: { hijau: 2 } },
      { id: "musk", label: "Musk lembut", ikon: "☁️", tag: { lembut: 2 } },
    ],
  },
  {
    id: "kekuatan", judul: "Seberapa kuat aromanya?", tipe: "satu",
    pilihan: [
      { id: "lembut", label: "Lembut", ket: "Tercium dari dekat saja", ikon: "🤍", tag: { lembut: 1 }, konsentrasi: "edt" },
      { id: "sedang", label: "Sedang", ket: "Pas untuk sehari-hari", ikon: "💛", konsentrasi: "edp" },
      { id: "kuat", label: "Kuat & tahan lama", ket: "Meninggalkan jejak", ikon: "❤️‍🔥", tag: { hangat: 1 }, konsentrasi: "extrait" },
    ],
  },
];

// Kata kunci untuk mengenali "rasa" aroma sebuah produk dari notes, keluarga, dan deskripsinya.
// Dihitung otomatis, jadi produk baru dari halaman admin langsung ikut dicocokkan.
const KATA_TAG: Record<Tag, string[]> = {
  segar: ["bergamot", "lemon", "jeruk", "mandarin", "mint", "ozonic", "citrus", "fresh", "segar", "pir", "juniper"],
  floral: ["mawar", "melati", "lily", "cempaka", "heliotrope", "floral", "bunga", "lavender", "chamomile"],
  manis: ["vanila", "karamel", "praline", "stroberi", "madu", "tonka", "gourmand", "manis"],
  kayu: ["oud", "cendana", "cedarwood", "vetiver", "pinus", "cemara", "driftwood", "woody", "moss", "patchouli", "kayu tua", "kayu cendana"],
  rempah: ["kayu manis", "kapulaga", "saffron", "pepper", "rempah", "juniper", "rosemary"],
  laut: ["sea salt", "ambergris", "aquatic", "laut", "ombak", "ozonic", "pantai"],
  hijau: ["daun", "teh", "rosemary", "moss", "petrichor", "hijau", "hujan", "mint", "pinus"],
  hangat: ["amber", "vanila", "oud", "kopi", "kayu manis", "tonka", "oriental", "hangat", "saffron", "karamel"],
  lembut: ["musk", "chamomile", "teh putih", "lembut", "lavender", "lily"],
  kopi: ["kopi"],
};
export const NAMA_TAG: Record<Tag, string> = {
  segar: "segar", floral: "bunga", manis: "manis", kayu: "kayu", rempah: "rempah",
  laut: "laut", hijau: "hijau alami", hangat: "hangat", lembut: "lembut", kopi: "kopi",
};

const entri = <K extends string, V>(o: Partial<Record<K, V>>) => Object.entries(o) as [K, V][];

export function tagProduk(p: Produk): BobotTag {
  const teks = [p.nama, p.keluarga, p.deskripsi, ...p.notes.top, ...p.notes.heart, ...p.notes.base].join(" ").toLowerCase();
  const t: BobotTag = {};
  for (const [tag, kata] of entri(KATA_TAG)) {
    const n = kata.filter((k) => teks.includes(k)).length;
    if (n) t[tag] = Math.min(3, n);
  }
  return t;
}

/** Ubah jawaban mentah menjadi jawaban yang valid (pilihan yang tidak dikenal dibuang). */
export function bersihkanJawaban(j: unknown): JawabanKuis {
  const masuk = (j && typeof j === "object" ? j : {}) as Record<string, unknown>;
  const out: JawabanKuis = {};
  for (const q of PERTANYAAN) {
    const v = masuk[q.id];
    const ids = (Array.isArray(v) ? v : [v]).filter((x): x is string => q.pilihan.some((p) => p.id === x));
    if (q.tipe === "satu") {
      if (ids[0]) out[q.id] = ids[0];
    } else if (ids.length) out[q.id] = [...new Set(ids)].slice(0, q.maks ?? 3);
  }
  return out;
}

export function profilTag(jawaban: JawabanKuis): BobotTag {
  const t: BobotTag = {};
  for (const q of PERTANYAAN) {
    const v = jawaban[q.id];
    if (!v) continue;
    for (const id of Array.isArray(v) ? v : [v]) {
      const p = q.pilihan.find((x) => x.id === id);
      for (const [tag, b] of entri(p?.tag ?? {})) t[tag] = (t[tag] ?? 0) + b;
    }
  }
  return t;
}

const URUT_KONS = ["edc_light", "edc", "edt", "edp", "extrait"];
const pilihanKekuatan = (jawaban: JawabanKuis) => PERTANYAAN[4].pilihan.find((p) => p.id === jawaban.kekuatan);

export function cocokkan(products: Produk[], jawaban: JawabanKuis) {
  const profil = profilTag(jawaban);
  const kons = pilihanKekuatan(jawaban)?.konsentrasi;
  const panjang = (o: BobotTag) => Math.sqrt(Object.values(o).reduce((s, v) => s + (v ?? 0) ** 2, 0)) || 1;
  const hasil = products
    .map((p) => {
      const tp = tagProduk(p);
      // Kemiripan arah "rasa" jawaban dan produk (cosine similarity, 0..1)
      const dot = entri(profil).reduce((s, [tag, b]) => s + b * (tp[tag] ?? 0), 0);
      let skor = dot / (panjang(profil) * panjang(tp));
      if (jawaban.gender && jawaban.gender !== "unisex" && p.gender !== "unisex" && p.gender !== jawaban.gender) skor *= 0.45;
      if (kons && URUT_KONS.includes(p.konsentrasi)) skor -= Math.abs(URUT_KONS.indexOf(kons) - URUT_KONS.indexOf(p.konsentrasi)) * 0.04;
      const cocokTag = (Object.keys(profil) as Tag[]).filter((t) => tp[t]).sort((a, b) => (profil[b] ?? 0) - (profil[a] ?? 0));
      return { produk: p, skor, cocokTag };
    })
    .sort((a, b) => b.skor - a.skor);
  const maks = hasil[0]?.skor || 1;
  return hasil.map((h) => ({ ...h, persen: Math.max(40, Math.min(98, Math.round(60 + 38 * (h.skor / maks) * Math.min(1, maks + 0.35)))) }));
}

/** Bahan racikan yang mewakili tiap rasa (urutan = prioritas). */
const BAHAN_TAG: Record<Tag, string[]> = {
  segar: ["bergamot", "lemon", "mandarin"], floral: ["mawar", "melati", "lavender"], manis: ["vanila", "tonka"],
  kayu: ["cendana", "vetiver", "oud"], rempah: ["kayumanis", "pinkpepper"], laut: ["musk", "lemon"],
  hijau: ["tehhijau", "mint"], hangat: ["amber", "vanila"], lembut: ["musk", "lavender"], kopi: ["kopi"],
};

export interface SaranRacik {
  cerita: string;
  bahan: BahanDipilih[];
  konsentrasi: string;
  gender: Gender;
}

/** Saran awal untuk halaman Racik: 3-4 bahan berjumlah 60%, sisanya dilengkapi AI di sana. */
export function saranRacik(jawaban: JawabanKuis): SaranRacik {
  const tags = entri(profilTag(jawaban)).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const pilih: { id: string; bobot: number }[] = [];
  for (const [tag, bobot] of tags) {
    const id = BAHAN_TAG[tag].find((x) => !pilih.some((p) => p.id === x));
    if (id) pilih.push({ id, bobot });
  }
  const total = pilih.reduce((s, p) => s + p.bobot, 0) || 1;
  const bahan = pilih.map((p) => ({ id: p.id, persen: Math.max(5, Math.round(((p.bobot / total) * 60) / 5) * 5) }));
  const suasana = PERTANYAAN[2].pilihan.find((p) => p.id === jawaban.suasana)?.label;
  const waktu = PERTANYAAN[1].pilihan.find((p) => p.id === jawaban.waktu)?.label;
  const rasa = tags.map(([t]) => NAMA_TAG[t]).slice(0, 3).join(", ");
  return {
    cerita: `${suasana ? suasana + ". " : ""}Aroma yang ${rasa || "seimbang"}${waktu ? `, cocok untuk ${waktu.toLowerCase()}` : ""}.`,
    bahan,
    konsentrasi: pilihanKekuatan(jawaban)?.konsentrasi ?? "edp",
    gender: (jawaban.gender as Gender) || "unisex",
  };
}

export interface RekomendasiKuis {
  id: string;
  persen: number;
  alasan: string;
}

export interface HasilKuis {
  profil: string;
  ringkasan: string;
  rekomendasi: RekomendasiKuis[];
  racik: SaranRacik;
}

const JUDUL: Record<Tag, string> = {
  segar: "Si Segar Ceria", floral: "Jiwa Romantis", manis: "Manis Menggoda", kayu: "Petualang Hutan", rempah: "Berani & Berkarakter",
  laut: "Pecinta Laut", hijau: "Penikmat Alam", hangat: "Hangat & Elegan", lembut: "Lembut Menenangkan", kopi: "Pencinta Kopi",
};

/** Hasil lengkap tanpa AI (dipakai saat tidak ada API key atau AI gagal). */
export function hasilLokal(products: Produk[], jawaban: JawabanKuis): HasilKuis {
  const ranking = cocokkan(products, jawaban);
  const tags = entri(profilTag(jawaban)).sort((a, b) => b[1] - a[1]).map(([t]) => t);
  return {
    profil: (tags[0] && JUDUL[tags[0]]) || "Penjelajah Aroma",
    ringkasan: `Kamu cenderung menyukai aroma yang ${tags.slice(0, 3).map((t) => NAMA_TAG[t]).join(", ") || "seimbang"}. Berikut parfum yang paling cocok dengan jawabanmu.`,
    rekomendasi: ranking.slice(0, 3).map((r) => ({
      id: r.produk.id,
      persen: r.persen,
      alasan: r.cocokTag.length
        ? `Punya nuansa ${r.cocokTag.slice(0, 2).map((t) => NAMA_TAG[t]).join(" dan ")} lewat ${[...r.produk.notes.top, ...r.produk.notes.heart, ...r.produk.notes.base].slice(0, 3).join(", ")}.`
        : `Pilihan aman dengan karakter ${r.produk.keluarga.toLowerCase()}.`,
    })),
    racik: saranRacik(jawaban),
  };
}
