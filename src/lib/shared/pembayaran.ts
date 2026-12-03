// Alur pembayaran.
// - Parfum katalog (siap pakai) dibayar penuh saat memesan.
// - Racikan custom cukup DP 50%: DP → pesanan diracik → pelunasan sebelum dikirim (atau tunai ke kurir bila COD).
// - Pesanan campuran: bagian katalog dibayar penuh, bagian custom (beserta ongkir & biaya) DP 50%.
// "dp" = yang dibayar di awal; bila sisa 0 berarti pesanan dibayar lunas di muka.
import type { MetodeBayar, Pembayaran, StatusBayar } from "./types";

export const PERSEN_DP = 50;

/** Batas bayar pertama (penuh/DP) sejak pesanan dibuat. Lewat dari ini tanpa bukti transfer → pesanan batal otomatis. */
export const BATAS_BAYAR_JAM = 24;
export const batasBayar = (dibuat: string) => new Date(dibuat).getTime() + BATAS_BAYAR_JAM * 3600_000;
/** Pesanan belum dibayar sama sekali (tanpa bukti yang sedang dicek) dan sudah lewat batas bayar. */
export const lewatBatasBayar = (o: { status: string; dibuat: string; pembayaran: { status: string } | null }, kini = Date.now()) =>
  o.status === "Menunggu konfirmasi" && o.pembayaran?.status === "Menunggu DP" && kini > batasBayar(o.dibuat);

export const STATUS_BAYAR = {
  MENUNGGU_DP: "Menunggu DP",
  CEK_DP: "Verifikasi DP",
  DP_DITERIMA: "DP diterima",
  CEK_PELUNASAN: "Verifikasi pelunasan",
  LUNAS: "Lunas",
} as const satisfies Record<string, StatusBayar>;

/**
 * Tagihan awal dan sisa. `katalog` & `custom` = subtotal tiap jenis barang, `lainnya` = ongkir + biaya - potongan.
 * Tanpa racikan custom semuanya dibayar penuh. DP dibulatkan ke atas ke ratusan rupiah supaya mudah ditransfer.
 */
export function hitungTagihan(katalog: number, custom: number, lainnya: number) {
  const total = katalog + custom + lainnya;
  if (custom <= 0) return { dp: total, sisa: 0 };
  const dp = katalog + Math.ceil(((custom + lainnya) * PERSEN_DP) / 100 / 100) * 100;
  return { dp: Math.min(dp, total), sisa: Math.max(0, total - dp) };
}

/** Subtotal barang katalog dan custom dari daftar item (harga × qty). */
export function bagiSubtotal(items: { tipe: string; harga: number; qty: number; subtotal?: number }[]) {
  let katalog = 0, custom = 0;
  for (const i of items) {
    const n = i.subtotal ?? i.harga * i.qty;
    if (i.tipe === "custom") custom += n; else katalog += n;
  }
  return { katalog, custom };
}

export function buatPembayaran(metode: MetodeBayar, tagihan: { dp: number; sisa: number }): Pembayaran {
  return { metode: metode.id, nama: metode.nama, biaya: metode.biaya ?? 0, dp: tagihan.dp, sisa: tagihan.sisa, status: STATUS_BAYAR.MENUNGGU_DP };
}

/** Pesanan dibayar penuh di muka (tanpa DP). */
export const bayarPenuh = (pb: { sisa: number } | null | undefined) => Boolean(pb) && pb!.sisa <= 0;

/** Teks status untuk pembeli/admin: pesanan bayar penuh tidak memakai kata "DP". */
export function teksStatusBayar(pb: { status: string; sisa: number } | null | undefined) {
  if (!pb) return "-";
  if (!bayarPenuh(pb)) return pb.status;
  return ({ "Menunggu DP": "Menunggu pembayaran", "Verifikasi DP": "Verifikasi pembayaran" } as Record<string, string>)[pb.status] ?? pb.status;
}

