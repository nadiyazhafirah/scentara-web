// Lapisan data Scentara.
// - Bila Supabase diisi di .env: data disimpan di tabel Supabase (lihat supabase/schema.sql).
// - Bila kosong: data disimpan di file JSON dalam folder data/ (untuk mencoba di laptop tanpa internet).
// Kode API cukup memakai fungsi di file ini, tanpa peduli penyimpanan mana yang aktif.
import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import type { Bahan, BarisPengaturan, Jenis, Pengguna, Pesanan, Produk, Ulasan } from "@/lib/shared/types";
import { pakaiSupabase } from "./env";
import { HttpError } from "./http";
import { supabase } from "./supabase";

interface PetaTabel {
  users: Pengguna;
  products: Produk;
  orders: Pesanan;
  reviews: Ulasan;
  ingredients: Bahan;
  concentrations: Jenis;
  settings: BarisPengaturan;
}
export type NamaTabel = keyof PetaTabel;
type Baris<T extends NamaTabel> = PetaTabel[T];

interface Skema {
  /** Nama file JSON (mode tanpa Supabase). */
  file: string;
  /** [nama di TypeScript, nama kolom di database] */
  kolom: [string, string][];
  /** Urutan tampil: [kolom database, naik?] */
  urut: [string, boolean][];
  /** Tabel punya kolom "urutan" (urutan bisa diatur, mis. katalog). */
  urutan?: boolean;
}

const SKEMA: Record<NamaTabel, Skema> = {
  users: {
    file: "users.json",
    kolom: [["id", "id"], ["nama", "nama"], ["telepon", "telepon"], ["username", "username"], ["email", "email"], ["googleId", "google_id"],
      ["password", "password"], ["alamat", "alamat"],
      ["favorit", "favorit"], ["racikan", "racikan"], ["versiSesi", "versi_sesi"], ["dibuat", "dibuat"]],
    urut: [["dibuat", true]],
  },
  products: {
    file: "products.json",
    kolom: [["id", "id"], ["nama", "nama"], ["keluarga", "keluarga"], ["gender", "gender"], ["deskripsi", "deskripsi"],
      ["notes", "notes"], ["konsentrasi", "konsentrasi"], ["botol", "botol"], ["varian", "varian"],
      ["terlaris", "terlaris"], ["baru", "baru"], ["foto", "foto"]],
    urut: [["urutan", true], ["id", true]],
    urutan: true,
  },
  orders: {
    file: "orders.json",
    kolom: [["id", "id"], ["userId", "user_id"], ["dibuat", "dibuat"], ["status", "status"], ["pelanggan", "pelanggan"],
      ["items", "items"], ["subtotal", "subtotal"], ["pengiriman", "pengiriman"], ["total", "total"],
      ["pembayaran", "pembayaran"], ["riwayat", "riwayat"], ["catatanAdmin", "catatan_admin"]],
    urut: [["dibuat", false]],
  },
  reviews: {
    file: "reviews.json",
    kolom: [["id", "id"], ["productId", "product_id"], ["orderId", "order_id"], ["nama", "nama"], ["rating", "rating"],
      ["teks", "teks"], ["ukuran", "ukuran"], ["dibuat", "dibuat"], ["tampil", "tampil"]],
    urut: [["dibuat", false]],
  },
  ingredients: {
    file: "bahan.json",
    kolom: [["id", "id"], ["nama", "nama"], ["lapisan", "lapisan"], ["warna", "warna"]],
    urut: [["urutan", true], ["id", true]],
    urutan: true,
  },
  concentrations: {
    file: "jenis.json",
    kolom: [["id", "id"], ["nama", "nama"], ["kadar", "kadar"], ["persen", "persen"], ["ketahanan", "ketahanan"], ["faktor", "faktor"]],
    urut: [["urutan", true], ["id", true]],
    urutan: true,
  },
  settings: {
    file: "pengaturan.json",
    kolom: [["id", "id"], ["isi", "isi"]],
    urut: [["id", true]],
  },
};

const keKolom = (t: NamaTabel, kunci: string) => SKEMA[t].kolom.find(([k]) => k === kunci)?.[1] ?? kunci;

