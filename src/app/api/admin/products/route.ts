// POST /api/admin/products — tambah produk katalog.
import { semua, tambah } from "@/lib/server/db";
import { bacaJson, json, rute } from "@/lib/server/http";
import { bahanDanJenis } from "@/lib/server/katalog";
import { wajibAdmin } from "@/lib/server/sesi";
import { bersihkanProduk, idBaru } from "@/lib/server/validasi-admin";

export const POST = rute(async (req) => {
  await wajibAdmin();
  const [b, { jenis }, products] = await Promise.all([bacaJson(req), bahanDanJenis(), semua("products")]);
  const data = bersihkanProduk(b, jenis);
  const p = await tambah("products", { id: idBaru(data.nama, products, "parfum"), ...data });
  return json(p, 201);
});
