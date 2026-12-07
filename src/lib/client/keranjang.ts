"use client";
// Keranjang belanja disimpan di browser. Harga di sini hanya tampilan: server menghitung ulang saat memesan.
import type { ItemKeranjang } from "@/lib/shared/types";
import { bacaLokal, tulisLokal, useNilaiLokal } from "./simpan-lokal";
import { toast } from "./toast";

const KUNCI = "aromakita-cart";
const KOSONG: ItemKeranjang[] = [];

export const ambilKeranjang = () => bacaLokal<ItemKeranjang[]>(KUNCI, KOSONG);
export const simpanKeranjang = (items: ItemKeranjang[]) => tulisLokal(KUNCI, items);
export const useKeranjang = () => useNilaiLokal<ItemKeranjang[]>(KUNCI, KOSONG);

export function tambahKeKeranjang(item: Omit<ItemKeranjang, "key" | "qty"> & { qty?: number }) {
  const key = Date.now().toString(36) + Math.random().toString(16).slice(2);
  simpanKeranjang([...ambilKeranjang(), { ...item, key, qty: item.qty ?? 1 }]);
  toast("Ditambahkan ke keranjang");
}

// "Beli sekarang": satu produk langsung ke checkout tanpa mengubah isi keranjang.
const KUNCI_BELI = "aromakita-beli-sekarang";
export const simpanBeliSekarang = (items: ItemKeranjang[]) => tulisLokal(KUNCI_BELI, items.length ? items : null);
export const useBeliSekarang = () => useNilaiLokal<ItemKeranjang[]>(KUNCI_BELI, KOSONG);

/** Simpan item untuk dibeli langsung, lalu buka halaman checkout khusus item itu. */
export function beliSekarang(item: Omit<ItemKeranjang, "key" | "qty"> & { qty?: number }) {
  const key = Date.now().toString(36) + Math.random().toString(16).slice(2);
  simpanBeliSekarang([{ ...item, key, qty: item.qty ?? 1 }]);
  // Fungsi biasa (bukan komponen) jadi tidak bisa memakai useRouter; muat ulang penuh juga menjamin checkout membaca item terbaru
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  location.href = "/keranjang?beli=1";
}

export const jumlahBotol = (items: ItemKeranjang[]) => items.reduce((s, i) => s + (i.qty || 1), 0);