/** Objek TypeScript → baris database (hanya kolom yang dikenal). */
function keBaris(t: NamaTabel, o: object): Record<string, unknown> {
  const baris: Record<string, unknown> = {};
  for (const [k, c] of SKEMA[t].kolom) if (k in o) baris[c] = (o as Record<string, unknown>)[k] ?? null;
  return baris;
}

/** Baris database → objek TypeScript (kolom kosong dibuang). */
function dariBaris<T extends NamaTabel>(t: T, row: Record<string, unknown>): Baris<T> {
  const o: Record<string, unknown> = {};
  for (const [k, c] of SKEMA[t].kolom) if (row[c] !== null && row[c] !== undefined) o[k] = row[c];
  return o as unknown as Baris<T>;
}

/** Pesan error yang jelas kalau tabel belum dibuat atau kunci salah. Error mentah tidak dikirim ke browser. */
function terjemahkan(e: { code?: string; message?: string }): Error {
  console.error("Supabase:", e.code, e.message);
  if (e.code === "PGRST205" || e.code === "42P01")
    return new HttpError(500, "Tabel database belum dibuat. Jalankan supabase/schema.sql di Supabase SQL Editor.");
  if (e.code === "23505") return new HttpError(409, "Data sudah ada.");
  if (/Invalid API key|JWT/i.test(e.message ?? "")) return new HttpError(500, "Kunci Supabase salah. Periksa SUPABASE_SERVICE_ROLE_KEY di .env.");
  return new HttpError(500, "Terjadi kesalahan pada database. Coba lagi.");
}

// =====================================================================
// Mode file JSON
// =====================================================================
const FOLDER_DATA = path.join(process.cwd(), "data");
let antrean: Promise<unknown> = Promise.resolve();

async function bacaFile<T extends NamaTabel>(t: T): Promise<Baris<T>[]> {
  try {
    return JSON.parse(await fs.readFile(path.join(FOLDER_DATA, SKEMA[t].file), "utf8"));
  } catch {
    return [];
  }
}
/** Ubah isi file secara berurutan supaya dua perubahan bersamaan tidak saling menimpa. */
function ubahFile<T extends NamaTabel, R>(t: T, fn: (list: Baris<T>[]) => R | Promise<R>): Promise<R> {
  const jalan = antrean.then(async () => {
    const list = await bacaFile(t);
    const hasil = await fn(list);
    await fs.mkdir(FOLDER_DATA, { recursive: true });
    await fs.writeFile(path.join(FOLDER_DATA, SKEMA[t].file), JSON.stringify(list, null, 2));
    return hasil;
  });
  antrean = jalan.catch(() => {});
  return jalan;
}
function urutkan<T extends NamaTabel>(t: T, list: Baris<T>[]) {
  const kunci = SKEMA[t].urut.filter(([c]) => c !== "urutan");
  if (SKEMA[t].urutan) return list; // urutan file = urutan tampil
  return [...list].sort((a, b) => {
    for (const [c, naik] of kunci) {
      const k = SKEMA[t].kolom.find(([, x]) => x === c)?.[0] ?? c;
      const va = String((a as unknown as Record<string, unknown>)[k] ?? ""), vb = String((b as unknown as Record<string, unknown>)[k] ?? "");
      if (va !== vb) return (va < vb ? -1 : 1) * (naik ? 1 : -1);
    }
    return 0;
  });
}

// =====================================================================
// Fungsi yang dipakai API
// =====================================================================

/** Semua baris, bisa difilter satu kolom (mis. { userId: "USR-..." }). */
export async function semua<T extends NamaTabel>(t: T, filter?: Partial<Record<keyof Baris<T> & string, string>>): Promise<Baris<T>[]> {
  const [kunci, nilai] = Object.entries(filter ?? {})[0] ?? [];
  if (!pakaiSupabase) {
    const list = urutkan(t, await bacaFile(t));
    return kunci ? list.filter((x) => (x as unknown as Record<string, unknown>)[kunci] === nilai) : list;
  }
  let q = supabase().from(t).select("*");
  if (kunci) q = q.eq(keKolom(t, kunci), nilai as string);
  for (const [c, naik] of SKEMA[t].urut) q = q.order(c, { ascending: naik });
  const { data, error } = await q;
  if (error) throw terjemahkan(error);
  return (data ?? []).map((r) => dariBaris(t, r));
}