/** Tahap yang sedang menunggu bukti transfer dari pembeli. */
export function tahapUnggah(pb: Pembayaran | null | undefined): "dp" | "pelunasan" | null {
  if (!pb) return null;
  if (pb.status === STATUS_BAYAR.MENUNGGU_DP) return "dp";
  if (pb.status === STATUS_BAYAR.DP_DITERIMA && pb.metode === "transfer") return "pelunasan";
  return null;
}

/** Pembeli mengunggah bukti. Mengembalikan pesan error, atau null jika berhasil. Mengubah `pb`. */
export function terimaBukti(pb: Pembayaran, namaFile: string, waktu: string): string | null {
  const tahap = tahapUnggah(pb);
  if (!tahap) return pb.status === STATUS_BAYAR.LUNAS ? "Pembayaran pesanan ini sudah lunas." : "Saat ini belum ada pembayaran yang perlu diunggah.";
  if (tahap === "dp") Object.assign(pb, { status: STATUS_BAYAR.CEK_DP, buktiDp: namaFile, dpDiunggah: waktu, alasanTolak: undefined });
  else Object.assign(pb, { status: STATUS_BAYAR.CEK_PELUNASAN, buktiPelunasan: namaFile, pelunasanDiunggah: waktu, alasanTolak: undefined });
  return null;
}

export type AksiBayar = "terima" | "tolak" | "lunas";

/**
 * Admin: "terima" bukti yang sedang dicek, "tolak" bukti, atau "lunas" (tandai lunas manual).
 * Mengembalikan { error } atau { konfirmasi: true } bila pesanan sebaiknya otomatis Dikonfirmasi.
 */
export function aksiAdmin(pb: Pembayaran, aksi: unknown, alasan: unknown, waktu: string): { error?: string; konfirmasi?: boolean } {
  if (aksi === "lunas") {
    Object.assign(pb, { status: STATUS_BAYAR.LUNAS, lunasPada: waktu, alasanTolak: undefined });
    return { konfirmasi: true };
  }
  if (aksi === "terima") {
    if (pb.status === STATUS_BAYAR.CEK_DP) {
      // Pesanan bayar penuh langsung lunas begitu buktinya diterima
      Object.assign(pb, bayarPenuh(pb) ? { status: STATUS_BAYAR.LUNAS, dpDiterima: waktu, lunasPada: waktu } : { status: STATUS_BAYAR.DP_DITERIMA, dpDiterima: waktu });
      return { konfirmasi: true };
    }
    if (pb.status === STATUS_BAYAR.CEK_PELUNASAN) {
      Object.assign(pb, { status: STATUS_BAYAR.LUNAS, lunasPada: waktu });
      return {};
    }
    return { error: "Tidak ada bukti yang menunggu verifikasi." };
  }
  if (aksi === "tolak") {
    const teks = String(alasan ?? "").slice(0, 300) || "Bukti transfer tidak sesuai, mohon upload ulang.";
    if (pb.status === STATUS_BAYAR.CEK_DP) {
      Object.assign(pb, { status: STATUS_BAYAR.MENUNGGU_DP, alasanTolak: teks });
      return {};
    }
    if (pb.status === STATUS_BAYAR.CEK_PELUNASAN) {
      Object.assign(pb, { status: STATUS_BAYAR.DP_DITERIMA, alasanTolak: teks });
      return {};
    }
    return { error: "Tidak ada bukti yang menunggu verifikasi." };
  }
  return { error: "Aksi tidak dikenal." };
}

/** Pesanan COD selesai = sisa sudah dibayar ke kurir. */
export function saatSelesai(pb: Pembayaran | null, waktu: string) {
  if (pb?.metode === "cod" && pb.status === STATUS_BAYAR.DP_DITERIMA) Object.assign(pb, { status: STATUS_BAYAR.LUNAS, lunasPada: waktu });
}

/** Kelas warna label status pembayaran. */
export const kelasStatusBayar = (s: string) =>
  ({ Lunas: "st-done", "Verifikasi DP": "st-proc", "Verifikasi pelunasan": "st-proc", "DP diterima": "st-ok" } as Record<string, string>)[s] ?? "st-wait";
