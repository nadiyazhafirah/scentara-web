// Membuat pesanan: semua harga, ongkir, dan DP dihitung ulang di server (harga dari browser tidak dipercaya).
import "server-only";
import { BOTTLE_SHAPES, hitungHarga } from "@/lib/shared/opsi";
import { STATUS_BAYAR, bagiSubtotal, buatPembayaran, hitungTagihan, tahapUnggah } from "@/lib/shared/pembayaran";
import { HARGA_SAMPEL, ISI_SAMPEL_ML, JUMLAH_VARIAN_SAMPEL } from "@/lib/shared/racik-pintar";
import { EKSPEDISI, METODE_BAYAR, opsiOngkir } from "@/lib/shared/pengiriman";
import { tautanWa, teksPesananWa } from "@/lib/shared/pesan-wa";
import type { HasilLacak, ItemKeranjang, ItemPesanan, Pelanggan, Pesanan } from "@/lib/shared/types";
import { normTel } from "@/lib/shared/format";
import { perbarui, satu, semua, tambah } from "./db";
import { env } from "./env";
import { HttpError, teks, type Body } from "./http";
import { bahanDanJenis } from "./katalog";
import { ambilPengaturan } from "./pengaturan";
import { rapikanPesanan } from "./kedaluwarsa";
import { akunSaatIni, tautanInvoice } from "./sesi";

const jumlah = (q: unknown) => Math.min(20, Math.max(1, Math.round(Number(q) || 1)));

function bersihkanPelanggan(v: unknown): Pelanggan {
  const p = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const hasil = { nama: teks(p.nama, 60), telepon: teks(p.telepon, 20), alamat: teks(p.alamat, 300), catatan: teks(p.catatan, 300) };
  if (!hasil.nama || !hasil.telepon || !hasil.alamat) throw new HttpError(400, "Nama, nomor telepon, dan alamat wajib diisi.");
  return hasil;
}

