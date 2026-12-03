// GET /api/products/:id/ulasan — ulasan yang ditampilkan untuk satu produk.
import { json, rute } from "@/lib/server/http";
import { ulasanProduk } from "@/lib/server/katalog";

export const GET = rute<{ id: string }>(async (_req, { id }) => json(await ulasanProduk(id)));
