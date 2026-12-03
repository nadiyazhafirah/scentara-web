// Panggilan ke AI (Claude atau Gemini): (1) cerita/suasana → formula parfum, (2) teks personal hasil kuis.
// Bila API key kosong atau AI gagal, dipakai hasil lokal supaya toko tetap jalan.
import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { BahanBersih } from "@/lib/shared/opsi";
import { PERTANYAAN, type HasilKuis, type JawabanKuis } from "@/lib/shared/kuis";
import type { Bahan, Formula, Gender, Jenis, Produk, SumberAI } from "@/lib/shared/types";
import { env, pakaiAI, penyediaAI } from "./env";
import { formulaLokal } from "./formula-lokal";

let klien: Anthropic | null = null;
const claude = () => (klien ??= new Anthropic({ apiKey: env.anthropicKey }));

type Permintaan = { system: string; pesan: string; skema: object; maksToken: number };

/** Kirim pesan dan minta jawaban JSON sesuai skema. Mengembalikan null bila AI menolak. */
function mintaJson<T>(opsi: Permintaan): Promise<T | null> {
  return penyediaAI === "gemini" ? mintaJsonGemini<T>(opsi) : mintaJsonClaude<T>(opsi);
}

async function mintaJsonClaude<T>(opsi: Permintaan): Promise<T | null> {
  const res = await claude().beta.messages.create({
    model: env.claudeModel,
    max_tokens: opsi.maksToken,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: { type: "json_schema", schema: opsi.skema } },
    system: opsi.system,
    messages: [{ role: "user", content: opsi.pesan }],
  } as Parameters<ReturnType<typeof claude>["beta"]["messages"]["create"]>[0]);
  if (!("content" in res) || res.stop_reason === "refusal") return null;
  const teks = res.content.map((b) => (b.type === "text" ? b.text : "")).join("");
  return JSON.parse(teks) as T;
}

// ---------- Gemini (Google AI Studio) ----------
const URL_GEMINI = process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta";

/** Gemini tidak memakai $ref/$defs & additionalProperties: ganti $ref dengan isinya lalu buang kolom yang tidak didukung. */
function skemaGemini(skema: object): object {
  const defs = ((skema as { $defs?: Record<string, object> }).$defs ?? {}) as Record<string, object>;
  const ubah = (x: unknown): unknown => {
    if (Array.isArray(x)) return x.map(ubah);
    if (!x || typeof x !== "object") return x;
    const o = x as Record<string, unknown>;
    if (typeof o.$ref === "string") return ubah(defs[o.$ref.split("/").pop()!]);
    return Object.fromEntries(Object.entries(o).filter(([k]) => k !== "$defs" && k !== "additionalProperties").map(([k, v]) => [k, ubah(v)]));
  };
  return ubah(skema) as object;
}

async function mintaJsonGemini<T>(opsi: Permintaan): Promise<T | null> {
  const url = `${URL_GEMINI}/models/${encodeURIComponent(env.geminiModel)}:generateContent`;
  const kirim = (pakaiSkema: boolean) =>
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": env.geminiKey },
      signal: AbortSignal.timeout(55_000),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: opsi.system }] },
        contents: [{
          role: "user",
          parts: [{ text: pakaiSkema ? opsi.pesan : `${opsi.pesan}\n\nJawab HANYA dengan JSON yang sesuai skema berikut:\n${JSON.stringify(skemaGemini(opsi.skema))}` }],
        }],
        generationConfig: {
          responseMimeType: "application/json",
          ...(pakaiSkema ? { responseSchema: skemaGemini(opsi.skema) } : {}),
          maxOutputTokens: opsi.maksToken,
          temperature: 0.8,
        },
      }),
    });
  let res = await kirim(true);
  // Model/versi tertentu menolak skema: ulangi dengan skema ditulis di dalam pesan
  if (res.status === 400) res = await kirim(false);
  if (!res.ok) {
    const isi = await res.text().catch(() => "");
    throw Object.assign(new Error(`Gemini ${res.status}: ${isi.slice(0, 300)}`), { status: res.status });
  }
  const data = (await res.json()) as {
    promptFeedback?: { blockReason?: string };
    candidates?: { finishReason?: string; content?: { parts?: { text?: string; thought?: boolean }[] } }[];
  };
  const c = data.candidates?.[0];
  if (data.promptFeedback?.blockReason || !c || c.finishReason === "SAFETY" || c.finishReason === "PROHIBITED_CONTENT") return null;
  const teks = (c.content?.parts ?? []).filter((p) => !p.thought).map((p) => p.text ?? "").join("").trim();
  // Jaga-jaga bila jawaban dibungkus ```json ... ```
  return JSON.parse(teks.replace(/^```(?:json)?\s*|\s*```$/g, "")) as T;
}

