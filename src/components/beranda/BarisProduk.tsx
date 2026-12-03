// Baris kartu produk yang bisa digeser ke samping (Terlaris, Baru Datang, Mungkin kamu suka).
import type { ProdukPublik } from "@/lib/shared/types";
import { KartuProduk } from "@/components/umum/KartuProduk";

export function BarisProduk({ produk, setengah = false }: { produk: ProdukPublik[]; setengah?: boolean }) {
  if (!produk.length) return <p className="hint">Belum ada produk.</p>;
  return (
    <div className={`hscroll ${setengah ? "hscroll-setengah" : ""}`} data-muncul>
      {produk.map((p) => <KartuProduk key={p.id} p={p} />)}
    </div>
  );
}
