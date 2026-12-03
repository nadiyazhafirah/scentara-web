// Ongkos kirim dan metode pembayaran.
// Tarif di file ini hanya nilai AWAL (perkiraan). Admin bisa mengubah wilayah, tarif per kg,
// estimasi, dan nomor rekening di halaman Admin → tab Toko (disimpan di tabel settings).
import type { Ekspedisi, HasilOngkir, LayananKirim, MetodeBayar, Rekening, TarifKirim, Wilayah } from "./types";

export const WILAYAH: Wilayah[] = [
  { id: "sumbar", nama: "Sumatera Barat", cod: false },
  { id: "sumatera", nama: "Sumatera lainnya (Aceh s.d. Lampung, Riau & Kep. Riau, Babel)", cod: false },
  { id: "jabar-dki-banten", nama: "Jawa Barat, DKI Jakarta & Banten", cod: false },
  { id: "jateng-diy-jatim", nama: "Jawa Tengah, DI Yogyakarta & Jawa Timur", cod: false },
  { id: "bali-nusra", nama: "Bali & Nusa Tenggara", cod: false },
  { id: "kalimantan", nama: "Kalimantan", cod: false },
  { id: "sulawesi", nama: "Sulawesi", cod: false },
  { id: "maluku-papua", nama: "Maluku & Papua", cod: false },
];

/** Tarif per kg untuk tiap wilayah (urutan sama dengan WILAYAH) dan estimasi hari. */
export const KURIR: LayananKirim[] = [
  { id: "hemat", nama: "Hemat", tarif: [8000, 12000, 18000, 20000, 24000, 24000, 26000, 40000], estimasi: ["1-2", "2-4", "3-5", "4-6", "5-7", "5-7", "5-7", "7-12"] },
  { id: "reguler", nama: "Reguler", tarif: [11000, 16000, 24000, 26000, 30000, 30000, 33000, 52000], estimasi: ["1", "2-3", "2-4", "3-4", "3-5", "3-5", "3-5", "5-8"] },
  { id: "ekspres", nama: "Ekspres", tarif: [20000, 28000, 40000, 44000, 50000, 50000, 55000, 85000], estimasi: ["1", "1-2", "1-2", "2", "2", "2", "2-3", "2-4"] },
];

/** Berat kotor per botol (kg), termasuk kotak; ditambah bubble wrap per paket. */
const BERAT_BOTOL: Record<number, number> = { 2: 0.05, 10: 0.1, 30: 0.25, 50: 0.35, 100: 0.5 };
const BERAT_KEMASAN = 0.2;

export interface BarangKirim {
  ukuran?: number | string;
  qty?: number | string;
}

export function beratPaket(items: BarangKirim[] = []) {
  const kg = items.reduce((s, i) => s + (BERAT_BOTOL[Number(i.ukuran)] ?? 0.35) * Math.max(1, Number(i.qty) || 1), BERAT_KEMASAN);
  return Math.round(kg * 100) / 100;
}

/** Ekspedisi yang bisa dipilih pembeli (dicatat di pesanan; tarif dari wilayah + layanan). */
export const EKSPEDISI: Ekspedisi[] = [
  { id: "jne", nama: "JNE" },
  { id: "jnt", nama: "J&T Express" },
  { id: "sicepat", nama: "SiCepat" },
];

/** Pesanan baru tanpa hitungan ongkir (ongkir dikonfirmasi admin). Pesanan lama tetap punya wilayah & ongkir. */
export const ongkirMenyusul = (p: { wilayah?: string; ongkir?: number } | null | undefined) => Boolean(p) && !p!.wilayah && !p!.ongkir;

export const TARIF_BAWAAN: TarifKirim = { wilayah: WILAYAH, kurir: KURIR };

/** Kurir menagih per kg dengan pembulatan ke atas (minimal 1 kg, toleransi 0,3 kg). */
export function opsiOngkir(items: BarangKirim[], wilayahId: unknown, tarif: TarifKirim = TARIF_BAWAAN): HasilOngkir | null {
  const w = tarif.wilayah.findIndex((x) => x.id === wilayahId);
  if (w < 0) return null;
  const berat = beratPaket(items);
  const kgTagih = Math.max(1, Math.ceil(berat - 0.3));
  return {
    berat,
    kgTagih,
    pilihan: tarif.kurir
      .filter((k) => (k.tarif[w] ?? 0) > 0) // tarif 0 = layanan tidak tersedia ke wilayah ini
      .map((k) => ({ id: k.id, nama: k.nama, ongkir: k.tarif[w] * kgTagih, estimasi: `${k.estimasi[w] || "-"} hari` })),
  };
}

export const METODE_BAYAR: MetodeBayar[] = [
  { id: "transfer", nama: "Transfer bank", ket: "DP 50% sekarang, pelunasan 50% sebelum pesanan dikirim." },
  // COD dinonaktifkan (permintaan pemilik toko). Kode tampilan COD tetap ada untuk pesanan lama.
];

/** Rekening awal (contoh). Ganti dengan rekening toko di halaman Admin → tab Toko. */
export const REKENING: Rekening[] = [
  { bank: "BCA", nomor: "1234567890", atasNama: "Scentara (contoh)" },
  { bank: "Mandiri", nomor: "1300012345678", atasNama: "Scentara (contoh)" },
];
