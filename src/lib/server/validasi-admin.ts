// Validasi data yang diisi admin: produk katalog, bahan racik, jenis parfum.
// Semua kolom diperiksa supaya katalog tidak rusak oleh input yang salah.
import "server-only";
import { BOTTLE_SHAPES, BOTTLE_SIZES, LAPISAN, jenisBawaan } from "@/lib/shared/opsi";
import type { Bahan, Gender, Jenis, Lapisan, Produk } from "@/lib/shared/types";
import { HttpError, slug, teks, type Body } from "./http";

const daftar = (v: unknown) =>
  (Array.isArray(v) ? v : String(v ?? "").split(",")).map((x) => teks(x, 60)).filter(Boolean).slice(0, 8);

const obj = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});

export const WARNA_HEX = /^#[0-9a-f]{6}$/i;

export function bersihkanProduk(b: Body, jenis: Jenis[], lama?: Produk): Omit<Produk, "id"> {
  const nama = teks(b.nama, 60);
  if (!nama) throw new HttpError(400, "Nama produk wajib diisi.");
  const varian = (Array.isArray(b.varian) ? b.varian : [])
    .map((v) => ({ ukuran: Number(obj(v).ukuran), harga: Math.round(Number(obj(v).harga)) }))
    .filter((v) => BOTTLE_SIZES.some((s) => s.ml === v.ukuran) && v.harga > 0 && v.harga < 100_000_000)
    .sort((a, c) => a.ukuran - c.ukuran);
  if (!varian.length) throw new HttpError(400, "Isi minimal satu ukuran beserta harganya.");
  const n = obj(b.notes);
  const notes = { top: daftar(n.top), heart: daftar(n.heart), base: daftar(n.base) };
  if (!notes.top.length && !notes.heart.length && !notes.base.length)
    throw new HttpError(400, "Isi minimal satu aroma (top, heart, atau base).");
  const botol = obj(b.botol);
  return {
    nama,
    keluarga: teks(b.keluarga, 60) || "Lainnya",
    gender: (["unisex", "wanita", "pria"] as Gender[]).includes(b.gender as Gender) ? (b.gender as Gender) : "unisex",
    deskripsi: teks(b.deskripsi, 400),
    notes,
    konsentrasi: jenis.some((c) => c.id === b.konsentrasi) ? String(b.konsentrasi) : jenisBawaan(jenis).id,
    botol: {
      bentuk: BOTTLE_SHAPES.some((s) => s.id === botol.bentuk) ? String(botol.bentuk) : "kotak-lebar",
      warna: WARNA_HEX.test(String(botol.warna ?? "")) ? String(botol.warna) : "#e8a15c",
    },
    varian,
    terlaris: Boolean(b.terlaris),
    baru: Boolean(b.baru),
    foto: lama?.foto ?? [], // foto diatur lewat endpoint foto
  };
}

export function bersihkanBahanAdmin(b: Body): Omit<Bahan, "id"> {
  const nama = teks(b.nama, 40);
  if (nama.length < 2) throw new HttpError(400, "Isi nama bahan (minimal 2 huruf).");
  if (!LAPISAN.includes(b.lapisan as Lapisan)) throw new HttpError(400, "Pilih lapisan: top, heart, atau base.");
  if (!WARNA_HEX.test(String(b.warna ?? ""))) throw new HttpError(400, "Pilih warna bahan.");
  return { nama, lapisan: b.lapisan as Lapisan, warna: String(b.warna).toLowerCase() };
}

export function bersihkanJenis(b: Body): Omit<Jenis, "id"> {
  const nama = teks(b.nama, 40);
  if (nama.length < 2) throw new HttpError(400, "Isi nama jenis parfum.");
  const persen = Math.round(Number(b.persen));
  if (!(persen >= 1 && persen <= 40)) throw new HttpError(400, "Kadar minyak wangi harus 1 sampai 40%.");
  // Pengali harga lama: tidak dipakai lagi untuk menghitung harga, hanya disimpan
  const f = Math.round(Number(b.faktor) * 100) / 100;
  const faktor = f >= 0.3 && f <= 5 ? f : 1;
  return { nama, kadar: teks(b.kadar, 20) || `${persen}%`, persen, ketahanan: teks(b.ketahanan, 20), faktor };
}

/** Id baru dari nama, ditambah -2, -3, ... bila sudah dipakai. */
export function idBaru(nama: string, list: { id: string }[], cadangan = "item") {
  const dasar = slug(nama) || cadangan;
  let id = dasar;
  for (let n = 2; list.some((x) => x.id === id); n++) id = `${dasar}-${n}`;
  return id;
}

export const namaSama = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
