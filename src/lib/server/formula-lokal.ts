// Formula cadangan tanpa AI: mencocokkan kata kunci cerita dengan kamus aroma.
// Dipakai saat API key Claude belum diisi atau AI sedang tidak tersedia.
import { alasanBahan, deskripsiBahan } from "@/lib/shared/kamus-bahan";
import type { BahanBersih } from "@/lib/shared/opsi";
import type { Formula, Jenis, Lapisan, NoteFormula } from "@/lib/shared/types";

interface Kamus {
  kata: string[];
  keluarga: string;
  mood: string;
  top: string[];
  heart: string[];
  base: string[];
}

const KAMUS: Kamus[] = [
  { kata: ["hujan", "basah", "tanah", "petrichor", "gerimis"], keluarga: "Earthy Aquatic", mood: "teduh",
    top: ["Ozonic Accord", "Daun Hijau"], heart: ["Petrichor Accord", "Lily of the Valley"], base: ["Vetiver", "Musk Putih"] },
  { kata: ["pantai", "laut", "ombak", "pulau", "liburan", "bali"], keluarga: "Aquatic", mood: "bebas",
    top: ["Sea Salt", "Bergamot"], heart: ["Kelapa Muda", "Melati"], base: ["Ambergris Accord", "Driftwood"] },
  { kata: ["kopi", "kafe", "pagi", "sarapan"], keluarga: "Gourmand", mood: "hangat",
    top: ["Kapulaga", "Jeruk Mandarin"], heart: ["Kopi Arabika", "Kayu Manis"], base: ["Vanila", "Tonka Bean"] },
  { kata: ["bunga", "taman", "romantis", "cinta", "kencan", "mawar", "melati"], keluarga: "Floral", mood: "romantis",
    top: ["Pir", "Pink Pepper"], heart: ["Mawar Damask", "Melati Sambac"], base: ["Musk Putih", "Kayu Cendana"] },
  { kata: ["segar", "fresh", "olahraga", "energik", "ceria", "siang"], keluarga: "Fresh Citrus", mood: "energik",
    top: ["Lemon", "Grapefruit", "Daun Mint"], heart: ["Teh Hijau", "Neroli"], base: ["Cedarwood", "Musk"] },
  { kata: ["manis", "permen", "kue", "cokelat", "imut", "lucu"], keluarga: "Gourmand", mood: "manis",
    top: ["Stroberi", "Jeruk Mandarin"], heart: ["Praline", "Bunga Heliotrope"], base: ["Vanila", "Karamel"] },
  { kata: ["malam", "misterius", "elegan", "mewah", "pesta", "gala"], keluarga: "Oriental / Amber", mood: "misterius",
    top: ["Saffron", "Plum"], heart: ["Mawar Hitam", "Labdanum"], base: ["Oud", "Amber", "Patchouli"] },
  { kata: ["hutan", "gunung", "kayu", "alam", "kemah", "pinus"], keluarga: "Woody", mood: "tenang",
    top: ["Pinus", "Juniper"], heart: ["Cemara", "Daun Teh"], base: ["Cedarwood", "Moss", "Vetiver"] },
  { kata: ["kantor", "kerja", "profesional", "rapat", "percaya diri", "tegas"], keluarga: "Fougère", mood: "percaya diri",
    top: ["Bergamot", "Lavender"], heart: ["Geranium", "Iris"], base: ["Vetiver", "Tonka Bean"] },
  { kata: ["rumah", "nenek", "nostalgia", "kenangan", "kampung", "pandan"], keluarga: "Woody Floral", mood: "nostalgia",
    top: ["Daun Pandan", "Jeruk Nipis"], heart: ["Melati", "Cempaka"], base: ["Kayu Cendana", "Kemenyan"] },
  { kata: ["tenang", "santai", "tidur", "relaks", "spa", "damai"], keluarga: "Aromatic", mood: "damai",
    top: ["Lavender", "Bergamot"], heart: ["Chamomile", "Teh Putih"], base: ["Kayu Cendana", "Musk Lembut"] },
];
const BAWAAN = KAMUS[4];

const NAMA: Record<string, string> = {
  teduh: "Senja Hujan", bebas: "Ombak Biru", hangat: "Pagi Hangat", romantis: "Taman Rindu", energik: "Sinar Pagi",
  manis: "Manis Madu", misterius: "Malam Pekat", tenang: "Hutan Sunyi", "percaya diri": "Langkah Pasti", nostalgia: "Rumah Nenek", damai: "Teduh Jiwa",
};