// ---------- Formula parfum ----------
const SKEMA_FORMULA = {
  type: "object",
  additionalProperties: false,
  required: ["nama_saran", "keluarga_aroma", "deskripsi", "mood", "top_notes", "heart_notes", "base_notes", "ketahanan", "proyeksi", "cocok_untuk", "catatan_peracik"],
  properties: {
    nama_saran: { type: "string", description: "Saran nama parfum, maksimal 3 kata" },
    keluarga_aroma: { type: "string", description: "Mis. Floral, Woody, Fresh Citrus, Oriental/Amber, Gourmand, Aquatic, Fougère, Chypre" },
    deskripsi: { type: "string", description: "2-3 kalimat bahasa Indonesia, menggambarkan karakter aroma" },
    mood: { type: "array", items: { type: "string" }, description: "3-5 kata kunci suasana" },
    top_notes: { type: "array", items: { $ref: "#/$defs/note" } },
    heart_notes: { type: "array", items: { $ref: "#/$defs/note" } },
    base_notes: { type: "array", items: { $ref: "#/$defs/note" } },
    ketahanan: { type: "string", description: "Perkiraan ketahanan di kulit, mis. '6-8 jam'" },
    proyeksi: { type: "string", enum: ["Dekat kulit", "Sedang", "Kuat"] },
    cocok_untuk: { type: "array", items: { type: "string" }, description: "Momen/acara yang cocok" },
    catatan_peracik: { type: "string", description: "Saran singkat untuk peracik, mis. masa maserasi" },
  },
  $defs: {
    note: {
      type: "object",
      additionalProperties: false,
      required: ["bahan", "persen", "alasan"],
      properties: {
        bahan: { type: "string", description: "Nama bahan/aroma, mis. Bergamot, Melati Sambac, Vetiver" },
        persen: { type: "number", description: "Persentase dari total minyak wangi (semua note dijumlah = 100)" },
        alasan: { type: "string", description: "Satu kalimat pendek kenapa bahan ini dipilih" },
      },
    },
  },
};

const PROMPT_PERACIK = `Kamu adalah perfumer (peracik parfum) profesional untuk toko parfum custom di Indonesia.
Pelanggan menceritakan karakter, kenangan, atau suasana yang mereka inginkan. Terjemahkan cerita itu menjadi formula parfum yang realistis dan bisa diracik dari bahan yang umum dijual pemasok bibit parfum.
Aturan:
- Tulis dalam bahasa Indonesia yang hangat dan jelas untuk orang awam.
- Buat 2-4 top notes, 2-4 heart notes, 2-4 base notes.
- Kolom "persen" adalah komposisi minyak wangi (fragrance oil), BUKAN kadar dalam alkohol. Jumlah semua persen harus tepat 100. Biasanya top 20-35, heart 30-45, base 25-45.
- Sesuaikan ketahanan dan proyeksi dengan kadar konsentrasi yang dipilih pelanggan.
- Jika pelanggan menentukan kadar bahan dalam persen (mis. Vanila 30%), WAJIB masukkan bahan itu di lapisan yang sesuai dengan persen PERSIS seperti yang diminta. Sisa persen (100 dikurangi total pilihan pelanggan) diisi bahan lain yang harmonis. Jika total pilihan pelanggan sudah 100%, jangan tambahkan bahan lain.
- Jika pelanggan menyebut alergi atau bahan yang tidak disukai, jangan gunakan bahan itu.
- Jika cerita tidak berhubungan dengan parfum, tetap tafsirkan suasananya secara kreatif.`;

