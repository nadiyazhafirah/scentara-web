// Perhitungan laporan penjualan dari daftar pesanan (dipakai tab Laporan di admin).
import type { Pesanan } from "./types";

export type JenisPeriode = "hari" | "7" | "30" | "bulan" | "semua" | "rentang";
export interface Periode {
  jenis: JenisPeriode;
  /** yyyy-mm-dd, hanya untuk "rentang" */
  dari?: string;
  sampai?: string;
  /** id metode pembayaran (mis. "transfer"); kosong = semua metode */
  metode?: string;
}

export interface TitikGrafik {
  kunci: string;
  label: string;
  omzet: number;
  pesanan: number;
}

export interface BarisTerlaris {
  nama: string;
  qty: number;
  omzet: number;
}

export interface Laporan {
  mulai: Date;
  akhir: Date;
  pesanan: Pesanan[];
  sah: Pesanan[];
  batal: number;
  omzet: number;
  uangMasuk: number;
  belumDibayar: number;
  rataRata: number;
  botol: number;
  grafik: TitikGrafik[];
  perBulan: boolean;
  terlaris: BarisTerlaris[];
  katalog: { qty: number; omzet: number };
  custom: { qty: number; omzet: number };
  perUkuran: { ukuran: number; qty: number }[];
}

const awalHari = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const tambahHari = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const kunciHari = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const kunciBulan = (d: Date) => kunciHari(d).slice(0, 7);

/** Rentang waktu [mulai, akhir) sebuah periode, dalam zona waktu browser. */
export function rentangPeriode(p: Periode, orders: Pesanan[], sekarang = new Date()): { mulai: Date; akhir: Date } {
  const besok = tambahHari(awalHari(sekarang), 1);
  switch (p.jenis) {
    case "hari": return { mulai: awalHari(sekarang), akhir: besok };
    case "7": return { mulai: tambahHari(besok, -7), akhir: besok };
    case "30": return { mulai: tambahHari(besok, -30), akhir: besok };
    case "bulan": return { mulai: new Date(sekarang.getFullYear(), sekarang.getMonth(), 1), akhir: besok };
    case "rentang": {
      const dari = p.dari ? new Date(p.dari + "T00:00:00") : tambahHari(besok, -30);
      const sampai = p.sampai ? tambahHari(new Date(p.sampai + "T00:00:00"), 1) : besok;
      return dari < sampai ? { mulai: dari, akhir: sampai } : { mulai: tambahHari(sampai, -1), akhir: tambahHari(dari, 1) };
    }
    default: {
      const pertama = orders.reduce((m, o) => Math.min(m, +new Date(o.dibuat)), +sekarang);
      return { mulai: awalHari(new Date(pertama)), akhir: besok };
    }
  }
}

/** Uang yang benar-benar sudah diterima toko untuk satu pesanan. */
export function sudahDibayar(o: Pesanan): number {
  if (o.status === "Dibatalkan") return 0;
  const b = o.pembayaran;
  if (!b) return o.status === "Selesai" ? o.total : 0;
  if (b.status === "Lunas") return o.total;
  if (b.metode === "cod") return o.status === "Selesai" ? o.total : 0;
  if (b.status === "DP diterima" || b.status === "Verifikasi pelunasan") return b.dp || 0;
  return 0;
}

