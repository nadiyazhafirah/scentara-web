"use client";
// Parfum favorit (disimpan di perangkat & akun).
import { useFavorit } from "@/lib/client/favorit";
import type { ProdukPublik } from "@/lib/shared/types";
import { KartuProduk } from "@/components/umum/KartuProduk";

export function FavoritAkun({ produk }: { produk: ProdukPublik[] }) {
  const fav = useFavorit();
  const list = produk.filter((p) => fav.includes(p.id));
  if (!list.length) return <div className="empty">Belum ada favorit. Ketuk ikon hati pada parfum untuk menyimpannya.</div>;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {list.map((p) => <KartuProduk key={p.id} p={p} />)}
    </div>
  );
}