/** Jawaban AI lain bisa kurang rapi: pastikan semua kolom ada dan bertipe benar sebelum dipakai. */
function rapikanFormula(f: Omit<Formula, "konsentrasi">): Omit<Formula, "konsentrasi"> {
  const teks = (v: unknown, d = "") => (typeof v === "string" ? v : d);
  const daftarTeks = (v: unknown) => (Array.isArray(v) ? v.filter((x) => typeof x === "string") : []);
  const notes = (v: unknown) =>
    (Array.isArray(v) ? v : [])
      .map((n) => ({ bahan: teks(n?.bahan), persen: Number(n?.persen) || 0, alasan: teks(n?.alasan) }))
      .filter((n) => n.bahan && n.persen > 0);
  const hasil = {
    nama_saran: teks(f.nama_saran, "Racikan custom"), keluarga_aroma: teks(f.keluarga_aroma), deskripsi: teks(f.deskripsi),
    mood: daftarTeks(f.mood), top_notes: notes(f.top_notes), heart_notes: notes(f.heart_notes), base_notes: notes(f.base_notes),
    ketahanan: teks(f.ketahanan), proyeksi: teks(f.proyeksi, "Sedang"), cocok_untuk: daftarTeks(f.cocok_untuk), catatan_peracik: teks(f.catatan_peracik),
  };
  if (!hasil.top_notes.length && !hasil.heart_notes.length && !hasil.base_notes.length) throw new Error("Formula AI kosong");
  return hasil;
}

/** Pastikan total persen = 100 walaupun model sedikit meleset. */
function normalisasiPersen(f: Omit<Formula, "konsentrasi">) {
  const semua = [...f.top_notes, ...f.heart_notes, ...f.base_notes];
  const total = semua.reduce((s, n) => s + Number(n.persen || 0), 0) || 1;
  semua.forEach((n) => (n.persen = Math.round((Number(n.persen) / total) * 1000) / 10));
  return f;
}

export interface InputFormula {
  cerita: string;
  conc: Jenis;
  gender: Gender | string;
  hindari: string;
  bahan: BahanBersih[];
}

export async function buatFormula(input: InputFormula): Promise<{ sumber: SumberAI; formula: Formula; catatan?: string }> {
  const lokal = () => formulaLokal(input);
  if (!pakaiAI) return { sumber: "lokal", formula: lokal() };

  const { cerita, conc, gender, hindari, bahan } = input;
  const daftarBahan = bahan.length
    ? bahan.map((b) => `- ${b.nama} (${b.lapisan} note): ${b.persen}%`).join("\n") +
      `\nTotal pilihan pelanggan: ${bahan.reduce((t, b) => t + b.persen, 0)}% dari 100%.`
    : "Tidak ada, bebas dipilih sesuai cerita.";
  const pesan = `Cerita/suasana dari pelanggan:\n"""${cerita.slice(0, 2000) || "(tidak ada cerita, susun dari bahan pilihan)"}"""

Kadar bahan yang diminta pelanggan:
${daftarBahan}

Jenis parfum yang dipilih: ${conc.nama} (${conc.kadar} minyak wangi dalam alkohol).
Preferensi gender: ${gender}.
Bahan yang ingin dihindari: ${hindari || "tidak ada"}.`;

  try {
    const hasil = await mintaJson<Omit<Formula, "konsentrasi">>({ system: PROMPT_PERACIK, pesan, skema: SKEMA_FORMULA, maksToken: 16000 });
    if (!hasil) return { sumber: "lokal", catatan: "AI menolak permintaan ini, dipakai formula cadangan.", formula: lokal() };
    return { sumber: penyediaAI ?? "claude", formula: { ...normalisasiPersen(rapikanFormula(hasil)), konsentrasi: conc } };
  } catch (e) {
    const err = e as { status?: number; message?: string };
    console.error(`Gagal memanggil ${penyediaAI}:`, err.status ?? "", err.message);
    return { sumber: "lokal", catatan: "AI sedang tidak tersedia, dipakai formula cadangan.", formula: lokal() };
  }
}