export async function buatPesanan(body: Body, asal: string) {
  const pelanggan = bersihkanPelanggan(body.pelanggan);
  const items = Array.isArray(body.items) ? (body.items.slice(0, 30) as ItemKeranjang[]) : [];
  if (!items.length) throw new HttpError(400, "Keranjang masih kosong.");
  if (JSON.stringify(items).length > 90_000) throw new HttpError(413, "Isi keranjang terlalu besar.");

  const [products, { jenis }, { hargaRacik, tarif }] = await Promise.all([semua("products"), bahanDanJenis(), ambilPengaturan()]);
  const dihitung: ItemPesanan[] = items.map((it) => {
    const qty = jumlah(it.qty);
    if (it.tipe === "katalog") {
      const p = products.find((x) => x.id === it.productId);
      const v = p?.varian.find((x) => x.ukuran === Number(it.ukuran));
      if (!p || !v) throw new HttpError(400, "Produk di keranjang tidak ditemukan. Hapus lalu tambahkan lagi.");
      return { ...it, qty, nama: p.nama, ukuran: v.ukuran, harga: v.harga, subtotal: v.harga * qty };
    }
    if (it.tipe !== "custom") throw new HttpError(400, "Isi keranjang tidak valid.");
    if (it.paket === "sampel") {
      const varian = (Array.isArray(it.varian) ? it.varian : []).slice(0, JUMLAH_VARIAN_SAMPEL)
        .map((v) => ({ label: teks(v?.label, 40) || "Versi", formula: v?.formula }))
        .filter((v) => v.formula && Array.isArray(v.formula.top_notes));
      if (!varian.length) throw new HttpError(400, "Paket sampel tidak lengkap. Hapus lalu tambahkan lagi dari halaman Racik.");
      const rincian = [{ label: `Paket sampel ${varian.length} × ${ISI_SAMPEL_ML} ml`, harga: HARGA_SAMPEL }];
      // Satu paket per item: kode potongannya juga hanya bernilai satu paket
      return { ...it, paket: "sampel" as const, varian, qty: 1, ukuran: ISI_SAMPEL_ML, nama: teks(it.nama, 60) || "Paket sampel",
        harga: HARGA_SAMPEL, rincian, subtotal: HARGA_SAMPEL };
    }
    const h = hitungHarga({ ...(it.botol ?? {}), konsentrasi: it.konsentrasi }, jenis, hargaRacik);
    return { ...it, qty, nama: teks(it.nama, 60) || "Racikan custom", harga: h.total, rincian: h.rincian, subtotal: h.total * qty };
  });

  // Ongkir dihitung dari wilayah tujuan + layanan (tarif per kg dari Admin), ekspedisi dicatat sebagai pilihan pembeli
  const eks = EKSPEDISI.find((e) => e.id === body.ekspedisi);
  if (!eks) throw new HttpError(400, "Pilih ekspedisi pengiriman.");
  const hasilOngkir = opsiOngkir(dihitung, body.wilayah, tarif);
  if (!hasilOngkir) throw new HttpError(400, "Pilih wilayah tujuan pengiriman.");
  const layanan = hasilOngkir.pilihan.find((k) => k.id === body.layanan);
  if (!layanan) throw new HttpError(400, "Pilih layanan pengiriman.");
  const namaWilayah = tarif.wilayah.find((w) => w.id === body.wilayah)?.nama ?? "";
  const metode = METODE_BAYAR.find((m) => m.id === body.metodeBayar);
  if (!metode) throw new HttpError(400, "Pilih metode pembayaran.");
  const bagian = bagiSubtotal(dihitung);
  // COD = DP lalu sisa ke kurir; parfum katalog saja dibayar penuh, jadi tidak memakai COD
  if (metode.id === "cod" && bagian.custom <= 0) throw new HttpError(400, "Parfum koleksi dibayar penuh lewat transfer, jadi COD tidak tersedia.");

  const subtotal = dihitung.reduce((s, i) => s + i.subtotal, 0);
  const potongan = await cekKodeSampel(body.kodeSampel, pelanggan.telepon, dihitung, subtotal);
  const total = subtotal - (potongan?.nilai ?? 0) + layanan.ongkir + (metode.biaya ?? 0);
  const akun = await akunSaatIni();
  const dibuat = new Date().toISOString();
  const order: Pesanan = {
    id: "ORD-" + Date.now().toString(36).toUpperCase(),
    userId: akun?.id ?? null,
    dibuat,
    status: "Menunggu konfirmasi",
    pelanggan,
    items: dihitung,
    subtotal,
    pengiriman: { wilayah: namaWilayah, kurir: `${eks.nama} ${layanan.nama}`, estimasi: layanan.estimasi,
      berat: hasilOngkir.berat, kgTagih: hasilOngkir.kgTagih, ongkir: layanan.ongkir },
    total,
    pembayaran: { ...buatPembayaran(metode, hitungTagihan(bagian.katalog, bagian.custom, total - subtotal)), ...(potongan ? { potongan } : {}) },
    riwayat: [{ status: "Menunggu konfirmasi", waktu: dibuat }],
  };
  await tambah("orders", order);
  // Akun Google yang belum punya nomor WA: simpan nomor dari pesanan pertama (bila belum dipakai akun lain)
  const telAkun = normTel(pelanggan.telepon);
  if (akun && !akun.telepon && /^0\d{8,13}$/.test(telAkun) && !(await semua("users", { telepon: telAkun })).length)
    await perbarui("users", akun.id, (x) => { if (!x.telepon) x.telepon = telAkun; }).catch(() => null);

  // Pesan WhatsApp berisi detail pesanan (harga dari server)
  const teksWa = teksPesananWa(order, {
    urlLacak: `${asal}/lacak?id=${order.id}`,
    namaJenis: (id) => jenis.find((c) => c.id === id)?.nama ?? id ?? "",
    namaBentuk: (id) => BOTTLE_SHAPES.find((b) => b.id === id)?.nama ?? id ?? "",
  });
  return { id: order.id, status: order.status, total: order.total, pembayaran: order.pembayaran, waUrl: tautanWa(env.waAdmin, teksWa) };
}

