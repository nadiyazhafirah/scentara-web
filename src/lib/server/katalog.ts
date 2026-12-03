// Data toko yang sering dipakai: produk (dengan rating), bahan racik, dan jenis parfum.
import "server-only";
import { BAHAN_BAWAAN, JENIS_BAWAAN } from "@/lib/shared/opsi";
import type { Bahan, Jenis, ProdukPublik, RingkasanUlasan, UlasanSingkat } from "@/lib/shared/types";
import { semua } from "./db";

/** Rating & jumlah ulasan dihitung dari ulasan asli pembeli yang ditampilkan admin. */
export async function produkDenganRating(): Promise<ProdukPublik[]> {
  const [products, reviews] = await Promise.all([semua("products"), semua("reviews")]);
  return products.map((p) => {
    const r = reviews.filter((x) => x.productId === p.id && x.tampil !== false);
    const rata = r.length ? Math.round((r.reduce((s, x) => s + x.rating, 0) / r.length) * 100) / 100 : 0;
    return { ...p, foto: p.foto ?? [], rating: rata, ulasan: r.length };
  });
}

// Bahan & jenis parfum (dibaca langsung supaya perubahan admin langsung terlihat di semua halaman).
export async function bahanDanJenis(): Promise<{ bahan: Bahan[]; jenis: Jenis[] }> {
  const [bahan, jenis] = await Promise.all([semua("ingredients"), semua("concentrations")]);
  return { bahan: bahan.length ? bahan : BAHAN_BAWAAN, jenis: jenis.length ? jenis : JENIS_BAWAAN };
}

/** Ulasan bintang 4-5 terbaru (untuk testimoni di beranda). */
export async function ulasanTerbaru(): Promise<UlasanSingkat[]> {
  const [reviews, products] = await Promise.all([semua("reviews"), semua("products")]);
  return reviews
    .filter((r) => r.tampil !== false && r.rating >= 4)
    .sort((a, b) => b.dibuat.localeCompare(a.dibuat))
    .slice(0, 6)
    .map(({ nama, rating, teks, productId }) => ({ nama, rating, teks, produk: products.find((p) => p.id === productId)?.nama ?? "" }));
}

/** Ringkasan & daftar ulasan yang ditampilkan untuk satu produk. */
export async function ulasanProduk(id: string): Promise<RingkasanUlasan> {
  const list = (await semua("reviews", { productId: id }))
    .filter((r) => r.tampil !== false)
    .sort((a, b) => b.dibuat.localeCompare(a.dibuat))
    .map(({ nama, rating, teks, dibuat, ukuran }) => ({ nama, rating, teks, dibuat, ukuran }));
  const sebaran = [5, 4, 3, 2, 1].map((n) => ({ bintang: n, jumlah: list.filter((r) => r.rating === n).length }));
  const rata = list.length ? Math.round((list.reduce((s, r) => s + r.rating, 0) / list.length) * 10) / 10 : 0;
  return { rata, jumlah: list.length, sebaran, ulasan: list };
}