export function buatLaporan(orders: Pesanan[], p: Periode, sekarang = new Date()): Laporan {
  const { mulai, akhir } = rentangPeriode(p, orders, sekarang);
  const pesanan = orders
    .filter((o) => { const t = new Date(o.dibuat); return t >= mulai && t < akhir && (!p.metode || o.pembayaran?.metode === p.metode); })
    .sort((a, b) => +new Date(a.dibuat) - +new Date(b.dibuat));
  const sah = pesanan.filter((o) => o.status !== "Dibatalkan");
  const omzet = sah.reduce((s, o) => s + o.total, 0);
  const uangMasuk = sah.reduce((s, o) => s + sudahDibayar(o), 0);
  const items = sah.flatMap((o) => o.items);

  // Grafik: per hari, atau per bulan bila rentangnya lebih dari 62 hari
  const hari = Math.round((+akhir - +mulai) / 864e5);
  const perBulan = hari > 62;
  const grafik: TitikGrafik[] = [];
  const indeks = new Map<string, TitikGrafik>();
  for (let d = new Date(mulai); d < akhir; d = perBulan ? new Date(d.getFullYear(), d.getMonth() + 1, 1) : tambahHari(d, 1)) {
    const kunci = perBulan ? kunciBulan(d) : kunciHari(d);
    const t = { kunci, label: perBulan ? d.toLocaleDateString("id-ID", { month: "short", year: "2-digit" }) : d.toLocaleDateString("id-ID", { day: "numeric", month: "short" }), omzet: 0, pesanan: 0 };
    grafik.push(t); indeks.set(kunci, t);
  }
  for (const o of sah) {
    const d = new Date(o.dibuat);
    const t = indeks.get(perBulan ? kunciBulan(d) : kunciHari(d));
    if (t) { t.omzet += o.total; t.pesanan += 1; }
  }

  const peta = new Map<string, BarisTerlaris>();
  const katalog = { qty: 0, omzet: 0 }, custom = { qty: 0, omzet: 0 };
  const ukuran = new Map<number, number>();
  for (const it of items) {
    const q = it.qty || 1;
    const sub = it.subtotal ?? it.harga * q;
    const grup = it.tipe === "custom" ? custom : katalog;
    grup.qty += q; grup.omzet += sub;
    ukuran.set(it.ukuran, (ukuran.get(it.ukuran) || 0) + q);
    if (it.tipe === "katalog") {
      const k = it.productId || it.nama;
      const r = peta.get(k) || { nama: it.nama, qty: 0, omzet: 0 };
      r.qty += q; r.omzet += sub; peta.set(k, r);
    }
  }

  return {
    mulai, akhir, pesanan, sah,
    batal: pesanan.length - sah.length,
    omzet, uangMasuk,
    belumDibayar: Math.max(0, omzet - uangMasuk),
    rataRata: sah.length ? Math.round(omzet / sah.length) : 0,
    botol: katalog.qty + custom.qty,
    grafik, perBulan,
    terlaris: [...peta.values()].sort((a, b) => b.qty - a.qty || b.omzet - a.omzet).slice(0, 5),
    katalog, custom,
    perUkuran: [...ukuran.entries()].map(([u, qty]) => ({ ukuran: u, qty })).sort((a, b) => a.ukuran - b.ukuran),
  };
}

/** Isi file CSV (dibuka di Excel): satu baris per pesanan dalam periode. */
export function csvLaporan(l: Laporan): string {
  const sel = (v: unknown) => {
    const s = String(v ?? "");
    return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const kepala = ["No. pesanan", "Tanggal", "Pelanggan", "No. WA", "Status", "Status bayar", "Jenis", "Ekspedisi", "Item", "Jumlah botol", "Subtotal", "Ongkir", "Total", "Sudah dibayar", "Sisa"];
  const baris = l.pesanan.map((o) => {
    const dibayar = sudahDibayar(o);
    return [
      o.id,
      new Date(o.dibuat).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" }),
      o.pelanggan.nama, o.pelanggan.telepon, o.status, o.pembayaran?.status ?? "-",
      jenisPesanan(o), o.pengiriman?.kurir || "-",
      o.items.map((i) => `${i.nama} ${i.ukuran}ml x${i.qty || 1}`).join(", "),
      o.items.reduce((s, i) => s + (i.qty || 1), 0),
      o.subtotal, o.pengiriman?.ongkir ?? 0, o.total, dibayar, sisaTagihan(o),
    ];
  });
  const ringkas = [[], ["Ringkasan"], ["Omzet", l.omzet], ["Uang masuk", l.uangMasuk], ["Belum dibayar", l.belumDibayar], ["Pesanan sah", l.sah.length], ["Dibatalkan", l.batal]];
  return "﻿" + [kepala, ...baris, ...ringkas].map((r) => r.map(sel).join(";")).join("\r\n");
}

/** Sisa tagihan yang belum diterima toko (0 untuk pesanan batal). */
export const sisaTagihan = (o: Pesanan) => (o.status === "Dibatalkan" ? 0 : Math.max(0, o.total - sudahDibayar(o)));

/** Kelompok transaksi untuk filter tabel detail. */
export type KelompokTransaksi = "lunas" | "belum" | "batal";
export const kelompokTransaksi = (o: Pesanan): KelompokTransaksi =>
  o.status === "Dibatalkan" ? "batal" : sisaTagihan(o) === 0 ? "lunas" : "belum";

/** Jenis isi pesanan: katalog saja, custom saja, atau campuran. */
export function jenisPesanan(o: Pesanan) {
  const custom = o.items.some((i) => i.tipe === "custom"), katalog = o.items.some((i) => i.tipe !== "custom");
  return custom && katalog ? "Campuran" : custom ? "Custom" : "Katalog";
}

/** yyyy-mm-dd dalam zona waktu browser (untuk isian tanggal). */
export const isoTanggal = kunciHari;

/** Pilihan metode pembayaran untuk filter: metode yang aktif + metode lama yang masih ada di pesanan. */
export function daftarMetode(orders: Pesanan[], aktif: { id: string; nama: string }[]) {
  const peta = new Map(aktif.map((m) => [m.id, m.nama]));
  for (const o of orders) if (o.pembayaran?.metode && !peta.has(o.pembayaran.metode)) peta.set(o.pembayaran.metode, o.pembayaran.nama || o.pembayaran.metode);
  return [...peta.entries()].map(([id, nama]) => ({ id, nama }));
}