// ---------- Kuis ----------
const SKEMA_KUIS = {
  type: "object",
  additionalProperties: false,
  required: ["profil", "ringkasan", "alasan", "cerita_racik"],
  properties: {
    profil: { type: "string", description: "Julukan profil aroma pelanggan, 2-4 kata, hangat dan positif" },
    ringkasan: { type: "string", description: "2 kalimat tentang selera aroma pelanggan, menyapa dengan 'kamu'" },
    alasan: {
      type: "array",
      description: "Satu alasan untuk setiap parfum rekomendasi, urutan sama",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "alasan"],
        properties: { id: { type: "string" }, alasan: { type: "string", description: "1 kalimat, sebut notes yang relevan" } },
      },
    },
    cerita_racik: { type: "string", description: "1-2 kalimat cerita suasana untuk diracik menjadi parfum custom, sudut pandang pelanggan" },
  },
};

interface JawabanAIKuis {
  profil: string;
  ringkasan: string;
  alasan: { id: string; alasan: string }[];
  cerita_racik: string;
}

/** AI menulis profil & alasan yang lebih personal; pilihan produk tetap dari pencocokan lokal. */
export async function perhalusKuis(products: Produk[], jawaban: JawabanKuis, lokal: HasilKuis): Promise<{ sumber: SumberAI; hasil: HasilKuis }> {
  if (!pakaiAI) return { sumber: "lokal", hasil: lokal };
  const label = PERTANYAAN.map((q) => {
    const v = jawaban[q.id];
    if (!v) return null;
    const nama = ([] as string[]).concat(v).map((id) => q.pilihan.find((p) => p.id === id)?.label ?? id);
    return `${q.judul} ${nama.join(", ")}`;
  }).filter(Boolean);
  const rek = lokal.rekomendasi
    .map((r) => products.find((x) => x.id === r.id))
    .filter((p): p is Produk => Boolean(p))
    .map((p) => `- id: ${p.id} | ${p.nama} (${p.keluarga}) | notes: ${[...p.notes.top, ...p.notes.heart, ...p.notes.base].join(", ")}`)
    .join("\n");
  try {
    const ai = await mintaJson<JawabanAIKuis>({
      system: "Kamu adalah konsultan parfum yang ramah di toko parfum Indonesia. Tulis dalam bahasa Indonesia santai dan singkat. Jangan menyebut merek parfum lain.",
      pesan: `Jawaban kuis pelanggan:\n${label.join("\n")}\n\nParfum katalog yang paling cocok (sudah diurutkan):\n${rek}\n\nBuat profil aroma pelanggan, alasan singkat untuk tiap parfum, dan cerita suasana untuk racikan custom.`,
      skema: SKEMA_KUIS,
      maksToken: 4000,
    });
    if (!ai) return { sumber: "lokal", hasil: lokal };
    return {
      sumber: penyediaAI ?? "claude",
      hasil: {
        ...lokal,
        profil: String(ai.profil || lokal.profil).slice(0, 60),
        ringkasan: String(ai.ringkasan || lokal.ringkasan).slice(0, 400),
        rekomendasi: lokal.rekomendasi.map((r) => ({
          ...r,
          alasan: String(ai.alasan?.find((a) => a.id === r.id)?.alasan || r.alasan).slice(0, 300),
        })),
        racik: { ...lokal.racik, cerita: String(ai.cerita_racik || lokal.racik.cerita).slice(0, 500) },
      },
    };
  } catch (e) {
    const err = e as { status?: number; message?: string };
    console.error("Kuis AI gagal:", err.status ?? "", err.message);
    return { sumber: "lokal", hasil: lokal };
  }
}