/**
 * Kode sampel = nomor pesanan paket sampel. Berlaku sekali, untuk nomor WA yang sama,
 * setelah DP sampel diterima, dan hanya bila pesanan baru berisi botol racikan penuh.
 */
async function cekKodeSampel(kodeMentah: unknown, telepon: string, items: ItemPesanan[], subtotal: number) {
  const kode = teks(kodeMentah, 40).toUpperCase();
  if (!kode) return null;
  const penuh = items.filter((i) => i.tipe === "custom" && i.paket !== "sampel");
  if (!penuh.length) throw new HttpError(400, "Kode sampel hanya berlaku untuk pesanan botol racikan penuh.");
  const o = await satu("orders", kode);
  if (!o || normTel(o.pelanggan.telepon) !== normTel(telepon))
    throw new HttpError(400, "Kode sampel tidak ditemukan. Pastikan nomor WA sama dengan saat memesan sampel.");
  const sampel = o.items.filter((i) => i.paket === "sampel");
  if (!sampel.length) throw new HttpError(400, "Nomor pesanan itu bukan pesanan paket sampel.");
  const sudahBayar = [STATUS_BAYAR.DP_DITERIMA, STATUS_BAYAR.CEK_PELUNASAN, STATUS_BAYAR.LUNAS] as string[];
  if (o.status === "Dibatalkan" || !sudahBayar.includes(o.pembayaran?.status ?? ""))
    throw new HttpError(400, "Kode sampel bisa dipakai setelah pembayaran paket sampel diterima.");
  const semuaPesanan = await semua("orders");
  if (semuaPesanan.some((x) => x.pembayaran?.potongan?.kode === kode && x.status !== "Dibatalkan"))
    throw new HttpError(400, "Kode sampel ini sudah pernah dipakai.");
  const nilai = Math.min(HARGA_SAMPEL, penuh.reduce((t, i) => t + i.subtotal, 0), subtotal);
  return { kode, nilai };
}

/** Pesanan milik pembeli: nomor pesanan + nomor WA harus cocok. */
export async function cariPesananPembeli(id: unknown, telepon: unknown) {
  const tel = normTel(telepon);
  if (tel.length < 6) return null;
  const o = await satu("orders", String(id ?? "").trim().toUpperCase().slice(0, 40));
  return o && normTel(o.pelanggan.telepon) === tel ? rapikanPesanan(o) : null;
}

/** Data pesanan yang boleh dilihat pembelinya sendiri (Lacak & Pesanan saya). */
export async function ringkasLacak(o: Pesanan): Promise<HasilLacak> {
  const ulasan = await semua("reviews", { orderId: o.id });
  const pb = o.pembayaran;
  return {
    id: o.id, dibuat: o.dibuat, status: o.status, total: o.total, subtotal: o.subtotal, pengiriman: o.pengiriman,
    pembayaran: pb && {
      metode: pb.metode, nama: pb.nama, biaya: pb.biaya, dp: pb.dp, sisa: pb.sisa, status: pb.status,
      tahap: tahapUnggah(pb), alasanTolak: pb.alasanTolak, potongan: pb.potongan,
    },
    nama: o.pelanggan.nama,
    riwayat: o.riwayat?.length ? o.riwayat : [{ status: o.status, waktu: o.dibuat }],
    items: o.items.map((i) => ({
      tipe: i.tipe, paket: i.paket, nama: i.nama, ukuran: i.ukuran, qty: i.qty || 1, subtotal: i.subtotal, botol: i.botol, productId: i.productId,
      sudahDiulas: i.tipe === "katalog" && ulasan.some((r) => r.productId === i.productId),
    })),
    bisaDiulas: o.status === "Selesai",
    invoice: tautanInvoice(o.id),
  };
}

/** "Budi Santoso" → "Budi S." untuk ulasan publik. */
export const namaSingkat = (n: string) => {
  const k = String(n).trim().split(/\s+/);
  return k.length > 1 ? `${k[0]} ${k[k.length - 1][0]}.` : k[0];
};