export async function satu<T extends NamaTabel>(t: T, id: string): Promise<Baris<T> | null> {
  if (!pakaiSupabase) return (await bacaFile(t)).find((x) => x.id === id) ?? null;
  const { data, error } = await supabase().from(t).select("*").eq("id", id).maybeSingle();
  if (error) throw terjemahkan(error);
  return data ? dariBaris(t, data) : null;
}

/** Tambah baris baru. Melempar HttpError 409 bila id/kolom unik sudah dipakai. */
export async function tambah<T extends NamaTabel>(t: T, baris: Baris<T>): Promise<Baris<T>> {
  if (!pakaiSupabase) {
    return ubahFile(t, (list) => {
      if (list.some((x) => x.id === baris.id)) throw new HttpError(409, "Data sudah ada.");
      list.push(baris);
      return baris;
    });
  }
  const isi = keBaris(t, baris);
  if (SKEMA[t].urutan) {
    const { data } = await supabase().from(t).select("urutan").order("urutan", { ascending: false }).limit(1);
    isi.urutan = ((data?.[0]?.urutan as number | undefined) ?? -1) + 1;
  }
  const { data, error } = await supabase().from(t).insert(isi).select("*").single();
  if (error) throw terjemahkan(error);
  return dariBaris(t, data);
}

/**
 * Baca satu baris, ubah lewat `fn`, lalu simpan. Mengembalikan baris baru, atau null bila tidak ada.
 * `fn` boleh melempar HttpError untuk membatalkan perubahan.
 */
export async function perbarui<T extends NamaTabel>(t: T, id: string, fn: (x: Baris<T>) => void | Promise<void>): Promise<Baris<T> | null> {
  if (!pakaiSupabase) {
    return ubahFile(t, async (list) => {
      const x = list.find((y) => y.id === id);
      if (!x) return null;
      await fn(x);
      return x;
    });
  }
  const x = await satu(t, id);
  if (!x) return null;
  await fn(x);
  const { id: _id, ...isi } = keBaris(t, x);
  const { data, error } = await supabase().from(t).update(isi).eq("id", id).select("*").maybeSingle();
  if (error) throw terjemahkan(error);
  return data ? dariBaris(t, data) : null;
}

export async function hapus<T extends NamaTabel>(t: T, id: string): Promise<Baris<T> | null> {
  if (!pakaiSupabase) {
    return ubahFile(t, (list) => {
      const i = list.findIndex((x) => x.id === id);
      return i >= 0 ? list.splice(i, 1)[0] : null;
    });
  }
  const { data, error } = await supabase().from(t).delete().eq("id", id).select("*").maybeSingle();
  if (error) throw terjemahkan(error);
  return data ? dariBaris(t, data) : null;
}

/** Ganti seluruh isi tabel kecil (bahan & jenis parfum) sesuai urutan daftar. */
export async function gantiSemua<T extends NamaTabel>(t: T, list: Baris<T>[]): Promise<void> {
  if (!pakaiSupabase) {
    await ubahFile(t, (lama) => {
      lama.splice(0, lama.length, ...list);
    });
    return;
  }
  const db = supabase();
  const baris = list.map((x, i) => ({ ...keBaris(t, x), ...(SKEMA[t].urutan ? { urutan: i } : {}) }));
  if (baris.length) {
    const { error } = await db.from(t).upsert(baris, { onConflict: "id" });
    if (error) throw terjemahkan(error);
  }
  const ids = list.map((x) => x.id);
  const { error } = ids.length
    ? await db.from(t).delete().not("id", "in", `(${ids.map((x) => `"${x.replace(/"/g, "")}"`).join(",")})`)
    : await db.from(t).delete().neq("id", "");
  if (error) throw terjemahkan(error);
}

/** Cek koneksi (dipakai /api/status). */
export async function cekKoneksi() {
  await semua("concentrations");
}
