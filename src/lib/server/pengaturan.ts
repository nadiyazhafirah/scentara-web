// Pengaturan toko yang diubah admin: wilayah & tarif ongkir, serta rekening tujuan transfer.
// Disimpan sebagai satu baris (id "toko") di tabel settings; bila belum ada, dipakai nilai awal.
import "server-only";
import { KURIR, REKENING, TARIF_BAWAAN } from "@/lib/shared/pengiriman";
import { HARGA_RACIK_BAWAAN } from "@/lib/shared/opsi";
import type { HargaRacik, PengaturanToko, Rekening, TarifKirim, Wilayah } from "@/lib/shared/types";
import { satu, tambah, perbarui } from "./db";
import { HttpError, slug, teks } from "./http";

const ID = "toko";
export const BAWAAN: PengaturanToko = { tarif: TARIF_BAWAAN, rekening: REKENING, hargaRacik: HARGA_RACIK_BAWAAN };

// Tidak disimpan di memori: halaman dan API di Next.js bisa berjalan di modul terpisah,
// jadi cache di satu tempat tidak ikut terhapus saat admin menyimpan perubahan.
export async function ambilPengaturan(): Promise<PengaturanToko> {
  const baris = await satu("settings", ID).catch(() => null); // tabel belum dibuat: pakai nilai awal
  if (!baris?.isi?.tarif?.wilayah?.length) return BAWAAN;
  return { ...BAWAAN, ...baris.isi, hargaRacik: { ...HARGA_RACIK_BAWAAN, ...(baris.isi.hargaRacik ?? {}) } };
}

const obj = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const daftar = (v: unknown) => (Array.isArray(v) ? v : []);

/** Periksa semua isian admin supaya ongkir & checkout tidak rusak. */
export function bersihkanPengaturan(b: unknown): PengaturanToko {
  const t = obj(obj(b).tarif);
  const wilayahMentah = daftar(t.wilayah);
  if (wilayahMentah.length < 1 || wilayahMentah.length > 30) throw new HttpError(400, "Isi 1 sampai 30 wilayah pengiriman.");
  const dipakai = new Set<string>();
  const wilayah: Wilayah[] = wilayahMentah.map((w, i) => {
    const nama = teks(obj(w).nama, 60);
    if (nama.length < 2) throw new HttpError(400, `Nama wilayah baris ${i + 1} masih kosong.`);
    // id lama dipertahankan supaya pesanan & pilihan pembeli tetap cocok
    let id = slug(teks(obj(w).id, 60)) || slug(nama) || `wilayah-${i + 1}`;
    for (let n = 2; dipakai.has(id); n++) id = `${slug(nama)}-${n}`;
    dipakai.add(id);
    return { id, nama, cod: Boolean(obj(w).cod) };
  });
  const kurirMentah = daftar(t.kurir);
  const kurir = KURIR.map((bawaan, k) => {
    const x = obj(kurirMentah[k]);
    const tarif = wilayah.map((_, i) => {
      const n = Math.round(Number(daftar(x.tarif)[i] ?? 0));
      if (!(n >= 0 && n <= 2_000_000)) throw new HttpError(400, "Tarif per kg harus antara Rp0 dan Rp2.000.000.");
      return n;
    });
    const estimasi = wilayah.map((_, i) => teks(daftar(x.estimasi)[i], 12));
    return { id: bawaan.id, nama: teks(x.nama, 30) || bawaan.nama, tarif, estimasi };
  });
  if (wilayah.some((_, i) => kurir.every((k) => k.tarif[i] <= 0)))
    throw new HttpError(400, "Setiap wilayah harus punya minimal satu layanan dengan tarif lebih dari Rp0.");

  const rekening: Rekening[] = daftar(obj(b).rekening).slice(0, 5).map((r, i) => {
    const bank = teks(obj(r).bank, 30), nomor = teks(obj(r).nomor, 30).replace(/[^\d -]/g, ""), atasNama = teks(obj(r).atasNama, 60);
    if (!bank || nomor.replace(/\D/g, "").length < 5 || !atasNama) throw new HttpError(400, `Lengkapi rekening baris ${i + 1} (bank, nomor, atas nama).`);
    return { bank, nomor, atasNama };
  });
  if (!rekening.length) throw new HttpError(400, "Isi minimal satu rekening tujuan transfer.");

  const h = obj(obj(b).hargaRacik);
  const angka = (v: unknown, bawaan: number, maks: number, nama: string) => {
    const n = v === undefined || v === "" ? bawaan : Math.round(Number(v));
    if (!(n >= 0 && n <= maks)) throw new HttpError(400, `${nama} harus antara Rp0 dan Rp${maks.toLocaleString("id-ID")}.`);
    return n;
  };
  const hargaRacik: HargaRacik = {
    bibitPerMl: angka(h.bibitPerMl, HARGA_RACIK_BAWAAN.bibitPerMl, 1_000_000, "Harga bibit per ml"),
    alkoholPerMl: angka(h.alkoholPerMl, HARGA_RACIK_BAWAAN.alkoholPerMl, 100_000, "Harga alkohol per ml"),
    jasaRacik: angka(h.jasaRacik, HARGA_RACIK_BAWAAN.jasaRacik, 5_000_000, "Jasa racik"),
    labelNama: angka(h.labelNama, HARGA_RACIK_BAWAAN.labelNama, 1_000_000, "Biaya label nama"),
    hargaMinimal: angka(h.hargaMinimal, HARGA_RACIK_BAWAAN.hargaMinimal, 10_000_000, "Harga minimal racikan"),
  };
  return { tarif: { wilayah, kurir } satisfies TarifKirim, rekening, hargaRacik };
}

export async function simpanPengaturan(isi: PengaturanToko) {
  const ada = await perbarui("settings", ID, (x) => {
    x.isi = isi;
  });
  if (!ada) await tambah("settings", { id: ID, isi });
  return isi;
}
