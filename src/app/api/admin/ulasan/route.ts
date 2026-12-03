// GET /api/admin/ulasan — semua ulasan (termasuk yang disembunyikan).
import { semua } from "@/lib/server/db";
import { json, rute } from "@/lib/server/http";
import { wajibAdmin } from "@/lib/server/sesi";

export const GET = rute(async () => {
  await wajibAdmin();
  const [reviews, products] = await Promise.all([semua("reviews"), semua("products")]);
  return json(reviews.map((r) => ({ ...r, produk: products.find((p) => p.id === r.productId)?.nama ?? r.productId })));
});