interface Input {
  cerita: string;
  conc: Jenis;
  gender: string;
  hindari: string;
  bahan: BahanBersih[];
}

export function formulaLokal({ cerita, conc, gender, hindari, bahan }: Input): Formula {
  // Nama bahan pilihan ikut dipakai untuk mencocokkan suasana
  const teks = (cerita + " " + bahan.map((b) => b.nama).join(" ")).toLowerCase();
  const larangan = String(hindari || "").toLowerCase().split(/[,;]+/).map((s) => s.trim()).filter(Boolean);

  const skor = KAMUS.map((k) => ({ k, n: k.kata.filter((w) => teks.includes(w)).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n);
  const pilih = skor.length ? skor.slice(0, 2).map((x) => x.k) : [BAWAAN];

  const ambil = (lapisan: Lapisan) => {
    const set = [...new Set(pilih.flatMap((k) => k[lapisan]))];
    return set.filter((b) => !larangan.some((l) => b.toLowerCase().includes(l))).slice(0, 3);
  };
  const top = ambil("top"), heart = ambil("heart"), base = ambil("base");
  if (gender === "pria" && !base.includes("Vetiver")) base.splice(2, 1, "Vetiver");
  if (gender === "wanita" && !heart.some((h) => /mawar|melati/i.test(h))) heart.splice(2, 1, "Melati");

  // Bahan pilihan pelanggan memakai persen sesuai kadarnya; sisa persen dibagi ke bahan dari cerita.
  const totalTetap = bahan.reduce((t, b) => t + b.persen, 0);
  const sisa = Math.max(0, 100 - totalTetap);
  const dipilih = bahan.map((b) => b.nama.toLowerCase());
  const lapisan: Record<Lapisan, [string[], number]> = { top: [top, 30], heart: [heart, 40], base: [base, 30] };
  const pengisi =
    sisa < 1
      ? []
      : (Object.entries(lapisan) as [Lapisan, [string[], number]][]).flatMap(([lap, [list, bobot]]) =>
          list
            .filter((n) => !dipilih.some((d) => n.toLowerCase().includes(d) || d.includes(n.toLowerCase())))
            .map((n) => ({ lap, bahan: n, bobot: bobot / list.length })),
        );
  const totalBobot = pengisi.reduce((t, x) => t + x.bobot, 0) || 1;

  const susun = (lap: Lapisan): NoteFormula[] =>
    [
      ...bahan.filter((b) => b.lapisan === lap).map((b) => ({
        bahan: b.nama, persen: b.persen,
        alasan: `Pilihanmu, kadar ${b.persen}% (${b.levelNama.toLowerCase()}). ${deskripsiBahan(b.nama) ?? ""}`.trim(),
      })),
      ...pengisi.filter((x) => x.lap === lap).map((x) => ({ bahan: x.bahan, persen: (x.bobot / totalBobot) * sisa, alasan: alasanBahan(x.bahan, lap, pilih[0].mood) })),
    ].map((n) => ({ ...n, persen: Math.round(n.persen * 10) / 10 }));
  const notes = { top: susun("top"), heart: susun("heart"), base: susun("base") };
  const nama = (lap: Lapisan) => notes[lap].map((n) => n.bahan);

  const mood = [...new Set(pilih.map((k) => k.mood))];
  return {
    nama_saran: NAMA[mood[0]] ?? "Scentara",
    keluarga_aroma: pilih.map((k) => k.keluarga).join(" + "),
    deskripsi: `Racikan bernuansa ${mood.join(" dan ")} yang dibuka dengan ${nama("top").join(", ") || "kesegaran lembut"}, lalu berkembang menjadi ${nama("heart").join(" dan ") || "inti yang hangat"}, dan ditutup oleh ${nama("base").join(", ") || "jejak lembut"}.`,
    mood,
    top_notes: notes.top,
    heart_notes: notes.heart,
    base_notes: notes.base,
    ketahanan: conc.ketahanan,
    proyeksi: conc.persen >= 18 ? "Kuat" : conc.persen >= 10 ? "Sedang" : "Dekat kulit",
    cocok_untuk: mood.includes("misterius") ? ["Acara malam", "Pesta"] : ["Harian", "Jalan santai"],
    catatan_peracik: "Diamkan (maserasi) 2-4 minggu di tempat gelap sebelum dipakai agar aroma menyatu.",
    konsentrasi: conc,
  };
}
